import { expect, test, type Page } from "@playwright/test";
import { hashPassword } from "../../src/lib/session-service";
import { freshIp, cSuite, prisma } from "./fixtures";
import { C_SUITE_NAMES } from "../../src/lib/c-suite-brand";
import { FORMER } from "../former-names";
import { lintelOverflow } from "./c-suite-lintel";
import { compositorDuring, isChromium } from "./motion-probe";

// The C-Suite section: separate from the CCG site, public pages built from the two decks, its own
// sign-in page for CCG accounts, and the membership application stored in its own database.

const PASSWORD = "cSuite e2e password long enough";
const MEMBER = { email: "cs-e2e-member@test.ccg", name: "Rina Wijaya" };
const STAFF = { email: "cs-e2e-staff@test.ccg", name: "Section Staff" };
const ADMIN = { email: "cs-e2e-admin@test.ccg", name: "Section Admin" };
const LIFE = { email: "cs-e2e-life@test.ccg", name: "Budi Santoso" };
const ENQUIRER = { email: "cs-e2e-enquirer@test.ccg", name: "Sari Kusuma" };
const REGISTERED = "cs-e2e-new@test.ccg";
const APPLY = "/c-suite/membership/apply";
const PUBLIC_PAGES = ["/c-suite", "/c-suite/program", "/c-suite/about", "/c-suite/membership", "/c-suite/sign-in"];

test.beforeAll(async () => {
  const passwordHash = await hashPassword(PASSWORD);
  for (const [role, a] of [["MEMBER", MEMBER], ["STAFF", STAFF], ["ADMIN", ADMIN], ["MEMBER", LIFE], ["MEMBER", ENQUIRER]] as const) {
    await prisma.adminUser.upsert({
      where: { email: a.email },
      create: { email: a.email, name: a.name, role, passwordHash },
      update: { name: a.name, role, passwordHash },
    });
  }
  await prisma.adminSession.deleteMany({ where: { user: { email: REGISTERED } } });
  await prisma.adminUser.deleteMany({ where: { email: REGISTERED } });
  await cSuite.membership.deleteMany();
  await cSuite.membershipAttempt.deleteMany();
  await cSuite.membershipApplication.deleteMany();
  await prisma.rateLimitCounter.deleteMany();
});

test.afterAll(async () => {
  await prisma.$disconnect();
  await cSuite.$disconnect();
});

// Signs in on the section's own sign-in page.
async function signIn(page: Page, email: string, from = `/c-suite/sign-in?next=${APPLY}`) {
  await page.goto(from);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function hasNoCcgChrome(page: Page) {
  await expect(page.locator(".site-head")).toHaveCount(0);
  await expect(page.locator(".site-foot")).toHaveCount(0);
  // The section has its own stylesheet; CCG's world must not leak in.
  await expect(page.locator("body.c-suite")).toHaveCount(1);
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).not.toMatch(/archivo/i);
  await expect(page).not.toHaveTitle(/CK Coaching Group/);
}

