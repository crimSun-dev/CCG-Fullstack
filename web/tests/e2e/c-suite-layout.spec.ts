import { expect, test, type Page } from "@playwright/test";
import { EVENT_FRAMES } from "../../src/content/photos";
import { lintelOverflow } from "./c-suite-lintel";

// Layout guards for two C-Suite pages that once cut off their content (c-suite-site spec: "A phone
// shows the membership photograph whole", "The home club pillars are never clipped"). Needs no
// database: /c-suite and /c-suite/membership render without one. Viewports are set per test, so the file
// runs in the desktop project only.

async function poster(page: Page, path: string) {
  await page.goto(path);
  const photo = page.locator(".cs-listing__photo");
  await photo.scrollIntoViewIfNeeded();
  const img = photo.locator("img");
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  return photo.evaluate((box) => {
    const b = box.getBoundingClientRect();
    const i = box.querySelector("img")!;
    const card = box.closest(".cs-listing")!.getBoundingClientRect();
    return {
      // how far the box's shape is from the picture's: 0 means cover crops nothing
      off: Math.abs(b.width / b.height / (i.naturalWidth / i.naturalHeight) - 1),
      width: b.width,
      cardWidth: card.width,
      centred: Math.abs(b.left - card.left - (card.right - b.right)) < 1.5,
    };
  });
}

test.describe("the membership photograph is shown whole on narrow screens", () => {
  for (const path of ["/c-suite/membership", "/c-suite"]) {
    test(`phone, ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const p = await poster(page, path);
      expect(p.off).toBeLessThan(0.01);
      expect(Math.abs(p.width - p.cardWidth)).toBeLessThan(1.5);
    });

    test(`portrait tablet, ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      const p = await poster(page, path);
      expect(p.off).toBeLessThan(0.01);
      expect(p.width).toBeLessThanOrEqual(440.5);
      expect(p.centred).toBe(true);
    });
  }
});

test("the C-Suite header fits every desktop width, so no page scrolls sideways", async ({ page }) => {
  await page.goto("/c-suite/program");
  for (const width of [961, 1024, 1100, 1280, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await lintelOverflow(page), `${width} wide`).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width} wide`).toBeLessThanOrEqual(0);
  }
});

type ClubCheck = { pinned: boolean; problems: string[] };

// Scrolls the club act to progress q and lists anything clipped. While pinned, the intro and every
// card text on screen must sit between the club's nameplate and the act's bottom rule; unpinned,
// every card must sit wholly inside the track.
async function clubAt(page: Page, q: number): Promise<ClubCheck> {
  return page.evaluate(async (q) => {
    const act = document.querySelector<HTMLElement>(".cs-club")!;
    scrollTo(0, act.getBoundingClientRect().top + scrollY + Math.max(0, act.offsetHeight - innerHeight) * q);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const stage = act.querySelector<HTMLElement>(".cs-stage")!;
    const pinned = getComputedStyle(stage).position === "sticky" && act.offsetHeight > innerHeight + 1;
    const problems: string[] = [];
    const name = (el: Element) => (el.textContent ?? "").trim().slice(0, 32);
    if (pinned) {
      const floor = Math.min(act.querySelector(".cs-club__spine")!.getBoundingClientRect().top, stage.getBoundingClientRect().bottom);
      const ceil = act.querySelector(".cs-club__head")!.getBoundingClientRect().bottom;
      for (const el of act.querySelectorAll(".cs-track__intro > *, .cs-pillar__body > *")) {
        const r = el.getBoundingClientRect();
        if (r.right <= 0 || r.left >= innerWidth) continue;
        if (r.bottom > floor + 0.5) problems.push(`"${name(el)}" ends ${Math.round(r.bottom - floor)}px below the rule`);
        if (r.top < ceil - 0.5) problems.push(`"${name(el)}" starts ${Math.round(ceil - r.top)}px over the nameplate`);
      }
    } else {
      const track = act.querySelector(".cs-track")!.getBoundingClientRect();
      for (const el of act.querySelectorAll(".cs-pillar")) {
        if (el.getBoundingClientRect().bottom > track.bottom + 0.5) problems.push(`"${name(el)}" overflows the track`);
      }
    }
    return { pinned, problems };
  }, q);
}

async function sweep(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height });
  const found: string[] = [];
  let pinned = false;
  for (const q of [0, 0.5, 1]) {
    const c = await clubAt(page, q);
    pinned ||= c.pinned;
    for (const p of c.problems) found.push(`${width}×${height} at ${q}: ${p}`);
  }
  return { pinned, found };
}

test.describe("the home club pillars are never clipped", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/c-suite");
    await page.evaluate(() => document.fonts.ready);
  });

  test("short wide screens, swept from 600 to 900px tall", async ({ page }) => {
    test.slow();
    const sizes: [number, number][] = [
      [1440, 727],
      [1280, 720],
      [1366, 650],
    ];
    for (const width of [1280, 1440]) for (let h = 600; h <= 900; h += 20) sizes.push([width, h]);
    const found: string[] = [];
    for (const [w, h] of sizes) found.push(...(await sweep(page, w, h)).found);
    expect(found).toEqual([]);
  });

  test("the pan pins where it fits and lets go where it does not", async ({ page }) => {
    for (const [w, h, pins] of [
      [1920, 1080, true],
      [1440, 900, true],
      [1366, 650, true],
      [1024, 600, false],
    ] as const) {
      const s = await sweep(page, w, h);
      expect(s.found, `${w}×${h}`).toEqual([]);
      expect(s.pinned, `${w}×${h} pinned`).toBe(pins);
    }
  });
});

// The section's event photographs (owner, 3 Dec 2026): each page shows exactly the golf frames the
// registry gives it, the gate is the one generated image left, and nothing is drawn wider than its
// file or scrolls sideways on a phone.
test.describe("the C-Suite pages show their golf frames", () => {
  const PAGES = ["/c-suite", "/c-suite/program", "/c-suite/membership", "/c-suite/sign-in"] as const;
  for (const path of PAGES) {
    for (const width of [390, 1440]) {
      test(`${path} at ${width}px`, async ({ page }) => {
        const requested: string[] = [];
        page.on("request", (r) => requested.push(new URL(r.url()).pathname));
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        // Scroll through once so the lazy frames load.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 40));
          }
        });
        const shown = await page.locator("img[data-photo]").evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).dataset.photo!).sort());
        const own = EVENT_FRAMES.filter((f) => f.page === path).map((f) => f.id).sort();
        expect(shown).toEqual(own);
        const deck = requested.filter((p) => /^\/c-suite\/[\w-]+\.webp$/.test(p) && !/^\/c-suite\/(gate-(800|1600)|ccg-mark)\.webp$/.test(p));
        expect(deck, "a generated image other than the gate").toEqual([]);
        const over = await page.locator("img[data-photo]").evaluateAll((els) =>
          (els as HTMLImageElement[]).filter((e) => e.getBoundingClientRect().width > Number(e.getAttribute("width")) + 1).map((e) => e.dataset.photo));
        expect(over).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      });
    }
  }
});
