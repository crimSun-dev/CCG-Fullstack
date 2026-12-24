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
  const sandi = team.locator('li[data-person="Sandi Benedicta"]');
  await expect(sandi).toContainText("Creation Director");
  await expect(sandi).toContainText("Sandi is also one of its coaches.");
  const site = erry.locator('a[href="https://www.errysunarli.com/"]');
  await expect(site).toHaveAttribute("target", "_blank");
  await expect(site).toHaveAttribute("rel", "noopener noreferrer");
  await expect(site).toHaveAccessibleName(/opens in a new tab/);
  await expect(team.locator('a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0);
  expect(await team.innerHTML()).not.toMatch(/mailto:|tel:|@[a-z0-9-]+\.[a-z]{2,}/i);
});

test("CK Song is Head of Coach on every page that shows his role, and founder in the welcome note", async ({ page }) => {
  await page.goto("/coach");
  await expect(page.locator(".coach__lead").first().locator(".coach__role")).toHaveText("Head of Coach");
  await page.goto("/team");
  await expect(page.locator('li[data-person="CK Song"]')).toContainText("Head of Coach");
  await expect(page.locator('li[data-person="Erry Sunarli"] img')).toHaveAttribute("src", /\/photos\/p-erry-512\.webp$/);
  await expect(page.locator('li[data-person="Sandi Benedicta"] img')).toHaveAttribute("src", /\/photos\/p-sandi-512\.webp$/);
  await page.goto("/");
  await expect(page.locator(".team-home__list li").first().locator(".team-home__role")).toHaveText("Head of Coach");
  await expect(page.locator(".team-home__list img[data-photo='p-erry']")).toHaveAttribute("src", /\/photos\/p-erry-512\.webp$/);
  await expect(page.locator(".welcome__sign")).toHaveText("CK Song, PhD, CCG Founder");
});

const SANDI_BIO = "Sandi Benedicta is Creation Director at CK Coaching Group (CCG). Sandi is also one of its coaches.";

for (const width of [390, 1024, 1440]) {
  test(`the coach page presents CK Song, Erry Sunarli, Sandi Benedicta, then the benefits, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/coach");
    await expect(page.locator("h1")).toHaveText("The coach");
    await expect(page.locator("main h2").filter({ hasText: /CK Song|Erry|Sandi|benefits/ })).toHaveText(["CK Song, PhD", "Erry Sunarli", "Sandi Benedicta", "Coaching program benefits"]);
    const erry = page.locator('section[data-person="Erry Sunarli"]');
    await expect(erry.locator(".coach__tagline")).toHaveText("Speaker, author and guest lecturer");
    await expect(erry.locator(".coach__role")).toHaveText("GM Indonesia");
    await expect(erry.locator(".coach__bio")).toContainText("Universitas Gadjah Mada");
    const sandi = page.locator('section[data-person="Sandi Benedicta"]');
    await expect(sandi.locator(".coach__tagline")).toHaveCount(0);
    await expect(sandi.locator(".coach__role")).toHaveText("Creation Director");
    await expect(sandi.locator(".coach__bio")).toHaveText(SANDI_BIO);

    for (const person of [erry, sandi]) {
      await expect(person.locator("button")).toHaveCount(0);
      expect(await person.innerHTML()).not.toMatch(/mailto:|tel:|@[a-z0-9-]+\.[a-z]{2,}/i);
      const photo = person.locator("img");
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
      expect(await photo.evaluate((i) => [getComputedStyle(i).animationName, i.closest("[data-photos]")])).toEqual(["none", null]);
      const img = (await photo.boundingBox())!;
      const name = (await person.locator("h2").boundingBox())!;
      if (width === 390) {
        // Photograph first; the name may rise into its faded floor, well under the face (the top 40% of it).
        expect(img.y).toBeLessThan(name.y);
        expect(name.y).toBeGreaterThan(img.y + img.height * 0.6);
      } else expect(name.x + name.width).toBeLessThanOrEqual(img.x + 1);
    }
    // Sandi's photograph has the frame of Erry's, and is never enlarged.
    const [erryBox, sandiBox] = [(await erry.locator("img").boundingBox())!, (await sandi.locator("img").boundingBox())!];
    expect(Math.abs(sandiBox.width - erryBox.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(sandiBox.height - erryBox.height)).toBeLessThanOrEqual(1);
    expect(sandiBox.width).toBeLessThanOrEqual(900);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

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
