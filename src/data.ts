import { z } from "zod";
export const dayKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const uid = () => crypto.randomUUID();
const positive = z.number().finite().min(0).max(100000);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const setSchema = z.object({
  weight: positive,
  reps: z.number().int().min(0).max(1000),
  done: z.boolean(),
});
const exerciseSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100),
  muscle: z.string().max(60),
  sets: z.array(setSchema).min(1).max(30),
});
const sessionSchema = z.object({
  id: z.string(),
  name: z.string().max(100),
  date: day,
  started: z.number(),
  duration: positive,
  exercises: z.array(exerciseSchema).min(1).max(30),
});
export const schema = z.object({
  version: z.literal(1),
  name: z.string().max(40),
  goals: z.object({
    calories: z.number().min(500).max(10000),
    protein: positive,
    carbs: positive,
    fat: positive,
    water: z.number().min(250).max(10000),
    sessions: z.number().int().min(1).max(7),
  }),
  sessions: z.array(sessionSchema).max(10000),
  draft: sessionSchema.nullable(),
  meals: z
    .array(
      z.object({
        id: z.string(),
        date: day,
        name: z.string().min(1).max(100),
        type: z.enum(["Breakfast", "Lunch", "Dinner", "Snack"]),
        calories: positive,
        protein: positive,
        carbs: positive,
        fat: positive,
      }),
    )
    .max(30000),
  water: z.record(day, positive),
  weights: z
    .array(
      z.object({
        id: z.string(),
        date: day,
        value: z.number().min(20).max(500),
      }),
    )
    .max(10000),
  demo: z.boolean(),
});
export type Store = z.infer<typeof schema>;
export type Session = Store["sessions"][number];
export type Meal = Store["meals"][number];
export const fresh = (): Store => ({
  version: 1,
  name: "",
  goals: {
    calories: 2200,
    protein: 140,
    carbs: 260,
    fat: 70,
    water: 2500,
    sessions: 3,
  },
  sessions: [],
  draft: null,
  meals: [],
  water: {},
  weights: [],
  demo: false,
});
export const STORAGE_KEY = "arete.v1";
export function readStore(): { data: Store; error: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return { data: raw ? schema.parse(JSON.parse(raw)) : fresh(), error: "" };
  } catch {
    return {
      data: fresh(),
      error:
        "Saved data could not be read. Export the existing data from Settings before resetting it. Changes will not overwrite the unreadable data.",
    };
  }
}

export type ExerciseTemplate = readonly [
  name: string,
  muscle: string,
  weight: number,
  reps: number,
  restSeconds: number,
  rir: string,
  cue: string,
];

export const routines = [
  {
    name: "Upper body",
    focus: "Horizontal push, pull & shoulders · 1–2 RIR",
    minutes: 50,
    color: "blue",
    exercises: [
      [
        "Bench press",
        "Chest",
        40,
        8,
        90,
        "2 RIR",
        "Pause softly on the chest; drive feet and press explosively.",
      ],
      [
        "Bent-over row",
        "Back",
        30,
        10,
        120,
        "1–2 RIR",
        "Hinge 45°, pull elbows toward hips, control the eccentric.",
      ],
      [
        "Shoulder press",
        "Shoulders",
        12,
        8,
        120,
        "2 RIR",
        "Brace ribs down; press overhead without leaning back.",
      ],
      [
        "Lat pulldown",
        "Back",
        35,
        10,
        90,
        "1–2 RIR",
        "Full overhead stretch; pull elbows straight down to ribs.",
      ],
      [
        "Lateral raise",
        "Shoulders",
        6,
        15,
        60,
        "1 RIR",
        "Lead slightly with elbows in the scapular plane; zero swing.",
      ],
    ] as readonly ExerciseTemplate[],
  },
  {
    name: "Lower body",
    focus: "Quads, hamstrings & posterior chain · 1–2 RIR",
    minutes: 50,
    color: "green",
    exercises: [
      [
        "Goblet squat",
        "Quads",
        16,
        8,
        120,
        "2 RIR",
        "Control 2–3s descent to full depth; drive knees over toes.",
      ],
      [
        "Romanian deadlift",
        "Hamstrings",
        40,
        10,
        120,
        "1–2 RIR",
        "Push hips back with soft knees; feel deep hamstring stretch.",
      ],
      [
        "Bulgarian split squat",
        "Glutes",
        10,
        10,
        90,
        "1–2 RIR",
        "Slight forward torso lean; load the front leg smoothly.",
      ],
      [
        "Seated leg curl",
        "Hamstrings",
        30,
        12,
        75,
        "1 RIR",
        "Lock thighs under pad; pause 1s at full contraction.",
      ],
      [
        "Calf raise",
        "Calves",
        20,
        15,
        60,
        "0–1 RIR",
        "Pause 2s in the bottom stretch; press cleanly through big toe.",
      ],
    ] as readonly ExerciseTemplate[],
  },
  {
    name: "Full body",
    focus: "Athletic compounds & core · 2 RIR",
    minutes: 40,
    color: "orange",
    exercises: [
      [
        "Goblet squat",
        "Quads",
        16,
        10,
        120,
        "2 RIR",
        "Stay upright; breathe into your brace before every rep.",
      ],
      [
        "Dumbbell floor press",
        "Chest",
        14,
        10,
        90,
        "2 RIR",
        "Touch triceps lightly to the floor; reset tension and press.",
      ],
      [
        "One-arm row",
        "Back",
        14,
        12,
        90,
        "1–2 RIR",
        "Keep hips square; stretch the lat at the bottom of each rep.",
      ],
      [
        "Glute bridge",
        "Glutes",
        20,
        15,
        75,
        "1 RIR",
        "Posterior pelvic tilt at top; hold peak squeeze for 1s.",
      ],
      [
        "Dead bug",
        "Core",
        0,
        12,
        60,
        "2 RIR",
        "Keep lower back pressed flat into the floor as limbs extend.",
      ],
    ] as readonly ExerciseTemplate[],
  },
  {
    name: "Push & Pull",
    focus: "Incline, vertical pull & arms · 1–2 RIR",
    minutes: 45,
    color: "mono",
    exercises: [
      [
        "Incline dumbbell press",
        "Chest",
        14,
        10,
        120,
        "1–2 RIR",
        "30° bench angle; deep chest stretch at the bottom.",
      ],
      [
        "Lat pulldown",
        "Back",
        35,
        10,
        120,
        "1–2 RIR",
        "Drive elbows down and inward; pause briefly near collarbone.",
      ],
      [
        "Cable row",
        "Back",
        35,
        12,
        90,
        "1 RIR",
        "Allow scapulae to protract forward, then retract cleanly.",
      ],
      [
        "Dumbbell curl",
        "Biceps",
        10,
        12,
        60,
        "1 RIR",
        "Pin elbows by ribs; supinate wrists through the top half.",
      ],
      [
        "Overhead triceps extension",
        "Triceps",
        12,
        12,
        60,
        "1 RIR",
        "Full stretch behind the head; extend smoothly without flaring.",
      ],
    ] as readonly ExerciseTemplate[],
  },
] as const;

