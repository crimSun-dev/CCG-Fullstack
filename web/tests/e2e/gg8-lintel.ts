import type { Page } from "@playwright/test";

// How far the GG8 lintel's row reaches past the screen's right edge (≤ 0 when it fits).
export async function lintelOverflow(page: Page) {
  return page
    .locator(".gg8-lintel")
    .evaluate((l) => Math.max(...[...l.children].map((c) => c.getBoundingClientRect().right)) - innerWidth);
}
