import { describe, expect, it } from "vitest";
import { canDecideCSuite, canReadCSuite } from "@/lib/c-suite-roles";
import { longDate, membershipState, todayJakarta } from "@/lib/membership-lifecycle";

describe("membershipState (active until cancelled)", () => {
  it("is ACTIVE until cancelled and CANCELLED after, whatever the date", () => {
    expect(membershipState({ cancelledAt: null })).toBe("ACTIVE");
    expect(membershipState({ cancelledAt: new Date("2026-12-03T00:00:00Z") })).toBe("CANCELLED");
  });

  it("writes Jakarta dates: 17:00 UTC is already the next day there", () => {
    expect(todayJakarta(new Date("2026-12-31T16:59:59Z"))).toBe("2026-12-31");
    expect(todayJakarta(new Date("2026-12-31T17:00:00Z"))).toBe("2027-01-01");
    expect(longDate("2027-01-02")).toBe("2 January 2027");
  });
});

describe("C-Suite roles", () => {
  it("lets every staff role read and only ADMIN and OWNER decide", () => {
    for (const role of ["STAFF", "EDITOR", "ADMIN", "OWNER"]) expect(canReadCSuite(role)).toBe(true);
    expect(canReadCSuite("MEMBER")).toBe(false);
    expect(canDecideCSuite("ADMIN")).toBe(true);
    expect(canDecideCSuite("OWNER")).toBe(true);
    for (const role of ["STAFF", "EDITOR", "MEMBER"]) expect(canDecideCSuite(role)).toBe(false);
  });
});
