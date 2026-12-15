"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Project } from "@/types";
import { urlFor } from "@/lib/url";

interface Props {
  projects: Project[];
}

const AUTO_ADVANCE_MS = 4500;
const SWIPE_THRESHOLD = 40; // px

/**
 * 3D perspective carousel — design.md §1.3, §6.6.
 * Audit cleanup: dropped the "[FEATURED · NN]" bracket eyebrow, the "NN / NN"
 * slash counters, and the "[TYPE]" bracket labels. Added touch-swipe for
 * mobile (audit §07 — carousel must swipe, not just arrow).
 */
export default function DepthCarousel({ projects }: Props) {
  const router = useRouter();
  const [active, setActive] = useState(0);
  const n = projects.length;
  const total = Math.max(n, 1);
  const hasProjects = n > 0;
  const touchX = useRef<number | null>(null);

  const next = useCallback(() => setActive((a) => (a + 1) % total), [total]);
  const prev = useCallback(() => setActive((a) => (a - 1 + total) % total), [total]);

  useEffect(() => {
    if (!hasProjects) return;
    const id = window.setInterval(next, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [next, hasProjects]);

  if (!hasProjects) return null;

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > SWIPE_THRESHOLD) (dx < 0 ? next : prev)();
    touchX.current = null;
  };

  return (
    <section className="px-10 py-24 max-w-content-max mx-auto max-md:px-5 max-md:py-12">
      <div className="flex items-baseline justify-between mb-12 max-md:mb-8">
        <div className="eyebrow opacity-55">Featured projects</div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous project"
            className="w-[46px] h-[46px] rounded-pill border border-espresso/25 cursor-pointer hover:bg-espresso/10 transition-colors"
          >
            ←
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next project"
            className="w-[46px] h-[46px] rounded-pill border border-espresso/25 cursor-pointer hover:bg-espresso/10 transition-colors"
          >
            →
          </button>
        </div>
      </div>

      <div
        className="relative h-[560px] overflow-hidden max-md:h-[360px] max-[480px]:h-[300px]"
        style={{ perspective: "1600px", touchAction: "pan-y" }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {projects.map((p, i) => {
          let pos = i - active;
          if (pos > n / 2) pos -= n;
          if (pos < -n / 2) pos += n;

          const step = Math.abs(pos);
          let transform = "translateX(0) translateZ(0)";
          let opacity = 1;
          let brightness = 1;
          let z = 10;

          if (pos < 0) {
            transform = `translateX(${step * -30}px) translateZ(${step * -300}px) scale(${1 - step * 0.05})`;
            opacity = Math.max(0, 1 - step * 0.2);
            brightness = Math.max(0.5, 1 - step * 0.15);
            z = 5 - step;
          } else if (pos > 0) {
            transform = `translateX(${pos * 100}%) translateZ(0)`;
            opacity = Math.max(0, 1 - pos * 0.5);
            z = 5 - pos;
          }

          const isActive = pos === 0;

          return (
            <button
              key={p.slug}
              type="button"
              aria-label={`${p.name}, view detail`}
              onClick={() => isActive && router.push(`/projects/${p.slug}`)}
              className="absolute left-1/2 top-1/2 w-[440px] h-[520px] -translate-x-1/2 -translate-y-1/2 rounded-xl overflow-hidden cursor-pointer max-md:w-[280px] max-md:h-[340px]"
              style={{
                background: p.color,
                transform: `translate(-50%, -50%) ${transform}`,
                opacity,
                filter: `brightness(${brightness})`,
                zIndex: z,
                boxShadow: isActive ? "0 40px 80px rgba(0,0,0,0.5)" : "none",
                transition:
                  "transform 1.1s cubic-bezier(0.22, 1, 0.36, 1), opacity 1.1s, filter 1.1s",
              }}
            >
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${urlFor(p.img)})`, opacity: 0.75 }}
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(241,235,222,0.35) 0%, rgba(241,235,222,0.15) 40%, rgba(241,235,222,0.85) 100%)",
                }}
              />
              <div className="absolute inset-0 p-10 flex flex-col justify-between text-left max-md:p-5">
                <div className="flex items-center justify-end">
                  <span className="eyebrow opacity-80" style={{ fontSize: "11px" }}>
                    {p.type || ""}
                  </span>
                </div>
                <div>
                  <div className="eyebrow opacity-70 mb-3" style={{ fontSize: "11px" }}>
                    {p.location}
                  </div>
                  <h3 className="serif text-[28px] leading-[0.95] tracking-[-0.02em] m-0 max-md:text-[20px]">
                    {p.name}
                  </h3>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Dot pagination */}
      <div className="flex justify-center items-center gap-2 mt-10">
        {projects.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setActive(i)}
            className="h-2 rounded-pill cursor-pointer"
            style={{
              width: i === active ? "32px" : "8px",
              background: i === active ? "#2A1F17" : "rgba(42,31,23,0.25)",
              transition: "width 0.4s, background 0.4s",
            }}
          />
        ))}
      </div>
    </section>
  );
}
