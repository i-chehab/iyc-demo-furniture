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
const SHOTS = [
  { name: "01-desktop-en-hero", ctx: desktop, path: "/en/", scroll: null },
  { name: "02-desktop-en-configurator", ctx: desktop, path: "/en/", scroll: "#configurator", offset: 40 },
  { name: "03-desktop-ar-configurator-rtl", ctx: desktop, path: "/ar/?room=gallery", scroll: "#configurator", offset: 40, tab: "materials" },
  { name: "04-desktop-en-majlis-arrange", ctx: desktop, path: "/en/?room=majlis", scroll: "#configurator", offset: 40, tab: "arrange" },
  { name: "05-desktop-en-plan", ctx: desktop, path: "/en/?room=courtyard&sofa=corner", scroll: "#plan", offset: 0 },
  { name: "06-desktop-en-materials", ctx: desktop, path: "/en/", scroll: "#materials", offset: 0 },
  { name: "07-desktop-ar-collection", ctx: desktop, path: "/ar/", scroll: "#collection", offset: 0 },
  { name: "08-desktop-en-inquiry", ctx: desktop, path: "/en/?room=gallery&fabric=clay", scroll: "#inquiry", offset: 0 },
  { name: "09-mobile-en-configurator", ctx: devices["Pixel 7"], path: "/en/", scroll: "#configurator", offset: 0, tab: "arrange", scrollBy: 260 },
  { name: "10-mobile-ar-materials", ctx: devices["Pixel 7"], path: "/ar/?room=majlis", scroll: "#configurator", offset: 0, tab: "materials", scrollBy: 260 },
  { name: "11-mobile-320-ar-hero", ctx: { viewport: { width: 320, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, path: "/ar/", scroll: null },
  { name: "12-fallback-no-webgl-en", ctx: desktop, path: "/en/?gl=0&room=courtyard&light=evening", scroll: "#configurator", offset: 40, tab: "arrange" },
];

const server = spawn(process.execPath, [resolve(ROOT, "scripts/serve.mjs"), "--port", String(PORT)], { cwd: ROOT, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((r) => server.stdout.on("data", (b) => String(b).includes("Serving") && r()));
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
try {
  for (const s of SHOTS) {
    const ctx = await browser.newContext(s.ctx);
    const page = await ctx.newPage();
    await page.goto(`http://localhost:${PORT}${s.path}`, { waitUntil: "networkidle" });
    await page.waitForFunction(() => !!document.documentElement.dataset.stage, null, { timeout: 60_000 });
    if (s.tab) await page.click(`[data-testid=tab-${s.tab}]`);
    if (s.scroll) {
      await page.evaluate(
        ([sel, off]) => {
          const el = document.querySelector(sel);
          const header = 60;
          window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - header + off);
        },
        [s.scroll, s.offset ?? 0],
      );
    }
    if (s.scrollBy) await page.evaluate((y) => window.scrollBy(0, y), s.scrollBy);
    await page.waitForTimeout(2600);
    const file = resolve(OUT, `${s.name}.jpg`);
    await page.screenshot({ path: file, type: "jpeg", quality: 78 });
    console.log(`✓ ${s.name} ${(statSync(file).size / 1024).toFixed(0)} KB`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
