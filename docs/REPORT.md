# Delivery report — IYC D05 Sahn Atelier, v2 (multi-page commercial site)

**Branch:** `claude/adoring-newton-jq86au`.

**Baseline:** `claude/inspiring-pascal-riyuq6` at `fd34fa8`, which contains `48bc95b`. It was verified on origin and left untouched.

Nothing was merged to `main`, deployed or published. There is no PR, and the pages remain `noindex`.

## Readiness at a glance

| | Status |
|---|---|
| **Functional readiness** | Complete for a concept demo. Full EN/AR customer journey on real routes: home → collection → product → shortlist / sample bag / planner → inquiry brief → iyc.global. Lint, typecheck, build and 73 Playwright tests pass. |
| **Visual readiness** | Coherent, restrained editorial identity, but imagery is **CGI rendered from the site's own models, not photography**. Renders are consistent and labelled, yet still read as CGI (flat bounce light, procedural textures). **Visual realism is not complete**; see `IMAGE_BRIEFS.md`. |
| **Publication readiness** | Not approved. `noindex` retained and no sitemap emitted. The canonical origin comes from `NEXT_PUBLIC_SITE_URL`. Needs owner sign-off, real domain and decision on imagery. |

## What was built

Every route exists in English (`/en/…`) and Arabic (`/ar/…`, RTL). There are 47 statically exported pages: 10 routes, 10 product/set pages and 2 articles per locale, plus `/` and the 404 page.

| Route | Content |
|---|---|
| `/` | Full-bleed lifestyle hero; studio statement and three principles; curated living collection (6 cards) and the featured Courtyard set; material close-ups; room-planner band; design-service steps; lookbook teaser; journal teaser; inquiry band |
| `/collection/` | 7 pieces + 3 sets. Category (seating, tables, rugs, lighting, sets) and material (upholstered, timber, woven) filters, sort (featured, name, width ↑↓). State lives in the URL; the server render shows the full list. |
| `/collection/<slug>/` (10) | Gallery: studio packshot, fabric and timber macros that follow the chosen finish, and an in-room view. Finish swatches (state in URL), illustrative W×D×H with elevation drawing, add to shortlist, add sample, "plan it in a room" deep link (preset + finish + sofa layout). Breadcrumbs, set contents and related pieces. |
| `/planner/` | Existing configurator, unchanged in behaviour. Adds an on-page note that pieces are not collision-checked, and "Save room to shortlist". Plan & schedule and inquiry summary stay on the same page. |
| `/materials/` | 5 fabrics, 4 timbers, 3 rug colourways. Each has a CGI macro plus procedural swatch, reference code, weave, "used on" links, care note, sample bag toggle (max 6) and "try in planner". |
| `/lookbook/` | 4 compositions, each with pieces-in-room links and "open this room in the planner" (exact query). |
| `/design-service/` | Process (brief → measured plan → material board → proposal), deliverables, room types, honest FAQ ("Is this a real service? No."). |
| `/studio/` | Name, drawing approach, materials, "what this site is". No invented history, team, workshop or clients. |
| `/journal/` + 2 articles | "How to size a rug for a seating group", "Living with oiled timber and woven upholstery". Both are phrased as general rules of thumb with an advice disclaimer. |
| `/shortlist/` | Pieces with finishes, sample bag, saved planner rooms; remove, clear, copy summary. Stored in localStorage only. |
| `/contact/` | How inquiries work and why there is no showroom. Brief builder from the shortlist plus an optional note: preview, copy to clipboard, CTA to `https://iyc.global/`. No `<form>`, nothing is sent. |

### Shared UI

- Sticky header with seven primary links, `aria-current` active states, a shortlist counter, a same-page language switch (keeps path, query and hash) and an Inquire button.
- Below 1240 px the links collapse into a drawer that Escape closes, returning focus to the menu button.
- Breadcrumbs on all inner pages.
- Four-column footer with the bilingual disclosure.

### Preserved features

The planner has three room presets, 5 fabrics, 4 woods, 3 rugs, 3 lighting moods, 3 sofa layouts and 4 cameras. Also kept:

- move and rotate via buttons, keyboard and drag, with wall bounds
- plan synchronisation, reset and URL sharing (the share URL now points at `/planner/`)
- locale switch preserving state, RTL, and the no-WebGL drawn fallback (also forced via `gl=0`)
- reduced motion, lazy-loaded three.js and resource disposal

These are all covered by the original test suite, which still passes.

## Imagery and asset provenance

Image generation was not used:

- HiggsField reported a balance of 0 credits.
- Figma's `generate_image` is billed in AI credits.
- The brief excludes paid assets.

