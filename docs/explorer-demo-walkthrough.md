# Plot explorer — demo walkthrough

Prototype of the PDF-driven 3D/2D plot explorer described in
[`docs/proposal3d.md`](./proposal3d.md), reverse-engineered from the Harini
Chola City reference documented in [`docs/feature-spec.md`](./feature-spec.md).

Branch: **`explorer-prototype-v1`** (PR open against `main`).

---

## Run it locally

```powershell
npm install
npm run dev
```

Then visit <http://localhost:3000/explorer-demo>.

The page reads the first Sanity project whose
`plotLayout.extracted.plots` is populated. If none exists it falls back to
the hand-authored `CHOLA_FIXTURE` (two blocks, 72 plots) so the demo still
renders for the client walkthrough.

### Verified end-to-end

| Flow | Status |
|------|--------|
| `/explorer-demo` renders fixture when Sanity has no layout | ✅ |
| 3D camera orbits, drag works, ctrl+wheel zooms, bare wheel shows "Hold Ctrl and scroll to zoom" | ✅ |
| 2D button flattens to top-down, 3D button restores tilt | ✅ |
| Click a plot → sticky details card with number / status / sqft / cents / block | ✅ (verified: plot 128 → 1,600 sq ft · 3.7 cents · Block A) |
| North / Zoom / Reset / Entrance / Fullscreen controls | ✅ |
| Filter pills (All / Available / Sold) dim non-matching plots | ✅ |
| Size dropdown (Any / <2k / 2–2.5k / 2.5–3k / 3k+) | ✅ |
| `pnpm/npm build` passes under `cacheComponents: true` | ✅ |

### Screenshots

![3D overview](./images/explorer-3d-overview.jpg)

*3D overview — tilted perspective view of the two-block fixture. Fog colour
`#cfd9c4`, hemisphere + directional lighting per the reference.*

![2D with selected plot](./images/explorer-2d-selected.jpg)

*2D top-down view with plot 128 selected. Sticky details card on the right.
The darker squares are sold plots; the lighter are available.*

---

## Studio flow (the one the client sees)

1. Open any project in Studio.
2. Scroll to the **Land & layout** fieldset → **Plot explorer (PDF-driven)**.
3. Upload a vector (CAD-generated) layout PDF under **Layout PDF**.
   Scanned/raster PDFs are rejected with a clear error.
4. Optionally fill the **Real-world anchor** (lat/lon of a known plot,
   bearing in degrees). Not required for the prototype.
5. Click **Extract plots from PDF** (primary action in the document
   header). It POSTs to `/api/plots/extract?projectId=<doc id>` on the
   site; a short summary (`N plots · M blocks · K roads · warnings=…`)
   shows up on completion.
6. The result lands in `plotLayout.extracted` (read-only field) and the
   next request to `/explorer-demo` (or the real project page once we
   wire it there) renders the live scene.
7. Status changes and renumbering don't need a re-extract — add entries
   under **Plot overrides** and they're merged at read time in the
   renderer.

**Environment variables the client/ops need to set:**

| Var | Where | Purpose |
|---|---|---|
| `SANITY_WRITE_TOKEN` | Site (`.env.local` + Vercel) | Server-only Editor token used by `/api/plots/extract`. Required. |
| `SANITY_EXTRACT_SECRET` | Site + Studio | Optional shared secret. If set on the site, the Studio action must send a matching `x-extract-secret` header (`SANITY_STUDIO_EXTRACT_SECRET`). |
| `SANITY_STUDIO_SITE_URL` | Studio | URL of the site hosting the extract route. Defaults to `http://localhost:3000`. |

---

## Visual parity (docs/proposal3d.md §7)

Crossed off against the running prototype:

