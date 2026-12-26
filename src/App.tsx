import { useEffect, useRef, useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Download,
  Dumbbell,
  Flame,
  Leaf,
  Minus,
  Plus,
  Settings as SettingsIcon,
  Smartphone,
  Target,
  Utensils,
  Wifi,
  WifiOff,
  X,
  Trash2,
  Clock,
  Play,
} from "lucide-react";
import { Modal, Metric, ProgressBar, SectionTitle, Empty } from "./components";
import {
  dayKey,
  demoStore,
  makeSession,
  readStore,
  routines,
  setCount,
  STORAGE_KEY,
  uid,
  volume,
  weekDates,
} from "./data";
import type { Meal, Session, Store } from "./data";
import Workout from "./Workout";
import Settings from "./Settings";
import Progress from "./Progress";
import Landing from "./Landing";
import Onboarding from "./Onboarding";
import type { OnboardingResult } from "./Onboarding";
import Coach from "./Coach";
import Body3D from "./Body3D";
import FormGuide from "./FormGuides";
import {
  IconBarbell,
  IconCoach,
  IconDroplet,
  IconNutrition,
  IconPractice,
  IconProgress,
} from "./icons";

type Tab =
  "Today" | "Training" | "Nutrition" | "Progress" | "Coach" | "Settings";
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
const asset = (file: string) => `${import.meta.env.BASE_URL}${file}`;
const nav = [
  { name: "Today", icon: IconPractice },
  { name: "Training", icon: IconBarbell },
  { name: "Nutrition", icon: IconNutrition },
  { name: "Progress", icon: IconProgress },
  { name: "Coach", icon: IconCoach },
] as const;
const ROUTINE_ART = [
  "art-upper.svg",
  "art-lower.svg",
  "hero-training.jpg",
  "training-banner.jpg",
] as const;

const QUICK_MEALS = [
  {
    name: "Oats, banana & Greek yogurt",
    type: "Breakfast" as const,
    calories: 420,
    protein: 30,
    carbs: 58,
    fat: 8,
  },
  {
    name: "Chicken, rice & greens",
    type: "Lunch" as const,
    calories: 610,
    protein: 48,
    carbs: 72,
    fat: 14,
  },
  {
    name: "Whey protein shake",
    type: "Snack" as const,
    calories: 160,
    protein: 30,
    carbs: 5,
    fat: 2,
  },
  {
    name: "Eggs & sourdough toast",
    type: "Breakfast" as const,
    calories: 460,
    protein: 28,
    carbs: 42,
    fat: 19,
  },
] as const;

const TAB_HASHES: Record<string, Tab> = {
  "#today": "Today",
  "#training": "Training",
  "#nutrition": "Nutrition",
  "#progress": "Progress",
  "#coach": "Coach",
  "#settings": "Settings",
};

const fmtDate = (key: string) =>
  new Date(key + "T12:00:00").toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
