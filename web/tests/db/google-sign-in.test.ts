import { NextRequest } from "next/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { OIDC_COOKIE } from "@/lib/admin-auth";
import { createGoogleOidc } from "@/lib/google-oidc";
import { createSessionService, hashPassword, hashToken, SESSION_COOKIE } from "@/lib/session-service";
import { CLIENT, fakeGoogleFetch, idToken, NONCE, REDIRECT_URI } from "../google-fake";
import { prisma } from "./client";
import { META, ok, testLimiter } from "./limiter";

// The route round trip below needs a configured Google client. The token endpoint answers with
// whatever ID token the test put in `routeToken`.
let routeToken = "";
vi.mock("@/lib/services", async () => {
  const actual = await vi.importActual<typeof import("@/lib/services")>("@/lib/services");
  const { createGoogleOidc: create } = await vi.importActual<typeof import("@/lib/google-oidc")>("@/lib/google-oidc");
  const fake = await import("../google-fake");
  const fetchImpl = ((input: RequestInfo | URL, init?: RequestInit) =>
    fake.fakeGoogleFetch(routeToken).fetch(input, init)) as typeof fetch;
  return { ...actual, googleOidc: () => create(fake.CLIENT, { fetch: fetchImpl }) };
});
const { GET: googleStart } = await import("@/app/login/google/route");
const { GET: googleCallback } = await import("@/app/login/google/callback/route");

// Google's token endpoint is mocked (tests/google-fake.ts). Everything after the ID token is the
// real link order against real admin_user and admin_session rows.

const sessions = createSessionService(prisma, testLimiter);
const EMAIL = "google-editor@test.ccg";
const PASSWORD = "correct horse battery staple";
const SUB = "google-sub-editor";

async function signInWithGoogle(claims: Record<string, unknown>) {
  const oidc = createGoogleOidc(CLIENT, { fetch: fakeGoogleFetch(idToken(claims)).fetch });
  const identity = await oidc.exchangeCode({ code: "auth-code", redirectUri: REDIRECT_URI, nonce: NONCE });
  return identity ? sessions.loginWithGoogle(identity) : null;
}

const counts = async () => ({ users: await prisma.adminUser.count(), sessions: await prisma.adminSession.count() });

beforeAll(async () => {
  await prisma.adminSession.deleteMany();
  await prisma.adminUser.deleteMany();
  await prisma.adminUser.create({
    data: { email: EMAIL, name: "Google Editor", role: "EDITOR", passwordHash: await hashPassword(PASSWORD) },
  });
});

describe("Google sign-in link order", () => {
  it("(d) an unverified email writes nothing, even when it matches a staff row", async () => {
    const before = await counts();
    expect(await signInWithGoogle({ sub: SUB, email: EMAIL, email_verified: false })).toBeNull();
    expect(await counts()).toEqual(before);
    expect((await prisma.adminUser.findUniqueOrThrow({ where: { email: EMAIL } })).googleSub).toBeNull();
  });

  it("(c) a verified email that matches no row becomes a general member", async () => {
    const before = await counts();
    const result = await signInWithGoogle({ sub: "google-sub-stranger", email: "stranger@gmail.test", email_verified: true });
    expect(result?.user).toMatchObject({ email: "stranger@gmail.test", role: "MEMBER" });
    expect(await counts()).toEqual({ users: before.users + 1, sessions: before.sessions + 1 });
    const row = await prisma.adminUser.findUniqueOrThrow({ where: { googleSub: "google-sub-stranger" } });
    expect(row.role).toBe("MEMBER");
  });

  it("(a) a matching verified email links googleSub and signs in", async () => {
    // Mixed case and spaces: the email is normalized the same way admin:create stores it.
    const result = await signInWithGoogle({ sub: SUB, email: "  Google-Editor@Test.CCG ", email_verified: true });
    expect(result?.user).toMatchObject({ email: EMAIL, role: "EDITOR" });

    expect((await prisma.adminUser.findUniqueOrThrow({ where: { email: EMAIL } })).googleSub).toBe(SUB);
    const row = await prisma.adminSession.findUniqueOrThrow({ where: { tokenHash: hashToken(result!.token) } });
    expect(row.tokenHash).not.toBe(result!.token);
    expect(await sessions.read(result!.token)).toMatchObject({ email: EMAIL });
  });

  it("(b) a second sign-in resolves by the stored googleSub, even after a Google email change", async () => {
    const result = await signInWithGoogle({ sub: SUB, email: "renamed@gmail.test", email_verified: true });
    expect(result?.user.email).toBe(EMAIL);
    expect(await sessions.read(result!.token)).toMatchObject({ email: EMAIL });
  });

  it("a different Google subject cannot take over a row that is already linked", async () => {
    const before = await counts();
    expect(await signInWithGoogle({ sub: "google-sub-other", email: EMAIL, email_verified: true })).toBeNull();
    expect(await counts()).toEqual(before);
    expect((await prisma.adminUser.findUniqueOrThrow({ where: { email: EMAIL } })).googleSub).toBe(SUB);
  });

  it("(e) email and password login still works and still rejects a wrong password", async () => {
    expect((await sessions.login(EMAIL, "wrong password", META)).ok).toBe(false);
    const result = ok(await sessions.login(EMAIL, PASSWORD, META));
    expect(result?.user.email).toBe(EMAIL);
    expect(await sessions.read(result!.token)).toMatchObject({ email: EMAIL });
  });

  it("(f) logout revokes a Google-started session", async () => {
    const { token } = (await signInWithGoogle({ sub: SUB, email: EMAIL, email_verified: true }))!;
    await sessions.revoke(token);
    expect(await sessions.read(token)).toBeNull();
    expect((await prisma.adminSession.findUniqueOrThrow({ where: { tokenHash: hashToken(token) } })).revokedAt).not.toBeNull();
  });
});

