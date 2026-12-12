/**
 * PDF -> plot-layout extractor.
 *
 * Takes a CAD-generated (vector) layout PDF and produces an ExtractedLayout:
 * closed polygons classified as plot / road / block / building, with plot
 * numbers inferred from text runs whose centroid falls inside each plot
 * polygon.
 *
 * Node runtime only (uses pdfjs-dist/legacy). See docs/proposal3d.md §3.
 */

import type { ExtractedLayout, ExtractedPlot, ExtractedBlock, ExtractedPath, ExtractedPolygon } from "./types";

// pdfjs ships pure-JS in its "legacy" build. Node has no DOMMatrix / Canvas,
// but we only use the operator list + text content, which don't need them.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pdfjsLib: any;

async function loadPdfJs() {
  if (!pdfjsLib) {
    pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
  }
  return pdfjsLib;
}

// ------------------------------------------------------------------ types

type Pt = [number, number];
type Poly = { pts: Pt[]; box: [number, number, number, number]; areaSqft: number; cx: number; cy: number };

// ------------------------------------------------------------------ geometry

function bbox(pts: Pt[]): [number, number, number, number] {
  let xmin = Infinity, ymin = Infinity, xmax = -Infinity, ymax = -Infinity;
  for (const [x, y] of pts) {
    if (x < xmin) xmin = x;
    if (y < ymin) ymin = y;
    if (x > xmax) xmax = x;
    if (y > ymax) ymax = y;
  }
  return [xmin, ymin, xmax, ymax];
}

function polyArea(pts: Pt[]): number {
  let a = 0;
  for (let i = 0, n = pts.length; i < n; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % n];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) * 0.5;
}

function centroid(pts: Pt[]): [number, number] {
  let cx = 0, cy = 0;
  for (const [x, y] of pts) { cx += x; cy += y; }
  const n = pts.length || 1;
  return [cx / n, cy / n];
}

