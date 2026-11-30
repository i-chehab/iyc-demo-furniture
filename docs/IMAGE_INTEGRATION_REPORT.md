# Image integration report: AI-generated editorial concepts (D05 Sahn)

**Status: ready for owner review.** Not merged, not deployed, not published, and not approved for release. Work is on branch `claude/iyc-editorial-images-3xxloo`, built on baseline `df8ffcea8a382028ea3ab3f5b13f27235998a68c` (the tip of `claude/adoring-newton-jq86au`; the assigned branch fast-forwarded from its ancestor `fd34fa8` with a clean worktree). Repository remote: `https://github.com/i-chehab/iyc-demo-furniture`.

The five images are AI-generated editorial concepts supplied and approved by the owner. They are not photographs, not model-exact renders and not evidence of real client work, and the site says so wherever they appear. No CGI render, packshot, planner scene, fallback, finish swatch, dimension, shortlist or sample-bag behaviour was replaced or changed.

## 1. Source acquisition and verification

- The owner uploaded `SAHN_5_Images.zip` to the session (14,177,503 bytes, SHA-256 `1e195cb1bf22906dad637cb2aea817a87f1de0cd501bedb2f7873760e48a65e9`).
- Before extraction, the archive listing was checked: 5 regular files, flat names, no directories, symlinks or path traversal. It was extracted to session scratch storage, outside the repository.
- All five PNGs decode (8-bit RGB) and match the brief's inventory exactly:

| Source | Native px | SHA-256 | Match |
|---|---|---|---|
| `hero-living.png` | 1586 × 992 | `3e323cb66ce26b1ca366174a739136f435b821346b1be878593939f287552dd5` | yes |
| `room-majlis.png` | 1536 × 1024 | `4f51b28ff8795c6db31186d0b693c9c858dfafd8e1c41e722f711218933f6e8b` | yes |
| `room-gallery.png` | 1536 × 1024 | `4c1e45fb85d33008c471bb8813864943baa0c34dfa2d03c0e25428770a27db24` | yes |
| `pack-sofa-3.png` | 1254 × 1254 | `c74592bbd29930a62aafd7409acfd7a6fdfc512b169415f2bcb6303bf1c6fa73` | yes |
| `pack-chair.png` | 1254 × 1254 | `1bd3efde2a9b4fdf69620cee0d0012f1722332980c0ff03166e562cbbe2bed1e` | yes |

Originals are **not** committed or published. To reproduce, extract the same zip into the git-ignored `editorial-raw/` and run:

```bash
node scripts/encode-editorial.mjs
```

The script checks every SHA-256 and pixel size before writing anything, and stops on any mismatch. It encodes with the same sharp settings as `scripts/encode-media.mjs` (AVIF q50 4:4:4 effort 6, WebP q72, mozjpeg q76, Lanczos3) and never enlarges. It skips a standard width within 10% of the native width, to avoid a near-duplicate transfer.

**Overwrite protection.** The editorial files use a distinct `editorial-` prefix. `pnpm gen:renders` writes only `renders-raw/` and `public/og-*.jpg`, and `pnpm gen:media` now skips any `editorial-*` name. The stale-file cleanup in `gen:media` matches only `<cgi-name>-<digits>.<ext>`, which cannot match an `editorial-…` file.

## 2. Source → destination → route

| Source | Key (`public/media/<key>-<w>.*`) | Widths (each AVIF/WebP/JPEG) | Route / component | Role |
|---|---|---|---|---|
| `hero-living.png` | `editorial-hero-living` | 480, 800, 1200, 1586 | `/en/`, `/ar/`: `app/[locale]/page.tsx` hero `<Media … priority>` | Home hero (the LCP image; the only eager image on the page) |
| `room-majlis.png` | `editorial-room-majlis` | 480, 800, 1200, 1536 | `/{en,ar}/lookbook/#room-majlis`: `LOOKBOOK[3].concept` → `AiFigure` | Secondary mood figure under the CGI Majlis room (lazy) |
| `room-gallery.png` | `editorial-room-gallery` | 480, 800, 1200, 1536 | `/{en,ar}/lookbook/#room-gallery`: `LOOKBOOK[2].concept` → `AiFigure` | Secondary mood figure under the CGI Gallery room (lazy) |
| `pack-sofa-3.png` | `editorial-riwaq-lifestyle` | 480, 800, 1254 | `/{en,ar}/journal/sizing-a-rug/`: article `figure` block (`ai: true`) | Illustrative Riwaq-style lifestyle figure (lazy) |
| `pack-chair.png` | `editorial-sidra-lifestyle` | 480, 800, 1254 | `/{en,ar}/journal/living-with-natural-materials/`: article `figure` block (`ai: true`) | Illustrative Sidra-style lifestyle figure (lazy) |

