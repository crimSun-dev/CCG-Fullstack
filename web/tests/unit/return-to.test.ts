import { describe, expect, it } from "vitest";
import { landingFor, nextQuery, RETURN_PAGES, safeNext } from "@/lib/return-to";

describe("safeNext (the sign-in return-page allowlist)", () => {
  it("lists exactly the two GG8 pages", () => {
    expect(RETURN_PAGES).toEqual(["/gg8", "/gg8/contact"]);
  });

  it.each(["/gg8", "/gg8/contact"])("accepts %s", (page) => {
    expect(safeNext(page)).toBe(page);
  });

  it.each([
    "//evil.example",
    "/\\evil.example",
    "https://evil.example/gg8",
    "/gg8/../admin",
    "/gg8?x=1",
    "/gg8#top",
    "/gg8/",
    "/GG8",
    "%2Fgg8",
    "/gg8%2Fcontact",
    " /gg8",
    "/admin",
    "/account",
    "",
  ])("rejects %j", (raw) => {
    expect(safeNext(raw)).toBeNull();
  });

  it.each([null, undefined, 42, ["/gg8"], { next: "/gg8" }, true])("rejects the non-string %j", (raw) => {
    expect(safeNext(raw)).toBeNull();
  });
});

describe("landingFor", () => {
  it("returns an allowed page for any role", () => {
    expect(landingFor("MEMBER", "/gg8")).toBe("/gg8");
    expect(landingFor("ADMIN", "/gg8/contact")).toBe("/gg8/contact");
  });

  it("falls back to the role home", () => {
    expect(landingFor("MEMBER", null)).toBe("/account");
    expect(landingFor("STAFF", null)).toBe("/admin");
    expect(landingFor("OWNER", safeNext("//evil.example"))).toBe("/admin");
  });
});

describe("nextQuery", () => {
  it("carries an allowed page, and nothing otherwise", () => {
    expect(nextQuery("/gg8/contact")).toBe("?next=/gg8/contact");
    expect(nextQuery(null)).toBe("");
  });
});
