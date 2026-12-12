"use client";

import type { Dispatch } from "react";
import type { Engine } from "./engine/types";
import type { Action, State } from "./PlotExplorer";

type Props = {
  state: State;
  dispatch: Dispatch<Action>;
  engine: Engine | null;
  blocks: { id: number; label: string; plotRange: [number, number] }[];
};

const FILTERS: { v: State["filter"]; label: string }[] = [
  { v: "all", label: "All" },
  { v: "available", label: "Available" },
  { v: "sold", label: "Sold" },
];

const SIZES: { v: State["size"]; label: string }[] = [
  { v: "any", label: "Any size" },
  { v: "u2000", label: "Under 2,000" },
  { v: "s2000", label: "2,000–2,500" },
  { v: "s2500", label: "2,500–3,000" },
  { v: "o3000", label: "3,000+" },
];

export function PlotExplorerChrome({ state, dispatch, engine, blocks }: Props) {
  return (
    <>
      {/* Top-left chrome */}
      <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="pointer-events-auto flex rounded-full bg-white/90 p-1 shadow-sm ring-1 ring-stone-200 backdrop-blur">
          {FILTERS.map((f) => (
            <button
              key={f.v}
              type="button"
              onClick={() => dispatch({ type: "SET_FILTER", filter: f.v })}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                state.filter === f.v ? "bg-stone-900 text-white" : "text-stone-700 hover:bg-stone-100"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <select
          value={state.size}
          onChange={(e) => dispatch({ type: "SET_SIZE", size: e.target.value as State["size"] })}
          className="pointer-events-auto rounded-full bg-white/90 px-3 py-1.5 text-xs text-stone-800 shadow-sm ring-1 ring-stone-200 backdrop-blur"
        >
          {SIZES.map((s) => (
            <option key={s.v} value={s.v}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={state.block ?? ""}
          onChange={(e) =>
            dispatch({ type: "PICK_BLOCK", id: e.target.value === "" ? -1 : parseInt(e.target.value, 10) })
          }
          className="pointer-events-auto rounded-full bg-white/90 px-3 py-1.5 text-xs text-stone-800 shadow-sm ring-1 ring-stone-200 backdrop-blur sm:hidden"
        >
          <option value="">Choose a block</option>
          {blocks.map((b, idx) => (
            <option key={`${b.id}-${idx}`} value={b.id}>
              Block {b.label} · {b.plotRange[0]}–{b.plotRange[1]}
            </option>
          ))}
        </select>
      </div>

      {/* Top-right: view controls */}
      <div className="pointer-events-auto absolute right-3 top-3 flex flex-col gap-1 rounded-xl bg-white/90 p-1 shadow-sm ring-1 ring-stone-200 backdrop-blur">
        <IconBtn onClick={() => engine?.north()} label="Point north up">N↑</IconBtn>
        <IconBtn onClick={() => engine?.zoom(1)} label="Zoom in">＋</IconBtn>
        <IconBtn onClick={() => engine?.zoom(-1)} label="Zoom out">−</IconBtn>
        <IconBtn onClick={() => engine?.reset()} label="Reset view">⟲</IconBtn>
        <IconBtn onClick={() => engine?.entrance()} label="Show the entrance arch">⚑</IconBtn>
        <IconBtn
          onClick={() => {
            const next = state.fs === "native" ? null : "native";
            dispatch({ type: "SET_FS", fs: next });
            if (next === "native") document.documentElement.requestFullscreen?.();
            else document.exitFullscreen?.();
          }}
          label="View in full screen"
        >
          ⛶
        </IconBtn>
      </div>

      {/* Bottom-left: search + 2D/3D */}
      <div className="pointer-events-auto absolute bottom-3 left-3 flex items-center gap-2">
        <input
          type="text"
          value={state.search}
          onChange={(e) => dispatch({ type: "SET_SEARCH", value: e.target.value })}
          placeholder="Search plot, e.g. 105"
          className="rounded-full bg-white/90 px-3 py-1.5 text-xs text-stone-800 shadow-sm ring-1 ring-stone-200 backdrop-blur"
          aria-label="Search plot number"
        />
        <button
          type="button"
          onClick={() => {
            const n = parseInt(state.search.trim(), 10);
            if (Number.isFinite(n)) dispatch({ type: "PICK_PLOT", no: n });
          }}
          className="rounded-full bg-stone-900 px-3 py-1.5 text-xs font-medium text-white shadow-sm"
        >
          Go
        </button>
        <div className="flex overflow-hidden rounded-full bg-white/90 shadow-sm ring-1 ring-stone-200">
          {(["2d", "3d"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => dispatch({ type: "SET_MODE", mode: m })}
              className={`px-3 py-1.5 text-xs font-semibold transition ${
                state.mode === m ? "bg-stone-900 text-white" : "text-stone-700"
              }`}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function IconBtn({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="grid h-8 w-8 place-items-center rounded-lg text-sm text-stone-700 hover:bg-stone-100"
    >
      {children}
    </button>
  );
}