Derivative sizes (KB; AVIF · WebP · JPEG):

| Key | 480w | 800w | 1200w | native |
|---|---|---|---|---|
| `editorial-hero-living` | 14 · 19 · 22 | 39 · 53 · 57 | 85 · 117 · 125 | 1586w: 128 · 186 · 210 |
| `editorial-room-majlis` | 17 · 22 · 25 | 42 · 55 · 61 | 82 · 113 · 129 | 1536w: 116 · 171 · 200 |
| `editorial-room-gallery` | 16 · 20 · 25 | 38 · 50 · 60 | 78 · 106 · 128 | 1536w: 114 · 165 · 200 |
| `editorial-riwaq-lifestyle` | 21 · 29 · 31 | 66 · 89 · 89 | (skipped, within 10% of native) | 1254w: 133 · 196 · 213 |
| `editorial-sidra-lifestyle` | 24 · 31 · 34 | 61 · 83 · 90 | (skipped) | 1254w: 112 · 170 · 198 |

These add 4.8 MB on disk across all formats (1.2 MB of it AVIF). A modern browser fetches one AVIF per placement. WebP/JPEG are fallbacks that the existing `<Media>` component already requires.

**Untouched CGI keys.** `hero-living`, `room-majlis`, `room-gallery`, `pack-sofa-3` and `pack-chair` keep their files and manifest entries. They are still used by product pages (main packshot and "in a room" thumbnail), all four lookbook entries, the home "Courtyard Living set" and planner teasers, the design-service page and the OG images (`public/og-*.jpg`, composed from the CGI hero, unchanged).

## 3. Labelling and copy (EN/AR)

- New `AiFigure` (`src/components/Media.tsx`) shows a tag “AI concept” / «تصوّر بالذكاء الاصطناعي» and the note: “AI-generated concept image — not a photograph, not an exact render of these pieces and not a real project.” / «صورة تصوّرية مولَّدة بالذكاء الاصطناعي — ليست صورة فوتوغرافية، ولا تمثيلًا دقيقًا لهذه القطع، ولا مشروعًا حقيقيًا.» The figure carries `data-provenance="ai-concept"`. In Arabic the tag drops letter-spacing and uppercase so letters join.
- The home hero note now uses the AI tag and note instead of “CGI”. The hero alt text was rewritten for the new image in both languages.
- Every placement's caption states how it differs from the models (see §4). CGI captions elsewhere are unchanged and still accurate.
- Statements that had become false were corrected in both languages: footer credits ("All imagery is CGI…"), the Studio page "What this site is" paragraph, and the Design-service FAQ "Can I see the pieces in person?". README, `ASSET_LICENSES.md`, `docs/DESIGN.md`, `docs/RENDER_NOTES.md` and `docs/IMAGE_BRIEFS.md` were updated to match.
- `noindex, nofollow`, the bilingual fictional-studio bar and the footer disclosure are unchanged (verified in the built HTML).
- The Arabic copy was written in this session and has **not** been reviewed by a native speaker.

## 4. Fidelity assessment and placement decisions

Colours were sampled from the PNGs and compared with the catalogue hex values. The heavy warm grade (golden light) shifts every tone, so **no catalogue finish code can be verified from these images**. Upholstery reads between Bouclé Chalk (`#e6dfd2`) and Linen Sand (`#c9b497`). For that reason no image is attached to a product (SKU) page, and no finish code is claimed anywhere.

