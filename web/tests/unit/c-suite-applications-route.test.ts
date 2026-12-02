import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MembershipReceipt } from "@/lib/membership-service";
import type { AdminUser } from "@/lib/session-service";

let current: AdminUser | null = null;
let open = true;
vi.mock("@/lib/admin-auth", () => ({ adminFromRequest: async () => current, currentAdmin: async () => current }));
const submit = vi.fn(async (): Promise<MembershipReceipt> => ({ ok: true, id: "app-1" }));
vi.mock("@/lib/services", () => ({
  cSuiteServices: async () => (open ? { status: "OPEN", membership: { submit }, lifecycle: {} } : { status: "NOT_CONFIGURED" }),
}));

const { POST } = await import("@/app/(c-suite)/c-suite/membership/applications/route");

const URL_ = "http://localhost/c-suite/membership/applications";
const member: AdminUser = { id: "acc-1", email: "member@x.co", name: "Member One", role: "MEMBER" };
const valid = { position: "CEO", company: "PT Contoh", phone: "+62 812", consent: true };

const json = (body: unknown, headers: Record<string, string> = {}) =>
  POST(
    new NextRequest(URL_, {
      method: "POST",
      headers: { host: "localhost", "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    }),
  );
const formPost = (body: string) =>
  POST(
    new NextRequest(URL_, {
      method: "POST",
      headers: { host: "localhost", "content-type": "application/x-www-form-urlencoded" },
      body,
    }),
  );

beforeEach(() => {
  current = member;
  open = true;
  submit.mockClear();
  submit.mockResolvedValue({ ok: true, id: "app-1" });
});

describe("POST /c-suite/membership/applications", () => {
  it("refuses another origin with 403 before anything else", async () => {
    const res = await json(valid, { origin: "https://evil.example" });
    expect(res.status).toBe(403);
    expect(submit).not.toHaveBeenCalled();
  });

  it("answers 503 when the C-Suite database is not set up", async () => {
    open = false;
    const res = await json(valid);
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "NOT_OPEN", reason: "NOT_CONFIGURED" });
  });

  it("answers a signed-out JSON caller with 401 and stores nothing", async () => {
    current = null;
    expect((await json(valid)).status).toBe(401);
    expect(submit).not.toHaveBeenCalled();
  });

  it("sends a signed-out form post to the C-Suite sign-in page, returning to the apply page", async () => {
    current = null;
    const res = await formPost("position=CEO&consent=true");
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost/c-suite/sign-in?next=/c-suite/membership/apply");
    expect(submit).not.toHaveBeenCalled();
  });

  it("accepts a signed-in JSON application with 202, passing the account", async () => {
    const res = await json(valid);
    expect(res.status).toBe(202);
    expect(submit).toHaveBeenCalledWith(valid, member);
  });

  it.each([
    ["INVALID", 400],
    ["NO_CONSENT", 400],
    ["ALREADY_APPLIED", 409],
    ["ALREADY_MEMBER", 409],
  ] as const)("maps %s to %i", async (error, status) => {
    submit.mockResolvedValueOnce({ ok: false, error });
    const res = await json(valid);
    expect(res.status).toBe(status);
    expect(await res.json()).toEqual({ error });
  });

  it("maps RATE_LIMITED to 429 with Retry-After", async () => {
    submit.mockResolvedValueOnce({ ok: false, error: "RATE_LIMITED" });
    const res = await json(valid);
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("600");
  });

  it("redirects a form post to ?application=sent, without name or email in the input", async () => {
    const res = await formPost("name=Someone&email=else%40x.co&position=OWNER&company=PT+Contoh&phone=0812&consent=true&message=Hi");
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost/c-suite/membership/apply?application=sent");
    expect(submit).toHaveBeenCalledWith(
      { position: "OWNER", company: "PT Contoh", phone: "0812", message: "Hi", consent: true, companyWebsite: undefined },
      member,
    );
  });

  it("redirects a failed form post to ?application=<ERROR>", async () => {
    submit.mockResolvedValueOnce({ ok: false, error: "ALREADY_APPLIED" });
    const res = await formPost("position=CEO&company=x&phone=1&consent=true");
    expect(res.headers.get("location")).toBe("http://localhost/c-suite/membership/apply?application=ALREADY_APPLIED");
  });
});