describe("Google sign-in returns to an allowed C-Suite page", () => {
  const ORIGIN = "http://localhost:3200";
  const MEMBER_SUB = "google-sub-cs-member";
  const MEMBER_EMAIL = "cs-google@gmail.test";

  async function start(query = "") {
    const res = await googleStart(new NextRequest(`${ORIGIN}/login/google${query}`, { headers: { host: "localhost:3200" } }));
    expect(res.status).toBe(303);
    const cookie = res.headers.getSetCookie().find((c) => c.startsWith(`${OIDC_COOKIE}=`))!;
    const value = cookie.split(";")[0]!.slice(OIDC_COOKIE.length + 1);
    const [state, nonce] = value.split(".");
    return { value, state: state!, nonce: nonce! };
  }

  async function callback(cookieValue: string, state: string, nonce: string) {
    routeToken = idToken({ sub: MEMBER_SUB, email: MEMBER_EMAIL, email_verified: true, nonce });
    return googleCallback(
      new NextRequest(`${ORIGIN}/login/google/callback?code=auth-code&state=${state}`, {
        headers: { host: "localhost:3200", cookie: `${OIDC_COOKIE}=${cookieValue}` },
      }),
    );
  }

  const signedIn = (res: Response) => res.headers.getSetCookie().some((c) => c.startsWith(`${SESSION_COOKIE}=`) && !c.includes("Max-Age=0"));

  it("stores next=/c-suite/membership/apply in the cookie and lands on /c-suite/membership/apply", async () => {
    const { value, state, nonce } = await start("?next=/c-suite/membership/apply");
    expect(value).toBe(`${state}.${nonce}./c-suite/membership/apply`);
    const res = await callback(value, state, nonce);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/c-suite/membership/apply`);
    expect(signedIn(res)).toBe(true);
  });

  it("drops a disallowed next before it reaches the cookie", async () => {
    const { value, state, nonce } = await start("?next=%2F%2Fevil.example");
    expect(value).toBe(`${state}.${nonce}.`);
  });

  it("re-validates the cookie: a tampered next=/admin lands on the role home", async () => {
    const { state, nonce } = await start("?next=/c-suite/membership/apply");
    const res = await callback(`${state}.${nonce}./admin`, state, nonce);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/account`);
  });

  it("sends a cookie that still carries the former /c-suite return page to the role home", async () => {
    const { state, nonce } = await start();
    const res = await callback(`${state}.${nonce}./c-suite`, state, nonce);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/account`);
  });

  it("still accepts the old two-part cookie and lands on the role home", async () => {
    const { state, nonce } = await start();
    const res = await callback(`${state}.${nonce}`, state, nonce);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/account`);
    expect(signedIn(res)).toBe(true);
  });

  it("keeps the return page on the failure screen", async () => {
    const { value, state } = await start("?next=/c-suite/membership/apply");
    // Wrong state: the CSRF check fails before Google is asked.
    const res = await googleCallback(
      new NextRequest(`${ORIGIN}/login/google/callback?code=auth-code&state=not-${state}`, {
        headers: { host: "localhost:3200", cookie: `${OIDC_COOKIE}=${value}` },
      }),
    );
    expect(res.status).toBe(401);
    expect(await res.text()).toContain('<input type="hidden" name="next" value="/c-suite/membership/apply">');
  });
});
