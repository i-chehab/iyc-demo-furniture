# Delivery report — IYC D05 Furniture Configurator (Sahn Atelier)

Branch: `claude/inspiring-pascal-riyuq6` (the repository was empty at the start, with no prior commits).

## What was built

- A **static Next.js 16 site** (`output: "export"`) in English (`/en/`) and Arabic (`/ar/`, RTL). `/` forwards visitors by browser language.
- A **real-time three.js configurator**:
  - three procedurally built rooms
  - five original procedurally modelled pieces
  - 5 fabrics, 4 timbers, 3 rugs, 3 lighting moods, 3 sofa layouts and 4 camera views
- **Arranging and sharing:** bounded repositioning by buttons, keyboard and drag; reset; URL share; and a locale switch that preserves state.
- **Plan & dimensions:** a top-down plan with room dimensions, distances to the walls for the selected piece, a sofa–table gap and a placement schedule, all from the same state.
- **Material close-ups** drawn by the same procedural generators that texture the 3D scene.
- **Product details:** five product cards with elevation drawings and model dimensions.
- **Trade section** with three CGI stills, and an **inquiry summary** with copy and share buttons and a link to <https://iyc.global/>. No submission takes place.
- **No-WebGL fallback:** a drawn SVG elevation plus the plan, with all controls working.

## Verification (run in this cloud container)

| Check | Result |
|---|---|
| `pnpm lint` (ESLint 9 + eslint-config-next 16.4.6) | pass, 0 warnings |
| `pnpm typecheck` (TypeScript 5.9.3) | pass |
| `pnpm build` | pass; static pages `/`, `/en/`, `/ar/` |
| `pnpm test` (Playwright 1.63, Chromium + SwiftShader) | **40 passed, 2 skipped**: the keyboard-only tests are skipped by design in the mobile project |

The Playwright suite covers:

- 3D load with no console errors, and the bilingual disclosure
- every preset, fabric, timber, rug, light and sofa layout
- the four camera views produce different frames
- bounds at the walls, including re-clamping after rotation
- keyboard moves on plan pieces, and the ARIA tabs keyboard pattern
- drag in the plan clamped at the wall
- reset
- URL roundtrip, including clamping of tampered URLs
- share link copied and reopened with the same state
- locale switch keeps state and flips `dir`
- no-WebGL fallback (WebGL disabled by script) and the `gl=0` flag
- reduced motion
- no horizontal overflow at 320px in EN and AR
- `touch-action: pan-y` on the canvas
- an accessible name on every control
- `hreflang` alternates, and the OG image resolves
- every internal link, anchor and image resolves; the only external link is iyc.global

Projects: `desktop` (1366×900) and `mobile` (Pixel 7 emulation).

## Measurements (actual, from `pnpm measure`)

Sizes are computed from `out/` with Node zlib (gzip -9 / brotli q11). The included server does not compress responses, so a compressing host is assumed.

| Item | Raw | gzip | brotli |
|---|---|---|---|
| Initial JS, 8 files (loaded with `?gl=0`; includes React, Next runtime, UI and texture generators) | 526.7 KB | **159.3 KB** | 136.4 KB |
| Deferred 3D JS, 1 chunk (three.js + engine, dynamic import) | 590.5 KB | 148.7 KB | 121.9 KB |
| CSS | — | 6.5 KB | — |
| `/en/` HTML | 66.7 KB | 14.5 KB | — |
| Fonts requested on `/en/` (4 woff2) | 105.4 KB | — | — |
| Model files | 0 KB: geometry is generated in code | | |

The initial JS target was ≤250 KB compressed, and the measured 159.3 KB gzip meets it.

Images (JPEG q84):

| File | Size |
|---|---|
| hero-courtyard (1600×1100) | 220.4 KB |
| detail-sofa (1400×900) | 231.7 KB |
| gallery | 106.8 KB |
| courtyard-window | 92.1 KB |
| majlis | 77.3 KB |
| og-en | 86.1 KB |
| og-ar | 63.7 KB |