CC0 texture hosts (Poly Haven, ambientCG) were refused by this environment's network proxy.

Instead, the still-render pipeline was upgraded (`docs/RENDER_NOTES.md`):

- **Upholstery:** shaped cushions with crown, bulge and round piping, in the live planner too.
- **Textures:** per-yarn fabric textures and straight-grain timber with no contour rings.
- **Still-render mode:** 2× supersampling, GTAO, depth of field for macros, 4096 px shadows, and a studio cyclorama with a shared camera and light recipe for packshots.

21 stills were produced, all CGI:

- hero
- 3 rooms
- sofa detail
- 7 packshots
- 5 fabric macros and 4 timber macros

Each is encoded with sharp to AVIF/WebP/JPEG at up to 5 widths: 267 files, 11.4 MB on disk. Each image carries a "CGI" tag and caption where shown. `ASSET_LICENSES.md` lists everything; there are no third-party visual assets and no unresolved rights.

The old `public/renders/` JPEGs were removed. They remain in Git history on the baseline branch.

**Remaining visual weaknesses** (honest):

- There is no global illumination, so rooms look evenly lit.
- Bouclé reads as grain rather than loops, and there are no sitting creases.
- A faint texture seam runs on the rounded corner of the table in the timber macros.
- The window shows a flat panel rather than a view.
- The studio sweep is slightly warm.

`docs/IMAGE_BRIEFS.md` gives exact photography/replacement briefs: subject, camera, framing, ratio, light, file key.

## Verification (run in this cloud container)

| Check | Result |
|---|---|
| `pnpm install --frozen-lockfile` | pass. pnpm 10.28.0; `sharp@0.34.5` dev-only, uses prebuilt binaries; build script intentionally ignored |
| `pnpm lint` | pass, 0 problems |
| `pnpm typecheck` | pass |
| `pnpm build` | pass, 47 static pages |
| `pnpm test` (Playwright 1.63, Chromium, SwiftShader) | **86 tests: 73 passed, 13 skipped, 0 failed** |

### Skips

- 2 keyboard-only planner tests are skipped by design in the `mobile` (Pixel 7) project, unchanged from the baseline.
- 11 tests in `routes.spec.ts` run in the `desktop` project only, because their page set is identical on mobile:
  - the full-site crawls (pages, products/articles, link graph): 5 tests
  - the explicit 320/375/412 px viewport tests, which create their own mobile contexts: 6 tests

No test was weakened. The one test changed beyond its URL is the old "links and images resolve" test. Images now live on other pages and are checked by the new crawls, so it no longer counts images on the planner page.

### New tests (`tests/routes.spec.ts`)

- **Direct load of every route in both locales:** 200 status, `lang`/`dir`, one `h1`, title, canonical equal to the path, hreflang en/ar, `noindex`, disclosure, every `<img>` decoded, no console errors or failed requests.
- **All 10 product and 2 article pages in both locales:** the same checks plus the breadcrumb current item equals the `h1`.
- **404 behaviour:** unknown slug and unknown locale.
- **Link graph:** every internal link on every page in both locales returns 200 (more than 40 distinct paths). Every `#anchor` exists. The only external link is iyc.global.
- **Primary navigation:** each of the 7 links reaches its page and shows the active state. On mobile this goes through the menu, including Escape-to-close.
- **Locale switch on a product page:** keeps path and finish query, and the Arabic finish name appears.
- **Catalogue:**
  - category and material filters, clear filters, sort by width, URL state and direct filtered URL
  - the Arabic catalogue sorts by Arabic collation
- **Product → detail journey:** swatch changes the URL and the macro image, dimensions are marked illustrative, the planner deep link opens with `room=majlis&fabric=clay&sofa=corner`.
- **Shortlist + samples + inquiry:**
  - finish-specific shortlist, header count, sample from a product page and from the library, persistence across reload
  - the brief contains pieces, sample codes and the note; there is no `<form>`; the CTA goes to iyc.global
  - clearing works
- **Sample bag:** stops at six, with a message.
- **Planner room:** saved to the shortlist, then reopened, reproduces the exact state.
- **Lookbook:** opens the composed room in the planner, which shows the illustrative note.
- **Blocked localStorage:** pages render and the shortlist works for the session, with no errors.
- **Overflow:** none at 320, 375 and 412 px in EN and AR on 10 key pages. The open mobile menu fits.

### Also checked by the original suite

WebGL disabled, `gl=0`, reduced motion, wall bounds and clamping, keyboard and drag moves, URL roundtrip, share link, locale switch on the planner, `touch-action: pan-y`, and accessible names on all controls.

