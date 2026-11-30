# Render notes — Sahn Atelier CGI stills

Every image in `public/media/` except the `editorial-*` files is a **CGI still rendered from this site's own real-time three.js scene**. (The `editorial-*` files are owner-supplied AI-generated concept images; see `docs/IMAGE_INTEGRATION_REPORT.md`. `pnpm gen:media` skips that prefix.) The same procedural models, textures and lights drive the room planner. Nothing was photographed, downloaded, licensed or made by an image-generation service. The site must keep labelling these images as CGI. They are not photographs of real products or rooms.

Why this approach:

- Image generation was not used. HiggsField had a 0-credit balance, and Figma image generation is billed per call; both count as paid services, which the brief rules out.
- CC0 texture hosts (Poly Haven, ambientCG) are blocked by this environment's network policy, so no third-party PBR materials were added.

## Pipeline

```bash
pnpm build                      # the renderer loads the built site
```

```bash
pnpm gen:renders -- --preview   # quarter-area previews → renders-raw/preview/*.jpg (≈12 s each)
```

```bash
pnpm gen:renders                # finals → renders-raw/*.png + public/og-en.jpg, og-ar.jpg
```

```bash
pnpm gen:media                  # renders-raw/*.png → public/media/*.{avif,webp,jpg} + src/lib/media-manifest.json
```

- `--only name1,pack-*` limits either script to some shots, using a simple `*` wildcard.
- `renders-raw/` is git-ignored.
- `RENDER_PATH` sets the page that hosts the planner stage. Without it, the script uses `/en/planner/` if that page exists, otherwise `/en/`.

### Still-render mode (`render=1`)

Still-render mode is only active when `render=1`, so the interactive planner is unaffected:

- **Supersampling:** the page renders at `deviceScaleFactor: 2` and is downscaled to the target size with a Lanczos-3 filter (sharp). MSAA is turned off because supersampling already covers anti-aliasing.
- **Ambient occlusion:** a GTAO pass through `EffectComposer`, with a half-float target and `OutputPass` for tone mapping. The post-processing modules (`three/addons/postprocessing/*`) load by dynamic `import()` inside the already-lazy 3D chunk, and only in render mode. Because real AO replaces them, the painted contact-shadow decals and wall-base AO strips are hidden in this mode.
- **Depth of field:** `BokehPass` is used for the detail and macro shots. Focus is set to the camera-target distance.
- **Shadows:** 4096 px shadow maps with PCF soft radius. The shadow-only ceiling becomes a visible plaster ceiling.
- **Textures:** timber at 2048 px, fabric at 1024 px (2048 px for macros), floor at 2048 px, plaster at 1024 px.
- **Geometry:** upholstery is rendered at a slightly denser grid than in the planner.
- **Studio packshots (`studio=<item>`):** the room is replaced by a seamless cyclorama (a floor that sweeps into the wall, colour `#d6d1c9`).
  - Lighting: a soft key (elevation 48°, azimuth −40°), a fill and a rim light, all from the same recipe for every piece.
  - Framing: the camera is fitted automatically to each piece's bounding box. Yaw 30°, pitch 15°, 30° vertical FOV and an NDC margin of 0.84 are shared by all packshots; the rug alone uses pitch 58°.
- **Engine-only options** (`studio`, `tex`, `props=0` to hide table styling, `ao=0`) are passed by the script as `window.__sahnRender` before the page loads, because the planner store rewrites the URL to its own keys when it hydrates.

The script runs headless Chromium with SwiftShader software WebGL. The output depends somewhat on the Chromium and SwiftShader versions.

## Model and material changes (also visible in the live planner)

- **Upholstery:**
  - Cushions, arms, base and back frame are now `softBoxGeometry`: a rounded box on a dense non-uniform grid.
  - A C1-continuous crown on the sitting/leaning faces keeps the seam line fixed.
  - The sides bulge slightly, and a low-amplitude wobble breaks up the CAD-perfect surface.
  - Normals come from finite differences of the same surface function, so the rounded seams are smooth.
  - Box cushions have round-section piping on both seams, replacing the old flat slab "welt".
  - Planner detail is 8 cm per segment with 96×5 piping; renders use 6 cm and 160×6.
- **Woven fabrics:** generated per yarn, with a width wobble, slub, twist highlights, its own dye variation per yarn and dark gaps between yarns. The scale is resolution-independent, so 2048 px textures keep the same physical thread size.
- **Bouclé:** open curls lit from one side (a shadow stroke plus a lit stroke) rather than uniform rings.
- **Timber:**
  - Straight grain, drawn as gradual earlywood→latewood bands with a sharp boundary.
  - Ring spacing drifts, and each tile is split into three boards with their own tone.
  - Species traits:
    - pores: oak, smoked oak and ash; in ebonised ash the open pores read greyer
    - mineral streaks: walnut
    - ray flecks: oak
    - desaturation: oak
  - There are no concentric contour rings.
