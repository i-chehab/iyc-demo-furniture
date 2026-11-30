import { expect, test, type Page } from "@playwright/test";
import { openConfigurator, state, switchLocale, trackErrors } from "./helpers";

const PAGES = ["", "collection/", "planner/", "materials/", "lookbook/", "design-service/", "studio/", "journal/", "shortlist/", "contact/"];
const PRODUCTS = [
  "riwaq-three-seat",
  "riwaq-two-seat",
  "riwaq-corner",
  "sidra-lounge-chair",
  "falaj-low-table",
  "wadi-flatweave-rug",
  "qamar-floor-lamp",
  "courtyard-living-set",
  "gallery-apartment-set",
  "majlis-corner-set",
];
const ARTICLES = ["sizing-a-rug", "living-with-natural-materials"];
const NAV = ["collection", "planner", "materials", "lookbook", "design-service", "journal", "studio"];

/** Scroll through the page so lazy images load, then assert every <img> decoded. */
async function assertImagesLoaded(page: Page) {
  await page.evaluate(async () => {
    // bring each image into view in turn so native lazy loading starts for all of them
    for (const img of [...document.images]) {
      img.scrollIntoView({ block: "center" });
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 30_000 });
  const broken = await page.$$eval("img", (is) => is.filter((i) => i.naturalWidth === 0).map((i) => i.currentSrc || i.src));
  expect(broken).toEqual([]);
}

async function expectPageBasics(page: Page, locale: string) {
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
  await expect(page.locator("h1")).toHaveCount(1);
  expect((await page.title()).length).toBeGreaterThan(5);
  await expect(page.locator('link[rel=canonical]')).toHaveCount(1);
  await expect(page.locator('link[rel=alternate][hreflang=en]')).toHaveCount(1);
  await expect(page.locator('link[rel=alternate][hreflang=ar]')).toHaveCount(1);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByTestId("disclosure")).toContainText("IYC concept demo");
}

test.describe("routes", () => {
  for (const locale of ["en", "ar"]) {
    test(`every page loads directly with metadata, one h1 and no errors (${locale})`, async ({ page }, info) => {
      test.skip(info.project.name === "mobile", "covered on desktop; mobile layout is checked separately");
      test.setTimeout(240_000);
      const errors = trackErrors(page);
      for (const p of PAGES) {
        const res = await page.goto(`/${locale}/${p}`);
        expect(res?.status(), p).toBe(200);
        await expectPageBasics(page, locale);
        const canonical = await page.locator("link[rel=canonical]").getAttribute("href");
        expect(new URL(canonical!).pathname).toBe(`/${locale}/${p}`);
        if (p !== "planner/") await assertImagesLoaded(page);
      }
      expect(errors).toEqual([]);
    });

    test(`every product and article page loads directly (${locale})`, async ({ page }, info) => {
      test.skip(info.project.name === "mobile", "covered on desktop");
      test.setTimeout(240_000);
      const errors = trackErrors(page);
      for (const slug of PRODUCTS) {
        const res = await page.goto(`/${locale}/collection/${slug}/`);
        expect(res?.status(), slug).toBe(200);
        await expectPageBasics(page, locale);
        await expect(page.locator(".crumbs [aria-current=page]")).toHaveText(await page.locator("h1").innerText());
        await assertImagesLoaded(page);
      }
      for (const slug of ARTICLES) {
        const res = await page.goto(`/${locale}/journal/${slug}/`);
        expect(res?.status(), slug).toBe(200);
        await expectPageBasics(page, locale);
        await assertImagesLoaded(page);
      }
      expect(errors).toEqual([]);
    });
  }

  test("unknown routes return the 404 page", async ({ request }) => {
    expect((await request.get("/en/collection/not-a-sofa/")).status()).toBe(404);
    expect((await request.get("/fr/")).status()).toBe(404);
  });

  test("every internal link on every page resolves; the only external link is iyc.global", async ({ page, request }, info) => {
    test.skip(info.project.name === "mobile", "link graph is identical on mobile");
    test.setTimeout(240_000);
    const seen = new Set<string>();
    for (const locale of ["en", "ar"]) {
      for (const p of [...PAGES, ...PRODUCTS.map((x) => `collection/${x}/`), ...ARTICLES.map((x) => `journal/${x}/`)]) {
        await page.goto(`/${locale}/${p}`);
        const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")!));
        for (const h of hrefs) {
          if (h.startsWith("#")) {
            expect(await page.locator(h).count(), `${p} → ${h}`).toBeGreaterThan(0);
            continue;
          }
          if (!h.startsWith("/")) {
            expect(h, `${p}`).toBe("https://iyc.global/");
            continue;
          }
          const path = h.split("#")[0];
          if (seen.has(path)) continue;
          seen.add(path);
          expect((await request.get(path)).status(), `${p} → ${h}`).toBe(200);
        }
      }
    }
    expect(seen.size).toBeGreaterThan(40);
  });
});

