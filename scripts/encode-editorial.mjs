#!/usr/bin/env node
/**
 * Encodes the owner-supplied, AI-generated editorial concept images into responsive
 * web images. These are NOT renders of the site's 3D models; they are kept under
 * separate `editorial-*` keys so no CGI packshot, room render or fallback is replaced.
 *
 *   node scripts/encode-editorial.mjs [--from editorial-raw]
 *
 * Input: the five PNGs from the owner's SAHN_5_Images.zip, extracted unchanged into
 * editorial-raw/ (git-ignored; the PNGs are not published). Each file is checked
 * against the SHA-256 and pixel size recorded below and the run stops on any mismatch.
 * Output: public/media/editorial-<key>-<w>.{avif,webp,jpg}, plus manifest entries in
 * src/lib/media-manifest.json. Widths never exceed the native width (no enlargement);
 * a standard width within 10 % of the native width is skipped as a near-duplicate.
 * No crop is applied to the pixels: art direction is done in CSS (object-position).
 * Encoder settings match scripts/encode-media.mjs.
 *
 * `pnpm gen:renders` writes only renders-raw/ and public/og-*.jpg, and
 * `pnpm gen:media` skips any `editorial-*` name, so neither can overwrite these files.
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import sharp from "sharp";

const ROOT = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const fromArg = args.indexOf("--from");
const RAW = resolve(ROOT, fromArg >= 0 ? args[fromArg + 1] : "editorial-raw");
const OUT = resolve(ROOT, "public/media");
const MANIFEST = resolve(ROOT, "src/lib/media-manifest.json");
const WIDTHS = [480, 800, 1200, 1600];
const FORMATS = ["avif", "webp", "jpg"];

/** Provenance: owner-supplied ChatGPT image-generation outputs, reported generated 2026-11-30. */
export const SOURCES = [
  { file: "hero-living.png", key: "editorial-hero-living", width: 1586, height: 992, sha256: "3e323cb66ce26b1ca366174a739136f435b821346b1be878593939f287552dd5" },
  { file: "room-majlis.png", key: "editorial-room-majlis", width: 1536, height: 1024, sha256: "4f51b28ff8795c6db31186d0b693c9c858dfafd8e1c41e722f711218933f6e8b" },
  { file: "room-gallery.png", key: "editorial-room-gallery", width: 1536, height: 1024, sha256: "4c1e45fb85d33008c471bb8813864943baa0c34dfa2d03c0e25428770a27db24" },
  { file: "pack-sofa-3.png", key: "editorial-riwaq-lifestyle", width: 1254, height: 1254, sha256: "c74592bbd29930a62aafd7409acfd7a6fdfc512b169415f2bcb6303bf1c6fa73" },
  { file: "pack-chair.png", key: "editorial-sidra-lifestyle", width: 1254, height: 1254, sha256: "1bd3efde2a9b4fdf69620cee0d0012f1722332980c0ff03166e562cbbe2bed1e" },
];

// verify every source before writing anything
for (const s of SOURCES) {
  const path = resolve(RAW, s.file);
  const buf = readFileSync(path);
  const hash = createHash("sha256").update(buf).digest("hex");
  if (hash !== s.sha256) throw new Error(`${s.file}: SHA-256 ${hash} does not match the recorded ${s.sha256}`);
  const meta = await sharp(buf).metadata();
  if (meta.width !== s.width || meta.height !== s.height) throw new Error(`${s.file}: ${meta.width}×${meta.height}, expected ${s.width}×${s.height}`);
  s.buf = buf;
}

const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
let total = 0;
for (const s of SOURCES) {
  const widths = [...WIDTHS.filter((w) => w * 1.1 <= s.width), s.width];
  for (const old of readdirSync(OUT).filter((o) => o.startsWith(s.key + "-") && /^\d+\.(avif|webp|jpg)$/.test(o.slice(s.key.length + 1)))) rmSync(resolve(OUT, old));
  let bytes = 0;
  const report = [];
  for (const w of widths) {
    const img = () => sharp(s.buf).resize(w, null, { kernel: "lanczos3", withoutEnlargement: true });
    const outs = [
      [`${s.key}-${w}.avif`, img().avif({ quality: 50, effort: 6, chromaSubsampling: "4:4:4" })],
      [`${s.key}-${w}.webp`, img().webp({ quality: 72, effort: 6, smartSubsample: true })],
      [`${s.key}-${w}.jpg`, img().jpeg({ quality: 76, mozjpeg: true, progressive: true })],
    ];
    const sizes = [];
    for (const [file, pipe] of outs) {
      await pipe.toFile(resolve(OUT, file));
      const n = statSync(resolve(OUT, file)).size;
      bytes += n;
      sizes.push(`${file.split(".").pop()} ${(n / 1024).toFixed(0)}K`);
    }
    report.push(`  ${w}w: ${sizes.join(" · ")}`);
  }
  total += bytes;
  manifest[s.key] = { width: s.width, height: s.height, widths, formats: FORMATS };
  console.log(`✓ ${s.file} → ${s.key} ${s.width}×${s.height} → ${widths.join("/")} (${(bytes / 1024).toFixed(0)} KB)\n${report.join("\n")}`);
}

const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + "\n");
console.log(`Encoded ${(total / 1024 / 1024).toFixed(2)} MB of editorial derivatives.`);