- **Oat & Ink rug:** fine pick-and-pick bands and abrash replace the blotchy accent patches.
- **Wall art:** a new original abstract painted from layered translucent washes, replacing the flat clip-art arch.
- **Evening window tone:** less saturated.
- **Wall cutaway:** walls between the camera and the room are now hidden with `visible = false` instead of a colour-masked material. This is needed so depth-based passes ignore them; the planner looks the same.

## Shot list

Render times are wall-clock times per still in this cloud container: 4 vCPU, SwiftShader, 2× supersampling, final resolution. All 21 stills took 1297 s, about 22 minutes, in one run. Majlis and Gallery were re-rendered afterwards with corrected cameras, at about 60 s each. Quarter-area previews took about 10–14 s each.

Encoding: AVIF q50 (4:4:4), WebP q72 and mozjpeg q76 progressive JPEG, resized with Lanczos-3. JPEG is only a fallback for browsers without AVIF or WebP support.

| Shot | Source | Render time | Widths | Files (AVIF+WebP+JPEG) | Setup |
|---|---|---|---|---|---|
| detail-sofa | 1800×1200 | 94.3 s | 480, 800, 1200, 1600, 1800 | 1372 KB | Riwaq cushions, piping and plinth, golden hour, 2048 px fabric, depth of field; (1.55, 0.72, −0.5) → (0.62, 0.42, −1.5), 34° |
| hero-living | 2400×1500 | 77.6 s | 480, 800, 1200, 1600, 2400 | 925 KB | Courtyard House, golden hour; camera (2.55, 1.12, 2.15) → (−0.55, 0.78, −0.95), 40° FOV |
| macro-fabric-chalk | 1600×1200 | 75.7 s | 480, 800, 1200, 1600 | 855 KB | Studio, middle seat cushion front edge, 2048 px fabric, depth of field; (0.3, 0.66, 1.0) → (0.04, 0.42, 0.44), 30°; key elevation 34° |
| macro-fabric-charcoal | 1600×1200 | 68.1 s | 480, 800, 1200, 1600 | 693 KB | Studio, middle seat cushion front edge, 2048 px fabric, depth of field; (0.3, 0.66, 1.0) → (0.04, 0.42, 0.44), 30°; key elevation 34° |
| macro-fabric-clay | 1600×1200 | 65.2 s | 480, 800, 1200, 1600 | 1218 KB | Studio, middle seat cushion front edge, 2048 px fabric, depth of field; (0.3, 0.66, 1.0) → (0.04, 0.42, 0.44), 30°; key elevation 34° |
| macro-fabric-olive | 1600×1200 | 72.6 s | 480, 800, 1200, 1600 | 1014 KB | Studio, middle seat cushion front edge, 2048 px fabric, depth of field; (0.3, 0.66, 1.0) → (0.04, 0.42, 0.44), 30°; key elevation 34° |
| macro-fabric-sand | 1600×1200 | 75 s | 480, 800, 1200, 1600 | 1395 KB | Studio, middle seat cushion front edge, 2048 px fabric, depth of field; (0.3, 0.66, 1.0) → (0.04, 0.42, 0.44), 30°; key elevation 34° |
| macro-wood-ash | 1600×1200 | 61.6 s | 480, 800, 1200, 1600 | 145 KB | Studio, Falaj top corner, props hidden, raking key (elevation 16°, azimuth 70°), depth of field; (0.98, 0.56, 0.72) → (0.42, 0.33, 0.2), 30° |
| macro-wood-oak | 1600×1200 | 56.2 s | 480, 800, 1200, 1600 | 254 KB | Studio, Falaj top corner, props hidden, raking key (elevation 16°, azimuth 70°), depth of field; (0.98, 0.56, 0.72) → (0.42, 0.33, 0.2), 30° |
| macro-wood-smoked | 1600×1200 | 57.6 s | 480, 800, 1200, 1600 | 212 KB | Studio, Falaj top corner, props hidden, raking key (elevation 16°, azimuth 70°), depth of field; (0.98, 0.56, 0.72) → (0.42, 0.33, 0.2), 30° |
| macro-wood-walnut | 1600×1200 | 59.2 s | 480, 800, 1200, 1600 | 182 KB | Studio, Falaj top corner, props hidden, raking key (elevation 16°, azimuth 70°), depth of field; (0.98, 0.56, 0.72) → (0.42, 0.33, 0.2), 30° |
| pack-chair | 1600×1600 | 48.2 s | 480, 800, 1200, 1600 | 344 KB | Studio packshot, auto-framed (yaw 30°, pitch 15°, 30° FOV) |
| pack-lamp | 1600×1600 | 42.7 s | 480, 800, 1200, 1600 | 130 KB | Studio packshot, auto-framed (yaw 30°, pitch 15°, 30° FOV) |
| pack-rug | 1600×1600 | 52.5 s | 480, 800, 1200, 1600 | 511 KB | Studio packshot, auto-framed (yaw 30°, pitch 58°, 30° FOV) |
| pack-sofa-2 | 1600×1600 | 49.7 s | 480, 800, 1200, 1600 | 242 KB | Studio packshot, auto-framed (yaw 30°, pitch 15°, 30° FOV) |
| pack-sofa-3 | 1600×1600 | 46.9 s | 480, 800, 1200, 1600 | 189 KB | Studio packshot, auto-framed (yaw 30°, pitch 15°, 30° FOV) |
| pack-sofa-corner | 1600×1600 | 45.9 s | 480, 800, 1200, 1600 | 173 KB | Studio packshot, auto-framed (yaw 30°, pitch 15°, 30° FOV) |
| pack-table | 1600×1600 | 45.2 s | 480, 800, 1200, 1600 | 154 KB | Studio packshot, auto-framed (yaw 30°, pitch 15°, 30° FOV) |
| room-courtyard-alt | 2100×1400 | 74.3 s | 480, 800, 1200, 1600, 2100 | 614 KB | Courtyard re-dressed (linen sand, walnut, rust rug), morning; (2.75, 1.25, 1.6) → (−1.5, 0.95, −0.25), 44° |
| room-gallery | 2100×1400 | 59.5 s | 480, 800, 1200, 1600, 2100 | 642 KB | Gallery Apartment, morning; (2.4, 1.4, 1.9) → (−0.5, 0.7, −0.8), 46° |
| room-majlis | 2100×1400 | 60.7 s | 480, 800, 1200, 1600, 2100 | 403 KB | Majlis Salon, evening; (0.9, 1.35, 2.5) → (−0.9, 0.6, −1.2), 42° |

