/**
 * Non-human articulated geometric mannequin Form Guides (2-phase Start → Peak blueprints).
 * Uses the same Bauhaus / Dieter Rams sculptural automaton silhouette as Body3D.
 */

type Pattern =
  | "horizontal-press"
  | "incline-press"
  | "row"
  | "vertical-press"
  | "pulldown"
  | "lateral-raise"
  | "squat"
  | "hinge"
  | "split-squat"
  | "leg-curl"
  | "calf-raise"
  | "glute-bridge"
  | "dead-bug"
  | "curl"
  | "triceps";

type FormSpec = {
  pattern: Pattern;
  setup: string;
  peak: string;
  keyCheck: string;
};

const FORM_SPECS: Record<string, FormSpec> = {
  "Bench press": {
    pattern: "horizontal-press",
    setup: "Retract shoulder blades, lower bar softly to mid-chest.",
    peak: "Press vertically to locked arms while keeping glutes planted.",
    keyCheck: "45° elbow tuck · wrists stacked directly over elbows",
  },
  "Dumbbell floor press": {
    pattern: "horizontal-press",
    setup: "Lie flat with knees bent; lower elbows lightly to floor.",
    peak: "Pause 1 second on floor, then drive dumbbells straight up.",
    keyCheck: "Neutral or 45° grip · controlled touchdown",
  },
  "Incline dumbbell press": {
    pattern: "incline-press",
    setup: "30° bench; lower dumbbells deep beside upper chest.",
    peak: "Press upward in a slight arc without clanking weights.",
    keyCheck: "Keep upper back pinned · full bottom stretch",
  },
  "Bent-over row": {
    pattern: "row",
    setup: "Hinge 45° at hips with neutral spine; arms hanging straight.",
    peak: "Pull elbows back toward hips and squeeze lats 1 second.",
    keyCheck: "Zero lower-back rounding · control 2s descent",
  },
  "One-arm row": {
    pattern: "row",
    setup: "Brace free hand on bench; let shoulder protract cleanly.",
    peak: "Drive elbow toward hip pocket while keeping torso square.",
    keyCheck: "No torso twisting · full stretch at bottom",
  },
  "Cable row": {
    pattern: "row",
    setup: "Sit tall with slight knee bend; reach forward with shoulders.",
    peak: "Pull handle to lower ribs as shoulder blades retract.",
    keyCheck: "Chest proud · avoid leaning way back",
  },
  "Shoulder press": {
    pattern: "vertical-press",
    setup:
      "Brace ribs down; start dumbbells at ear level, elbows slightly forward.",
    peak: "Press overhead until biceps align cleanly beside ears.",
    keyCheck: "Glutes braced · no lower-back hyperextension",
  },
  "Lat pulldown": {
    pattern: "pulldown",
    setup: "Full overhead reach with shoulders elevated for lat stretch.",
    peak: "Pull elbows down and inward until bar reaches upper chest.",
    keyCheck: "Lead with elbows · pause briefly at collarbone",
  },
  "Lateral raise": {
    pattern: "lateral-raise",
    setup: "Stand tall, dumbbells at sides, soft 15° elbow bend.",
    peak: "Sweep arms out in scapular plane up to shoulder height.",
    keyCheck: "Zero body swing · lower slowly over 2 seconds",
  },
  "Goblet squat": {
    pattern: "squat",
    setup: "Hold weight tight to sternum; brace core, feet shoulder-width.",
    peak: "Descend to full depth, elbows inside knees, then drive straight up.",
    keyCheck: "Heels flat · knees track cleanly over toes",
  },
  "Romanian deadlift": {
    pattern: "hinge",
    setup: "Stand tall, soft 15° knee bend, weight skimming thighs.",
    peak: "Push hips straight back until hamstrings feel deep stretch, then drive hips forward.",
    keyCheck: "Flat neutral spine · bar stays glued to legs",
  },
  "Bulgarian split squat": {
    pattern: "split-squat",
    setup: "Rear foot resting on bench; slight forward torso lean.",
    peak: "Lower back knee toward floor, then drive through front mid-foot.",
    keyCheck: "90% load on front leg · steady knee alignment",
  },
  "Seated leg curl": {
    pattern: "leg-curl",
    setup: "Lock thigh pad snug; legs extended in full hamstring stretch.",
    peak: "Curl heels smoothly underneath seat and pause 1 second.",
    keyCheck: "Hips pinned to seat · slow 2–3s return",
  },
  "Calf raise": {
    pattern: "calf-raise",
    setup: "Balls of feet on edge; sink heels into a 2-second bottom stretch.",
    peak: "Rise smoothly onto big-toe mound and hold peak squeeze.",
    keyCheck: "Full range of motion · zero bouncing",
  },
  "Glute bridge": {
    pattern: "glute-bridge",
    setup: "Lie on back, heels under knees, ribs tucked down.",
    peak: "Drive through heels to a straight knee-hip-shoulder line.",
    keyCheck: "Posterior pelvic tilt · squeeze glutes 1s at top",
  },
  "Dead bug": {
    pattern: "dead-bug",
    setup: "Tabletop knees, arms straight up, lower back pressed flat.",
    peak: "Extend opposite arm and leg slowly without arching lower back.",
    keyCheck: "Slow exhale on extension · zero lumbar gap",
  },
  "Dumbbell curl": {
    pattern: "curl",
    setup: "Arms fully extended by sides; elbows pinned to ribs.",
    peak: "Curl upward while rotating palms up; squeeze biceps cleanly.",
    keyCheck: "Elbows stay still · full extension at bottom",
  },
  "Overhead triceps extension": {
    pattern: "triceps",
    setup: "Weight lowered behind head in deep triceps stretch; elbows tall.",
    peak: "Extend forearms smoothly to overhead lockout.",
    keyCheck: "Keep upper arms vertical · avoid flaring elbows",
  },
};

