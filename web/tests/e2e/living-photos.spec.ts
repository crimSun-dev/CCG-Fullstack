import { expect, test, type Page } from "@playwright/test";

// ccg-public-site: "Living photograph fields".
const FIELDS = [
  ["/", ".vision"],
  ["/", ".why-home__stage"],
  ["/philosophy", ".page-head"],
  ["/philosophy", ".statement--values"],
  ["/why", ".why__forces"],
  ["/contact", ".page-head"],
] as const;
const PAGES = ["/", "/philosophy", "/why", "/programs", "/programs/leadership-advisory", "/locations", "/contact"];

const centre = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((e) => {
    const r = e.getBoundingClientRect();
    window.scrollTo({ top: r.top + scrollY + r.height / 2 - innerHeight / 2, behavior: "instant" });
  });

/** Photographs lying on the words they must stay clear of (a soft edge may touch). */
const onWords = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    for (const stage of document.querySelectorAll("[data-stage]")) {
      const words = [...stage.querySelectorAll("[data-keep]")].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
      for (const item of stage.querySelectorAll<HTMLElement>(".living__item")) {
        const r = item.getBoundingClientRect();
        const dx = r.width * 0.07, dy = r.height * 0.07;
        if (words.some((k) => r.left + dx < k.right && r.right - dx > k.left && r.top + dy < k.bottom && r.bottom - dy > k.top)) out.push(`${stage.className}: ${item.dataset.closeup}`);
      }
    }
    return out;
  });

for (const width of [390, 768, 1024, 1440, 1920]) {
  test(`at rest, no photograph lies on the words at ${width}px`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    for (const path of PAGES) {
      await page.goto(`${baseURL}${path}`);
      await page.evaluate(() => document.fonts.ready);
      expect(await onWords(page), path).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
    }
    await context.close();
  });
}

for (const [path, sel] of FIELDS) {
  test(`a photograph on ${path} ${sel} becomes the backdrop under the pointer, then goes back`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(path);
    const stage = page.locator(sel);
    // One that can open, brought to the middle of the screen (a section may be taller than the screen).
    const item = stage.locator("[data-backdrop]").first();
    await centre(page, `${sel} [data-backdrop] >> nth=0`);
    // The first photograph takes its turn by itself (0.5s after the field starts, for 2.4s); once it has
    // settled back, the pointer has the field to itself for the 0.8s rest.
    await expect(stage).toHaveClass(/is-taken/, { timeout: 15_000 });
    await expect(stage).not.toHaveClass(/is-taken/, { timeout: 10_000 });
    const box = (await item.boundingBox())!;
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await page.mouse.move(at.x, at.y, { steps: 3 });
    const layer = stage.locator("> .living__backdrop");
    await expect(layer).toHaveCount(1);
    await expect(stage).toHaveClass(/is-taken/);
    await page.waitForTimeout(1100);
    const others = () => stage.locator(".living__item").evaluateAll((els) => els.map((e) => Number(getComputedStyle(e).opacity)));
    expect(Math.max(...(await others())), "the other photographs step out of the way").toBeLessThan(0.05);
    const cover = await layer.evaluate((e) => {
      const i = e.querySelector("img")!.getBoundingClientRect(), s = e.parentElement!.getBoundingClientRect();
      return i.left <= s.left && i.right >= s.right && i.top <= s.top && i.bottom >= s.bottom;
    });
    expect(cover, "the photograph fills the section").toBe(true);
    await page.mouse.move(720, 20);
    await expect(stage).not.toHaveClass(/is-taken/);
    // Checked frame by frame: the next turn begins 0.8s after this one ends, so the gap is short.
    await page.waitForFunction((s) => document.querySelectorAll(`${s} > .living__backdrop`).length === 0, sel, { polling: "raf", timeout: 3000 });
    expect(Math.min(...(await others())), "and come back").toBeGreaterThan(0.95);
  });
}

test("photographs take turns by themselves, and Pause stops every field on the page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/philosophy");
  const head = page.locator(".page-head");
  await expect(head).toHaveClass(/is-taken/, { timeout: 12_000 });
  await head.getByRole("button", { name: "Pause photos" }).click();
  await expect(head).not.toHaveClass(/is-taken/);
  await expect(page.getByRole("button", { name: "Play photos" })).toHaveCount(5);
  await page.waitForTimeout(1200);
  const places = () => page.locator(".living__item").evaluateAll((els) => els.map((e) => getComputedStyle(e).transform));
  const before = await places();
  await page.waitForTimeout(5000);
  expect(await places()).toEqual(before);
  await expect(page.locator(".is-taken")).toHaveCount(0);
});

test("a tap opens a photograph and a tap beside it closes it", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto(`${baseURL}/philosophy`);
  await page.waitForTimeout(1800);
  const head = page.locator(".page-head");
  const box = (await head.locator("[data-backdrop]").first().boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await expect(head).toHaveClass(/is-taken/);
  await page.waitForTimeout(600);
  const title = (await head.locator("h1").boundingBox())!;
  await page.touchscreen.tap(title.x + 10, title.y + 10);
  await expect(head).not.toHaveClass(/is-taken/);
  await context.close();
});

for (const [name, options] of [["reduced motion", { reducedMotion: "reduce" }], ["no JavaScript", { javaScriptEnabled: false }]] as const) {
  test(`with ${name} the photographs simply stand in their places`, async ({ browser, baseURL }) => {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    for (const path of PAGES) {
      await page.goto(`${baseURL}${path}`);
      const items = page.locator(".living__item");
      expect(await items.count(), path).toBeGreaterThan(4);
      for (const item of await items.all()) {
        await expect(item).toHaveCSS("opacity", "1");
        await expect(item).toHaveCSS("transform", "none");
      }
      await expect(page.locator(".living__pause"), path).toHaveCount(0);
      for (const item of await page.locator(".scatter__item").all()) await expect(item).toHaveCSS("animation-name", "none");
    }
    await context.close();
  });
}

// A phone that falls behind must not be asked for a huge layer, nor a repaint on every frame: the
// photograph's plate stays within twice its section, and the mark is drawn once and only moved.
test("on a phone, an opening never asks for a huge layer or a per-frame repaint", async ({ browser, baseURL }) => {
  test.setTimeout(60_000);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  for (const [path, sel] of [["/", ".why-home__stage"], ["/why", ".why__forces"]] as const) {
    await page.goto(`${baseURL}${path}`);
    await page.locator(sel).first().evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY + Math.max(0, e.getBoundingClientRect().height - innerHeight) / 2));
    await page.waitForFunction((s) => document.querySelector(`${s} > .living__backdrop .living__mark`), sel, { polling: "raf", timeout: 15_000 });
    const opened = await page.evaluate((s) => {
      const layer = document.querySelector(`${s} > .living__backdrop`) as HTMLElement;
      const [w, h] = layer.dataset.plate!.split("x").map(Number);
      const box = layer.getBoundingClientRect();
      return {
        share: (w * h) / (box.width * box.height),
        mode: layer.dataset.mode,
        scalingStroke: [...layer.querySelectorAll(".living__mark path")].some((p) => p.getAttribute("vector-effect") === "non-scaling-stroke"),
      };
    }, sel);
    expect(opened.share, `${path} plate`).toBeLessThanOrEqual(2.001);
    expect(opened.mode, path).toMatch(/^mark/);
    expect(opened.scalingStroke, `${path} mark`).toBe(false);
  }
  await ctx.close();
});