### Consolidated visual inspection

One pass over the 16 screenshots below. Fixed as a result:

- The home-hero overlay was too heavy and its gradient left a hard edge across the arch. It is now full-bleed with no edge.
- Wide packshots were small in the square product frame; they are now cropped to 4:3.
- Link arrows could wrap alone; they now use a non-breaking space.
- On mobile the product image came after the purchase info; the order is now image → info → drawing.

## Measurements (`pnpm measure`, computed from `out/`)

| Item | v1 baseline | v2 | Note |
|---|---|---|---|
| Initial JS on the planner (`/en/planner/?gl=0`), gzip | 159.3 KB | **185.4 KB** (brotli 159.2) | +26 KB from the site-wide client header (router links, shortlist store, both locales' site copy) and the product catalogue. Still under the 250 KB budget set in v1. |
| Deferred 3D JS, gzip | 148.7 KB | 158.6 KB (3 chunks) | Includes the render-mode post-processing chunk, which is only fetched when `render=1` |
| CSS, gzip | 6.5 KB | 10.2 KB | |
| Home `/en/`, 1366 px: images requested during initial load | — | 10 files, **82.7 KB** (AVIF) | Hero served as AVIF at 1600w; lazy images below the fold excluded |
| Home `/en/`, 412 px mobile, DPR 2.625 | — | 5 files, 79.4 KB | |
| Collection / product page, desktop | — | 32.1 KB / 24.4 KB of images | |
| Media on disk (all formats × widths) | 0.9 MB JPEG | 11.4 MB (AVIF 2.1, WebP 4.2, JPEG 5.4) | Browsers fetch one format at one width per image |

### Planner timings

Measured in headless Chromium with **SwiftShader software GL** in this container. They say nothing about GPU or phone performance.

| Page | Load | Ready | LCP |
|---|---|---|---|
| `/en/planner/?gl=0` | 155 ms | fallback ready at 217 ms | 120 ms |
| `/en/planner/` | 131 ms | first 3D frame at **2786 ms** (baseline ~2.2 s) | 108 ms |

The renderer now draws 74 calls and about 55.3k triangles, against 71 calls and about 30.4k triangles in v1. The increase comes from the shaped upholstery.

No Lighthouse, real-GPU, real-device or cross-browser testing was done. All automated tests run in Chromium only.

## Screenshots (`docs/screenshots/`, desktop 1440×900 @2×, Pixel 7, 320 px @2×)

1. `01-desktop-en-home-hero`
2. `02-desktop-en-home-collection`
3. `03-desktop-en-catalogue`
4. `04-desktop-en-product` (Riwaq, Linen Sand / Walnut)
5. `05-desktop-ar-product-rtl` (Sidra, Wool Olive)
6. `06-desktop-en-planner`
7. `07-desktop-ar-planner-majlis-arrange`
8. `08-desktop-en-materials`
9. `09-desktop-en-lookbook`
10. `10-desktop-en-journal-article`
11. `11-desktop-ar-design-service`
12. `12-desktop-en-shortlist` (seeded)
13. `13-mobile-en-home`
14. `14-mobile-ar-product`
15. `15-mobile-320-ar-menu`
16. `16-mobile-en-planner-arrange`

## Genuine remaining gaps

1. **Photographic realism.** CGI only. Needs photography of prototypes or a licensed offline-render/generation route (`IMAGE_BRIEFS.md`).
2. **Planner overlap.** Pieces can overlap one another. This is labelled on the page; collision avoidance was deliberately not added (no CAD scope).
3. **Initial JS** grew by 26 KB gzip. Possible trims:
   - load only the active locale's site copy in client components
   - move the product list out of the header's import graph
4. **Real-device performance** of the heavier upholstery geometry is unmeasured. `src/three/models.ts` can coarsen the planner mesh without changing the stills.
5. **Publication.** Needs owner approval, a real `NEXT_PUBLIC_SITE_URL`, removal of `noindex` and a sitemap if desired.

## Commands

```bash
git fetch origin claude/adoring-newton-jq86au
```

```bash
git checkout claude/adoring-newton-jq86au
```

```bash
pnpm install --frozen-lockfile
```

```bash
pnpm build
```

```bash
pnpm start
```

`pnpm start` serves on http://localhost:4175/en/ (change with `PORT`).

```bash
pnpm lint && pnpm typecheck
```

```bash
pnpm test
```

Asset pipeline:

```bash
pnpm gen:renders
```

```bash
pnpm gen:media
```

```bash
pnpm gen:screens
```

```bash
pnpm measure
```
