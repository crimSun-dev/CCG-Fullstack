import { existsSync } from "node:fs";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminUser } from "@/lib/session-service";

// The withdraw and staff action handlers, branch by branch, with the services mocked.

let current: AdminUser | null = null;
let status: "OPEN" | "UNREACHABLE" = "OPEN";
let allowed = true;
vi.mock("@/lib/admin-auth", () => ({ adminFromRequest: async () => current, currentAdmin: async () => current }));
const lifecycle = {
  withdraw: vi.fn(),
  decide: vi.fn(),
  cancel: vi.fn(),
};
vi.mock("@/lib/services", () => ({
  cSuiteServices: async () => (status === "OPEN" ? { status, membership: {}, lifecycle } : { status }),
  rateLimiter: () => ({ hit: async () => ({ allowed, retryAfterSeconds: allowed ? 0 : 300 }) }),
}));

const { POST: withdraw } = await import("@/app/(c-suite)/c-suite/membership/withdraw/route");
const { POST: decision } = await import("@/app/(c-suite)/c-suite/staff/applications/[id]/decision/route");
const { POST: cancel } = await import("@/app/(c-suite)/c-suite/staff/memberships/[id]/cancel/route");

const ID = "22222222-2222-4222-8222-222222222222";
const user = (role: AdminUser["role"]): AdminUser => ({ id: "u1", email: "u@x.co", name: "U", role });
const ctx = (id = ID) => ({ params: Promise.resolve({ id }) });

function req(path: string, opts: { form?: string; json?: unknown; origin?: string } = {}) {
  const headers: Record<string, string> = { host: "localhost" };
  if (opts.origin) headers.origin = opts.origin;
  if (opts.form !== undefined) headers["content-type"] = "application/x-www-form-urlencoded";
  else headers["content-type"] = "application/json";
  return new NextRequest(`http://localhost${path}`, {
    method: "POST",
    headers,
    body: opts.form !== undefined ? opts.form : JSON.stringify(opts.json ?? {}),
  });
}

beforeEach(() => {
  current = user("MEMBER");
  status = "OPEN";
  allowed = true;
  Object.values(lifecycle).forEach((f) => f.mockReset());
});

describe("POST /c-suite/membership/withdraw", () => {
  const path = "/c-suite/membership/withdraw";

  it("403 from another origin, 401 signed out, 303 to the C-Suite sign-in for a signed-out form", async () => {
    expect((await withdraw(req(path, { origin: "https://evil.example" }))).status).toBe(403);
    current = null;
    expect((await withdraw(req(path))).status).toBe(401);
    const form = await withdraw(req(path, { form: "" }));
    expect(form.headers.get("location")).toBe("http://localhost/c-suite/sign-in?next=/c-suite/membership/apply");
  });

  it("503 when the C-Suite database isn't open", async () => {
    status = "UNREACHABLE";
    expect((await withdraw(req(path))).status).toBe(503);
    expect(lifecycle.withdraw).not.toHaveBeenCalled();
  });

  it("429 with Retry-After past the limit", async () => {
    allowed = false;
    const res = await withdraw(req(path));
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("600");
    expect(lifecycle.withdraw).not.toHaveBeenCalled();
  });

  it("202 on success, 409 with nothing to withdraw, and a 303 back to the apply page for a form", async () => {
    lifecycle.withdraw.mockResolvedValueOnce({ ok: true });
    expect((await withdraw(req(path))).status).toBe(202);
    lifecycle.withdraw.mockResolvedValueOnce({ ok: false, error: "NOTHING_TO_WITHDRAW" });
    expect((await withdraw(req(path))).status).toBe(409);
    lifecycle.withdraw.mockResolvedValueOnce({ ok: true });
    expect((await withdraw(req(path, { form: "" }))).headers.get("location")).toBe(
      "http://localhost/c-suite/membership/apply?application=withdrawn",
    );
  });
});

describe("staff actions", () => {
  it("refuse STAFF and EDITOR with 403 before touching anything", async () => {
    for (const role of ["STAFF", "EDITOR", "MEMBER"] as const) {
      current = user(role);
      expect((await decision(req(`/c-suite/staff/applications/${ID}/decision`, { form: "decision=ACCEPT" }), ctx())).status).toBe(403);
      expect((await cancel(req(`/c-suite/staff/memberships/${ID}/cancel`, { form: "" }), ctx())).status).toBe(403);
    }
    for (const f of Object.values(lifecycle)) expect(f).not.toHaveBeenCalled();
  });

  it("answer 503 when the C-Suite database isn't open, even for an ADMIN", async () => {
    current = user("ADMIN");
    status = "UNREACHABLE";
    const res = await decision(req(`/c-suite/staff/applications/${ID}/decision`, { json: {} }), ctx());
    expect(res.status).toBe(503);
  });

  it("decision: success redirects back, a race answers 409, a bad id 404, a bad decision 400", async () => {
    current = user("OWNER");
    lifecycle.decide.mockResolvedValueOnce({ ok: true, status: "ACCEPTED", membershipId: "m" });
    const ok = await decision(req(`/c-suite/staff/applications/${ID}/decision`, { form: "decision=ACCEPT&note=Welcome" }), ctx());
    expect(ok.headers.get("location")).toBe("http://localhost/c-suite/staff?done=accepted");
    expect(lifecycle.decide).toHaveBeenCalledWith(current, ID, "ACCEPT", "Welcome");

    lifecycle.decide.mockResolvedValueOnce({ ok: false, error: "ALREADY_DECIDED" });
    const raced = await decision(
      new NextRequest(`http://localhost/c-suite/staff/applications/${ID}/decision`, {
        method: "POST",
        headers: { host: "localhost", "content-type": "multipart/form-data; boundary=x" },
        body: '--x\r\nContent-Disposition: form-data; name="decision"\r\n\r\nDECLINE\r\n--x--\r\n',
      }),
      ctx(),
    );
    expect(raced.headers.get("location")).toBe("http://localhost/c-suite/staff?error=ALREADY_DECIDED");

    expect((await decision(req("/c-suite/staff/applications/not-a-uuid/decision", { form: "decision=ACCEPT" }), ctx("not-a-uuid"))).headers.get("location")).toBe(
      "http://localhost/c-suite/staff?error=NOT_FOUND",
    );
    expect((await decision(req(`/c-suite/staff/applications/${ID}/decision`, { form: "decision=MAYBE" }), ctx())).headers.get("location")).toBe(
      "http://localhost/c-suite/staff?error=INVALID",
    );
  });

  it("cancel: success goes back to the members page, a second cancel answers 409", async () => {
    current = user("ADMIN");
    lifecycle.cancel.mockResolvedValueOnce({ ok: true });
    const done = await cancel(req(`/c-suite/staff/memberships/${ID}/cancel`, { form: "note=Moved%20abroad" }), ctx());
    expect(done.headers.get("location")).toBe("http://localhost/c-suite/staff/members?done=cancelled");
    expect(lifecycle.cancel).toHaveBeenCalledWith(current, ID, "Moved abroad");

    lifecycle.cancel.mockResolvedValueOnce({ ok: false, error: "ALREADY_CANCELLED" });
    const twice = await cancel(req(`/c-suite/staff/memberships/${ID}/cancel`, { json: {} }), ctx());
    expect(twice.status).toBe(409);
  });

  it("there is no payment route any more (a post to its former address is a 404)", () => {
    const route = new URL("../../src/app/(c-suite)/c-suite/staff/memberships/[id]/payments/route.ts", import.meta.url);
    expect(existsSync(route)).toBe(false);
  });
});
