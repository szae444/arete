import { useEffect, useState } from "react";
import {
  Check,
  Plus,
  Timer,
  Pause,
  Play,
  SkipForward,
  Eye,
} from "lucide-react";
import { Modal } from "./components";
import Body3D from "./Body3D";
import FormGuide from "./FormGuides";
import { estimated1RM, exerciseGuide, setCount, volume } from "./data";
import type { Session } from "./data";

const REST_PRESETS = [60, 90, 120, 180] as const;

export default function Workout({
  draft,
  history,
  onChange,
  onClose,
  onFinish,
  onDiscard,
}: {
  draft: Session;
  history: Session[];
  onChange: (s: Session) => void;
  onClose: () => void;
  onFinish: () => void;
  onDiscard: () => void;
}) {
  const [now, setNow] = useState(Date.now());
  const [restDuration, setRestDuration] = useState(90);
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [paused, setPaused] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [openGuide, setOpenGuide] = useState<string | null>(null);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const rest =
    paused ?? Math.max(0, Math.ceil(((restEnd ?? now) - now) / 1000));
  const restRatio = Math.min(1, Math.max(0, rest / Math.max(restDuration, 1)));
  const elapsed = Math.max(0, Math.floor((now - draft.started) / 1000));
  const complete = setCount(draft);

  const startRest = (seconds: number) => {
    setRestDuration(seconds);
    setRestEnd(Date.now() + seconds * 1000);
    setPaused(null);
  };

  const update = (
    ei: number,
    si: number,
    field: "weight" | "reps" | "done",
    value: number | boolean,
  ) => {
    const exerciseName = draft.exercises[ei]?.name ?? "";
    onChange({
      ...draft,
      exercises: draft.exercises.map((e, i) =>
        i !== ei
          ? e
          : {
              ...e,
              sets: e.sets.map((s, j) =>
                j !== si ? s : { ...s, [field]: value },
              ),
            },
      ),
    });
    if (field === "done" && value) {
      const guide = exerciseGuide(exerciseName);
      startRest(guide.restSeconds);
    }
  };
  return (
    <Modal title={draft.name} onClose={onClose} wide>
      <div className="session-overview">
        <span className="telemetry-pill telemetry-time">
          <Timer size={16} />
          {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}
        </span>
        <span className="telemetry-pill">{complete} sets logged</span>
        <span className="telemetry-pill">
          {volume(draft).toLocaleString()} kg lifted
        </span>
      </div>
      <p className="helper">
        Use weights that suit you. Target 1–2 reps in reserve (RIR) with full
        range of motion. Weight is per dumbbell for dumbbell lifts.
      </p>
      {(restEnd || paused !== null) && (
        <div
          className={`rest-timer ${paused !== null ? "is-paused" : ""}`}
          role="status"
        >
          <div className="rest-timer-main">
            <span className="rest-pulse" aria-hidden="true" />
            <Timer size={18} />
            <strong>
              {rest > 0
                ? `Rest · ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, "0")}`
                : "Ready for your next set"}
            </strong>
          </div>
          <div className="rest-timer-actions">
            <div className="rest-presets" aria-label="Rest duration presets">
              {REST_PRESETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className={`rest-preset ${restDuration === sec ? "active" : ""}`}
                  onClick={() => startRest(sec)}
                >
                  {sec}s
                </button>
              ))}
            </div>
            {rest > 0 && (
              <button
                className="icon-button"
                aria-label={
                  paused === null ? "Pause rest timer" : "Resume rest timer"
                }
                onClick={() => {
                  if (paused === null) {
                    setPaused(rest);
                  } else {
                    setRestEnd(Date.now() + paused * 1000);
                    setPaused(null);
                  }
                }}
              >
                {paused === null ? <Pause size={18} /> : <Play size={18} />}
              </button>
            )}
            <button
              className="icon-button"
              aria-label="Skip rest timer"
              onClick={() => {
                setRestEnd(null);
                setPaused(null);
              }}
            >
              <SkipForward size={18} />
            </button>
          </div>
          <span
            className="rest-progress"
            aria-hidden="true"
            style={{ width: `${restRatio * 100}%` }}
          />
        </div>
      )}
      <div className="exercise-list">
        {draft.exercises.map((exercise, ei) => {
          const prevSets = [...history]
            .reverse()
            .flatMap((s) => s.exercises)
            .filter((e) => e.name === exercise.name)
            .flatMap((e) => e.sets.filter((s) => s.done));
          const prev = prevSets[0];
          const bestWeight = prevSets.reduce(
            (m, s) => Math.max(m, s.weight),
            0,
          );
          const guide = exerciseGuide(exercise.name);
          const bestCurrent = exercise.sets
            .filter((s) => s.done && s.weight > 0)
            .reduce((m, s) => Math.max(m, estimated1RM(s.weight, s.reps)), 0);
          return (
            <section className="exercise" key={exercise.id}>
              <div className="exercise-title">
                <span className="exercise-number">
                  {String(ei + 1).padStart(2, "0")}
                </span>
                <div className="grow">
                  <div className="exercise-head-row">
                    <h3>{exercise.name}</h3>
                    <div className="exercise-head-actions">
                      <span className="exercise-rir">{guide.rir}</span>
                      <button
                        type="button"
                        className={`form-toggle-btn ${openGuide === exercise.id ? "active" : ""}`}
                        aria-expanded={openGuide === exercise.id}
                        onClick={() =>
                          setOpenGuide(
                            openGuide === exercise.id ? null : exercise.id,
                          )
                        }
                      >
                        <Eye size={14} />
                        Form & 3D
                      </button>
                    </div>
                  </div>
                  <p>
                    {exercise.muscle}
                    {prev
                      ? ` · Last time ${prev.weight} kg × ${prev.reps}`
                      : " · No previous session"}
                    {bestCurrent > 0 ? ` · Est. 1RM ${bestCurrent} kg` : ""}
                  </p>
                  <p className="exercise-cue">{guide.cue}</p>
                </div>
              </div>
              {openGuide === exercise.id && (
                <div className="workout-guide-drawer">
                  <Body3D
                    compact
                    muscles={[exercise.muscle]}
                    label={`3D automaton targeting ${exercise.muscle} for ${exercise.name}`}
                  />
                  <div className="grow">
                    <FormGuide exerciseName={exercise.name} />
                  </div>
                </div>
              )}
              <div className="set-grid set-labels">
                <span>Set</span>
                <span>Weight (kg)</span>
                <span>Reps</span>
                <span>Done</span>
              </div>
              {exercise.sets.map((set, si) => {
                const isPR =
                  set.done &&
                  bestWeight > 0 &&
                  set.weight > bestWeight &&
                  set.reps > 0;
                return (
                  <div
                    className={`set-grid set-row ${set.done ? "set-done" : ""}`}
                    key={si}
                  >
                    <span className="set-index">{isPR ? "PR" : si + 1}</span>
                    <input
                      aria-label={`${exercise.name} set ${si + 1} weight`}
                      type="number"
                      min="0"
                      max="1000"
                      step="0.5"
                      value={set.weight}
                      onChange={(e) =>
                        update(
                          ei,
                          si,
                          "weight",
                          Math.min(1000, Math.max(0, Number(e.target.value))),
                        )
                      }
                    />
                    <input
                      aria-label={`${exercise.name} set ${si + 1} reps`}
                      type="number"
                      min="0"
                      max="1000"
                      value={set.reps}
                      onChange={(e) =>
                        update(
                          ei,
                          si,
                          "reps",
                          Math.min(
                            1000,
                            Math.max(0, Math.floor(Number(e.target.value))),
                          ),
                        )
                      }
                    />
                    <button
                      className={`check-set ${set.done ? "checked" : ""}`}
                      aria-label={`${set.done ? "Unlog" : "Log"} ${exercise.name} set ${si + 1}`}
                      aria-pressed={set.done}
                      disabled={!set.reps}
                      onClick={() => update(ei, si, "done", !set.done)}
                    >
                      <Check size={19} />
                    </button>
                  </div>
                );
              })}
              <button
                className="text-button"
                disabled={exercise.sets.length >= 30}
                onClick={() =>
                  onChange({
                    ...draft,
                    exercises: draft.exercises.map((e, i) =>
                      i !== ei
                        ? e
                        : {
                            ...e,
                            sets: [
                              ...e.sets,
                              { ...e.sets[e.sets.length - 1], done: false },
                            ],
                          },
                    ),
                  })
                }
              >
                <Plus size={16} />
                Add set
              </button>
            </section>
          );
        })}
      </div>
      {confirm ? (
        <div className="confirm-box">
          <p>Discard this workout? Your logged sets will be removed.</p>
          <button className="danger-button" onClick={onDiscard}>
            Discard workout
          </button>
          <button className="secondary" onClick={() => setConfirm(false)}>
            Keep training
          </button>
        </div>
      ) : (
        <div className="modal-actions">
          <button
            className="text-button danger"
            onClick={() => setConfirm(true)}
          >
            Discard workout
          </button>
          <button className="primary" disabled={!complete} onClick={onFinish}>
            Finish workout <Check size={18} />
          </button>
        </div>
      )}
      <p className="helper">
        Only completed sets are saved when you finish. Close this window to keep
        your workout in progress.
      </p>
    </Modal>
  );
}
