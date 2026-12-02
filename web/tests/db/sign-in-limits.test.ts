import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CodeMessage, Mailer, MailResult } from "@/lib/mailer";
import { hashPassword, SESSION_COOKIE } from "@/lib/session-service";
import { CLIENT, fakeGoogleFetch, idToken } from "../google-fake";
import { prisma } from "./client";

// The real routes against the test database and the real limiter. Only the mailer (so no email
// leaves) and the Google client (so Google is never called) are replaced.
const sentCodes: CodeMessage[] = [];
vi.mock("@/lib/services", async () => {
  const actual = await vi.importActual<typeof import("@/lib/services")>("@/lib/services");
  const { createAccountService } = await vi.importActual<typeof import("@/lib/account-service")>("@/lib/account-service");
  const { createGoogleOidc } = await vi.importActual<typeof import("@/lib/google-oidc")>("@/lib/google-oidc");
  const { db } = await vi.importActual<typeof import("@/lib/db")>("@/lib/db");
  const sent: MailResult = { status: "SENT" };
  const mailer: Mailer = {
    sendLeadNotice: async () => sent,
    sendMembershipNotice: async () => sent,
    sendMembershipDecision: async () => sent,
    sendCode: async (m) => {
      sentCodes.push(m);
      return sent;
    },
    sendEmailChanged: async () => sent,
  };
  return {
    ...actual,
    mailer: () => mailer,
    accountService: () => createAccountService({ prisma: db(), mailer }),
    googleOidc: () => createGoogleOidc(CLIENT, { fetch: fakeGoogleFetch(idToken({ sub: "s", email: "x@y.z", email_verified: true })).fetch }),
  };
});
const { POST: loginPost } = await import("@/app/login/route");
const { POST: cSuiteSignIn } = await import("@/app/(c-suite)/c-suite/session/route");
const { POST: registerPost } = await import("@/app/register/route");
const { POST: forgotPost } = await import("@/app/forgot-password/route");
const { POST: resetPost } = await import("@/app/reset-password/route");
const { GET: googleStart } = await import("@/app/login/google/route");
const { POST: leadsPost } = await import("@/app/api/v1/leads/route");

const ORIGIN = "http://localhost:3200";
const PASSWORD = "a long enough password";
const EMAIL = "limits@test.ccg";
let ipCounter = 0;
// Each test gets its own trusted client address (one proxy: the last X-Forwarded-For entry).
let ip = "";

function post(handler: (req: NextRequest) => Promise<Response>, path: string, fields: Record<string, string>, forged = "") {
  return handler(
    new NextRequest(`${ORIGIN}${path}`, {
      method: "POST",
      headers: {
        host: "localhost:3200",
        "content-type": "application/x-www-form-urlencoded",
        "x-forwarded-for": forged ? `${forged}, ${ip}` : ip,
      },
      body: new URLSearchParams(fields).toString(),
    }),
  );
}
const signedIn = (res: Response) => res.headers.getSetCookie().some((c) => c.startsWith(`${SESSION_COOKIE}=`) && !c.includes("Max-Age=0"));

