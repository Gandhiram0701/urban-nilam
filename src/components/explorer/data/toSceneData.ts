import type { ExtractedLayout, PlotOverride } from "@/server/plot-extractor/types";
import type { SceneData, ScenePlot } from "../engine/types";

function flatToPairs(flat: number[]): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < flat.length; i += 2) out.push([flat[i], flat[i + 1]]);
  return out;
}

export function toSceneData(layout: ExtractedLayout, overrides: PlotOverride[] = []): SceneData {
  const byNo = new Map(overrides.map((o) => [o.no, o]));
  const plots: ScenePlot[] = layout.plots
    .filter((p) => !byNo.get(p.no)?.hide)
    .map((p) => {
      const ov = byNo.get(p.no);
      return {
        no: p.no,
        status: ov?.status ?? p.status,
        poly: flatToPairs(p.poly),
        box: p.box,
        areaSqft: p.areaSqft,
        blockId: p.blockId,
        match: true,
      };
    });
  return {
    plots,
    blocks: layout.blocks.map((b) => ({ ...b })),
    roads: layout.roads.map((r) => ({ k: r.k, w: r.w, p: flatToPairs(r.p) })),
    buildings: (layout.buildings ?? []).map((b) => ({ kind: b.kind, p: flatToPairs(b.p), label: b.label })),
    entrance: layout.entrance,
    bounds: layout.bounds,
  };
}
