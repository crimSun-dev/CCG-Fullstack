import { describe, expect, it } from "vitest";
import { landingFor, nextQuery, RETURN_PAGES, safeNext } from "@/lib/return-to";
import { FORMER } from "../former-names";

const APPLY = "/c-suite/membership/apply";
const CONTACT = "/c-suite/contact";

describe("safeNext (the sign-in return-page allowlist)", () => {
  it("lists exactly the membership application and the enquiry form, the application first", () => {
    expect(RETURN_PAGES).toEqual([APPLY, CONTACT]);
  });

  it("accepts the application page and the enquiry form", () => {
    expect(safeNext(APPLY)).toBe(APPLY);
    expect(safeNext(CONTACT)).toBe(CONTACT);
  });

  it.each([
    // The section's public pages, and every former return page, are not return pages.
    "/c-suite",
    "/c-suite/contact/",
    "/c-suite/contact?enquiry=sent",
    "/c-suite/enquiries",
    "/c-suite/membership",
    "/c-suite/membership/apply?x=1",
    "/c-suite/membership/apply/",
    "/c-suite/membership/apply#form",
    FORMER.path,
    `${FORMER.path}/contact`,
    `${FORMER.path}/membership/apply`,
    `${FORMER.path.toUpperCase()}/membership/apply`,
    "%2Fc-suite%2Fmembership%2Fapply",
    "/c-suite/membership/../../admin",
    " /c-suite/membership/apply",
    "//evil.example",
    "/\\evil.example",
    "https://evil.example/c-suite/membership/apply",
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
    expect(landingFor("OWNER", safeNext("/c-suite"))).toBe("/admin");
  });
});

describe("nextQuery", () => {
  it("carries the allowed page, and nothing otherwise", () => {
    expect(nextQuery(APPLY)).toBe(`?next=${APPLY}`);
    expect(nextQuery(null)).toBe("");
  });
});
