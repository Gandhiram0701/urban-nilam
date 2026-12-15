"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Project } from "@/types";
import { urlFor } from "@/lib/url";

interface Props {
  projects: Project[];
}

/** Mobile-only vertical timeline — README mobile timeline section. */
export default function MobileTimeline({ projects }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [carPct, setCarPct] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrolled = Math.max(0, -rect.top);
      const scrollable = Math.max(1, section.offsetHeight - vh);
      setCarPct(Math.max(0, Math.min(1, scrolled / scrollable)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const n = Math.min(projects.length, 6);
  return (
    <section
      ref={sectionRef}
      className="hidden max-md:block relative max-w-[600px] mx-auto px-5"
    >
      <div className="relative flex flex-col gap-6 py-10 pl-10">
        {/* Vertical track — scoped to the flex container so dots and track share one origin */}
        <div
          className="absolute top-0 bottom-0 w-[2px] bg-espresso/15"
          style={{ left: "23px" }}
          aria-hidden
        />
        <div
          className="absolute top-0 w-[2px] bg-brass"
          style={{ left: "23px", height: `${(carPct * 100).toFixed(1)}%` }}
          aria-hidden
        />
        {projects.slice(0, 6).map((p, i) => {
          const reached = carPct >= (i + 0.5) / n;
          return (
            <div
              key={p.slug}
              className="relative"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <span
                className="absolute w-[14px] h-[14px] rounded-pill border border-ivory"
                style={{
                  left: "-23px",
                  top: "22px",
                  background: reached ? "#9A7043" : "rgba(42,31,23,0.15)",
                  boxShadow: reached ? "0 0 0 4px rgba(154,112,67,0.15)" : "none",
                  transition: "background 0.4s, box-shadow 0.4s",
                }}
              />
              <Link
                href={`/projects/${p.slug}`}
                className="block border border-espresso/12 rounded-[14px] p-5"
              >
                <div
                  className="relative h-[160px] rounded-10 overflow-hidden mb-4"
                  style={{ background: p.color }}
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${urlFor(p.img)})` }}
                  />
                  <span className="absolute top-3 left-3 eyebrow bg-ivory/85 backdrop-blur-[6px] rounded-pill px-2 py-1 tabular-nums" style={{ fontSize: "10px" }}>
                    {String(p.n).padStart(2, "0")} / 06
                  </span>
                </div>
                <h3 className="serif text-[24px] leading-[0.95] tracking-[-0.02em] mb-2">
                  {p.name}
                </h3>
                <div className="flex items-center gap-2 mb-2">
                  <span className="eyebrow opacity-55" style={{ fontSize: "11px" }}>
                    {p.type || "—"}
                  </span>
                  <span
                    className="eyebrow inline-flex rounded-pill px-2 py-[2px] bg-espresso/8 text-espresso/80"
                    style={{ fontSize: "10px" }}
                  >
                    {p.status || "—"}
                  </span>
                </div>
                <p className="font-body opacity-75 mb-4" style={{ fontSize: "13px" }}>
                  {p.tagline || p.overview?.slice(0, 100)}
                </p>
                <span className="eyebrow inline-flex items-center gap-[10px] rounded-pill bg-brass text-ivory py-[10px] px-[22px]" style={{ fontSize: "12px" }}>
                  View project →
                </span>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
