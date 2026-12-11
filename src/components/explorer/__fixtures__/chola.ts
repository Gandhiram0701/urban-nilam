import type { ExtractedLayout } from "@/server/plot-extractor/types";

/**
 * Hand-authored fixture matching the Harini Chola City reference shape —
 * a 6×6 grid of plots on either side of a central road, with two end roads
 * and an entrance at the south edge. Numbers 101–136. Lets the demo page
 * render without a parsed PDF.
 */
function gridLayout(): ExtractedLayout {
  const plots: ExtractedLayout["plots"] = [];
  const plotSize = 40;
  const gap = 4;
  const rows = 6;
  const cols = 6;
  const roadWidth = 24;

  // Two columns of plots mirrored across a vertical road.
  const halfBlock = cols * (plotSize + gap);
  const originX = -halfBlock - roadWidth / 2;
  let no = 101;
  for (let side = 0; side < 2; side++) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const xBase = side === 0 ? originX + c * (plotSize + gap) : roadWidth / 2 + c * (plotSize + gap);
        const yBase = -((rows - 1) / 2) * (plotSize + gap) + r * (plotSize + gap);
        const x0 = xBase;
        const y0 = yBase;
        const x1 = xBase + plotSize;
        const y1 = yBase + plotSize;
        const status: "av" | "res" | "sold" = ((no * 37) % 7 === 0) ? "sold" : ((no * 11) % 11 === 1) ? "res" : "av";
        plots.push({
          no,
          status,
          poly: [x0, y0, x1, y0, x1, y1, x0, y1],
          box: [x0, y0, x1, y1],
          areaSqft: plotSize * plotSize,
          blockId: side,
        });
        no += 1;
      }
    }
  }

  const bounds: [number, number, number, number] = [
    -halfBlock - roadWidth / 2,
    halfBlock + roadWidth / 2,
    -(rows / 2) * (plotSize + gap) - 20,
    (rows / 2) * (plotSize + gap) + 20,
  ];

  const centerY0 = bounds[2] - 10;
  const centerY1 = bounds[3] + 10;

  return {
    version: 1,
    generatedAt: new Date().toISOString(),
    unitsPerFoot: 1,
    bounds,
    plots,
    blocks: [
      { id: 0, label: "A", plotRange: [101, 136], bounds: [bounds[0], bounds[2], -roadWidth / 2, bounds[3]] },
      { id: 1, label: "B", plotRange: [137, 172], bounds: [roadWidth / 2, bounds[2], bounds[1], bounds[3]] },
    ],
    roads: [
      { k: "primary", w: roadWidth, p: [0, centerY0, 0, centerY1], name: "Central Avenue" },
      { k: "secondary", w: 16, p: [bounds[0], 0, bounds[1], 0] },
    ],
    buildings: [],
    entrance: { x: 0, y: bounds[2] + 6 },
  };
}

export const CHOLA_FIXTURE: ExtractedLayout = gridLayout();
