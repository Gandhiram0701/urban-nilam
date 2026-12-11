# Plot explorer — native proposal for Urban Nilam

Goal: reproduce the exact visual and interactive result documented in
[docs/feature-spec.md](./feature-spec.md) (the Harini / Chola City explorer),
inside this repo's stack — **Next.js 16 app router + React 19 + Sanity + Tailwind v4** —
with the content workflow the client actually has today: they upload a
**PDF plot map** into Sanity, and the website renders the live 3D/2D explorer
from it.

No new runtime services. No map library. One Three.js scene. All code is
ours.

---

## 1. End-to-end flow

```
┌───────────────────────────────────────────────────────────────────────┐
│ 1. CLIENT (Studio)                                                    │
│    Opens a Project doc → "Plot layout" field → uploads layout.pdf     │
│    + fills a short "front" block (lat/lon/bearing) and status table.  │
└───────────┬───────────────────────────────────────────────────────────┘
            ▼
┌───────────────────────────────────────────────────────────────────────┐
│ 2. STUDIO ACTION (one click, custom Document Action)                  │
│    "Extract plots from PDF" — runs a Sanity custom action that        │
│    POSTs the PDF asset URL to our /api/plots/extract Route Handler.   │
└───────────┬───────────────────────────────────────────────────────────┘
            ▼
┌───────────────────────────────────────────────────────────────────────┐
│ 3. SERVER (Next.js Route Handler, Node runtime)                       │
│    - fetches the PDF from the Sanity asset URL                        │
│    - parses it with `pdfjs-dist` (operator stream)                    │
│    - walks path/line ops → polygon list in PDF user-space units       │
│    - classifies polygons (plot / road / block / hall / water)         │
│    - infers plot numbers by matching text runs against polygon        │
│      centroids                                                        │
│    - writes the extracted layout back to Sanity as a `plotLayout`     │
│      object field (JSON); no new asset is uploaded                    │
└───────────┬───────────────────────────────────────────────────────────┘
            ▼
┌───────────────────────────────────────────────────────────────────────┐
│ 4. STUDIO (round-trip)                                                │
│    Client sees a preview list of extracted plots with inline          │
│    status pickers (Available / Reserved / Sold) and a "Re-extract"    │
│    button. Manual tweaks (merge/split, renumber, mark non-plots)      │
│    are stored in `plotLayout.overrides`.                              │
└───────────┬───────────────────────────────────────────────────────────┘
            ▼
┌───────────────────────────────────────────────────────────────────────┐
│ 5. PUBLIC SITE (/projects/[slug])                                     │
│    Server component reads the Project (incl. `plotLayout`) from       │
│    Sanity → passes it to <PlotExplorer/> (client component) →         │
│    Three.js renders the same scene as the reference site.             │
└───────────────────────────────────────────────────────────────────────┘
```

Everything runs inside this repo. No external service. No daily job.
The Route Handler is only called by Studio actions; the public site reads
Sanity directly.

---

## 2. Sanity data model

Two new object types plus two new fields on the existing `project` document
(see [project.ts](../sanity-studio/schemas/documents/project.ts)).

### 2.1 New object: `plotLayout`
`sanity-studio/schemas/objects/plotLayout.ts`

