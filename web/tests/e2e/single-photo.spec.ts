import { expect, test, type Page } from "@playwright/test";
import { installProbe, isChromium, paintsDuring, perpetualLoops } from "./motion-probe";

// ccg-public-site: "A single photograph opens once and stays". Pages whose opening has one photograph,
// and /philosophy, where single sections stand among fields that take turns.

const REST = ".living__rest";
const centre = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((e) => {
    const r = e.getBoundingClientRect();
    window.scrollTo({ top: r.top + scrollY + r.height / 2 - innerHeight / 2, behavior: "instant" });
  });
/** Every opening there has been, by the stage it was in, since the page loaded. */
const countOpenings = (page: Page) =>
  page.addInitScript(() => {
    const opened: string[] = ((window as unknown as { __openings: string[] }).__openings = []);
    new MutationObserver((list) => {
      for (const m of list) for (const n of m.addedNodes) if (n instanceof HTMLElement && n.matches(".living__backdrop")) opened.push(n.dataset.frame!);
    }).observe(document, { childList: true, subtree: true });
  });
const openings = (page: Page, frame: string) => page.evaluate((f) => (window as unknown as { __openings: string[] }).__openings.filter((x) => x === f).length, frame);
const settled = (page: Page, stage: string) => expect(page.locator(`${stage} > ${REST}.is-open`)).toBeVisible({ timeout: 20_000 });

async function isOpen(page: Page, stage: string) {
  await expect(page.locator(stage)).toHaveClass(/is-taken/);
  await expect(page.locator(`${stage} > ${REST}`)).toBeVisible();
  await expect(page.locator(`${stage} > .living__backdrop`)).toHaveCount(0);
  await expect(page.locator(`${stage} .living__item`)).toBeHidden();
}

test("it opens through the mark from its close-up, and stays @motion", async ({ page }) => {
  test.setTimeout(60_000);
  await countOpenings(page);
  await page.goto("/contact");
  await expect(page.locator(`.page-head > ${REST}`), "the close-up comes first").toBeHidden();
  await expect(page.locator(".page-head .living__item")).toBeVisible();
  await page.waitForSelector(".page-head > .living__backdrop", { state: "attached", timeout: 15_000 });
  await settled(page, ".page-head");
  await page.waitForTimeout(10_000);
  await isOpen(page, ".page-head");
  expect(await openings(page, "c0025")).toBe(1);
  await expect(page.locator(".living__pause"), "nothing keeps changing, so nothing to pause").toHaveCount(0);
  // The owner's Seoul street photograph (7 Dec 2026), tall, so it keeps to the side away from the title.
  await expect(page.locator(`.page-head > ${REST}[data-frame="c0025"][data-reach="side"]`)).toBeVisible();
});

// Owner, 7 Dec 2026: Home's Vision keeps one photograph, CK Song speaking (c0058), under the same rule.
test("Home's vision photograph opens once and stays, with no pause @motion", async ({ page }) => {
  test.setTimeout(60_000);
  await countOpenings(page);
  await page.goto("/");
  await centre(page, ".vision");
  await settled(page, ".vision");
  await page.waitForTimeout(10_000);
  await isOpen(page, ".vision");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(1500);
  await centre(page, ".vision");
  await page.waitForTimeout(1500);
  await isOpen(page, ".vision");
  expect(await openings(page, "c0058")).toBe(1);
  await expect(page.locator(".living__pause"), "nothing keeps changing, so nothing to pause").toHaveCount(0);
});

