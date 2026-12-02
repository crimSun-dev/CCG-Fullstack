import { describe, expect, it } from "vitest";
import { canDecideCSuite, canReadCSuite } from "@/lib/c-suite-roles";
import { endOfMonthKey, isCalendarDate, longDate, membershipState, nextPaidThrough, todayJakarta } from "@/lib/membership-lifecycle";

describe("membershipState (derived from the dates, Asia/Jakarta)", () => {
  it("covers all four states", () => {
    expect(membershipState({ paidThrough: null, cancelledAt: null }, "2026-12-01")).toBe("PENDING_PAYMENT");
    expect(membershipState({ paidThrough: "2026-12-31", cancelledAt: null }, "2026-12-31")).toBe("ACTIVE");
    expect(membershipState({ paidThrough: "2026-12-31", cancelledAt: null }, "2027-01-01")).toBe("LAPSED");
    expect(membershipState({ paidThrough: "2026-12-31", cancelledAt: new Date() }, "2026-12-01")).toBe("CANCELLED");
  });

  it("uses the Jakarta date: 17:00 UTC is already the next day there", () => {
    expect(todayJakarta(new Date("2026-12-31T16:59:59Z"))).toBe("2026-12-31");
    expect(todayJakarta(new Date("2026-12-31T17:00:00Z"))).toBe("2027-01-01");
    const paid = { paidThrough: "2026-12-31", cancelledAt: null };
    expect(membershipState(paid, todayJakarta(new Date("2026-12-31T16:59:59Z")))).toBe("ACTIVE");
    expect(membershipState(paid, todayJakarta(new Date("2026-12-31T17:00:00Z")))).toBe("LAPSED");
  });
});

describe("paid-through arithmetic", () => {
  it("first payment covers the month it was paid in", () => {
    expect(nextPaidThrough(null, "2026-12-15", 1)).toBe("2026-12-31");
  });

  it("extends from the current paid-through date while paid up, across the year end", () => {
    expect(nextPaidThrough("2026-12-31", "2026-12-20", 3)).toBe("2027-03-31");
  });

  it("after a lapse, covers the month it was paid in", () => {
    expect(nextPaidThrough("2026-10-31", "2026-12-10", 1)).toBe("2026-12-31");
  });

  it("knows month ends, leap years included", () => {
    expect(endOfMonthKey(2027 * 12 + 1)).toBe("2027-02-28");
    expect(endOfMonthKey(2028 * 12 + 1)).toBe("2028-02-29");
    expect(endOfMonthKey(2026 * 12 + 11)).toBe("2026-12-31");
  });

  it("validates calendar dates and writes them long", () => {
    expect(isCalendarDate("2026-02-29")).toBe(false);
    expect(isCalendarDate("2028-02-29")).toBe(true);
    expect(isCalendarDate("15/12/2026")).toBe(false);
    expect(longDate("2027-03-31")).toBe("31 March 2027");
  });
});

describe("GG8 roles", () => {
  it("lets every staff role read and only ADMIN and OWNER decide", () => {
    for (const role of ["STAFF", "EDITOR", "ADMIN", "OWNER"]) expect(canReadCSuite(role)).toBe(true);
    expect(canReadCSuite("MEMBER")).toBe(false);
    expect(canDecideCSuite("ADMIN")).toBe(true);
    expect(canDecideCSuite("OWNER")).toBe(true);
    for (const role of ["STAFF", "EDITOR", "MEMBER"]) expect(canDecideCSuite(role)).toBe(false);
  });
});
