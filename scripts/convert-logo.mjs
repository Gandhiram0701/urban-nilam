#!/usr/bin/env node
/**
 * One-shot logo converter: reads the client .ai (PDF-compatible) and
 * rasterises it to crisp PNGs for the website + favicon.
 *
 * Usage: node scripts/convert-logo.mjs <input.ai> <output-dir>
 */
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";

const require = createRequire(import.meta.url);
const { createCanvas } = require("@napi-rs/canvas");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const sharp = require("sharp");

const [,, inputArg, outDirArg] = process.argv;
if (!inputArg || !outDirArg) {
  console.error("Usage: node scripts/convert-logo.mjs <input.ai|pdf> <output-dir>");
  process.exit(1);
}

const input = resolve(inputArg);
const outDir = resolve(outDirArg);
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const data = new Uint8Array(readFileSync(input));
const doc = await pdfjs.getDocument({ data, verbosity: 0 }).promise;
const page = await doc.getPage(1);

// Render at a high multiplier so logo stays sharp when scaled down.
async function renderAt(scale) {
  const viewport = page.getViewport({ scale });
  const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
  const ctx = canvas.getContext("2d");
  await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  return canvas.toBuffer("image/png");
}

// Full logo at 4× for retina crispness. Artboard is 1080×1320 at scale 1.
const fullPng = await renderAt(4);
writeFileSync(join(outDir, "logo-full.png"), fullPng);
console.log(`wrote logo-full.png (${fullPng.length} bytes)`);

// Trim transparent padding and emit several deliverables with sharp.
const trimmed = await sharp(fullPng).trim({ threshold: 5 }).png().toBuffer();
const trimmedMeta = await sharp(trimmed).metadata();
console.log(`trimmed: ${trimmedMeta.width}×${trimmedMeta.height}`);

writeFileSync(join(outDir, "logo.png"), trimmed);

// Resize for a crisp 120px-high nav mark @ 3× DPR = 360px tall max
const navMark = await sharp(trimmed).resize({ height: 360 }).png({ compressionLevel: 9 }).toBuffer();
writeFileSync(join(outDir, "logo-nav.png"), navMark);
const navMeta = await sharp(navMark).metadata();
console.log(`logo-nav.png: ${navMeta.width}×${navMeta.height}`);

// Favicon pack — 512 / 180 (apple-touch) / 32 / 16
const square = await sharp(trimmed).resize({ width: 512, height: 512, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
writeFileSync(join(outDir, "favicon-512.png"), square);
writeFileSync(join(outDir, "apple-touch-icon.png"), await sharp(square).resize(180, 180).png().toBuffer());
writeFileSync(join(outDir, "favicon-32.png"), await sharp(square).resize(32, 32).png().toBuffer());
writeFileSync(join(outDir, "favicon-16.png"), await sharp(square).resize(16, 16).png().toBuffer());
console.log("favicon pack: 512 / 180 / 32 / 16");

console.log("done.");
