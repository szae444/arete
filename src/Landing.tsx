import { useState } from "react";
import "./landing.css";

type LoopTab = "training" | "nutrition" | "progress";

interface LandingProps {
  onEnterApp: () => void;
  onOpenDemo: () => void;
}

const LOOP_TABS: { id: LoopTab; label: string }[] = [
  { id: "training", label: "Training" },
  { id: "nutrition", label: "Nutrition" },
  { id: "progress", label: "Progress" },
];

const INITIAL_SETS = [
  { id: 1, load: "85 kg", reps: "6 reps", prev: "82.5 × 6", done: true },
  { id: 2, load: "85 kg", reps: "6 reps", prev: "82.5 × 6", done: true },
  { id: 3, load: "85 kg", reps: "6 reps", prev: "82.5 × 5", done: false },
  { id: 4, load: "85 kg", reps: "6 reps", prev: "82.5 × 5", done: false },
];

const MACROS = [
  { name: "Protein", current: "148 g", target: "170 g", pct: 87, tone: "" },
  {
    name: "Carbs",
    current: "192 g",
    target: "250 g",
    pct: 77,
    tone: "landing-macro-fill-mid",
  },
  {
    name: "Fat",
    current: "54 g",
    target: "70 g",
    pct: 77,
    tone: "landing-macro-fill-soft",
  },
];

const VOLUME_WEEKS = [
  { week: "Wk 1", tonnage: "18.4 t", height: 68, current: false },
  { week: "Wk 2", tonnage: "20.1 t", height: 76, current: false },
  { week: "Wk 3", tonnage: "21.6 t", height: 84, current: false },
  { week: "Wk 4", tonnage: "23.2 t", height: 94, current: true },
];

const PERSONAL_BESTS = [
  { lift: "Barbell bench press", weight: "92.5 kg", delta: "+2.5 kg" },
  { lift: "Back squat", weight: "135 kg", delta: "+5 kg" },
  { lift: "Conventional deadlift", weight: "170 kg", delta: "+5 kg" },
];