test.describe("navigation", () => {
  test("primary navigation reaches every section with an active state", async ({ page }) => {
    await page.goto("/en/");
    const mobile = !(await page.getByTestId("nav-collection").isVisible());
    for (const key of NAV) {
      if (mobile) {
        await page.getByTestId("menu-button").click();
        await expect(page.getByTestId("menu")).toBeVisible();
        await page.getByTestId("menu").locator(`a[href="/en/${key}/"]`).click();
      } else {
        await page.getByTestId(`nav-${key}`).click();
      }
      await page.waitForURL(new RegExp(`/en/${key}/$`));
      await expect(page.locator("h1")).toBeVisible();
      if (mobile) {
        await expect(page.getByTestId("menu")).toBeHidden();
        await page.getByTestId("menu-button").click();
        await expect(page.getByTestId("menu").locator(`a[href="/en/${key}/"]`)).toHaveAttribute("aria-current", "page");
        await page.keyboard.press("Escape");
        await expect(page.getByTestId("menu")).toBeHidden();
      } else {
        await expect(page.getByTestId(`nav-${key}`)).toHaveAttribute("aria-current", "page");
      }
    }
  });

  test("locale switch keeps the page and the query (product finish)", async ({ page }) => {
    await page.goto("/en/collection/sidra-lounge-chair/?fabric=olive&wood=walnut");
    await expect(page.getByTestId("finish-fabric-value")).toHaveText("Wool Olive");
    await switchLocale(page);
    await page.waitForURL(/\/ar\/collection\/sidra-lounge-chair\/\?fabric=olive&wood=walnut$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByTestId("finish-fabric-value")).toHaveText("صوف زيتوني");
    await expect(page.getByTestId("swatch-wood-walnut")).toBeChecked();
  });
});

test.describe("catalogue", () => {
  test("category and material filters, sorting, URL state and direct links", async ({ page }) => {
    await page.goto("/en/collection/");
    await expect(page.getByTestId("result-count")).toHaveText("10 pieces");
    await page.getByTestId("filter-category-seating").check({ force: true });
    await expect(page.getByTestId("result-count")).toHaveText("4 pieces");
    expect(page.url()).toContain("category=seating");
    for (const c of await page.getByTestId("results").locator("article").all()) await expect(c).toHaveAttribute("data-category", "seating");

    await page.getByTestId("filter-category-all").check({ force: true });
    await page.getByTestId("filter-material-woven").check({ force: true });
    await expect(page.getByTestId("result-count")).toHaveText("4 pieces");
    await page.getByTestId("clear-filters").click();
    await expect(page.getByTestId("result-count")).toHaveText("10 pieces");

    await page.getByTestId("sort").selectOption("width-asc");
    await expect(page.getByTestId("results").locator("article").first()).toHaveAttribute("data-testid", "card-qamar-floor-lamp");
    expect(page.url()).toContain("sort=width-asc");

    await page.goto("/en/collection/?category=lighting");
    await expect(page.getByTestId("result-count")).toHaveText("1 piece");
    await expect(page.getByTestId("card-qamar-floor-lamp")).toBeVisible();
    await expect(page.getByTestId("filter-category-lighting")).toBeChecked();
  });

  test("Arabic catalogue filters and sorts by Arabic names", async ({ page }) => {
    await page.goto("/ar/collection/?category=sets&sort=name");
    await expect(page.getByTestId("results").locator("article")).toHaveCount(3);
    const names = await page.getByTestId("results").locator(".pcard-title").allInnerTexts();
    expect([...names].sort((a, b) => new Intl.Collator("ar").compare(a, b))).toEqual(names);
  });

  test("product card → detail: finishes, close-ups, dimensions, planner deep link", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/en/collection/");
    await page.getByTestId("card-riwaq-corner").getByRole("link").click();
    await page.waitForURL(/\/en\/collection\/riwaq-corner\/$/);
    await expect(page.locator("h1")).toHaveText("Riwaq corner chaise");
    await expect(page.getByTestId("dims")).toContainText("284");
    await expect(page.getByText("Illustrative model dimensions").first()).toBeVisible();

    await page.getByTestId("swatch-fabric-clay").check({ force: true });
    await expect(page.getByTestId("finish-fabric-value")).toHaveText("Woven Clay");
    expect(page.url()).toContain("fabric=clay");
    await page.getByTestId("thumb-1").click();
    await expect(page.getByTestId("pdp-image")).toHaveAttribute("src", /macro-fabric-clay/);

    const plan = page.getByTestId("plan-link");
    await expect(plan).toHaveAttribute("href", /room=majlis/);
    await expect(plan).toHaveAttribute("href", /fabric=clay/);
    await expect(plan).toHaveAttribute("href", /sofa=corner/);
    await plan.click();
    await page.waitForURL(/\/en\/planner\//);
    await page.waitForFunction(() => !!document.documentElement.dataset.stage, null, { timeout: 60_000 });
    const s = await state(page);
    expect(s.get("room")).toBe("majlis");
    expect(s.get("fabric")).toBe("clay");
    expect(s.get("sofa")).toBe("corner");
    expect(errors).toEqual([]);
  });
});

