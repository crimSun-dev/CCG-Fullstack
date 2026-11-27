import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it } from "vitest";
import { POST as signIn } from "@/app/(gg8)/gg8/session/route";
import { POST as signOut } from "@/app/(gg8)/gg8/sign-out/route";
import { hashPassword, hashToken, SESSION_COOKIE } from "@/lib/session-service";
import { prisma } from "./client";

// The GG8 sign-in page's handler signs in a real CCG account (the CCG database) and keeps the
// visitor inside the GG8 section, whatever happens.

const ORIGIN = "http://localhost:3200";
const EMAIL = "gg8-signin@test.ccg";
const PASSWORD = "a long enough password";

const post = (handler: (req: NextRequest) => Promise<Response>, path: string, fields: Record<string, string>, cookie?: string) =>
  handler(
    new NextRequest(`${ORIGIN}${path}`, {
      method: "POST",
      headers: {
        host: "localhost:3200",
        "content-type": "application/x-www-form-urlencoded",
        ...(cookie ? { cookie } : {}),
      },
      body: new URLSearchParams(fields).toString(),
    }),
  );

const token = (res: Response) =>
  res.headers.getSetCookie().find((c) => c.startsWith(`${SESSION_COOKIE}=`))?.split(";")[0]?.split("=")[1];

beforeEach(async () => {
  await prisma.adminSession.deleteMany({ where: { user: { email: EMAIL } } });
  await prisma.adminUser.deleteMany({ where: { email: EMAIL } });
  await prisma.adminUser.create({
    data: { email: EMAIL, name: "GG8 Sign-in", role: "MEMBER", passwordHash: await hashPassword(PASSWORD) },
  });
});

describe("POST /gg8/session (sign in with a CCG account)", () => {
  it("signs in and returns to the application page when asked", async () => {
    const res = await post(signIn, "/gg8/session", { email: EMAIL, password: PASSWORD, next: "/gg8/membership/apply" });
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/gg8/membership/apply`);
    expect(token(res)).toBeTruthy();
  });

  it("lands on the membership listing when no return page was asked for", async () => {
    const res = await post(signIn, "/gg8/session", { email: EMAIL, password: PASSWORD });
    expect(res.headers.get("location")).toBe(`${ORIGIN}/gg8/membership`);
  });

  it.each(["//evil.example", "/admin", "/account", "https://evil.example/gg8/membership/apply"])(
    "ignores next=%j and stays in the GG8 section",
    async (next) => {
      const res = await post(signIn, "/gg8/session", { email: EMAIL, password: PASSWORD, next });
      expect(res.headers.get("location")).toBe(`${ORIGIN}/gg8/membership`);
    },
  );

  it("goes back to the GG8 sign-in page on wrong credentials, keeping the return page", async () => {
    const res = await post(signIn, "/gg8/session", { email: EMAIL, password: "wrong password!!", next: "/gg8/membership/apply" });
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/gg8/sign-in?next=/gg8/membership/apply&error=signin`);
    expect(token(res)).toBeUndefined();
  });

  it("refuses another origin", async () => {
    const res = await signIn(
      new NextRequest(`${ORIGIN}/gg8/session`, {
        method: "POST",
        headers: { host: "localhost:3200", origin: "https://evil.example", "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ email: EMAIL, password: PASSWORD }).toString(),
      }),
    );
    expect(res.status).toBe(403);
  });
});

describe("POST /gg8/sign-out", () => {
  it("revokes the session and stays in the GG8 section", async () => {
    const signedIn = token(await post(signIn, "/gg8/session", { email: EMAIL, password: PASSWORD }))!;
    const res = await post(signOut, "/gg8/sign-out", {}, `${SESSION_COOKIE}=${signedIn}`);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/gg8`);
    const row = await prisma.adminSession.findUniqueOrThrow({ where: { tokenHash: hashToken(signedIn) } });
    expect(row.revokedAt).not.toBeNull();
  });
});
