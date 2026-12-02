import { expect, test } from "@playwright/test";

// The two partner tiles after the three catalog programs (ccg-public-site: "Programs lists two
// partner tiles after the three programs"; c-suite-site: "The Programs tile is the one C-Suite link").

const CATALOG = ["leadership-advisory", "group-coaching", "premium-coaching"];

const PAGES = [
  { path: "/", programs: ".programs-home", entries: ".program-rows > li" },
  { path: "/programs", programs: ".program-list", entries: ".program-list > section" },
];

for (const { path, programs, entries } of PAGES) {
  test(`${path} lists the three programs, then C-Suite, then K-nity`, async ({ page }) => {
    await page.goto(path);
    const rows = page.locator(entries);
    await expect(rows).toHaveCount(5);
    for (const [i, code] of CATALOG.entries()) {
      await expect(rows.nth(i).locator(`a[href="/programs/${code}"]`), code).toHaveCount(1);
    }
    await expect(rows.nth(3)).toHaveAttribute("data-partner", "c-suite");
    await expect(rows.nth(4)).toHaveAttribute("data-partner", "k-nity");
    await expect(rows.nth(3).getByRole("img", { name: "C-Suite Business Coaching & Golf" })).toBeVisible();
    await expect(rows.nth(4).getByRole("img", { name: "K-nity" })).toBeVisible();
  });

  test(`${path} has exactly one link to the club, inside Programs, in the same tab`, async ({ page }) => {
    await page.goto(path);
    const clubLinks = page.locator('a[href^="/c-suite"]');
    await expect(clubLinks).toHaveCount(1);
    await expect(page.locator(`${programs} a[href="/c-suite"]`)).toHaveCount(1);
    await expect(page.locator('a[href="/c-suite"]')).not.toHaveAttribute("target", /.*/);
    await expect(page.locator(".site-head a[href^='/c-suite'], .site-foot a[href^='/c-suite']")).toHaveCount(0);
  });

  test(`${path} sends K-nity to its own site in a new tab, without the opener`, async ({ page }) => {
    await page.goto(path);
    const link = page.locator(`${programs} a[href="https://k-nity.com"]`);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(link).toHaveAccessibleName(/K-nity.*opens in a new tab/);
  });

  test(`${path} partners are logos only, with no descriptive text`, async ({ page }) => {
    await page.goto(path);
    const tiles = page.locator("[data-partner]");
    await expect(tiles).toHaveCount(2);
    // Only the screen-reader note on K-nity's new tab.
    expect((await tiles.allTextContents()).map((s) => s.trim())).toEqual(["", "(opens in a new tab)"]);
    await expect(tiles.locator("img:not([data-photo^='l-'])")).toHaveCount(0);
  });
}

test("the partners have no pages of their own on the CCG site", async ({ request }) => {
  for (const path of ["/programs/kenity", "/programs/camp", "/programs/c-suite", "/kenity", "/camp"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});
