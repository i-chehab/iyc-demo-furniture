#!/usr/bin/env node
/**
 * Measures what a browser actually requests from the production export.
 *   pnpm build && pnpm measure
 * Splits JS into "initial" (loaded with 3D disabled via ?gl=0) and "deferred 3D"
 * (extra JS requested once the WebGL scene loads). Sizes are computed with
 * Node's zlib (gzip -9 and brotli q11) from the files on disk, i.e. what a
 * compressing static host would send. Timings use headless Chromium with
 * SwiftShader software WebGL on this machine — not representative of real devices.
 */
import { spawn } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";
import { chromium } from "@playwright/test";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = resolve(ROOT, "out");
const PORT = 4197;
const kb = (n) => (n / 1024).toFixed(1) + " KB";
const sizes = (file) => {
  const buf = readFileSync(file);
  return {
    raw: buf.length,
    gz: gzipSync(buf, { level: 9 }).length,
    br: brotliCompressSync(buf, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
  };
};
const sum = (list) => list.reduce((a, s) => ({ raw: a.raw + s.raw, gz: a.gz + s.gz, br: a.br + s.br }), { raw: 0, gz: 0, br: 0 });

const server = spawn(process.execPath, [resolve(ROOT, "scripts/serve.mjs"), "--port", String(PORT)], { cwd: ROOT, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((r) => server.stdout.on("data", (b) => String(b).includes("Serving") && r()));
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

async function collect(path) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  const urls = new Set();
  page.on("request", (r) => urls.add(new URL(r.url()).pathname));
  const t0 = Date.now();
  await page.goto(`http://localhost:${PORT}${path}`, { waitUntil: "load" });
  const tLoad = Date.now() - t0;
  await page.waitForFunction(() => !!document.documentElement.dataset.stage, null, { timeout: 90_000 });
  const tStage = Date.now() - t0;
  await page.waitForTimeout(500);
  const lcp = await page.evaluate(
    () =>
      new Promise((res) => {
        new PerformanceObserver((l) => {
          const e = l.getEntries();
          res(Math.round(e[e.length - 1].startTime));
        }).observe({ type: "largest-contentful-paint", buffered: true });
        setTimeout(() => res(null), 1000);
      }),
  );
  const info = await page.evaluate(() => window.__sahnScene?.info?.() ?? null);
  await page.close();
  return { urls, tLoad, tStage, lcp, info };
}

try {
  const flat = await collect("/en/planner/?gl=0");
  const full = await collect("/en/planner/");
  const js = (set) => [...set].filter((u) => u.endsWith(".js"));
  const initial = js(flat.urls);
  const deferred = js(full.urls).filter((u) => !initial.includes(u));
  const iS = sum(initial.map((u) => sizes(join(OUT, u))));
  const dS = sum(deferred.map((u) => sizes(join(OUT, u))));
  const css = [...flat.urls].filter((u) => u.endsWith(".css"));
  const cS = sum(css.map((u) => sizes(join(OUT, u))));
  const fonts = [...full.urls].filter((u) => u.endsWith(".woff2"));
  const fS = sum(fonts.map((u) => sizes(join(OUT, u))));
  const html = sizes(join(OUT, "en/planner/index.html"));

  console.log("== Transfer sizes (computed from out/) ==");
  console.log(`Initial JS (${initial.length} files):  raw ${kb(iS.raw)} · gzip ${kb(iS.gz)} · brotli ${kb(iS.br)}`);
  console.log(`Deferred 3D JS (${deferred.length} files): raw ${kb(dS.raw)} · gzip ${kb(dS.gz)} · brotli ${kb(dS.br)}`);
  for (const u of deferred) console.log(`   ${u}  gzip ${kb(sizes(join(OUT, u)).gz)}`);
  console.log(`CSS (${css.length}): gzip ${kb(cS.gz)} · HTML /en/planner/: raw ${kb(html.raw)} gzip ${kb(html.gz)}`);
  console.log(`Fonts requested on /en/planner/ (${fonts.length}): ${kb(fS.raw)} (woff2, already compressed)`);
  console.log("\n== Media in public/media (all formats and widths on disk) ==");
  let total = 0;
  const byExt = {};
  for (const f of readdirSync(resolve(ROOT, "public/media"))) {
    const n = statSync(resolve(ROOT, "public/media", f)).size;
    total += n;
    const ext = f.split(".").pop();
    byExt[ext] = (byExt[ext] ?? 0) + n;
  }
  console.log(`   total ${kb(total)} · ${Object.entries(byExt).map(([k, v]) => `${k} ${kb(v)}`).join(" · ")}`);

  console.log("\n== Page weight as requested by Chromium (images are pre-compressed; JS/CSS gzip -9) ==");
  for (const [label, path, vp] of [
    ["/en/ desktop 1366", "/en/", { width: 1366, height: 900 }],
    ["/en/ mobile 412", "/en/", { width: 412, height: 915, isMobile: true, dpr: 2.625 }],
    ["/en/collection/ desktop", "/en/collection/", { width: 1366, height: 900 }],
    ["/en/collection/riwaq-three-seat/ desktop", "/en/collection/riwaq-three-seat/", { width: 1366, height: 900 }],
  ]) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, deviceScaleFactor: vp.dpr ?? 1 });
    const page = await ctx.newPage();
    const urls = new Set();
    page.on("request", (r) => urls.add(new URL(r.url()).pathname));
    await page.goto(`http://localhost:${PORT}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    const list = [...urls].filter((u) => !u.endsWith("/"));
    const file = (u) => join(OUT, u);
    const img = list.filter((u) => /\.(avif|webp|jpg|png|svg)$/.test(u));
    const js2 = list.filter((u) => u.endsWith(".js"));
    const imgBytes = img.reduce((a, u) => a + statSync(file(u)).size, 0);
    const jsGz = js2.reduce((a, u) => a + sizes(file(u)).gz, 0);
    console.log(`   ${label}: initial view images ${img.length} files ${kb(imgBytes)} · JS ${js2.length} files gzip ${kb(jsGz)}`);
    for (const u of img) console.log(`      ${u} ${kb(statSync(file(u)).size)}`);
    await ctx.close();
  }
  console.log("\n== Models ==\n   No model files: all geometry is generated in code at runtime (0 KB downloaded).");
  console.log("\n== Timings (headless Chromium, SwiftShader software GL, this container) ==");
  console.log(`   /en/planner/?gl=0  load ${flat.tLoad} ms · fallback ready ${flat.tStage} ms · LCP ${flat.lcp ?? "n/a"} ms`);
  console.log(`   /en/planner/       load ${full.tLoad} ms · 3D first frame ${full.tStage} ms · LCP ${full.lcp ?? "n/a"} ms`);
  if (full.info) console.log(`   renderer: ${full.info.calls} draw calls · ${full.info.triangles} triangles · ${full.info.textures} textures · ${full.info.geometries} geometries`);
} finally {
  await browser.close();
  server.kill();
}
