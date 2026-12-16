import { expect, test, type Page } from "@playwright/test";

// ccg-public-site: "Living photograph fields". These are the fields of two or more, which take turns;
// a field of one is single-photo.spec.ts. Vision, on Home and /philosophy, has none (owner, 7 Dec 2026).
// Benefits and the research section keep one photograph each since 16 Dec 2026, so they are single too.
const FIELDS = [
  ["/philosophy", ".page-head"],
  ["/why", ".why__forces"],
  ["/locations", ".page-head"],
] as const;
const PAGES = ["/", "/philosophy", "/why", "/programs", "/programs/leadership-advisory", "/programs/group-coaching", "/programs/premium-coaching", "/locations", "/contact"];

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
      // A small photograph has its own place beside the words (data-reach="side"); it fills that.
      const i = e.querySelector("img")!.getBoundingClientRect(), s = ((e as HTMLElement).dataset.reach === "side" ? e : e.parentElement!).getBoundingClientRect();
      return i.left <= s.left && i.right >= s.right && i.top <= s.top && i.bottom >= s.bottom;
    });
    expect(cover, "the photograph fills its place").toBe(true);
    await page.mouse.move(720, 20);
    await expect(stage).not.toHaveClass(/is-taken/);
    // Checked frame by frame: the next turn begins 0.8s after this one ends, so the gap is short.
    await page.waitForFunction((s) => document.querySelectorAll(`${s} > .living__backdrop`).length === 0, sel, { polling: "raf", timeout: 3000 });
    expect(Math.min(...(await others())), "and come back").toBeGreaterThan(0.95);
  });
}

// Owner, 16 Dec 2026: on /philosophy only the opening still takes turns; Values and Benefits each open once
// and stay, so Pause stops the opening and leaves them as they are.
test("photographs take turns by themselves, and Pause stops them and leaves the ones that stay", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/philosophy");
  const singles = [".statement--values", ".statement--benefits"];
  for (const stage of singles) {
    await centre(page, stage);
    await expect(page.locator(`${stage} > .living__rest.is-open`)).toBeVisible({ timeout: 20_000 });
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const head = page.locator(".page-head");
  await expect(head).toHaveClass(/is-taken/, { timeout: 12_000 });
  await head.getByRole("button", { name: "Pause photos" }).click();
  await expect(head).not.toHaveClass(/is-taken/);
  await expect(page.getByRole("button", { name: "Play photos" }), "only the opening takes turns; the single photographs have nothing to pause").toHaveCount(1);
  await page.waitForTimeout(1200);
  const places = () => head.locator(".living__item").evaluateAll((els) => els.map((e) => getComputedStyle(e).transform));
  const before = await places();
  await page.waitForTimeout(5000);
  expect(await places()).toEqual(before);
  await expect(head).not.toHaveClass(/is-taken/);
  for (const stage of singles) {
    await expect(page.locator(stage), `${stage} stays open`).toHaveClass(/is-taken/);
    await expect(page.locator(`${stage} > .living__rest`)).toBeVisible();
  }
});