| Image | Matches | Differs (reported, not hidden) | Decision |
|---|---|---|---|
| hero-living | Same composition idea as brief shot 1: three-seat sofa on a recessed oak plinth, a Sidra-like looped oak chair, a Falaj-like slab-leg table with stretcher, bordered flat-weave rug, floor lamp, arched window | Upholstery has a raised jacquard-like motif rather than bouclé loops; finish not verifiable; lamp not compared to Qamar in detail; 1586 × 992 is below the brief's ≥ 2400 × 1500 | Home hero as authorised, labelled AI concept. The CGI `hero-living` stays in the lookbook, on product pages and in the OG image |
| room-majlis | Arched niches, plaster, low seating, oak table, bordered rug | Materially different from the Majlis Salon preset: U-shaped built-in floor seating on timber bases (not the Riwaq corner chaise), cream (not Wool Olive), oak (not Smoked Oak), oat rug (not Rust Field), afternoon sun (not evening), lanterns and coffee service not in the collection, no Qamar | Not a replacement. Secondary "mood reference, not the planner room" figure under the CGI room; the planner link and piece list are unchanged |
| room-gallery | Walnut slab-leg table and walnut looped-side chair resemble Falaj and Sidra; tall window | Corner sectional with chaise and no visible timber plinth (not a Riwaq two-seat); neutral woven rug (not Sage Stripe); warm light (not cool morning); arc lamp (not Qamar); two framed abstract prints and a hillside townscape, which I cannot verify are non-identifiable | Not a replacement. Secondary mood figure under the CGI room, caption names the differences. Architecture treated as an illustrative concept, per owner approval |
| pack-sofa-3 | Riwaq silhouette: three seat and three back cushions, square arms, recessed timber plinth | Jacquard-like fabric, not bouclé; finish ambiguous (Chalk/Sand); self-piped welt not discernible; a lifestyle scene, not a packshot | Journal "How to size a rug" figure, captioned "in the spirit of Riwaq … not exact". The CGI packshot stays on `/collection/riwaq-three-seat/` |
| pack-chair | Closest match: looped single-piece oak sides, loose seat and reclined back cushions, bouclé-like weave, oak-like timber | Frame proportions and back rail not verified against the model; finish not verified | Journal "Living with oiled timber…" figure, captioned "in the spirit of Sidra … not matched to a catalogue finish". The CGI packshot stays on `/collection/sidra-lounge-chair/` |

Unused inputs: none. All five are placed. No new page or feature was created; the journal `figure` block type already existed but was unused.

## 5. Crops and art direction

- No pixel crop. Every derivative keeps the source aspect ratio, and intrinsic `width`/`height` come from the manifest.
- **Home hero.** The existing CSS is unchanged: `object-fit: cover`, focal point `60% 60%` on desktop (height `min(88vh, 900px)`), and a 4:3.4 frame under 760 px. At 1440 × 900 about 12% of the height is cropped; the sofa, table and rug stay whole. On phones the 4:3.4 frame shows roughly the central 74% of the width: the sofa and table stay whole, while the chair (left) and lamp (right) are partly cut. The image is never mirrored in RTL (tested).
- **Lookbook and journal figures:** shown full frame at width 100% of their column.
- **Resolution limit.** Above 1586 device pixels the browser upscales the 1586 w file: for example 1920 × 1080 at DPR 1 is about 1.21×, and a 1440 px HiDPI display at DPR 2 receives 1586 w for 2880 device px. Screenshot 03 shows the 1920 px case. The brief's minimum sizes were **not** achieved by these sources.

## 6. Hero text contrast (measured)

Method: headless Chromium, headline and lede hidden, luminance of the rendered hero (image plus existing overlay) behind each text box, compared with white (H1) and `#f3ebe0` (lede). The text shadow is not counted. For "before", the CGI hero was swapped into the same page layout.

| Viewport | Locale | H1 median, worst 10% | Lede median, worst 10% |
|---|---|---|---|
| 1440 × 900 | EN | AI 5.75, 3.40 · CGI 5.97, 3.85 | AI 8.70, 6.06 · CGI 7.29, 5.66 |
| 1440 × 900 | AR | AI 5.46, 3.04 · CGI 4.34, 2.56 | AI 9.78, 6.09 · CGI 6.22, 4.94 |
| 1920 × 1080 | EN | AI 5.26, 3.16 · CGI 6.40, 3.94 | AI 9.15, 6.75 · CGI 7.44, 5.68 |
| 1920 × 1080 | AR | AI 5.35, 3.03 · CGI 4.31, 2.83 | AI 9.53, 5.72 · CGI 6.51, 5.17 |
| Pixel 7 | EN/AR | Text on solid walnut below the image: about 16:1, unchanged | about 13–14:1, unchanged |

