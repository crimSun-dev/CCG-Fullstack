import { expect, test, type Page } from "@playwright/test";
import { hashPassword } from "../../src/lib/session-service";
import { freshIp, cSuite, prisma } from "./fixtures";
import { lintelOverflow } from "./c-suite-lintel";

// The GG8 section: separate from the CCG site, public pages built from the two decks, its own
// sign-in page for CCG accounts, and the membership application stored in GG8's own database.

const PASSWORD = "cSuite e2e password long enough";
const MEMBER = { email: "cs-e2e-member@test.ccg", name: "Rina Wijaya" };
const STAFF = { email: "cs-e2e-staff@test.ccg", name: "GG8 Staff" };
const ADMIN = { email: "cs-e2e-admin@test.ccg", name: "GG8 Admin" };
const LIFE = { email: "cs-e2e-life@test.ccg", name: "Budi Santoso" };
const REGISTERED = "cs-e2e-new@test.ccg";
const APPLY = "/c-suite/membership/apply";
const PUBLIC_PAGES = ["/c-suite", "/c-suite/program", "/c-suite/about", "/c-suite/membership", "/c-suite/sign-in"];

test.beforeAll(async () => {
  const passwordHash = await hashPassword(PASSWORD);
  for (const [role, a] of [["MEMBER", MEMBER], ["STAFF", STAFF], ["ADMIN", ADMIN], ["MEMBER", LIFE]] as const) {
    await prisma.adminUser.upsert({
      where: { email: a.email },
      create: { email: a.email, name: a.name, role, passwordHash },
      update: { name: a.name, role, passwordHash },
    });
  }
  await prisma.adminSession.deleteMany({ where: { user: { email: REGISTERED } } });
  await prisma.adminUser.deleteMany({ where: { email: REGISTERED } });
  await cSuite.membershipPayment.deleteMany();
  await cSuite.membership.deleteMany();
  await cSuite.membershipAttempt.deleteMany();
  await cSuite.membershipApplication.deleteMany();
  await prisma.rateLimitCounter.deleteMany();
});

test.afterAll(async () => {
  await prisma.$disconnect();
  await cSuite.$disconnect();
});

// Signs in on the GG8 section's own sign-in page.
async function signIn(page: Page, email: string, from = `/c-suite/sign-in?next=${APPLY}`) {
  await page.goto(from);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function hasNoCcgChrome(page: Page) {
  await expect(page.locator(".site-head")).toHaveCount(0);
  await expect(page.locator(".site-foot")).toHaveCount(0);
  // GG8 has its own stylesheet since the design pass; CCG's world must not leak in.
  await expect(page.locator("body.c-suite")).toHaveCount(1);
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).not.toMatch(/archivo/i);
  await expect(page).not.toHaveTitle(/CK Coaching Group/);
}