beforeEach(async () => {
  ip = `198.18.0.${++ipCounter}`;
  sentCodes.length = 0;
  await prisma.rateLimitCounter.deleteMany();
  await prisma.verificationCode.deleteMany();
  await prisma.adminSession.deleteMany({ where: { user: { email: { endsWith: "@limits.test.ccg" } } } });
  await prisma.adminSession.deleteMany({ where: { user: { email: EMAIL } } });
  await prisma.adminUser.deleteMany({ where: { OR: [{ email: EMAIL }, { email: { endsWith: "@limits.test.ccg" } }] } });
  await prisma.adminUser.create({ data: { email: EMAIL, name: "Limits", role: "MEMBER", passwordHash: await hashPassword(PASSWORD) } });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("password sign-in lockout", () => {
  it("refuses the correct password after five failures, without a session", async () => {
    for (let i = 0; i < 5; i += 1) expect((await post(loginPost, "/login", { email: EMAIL, password: "wrong password!!" })).status).toBe(401);
    const sixth = await post(loginPost, "/login", { email: EMAIL, password: PASSWORD });
    expect(sixth.status).toBe(429);
    expect(Number(sixth.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(await sixth.text()).toContain("Too many attempts.");
    expect(signedIn(sixth)).toBe(false);
  });

  it("looks the same for an email with no account", async () => {
    const tries = async (email: string) => {
      let res: Response | undefined;
      for (let i = 0; i < 6; i += 1) res = await post(loginPost, "/login", { email, password: "wrong password!!" });
      return { status: res!.status, body: await res!.text() };
    };
    const known = await tries(EMAIL);
    const unknown = await tries("nobody@limits.test.ccg");
    expect(unknown).toEqual(known);
    expect(known.status).toBe(429);
  });

  it("does not check the password while locked", async () => {
    for (let i = 0; i < 5; i += 1) await post(loginPost, "/login", { email: EMAIL, password: "wrong password!!" });
    const compare = vi.spyOn(bcrypt, "compare");
    expect((await post(loginPost, "/login", { email: EMAIL, password: PASSWORD })).status).toBe(429);
    expect(compare).not.toHaveBeenCalled();
  });

  it("a successful sign-in clears the failures", async () => {
    for (let i = 0; i < 4; i += 1) await post(loginPost, "/login", { email: EMAIL, password: "wrong password!!" });
    expect(signedIn(await post(loginPost, "/login", { email: EMAIL, password: PASSWORD }))).toBe(true);
    // A fresh count: four more failures are still plain failures, not a lockout.
    for (let i = 0; i < 4; i += 1) expect((await post(loginPost, "/login", { email: EMAIL, password: "wrong password!!" })).status).toBe(401);
    expect(signedIn(await post(loginPost, "/login", { email: EMAIL, password: PASSWORD }))).toBe(true);
  });

  it("counts /login and /c-suite/sign-in together", async () => {
    for (let i = 0; i < 3; i += 1) await post(loginPost, "/login", { email: EMAIL, password: "wrong password!!" });
    for (let i = 0; i < 2; i += 1) {
      const res = await post(cSuiteSignIn, "/c-suite/session", { email: EMAIL, password: "wrong password!!" });
      expect(res.headers.get("location")).toBe(`${ORIGIN}/c-suite/sign-in?error=signin`);
    }
    const cSuite = await post(cSuiteSignIn, "/c-suite/session", { email: EMAIL, password: PASSWORD, next: "/c-suite/membership/apply" });
    expect(cSuite.headers.get("location")).toMatch(/\/c-suite\/sign-in\?next=\/c-suite\/membership\/apply&error=too_many&wait=\d+$/);
    expect(signedIn(cSuite)).toBe(false);
    expect((await post(loginPost, "/login", { email: EMAIL, password: PASSWORD })).status).toBe(429);
  });

  it("a forged leftmost X-Forwarded-For does not reset the per-address count", async () => {
    for (let i = 0; i < 20; i += 1) {
      await post(loginPost, "/login", { email: `p${i}@limits.test.ccg`, password: "wrong password!!" }, `10.9.9.${i}`);
    }
    expect((await post(loginPost, "/login", { email: EMAIL, password: PASSWORD }, "10.9.9.250")).status).toBe(429);
  });

  it("a locked email can still request a password reset and start Google sign-in", async () => {
    for (let i = 0; i < 5; i += 1) await post(loginPost, "/login", { email: EMAIL, password: "wrong password!!" });
    await post(forgotPost, "/forgot-password", { email: EMAIL });
    expect(sentCodes.map((c) => c.to)).toEqual([EMAIL]);
    const start = await googleStart(new NextRequest(`${ORIGIN}/login/google`, { headers: { host: "localhost:3200", "x-forwarded-for": ip } }));
    expect(start.headers.get("location")).toMatch(/^https:\/\/accounts\.google\.com\//);
  });
});

describe("other limited forms", () => {
  it("the sixth registration from one address in an hour creates no account", async () => {
    for (let i = 0; i < 5; i += 1) {
      const res = await post(registerPost, "/register", { email: `r${i}@limits.test.ccg`, password: PASSWORD, name: "R" });
      expect(res.status).toBe(303);
    }
    const sixth = await post(registerPost, "/register", { email: "r6@limits.test.ccg", password: PASSWORD, name: "R" });
    expect(sixth.status).toBe(429);
    expect(await sixth.text()).toContain("Too many attempts.");
    expect(await prisma.adminUser.count({ where: { email: "r6@limits.test.ccg" } })).toBe(0);
  });

  it("the fourth reset request for one email in an hour sends nothing, with the usual answer", async () => {
    const answers: (string | null)[] = [];
    for (let i = 0; i < 4; i += 1) {
      // Past the 60-second resend throttle, so only the limit can stop a code.
      await prisma.verificationCode.updateMany({ data: { createdAt: new Date(Date.now() - 120_000) } });
      ip = `198.18.1.${i}`; // a new address each time: only the per-email limit applies
      answers.push((await post(forgotPost, "/forgot-password", { email: EMAIL })).headers.get("location"));
    }
    expect(sentCodes).toHaveLength(3);
    expect(new Set(answers).size).toBe(1);
  });

  it("the eleventh wrong reset code from one address, across emails, is refused unchecked", async () => {
    for (let i = 0; i < 10; i += 1) {
      const res = await post(resetPost, "/reset-password", { email: `c${i}@limits.test.ccg`, code: "000000", password: PASSWORD });
      expect(res.status).toBe(400);
    }
    await prisma.verificationCode.create({
      data: {
        userId: (await prisma.adminUser.findUniqueOrThrow({ where: { email: EMAIL } })).id,
        purpose: "PASSWORD_RESET",
        codeHash: "x",
        expiresAt: new Date(Date.now() + 600_000),
      },
    });
    const eleventh = await post(resetPost, "/reset-password", { email: EMAIL, code: "123456", password: PASSWORD });
    expect(eleventh.status).toBe(429);
    // The code's own five tries were not touched.
    expect((await prisma.verificationCode.findFirstOrThrow({ where: { user: { email: EMAIL } } })).attempts).toBe(0);
  });

  it("the thirty-first Google start in 15 minutes is not sent to Google", async () => {
    const start = () => googleStart(new NextRequest(`${ORIGIN}/login/google`, { headers: { host: "localhost:3200", "x-forwarded-for": ip } }));
    for (let i = 0; i < 30; i += 1) expect((await start()).headers.get("location")).toMatch(/accounts\.google\.com/);
    const refused = await start();
    expect(refused.headers.get("location")).toMatch(/^http:\/\/localhost:3200\/login\?error=too_many&wait=\d+$/);
  });

  it("a forged leftmost X-Forwarded-For can't dodge the enquiry limit", async () => {
    const enquiry = (forged: string) =>
      leadsPost(
        new NextRequest(`${ORIGIN}/api/v1/leads`, {
          method: "POST",
          headers: { host: "localhost:3200", "content-type": "application/json", "x-forwarded-for": `${forged}, ${ip}` },
          body: JSON.stringify({ name: "N", email: "n@example.com", interest: "general", consent: true }),
        }),
      );
    for (let i = 0; i < 5; i += 1) expect((await enquiry(`10.0.0.${i}`)).status).toBe(202);
    const sixth = await enquiry("10.0.0.99");
    expect(sixth.status).toBe(429);
    expect(sixth.headers.get("retry-after")).toBe("600");
  });
});