The lede (body text) improves everywhere. The H1 (large text) is comparable: better in Arabic, a little lower in English, and its brightest 1% of pixels (sunlit sofa and wall) reach about 1.8–2.3:1, against 2.1–3.3:1 for the CGI. The overlay was left unchanged to preserve the visual identity; strengthening it is an owner decision.

## 7. Tests

| Run | Lint | Typecheck | Build | Playwright (desktop 1366 × 900 + Pixel 7) |
|---|---|---|---|---|
| Baseline `df8ffce` | pass | pass | pass | 73 passed, 13 skipped, 0 failed (86) |
| This branch | pass | pass | pass | 93 passed, 17 skipped, 0 failed (110) |

The skips are the suite's existing project-specific tests (desktop-only keyboard and 320/375 px checks, which skip on the mobile project), plus 4 in the new spec: the explicit 320/375/412 px checks run on the desktop project only, and the phone file-size check runs on the mobile project only. No existing test was changed or weakened.

New `tests/media.spec.ts` (12 tests per project) covers:

- every editorial derivative is served with HTTP 200 and no width exceeds native;
- the CGI keys are still present;
- in EN and AR, the hero is `editorial-hero-living`, eager with `fetchpriority=high`, decoded, has intrinsic 1586 × 992, a localized alt and the AI label, is not mirrored, and is the only eager image; there is no image preload and no canvas;
- on every page with an editorial image, after scrolling each into view: decoded, lazy, AI-labelled, no "CGI" in its caption, rendered aspect equal to the source, no unlabelled editorial image and no CGI figure carrying the AI label;
- the lookbook keeps all four CGI rooms, their CGI tags and planner query links, with concept figures only on Majlis and Gallery;
- the Riwaq and Sidra product pages keep their CGI packshots and CGI room thumbnail, with no editorial images;
- on the phone, a reduced hero file is chosen (not 1586 w);
- home CLS is below 0.05;
- at 320, 375 and 412 px in both locales: no horizontal overflow, AI labels inside the viewport, hero visible with headline and label;
- zero requests to non-local hosts, and no console, page or HTTP errors.

## 8. Screenshots (`docs/screenshots/image-integration/`)

Captured with `node scripts/screenshots-editorial.mjs` after every in-view image had decoded. The script writes only to this folder and will not overwrite an existing file; the older `docs/screenshots/*.jpg` are untouched.

`01-desktop-en-home-hero` · `02-desktop-ar-home-hero` · `03-desktop1920-en-home-hero` · `04-pixel7-en-home-hero` · `05-pixel7-ar-home-hero` · `06-w320-en-home-hero` · `07-w375-ar-home-hero` · `08-desktop-en-lookbook-majlis-concept` · `09-desktop-ar-lookbook-gallery-concept` · `10-pixel7-en-lookbook-majlis-concept` · `11-desktop-en-journal-rug-riwaq-concept` · `12-desktop-ar-journal-materials-sidra-concept` · `13-pixel7-ar-journal-materials-sidra-concept` · `14-desktop-en-product-riwaq-unchanged` · `15-desktop-en-planner-unchanged` (interactive 3D planner, untouched) · `16-desktop-en-studio-disclosure`

Desktop shots are 1440 × 900 at DPR 2 except 03 (1920 × 1080, DPR 1). Phone shots use the Playwright Pixel 7 profile, and the narrow ones are 320/375 px at DPR 2. Environment: headless Chromium from Playwright 1.63.0 on a Linux cloud container, WebGL via SwiftShader (software). No physical phone, real GPU, Safari or Firefox was used.

## 9. Performance (before → after)

Method: `node scripts/measure-routes.mjs` (added) against the static export served locally by `scripts/serve.mjs`, which does not compress. Sizes are uncompressed response bodies. "First load" means after the load event plus 1.5 s without scrolling; "after scrolling" means every `<img>` was brought into view and decoded. Same script, machine and profiles for both runs.

