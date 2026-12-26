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
export const routines = [
  {
    name: "Upper body",
    focus: "Chest, back & shoulders",
    minutes: 45,
    color: "blue",
    exercises: [
      ["Bench press", "Chest", 40, 10],
      ["Bent-over row", "Back", 30, 10],
      ["Shoulder press", "Shoulders", 12, 10],
      ["Lat pulldown", "Back", 35, 12],
    ],
  },
  {
    name: "Lower body",
    focus: "Quads, glutes & hamstrings",
    minutes: 45,
    color: "green",
    exercises: [
      ["Goblet squat", "Quads", 16, 12],
      ["Romanian deadlift", "Hamstrings", 40, 10],
      ["Reverse lunge", "Glutes", 10, 10],
      ["Calf raise", "Calves", 20, 15],
    ],
  },
  {
    name: "Full body",
    focus: "A little of everything",
    minutes: 35,
    color: "orange",
    exercises: [
      ["Goblet squat", "Quads", 16, 10],
      ["Dumbbell floor press", "Chest", 12, 10],
      ["One-arm row", "Back", 12, 12],
      ["Glute bridge", "Glutes", 0, 15],
    ],
  },
] as const;
export function makeSession(index: number, history: Session[]): Session {
  const routine = routines[index];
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
  for (let i = 20; i >= 1; i--) {
    if (i % 7 === 0 || i % 3 === 0) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const s = makeSession(i % 3, []);
      s.date = dayKey(date);
      s.started = date.getTime();
      s.duration = 2400 + i * 30;
      s.exercises.forEach((e) =>
        e.sets.forEach((set) => {
          set.done = true;
          set.weight += Math.floor((21 - i) / 7) * 2.5;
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
  data.weights = [14, 7, 0].map((ago, i) => {
    const d = new Date();
    d.setDate(d.getDate() - ago);
    return { id: uid(), date: dayKey(d), value: 72.5 - i * 0.2 };
  });
  return data;
}