test.describe("separate from the CCG site", () => {
  test("every public GG8 page is bare, carries the GG8 nav, and never mentions SWA", async ({ page }) => {
    for (const path of PUBLIC_PAGES) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await hasNoCcgChrome(page);
      const nav = page.getByRole("navigation", { name: "GG8 TC" });
      for (const [href, label] of [["/c-suite", "Home"], ["/c-suite/program", "Program"], ["/c-suite/about", "About"], ["/c-suite/membership", "Membership"]]) {
        await expect(nav.getByRole("link", { name: label, exact: true }), path).toHaveAttribute("href", href);
      }
      await expect(page.locator("body"), path).not.toContainText(/\bSWA\b/);
    }
  });

  // Amended by update-ccg-site-photos-testimonials-programs: the Programs tile on / is the one
  // permitted CCG link to GG8 TC. Header and footer still carry none, and no page says "GG8 TC".
  test("CCG pages keep their chrome and have no GG8 link", async ({ page }) => {
    for (const [path, links] of [["/", 1], ["/contact", 0], ["/privacy", 0]] as const) {
      await page.goto(path);
      await expect(page.locator(".site-head")).toHaveCount(1);
      await expect(page.locator('a[href^="/c-suite"]'), path).toHaveCount(links);
      await expect(page.locator('.site-head a[href^="/c-suite"], .site-foot a[href^="/c-suite"]'), path).toHaveCount(0);
      if (links) await expect(page.locator('.programs-home [data-partner="c-suite"] a[href="/c-suite"]'), path).toHaveCount(1);
      await expect(page.locator("body")).not.toContainText("GG8 TC");
    }
  });

  test("the former GG8 pages are gone", async ({ request }) => {
    expect((await request.get("/c-suite/contact")).status()).toBe(404);
    expect((await request.post("/c-suite/enquiries", { data: {} })).status()).toBe(404);
  });

  test("the former section address redirects permanently, keeping the query and the method", async ({ request }) => {
    const home = await request.get("/gg8", { maxRedirects: 0 });
    expect(home.status()).toBe(308);
    expect(home.headers().location).toBe("/c-suite");
    const deep = await request.get("/gg8/membership/apply?application=sent", { maxRedirects: 0 });
    expect(deep.status()).toBe(308);
    expect(deep.headers().location).toBe("/c-suite/membership/apply?application=sent");
    // 308, not 301/302: the browser re-sends a cached form's POST to the new address.
    const post = await request.post("/gg8/membership/applications", { maxRedirects: 0, form: { position: "CEO" } });
    expect(post.status()).toBe(308);
    expect(post.headers().location).toBe("/c-suite/membership/applications");
    expect((await request.get("/c-suite")).status()).toBe(200);
  });

  test("an unknown address gets CCG's 404, and an unknown /c-suite address gets GG8's", async ({ page }) => {
    for (const path of ["/no-such-page", "/programs/internship"]) {
      expect((await page.goto(path))?.status(), path).toBe(404);
      await expect(page.locator(".site-head")).toHaveCount(1);
    }
    expect((await page.goto("/c-suite/no-such-page"))?.status()).toBe(404);
    await hasNoCcgChrome(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page not found");
  });
});

