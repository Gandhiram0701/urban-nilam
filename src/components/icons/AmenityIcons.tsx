/**
 * Eight amenity icons at 28×28 — paths lifted verbatim from the prototype
 * (Urban Nilam.dc.html lines 1030-1037, inner paths of the i1..i8 branches).
 */

const BASE_PROPS = {
  width: 28,
  height: 28,
  viewBox: "0 0 28 28",
  fill: "none",
  "aria-hidden": true,
} as const;

const STROKE = {
  stroke: "#9A7043",
  strokeWidth: 1.3,
  fill: "none",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function GateIcon({ className }: { className?: string }) {
  return (
    <svg {...BASE_PROPS} className={className}>
      <g {...STROKE}>
        <rect x="4" y="10" width="20" height="14" />
        <path d="M 4 10 L 14 4 L 24 10" />
        <line x1="14" y1="16" x2="14" y2="24" />
      </g>
    </svg>
  );
}

export function RoadIcon({ className }: { className?: string }) {
  return (
    <svg {...BASE_PROPS} className={className}>
      <g {...STROKE}>
        <path d="M 4 22 L 4 12 L 12 12 M 24 22 L 24 12 L 16 12 M 4 22 L 24 22" />
        <circle cx="14" cy="8" r="3" />
      </g>
    </svg>
  );
}

export function ParkIcon({ className }: { className?: string }) {
  return (
    <svg {...BASE_PROPS} className={className}>
      <g {...STROKE}>
        <path d="M 4 24 C 4 16 10 12 14 12 C 18 12 24 16 24 24" />
        <path d="M 14 12 L 14 4" />
        <path d="M 10 8 L 14 4 L 18 8" />
      </g>
    </svg>
  );
}

export function ClubhouseIcon({ className }: { className?: string }) {
  return (
    <svg {...BASE_PROPS} className={className}>
      <g {...STROKE}>
        <rect x="6" y="4" width="16" height="20" rx="1" />
        <line x1="10" y1="10" x2="18" y2="10" />
        <line x1="10" y1="14" x2="18" y2="14" />
        <line x1="10" y1="18" x2="14" y2="18" />
      </g>
    </svg>
  );
}

export function WaterIcon({ className }: { className?: string }) {
  return (
    <svg {...BASE_PROPS} className={className}>
      <g {...STROKE}>
        <path d="M 4 22 L 14 6 L 24 22 Z" />
        <line x1="14" y1="14" x2="14" y2="22" />
      </g>
    </svg>
  );
}

export function PowerIcon({ className }: { className?: string }) {
  return (
    <svg {...BASE_PROPS} className={className}>
      <g {...STROKE}>
        <circle cx="14" cy="14" r="10" />
        <line x1="14" y1="4" x2="14" y2="24" />
        <line x1="4" y1="14" x2="24" y2="14" />
      </g>
    </svg>
  );
}

export function RainIcon({ className }: { className?: string }) {
  return (
    <svg {...BASE_PROPS} className={className}>
      <g {...STROKE}>
        <path d="M 4 20 C 8 16 12 20 14 18 C 16 16 20 20 24 16" />
        <path d="M 4 24 C 8 20 12 24 14 22 C 16 20 20 24 24 20" />
      </g>
    </svg>
  );
}

export function PlayIcon({ className }: { className?: string }) {
  return (
    <svg {...BASE_PROPS} className={className}>
      <g {...STROKE}>
        <rect x="6" y="10" width="16" height="12" rx="1" />
        <path d="M 10 10 L 10 6 L 18 6 L 18 10" />
        <line x1="10" y1="16" x2="18" y2="16" />
      </g>
    </svg>
  );
}

export const AMENITY_ICONS = {
  gate: GateIcon,
  road: RoadIcon,
  park: ParkIcon,
  clubhouse: ClubhouseIcon,
  water: WaterIcon,
  power: PowerIcon,
  rain: RainIcon,
  play: PlayIcon,
} as const;

export type AmenityIconKey = keyof typeof AMENITY_ICONS;
