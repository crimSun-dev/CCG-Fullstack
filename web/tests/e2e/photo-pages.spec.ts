import { expect, test } from "@playwright/test";
import { EVENT_FRAMES, framesShown, type PhotoPage } from "../../src/content/photos";
import { BUDGET, photoReport, violations, type Width } from "./photo-checks";

// The shared photograph checks, on every page that has photographs.
const PAGES = [
  "/", "/team", "/why", "/philosophy", "/coach", "/programs", "/programs/leadership-advisory", "/programs/group-coaching", "/programs/premium-coaching", "/locations", "/contact",
];
const WIDTHS: Width[] = [390, 1440];

for (const path of PAGES) {
  for (const width of WIDTHS) {
    test(`${path} passes the photograph checks at ${width}px`, async ({ browser, baseURL }) => {
      const report = await photoReport(browser, `${baseURL}${path}`, width);
      expect(violations(report, width), JSON.stringify(report)).toEqual([]);
    });
  }
}

for (const path of PAGES) {
  test(`${path} shows exactly the frames the ledger gives it`, async ({ page }) => {
    await page.goto(path);
    const shown = new Set(await page.locator("img[data-photo]").evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).dataset.photo!)));
    // No testimonial is approved yet, so Home shows the frame that stands in that slot.
    const own = framesShown(path as PhotoPage, false).map((f) => f.id);
    for (const id of own) expect(shown.has(id), `${path} is missing ${id}`).toBe(true);
    const elsewhere = EVENT_FRAMES.filter((f) => f.page !== "enquire-band" && !own.includes(f.id)).map((f) => f.id);
    expect(elsewhere.filter((id) => shown.has(id)), `${path} shows frames placed elsewhere`).toEqual([]);
  });
}

test("layout size caps apply, and no photograph is drawn wider than its file", async ({ page }) => {
  const widths = (sel: string) => page.locator(sel).evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
  for (const [width, portrait] of [[390, 90], [1024, 145], [1200, 145], [1440, 185]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const strip = await widths(".team-home__portrait");
    expect(strip).toHaveLength(5);
    for (const w of strip) expect(w).toBeLessThanOrEqual(portrait);
    expect(Math.max(...strip) - Math.min(...strip), "portraits differ in size").toBeLessThanOrEqual(1);
    for (const path of PAGES) {
      await page.goto(path);
      const over = await page.locator("img[data-photo]").evaluateAll((els) =>
        (els as HTMLImageElement[]).filter((e) => e.getBoundingClientRect().width > Number(e.getAttribute("width")) + 1).map((e) => e.dataset.photo));
      expect(over, `${path} at ${width}`).toEqual([]);
    }
  }
});

test("the checks catch an oversized photograph", async ({ browser, baseURL }) => {
  // Eight full-width files (about 1.6 MB, fetched for real) added to Home: the phone budget must fail.
  const big = ["c0035", "c0021", "c0051", "c0053", "c0045", "c0042", "s0153", "s0151"].map((id) => `${baseURL}/photos/${id}-1920.webp`);
  const report = await photoReport(browser, `${baseURL}/`, 390, big);
  expect(report.photoBytes).toBeGreaterThan(BUDGET[390]);
  expect(violations(report, 390).some((v) => v.startsWith("photo bytes"))).toBe(true);
});

// Owner, 4 Dec 2026: the "Get in touch" panel shows one and the same photograph on every page.
test("every closing panel shows the same photograph, with the four faces in view", async ({ page }) => {
  // Where the four faces are in the photograph, as shares of it.
  const FACES = { x0: 0.2, x1: 0.86, y0: 0.365, y1: 0.45 };
  for (const width of [390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of PAGES.filter((p) => p !== "/contact")) {
      await page.goto(path);
      const panel = page.locator(".close img[data-photo]");
      await expect(panel, path).toHaveCount(1);
      await expect(panel, path).toHaveAttribute("data-photo", "c0025");
      const view = await panel.evaluate((e) => {
        const img = e as HTMLImageElement, box = img.getBoundingClientRect(), ratio = Number(img.getAttribute("width")) / Number(img.getAttribute("height"));
        const w = Math.max(box.width, box.height * ratio), h = w / ratio;
        const [px, py] = getComputedStyle(img).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
        const x0 = ((w - box.width) * px) / w, y0 = ((h - box.height) * py) / h;
        return { x0, y0, x1: x0 + box.width / w, y1: y0 + box.height / h };
      });
      expect(view.x0 <= FACES.x0 && view.x1 >= FACES.x1 && view.y0 <= FACES.y0 && view.y1 >= FACES.y1, `${path} at ${width}: ${JSON.stringify(view)}`).toBe(true);
    }
  }
  await page.goto("/contact");
  await expect(page.locator(".close")).toHaveCount(0);
});