test.describe("separate from the CCG site", () => {
  test("every public C-Suite page is bare, carries the C-Suite nav, and never mentions SWA or a former name", async ({ page }) => {
    for (const path of PUBLIC_PAGES) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await hasNoCcgChrome(page);
      const nav = page.getByRole("navigation", { name: C_SUITE_NAMES.short });
      for (const [href, label] of [["/c-suite", "Home"], ["/c-suite/program", "Program"], ["/c-suite/about", "About"], ["/c-suite/membership", "Membership"]]) {
        await expect(nav.getByRole("link", { name: label, exact: true }), path).toHaveAttribute("href", href);
      }
      await expect(page.locator("body"), path).not.toContainText(/\bSWA\b/);
      expect(await page.content(), path).not.toMatch(FORMER.pattern);
      expect(await page.title(), path).toMatch(/C-Suite Business Coaching & Golf$/);
    }
  });

  // Amended by update-ccg-site-photos-testimonials-programs: the Programs tile on / is the one
  // permitted CCG link to the C-Suite section. Header and footer still carry none, and no page uses
  // a former name.
  test("CCG pages keep their chrome and have no C-Suite link", async ({ page }) => {
    for (const [path, links] of [["/", 1], ["/contact", 0], ["/privacy", 0]] as const) {
      await page.goto(path);
      await expect(page.locator(".site-head")).toHaveCount(1);
      await expect(page.locator('a[href^="/c-suite"]'), path).toHaveCount(links);
      await expect(page.locator('.site-head a[href^="/c-suite"], .site-foot a[href^="/c-suite"]'), path).toHaveCount(0);
      if (links) await expect(page.locator('.programs-home [data-partner="c-suite"] a[href="/c-suite"]'), path).toHaveCount(1);
      expect(await page.content(), path).not.toMatch(FORMER.pattern);
    }
  });

  test("the members-only enquiry form: footer link, sign-in, stored as a C-Suite lead, read by staff", async ({ page, browser }) => {
    await page.setExtraHTTPHeaders({ "x-forwarded-for": freshIp() });
    await page.goto("/c-suite");
    await page.locator(".cs-foot").getByRole("link", { name: `Contact ${C_SUITE_NAMES.short}` }).click();
    // Signed out: the C-Suite sign-in page, which comes back to the form.
    await expect(page).toHaveURL(/\/c-suite\/sign-in\?next=\/c-suite\/contact$/);
    await expect(page.getByText("After signing in you'll return to the enquiry form.")).toBeVisible();
    await page.getByLabel("Email").fill(ENQUIRER.email);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/c-suite\/contact$/);
    await hasNoCcgChrome(page);
    await expect(page.locator('main a[href^="/"]:not([href^="/c-suite"])')).toHaveCount(0);
    await expect(page.getByText(`Sending as ${ENQUIRER.name} (${ENQUIRER.email})`)).toBeVisible();
    expect(await page.content()).not.toMatch(FORMER.pattern);

    await page.getByLabel("Interested in").selectOption("c-suite-partnership");
    await page.getByLabel("Organization (optional)").fill("PT Enquiry");
    await page.getByLabel("Message (optional)").fill("C-Suite e2e enquiry");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Send enquiry" }).click();
    await expect(page).toHaveURL(/\/c-suite\/contact\?enquiry=sent$/);
    await expect(page.getByText("Thank you. Your enquiry is in.")).toBeVisible();

    const account = await prisma.adminUser.findUniqueOrThrow({ where: { email: ENQUIRER.email } });
    const lead = await prisma.lead.findFirstOrThrow({ where: { message: "C-Suite e2e enquiry" } });
    expect(lead).toMatchObject({
      channel: "C_SUITE",
      accountId: account.id,
      name: ENQUIRER.name,
      email: ENQUIRER.email,
      interest: "c-suite-partnership",
      organization: "PT Enquiry",
    });

    const staff = await browser.newContext({ javaScriptEnabled: false });
    const staffPage = await staff.newPage();
    await signIn(staffPage, STAFF.email, "http://localhost:3200/c-suite/sign-in");
    await staffPage.goto("http://localhost:3200/admin?channel=C_SUITE");
    const row = staffPage.locator("tr", { hasText: "C-Suite e2e enquiry" });
    for (const cell of ["C-Suite", ENQUIRER.name, ENQUIRER.email, "PT Enquiry", "c-suite-partnership"]) {
      await expect(row).toContainText(cell);
    }
    await staff.close();
  });

  test("a signed-out post to the enquiry endpoint stores nothing", async ({ request }) => {
    const before = await prisma.lead.count({ where: { channel: "C_SUITE" } });
    const res = await request.post("/c-suite/enquiries", {
      data: { interest: "c-suite-event", consent: true },
      headers: { origin: "http://localhost:3200" },
    });
    expect(res.status()).toBe(401);
    expect(await prisma.lead.count({ where: { channel: "C_SUITE" } })).toBe(before);
  });

  test("the former section address redirects permanently, keeping the query and the method", async ({ request }) => {
    const home = await request.get(FORMER.path, { maxRedirects: 0 });
    expect(home.status()).toBe(308);
    expect(home.headers().location).toBe("/c-suite");
    const deep = await request.get(`${FORMER.path}/membership/apply?application=sent`, { maxRedirects: 0 });
    expect(deep.status()).toBe(308);
    expect(deep.headers().location).toBe("/c-suite/membership/apply?application=sent");
    // 308, not 301/302: the browser re-sends a cached form's POST to the new address.
    const post = await request.post(`${FORMER.path}/membership/applications`, { maxRedirects: 0, form: { position: "CEO" } });
    expect(post.status()).toBe(308);
    expect(post.headers().location).toBe("/c-suite/membership/applications");
    expect((await request.get("/c-suite")).status()).toBe(200);
  });

  test("an unknown address gets CCG's 404, and an unknown /c-suite address gets the section's", async ({ page }) => {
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
    await expect(page).toHaveTitle("C-Suite Business Coaching & Golf");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("C-Suite Business Coaching & Golf");
    await expect(page.getByText("A one-day executive program", { exact: true })).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/Business Training \+ Golf|Business Training & Golf|business training/i);
    await expect(page.getByRole("heading", { name: "Executive learning on and off the course" })).toBeVisible();
    for (const pillar of ["01 Learn", "02 Connect", "03 Play"]) await expect(page.getByRole("heading", { name: pillar })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Why convene this group?" })).toBeVisible();
    await expect(page.locator('[lang="id"]')).toHaveCount(0);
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

  test("about: CCG's delivery, outcomes and the first event, with no name lineup or crest", async ({ page }) => {
    await page.goto("/c-suite/about");
    for (const gone of ["Gold, white and green", "Good Game"]) await expect(page.getByRole("heading", { name: gone })).toHaveCount(0);
    for (const name of FORMER.names) await expect(page.locator("body")).not.toContainText(name);
    await expect(page.getByRole("heading", { name: "Delivered by CCG" })).toBeVisible();
    await expect(page.getByText("Masterclass design and facilitation")).toBeVisible();
    await expect(page.getByRole("heading", { name: "What success looks like" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "The first C-Suite event" })).toBeVisible();
  });

  test("membership: one membership, no price, and how to sign up", async ({ page }) => {
    await page.goto("/c-suite/membership");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(C_SUITE_NAMES.membership);
    await expect(page.getByText(/open only to a CEO, COO, CFO, CIO, CMO or CTO, a business owner or a general manager/)).toBeVisible();
    await expect(page.getByText(/limited to 48 places/)).toBeVisible();
    await expect(page.getByText("Sign up with your CCG account. We review every application and will be in touch.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign up", exact: true }).first()).toHaveAttribute("href", APPLY);
    await expect(page.getByRole("link", { name: "Sign in with your CCG account" }).last()).toHaveAttribute(
      "href",
      `/c-suite/sign-in?next=${APPLY}`,
    );
  });

  test("no price anywhere on the public pages", async ({ page }) => {
    for (const path of ["/c-suite", "/c-suite/program", "/c-suite/about", "/c-suite/membership"]) {
      await page.goto(path);
      const text = await page.locator("body").innerText();
      expect(text, path).not.toMatch(/\bRp\b|IDR|per month|\bprice\b/i);
      expect(await page.content(), path).not.toMatch(/Rp\s?[\d.]{3,}/);
    }
  });
});

