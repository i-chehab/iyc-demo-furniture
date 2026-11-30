# Sahn Atelier — furniture room configurator (IYC concept demo)

> **IYC concept demo.** Sahn Atelier is a fictional studio. All products, materials, dimensions and renders are synthetic and illustrative. No real customers, stock, prices or transactions. The inquiry button only links to <https://iyc.global/>.
>
> **عرض مفاهيمي من IYC.** «أتيليه صحن» استوديو خيالي، وجميع البيانات تجريبية وتوضيحية.

A bilingual (English / Arabic, RTL) editorial site for a contemporary furniture studio. The centre of the site is a real-time 3D room configurator with:

- five original pieces: the **Riwaq** modular sofa (two-seat, three-seat or corner chaise), the **Falaj** low table, the **Sidra** lounge chair, the **Wadi** rug and the **Qamar** floor lamp
- three room presets (Courtyard House, Gallery Apartment, Majlis Salon), 5 upholstery fabrics, 4 timbers, 3 rug colourways, 3 lighting moods and 4 camera views
- bounded repositioning: buttons, keyboard (arrow keys / Shift / R) and pointer drag on the plan or in 3D; nothing can leave the room
- reset, a shareable URL that reproduces the exact room, and locale switching that keeps the configuration
- a top-down plan with dimensions and a placement schedule, generated from the same state
- procedural material close-ups, product details with elevation drawings, and an inquiry summary
- a drawn SVG fallback (elevation + plan) with every control still working when WebGL is unavailable

## Requirements

- Node.js ≥ 20.9 (developed on 22.23)
- pnpm 10 (`corepack enable` or `npm i -g pnpm@10.28.0`)
- For tests and image scripts: Playwright's Chromium (`pnpm exec playwright install chromium` if it isn't already on your machine)

## One-step local setup

`scripts/local-setup.sh` (macOS, Linux, Git Bash) and `scripts/local-setup.ps1` (Windows PowerShell) clone the repo, or fetch and fast-forward an existing clone. They then install dependencies, build, and serve on http://localhost:4175/en/. Because the repo is private, git must already be signed in to GitHub. Options: `--check` / `-Check` (lint and typecheck), `--test` / `-Test` (Playwright), `--dev` / `-Dev`, `--no-start` / `-NoStart`, `--dir`, `--branch`, `--port` and `--ssh`. If the folder has uncommitted changes, the scripts stop rather than overwrite them.

```bash
bash local-setup.sh
```

```powershell
powershell -ExecutionPolicy Bypass -File local-setup.ps1
```

## Commands

```bash
pnpm install
```

```bash
pnpm dev            # dev server on http://localhost:4175
```

```bash
pnpm build          # static export to ./out
```

```bash
pnpm start          # serve ./out on http://localhost:4175 (zero-dependency Node server)
```

```bash
pnpm lint && pnpm typecheck
```

```bash
pnpm test           # Playwright: desktop + mobile projects against ./out (run pnpm build first)
```

Asset and report scripts (run after `pnpm build`):

```bash
pnpm gen:renders    # re-render the CGI stills in public/renders and the OG images (≈30 s on CPU)
```

```bash
pnpm gen:screens    # capture docs/screenshots/*.jpg
```

```bash
pnpm measure        # bundle sizes (gzip/brotli) and headless timings
```

`PORT` or `--port` changes the preview port; `HOST` changes the bind address. `NEXT_PUBLIC_SITE_URL` sets the absolute origin used in metadata (default `http://localhost:4175`).

## URL state

Everything you configure is in the query string, so a copied link reopens the same room:

```
/en/?room=majlis&fabric=clay&wood=ash&rug=sage&light=morning&sofa=2&view=top&at=200.100.0_300.250.0_400.300.90_320.270.0_100.60.0
```

`at` holds `x.z.rotation` (cm from the left wall, cm from the back wall, degrees) for sofa, table, chair, rug and lamp, in that order. Unknown values fall back to the preset defaults, and positions are clamped into the room. `gl=0` forces the drawn fallback; `render=1` is the full-bleed mode used by the still-render script.

## Project layout

```
app/[locale]/         EN + AR pages (static params), metadata, fonts
app/(root)/           "/" forwards to /en/ or /ar/ by browser language
src/lib/              catalogue (synthetic data), state + URL codec, store, i18n, procedural textures
src/three/            three.js engine: room architecture, furniture models, scene/camera/lighting
src/components/       page sections, configurator UI, plan view, SVG fallback
scripts/              static server, still renderer, screenshots, measurements
tests/                Playwright suites
docs/                 DESIGN.md, REPORT.md, screenshots/
```

## Deployment

`out/` is a plain static site with no server runtime and can be hosted on any static host. Nothing in this repository deploys it. Pages are marked `noindex` because this is a concept demo.

See `docs/DESIGN.md` for design decisions, `docs/REPORT.md` for verification results and measurements, and `ASSET_LICENSES.md` for fonts and assets.
