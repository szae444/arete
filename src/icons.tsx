import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size = 20) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": true as const,
});

/** Architectural dual-tone monochrome Home / Practice icon */
export function IconPractice({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path
        d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 20.5v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Sculpted monochrome Barbell / Training icon */
export function IconBarbell({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect
        x="2.5"
        y="8.5"
        width="3.2"
        height="7"
        rx="1.2"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <rect
        x="5.7"
        y="6"
        width="3.3"
        height="12"
        rx="1.3"
        fill="currentColor"
        fillOpacity="0.32"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <rect
        x="15"
        y="6"
        width="3.3"
        height="12"
        rx="1.3"
        fill="currentColor"
        fillOpacity="0.32"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <rect
        x="18.3"
        y="8.5"
        width="3.2"
        height="7"
        rx="1.2"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.65"
      />
      <path
        d="M9 12h6"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Sculpted monochrome Nutrition / Bowl + Flame icon */
export function IconNutrition({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path
        d="M4 12h16v1a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7v-1Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 9V5.5M12 9V4M15.5 9V6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Architectural monochrome Progress / Ascent Bars icon */
export function IconProgress({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect
        x="3.5"
        y="13"
        width="4"
        height="7.5"
        rx="1.2"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect
        x="10"
        y="9"
        width="4"
        height="11.5"
        rx="1.2"
        fill="currentColor"
        fillOpacity="0.32"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect
        x="16.5"
        y="4.5"
        width="4"
        height="16"
        rx="1.2"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

/** Sculpted monochrome Local AI Coach / Prism Star icon */
export function IconCoach({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path
        d="M12 3 14.6 9.4 21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6L12 3Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}

/** Sculpted monochrome Hydration Droplet icon */
export function IconDroplet({ size = 22, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path
        d="M12 3.2S6 10.1 6 14.3a6 6 0 0 0 12 0C18 10.1 12 3.2 12 3.2Z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 15.2a2.8 2.8 0 0 0 2.6 2.1"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Sculpted monochrome PR Crown / Trophy icon */
export function IconCrown({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path
        d="M4 17.5 3 8l5 3.5L12 6l4 5.5L21 8l-1 9.5H4Z"
        fill="currentColor"
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M5 20.5h14"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
