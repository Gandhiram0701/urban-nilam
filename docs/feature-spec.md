# Chola City plot explorer — reverse-engineered spec

Reconstructed from the live build at `https://www.harinigroups.com/projects/chola-city`
(Next.js / Turbopack bundle, Three.js r187, no map library).
Minified symbol names below are prefixed with `~` where guessed from context.

---

## 1. One-screen overview

A single, interactive 3D-first "site explorer" sits in a hero region on the project
page. It renders:

- The **real-world context** (OpenStreetMap roads and Google Open Buildings
  footprints) around the site, baked into a static asset.
- The **layout itself** — blocks grouped by roads, with each plot as its own
  extruded prism, textured with its plot number and an availability colour.
- Chrome around the canvas: filters, size picker, view-mode toggle (2D/3D),
  view controls (north-up, zoom, reset, entrance, fullscreen), plot search,
  mobile block dropdown, and a plot details drawer.

The entire 2D and 3D rendering is done by **one Three.js scene**, on **one
WebGL2 canvas**. The difference between "2D" and "3D" is a camera-pitch
change, not a different renderer.

---

## 2. Routing & entry

- Page route: `/projects/chola-city` (static/ISR server component).
- Explorer assets live under `/explore/assets/` (constant exported as
  `h.p.explorerAssets`).
- The project slug drives the asset filename:
  `${explorerAssets}context/chola.json` — i.e. the explorer is written to
  take any project (`chola`, `phoenix`, …) with a matching context file.
- Route helper: `explorer: (slug = "phoenix") => \`/explore/${slug}\``.

---

## 3. Data layer

### 3.1 Context file (external)

`GET /explore/assets/context/chola.json` — ~75 KB, versioned `version: 1`.

```jsonc
{
  "version": 1,
  "site":   { "lat": …, "lon": …, "radius": 1000 },
  "front":  { "e": …, "n": …, "bearing": 6.9 },  // EPSG easting/northing + rotation (deg)
  "attribution": "Map data © OpenStreetMap contributors · Buildings © Google Open Buildings (CC BY 4.0)",
  "generated": "2026-12-01",
  "roads":     [ { "k": "primary", "name": "…", "w": 11, "p": [x0,y0, x1,y1, …] }, … ], // 38 polylines
  "buildings": [ { "s": "gob", "p": [x0,y0, x1,y1, …] }, … ],                            // 1,003 polygons
  "water":     [],
  "areas":     []
}
```

Loader (`d(signal)`): fetch → JSON → validate (`version === 1`, `front.e/n/bearing`
finite, roads/buildings are arrays, each `p` has ≥ 4 even-length numeric entries)
→ filter out malformed rows → return a normalised record. Any shape mismatch
throws `context file has an unexpected shape`.

Highway class whitelist for styling / labelling:
`new Set(["motorway","trunk","primary","secondary","tertiary"])`.

### 3.2 Projection

The context ships raw map coordinates (metres east/north of `front`). The
explorer works in **feet, in site-local space**. The transformer is built
from `front` once:

```
dec = front.bearing · π/180
R   = [ [cos dec, -sin dec],
        [sin dec,  cos dec] ]
toPlan(E, N) = origin + R · ((E - front.e)/0.3048, (N - front.n)/0.3048)
toMap (x, y) = front + Rᵀ · ((x - origin.x)·0.3048, (y - origin.y)·0.3048)
```

So:
- `0.3048` = metres → feet.
- `bearing` rotates the layout so the entrance faces "south" in scene space.
- Plot coordinates (hand-authored, see §3.3) are already in this feet-local
  frame; context polygons are projected into it at load time.

### 3.3 Layout data (bundled)

The plot layout is **not** fetched; it is baked into a JS chunk
(`1e3qpyn3k2etj`) as a static table. Shape (reconstructed):

