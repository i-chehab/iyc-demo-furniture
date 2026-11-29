import { expect, test } from "@playwright/test";
import { openConfigurator, pick, state, tab, trackErrors } from "./helpers";

test.describe("fallback, a11y, layout and links", () => {
  test("no-WebGL fallback renders a drawn room with working controls", async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      // simulate a browser without WebGL
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (/webgl/i.test(type)) return null;
        return (orig as (...a: unknown[]) => RenderingContext | null).call(this, type, ...rest);
      } as typeof orig;
    });
    const errors = trackErrors(page);
    await openConfigurator(page);
    await expect(page.locator("html")).toHaveAttribute("data-stage", "fallback");
    await expect(page.getByTestId("fallback-svg")).toBeVisible();
    await expect(page.getByTestId("fallback-note")).toContainText("WebGL");
    await tab(page, "materials");
    await pick(page, "fabric-clay");
    expect((await state(page)).get("fabric")).toBe("clay");
    await page.locator('[data-testid=fallback-svg] [data-item=chair]').click();
    await tab(page, "arrange");
    await expect(page.getByTestId("item-chair")).toBeChecked();
    expect(errors).toEqual([]);
  });

  test("gl=0 URL flag forces the fallback and survives URL rewrites", async ({ page }) => {
    await openConfigurator(page, "/ar/?gl=0");
    await expect(page.getByTestId("fallback-note")).toBeVisible();
    await tab(page, "materials");
    await pick(page, "wood-ash");
    expect(page.url()).toContain("gl=0");
  });

  test("reduced motion: smooth scrolling off, view change still applies", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 860 } });
    const page = await ctx.newPage();
    await openConfigurator(page);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
    await page.locator("input[name=view][value=top]").check({ force: true });
    expect((await state(page)).get("view")).toBe("top");
    await ctx.close();
  });

  for (const locale of ["en", "ar"]) {
    test(`no horizontal overflow at 320px (${locale})`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });
      const page = await ctx.newPage();
      await openConfigurator(page, `/${locale}/`);
      for (const t of ["room", "materials", "arrange"] as const) {
        await tab(page, t);
        const w = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(w, `tab ${t}`).toBeLessThanOrEqual(320);
      }
      await ctx.close();
    });
  }

  test("3D canvas keeps vertical page scroll on touch (touch-action: pan-y)", async ({ page }) => {
    await openConfigurator(page);
    expect(await page.getByTestId("gl-canvas").evaluate((el) => getComputedStyle(el).touchAction)).toBe("pan-y");
  });

  test("every control has an accessible name", async ({ page }) => {
    await openConfigurator(page);
    const missing = await page.evaluate(() => {
      const bad: string[] = [];
      const nameOf = (el: Element) => {
        const aria = el.getAttribute("aria-label") || el.getAttribute("aria-labelledby");
        if (aria) return aria;
        const label = (el as HTMLInputElement).labels?.[0]?.textContent;
        return (label || el.textContent || "").trim();
      };
      document.querySelectorAll("button, a[href], input, [role=tab], [role=button]").forEach((el) => {
        if (!nameOf(el)) bad.push(el.outerHTML.slice(0, 120));
      });
      return bad;
    });
    expect(missing).toEqual([]);
    await expect(page.getByRole("tablist")).toBeVisible();
    await expect(page.getByRole("tab", { name: "Materials" })).toBeVisible();
  });

  test("metadata, language alternates and social preview", async ({ page, request }) => {
    for (const l of ["en", "ar"]) {
      await page.goto(`/${l}/`);
      await expect(page.locator("html")).toHaveAttribute("lang", l);
      await expect(page.locator('link[rel=alternate][hreflang=ar]')).toHaveCount(1);
      await expect(page.locator('link[rel=alternate][hreflang=en]')).toHaveCount(1);
      const og = await page.locator('meta[property="og:image"]').getAttribute("content");
      expect(og).toContain(`/og-${l}.jpg`);
      const res = await request.get(new URL(og!).pathname);
      expect(res.status()).toBe(200);
    }
    const root = await request.get("/");
    expect(root.status()).toBe(200);
  });

  test("links and images resolve; inquiry CTA goes to iyc.global", async ({ page, request }) => {
    const errors = trackErrors(page);
    await openConfigurator(page);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(800);
    const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")!));
    for (const h of new Set(hrefs)) {
      if (h.startsWith("#")) {
        expect(await page.locator(h).count(), h).toBeGreaterThan(0);
      } else if (h.startsWith("/")) {
        expect((await request.get(h)).status(), h).toBe(200);
      } else {
        expect(h).toBe("https://iyc.global/");
      }
    }
    const srcs = await page.$$eval("img", (is) => is.map((i) => i.getAttribute("src")!));
    expect(srcs.length).toBeGreaterThanOrEqual(5);
    for (const s of srcs) expect((await request.get(s)).status(), s).toBe(200);
    const cta = page.getByTestId("cta");
    await expect(cta).toHaveAttribute("href", "https://iyc.global/");
    await expect(cta).toHaveAttribute("target", "_blank");
    expect(errors).toEqual([]);
  });
});
