import type { Project, ConnectivityItem } from "@/types";
import PillButton from "@/components/PillButton";

interface Props {
  project: Project;
  connectivity: ConnectivityItem[];
}

/** Location + stylised SVG map — design.md §3.9. */
export default function LocationMap({ project: p, connectivity }: Props) {
  return (
    <div id="location" className="py-24 border-b border-espresso/8 max-md:py-12">
      <div className="eyebrow opacity-55 mb-7">[06 · LOCATION]</div>
      <div className="grid grid-cols-[1.4fr_1fr] gap-[60px] items-start max-md:grid-cols-1 max-md:gap-6">
        <div
          className="relative h-[480px] rounded-md overflow-hidden border border-espresso/8 max-md:h-[240px]"
          style={{ background: "#E9E1CE" }}
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(42,31,23,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(42,31,23,0.05) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          <svg
            viewBox="0 0 600 480"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full"
            aria-hidden
          >
            <path d="M 0 200 C 150 180, 280 240, 400 220 S 600 260 600 240" stroke="#2A1F17" strokeWidth="14" opacity="0.06" fill="none" />
            <path d="M 0 200 C 150 180, 280 240, 400 220 S 600 260 600 240" stroke="#2A1F17" strokeWidth="1" opacity="0.4" strokeDasharray="6 6" fill="none" />
            <path d="M 320 0 L 300 480" stroke="#2A1F17" strokeWidth="8" opacity="0.05" fill="none" />
            <path d="M 320 0 L 300 480" stroke="#2A1F17" strokeWidth="1" opacity="0.35" strokeDasharray="4 4" fill="none" />
            <ellipse cx="500" cy="80" rx="80" ry="40" fill="#9A7043" opacity="0.08" />
            <ellipse cx="80" cy="400" rx="70" ry="40" fill="#9A7043" opacity="0.08" />
            <g fill="#2A1F17" opacity="0.55">
              <circle cx="200" cy="120" r="3" />
              <text x="210" y="124" fontFamily="DM Sans" fontSize="10">School</text>
              <circle cx="480" cy="330" r="3" />
              <text x="490" y="334" fontFamily="DM Sans" fontSize="10">Highway</text>
              <circle cx="150" cy="330" r="3" />
              <text x="158" y="334" fontFamily="DM Sans" fontSize="10">Bus depot</text>
            </g>
            <g transform="translate(320,240)">
              <circle r="22" fill="#F1EBDE" stroke="#9A7043" strokeWidth="2" />
              <circle r="10" fill="#9A7043" />
              <circle r="30" fill="none" stroke="#9A7043" strokeWidth="1" opacity="0.35" />
              <circle r="42" fill="none" stroke="#9A7043" strokeWidth="1" opacity="0.18" />
            </g>
          </svg>
          <div className="absolute top-5 left-5 flex gap-2">
            <span className="eyebrow bg-ivory/85 backdrop-blur-[6px] rounded-pill px-[14px] py-2" style={{ fontSize: "11px" }}>
              [SITE · {p.name.toUpperCase()}]
            </span>
            {p.coords ? (
              <span className="eyebrow bg-ivory/85 backdrop-blur-[6px] rounded-pill px-[14px] py-2 tabular-nums" style={{ fontSize: "11px" }}>
                {p.coords}
              </span>
            ) : null}
          </div>
          <div className="absolute bottom-5 right-5">
            {p.mapsLink ? (
              <PillButton href={p.mapsLink} variant="brass" size="sm" external>
                Open in Google Maps →
              </PillButton>
            ) : null}
          </div>
        </div>
        <div className="pt-2">
          <div className="eyebrow opacity-55 mb-3" style={{ fontSize: "11px" }}>[ADDRESS]</div>
          <p className="serif text-[22px] leading-[1.35] m-0 mb-10 max-md:text-[18px]">
            {p.address || "«CONFIRM address»"}
          </p>
          <div className="eyebrow opacity-55 mb-5" style={{ fontSize: "11px" }}>
            [CONNECTIVITY · NEARBY]
          </div>
          <div className="flex flex-col border-t border-espresso/10">
            {connectivity.map((c, i) => (
              <div
                key={`${c.place}-${i}`}
                className="flex justify-between py-[14px] border-b border-espresso/8"
              >
                <span className="font-body" style={{ fontSize: "14px" }}>{c.place}</span>
                <span className="font-body opacity-60 tabular-nums" style={{ fontSize: "13px" }}>
                  {c.distance || "—"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
