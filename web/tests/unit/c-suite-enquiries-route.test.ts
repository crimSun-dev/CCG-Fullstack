import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LeadReceipt } from "@/lib/lead-service";
import type { AdminUser } from "@/lib/session-service";

let current: AdminUser | null = null;
vi.mock("@/lib/admin-auth", () => ({ adminFromRequest: async () => current, currentAdmin: async () => current }));
const submitCSuite = vi.fn(async (): Promise<LeadReceipt> => ({ ok: true, id: "lead-1" }));
const submit = vi.fn();
// No cSuiteServices: the enquiry is stored in CCG's lead table, whatever the section's database.
vi.mock("@/lib/services", () => ({ leadService: () => ({ submit, submitCSuite }) }));
vi.mock("@/lib/env", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/env")>()),
  env: () => ({ TRUSTED_PROXY_HOPS: 1 }),
}));

const { POST } = await import("@/app/(c-suite)/c-suite/enquiries/route");

const URL_ = "http://localhost/c-suite/enquiries";
const member: AdminUser = { id: "acc-1", email: "member@x.co", name: "Member One", role: "MEMBER" };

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

const valid = { interest: "c-suite-event", consent: true, message: "Hello" };

beforeEach(() => {
  current = member;
  submitCSuite.mockClear();
  submitCSuite.mockResolvedValue({ ok: true, id: "lead-1" });
  submit.mockClear();
});

describe("POST /c-suite/enquiries", () => {
  it("refuses another origin with 403 before anything else", async () => {
    current = null;
    const res = await json(valid, { origin: "https://evil.example" });
    expect(res.status).toBe(403);
    expect(submitCSuite).not.toHaveBeenCalled();
  });

  it("answers a signed-out JSON caller with 401 and stores nothing", async () => {
    current = null;
    expect((await json(valid)).status).toBe(401);
    expect(submitCSuite).not.toHaveBeenCalled();
  });

  it("sends a signed-out form post to the C-Suite sign-in page, returning to the contact page", async () => {
    current = null;
    const res = await formPost("interest=c-suite-event&consent=true");
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost/c-suite/sign-in?next=/c-suite/contact");
    expect(submitCSuite).not.toHaveBeenCalled();
  });

  it("accepts a signed-in JSON enquiry with 202, passing the account as the sender", async () => {
    const res = await json(valid);
    expect(res.status).toBe(202);
    expect(submitCSuite).toHaveBeenCalledWith(valid, expect.objectContaining({ ip: expect.any(String) }), member);
    expect(submit).not.toHaveBeenCalled();
  });

  it.each(["INVALID", "NO_CONSENT"] as const)("maps %s to 400", async (error) => {
    submitCSuite.mockResolvedValueOnce({ ok: false, error });
    const res = await json(valid);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error });
  });

  it("maps RATE_LIMITED to 429 with Retry-After", async () => {
    submitCSuite.mockResolvedValueOnce({ ok: false, error: "RATE_LIMITED" });
    const res = await json(valid);
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("600");
  });

  it("redirects a form post back to /c-suite/contact?enquiry=sent, without name or email in the input", async () => {
    const res = await formPost(
      "name=Someone+Else&email=else%40x.co&interest=c-suite-partnership&organization=Acme&consent=true&message=Hi",
    );
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost/c-suite/contact?enquiry=sent");
    expect(submitCSuite).toHaveBeenCalledWith(
      {
        phone: undefined,
        organization: "Acme",
        interest: "c-suite-partnership",
        message: "Hi",
        consent: true,
        companyWebsite: undefined,
      },
      expect.anything(),
      member,
    );
  });

  it("redirects a failed form post to /c-suite/contact?enquiry=<ERROR>", async () => {
    submitCSuite.mockResolvedValueOnce({ ok: false, error: "NO_CONSENT" });
    const res = await formPost("interest=c-suite-event");
    expect(res.headers.get("location")).toBe("http://localhost/c-suite/contact?enquiry=NO_CONSENT");
  });
});
