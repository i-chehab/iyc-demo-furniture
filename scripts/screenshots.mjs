#!/usr/bin/env node
/**
 * Captures representative screenshots of the production build into docs/screenshots/.
 *   pnpm build && pnpm gen:screens
 * Software WebGL (SwiftShader) — images show layout and rendering, not real-device performance.
 */
import { spawn } from "node:child_process";
import { mkdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, devices } from "@playwright/test";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = resolve(ROOT, "docs/screenshots");
const PORT = 4198;
mkdirSync(OUT, { recursive: true });

const desktop = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
const mobile = devices["Pixel 7"];
const SEED = {
  items: [
    { slug: "riwaq-three-seat", finish: { fabric: "sand", wood: "walnut" } },
    { slug: "sidra-lounge-chair", finish: { fabric: "chalk", wood: "oak" } },
    { slug: "wadi-flatweave-rug", finish: { rug: "rust" } },
  ],
  samples: [
    { kind: "fabric", id: "sand" },
    { kind: "wood", id: "walnut" },
    { kind: "fabric", id: "olive" },
  ],
  rooms: [{ query: "room=courtyard&fabric=sand&wood=walnut&rug=rust&light=morning&sofa=3&view=three&at=330.78.0_330.220.0_150.300.60_330.210.0_525.70.0", ref: "SAHN-COU-EXAMPL" }],
};
// stage: wait for the planner (3D or drawn fallback); scroll: selector or pixels
const SHOTS = [
  { name: "01-desktop-en-home-hero", ctx: desktop, path: "/en/" },
  { name: "02-desktop-en-home-collection", ctx: desktop, path: "/en/", scroll: "#col-title", offset: -40 },
  { name: "03-desktop-en-catalogue", ctx: desktop, path: "/en/collection/", scroll: 0 },
  { name: "04-desktop-en-product", ctx: desktop, path: "/en/collection/riwaq-three-seat/?fabric=sand&wood=walnut" },
  { name: "05-desktop-ar-product-rtl", ctx: desktop, path: "/ar/collection/sidra-lounge-chair/?fabric=olive" },
  { name: "06-desktop-en-planner", ctx: desktop, path: "/en/planner/", stage: true, scroll: "#configurator", offset: 120 },
  { name: "07-desktop-ar-planner-majlis-arrange", ctx: desktop, path: "/ar/planner/?room=majlis", stage: true, scroll: "#configurator", offset: 120, tab: "arrange" },
  { name: "08-desktop-en-materials", ctx: desktop, path: "/en/materials/", scroll: "#upholstery", offset: -20 },
  { name: "09-desktop-en-lookbook", ctx: desktop, path: "/en/lookbook/", scroll: "#room-majlis", offset: -20 },
  { name: "10-desktop-en-journal-article", ctx: desktop, path: "/en/journal/sizing-a-rug/" },
  { name: "11-desktop-ar-design-service", ctx: desktop, path: "/ar/design-service/" },
  { name: "12-desktop-en-shortlist", ctx: desktop, path: "/en/shortlist/", seed: true },
  { name: "13-mobile-en-home", ctx: mobile, path: "/en/" },
  { name: "14-mobile-ar-product", ctx: mobile, path: "/ar/collection/riwaq-corner/", scroll: 380 },
  { name: "15-mobile-320-ar-menu", ctx: { viewport: { width: 320, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, path: "/ar/collection/", menu: true },
  { name: "16-mobile-en-planner-arrange", ctx: mobile, path: "/en/planner/", stage: true, scroll: "#configurator", offset: 200, tab: "arrange" },
];

const server = spawn(process.execPath, [resolve(ROOT, "scripts/serve.mjs"), "--port", String(PORT)], { cwd: ROOT, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((r) => server.stdout.on("data", (b) => String(b).includes("Serving") && r()));
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
try {
  for (const s of SHOTS) {
    const ctx = await browser.newContext(s.ctx);
    if (s.seed) await ctx.addInitScript((v) => localStorage.setItem("sahn.shortlist.v1", JSON.stringify(v)), SEED);
    const page = await ctx.newPage();
    await page.goto(`http://localhost:${PORT}${s.path}`, { waitUntil: "networkidle" });
    if (s.stage) await page.waitForFunction(() => !!document.documentElement.dataset.stage, null, { timeout: 60_000 });
    if (s.tab) await page.click(`[data-testid=tab-${s.tab}]`);
    if (typeof s.scroll === "string") {
      await page.evaluate(
        ([sel, off]) => {
          const el = document.querySelector(sel);
          window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 60 + off);
        },
        [s.scroll, s.offset ?? 0],
      );
    } else if (typeof s.scroll === "number") {
      await page.evaluate((y) => window.scrollTo(0, y), s.scroll);
    }
    if (s.menu) await page.click("[data-testid=menu-button]");
    await page.waitForFunction(() => [...document.images].filter((i) => i.getBoundingClientRect().top < innerHeight && i.getBoundingClientRect().bottom > 0).every((i) => i.complete), null, { timeout: 30_000 });
    await page.waitForTimeout(s.stage ? 2600 : 700);
    const file = resolve(OUT, `${s.name}.jpg`);
    await page.screenshot({ path: file, type: "jpeg", quality: 78 });
    console.log(`✓ ${s.name} ${(statSync(file).size / 1024).toFixed(0)} KB`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
