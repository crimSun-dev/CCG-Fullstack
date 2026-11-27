import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LeadReceipt } from "@/lib/lead-service";
import type { AdminUser } from "@/lib/session-service";

let current: AdminUser | null = null;
vi.mock("@/lib/admin-auth", () => ({ adminFromRequest: async () => current, currentAdmin: async () => current }));
const submitGg8 = vi.fn(async (): Promise<LeadReceipt> => ({ ok: true, id: "lead-1" }));
const submit = vi.fn();
vi.mock("@/lib/services", () => ({ leadService: () => ({ submit, submitGg8 }) }));

const { POST } = await import("@/app/gg8/enquiries/route");

const URL_ = "http://localhost/gg8/enquiries";
const member: AdminUser = { id: "acc-1", email: "member@x.co", name: "Member One", role: "MEMBER" };

const json = (body: unknown, headers: Record<string, string> = {}) =>
  POST(
    new NextRequest(URL_, {
      method: "POST",
      headers: { host: "localhost", "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    }),
  );
const formPost = (body: string, headers: Record<string, string> = {}) =>
  POST(
    new NextRequest(URL_, {
      method: "POST",
      headers: { host: "localhost", "content-type": "application/x-www-form-urlencoded", ...headers },
      body,
    }),
  );

const valid = { interest: "gg8-event", consent: true, message: "Hello" };

beforeEach(() => {
  current = member;
  submitGg8.mockClear();
  submitGg8.mockResolvedValue({ ok: true, id: "lead-1" });
  submit.mockClear();
});

describe("POST /gg8/enquiries", () => {
  it("refuses another origin with 403 before anything else", async () => {
    current = null;
    const res = await json(valid, { origin: "https://evil.example" });
    expect(res.status).toBe(403);
    expect(submitGg8).not.toHaveBeenCalled();
  });

  it("answers a signed-out JSON caller with 401 and stores nothing", async () => {
    current = null;
    const res = await json(valid);
    expect(res.status).toBe(401);
    expect(submitGg8).not.toHaveBeenCalled();
  });

  it("sends a signed-out form post to sign in, returning to /gg8/contact", async () => {
    current = null;
    const res = await formPost("interest=gg8-event&consent=true");
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost/login?next=/gg8/contact");
    expect(submitGg8).not.toHaveBeenCalled();
  });

  it("accepts a signed-in JSON enquiry with 202, passing the account as the sender", async () => {
    const res = await json(valid, { "x-forwarded-for": "203.0.113.9" });
    expect(res.status).toBe(202);
    expect(submitGg8).toHaveBeenCalledWith(valid, { ip: "203.0.113.9", userAgent: null }, member);
    expect(submit).not.toHaveBeenCalled();
  });

  it.each(["INVALID", "NO_CONSENT"] as const)("maps %s to 400", async (error) => {
    submitGg8.mockResolvedValueOnce({ ok: false, error });
    const res = await json(valid);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error });
  });

  it("maps RATE_LIMITED to 429 with Retry-After", async () => {
    submitGg8.mockResolvedValueOnce({ ok: false, error: "RATE_LIMITED" });
    const res = await json(valid);
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("600");
  });

  it("redirects a form post back to /gg8/contact?lead=sent, without name or email in the input", async () => {
    const res = await formPost(
      "name=Someone+Else&email=else%40x.co&interest=gg8-partnership&organization=Acme&consent=true&message=Hi",
    );
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost/gg8/contact?lead=sent");
    expect(submitGg8).toHaveBeenCalledWith(
      {
        phone: undefined,
        organization: "Acme",
        interest: "gg8-partnership",
        message: "Hi",
        consent: true,
        companyWebsite: undefined,
      },
      expect.anything(),
      member,
    );
  });

  it("redirects a failed form post to /gg8/contact?lead=<ERROR>", async () => {
    submitGg8.mockResolvedValueOnce({ ok: false, error: "NO_CONSENT" });
    const res = await formPost("interest=gg8-event");
    expect(res.headers.get("location")).toBe("http://localhost/gg8/contact?lead=NO_CONSENT");
  });
});
