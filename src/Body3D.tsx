import { useEffect, useMemo, useState } from "react";
import { MuscleMap } from "js-rich-body-highlighter/react";
import type {
  Highlight,
  MuscleEventTarget,
  MuscleGroup,
} from "js-rich-body-highlighter";

const PRIMARY_MAP: Record<string, MuscleGroup[]> = {
  chest: ["chest"],
  back: ["lats", "upper_back"],
  shoulders: ["shoulders"],
  quads: ["quads"],
  hamstrings: ["hamstrings"],
  glutes: ["glutes"],
  calves: ["calves"],
  biceps: ["biceps"],
  triceps: ["triceps"],
  core: ["abs", "obliques"],
};

const SECONDARY_MAP: Record<string, MuscleGroup[]> = {
  chest: ["shoulders", "triceps"],
  back: ["biceps", "lower_back"],
  shoulders: ["triceps", "upper_back"],
  quads: ["glutes", "calves"],
  hamstrings: ["glutes", "lower_back"],
  glutes: ["hamstrings", "quads"],
  calves: [],
  biceps: ["forearms"],
  triceps: ["shoulders"],
  core: ["lower_back"],
};

const BACK_MUSCLES = new Set([
  "back",
  "hamstrings",
  "glutes",
  "calves",
  "triceps",
]);

export default function Body3D({
  muscles,
  compact = false,
  label,
}: {
  muscles: string[];
  compact?: boolean;
  label?: string;
}) {
  const normalized = muscles.map((m) => m.toLowerCase());
  const prefersBack =
    normalized.length > 0 && normalized.every((m) => BACK_MUSCLES.has(m));

  const [view, setView] = useState<"front" | "back">(
    prefersBack ? "back" : "front",
  );
  const [gender, setGender] = useState<"male" | "female">("male");
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [inspected, setInspected] = useState<string>("");

  useEffect(() => {
    setView(prefersBack ? "back" : "front");
  }, [prefersBack, muscles.join(",")]);

  const highlights = useMemo<Highlight[]>(() => {
    const map = new Map<MuscleGroup, number>();
    for (const m of normalized) {
      for (const g of SECONDARY_MAP[m] ?? []) {
        map.set(g, Math.max(map.get(g) ?? 0, 34));
      }
    }
    for (const m of normalized) {
      for (const g of PRIMARY_MAP[m] ?? []) {
        map.set(g, 92);
      }
    }
    return [...map.entries()].map(([group, intensity]) => ({
      group,
      intensity,
      color: "#ffffff",
    }));
  }, [normalized.join(",")]);

  const handleMuscleHover = (target: MuscleEventTarget) => {
    setInspected(target.name);
  };

  return (
    <div className={`body3d ${compact ? "compact" : ""}`}>
      <div
        className="body3d-stage anatomy-stage"
        role="img"
        aria-label={
          label ??
          `Anatomical muscle map (${view} view) highlighting ${muscles.length ? muscles.join(", ") : "full body"}`
        }
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
          const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
          setTilt({ rx: -ny * 10, ry: nx * 16 });
        }}
        onPointerLeave={() => {
          setTilt({ rx: 0, ry: 0 });
          setInspected("");
        }}
      >
        <div
          className="anatomy-figure"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          <MuscleMap
            gender={gender}
            view={view}
            theme="dark"
            width={compact ? 175 : 235}
            color="#ffffff"
            blendMode="screen"
            hoverColor="#ffffff"
            hoverIntensity={70}
            highlights={highlights}
            onMuscleEnter={handleMuscleHover}
            onMuscleLeave={() => setInspected("")}
            onMuscleClick={(t) => setInspected(t.name)}
          />
        </div>
        <div className="anatomy-readout" role="status">
          {inspected ? (
            <strong>{inspected}</strong>
          ) : (
            <span>
              {muscles.length
                ? `Target · ${muscles.join(", ")}`
                : "Hover or tap a muscle"}
            </span>
          )}
        </div>
      </div>

      <div className="body3d-controls">
        <button
          type="button"
          className={`body3d-btn ${view === "front" ? "active" : ""}`}
          aria-pressed={view === "front"}
          onClick={() => setView("front")}
        >
          Front
        </button>
        <button
          type="button"
          className={`body3d-btn ${view === "back" ? "active" : ""}`}
          aria-pressed={view === "back"}
          onClick={() => setView("back")}
        >
          Back
        </button>
        {!compact && (
          <>
            <span className="body3d-sep" aria-hidden="true" />
            <button
              type="button"
              className={`body3d-btn ${gender === "male" ? "active" : ""}`}
              aria-pressed={gender === "male"}
              onClick={() => setGender("male")}
            >
              M
            </button>
            <button
              type="button"
              className={`body3d-btn ${gender === "female" ? "active" : ""}`}
              aria-pressed={gender === "female"}
              onClick={() => setGender("female")}
            >
              F
            </button>
          </>
        )}
      </div>
    </div>
  );
}
