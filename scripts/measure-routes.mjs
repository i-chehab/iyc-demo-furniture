#!/usr/bin/env node
/**
 * Per-route transfer measurement for marketing pages (images, JS, CSS, fonts, HTML).
 *   pnpm build && node scripts/measure-routes.mjs [--json out.json]
 *
 * Serves ./out with scripts/serve.mjs (no compression), loads each route in headless
 * Chromium on a desktop (1366×900, DPR 1) and a phone profile (Pixel 7: 412 px, DPR 2.625),
 * and sums the uncompressed response bodies by type:
 *   - "initial": after the load event plus 1.5 s idle, without scrolling
 *   - "scrolled": after scrolling every <img> into view and waiting for decode
 * Also records which image URL each <img> ended up using (currentSrc), whether any
 * three.js / WebGL chunk was requested, and any request to a non-local host.
 * Numbers come from this machine and this static server; they are comparable
 * run-to-run, not a model of real networks or CDNs.
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, devices } from "@playwright/test";

const ROOT = resolve(import.meta.dirname, "..");
const PORT = 4198;
const ROUTES = ["/en/", "/ar/", "/en/lookbook/", "/ar/lookbook/", "/en/journal/sizing-a-rug/", "/en/journal/living-with-natural-materials/", "/ar/journal/living-with-natural-materials/", "/en/collection/riwaq-three-seat/", "/en/collection/sidra-lounge-chair/"];
const PROFILES = {
  desktop: { viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 },
  mobile: { ...devices["Pixel 7"] },
};
const jsonArg = process.argv.indexOf("--json");

const kind = (u, ct = "") => {
  const p = new URL(u).pathname;
  if (/\.(avif|webp|jpe?g|png|svg)$/.test(p) || ct.startsWith("image/")) return "img";
  if (p.endsWith(".js")) return "js";
  if (p.endsWith(".css")) return "css";
  if (p.endsWith(".woff2")) return "font";
  if (ct.includes("html") || p.endsWith("/") || p.endsWith(".html")) return "html";
  return "other";
};

const server = spawn(process.execPath, [resolve(ROOT, "scripts/serve.mjs"), "--port", String(PORT)], { cwd: ROOT, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((r) => server.stdout.on("data", (b) => String(b).includes("Serving") && r()));
const browser = await chromium.launch();
const results = [];

async function measure(route, profileName) {
  const ctx = await browser.newContext(PROFILES[profileName]);
  const page = await ctx.newPage();
  const seen = [];
  const foreign = [];
  page.on("request", (r) => {
    const h = new URL(r.url()).hostname;
    if (!["localhost", "127.0.0.1"].includes(h) && !r.url().startsWith("data:")) foreign.push(r.url());
  });
  page.on("requestfinished", async (r) => {
    const res = await r.response();
    if (!res) return;
    let bytes = 0;
    try {
      bytes = (await res.body()).length;
    } catch {
      /* body unavailable (redirect) */
    }
    seen.push({ url: r.url(), type: kind(r.url(), res.headers()["content-type"]), bytes });
  });
  const total = () => seen.reduce((a, x) => ((a[x.type] = (a[x.type] || 0) + x.bytes), (a.all = (a.all || 0) + x.bytes), a), {});
  await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const initial = { ...total(), imgFiles: seen.filter((x) => x.type === "img").map((x) => new URL(x.url).pathname) };
  const lcp = await page.evaluate(
    () =>
      new Promise((res) => {
        new PerformanceObserver((l) => {
          const e = l.getEntries().at(-1);
          res({ ms: Math.round(e.startTime), url: e.url ? new URL(e.url).pathname : e.element?.tagName ?? null });
        }).observe({ type: "largest-contentful-paint", buffered: true });
        setTimeout(() => res(null), 1000);
      }),
  );
  await page.evaluate(async () => {
    for (const img of [...document.images]) {
      img.scrollIntoView({ block: "center" });
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 30_000 });
  await page.waitForTimeout(800);
  const imgs = await page.$$eval("img", (is) => is.map((i) => ({ src: new URL(i.currentSrc || i.src).pathname, natural: i.naturalWidth, css: Math.round(i.getBoundingClientRect().width) })));
  const scrolled = total();
  const three = seen.some((x) => x.type === "js" && /three|WebGL/i.test(x.url));
  await ctx.close();
  return { route, profile: profileName, initial, scrolled, lcp, imgs, three, foreign };
}

const kb = (n = 0) => (n / 1024).toFixed(0).padStart(5) + " KB";
try {
  for (const route of ROUTES)
    for (const p of Object.keys(PROFILES)) {
      const r = await measure(route, p);
      results.push(r);
      console.log(
        `${p.padEnd(7)} ${route.padEnd(44)} initial: img ${kb(r.initial.img)} js ${kb(r.initial.js)} all ${kb(r.initial.all)} | scrolled: img ${kb(r.scrolled.img)} all ${kb(r.scrolled.all)} | LCP ${r.lcp?.ms ?? "?"} ms ${r.lcp?.url ?? ""}${r.three ? " | 3D JS!" : ""}${r.foreign.length ? ` | REMOTE ${r.foreign.length}` : ""}`,
      );
    }
  if (jsonArg >= 0) writeFileSync(process.argv[jsonArg + 1], JSON.stringify(results, null, 2));
} finally {
  await browser.close();
  server.kill();
}
