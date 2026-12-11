"use client";

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { ExtractedLayout, PlotOverride } from "@/server/plot-extractor/types";
import { createEngine, supportsWebGL } from "./engine/createEngine";
import type { Engine } from "./engine/types";
import { toSceneData } from "./data/toSceneData";
import { computeMatches, type Filter, type SizeBand } from "./data/filters";
import { PlotExplorerChrome } from "./PlotExplorerChrome";
import { PlotPanel } from "./PlotPanel";
import { MobilePlotList } from "./MobilePlotList";

export type State = {
  mode: "2d" | "3d";
  filter: Filter;
  size: SizeBand;
  search: string;
  selected: number | null;
  block: number | null;
  fs: "native" | null;
  webgl: "ok" | "missing";
};

export type Action =
  | { type: "SET_MODE"; mode: "2d" | "3d" }
  | { type: "SET_FILTER"; filter: Filter }
  | { type: "SET_SIZE"; size: SizeBand }
  | { type: "SET_SEARCH"; value: string }
  | { type: "PICK_PLOT"; no: number }
  | { type: "PICK_BLOCK"; id: number }
  | { type: "PICK_EMPTY" }
  | { type: "ESCAPE" }
  | { type: "SET_FS"; fs: State["fs"] }
  | { type: "WEBGL_MISSING" }
  | { type: "HOVER"; label: string | null };

const INITIAL: State = {
  mode: "3d",
  filter: "all",
  size: "any",
  search: "",
  selected: null,
  block: null,
  fs: null,
  webgl: "ok",
};

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "SET_MODE":
      return { ...s, mode: a.mode };
    case "SET_FILTER":
      return { ...s, filter: a.filter };
    case "SET_SIZE":
      return { ...s, size: a.size };
    case "SET_SEARCH":
      return { ...s, search: a.value };
    case "PICK_PLOT":
      return { ...s, selected: a.no };
    case "PICK_BLOCK":
      return { ...s, block: a.id === -1 ? null : a.id, selected: null };
    case "PICK_EMPTY":
      return { ...s, selected: null };
    case "ESCAPE":
      return { ...s, selected: null, block: null };
    case "SET_FS":
      return { ...s, fs: a.fs };
    case "WEBGL_MISSING":
      return { ...s, webgl: "missing" };
    default:
      return s;
  }
}

type Props = {
  layout: ExtractedLayout;
  overrides?: PlotOverride[];
  attribution?: string;
  statusLabels?: { available: string; reserved: string; sold: string };
};

const DEFAULT_LABELS = { available: "Available", reserved: "Reserved", sold: "Sold" };

export default function PlotExplorer({
  layout,
  overrides = [],
  attribution,
  statusLabels = DEFAULT_LABELS,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const matches = useMemo(
    () => computeMatches(layout, overrides, state.filter, state.size, state.search),
    [layout, overrides, state.filter, state.size, state.search],
  );

  useEffect(() => {
    if (!ref.current) return;
    if (!supportsWebGL()) {
      dispatch({ type: "WEBGL_MISSING" });
      return;
    }
    const data = toSceneData(layout, overrides);
    const e = createEngine(ref.current, data, {
      pickPlot: (no) => dispatch({ type: "PICK_PLOT", no }),
      pickGroup: (id) => dispatch({ type: "PICK_BLOCK", id }),
      pickEmpty: () => dispatch({ type: "PICK_EMPTY" }),
      escape: () => dispatch({ type: "ESCAPE" }),
      hover: (h) => setHoverLabel(h),
      used: () => setHint(null),
      wheelHint: () => {
        setHint("Hold Ctrl and scroll to zoom");
        if (hintTimer.current) clearTimeout(hintTimer.current);
        hintTimer.current = setTimeout(() => setHint(null), 2200);
      },
    });
    setEngine(e);
    return () => {
      e.dispose();
      setEngine(null);
    };
  }, [layout, overrides]);

  useEffect(() => engine?.setSelected(state.selected), [engine, state.selected]);
  useEffect(() => engine?.setMatches(matches), [engine, matches]);
  useEffect(() => engine?.setMode(state.mode), [engine, state.mode]);

  useEffect(() => {
    const onFs = () => {
      dispatch({ type: "SET_FS", fs: document.fullscreenElement ? "native" : null });
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  if (state.webgl === "missing") {
    return (
      <section className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-900">
        3D rendering is not available on this device. Browse the plot list below.
        <MobilePlotList layout={layout} overrides={overrides} dispatch={dispatch} selected={state.selected} />
      </section>
    );
  }

  return (
    <section className="relative">
      <div
        ref={ref}
        className="relative h-[70vh] min-h-[480px] w-full overflow-hidden rounded-2xl bg-stone-100"
        aria-label={`Interactive 3D layout — ${layout.plots.length} plots. Drag to turn, hold Ctrl and scroll to zoom, select a plot to see its details.`}
      />
      <PlotExplorerChrome state={state} dispatch={dispatch} engine={engine} blocks={layout.blocks} />
      <PlotPanel
        layout={layout}
        overrides={overrides}
        selected={state.selected}
        statusLabels={statusLabels}
      />
      {hint ? (
        <div
          role="alert"
          aria-live="polite"
          className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-black/80 px-3 py-1 text-xs text-white"
        >
          {hint}
        </div>
      ) : null}
      {hoverLabel ? (
        <div className="pointer-events-none absolute left-1/2 bottom-16 -translate-x-1/2 rounded-full bg-stone-900/80 px-3 py-1 text-xs text-white">
          {hoverLabel}
        </div>
      ) : null}
      {attribution ? (
        <p className="mt-2 text-[11px] text-stone-500">{attribution}</p>
      ) : null}
      <MobilePlotList layout={layout} overrides={overrides} dispatch={dispatch} selected={state.selected} />
    </section>
  );
}
