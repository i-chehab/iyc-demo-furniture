import { expect, test, type Page } from "@playwright/test";
import manifest from "../src/lib/media-manifest.json";
import { trackErrors } from "./helpers";

/**
 * AI-generated editorial concept images (editorial-* media keys): placement, labelling,
 * decode, responsive selection, and that the CGI renders and product packshots they sit
 * beside are unchanged.
 */
type Entry = { width: number; height: number; widths: number[]; formats: string[] };
const MEDIA = manifest as Record<string, Entry>;
const EDITORIAL = Object.keys(MEDIA).filter((k) => k.startsWith("editorial-"));
const LABEL = { en: "AI concept", ar: "تصوّر بالذكاء الاصطناعي" } as const;
const PAGES: Record<string, string[]> = {
  "": ["editorial-hero-living"],
  "lookbook/": ["editorial-room-majlis", "editorial-room-gallery"],
  "journal/sizing-a-rug/": ["editorial-riwaq-lifestyle"],
  "journal/living-with-natural-materials/": ["editorial-sidra-lifestyle"],
};

/** Bring one image into view, wait for it, and return what the browser chose. */
async function loadImage(page: Page, selector: string) {
  const img = page.locator(selector).first();
  await img.scrollIntoViewIfNeeded();
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 20_000 }).toBe(true);
  return img.evaluate(async (i: HTMLImageElement) => {
    await i.decode();
    const url = new URL(i.currentSrc).pathname;
    const m = url.match(/-(\d+)\.(avif|webp|jpg)$/)!;
    const r = i.getBoundingClientRect();
    return { url, w: Number(m[1]), fmt: m[2], natural: i.naturalWidth, cssW: r.width, cssH: r.height, dpr: devicePixelRatio, loading: i.loading, fetchPriority: i.getAttribute("fetchpriority"), alt: i.alt, attrW: i.getAttribute("width"), attrH: i.getAttribute("height"), transform: getComputedStyle(i).transform };
  });
}