```ts
type Plot = {
  no: number;                 // 93–168
  st: "av" | "res" | "sold";  // status short-code
  poly: [number, number][];   // footprint in site-local feet
  box:  [xmin, ymin, xmax, ymax];
  size: number;               // sq ft
};

type Group = {                // "block" (row of plots between two roads)
  i: number;                  // block id
  plots: Plot[];
  // … label, bounds, etc.
};

type SitePiece =
  | { kind: "hall", label: "Community hall", poly: [...] }  // non-plot features
  | { kind: "lot",  poly: [...] };
```

Status codes:
```ts
k = { available: "av", reserved: "res", sold: "sold" };     // long → short
d = { av: "Available", res: "Reserved", sold: "Sold" };     // short → label
c = { av: "a",         res: "r",        sold: "s" };        // short → URL hash
```

Size bands (filter buttons and `?size=` URL state):
```ts
E = {
  u2000: [0,     2000],
  s2000: [2000,  2500],
  s2500: [2500,  3000],
  o3000: [3000,  Infinity],
};
```

Size → cents helper: `t => (t / 435.6).toFixed(1)` (1 cent = 435.6 sq ft).

Bounds for the whole area / site rect (from `74225.exports`):
```
area = [-2339, 3661, -2839, 3161]
site = [-112,  1434, -170.286, 492.286]
```

---

## 4. Three.js scene

Implemented inside the "engine" chunk `1oa_mb85ixu8_`. Three.js r187.

### 4.1 Renderer & stage

- `WebGLRenderer` (webgl2 context), shadow maps enabled.
- `Scene v`:
  - `v.fog = new Fog(0xcfd9c4, 150, 420)` — warm haze, fades the far context.
- Lights:
  - `HemisphereLight(0xfffaf0, 0x7d8f55, 0.82 · π)`
  - `DirectionalLight(0xfff0d6, 0.85 · π)` with shadows.
- Cameras — **only one camera is ever active**:
  - `P = new PerspectiveCamera(fov=35, aspect=16/9, near=1, far=5000)`.
  - `OrthographicCamera` is defined in the shared Three.js chunk but is **not
    instantiated by the explorer**. 2D is simulated with the perspective
    camera (see §4.4).

### 4.2 Ground, roads, buildings — CanvasTexture pipeline

Rather than draw roads/buildings as 3D geometry, the explorer paints them
onto an **off-screen 2D canvas**, uploads it as a `CanvasTexture`, and maps
that onto a large ground `PlaneGeometry`. This is the key trick that makes
the "2D" mode look like a map and the "3D" mode look like a ground plan.

Helpers:

```ts
// Create a procedurally-drawn CanvasTexture.
L(w, h, draw, repeat?) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new CanvasTexture(c);
  tex.anisotropy = 8;
  tex.colorSpace = SRGBColorSpace;
  if (repeat) { tex.wrapS = tex.wrapT = RepeatWrapping; tex.repeat.set(...repeat); }
  return tex;
}

// Tiled ground texture sized from bounds [x0,x1,y0,y1].
D(bounds, size, draw) { /* picks a power-of-two res, returns a CanvasTexture
                           re-rendered when V callbacks fire */ }

// Begin a closed path on a 2D context, given a polyline and projection fns.
O(ctx, pts, projX, projY) {
  ctx.beginPath();
  pts.forEach(([x,y], i) => i ? ctx.lineTo(projX(x), projY(y))
                              : ctx.moveTo(projX(x), projY(y)));
  ctx.closePath();
}

// Extrude a 2D shape into a Mesh laid flat on the ground.
G(shape, depth, y, material, castShadow=true) {
  const m = new Mesh(new ExtrudeGeometry(shape.map(toVec2), { depth, bevelEnabled: false }),
                     material);
  m.rotation.x = -Math.PI/2;       // lay flat
  m.position.y = y;                // slight z-fight-avoiding lift
  if (castShadow) m.castShadow = true;
  m.receiveShadow = true;
  v.add(m);
  return m;
}
```

