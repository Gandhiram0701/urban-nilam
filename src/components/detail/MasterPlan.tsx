import type { Project } from "@/types";
import PillButton from "@/components/PillButton";

interface Props {
  project: Project;
}

/** Master plan — design.md §3.7. Generic SVG template, data-driven stats. */
export default function MasterPlan({ project: p }: Props) {
  return (
    <div id="layout" className="py-24 border-b border-espresso/8 max-md:py-12">
      <div className="eyebrow opacity-55 mb-7">[04 · LAYOUT · MASTER PLAN]</div>
      <div className="grid grid-cols-[1.4fr_1fr] gap-[60px] items-start max-md:grid-cols-1 max-md:gap-6">
        <div
          className="relative aspect-[600/420] rounded-md overflow-hidden border border-espresso/8"
          style={{ background: "#E9E1CE" }}
        >
          <svg viewBox="0 0 600 420" className="absolute inset-0 w-full h-full" aria-hidden>
            <defs>
              <pattern id="floorgrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 L 0 20" fill="none" stroke="rgba(42,31,23,0.06)" strokeWidth="1" />
              </pattern>
            </defs>
            {/* Grid */}
            <rect width="600" height="420" fill="url(#floorgrid)" />
            {/* Site boundary */}
            <rect x="40" y="40" width="520" height="340" fill="none" stroke="#2A1F17" strokeWidth="2.5" />
            {/* Roads */}
            <path d="M 40 210 L 560 210" stroke="#2A1F17" strokeWidth="14" opacity="0.08" fill="none" />
            <path d="M 40 210 L 560 210" stroke="#2A1F17" strokeWidth="1" opacity="0.5" strokeDasharray="4 4" fill="none" />
            <path d="M 300 40 L 300 380" stroke="#2A1F17" strokeWidth="14" opacity="0.08" fill="none" />
            <path d="M 300 40 L 300 380" stroke="#2A1F17" strokeWidth="1" opacity="0.5" strokeDasharray="4 4" fill="none" />
            {/* Plot grid */}
            {Array.from({ length: 4 }).flatMap((_, qi) =>
              Array.from({ length: 6 }).map((_, pi) => {
                const col = qi % 2;
                const row = Math.floor(qi / 2);
                const x = 56 + col * 240 + (pi % 3) * 72;
                const y = 56 + row * 174 + Math.floor(pi / 3) * 72;
                return (
                  <rect
                    key={`${qi}-${pi}`}
                    x={x}
                    y={y}
                    width="68"
                    height="68"
                    fill="rgba(154,112,67,0.04)"
                    stroke="#2A1F17"
                    strokeWidth="0.8"
                  />
                );
              })
            )}
            {/* Highlighted plot */}
            <rect x="56" y="56" width="68" height="68" fill="#9A7043" fillOpacity="0.85" />
            {/* Clubhouse */}
            <rect x="420" y="280" width="100" height="60" fill="none" stroke="#2A1F17" strokeWidth="1" strokeDasharray="4 4" />
            <text x="470" y="315" textAnchor="middle" fontFamily="DM Sans" fontSize="10" fill="#2A1F17" opacity="0.6">
              CLUBHOUSE
            </text>
            {/* Tree line */}
            <path
              d="M 40 60 Q 100 50 160 60 T 280 60"
              stroke="#9A7043"
              strokeOpacity="0.35"
              strokeWidth="3"
              fill="none"
            />
            {/* Compass */}
            <g transform="translate(540, 60)">
              <circle r="14" fill="none" stroke="#9A7043" strokeWidth="1" />
              <path d="M 0 -10 L 0 10 M 0 -10 L -4 -4 M 0 -10 L 4 -4" stroke="#9A7043" strokeWidth="1.2" fill="none" />
              <text y="24" textAnchor="middle" fontFamily="DM Sans" fontSize="9" fill="#9A7043" opacity="0.8">
                N
              </text>
            </g>
          </svg>
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 bg-brass rounded-xs" />
              <span className="eyebrow opacity-85" style={{ fontSize: "10px" }}>
                AVAILABLE
              </span>
              <span className="inline-block w-3 h-3 border border-espresso rounded-xs ml-4" />
              <span className="eyebrow opacity-55" style={{ fontSize: "10px" }}>
                SOLD
              </span>
            </div>
            <span className="eyebrow opacity-55 tabular-nums" style={{ fontSize: "10px" }}>
              SCALE · 1 : 500
            </span>
          </div>
        </div>
        <div>
          <h3 className="serif text-[28px] leading-[1.15] tracking-[-0.015em] m-0 mb-5 max-md:text-[22px]">
            The site plan, drawn around the land.
          </h3>
          <p className="font-body text-[18px] leading-[1.65] opacity-78 mb-8 max-w-[460px]">
            {p.planCopy ||
              `Plots range ${p.plotSizes || "across standard sizes"}, laid along a ${p.roadWidth || "wide-avenue"} internal grid with a ${p.orientation || "primary"} orientation.`}
          </p>
          <div className="grid grid-cols-2 gap-5 border-t border-espresso/15 pt-6">
            <div>
              <div className="eyebrow opacity-55 mb-2" style={{ fontSize: "11px" }}>TOTAL PLOTS</div>
              <div className="font-body text-[20px] tabular-nums">{p.plotCount || "—"}</div>
            </div>
            <div>
              <div className="eyebrow opacity-55 mb-2" style={{ fontSize: "11px" }}>PLOT SIZES</div>
              <div className="font-body text-[20px] tabular-nums">{p.plotSizes || "—"}</div>
            </div>
            <div>
              <div className="eyebrow opacity-55 mb-2" style={{ fontSize: "11px" }}>ROAD WIDTH</div>
              <div className="font-body text-[20px] tabular-nums">{p.roadWidth || "—"}</div>
            </div>
            <div>
              <div className="eyebrow opacity-55 mb-2" style={{ fontSize: "11px" }}>ORIENTATION</div>
              <div className="font-body text-[20px] tabular-nums">{p.orientation || "—"}</div>
            </div>
          </div>
          <div className="mt-7">
            <PillButton href="/contact" variant="outlined" size="md">
              Download brochure (PDF) →
            </PillButton>
          </div>
        </div>
      </div>
    </div>
  );
}
