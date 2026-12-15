/**
 * Live-extracted fixture for the Veerapandi & Vellamadai Model-2 layout PDF.
 * Produced by scratchpad/run-extract-full.mjs against scratchpad/sample.pdf
 * (not committed). Regenerate by running that script and pointing this
 * file at the output.
 */
import rawJson from "./veerapandi.extracted.json";
import type { ExtractedLayout } from "@/server/plot-extractor/types";

export const VEERAPANDI_FIXTURE: ExtractedLayout = rawJson as unknown as ExtractedLayout;
