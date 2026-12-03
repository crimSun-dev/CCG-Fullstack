import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it } from "vitest";
import { hashPassword, SESSION_COOKIE } from "@/lib/session-service";
import { GET as loginGet, POST as loginPost } from "@/app/login/route";
import { GET as registerGet, POST as registerPost } from "@/app/register/route";
import { prisma } from "./client";
import { FORMER } from "../former-names";

// The real /login and /register handlers against the test database: sign-in returns to an allowed
// C-Suite page and to nothing else.

const ORIGIN = "http://localhost:3200";
const PASSWORD = "a long enough password";
const MEMBER = "cs-member@test.ccg";
const STAFF = "cs-staff@test.ccg";

function form(path: string, fields: Record<string, string>, headers: Record<string, string> = {}) {
  return new NextRequest(`${ORIGIN}${path}`, {
    method: "POST",
    headers: { host: "localhost:3200", "content-type": "application/x-www-form-urlencoded", ...headers },
    body: new URLSearchParams(fields).toString(),
  });
}

const get = (path: string, headers: Record<string, string> = {}) =>
  new NextRequest(`${ORIGIN}${path}`, { headers: { host: "localhost:3200", ...headers } });

function sessionToken(res: Response): string | undefined {
  const cookie = res.headers.getSetCookie().find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  return cookie?.split(";")[0]?.split("=")[1];
}

const location = (res: Response) => res.headers.get("location");

beforeEach(async () => {
  await prisma.verificationCode.deleteMany();
  await prisma.adminSession.deleteMany();
  await prisma.adminUser.deleteMany();
  const passwordHash = await hashPassword(PASSWORD);
  await prisma.adminUser.createMany({
    data: [
      { email: MEMBER, name: "C-Suite Member", role: "MEMBER", passwordHash },
      { email: STAFF, name: "C-Suite Staff", role: "STAFF", passwordHash },
    ],
  });
});

describe("password sign-in with a return page", () => {
  it("lands on /c-suite/membership/apply when next=/c-suite/membership/apply", async () => {
    const res = await loginPost(form("/login", { email: MEMBER, password: PASSWORD, next: "/c-suite/membership/apply" }));
    expect(res.status).toBe(303);
    expect(location(res)).toBe(`${ORIGIN}/c-suite/membership/apply`);
    expect(sessionToken(res)).toBeTruthy();
  });

  it("lands on /c-suite/contact when next=/c-suite/contact", async () => {
    const res = await loginPost(form("/login", { email: MEMBER, password: PASSWORD, next: "/c-suite/contact" }));
    expect(res.status).toBe(303);
    expect(location(res)).toBe(`${ORIGIN}/c-suite/contact`);
  });

  it("lands a staff account there too", async () => {
    const res = await loginPost(form("/login", { email: STAFF, password: PASSWORD, next: "/c-suite/membership/apply" }));
    expect(location(res)).toBe(`${ORIGIN}/c-suite/membership/apply`);
  });

  it.each([
    // The section's public pages are not return pages.
    "/c-suite",
    "/c-suite/contact?enquiry=sent",
    "//evil.example",
    "https://evil.example/c-suite/membership/apply",
    "/\\evil.example",
    "/c-suite/../admin",
    "/c-suite/membership/apply?x=1",
    "/admin",
    "",
  ])(
    "ignores next=%j and lands on the role home",
    async (next) => {
      const member = await loginPost(form("/login", { email: MEMBER, password: PASSWORD, next }));
      expect(location(member)).toBe(`${ORIGIN}/account`);
      const staff = await loginPost(form("/login", { email: STAFF, password: PASSWORD, next }));
      expect(location(staff)).toBe(`${ORIGIN}/admin`);
    },
  );

  it("keeps the return page through a failed attempt, so the retry still returns to the application", async () => {
    const failed = await loginPost(form("/login", { email: MEMBER, password: "wrong password!!", next: "/c-suite/membership/apply" }));
    expect(failed.status).toBe(401);
    const html = await failed.text();
    expect(html).toContain('<input type="hidden" name="next" value="/c-suite/membership/apply">');
    expect(html).toContain('href="/register?next=/c-suite/membership/apply"');

    const retry = await loginPost(form("/login", { email: MEMBER, password: PASSWORD, next: "/c-suite/membership/apply" }));
    expect(location(retry)).toBe(`${ORIGIN}/c-suite/membership/apply`);
  });

  it("drops a disallowed next from the failure page", async () => {
    const failed = await loginPost(form("/login", { email: MEMBER, password: "wrong password!!", next: "//evil.example" }));
    const html = await failed.text();
    expect(html).not.toContain('name="next"');
    expect(html).not.toContain("evil.example");
  });
});

