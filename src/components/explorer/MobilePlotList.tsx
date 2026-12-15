"use client";

import type { Dispatch } from "react";
import type { ExtractedLayout, PlotOverride } from "@/server/plot-extractor/types";
import type { Action } from "./PlotExplorer";
import { sizeToCents } from "./data/filters";

type Props = {
  layout: ExtractedLayout;
  overrides: PlotOverride[];
  dispatch: Dispatch<Action>;
  selected: number | null;
};

const STATUS_LABEL: Record<string, string> = {
  av: "Available",
  res: "Reserved",
  sold: "Sold",
};

export function MobilePlotList({ layout, overrides, dispatch, selected }: Props) {
  const ov = new Map(overrides.map((o) => [o.no, o]));
  const byBlock = new Map<number, typeof layout.plots>();
  for (const p of layout.plots) {
    if (ov.get(p.no)?.hide) continue;
    const arr = byBlock.get(p.blockId) ?? [];
    arr.push(p);
    byBlock.set(p.blockId, arr);
  }
  return (
    <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50/60 p-4 lg:hidden">
      <h3 className="text-sm font-semibold text-stone-800">All plots</h3>
      <p className="text-xs text-stone-500">Tap a plot to focus it on the map.</p>
      {layout.blocks.map((b, bi) => {
        const list = byBlock.get(b.id) ?? [];
        const open = list.filter((p) => (ov.get(p.no)?.status ?? p.status) === "av").length;
        return (
          <section key={`${b.id}-${bi}`} className="mt-3">
            <header className="text-xs font-medium text-stone-600">
              Plots {b.plotRange[0]}–{b.plotRange[1]} · {open} open
            </header>
            <ul className="mt-2 grid grid-cols-3 gap-2">
              {list.map((p, idx) => {
                const st = (ov.get(p.no)?.status ?? p.status) as "av" | "res" | "sold";
                const isSel = selected === p.no;
                return (
                  <li key={`${b.id}-${p.no}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => dispatch({ type: "PICK_PLOT", no: p.no })}
                      aria-pressed={isSel}
                      className={`w-full rounded-lg border px-2 py-2 text-left text-xs transition ${
                        isSel
                          ? "border-stone-900 bg-stone-900 text-white"
                          : st === "av"
                          ? "border-emerald-700/30 bg-emerald-600/10 text-emerald-900"
                          : st === "sold"
                          ? "border-stone-300 bg-stone-200 text-stone-500"
                          : "border-amber-400/30 bg-amber-100 text-amber-900"
                      }`}
                    >
                      <div className="font-semibold">Plot {p.no}</div>
                      <div className="text-[10px] opacity-80">
                        {STATUS_LABEL[st]} · {p.areaSqft} sqft · {sizeToCents(p.areaSqft)}¢
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
