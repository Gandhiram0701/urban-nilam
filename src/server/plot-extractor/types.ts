/** Shared types for the plot extractor and the renderer. */

export type PlotStatus = "av" | "res" | "sold";

export type ExtractedPlot = {
  no: number;
  status: PlotStatus;
  /** Flat x,y pairs in feet, site-local. */
  poly: number[];
  /** [xmin, ymin, xmax, ymax] in feet. */
  box: [number, number, number, number];
  areaSqft: number;
  blockId: number;
};

export type ExtractedBlock = {
  id: number;
  label: string;
  plotRange: [number, number];
  bounds: [number, number, number, number];
};

export type ExtractedPath = {
  k: "primary" | "secondary" | "tertiary" | "internal";
  name?: string;
  w: number;
  p: number[];
};

export type ExtractedPolygon = {
  kind: "building" | "hall" | "lot" | "water";
  p: number[];
  label?: string;
};

export type ExtractedLayout = {
  version: 1;
  generatedAt: string;
  unitsPerFoot: number;
  /** [xmin, xmax, ymin, ymax] — ordered to match the reference `area` tuple. */
  bounds: [number, number, number, number];
  plots: ExtractedPlot[];
  blocks: ExtractedBlock[];
  roads: ExtractedPath[];
  buildings: ExtractedPolygon[];
  entrance: { x: number; y: number };
  warnings?: string[];
};

export type PlotOverride = {
  no: number;
  status?: PlotStatus;
  hide?: boolean;
  label?: string;
};
