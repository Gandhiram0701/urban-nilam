import type { ExtractedLayout, PlotOverride } from "@/server/plot-extractor/types";

export type Filter = "all" | "available" | "sold";
export type SizeBand = "any" | "u2000" | "s2000" | "s2500" | "o3000";

const SIZE_RANGES: Record<SizeBand, [number, number]> = {
  any: [0, Infinity],
  u2000: [0, 2000],
  s2000: [2000, 2500],
  s2500: [2500, 3000],
  o3000: [3000, Infinity],
};

export function computeMatches(
  layout: ExtractedLayout,
  overrides: PlotOverride[],
  filter: Filter,
  size: SizeBand,
  search: string,
): Set<number> {
  const ov = new Map(overrides.map((o) => [o.no, o]));
  const [lo, hi] = SIZE_RANGES[size];
  const q = search.trim();
  const qnum = /^\d+$/.test(q) ? parseInt(q, 10) : null;
  const out = new Set<number>();

  for (const p of layout.plots) {
    const o = ov.get(p.no);
    if (o?.hide) continue;
    const status = o?.status ?? p.status;
    if (filter === "available" && status !== "av") continue;
    if (filter === "sold" && status !== "sold") continue;
    if (p.areaSqft < lo || p.areaSqft >= hi) continue;
    if (qnum != null && p.no !== qnum) continue;
    out.add(p.no);
  }
  return out;
}

export function sizeToCents(sqft: number): string {
  return (sqft / 435.6).toFixed(1);
}
