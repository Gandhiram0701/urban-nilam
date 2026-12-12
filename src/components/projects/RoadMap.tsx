"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent } from "motion/react";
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

/** Desktop-only scroll-driven road map (R4: Lenis-smoothed + Motion). */
export default function RoadMap({ projects }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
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

  // Motion's useScroll reads from window scroll — Lenis keeps that in sync, so
  // this stays smooth without any extra glue.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Dash offset: full length → 0 as the section passes the viewport.
  const dashOffset = useTransform(scrollYProgress, (t) => pathLen * (1 - t));

  // Compass pointer: sample the path at every scroll tick.
  useMotionValueEvent(scrollYProgress, "change", (t) => {
    const path = pathRef.current;
    if (!path || pathLen === 0) return;
    const clamped = Math.max(0, Math.min(1, t));
    const at = path.getPointAtLength(pathLen * clamped);
    const ahead = path.getPointAtLength(Math.min(pathLen, pathLen * clamped + 1));
    const angle = (Math.atan2(ahead.y - at.y, ahead.x - at.x) * 180) / Math.PI;
    setPointer({ x: at.x, y: at.y, angle });
  });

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
          {/* Solid fill path driven by scrollYProgress via Motion */}
          <motion.path
            ref={pathRef}
            d={ROAD_PATH}
            stroke="#2A1F17"
            strokeWidth="2.5"
            fill="none"
            strokeDasharray={pathLen}
            style={{ strokeDashoffset: dashOffset }}
          />
          {/* Pins with staggered reveal */}
          {PINS.slice(0, projects.length).map((pin, i) => (
            <motion.g
              key={i}
              transform={`translate(${pin.x},${pin.y})`}
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <circle r="16" fill="#F1EBDE" stroke="#2A1F17" strokeWidth="2" />
              <circle r="6" fill="#2A1F17" />
            </motion.g>
          ))}
          {/* Compass pointer (car marker) */}
          {pathLen > 0 ? (
            <motion.g
              animate={{ x: pointer.x, y: pointer.y, rotate: pointer.angle }}
              transition={{ type: "spring", stiffness: 180, damping: 28, mass: 0.6 }}
            >
              <circle r="22" fill="#F1EBDE" stroke="#9A7043" strokeWidth="2" />
              <path
                d="M -8 0 L 8 0 M 2 -6 L 8 0 L 2 6"
                stroke="#9A7043"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
            </motion.g>
          ) : null}
        </svg>

        {/* Stop cards — absolute, alternating sides, anchored to SVG pin coords */}
        {projects.slice(0, PINS.length).map((p, i) => {
          const pin = PINS[i];
          const topPct = (pin.y / 3600) * 100;
          const isLeft = pin.side === "left";
          const pinXPct = (pin.x / 1360) * 100;
          return (
            <motion.div
              key={p.slug}
              className="absolute w-[32%] max-w-[420px] min-w-[320px]"
              style={{
                top: `${topPct}%`,
                left: isLeft ? `calc(${pinXPct}% + 40px)` : "auto",
                right: isLeft ? "auto" : `calc(${100 - pinXPct}% + 40px)`,
                transform: "translateY(-50%)",
                zIndex: 2,
              }}
              initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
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
            </motion.div>
          );
        })}
      </section>
    </>
  );
}
