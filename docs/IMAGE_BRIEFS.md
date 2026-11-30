# Image briefs — Sahn Atelier

## Why these briefs exist

> **Update (editorial image integration):** the owner later supplied five AI-generated concept images, now used in separately labelled editorial placements (`editorial-*` keys). They do **not** fulfil the shots below: they are not model-exact and are below the minimum sizes listed here (largest is 1586 × 992). The CGI keys in this table are unchanged. See `docs/IMAGE_INTEGRATION_REPORT.md`.

Every image on the site is **CGI** rendered from the site's own three.js models (`scripts/render-stills.mjs`) and labelled as CGI wherever it appears. That keeps the furniture shown identical to the furniture you can arrange in the planner, but the renders are real-time rasterised stills. They do not have the light transport, fabric micro-detail or lens character of photography.

Two other routes were checked during this delivery and not used:

- **Image generation.** The connected generators are paid: one account had 0 credits, and the other's generator bills AI credits per call. The brief rules out paid assets, so neither was used. Text-to-image would also not reproduce these exact silhouettes reliably.
- **CC0 PBR textures.** Poly Haven and ambientCG could not be reached under this environment's network policy.

So **visual realism is not complete**. The briefs below describe the images that would replace the CGI when the owner commissions photography of physical prototypes, or approves a licensed generation or offline-render pipeline. File paths and aspect ratios match `src/lib/media-manifest.json`. A replacement only needs to be dropped in through the same encoder (`scripts/render-stills.mjs` writes AVIF/WebP/JPEG at the manifest widths), and no page code changes.

Rules for any replacement:

- **Same furniture.** It must be the Riwaq, Sidra, Falaj, Wadi and Qamar exactly as modelled. Use the proportions in `src/lib/catalog.ts` and the elevation drawings on each product page. No look-alikes of real branded designs.
- **Same finish codes** as the planner: fabric `BC-01`/`LN-04`/`WT-12`/`BW-07`/`HB-09`, timber `OK-N`/`OK-S`/`WN-A`/`AS-E`, rug `RG-OI`/`RG-RF`/`RG-SS`.
- **Honest labels.** If an image is generated or an inspiration image rather than a photo of the product, it keeps the `CGI` or illustrative label, and its provenance goes into `ASSET_LICENSES.md`.
- **No people, real properties or real brands** in frame. No identifiable artworks: use the plain framed print from the 3D room or leave walls bare.

## Shot list

| # | File key (`public/media/<key>-<w>.*`) | Ratio / min size | Subject & styling | Camera | Light |
|---|---|---|---|---|---|
| 1 | `hero-living` | 16:10, ≥ 2400 × 1500 | Courtyard House living room. Riwaq three-seat in Bouclé Chalk on a Natural Oak plinth, set against the back wall. Falaj in oak centred on an Oat & Ink Wadi rug; Sidra at 60° near the arched opening; Qamar at the sofa's right end. Lime-plaster walls, wide oak boards. A ceramic vessel with dry branches in the corner. Generous empty wall above the sofa for the headline. | 35 mm equivalent, eye height ≈ 120 cm, three-quarter view from front-right, slight downward tilt, verticals corrected | Late-afternoon sun raking through the arch across the floor, warm (≈ 3500 K) with soft fill from the room. No lamp glow needed |
| 2 | `room-majlis` | 3:2, ≥ 2000 × 1333 | Majlis Salon: Riwaq corner chaise in Wool Olive, Smoked Oak, Rust Field rug, two arched niches, clay plaster, honed limestone | 28–35 mm, standing height, wide view from the window side | Evening: Qamar lit (warm 2700 K), low ambient, blue dusk through the arch |
| 3 | `room-gallery` | 3:2, ≥ 2000 × 1333 | Gallery Apartment: Riwaq two-seat in Herringbone Charcoal, Walnut Falaj, Sage Stripe rug, pale terrazzo, tall rectangular window | 35 mm, eye height ≈ 150 cm, from the room's front-left towards the window | Cool morning daylight (≈ 5500 K), soft shadows |
| 4 | `room-courtyard-alt` | 3:2, ≥ 2000 × 1333 | Courtyard House re-dressed: Linen Sand, Walnut, Rust Field rug; the same placements as shot 1 | 35 mm, from the right-hand wall looking toward the arched opening | Morning light through the arch |
| 5 | `detail-sofa` | 3:2, ≥ 2000 × 1333 | Riwaq close detail: seat cushion front edge with self-piped welt, back cushion, recessed oak plinth shadow line | 85–100 mm, low (≈ 60 cm), oblique along the seat | Soft window light from the side, so the bouclé loops read |
| 6–12 | `pack-sofa-2`, `pack-sofa-3`, `pack-sofa-corner`, `pack-chair`, `pack-table`, `pack-rug`, `pack-lamp` | 1:1, ≥ 1600 × 1600 | One product per frame on a seamless warm-grey sweep (≈ `#e9e1d5`). Sofas and chair in Bouclé Chalk / Natural Oak, table in Walnut, rug Oat & Ink, lamp Natural Oak. Identical set, lens and height for the whole series; product fills ≈ 70 % of the width | 70–90 mm, camera height ≈ 95 cm, 30° three-quarter. Rug: high three-quarter so the border reads | Large soft key from upper-left, white fill from the right, subtle rim; soft contact shadow, no hard floor reflections |
| 13–17 | `macro-fabric-chalk`, `-sand`, `-olive`, `-clay`, `-charcoal` | 4:3, ≥ 1200 × 900 | The corner of a Riwaq seat cushion in each fabric, showing the weave and the piped edge | 100 mm macro, f/4–f/5.6, focus on the welt; background falls off | Raking side light, so texture reads without blowing out the pale fabrics |
| 18–21 | `macro-wood-oak`, `-smoked`, `-walnut`, `-ash` | 4:3, ≥ 1200 × 900 | The radiused edge of the Falaj top in each timber: straight grain, oiled sheen, end-grain visible at the corner | 100 mm macro, low angle along the top | Raking window light, a soft highlight along the bevel |

`og-en.jpg` and `og-ar.jpg` (1200 × 630) are composed from `hero-living` by the render script. They need no separate shoot.

## Material textures (for an offline-render route)

If an offline renderer replaces the real-time stills instead of photography, use only textures with a verified licence (for example CC0 from Poly Haven or ambientCG once those hosts are reachable). Record the source URL, author and licence for each in `ASSET_LICENSES.md`. Needed:

- bouclé or looped wool
- plain linen
- wool twill
- basket weave
- herringbone
- straight-grain oak
- walnut
- flat-woven rug
- lime plaster
- oak boards
- terrazzo
- limestone
