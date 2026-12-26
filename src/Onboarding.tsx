import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Dumbbell,
  Droplets,
  Flame,
  Scale,
  Target,
} from "lucide-react";
import type { Store } from "./data";
import "./onboarding.css";

type GoalPreset = {
  id: "strength" | "lean" | "steady";
  label: string;
  tagline: string;
  sessions: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water: number;
};

const PRESETS: GoalPreset[] = [
  {
    id: "strength",
    label: "Build strength",
    tagline: "Progressive overload with fuel to recover.",
    sessions: 4,
    calories: 2500,
    protein: 165,
    carbs: 300,
    fat: 72,
    water: 3000,
  },
  {
    id: "lean",
    label: "Lean & defined",
    tagline: "High protein, controlled calories, steady training.",
    sessions: 4,
    calories: 1950,
    protein: 155,
    carbs: 190,
    fat: 60,
    water: 2750,
  },
  {
    id: "steady",
    label: "Consistency & balance",
    tagline: "Sustainable weekly rhythm and everyday energy.",
    sessions: 3,
    calories: 2200,
    protein: 140,
    carbs: 260,
    fat: 70,
    water: 2500,
  },
];

const SESSION_CHOICES = [2, 3, 4, 5, 6] as const;

export type OnboardingResult = {
  name: string;
  goals: Store["goals"];
  weightKg: number | null;
};