Total public/media: 11.39 MB in 267 files.


`public/og-en.jpg` and `public/og-ar.jpg` (1200×630) are composed from `hero-living` using the self-hosted fonts.

## Honest quality assessment

These stills are clearly better than the earlier real-time captures, mainly in the soft cushions, the round piping, the per-yarn weave, the non-ringed timber, AO and the supersampled edges. **They still read as CGI, not as photographs.** Remaining weaknesses:

- **No global illumination.** Lighting is direct light plus hemisphere/environment plus screen-space AO, so there is no colour bleed or bounced light. Rooms look evenly lit and slightly flat, especially in the shadowed corners and on the ceiling. Golden-hour sun does not fall dramatically across the furniture in the hero.
- **Fabric:**
  - Weaves are procedural bump plus colour textures with no real fibre geometry or fuzz silhouette.
  - Bouclé reads as a fine granular texture rather than distinct loops.
  - At grazing angles (the top faces in the macros) the texture filters into flat colour.
  - Basket/clay and twill/olive show faint regularity at a distance.
- **Upholstery shape:** cushions now crown and bulge, but there are no wrinkles, seams under tension or sitting creases. Every module is the same idealised shape.
- **Timber:**
  - The box-projected UVs leave a visible seam where the rounded table corner bevel changes projection (see `macro-wood-*`).
  - The grain is convincing at a medium distance; at the very edge, the end grain is not modelled.
- **Rooms:**
  - The window "outside" is a flat bright panel, with no exterior view.
  - The floor oak is a straight-plank texture with visible tiling.
  - The ceiling is untextured plaster in shadow.
  - Styling props (vessels, books, branches) are simple.
- **Studio backdrop:** it renders slightly warm/peach after tone mapping. Packshot shadows are soft but come from a single key, so there is no large-softbox wrap.
- **Rug:** a flat box with a woven bump, with no pile depth or edge binding.
- **Reproducibility:** the output depends on the Chromium/SwiftShader version, and pixels may differ slightly between machines.

To move to photographic quality you would need a path tracer (e.g. Blender Cycles) with scanned or CC0 PBR fabric and timber materials, or real photography of manufactured pieces. Neither was available here. See `docs/IMAGE_BRIEFS.md` if the parent site adds one.

## Runtime impact on the live planner (measured with `pnpm measure`, SwiftShader, this container)

| | Before (baseline report) | After |
|---|---|---|
| Draw calls / triangles | 71 / ~30.4k | 115 / ~92.3k |
| First 3D frame on `/en/` | ~2.2 s | ~3.4 s |
| Initial JS, gzip | 159.3 KB | 160.1 KB (unchanged code path) |
| Deferred 3D JS, gzip | 148.7 KB in 1 chunk | 154.9 KB in 3 chunks; the post-processing chunk loads only with `render=1` |

The extra triangles and draw calls come from the shaped upholstery grids and the round piping meshes. The slower first frame under software GL comes from those meshes and from the per-yarn fabric generator. Neither has been measured on a real GPU or phone. If that budget matters, reduce the planner detail by raising the `density` default (8 cm → 12 cm) and lowering the piping segments in `src/three/models.ts`; the stills are unaffected.
