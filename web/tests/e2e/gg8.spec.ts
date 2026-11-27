import { expect, test, type Page } from "@playwright/test";
import { hashPassword, OWNER_EMAIL } from "../../src/lib/session-service";
import { EDITOR, freshIp, prisma } from "./fixtures";

// GG8 Training Club: the members-only section, its sign-in gate, and its enquiry form.

const PASSWORD = "gg8 e2e password long enough";
const ACCOUNTS = {
  MEMBER: { email: "gg8-e2e-member@test.ccg", name: "Rina Wijaya" },
  STAFF: { email: "gg8-e2e-staff@test.ccg", name: "GG8 Staff" },
  ADMIN: { email: "gg8-e2e-admin@test.ccg", name: "GG8 Admin" },
  OWNER: { email: OWNER_EMAIL, name: "Owner" },
} as const;
const REGISTERED = "gg8-e2e-new@test.ccg";

test.beforeAll(async () => {
  const passwordHash = await hashPassword(PASSWORD);
  for (const [role, a] of Object.entries(ACCOUNTS)) {
    await prisma.adminUser.upsert({
      where: { email: a.email },
      create: { email: a.email, name: a.name, role, passwordHash },
      update: { name: a.name, role, passwordHash },
    });
  }
  // The account a previous run registered, with its sessions and enquiries' links.
  await prisma.adminSession.deleteMany({ where: { user: { email: REGISTERED } } });
  await prisma.adminUser.deleteMany({ where: { email: REGISTERED } });
});

test.afterAll(async () => {
  await prisma.$disconnect();
});

async function signIn(page: Page, email: string, password = PASSWORD, from = "/login?next=/gg8") {
  await page.goto(from);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test.describe("the gate", () => {
  for (const path of ["/gg8", "/gg8/contact"]) {
    test(`a signed-out request to ${path} redirects to sign in with no GG8 content`, async ({ request }) => {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status()).toBe(307);
      expect(res.headers()["location"]).toBe(`/login?next=${path}`);
      const body = await res.text();
      for (const text of ["GG8 Training Club", "Golf Group 8", "Go Go Training Club", "ONE-DAY", "Registration & Welcome"]) {
        expect(body).not.toContain(text);
      }
    });
  }

  test("the sign-in page from the gate offers registration, carrying the return page", async ({ page }) => {
    await page.goto("/gg8/contact");
    await expect(page).toHaveURL(/\/login\?next=\/gg8\/contact$/);
    await expect(page.getByText("Golden G8 Gate")).toBeVisible();
    await expect(page.getByRole("link", { name: "Create an account" })).toHaveAttribute("href", "/register?next=/gg8/contact");
  });

  test("a revoked session is treated as signed out", async ({ page, context, browser }) => {
    await signIn(page, ACCOUNTS.MEMBER.email);
    await expect(page).toHaveURL(/\/gg8$/);
    const cookie = (await context.cookies()).find((c) => c.name === "ccg_session")!;
    await prisma.adminSession.updateMany({ where: { revokedAt: null, user: { email: ACCOUNTS.MEMBER.email } }, data: { revokedAt: new Date() } });

    const replay = await browser.newContext();
    await replay.addCookies([cookie]);
    const res = await replay.request.get("http://localhost:3200/gg8", { maxRedirects: 0 });
    expect(res.status()).toBe(307);
    expect(res.headers()["location"]).toBe("/login?next=/gg8");
    await replay.close();
  });
});

