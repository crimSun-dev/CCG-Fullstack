import { describe, expect, it } from "vitest";
import { landingFor, nextQuery, RETURN_PAGES, safeNext } from "@/lib/return-to";

const APPLY = "/gg8/membership/apply";

describe("safeNext (the sign-in return-page allowlist)", () => {
  it("lists exactly the membership application", () => {
    expect(RETURN_PAGES).toEqual([APPLY]);
  });

  it("accepts the application page", () => {
    expect(safeNext(APPLY)).toBe(APPLY);
  });

  it.each([
    // The former GG8 return pages are public now, so they are no longer return pages.
    "/gg8",
    "/gg8/contact",
    "/gg8/membership",
    "/gg8/membership/apply?x=1",
    "/gg8/membership/apply/",
    "/gg8/membership/apply#form",
    "/GG8/membership/apply",
    "%2Fgg8%2Fmembership%2Fapply",
    "/gg8/membership/../../admin",
    " /gg8/membership/apply",
    "//evil.example",
    "/\\evil.example",
    "https://evil.example/gg8/membership/apply",
    "/admin",
    "",
  ])("rejects %j", (raw) => {
    expect(safeNext(raw)).toBeNull();
  });

  it.each([null, undefined, 42, [APPLY], { next: APPLY }, true])("rejects the non-string %j", (raw) => {
    expect(safeNext(raw)).toBeNull();
  });
});

describe("landingFor", () => {
  it("returns the application page for any role", () => {
    expect(landingFor("MEMBER", APPLY)).toBe(APPLY);
    expect(landingFor("ADMIN", APPLY)).toBe(APPLY);
  });

  it("falls back to the role home", () => {
    expect(landingFor("MEMBER", null)).toBe("/account");
    expect(landingFor("STAFF", null)).toBe("/admin");
    expect(landingFor("OWNER", safeNext("/gg8"))).toBe("/admin");
  });
});

describe("nextQuery", () => {
  it("carries the allowed page, and nothing otherwise", () => {
    expect(nextQuery(APPLY)).toBe(`?next=${APPLY}`);
    expect(nextQuery(null)).toBe("");
  });
});
