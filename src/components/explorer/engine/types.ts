import type { ExtractedLayout, PlotOverride, PlotStatus } from "@/server/plot-extractor/types";

export type ViewMode = "2d" | "3d";

export type ScenePlot = {
  no: number;
  status: PlotStatus;
  poly: [number, number][];
  box: [number, number, number, number];
  areaSqft: number;
  blockId: number;
  match: boolean;
};

export type SceneBlock = {
  id: number;
  label: string;
  plotRange: [number, number];
  bounds: [number, number, number, number];
};

export type SceneData = {
  plots: ScenePlot[];
  blocks: SceneBlock[];
  roads: { k: string; w: number; p: [number, number][] }[];
  buildings: { kind: string; p: [number, number][]; label?: string }[];
  entrance: { x: number; y: number };
  bounds: [number, number, number, number];
};

export type EngineCallbacks = {
  pickPlot(no: number): void;
  pickGroup(id: number): void;
  pickEmpty(): void;
  escape(): void;
  hover(label: string | null): void;
  used(): void;
  wheelHint(): void;
};

export type Engine = {
  setSelected(plotNo: number | null): void;
  setMatches(plotNos: Set<number>): void;
  setMode(mode: ViewMode): void;
  zoom(dir: 1 | -1): void;
  reset(): void;
  north(): void;
  entrance(): void;
  dispose(): void;
};

export type Props = {
  layout: ExtractedLayout;
  overrides?: PlotOverride[];
  attribution?: string;
};