// Owner, 7 Dec 2026: Home's Vision keeps only CK Song speaking (c0058); /philosophy's Vision is words only.
test("Home's Vision keeps one photograph and /philosophy's none, and only /philosophy keeps Pause", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const vision = page.locator("section.vision");
  await expect(vision.locator(".vision__line")).toContainText("Our vision is to unlock the potential");
  await expect(vision).toHaveAttribute("data-photos", "1");
  await expect(vision.locator("[data-closeup]")).toHaveCount(1);
  await expect(vision.locator('[data-closeup="c0058"]')).toHaveCount(1);
  await expect(vision.locator(".living__rest")).toHaveAttribute("data-frame", "c0058");
  await expect(vision.locator('[data-closeup="c0035"], [data-frame="c0035"]')).toHaveCount(0);
  await expect(page.locator(".living")).toHaveCount(1);
  await page.waitForTimeout(3000);
  await expect(page.locator(".living__pause"), "Home's one photograph has nothing to pause").toHaveCount(0);
  await page.goto("/philosophy");
  const statement = page.locator(".statement").first();
  await expect(statement.locator("h2")).toHaveText("Vision");
  await expect(statement).toHaveClass(/living-section--type/);
  await expect(statement.locator("img")).toHaveCount(0);
  await expect(statement).not.toHaveAttribute("data-stage");
  await expect(page.getByRole("button", { name: "Pause photos" }).first()).toBeVisible({ timeout: 12_000 });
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
      const items = page.locator(".living:not(.living--1) .living__item");
      expect(await page.locator(".living__item").count(), path).toBeGreaterThan(0);
      for (const item of await items.all()) {
        await expect(item).toHaveCSS("opacity", "1");
        await expect(item).toHaveCSS("transform", "none");
      }
      await expect(page.locator(".living__pause"), path).toHaveCount(0);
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
  for (const [path, sel] of [["/locations", ".page-head"], ["/why", ".why__forces"], ["/programs", ".page-head"]] as const) {
    await page.goto(`${baseURL}${path}`);
    // Centred: a section shorter than the screen (the /locations opening on a phone) must cross its middle to take a turn.
    await page.locator(sel).first().evaluate((e) => window.scrollTo(0, Math.max(0, e.getBoundingClientRect().top + scrollY + (e.getBoundingClientRect().height - innerHeight) / 2)));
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

test("two photographs alternate, never the same one twice running", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    const seen: string[] = ((window as unknown as { __opened: string[] }).__opened = []);
    new MutationObserver((list) => {
      for (const m of list) for (const n of m.addedNodes) if (n instanceof HTMLElement && n.matches(".living__backdrop")) seen.push(n.dataset.frame!);
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto("/philosophy");
  const opened = () => page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
  await expect.poll(async () => (await opened()).length, { timeout: 30_000 }).toBeGreaterThanOrEqual(5);
  const order = await opened();
  expect(new Set(order)).toEqual(new Set(["c0070", "s0118"]));
  expect(order.filter((id, i) => id === order[i - 1])).toEqual([]);
});

// Owner, 16 Dec 2026: the /locations opening shows The Prominence among the office's three, in a shuffled
// order, every one once before any comes round again, and Pause stops them.
test("four photographs take turns in a shuffled order, each once a round, and Pause stops them", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    const seen: string[] = ((window as unknown as { __opened: string[] }).__opened = []);
    new MutationObserver((list) => {
      for (const m of list) for (const n of m.addedNodes) if (n instanceof HTMLElement && n.matches(".living__backdrop")) seen.push(n.dataset.frame!);
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto("/locations");
  const opened = () => page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
  await expect.poll(async () => (await opened()).length, { timeout: 60_000 }).toBeGreaterThanOrEqual(8);
  const order = await opened();
  const four = ["n0002", "n0003", "n0004", "n0006"];
  expect([...order.slice(0, 4)].sort(), "the first round").toEqual(four);
  expect([...order.slice(4, 8)].sort(), "the second round").toEqual(four);
  const head = page.locator(".page-head");
  await head.getByRole("button", { name: "Pause photos" }).click();
  await expect(head).not.toHaveClass(/is-taken/);
  const count = (await opened()).length;
  await page.waitForTimeout(6000);
  expect((await opened()).length, "no turn while paused").toBe(count);
});

// Owner, 4 Dec 2026: "the less images there are, the bigger the image bubble is".
for (const width of [390, 1440]) {
  test(`the fewer the photographs, the larger their close-ups at ${width}px`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const measure = async (path: string) => {
      await page.goto(`${baseURL}${path}`);
      return page.locator(".page-head").evaluate((head) => {
        const field = head.querySelector(".living__photos")!.getBoundingClientRect();
        const items = [...head.querySelectorAll(".living__item")].map((e) => e.getBoundingClientRect());
        return {
          area: Math.min(...items.map((r) => r.width * r.height)),
          span: (Math.max(...items.map((r) => r.right)) - Math.min(...items.map((r) => r.left))) / field.width,
          spill: Math.max(...items.map((r) => Math.max(field.top - r.top, r.bottom - field.bottom))),
        };
      });
    };
    const [one, two, four] = [await measure("/programs"), await measure("/philosophy"), await measure("/locations")];
    expect(one.area).toBeGreaterThan(two.area);
    expect(two.area).toBeGreaterThan(four.area);
    expect(one.span, "one spans most of the space").toBeGreaterThanOrEqual(0.6);
    expect(two.span, "two span most of the space").toBeGreaterThanOrEqual(0.6);
    for (const f of [one, two, four]) expect(f.spill, "inside the field").toBeLessThanOrEqual(8);
    await context.close();
  });
}
