#!/usr/bin/env node
/**
 * Review screenshots for the AI-generated editorial image integration.
 *   pnpm build && node scripts/screenshots-editorial.mjs
 * Writes only to docs/screenshots/image-integration/ (never the older docs/screenshots/*.jpg)
 * and refuses to overwrite an existing file unless --force is given.
 * Each shot waits until every image in the viewport has decoded. Headless Chromium with
 * SwiftShader software WebGL: layout and pixels, not real-device performance.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, devices } from "@playwright/test";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = resolve(ROOT, "docs/screenshots/image-integration");
const PORT = 4199;
const force = process.argv.includes("--force");
mkdirSync(OUT, { recursive: true });

const desktop = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
const wide = { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 };
const phone = devices["Pixel 7"];
const narrow = (width) => ({ viewport: { width, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });

const SHOTS = [
  { name: "01-desktop-en-home-hero", ctx: desktop, path: "/en/" },
  { name: "02-desktop-ar-home-hero", ctx: desktop, path: "/ar/" },
  { name: "03-desktop1920-en-home-hero", ctx: wide, path: "/en/" },
  { name: "04-pixel7-en-home-hero", ctx: phone, path: "/en/", full: true, clipH: 1300 },
  { name: "05-pixel7-ar-home-hero", ctx: phone, path: "/ar/", full: true, clipH: 1300 },
  { name: "06-w320-en-home-hero", ctx: narrow(320), path: "/en/", full: true, clipH: 1200 },
  { name: "07-w375-ar-home-hero", ctx: narrow(375), path: "/ar/", full: true, clipH: 1200 },
  { name: "08-desktop-en-lookbook-majlis-concept", ctx: desktop, path: "/en/lookbook/", scroll: '[data-testid="look-room-majlis"]', offset: -20 },
  { name: "09-desktop-ar-lookbook-gallery-concept", ctx: desktop, path: "/ar/lookbook/", scroll: '[data-testid="look-room-gallery"]', offset: -20 },
  { name: "10-pixel7-en-lookbook-majlis-concept", ctx: phone, path: "/en/lookbook/", scroll: '[data-testid="ai-editorial-room-majlis"]', offset: -120 },
  { name: "11-desktop-en-journal-rug-riwaq-concept", ctx: desktop, path: "/en/journal/sizing-a-rug/", scroll: '[data-testid="ai-editorial-riwaq-lifestyle"]', offset: -160 },
  { name: "12-desktop-ar-journal-materials-sidra-concept", ctx: desktop, path: "/ar/journal/living-with-natural-materials/", scroll: '[data-testid="ai-editorial-sidra-lifestyle"]', offset: -160 },
  { name: "13-pixel7-ar-journal-materials-sidra-concept", ctx: phone, path: "/ar/journal/living-with-natural-materials/", scroll: '[data-testid="ai-editorial-sidra-lifestyle"]', offset: -80 },
  { name: "14-desktop-en-product-riwaq-unchanged", ctx: desktop, path: "/en/collection/riwaq-three-seat/" },
  { name: "15-desktop-en-planner-unchanged", ctx: desktop, path: "/en/planner/", stage: true, scroll: "#configurator", offset: 120 },
  { name: "16-desktop-en-studio-disclosure", ctx: desktop, path: "/en/studio/", scroll: "h2", text: "What this site is", offset: -40 },
];

const server = spawn(process.execPath, [resolve(ROOT, "scripts/serve.mjs"), "--port", String(PORT)], { cwd: ROOT, stdio: ["ignore", "pipe", "inherit"] });
await new Promise((r) => server.stdout.on("data", (b) => String(b).includes("Serving") && r()));
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });

async function settleImages(page) {
  await page.waitForFunction(
    () =>
      [...document.images]
        .filter((i) => {
          const r = i.getBoundingClientRect();
          return r.bottom > 0 && r.top < innerHeight * 1.5 && r.width > 0;
        })
        .every((i) => i.complete && i.naturalWidth > 0),
    null,
    { timeout: 30_000 },
  );
  await page.evaluate(() => Promise.all([...document.images].filter((i) => i.complete && i.naturalWidth).map((i) => i.decode().catch(() => {}))));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

try {
  for (const s of SHOTS) {
    const file = resolve(OUT, `${s.name}.jpg`);
    if (existsSync(file) && !force) {
      console.log(`- ${s.name} exists, skipped (use --force to replace)`);
      continue;
    }
    const ctx = await browser.newContext({ ...s.ctx, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(`http://localhost:${PORT}${s.path}`, { waitUntil: "load" });
    if (s.stage) await page.waitForFunction(() => !!document.documentElement.dataset.stage, null, { timeout: 90_000 });
    if (s.scroll) {
      const loc = s.text ? page.locator(s.scroll, { hasText: s.text }).first() : page.locator(s.scroll).first();
      await loc.scrollIntoViewIfNeeded();
      await page.evaluate(([sel, text, off]) => {
        const el = [...document.querySelectorAll(sel)].find((e) => !text || e.textContent.includes(text));
        window.scrollTo(0, el.getBoundingClientRect().top + scrollY + off);
      }, [s.scroll, s.text ?? "", s.offset ?? 0]);
    }
    if (s.full) {
      // a phone hero stacks image, copy and label: capture the top of the page in one image
      await page.evaluate(async () => {
        for (const i of [...document.images].slice(0, 3)) i.scrollIntoView();
        scrollTo(0, 0);
      });
    }
    if (s.stage) await page.waitForTimeout(2500);
    await settleImages(page);
    const vp = page.viewportSize();
    await page.screenshot({ path: file, type: "jpeg", quality: 80, fullPage: !!s.full, clip: s.full ? { x: 0, y: 0, width: vp.width, height: s.clipH } : undefined });
    console.log(`✓ ${s.name} ${(statSync(file).size / 1024).toFixed(0)} KB`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
