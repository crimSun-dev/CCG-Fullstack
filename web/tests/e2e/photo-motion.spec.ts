import { expect, test, type Locator, type Page } from "@playwright/test";

// ccg-public-site: "Photographic motion is limited and respects the visitor".
const PAGES = ["/", "/team", "/programs"];
const moving = (page: Page) =>
  page.locator("img[data-photo]").evaluateAll((els) =>
    els.map((e) => ({ id: (e as HTMLElement).dataset.photo, name: getComputedStyle(e).animationName, run: Boolean(e.closest(".frame-run")), loops: getComputedStyle(e).animationIterationCount }))
      .filter((x) => x.name !== "none"));

test("photographs have two motions at most, both driven by scroll, neither looping", async ({ page }) => {
  const kinds = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    for (const m of await moving(page)) {
      kinds.add(m.run ? "a run lights frame by frame" : `${m.name} on ${m.id}`);
      expect(m.loops, String(m.id)).toBe("1");
    }
    const timed = await page.evaluate(() => document.getAnimations().filter((a) => {
      const target = (a.effect as KeyframeEffect | null)?.target;
      return target instanceof HTMLImageElement && target.matches("[data-photo]") && a.timeline === document.timeline;
    }).length);
    expect(timed, `${path}: a photograph runs on a clock`).toBe(0);
  }
  expect([...kinds].sort()).toEqual(["a run lights frame by frame", "ccg-lights-up on c0051"]);
});

test("a photograph is fully lit once it is wholly on screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [path, sel] of [["/", ".house-lights"], ["/team", ".frame-run"]] as const) {
    await page.goto(path);
    const target = page.locator(sel);
    // Its bottom edge resting on the bottom of the screen: the first moment it is wholly visible.
    await target.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().bottom + scrollY - innerHeight + 2));
    await page.waitForTimeout(400);
    const light = await target.evaluate((e) => [e, ...e.querySelectorAll("img")].filter((x) => x.matches("img")).map((x) => {
      const s = getComputedStyle(x);
      return Math.abs(Number(/brightness\(([\d.]+)\)/.exec(s.filter)?.[1]) - Number(s.getPropertyValue("--dim")));
    }));
    expect(light.length, path).toBeGreaterThan(0);
    for (const off of light) expect(off, path).toBeLessThan(0.02);
  }
});

test("nothing about photographs or logo buttons moves with reduced motion", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  for (const path of PAGES) {
    await page.goto(`${baseURL}${path}`);
    expect(await moving(page), path).toEqual([]);
    const link = page.locator("a.logo-button").first();
    if (await link.count()) {
      await link.hover();
      expect(await link.locator(".logo-button__light").evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
    }
  }
  await context.close();
});

test("without JavaScript every photograph is at rest", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const path of PAGES) {
    await page.goto(`${baseURL}${path}`);
    for (const img of await page.locator("img[data-photo]").all()) await expect(img).toHaveCSS("animation-name", "none");
  }
  await context.close();
});

/** Two natural samples of the light, with no pausing: is it really moving? */
async function sample(light: Locator) {
  const read = () =>
    light.evaluate((e) => {
      const a = e.getAnimations()[0] as CSSAnimation | undefined;
      return { name: a?.animationName ?? null, state: a?.playState ?? null, at: Number(a?.currentTime ?? -1), x: getComputedStyle(e).backgroundPositionX };
    });
  const first = await read();
  await light.page().waitForTimeout(120);
  return { first, second: await read() };
}

for (const partner of ["c-suite", "k-nity"]) {
  test(`the light really crosses ${partner} on hover and on focus, after its first crossing`, async ({ page }) => {
    await page.goto("/programs");
    const link = page.locator(`a[data-partner-link="${partner}"]`);
    const light = link.locator(".logo-button__light");
    await link.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 200));
    await page.waitForTimeout(1300); // the first crossing is over
    expect(await light.evaluate((e) => e.getAnimations().length), "at rest after the first crossing").toBe(0);

    for (const act of [() => link.hover(), () => link.press("Shift")]) {
      await act();
      const { first, second } = await sample(light);
      expect(first).toMatchObject({ name: "ccg-light-answer", state: "running" });
      expect(first.at).toBeLessThan(500);
      expect(second.x).not.toBe(first.x);
      await page.waitForTimeout(900);
      await page.mouse.move(2, 2);
      await page.waitForTimeout(150);
      expect(await light.evaluate((e) => e.getAnimations().filter((a) => a.playState === "running").length), "nothing replays on leaving").toBe(0);
    }
  });
}

test("a partner logo is crossed once when it is wholly on screen, and never again by scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const light = page.locator('[data-partner="k-nity"] .logo-button__light');
  const to = (share: number) => light.evaluate((e, s) => {
    const r = e.closest(".logo-button")!.getBoundingClientRect();
    window.scrollTo({ top: r.top + scrollY + r.height * s - innerHeight, behavior: "instant" });
  }, share);
  const count = () => light.evaluate((e) => e.getAnimations().length);
  await to(0.7);
  await page.waitForTimeout(300);
  expect(await count(), "before it is wholly visible").toBe(0);
  await to(1.1);
  await expect.poll(count).toBe(1);
  await page.waitForTimeout(1200);
  expect(await count(), "clear once it has crossed").toBe(0);
  await to(-1);
  await page.waitForTimeout(200);
  await to(1.3);
  await page.waitForTimeout(300);
  expect(await count(), "scrolling back does not replay it").toBe(0);
});