test.describe("editorial images", () => {
  test("manifest: every editorial derivative exists, none exceeds its native width", async ({ request }) => {
    expect(EDITORIAL.sort()).toEqual(["editorial-hero-living", "editorial-riwaq-lifestyle", "editorial-room-gallery", "editorial-room-majlis", "editorial-sidra-lifestyle"]);
    const native: Record<string, [number, number]> = { "editorial-hero-living": [1586, 992], "editorial-room-majlis": [1536, 1024], "editorial-room-gallery": [1536, 1024], "editorial-riwaq-lifestyle": [1254, 1254], "editorial-sidra-lifestyle": [1254, 1254] };
    for (const k of EDITORIAL) {
      const m = MEDIA[k];
      expect([m.width, m.height], k).toEqual(native[k]);
      expect(Math.max(...m.widths), k).toBe(native[k][0]);
      for (const w of m.widths)
        for (const f of m.formats) {
          const r = await request.get(`/media/${k}-${w}.${f}`);
          expect(r.status(), `${k}-${w}.${f}`).toBe(200);
        }
    }
    // the CGI keys the editorial images sit beside are still present and unchanged in size
    for (const k of ["hero-living", "room-majlis", "room-gallery", "pack-sofa-3", "pack-chair"]) expect(MEDIA[k], k).toBeTruthy();
    expect(MEDIA["hero-living"].width).toBe(2400);
  });

  for (const locale of ["en", "ar"] as const) {
    test(`home hero is the labelled AI concept, eager, decoded and not mirrored (${locale})`, async ({ page }) => {
      const errors = trackErrors(page);
      const foreign: string[] = [];
      page.on("request", (r) => !/^(http:\/\/localhost|data:)/.test(r.url()) && foreign.push(r.url()));
      await page.goto(`/${locale}/`);
      const h = await loadImage(page, '[data-testid="hero-image"]');
      expect(h.url).toMatch(/^\/media\/editorial-hero-living-\d+\.avif$/);
      expect(h.loading).toBe("eager");
      expect(h.fetchPriority).toBe("high");
      expect([h.attrW, h.attrH]).toEqual(["1586", "992"]);
      expect(h.alt.length).toBeGreaterThan(40);
      expect(h.alt).toMatch(locale === "ar" ? /[؀-ۿ]/ : /^[A-Za-z]/);
      expect(h.transform === "none" || !h.transform.startsWith("matrix(-")).toBe(true);
      expect(h.w).toBeLessThanOrEqual(1586);
      const note = page.getByTestId("hero-note");
      await expect(note).toBeVisible();
      await expect(note.locator(".tag-ai")).toHaveText(LABEL[locale]);
      await expect(note).not.toContainText("CGI");
      // only the hero loads eagerly on the home page
      const eager = await page.$$eval("img", (is) => is.filter((i) => i.loading === "eager").map((i) => i.dataset.testid ?? i.currentSrc));
      expect(eager).toEqual(["hero-image"]);
      expect(await page.locator('link[rel="preload"][as="image"]').count()).toBe(0);
      expect(await page.locator("canvas").count()).toBe(0);
      expect(foreign).toEqual([]);
      expect(errors).toEqual([]);
    });

    test(`every editorial image is decoded and labelled as AI, every CGI figure stays CGI (${locale})`, async ({ page }) => {
      const errors = trackErrors(page);
      const foreign: string[] = [];
      page.on("request", (r) => !/^(http:\/\/localhost|data:)/.test(r.url()) && foreign.push(r.url()));
      for (const [path, keys] of Object.entries(PAGES)) {
        await page.goto(`/${locale}/${path}`);
        for (const k of keys) {
          const sel = k === "editorial-hero-living" ? '[data-testid="hero-image"]' : `[data-testid="ai-${k}"]`;
          const r = await loadImage(page, sel);
          expect(r.url, path).toContain(`/media/${k}-`);
          expect(r.natural).toBeGreaterThan(0);
          expect(r.w).toBeLessThanOrEqual(MEDIA[k].width);
          if (k !== "editorial-hero-living") {
            expect(r.loading).toBe("lazy");
            const fig = page.locator(`figure[data-provenance="ai-concept"]:has([data-testid="ai-${k}"])`);
            await expect(fig.locator(".tag-ai")).toHaveText(LABEL[locale]);
            await expect(fig.locator("figcaption")).not.toContainText("CGI");
            // rendered aspect ratio matches the source: no stretching
            expect(Math.abs(r.cssW / r.cssH - MEDIA[k].width / MEDIA[k].height)).toBeLessThan(0.02);
          }
        }
        // no editorial image anywhere without an AI label in its figure or hero
        const unlabelled = await page.$$eval("img", (is) =>
          is.filter((i) => /\/media\/editorial-/.test(i.getAttribute("src") ?? "") && !i.closest("figure, .home-hero")?.querySelector(".tag-ai")).map((i) => i.src),
        );
        expect(unlabelled, path).toEqual([]);
        // and no CGI figure carries the AI label or an editorial image
        const mixed = await page.$$eval("figure.cgi-fig", (fs) => fs.filter((f) => f.querySelector(".tag-ai") || /editorial-/.test(f.querySelector("img")?.getAttribute("src") ?? "")).length);
        expect(mixed, path).toBe(0);
      }
      expect(foreign).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test("lookbook keeps the CGI rooms and planner links; concept images only for Majlis and Gallery", async ({ page }) => {
    await page.goto("/en/lookbook/");
    for (const [id, query] of [
      ["hero-living", "room=courtyard"],
      ["room-courtyard-alt", "room=courtyard&fabric=sand"],
      ["room-gallery", "room=gallery"],
      ["room-majlis", "room=majlis"],
    ]) {
      const look = page.getByTestId(`look-${id}`);
      await expect(look.locator("figure.cgi-fig img")).toHaveAttribute("src", new RegExp(`/media/${id}-\\d+\\.jpg$`));
      await expect(look.locator("figure.cgi-fig .tag")).toHaveText("CGI");
      await expect(page.getByTestId(`look-open-${id}`)).toHaveAttribute("href", new RegExp(`\\?${query.replace(/\?/g, "\\?")}`));
      await expect(look.locator('figure[data-provenance="ai-concept"]')).toHaveCount(id === "room-gallery" || id === "room-majlis" ? 1 : 0);
    }
    await expect(page.getByTestId("look-room-majlis").locator('[data-testid="ai-editorial-room-majlis"]')).toHaveCount(1);
    await expect(page.getByTestId("look-room-gallery").locator('[data-testid="ai-editorial-room-gallery"]')).toHaveCount(1);
  });

  test("product pages keep the exact CGI packshots; no editorial image on product pages", async ({ page }) => {
    for (const [slug, pack] of [
      ["riwaq-three-seat", "pack-sofa-3"],
      ["sidra-lounge-chair", "pack-chair"],
    ]) {
      await page.goto(`/en/collection/${slug}/`);
      await expect(page.getByTestId("pdp-image")).toHaveAttribute("src", new RegExp(`/media/${pack}-`));
      await expect(page.locator(".pdp-main .tag")).toHaveText("CGI");
      expect(await page.$$eval("img", (is) => is.filter((i) => (i.getAttribute("src") ?? "").includes("editorial-")).length)).toBe(0);
      // the room thumbnail is still the CGI composition used by the planner
      await expect(page.locator(".thumbs img").last()).toHaveAttribute("src", /\/media\/hero-living-/);
    }
  });

  test("phone picks a reduced hero file, not the full-resolution one", async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "phone profile only");
    await page.goto("/en/");
    const h = await loadImage(page, '[data-testid="hero-image"]');
    expect(h.w).toBeLessThan(1586);
    expect(h.w).toBeGreaterThanOrEqual(Math.min(800, Math.ceil(h.cssW * h.dpr)));
  });

  test("home hero causes no layout shift", async ({ page }) => {
    await page.goto("/en/");
    await loadImage(page, '[data-testid="hero-image"]');
    const cls = await page.evaluate(
      () =>
        new Promise<number>((res) => {
          let v = 0;
          new PerformanceObserver((l) => {
            for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) v += e.value;
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => res(v), 800);
        }),
    );
    expect(cls).toBeLessThan(0.05);
  });

  for (const width of [320, 375, 412]) {
    test(`hero and AI labels fit at ${width}px in both languages`, async ({ page }, info) => {
      test.skip(info.project.name !== "desktop", "explicit widths are set on the desktop project");
      await page.setViewportSize({ width, height: 800 });
      for (const locale of ["en", "ar"] as const) {
        for (const path of ["", "lookbook/", "journal/sizing-a-rug/"]) {
          await page.goto(`/${locale}/${path}`);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          expect(overflow, `${locale}/${path}`).toBeLessThanOrEqual(0);
          for (const tag of await page.locator(".tag-ai").all()) {
            await tag.scrollIntoViewIfNeeded();
            const box = (await tag.boundingBox())!;
            expect(box.x, `${locale}/${path} label inside viewport`).toBeGreaterThanOrEqual(0);
            expect(box.x + box.width).toBeLessThanOrEqual(width + 0.5);
          }
        }
        await page.goto(`/${locale}/`);
        const h = await loadImage(page, '[data-testid="hero-image"]');
        expect(h.cssW).toBeGreaterThanOrEqual(width - 1);
        expect(h.cssH).toBeGreaterThan(200);
        await expect(page.getByTestId("hero-note")).toBeVisible();
        await expect(page.locator("#page-title")).toBeVisible();
      }
    });
  }
});