function pointInPoly(x: number, y: number, pts: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    const intersect = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// ------------------------------------------------------------------ ops walk

/**
 * Walk the pdf.js operator list and collect every closed subpath as a
 * polygon in PDF user-space. We handle the three graphic operators that
 * matter: `constructPath` (the batched path builder) and the legacy
 * moveTo/lineTo/closePath/rectangle chain. Curves are flattened as a
 * straight line between endpoints — sufficient for CAD layouts where
 * every plot boundary is already straight.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function walkOps(ops: { fnArray: number[]; argsArray: any[][] }, OPS: Record<string, number>): Poly[] {
  const polys: Poly[] = [];
  let current: Pt[] = [];
  let firstPt: Pt | null = null;

  const closeCurrent = () => {
    if (current.length >= 3) {
      const pts = current.slice();
      const box = bbox(pts);
      const area = polyArea(pts);
      const [cx, cy] = centroid(pts);
      polys.push({ pts, box, areaSqft: area, cx, cy });
    }
    current = [];
    firstPt = null;
  };

  const push = (x: number, y: number) => {
    if (!isFinite(x) || !isFinite(y)) return;
    current.push([x, y]);
    if (!firstPt) firstPt = [x, y];
  };

  // constructPath packs many sub-ops into one args pair:
  //   args[0] = [subOp, subOp, ...]
  //   args[1] = [n0, n1, n2, ...] flat number stream
  const handleConstructPath = (subOps: number[], nums: number[]) => {
    let k = 0;
    for (const sub of subOps) {
      if (sub === OPS.moveTo) {
        // starts a new subpath
        if (current.length) closeCurrent();
        push(nums[k], nums[k + 1]);
        k += 2;
      } else if (sub === OPS.lineTo) {
        push(nums[k], nums[k + 1]);
        k += 2;
      } else if (sub === OPS.curveTo) {
        // cubic: cp1x, cp1y, cp2x, cp2y, x, y -> keep endpoint
        push(nums[k + 4], nums[k + 5]);
        k += 6;
      } else if (sub === OPS.curveTo2) {
        // v: cp2x, cp2y, x, y
        push(nums[k + 2], nums[k + 3]);
        k += 4;
      } else if (sub === OPS.curveTo3) {
        // y: cp1x, cp1y, x, y
        push(nums[k + 2], nums[k + 3]);
        k += 4;
      } else if (sub === OPS.closePath) {
        if (firstPt) push(firstPt[0], firstPt[1]);
      } else if (sub === OPS.rectangle) {
        const [x, y, w, h] = [nums[k], nums[k + 1], nums[k + 2], nums[k + 3]];
        if (current.length) closeCurrent();
        current = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
        firstPt = current[0];
        closeCurrent();
        k += 4;
      }
    }
  };

  for (let i = 0; i < ops.fnArray.length; i++) {
    const op = ops.fnArray[i];
    const args = ops.argsArray[i] || [];
    if (op === OPS.constructPath) {
      const subOps = (args[0] as number[]) || [];
      const nums = (args[1] as number[]) || [];
      handleConstructPath(subOps, nums);
      // a constructPath is typically followed by fill/stroke/eofill; we always
      // treat the collected pts as a closed polygon regardless.
      if (current.length) closeCurrent();
    } else if (op === OPS.moveTo) {
      if (current.length) closeCurrent();
      push(args[0], args[1]);
    } else if (op === OPS.lineTo) {
      push(args[0], args[1]);
    } else if (op === OPS.curveTo) {
      push(args[4], args[5]);
    } else if (op === OPS.rectangle) {
      const [x, y, w, h] = args;
      if (current.length) closeCurrent();
      current = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
      firstPt = current[0];
      closeCurrent();
    } else if (op === OPS.closePath) {
      if (firstPt) push(firstPt[0], firstPt[1]);
    } else if (
      op === OPS.fill ||
      op === OPS.eoFill ||
      op === OPS.stroke ||
      op === OPS.fillStroke ||
      op === OPS.eoFillStroke ||
      op === OPS.closeFillStroke
    ) {
      if (current.length) closeCurrent();
    }
  }
  if (current.length) closeCurrent();

  return polys;
}

// ------------------------------------------------------------------ scale

/**
 * Guess PDF user-space units per foot by picking the modal plot size.
 * CAD exports often use a non-identity CTM so page coords and drawing
 * coords differ by orders of magnitude. We pass plot-shaped polygons
 * (middling area, low aspect) to the median so the scale isn't skewed
 * by stray glyph rects or layout-edge strips.
 *
 * This is a prototype heuristic — the real version should read a scale
 * bar or a labelled road width.
 */
function detectScale(polys: Poly[]): number {
  if (!polys.length) return 1;
  // Pre-classify by aspect only, then take the median raw area among the
  // "plot-shaped" candidates.
  const candidates = polys.filter((p) => {
    const w = p.box[2] - p.box[0];
    const h = p.box[3] - p.box[1];
    if (w < 1 || h < 1) return false;
    const aspect = Math.max(w, h) / Math.min(w, h);
    return aspect < 4;
  });
  const pool = candidates.length > 10 ? candidates : polys;
  const areas = pool.map((p) => p.areaSqft).sort((a, b) => a - b);
  const median = areas[Math.floor(areas.length / 2)];
  if (!median || median < 1) return 1;
  // Target ~2,400 sq ft for a typical DTCP plot.
  return Math.sqrt(median / 2400);
}

function scalePoly(p: Poly, u: number): Poly {
  const pts = p.pts.map(([x, y]) => [x / u, y / u] as Pt);
  const box = bbox(pts);
  return { pts, box, areaSqft: polyArea(pts), cx: p.cx / u, cy: p.cy / u };
}

// ------------------------------------------------------------------ classify

type Classified = {
  plots: Poly[];
  roads: Poly[];
  blocks: Poly[];
  buildings: Poly[];
};

function classify(polys: Poly[]): Classified {
  const plots: Poly[] = [];
  const roads: Poly[] = [];
  const blocks: Poly[] = [];
  const buildings: Poly[] = [];

  for (const p of polys) {
    const w = p.box[2] - p.box[0];
    const h = p.box[3] - p.box[1];
    if (w < 1 || h < 1) continue;
    const aspect = Math.max(w, h) / Math.max(1, Math.min(w, h));
    const a = p.areaSqft;

    if (aspect > 6 && a < 50_000) {
      roads.push(p);
    } else if (a > 60_000) {
      blocks.push(p);
    } else if (a >= 800 && a <= 12_000 && aspect < 5) {
      plots.push(p);
    } else if (a < 2000) {
      buildings.push(p);
    }
  }

  return { plots, roads, blocks, buildings };
}

// ------------------------------------------------------------------ numbers

type TextItem = { str: string; transform: number[]; width: number; height: number };

function attachPlotNumbers(plots: Poly[], textItems: TextItem[]): Map<Poly, number> {
  const out = new Map<Poly, number>();
  const used = new Set<number>();
  for (const t of textItems) {
    const s = t.str?.trim();
    if (!s) continue;
    const n = parseInt(s, 10);
    if (!Number.isFinite(n) || n < 1 || n > 9999) continue;
    if (String(n) !== s) continue; // only pure-integer labels
    const x = t.transform[4];
    const y = t.transform[5];
    for (const p of plots) {
      if (used.has(n)) continue;
      if (
        x >= p.box[0] &&
        x <= p.box[2] &&
        y >= p.box[1] &&
        y <= p.box[3] &&
        pointInPoly(x, y, p.pts)
      ) {
        if (!out.has(p)) {
          out.set(p, n);
          used.add(n);
        }
        break;
      }
    }
  }
  return out;
}

// ------------------------------------------------------------------ blocks

/**
 * Group plots into blocks by connected-components: two plots are in the
 * same block if their bboxes are within `tol` feet of each other.
 */
function groupBlocks(plots: Poly[], numbers: Map<Poly, number>): { blocks: ExtractedBlock[]; blockOf: Map<Poly, number> } {
  const n = plots.length;
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const union = (a: number, b: number) => {
    const ra = find(a), rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  };
  // Tolerance = half a typical plot side, so plots touching across a road
  // strip still group together. Median plot "side" ≈ sqrt(area).
  const medArea = plots.length ? plots.map((p) => p.areaSqft).sort((a, b) => a - b)[Math.floor(plots.length / 2)] : 2400;
  const tol = Math.max(30, Math.sqrt(medArea) * 1.5);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = plots[i].box, b = plots[j].box;
      const gap =
        Math.max(0, b[0] - a[2]) + Math.max(0, a[0] - b[2]) +
        Math.max(0, b[1] - a[3]) + Math.max(0, a[1] - b[3]);
      if (gap < tol) union(i, j);
    }
  }
  const idOf = new Map<number, number>();
  const blockOf = new Map<Poly, number>();
  const blockPlots = new Map<number, Poly[]>();
  let nextId = 0;
  for (let i = 0; i < n; i++) {
    const r = find(i);
    if (!idOf.has(r)) idOf.set(r, nextId++);
    const id = idOf.get(r)!;
    blockOf.set(plots[i], id);
    const list = blockPlots.get(id) ?? [];
    list.push(plots[i]);
    blockPlots.set(id, list);
  }
  const blocks: ExtractedBlock[] = [];
  blockPlots.forEach((group, id) => {
    const nums = group.map((p) => numbers.get(p)).filter((n): n is number => n != null);
    const lo = nums.length ? Math.min(...nums) : 0;
    const hi = nums.length ? Math.max(...nums) : 0;
    const bx = [Infinity, Infinity, -Infinity, -Infinity];
    for (const p of group) {
      if (p.box[0] < bx[0]) bx[0] = p.box[0];
      if (p.box[1] < bx[1]) bx[1] = p.box[1];
      if (p.box[2] > bx[2]) bx[2] = p.box[2];
      if (p.box[3] > bx[3]) bx[3] = p.box[3];
    }
    blocks.push({
      id,
      label: String.fromCharCode(65 + (id % 26)),
      plotRange: [lo, hi],
      bounds: bx as [number, number, number, number],
    });
  });
  return { blocks, blockOf };
}