Context polygons (roads, building footprints, water, areas) are rasterised
with `O(...)` fills/strokes onto the ground texture. Simplex noise
(`$ = simplex(11)`) adds a subtle terrain tint. Dirty callbacks live in a
list `V`; the texture is re-drawn when filters change what should be
emphasised.

A separate pass draws **text labels** (road names, "40 FT ROAD", …) onto the
canvas with `font = "${weight} ${size}px Roboto, Arial, sans-serif"`.

### 4.3 Plots — extruded prisms with per-plot CanvasTexture

Each plot is its own mesh (not instanced) because every plot carries a unique
label + status fill:

- Per-plot texture (`D(e.box, 256, draw)`):
  - Status fill:
    - `av`  → `#4f9a3a` with diagonal 16-px hatching (white-6%/dark-6% stripes).
    - `res` → `#f2e8cb` flat.
    - `sold` → grey `#d6d9…`.
  - Plot number `e.no` drawn centred:
    - Available plots: 54 px bold shadow + white fill.
    - Others: 34 px semibold `#1c1c1c`.
- Geometry: `G([e.poly], 0.2, 0.1, [faceMat, sideMat])` — 0.2 ft extrusion,
  0.1 ft above the ground plane.
- `mesh.userData.plot = e.no` — raycaster hit → plot number lookup.
- Registered in two places:
  - `eh: Map<number, PlotWrapper>` — `{ p: Plot, mesh, match: boolean }`.
  - `ep[]` — array of groups (blocks).
  - `ec[]` — array of block "cover" meshes that intercept clicks when no
    block is selected.

Trees (decorative):

```ts
new InstancedMesh(CylinderGeometry(.1, .14, 1, 5), LambertMaterial(0x6d4e54), N)  // trunks
new InstancedMesh(IcosahedronGeometry(1, 1),       LambertMaterial({ color:0xffffff,
                                                                     flatShading:true }), N) // canopies
```

positioned via per-instance `Matrix4(trans · rot · scale)`.

The entrance arch and community hall are built in a bespoke `entrance` Group
with hand-placed `Mesh`es (roof, columns, walls) and warm Lambert materials.

### 4.4 Cameras & controls

There are no `OrbitControls`. Everything is a custom controller driven by a
pair of **spherical-coordinate state objects** around a `target: Vector3`.

```ts
// Reset snapshot (used by Reset view button).
eS = { az: 0, pol: 0.86, zoom: 1, target: R.clone(), fit: 1 };

// Desired state (what the user is aiming at).
eA = { az: 0, pol: 0.86, zoom: 1, target: R.clone() };

// Currently-rendered state (lerped toward eA each frame).
ez = { az, pol, zoom, target };

// View mode flag: "3d" (default) or "2d".
eT = "3d";

// Selection state.
eC = null;        // currently selected block (group object)
eR = [];          // selected plot bounds/history
ek = R.clone();   // selected plot focus point
eI = eB = null;   // special camera framing targets (entrance, etc.)
```

Camera placement is pure math:

```ts
function eL(polar, az, radius, target) {
  P.position.set(
    target.x + radius * Math.sin(polar) * Math.sin(az),
    target.y + radius * Math.cos(polar),
    target.z + radius * Math.sin(polar) * Math.cos(az),
  );
  P.lookAt(target);
  P.updateMatrixWorld();
}
```

Framing helper `eW(polar, az, boundsOrRadius, center, pad)`:
- Figures out a radius that fits the given bounds at the current camera FOV
  and aspect ratio, using `pad` based on `aspect < 1.2 ? 0.9 : 0.78`
  (tighter fit on wide screens, looser on portrait).

**"2D" mode** is just:
```ts
setMode("2d"): eT = "2d";  eA.pol = 0.02;  eA.az = eO(0);  // near-vertical, north-up
setMode("3d"): eT = "3d";  eA.pol = eC ? 0.62 : 0.86;      // tilt back into iso-ish view
```

