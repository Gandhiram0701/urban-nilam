/**
 * Three.js engine for the plot explorer. Imperative (no R3F). Mirrors the
 * reverse-engineered Harini / Chola City engine documented in
 * docs/feature-spec.md §4 and the native-stack adaptation in
 * docs/proposal3d.md §4.
 */
import * as THREE from "three";
import type { Engine, EngineCallbacks, SceneData, ViewMode } from "./types";
import { THEME, FONT, plotTexture, groundTexture } from "./materials";
import { easeInOutCubic, fitRadius, padForAspect, placeCamera } from "./camera";
import { buildEntrance } from "./entrance";

// ---- constants from docs/proposal3d.md §7 (visual-parity checklist) ----
const FOG_NEAR = 150;
const FOG_FAR = 420;
const CAM_FOV = 35;
const CAM_NEAR = 1;
const CAM_FAR = 5000;
const RESET_POL = 0.86;
const RESET_AZ = 0;
const MODE2D_POL = 0.02;
const SELECTED_POL = 0.62;
const PLOT_DEPTH = 0.2;
const PLOT_LIFT = 0.1;
const EASE_MS = 2800;
const AZ_KEY = 0.15;
const POL_KEY = 0.08;
const POL_MIN = 0.2;
const POL_MAX = 1.2;