test.describe("signing in with a CCG account, and applying, without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the apply page sends a signed-out visitor to the C-Suite sign-in page", async ({ page }) => {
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

  test("wrong credentials stay on the C-Suite sign-in page", async ({ page }) => {
    await page.goto(`/c-suite/sign-in?next=${APPLY}`);
    await page.getByLabel("Email").fill(MEMBER.email);
    await page.getByLabel("Password").fill("not the password at all");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/c-suite\/sign-in\?next=\/c-suite\/membership\/apply&error=signin$/);
    await expect(page.getByRole("alert")).toHaveText("Email or password is incorrect.");
  });

  test("a new visitor creates a CCG account from the C-Suite sign-in page and comes back to apply", async ({ page }) => {
    await page.goto(`/c-suite/sign-in?next=${APPLY}`);
    await page.getByRole("link", { name: "Create a CCG account" }).click();
    await page.getByLabel("Full name").fill("New Applicant");
    await page.getByLabel("Email").fill(REGISTERED);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/c-suite\/membership\/apply$/);
    expect((await prisma.adminUser.findUniqueOrThrow({ where: { email: REGISTERED } })).role).toBe("MEMBER");
  });

  test("a MEMBER signs in on C-Suite, applies, the row is in the C-Suite database, and staff see it", async ({ page, browser }) => {
    const leadsBefore = await prisma.lead.count({ where: { email: MEMBER.email } });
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
    // The apply page names the membership and nothing else: no price, no former name.
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Apply: ${C_SUITE_NAMES.membership}`);
    expect(await page.content()).not.toMatch(FORMER.pattern);
    expect(await page.locator("body").innerText()).not.toMatch(/\bRp\b|per month|\bprice\b|payment/i);

    await page.getByLabel("Position").selectOption("OWNER");
    await page.getByLabel("Company", { exact: true }).fill("PT Contoh");
    await page.getByLabel("Phone").fill("+62 812 0000 0000");
    await page.getByLabel("Message (optional)").fill("C-Suite e2e application");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Sign up" }).click();

    await expect(page).toHaveURL(/\/c-suite\/membership\/apply\?application=sent$/);
    await expect(page.getByText("Thank you. Your application is in.")).toBeVisible();
    await expect(page.getByText(/Your application is already with C-Suite/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign up" })).toHaveCount(0);

    const row = await cSuite.membershipApplication.findFirstOrThrow({ where: { accountEmail: MEMBER.email } });
    expect(row).toMatchObject({ position: "OWNER", company: "PT Contoh", status: "SUBMITTED" });
    expect(await prisma.lead.count({ where: { email: MEMBER.email } })).toBe(leadsBefore);

    const staff = await browser.newContext({ javaScriptEnabled: false });
    const staffPage = await staff.newPage();
    await signIn(staffPage, STAFF.email, "http://localhost:3200/c-suite/sign-in");
    await expect(staffPage).toHaveURL(/\/c-suite\/membership$/);
    await staffPage.goto("http://localhost:3200/c-suite/staff");
    expect(await staffPage.content()).not.toMatch(FORMER.pattern);
    expect(await staffPage.locator("body").innerText()).not.toMatch(/\bRp\b|per month|\bprice\b|payment/i);
    const tableRow = staffPage.locator("tr", { hasText: "C-Suite e2e application" });
    for (const cell of [MEMBER.name, MEMBER.email, "OWNER", "PT Contoh", "SUBMITTED"]) {
      await expect(tableRow).toContainText(cell);
    }
    await staff.close();
  });

  test("signing out stays in the C-Suite section", async ({ page }) => {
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
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(page).toHaveURL(/application=sent$/);
  }

  test("an applicant withdraws, then applies again", async ({ page }) => {
    await signIn(page, LIFE.email);
    await apply(page);
    await expect(page.getByText(/Your application is already with C-Suite, since \d{1,2} \w+ \d{4}\./)).toBeVisible();
    await page.getByRole("button", { name: "Withdraw my application" }).click();
    await expect(page).toHaveURL(/application=withdrawn$/);
    await expect(page.getByRole("button", { name: "Sign up" })).toBeVisible();
    await apply(page);
  });

  test("STAFF sees no decision controls; an ADMIN accepts; the membership is active, with no price or payment", async ({ page, browser }) => {
    const staff = await browser.newContext({ javaScriptEnabled: false });
    const staffPage = await staff.newPage();
    await signIn(staffPage, STAFF.email, "http://localhost:3200/c-suite/sign-in");
    await staffPage.goto("http://localhost:3200/c-suite/staff?status=SUBMITTED");
    await expect(staffPage.locator("tr", { hasText: "PT Lifecycle" })).toBeVisible();
    await expect(staffPage.getByRole("button", { name: "Accept" })).toHaveCount(0);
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
    await expect(section).toContainText("ACTIVE");
    await expect(section.getByRole("button", { name: "Cancel membership" })).toBeVisible();
    expect(await adminPage.locator("body").innerText()).not.toMatch(/\bRp\b|\bIDR\b|\bprice|\bpayment|\bpaid\b/i);
    await admin.close();

    // STAFF reads the members list but cannot cancel.
    const reader = await browser.newContext({ javaScriptEnabled: false });
    const readerPage = await reader.newPage();
    await signIn(readerPage, STAFF.email, "http://localhost:3200/c-suite/sign-in");
    await readerPage.goto("http://localhost:3200/c-suite/staff/members");
    await expect(readerPage.getByRole("region", { name: LIFE.name })).toContainText("ACTIVE");
    await expect(readerPage.getByRole("button", { name: "Cancel membership" })).toHaveCount(0);
    await reader.close();

    // The member's own page: a member, accepted today (Jakarta).
    const today = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date());
    await signIn(page, LIFE.email);
    await expect(page.getByText(`You are a member, accepted on ${today}.`)).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign up" })).toHaveCount(0);
  });

  test("the former payment address answers 404 and stores nothing", async ({ browser }) => {
    const m = await cSuite.membership.findFirstOrThrow({ where: { accountEmail: LIFE.email, cancelledAt: null } });
    const admin = await browser.newContext({ javaScriptEnabled: false });
    const adminPage = await admin.newPage();
    await signIn(adminPage, ADMIN.email, "http://localhost:3200/c-suite/sign-in");
    const res = await adminPage.request.post(`http://localhost:3200/c-suite/staff/memberships/${m.id}/payments`, {
      form: { months: "1", paidOn: "2026-12-15", reference: "INV-1" },
      headers: { origin: "http://localhost:3200" },
      maxRedirects: 0,
    });
    expect(res.status()).toBe(404);
    expect(await cSuite.auditEvent.count({ where: { membershipId: m.id, action: "PAYMENT" } })).toBe(0);
    await admin.close();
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

