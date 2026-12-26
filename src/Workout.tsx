import { useEffect, useState } from "react";
import { Check, Plus, Timer, Pause, Play, SkipForward } from "lucide-react";
import { Modal } from "./components";
import { setCount, volume } from "./data";
import type { Session } from "./data";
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
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [paused, setPaused] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const rest =
    paused ?? Math.max(0, Math.ceil(((restEnd ?? now) - now) / 1000));
  const elapsed = Math.max(0, Math.floor((now - draft.started) / 1000));
  const complete = setCount(draft);
  const update = (
    ei: number,
    si: number,
    field: "weight" | "reps" | "done",
    value: number | boolean,
  ) => {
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
      setRestEnd(Date.now() + 90000);
      setPaused(null);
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
        Use weights that suit you. Starter values are suggestions, not a
        prescription. Weight is per dumbbell for dumbbell exercises.
      </p>
      {(restEnd || paused !== null) && (
        <div
          className={`rest-timer ${rest > 0 && paused === null ? "rest-active" : ""}`}
          role="status"
        >
          <div className="rest-timer-main">
            <span className="rest-pulse" aria-hidden="true" />
            <Timer size={19} />
            <strong>
              {rest > 0
                ? `Rest · ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, "0")}`
                : "Ready for your next set"}
            </strong>
          </div>
          <div className="rest-timer-actions">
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
          <div className="rest-progress" aria-hidden="true">
            <span style={{ width: `${Math.min(100, (rest / 90) * 100)}%` }} />
          </div>
        </div>
      )}
      <div className="exercise-list">
        {draft.exercises.map((exercise, ei) => {
          const prev = [...history]
            .reverse()
            .flatMap((s) => s.exercises)
            .find((e) => e.name === exercise.name)
            ?.sets.find((s) => s.done);
          return (
            <section className="exercise" key={exercise.id}>
              <div className="exercise-title">
                <span className="exercise-number">
                  {String(ei + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{exercise.name}</h3>
                  <p>
                    {exercise.muscle}
                    {prev
                      ? ` · Last time ${prev.weight} kg × ${prev.reps}`
                      : " · No previous session"}
                  </p>
                </div>
              </div>
              <div className="set-grid set-labels">
                <span>Set</span>
                <span>Weight (kg)</span>
                <span>Reps</span>
                <span>Done</span>
              </div>
              {exercise.sets.map((set, si) => (
                <div
                  className={`set-grid set-row ${set.done ? "set-done" : ""}`}
                  key={si}
                >
                  <span>{si + 1}</span>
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
              ))}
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