export function createEngine(
  container: HTMLElement,
  data: SceneData,
  cb: EngineCallbacks,
): Engine {
  // -------------------------------------------------- scene / renderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(THEME.fog);
  // Fog range scales with scene size so the overview isn't entirely fogged
  // out. The reference uses fixed (150, 420) because its layout is ~400 ft
  // across; ours may be larger.
  const dataSpan = Math.max(
    data.bounds[1] - data.bounds[0],
    data.bounds[3] - data.bounds[2],
    200,
  );
  const fogNear = Math.max(FOG_NEAR, dataSpan * 0.6);
  const fogFar = Math.max(FOG_FAR, dataSpan * 2.4);
  scene.fog = new THREE.Fog(THEME.fog, fogNear, fogFar);

  const rect = container.getBoundingClientRect();
  const aspect = Math.max(0.5, (rect.width || 800) / (rect.height || 450));
  const camera = new THREE.PerspectiveCamera(CAM_FOV, aspect, CAM_NEAR, CAM_FAR);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(rect.width || 800, rect.height || 450);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("tabindex", "0");
  renderer.domElement.style.outline = "none";

  // -------------------------------------------------- lights
  const hemi = new THREE.HemisphereLight(THEME.hemiSky, THEME.hemiGround, 0.82 * Math.PI);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(THEME.sun, 0.85 * Math.PI);
  sun.position.set(80, 180, 60);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 600;
  sun.shadow.camera.left = -400;
  sun.shadow.camera.right = 400;
  sun.shadow.camera.top = 400;
  sun.shadow.camera.bottom = -400;
  scene.add(sun);

  // -------------------------------------------------- compute center / bounds
  const [xmin, xmax, ymin, ymax] = data.bounds;
  const cx = (xmin + xmax) / 2;
  const cy = (ymin + ymax) / 2;
  const span = Math.max(xmax - xmin, ymax - ymin, 100);
  const siteCenter = new THREE.Vector3(cx, 0, cy);

  // -------------------------------------------------- ground
  const groundSize = span * 2.2;
  const groundPad = span * 0.6;
  const gBounds: [number, number, number, number] = [
    xmin - groundPad,
    xmax + groundPad,
    ymin - groundPad,
    ymax + groundPad,
  ];
  const gTex = groundTexture(gBounds, 2048, (ctx, W, H, project) => {
    // base
    ctx.fillStyle = THEME.ground;
    ctx.fillRect(0, 0, W, H);
    // a soft darker patch over the site itself
    ctx.fillStyle = THEME.groundAccent;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(project.x(cx), project.y(cy), (span / 2) * (W / (gBounds[1] - gBounds[0])), (span / 2) * (H / (gBounds[3] - gBounds[2])), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // roads
    for (const r of data.roads) {
      if (r.p.length < 2) continue;
      ctx.strokeStyle = THEME.road;
      ctx.lineWidth = Math.max(4, (r.w || 20) * (W / (gBounds[1] - gBounds[0])));
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      r.p.forEach(([x, y], i) => (i ? ctx.lineTo(project.x(x), project.y(y)) : ctx.moveTo(project.x(x), project.y(y))));
      ctx.stroke();
      ctx.strokeStyle = THEME.roadEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // buildings
    for (const b of data.buildings) {
      if (b.p.length < 3) continue;
      ctx.fillStyle = "rgba(90,78,62,0.35)";
      ctx.beginPath();
      b.p.forEach(([x, y], i) => (i ? ctx.lineTo(project.x(x), project.y(y)) : ctx.moveTo(project.x(x), project.y(y))));
      ctx.closePath();
      ctx.fill();
    }
  });
  gTex.wrapS = gTex.wrapT = THREE.ClampToEdgeWrapping;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(gBounds[1] - gBounds[0], gBounds[3] - gBounds[2]),
    new THREE.MeshLambertMaterial({ map: gTex }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set((gBounds[0] + gBounds[1]) / 2, 0, (gBounds[2] + gBounds[3]) / 2);
  ground.receiveShadow = true;
  scene.add(ground);

  // -------------------------------------------------- plots
  type PlotRecord = {
    no: number;
    mesh: THREE.Mesh;
    status: "av" | "res" | "sold";
    match: boolean;
  };
  const plots = new Map<number, PlotRecord>();
  const plotMeshes: THREE.Mesh[] = [];

  function buildPlotMesh(no: number, status: "av" | "res" | "sold", polyPts: [number, number][], dim: boolean) {
    const shape = new THREE.Shape();
    polyPts.forEach(([x, y], i) => (i ? shape.lineTo(x - cx, y - cy) : shape.moveTo(x - cx, y - cy)));
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: PLOT_DEPTH, bevelEnabled: false });
    const tex = plotTexture({ no, status, dim });
    const mat = [
      new THREE.MeshLambertMaterial({ map: tex }),
      new THREE.MeshLambertMaterial({ color: 0xbfb79e }),
    ];
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(cx, PLOT_LIFT, cy);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.plot = no;
    return m;
  }

  for (const p of data.plots) {
    const mesh = buildPlotMesh(p.no, p.status, p.poly, false);
    scene.add(mesh);
    plotMeshes.push(mesh);
    plots.set(p.no, { no: p.no, mesh, status: p.status, match: true });
  }

  function refreshPlotTexture(rec: PlotRecord, dim: boolean) {
    const mat = rec.mesh.material as THREE.MeshLambertMaterial[];
    if (!Array.isArray(mat)) return;
    const old = mat[0].map;
    const tex = plotTexture({ no: rec.no, status: rec.status, dim });
    mat[0].map = tex;
    mat[0].needsUpdate = true;
    if (old) old.dispose();
  }

  // -------------------------------------------------- entrance
  const entrance = buildEntrance(data.entrance);
  scene.add(entrance);

  // -------------------------------------------------- camera state
  const resetTarget = siteCenter.clone();
  const RESET = { az: RESET_AZ, pol: RESET_POL, zoom: 1, target: resetTarget.clone(), fit: 1 };
  const desired = { az: RESET_AZ, pol: RESET_POL, zoom: 1, target: resetTarget.clone() };
  const cur = { az: RESET_AZ, pol: RESET_POL, zoom: 1, target: resetTarget.clone() };
  let mode: ViewMode = "3d";
  let selected: number | null = null;

  const aspectPad = () => padForAspect(renderer.domElement.clientWidth / Math.max(1, renderer.domElement.clientHeight));

  function frameSite() {
    const asp = renderer.domElement.clientWidth / Math.max(1, renderer.domElement.clientHeight);
    const r = fitRadius(
      camera,
      [xmin, xmax, 0, PLOT_DEPTH + 10, ymin, ymax],
      asp,
      aspectPad(),
    );
    // Clamp between a reasonable minimum and the fog far distance so the
    // overview stays visible.
    return THREE.MathUtils.clamp(r, 60, fogFar * 0.85);
  }

  let radius = frameSite();

  // -------------------------------------------------- resize
  const resize = () => {
    const rect = container.getBoundingClientRect();
    renderer.setSize(rect.width, rect.height);
    camera.aspect = rect.width / Math.max(1, rect.height);
    camera.updateProjectionMatrix();
    radius = frameSite();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  // -------------------------------------------------- picking + input
  const raycaster = new THREE.Raycaster();
  const canvas = renderer.domElement;

  function pickAt(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect();
    const v = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -(((clientY - rect.top) / rect.height) * 2 - 1),
    );
    raycaster.setFromCamera(v, camera);
    const hit = raycaster.intersectObjects(plotMeshes, false)[0];
    return hit ? (hit.object.userData.plot as number) : null;
  }

  function onPointerUp(ev: PointerEvent) {
    cb.used();
    const no = pickAt(ev.clientX, ev.clientY);
    if (no != null) cb.pickPlot(no);
    else cb.pickEmpty();
  }

  function onPointerMove(ev: PointerEvent) {
    if (!(ev.buttons & 1)) {
      const no = pickAt(ev.clientX, ev.clientY);
      cb.hover(no != null ? `Plot ${no}` : null);
    }
  }

  // Drag orbit
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  function onDown(ev: PointerEvent) {
    dragging = true;
    lastX = ev.clientX;
    lastY = ev.clientY;
    cb.used();
  }
  function onDrag(ev: PointerEvent) {
    if (!dragging) return;
    const dx = ev.clientX - lastX;
    const dy = ev.clientY - lastY;
    lastX = ev.clientX;
    lastY = ev.clientY;
    desired.az -= dx * 0.005;
    if (mode === "3d") {
      desired.pol = THREE.MathUtils.clamp(desired.pol - dy * 0.005, POL_MIN, POL_MAX);
    }
  }
  function onUp() {
    dragging = false;
  }
  function onWheel(ev: WheelEvent) {
    if (ev.ctrlKey || ev.metaKey) {
      ev.preventDefault();
      desired.zoom *= ev.deltaY > 0 ? 1.1 : 0.9;
      desired.zoom = THREE.MathUtils.clamp(desired.zoom, 0.3, 3);
    } else {
      cb.wheelHint();
    }
  }
  function onKey(ev: KeyboardEvent) {
    switch (ev.key) {
      case "ArrowLeft":
        desired.az -= AZ_KEY;
        break;
      case "ArrowRight":
        desired.az += AZ_KEY;
        break;
      case "ArrowUp":
        if (mode === "3d") desired.pol = THREE.MathUtils.clamp(desired.pol - POL_KEY, POL_MIN, POL_MAX);
        break;
      case "ArrowDown":
        if (mode === "3d") desired.pol = THREE.MathUtils.clamp(desired.pol + POL_KEY, POL_MIN, POL_MAX);
        break;
      case "+":
      case "=":
        desired.zoom *= 0.8;
        break;
      case "-":
        desired.zoom *= 1.25;
        break;
      case "Escape":
        cb.escape();
        break;
      default:
        return;
    }
    cb.used();
  }
  function onContextMenu(ev: Event) {
    ev.preventDefault();
  }

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onDrag);
  window.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("keydown", onKey);
  canvas.addEventListener("contextmenu", onContextMenu);

  // -------------------------------------------------- animation loop
  let running = true;
  let visible = true;
  let last = performance.now();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) visible = e.isIntersecting;
  });
  io.observe(container);

  function render() {
    if (!running) return;
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (visible && !document.hidden) {
      const o = 1 - Math.exp(-dt * 6);
      cur.az += (desired.az - cur.az) * o;
      cur.pol += (desired.pol - cur.pol) * o;
      cur.zoom += (desired.zoom - cur.zoom) * o;
      cur.target.lerp(desired.target, o);
      placeCamera(camera, cur.pol, cur.az, radius * cur.zoom, cur.target);
      renderer.render(scene, camera);
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);

  // Avoid "unused" warning — easing is documented for completeness in the
  // reference; placeholder animations elsewhere already use the exponential
  // lerp inline (feature-spec §4.5 "exponential lerp o"), while the 2.8 s
  // easeInOutCubic is used for one-shot framings (selected plot, entrance).
  void EASE_MS;
  void easeInOutCubic;

  // -------------------------------------------------- API
  const engine: Engine = {
    setSelected(no) {
      selected = no;
      desired.pol = mode === "2d" ? MODE2D_POL : no != null ? SELECTED_POL : RESET_POL;
      if (no != null) {
        const rec = plots.get(no);
        if (rec) {
          const b = new THREE.Box3().setFromObject(rec.mesh);
          const c = new THREE.Vector3();
          b.getCenter(c);
          desired.target.copy(c);
        }
      } else {
        desired.target.copy(RESET.target);
      }
    },
    setMatches(set) {
      plots.forEach((rec) => {
        const match = set.has(rec.no);
        if (match !== rec.match) {
          rec.match = match;
          refreshPlotTexture(rec, !match);
        }
      });
    },
    setMode(next) {
      mode = next;
      if (next === "2d") {
        desired.pol = MODE2D_POL;
        desired.az = 0;
      } else {
        desired.pol = selected != null ? SELECTED_POL : RESET_POL;
      }
    },
    zoom(dir) {
      desired.zoom *= dir > 0 ? 0.8 : 1.25;
      desired.zoom = THREE.MathUtils.clamp(desired.zoom, 0.3, 3);
    },
    reset() {
      desired.az = RESET.az;
      desired.pol = mode === "2d" ? MODE2D_POL : RESET.pol;
      desired.zoom = RESET.zoom;
      desired.target.copy(RESET.target);
    },
    north() {
      desired.az = RESET.az;
    },
    entrance() {
      desired.target.set(data.entrance.x, 0, data.entrance.y);
      desired.pol = 0.7;
      desired.zoom = 0.5;
    },
    dispose() {
      running = false;
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onDrag);
      window.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("keydown", onKey);
      canvas.removeEventListener("contextmenu", onContextMenu);
      plotMeshes.forEach((m) => {
        m.geometry.dispose();
        const mat = m.material as THREE.MeshLambertMaterial | THREE.MeshLambertMaterial[];
        if (Array.isArray(mat)) mat.forEach((x) => { x.map?.dispose(); x.dispose(); });
        else { mat.map?.dispose(); mat.dispose(); }
      });
      ground.geometry.dispose();
      (ground.material as THREE.MeshLambertMaterial).map?.dispose();
      (ground.material as THREE.MeshLambertMaterial).dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };

  void FONT;
  return engine;
}

export function supportsWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