```ts
defineType({
  name: "plotLayout",
  title: "Plot layout",
  type: "object",
  fields: [
    // Input
    defineField({
      name: "sourcePdf", type: "file", title: "Layout PDF",
      options: { accept: "application/pdf" },
      description: "DTCP/approved layout PDF. Vector content is required.",
    }),
    defineField({
      name: "front", type: "object", title: "Real-world anchor",
      description: "Lat/lon of the plot numbered 1 (or any one plot) and the layout bearing in degrees east of north.",
      fields: [
        defineField({ name: "lat", type: "number", validation: r => r.required() }),
        defineField({ name: "lon", type: "number", validation: r => r.required() }),
        defineField({ name: "bearing", type: "number", initialValue: 0 }),
        defineField({ name: "anchorPlot", type: "number", description: "Which plot number is at (lat, lon).", initialValue: 1 }),
      ],
    }),

    // Output (written by the extractor)
    defineField({
      name: "extracted", type: "object", title: "Extracted layout (auto)", readOnly: true,
      fields: [
        defineField({ name: "version", type: "number" }),
        defineField({ name: "generatedAt", type: "datetime" }),
        defineField({ name: "unitsPerFoot", type: "number", description: "PDF → feet scale." }),
        defineField({ name: "bounds", type: "array", of: [{ type: "number" }] }), // [xmin,xmax,ymin,ymax]
        defineField({ name: "plots",     type: "array", of: [{ type: "extractedPlot" }] }),
        defineField({ name: "blocks",    type: "array", of: [{ type: "extractedBlock" }] }),
        defineField({ name: "roads",     type: "array", of: [{ type: "extractedPath" }] }),
        defineField({ name: "buildings", type: "array", of: [{ type: "extractedPolygon" }] }),
        defineField({ name: "entrance",  type: "object", fields: [
          defineField({ name: "x", type: "number" }),
          defineField({ name: "y", type: "number" }),
        ]}),
      ],
    }),

    // Client-side overrides (merged into `extracted` at read time)
    defineField({
      name: "overrides", type: "array", title: "Plot overrides",
      of: [{ type: "plotOverride" }],
      description: "Status changes and renumbering on top of the extracted layout.",
    }),
    defineField({
      name: "statusKey", type: "object", title: "Status display",
      fields: [
        defineField({ name: "available", type: "string", initialValue: "Available" }),
        defineField({ name: "reserved",  type: "string", initialValue: "Reserved" }),
        defineField({ name: "sold",      type: "string", initialValue: "Sold" }),
      ],
    }),
    defineField({ name: "attribution", type: "string", initialValue: "" }),
  ],
  preview: {
    select: { plots: "extracted.plots" },
    prepare: ({ plots }) => ({
      title: "Plot layout",
      subtitle: plots ? `${plots.length} plots extracted` : "Not extracted yet",
    }),
  },
});
```

### 2.2 Supporting objects

```ts
// extractedPlot
{ no: number, status: "av"|"res"|"sold", poly: number[] /* flat x,y pairs */, box: number[], areaSqft: number, blockId: number }

// extractedBlock
{ id: number, label: string, plotRange: [number, number], bounds: number[] }

// extractedPath
{ k: "primary"|"secondary"|"tertiary"|"internal", name?: string, w: number, p: number[] }

// extractedPolygon
{ kind: "building"|"hall"|"lot"|"water", p: number[], label?: string }

// plotOverride
{ no: number, status?: "av"|"res"|"sold", hide?: boolean, label?: string }
```

### 2.3 `project` document additions

```ts
// In project.ts, inside fieldset "layout":
defineField({ name: "plotLayout", type: "plotLayout", fieldset: "layout" }),
```

