#!/usr/bin/env node
/**
 * Renders the editorial CGI stills used on the site from the site's own
 * real-time three.js scene (software WebGL is fine), then composes the
 * Open Graph images. Reproducible: same code + same parameters = same stills.
 *
 *   pnpm build && pnpm gen:renders            # all stills
 *   pnpm gen:renders -- --only hero,detail    # subset
 *   pnpm gen:renders -- --preview             # quick half-size previews into renders-raw/
 *
 * Bounded: each still has a 90 s timeout; resolution is capped at 1600 px.
 */
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

const ROOT = resolve(import.meta.dirname, "..");
const PORT = 4199;
const args = process.argv.slice(2);
const preview = args.includes("--preview");
const onlyArg = args.indexOf("--only");
const only = onlyArg >= 0 ? args[onlyArg + 1].split(",") : null;
const OUT = resolve(ROOT, preview ? "renders-raw" : "public/renders");
mkdirSync(OUT, { recursive: true });

/** Camera positions are in metres in scene space (room centre = origin, back wall at -z). */
const STILLS = [
  {
    name: "hero-courtyard",
    q: "room=courtyard&light=golden",
    size: [1600, 1100],
    cam: { pos: [2.45, 1.42, 2.25], target: [-0.45, 0.62, -0.75], fov: 42 },
  },
  {
    name: "detail-sofa",
    q: "room=courtyard&light=golden",
    size: [1400, 900],
    cam: { pos: [1.72, 0.74, -0.42], target: [0.78, 0.44, -1.55], fov: 34 },
  },
  {
    name: "gallery",
    q: "room=gallery&light=morning",
    size: [1200, 860],
    cam: { pos: [-0.45, 1.55, 2.0], target: [1.0, 0.55, -1.05], fov: 46 },
  },
  {
    name: "majlis",
    q: "room=majlis&light=evening",
    size: [1200, 860],
    cam: { pos: [-2.9, 1.45, 2.3], target: [0.4, 0.55, -0.9], fov: 44 },
  },
  {
    name: "courtyard-window",
    q: "room=courtyard&light=morning&fabric=sand&wood=walnut&rug=rust",
    size: [1200, 860],
    cam: { pos: [2.7, 1.3, 1.55], target: [-1.5, 0.9, -0.25], fov: 44 },
  },
];

function startServer() {
  const child = spawn(process.execPath, [resolve(ROOT, "scripts/serve.mjs"), "--port", String(PORT)], { cwd: ROOT, stdio: ["ignore", "pipe", "inherit"] });
  return new Promise((res, rej) => {
    child.stdout.on("data", (b) => String(b).includes("Serving") && res(child));
    child.on("exit", (c) => rej(new Error("server exited " + c)));
  });
}

const kb = (f) => (statSync(f).size / 1024).toFixed(0) + " KB";

const server = await startServer();
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
try {
  for (const s of STILLS) {
    if (only && !only.includes(s.name)) continue;
    const t0 = Date.now();
    const [w, h] = preview ? s.size.map((v) => Math.round(v / 2)) : s.size;
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    page.setDefaultTimeout(90_000);
    await page.goto(`http://localhost:${PORT}/en/?${s.q}&render=1`, { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.dataset.renderReady === "1");
    await page.evaluate((cam) => {
      window.__sahnScene.lookFrom(cam.pos, cam.target, cam.fov);
    }, s.cam);
    await page.waitForTimeout(800);
    const file = resolve(OUT, `${s.name}.jpg`);
    await page.locator("[data-testid=stage]").screenshot({ path: file, type: "jpeg", quality: 84 });
    console.log(`✓ ${s.name} ${w}×${h} ${kb(file)} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    await page.close();
  }

  if (!preview && (!only || only.includes("og"))) {
    const hero = readFileSync(resolve(OUT, "hero-courtyard.jpg")).toString("base64");
    const fontCss = (pkg, file) => readFileSync(resolve(ROOT, "node_modules", pkg, "files", file)).toString("base64");
    const serif = fontCss("@fontsource/instrument-serif", "instrument-serif-latin-400-normal.woff2");
    const arabic = fontCss("@fontsource/ibm-plex-sans-arabic", "ibm-plex-sans-arabic-arabic-300-normal.woff2");
    const sans = fontCss("@fontsource-variable/manrope", "manrope-latin-wght-normal.woff2");
    for (const locale of ["en", "ar"]) {
      const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
      const title = locale === "en" ? "Rooms composed,<br/>not merely furnished." : "نؤلّف الغرفة،<br/>ولا نكتفي بتأثيثها.";
      const sub = locale === "en" ? "Sahn Atelier — real-time room configurator" : "أتيليه صحن — أداة تهيئة الغرف في الوقت الفعلي";
      const note = "IYC concept demo · fictional studio · CGI · عرض مفاهيمي من IYC";
      await page.setContent(`<!doctype html><html lang="${locale}" dir="${locale === "ar" ? "rtl" : "ltr"}"><head><style>
        @font-face{font-family:S;src:url(data:font/woff2;base64,${serif})}
        @font-face{font-family:A;src:url(data:font/woff2;base64,${arabic});font-weight:300}
        @font-face{font-family:M;src:url(data:font/woff2;base64,${sans});font-weight:200 800}
        body{margin:0;width:1200px;height:630px;display:grid;grid-template-columns:${locale === "ar" ? "1fr 520px" : "520px 1fr"};background:#eee7dc;color:#211b16;font-family:M,sans-serif}
        .t{padding:56px 48px;display:flex;flex-direction:column;justify-content:space-between}
        h1{font-family:${locale === "ar" ? "A" : "S"};font-weight:${locale === "ar" ? 300 : 400};font-size:${locale === "ar" ? 58 : 70}px;line-height:${locale === "ar" ? 1.3 : 0.98};margin:0}
        .b{font-size:20px;font-family:${locale === "ar" ? "A" : "M"}}
        .n{font-size:15px;color:#5a4e44;font-family:M,A,sans-serif}
        .m{display:flex;gap:12px;align-items:center;font-family:S;font-size:34px}
        .m i{display:inline-block;width:30px;height:30px;border:2px solid #211b16;border-radius:3px}
        img{width:100%;height:630px;object-fit:cover}
      </style></head><body><div class="t"><div class="m"><i></i>${locale === "ar" ? '<span style="font-family:A">صحن</span>' : "Sahn"}</div><div><h1>${title}</h1><p class="b">${sub}</p></div><div class="n">${note}</div></div><img src="data:image/jpeg;base64,${hero}"/></body></html>`);
      await page.waitForTimeout(300);
      const file = resolve(ROOT, "public", `og-${locale}.jpg`);
      await page.screenshot({ path: file, type: "jpeg", quality: 84 });
      console.log(`✓ og-${locale} 1200×630 ${kb(file)}`);
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.kill();
}
