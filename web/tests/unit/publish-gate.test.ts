import { describe, expect, it, vi } from "vitest";
import { FORMER } from "../former-names";

// If the gate ever touched the database, importing it would load this mock and throw.
vi.mock("@/lib/db", () => {
  throw new Error("PublishGate must not import the database layer");
});

const { assertPublicCode, C_SUITE_INTEREST_CODES, isCSuiteInterest, isPublicPath, OfferNotPublicError, PUBLIC_PROGRAM_CODES } =
  await import("@/lib/publish-gate");

describe("PublishGate", () => {
  it("test_assert_public_code_accepts_group_coaching", () => {
    expect(assertPublicCode("group-coaching")).toBe("group-coaching");
  });

  it("test_assert_public_code_rejects_internship", () => {
    expect(() => assertPublicCode("internship")).toThrow(OfferNotPublicError);
    for (const withheld of ["camp", "university", "kenity"]) {
      expect(() => assertPublicCode(withheld)).toThrow(OfferNotPublicError);
    }
  });

  it("test_assert_public_code_rejects_empty_and_uppercase", () => {
    expect(() => assertPublicCode("")).toThrow(OfferNotPublicError);
    expect(() => assertPublicCode("Group-Coaching")).toThrow(OfferNotPublicError);
    expect(() => assertPublicCode(" group-coaching")).toThrow(OfferNotPublicError);
  });

  it("isPublicPath is the boolean form over exactly three codes", () => {
    expect(PUBLIC_PROGRAM_CODES).toEqual(["leadership-advisory", "group-coaching", "premium-coaching"]);
    expect(isPublicPath("premium-coaching")).toBe(true);
    expect(isPublicPath("internship")).toBe(false);
  });

  it("lists exactly three C-Suite interests, none of them a program", () => {
    expect(C_SUITE_INTEREST_CODES).toEqual(["c-suite-event", "c-suite-partnership", "c-suite-general"]);
    for (const code of C_SUITE_INTEREST_CODES) {
      expect(isCSuiteInterest(code)).toBe(true);
      expect(isPublicPath(code)).toBe(false);
    }
    // The former codes are refused too (the rename's migration converted every stored row).
    for (const other of ["general", "group-coaching", "c-suite", "C-SUITE-event", " c-suite-event", ...FORMER.interests, ""]) {
      expect(isCSuiteInterest(other)).toBe(false);
    }
  });

  it("error carries the stable code and slug", () => {
    expect(() => assertPublicCode("camp")).toThrow(expect.objectContaining({ code: "OFFER_NOT_PUBLIC", slug: "camp" }));
  });
});