(The existing `masterPlanImage` and `brochurePdf` stay as-is for projects
where we don't build the explorer.)

---

## 3. PDF → polygons (the extractor)

Runs server-side in a Next.js Route Handler, Node runtime.

### 3.1 API surface

```
POST /api/plots/extract
Body: { projectId: string }                   // Sanity _id
Auth: Sanity Studio session cookie OR short-lived signed token
Response: { ok: true, plots: number, blocks: number, warnings: string[] }
```

Writes `plotLayout.extracted` back to Sanity using the Node client with a
write token (stored in `SANITY_WRITE_TOKEN`, server-only).

### 3.2 Pipeline

```ts
// src/server/plot-extractor/index.ts
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

export async function extractLayout(pdfBuffer: ArrayBuffer): Promise<ExtractedLayout> {
  const doc = await pdfjs.getDocument({ data: pdfBuffer, isEvalSupported: false }).promise;
  const page = await doc.getPage(1);
  const ops  = await page.getOperatorList();
  const text = await page.getTextContent();

  // 1. Walk ops: collect every closed subpath as a polygon.
  //    pdf.js op codes: OPS.moveTo / lineTo / curveTo / closePath / rectangle / fill / stroke
  const polys = walkOps(ops);

  // 2. Scale: pick two labelled plots with a known road width, or fall back
  //    to a user-supplied "feet per PDF unit" override.
  const unitsPerFoot = detectScale(polys, text);

  // 3. Classify by geometry heuristics:
  //    - small convex quad, area ~1,500–5,000 sq ft  → plot
  //    - long thin strip, aspect > 6:1               → road
  //    - very large polygon enclosing plots          → block
  //    - "hall", "park", "OSR" matched from text     → named lots
  const classified = classify(polys, text);

  // 4. Plot numbers: for each plot polygon, find the text run whose bbox
  //    centre falls inside, and whose value parses as a positive integer.
  const numbered = attachNumbers(classified, text);

  // 5. Group plots into blocks: flood-fill polygons that share a boundary
  //    across road strips, then label blocks by plot-number range.
  const blocks = buildBlocks(numbered);

  // 6. Entrance: pick the road segment closest to the layout edge whose
  //    class is "primary" (or the biggest road width if none labelled).
  const entrance = detectEntrance(classified);

  return normalise({ polys: numbered, blocks, entrance, unitsPerFoot });
}
```

### 3.3 What we do NOT do here

- No OCR. The layout PDFs we've seen are vector; we rely on text runs that
  are already embedded. If a PDF is a flat raster, the extractor fails with
  a clear "PDF has no vector content; please supply a CAD-generated PDF"
  error — the client fixes the input, not the extractor.
- No server-side rasterisation of the PDF. We don't need a preview image;
  we render from the polygon data.

### 3.4 Dependencies

Add to `package.json`:
```json
"pdfjs-dist": "^4.7.76",
"earcut": "^3.0.0",          // not used at extract time; used by the renderer (§4)
"three": "^0.187.0",
"@react-three/fiber":        // NOT used — we go imperative, matching the reference
```

That's one new dev-shipped dep (`pdfjs-dist`) and one bundle dep (`three`).

---

## 4. The renderer

A single client component. Mirrors the "engine + React wrapper" split from
[feature-spec.md §4–§5](./feature-spec.md#4-threejs-scene).

### 4.1 File layout

```
src/components/explorer/
├── PlotExplorer.tsx           // React wrapper (reducer + effect sync)
├── PlotExplorerChrome.tsx     // filters, size-band, search, view mode, controls
├── PlotPanel.tsx              // sticky plot details card
├── MobilePlotList.tsx         // a11y / no-WebGL fallback: real <button>s
├── engine/
│   ├── createEngine.ts        // the Three.js scene factory
│   ├── camera.ts              // spherical controls + easing
│   ├── materials.ts           // CanvasTexture builders (plot label, ground, roads)
│   ├── picking.ts             // raycaster plumbing
│   ├── entrance.ts            // entrance arch group
│   └── types.ts
├── data/
│   ├── toSceneData.ts         // ExtractedLayout + overrides → scene-ready data
│   ├── projection.ts          // front{lat,lon,bearing} → site-local feet
│   └── filters.ts             // size-band + status filtering (shared with Studio UI)
└── __tests__/
```

### 4.2 Scene graph (identical to the reference)

Everything in [feature-spec.md §4.1–4.3](./feature-spec.md#4-threejs-scene)
applies verbatim:

- `WebGLRenderer` (webgl2) + shadow maps.
- `Scene` with `Fog(0xcfd9c4, 150, 420)`.
- One `PerspectiveCamera(fov=35, aspect=16/9, near=1, far=5000)`.
- `HemisphereLight(0xfffaf0, 0x7d8f55, 0.82·π)` + `DirectionalLight(0xfff0d6, 0.85·π)`
  with shadows.
- Ground plane with a tiled `CanvasTexture` onto which roads, buildings,
  areas and labels are painted using the `O(ctx, pts, projX, projY)` /
  `L(w, h, draw)` / `D(bounds, size, draw)` helpers.
- Each plot: `ExtrudeGeometry(poly, { depth: 0.2 })`, rotated flat, lifted
  0.1 ft, textured with a per-plot `CanvasTexture`:
  - `av`  → `#4f9a3a` fill + 16-px diagonal hatching + 54-px bold shadow + white number.
  - `res` → `#f2e8cb` flat + 34-px `#1c1c1c` number.
  - `sold` → `#d6d9de` flat + 34-px `#1c1c1c` number.
- Trees: two `InstancedMesh`es (trunk cylinder + icosahedron canopy).
- Entrance arch + community hall: bespoke `Group` positioned at
  `extracted.entrance`.

The same colour constants, the same font (`500/800 … px Roboto, Arial,
sans-serif`), the same hatching rules — stored as a single `THEME` object so
the client can tweak the palette per project if they ever ask.

### 4.3 Camera & controls

Reimplemented exactly as documented in [feature-spec.md §4.4](./feature-spec.md#44-cameras--controls):

```ts
const RESET  = { az: 0, pol: 0.86, zoom: 1, target: siteCenter.clone(), fit: 1 };
const target = { ...RESET };  // what we're aiming at
const cur    = { ...RESET };  // what we're rendering (lerped)
let   mode   = "3d";          // "2d" uses pol = 0.02, az = 0

function placeCamera(pol, az, r, t) { /* spherical → position; lookAt(t) */ }
function fit(pol, az, boundsOrR, center, pad) { /* compute r from aspect */ }

setMode(next) {
  mode = next;
  target.pol = next === "2d" ? 0.02 : (selected ? 0.62 : 0.86);
  if (next === "2d") target.az = 0;
}
```

No `OrbitControls`. Wheel zoom requires `ctrl`/`meta`; a bare wheel fires
`wheelHint()`. Arrow keys drive az/pol; `+ / - / Esc` as in the reference.

### 4.4 Engine API

```ts
type Engine = {
  setSelected(plotNo: number | null): void;
  setMatches(plotNos: Set<number>): void;
  setMode(mode: "2d" | "3d"): void;
  zoom(dir: 1 | -1): void;
  reset(): void;
  north(): void;
  entrance(): void;
  dispose(): void;
};

type Callbacks = {
  pickPlot(no: number):   void;
  pickGroup(id: number):  void;
  pickEmpty():            void;
  escape():               void;
  hover(label: string | null): void;
  used():                 void;
  wheelHint():            void;
};

export function createEngine(container: HTMLElement,
                             data:      SceneData,
                             cb:        Callbacks): Engine;
```

### 4.5 React wrapper

```tsx
// src/components/explorer/PlotExplorer.tsx
"use client";

type Props = { layout: ExtractedLayout; overrides: PlotOverride[]; };

export default function PlotExplorer({ layout, overrides }: Props) {
  const ref  = useRef<HTMLDivElement>(null);
  const [st, dispatch] = useReducer(reducer, initialState);
  const [engine, setEngine] = useState<Engine | null>(null);
  const matches = useMemo(
    () => computeMatches(layout, overrides, st.filter, st.size, st.search),
    [layout, overrides, st.filter, st.size, st.search],
  );

  // 1) construct engine once
  useEffect(() => {
    if (!ref.current) return;
    if (!supportsWebGL()) { dispatch({ type: "WEBGL_MISSING" }); return; }
    const data = toSceneData(layout, overrides);
    const e = createEngine(ref.current, data, {
      pickPlot:  no => dispatch({ type: "PICK_PLOT",  no }),
      pickGroup: id => dispatch({ type: "PICK_BLOCK", id }),
      pickEmpty: () => dispatch({ type: "PICK_EMPTY" }),
      escape:    () => dispatch({ type: "ESCAPE" }),
      hover,
      used:      () => setHint(h => ({ ...h, gone: true })),
      wheelHint,
    });
    setEngine(e);
    return () => e.dispose();
  }, [layout, overrides]);

  // 2) sync state → engine (matches the reference wiring 1:1)
  useEffect(() => engine?.setSelected(st.selected), [engine, st.selected]);
  useEffect(() => engine?.setMatches(matches),      [engine, matches]);
  useEffect(() => engine?.setMode(st.mode),         [engine, st.mode]);

  return (
    <section className="relative">
      <div ref={ref} className="h-[70vh] w-full" aria-label="…" />
      <PlotExplorerChrome state={st} dispatch={dispatch} engine={engine} />
      <PlotPanel plot={st.selected ? lookup(layout, st.selected) : null}
                 project={project} />
      <MobilePlotList layout={layout} overrides={overrides} dispatch={dispatch} />
    </section>
  );
}
```

### 4.6 Reducer

```ts
type State = {
  mode:     "2d" | "3d";
  filter:   "all" | "available" | "sold";
  size:     "any" | "u2000" | "s2000" | "s2500" | "o3000";
  search:   string;
  selected: number | null;
  block:    number | null;
  fs:       "native" | null;
  webgl:    "ok" | "missing";
};

type Action =
  | { type: "SET_MODE";   mode: "2d" | "3d" }
  | { type: "SET_FILTER"; filter: State["filter"] }
  | { type: "SET_SIZE";   size: State["size"] }
  | { type: "SET_SEARCH"; value: string }
  | { type: "PICK_PLOT";  no: number }
  | { type: "PICK_BLOCK"; id: number }
  | { type: "PICK_EMPTY" }
  | { type: "ESCAPE" }
  | { type: "SET_FS";     fs: State["fs"] }
  | { type: "WEBGL_MISSING" };
```

Identical to the reference's inferred reducer (feature-spec §5.2), with
explicit action names — nothing minified.

### 4.7 URL sync (parity with reference)

Use the short alphabet so the URL stays readable:

```
/projects/chola-city?view=3d&f=a&sz=s2000&q=105&p=123
          mode──────┘    │   │         │     │
                         │   │         │     └── selected plot number
                         │   │         └──────── search query
                         │   └────────────────── size band (u2000/s2000/s2500/o3000/any)
                         └────────────────────── filter: a=available, s=sold, all=all
```

Hook via Next's `useSearchParams` + `router.replace` with `scroll: false`.
The reducer owns state; a `useEffect` writes URL; initial state reads URL.

---

## 5. Studio integration

### 5.1 Custom document action

```ts
// sanity-studio/actions/extractPlots.ts
import type { DocumentActionComponent } from "sanity";

export const extractPlotsAction: DocumentActionComponent = (props) => {
  if (props.type !== "project") return null;
  return {
    label: "Extract plots from PDF",
    onHandle: async () => {
      await fetch(`${process.env.SANITY_STUDIO_SITE_URL}/api/plots/extract`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ projectId: props.id }),
      });
      props.onComplete();
    },
  };
};
```

Registered in `sanity.config.ts`:
```ts
document: { actions: (prev, ctx) =>
  ctx.schemaType === "project" ? [...prev, extractPlotsAction] : prev }
```

### 5.2 Live preview in Studio

Add a custom input component on `plotLayout.extracted` that renders a
lightweight top-down SVG preview of the extracted polygons (no Three.js in
Studio) so the client can see what was parsed without leaving the editor.
The SVG uses the same `toSceneData` output, which keeps one source of truth.

### 5.3 Permissions

- `SANITY_WRITE_TOKEN` is server-only (never exposed to the client bundle).
- `/api/plots/extract` checks a shared secret header sent by the Studio
  action; Studio reads it from its own env (`SANITY_STUDIO_EXTRACT_SECRET`).
- Route Handler re-reads the project via the Sanity client before writing,
  so a tampered request can't inject arbitrary content.

---

## 6. Public page wiring

```tsx
// src/app/projects/[slug]/page.tsx
export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const project = await getProject(slug); // existing helper, extend the GROQ

  return (
    <>
      <ProjectHero project={project} />
      {project.plotLayout?.extracted?.plots?.length ? (
        <PlotExplorer
          layout={project.plotLayout.extracted}
          overrides={project.plotLayout.overrides ?? []}
          front={project.plotLayout.front}
          statusLabels={project.plotLayout.statusKey}
          attribution={project.plotLayout.attribution}
        />
      ) : (
        <MasterPlan image={project.masterPlanImage} />   // existing fallback
      )}
      {/* rest of the project page */}
    </>
  );
}
```

GROQ extension:

```groq
*[_type == "project" && slug.current == $slug][0]{
  ...,
  plotLayout {
    front, statusKey, attribution,
    extracted,                       // whole extracted blob
    overrides
  }
}
```

The explorer is code-split: the `PlotExplorer` client component is
`dynamic(() => import('…'), { ssr: false })` so Three.js never ships in the
server HTML and the rest of the project page stays SSR'd.

---

## 7. Visual parity checklist

To match the Harini render exactly (feature-spec.md is the source of
truth for the numbers):

- [ ] Fog colour `0xcfd9c4`, near 150, far 420.
- [ ] Hemisphere `0xfffaf0 / 0x7d8f55 · 0.82π`; sun `0xfff0d6 · 0.85π`.
- [ ] Perspective FOV 35°, near 1, far 5000.
- [ ] Reset state `pol = 0.86, az = 0, zoom = 1`.
- [ ] 2D mode `pol = 0.02, az = 0`; 3D-with-selection `pol = 0.62`.
- [ ] Plot extrusion depth `0.2`, lift `0.1`.
- [ ] Plot status fills `#4f9a3a` (av, hatched), `#f2e8cb` (res), `#d6d9de` (sold).
- [ ] Plot label fonts: `800 54px` with shadow for `av`, `500 34px` otherwise;
      family `"Roboto, Arial, sans-serif"`.
- [ ] Framing padding `aspect < 1.2 ? 0.9 : 0.78`.
- [ ] Wheel zoom gated by `ctrl`/`meta`; `wheelHint()` otherwise.
- [ ] Arrow keys: az ±0.15, pol ±0.08 (clamped `[0.2, 1.2]`).
- [ ] `+/-` = 0.8 / 1.25 zoom factor.
- [ ] Easing: easeInOutCubic over ~2.8 s.
- [ ] Animation loop gated by `IntersectionObserver` + `document.hidden`.
- [ ] Attribution strip rendered under the canvas.

---

## 8. Accessibility & fallbacks

Mirrors [feature-spec.md §6](./feature-spec.md#6-accessibility):

- Canvas gets a descriptive `aria-label`.
- `<MobilePlotList>` renders every plot as a real `<button>` grouped by
  block (`Plots 93–98 · 6 open`) with the same reducer actions — this is
  the keyboard path, the screen-reader path, and the no-WebGL path.
- A `prefers-reduced-motion: reduce` media query shortens the easing time
  from 2.8 s to 0.3 s and disables the entrance "cinematic" zoom.
- Status live-region announces "Plot 101 selected, 3,124 sq ft, Available."

---

## 9. What this doesn't ship (deliberately)

- No React Three Fiber. The reference uses imperative Three.js; matching it
  avoids reconciler surprises around shadow maps and matrix updates, and
  keeps the "set state → effect → engine method" wiring explicit.
- No map library. OSM context is painted from a static polygon list onto a
  CanvasTexture, exactly like the reference. If a project ever needs live
  tiles, that's a separate project-type and a separate component.
- No server-side rendering of the canvas. The plot list fallback IS the SSR
  payload; the canvas mounts client-side after hydration.
- No GLB/GLTF pipeline. All geometry is procedural.
- No AI / ML. PDF classification is pure heuristics on vector ops; the
  client can correct anything that lands wrong with `overrides`.

---

## 10. Build order (lands in small PRs)

1. **Sanity schema** — add `plotLayout`, supporting objects, field on
   `project`. No runtime change yet. Ship it; let the client try the form.
2. **Extractor + Route Handler + Studio action** — PDF → `extracted`,
   round-tripping through Sanity. Verify on one real DTCP PDF.
3. **Renderer (static mode)** — `PlotExplorer` with hardcoded "all
   available" statuses, no filters, no 2D toggle. Verify visual parity
   against the Harini screenshots.
4. **Reducer + chrome** — filters, size band, search, 2D/3D toggle, URL
   sync. This is where the reference parity checklist in §7 gets crossed
   off.
5. **Mobile / a11y fallback** — `MobilePlotList`, live regions,
   reduced-motion.
6. **Studio preview** — the SVG preview input on `plotLayout.extracted`.

Each PR is independently reviewable; steps 1–2 unblock the client and give
us real data to tune steps 3–4 against.
