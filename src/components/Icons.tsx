import type { SVGProps } from "react";

const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const IconArrow = ({ dir, ...p }: SVGProps<SVGSVGElement> & { dir: "up" | "down" | "left" | "right" }) => {
  const rot = { up: 0, right: 90, down: 180, left: 270 }[dir];
  return (
    <svg {...base} {...p} style={{ transform: `rotate(${rot}deg)` }}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  );
};

export const IconRotate = ({ ccw, ...p }: SVGProps<SVGSVGElement> & { ccw?: boolean }) => (
  <svg {...base} {...p} style={ccw ? { transform: "scaleX(-1)" } : undefined}>
    <path d="M20 12a8 8 0 1 1-2.34-5.66" />
    <path d="M20 4v4.5h-4.5" />
  </svg>
);

export const IconOrbit = ({ ccw, ...p }: SVGProps<SVGSVGElement> & { ccw?: boolean }) => (
  <svg {...base} {...p} style={ccw ? { transform: "scaleX(-1)" } : undefined}>
    <ellipse cx="12" cy="12" rx="9" ry="4" />
    <path d="M17 6.5l3 1.6-1.8 2.9" />
  </svg>
);

export const IconReset = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M4 12a8 8 0 1 0 2.34-5.66" />
    <path d="M4 4v4.5h4.5" />
  </svg>
);

export const IconLink = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />
  </svg>
);

export const IconCopy = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <rect x="8" y="8" width="12" height="12" rx="2" />
    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </svg>
);

export const IconExternal = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

export const Monogram = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" {...p}>
    <rect x="1" y="1" width="30" height="30" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <path d="M9 27V15a7 7 0 0 1 14 0v12" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <path d="M13 27v-9a3 3 0 0 1 6 0v9" fill="#9a4a2c" stroke="none" />
  </svg>
);

export const IconBag = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M5 8h14l-1 12H6L5 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);

export const IconMenu = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const IconClose = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const IconPlus = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconCheck = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const IconChevron = ({ flip, ...p }: SVGProps<SVGSVGElement> & { flip?: boolean }) => (
  <svg {...base} {...p} className={`chev${flip ? " flip" : ""}`}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);
