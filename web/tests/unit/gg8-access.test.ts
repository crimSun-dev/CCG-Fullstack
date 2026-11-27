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

const { canEnterGg8, gg8MemberFromRequest, requireGg8Member } = await import("@/lib/gg8-access");

const user = (role: AdminUser["role"]): AdminUser => ({ id: "u", email: "u@x.co", name: "U", role });

beforeEach(() => {
  current = null;
  redirect.mockClear();
});

describe("canEnterGg8", () => {
  it.each(["OWNER", "ADMIN", "EDITOR", "STAFF", "MEMBER"] as const)("lets %s in", (role) => {
    expect(canEnterGg8(user(role))).toBe(true);
  });

  it("keeps a signed-out visitor out", () => {
    expect(canEnterGg8(null)).toBe(false);
  });
});

describe("requireGg8Member", () => {
  it("sends a signed-out visitor to sign in, carrying the page", async () => {
    await expect(requireGg8Member("/gg8/membership/apply")).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/gg8/sign-in?next=/gg8/membership/apply");
  });

  it("returns the account when signed in", async () => {
    current = user("MEMBER");
    await expect(requireGg8Member("/gg8/membership/apply")).resolves.toEqual(current);
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe("gg8MemberFromRequest", () => {
  it("is null for a signed-out request and the account otherwise", async () => {
    const req = new NextRequest("http://localhost/gg8/membership/applications", { method: "POST" });
    expect(await gg8MemberFromRequest(req)).toBeNull();
    current = user("STAFF");
    expect(await gg8MemberFromRequest(req)).toEqual(current);
  });
});
