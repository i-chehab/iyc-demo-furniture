import { expect, test } from "@playwright/test";
import { openConfigurator, pick, positions, state, switchLocale, tab, trackErrors } from "./helpers";

const PRESETS = ["courtyard", "gallery", "majlis"];
const FABRICS = ["chalk", "sand", "olive", "clay", "charcoal"];
const WOODS = ["oak", "smoked", "walnut", "ash"];
const RUGS = ["oat", "rust", "sage"];
const LIGHTS = ["morning", "golden", "evening"];
const LAYOUTS = ["2", "3", "corner"];
const ROOM = { courtyard: [620, 480], gallery: [540, 420], majlis: [680, 520] } as const;

test.describe("configurator", () => {
  test("loads 3D stage with disclosure and no console errors", async ({ page }) => {
    const errors = trackErrors(page);
    await openConfigurator(page);
    await expect(page.locator("html")).toHaveAttribute("data-stage", "3d");
    await expect(page.getByTestId("disclosure")).toContainText("IYC concept demo");
    await expect(page.getByTestId("disclosure")).toContainText("عرض مفاهيمي من IYC");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });

  test("every preset applies its room and defaults", async ({ page }) => {
    const errors = trackErrors(page);
    await openConfigurator(page);
    for (const p of PRESETS) {
      await pick(page, `preset-${p}`);
      expect((await state(page)).get("room")).toBe(p);
      await expect(page.getByTestId("summary")).toContainText(String(ROOM[p as keyof typeof ROOM][0]));
    }
    expect(errors).toEqual([]);
  });

  test("every fabric, timber, rug, light and sofa layout is selectable", async ({ page }) => {
    const errors = trackErrors(page);
    await openConfigurator(page);
    await tab(page, "materials");
    for (const f of FABRICS) {
      await pick(page, `fabric-${f}`);
      expect((await state(page)).get("fabric")).toBe(f);
    }
    for (const w of WOODS) {
      await pick(page, `wood-${w}`);
      expect((await state(page)).get("wood")).toBe(w);
    }
    for (const r of RUGS) {
      await pick(page, `rug-${r}`);
      expect((await state(page)).get("rug")).toBe(r);
    }
    for (const l of LIGHTS) {
      await pick(page, `light-${l}`);
      expect((await state(page)).get("light")).toBe(l);
    }
    await tab(page, "room");
    for (const l of LAYOUTS) {
      await pick(page, `layout-${l}`);
      expect((await state(page)).get("sofa")).toBe(l);
    }
    // the inquiry summary reflects the last choices
    await expect(page.getByTestId("summary")).toContainText("Evening lamp");
    await expect(page.getByTestId("summary")).toContainText("Sage Stripe");
    expect(errors).toEqual([]);
  });

  test("camera views switch and change the rendered image", async ({ page }) => {
    await openConfigurator(page);
    const canvas = page.getByTestId("gl-canvas");
    await canvas.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const shots: Buffer[] = [];
    for (const v of ["three", "lounge", "window", "top"]) {
      await page.locator(`input[name=view][value=${v}]`).check({ force: true });
      await page.waitForTimeout(1300);
      expect((await state(page)).get("view")).toBe(v);
      shots.push(await canvas.screenshot());
    }
    for (let i = 1; i < shots.length; i++) expect(shots[i].equals(shots[i - 1])).toBe(false);
  });

  test("repositioning is bounded by the walls", async ({ page }) => {
    await openConfigurator(page);
    await tab(page, "arrange");
    await pick(page, "item-sofa");
    await page.getByTestId("step-large").check({ force: true });
    for (let i = 0; i < 12; i++) await page.getByTestId("move-left").click();
    let p = await positions(page);
    // sofa 3-seat is 284 wide: centre clamps at 142 + 2 cm gap
    expect(p.sofa[0]).toBe(144);
    await expect(page.getByTestId("live")).toContainText("can't move further");
    for (let i = 0; i < 12; i++) await page.getByTestId("move-back").click();
    p = await positions(page);
    expect(p.sofa[1]).toBe(48 + 2);
    // rotate the chair next to a wall: rotation re-clamps so it stays inside
    await pick(page, "item-chair");
    for (let i = 0; i < 12; i++) await page.getByTestId("move-forward").click();
    for (let i = 0; i < 3; i++) await page.getByTestId("rotate-cw").click();
    p = await positions(page);
    const [x, z, r] = p.chair;
    const a = (r * Math.PI) / 180;
    const hz = (Math.abs(Math.sin(a)) * 76 + Math.abs(Math.cos(a)) * 82) / 2;
    const hx = (Math.abs(Math.cos(a)) * 76 + Math.abs(Math.sin(a)) * 82) / 2;
    expect(z + hz).toBeLessThanOrEqual(480);
    expect(x - hx).toBeGreaterThanOrEqual(0);
    expect(x + hx).toBeLessThanOrEqual(620);
  });

  test("keyboard: plan pieces move with arrow keys and rotate with R", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "hardware keyboard path covered on desktop");
    await openConfigurator(page);
    await tab(page, "arrange");
    const table = page.locator('[data-testid=plan-mini] [data-item=table]');
    await table.focus();
    const before = (await positions(page)).table;
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Shift+ArrowDown");
    await page.keyboard.press("r");
    const after = (await positions(page)).table;
    expect(after[0]).toBe(before[0] + 10);
    expect(after[1]).toBe(before[1] + 50);
    expect(after[2]).toBe((before[2] + 15) % 360);
    await expect(page.getByTestId("live")).toContainText("Falaj table");
  });

  test("keyboard: tabs follow the ARIA tabs pattern", async ({ page, isMobile }) => {
    test.skip(!!isMobile, "desktop keyboard");
    await openConfigurator(page);
    await page.getByTestId("tab-room").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("tab-materials")).toBeFocused();
    await expect(page.getByTestId("tab-materials")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("End");
    await expect(page.getByTestId("tab-arrange")).toHaveAttribute("aria-selected", "true");
  });

  test("drag in plan moves a piece and stops at the wall", async ({ page }) => {
    await openConfigurator(page);
    await tab(page, "arrange");
    const lamp = page.locator('[data-testid=plan-mini] [data-item=lamp]');
    await lamp.scrollIntoViewIfNeeded();
    const box = (await lamp.boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx - 40, cy + 30, { steps: 5 });
    await page.mouse.move(cx + 2000, cy + 30, { steps: 5 }); // far past the right wall
    await page.mouse.up();
    const p = await positions(page);
    expect(p.lamp[0]).toBe(620 - 22 - 2);
    expect(p.lamp[1]).toBeGreaterThan(70);
  });

  test("reset restores the preset defaults", async ({ page }) => {
    await openConfigurator(page, "/en/planner/?room=gallery");
    const initial = (await page.getByTestId("state").textContent())!;
    await tab(page, "materials");
    await pick(page, "fabric-clay");
    await tab(page, "arrange");
    await page.getByTestId("move-left").click();
    expect(await page.getByTestId("state").textContent()).not.toBe(initial);
    await page.getByTestId("reset").click();
    expect(await page.getByTestId("state").textContent()).toBe(initial);
  });

  test("URL roundtrip restores controls; tampered values are clamped", async ({ page }) => {
    const q = "room=majlis&fabric=clay&wood=ash&rug=sage&light=morning&sofa=2&view=top&at=200.100.0_300.250.0_400.300.90_320.270.0_100.60.0";
    await openConfigurator(page, `/en/planner/?${q}`);
    const s = await state(page);
    expect(s.toString()).toBe(q);
    await expect(page.getByTestId("preset-majlis")).toBeChecked();
    await tab(page, "materials");
    await expect(page.getByTestId("fabric-clay")).toBeChecked();
    await expect(page.getByTestId("wood-ash")).toBeChecked();
    await expect(page.locator("input[name=view][value=top]")).toBeChecked();
    expect(page.url()).toContain(q);

    await openConfigurator(page, "/en/planner/?room=courtyard&fabric=nope&at=99999.-50.7_1.1.1");
    const t = await state(page);
    expect(t.get("fabric")).toBe("chalk");
    const p = await positions(page);
    expect(p.sofa).toEqual([620 - 142 - 2, 48 + 2, 0]);
  });

  test("share link copies a URL that reproduces the room", async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openConfigurator(page);
    await tab(page, "materials");
    await pick(page, "fabric-olive");
    await pick(page, "rug-rust");
    await page.getByTestId("share").click();
    await expect(page.getByTestId("toast")).toContainText("Link copied");
    const url = await page.evaluate(() => navigator.clipboard.readText());
    expect(url).toContain("fabric=olive");
    const expected = await page.getByTestId("state").textContent();
    const other = await context.newPage();
    await openConfigurator(other, url.replace(/^https?:\/\/[^/]+/, ""));
    expect(await other.getByTestId("state").textContent()).toBe(expected);
  });

  test("locale switch keeps the configuration and flips direction", async ({ page }) => {
    await openConfigurator(page);
    await tab(page, "materials");
    await pick(page, "fabric-charcoal");
    await pick(page, "wood-walnut");
    const before = await page.getByTestId("state").textContent();
    await switchLocale(page);
    await page.waitForURL(/\/ar\/planner\//);
    await page.waitForFunction(() => !!document.documentElement.dataset.stage);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    expect(await page.getByTestId("state").textContent()).toBe(before);
    await expect(page.getByTestId("summary")).toContainText("فحمي");
    await switchLocale(page);
    await page.waitForURL(/\/en\/planner\//);
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });
});