export function exerciseGuide(name: string) {
  for (const r of routines) {
    const match = r.exercises.find((e) => e[0] === name);
    if (match) {
      return {
        restSeconds: match[4],
        rir: match[5],
        cue: match[6],
      };
    }
  }
  return {
    restSeconds: 90,
    rir: "1–2 RIR",
    cue: "Control the lowering phase.",
  };
}

/** Epley estimated 1-rep max for weighted sets (1–15 reps). */
export const estimated1RM = (weight: number, reps: number) => {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weight * 10) / 10;
  return Math.round(weight * (1 + Math.min(reps, 15) / 30) * 10) / 10;
};

export function makeSession(index: number, history: Session[]): Session {
  const routine = routines[index] ?? routines[0];
  return {
    id: uid(),
    name: routine.name,
    date: dayKey(),
    started: Date.now(),
    duration: 0,
    exercises: routine.exercises.map(([name, muscle, weight, reps]) => {
      const previous = [...history]
        .reverse()
        .flatMap((s) => s.exercises)
        .find((e) => e.name === name);
      const sets = previous?.sets.filter((s) => s.done);
      return {
        id: uid(),
        name,
        muscle,
        sets: Array.from({ length: 3 }, (_, i) => ({
          weight: sets?.[i]?.weight ?? weight,
          reps: sets?.[i]?.reps ?? reps,
          done: false,
        })),
      };
    }),
  };
}
export const volume = (session: Session) =>
  session.exercises.reduce(
    (total, ex) =>
      total +
      ex.sets
        .filter((s) => s.done)
        .reduce((sum, s) => sum + s.weight * s.reps, 0),
    0,
  );
export const setCount = (session: Session) =>
  session.exercises.reduce(
    (n, ex) => n + ex.sets.filter((s) => s.done).length,
    0,
  );
export function weekDates(offset = 0) {
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  now.setDate(now.getDate() - ((now.getDay() + 6) % 7) + offset * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    return d;
  });
}
export function demoStore(): Store {
  const data = fresh();
  data.demo = true;
  data.name = "Alex";
  for (let i = 75; i >= 1; i--) {
    if (i % 7 === 0 || i % 3 === 0 || i % 11 === 0) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const s = makeSession(i % routines.length, []);
      s.date = dayKey(date);
      s.started = date.getTime();
      s.duration = 2400 + (i % 6) * 180;
      s.exercises.forEach((e) =>
        e.sets.forEach((set) => {
          set.done = true;
          if (set.weight > 0) {
            set.weight += Math.floor((76 - i) / 21) * 2.5;
          }
        }),
      );
      data.sessions.push(s);
    }
  }
  data.meals = [
    {
      id: uid(),
      date: dayKey(),
      name: "Oats, banana & Greek yogurt",
      type: "Breakfast",
      calories: 420,
      protein: 28,
      carbs: 60,
      fat: 8,
    },
    {
      id: uid(),
      date: dayKey(),
      name: "Chicken, rice & greens",
      type: "Lunch",
      calories: 610,
      protein: 48,
      carbs: 72,
      fat: 15,
    },
  ];
  data.water[dayKey()] = 1250;
  data.weights = [28, 21, 14, 7, 0].map((ago, i) => {
    const d = new Date();
    d.setDate(d.getDate() - ago);
    return {
      id: uid(),
      date: dayKey(d),
      value: Math.round((73.0 - i * 0.2) * 10) / 10,
    };
  });
  return data;
}