test.describe("the overview", () => {
  test("a MEMBER signs in from the gate and lands on /gg8", async ({ page }) => {
    await signIn(page, ACCOUNTS.MEMBER.email);
    await expect(page).toHaveURL(/\/gg8$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("GG8 Training Club");
    await expect(page.locator("p", { hasText: /^Go Go Training Club$/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Go Go Training Club" })).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await expect(page.getByText(/^Draft agenda/)).toBeVisible();
    await expect(page.getByText("Registration & Welcome Coffee")).toBeVisible();
    await expect(page.getByText("Clubhouse Networking & Closing")).toBeVisible();
    await expect(page).toHaveTitle("GG8 Training Club | CK Coaching Group");
    await expect(page.getByRole("link", { name: "Contact GG8 TC" })).toHaveAttribute("href", "/gg8/contact");
  });

  for (const role of ["STAFF", "ADMIN", "OWNER"] as const) {
    test(`a signed-in ${role} may enter`, async ({ page }) => {
      await signIn(page, ACCOUNTS[role].email);
      await expect(page).toHaveURL(/\/gg8$/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("GG8 Training Club");
    });
  }

  test("a signed-in EDITOR may enter", async ({ page }) => {
    await signIn(page, EDITOR.email, EDITOR.password);
    await expect(page).toHaveURL(/\/gg8$/);
    const res = await page.request.get("/gg8", { maxRedirects: 0 });
    expect(res.status()).toBe(200);
  });

  test("an already signed-in account opening /login?next=/gg8 goes straight there", async ({ page }) => {
    await signIn(page, ACCOUNTS.MEMBER.email, PASSWORD, "/login");
    await expect(page).toHaveURL(/\/account$/);
    await page.goto("/login?next=/gg8");
    await expect(page).toHaveURL(/\/gg8$/);
  });
});

test.describe("entry points", () => {
  test("the server app's nav links GG8 TC to /gg8", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.getByRole("navigation", { name: "Main" }).first().getByRole("link", { name: "GG8 TC" })).toHaveAttribute(
      "href",
      "/gg8",
    );
  });

  test("a signed-in MEMBER sees GG8 TC on /account", async ({ page }) => {
    await signIn(page, ACCOUNTS.MEMBER.email, PASSWORD, "/login");
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.locator("main").getByRole("link", { name: "GG8 TC" })).toHaveAttribute("href", "/gg8");
  });

  test("registering from the gate creates a MEMBER and lands on /gg8/contact", async ({ page }) => {
    await page.goto("/register?next=/gg8/contact");
    await page.getByLabel("Full name").fill("New GG8 Member");
    await page.getByLabel("Email").fill(REGISTERED);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/gg8\/contact$/);
    expect((await prisma.adminUser.findUniqueOrThrow({ where: { email: REGISTERED } })).role).toBe("MEMBER");
  });
});

test.describe("the enquiry form without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a MEMBER's post lands on /gg8/contact?lead=sent, and staff see it under GG8", async ({ page, browser }) => {
    const message = `GG8 e2e enquiry ${Date.now()}`;
    await page.setExtraHTTPHeaders({ "x-forwarded-for": freshIp() });
    await signIn(page, ACCOUNTS.MEMBER.email, PASSWORD, "/login?next=/gg8/contact");
    await expect(page).toHaveURL(/\/gg8\/contact$/);
    await expect(page.getByText(`Sending as ${ACCOUNTS.MEMBER.name} (${ACCOUNTS.MEMBER.email})`)).toBeVisible();
    await expect(page.getByLabel("Name")).toHaveCount(0);
    await expect(page.getByRole("option")).toHaveText(["Attend the event", "Partnership / sponsorship", "General enquiry"]);

    await page.getByLabel("Interested in").selectOption("gg8-partnership");
    await page.getByLabel("Message (optional)").fill(message);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Send enquiry" }).click();

    await expect(page).toHaveURL(/\/gg8\/contact\?lead=sent$/);
    await expect(page.getByRole("status")).toHaveText("Thank you. We will reply within one business day.");

    const row = await prisma.lead.findFirstOrThrow({ where: { message }, include: { account: true } });
    expect(row).toMatchObject({ channel: "GG8", interest: "gg8-partnership", name: ACCOUNTS.MEMBER.name, email: ACCOUNTS.MEMBER.email });
    expect(row.account?.email).toBe(ACCOUNTS.MEMBER.email);

    const staff = await browser.newContext({ javaScriptEnabled: false });
    const staffPage = await staff.newPage();
    await signIn(staffPage, ACCOUNTS.STAFF.email, PASSWORD, "http://localhost:3200/login");
    await staffPage.goto("http://localhost:3200/admin?channel=GG8");
    const tableRow = staffPage.locator("tr", { hasText: message });
    await expect(tableRow).toContainText("GG8");
    await expect(staffPage.locator("tbody td:nth-child(2)").filter({ hasNotText: "GG8" })).toHaveCount(0);
    await staff.close();
  });
});
