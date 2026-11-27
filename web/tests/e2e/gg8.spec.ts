import { expect, test, type Page } from "@playwright/test";
import { hashPassword } from "../../src/lib/session-service";
import { freshIp, gg8, prisma } from "./fixtures";

// The GG8 section: separate from the CCG site, public overview and membership listing, and the
// membership application with a CCG account, stored in GG8's own database.

const PASSWORD = "gg8 e2e password long enough";
const MEMBER = { email: "gg8-e2e-member@test.ccg", name: "Rina Wijaya" };
const STAFF = { email: "gg8-e2e-staff@test.ccg", name: "GG8 Staff" };
const REGISTERED = "gg8-e2e-new@test.ccg";
const APPLY = "/gg8/membership/apply";

test.beforeAll(async () => {
  const passwordHash = await hashPassword(PASSWORD);
  for (const [role, a] of [["MEMBER", MEMBER], ["STAFF", STAFF]] as const) {
    await prisma.adminUser.upsert({
      where: { email: a.email },
      create: { email: a.email, name: a.name, role, passwordHash },
      update: { name: a.name, role, passwordHash },
    });
  }
  await prisma.adminSession.deleteMany({ where: { user: { email: REGISTERED } } });
  await prisma.adminUser.deleteMany({ where: { email: REGISTERED } });
  await gg8.membershipAttempt.deleteMany();
  await gg8.membershipApplication.deleteMany();
});

test.afterAll(async () => {
  await prisma.$disconnect();
  await gg8.$disconnect();
});