test.describe("shortlist, samples and inquiry", () => {
  test("shortlist + sample bag persist locally and feed the inquiry brief", async ({ page }) => {
    await page.goto("/en/collection/falaj-low-table/");
    await expect(page.getByTestId("shortlist-count")).toHaveText("0");
    await page.getByTestId("swatch-wood-ash").check({ force: true });
    await page.getByTestId("add-shortlist").click();
    await expect(page.getByTestId("add-shortlist")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("shortlist-count")).toHaveText("1");
    await page.getByTestId("sample-wood").click();
    await expect(page.getByTestId("shortlist-count")).toHaveText("2");

    await page.goto("/en/materials/");
    await page.getByTestId("sample-fabric-sand").click();
    await expect(page.getByTestId("sample-status")).toContainText("2 of 6");

    await page.goto("/en/shortlist/");
    await expect(page.getByTestId("sl-item-falaj-low-table")).toContainText("Ebonised Ash");
    await expect(page.getByTestId("sl-sample-wood-ash")).toBeVisible();
    await expect(page.getByTestId("sl-sample-fabric-sand")).toBeVisible();

    await page.reload();
    await expect(page.getByTestId("shortlist-count")).toHaveText("3");

    await page.goto("/en/contact/");
    await page.getByTestId("brief-note").fill("Living room, about 5 × 4 m.");
    const brief = page.getByTestId("brief-preview");
    await expect(brief).toContainText("Falaj low table — Ebonised Ash");
    await expect(brief).toContainText("Linen Sand [LN-04]");
    await expect(brief).toContainText("Living room, about 5 × 4 m.");
    await expect(page.getByTestId("cta")).toHaveAttribute("href", "https://iyc.global/");
    await expect(page.locator("form")).toHaveCount(0);

    await page.goto("/en/shortlist/");
    await page.getByTestId("clear-shortlist").click();
    await expect(page.getByTestId("shortlist-count")).toHaveText("0");
  });

  test("the sample bag stops at six", async ({ page }) => {
    await page.goto("/en/materials/");
    for (const id of ["chalk", "sand", "olive", "clay", "charcoal"]) await page.getByTestId(`sample-fabric-${id}`).click();
    await page.getByTestId("sample-wood-oak").click();
    await page.getByTestId("sample-wood-walnut").click();
    await expect(page.getByTestId("sample-status")).toContainText("6 of 6");
    await expect(page.getByTestId("sample-wood-walnut")).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByRole("status").filter({ hasText: "six swatches" })).toBeVisible();
  });

  test("planner room saved to the shortlist reopens the same room", async ({ page }) => {
    await openConfigurator(page, "/en/planner/?room=gallery&fabric=sand&view=top");
    const expected = await page.getByTestId("state").textContent();
    await page.getByTestId("save-room").click();
    await expect(page.getByTestId("toast")).toContainText("Room saved");
    await expect(page.getByTestId("shortlist-count")).toHaveText("1");
    await page.goto("/en/shortlist/");
    await expect(page.getByTestId("sl-room")).toContainText("Gallery Apartment");
    await page.getByTestId("sl-room").getByRole("link").click();
    await page.waitForFunction(() => !!document.documentElement.dataset.stage, null, { timeout: 60_000 });
    expect(await page.getByTestId("state").textContent()).toBe(expected);
  });

  test("lookbook room opens in the planner as composed", async ({ page }) => {
    await page.goto("/en/lookbook/");
    await page.getByTestId("look-open-room-majlis").click();
    await page.waitForFunction(() => !!document.documentElement.dataset.stage, null, { timeout: 60_000 });
    expect((await state(page)).get("room")).toBe("majlis");
    await expect(page.getByTestId("planner-illustrative")).toContainText("Illustrative");
  });

  test("storage blocked: pages still render and the shortlist works for the session", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("blocked");
        },
      });
    });
    const errors = trackErrors(page);
    await page.goto("/en/collection/qamar-floor-lamp/");
    await page.getByTestId("add-shortlist").click();
    await expect(page.getByTestId("shortlist-count")).toHaveText("1");
    expect(errors).toEqual([]);
  });
});

test.describe("responsive", () => {
  for (const width of [320, 375, 412]) {
    for (const locale of ["en", "ar"]) {
      test(`no horizontal overflow on key pages at ${width}px (${locale})`, async ({ browser }, info) => {
        test.skip(info.project.name === "mobile", "explicit viewports below");
        test.setTimeout(180_000);
        const ctx = await browser.newContext({ viewport: { width, height: 760 }, hasTouch: true, isMobile: true });
        const page = await ctx.newPage();
        for (const p of ["", "collection/", "collection/riwaq-three-seat/", "materials/", "lookbook/", "design-service/", "journal/sizing-a-rug/", "shortlist/", "contact/", "studio/"]) {
          await page.goto(`/${locale}/${p}`);
          const w = await page.evaluate(() => document.documentElement.scrollWidth);
          expect(w, `${p}`).toBeLessThanOrEqual(width);
        }
        await page.goto(`/${locale}/`);
        await page.getByTestId("menu-button").click();
        await expect(page.getByTestId("menu")).toBeVisible();
        const box = await page.getByTestId("menu").boundingBox();
        expect(box!.width).toBeLessThanOrEqual(width);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        await ctx.close();
      });
    }
  }
});