export default function Landing({ onEnterApp, onOpenDemo }: LandingProps) {
  const [activeLoop, setActiveLoop] = useState<LoopTab>("training");
  const [sets, setSets] = useState(INITIAL_SETS);

  const baseUrl = import.meta.env.BASE_URL;
  const completedCount = sets.filter((s) => s.done).length;

  const toggleSet = (id: number) => {
    setSets((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    );
  };

  // Calorie ring geometry (r = 62 -> circumference ≈ 389.56, 1840 / 2300 = 80%)
  const ringRadius = 62;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - 1840 / 2300);

  return (
    <div className="landing-root" id="top">
      <div className="landing-header-edge" aria-hidden="true" />

      <header className="landing-header">
        <div className="landing-nav-capsule landing-glass">
          <a href="#top" className="landing-brand">
            <img
              src={`${baseUrl}mark.svg`}
              alt=""
              width={28}
              height={28}
              className="landing-brand-mark"
            />
            <span className="landing-brand-wordmark">arete.</span>
          </a>

          <nav className="landing-nav" aria-label="Landing navigation">
            <a href="#practice" className="landing-nav-link">
              Practice
            </a>
            <a href="#system" className="landing-nav-link">
              System
            </a>
            <a href="#offline" className="landing-nav-link">
              Offline
            </a>
          </nav>

          <button
            type="button"
            className="landing-btn-primary"
            onClick={onEnterApp}
          >
            Open Arete
          </button>
        </div>
      </header>

      <main>
        {/* Architectural Full-Bleed Hero */}
        <section
          className="landing-hero"
          aria-labelledby="landing-hero-heading"
        >
          <div className="landing-hero-media" aria-hidden="true">
            <img
              src={`${baseUrl}hero-training.jpg`}
              alt=""
              className="landing-hero-img"
            />
            <div className="landing-hero-scrim" />
          </div>

          <div className="landing-container landing-hero-grid">
            <div className="landing-hero-copy">
              <h1 id="landing-hero-heading" className="landing-hero-title">
                Excellence, built one set at a time.
              </h1>
              <p className="landing-hero-subtitle">
                A quiet, local-first workspace for strength training, daily
                nutrition, and long-term progress. No accounts, no feeds, and
                every record stays on your device.
              </p>
              <div className="landing-hero-actions">
                <button
                  type="button"
                  className="landing-btn-primary landing-btn-primary-lg"
                  onClick={onEnterApp}
                >
                  Start your practice
                </button>
                <button
                  type="button"
                  className="landing-btn-glass landing-glass-clear"
                  onClick={onOpenDemo}
                >
                  Explore live demo
                </button>
              </div>
            </div>

            <div className="landing-hero-telemetry-wrap">
              <aside
                className="landing-hero-telemetry landing-glass-clear"
                aria-label="Live session preview"
              >
                <div className="landing-telemetry-top">
                  <span className="landing-telemetry-exercise">
                    Barbell bench press
                  </span>
                  <span className="landing-telemetry-set landing-tabular">
                    Set 3 of 4
                  </span>
                </div>

                <div className="landing-telemetry-metrics">
                  <div className="landing-telemetry-load landing-tabular">
                    85
                    <span className="landing-telemetry-load-unit">kg × 6</span>
                  </div>
                  <div className="landing-telemetry-timer">
                    <span className="landing-telemetry-timer-value landing-tabular">
                      1:30
                    </span>
                    <span className="landing-telemetry-timer-label">
                      Rest timer
                    </span>
                  </div>
                </div>

                <div className="landing-telemetry-bar" aria-hidden="true">
                  <div className="landing-telemetry-bar-fill" />
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Interactive Three Loops Showcase */}
        <section
          id="practice"
          className="landing-section"
          aria-labelledby="landing-practice-heading"
        >
          <div className="landing-container">
            <div className="landing-section-head">
              <div>
                <h2
                  id="landing-practice-heading"
                  className="landing-section-title"
                >
                  Three loops, one quiet workspace
                </h2>
                <p className="landing-section-desc">
                  Log working sets, check daily macros, and review four-week
                  volume without leaving a single keyboard-ready surface.
                </p>
              </div>

              <div
                className="landing-segmented landing-glass"
                role="tablist"
                aria-label="Workspace modules"
              >
                {LOOP_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`landing-tab-${tab.id}`}
                    aria-selected={activeLoop === tab.id}
                    aria-controls={`landing-panel-${tab.id}`}
                    className="landing-segment-btn"
                    onClick={() => setActiveLoop(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="landing-showcase-stage">
              {activeLoop === "training" && (
                <div
                  id="landing-panel-training"
                  role="tabpanel"
                  aria-labelledby="landing-tab-training"
                  className="landing-loop-grid"
                >
                  <div>
                    <h3 className="landing-loop-meta-title">
                      Remembered loads and zero friction between sets
                    </h3>
                    <p className="landing-loop-meta-body">
                      Every exercise recalls your previous working weight and
                      rep count automatically. Tap a set to log it and start
                      your rest timer in one motion.
                    </p>
                    <ul className="landing-loop-points">
                      <li>
                        <span className="landing-loop-point-label">
                          Previous session
                        </span>
                        <span className="landing-loop-point-val landing-tabular">
                          82.5 kg × 6
                        </span>
                      </li>
                      <li>
                        <span className="landing-loop-point-label">
                          Rest cadence
                        </span>
                        <span className="landing-loop-point-val landing-tabular">
                          1:30 default
                        </span>
                      </li>
                      <li>
                        <span className="landing-loop-point-label">
                          Sets logged
                        </span>
                        <span className="landing-loop-point-val landing-tabular">
                          {completedCount} of {sets.length}
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="landing-preview-card">
                    <div className="landing-preview-head">
                      <div>
                        <div className="landing-preview-title">
                          Barbell bench press
                        </div>
                        <div className="landing-preview-sub">
                          Upper push — remembered load prefilled
                        </div>
                      </div>
                      <span className="landing-preview-badge landing-tabular">
                        {completedCount}/{sets.length} done
                      </span>
                    </div>

                    <div className="landing-set-table">
                      <div className="landing-set-row landing-set-row-head">
                        <span>Set</span>
                        <span>Working load</span>
                        <span className="landing-set-prev">Last time</span>
                        <span>Status</span>
                      </div>

                      {sets.map((item) => (
                        <div key={item.id} className="landing-set-row">
                          <span className="landing-set-num landing-tabular">
                            {item.id}
                          </span>
                          <span className="landing-set-val landing-tabular">
                            {item.load} × {item.reps}
                          </span>
                          <span className="landing-set-prev landing-tabular">
                            {item.prev}
                          </span>
                          <button
                            type="button"
                            className="landing-set-check"
                            aria-pressed={item.done}
                            onClick={() => toggleSet(item.id)}
                          >
                            {item.done ? "Logged" : "Log set"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeLoop === "nutrition" && (
                <div
                  id="landing-panel-nutrition"
                  role="tabpanel"
                  aria-labelledby="landing-tab-nutrition"
                  className="landing-loop-grid"
                >
                  <div>
                    <h3 className="landing-loop-meta-title">
                      Daily calories and macros at a glance
                    </h3>
                    <p className="landing-loop-meta-body">
                      See remaining energy and protein, carbs, and fat targets
                      without barcode pop-ups or subscription gates. Reuse
                      frequent meals with a single tap.
                    </p>
                    <ul className="landing-loop-points">
                      <li>
                        <span className="landing-loop-point-label">
                          Daily target
                        </span>
                        <span className="landing-loop-point-val landing-tabular">
                          2,300 kcal
                        </span>
                      </li>
                      <li>
                        <span className="landing-loop-point-label">
                          Remaining today
                        </span>
                        <span className="landing-loop-point-val landing-tabular">
                          460 kcal
                        </span>
                      </li>
                      <li>
                        <span className="landing-loop-point-label">
                          Protein completion
                        </span>
                        <span className="landing-loop-point-val landing-tabular">
                          87%
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="landing-preview-card">
                    <div className="landing-preview-head">
                      <div>
                        <div className="landing-preview-title">
                          Today’s intake
                        </div>
                        <div className="landing-preview-sub">
                          2,300 kcal target — 460 remaining
                        </div>
                      </div>
                      <span className="landing-preview-badge landing-tabular">
                        80%
                      </span>
                    </div>

                    <div className="landing-nutrition-layout">
                      <div className="landing-ring-wrap">
                        <svg
                          viewBox="0 0 156 156"
                          className="landing-ring-svg"
                          role="img"
                          aria-label="1,840 of 2,300 calories logged"
                        >
                          <circle
                            cx="78"
                            cy="78"
                            r={ringRadius}
                            className="landing-ring-track"
                          />
                          <circle
                            cx="78"
                            cy="78"
                            r={ringRadius}
                            className="landing-ring-fill"
                            strokeDasharray={ringCircumference}
                            strokeDashoffset={ringOffset}
                          />
                        </svg>
                        <div className="landing-ring-center">
                          <span className="landing-ring-kcal landing-tabular">
                            1,840
                          </span>
                          <span className="landing-ring-sub">kcal logged</span>
                        </div>
                      </div>

                      <div className="landing-macros">
                        {MACROS.map((macro) => (
                          <div key={macro.name}>
                            <div className="landing-macro-head">
                              <span className="landing-macro-name">
                                {macro.name}
                              </span>
                              <span className="landing-macro-val landing-tabular">
                                {macro.current} / {macro.target}
                              </span>
                            </div>
                            <div className="landing-macro-track">
                              <div
                                className={`landing-macro-fill ${macro.tone}`}
                                style={{ width: `${macro.pct}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="landing-meal-list">
                      <div className="landing-meal-row">
                        <span className="landing-meal-name">
                          Greek yogurt, oats &amp; berries
                        </span>
                        <span className="landing-meal-kcal landing-tabular">
                          520 kcal
                        </span>
                      </div>
                      <div className="landing-meal-row">
                        <span className="landing-meal-name">
                          Grilled chicken &amp; jasmine rice
                        </span>
                        <span className="landing-meal-kcal landing-tabular">
                          760 kcal
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeLoop === "progress" && (
                <div
                  id="landing-panel-progress"
                  role="tabpanel"
                  aria-labelledby="landing-tab-progress"
                  className="landing-loop-grid"
                >
                  <div>
                    <h3 className="landing-loop-meta-title">
                      Four-week volume and verified personal bests
                    </h3>
                    <p className="landing-loop-meta-body">
                      Track weekly tonnage trends and heaviest working sets over
                      time. Clear monochrome bars make overload visible without
                      cluttered dashboards.
                    </p>
                    <ul className="landing-loop-points">
                      <li>
                        <span className="landing-loop-point-label">
                          Four-week trend
                        </span>
                        <span className="landing-loop-point-val landing-tabular">
                          +26% tonnage
                        </span>
                      </li>
                      <li>
                        <span className="landing-loop-point-label">
                          This week
                        </span>
                        <span className="landing-loop-point-val landing-tabular">
                          23.2 t total
                        </span>
                      </li>
                      <li>
                        <span className="landing-loop-point-label">
                          New bests
                        </span>
                        <span className="landing-loop-point-val landing-tabular">
                          3 lifts
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="landing-preview-card">
                    <div className="landing-preview-head">
                      <div>
                        <div className="landing-preview-title">
                          Weekly training volume
                        </div>
                        <div className="landing-preview-sub">
                          Last four weeks across all sessions
                        </div>
                      </div>
                      <span className="landing-preview-badge landing-tabular">
                        23.2 t
                      </span>
                    </div>

                    <div
                      className="landing-volume-chart"
                      aria-label="Four week training volume chart"
                    >
                      {VOLUME_WEEKS.map((item) => (
                        <div key={item.week} className="landing-bar-col">
                          <span className="landing-bar-val landing-tabular">
                            {item.tonnage}
                          </span>
                          <div className="landing-bar-track">
                            <div
                              className={`landing-bar-fill ${
                                item.current ? "landing-bar-fill-current" : ""
                              }`}
                              style={{ height: `${item.height}%` }}
                            />
                          </div>
                          <span className="landing-bar-week">{item.week}</span>
                        </div>
                      ))}
                    </div>

                    <div className="landing-pr-list">
                      {PERSONAL_BESTS.map((pr) => (
                        <div key={pr.lift} className="landing-pr-row">
                          <span className="landing-pr-lift">{pr.lift}</span>
                          <span className="landing-pr-stat landing-tabular">
                            <span className="landing-pr-weight">
                              {pr.weight}
                            </span>
                            <span className="landing-pr-delta">{pr.delta}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Full-Width Architectural Feature Band */}
        <section
          id="offline"
          className="landing-banner-band"
          aria-labelledby="landing-offline-heading"
        >
          <div className="landing-banner-media" aria-hidden="true">
            <img
              src={`${baseUrl}training-banner.jpg`}
              alt=""
              className="landing-banner-img"
            />
            <div className="landing-banner-scrim" />
          </div>

          <div className="landing-container">
            <div className="landing-banner-content">
              <h2 id="landing-offline-heading" className="landing-banner-title">
                Your training history stays on your device.
              </h2>
              <p className="landing-banner-body">
                Install Arete as a standalone app and log sessions in a basement
                gym with zero signal. There is no account wall, no analytics
                script, and your entire archive exports as a Zod-validated JSON
                backup you can restore anywhere.
              </p>

              <div className="landing-banner-specs">
                <span className="landing-banner-pill landing-glass-clear">
                  Installable offline PWA
                </span>
                <span className="landing-banner-pill landing-glass-clear">
                  Zero accounts or trackers
                </span>
                <span className="landing-banner-pill landing-glass-clear">
                  Zod-validated JSON backups
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Architectural Principles Grid + Closing CTA */}
        <section
          id="system"
          className="landing-section"
          aria-labelledby="landing-system-heading"
        >
          <div className="landing-container">
            <div className="landing-section-head">
              <h2 id="landing-system-heading" className="landing-section-title">
                Built for operational clarity
              </h2>
              <p className="landing-section-desc">
                Designed to stay fast, readable under gym lighting, and
                completely under your control.
              </p>
            </div>

            <div className="landing-principles-grid">
              <article className="landing-principle">
                <div className="landing-principle-metric landing-tabular">
                  0 ms
                </div>
                <h3 className="landing-principle-title">Local by default</h3>
                <p className="landing-principle-body">
                  Every set, meal, and body-weight entry saves directly on your
                  device with instant response and no network round-trip.
                </p>
              </article>

              <article className="landing-principle">
                <div className="landing-principle-metric landing-tabular">
                  100%
                </div>
                <h3 className="landing-principle-title">Portable archive</h3>
                <p className="landing-principle-body">
                  Export your complete log as human-readable JSON and import it
                  on any device with strict schema validation.
                </p>
              </article>

              <article className="landing-principle">
                <div className="landing-principle-metric landing-tabular">
                  4.5:1+
                </div>
                <h3 className="landing-principle-title">
                  Monochrome legibility
                </h3>
                <p className="landing-principle-body">
                  Strict black-and-white contrast and tabular numerals keep
                  loads, reps, and timers effortless to read between sets.
                </p>
              </article>
            </div>

            <div className="landing-closing">
              <div>
                <h2 className="landing-closing-title">Your space is ready.</h2>
                <p className="landing-closing-sub">
                  Start with a clean local workspace, or open the live demo with
                  sample sessions and nutrition data.
                </p>
              </div>

              <div className="landing-closing-actions">
                <button
                  type="button"
                  className="landing-btn-primary landing-btn-primary-lg"
                  onClick={onEnterApp}
                >
                  Open Arete
                </button>
                <button
                  type="button"
                  className="landing-btn-secondary"
                  onClick={onOpenDemo}
                >
                  Explore live demo
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div className="landing-footer-brand">
            <img
              src={`${baseUrl}mark.svg`}
              alt=""
              width={24}
              height={24}
              className="landing-brand-mark"
            />
            <span className="landing-brand-wordmark">arete.</span>
            <span className="landing-footer-note">
              Local-first training and nutrition log.
            </span>
          </div>

          <div className="landing-footer-links">
            <a href="#practice" className="landing-footer-link">
              Practice
            </a>
            <a href="#offline" className="landing-footer-link">
              Offline
            </a>
            <a href="#system" className="landing-footer-link">
              System
            </a>
            <button
              type="button"
              className="landing-footer-link"
              onClick={onEnterApp}
            >
              Open Arete
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
