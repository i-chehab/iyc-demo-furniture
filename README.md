# Sahn Atelier — furniture & interiors studio (IYC concept demo)

> **IYC concept demo.** Sahn Atelier is a fictional studio. All products, materials, dimensions and images are synthetic and illustrative. Product, material and room-planner images are CGI rendered from this repository's own 3D models. Five editorial images (home hero, two lookbook mood images, two journal illustrations) are owner-supplied AI-generated concepts, labelled “AI concept” where they appear. None is a photograph. No prices, stock, transactions or form submissions exist; inquiry links go only to <https://iyc.global/>.
>
> **عرض مفاهيمي من IYC.** «أتيليه صحن» استوديو خيالي، وجميع البيانات والصور تجريبية وتوضيحية ومولَّدة حاسوبيًا.

A bilingual (English `/en/`, Arabic `/ar/` RTL) multi-page website for a contemporary furniture and interiors studio, statically exported with Next.js. The real-time 3D room planner from the first version is kept as the signature feature on its own route.

## Routes (each in `/en/` and `/ar/`)

| Route | What it does |
|---|---|
| `/` | Lifestyle hero, studio statement, curated living collection, featured set, materials, room-planner band, design service, lookbook, journal, inquiry |
| `/collection/` | Catalogue of 7 pieces + 3 sets: category and material filters, sort (featured / name / width), URL state (`?category=seating&material=timber&sort=width-asc`) |
| `/collection/<slug>/` | Product or set: gallery whose close-ups follow the selected finish, finish swatches (URL state), illustrative dimensions + elevation drawing, add to shortlist, add sample, "plan it in a room" deep link, related pieces |
| `/planner/` | Room planner: 3 rooms, 5 fabrics, 4 timbers, 3 rugs, 3 light moods, 3 sofa layouts, 4 cameras, bounded move/rotate, plan + schedule, share link, save room to shortlist, drawn no-WebGL fallback, inquiry summary |
| `/materials/` | Material library: CGI macro + procedural swatch per material, care notes, sample bag (max 6), "try in planner" |
| `/lookbook/` | Four room compositions, pieces in each room, open the exact room in the planner |
| `/design-service/` | How the (fictional) service works, what you receive, room types, FAQ |
| `/studio/` | Studio ideas and materials; no invented history, team or clients |
| `/journal/` + 2 articles | `sizing-a-rug`, `living-with-natural-materials` |
| `/shortlist/` | Shortlist, sample bag and saved planner rooms (localStorage only), copy summary |
| `/contact/` | How inquiries work, brief builder from the shortlist (copy to clipboard; nothing is sent), CTA to iyc.global |

`/` forwards to `/en/` or `/ar/` by browser language. The language switch keeps the current page, query and hash.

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
pnpm gen:renders    # re-render the CGI stills into renders-raw/ (git-ignored) and the OG images
```

```bash
pnpm gen:media      # encode renders-raw/ into public/media (AVIF/WebP/JPEG) + src/lib/media-manifest.json
node scripts/encode-editorial.mjs   # AI editorial concepts: hash-checked PNGs in editorial-raw/ → public/media/editorial-*
```

```bash
pnpm gen:screens    # capture docs/screenshots/*.jpg
```

```bash
pnpm measure        # bundle sizes (gzip/brotli) and headless timings
```

`PORT` or `--port` changes the preview port; `HOST` changes the bind address. `NEXT_PUBLIC_SITE_URL` sets the absolute origin used in metadata (default `http://localhost:4175`).

## URL state

The planner keeps everything in the query string, so a copied link reopens the same room:

```
/en/planner/?room=majlis&fabric=clay&wood=ash&rug=sage&light=morning&sofa=2&view=top&at=200.100.0_300.250.0_400.300.90_320.270.0_100.60.0
```

`at` holds `x.z.rotation` (cm from the left wall, cm from the back wall, degrees) for sofa, table, chair, rug and lamp, in that order. Unknown values fall back to the preset defaults and positions are clamped into the room. `gl=0` forces the drawn fallback; `render=1` is the full-bleed mode used by the still-render script. Pieces are kept inside the walls but are not collision-checked against each other, and the planner says so on the page.

Product pages keep the chosen finish in the query (`?fabric=sand&wood=walnut`). The catalogue keeps filters and sort the same way.

## Local data

The shortlist, sample bag and saved rooms live in `localStorage` under `sahn.shortlist.v1`, in this browser only. If storage is blocked they still work for the current page session. Nothing is transmitted.

## Project layout

```
app/[locale]/         EN + AR routes (static params): home, collection/[slug], planner, materials, lookbook,
                      design-service, studio, journal/[slug], shortlist, contact
app/(root)/           "/" forwards to /en/ or /ar/ by browser language
src/lib/              catalogue + products, site/editorial copy (EN/AR), planner state + URL codec, stores
                      (planner, shortlist), media manifest, metadata helper, procedural textures
src/three/            three.js engine: room architecture, furniture models, scene/camera/lighting
src/components/       header/footer, product views, catalogue, library, shortlist, planner UI, plan, fallback
scripts/              static server, still renderer, screenshots, measurements
tests/                Playwright suites
public/media/         responsive CGI stills and editorial-* AI concept images (AVIF/WebP/JPEG) listed in src/lib/media-manifest.json
docs/                 DESIGN.md, REPORT.md, IMAGE_BRIEFS.md, RENDER_NOTES.md, screenshots/
```

## Deployment

`out/` is a plain static site with no server runtime and can be hosted on any static host. Nothing in this repository deploys it. Pages are marked `noindex` because this is a concept demo.

See `docs/DESIGN.md` for design decisions, `docs/REPORT.md` for verification results and measurements, `docs/IMAGE_BRIEFS.md` for the photography/replacement briefs, and `ASSET_LICENSES.md` for fonts and assets.