export default function App() {
  const [initial] = useState(readStore);
  const [view, setView] = useState<"landing" | "onboarding" | "app">(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const explicit = params.get("view");
      const hash = window.location.hash.toLowerCase();
      if (explicit === "landing" || hash === "#landing") return "landing";
      if (explicit === "onboarding" || hash === "#onboarding")
        return "onboarding";
      if (
        explicit === "app" ||
        hash in TAB_HASHES ||
        initial.error ||
        localStorage.getItem("arete.onboarded") === "1" ||
        localStorage.getItem("arete.entered") === "1"
      ) {
        return "app";
      }
    } catch {
      return "landing";
    }
    return "landing";
  });
  const [data, setData] = useState<Store>(initial.data);
  const [storageError, setStorageError] = useState(initial.error);
  const blocked = useRef(!!initial.error);
  const [tab, setTab] = useState<Tab>(() => {
    const hash = window.location.hash.toLowerCase();
    return TAB_HASHES[hash] ?? "Today";
  });
  const [selectedRoutine, setSelectedRoutine] = useState(0);
  const [previewRoutine, setPreviewRoutine] = useState(0);
  const [previewExercise, setPreviewExercise] = useState<number | null>(null);
  const [modal, setModal] = useState<
    "meal" | "weight" | "install" | "about" | null
  >(null);
  const [workoutOpen, setWorkoutOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [deleteSession, setDeleteSession] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const [notice, setNotice] = useState("");
  const [today, setToday] = useState(dayKey());
  const [nutritionDate, setNutritionDate] = useState(dayKey());
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();
  useEffect(() => {
    if (view !== "app" || data.demo || blocked.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageError("");
    } catch {
      setStorageError(
        "Changes could not be saved on this device. Export a backup from Settings before closing Arete.",
      );
    }
  }, [data, view]);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    const install = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as InstallEvent);
    };
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    window.addEventListener("beforeinstallprompt", install);
    const timer = setInterval(() => setToday(dayKey()), 30000);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      window.removeEventListener("beforeinstallprompt", install);
      clearInterval(timer);
    };
  }, []);
  const date = tab === "Nutrition" ? nutritionDate : today;
  const meals = data.meals.filter((m) => m.date === date);
  const totals = meals.reduce(
    (a, m) => ({
      calories: a.calories + m.calories,
      protein: a.protein + m.protein,
      carbs: a.carbs + m.carbs,
      fat: a.fat + m.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
  const water = data.water[date] ?? 0;
  const week = weekDates();
  const weekSessions = data.sessions.filter((s) =>
    week.some((d) => dayKey(d) === s.date),
  );
  const weekVolume = weekSessions.reduce((sum, s) => sum + volume(s), 0);
  const navigate = (next: Tab) => {
    setTab(next);
    try {
      window.history.replaceState(null, "", `#${next.toLowerCase()}`);
    } catch {}
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const start = (i: number) => {
    if (!data.draft) setData({ ...data, draft: makeSession(i, data.sessions) });
    setWorkoutOpen(true);
  };
  const quickLogMeal = (preset: (typeof QUICK_MEALS)[number]) => {
    setData({
      ...data,
      meals: [
        ...data.meals,
        {
          id: uid(),
          date,
          name: preset.name,
          type: preset.type,
          calories: preset.calories,
          protein: preset.protein,
          carbs: preset.carbs,
          fat: preset.fat,
        },
      ],
    });
    setNotice(`Logged ${preset.name}.`);
  };
  const changeWater = (amount: number) =>
    setData({
      ...data,
      water: {
        ...data.water,
        [date]: Math.min(10000, Math.max(0, water + amount)),
      },
    });
  const enterApp = () => {
    let onboarded = false;
    try {
      onboarded = localStorage.getItem("arete.onboarded") === "1";
    } catch {}
    if (onboarded) {
      try {
        localStorage.setItem("arete.entered", "1");
        window.history.replaceState(null, "", "#today");
      } catch {}
      setView("app");
    } else {
      try {
        window.history.replaceState(null, "", "#onboarding");
      } catch {}
      setView("onboarding");
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const completeOnboarding = (result: OnboardingResult) => {
    try {
      localStorage.setItem("arete.onboarded", "1");
      localStorage.setItem("arete.entered", "1");
      window.history.replaceState(null, "", "#today");
    } catch {}
    setData((prev) => ({
      ...prev,
      demo: false,
      name: result.name,
      goals: result.goals,
      weights:
        result.weightKg !== null
          ? [
              ...prev.weights.filter((w) => w.date !== today),
              { id: uid(), date: today, value: result.weightKg },
            ]
          : prev.weights,
    }));
    setView("app");
    setTab("Today");
    setNotice(
      result.name
        ? `Welcome, ${result.name}. Your space is ready.`
        : "Your space is ready.",
    );
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const openDemo = () => {
    try {
      localStorage.setItem("arete.entered", "1");
      window.history.replaceState(null, "", "#today");
    } catch {}
    if (!data.demo) {
      setData(demoStore());
      setView("app");
      navigate("Today");
      setNotice("Demo mode: all entries shown are sample data.");
    }
  };
  const exitDemo = () => {
    const saved = readStore();
    setData(saved.data);
    setStorageError(saved.error);
    setNotice("Your personal journal is restored.");
    setWorkoutOpen(false);
  };
  const finishWorkout = () => {
    if (!data.draft) return;
    const done = {
      ...data.draft,
      duration: Math.max(
        1,
        Math.round((Date.now() - data.draft.started) / 1000),
      ),
      exercises: data.draft.exercises
        .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
        .filter((e) => e.sets.length),
    };
    setData({ ...data, sessions: [...data.sessions, done], draft: null });
    setWorkoutOpen(false);
    setSelectedSession(done);
    setNotice("Workout saved. One more session in the books.");
  };
  const updateSettings = (next: Store) => {
    blocked.current = false;
    setStorageError("");
    setData({ ...next, demo: data.demo });
  };
  const install = async () => {
    if (installEvent) {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      setInstallEvent(null);
      if (choice.outcome === "accepted") {
        setNotice("Arete installation requested.");
        return;
      }
    }
    setModal("install");
  };
  const heading =
    tab === "Today"
      ? `Your daily practice${data.name ? `, ${data.name}` : ""}.`
      : tab === "Training"
        ? "Make room for stronger."
        : tab === "Nutrition"
          ? "Fuel your everyday."
          : tab === "Progress"
            ? "Small steps. Real progress."
            : tab === "Coach"
              ? "Your on-device coach."
              : "Make it yours.";
  const summary =
    tab === "Today"
      ? "A little intention. A little effort. All yours."
      : tab === "Training"
        ? "Evidence-based templates. Progressive overload built in."
        : tab === "Nutrition"
          ? "Keep track of what keeps you going."
          : tab === "Progress"
            ? "Your work, collected over time."
            : tab === "Coach"
              ? "Private, local training guidance grounded in your logbook."
              : "Your preferences, targets, and data.";
  function NutritionCard({ full = false }: { full?: boolean }) {
    return (
      <section className="panel nutrition-card">
        <SectionTitle
          title={full ? "Daily nutrition" : "Nutrition"}
          action={full ? "Add meal" : "View diary"}
          onClick={() => (full ? setModal("meal") : navigate("Nutrition"))}
        />
        <div className="calorie-summary">
          <div
            className="calorie-ring"
            style={{
              background: `conic-gradient(var(--ink) ${Math.min(100, (totals.calories / data.goals.calories) * 100)}%, var(--surface-3) 0)`,
            }}
          >
            <div>
              <Flame size={23} />
              <strong>{totals.calories.toLocaleString()}</strong>
              <span>kcal eaten</span>
            </div>
          </div>
          <div>
            <strong className="remaining">
              {Math.max(
                0,
                data.goals.calories - totals.calories,
              ).toLocaleString()}
            </strong>
            <p>kcal remaining</p>
            <span className="muted">
              of {data.goals.calories.toLocaleString()} kcal
            </span>
          </div>
        </div>
        <div className="macros">
          {(["protein", "carbs", "fat"] as const).map((key, i) => (
            <div key={key}>
              <div>
                <span>{key[0].toUpperCase() + key.slice(1)}</span>
                <strong>
                  {totals[key]}
                  <small> / {data.goals[key]} g</small>
                </strong>
              </div>
              <ProgressBar
                label={key}
                value={totals[key]}
                max={data.goals[key]}
                color={["solid", "mid", "subtle"][i]}
              />
            </div>
          ))}
        </div>
        {!full && (
          <button
            className="secondary full-width"
            onClick={() => setModal("meal")}
          >
            <Plus size={17} />
            Log a meal
          </button>
        )}
      </section>
    );
  }
  function WaterCard() {
    return (
      <section className="panel water-card">
        <SectionTitle title="Stay hydrated" />
        <div className="water-content">
          <span className="water-icon">
            <IconDroplet size={24} />
          </span>
          <div className="grow">
            <strong>
              {(water / 1000).toFixed(2)}{" "}
              <small>/ {(data.goals.water / 1000).toFixed(1)} L</small>
            </strong>
            <p>Small sips add up.</p>
          </div>
        </div>
        <div
          className="water-track"
          role="img"
          aria-label={`${water} of ${data.goals.water} milliliters`}
        >
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className={(water / data.goals.water) * 10 > i ? "filled" : ""}
            />
          ))}
        </div>
        <div className="water-actions">
          <button
            className="icon-button"
            disabled={water === 0}
            onClick={() => changeWater(-250)}
            aria-label="Remove 250 ml water"
          >
            <Minus size={17} />
          </button>
          <button
            className="secondary"
            disabled={water >= 10000}
            onClick={() => changeWater(250)}
          >
            <Plus size={17} />
            250 ml
          </button>
        </div>
      </section>
    );
  }
  if (view === "landing") {
    return <Landing onEnterApp={enterApp} onOpenDemo={openDemo} />;
  }
  if (view === "onboarding") {
    return (
      <Onboarding
        initialName={data.name}
        initialGoals={data.goals}
        onBackToLanding={() => {
          try {
            window.history.replaceState(null, "", "#landing");
          } catch {}
          setView("landing");
          window.scrollTo({ top: 0, behavior: "instant" });
        }}
        onComplete={completeOnboarding}
        onExploreDemo={openDemo}
      />
    );
  }
  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className="sidebar">
        <div
          className="sidebar-extend"
          aria-hidden="true"
          style={{ backgroundImage: `url(${asset("hero-training.jpg")})` }}
        />
        <button
          className="brand"
          onClick={() => navigate("Today")}
          aria-label="Arete home"
        >
          <img src={asset("mark.svg")} alt="" />
          <span>
            arete<span className="brand-dot">.</span>
          </span>
        </button>
        <span className="brand-subtitle">Your daily practice</span>
        <nav aria-label="Main navigation">
          {nav.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={tab === name ? "active" : ""}
              onClick={() => navigate(name)}
              aria-current={tab === name ? "page" : undefined}
            >
              <Icon size={20} />
              <span>{name}</span>
              {tab === name && <span className="active-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="install-card">
            <span className="install-symbol">
              <Smartphone size={23} />
            </span>
            <h3>A little closer.</h3>
            <p>
              Your daily practice,
              <br />
              on your Home Screen.
            </p>
            <button className="text-button" onClick={install}>
              Install Arete <Download size={15} />
            </button>
          </div>
          <button
            className={`sidebar-action ${tab === "Settings" ? "active" : ""}`}
            onClick={() => navigate("Settings")}
          >
            <SettingsIcon size={19} />
            Settings
          </button>
          <button
            className="sidebar-action"
            onClick={() => {
              try {
                window.history.replaceState(null, "", "#landing");
              } catch {}
              setView("landing");
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
          >
            <ArrowRight size={19} />
            Overview
          </button>
          <button className="sidebar-action" onClick={() => setModal("about")}>
            <CircleHelp size={19} />
            About Arete
          </button>
          <div className="local-state">
            {online ? <Wifi size={14} /> : <WifiOff size={14} />}
            <span>
              {online ? "Saved on your device" : "You’re offline. Keep going."}
            </span>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            Your space <ChevronRight size={14} />
            <strong>{tab}</strong>
          </div>
          <div className="topbar-right">
            <span className="today-date">
              {new Date().toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </span>
            <button
              className="mobile-settings icon-button"
              onClick={() => navigate("Settings")}
              aria-label="Open settings"
            >
              <SettingsIcon size={20} />
            </button>
            <button
              className="avatar"
              onClick={() => navigate("Settings")}
              aria-label="Edit your profile"
            >
              {data.name ? (
                data.name.slice(0, 1).toUpperCase()
              ) : (
                <span>a.</span>
              )}
            </button>
          </div>
        </header>
        <main id="main">
          <div className="page-heading">
            <div>
              <h1>{heading}</h1>
              <p>{summary}</p>
            </div>
            {tab === "Training" && (
              <button className="primary" onClick={() => start(0)}>
                <Plus size={18} />
                {data.draft ? "Resume workout" : "Start workout"}
              </button>
            )}
          </div>
          {data.demo && (
            <div className="banner demo-banner">
              <span>Demo journal · You’re exploring sample data.</span>
              <button onClick={exitDemo}>
                Back to my journal <X size={16} />
              </button>
            </div>
          )}
          {storageError && (
            <div className="banner error-banner" role="alert">
              {storageError}
              <button onClick={() => navigate("Settings")}>
                Open Settings
              </button>
            </div>
          )}
          {notice && (
            <div className="notice" role="status">
              <Check size={17} />
              <span>{notice}</span>
              <button
                className="icon-button"
                aria-label="Dismiss message"
                onClick={() => setNotice("")}
              >
                <X size={16} />
              </button>
            </div>
          )}
          {needRefresh && (
            <div className="banner">
              <span>A new version of Arete is ready.</span>
              <button onClick={() => updateServiceWorker(true)}>
                Update now
              </button>
            </div>
          )}
          {tab === "Today" && (
            <>
              <div className="dashboard-grid">
                <div className="dashboard-main">
                  <section className="training-hero">
                    <div className="hero-copy">
                      <span className="hero-tag">
                        <Dumbbell size={16} />
                        Your next session
                      </span>
                      <h2>
                        {data.draft ? data.draft.name : "Show up for yourself."}
                      </h2>
                      <p>
                        {data.draft
                          ? "Pick up right where you left off. Your sets are saved."
                          : routines[selectedRoutine].focus}
                      </p>
                      {!data.draft && (
                        <div
                          className="hero-routine-pills"
                          role="group"
                          aria-label="Choose session routine"
                        >
                          {routines.map((r, idx) => (
                            <button
                              key={r.name}
                              type="button"
                              aria-pressed={selectedRoutine === idx}
                              className={`hero-pill ${selectedRoutine === idx ? "active" : ""}`}
                              onClick={() => setSelectedRoutine(idx)}
                            >
                              {r.name}
                            </button>
                          ))}
                        </div>
                      )}
                      <div className="hero-meta">
                        <span>
                          <Clock size={15} />
                          About {routines[selectedRoutine].minutes} min
                        </span>
                        <span>
                          {routines[selectedRoutine].exercises.length} exercises
                        </span>
                      </div>
                      <button
                        className="primary"
                        onClick={() => start(selectedRoutine)}
                      >
                        {data.draft
                          ? "Resume workout"
                          : `Start ${routines[selectedRoutine].name.toLowerCase()}`}
                        <ArrowRight size={18} />
                      </button>
                    </div>
                    <img
                      className="hero-art"
                      src={asset("hero-training.jpg")}
                      alt="Matte-black dumbbell and water bottle on dark stone"
                    />
                  </section>
                  <section className="panel week-panel">
                    <SectionTitle
                      title="Your week"
                      action="View progress"
                      onClick={() => navigate("Progress")}
                    />
                    <div className="week-days">
                      {week.map((d) => {
                        const key = dayKey(d);
                        const completed = data.sessions.some(
                          (s) => s.date === key,
                        );
                        return (
                          <div
                            key={key}
                            className={`week-day ${key === today ? "today" : ""}`}
                          >
                            <span>
                              {d
                                .toLocaleDateString(undefined, {
                                  weekday: "short",
                                })
                                .slice(0, 3)}
                            </span>
                            <div className={completed ? "day-complete" : ""}>
                              {completed ? <Check size={20} /> : d.getDate()}
                            </div>
                            <span className="day-indicator">
                              {key === today
                                ? "Today"
                                : completed
                                  ? "Done"
                                  : "—"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="weekly-summary">
                      <span>
                        <Target size={16} />
                        <strong>
                          {weekSessions.length} of {data.goals.sessions}
                        </strong>{" "}
                        workouts this week
                      </span>
                      <span>
                        {Math.max(
                          0,
                          data.goals.sessions - weekSessions.length,
                        ) === 0
                          ? "Weekly goal reached"
                          : "One session at a time"}
                      </span>
                    </div>
                  </section>
                  <div className="mini-stats">
                    <Metric
                      label="Weekly volume"
                      value={weekVolume.toLocaleString()}
                      unit="kg"
                    >
                      <span className="metric-note">From completed sets</span>
                    </Metric>
                    <Metric
                      label="Training time"
                      value={Math.round(
                        weekSessions.reduce((a, s) => a + s.duration, 0) / 60,
                      )}
                      unit="min"
                    >
                      <span className="metric-note">
                        Time you made for yourself
                      </span>
                    </Metric>
                  </div>
                  <section className="recent-section">
                    <SectionTitle
                      title="Recently in your journal"
                      action="See all"
                      onClick={() => navigate("Progress")}
                    />
                    {data.sessions.length ? (
                      <button
                        className="recent-workout"
                        onClick={() =>
                          setSelectedSession(
                            data.sessions[data.sessions.length - 1],
                          )
                        }
                      >
                        <span className="list-icon">
                          <Dumbbell size={22} />
                        </span>
                        <span className="grow">
                          <strong>
                            {data.sessions[data.sessions.length - 1].name}
                          </strong>
                          <small>
                            {fmtDate(
                              data.sessions[data.sessions.length - 1].date,
                            )}
                          </small>
                        </span>
                        <span>
                          {setCount(data.sessions[data.sessions.length - 1])}{" "}
                          sets
                        </span>
                        <ChevronRight size={18} />
                      </button>
                    ) : (
                      <div className="journal-empty">
                        <span className="list-icon">
                          <Dumbbell size={22} />
                        </span>
                        <div>
                          <h3>Your story starts here.</h3>
                          <p>Finish a workout to add your first entry.</p>
                        </div>
                        <button className="text-button" onClick={openDemo}>
                          Explore a demo
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    )}
                  </section>
                </div>
                <div className="dashboard-side">
                  <NutritionCard />
                  <WaterCard />
                  <div className="daily-note">
                    <span className="note-line" />
                    <p>“We are what we repeatedly do.”</p>
                    <span>A reminder to return to the practice.</span>
                  </div>
                </div>
              </div>
            </>
          )}
          {tab === "Training" && (
            <>
              <section className="training-intro">
                <img
                  src={asset("training-banner.jpg")}
                  alt="Matte-black Olympic barbell and calibrated weight plates"
                />
                <div className="training-intro-copy">
                  <h2>
                    Your next chapter
                    <br />
                    starts with a set.
                  </h2>
                  <p>
                    Choose a routine, find your rhythm, and log as you go. Your
                    last weights will be here next time.
                  </p>
                </div>
              </section>
              <section className="panel target-explorer">
                <div className="target-explorer-visual">
                  <Body3D
                    muscles={
                      previewExercise !== null
                        ? [
                            routines[previewRoutine].exercises[
                              previewExercise
                            ][1],
                          ]
                        : Array.from(
                            new Set(
                              routines[previewRoutine].exercises.map(
                                (e) => e[1],
                              ),
                            ),
                          )
                    }
                  />
                </div>
                <div className="target-explorer-info">
                  <SectionTitle title="3D muscle focus & form blueprint" />
                  <p className="muted">
                    Select a routine or lift to illuminate targeted muscle
                    groups on the anatomical model and inspect Setup → Peak
                    form.
                  </p>
                  <div
                    className="explorer-tabs"
                    role="group"
                    aria-label="Inspect routine muscles"
                  >
                    {routines.map((r, idx) => (
                      <button
                        key={r.name}
                        type="button"
                        aria-pressed={previewRoutine === idx}
                        className={`hero-pill ${previewRoutine === idx ? "active" : ""}`}
                        onClick={() => {
                          setPreviewRoutine(idx);
                          setPreviewExercise(null);
                        }}
                      >
                        {r.name}
                      </button>
                    ))}
                  </div>
                  <div
                    className="explorer-lifts"
                    role="group"
                    aria-label="Inspect exercise form"
                  >
                    {routines[previewRoutine].exercises.map((ex, ei) => (
                      <button
                        key={ex[0]}
                        type="button"
                        aria-pressed={previewExercise === ei}
                        className={`explorer-lift-chip ${previewExercise === ei ? "active" : ""}`}
                        onClick={() =>
                          setPreviewExercise(previewExercise === ei ? null : ei)
                        }
                      >
                        <strong>{ex[0]}</strong>
                        <span>{ex[1]}</span>
                      </button>
                    ))}
                  </div>
                  <FormGuide
                    exerciseName={
                      routines[previewRoutine].exercises[
                        previewExercise ?? 0
                      ][0]
                    }
                  />
                </div>
              </section>
              <SectionTitle title="Your routines" />
              <div className="routine-grid">
                {routines.map((routine, i) => (
                  <section
                    className={`panel routine-card ${routine.color}`}
                    key={routine.name}
                  >
                    <div className="routine-visual">
                      <img
                        src={asset(ROUTINE_ART[i % ROUTINE_ART.length])}
                        alt=""
                        aria-hidden="true"
                      />
                    </div>
                    <div className="routine-body">
                      <span className="routine-icon">
                        <IconBarbell size={24} />
                      </span>
                      <h2>{routine.name}</h2>
                      <p>{routine.focus}</p>
                      <span className="routine-meta">
                        {routine.minutes} min · {routine.exercises.length}{" "}
                        exercises · {routine.exercises.length * 3} sets
                      </span>
                      <ul>
                        {routine.exercises.map(([name]) => (
                          <li key={name}>{name}</li>
                        ))}
                      </ul>
                      <button
                        className="secondary full-width"
                        onClick={() => start(i)}
                      >
                        <Play size={16} />
                        {data.draft ? "Resume active workout" : "Start routine"}
                      </button>
                    </div>
                  </section>
                ))}
              </div>
              <p className="helper">
                These are starting templates. Adjust weights and reps during
                your session to suit your ability and training plan.
              </p>
            </>
          )}
          {tab === "Nutrition" && (
            <>
              <section className="nutrition-banner">
                <img
                  src={asset("art-nutrition.svg")}
                  alt="Minimalist monochrome stoneware bowl and liquid glass carafe"
                />
                <div className="nutrition-banner-copy">
                  <h2>Fuel with clarity.</h2>
                  <p>
                    Tap a quick staple below or enter exact packaging macros.
                  </p>
                  <div className="quick-meal-chips">
                    {QUICK_MEALS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        className="quick-meal-chip"
                        onClick={() => quickLogMeal(preset)}
                      >
                        <Plus size={14} />
                        <span>{preset.name}</span>
                        <small>{preset.calories} kcal</small>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
              <div className="diary-toolbar">
                <div className="date-picker">
                  <button
                    className="icon-button"
                    aria-label="Previous day"
                    onClick={() => {
                      const d = new Date(nutritionDate + "T12:00:00");
                      d.setDate(d.getDate() - 1);
                      setNutritionDate(dayKey(d));
                    }}
                  >
                    <ChevronLeft size={19} />
                  </button>
                  <input
                    type="date"
                    aria-label="Nutrition date"
                    value={nutritionDate}
                    onChange={(e) =>
                      e.target.value && setNutritionDate(e.target.value)
                    }
                  />
                  <button
                    className="icon-button"
                    aria-label="Next day"
                    onClick={() => {
                      const d = new Date(nutritionDate + "T12:00:00");
                      d.setDate(d.getDate() + 1);
                      setNutritionDate(dayKey(d));
                    }}
                  >
                    <ChevronRight size={19} />
                  </button>
                </div>
                <button className="primary" onClick={() => setModal("meal")}>
                  <Plus size={18} />
                  Log a meal
                </button>
              </div>
              <div className="nutrition-layout">
                <div>
                  <NutritionCard full />
                  <section className="meal-diary">
                    <SectionTitle title="Food diary" />
                    {meals.length === 0 ? (
                      <section className="panel">
                        <Empty title="Make your first food entry">
                          Add a meal and its nutrition information to start your
                          diary.
                        </Empty>
                      </section>
                    ) : (
                      ["Breakfast", "Lunch", "Dinner", "Snack"].map((type) => {
                        const items = meals.filter((m) => m.type === type);
                        return (
                          items.length > 0 && (
                            <section className="panel meal-group" key={type}>
                              <div className="section-title">
                                <h3>{type}</h3>
                                <span>
                                  {items.reduce((a, m) => a + m.calories, 0)}{" "}
                                  kcal
                                </span>
                              </div>
                              {items.map((meal) => (
                                <div className="meal-row" key={meal.id}>
                                  <span className="list-icon meal">
                                    <Leaf size={21} />
                                  </span>
                                  <div className="grow">
                                    <strong>{meal.name}</strong>
                                    <small>
                                      P {meal.protein} g · C {meal.carbs} g · F{" "}
                                      {meal.fat} g
                                    </small>
                                  </div>
                                  <span>{meal.calories} kcal</span>
                                  <button
                                    className="icon-button"
                                    aria-label={`Delete ${meal.name}`}
                                    onClick={() => {
                                      setData({
                                        ...data,
                                        meals: data.meals.filter(
                                          (m) => m.id !== meal.id,
                                        ),
                                      });
                                      setNotice("Meal removed.");
                                    }}
                                  >
                                    <Trash2 size={17} />
                                  </button>
                                </div>
                              ))}
                            </section>
                          )
                        );
                      })
                    )}
                  </section>
                </div>
                <div>
                  <WaterCard />
                  <div className="nutrition-note">
                    <Utensils size={24} />
                    <h3>Keep it simple.</h3>
                    <p>
                      Use the nutrition information on your food packaging, or
                      your best estimate. A useful record doesn’t need to be
                      perfect.
                    </p>
                    <button
                      className="text-button"
                      onClick={() => navigate("Settings")}
                    >
                      Adjust your targets
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
          {tab === "Progress" && (
            <Progress
              data={data}
              onWeight={() => setModal("weight")}
              onSession={setSelectedSession}
              onDeleteWeight={(id) =>
                setData({
                  ...data,
                  weights: data.weights.filter((w) => w.id !== id),
                })
              }
            />
          )}
          {tab === "Coach" && <Coach data={data} />}
          {tab === "Settings" && (
            <Settings
              key={String(data.demo)}
              data={data}
              update={updateSettings}
              install={install}
              onDemo={openDemo}
              storageError={storageError}
            />
          )}
          <footer className="page-footer">
            <span>
              arete. <span>Practice, not perfection.</span>
            </span>
            <span>Made for your everyday.</span>
          </footer>
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {nav.map(({ name, icon: Icon }) => (
          <button
            key={name}
            className={tab === name ? "active" : ""}
            aria-current={tab === name ? "page" : undefined}
            onClick={() => navigate(name)}
          >
            <Icon size={21} />
            <span>{name}</span>
          </button>
        ))}
      </nav>
      {data.draft && workoutOpen && (
        <Workout
          draft={data.draft}
          history={data.sessions}
          onChange={(draft) => setData({ ...data, draft })}
          onClose={() => setWorkoutOpen(false)}
          onFinish={finishWorkout}
          onDiscard={() => {
            setData({ ...data, draft: null });
            setWorkoutOpen(false);
          }}
        />
      )}
      {modal === "meal" && (
        <Modal title="Log a meal" onClose={() => setModal(null)}>
          <p className="muted">
            {fmtDate(date)} · Enter the totals for your portion.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const meal: Meal = {
                id: uid(),
                date,
                name: String(f.get("name")).trim(),
                type: f.get("type") as Meal["type"],
                calories: Number(f.get("calories")),
                protein: Number(f.get("protein")),
                carbs: Number(f.get("carbs")),
                fat: Number(f.get("fat")),
              };
              if (!meal.name) return;
              setData({ ...data, meals: [...data.meals, meal] });
              setModal(null);
              setNotice("Meal saved to your diary.");
            }}
          >
            <label>
              Meal name
              <input
                name="name"
                placeholder="e.g. Chicken, rice & greens"
                required
                maxLength={100}
                autoFocus
              />
            </label>
            <label>
              Meal
              <select name="type">
                <option>Breakfast</option>
                <option>Lunch</option>
                <option>Dinner</option>
                <option>Snack</option>
              </select>
            </label>
            <div className="form-grid">
              {[
                ["calories", "Calories (kcal)"],
                ["protein", "Protein (g)"],
                ["carbs", "Carbs (g)"],
                ["fat", "Fat (g)"],
              ].map(([key, label]) => (
                <label key={key}>
                  {label}
                  <input
                    name={key}
                    type="number"
                    min={0}
                    max={100000}
                    step="1"
                    required
                    placeholder="0"
                  />
                </label>
              ))}
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button className="primary" type="submit">
                Save meal
                <Check size={17} />
              </button>
            </div>
          </form>
        </Modal>
      )}
      {modal === "weight" && (
        <Modal title="Log body weight" onClose={() => setModal(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const key = String(f.get("date"));
              setData({
                ...data,
                weights: [
                  ...data.weights.filter((w) => w.date !== key),
                  { id: uid(), date: key, value: Number(f.get("weight")) },
                ],
              });
              setModal(null);
              setNotice("Body weight saved.");
            }}
          >
            <label>
              Weight (kg)
              <input
                name="weight"
                type="number"
                step="0.1"
                min="20"
                max="500"
                placeholder="72.0"
                required
                autoFocus
              />
            </label>
            <label>
              Date
              <input
                type="date"
                name="date"
                defaultValue={today}
                max={today}
                required
              />
            </label>
            <p className="helper">
              Saving an entry replaces any measurement for the same day.
            </p>
            <button className="primary" type="submit">
              Save measurement
            </button>
          </form>
        </Modal>
      )}
      {modal === "install" && (
        <Modal title="Keep Arete close" onClose={() => setModal(null)}>
          <div className="install-modal-mark">
            <img src={asset("mark.svg")} alt="Arete app icon" />
            <h3>Your practice. One tap away.</h3>
          </div>
          <p>
            Installation requires a secure HTTPS site, or localhost during
            development.
          </p>
          <ol className="install-instructions">
            <li>
              <strong>iPhone or iPad</strong>
              <p>
                Open Arete in Safari. Tap Share, then Add to Home Screen.
                Confirm with Add.
              </p>
            </li>
            <li>
              <strong>Android</strong>
              <p>
                In Chrome, open the browser menu and choose Install app or Add
                to Home screen.
              </p>
            </li>
            <li>
              <strong>Desktop</strong>
              <p>
                Look for the install icon in Chrome or Edge’s address bar. On
                supported macOS versions, Safari offers File → Add to Dock.
              </p>
            </li>
          </ol>
          <p className="helper">
            Once loaded, Arete works offline. Availability varies by browser.
            Your entries belong to the browser or installed app where you create
            them; export a backup before switching.
          </p>
          <button className="primary full-width" onClick={() => setModal(null)}>
            Got it
          </button>
        </Modal>
      )}
      {modal === "about" && (
        <Modal title="A little about Arete" onClose={() => setModal(null)}>
          <div className="about-wordmark">arete.</div>
          <p>
            <strong>Excellence, through practice.</strong>
          </p>
          <p>
            Arete takes its name from the Ancient Greek <em>aretē</em>, meaning
            excellence or virtue. Here, it means making room for your own
            progress.
          </p>
          <p>
            This is your personal journal for training, nutrition and the small
            steps in between. Your data stays on this device.
          </p>
          <a
            href="https://en.wiktionary.org/wiki/arete"
            target="_blank"
            rel="noreferrer"
            className="text-button"
          >
            Explore the word’s meaning
            <ArrowRight size={16} />
          </a>
          <p className="helper">
            Version 0.1 · No account or analytics. Training and nutrition
            templates are not medical advice.
          </p>
        </Modal>
      )}
      {selectedSession && (
        <Modal
          title={selectedSession.name}
          onClose={() => {
            setSelectedSession(null);
            setDeleteSession(false);
          }}
        >
          <p className="muted">{fmtDate(selectedSession.date)}</p>
          <div className="session-overview">
            <span>{setCount(selectedSession)} sets</span>
            <span>{volume(selectedSession).toLocaleString()} kg lifted</span>
            <span>
              {Math.max(1, Math.round(selectedSession.duration / 60))} min
            </span>
          </div>
          <div className="simple-list session-detail">
            {selectedSession.exercises.map((e) => (
              <div key={e.id}>
                <strong>{e.name}</strong>
                <span>
                  {e.sets.map((s) => `${s.weight} kg × ${s.reps}`).join(" / ")}
                </span>
              </div>
            ))}
          </div>
          {deleteSession ? (
            <div className="confirm-box">
              <p>Delete this workout from your journal?</p>
              <button
                className="danger-button"
                onClick={() => {
                  setData({
                    ...data,
                    sessions: data.sessions.filter(
                      (s) => s.id !== selectedSession.id,
                    ),
                  });
                  setSelectedSession(null);
                  setDeleteSession(false);
                  setNotice("Workout deleted.");
                }}
              >
                Delete workout
              </button>
              <button
                className="secondary"
                onClick={() => setDeleteSession(false)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="modal-actions">
              <button
                className="text-button danger"
                onClick={() => setDeleteSession(true)}
              >
                Delete workout
              </button>
              <button
                className="primary"
                onClick={() => setSelectedSession(null)}
              >
                Done
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