| Route | Profile | Images, first load (KB) before → after | Images after scrolling (KB) | Initial JS (KB) | All bytes after scrolling (KB) | LCP element after | 3D JS | Remote requests |
|---|---|---|---|---|---|---|---|---|
| `/en/` | desktop | 83 → 174 (+91) | 113 → 204 (+91) | 603 → 606 | 1285 → 1388 (+104) | `editorial-hero-living-1586.avif` | none | 0 |
| `/en/` | mobile | 79 → 142 (+63) | 204 → 289 (+85) | 585 → 587 | 1362 → 1460 (+98) | `editorial-hero-living-1200.avif` | none | 0 |
| `/ar/` | desktop | 83 → 174 (+91) | 113 → 204 (+91) | 603 → 606 | 1446 → 1554 (+108) | `editorial-hero-living-1586.avif` | none | 0 |
| `/ar/` | mobile | 79 → 142 (+63) | 204 → 289 (+85) | 585 → 587 | 1534 → 1640 (+105) | `editorial-hero-living-1200.avif` | none | 0 |
| `/en/lookbook/` | desktop | 67 → 100 (+33) | 67 → 100 (+33) | 616 → 619 | 1166 → 1214 (+49) | `hero-living-1200.avif` | none | 0 |
| `/en/lookbook/` | mobile | 67 → 228 (+160) | 67 → 228 (+160) | 554 → 556 | 1043 → 1328 (+285) | `hero-living-1200.avif` | none | 0 |
| `/ar/lookbook/` | desktop | 67 → 100 (+33) | 67 → 100 (+33) | 616 → 619 | 1299 → 1353 (+53) | `hero-living-1200.avif` | none | 0 |
| `/ar/lookbook/` | mobile | 67 → 228 (+160) | 67 → 228 (+160) | 554 → 556 | 1168 → 1466 (+298) | `hero-living-1200.avif` | none | 0 |
| `/en/journal/sizing-a-rug/` | desktop | 16 → 82 (+66) | 16 → 82 (+66) | 603 → 606 | 965 → 1042 (+77) | `room-courtyard-alt-1200.avif` | none | 0 |
| `/en/journal/sizing-a-rug/` | mobile | 16 → 149 (+133) | 16 → 149 (+133) | 541 → 542 | 808 → 946 (+138) | `room-courtyard-alt-1200.avif` | none | 0 |
| `/en/journal/living-with-natural-materials/` | desktop | 5 → 67 (+61) | 5 → 67 (+61) | 603 → 606 | 953 → 1025 (+72) | `macro-wood-walnut-1200.avif` | none | 0 |
| `/en/journal/living-with-natural-materials/` | mobile | 5 → 117 (+112) | 5 → 117 (+112) | 541 → 542 | 797 → 914 (+117) | `macro-wood-walnut-1200.avif` | none | 0 |
| `/ar/journal/living-with-natural-materials/` | desktop | 5 → 67 (+61) | 5 → 67 (+61) | 603 → 606 | 1079 → 1154 (+75) | `macro-wood-walnut-1200.avif` | none | 0 |
| `/ar/journal/living-with-natural-materials/` | mobile | 5 → 117 (+112) | 5 → 117 (+112) | 541 → 542 | 914 → 1033 (+118) | `macro-wood-walnut-1200.avif` | none | 0 |
| `/en/collection/riwaq-three-seat/` | desktop | 24 → 24 (0) | 24 → 24 (0) | 616 → 619 | 1063 → 1071 (+9) | `pack-sofa-3-800.avif` | none | 0 |
| `/en/collection/riwaq-three-seat/` | mobile | 60 → 60 (0) | 60 → 60 (0) | 561 → 564 | 1038 → 1042 (+4) | `pack-sofa-3-1200.avif` | none | 0 |
| `/en/collection/sidra-lounge-chair/` | desktop | 35 → 35 (0) | 35 → 35 (0) | 616 → 619 | 1076 → 1085 (+9) | `pack-chair-800.avif` | none | 0 |
| `/en/collection/sidra-lounge-chair/` | mobile | 85 → 85 (0) | 85 → 85 (0) | 561 → 564 | 1065 → 1070 (+4) | `pack-chair-1200.avif` | none | 0 |

Reading the numbers:

