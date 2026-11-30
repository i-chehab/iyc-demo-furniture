import { expect, type Page } from "@playwright/test";

/** Console errors that are not application errors (software-GL driver chatter). */
const IGNORED = [/GL Driver Message/i, /GPU stall/i, /WebGL.*performance/i];

export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !IGNORED.some((r) => r.test(m.text()))) errors.push(m.text());
  });
  page.on("requestfailed", (r) => errors.push(`requestfailed: ${r.url()}`));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
  });
  return errors;
}

export async function openConfigurator(page: Page, path = "/en/planner/") {
  await page.goto(path);
  await page.waitForFunction(() => !!document.documentElement.dataset.stage, null, { timeout: 60_000 });
}

export async function state(page: Page) {
  const s = (await page.getByTestId("state").textContent()) ?? "";
  return new URLSearchParams(s);
}

export async function positions(page: Page) {
  const at = (await state(page)).get("at")!.split("_");
  const ids = ["sofa", "table", "chair", "rug", "lamp"] as const;
  return Object.fromEntries(ids.map((id, i) => [id, at[i].split(".").map(Number)])) as Record<(typeof ids)[number], [number, number, number]>;
}

export async function tab(page: Page, name: "room" | "materials" | "arrange") {
  await page.getByTestId(`tab-${name}`).click();
}

/** Click a visually-hidden radio input through its label. */
export async function pick(page: Page, testid: string) {
  const input = page.getByTestId(testid);
  await input.scrollIntoViewIfNeeded();
  await input.check({ force: true });
  await expect(input).toBeChecked();
}

/** Use the header language link, or the one inside the mobile menu when the header one is hidden. */
export async function switchLocale(page: Page) {
  const direct = page.getByTestId("lang-switch");
  if (await direct.isVisible()) {
    await direct.click();
    return;
  }
  await page.getByTestId("menu-button").click();
  await page.getByTestId("lang-switch-menu").click();
}
