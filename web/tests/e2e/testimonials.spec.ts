import { expect, test, type Page } from "@playwright/test";
import { listAllForStaff } from "../../src/content/testimonials";

// ccg-public-site: "A testimonial is public only with a recorded approval". No unapproved wording
// may reach a public page's HTML or the framework payload sent with it. The specs reach the drafts
// through the preview's reader only to know what must be absent.

const PUBLIC_ROUTES = [
  "/",
  "/why",
  "/philosophy",
  "/coach",
  "/programs",
  "/programs/leadership-advisory",
  "/programs/group-coaching",
  "/programs/premium-coaching",
  "/team",
  "/locations",
  "/contact",
  "/privacy",
  "/no-such-page",
];

// Fragments without apostrophes or quotes, so HTML and JSON escaping cannot hide a match.
const DRAFT_FRAGMENTS = listAllForStaff()
  .filter((t) => t.status === "draft")
  .map((t) => t.text.split(/['’"“”]/).sort((a, b) => b.length - a.length)[0].trim());

test("no unapproved testimonial wording reaches any public page or its payload", async ({ request }) => {
  expect(DRAFT_FRAGMENTS).toHaveLength(6);
  for (const path of PUBLIC_ROUTES) {
    const variants: Record<string, string>[] = [{}, { RSC: "1" }];
    for (const headers of variants) {
      const body = await (await request.get(path, { headers })).text();
      for (const fragment of DRAFT_FRAGMENTS) expect(body, `${path} ${JSON.stringify(headers)}`).not.toContain(fragment);
      expect(body, path).not.toContain("In their words");
      expect(body, path).not.toContain("testimonials__");
    }
  }
});

test("the staff preview needs sign-in and returns no wording when signed out", async ({ request, page }) => {
  const res = await request.get("/admin/testimonials", { maxRedirects: 0 });
  expect([303, 307, 308]).toContain(res.status());
  expect(res.headers()["location"]).toMatch(/\/login$/);
  const body = await res.text();
  for (const fragment of DRAFT_FRAGMENTS) expect(body).not.toContain(fragment);

  await page.goto("/admin/testimonials");
  await expect(page).toHaveURL(/\/login$/);
  for (const fragment of DRAFT_FRAGMENTS) await expect(page.locator("body")).not.toContainText(fragment);
});

async function login(page: Page) {
  const { EDITOR } = await import("./fixtures");
  await page.goto("/login");
  await page.getByLabel("Email").fill(EDITOR.email);
  await page.getByLabel("Password").fill(EDITOR.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test("signed-in staff see every testimonial, drafts marked", async ({ page }) => {
  await login(page);
  await page.goto("/admin/testimonials");
  const rows = page.locator(".testimonial-preview > li");
  await expect(rows).toHaveCount(listAllForStaff().length);
  await expect(page.locator('.testimonial-preview > li[data-status="draft"] .testimonial-preview__status')).toHaveText(
    Array(6).fill("Draft, not approved"),
  );
  const robots = await page.locator('meta[name="robots"]').getAttribute("content");
  expect(robots).toMatch(/noindex/);
});
