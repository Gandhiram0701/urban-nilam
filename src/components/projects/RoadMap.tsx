"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Project } from "@/types";
import PillButton from "@/components/PillButton";
import { urlFor } from "@/lib/url";

interface Props {
  projects: Project[];
}

const ROAD_PATH =
  "M 200 60 C 200 300, 1160 400, 1160 620 C 1160 900, 200 950, 200 1200 C 200 1500, 1160 1520, 1160 1800 C 1160 2100, 200 2100, 200 2400 C 200 2700, 1160 2720, 1160 3020 C 1160 3300, 680 3400, 680 3540";

/** Pin positions along the road — picked near curve inflection points. */
const PINS: Array<{ x: number; y: number; side: "left" | "right" }> = [
  { x: 1160, y: 620, side: "right" },
  { x: 200, y: 1200, side: "left" },
  { x: 1160, y: 1800, side: "right" },
  { x: 200, y: 2400, side: "left" },
  { x: 1160, y: 3020, side: "right" },
  { x: 680, y: 3540, side: "right" },
];

/** Desktop-only scroll-driven road map — design.md §2.2 / §6.8. */
export default function RoadMap({ projects }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const [carPct, setCarPct] = useState(0);
  const [pathLen, setPathLen] = useState(0);
  const [pointer, setPointer] = useState<{ x: number; y: number; angle: number }>({
    x: 200,
    y: 60,
    angle: 0,
  });

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    setPathLen(path.getTotalLength());
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    if (!section || !path) return;
    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrolled = Math.max(0, -rect.top);
      const scrollable = Math.max(1, section.offsetHeight - vh);
      const pct = Math.max(0, Math.min(1, scrolled / scrollable));
      setCarPct(pct);
      if (pathLen > 0) {
        const at = path.getPointAtLength(pathLen * pct);
        const ahead = path.getPointAtLength(Math.min(pathLen, pathLen * pct + 1));
        const angle = (Math.atan2(ahead.y - at.y, ahead.x - at.x) * 180) / Math.PI;
        setPointer({ x: at.x, y: at.y, angle });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathLen]);

  const dashOffset = pathLen * (1 - carPct);

  return (
    <>
    <div aria-hidden className="max-md:hidden" style={{ height: "20vh" }} />
    <section
      ref={sectionRef}
      id="roadSection"
      className="relative max-md:hidden"
      style={{ aspectRatio: "1360 / 3600" }}
    >
      <svg
        viewBox="0 0 1360 3600"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden
      >
        {/* Dashed base path */}
        <path
          d={ROAD_PATH}
          stroke="rgba(42,31,23,0.18)"
          strokeWidth="2"
          strokeDasharray="8 10"
          fill="none"
        />
        {/* Solid fill path driven by scroll */}
        <path
          ref={pathRef}
          d={ROAD_PATH}
          stroke="#2A1F17"
          strokeWidth="2.5"
          fill="none"
          strokeDasharray={pathLen}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 0.15s linear" }}
        />
        {/* Pins */}
        {PINS.slice(0, projects.length).map((pin, i) => (
          <g key={i} transform={`translate(${pin.x},${pin.y})`}>
            <circle r="16" fill="#F1EBDE" stroke="#2A1F17" strokeWidth="2" />
            <circle r="6" fill="#2A1F17" />
          </g>
        ))}
        {/* Compass pointer (car marker) */}
        {pathLen > 0 ? (
          <g
            transform={`translate(${pointer.x},${pointer.y}) rotate(${pointer.angle})`}
            style={{ transition: "transform 0.15s linear" }}
          >
            <circle r="22" fill="#F1EBDE" stroke="#9A7043" strokeWidth="2" />
            <path d="M -8 0 L 8 0 M 2 -6 L 8 0 L 2 6" stroke="#9A7043" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        ) : null}
      </svg>

      {/* Stop cards — absolute, alternating sides, anchored to SVG pin coords */}
      {projects.slice(0, PINS.length).map((p, i) => {
        const pin = PINS[i];
        const topPct = (pin.y / 3600) * 100;
        const isLeft = pin.side === "left";
        // Pin x in viewBox → % of section width; offset the card from the pin
        const pinXPct = (pin.x / 1360) * 100;
        return (
          <div
            key={p.slug}
            className="absolute w-[32%] max-w-[420px] min-w-[320px]"
            style={{
              top: `${topPct}%`,
              left: isLeft ? `calc(${pinXPct}% + 40px)` : "auto",
              right: isLeft ? "auto" : `calc(${100 - pinXPct}% + 40px)`,
              transform: "translateY(-50%)",
              zIndex: 2,
            }}
          >
            <div className="border border-espresso/12 rounded-lg p-8 bg-ivory">
              <div className="flex justify-between items-center mb-5">
                <span className="eyebrow opacity-55 tabular-nums" style={{ fontSize: "11px" }}>
                  STOP {String(i + 1).padStart(2, "0")} / 06
                </span>
                <span className="eyebrow opacity-55" style={{ fontSize: "11px" }}>
                  {p.city.toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-[1fr_1fr] gap-6 items-center">
                <div>
                  <h3 className="serif text-[32px] leading-[0.95] tracking-[-0.03em] m-0 mb-3">
                    {p.name}
                  </h3>
                  <div className="flex flex-col gap-1 mb-3">
                    <span className="eyebrow opacity-55" style={{ fontSize: "11px" }}>
                      {p.type || "-"}
                    </span>
                    <span
                      className="eyebrow inline-flex self-start rounded-pill px-2 py-[2px] bg-espresso/8 text-espresso/80"
                      style={{ fontSize: "10px" }}
                    >
                      {p.status || "-"}
                    </span>
                  </div>
                  <p className="font-body text-[13px] leading-[1.5] opacity-70 mb-5">
                    {p.tagline || p.overview?.slice(0, 100)}
                  </p>
                  <PillButton href={`/projects/${p.slug}`} variant="brass" size="sm">
                    View project →
                  </PillButton>
                </div>
                <div
                  className="relative h-[180px] rounded-10 overflow-hidden"
                  style={{ background: p.color }}
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${urlFor(p.img)})` }}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
    </>
  );
}