test.describe("the content from the two decks", () => {
  test("home: the club, its pillars, the value and the closing line", async ({ page }) => {
    await page.goto("/c-suite");
    await expect(page).toHaveTitle("Grand Golf Business Training Club");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Grand Golf Business Training Club");
    await expect(page.getByText("Business Training + Golf", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Executive learning on and off the course" })).toBeVisible();
    for (const pillar of ["01 Learn", "02 Connect", "03 Play"]) await expect(page.getByRole("heading", { name: pillar })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Why convene this group?" })).toBeVisible();
    await expect(page.getByText("Satu hari yang menggabungkan insight bisnis dan relasi bernilai.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "ONE DAY. LONG-TERM VALUE." })).toBeVisible();
    await expect(page.getByText("By CCG", { exact: true })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test("program: the eight-stop draft day, the masterclass, the course and the guest experience", async ({ page }) => {
    await page.goto("/c-suite/program");
    await expect(page.getByRole("heading", { name: "Eight stops in one day" })).toBeVisible();
    await expect(page.getByText("Draft timing, subject to venue and golf format.")).toBeVisible();
    await expect(page.locator("#cs-agenda ~ ol li, section:has(#cs-agenda) ol li")).toHaveCount(8);
    await expect(page.getByText("Registration & welcome coffee")).toBeVisible();
    await expect(page.getByText("Clubhouse networking & closing")).toBeVisible();
    for (const h of ["Frame", "Explore", "Apply", "Pair the teams", "Invite", "Connect"]) {
      await expect(page.getByRole("heading", { name: h, exact: true })).toBeVisible();
    }
    await expect(page.getByText(/Leadership • Strategy • Growth • Innovation • AI & Transformation/)).toBeVisible();
  });

  test("about: identity, the name lineup, CCG's delivery, outcomes and the first event", async ({ page }) => {
    await page.goto("/c-suite/about");
    await expect(page.getByRole("heading", { name: "Gold, white and green" })).toBeVisible();
    for (const name of [
      "Grand Golf Business Training Club",
      "Golden G8 (Gate) Training Club",
      "Grand Golf 8 Training Club",
      "Go Go Training Club",
      "Golf Group 8 Training Club",
    ]) {
      await expect(page.locator("dt", { hasText: name }).first()).toBeVisible();
    }
    await expect(page.getByRole("heading", { name: "Good Game" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Delivered by CCG" })).toBeVisible();
    await expect(page.getByText("Masterclass design and facilitation")).toBeVisible();
    await expect(page.getByRole("heading", { name: "What success looks like" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "The first GG8 event" })).toBeVisible();
  });

  test("membership: one plan at Rp 5.000.000 per month, and how to join", async ({ page }) => {
    await page.goto("/c-suite/membership");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Grand Golf Business Training Club Membership");
    await expect(page.getByText("Rp 5.000.000 per month").first()).toBeVisible();
    await expect(page.getByText(/open only to a CEO, a business owner or a general manager/)).toBeVisible();
    await expect(page.getByText(/limited to 48 places/)).toBeVisible();
    await expect(page.getByText(/This site takes no payment/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Apply for membership" })).toHaveAttribute("href", APPLY);
    await expect(page.getByRole("link", { name: "Sign in with your CCG account" }).last()).toHaveAttribute(
      "href",
      `/c-suite/sign-in?next=${APPLY}`,
    );
    const amounts = new Set((await page.locator("body").innerText()).match(/Rp\s?[\d.]+/g) ?? []);
    expect([...amounts]).toEqual(["Rp 5.000.000"]);
  });
});

test.describe("signing in with a CCG account, and applying, without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the apply page sends a signed-out visitor to the GG8 sign-in page", async ({ page }) => {
    const res = await page.request.get(APPLY, { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers()["location"]).toBe(`/c-suite/sign-in?next=${APPLY}`);

    await page.goto(APPLY);
    await expect(page).toHaveURL(/\/c-suite\/sign-in\?next=\/c-suite\/membership\/apply$/);
    await hasNoCcgChrome(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sign in with your CCG account");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await expect(page.getByRole("link", { name: "Create a CCG account" })).toHaveAttribute("href", `/register?next=${APPLY}`);
  });

  test("wrong credentials stay on the GG8 sign-in page", async ({ page }) => {
    await page.goto(`/c-suite/sign-in?next=${APPLY}`);
    await page.getByLabel("Email").fill(MEMBER.email);
    await page.getByLabel("Password").fill("not the password at all");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/c-suite\/sign-in\?next=\/c-suite\/membership\/apply&error=signin$/);
    await expect(page.getByRole("alert")).toHaveText("Email or password is incorrect.");
  });

  test("a new visitor creates a CCG account from the GG8 sign-in page and comes back to apply", async ({ page }) => {
    await page.goto(`/c-suite/sign-in?next=${APPLY}`);
    await page.getByRole("link", { name: "Create a CCG account" }).click();
    await page.getByLabel("Full name").fill("New Applicant");
    await page.getByLabel("Email").fill(REGISTERED);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/c-suite\/membership\/apply$/);
    expect((await prisma.adminUser.findUniqueOrThrow({ where: { email: REGISTERED } })).role).toBe("MEMBER");
  });

  test("a MEMBER signs in on GG8, applies, the row is in the GG8 database, and staff see it", async ({ page, browser }) => {
    const leadsBefore = await prisma.lead.count();
    await page.setExtraHTTPHeaders({ "x-forwarded-for": freshIp() });
    await signIn(page, MEMBER.email);
    await expect(page).toHaveURL(/\/c-suite\/membership\/apply$/);
    await hasNoCcgChrome(page);
    await expect(page.getByText(`Signed in with your CCG account as ${MEMBER.name}.`)).toBeVisible();
    // the signed-in lintel is the widest; it must still fit the narrowest desktops
    for (const width of [961, 1024, 1280]) {
      await page.setViewportSize({ width, height: 720 });
      expect(await lintelOverflow(page), `${width} wide`).toBeLessThanOrEqual(0);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.getByText(`Applying as ${MEMBER.name} (${MEMBER.email})`)).toBeVisible();

    await page.getByLabel("Position").selectOption("OWNER");
    await page.getByLabel("Company", { exact: true }).fill("PT Contoh");
    await page.getByLabel("Phone").fill("+62 812 0000 0000");
    await page.getByLabel("Message (optional)").fill("GG8 e2e application");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Send application" }).click();

    await expect(page).toHaveURL(/\/c-suite\/membership\/apply\?application=sent$/);
    await expect(page.getByText("Thank you. Your application is in.")).toBeVisible();
    await expect(page.getByText(/Your application is already with GG8 TC/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Send application" })).toHaveCount(0);

    const row = await cSuite.membershipApplication.findFirstOrThrow({ where: { accountEmail: MEMBER.email } });
    expect(row).toMatchObject({ position: "OWNER", company: "PT Contoh", planCode: "gg8-monthly", priceIdr: 5_000_000, status: "SUBMITTED" });
    expect(await prisma.lead.count()).toBe(leadsBefore);

    const staff = await browser.newContext({ javaScriptEnabled: false });
    const staffPage = await staff.newPage();
    await signIn(staffPage, STAFF.email, "http://localhost:3200/c-suite/sign-in");
    await expect(staffPage).toHaveURL(/\/c-suite\/membership$/);
    await staffPage.goto("http://localhost:3200/c-suite/staff");
    const tableRow = staffPage.locator("tr", { hasText: "GG8 e2e application" });
    for (const cell of [MEMBER.name, MEMBER.email, "OWNER", "PT Contoh", "gg8-monthly", "5000000", "SUBMITTED"]) {
      await expect(tableRow).toContainText(cell);
    }
    await staff.close();
  });

  test("signing out stays in the GG8 section", async ({ page }) => {
    await signIn(page, MEMBER.email, "/c-suite/sign-in");
    await expect(page).toHaveURL(/\/c-suite\/membership$/);
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/c-suite$/);
    await expect(page.getByRole("link", { name: "Sign in with your CCG account" }).first()).toBeVisible();
  });

  test("a MEMBER cannot open the staff page, and a stranger is sent to sign in", async ({ page, browser }) => {
    const stranger = await browser.newContext();
    const res = await stranger.request.get("http://localhost:3200/c-suite/staff", { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers()["location"]).toBe("/c-suite/sign-in");
    await stranger.close();

    await signIn(page, MEMBER.email, "/c-suite/sign-in");
    await page.goto("/c-suite/staff");
    await expect(page).toHaveURL(/\/c-suite$/);
  });
});

test.describe("the membership lifecycle, without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test.describe.configure({ mode: "serial" });

  async function apply(page: Page) {
    await page.getByLabel("Position").selectOption("CEO");
    await page.getByLabel("Company", { exact: true }).fill("PT Lifecycle");
    await page.getByLabel("Phone").fill("+62 811 1111 1111");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Send application" }).click();
    await expect(page).toHaveURL(/application=sent$/);
  }

  test("an applicant withdraws, then applies again", async ({ page }) => {
    await signIn(page, LIFE.email);
    await apply(page);
    await expect(page.getByText(/Your application is already with GG8 TC, since \d{1,2} \w+ \d{4}\./)).toBeVisible();
    await page.getByRole("button", { name: "Withdraw my application" }).click();
    await expect(page).toHaveURL(/application=withdrawn$/);
    await expect(page.getByRole("button", { name: "Send application" })).toBeVisible();
    await apply(page);
  });

  test("STAFF sees no decision controls; an ADMIN accepts and records a payment; the member sees it", async ({ page, browser }) => {
    const staff = await browser.newContext({ javaScriptEnabled: false });
    const staffPage = await staff.newPage();
    await signIn(staffPage, STAFF.email, "http://localhost:3200/c-suite/sign-in");
    await staffPage.goto("http://localhost:3200/c-suite/staff?status=SUBMITTED");
    await expect(staffPage.locator("tr", { hasText: "PT Lifecycle" })).toBeVisible();
    await expect(staffPage.getByRole("button", { name: "Accept" })).toHaveCount(0);
    await staffPage.goto("http://localhost:3200/c-suite/staff/members");
    await expect(staffPage.getByRole("button", { name: "Record payment" })).toHaveCount(0);
    await staff.close();

    const admin = await browser.newContext({ javaScriptEnabled: false });
    const adminPage = await admin.newPage();
    await signIn(adminPage, ADMIN.email, "http://localhost:3200/c-suite/sign-in");
    await adminPage.goto("http://localhost:3200/c-suite/staff?status=SUBMITTED");
    const row = adminPage.locator("tr", { hasText: "PT Lifecycle" });
    await row.getByRole("button", { name: "Accept" }).click();
    await expect(adminPage).toHaveURL(/\/c-suite\/staff\?done=accepted$/);
    await expect(adminPage.getByRole("status")).toHaveText("Application accepted; the membership is created.");

    await adminPage.goto("http://localhost:3200/c-suite/staff/members");
    const section = adminPage.getByRole("region", { name: LIFE.name });
    await expect(section).toContainText("PENDING_PAYMENT");
    const paidOn = await section.getByLabel("Paid on").inputValue();
    await section.getByLabel("Reference").fill("INV-E2E-1");
    await section.getByRole("button", { name: "Record payment" }).click();
    await expect(adminPage).toHaveURL(/done=payment$/);
    await expect(adminPage.getByRole("region", { name: LIFE.name })).toContainText("ACTIVE");
    await admin.close();

    // The member's own page: paid through the end of the month the payment was made in.
    const [y, mo] = paidOn.split("-").map(Number);
    const endOfMonth = new Date(Date.UTC(y!, mo!, 0));
    const expected = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(endOfMonth);
    await signIn(page, LIFE.email);
    await expect(page.getByText(`You are a member, paid through ${expected}.`)).toBeVisible();
    await expect(page.getByRole("button", { name: "Send application" })).toHaveCount(0);
  });

  test("a lapsed membership says so", async ({ page }) => {
    await cSuite.membership.updateMany({ where: { accountEmail: LIFE.email }, data: { paidThrough: new Date("2026-01-31T00:00:00Z") } });
    await signIn(page, LIFE.email);
    await expect(page.getByText("Your membership was paid through 31 January 2026, which has passed. We will contact you.")).toBeVisible();
  });

  test("the staff list pages by 50 and filters by status", async ({ browser }) => {
    const ids = Array.from({ length: 52 }, (_, i) => i);
    await cSuite.membershipApplication.createMany({
      data: ids.map((i) => ({
        accountId: crypto.randomUUID(),
        accountName: `Paging ${String(i).padStart(2, "0")}`,
        accountEmail: `paging${i}@example.com`,
        position: "GM",
        company: "PT Paging",
        phone: "0812",
        planCode: "gg8-monthly",
        priceIdr: 5_000_000,
        consentAt: new Date(),
        status: i % 2 === 0 ? "DECLINED" : "SUBMITTED",
        decidedAt: i % 2 === 0 ? new Date() : null,
        createdAt: new Date(Date.UTC(2026, 0, 1, 0, i)),
      })),
    });
    const admin = await browser.newContext({ javaScriptEnabled: false });
    const page = await admin.newPage();
    await signIn(page, ADMIN.email, "http://localhost:3200/c-suite/sign-in");
    await page.goto("http://localhost:3200/c-suite/staff");
    await expect(page.locator("tbody tr")).toHaveCount(50);
    await page.goto("http://localhost:3200/c-suite/staff?page=2");
    const total = await cSuite.membershipApplication.count();
    await expect(page.locator("tbody tr")).toHaveCount(total - 50);
    await page.goto("http://localhost:3200/c-suite/staff?status=DECLINED");
    const rows = page.locator("tbody tr");
    const n = await rows.count();
    for (let i = 0; i < n; i += 1) await expect(rows.nth(i)).toContainText("DECLINED");
    await expect(page.getByRole("button", { name: "Accept" })).toHaveCount(0);
    await admin.close();
  });
});
