import { expect, test, type Page } from "@playwright/test";
import { compositorDuring, isChromium } from "./motion-probe";

// motion-stability, D-26 to D-30: on a device with a touchscreen the decoration holds still and is drawn
// as few layers as it can be, so the compositor has little to draw while a photograph opens or the page
// scrolls, and nothing at all once the page is at rest.

const touch = (page: Page) => page.evaluate(() => matchMedia("(any-pointer: coarse)").matches);

test("on a touchscreen nothing decorative keeps moving, and the bar is not blurred @motion", async ({ page }) => {
  await page.goto("/why");
  test.skip(!(await touch(page)), "a touchscreen project");
  const running = await page.evaluate(() =>
    document.getAnimations().filter((a) => a.playState === "running" && a.timeline === document.timeline).map((a) => (a as CSSAnimation).animationName ?? ""),
  );
  expect(running.filter((n) => /ccg-(grid-drift|float-a|float-b|comet|turn)|living-drift/.test(n))).toEqual([]);
  const head = await page.locator(".site-head").evaluate((e) => getComputedStyle(e).backdropFilter || getComputedStyle(e).getPropertyValue("-webkit-backdrop-filter"));
  expect(head ?? "none").toBe("none");
  const layered = await page.locator(".ambient__glow, .ambient__grid").evaluateAll((els) => els.map((e) => getComputedStyle(e, e.matches(".ambient__grid") ? "::before" : null).willChange));
  expect(layered.filter((w) => w !== "auto")).toEqual([]);
});

test("on a touchscreen, a page at rest makes the compositor draw nothing @motion", async ({ page, browser }) => {
  test.skip(!isChromium(browser), "the compositor's trace is Chromium's");
  await page.goto("/programs");
  test.skip(!(await touch(page)), "a touchscreen project");
  await expect(page.locator(".page-head > .living__rest.is-open")).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(1500);
  const { frames } = await compositorDuring(browser, page, () => page.waitForTimeout(3000));
  expect(frames, "frames drawn in 3 s with nothing moving").toBeLessThanOrEqual(6);
});

test("on a touchscreen, an opening draws one offscreen pass beyond the page, and a scroll none @motion", async ({ page, browser }) => {
  test.skip(!isChromium(browser), "the compositor's trace is Chromium's");
  await page.goto("/philosophy");
  test.skip(!(await touch(page)), "a touchscreen project");
  const opening = await compositorDuring(browser, page, async () => {
    await page.waitForSelector(".page-head > .living__backdrop", { state: "attached", timeout: 15_000 });
    await page.waitForTimeout(1500);
  });
  // With the photographs paused, so no opened photograph is in the scroll.
  await page.locator(".living__pause").first().evaluate((b) => (b as HTMLElement).click());
  await page.waitForTimeout(1200);
  const scroll = await compositorDuring(browser, page, () =>
    page.evaluate(() => new Promise<void>((done) => { const t = performance.now(); const step = (n: number) => (n - t > 2000 ? done() : (scrollBy(0, 6), requestAnimationFrame(step))); requestAnimationFrame(step); })),
  );
  test.info().annotations.push({ type: "compositor", description: JSON.stringify({ opening, scroll }) });
  // The page is one pass. An opening adds the plate under the section's soft edge, and nothing else.
  // Before checkpoint 5: 4 and 3 (the ground's fade and the bar's blur each added one).
  expect(opening.passesMax).toBeLessThanOrEqual(2);
  expect(scroll.passesMax).toBeLessThanOrEqual(1);
});
