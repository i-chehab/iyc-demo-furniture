#!/usr/bin/env node
/**
 * Encodes the rendered stills (renders-raw/*.png, from `pnpm gen:renders`) into
 * responsive web images and writes the manifest the site reads.
 *
 *   pnpm gen:media                 # every PNG in renders-raw/
 *   pnpm gen:media -- --only pack-*
 *
 * Output: public/media/<name>-<w>.{avif,webp,jpg} for each width in WIDTHS that is
 * smaller than the source, plus the source width capped at 2400 px.
 * Manifest: src/lib/media-manifest.json → { name: { width, height, widths, formats } }.
 * Raw PNGs stay out of git (renders-raw/ is ignored).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import sharp from "sharp";

const ROOT = resolve(import.meta.dirname, "..");
const RAW = resolve(ROOT, "renders-raw");
const OUT = resolve(ROOT, "public/media");
const MANIFEST = resolve(ROOT, "src/lib/media-manifest.json");
const WIDTHS = [480, 800, 1200, 1600, 2400];
const MAX = 2400;
const FORMATS = ["avif", "webp", "jpg"];

const args = process.argv.slice(2);
const onlyArg = args.indexOf("--only");
const only = onlyArg >= 0 ? args[onlyArg + 1].split(",").map((p) => new RegExp("^" + p.replace(/\*/g, ".*") + "$")) : null;

mkdirSync(OUT, { recursive: true });
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
const files = readdirSync(RAW).filter((f) => f.endsWith(".png"));
if (!files.length) {
  console.error("No renders-raw/*.png — run `pnpm gen:renders` first.");
  process.exit(1);
}

let total = 0;
for (const f of files.sort()) {
  const name = basename(f, ".png");
  if (only && !only.some((re) => re.test(name))) continue;
  // editorial-* keys are AI-generated concept images encoded by scripts/encode-editorial.mjs from
  // hash-checked owner originals; a render must never overwrite them
  if (name.startsWith("editorial-")) {
    console.warn(`! skipped ${f}: editorial-* names are reserved for scripts/encode-editorial.mjs`);
    continue;
  }
  const src = resolve(RAW, f);
  const meta = await sharp(src).metadata();
  const top = Math.min(meta.width, MAX);
  const widths = [...new Set([...WIDTHS.filter((w) => w < top), top])].sort((a, b) => a - b);
  // remove stale sizes of this image
  for (const old of readdirSync(OUT).filter((o) => o.startsWith(name + "-") && /^\d+\.(avif|webp|jpg)$/.test(o.slice(name.length + 1)))) rmSync(resolve(OUT, old));
  let bytes = 0;
  for (const w of widths) {
    const img = () => sharp(src).resize(w, null, { kernel: "lanczos3" });
    const outs = [
      [`${name}-${w}.avif`, img().avif({ quality: 50, effort: 6, chromaSubsampling: "4:4:4" })],
      [`${name}-${w}.webp`, img().webp({ quality: 72, effort: 6, smartSubsample: true })],
      [`${name}-${w}.jpg`, img().jpeg({ quality: 76, mozjpeg: true, progressive: true })],
    ];
    for (const [file, pipe] of outs) {
      await pipe.toFile(resolve(OUT, file));
      bytes += statSync(resolve(OUT, file)).size;
    }
  }
  total += bytes;
  manifest[name] = { width: top, height: Math.round((meta.height * top) / meta.width), widths, formats: FORMATS };
  console.log(`✓ ${name} ${meta.width}×${meta.height} → ${widths.join("/")} (${(bytes / 1024).toFixed(0)} KB)`);
}

const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + "\n");
const dirBytes = readdirSync(OUT).reduce((s, f) => s + statSync(resolve(OUT, f)).size, 0);
console.log(`Encoded ${(total / 1024 / 1024).toFixed(2)} MB this run; public/media total ${(dirBytes / 1024 / 1024).toFixed(2)} MB.`);