async function signIn(page: Page, email: string, from = `/login?next=${APPLY}`) {
  await page.goto(from);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function hasNoCcgChrome(page: Page) {
  await expect(page.locator(".site-head")).toHaveCount(0);
  await expect(page.locator(".site-foot")).toHaveCount(0);
  await expect(page.locator('link[rel="stylesheet"]')).toHaveCount(0);
  await expect(page).not.toHaveTitle(/CK Coaching Group/);
}

test.describe("separate from the CCG site", () => {
  test("the overview is public, bare, and links to the membership", async ({ page }) => {
    const res = await page.goto("/gg8");
    expect(res?.status()).toBe(200);
    await hasNoCcgChrome(page);
    await expect(page).toHaveTitle("Grand Golf Business Training Club");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Grand Golf Business Training Club");
    await expect(page.getByText(/^Draft agenda/)).toBeVisible();
    await expect(page.getByText("Registration & Welcome Coffee")).toBeVisible();
    await expect(page.getByText("Clubhouse Networking & Closing")).toBeVisible();
    await expect(page.getByRole("link", { name: "GG8 TC Membership" }).first()).toHaveAttribute("href", "/gg8/membership");
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test("CCG pages keep their chrome and have no GG8 link", async ({ page }) => {
    for (const path of ["/", "/contact", "/privacy"]) {
      await page.goto(path);
      await expect(page.locator(".site-head")).toHaveCount(1);
      await expect(page.locator('a[href^="/gg8"]')).toHaveCount(0);
      await expect(page.locator("body")).not.toContainText("GG8 TC");
    }
  });

  test("a signed-in account's /account page has no GG8 link", async ({ page }) => {
    await signIn(page, MEMBER.email, "/login");
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.locator('a[href^="/gg8"]')).toHaveCount(0);
  });

  test("the former GG8 pages are gone", async ({ request }) => {
    expect((await request.get("/gg8/contact")).status()).toBe(404);
    expect((await request.post("/gg8/enquiries", { data: {} })).status()).toBe(404);
  });

  test("an unknown address gets CCG's 404, and an unknown /gg8 address gets GG8's", async ({ page }) => {
    for (const path of ["/no-such-page", "/programs/internship"]) {
      expect((await page.goto(path))?.status(), path).toBe(404);
      await expect(page.locator(".site-head")).toHaveCount(1);
    }
    expect((await page.goto("/gg8/no-such-page"))?.status()).toBe(404);
    await hasNoCcgChrome(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  });
});

test.describe("the membership listing", () => {
  test("is public, with one plan at Rp 5.000.000 per month", async ({ page }) => {
    const res = await page.goto("/gg8/membership");
    expect(res?.status()).toBe(200);
    await hasNoCcgChrome(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Grand Golf Business Training Club Membership");
    await expect(page.getByText("Rp 5.000.000 per month")).toBeVisible();
    await expect(page.getByText(/open only to a CEO, a business owner or a general manager/)).toBeVisible();
    await expect(page.getByText(/limited to 48 places/)).toBeVisible();
    await expect(page.getByText(/This site takes no payment/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Apply for membership" })).toHaveAttribute("href", APPLY);
    const amounts = (await page.locator("body").innerText()).match(/Rp\s?[\d.]+/g) ?? [];
    expect(amounts).toEqual(["Rp 5.000.000"]);
  });
});

test.describe("applying without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a signed-out visitor is sent to sign in, and registering returns to the application", async ({ page }) => {
    const res = await page.request.get(APPLY, { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers()["location"]).toBe(`/login?next=${APPLY}`);

    await page.goto(APPLY);
    await expect(page).toHaveURL(/\/login\?next=\/gg8\/membership\/apply$/);
    await page.getByRole("link", { name: "Create an account" }).click();
    await page.getByLabel("Full name").fill("New Applicant");
    await page.getByLabel("Email").fill(REGISTERED);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/gg8\/membership\/apply$/);
    expect((await prisma.adminUser.findUniqueOrThrow({ where: { email: REGISTERED } })).role).toBe("MEMBER");
  });

  test("a MEMBER applies, the row is in the GG8 database, and staff see it", async ({ page, browser }) => {
    const leadsBefore = await prisma.lead.count();
    await page.setExtraHTTPHeaders({ "x-forwarded-for": freshIp() });
    await signIn(page, MEMBER.email);
    await expect(page).toHaveURL(/\/gg8\/membership\/apply$/);
    await hasNoCcgChrome(page);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await expect(page.getByText(`Applying as ${MEMBER.name} (${MEMBER.email})`)).toBeVisible();
    await expect(page.getByText("Rp 5.000.000 per month")).toBeVisible();

    await page.getByLabel("Position").selectOption("OWNER");
    await page.getByLabel("Company", { exact: true }).fill("PT Contoh");
    await page.getByLabel("Phone").fill("+62 812 0000 0000");
    await page.getByLabel("Message (optional)").fill("GG8 e2e application");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Send application" }).click();

    await expect(page).toHaveURL(/\/gg8\/membership\/apply\?application=sent$/);
    await expect(page.getByText("Thank you. Your application is in.")).toBeVisible();
    await expect(page.getByText(/Your application is already with GG8 TC/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Send application" })).toHaveCount(0);

    const row = await gg8.membershipApplication.findFirstOrThrow({ where: { accountEmail: MEMBER.email } });
    expect(row).toMatchObject({ position: "OWNER", company: "PT Contoh", planCode: "gg8-monthly", priceIdr: 5_000_000, status: "SUBMITTED" });
    expect(await prisma.lead.count()).toBe(leadsBefore);

    const staff = await browser.newContext({ javaScriptEnabled: false });
    const staffPage = await staff.newPage();
    await signIn(staffPage, STAFF.email, "http://localhost:3200/login");
    await staffPage.goto("http://localhost:3200/gg8/staff");
    await expect(staffPage.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    const tableRow = staffPage.locator("tr", { hasText: "GG8 e2e application" });
    for (const cell of [MEMBER.name, MEMBER.email, "OWNER", "PT Contoh", "gg8-monthly", "5000000", "SUBMITTED"]) {
      await expect(tableRow).toContainText(cell);
    }
    await staff.close();
  });

  test("a MEMBER cannot open the staff page, and a stranger is sent to sign in", async ({ page, browser }) => {
    const stranger = await browser.newContext();
    const res = await stranger.request.get("http://localhost:3200/gg8/staff", { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers()["location"]).toBe("/login");
    await stranger.close();

    await signIn(page, MEMBER.email, "/login");
    await page.goto("/gg8/staff");
    await expect(page).toHaveURL(/\/gg8$/);
  });
});
