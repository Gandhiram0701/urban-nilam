"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Project } from "@/types";
import PillButton from "@/components/PillButton";
import ProgressBar from "@/components/ProgressBar";
import LiveIndicator from "@/components/LiveIndicator";

interface Props {
  projects: Project[];
}

const TICK_MS = 2600;

function pct(sold: number, total: number | undefined): number {
  if (!total) return 0;
  return Math.min(100, (sold / total) * 100);
}

/** Ongoing tab — design.md §2.4 live inventory. */
export default function OngoingView({ projects }: Props) {
  const [sold, setSold] = useState<number[]>(() => projects.map((p) => p.soldSqft ?? 0));

  // Live ticker — random 0-2 sqft bump every 2.6s, capped at totalSqft.
  useEffect(() => {
    if (projects.length === 0) return;
    const id = window.setInterval(() => {
      setSold((prev) =>
        prev.map((s, i) => {
          const total = projects[i].totalSqftNumber ?? Infinity;
          return Math.min(total, s + Math.floor(Math.random() * 3));
        })
      );
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [projects]);

  return (
    <section className="px-10 pt-16 pb-20 max-w-content-max mx-auto max-md:px-5">
      <div className="flex items-baseline justify-between mb-14 max-md:flex-col max-md:gap-3">
        <div className="flex items-center gap-3">
          <LiveIndicator size="lg" />
          <h2 className="serif text-[56px] leading-[0.95] tracking-[-0.03em] m-0 max-md:text-[26px]">
            Live inventory.
          </h2>
        </div>
        <span className="eyebrow opacity-55 tabular-nums">
          [{String(projects.length).padStart(2, "0")} · SELLING]
        </span>
      </div>
      <div className="flex flex-col gap-5">
        {projects.map((p, i) => {
          const soldSqft = sold[i] ?? 0;
          const total = p.totalSqftNumber ?? 0;
          const percent = pct(soldSqft, total);
          return (
            <div
              key={p.slug}
              className="grid grid-cols-[1fr_1.2fr] gap-[60px] p-12 px-11 border border-espresso/12 rounded-xl bg-ivory/40 hover:bg-brass/[0.06] hover:border-brass/35 transition-[background,border] duration-500 max-md:grid-cols-1 max-md:gap-6 max-md:p-7 max-md:px-6"
            >
              <div>
                <div className="eyebrow opacity-55 mb-4">— {p.location}</div>
                <h3 className="serif text-[48px] leading-[0.95] tracking-[-0.03em] m-0 mb-5 max-md:text-[24px]">
                  {p.name}
                </h3>
                <p className="font-body text-[15px] leading-[1.65] opacity-78 mb-6 max-w-[460px]">
                  {p.tagline || p.overview}
                </p>
                <div className="eyebrow opacity-55 tabular-nums" style={{ fontSize: "11px" }}>
                  RERA · {p.rera || "«CONFIRM»"}
                </div>
              </div>
              <div className="flex flex-col justify-between">
                <div>
                  <div className="eyebrow opacity-55 mb-3" style={{ fontSize: "11px" }}>SOLD · SQFT</div>
                  <div className="serif text-[72px] leading-[0.85] tracking-[-0.03em] tabular-nums max-md:text-[40px]">
                    {soldSqft.toLocaleString("en-IN")}
                  </div>
                  <div className="flex items-baseline justify-between mt-4 mb-3">
                    <span className="font-body opacity-55 tabular-nums" style={{ fontSize: "13px" }}>
                      of {p.totalSqft || "—"} sqft total
                    </span>
                    <span className="font-body text-brass tabular-nums" style={{ fontSize: "13px" }}>
                      {percent.toFixed(1)}%
                    </span>
                  </div>
                  <ProgressBar percentage={percent} transitionDuration="1.2s" easing="cubic" />
                </div>
                <div className="flex items-center justify-between pt-6">
                  <span className="inline-flex items-center gap-2">
                    <LiveIndicator size="sm" />
                    <span className="eyebrow opacity-55" style={{ fontSize: "11px" }}>LIVE</span>
                  </span>
                  <PillButton href={`/projects/${p.slug}`} variant="brass" size="md">
                    Book a site visit →
                  </PillButton>
                </div>
              </div>
            </div>
          );
        })}
        {projects.length === 0 ? (
          <div className="font-body opacity-55 py-16 text-center">
            Nothing selling right now — check Launching for upcoming inventory.
          </div>
        ) : null}
      </div>
      <p className="font-body opacity-55 mt-10" style={{ fontSize: "13px" }}>
        — Figures refresh approximately every three seconds while this tab is open. For a current snapshot ask on WhatsApp.
      </p>
    </section>
  );
}