So "2D" is a top-down perspective shot with 0.02 rad polar. Panning the
layout in "3D" uses azimuth; arrow-up/down to tilt is **disabled** in 2D.

### 4.5 Animation loop

- `requestAnimationFrame(tt)` only runs while:
  - `e0` (IntersectionObserver reports canvas is on-screen),
  - `document.hidden === false`,
  - `eq` (an "is active" flag set when the user is interacting).
- Each frame:
  ```ts
  const dt   = Math.min(0.05, (now - prevNow) / 1000);
  const t    = clamp((now - startNow) / 2800, 0, 1);
  const ease = t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; // easeInOutCubic
  ```
- Simple exponential lerp for `ez → eA`:
  ```ts
  ez.az     += (eA.az   - ez.az)   * o;
  ez.pol    += (eA.pol  - ez.pol)  * o;
  ez.zoom   += (eA.zoom - ez.zoom) * o;
  ez.target.lerp(eA.target, o);
  ```
- Framing: if `eC` (block/plot picked) → `eW(pol, az, eR, ek, aspectPad)`.
  Else if `eB` (entrance focus) → `eW(pol, az, eB.bounds, eB.center, aspectPad)`.
  Else → unconstrained free-orbit.
- Frame ends with `renderer.render(scene, P)`.

### 4.6 Picking & input

- One `Raycaster eY` + reusable `Vector2 eN`.
- `eJ(clientX, clientY)`:
  ```ts
  const rect = canvas.getBoundingClientRect();
  eN.set((x - rect.left)/rect.width * 2 - 1,
         -((y - rect.top)/rect.height * 2 - 1));
  eY.setFromCamera(eN, P);
  if (eC) {                                     // a block is open
    const hit = eY.intersectObjects(eC.g.plots.map(p => eh.get(p.no).mesh), false)[0];
    if (hit) return { plot: eh.get(hit.object.userData.plot) };
  }
  // otherwise raycast against block covers, excluding the open one
  const hit = eY.intersectObjects(ec.filter(m => m.userData.group !== eC?.g.i), false)[0];
  return hit ? { group: ep[hit.object.userData.group] } : {};
  ```
- `pointerup` on canvas (`eZ`) calls `h.pickPlot(no)` on plot hits,
  `h.pickGroup(id)` on block hits, `h.pickEmpty()` on misses.
- Wheel zoom requires `ctrl`/`meta`; a bare wheel fires `h.wheelHint()`
  which shows a toast "Hold Ctrl and scroll to zoom".
- Keyboard (focus on canvas container `p`):
  - `← / →`  — orbit azimuth by ±0.15 rad.
  - `↑ / ↓`  — tilt polar by ±0.08 rad (only in 3D; capped `[0.2, 1.2]`).
  - `+ / =`  — zoom in (`e_(0.8)`).
  - `-`      — zoom out (`e_(1.25)`).
  - `Esc`    — `h.escape()` if a plot is selected.
- `contextmenu` is suppressed on the canvas.

### 4.7 Imperative engine API (seam between React and WebGL)

Engine factory (chunk `3poi33ifwd39-`):

```ts
createEngine(container, callbacks) => engine
// callbacks = { pickPlot, pickGroup, pickEmpty, escape, hover, used, wheelHint }
```

`engine` exposes:

| Method                 | Effect                                                              |
|------------------------|---------------------------------------------------------------------|
| `setSelected(plotNo)`  | `eh.get(plotNo)` becomes the selected plot; camera eases to frame.  |
| `setMatches(Set<no>)`  | Marks `eh[*].match = true/false` → textures re-paint accordingly.   |
| `setMode("2d"\|"3d")` | Flips `eT`, adjusts `eA.pol` / `eA.az`, kicks the animation loop.   |
| `zoom(dir)`            | `e_(dir>0 ? 0.8 : 1.25)`.                                           |
| `reset()`              | Clears `eB`, `eA = { az:0, pol: 2D?0.02:0.86, zoom:1, target:R }`. |
| `north()`              | `eA.az = eO(eS.az)` (snap heading to reset azimuth).                |
| `entrance()`           | Deselects, builds a 11×11×2.4 ft bounds box around entrance centre, eases camera to it. |

