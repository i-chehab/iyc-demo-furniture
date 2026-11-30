# Design notes — Sahn Atelier

## Identity

**Sahn** (صحن) is the open courtyard at the centre of a traditional house. This fictional studio designs furniture the way a courtyard organises a home, around a calm centre. Version 2 presents it as a premium furniture and interiors business rather than a tool: a full-bleed lifestyle hero, an editorial catalogue, a material library, a lookbook, a design service and a journal, with the 3D planner as one signature feature on its own route. The tone stays architectural: large serif headlines, plaster-toned paper, measured drawings and dimensions-as-modelled.

## Site structure (v2)

- **Customer journey.** Home leads to the collection, then a product, where you pick a finish and either shortlist it or plan it in a room. The planner can save a room to the shortlist. The shortlist (with the sample bag) feeds a brief on the inquiry page, which links to iyc.global. Every step is a real route with a direct URL, and state that matters (filters, finish, planner configuration) is in the query string.
- **Catalogue scope.** Only the five pieces that are actually modelled appear: Riwaq in three layouts, Sidra, Falaj, Wadi and Qamar. Three sets are composed from them. No bedroom or dining ranges are invented.
- **Navigation.**
  - Seven primary links with `aria-current` active states.
  - A shortlist counter, a same-page language switch and an Inquire button.
  - Below 1240px the links move into a disclosure drawer (Escape closes it and returns focus to the button). Breadcrumbs on all inner pages.
- **Imagery.** Product, material and planner images are CGI stills rendered from the same models, labelled CGI where they appear. Five editorial placements use owner-supplied AI-generated concept images under separate `editorial-*` keys, labelled “AI concept” / «تصوّر بالذكاء الاصطناعي» (`AiFigure` in `src/components/Media.tsx`; see `docs/IMAGE_INTEGRATION_REPORT.md`). All are served as local AVIF/WebP/JPEG with intrinsic sizes (`src/components/Media.tsx`). Only the LCP image of a page loads eagerly with high fetch priority. `docs/IMAGE_BRIEFS.md` specifies the photography that would replace it.
- **Local-only data.** The shortlist, sample bag and saved rooms use guarded `localStorage`, falling back to memory. There are no forms or network submissions.

A bilingual disclosure bar sits at the top of every page, and the footer repeats it in both languages. Every CGI image carries a "CGI" tag and a caption saying it is not a photograph; every AI concept image carries an "AI concept" tag and a caption saying it is not a photograph, not an exact render and not a real project.

## Palette

| Token | Hex | Use |
|---|---|---|
| plaster | `#eee7dc` | page ground |
| paper | `#f8f4ee` | configurator band, cards |
| ink | `#211b16` | text, active states |
| ink-2 | `#5a4e44` | secondary text (≈6:1 on plaster) |
| clay | `#9a4a2c` | accent, selection ring, CTA (white text ≈6:1) |
| walnut | `#2a2019` | collection band, footer, disclosure |
| line | `#d3c6b4` | hairlines |

Material colours come from the catalogue (`src/lib/catalog.ts`). The same values drive the 3D textures, swatches, plan and fallback, so every view shows the same colour.

## Type

- **Instrument Serif** for Latin display: condensed and editorial, with tight leading.
- **Manrope** (variable) for Latin UI and body text.
- **IBM Plex Sans Arabic** for all Arabic: Light (300) for display and Regular/SemiBold for UI. The Arabic headlines are set larger in leading (1.25) with no negative tracking, and letter-spaced uppercase eyebrows are switched off in Arabic.
- Dimensions always use Latin digits (`ar-u-nu-latn`) so they read clearly next to "سم".

## Layout

- Logical CSS properties throughout (`inset-inline`, `margin-inline`, `padding-inline-start`), so RTL mirrors the layout without separate stylesheets.
- Plans, the move D-pad and dimension drawings stay `dir="ltr"` in Arabic. Architectural drawings are not mirrored, and the room's "left wall" is a physical wall.
- **Desktop:** the 3D stage is sticky on the left, with a tabbed control panel (Room / Materials / Arrange) on the right.
- **Mobile (≤900px):** the stage is sticky under the header at about 46% of viewport height, and the tab bar sticks directly under it. The room stays visible next to whichever control is being used. Chip rows scroll horizontally so each group takes one line, and camera views and orbit buttons overlay the stage.
- The layout was checked at 320px in both locales, and a test asserts there is no horizontal overflow.

## 3D approach

- three.js only, with no React Three Fiber. The engine (`src/three/scene.ts`) is imperative and loaded through dynamic `import()` after hydration, so it stays out of the initial bundle.
- **Everything is procedural.** Cushions are `RoundedBoxGeometry` with real bevels. The table top and chair frames are `ExtrudeGeometry` with bevelled edges, and the lamp base is a lathe. Walls are extruded shapes with arched holes. Seat and back cushions get a thin contrasting welt to read as piping. Box-projected UVs keep weave scale consistent on every part.
- **Textures** are seeded canvas generators: bouclé loops, linen/twill/basket/herringbone weaves with bump maps, straight-grained timber with pores, plaster mottling, oak boards, terrazzo and limestone.
- **Lighting:**
  - a sun with soft shadow maps, aimed through each preset's window
  - a shadow-only ceiling, so daylight enters only through openings
  - a hemisphere light and a PMREM room environment
  - a warm point light inside the lamp shade in golden/evening moods
  - neutral tone mapping, to keep fabric colours close to their swatches
- **Grounding:** contact-shadow decals under every piece, and AO gradients where walls meet the floor.
- **Cutaway:** walls between the camera and the room switch to an invisible material and stop casting shadows.
- **Rendering** happens only on demand: a frame is drawn after a state change, during a camera tween or during a drag, and the loop is idle otherwise. Device pixel ratio is capped at 1.75 on desktop and 1.5 on mobile. All geometries, textures, materials and the renderer are disposed on unmount.

## Interaction

- **Camera:** four views (three-quarter, eye level, window corner, overhead), tweened over 750 ms or applied instantly with reduced motion. Horizontal drag orbits; the canvas uses `touch-action: pan-y`, so vertical swipes still scroll the page. Orbit buttons give a non-pointer alternative.
- **Selection:** click a piece in 3D, choose it in the chip group, or focus it in the plan.
- **Moving pieces:**
  - D-pad buttons (10 or 50 cm) and rotate buttons (15°)
  - arrow keys on a focused plan piece (Shift for 50 cm, R / Shift+R to rotate)
  - pointer drag in the plan or on the selected piece in 3D (mouse/pen)
- **Bounds:** every move is clamped against the rotated footprint, keeping a 2 cm gap from the wall. A blocked move is announced through a polite live region.
- **State:** reset restores the preset defaults. The URL is updated with `replaceState` on every change, and the locale switch carries the query string across.
- **Tabs** follow the ARIA tabs pattern (arrow keys mirrored in RTL, plus Home/End). Option groups are native radio inputs, so keyboard and screen-reader behaviour comes from the browser.

## Honesty constraints

- No prices, stock, lead times, testimonials, client logos, showroom address, team, founding story or claimed outcomes.
- Journal advice is phrased as general rules of thumb and carries a "not advice for your room" note.
- Dimensions are labelled as illustrative model dimensions wherever they appear.
- Reference codes are labelled fictional.
- The CTA is a plain external link to iyc.global. There are no forms and nothing is submitted.
