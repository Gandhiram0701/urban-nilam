"use client";

import type { ExtractedLayout, PlotOverride } from "@/server/plot-extractor/types";
import { sizeToCents } from "./data/filters";

type Props = {
  layout: ExtractedLayout;
  overrides: PlotOverride[];
  selected: number | null;
  statusLabels: { available: string; reserved: string; sold: string };
};

export function PlotPanel({ layout, overrides, selected, statusLabels }: Props) {
  if (selected == null) return null;
  const plot = layout.plots.find((p) => p.no === selected);
  if (!plot) return null;
  const ov = overrides.find((o) => o.no === selected);
  const status = (ov?.status ?? plot.status) as "av" | "res" | "sold";
  const label =
    status === "av" ? statusLabels.available : status === "sold" ? statusLabels.sold : statusLabels.reserved;
  return (
    <aside className="absolute bottom-16 right-3 w-64 rounded-2xl bg-white/95 p-4 shadow-lg ring-1 ring-stone-200 backdrop-blur">
      <div className="text-xs font-medium uppercase tracking-wider text-stone-500">Plot</div>
      <div className="mt-1 flex items-baseline gap-2">
        <div className="text-3xl font-bold text-stone-900">{plot.no}</div>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            status === "av"
              ? "bg-emerald-600/10 text-emerald-700"
              : status === "sold"
              ? "bg-stone-200 text-stone-500"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {label}
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-stone-700">
        <dt>Area</dt>
        <dd className="font-medium">{plot.areaSqft.toLocaleString()} sq ft</dd>
        <dt>Cents</dt>
        <dd className="font-medium">{sizeToCents(plot.areaSqft)}</dd>
        <dt>Block</dt>
        <dd className="font-medium">
          {layout.blocks.find((b) => b.id === plot.blockId)?.label ?? "—"}
        </dd>
      </dl>
      <div className="mt-3 flex gap-2">
        <button className="flex-1 rounded-full bg-stone-900 px-3 py-1.5 text-xs font-medium text-white">
          Book a site visit
        </button>
        <button className="flex-1 rounded-full border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-800">
          Ask for price
        </button>
      </div>
    </aside>
  );
}