// c-suite-site: "Arriving from CCG's C-Suite button opens through the passage". A recorder on every C-Suite
// document notes html[data-gate] on the first frame and on every change, with the time, whether the putting
// green is drawn, and what its flag says; a page restored from the back/forward cache marks the restore, so
// only what follows it counts.
type GateNote = { kind: "frame" | "change" | "restored"; at: number; gate: string | null; green: string | null; flag: string | null };

async function watchGate(page: Page) {
  await page.addInitScript(() => {
    if (!location.pathname.startsWith("/c-suite")) return;
    const log: GateNote[] = [];
    (window as unknown as { __gateLog: GateNote[] }).__gateLog = log;
    const note = (kind: GateNote["kind"]) => {
      const green = document.querySelector(".cs-gate__green");
      log.push({
        kind,
        at: performance.now(),
        gate: document.documentElement.getAttribute("data-gate"),
        green: green ? getComputedStyle(green).display : null,
        flag: document.querySelector(".cs-gate__flag")?.textContent ?? null,
      });
    };
    requestAnimationFrame(() => note("frame"));
    new MutationObserver(() => note("change")).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-gate"] });
    addEventListener("pageshow", (e) => {
      if (e.persisted) note("restored");
    });
  });
}

async function gateLog(page: Page): Promise<GateNote[]> {
  return page.evaluate(() => {
    const log = (window as unknown as { __gateLog?: GateNote[] }).__gateLog ?? [];
    const restored = log.map((n) => n.kind).lastIndexOf("restored");
    return restored < 0 ? log : log.slice(restored);
  });
}