The whole `out/` directory is 3.2 MB on disk, including every font subset file the @fontsource CSS can reference. Browsers download only the subsets they need.

Timings were measured in headless Chromium with **SwiftShader software WebGL** in this container. They say nothing about GPU or real-phone performance.

| Page | Load | Ready | LCP |
|---|---|---|---|
| `/en/?gl=0` | 188 ms | fallback ready at 244 ms | 152 ms |
| `/en/` | 165 ms | first 3D frame at ~2.2 s, mostly software rasterisation and texture generation | 124 ms |

Scene stats: 71 draw calls, ~30.4k triangles, 18 textures, 70 geometries.

Rendering the stills with `pnpm gen:renders` took about 26 s wall time for all 5 stills and 2 OG images, at 4–6 s per still. Cheap half-size previews (`--preview`) were checked before the final renders.

## Screenshots (`docs/screenshots/`)

1. `01-desktop-en-hero.jpg`: hero with CGI still and disclosure bar
2. `02-desktop-en-configurator.jpg`: Courtyard House, golden hour, Room tab
3. `03-desktop-ar-configurator-rtl.jpg`: Arabic RTL, Gallery Apartment, Materials tab
4. `04-desktop-en-majlis-arrange.jpg`: Majlis Salon evening, Arrange tab with mini plan
5. `05-desktop-en-plan.jpg`: corner sofa in the plan with dimensions and schedule
6. `06-desktop-en-materials.jpg`: procedural fabric and timber close-ups
7. `07-desktop-ar-collection.jpg`: Arabic collection with elevation drawings
8. `08-desktop-en-inquiry.jpg`: inquiry summary
9. `09-mobile-en-configurator.jpg`: Pixel 7, sticky stage and tabs, Arrange
10. `10-mobile-ar-materials.jpg`: Pixel 7 Arabic, Majlis evening, Materials
11. `11-mobile-320-ar-hero.jpg`: 320px Arabic hero
12. `12-fallback-no-webgl-en.jpg`: drawn fallback (forced via `gl=0`) with working controls

One visual polish pass was done after inspecting them:

- wood grain changed from contour-like rings to straight grain
- cushion piping made slimmer
- the sun redirected through the windows, with a shadow-only ceiling added
- the mobile camera bar no longer collides with the orbit buttons
- the clipped height label in the collection drawing is fixed

## Commands

```bash
pnpm install
```

```bash
pnpm build
```

```bash
pnpm start
```

`pnpm start` serves on http://localhost:4175.

```bash
pnpm test
```

```bash
pnpm gen:renders
```

```bash
pnpm gen:screens
```

```bash
pnpm measure
```

## Limitations and notes

- **Blender was not available** in the container. All modelling and rendering is procedural three.js, and the stills come from the real-time renderer (SwiftShader), not a path tracer, so there is no global illumination. Contact shadows and AO are approximated with decals and gradients.
- **Dimensions:** room and furniture dimensions are illustrative model dimensions, not specifications. The sofa–table gap and wall distances are derived from those model footprints.
- **Collisions:** pieces are kept inside the room, but they can overlap each other. Only wall bounds are enforced, as the brief asked. The corner sofa uses its bounding rectangle for clamping.
- **3D dragging** of the selected piece works with mouse and pen. On touch, horizontal swipes orbit, vertical swipes scroll, and repositioning on touch uses the plan (drag) or the buttons.
- **Copy to clipboard** needs a secure context. On plain HTTP the share button falls back to showing the URL in a text field.
- **Performance:** no real-device or GPU testing was possible. Initial 3D cost on low-end phones is unknown; the drawn fallback is used only when WebGL is missing, not when it is slow.
- **Arabic copy** was written for this demo. A native copy editor should review it before any external use.
- **Search engines:** pages are `noindex`. `NEXT_PUBLIC_SITE_URL` should be set when building for a real origin so OG/canonical URLs are absolute and correct.
- No deployment, publication or merge was performed.

## Remaining blockers

None.
