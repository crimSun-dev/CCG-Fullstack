import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it } from "vitest";
import { POST as signIn } from "@/app/(c-suite)/c-suite/session/route";
import { POST as signOut } from "@/app/(c-suite)/c-suite/sign-out/route";
import { hashPassword, hashToken, SESSION_COOKIE } from "@/lib/session-service";
import { prisma } from "./client";

// The C-Suite sign-in page's handler signs in a real CCG account (the CCG database) and keeps the
// visitor inside the C-Suite section, whatever happens.

const ORIGIN = "http://localhost:3200";
const EMAIL = "cs-signin@test.ccg";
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
    data: { email: EMAIL, name: "C-Suite Sign-in", role: "MEMBER", passwordHash: await hashPassword(PASSWORD) },
  });
});

describe("POST /c-suite/session (sign in with a CCG account)", () => {
  it("signs in and returns to the application page when asked", async () => {
    const res = await post(signIn, "/c-suite/session", { email: EMAIL, password: PASSWORD, next: "/c-suite/membership/apply" });
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/c-suite/membership/apply`);
    expect(token(res)).toBeTruthy();
  });

  it("returns to the enquiry form when asked", async () => {
    const res = await post(signIn, "/c-suite/session", { email: EMAIL, password: PASSWORD, next: "/c-suite/contact" });
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/c-suite/contact`);
  });

  it("lands on the membership listing when no return page was asked for", async () => {
    const res = await post(signIn, "/c-suite/session", { email: EMAIL, password: PASSWORD });
    expect(res.headers.get("location")).toBe(`${ORIGIN}/c-suite/membership`);
  });

  it.each(["//evil.example", "/admin", "/account", "https://evil.example/c-suite/membership/apply"])(
    "ignores next=%j and stays in the C-Suite section",
    async (next) => {
      const res = await post(signIn, "/c-suite/session", { email: EMAIL, password: PASSWORD, next });
      expect(res.headers.get("location")).toBe(`${ORIGIN}/c-suite/membership`);
    },
  );

  it("goes back to the C-Suite sign-in page on wrong credentials, keeping the return page", async () => {
    const res = await post(signIn, "/c-suite/session", { email: EMAIL, password: "wrong password!!", next: "/c-suite/membership/apply" });
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/c-suite/sign-in?next=/c-suite/membership/apply&error=signin`);
    expect(token(res)).toBeUndefined();
  });

  it("refuses another origin", async () => {
    const res = await signIn(
      new NextRequest(`${ORIGIN}/c-suite/session`, {
        method: "POST",
        headers: { host: "localhost:3200", origin: "https://evil.example", "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ email: EMAIL, password: PASSWORD }).toString(),
      }),
    );
    expect(res.status).toBe(403);
  });
});

describe("POST /c-suite/sign-out", () => {
  it("revokes the session and stays in the C-Suite section", async () => {
    const signedIn = token(await post(signIn, "/c-suite/session", { email: EMAIL, password: PASSWORD }))!;
    const res = await post(signOut, "/c-suite/sign-out", {}, `${SESSION_COOKIE}=${signedIn}`);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`${ORIGIN}/c-suite`);
    const row = await prisma.adminSession.findUniqueOrThrow({ where: { tokenHash: hashToken(signedIn) } });
    expect(row.revokedAt).not.toBeNull();
  });
});