// The phases the gate went through, in order, without repeats.
const phases = (log: GateNote[]) =>
  log.filter((n) => n.kind === "change").map((n) => n.gate).filter((g, i, all) => g !== all[i - 1]);

// Presses CCG's C-Suite logo button once it has hydrated, and lands on /c-suite.
async function pressCSuiteTile(page: Page, from: string) {
  await page.goto(from);
  await page.waitForFunction(() => {
    const a = document.querySelector('[data-partner-link="c-suite"]');
    return !!a && Object.keys(a).some((k) => k.startsWith("__reactProps"));
  });
  // CCG keeps its own look: no part of the passage is drawn on the CCG page before it leaves.
  await expect(page.locator(".cs-gate")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveAttribute("data-gate", /.*/);
  await page.locator('[data-partner-link="c-suite"]').click();
  await page.waitForURL(/\/c-suite$/);
}

async function expectOpenAndUsable(page: Page) {
  await expect(page.locator("html")).toHaveAttribute("data-gate", "idle", { timeout: 3000 });
  await expect(page.locator(".cs-gate")).toBeHidden();
  await expect(page.locator(".cs-hero")).toBeVisible();
  const covered = await page.evaluate(() => !!document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest(".cs-gate"));
  expect(covered, "the middle of the page is under the passage").toBe(false);
}

async function expectNoPassage(page: Page) {
  await expect(page.locator("html")).toHaveAttribute("data-gate", "idle");
  // Long enough for an arrival through the passage to have shown itself.
  await page.waitForTimeout(400);
  const log = await gateLog(page);
  expect(log.filter((n) => n.gate && n.gate !== "idle"), "the passage on a plain visit").toEqual([]);
}

// c-suite-site: "The passage between C-Suite pages". The page closes behind a putting green whose flag names
// the page being opened, and no part of the old doors is left. On a phone or tablet the link is in the menu.
test.describe("the passage between C-Suite pages", () => {
  test("Home to Program closes behind the green, names Program, and opens onto Program @motion", async ({ page }) => {
    await watchGate(page);
    await page.goto("/c-suite");
    await expect(page.locator("html")).toHaveAttribute("data-gate", "idle");
    if (!(await page.locator(".cs-nav").isVisible())) {
      await page.locator(".cs-menu summary").click();
      await page.locator('.cs-menu a[href="/c-suite/program"]').click();
    } else {
      await page.locator('.cs-nav a[href="/c-suite/program"]').click();
    }
    await page.waitForURL(/\/c-suite\/program$/);
    await expect(page.locator("html")).toHaveAttribute("data-gate", "idle", { timeout: 3000 });

    const log = await gateLog(page);
    expect(phases(log).slice(-4)).toEqual(["closing", "shut", "opening", "idle"]);
    expect(log.find((n) => n.gate === "shut")?.flag, "the flag names the page being opened").toBe("Program");
    await expect(page.locator(".cs-gate")).toBeHidden();
    await expect(page.locator(".cs-gate :is(pattern, .cs-gate__leaf, .cs-gate__light, .cs-gate__shade)"), "a part of the old doors").toHaveCount(0);
    // Nothing is kept on its own layer once the passage is over.
    const layered = await page.locator(".cs-gate, .cs-gate *").evaluateAll((els) => els.map((e) => getComputedStyle(e).willChange).filter((w) => w !== "auto"));
    expect(layered).toEqual([]);
  });

  // The putter is held at the top of its backstroke while the green waits, its head behind the ball and clear
  // of it, so the shut picture is complete the moment it shows; it swings through only as the passage opens.
  test("while the passage is shut, the putter is poised behind the ball @motion", async ({ page }) => {
    await page.goto("/c-suite/about");
    await expect(page.locator("html")).toHaveAttribute("data-gate", "idle");
    const shut = await page.evaluate(() => {
      document.documentElement.dataset.gate = "shut";
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const m = new DOMMatrix(getComputedStyle(document.querySelector(".cs-gate__club")!).transform);
      return { angle: (Math.atan2(m.b, m.a) * 180) / Math.PI, head: box(".cs-gate__head"), ball: box(".cs-gate__ball"), vw: innerWidth };
    });
    expect(shut.angle, "held back, at the top of the backstroke").toBeGreaterThan(4);
    expect(shut.head.right, "the head behind the ball").toBeLessThan(shut.ball.left);
    expect(shut.head.left, "the head on the screen").toBeGreaterThanOrEqual(0);
  });

  test("a passage paints each of its parts once and then only moves them @motion", async ({ page, browser }, testInfo) => {
    test.skip(!isChromium(browser), "measured through a Chromium trace");
    await page.goto("/c-suite/about");
    await expect(page.locator("html")).toHaveAttribute("data-gate", "idle");
    const cdp = await page.context().newCDPSession(page);
    const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
    const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: ".cs-gate, .cs-gate *" });
    const parts = new Set<number>();
    for (const nodeId of nodeIds) parts.add((await cdp.send("DOM.describeNode", { nodeId })).node.backendNodeId);

    const link = (await page.locator(".cs-nav").isVisible()) ? ".cs-nav a[href=\"/c-suite/program\"]" : null;
    test.skip(!link, "the desktop nav is needed to start a passage without the menu's own motion in the trace");
    await browser.startTracing(page, { categories: ["devtools.timeline"] });
    await page.locator(link!).click();
    await page.waitForURL(/\/c-suite\/program$/);
    await expect(page.locator("html")).toHaveAttribute("data-gate", "idle", { timeout: 3000 });
    const events = (JSON.parse((await browser.stopTracing()).toString()) as { traceEvents: { name: string; ph: string; args?: { data?: { nodeId?: number } } }[] }).traceEvents;
    const gatePaints = events.filter((e) => e.name === "Paint" && (e.ph === "X" || e.ph === "B") && parts.has(e.args?.data?.nodeId ?? -1));
    testInfo.annotations.push({ type: "paints of the passage's parts", description: String(gatePaints.length) });
    // Seven parts move (sheet, green, putter, pin, ball, ring, and the gate itself as it shows); each is painted when its
    // layer is made. A part that repainted every frame would add some forty paints over the 1 s passage.
    expect(gatePaints.length, "paints of the passage's parts during one passage").toBeLessThanOrEqual(12);

    const back = await compositorDuring(browser, page, async () => {
      await page.locator(".cs-nav a[href=\"/c-suite/about\"]").click();
      await page.waitForURL(/\/c-suite\/about$/);
      await expect(page.locator("html")).toHaveAttribute("data-gate", "idle", { timeout: 3000 });
    });
    testInfo.annotations.push({ type: "compositor during a passage", description: JSON.stringify(back) });
    expect(back.passesMax, "offscreen passes in one frame of the passage").toBeLessThanOrEqual(4);
  });
});

