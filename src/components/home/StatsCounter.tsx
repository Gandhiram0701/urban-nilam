"use client";

import { useEffect, useRef, useState } from "react";
import type { StatItem } from "@/types";

interface Props {
  stats: StatItem[];
}

const DURATION_MS = 1600;
const EASE_OUT_CUBIC = (t: number) => 1 - Math.pow(1 - t, 3);

/** Formats numbers with Indian locale; preserves 1-decimal if value is non-integer. */
function fmt(n: number): string {
  if (Number.isInteger(n)) return n.toLocaleString("en-IN");
  return n.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** Stats counter — design.md §6.4. IO fires once, rAF count-up over 1600ms. */
export default function StatsCounter({ stats }: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [current, setCurrent] = useState<number[]>(() => stats.map(() => 0));
  const fired = useRef(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting || fired.current) return;
          fired.current = true;
          io.unobserve(el);
          const start = performance.now();
          let raf = 0;
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / DURATION_MS);
            const k = EASE_OUT_CUBIC(t);
            setCurrent(stats.map((s) => s.value * k));
            if (t < 1) raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
          return () => cancelAnimationFrame(raf);
        });
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [stats]);

  return (
    <section
      ref={rootRef}
      className="px-10 py-[140px] max-w-content-max mx-auto max-md:px-5 max-md:py-16"
    >
      <div className="eyebrow opacity-55 mb-[60px] max-md:mb-7">[COUNTED · SO FAR]</div>
      <div className="grid grid-cols-4 gap-0 border-t border-espresso/15 max-md:grid-cols-2 max-[480px]:grid-cols-1">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className="p-10 border-r border-b border-espresso/15 last:border-r-0 max-md:p-6 max-md:[&:nth-child(2n)]:border-r-0 max-[480px]:border-r-0"
          >
            <div className="eyebrow opacity-55 mb-4" style={{ fontSize: "12px" }}>
              {s.tag}
            </div>
            <div
              className="serif text-[40px] leading-[1] tracking-[-0.02em] tabular-nums max-md:text-[20px]"
            >
              {fmt(current[i] ?? 0)}
              <span className="opacity-80">{s.suffix}</span>
            </div>
            <div className="eyebrow opacity-55 mt-3" style={{ fontSize: "11px" }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
