import { useMemo, useState } from "react";
import { Plus, TrendingUp, Trash2 } from "lucide-react";
import { Empty, Metric, SectionTitle } from "./components";
import { IconCrown } from "./icons";
import { dayKey, estimated1RM, volume, weekDates, setCount } from "./data";
import type { Store, Session } from "./data";

type HeatmapCell = {
  key: string;
  label: string;
  sessions: number;
  sets: number;
  vol: number;
  level: 0 | 1 | 2 | 3 | 4;
  future: boolean;
};

const WEEKS_TO_SHOW = 16;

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
  const [selectedCell, setSelectedCell] = useState<HeatmapCell | null>(null);

  const heatmap = useMemo(() => {
    const byDate = new Map<
      string,
      { sessions: number; sets: number; vol: number }
    >();
    data.sessions.forEach((s) => {
      const prev = byDate.get(s.date) ?? { sessions: 0, sets: 0, vol: 0 };
      byDate.set(s.date, {
        sessions: prev.sessions + 1,
        sets: prev.sets + setCount(s),
        vol: prev.vol + volume(s),
      });
    });

    const todayKey = dayKey();
    const cols: { month: string; days: HeatmapCell[] }[] = [];
    let lastMonth = "";
    let activeDays = 0;

    for (let offset = -(WEEKS_TO_SHOW - 1); offset <= 0; offset++) {
      const dates = weekDates(offset);
      const monthName = dates[0].toLocaleDateString(undefined, {
        month: "short",
      });
      const showMonth = monthName !== lastMonth ? monthName : "";
      lastMonth = monthName;

      const days: HeatmapCell[] = dates.map((d) => {
        const key = dayKey(d);
        const future = key > todayKey;
        const entry = byDate.get(key);
        const sets = entry?.sets ?? 0;
        const vol = entry?.vol ?? 0;
        const sessions = entry?.sessions ?? 0;
        if (sessions > 0) activeDays++;
        const level: 0 | 1 | 2 | 3 | 4 =
          sessions === 0
            ? 0
            : sets >= 16 || vol >= 6500
              ? 4
              : sets >= 12 || vol >= 4000
                ? 3
                : sets >= 6 || vol >= 1500
                  ? 2
                  : 1;
        return {
          key,
          label: d.toLocaleDateString(undefined, {
            weekday: "short",
            month: "short",
            day: "numeric",
          }),
          sessions,
          sets,
          vol,
          level,
          future,
        };
      });
      cols.push({ month: showMonth, days });
    }

    // Weekly consistency streak (consecutive weeks with >= 1 session)
    let weekStreak = 0;
    for (let offset = 0; offset >= -52; offset--) {
      const dates = weekDates(offset);
      const hit = dates.some((d) => byDate.has(dayKey(d)));
      if (hit) weekStreak++;
      else if (offset === 0) continue;
      else break;
    }

    return { cols, activeDays, weekStreak };
  }, [data.sessions]);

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
  const best = new Map<
    string,
    { weight: number; reps: number; e1rm: number }
  >();
  data.sessions.forEach((s) =>
    s.exercises.forEach((e) =>
      e.sets
        .filter((set) => set.done && set.weight > 0)
        .forEach((set) => {
          if (set.weight > (best.get(e.name)?.weight ?? 0))
            best.set(e.name, {
              weight: set.weight,
              reps: set.reps,
              e1rm: estimated1RM(set.weight, set.reps),
            });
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

      <section className="panel content-panel heatmap-panel">
        <div className="heatmap-head">
          <div>
            <h2>Training consistency</h2>
            <p className="muted">
              {heatmap.activeDays} active{" "}
              {heatmap.activeDays === 1 ? "day" : "days"} in the last{" "}
              {WEEKS_TO_SHOW} weeks
              {heatmap.weekStreak > 0
                ? ` · ${heatmap.weekStreak}-week streak`
                : ""}
            </p>
          </div>
          <div className="heatmap-legend" aria-hidden="true">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((lv) => (
              <i key={lv} className={`hm-cell lv-${lv}`} />
            ))}
            <span>More</span>
          </div>
        </div>

        <div className="heatmap-scroll">
          <div className="heatmap-wrap">
            <div className="heatmap-days" aria-hidden="true">
              <span>Mon</span>
              <span />
              <span>Wed</span>
              <span />
              <span>Fri</span>
              <span />
              <span />
            </div>
            <div
              className="heatmap-grid"
              role="group"
              aria-label="16-week training consistency grid"
            >
              {heatmap.cols.map((col, ci) => (
                <div className="heatmap-col" key={ci}>
                  <span className="heatmap-month" aria-hidden="true">
                    {col.month}
                  </span>
                  {col.days.map((cell) => (
                    <button
                      key={cell.key}
                      type="button"
                      disabled={cell.future}
                      className={`hm-cell lv-${cell.level} ${selectedCell?.key === cell.key ? "selected" : ""}`}
                      aria-label={`${cell.label}: ${cell.sessions ? `${cell.sessions} workout, ${cell.sets} sets, ${cell.vol.toLocaleString()} kg` : "Rest day"}`}
                      onClick={() => setSelectedCell(cell)}
                      onMouseEnter={() => setSelectedCell(cell)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="heatmap-detail" role="status">
          {selectedCell ? (
            <>
              <strong>{selectedCell.label}</strong>
              <span>
                {selectedCell.sessions > 0
                  ? `${selectedCell.sessions} ${selectedCell.sessions === 1 ? "session" : "sessions"} · ${selectedCell.sets} sets · ${selectedCell.vol.toLocaleString()} kg`
                  : "Rest day — recovery builds strength"}
              </span>
            </>
          ) : (
            <span>
              Tap or hover any square to inspect that day’s training load.
            </span>
          )}
        </div>
      </section>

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
                        height: `${week.value ? Math.max(5, (week.value / max) * 100) : 2}%`,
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
          <p className="muted">
            Heaviest logged set and estimated 1RM per lift.
          </p>
          {best.size === 0 ? (
            <Empty title="Your first best is ahead">
              Log a weighted set to start your record book.
            </Empty>
          ) : (
            <div className="simple-list">
              {[...best.entries()].map(([name, record]) => (
                <div key={name}>
                  <span className="list-icon gold">
                    <IconCrown size={18} />
                  </span>
                  <span className="grow">
                    <strong>{name}</strong>
                    {record.e1rm > 0 && (
                      <small className="pr-e1rm">
                        Est. 1RM · {record.e1rm} kg
                      </small>
                    )}
                  </span>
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
