import { expect, test } from "@playwright/test";
import { EVENT_FRAMES, framesFor, type PhotoPage } from "../../src/content/photos";
import { BUDGET, photoReport, violations, type Width } from "./photo-checks";

// The shared photograph checks, page by page. Pages join this list as their photographs are placed
// (tasks 8.x and 9.x).
const PAGES = ["/", "/team"];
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
    const own = framesFor(path as PhotoPage).map((f) => f.id);
    for (const id of own) expect(shown.has(id), `${path} is missing ${id}`).toBe(true);
    const elsewhere = EVENT_FRAMES.filter((f) => f.page !== path && f.page !== "enquire-band").map((f) => f.id);
    expect(elsewhere.filter((id) => shown.has(id)), `${path} shows frames placed elsewhere`).toEqual([]);
  });
}

test("the checks catch an oversized photograph", async ({ browser, baseURL }) => {
  // Eight full-width files (about 1.6 MB, fetched for real) added to Home: the phone budget must fail.
  const big = ["c0033", "c0035", "c0051", "c0053", "c0045", "c0048", "s0153", "s0151"].map((id) => `${baseURL}/photos/${id}-1920.webp`);
  const report = await photoReport(browser, `${baseURL}/`, 390, big);
  expect(report.photoBytes).toBeGreaterThan(BUDGET[390]);
  expect(violations(report, 390).some((v) => v.startsWith("photo bytes"))).toBe(true);
});
