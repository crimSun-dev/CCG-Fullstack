import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminUser } from "@/lib/session-service";

let current: AdminUser | null = null;
vi.mock("@/lib/admin-auth", () => ({
  currentAdmin: async () => current,
  adminFromRequest: async () => current,
}));
const redirect = vi.fn((url: string) => {
  throw new Error(`NEXT_REDIRECT ${url}`);
});
vi.mock("next/navigation", () => ({ redirect }));

const { canEnterCSuite, cSuiteMemberFromRequest, requireCSuiteMember } = await import("@/lib/c-suite-access");

const user = (role: AdminUser["role"]): AdminUser => ({ id: "u", email: "u@x.co", name: "U", role });

beforeEach(() => {
  current = null;
  redirect.mockClear();
});

describe("canEnterCSuite", () => {
  it.each(["OWNER", "ADMIN", "EDITOR", "STAFF", "MEMBER"] as const)("lets %s in", (role) => {
    expect(canEnterCSuite(user(role))).toBe(true);
  });

  it("keeps a signed-out visitor out", () => {
    expect(canEnterCSuite(null)).toBe(false);
  });
});

describe("requireCSuiteMember", () => {
  it("sends a signed-out visitor to sign in, carrying the page", async () => {
    await expect(requireCSuiteMember("/c-suite/membership/apply")).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/c-suite/sign-in?next=/c-suite/membership/apply");
  });

  it("returns the account when signed in", async () => {
    current = user("MEMBER");
    await expect(requireCSuiteMember("/c-suite/membership/apply")).resolves.toEqual(current);
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe("cSuiteMemberFromRequest", () => {
  it("is null for a signed-out request and the account otherwise", async () => {
    const req = new NextRequest("http://localhost/c-suite/membership/applications", { method: "POST" });
    expect(await cSuiteMemberFromRequest(req)).toBeNull();
    current = user("STAFF");
    expect(await cSuiteMemberFromRequest(req)).toEqual(current);
  });
});