- **Home.** The hero costs +91 KB (desktop, 1586 w AVIF, 128 KB) and +63 KB (phone, 1200 w AVIF, 85 KB) compared with the CGI hero, because a photoreal image compresses less well than flat CGI. The phone gets 1200 w, not the full-resolution file.
- **Lookbook and journal on phones.** The concept images download at first load even though they are `loading="lazy"`: Chrome's lazy-load distance covers them on these page lengths. They are never eager and are not the LCP image.
- **Initial JS** grows by 1–3 KB raw on every route. As far as I can tell this comes from the five new manifest entries and the bilingual label strings, which the existing client bundle already includes. No new dependency was added, and no three.js/WebGL code or canvas loads on any marketing route (tested).
- **LCP timings** differ run to run on this machine (warm versus cold), so they are not used to claim a speed change. The LCP element is reported instead.

## 10. Changed files

- Code: `app/[locale]/page.tsx`, `app/[locale]/lookbook/page.tsx`, `app/[locale]/journal/[slug]/page.tsx`, `src/components/Media.tsx` (`AiFigure`), `src/lib/site.ts`, `src/lib/editorial.ts`, `app/globals.css` (figure and Arabic-tag rules only), `src/lib/media-manifest.json` (5 added keys, none changed).
- Tooling: `scripts/encode-editorial.mjs` (new), `scripts/encode-media.mjs` (editorial guard), `scripts/measure-routes.mjs` (new), `scripts/screenshots-editorial.mjs` (new), `.gitignore` (`editorial-raw/`).
- Tests: `tests/media.spec.ts` (new).
- Assets: `public/media/editorial-*` (60 files), `docs/screenshots/image-integration/*.jpg` (16).
- Docs: this report, `ASSET_LICENSES.md`, `README.md`, `docs/DESIGN.md`, `docs/RENDER_NOTES.md`, `docs/IMAGE_BRIEFS.md`.

## 11. Unresolved items before any release

1. **Rights and terms.** Use is governed by the owner's account terms with the image-generation provider. These terms were not reviewed here, and no licence, trademark or exclusivity is claimed.
2. **Gallery image content.** The two framed abstract prints and the hillside townscape in `room-gallery` were not checked for resemblance to real artworks or places. The original brief asks for no identifiable artworks or real properties; the owner should confirm.
3. **Arabic copy** (labels, alt text, captions, corrected disclosures) needs native review.
4. **Resolution.** Sources are below the brief's minimums, so the hero is browser-upscaled on viewports wider than 1586 device px.
5. **Hero headline contrast.** In the brightest pixels it is slightly lower than with the CGI in English (§6). Decide whether to keep the current overlay.
6. **Weight.** The home page carries about +60 to +90 KB of hero bytes; lookbook and journal pages on phones fetch the concept images at first load.
7. **Fidelity.** The images are not model-exact and finishes are unverified (§4), which is why none is on a product page. If the owner wants a product-page lifestyle thumbnail, the closest candidate is Sidra; that would need an explicit decision and a caption like the journal one.
8. **Device coverage.** Testing used headless Chromium with software WebGL only.

## 12. Branch and baseline verification (re-run before owner review)

- Repository: `i-chehab/iyc-demo-furniture` (`origin` = `https://github.com/i-chehab/iyc-demo-furniture`).
- Original starting branch: `claude/adoring-newton-jq86au`. After `git fetch --prune origin` its tip is still `df8ffce`, so no newer commits exist that this work would miss. The only other remote branch, `claude/inspiring-pascal-riyuq6`, is at `fd34fa8`, an older ancestor of the baseline.
- Required baseline: `df8ffcea8a382028ea3ab3f5b13f27235998a68c`.
- `git merge-base --is-ancestor df8ffce… HEAD`: **PASS**. The branch is exactly one commit (the integration) ahead of the baseline. No correction, recovery branch, rebase, reset or force-push was needed.
- Preservation check against the baseline: 0 files deleted or renamed; all 13 page routes present; no change to existing tests, Playwright config, `package.json`, lockfile, `next.config.ts`, `src/three/*`, configurator/stage/fallback components, catalogue, products, shortlist/store, OG images or any CGI file in `public/media/`; media manifest has additions only.
- Pipeline re-run from a clean `out/` and `.next/`: frozen install, lint, typecheck and build pass. Playwright: 93 passed, 17 skipped, 0 failed. The existing specs pass 73 tests (configurator 22, routes 33, site 18), the same as the baseline's 73; `media.spec.ts` passes 20.