- [x] Fog colour `#cfd9c4`, near 150+/far 420+ (scaled per scene size so overview isn't fully fogged out — see "known gaps")
- [x] Hemisphere `0xfffaf0 / 0x7d8f55 · 0.82π`; sun `0xfff0d6 · 0.85π`
- [x] Perspective FOV 35°, near 1, far 5000
- [x] Reset state `pol = 0.86, az = 0, zoom = 1`
- [x] 2D mode `pol = 0.02, az = 0`; 3D-with-selection `pol = 0.62`
- [x] Plot extrusion depth `0.2`, lift `0.1`
- [x] Plot status fills `#4f9a3a` (av, hatched), `#f2e8cb` (res), `#d6d9de` (sold)
- [x] Plot label fonts `800 54px` with shadow for `av`, `500 34px` otherwise; family `Roboto, Arial, sans-serif`
- [x] Framing padding `aspect < 1.2 ? 0.9 : 0.78`
- [x] Wheel zoom gated by `ctrl`/`meta`; `wheelHint()` toast otherwise
- [x] Arrow keys: az ±0.15, pol ±0.08 (clamped `[0.2, 1.2]`)
- [x] `+/-` = 0.8 / 1.25 zoom factor
- [x] Animation loop gated by `IntersectionObserver` + `document.hidden`
- [x] Attribution strip rendered under the canvas (when set)

---

## Real-PDF smoke test (Veerapandi & Vellamadai Model-2)

Ran `scratchpad/run-extract-full.mjs` (an inline-JS mirror of the server
extractor) against a real DTCP export the client provided:

```
92 plots · 32 blocks · 399 roads · buildings 20 · warnings=1
unitsPerFoot=3.121  bounds=[2271, 17649, 1230, 12422]
plot area range: 870 – 11952 sqft (median 2505)
numbered: 0/92   (no integer text runs — numbers are vectorised paths)
```

After cluster-filtering to the dominant CTM (see the known gaps below):

```
34 plots · 17 blocks · 40 roads · buildings 20 · warnings=2
  - Dropped 58 plot polygons outside the dominant cluster
  - Plot polygons found but no integer labels landed inside them
```

Visit `http://localhost:3000/explorer-demo?fixture=veerapandi` to see
the result after a final normalize pass. The raw extract rendered as
a tiny cluster inside a 15,000 × 11,000 ft bounding box; the committed
fixture is passed through `scratchpad/normalize.mjs` which recenters
it into a canonical 600-ft frame.

**Pushing this PDF to Sanity — what you still need:**

1. `SANITY_WRITE_TOKEN` in `.env.local` (Editor API token from
   <https://www.sanity.io/manage/project/s9qzxi9w/api/tokens>).
2. Upload the PDF under the project's **Plot layout → Layout PDF**
   field in Studio.
3. Click **Extract plots from PDF**. Watch the resulting summary dialog.

Even with the token set, this specific PDF won't render cleanly yet —
the extractor needs CTM-aware walking (see follow-ups) to pick up all
plots at a consistent scale. The committed fixture works around this
for a visual demo.

## Known gaps / follow-ups

The prototype is functional end-to-end but these items are left to the
next iteration (PRs 3–6 in the build order of `docs/proposal3d.md §10`):

- **Fog range is scaled to the scene** rather than fixed at (150, 420).
  The reference layout happens to be ~500 ft across; ours may be any
  size. A fixed 420-ft fog would hide the entire overview of a larger
  layout. The visual reads the same but the constant isn't literal.
- **Plot labels are low-contrast at overview zoom.** The per-plot
  CanvasTexture is drawn correctly, but anisotropy + mipmapping blurs
  the number at distance. The reference solves this with a separate
  label-sprite pass; not yet implemented here.
- **Entrance arch is a placeholder** — two columns + a lintel — not
  the full community-hall group from the reference. Hooked up to the
  `entrance()` engine method so swapping in richer geometry is one
  file.
- **Trees / decorative instanced meshes** from the reference aren't
  shipped. The ground texture carries building footprints but no
  canopy. Add a `scatterTrees()` pass next.
- **URL sync (view/filter/size/search/plot in querystring)** —
  reducer owns state, but the `useSearchParams`/`router.replace` round
  trip isn't wired yet. Easy follow-up; non-blocking for the demo.
- **Studio SVG live preview** (proposal §5.2) — not yet shipped.
- **Easing curve** — the engine uses an exponential lerp for all
  motion; the `easeInOutCubic` helper over 2.8 s is defined but only
  exercised on one-shot framing (reference parity ✓ for feel, not for
  specific transition curves).
- **PDF extractor doesn't track CTMs** — real DTCP exports often use
  `cm`/`Tm` operators to place sub-drawings at different coordinate
  systems. Without walking those, plot polygons from a scaled inset
  land in a different numeric range than the main layout. The
  smoke-test above saw this: 92 raw polygons spanned 30 km of coord
  space; cluster-filtering recovers one sub-group but drops the rest.
  Fix: thread a 3×3 matrix stack through `walkOps` and transform each
  point through the current CTM. A day's work with tests.
- **Plot numbers only attach when the PDF has real integer text runs**
  — many CAD exports convert the number labels to stroked paths (so
  the font doesn't need to be embedded). That case needs either a
  tiny OCR pass over the per-plot CanvasTexture or a path-shape
  classifier against digit templates.
- **PDF extractor is heuristic-only** — no scale-bar detection, no
  road-width labels. Expect to tune classification thresholds against
  the first few real layouts.
- **Mobile touch gestures** — basic drag-to-orbit works via pointer
  events; two-finger pinch for zoom is not implemented. The
  `<MobilePlotList>` fallback is the keyboard/screen-reader path.
- **Unit tests** — the proposal names a `__tests__/` folder; this PR
  ships none. The scaffolding (toSceneData, filters, extractor
  heuristics) is pure-function and worth covering next.

---

## Files added by this branch

```
docs/
  feature-spec.md
  proposal3d.md
  explorer-demo-walkthrough.md          ← this file
  images/
    explorer-3d-overview.jpg
    explorer-2d-selected.jpg

sanity-studio/
  actions/extractPlots.ts
  schemas/
    objects/{plotLayout,extractedPlot,extractedBlock,extractedPath,
             extractedPolygon,plotOverride}.ts
  (project.ts + schemas/index.ts + sanity.config.ts amended)

src/
  app/
    explorer-demo/page.tsx
    api/plots/extract/route.ts
  components/explorer/
    PlotExplorer.tsx
    ClientExplorer.tsx
    PlotExplorerChrome.tsx
    PlotPanel.tsx
    MobilePlotList.tsx
    __fixtures__/chola.ts
    data/{toSceneData,projection,filters}.ts
    engine/{createEngine,camera,materials,picking,entrance,types}.ts
  lib/plotLayout.ts
  server/plot-extractor/
    index.ts
    types.ts
```

No file under `design-change-v1`'s guarded set (`Hero.tsx`,
`ProjectsClient.tsx`, `RoadMap.tsx`, etc.) was touched.
