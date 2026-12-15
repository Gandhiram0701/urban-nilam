/**
 * CanvasTexture builders — reference parity in docs/feature-spec.md §4.2–4.3
 * and docs/proposal3d.md §7.
 */
import * as THREE from "three";

export const THEME = {
  fog: 0xcfd9c4,
  hemiSky: 0xfffaf0,
  hemiGround: 0x7d8f55,
  sun: 0xfff0d6,
  av: "#4f9a3a",
  res: "#f2e8cb",
  sold: "#d6d9de",
  road: "#d6cdb8",
  roadEdge: "#b6a988",
  ground: "#e8e2cf",
  groundAccent: "#d5cfb9",
  text: "#1c1c1c",
  textSoft: "#4a4a4a",
};

export const FONT = `"Roboto", "Arial", sans-serif`;

export function makeCanvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function plotTexture(opts: {
  no: number;
  status: "av" | "res" | "sold";
  dim?: boolean;
}): THREE.CanvasTexture {
  const { no, status, dim } = opts;
  const size = 256;
  return makeCanvasTexture(size, size, (ctx, w, h) => {
    // Fill
    const fill = status === "av" ? THEME.av : status === "sold" ? THEME.sold : THEME.res;
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, w, h);

    if (status === "av") {
      // Diagonal hatching
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 2;
      for (let x = -h; x < w + h; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(0,0,0,0.06)";
      for (let x = -h + 8; x < w + h; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.stroke();
      }
    }

    if (dim) {
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fillRect(0, 0, w, h);
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (status === "av") {
      ctx.font = `800 54px ${FONT}`;
      ctx.shadowColor = "rgba(0,0,0,0.35)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(String(no), w / 2, h / 2);
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    } else {
      ctx.font = `500 34px ${FONT}`;
      ctx.fillStyle = THEME.text;
      ctx.fillText(String(no), w / 2, h / 2);
    }
  });
}

export function groundTexture(
  bounds: [number, number, number, number],
  size: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, project: {
    x: (fx: number) => number;
    y: (fy: number) => number;
  }) => void,
): THREE.CanvasTexture {
  const [xmin, xmax, ymin, ymax] = bounds;
  const w = size;
  const h = size;
  return makeCanvasTexture(w, h, (ctx, W, H) => {
    const project = {
      x: (fx: number) => ((fx - xmin) / (xmax - xmin)) * W,
      y: (fy: number) => H - ((fy - ymin) / (ymax - ymin)) * H,
    };
    ctx.fillStyle = THEME.ground;
    ctx.fillRect(0, 0, W, H);
    draw(ctx, W, H, project);
  });
}
