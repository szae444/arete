import {
  dayKey,
  estimated1RM,
  routines,
  setCount,
  volume,
  weekDates,
} from "./data";
import type { Store } from "./data";

export function buildContextFacts(data: Store): string {
  const today = dayKey();
  const week = weekDates();
  const weekSessions = data.sessions.filter((s) =>
    week.some((d) => dayKey(d) === s.date),
  );
  const weekVol = weekSessions.reduce((sum, s) => sum + volume(s), 0);
  const mealsToday = data.meals.filter((m) => m.date === today);
  const cal = mealsToday.reduce((a, m) => a + m.calories, 0);
  const prot = mealsToday.reduce((a, m) => a + m.protein, 0);
  const carbs = mealsToday.reduce((a, m) => a + m.carbs, 0);
  const fat = mealsToday.reduce((a, m) => a + m.fat, 0);
  const water = data.water[today] ?? 0;
  const lastSession = data.sessions[data.sessions.length - 1];
  const latestWeight = [...data.weights]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-1)[0];

  const lines = [
    `User name: ${data.name || "Athlete"}`,
    `Weekly target: ${data.goals.sessions} workouts/week. Completed this week: ${weekSessions.length} (${weekVol.toLocaleString()} kg total volume).`,
    `Lifetime workouts logged: ${data.sessions.length}.`,
    lastSession
      ? `Last workout: ${lastSession.name} on ${lastSession.date} (${setCount(lastSession)} sets, ${volume(lastSession).toLocaleString()} kg).`
      : "Last workout: none yet.",
    `Today's nutrition: ${cal} / ${data.goals.calories} kcal, Protein ${prot} / ${data.goals.protein} g, Carbs ${carbs} / ${data.goals.carbs} g, Fat ${fat} / ${data.goals.fat} g.`,
    `Today's hydration: ${water} / ${data.goals.water} ml.`,
    latestWeight
      ? `Latest body weight: ${latestWeight.value} kg (${latestWeight.date}).`
      : "Body weight: not logged yet.",
  ];
  return lines.join("\n");
}

function nextRoutineSuggestion(data: Store): { name: string; focus: string } {
  const last = data.sessions[data.sessions.length - 1];
  if (!last) return { name: routines[0].name, focus: routines[0].focus };
  const idx = routines.findIndex((r) => r.name === last.name);
  const next = routines[(idx + 1) % routines.length];
  return { name: next.name, focus: next.focus };
}

/**
 * Instant, zero-download local training intelligence.
 * Returns an exact data-grounded reply for common training/nutrition/progress queries,
 * or null if the prompt is open-ended and should be routed to the on-device WebLLM.
 */
export function instantCoachReply(raw: string, data: Store): string | null {
  const q = raw.toLowerCase().trim();
  const today = dayKey();
  const week = weekDates();
  const weekSessions = data.sessions.filter((s) =>
    week.some((d) => dayKey(d) === s.date),
  );
  const weekVol = weekSessions.reduce((sum, s) => sum + volume(s), 0);
  const mealsToday = data.meals.filter((m) => m.date === today);
  const cal = mealsToday.reduce((a, m) => a + m.calories, 0);
  const prot = mealsToday.reduce((a, m) => a + m.protein, 0);
  const water = data.water[today] ?? 0;

  if (
    /what.*(train|lift|workout|session)|next workout|today.*workout|recommend/i.test(
      q,
    )
  ) {
    const next = nextRoutineSuggestion(data);
    const remaining = Math.max(0, data.goals.sessions - weekSessions.length);
    return `Next up: **${next.name}** (${next.focus}). You have logged ${weekSessions.length} of ${data.goals.sessions} sessions this week${remaining > 0 ? ` (${remaining} left to hit your weekly target)` : " — weekly target reached"}. Aim for 1–2 reps in reserve on your working sets and add 2.5 kg once you clear the top of your rep range cleanly.`;
  }

  if (/protein|calorie|macro|eat|meal|nutrition|diet|food/i.test(q)) {
    const remCal = Math.max(0, data.goals.calories - cal);
    const remProt = Math.max(0, data.goals.protein - prot);
    return `Today you've logged **${cal.toLocaleString()} / ${data.goals.calories.toLocaleString()} kcal** and **${prot} / ${data.goals.protein} g protein**. You have ${remCal.toLocaleString()} kcal and ${remProt} g protein remaining${remProt > 35 ? " — a lean protein anchor (chicken, eggs, Greek yogurt, or tofu) will close most of that gap cleanly." : " — you're right on pace."}`;
  }

  if (/water|hydrat|drink/i.test(q)) {
    const rem = Math.max(0, data.goals.water - water);
    return `Hydration today is **${(water / 1000).toFixed(2)} L / ${(data.goals.water / 1000).toFixed(1)} L** (${rem} ml left). Aim for 250–500 ml before your next session to keep force output and focus sharp.`;
  }

  if (/progress|volume|pr|record|1rm|strong|trend|review/i.test(q)) {
    if (data.sessions.length === 0) {
      return `No completed sessions logged yet — start your first **Upper body** session to establish baseline loads. Once you finish a workout, Arete tracks your 16-week consistency heatmap, weekly volume, and estimated 1RM automatically.`;
    }
    let topName = "";
    let topWeight = 0;
    let topE1rm = 0;
    data.sessions.forEach((s) =>
      s.exercises.forEach((e) =>
        e.sets
          .filter((set) => set.done && set.weight > 0)
          .forEach((set) => {
            if (set.weight > topWeight) {
              topWeight = set.weight;
              topName = e.name;
              topE1rm = estimated1RM(set.weight, set.reps);
            }
          }),
      ),
    );
    return `You have completed **${data.sessions.length} total workouts** and **${weekVol.toLocaleString()} kg** of volume across ${weekSessions.length} ${weekSessions.length === 1 ? "session" : "sessions"} this week.${topName ? ` Your heaviest recorded lift is **${topName}** at **${topWeight} kg** (est. 1RM ${topE1rm} kg).` : ""} Keep adding 1 rep per session or 2.5 kg when all sets feel crisp at 2 RIR.`;
  }

  if (/rir|double progression|overload|rest|deload|hypertrophy/i.test(q)) {
    return `**Double progression + RIR:** Keep most working sets at **1–2 RIR** (1–2 clean reps left in the tank). Rest **2 minutes** on heavy compounds (squats, presses, rows) and **60–90 seconds** on isolations. Once you hit the target reps across all 3 sets with clean form, increase weight by 2.5 kg next session. Take a half-volume deload week every 6–10 weeks if fatigue builds up.`;
  }

  return null;
}

export function fallbackCoachReply(data: Store): string {
  const next = nextRoutineSuggestion(data);
  const today = dayKey();
  const mealsToday = data.meals.filter((m) => m.date === today);
  const cal = mealsToday.reduce((a, m) => a + m.calories, 0);
  const prot = mealsToday.reduce((a, m) => a + m.protein, 0);
  return `Here's your snapshot: next recommended session is **${next.name}**, you've logged **${cal.toLocaleString()} / ${data.goals.calories.toLocaleString()} kcal** (${prot} g protein) today, and **${data.sessions.length}** total workouts overall. Ask about your next workout, protein pacing, volume trends, or enable the on-device Local LLM above for open-ended coaching.`;
}