// ------------------------------------------------------------------ main

export type ExtractReport = {
  layout: ExtractedLayout;
  warnings: string[];
};

export async function extractLayout(pdfBuffer: ArrayBuffer): Promise<ExtractReport> {
  const pdfjs = await loadPdfJs();
  const warnings: string[] = [];

  const doc = await pdfjs.getDocument({
    data: pdfBuffer,
    isEvalSupported: false,
    disableFontFace: true,
    useSystemFonts: false,
  }).promise;

  if (doc.numPages < 1) {
    throw new Error("PDF has no pages");
  }

  const page = await doc.getPage(1);
  const ops = await page.getOperatorList();
  const text = await page.getTextContent();

  const OPS = pdfjs.OPS as Record<string, number>;

  const rawPolys = walkOps(ops, OPS);

  if (rawPolys.length === 0) {
    throw new Error(
      "PDF has no vector content; please supply a CAD-generated PDF rather than a scanned image.",
    );
  }

  const unitsPerFoot = detectScale(rawPolys);
  const polys = rawPolys.map((p) => scalePoly(p, unitsPerFoot));
  const textItems: TextItem[] = (text.items || []).map((it: TextItem) => ({
    str: it.str,
    transform: it.transform.map((v: number) => v / unitsPerFoot),
    width: it.width / unitsPerFoot,
    height: it.height / unitsPerFoot,
  }));

  let { plots, roads, blocks: largeBlocks, buildings } = classify(polys);

  // CAD exports often embed sub-drawings at different CTMs, so plot
  // polygons can land in multiple widely-separated spatial clusters.
  // Without CTM tracking we'd render tiny dots scattered across a huge
  // bounding box. Keep only the dominant cluster — plots within a window
  // sized to the median plot's diameter × 60 of the cluster centroid.
  if (plots.length > 10) {
    const xs = plots.map((p) => p.cx).sort((a, b) => a - b);
    const ys = plots.map((p) => p.cy).sort((a, b) => a - b);
    const medX = xs[Math.floor(xs.length / 2)];
    const medY = ys[Math.floor(ys.length / 2)];
    const medArea = plots.map((p) => p.areaSqft).sort((a, b) => a - b)[Math.floor(plots.length / 2)];
    const window = Math.max(500, Math.sqrt(medArea) * 60);
    const kept = plots.filter((p) => Math.abs(p.cx - medX) < window && Math.abs(p.cy - medY) < window);
    if (kept.length >= Math.max(10, plots.length * 0.3)) {
      const dropped = plots.length - kept.length;
      if (dropped) warnings.push(`Dropped ${dropped} plot polygons outside the dominant cluster (likely inset/legend at a different CTM).`);
      plots = kept;
    }
    // Keep roads whose centroid falls in or adjacent to the kept window too.
    roads = roads.filter((r) => Math.abs(r.cx - medX) < window * 1.2 && Math.abs(r.cy - medY) < window * 1.2);
  }

  const numbers = attachPlotNumbers(plots, textItems);
  if (plots.length && numbers.size === 0) {
    warnings.push("Plot polygons found but no integer labels landed inside them — numbers may be mislocated.");
  }

  const { blocks, blockOf } = groupBlocks(plots, numbers);

  // Bounds come from plots + roads only. CAD exports often contain stray
  // glyph outlines or legend rectangles far outside the layout, so a bounds
  // union of *every* polygon blows the scene up.
  let xmin = Infinity, ymin = Infinity, xmax = -Infinity, ymax = -Infinity;
  const consume = (p: Poly) => {
    if (p.box[0] < xmin) xmin = p.box[0];
    if (p.box[1] < ymin) ymin = p.box[1];
    if (p.box[2] > xmax) xmax = p.box[2];
    if (p.box[3] > ymax) ymax = p.box[3];
  };
  plots.forEach(consume);
  roads.forEach(consume);
  if (!isFinite(xmin)) {
    xmin = 0; ymin = 0; xmax = 100; ymax = 100;
  }

  const extractedPlots: ExtractedPlot[] = plots.map((p) => {
    const flat: number[] = [];
    for (const [x, y] of p.pts) flat.push(x, y);
    return {
      no: numbers.get(p) ?? 0,
      status: "av",
      poly: flat,
      box: p.box,
      areaSqft: Math.round(p.areaSqft),
      blockId: blockOf.get(p) ?? 0,
    };
  });

  const extractedRoads: ExtractedPath[] = roads.map((r) => {
    const flat: number[] = [];
    for (const [x, y] of r.pts) flat.push(x, y);
    const w = Math.min(r.box[2] - r.box[0], r.box[3] - r.box[1]);
    return { k: w > 30 ? "primary" : w > 20 ? "secondary" : "internal", w, p: flat };
  });

  const extractedBuildings: ExtractedPolygon[] = buildings.slice(0, 20).map((b) => {
    const flat: number[] = [];
    for (const [x, y] of b.pts) flat.push(x, y);
    return { kind: "building", p: flat };
  });

  // Entrance: midpoint of the widest road closest to the overall edge
  let entrance = { x: 0, y: 0 };
  if (roads.length) {
    const widest = roads.reduce((a, b) => {
      const wa = Math.min(a.box[2] - a.box[0], a.box[3] - a.box[1]);
      const wb = Math.min(b.box[2] - b.box[0], b.box[3] - b.box[1]);
      return wb > wa ? b : a;
    });
    entrance = { x: widest.cx, y: widest.cy };
  }

  if (largeBlocks.length === 0 && blocks.length === 0) {
    warnings.push("No block containers detected; falling back to adjacency-grouped blocks.");
  }

  const layout: ExtractedLayout = {
    version: 1,
    generatedAt: new Date().toISOString(),
    unitsPerFoot,
    bounds: [xmin, xmax, ymin, ymax],
    plots: extractedPlots,
    blocks,
    roads: extractedRoads,
    buildings: extractedBuildings,
    entrance,
    warnings,
  };

  return { layout, warnings };
}
