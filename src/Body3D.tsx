import { useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";

type Vec3 = [number, number, number];

type MusclePart = {
  id: string;
  muscle: string;
  /** Center position [x, y, z] in automaton local space (y down) */
  pos: Vec3;
  /** Half-extents [rx, ry, rz] for sculpted 3D chamfered block / capsule */
  size: Vec3;
  /** Optional slight tilt around Z in radians */
  tilt?: number;
  kind?: "block" | "sphere";
};

/**
 * Non-human articulated architectural mannequin (Bauhaus / Dieter Rams kinetic sculpture).
 * Built from faceted matte-obsidian plates and spherical precision joints.
 */
const AUTOMATON_PARTS: MusclePart[] = [
  // Head & Neck (sculpted visor monolith + neck joint)
  {
    id: "head",
    muscle: "Head",
    pos: [0, -138, 0],
    size: [17, 21, 18],
    kind: "block",
  },
  {
    id: "neck",
    muscle: "Head",
    pos: [0, -110, 0],
    size: [8, 9, 8],
    kind: "sphere",
  },

  // Shoulders (deltoid spheres)
  {
    id: "sh-l",
    muscle: "Shoulders",
    pos: [-44, -84, 0],
    size: [14, 14, 14],
    kind: "sphere",
  },
  {
    id: "sh-r",
    muscle: "Shoulders",
    pos: [44, -84, 0],
    size: [14, 14, 14],
    kind: "sphere",
  },

  // Chest (front pectoral armor plates)
  {
    id: "ch-l",
    muscle: "Chest",
    pos: [-16, -78, 12],
    size: [15, 16, 8],
    kind: "block",
  },
  {
    id: "ch-r",
    muscle: "Chest",
    pos: [16, -78, 12],
    size: [15, 16, 8],
    kind: "block",
  },

  // Back / Lats (rear dorsal wing plates)
  {
    id: "bk-l",
    muscle: "Back",
    pos: [-17, -74, -12],
    size: [17, 22, 8],
    tilt: 0.08,
    kind: "block",
  },
  {
    id: "bk-r",
    muscle: "Back",
    pos: [17, -74, -12],
    size: [17, 22, 8],
    tilt: -0.08,
    kind: "block",
  },
  {
    id: "bk-mid",
    muscle: "Back",
    pos: [0, -48, -11],
    size: [14, 14, 7],
    kind: "block",
  },

  // Core / Abs (segmented torso plates)
  {
    id: "core-u",
    muscle: "Core",
    pos: [0, -48, 10],
    size: [18, 12, 8],
    kind: "block",
  },
  {
    id: "core-l",
    muscle: "Core",
    pos: [0, -24, 9],
    size: [16, 11, 8],
    kind: "block",
  },

  // Pelvis chassis
  {
    id: "pelvis",
    muscle: "Core",
    pos: [0, -2, 0],
    size: [25, 11, 14],
    kind: "block",
  },

  // Biceps (front upper arms)
  {
    id: "bi-l",
    muscle: "Biceps",
    pos: [-49, -52, 5],
    size: [9, 18, 8],
    tilt: 0.05,
    kind: "block",
  },
  {
    id: "bi-r",
    muscle: "Biceps",
    pos: [49, -52, 5],
    size: [9, 18, 8],
    tilt: -0.05,
    kind: "block",
  },

  // Triceps (rear upper arms)
  {
    id: "tri-l",
    muscle: "Triceps",
    pos: [-50, -52, -6],
    size: [9, 18, 7],
    tilt: 0.05,
    kind: "block",
  },
  {
    id: "tri-r",
    muscle: "Triceps",
    pos: [50, -52, -6],
    size: [9, 18, 7],
    tilt: -0.05,
    kind: "block",
  },

  // Elbows & Forearms
  {
    id: "elb-l",
    muscle: "Arms",
    pos: [-52, -26, 0],
    size: [8, 8, 8],
    kind: "sphere",
  },
  {
    id: "elb-r",
    muscle: "Arms",
    pos: [52, -26, 0],
    size: [8, 8, 8],
    kind: "sphere",
  },
  {
    id: "fa-l",
    muscle: "Arms",
    pos: [-55, 2, 2],
    size: [7, 20, 7],
    kind: "block",
  },
  {
    id: "fa-r",
    muscle: "Arms",
    pos: [55, 2, 2],
    size: [7, 20, 7],
    kind: "block",
  },

  // Glutes (rear hip plates)
  {
    id: "gl-l",
    muscle: "Glutes",
    pos: [-16, 12, -11],
    size: [14, 15, 10],
    kind: "block",
  },
  {
    id: "gl-r",
    muscle: "Glutes",
    pos: [16, 12, -11],
    size: [14, 15, 10],
    kind: "block",
  },

  // Quads (front thighs)
  {
    id: "qd-l",
    muscle: "Quads",
    pos: [-18, 48, 8],
    size: [13, 28, 10],
    kind: "block",
  },
  {
    id: "qd-r",
    muscle: "Quads",
    pos: [18, 48, 8],
    size: [13, 28, 10],
    kind: "block",
  },

  // Hamstrings (rear thighs)
  {
    id: "hm-l",
    muscle: "Hamstrings",
    pos: [-18, 48, -9],
    size: [12, 26, 9],
    kind: "block",
  },
  {
    id: "hm-r",
    muscle: "Hamstrings",
    pos: [18, 48, -9],
    size: [12, 26, 9],
    kind: "block",
  },

  // Knees
  {
    id: "kn-l",
    muscle: "Joints",
    pos: [-18, 84, 1],
    size: [9, 9, 9],
    kind: "sphere",
  },
  {
    id: "kn-r",
    muscle: "Joints",
    pos: [18, 84, 1],
    size: [9, 9, 9],
    kind: "sphere",
  },

  // Shins (front lower leg)
  {
    id: "shn-l",
    muscle: "Joints",
    pos: [-18, 118, 4],
    size: [8, 25, 7],
    kind: "block",
  },
  {
    id: "shn-r",
    muscle: "Joints",
    pos: [18, 118, 4],
    size: [8, 25, 7],
    kind: "block",
  },

  // Calves (rear lower leg)
  {
    id: "cf-l",
    muscle: "Calves",
    pos: [-18, 114, -7],
    size: [9, 22, 8],
    kind: "block",
  },
  {
    id: "cf-r",
    muscle: "Calves",
    pos: [18, 114, -7],
    size: [9, 22, 8],
    kind: "block",
  },

  // Feet plinths
  {
    id: "ft-l",
    muscle: "Joints",
    pos: [-18, 150, 7],
    size: [10, 6, 15],
    kind: "block",
  },
  {
    id: "ft-r",
    muscle: "Joints",
    pos: [18, 150, 7],
    size: [10, 6, 15],
    kind: "block",
  },
];

const BACK_MUSCLES = new Set([
  "Back",
  "Hamstrings",
  "Glutes",
  "Calves",
  "Triceps",
]);

const CUBE_FACES: { idx: [number, number, number, number]; normal: Vec3 }[] = [
  { idx: [0, 1, 2, 3], normal: [0, 0, 1] }, // front
  { idx: [5, 4, 7, 6], normal: [0, 0, -1] }, // back
  { idx: [4, 0, 3, 7], normal: [-1, 0, 0] }, // left
  { idx: [1, 5, 6, 2], normal: [1, 0, 0] }, // right
  { idx: [4, 5, 1, 0], normal: [0, -1, 0] }, // top
  { idx: [3, 2, 6, 7], normal: [0, 1, 0] }, // bottom
];

function rotateY([x, y, z]: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [x * c + z * s, y, -x * s + z * c];
}

function rotateX([x, y, z]: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [x, y * c - z * s, y * s + z * c];
}

function rotateZ([x, y, z]: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [x * c - y * s, x * s + y * c, z];
}

export default function Body3D({
  muscles,
  compact = false,
  label,
}: {
  muscles: string[];
  compact?: boolean;
  label?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersBack =
    muscles.length > 0 && muscles.every((m) => BACK_MUSCLES.has(m));
  const [yaw, setYaw] = useState(prefersBack ? Math.PI - 0.25 : 0.28);
  const [autoSpin, setAutoSpin] = useState(false);
  const dragRef = useRef<{ active: boolean; x: number; startYaw: number }>({
    active: false,
    x: 0,
    startYaw: 0,
  });

  useEffect(() => {
    setYaw(prefersBack ? Math.PI - 0.28 : 0.28);
  }, [prefersBack, muscles.join(",")]);

  useEffect(() => {
    if (!autoSpin) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const tick = () => {
      setYaw((y) => y + 0.012);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoSpin]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = compact ? 220 : 320;
    const h = compact ? 260 : 360;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Clear with subtle obsidian radial spotlight
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(
      w * 0.5,
      h * 0.44,
      10,
      w * 0.5,
      h * 0.5,
      w * 0.65,
    );
    bg.addColorStop(0, "rgba(255,255,255,0.065)");
    bg.addColorStop(1, "rgba(7,7,7,0)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle ground calibration ellipse under feet
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.89, w * 0.26, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const activeSet = new Set(muscles.map((m) => m.toLowerCase()));
    const pitch = -0.1;
    const scale = compact ? 0.64 : 0.88;
    const fov = 560;
    const cx = w / 2;
    const cy = h * 0.48;
    const lightDir: Vec3 = [0.42, -0.55, 0.72];

    type DrawItem = {
      depth: number;
      draw: () => void;
    };
    const queue: DrawItem[] = [];

    const project = ([x, y, z]: Vec3): [number, number, number] => {
      const p = fov / (fov - z);
      return [cx + x * p * scale, cy + y * p * scale, z];
    };

    for (const part of AUTOMATON_PARTS) {
      const isTargeted = activeSet.has(part.muscle.toLowerCase());
      const [px, py, pz] = part.pos;
      const [rx, ry, rz] = part.size;

      if (part.kind === "sphere") {
        const center = rotateX(rotateY([px, py, pz], yaw), pitch);
        const [sx, sy, depth] = project(center);
        const r = rx * scale * (fov / (fov - depth));
        queue.push({
          depth,
          draw: () => {
            const grad = ctx.createRadialGradient(
              sx - r * 0.32,
              sy - r * 0.35,
              r * 0.1,
              sx,
              sy,
              r,
            );
            if (isTargeted) {
              grad.addColorStop(0, "#ffffff");
              grad.addColorStop(0.6, "#d4d4d4");
              grad.addColorStop(1, "#737373");
            } else {
              grad.addColorStop(0, "#4a4a4a");
              grad.addColorStop(0.55, "#1f1f1f");
              grad.addColorStop(1, "#0b0b0b");
            }
            ctx.beginPath();
            ctx.arc(sx, sy, Math.max(2, r), 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.strokeStyle = isTargeted
              ? "rgba(255,255,255,0.9)"
              : "rgba(255,255,255,0.16)";
            ctx.lineWidth = isTargeted ? 1.2 : 0.75;
            ctx.stroke();
          },
        });
        continue;
      }

      // Faceted 3D block vertices
      const localVerts: Vec3[] = [
        [-rx, -ry, rz],
        [rx, -ry, rz],
        [rx, ry, rz],
        [-rx, ry, rz],
        [-rx, -ry, -rz],
        [rx, -ry, -rz],
        [rx, ry, -rz],
        [-rx, ry, -rz],
      ];

      const worldVerts = localVerts.map((v) => {
        const tilted = part.tilt ? rotateZ(v, part.tilt) : v;
        const placed: Vec3 = [tilted[0] + px, tilted[1] + py, tilted[2] + pz];
        return rotateX(rotateY(placed, yaw), pitch);
      });

      const projected = worldVerts.map(project);

      for (const face of CUBE_FACES) {
        const n0 = part.tilt ? rotateZ(face.normal, part.tilt) : face.normal;
        const n = rotateX(rotateY(n0, yaw), pitch);
        if (n[2] <= -0.08) continue; // back-face cull

        const pts = face.idx.map((i) => projected[i]);
        const depth = (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) / 4;

        const dot = Math.max(
          0,
          n[0] * lightDir[0] + n[1] * lightDir[1] + n[2] * lightDir[2],
        );

        queue.push({
          depth,
          draw: () => {
            ctx.beginPath();
            ctx.moveTo(pts[0][0], pts[0][1]);
            ctx.lineTo(pts[1][0], pts[1][1]);
            ctx.lineTo(pts[2][0], pts[2][1]);
            ctx.lineTo(pts[3][0], pts[3][1]);
            ctx.closePath();

            if (isTargeted) {
              const lum = Math.round(188 + dot * 67);
              ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
              ctx.fill();
              ctx.strokeStyle = "rgba(255,255,255,0.95)";
              ctx.lineWidth = 1.1;
              ctx.stroke();
            } else {
              const lum = Math.round(18 + dot * 34);
              ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
              ctx.fill();
              ctx.strokeStyle = "rgba(255,255,255,0.14)";
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          },
        });
      }
    }

    queue.sort((a, b) => a.depth - b.depth);
    for (const item of queue) item.draw();
  }, [yaw, muscles, compact]);

  return (
    <div className={`body3d ${compact ? "compact" : ""}`}>
      <div className="body3d-stage">
        <canvas
          ref={canvasRef}
          className="body3d-canvas"
          role="img"
          aria-label={
            label ??
            `3D geometric automaton highlighting ${muscles.length ? muscles.join(", ") : "full body"}`
          }
          onPointerDown={(e) => {
            setAutoSpin(false);
            dragRef.current = { active: true, x: e.clientX, startYaw: yaw };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return;
            const dx = e.clientX - dragRef.current.x;
            setYaw(dragRef.current.startYaw + dx * 0.012);
          }}
          onPointerUp={() => {
            dragRef.current.active = false;
          }}
          onPointerCancel={() => {
            dragRef.current.active = false;
          }}
        />
        <span className="body3d-hint" aria-hidden="true">
          Drag to rotate 360°
        </span>
      </div>

      <div className="body3d-controls">
        <button
          type="button"
          className="body3d-btn"
          onClick={() => {
            setAutoSpin(false);
            setYaw(0.25);
          }}
        >
          Front
        </button>
        <button
          type="button"
          className="body3d-btn"
          onClick={() => {
            setAutoSpin(false);
            setYaw(Math.PI - 0.25);
          }}
        >
          Back
        </button>
        <button
          type="button"
          className={`body3d-btn ${autoSpin ? "active" : ""}`}
          aria-pressed={autoSpin}
          onClick={() => setAutoSpin((s) => !s)}
        >
          <RotateCw size={14} />
          Spin
        </button>
      </div>
    </div>
  );
}