describe("GET /login with a return page", () => {
  it("renders the hidden field and a register link that carries the page, with no C-Suite wording", async () => {
    const res = await loginGet(get("/login?next=/c-suite/membership/apply"));
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('<input type="hidden" name="next" value="/c-suite/membership/apply">');
    expect(html).toContain('href="/register?next=/c-suite/membership/apply"');
    expect(html).not.toMatch(FORMER.pattern);
    expect(html).not.toContain("auth-gate");
    const register = await (await registerGet(get("/register?next=/c-suite/membership/apply"))).text();
    expect(register).not.toMatch(FORMER.pattern);
    expect(register).not.toContain("auth-gate");
  });

  it("renders no hidden field for a disallowed next", async () => {
    const html = await (await loginGet(get("/login?next=%2F%2Fevil.example"))).text();
    expect(html).not.toContain('name="next"');
    expect(html).toContain('href="/register"');
  });

  it("sends an already signed-in account straight to /c-suite/membership/apply", async () => {
    const token = sessionToken(await loginPost(form("/login", { email: MEMBER, password: PASSWORD })));
    const res = await loginGet(get("/login?next=/c-suite/membership/apply", { cookie: `${SESSION_COOKIE}=${token}` }));
    expect(res.status).toBe(303);
    expect(location(res)).toBe(`${ORIGIN}/c-suite/membership/apply`);
  });
});

describe("registration with a return page", () => {
  it("creates a MEMBER, signs it in, and lands on /c-suite/membership/apply", async () => {
    const res = await registerPost(
      form("/register", { email: "new-cs@test.ccg", password: PASSWORD, name: "New Member", next: "/c-suite/membership/apply" }),
    );
    expect(res.status).toBe(303);
    expect(location(res)).toBe(`${ORIGIN}/c-suite/membership/apply`);
    expect(sessionToken(res)).toBeTruthy();
    expect((await prisma.adminUser.findUniqueOrThrow({ where: { email: "new-cs@test.ccg" } })).role).toBe("MEMBER");
  });

  it("keeps the return page through an error re-render", async () => {
    const res = await registerPost(form("/register", { email: MEMBER, password: PASSWORD, name: "Dup", next: "/c-suite/membership/apply" }));
    expect(res.status).toBe(409);
    const html = await res.text();
    expect(html).toContain('<input type="hidden" name="next" value="/c-suite/membership/apply">');
    expect(html).toContain('Already registered? <a href="/login?next=/c-suite/membership/apply">Sign in</a>');
  });

  it("ignores a disallowed next", async () => {
    const res = await registerPost(
      form("/register", { email: "other@test.ccg", password: PASSWORD, name: "Other", next: "//evil.example" }),
    );
    expect(location(res)).toBe(`${ORIGIN}/account`);
  });

  it("GET carries the page into the form and the sign-in link", async () => {
    const html = await (await registerGet(get("/register?next=/c-suite/membership/apply"))).text();
    expect(html).toContain('<input type="hidden" name="next" value="/c-suite/membership/apply">');
    expect(html).toContain('href="/login?next=/c-suite/membership/apply"');
  });
});

describe("redirects behind the Hostinger proxy", () => {
  it("point at the public host, never the 0.0.0.0 bind address", async () => {
    // What the standalone server sees: req.url is the bind address; Host and X-Forwarded-* name the site.
    const req = new NextRequest("https://0.0.0.0:3000/login", {
      method: "POST",
      headers: {
        host: "ajarin.org",
        "x-forwarded-proto": "https",
        "content-type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ email: MEMBER, password: PASSWORD, next: "/c-suite/membership/apply" }).toString(),
    });
    const res = await loginPost(req);
    expect(location(res)).toBe("https://ajarin.org/c-suite/membership/apply");
    expect(location(res)).not.toContain("0.0.0.0");
  });
});