Dispose/lifecycle also live on the engine (not transcribed here).

---

## 5. React layer

The explorer is a client component (`"use client"`) hosted by a server
component that reads project metadata from Sanity. Its state is a
`useReducer`-shaped store plus a handful of `useEffect` sync points into the
engine.

### 5.1 UI surface

From the DOM:

- **Chrome row (top-left overlay):**
  - Filter group: `All / Available / Sold`.
  - Size-band dropdown: `Any size | Under 2,000 | 2,000–2,500 | 2,500–3,000 | 3,000+`.
- **View controls (right overlay):**
  `Point north up`, `Zoom in`, `Zoom out`, `Reset view`, `Show the entrance arch`,
  `View in full screen`.
- **Search:** `textbox "Search plot, e.g. 105"` + `Go` button.
- **View mode:** `2D` / `3D` segmented buttons.
- **Mobile block picker:** `Choose a block` dropdown (options generated from
  `b.A.map(([v,l]) => ({value:v, label:l}))`).
- **Attribution strip:** "Map data © OpenStreetMap contributors · Buildings © Google Open Buildings (CC BY 4.0)".
- **Sticky plot details card** (below canvas / in drawer): plot number, size,
  "Book a site visit", "Ask for plot prices" (WhatsApp deep-link with a
  pre-filled Chola City message).

### 5.2 Reducer state (reconstructed)

```ts
type State = {
  mode:     "2d" | "3d";                        // D
  filter:   "all" | "available" | "sold";       // from Status filter group
  size:     "any" | "u2000" | "s2000" | "s2500" | "o3000";
  search:   string;                             // plot number text
  selected: number | null;                      // B — current plot
  block:    number | null;                      // currently open block
  fs:       "native" | null;                    // fullscreen state
};
```

Derived values:

- `J: Set<number>` = plots matching `(filter, size, search)` → passed to
  `engine.setMatches(J)`.
- Match computation: `u(plots, filter, searchKey) = helpers.v(plots, "all", key)`
  (a filter helper imported from a shared module `r.v`).

### 5.3 Effect wiring

```ts
useEffect(() => engine?.setSelected(selected), [engine, selected]);
useEffect(() => engine?.setMatches(J),         [engine, J]);
useEffect(() => engine?.setMode(mode),         [engine, mode]);

useEffect(() => {
  const onFsChange = () => setFs(fs =>
    document.fullscreenElement === containerRef.current
      ? "native"
      : fs === "native" ? null : fs,
  );
  document.addEventListener("fullscreenchange", onFsChange);
  return () => document.removeEventListener("fullscreenchange", onFsChange);
}, []);
```

Engine construction:

```ts
const engine = createEngine(containerRef.current, {
  pickPlot:  (no)  => dispatch({ type: "PICK_PLOT",  no }),
  pickGroup: (id)  => dispatch({ type: "PICK_BLOCK", id }),
  pickEmpty: ()    => dispatch({ type: "PICK_EMPTY" }),
  escape:    ()    => dispatch({ type: "ESCAPE" }),
  hover:     (h)   => setHoverLabel(h),
  used:      ()    => setHint(h => ({ ...h, gone: true })),
  wheelHint: ()    => {
    setHint({ text: "Hold Ctrl and scroll to zoom", gone: false });
    clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint(h => ({ ...h, gone: true })), …);
  },
});
```

If `supportsWebGL()` is false the explorer short-circuits to a static
fallback (`v(true)` sets a `webglMissing` flag).

