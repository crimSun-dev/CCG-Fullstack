import { expect, test } from "@playwright/test";

// Phase 2: the public read path, checked as raw HTML before any client bundle runs.

test("test_group_coaching_html_contains_capacity", async ({ request }) => {
  const res = await request.get("/programs/group-coaching");
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain("Maximum 20 persons");
  expect(html).toContain("4 sessions");
  expect(html).not.toContain("USD");
  expect(html).not.toContain("1,200");
});

test("test_internship_path_is_404", async ({ page }) => {
  for (const path of ["/programs/internship", "/programs/camp", "/programs/kenity", "/programs/university"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(404);
    await expect(page.locator("main")).not.toContainText(/internship|camp|kenity|university/i);
  }
  for (const path of ["/internship", "/camp", "/kenity", "/university"]) {
    expect((await page.goto(path))?.status(), path).toBe(404);
  }
});

test("test_home_html_has_founder_and_wordmark", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain("CK Song");
  expect(html).toContain("CK Coaching Group");
  expect(html).toContain('alt="CK Coaching Group"');
});

test("test_philosophy_page_has_vision_and_logo_line", async ({ request }) => {
  const html = await (await request.get("/philosophy")).text();
  expect(html).toContain("Our vision is to unlock the potential");
  expect(html).toContain("Our mission is to grow by growing others");
  expect(html).toContain("CK Coaching Group");
  expect(html).not.toContain("dolor sit amet");
});

test("test_contact_page_has_no_bank_account", async ({ page }) => {
  await page.goto("/contact");
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/mandiri/i);
  expect(text).not.toMatch(/\b\d[\d\s-]{9,}\d\b/); // account-number shaped run of 10+ digits
  await expect(page.locator("address")).toContainText("Jalur Sutera Boulevard Kav. 28A");
});

test("team page has Erry's role from the deck and no card contact", async ({ request }) => {
  const html = await (await request.get("/team")).text();
  expect(html).toContain("Erry Sunarli");
  expect(html).toContain("GM Indonesia");
  expect(html).not.toContain("Director | Executive Coach");
  expect(html).not.toContain("kmk.co.id");
  expect(html).toContain("GM Korea");
});

test("team page lists the five people in order, with Draven's portfolio in a new tab", async ({ page }) => {
  await page.goto("/team");
  const team = page.locator("ul.team");
  await expect(team.locator("> li h2")).toHaveText(["CK Song", "Erry Sunarli", "Sandi Benedicta", "JS OH", "Draven Chen"]);
  const draven = team.locator('li[data-person="Draven Chen"]');
  await expect(draven).toContainText("Lead Developer");
  const link = draven.locator('a[href="https://crimsun-dev.github.io/portfolio/"]');
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  await expect(link).toHaveAccessibleName(/opens in a new tab/);
  const erry = team.locator('li[data-person="Erry Sunarli"]');
  await expect(erry).toContainText("GM Indonesia");
  const site = erry.locator('a[href="https://www.errysunarli.com/"]');
  await expect(site).toHaveAttribute("target", "_blank");
  await expect(site).toHaveAttribute("rel", "noopener noreferrer");
  await expect(site).toHaveAccessibleName(/opens in a new tab/);
  await expect(team.locator('a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0);
  expect(await team.innerHTML()).not.toMatch(/mailto:|tel:|@[a-z0-9-]+\.[a-z]{2,}/i);
});

test("why page has the seven deck pressures and cited stats", async ({ page }) => {
  await page.goto("/why");
  await expect(page.locator("ol > li")).toHaveCount(7);
  await expect(page.locator("main")).toContainText("PwC, 27th Annual Global CEO Survey, Asia Pacific");
});

for (const path of ["/", "/contact"]) {
  test(`no horizontal overflow at phone width on ${path} @narrow`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("Home's cited figures stand at their real value wherever the reader stops", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/");
  const figures = page.locator(".figure__num");
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 300) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(30);
    expect(await figures.allInnerTexts(), `at ${y}px`).toEqual(["63", "30"]);
  }
});

for (const width of [700, 768, 1024, 1161, 1280, 1366, 1440]) {
  test(`no CEO-pressure label is cut off on Home at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const out = await page.locator(".why-home .orbit__label").evaluateAll((els) =>
      els.filter((e) => { const r = e.getBoundingClientRect(); return r.left < 4 || r.right > document.documentElement.clientWidth - 4; }).map((e) => e.textContent));
    expect(out).toEqual([]);
    const hits = await page.evaluate(() => {
      const labels = [...document.querySelectorAll(".why-home .orbit__label")].map((e) => e.getBoundingClientRect());
      const figures = [...document.querySelectorAll(".why-home .figure")].map((e) => e.getBoundingClientRect());
      return labels.filter((l) => figures.some((f) => l.left < f.right && l.right > f.left && l.top < f.bottom && l.bottom > f.top)).length;
    });
    expect(hits, "labels over the figures").toBe(0);
  });
}

test("the whole program row opens its program", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const photo = page.locator(".program-rows > li").nth(1).locator("img[data-photo]");
  await photo.scrollIntoViewIfNeeded();
  const box = (await photo.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/programs\/group-coaching$/);
});