test("on a phone, Home's vision photograph stays below the line, which stays on the paper", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${baseURL}/`);
  await centre(page, ".vision");
  const rest = page.locator(".vision > .living__rest");
  await expect(rest).toBeVisible();
  const line = (await page.locator(".vision__line").boundingBox())!;
  const photo = (await rest.boundingBox())!;
  expect(photo.y, "the photograph starts below the line").toBeGreaterThanOrEqual(line.y + line.height);
  expect(await page.locator(".vision__line").evaluate((e) => getComputedStyle(e).color), "the line keeps its ink").not.toBe("rgb(255, 255, 255)");
  await context.close();
});

test("scrolling away and back, touching it or pausing the others changes nothing @motion", async ({ page }) => {
  test.setTimeout(90_000);
  await countOpenings(page);
  await page.goto("/philosophy");
  const stage = ".statement--values";
  await centre(page, stage);
  await settled(page, stage);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(1500);
  await centre(page, stage);
  await page.waitForTimeout(4000);
  await isOpen(page, stage);
  const box = (await page.locator(`${stage} > ${REST}`).boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(5, 300);
  await page.waitForTimeout(800);
  await isOpen(page, stage);
  await page.locator(".living__pause").first().evaluate((b) => (b as HTMLElement).click());
  await page.waitForTimeout(1200);
  await isOpen(page, stage);
  expect(await openings(page, "c0040")).toBe(1);
});

test("left while it is opening, it is open on return @motion", async ({ page }) => {
  await countOpenings(page);
  await page.goto("/philosophy");
  const stage = ".statement--values";
  await centre(page, stage);
  await page.waitForSelector(`${stage} > .living__backdrop`, { state: "attached", timeout: 20_000 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(1500);
  await centre(page, stage);
  await isOpen(page, stage);
  expect(await openings(page, "c0040")).toBe(1);
});

test("paused before it has opened, it waits for Play @motion", async ({ page }) => {
  await page.goto("/philosophy");
  await page.locator(".living__pause").first().evaluate((b) => (b as HTMLElement).click());
  await centre(page, ".statement--values");
  await page.waitForTimeout(3000);
  await expect(page.locator(".statement--values")).not.toHaveClass(/is-taken/);
  await expect(page.locator(".statement--values .living__item")).toBeVisible();
  await page.locator(".living__pause").first().evaluate((b) => (b as HTMLElement).click());
  await settled(page, ".statement--values");
});

test("it still fills its place after the window changes size @motion", async ({ page }) => {
  await page.goto("/programs");
  await settled(page, ".page-head");
  for (const size of [{ width: 844, height: 390 }, { width: 390, height: 844 }, { width: 1280, height: 720 }]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(250);
    const gap = await page.locator(`.page-head > ${REST}`).evaluate((e) => {
      const b = e.getBoundingClientRect(), i = e.querySelector("img")!.getBoundingClientRect();
      return { left: b.left, right: innerWidth - b.right, inside: Math.max(i.left - b.left, b.right - i.right, i.top - b.top, b.bottom - i.bottom) };
    });
    expect(gap.left, `${size.width} left edge`).toBeLessThanOrEqual(0.5);
    expect(gap.right, `${size.width} right edge`).toBeLessThanOrEqual(0.5);
    expect(gap.inside, `${size.width}: the photograph covers its box`).toBeLessThanOrEqual(0);
  }
});

for (const [name, options] of [["reduced motion", { reducedMotion: "reduce" }], ["no JavaScript", { javaScriptEnabled: false }]] as const) {
  test(`with ${name} it is the background from the start, and its close-up never shows @motion`, async ({ browser, baseURL }) => {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    // /philosophy: Mission, Purpose, Values and Benefits (owner, 16 Dec 2026); /why: "What the research says".
    for (const path of ["/", "/programs", "/programs/premium-coaching", "/contact", "/philosophy", "/why"]) {
      await page.goto(`${baseURL}${path}`);
      const rests = page.locator(REST);
      const single = page.locator(".living--1 .living__item");
      expect(await rests.count(), path).toBe(path === "/philosophy" ? 4 : 1);
      expect(await single.count(), path).toBe(await rests.count());
      for (const rest of await rests.all()) await expect(rest, path).toHaveCSS("visibility", "visible");
      for (const item of await single.all()) await expect(item, path).toHaveCSS("visibility", "hidden");
      await expect(page.locator(".living__backdrop"), path).toHaveCount(0);
    }
    await context.close();
  });
}

test("a device that falls behind still opens it once, by the plain swell @motion", async ({ page }) => {
  await countOpenings(page);
  await page.addInitScript(() => {
    const mark = () => document.documentElement?.setAttribute("data-living-still", "");
    mark();
    document.addEventListener("readystatechange", mark);
  });
  await page.goto("/contact");
  await page.waitForSelector('.page-head > .living__backdrop[data-mode="swell"]', { state: "attached", timeout: 15_000 });
  await settled(page, ".page-head");
  await page.waitForTimeout(4000);
  await isOpen(page, ".page-head");
  expect(await openings(page, "c0025")).toBe(1);
});

test("the resting photograph takes over at the same place, size and file @motion", async ({ page }) => {
  await page.addInitScript(() => {
    new MutationObserver((list) => {
      for (const m of list) {
        const rest = m.target as HTMLElement;
        if (!(rest instanceof HTMLElement) || !rest.matches(".living__rest.is-open")) continue;
        const box = (i: HTMLImageElement) => {
          // What is drawn, not the element: the resting one is cropped by object-fit, the plate's is laid out whole.
          const r = i.getBoundingClientRect(), ratio = i.naturalWidth / i.naturalHeight, w = Math.max(r.width, r.height * ratio), h = w / ratio;
          const [px, py] = getComputedStyle(i).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
          return [r.left + (r.width - w) * px, r.top + (r.height - h) * py, w, h];
        };
        const plate = rest.parentElement!.querySelector<HTMLImageElement>(":scope > .living__backdrop .living__plate:not(.living__plate--disc) img")!;
        const own = rest.querySelector("img")!;
        (window as unknown as { __handoff: unknown }).__handoff = { plate: box(plate), rest: box(own), files: [plate.currentSrc, own.currentSrc], ready: own.complete, plateOpacity: getComputedStyle(plate.parentElement!).opacity };
      }
    }).observe(document, { attributes: true, attributeFilter: ["class"], subtree: true });
  });
  for (const path of ["/contact", "/programs/premium-coaching", "/programs"]) {
    await page.goto(path);
    await settled(page, ".page-head");
    const h = await page.evaluate(() => (window as unknown as { __handoff: { plate: number[]; rest: number[]; files: string[]; ready: boolean; plateOpacity: string } }).__handoff);
    expect(h.ready, `${path}: decoded before it shows`).toBe(true);
    expect(h.plateOpacity, `${path}: the plate is still there beneath it`).toBe("1");
    expect(h.files[1], path).toBe(h.files[0]);
    h.plate.forEach((v, i) => expect(Math.abs(v - h.rest[i]), `${path} ${JSON.stringify(h)}`).toBeLessThanOrEqual(2));
  }
});

test("once open, nothing runs: no frame loop, no layer hint, no repaint @motion", async ({ page, browser }) => {
  test.setTimeout(60_000);
  await installProbe(page);
  await page.goto("/team"); // no field at all
  await page.waitForTimeout(1500);
  const plain = (await perpetualLoops(page)).perpetual;
  await page.goto("/contact");
  await settled(page, ".page-head");
  await page.waitForTimeout(1500);
  expect((await perpetualLoops(page)).perpetual, "frame loops, against a page without a field").toBe(plain);
  const hints = await page.locator(`.page-head > ${REST}, .page-head > ${REST} img`).evaluateAll((els) => els.filter((e) => getComputedStyle(e).willChange !== "auto").length);
  expect(hints).toBe(0);
  if (isChromium(browser)) {
    const { paints } = await paintsDuring(browser, page, () => page.waitForTimeout(5000));
    expect(paints, "Paint events in 5 s").toBeLessThanOrEqual(2);
  }
});

test("in a window so tall that the page's opening never reaches its middle, it still opens", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 2160 });
  await page.goto("/programs");
  await settled(page, ".page-head");
});

// Since 16 Dec 2026 Values shows "Money is Meaning" (c0040), a wide 4000 px frame that fills its section; the
// small photographs are the /locations opening's four, The Prominence among them.
test("a small photograph stands beside the words, never stretched, and a large one fills its section", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const drawn = (e: Element) => {
    const i = e.querySelector("img")!, r = i.getBoundingClientRect(), ratio = i.naturalWidth / i.naturalHeight, b = e.getBoundingClientRect();
    const drawn = Math.max(r.width, r.height * ratio);
    return { by: drawn / i.naturalWidth, drawn, from: b.left / innerWidth, to: b.right / innerWidth, mask: getComputedStyle(e).maskImage || getComputedStyle(e).webkitMaskImage };
  };
  await page.goto("/philosophy");
  await centre(page, ".statement--values");
  await settled(page, ".statement--values");
  const values = await page.locator(`.statement--values > ${REST}`).evaluate(drawn);
  await expect(page.locator(`.statement--values > ${REST}`)).toHaveAttribute("data-reach", "section");
  // The browser may load a smaller candidate of the srcset; what matters is that the largest file (1920 px) is enough.
  expect(values.drawn, "never drawn wider than its largest file allows").toBeLessThanOrEqual(1920 * 1.1);
  expect(values.from, "it fills the section from its left edge").toBeLessThanOrEqual(0.01);
  await page.goto("/locations");
  const seen = new Set<string>();
  await expect.poll(async () => {
    const open = page.locator(".page-head > .living__backdrop");
    if (await open.count()) {
      const v = await open.first().evaluate((e) => {
        const i = e.querySelector<HTMLImageElement>(".living__plate img")!;
        return { id: (e as HTMLElement).dataset.frame!, by: (i.offsetWidth * 1.15) / i.naturalWidth, from: e.getBoundingClientRect().left / innerWidth };
      }).catch(() => null);
      if (v) {
        expect(v.by, v.id).toBeLessThanOrEqual(1.1);
        expect(v.from, v.id).toBeGreaterThan(0.35);
        seen.add(v.id);
      }
    }
    return seen.size;
  }, { timeout: 25_000, intervals: [300] }).toBe(4);
});

test("on a phone no face is left behind the words", async ({ browser, baseURL }) => {
  test.setTimeout(60_000);
  // Where the faces are in each photograph, as shares of it: top and bottom.
  const FACES: Record<string, [string, number, number]> = {
    "/programs/premium-coaching": [".page-head", 0.33, 0.46],
    "/contact": [".page-head", 0.49, 0.64],
  };
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  for (const [path, [stage, top]] of Object.entries(FACES)) {
    await page.goto(`${baseURL}${path}`);
    const { faceTop, wordsBottom } = await page.locator(stage).evaluate((e, share) => {
      const i = e.querySelector<HTMLImageElement>(".living__rest img")!, r = i.getBoundingClientRect(), ratio = i.naturalWidth / i.naturalHeight;
      const w = Math.max(r.width, r.height * ratio), h = w / ratio, py = parseFloat(getComputedStyle(i).objectPosition.split(" ")[1]) / 100;
      return { faceTop: r.top + (r.height - h) * py + h * share, wordsBottom: e.querySelector("[data-keep]")!.getBoundingClientRect().bottom };
    }, top);
    expect(faceTop, path).toBeGreaterThanOrEqual(wordsBottom);
  }
  await context.close();
});

// Owner, 16 Dec 2026: Values takes "Money is Meaning" (c0040) from Benefits, which keeps "Miracle of $1" (c0038);
// "What the research says" keeps "Timing beats speed" (c0042). Each opens once through the mark and stays.
const SINGLES = [
  ["/philosophy", ".statement--values", "c0040"],
  ["/philosophy", ".statement--benefits", "c0038"],
  ["/why", ".why__block.living-section", "c0042"],
] as const;
for (const width of [390, 1440]) {
  for (const [path, stage, frame] of SINGLES) {
    test(`${path} ${stage} opens ${frame} once and keeps it, with nothing to pause, at ${width}px @motion`, async ({ page }) => {
      test.setTimeout(60_000);
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await countOpenings(page);
      await page.goto(path);
      await expect(page.locator(`${stage} [data-closeup]`)).toHaveCount(1);
      await centre(page, stage);
      await settled(page, stage);
      await expect(page.locator(`${stage} > ${REST}`)).toHaveAttribute("data-frame", frame);
      await expect(page.locator(`${stage} .living__pause`), "nothing there keeps changing").toHaveCount(0);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await page.waitForTimeout(1500);
      await centre(page, stage);
      await page.waitForTimeout(3000);
      await isOpen(page, stage);
      expect(await openings(page, frame)).toBe(1);
    });
  }
}

test("with reduced motion, Values, Benefits and the research section show their photograph from the first paint", async ({ browser, baseURL }) => {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    for (const [path, stage, frame] of SINGLES) {
      await page.goto(`${baseURL}${path}`);
      await centre(page, stage);
      await expect(page.locator(`${stage} > ${REST}[data-frame="${frame}"]`), `${stage} at ${width}`).toBeVisible();
      await expect(page.locator(`${stage} > .living__backdrop`), "no opening plays").toHaveCount(0);
    }
    await context.close();
  }
});