### 5.4 URL / sharing

The short status alphabet `{av:"a", res:"r", sold:"s"}` (chunk
`3poi33ifwd39-`) and the compact size-band keys (`u2000` / `s2000` / `s2500` /
`o3000`) are designed to be short enough for a querystring — i.e. the
explorer state can round-trip through a shareable URL. (Exact param names
weren't observed on this page load.)

---

## 6. Accessibility

- Canvas carries a long `aria-label`:
  > "3D layout of Chola City on its real site. Drag to turn, use the zoom
  > buttons, select a plot to see its details and Get In Touch."
- Every plot is **also** exposed as a real `<button>` below the canvas
  (`Plot 93, Available, 2,086 sq ft`, …), grouped by block
  (`Plots 93–98 · 6 open`). This is the keyboard/screen-reader path and the
  mobile-no-WebGL fallback.
- Live regions:
  - `status` roles surface search feedback and visit-form submission state.
  - Toasts (`h.wheelHint()`) go through a polite `alert` live region.
- Reduced motion: when preferred, the animation loop still runs but easing
  uses a shorter time constant (observed indirectly via the `c` flag in
  `e$ = "3d"===e && !c`, which likely gates "cinematic" moves).

---

## 7. Dependencies & build

- **Next.js** (app router, Turbopack dev bundler evident from
  `/_next/static/chunks/turbopack-*.js`).
- **Three.js r187** (`window.__THREE__ === "187"`).
- **No** mapboxgl / maplibregl / deck.gl / d3 / three-fiber (`r3f`) — plain
  Three.js in a `useEffect` + `useRef` container, driven imperatively from
  React.
- Typeface: Roboto / Arial (used both in HTML UI and inside CanvasTextures).
- No `.glb` / `.gltf` assets; geometry is all procedural + a handful of
  CanvasTextures.

---

## 8. Layout (chunk map)

| Chunk (filename stem)         | Role                                                            |
|-------------------------------|-----------------------------------------------------------------|
| `2yfbilphd0rvb.js` (~ 749 KB) | Three.js r187 library itself.                                   |
| `1oa_mb85ixu8_.js` (~ 34 KB)  | **Scene engine**: cameras, controls, picking, rendering, API.   |
| `3poi33ifwd39-.js` (~ 40 KB)  | React wrapper, reducer, engine factory, block dropdown UI.      |
| `1e3qpyn3k2etj.js` (~ 48 KB)  | Static layout data: plots, blocks, site pieces, size bands.     |
| `2_5vz6m5d8s9u.js` (~ 166 KB) | Shared UI (outlines, drawers, animated text, etc.).             |
| `2qdtnw67jdftz.js` (~ 236 KB) | Shared framework / Next runtime.                                |
| `046p63_sv2erp.js` (~ 123 KB) | Shared utilities / icons.                                       |
| `0cz1d0mv5g_q7.js` (~ 112 KB) | Shared UI.                                                      |
| `0s2cptn1mmf6r.js` (~ 30 KB)  | React (useReducer exports visible).                             |
| others                        | Small page shells / entry glue.                                 |

---

## 9. Open questions / things not directly verified

- **Exact reducer action names** (`PICK_PLOT`, `PICK_BLOCK`, etc. are
  inferred from the callback names into `createEngine`, not observed as
  string literals at that call site).
- **URL query-param contract** (presence of status/size short codes implies
  URL serialisation, but the live page didn't expose it on first load).
- **Reserved status rendering** — defined in code (`#f2e8cb`) but no `res`
  plots were present in the current Chola City dataset to sample.
- **Reduced-motion hook** — implied by the `c` flag inside `setMode`, not
  fully traced.
- **Mobile touch gestures** — one-finger drag = orbit, two-finger pinch =
  zoom are implied by the "drag to turn" copy but the specific gesture
  handlers were not transcribed here.

These are the places to confirm against source before replicating.
