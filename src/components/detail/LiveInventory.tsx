"use client";

import { useEffect, useState } from "react";
import type { Project } from "@/types";
import LiveIndicator from "@/components/LiveIndicator";
import ProgressBar from "@/components/ProgressBar";
import PillButton from "@/components/PillButton";

interface Props {
  project: Project;
}

const TICK_MS = 2600;

/** Live inventory — design.md §3.5. 168px ticker + 2.6s increments. */
export default function LiveInventory({ project: p }: Props) {
  const [sold, setSold] = useState<number>(p.soldSqft ?? 0);
  const [elapsed, setElapsed] = useState<number>(0);

  useEffect(() => {
    const start = Date.now();
    const tickId = window.setInterval(() => {
      const total = p.totalSqftNumber ?? Infinity;
      setSold((s) => Math.min(total, s + Math.floor(Math.random() * 3)));
      setElapsed(Math.round((Date.now() - start) / 1000));
    }, TICK_MS);
    return () => window.clearInterval(tickId);
  }, [p.totalSqftNumber]);

  const total = p.totalSqftNumber ?? 0;
  const percent = total > 0 ? Math.min(100, (sold / total) * 100) : 0;

  const show = p.status === "Selling" && total > 0;
  if (!show) {
    return (
      <div id="inventory" className="py-24 border-b border-espresso/8 max-md:py-12">
        <div className="eyebrow opacity-55 mb-7">[02 · INVENTORY]</div>
        <p className="serif text-[28px] leading-[1.3] opacity-70 max-w-[760px]">
          {p.status === "Delivered" || p.status === "Sold out"
            ? "Fully handed over — no live inventory to track."
            : "Inventory will go live when the project opens for sale."}
        </p>
      </div>
    );
  }

  return (
    <div id="inventory" className="py-24 border-b border-espresso/8 max-md:py-12">
      <div className="flex items-baseline justify-between mb-7 max-md:flex-col max-md:gap-3">
        <div className="eyebrow opacity-55">[02 · LIVE INVENTORY]</div>
        <div className="inline-flex items-center gap-2">
          <LiveIndicator size="sm" />
          <span className="eyebrow opacity-55 tabular-nums" style={{ fontSize: "11px" }}>
            LIVE · UPDATED {elapsed}s AGO
          </span>
        </div>
      </div>
      <div className="grid grid-cols-[1.4fr_1fr] gap-14 items-start max-md:grid-cols-1 max-md:gap-6">
        <div>
          <div className="serif text-[168px] leading-[0.85] tracking-[-0.04em] tabular-nums max-md:text-[52px] max-[480px]:text-[40px]">
            {sold.toLocaleString("en-IN")}
          </div>
          <div className="eyebrow opacity-55 mt-4" style={{ fontSize: "11px" }}>
            SQFT SOLD
          </div>
        </div>
        <div>
          <div className="eyebrow opacity-55 mb-2" style={{ fontSize: "11px" }}>OF TOTAL</div>
          <div className="serif text-[32px] leading-[1] tabular-nums mb-3">
            {p.totalSqft} sqft
          </div>
          <div className="flex items-baseline justify-between mb-3">
            <span className="eyebrow opacity-55" style={{ fontSize: "11px" }}>
              PERCENT CLEARED
            </span>
            <span className="serif text-brass text-[32px] tabular-nums">
              {percent.toFixed(1)}%
            </span>
          </div>
          <ProgressBar percentage={percent} transitionDuration="0.6s" />
          <p className="font-body text-[14px] leading-[1.5] opacity-78 mt-7">
            Reserve a plot in the current release — we hold selections for 72 hours while
            diligence runs on your side.
          </p>
          <div className="mt-5">
            <PillButton href="/contact" variant="brass" size="lg">
              Reserve a plot →
            </PillButton>
          </div>
        </div>
      </div>
    </div>
  );
}