export default function Onboarding({
  initialName,
  initialGoals,
  onBackToLanding,
  onComplete,
  onExploreDemo,
}: {
  initialName: string;
  initialGoals: Store["goals"];
  onBackToLanding: () => void;
  onComplete: (result: OnboardingResult) => void;
  onExploreDemo: () => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [name, setName] = useState(initialName);
  const [presetId, setPresetId] = useState<GoalPreset["id"]>("steady");
  const [sessions, setSessions] = useState(initialGoals.sessions);
  const [calories, setCalories] = useState(String(initialGoals.calories));
  const [protein, setProtein] = useState(String(initialGoals.protein));
  const [carbs, setCarbs] = useState(String(initialGoals.carbs));
  const [fat, setFat] = useState(String(initialGoals.fat));
  const [water, setWater] = useState(String(initialGoals.water));
  const [weight, setWeight] = useState("");

  const selectPreset = (preset: GoalPreset) => {
    setPresetId(preset.id);
    setSessions(preset.sessions);
    setCalories(String(preset.calories));
    setProtein(String(preset.protein));
    setCarbs(String(preset.carbs));
    setFat(String(preset.fat));
    setWater(String(preset.water));
  };

  const clamp = (val: string, min: number, max: number, fallback: number) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
  };

  const parsedGoals: Store["goals"] = {
    calories: clamp(calories, 500, 10000, 2200),
    protein: clamp(protein, 0, 1000, 140),
    carbs: clamp(carbs, 0, 1000, 260),
    fat: clamp(fat, 0, 1000, 70),
    water: clamp(water, 250, 10000, 2500),
    sessions: Math.min(7, Math.max(1, sessions)),
  };

  const parsedWeight = (() => {
    const n = Number(weight);
    return weight.trim() && Number.isFinite(n) && n >= 20 && n <= 500
      ? Math.round(n * 10) / 10
      : null;
  })();

  const handleBack = () => {
    if (step === 1) onBackToLanding();
    else setStep((s) => (s - 1) as 1 | 2 | 3 | 4);
  };

  const handleFinish = () => {
    onComplete({
      name: name.trim().slice(0, 40),
      goals: parsedGoals,
      weightKg: parsedWeight,
    });
  };

  const activePreset =
    PRESETS.find((p) => p.id === presetId) ?? PRESETS[PRESETS.length - 1];

  return (
    <div className="onboard-shell">
      <header className="onboard-topbar">
        <button
          type="button"
          className="onboard-back"
          onClick={handleBack}
          aria-label={step === 1 ? "Back to overview" : "Previous step"}
        >
          <ArrowLeft size={20} />
        </button>

        <div
          className="onboard-progress"
          role="progressbar"
          aria-label="Setup progress"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={4}
        >
          {[1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`onboard-pill ${i === step ? "current" : i < step ? "done" : ""}`}
            />
          ))}
        </div>

        <button type="button" className="onboard-skip" onClick={handleFinish}>
          Skip
        </button>
      </header>

      <main className="onboard-main">
        {step === 1 && (
          <section className="onboard-step" key="step-1">
            <div className="onboard-mark">
              <img src={`${import.meta.env.BASE_URL}mark.svg`} alt="" />
              <span>arete.</span>
            </div>
            <h1>What should we call you?</h1>
            <p className="onboard-sub">
              A first name or nickname to personalize your daily practice.
              Everything stays private on this device.
            </p>

            <label className="onboard-field">
              <span>Your name</span>
              <input
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setStep(2);
                }}
                placeholder="e.g. Sebastian"
                autoComplete="given-name"
                autoFocus
              />
            </label>

            <div className="onboard-footer">
              <button
                type="button"
                className="primary full-width"
                onClick={() => setStep(2)}
              >
                Continue
                <ArrowRight size={18} />
              </button>
              <button
                type="button"
                className="onboard-ghost"
                onClick={onExploreDemo}
              >
                Explore with sample data instead
              </button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="onboard-step" key="step-2">
            <h1>Set your training rhythm.</h1>
            <p className="onboard-sub">
              Choose a starting focus. Arete will pre-fill practical daily
              targets you can adjust anytime.
            </p>

            <div
              className="onboard-cards"
              role="radiogroup"
              aria-label="Training focus"
            >
              {PRESETS.map((preset) => {
                const selected = preset.id === presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`onboard-choice ${selected ? "selected" : ""}`}
                    onClick={() => selectPreset(preset)}
                  >
                    <div className="onboard-choice-head">
                      <strong>{preset.label}</strong>
                      <span className="onboard-check" aria-hidden="true">
                        {selected && <Check size={14} />}
                      </span>
                    </div>
                    <p>{preset.tagline}</p>
                    <span className="onboard-choice-meta">
                      {preset.calories.toLocaleString()} kcal · {preset.protein}
                      g protein · {preset.sessions}× / week
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="onboard-block">
              <span className="onboard-label">Workouts per week</span>
              <div className="onboard-chips">
                {SESSION_CHOICES.map((count) => (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={sessions === count}
                    className={`onboard-chip ${sessions === count ? "active" : ""}`}
                    onClick={() => setSessions(count)}
                  >
                    {count}×
                  </button>
                ))}
              </div>
            </div>

            <div className="onboard-footer">
              <button
                type="button"
                className="primary full-width"
                onClick={() => setStep(3)}
              >
                Continue
                <ArrowRight size={18} />
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="onboard-step" key="step-3">
            <h1>Fine-tune your baseline.</h1>
            <p className="onboard-sub">
              Tailor your daily targets and optional starting body weight. You
              can update these later in Settings.
            </p>

            <label className="onboard-field">
              <span>Current body weight (kg, optional)</span>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="20"
                max="500"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g. 72.0"
              />
            </label>

            <div className="onboard-grid">
              <label className="onboard-field">
                <span>Calories (kcal)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min="500"
                  max="10000"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                />
              </label>
              <label className="onboard-field">
                <span>Water (ml)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min="250"
                  max="10000"
                  step="50"
                  value={water}
                  onChange={(e) => setWater(e.target.value)}
                />
              </label>
              <label className="onboard-field">
                <span>Protein (g)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="1000"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                />
              </label>
              <label className="onboard-field">
                <span>Carbs (g)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="1000"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                />
              </label>
              <label className="onboard-field">
                <span>Fat (g)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="1000"
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                />
              </label>
            </div>

            <div className="onboard-footer">
              <button
                type="button"
                className="primary full-width"
                onClick={() => setStep(4)}
              >
                Review your space
                <ArrowRight size={18} />
              </button>
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="onboard-step" key="step-4">
            <h1>You’re ready{name.trim() ? `, ${name.trim()}` : ""}.</h1>
            <p className="onboard-sub">
              Your local-first workspace is configured for{" "}
              <strong>{activePreset.label.toLowerCase()}</strong>. Every
              workout, meal, and measurement stays on your device.
            </p>

            <div className="onboard-summary">
              <div className="onboard-summary-row">
                <span className="onboard-summary-icon">
                  <Target size={18} />
                </span>
                <div>
                  <span>Weekly rhythm</span>
                  <strong>{parsedGoals.sessions} workouts / week</strong>
                </div>
              </div>
              <div className="onboard-summary-row">
                <span className="onboard-summary-icon">
                  <Flame size={18} />
                </span>
                <div>
                  <span>Daily nutrition</span>
                  <strong>
                    {parsedGoals.calories.toLocaleString()} kcal · P{" "}
                    {parsedGoals.protein}g · C {parsedGoals.carbs}g · F{" "}
                    {parsedGoals.fat}g
                  </strong>
                </div>
              </div>
              <div className="onboard-summary-row">
                <span className="onboard-summary-icon">
                  <Droplets size={18} />
                </span>
                <div>
                  <span>Hydration goal</span>
                  <strong>
                    {(parsedGoals.water / 1000).toFixed(2)} L / day
                  </strong>
                </div>
              </div>
              {parsedWeight !== null && (
                <div className="onboard-summary-row">
                  <span className="onboard-summary-icon">
                    <Scale size={18} />
                  </span>
                  <div>
                    <span>Starting body weight</span>
                    <strong>{parsedWeight} kg</strong>
                  </div>
                </div>
              )}
              <div className="onboard-summary-row">
                <span className="onboard-summary-icon">
                  <Dumbbell size={18} />
                </span>
                <div>
                  <span>Starter templates</span>
                  <strong>Upper body · Lower body · Full body</strong>
                </div>
              </div>
            </div>

            <div className="onboard-footer">
              <button
                type="button"
                className="primary full-width"
                onClick={handleFinish}
              >
                Enter Arete
                <Check size={18} />
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
