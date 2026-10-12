/**
 * Three pillar icons rendered at 36×36 — paths lifted verbatim from the prototype
 * (Urban Nilam.dc.html line 437-439).
 */

const BASE_PROPS = {
  width: 36,
  height: 36,
  viewBox: "0 0 36 36",
  fill: "none",
  "aria-hidden": true,
} as const;

const STROKE = {
  stroke: "#9A7043",
  strokeWidth: 1.4,
  fill: "none",
} as const;

export function TitleIcon({ className }: { className?: string }) {
  return (
    <svg {...BASE_PROPS} className={className}>
      <g {...STROKE}>
        <rect x="7" y="4" width="22" height="28" rx="1" />
        <line x1="12" y1="12" x2="24" y2="12" />
        <line x1="12" y1="18" x2="24" y2="18" />
        <line x1="12" y1="24" x2="20" y2="24" />
        <circle cx="26" cy="27" r="4" fill="#9A7043" stroke="none" />
        <path d="M 24 27 L 25.5 28.5 L 28 26" stroke="#F1EBDE" strokeWidth={1.2} fill="none" />
      </g>
    </svg>
  );
}

export function PricingIcon({ className }: { className?: string }) {
  return (
    <svg {...BASE_PROPS} className={className}>
      <g {...STROKE}>
        <circle cx="18" cy="18" r="13" />
        <line x1="18" y1="10" x2="18" y2="26" />
        <path d="M 22 13 L 14 13 L 14 17 L 22 17 L 22 21 L 14 21" />
      </g>
    </svg>
  );
}

export function AmenitiesPillarIcon({ className }: { className?: string }) {
  return (
    <svg {...BASE_PROPS} className={className}>
      <g {...STROKE}>
        <rect x="4" y="14" width="8" height="18" />
        <rect x="14" y="8" width="8" height="24" />
        <rect x="24" y="18" width="8" height="14" />
        <line x1="4" y1="32" x2="32" y2="32" strokeWidth={1} />
      </g>
    </svg>
  );
}

export const PILLAR_ICONS = {
  title: TitleIcon,
  pricing: PricingIcon,
  amenities: AmenitiesPillarIcon,
} as const;