test.describe("arriving from CCG's C-Suite button", () => {
  for (const from of ["/programs", "/"]) {
    test(`from ${from}, the passage is shut on the first frame, naming Home, then opens onto the home page @narrow`, async ({ page }) => {
      await watchGate(page);
      await pressCSuiteTile(page, from);
      await expectOpenAndUsable(page);

      const log = await gateLog(page);
      expect(log.find((n) => n.kind === "frame")?.gate, "the first frame /c-suite paints").toBe("shut");
      expect(phases(log)).toEqual(["shut", "opening", "idle"]);
      const opening = log.find((n) => n.gate === "opening")!;
      const idle = log.find((n) => n.gate === "idle")!;
      expect(idle.at - opening.at).toBeGreaterThanOrEqual(600);
      expect(idle.at - opening.at).toBeLessThan(640 + 400);
      expect(log.filter((n) => n.green !== null).every((n) => n.green === "block"), "the green is drawn").toBe(true);
      expect(log.find((n) => n.kind === "frame")?.flag, "the flag names the page being opened").toBe("Home");
      expect(await page.evaluate(() => sessionStorage.getItem("c-suite:enter")), "the mark is used up").toBeNull();
    });
  }

  test("a direct visit opens plainly", async ({ page }) => {
    await watchGate(page);
    await page.goto("/c-suite");
    await expectNoPassage(page);
  });

  test("a reload after the arrival through the passage opens plainly", async ({ page }) => {
    await watchGate(page);
    await pressCSuiteTile(page, "/programs");
    await expectOpenAndUsable(page);
    await page.reload();
    await expectNoPassage(page);
  });

  test("Back and Forward open plainly", async ({ page }) => {
    await watchGate(page);
    await pressCSuiteTile(page, "/programs");
    await expectOpenAndUsable(page);

    await page.goBack();
    await page.waitForURL(/\/programs$/);
    await expect(page.locator(".cs-gate")).toHaveCount(0);
    await page.goForward();
    await page.waitForURL(/\/c-suite$/);
    await expectNoPassage(page);

    await page.goto("/c-suite/about");
    await page.goBack();
    await page.waitForURL(/\/c-suite$/);
    await expectNoPassage(page);
  });

  test("with reduced motion, the arrival is a short dim that lifts, with no picture", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await watchGate(page);
    await pressCSuiteTile(page, "/programs");
    await expectOpenAndUsable(page);

    const log = await gateLog(page);
    expect(log.find((n) => n.kind === "frame")?.gate).toBe("shut");
    expect(phases(log)).toEqual(["shut", "opening", "idle"]);
    expect(log.every((n) => n.green === null || n.green === "none"), "the green was drawn").toBe(true);
    const opening = log.find((n) => n.gate === "opening")!;
    const idle = log.find((n) => n.gate === "idle")!;
    expect(idle.at - opening.at).toBeLessThan(220 + 400);
  });

  test("if the gate never mounts, the passage gives way on its own within the safety delay", async ({ page }) => {
    test.setTimeout(30_000);
    await watchGate(page);
    await page.goto("/programs");
    await page.waitForFunction(() => {
      const a = document.querySelector('[data-partner-link="c-suite"]');
      return !!a && Object.keys(a).some((k) => k.startsWith("__reactProps"));
    });
    // From here on no script loads, so the C-Suite page has only its head script.
    await page.route(/\/_next\/static\/chunks\/.*\.js/, (route) => route.abort());
    await page.locator('[data-partner-link="c-suite"]').click();
    await page.waitForURL(/\/c-suite$/);

    await expect(page.locator("html")).toHaveAttribute("data-gate", "idle", { timeout: 8000 });
    const log = await gateLog(page);
    expect(log.find((n) => n.kind === "frame")?.gate).toBe("shut");
    const idle = log.find((n) => n.gate === "idle")!;
    expect(idle.at).toBeGreaterThan(5000);
    await expect(page.locator(".cs-gate")).toBeHidden();
  });
});