function AutomatonFigure({
  pattern,
  phase,
}: {
  pattern: Pattern;
  phase: "start" | "peak";
}) {
  const isPeak = phase === "peak";
  const stroke = "#a3a3a3";
  const active = "#ffffff";
  const joint = "#e5e5e5";

  switch (pattern) {
    case "horizontal-press":
    case "incline-press": {
      const benchTilt = pattern === "incline-press" ? -16 : 0;
      const handY = isPeak ? 26 : 56;
      return (
        <g transform={`translate(0, 6) rotate(${benchTilt}, 90, 82)`}>
          {/* Bench */}
          <rect
            x="28"
            y="82"
            width="118"
            height="7"
            rx="3"
            fill="#242424"
            stroke="#404040"
          />
          <line
            x1="42"
            y1="89"
            x2="42"
            y2="108"
            stroke="#333"
            strokeWidth="4"
          />
          <line
            x1="130"
            y1="89"
            x2="130"
            y2="108"
            stroke="#333"
            strokeWidth="4"
          />
          {/* Supine Automaton */}
          <circle
            cx="48"
            cy="70"
            r="8"
            fill="#181818"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <rect
            x="60"
            y="67"
            width="44"
            height="12"
            rx="4"
            fill="#202020"
            stroke={active}
            strokeWidth="1.8"
          />
          <line
            x1="104"
            y1="73"
            x2="134"
            y2="75"
            stroke={stroke}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <line
            x1="134"
            y1="75"
            x2="146"
            y2="104"
            stroke={stroke}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          {/* Pressing Arm + Weight */}
          <line
            x1="76"
            y1="70"
            x2={isPeak ? 78 : 70}
            y2={isPeak ? 48 : 80}
            stroke={active}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1={isPeak ? 78 : 70}
            y1={isPeak ? 48 : 80}
            x2="78"
            y2={handY}
            stroke={active}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="78" cy={handY} r="9" fill="#ffffff" />
          {/* Motion Arrow */}
          <path
            d="M98 62V30m0 0-5 6m5-6 5 6"
            stroke={active}
            strokeOpacity="0.6"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    }

    case "row": {
      const handY = isPeak ? 66 : 94;
      const elbowY = isPeak ? 54 : 76;
      return (
        <g>
          <line
            x1="24"
            y1="112"
            x2="156"
            y2="112"
            stroke="#262626"
            strokeWidth="1.5"
          />
          {/* Hinged Legs */}
          <line
            x1="62"
            y1="110"
            x2="68"
            y2="82"
            stroke={stroke}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1="68"
            y1="82"
            x2="58"
            y2="58"
            stroke={stroke}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Hinged Torso */}
          <line
            x1="58"
            y1="58"
            x2="106"
            y2="46"
            stroke={active}
            strokeWidth="9"
            strokeLinecap="round"
          />
          <circle
            cx="120"
            cy="40"
            r="8"
            fill="#181818"
            stroke={stroke}
            strokeWidth="1.8"
          />
          {/* Pulling Arm */}
          <line
            x1="100"
            y1="50"
            x2={isPeak ? 84 : 102}
            y2={elbowY}
            stroke={active}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1={isPeak ? 84 : 102}
            y1={elbowY}
            x2={isPeak ? 90 : 104}
            y2={handY}
            stroke={active}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx={isPeak ? 90 : 104} cy={handY} r="8" fill="#ffffff" />
          <path
            d="M126 92V62m0 0-5 6m5-6 5 6"
            stroke={active}
            strokeOpacity="0.6"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    }

    case "vertical-press":
    case "pulldown": {
      const handY =
        pattern === "vertical-press" ? (isPeak ? 18 : 44) : isPeak ? 48 : 18;
      return (
        <g>
          <line
            x1="24"
            y1="112"
            x2="156"
            y2="112"
            stroke="#262626"
            strokeWidth="1.5"
          />
          <circle
            cx="90"
            cy="36"
            r="8"
            fill="#181818"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <rect
            x="78"
            y="48"
            width="24"
            height="30"
            rx="5"
            fill="#1f1f1f"
            stroke={active}
            strokeWidth="1.8"
          />
          <line
            x1="84"
            y1="78"
            x2="82"
            y2="110"
            stroke={stroke}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1="96"
            y1="78"
            x2="98"
            y2="110"
            stroke={stroke}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          {/* Left & Right Arms */}
          <line
            x1="78"
            y1="52"
            x2={isPeak && pattern === "vertical-press" ? 72 : 60}
            y2={handY + 14}
            stroke={active}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1={isPeak && pattern === "vertical-press" ? 72 : 60}
            y1={handY + 14}
            x2={isPeak && pattern === "vertical-press" ? 74 : 64}
            y2={handY}
            stroke={active}
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <line
            x1="102"
            y1="52"
            x2={isPeak && pattern === "vertical-press" ? 108 : 120}
            y2={handY + 14}
            stroke={active}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1={isPeak && pattern === "vertical-press" ? 108 : 120}
            y1={handY + 14}
            x2={isPeak && pattern === "vertical-press" ? 106 : 116}
            y2={handY}
            stroke={active}
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          {/* Bar / Weights */}
          <line
            x1="56"
            y1={handY}
            x2="124"
            y2={handY}
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="56" cy={handY} r="5.5" fill="#ffffff" />
          <circle cx="124" cy={handY} r="5.5" fill="#ffffff" />
        </g>
      );
    }

    case "lateral-raise": {
      const endX = isPeak ? 44 : 68;
      const endY = isPeak ? 52 : 84;
      const endXR = isPeak ? 136 : 112;
      return (
        <g>
          <line
            x1="24"
            y1="112"
            x2="156"
            y2="112"
            stroke="#262626"
            strokeWidth="1.5"
          />
          <circle
            cx="90"
            cy="34"
            r="8"
            fill="#181818"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <rect
            x="78"
            y="46"
            width="24"
            height="32"
            rx="5"
            fill="#1f1f1f"
            stroke={stroke}
            strokeWidth="1.6"
          />
          <line
            x1="84"
            y1="78"
            x2="82"
            y2="110"
            stroke={stroke}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1="96"
            y1="78"
            x2="98"
            y2="110"
            stroke={stroke}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <circle cx="76" cy="50" r="5" fill={active} />
          <circle cx="104" cy="50" r="5" fill={active} />
          <line
            x1="76"
            y1="50"
            x2={endX}
            y2={endY}
            stroke={active}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1="104"
            y1="50"
            x2={endXR}
            y2={endY}
            stroke={active}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx={endX} cy={endY} r="5.5" fill="#ffffff" />
          <circle cx={endXR} cy={endY} r="5.5" fill="#ffffff" />
        </g>
      );
    }

    case "squat":
    case "split-squat": {
      const hipY = isPeak ? 82 : 62;
      const kneeX = isPeak ? 106 : 94;
      const headY = isPeak ? 42 : 24;
      return (
        <g>
          <line
            x1="24"
            y1="112"
            x2="156"
            y2="112"
            stroke="#262626"
            strokeWidth="1.5"
          />
          <circle
            cx="88"
            cy={headY}
            r="8"
            fill="#181818"
            stroke={stroke}
            strokeWidth="1.8"
          />
          {/* Torso */}
          <line
            x1="86"
            y1={headY + 10}
            x2={isPeak ? 74 : 84}
            y2={hipY}
            stroke={stroke}
            strokeWidth="9"
            strokeLinecap="round"
          />
          {/* Thigh + Shin (Active) */}
          <line
            x1={isPeak ? 74 : 84}
            y1={hipY}
            x2={kneeX}
            y2={isPeak ? 84 : 86}
            stroke={active}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <line
            x1={kneeX}
            y1={isPeak ? 84 : 86}
            x2="90"
            y2="110"
            stroke={active}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          {pattern === "split-squat" && (
            <line
              x1={isPeak ? 74 : 84}
              y1={hipY}
              x2="54"
              y2="96"
              stroke={stroke}
              strokeWidth="5"
              strokeLinecap="round"
            />
          )}
          {/* Goblet weight */}
          <circle cx="102" cy={headY + 20} r="7" fill="#ffffff" />
          <circle cx={kneeX} cy={isPeak ? 84 : 86} r="4" fill={joint} />
        </g>
      );
    }

    case "hinge": {
      const torsoEndX = isPeak ? 116 : 90;
      const torsoEndY = isPeak ? 54 : 32;
      const hipX = isPeak ? 64 : 86;
      const barY = isPeak ? 90 : 72;
      return (
        <g>
          <line
            x1="24"
            y1="112"
            x2="156"
            y2="112"
            stroke="#262626"
            strokeWidth="1.5"
          />
          <line
            x1="84"
            y1="110"
            x2="82"
            y2="84"
            stroke={stroke}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1="82"
            y1="84"
            x2={hipX}
            y2="62"
            stroke={active}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <line
            x1={hipX}
            y1="62"
            x2={torsoEndX}
            y2={torsoEndY}
            stroke={active}
            strokeWidth="9"
            strokeLinecap="round"
          />
          <circle
            cx={torsoEndX + (isPeak ? 12 : 0)}
            cy={torsoEndY - (isPeak ? 4 : 12)}
            r="8"
            fill="#181818"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <line
            x1={torsoEndX - 4}
            y1={torsoEndY + 4}
            x2={torsoEndX - 10}
            y2={barY}
            stroke={stroke}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx={torsoEndX - 10} cy={barY} r="8" fill="#ffffff" />
        </g>
      );
    }

    case "leg-curl": {
      const ankleX = isPeak ? 92 : 136;
      const ankleY = isPeak ? 102 : 76;
      return (
        <g>
          <rect
            x="40"
            y="76"
            width="58"
            height="8"
            rx="3"
            fill="#242424"
            stroke="#404040"
          />
          <circle
            cx="54"
            cy="34"
            r="8"
            fill="#181818"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <line
            x1="54"
            y1="44"
            x2="56"
            y2="74"
            stroke={stroke}
            strokeWidth="9"
            strokeLinecap="round"
          />
          <line
            x1="56"
            y1="74"
            x2="98"
            y2="74"
            stroke={active}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <line
            x1="98"
            y1="74"
            x2={ankleX}
            y2={ankleY}
            stroke={active}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <circle cx={ankleX} cy={ankleY} r="6.5" fill="#ffffff" />
        </g>
      );
    }

    case "calf-raise": {
      const lift = isPeak ? -14 : 0;
      return (
        <g>
          <rect
            x="64"
            y="102"
            width="46"
            height="10"
            rx="2"
            fill="#242424"
            stroke="#404040"
          />
          <circle
            cx="90"
            cy={26 + lift}
            r="8"
            fill="#181818"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <line
            x1="90"
            y1={36 + lift}
            x2="90"
            y2={68 + lift}
            stroke={stroke}
            strokeWidth="9"
            strokeLinecap="round"
          />
          <line
            x1="90"
            y1={68 + lift}
            x2="90"
            y2={100 + lift}
            stroke={active}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <line
            x1="84"
            y1={100 + lift}
            x2="100"
            y2="100"
            stroke="#ffffff"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </g>
      );
    }

    case "glute-bridge":
    case "dead-bug": {
      if (pattern === "glute-bridge") {
        const hipY = isPeak ? 66 : 96;
        return (
          <g>
            <line
              x1="20"
              y1="108"
              x2="160"
              y2="108"
              stroke="#262626"
              strokeWidth="1.5"
            />
            <circle
              cx="40"
              cy="96"
              r="8"
              fill="#181818"
              stroke={stroke}
              strokeWidth="1.8"
            />
            <line
              x1="52"
              y1="98"
              x2="96"
              y2={hipY}
              stroke={active}
              strokeWidth="9"
              strokeLinecap="round"
            />
            <line
              x1="96"
              y1={hipY}
              x2="124"
              y2="70"
              stroke={active}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1="124"
              y1="70"
              x2="128"
              y2="105"
              stroke={stroke}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
          </g>
        );
      }
      return (
        <g>
          <line
            x1="20"
            y1="108"
            x2="160"
            y2="108"
            stroke="#262626"
            strokeWidth="1.5"
          />
          <circle
            cx="42"
            cy="94"
            r="8"
            fill="#181818"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <line
            x1="54"
            y1="98"
            x2="100"
            y2="98"
            stroke={active}
            strokeWidth="9"
            strokeLinecap="round"
          />
          {/* Arm & Leg extension */}
          <line
            x1="62"
            y1="96"
            x2={isPeak ? 34 : 62}
            y2={isPeak ? 82 : 62}
            stroke={active}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1="100"
            y1="98"
            x2={isPeak ? 142 : 104}
            y2={isPeak ? 90 : 66}
            stroke={active}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        </g>
      );
    }

    case "curl":
    case "triceps": {
      if (pattern === "curl") {
        const handX = isPeak ? 104 : 96;
        const handY = isPeak ? 54 : 88;
        return (
          <g>
            <line
              x1="24"
              y1="112"
              x2="156"
              y2="112"
              stroke="#262626"
              strokeWidth="1.5"
            />
            <circle
              cx="86"
              cy="30"
              r="8"
              fill="#181818"
              stroke={stroke}
              strokeWidth="1.8"
            />
            <line
              x1="86"
              y1="40"
              x2="86"
              y2="76"
              stroke={stroke}
              strokeWidth="9"
              strokeLinecap="round"
            />
            <line
              x1="86"
              y1="76"
              x2="86"
              y2="110"
              stroke={stroke}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <line
              x1="90"
              y1="48"
              x2="92"
              y2="72"
              stroke={active}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              x1="92"
              y1="72"
              x2={handX}
              y2={handY}
              stroke={active}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx={handX} cy={handY} r="7" fill="#ffffff" />
          </g>
        );
      }
      const handX = isPeak ? 90 : 72;
      const handY = isPeak ? 16 : 44;
      return (
        <g>
          <line
            x1="24"
            y1="112"
            x2="156"
            y2="112"
            stroke="#262626"
            strokeWidth="1.5"
          />
          <circle
            cx="90"
            cy="40"
            r="8"
            fill="#181818"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <line
            x1="90"
            y1="50"
            x2="90"
            y2="82"
            stroke={stroke}
            strokeWidth="9"
            strokeLinecap="round"
          />
          <line
            x1="90"
            y1="82"
            x2="90"
            y2="110"
            stroke={stroke}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <line
            x1="90"
            y1="52"
            x2="88"
            y2="28"
            stroke={active}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1="88"
            y1="28"
            x2={handX}
            y2={handY}
            stroke={active}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx={handX} cy={handY} r="7" fill="#ffffff" />
        </g>
      );
    }
  }
}

export default function FormGuide({ exerciseName }: { exerciseName: string }) {
  const spec: FormSpec = FORM_SPECS[exerciseName] ?? {
    pattern: "squat",
    setup:
      "Brace core, establish full range of motion, control the lowering phase.",
    peak: "Drive smoothly to peak contraction without using momentum.",
    keyCheck: "Controlled tempo · 1–2 reps in reserve",
  };

  return (
    <div className="form-guide">
      <div className="form-guide-phases">
        <figure className="form-phase">
          <svg
            viewBox="0 0 180 120"
            role="img"
            aria-label={`${exerciseName} setup position`}
          >
            <AutomatonFigure pattern={spec.pattern} phase="start" />
          </svg>
          <figcaption>
            <strong>1 · Setup</strong>
            <span>{spec.setup}</span>
          </figcaption>
        </figure>
        <figure className="form-phase">
          <svg
            viewBox="0 0 180 120"
            role="img"
            aria-label={`${exerciseName} peak position`}
          >
            <AutomatonFigure pattern={spec.pattern} phase="peak" />
          </svg>
          <figcaption>
            <strong>2 · Peak</strong>
            <span>{spec.peak}</span>
          </figcaption>
        </figure>
      </div>
      <div className="form-keycheck">
        <strong>Form check:</strong> {spec.keyCheck}
      </div>
    </div>
  );
}
