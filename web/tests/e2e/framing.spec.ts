import { expect, test } from "@playwright/test";

// ccg-public-site: "The CK Song portrait frame is unchanged". Recorded on 2 Dec 2026 from the build
// before any framing CSS was added (task 7.1); the photographic layer must leave it exactly so.
const PINNED = {
  390: {
    maskImage: "linear-gradient(rgba(0, 0, 0, 0), rgb(0, 0, 0) 14%, rgb(0, 0, 0) 56%, rgba(0, 0, 0, 0))",
    filter: "saturate(0.92) contrast(1.04)",
    maxWidth: "none",
  },
  1440: {
    maskImage:
      "linear-gradient(90deg, rgba(0, 0, 0, 0), rgb(0, 0, 0) 28%, rgb(0, 0, 0) 84%, rgba(0, 0, 0, 0)), linear-gradient(rgba(0, 0, 0, 0), rgb(0, 0, 0) 16%, rgb(0, 0, 0) 68%, rgba(0, 0, 0, 0))",
    filter: "saturate(0.92) contrast(1.04)",
    maxWidth: "544px",
  },
} as const;

for (const width of [390, 1440] as const) {
  test(`the CK Song portrait on /coach renders as before at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/coach");
    const style = await page.locator(".coach__portrait").evaluate((el) => {
      const s = getComputedStyle(el);
      return { maskImage: s.maskImage || s.webkitMaskImage, filter: s.filter, maxWidth: s.maxWidth };
    });
    expect(style).toEqual(PINNED[width]);
    await expect(page.locator(".coach__portrait")).toHaveAttribute("src", /\/brand\/ck-song\.jpg$/);
  });
}
