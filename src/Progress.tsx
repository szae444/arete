import { Plus, Trophy, TrendingUp, Trash2 } from "lucide-react";
import { Empty, Metric, SectionTitle } from "./components";
import { dayKey, volume, weekDates, setCount } from "./data";
import type { Store, Session } from "./data";
export default function Progress({
  data,
  onWeight,
  onSession,
  onDeleteWeight,
}: {
  data: Store;
  onWeight: () => void;
  onSession: (s: Session) => void;
  onDeleteWeight: (id: string) => void;
}) {
  const weeks = [-3, -2, -1, 0].map((offset) => {
    const dates = weekDates(offset);
    return {
      label: dates[0].toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      value: data.sessions
        .filter((s) => dates.some((d) => dayKey(d) === s.date))
        .reduce((sum, s) => sum + volume(s), 0),
    };
  });
  const max = Math.max(...weeks.map((w) => w.value), 1);
  const latest = [...data.weights]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-1)[0];
  const best = new Map<string, { weight: number; reps: number }>();
  data.sessions.forEach((s) =>
    s.exercises.forEach((e) =>
      e.sets
        .filter((set) => set.done && set.weight > 0)
        .forEach((set) => {
          if (set.weight > (best.get(e.name)?.weight ?? 0))
            best.set(e.name, { weight: set.weight, reps: set.reps });
        }),
    ),
  );
  return (
    <>
      <div className="summary-metrics">
        <Metric label="Workouts completed" value={data.sessions.length} />
        <Metric
          label="Total volume"
          value={data.sessions
            .reduce((a, s) => a + volume(s), 0)
            .toLocaleString()}
          unit="kg"
        />
        <Metric
          label="Sets logged"
          value={data.sessions.reduce((a, s) => a + setCount(s), 0)}
        />
        <Metric
          label="Latest body weight"
          value={latest?.value ?? "—"}
          unit="kg"
        />
      </div>
      <div className="two-columns">
        <section className="panel content-panel">
          <SectionTitle title="Training volume" />
          <p className="muted">Weight × reps, from your completed sets.</p>
          <div className="bar-chart-wrap">
            <div className="bar-chart-grid" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="bar-chart" aria-label="Weekly volume in kilograms">
              {weeks.map((week, i) => (
                <div
                  className={`chart-column ${i === 3 ? "current" : ""}`}
                  key={week.label}
                >
                  <span className="chart-value">
                    {week.value.toLocaleString()} kg
                  </span>
                  <div className="bar-space">
                    <i
                      className={i === 3 ? "current" : ""}
                      style={{
                        height: `${week.value ? Math.max(4, (week.value / max) * 100) : 1}%`,
                      }}
                    />
                  </div>
                  <span className="chart-label">{week.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="panel content-panel">
          <SectionTitle title="Personal bests" />
          <p className="muted">Your heaviest logged set for each exercise.</p>
          {best.size === 0 ? (
            <Empty title="Your first best is ahead">
              Log a weighted set to start your record book.
            </Empty>
          ) : (
            <div className="simple-list">
              {[...best.entries()].map(([name, record]) => (
                <div key={name}>
                  <span className="list-icon gold">
                    <Trophy size={18} />
                  </span>
                  <span className="grow">{name}</span>
                  <strong>
                    {record.weight} <small>kg × {record.reps}</small>
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      <div className="two-columns">
        <section className="panel content-panel">
          <SectionTitle title="Workout history" />
          {data.sessions.length === 0 ? (
            <Empty title="A fresh start">
              Your completed sessions will appear here.
            </Empty>
          ) : (
            <div className="simple-list">
              {[...data.sessions].reverse().map((s) => (
                <button
                  key={s.id}
                  className="history-row"
                  onClick={() => onSession(s)}
                >
                  <span className="list-icon">
                    <TrendingUp size={20} />
                  </span>
                  <span className="grow">
                    <strong>{s.name}</strong>
                    <small>
                      {new Date(s.date + "T12:00:00").toLocaleDateString(
                        undefined,
                        { month: "short", day: "numeric" },
                      )}{" "}
                      · {setCount(s)} sets
                    </small>
                  </span>
                  <strong>
                    {volume(s).toLocaleString()} <small>kg</small>
                  </strong>
                </button>
              ))}
            </div>
          )}
        </section>
        <section className="panel content-panel">
          <SectionTitle
            title="Body weight"
            action="Add entry"
            onClick={onWeight}
          />
          <p className="muted">
            One measurement, one moment. Look at the trend.
          </p>
          {data.weights.length === 0 ? (
            <button className="empty-action" onClick={onWeight}>
              <Plus size={24} />
              Log your first measurement
            </button>
          ) : (
            <div className="simple-list">
              {[...data.weights]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((w) => (
                  <div key={w.id}>
                    <span className="grow">
                      {new Date(w.date + "T12:00:00").toLocaleDateString(
                        undefined,
                        { month: "short", day: "numeric", year: "numeric" },
                      )}
                    </span>
                    <strong>{w.value} kg</strong>
                    <button
                      className="icon-button danger"
                      aria-label={`Delete weight for ${w.date}`}
                      onClick={() => onDeleteWeight(w.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
