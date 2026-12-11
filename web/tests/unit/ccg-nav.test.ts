import { describe, expect, it } from "vitest";
import { CCG_NAV, isCurrent, passageLabelFor, takesPassage } from "@/lib/ccg-nav";

// ccg-public-site: "The passage between CCG pages". Which pages it plays between, and how it names them.
describe("the CCG nav", () => {
  it("marks a page and the pages under it", () => {
    expect(isCurrent("/programs", "/programs")).toBe(true);
    expect(isCurrent("/programs/group-coaching", "/programs")).toBe(true);
    expect(isCurrent("/programsx", "/programs")).toBe(false);
  });
});

describe("the passage between CCG pages", () => {
  it("names Home and every nav page with the header's own name", () => {
    expect(passageLabelFor("/")).toBe("Home");
    for (const [href, label] of CCG_NAV) expect(passageLabelFor(href), href).toBe(label);
    expect(passageLabelFor("/programs/premium-coaching")).toBe("Programs");
  });

  it("plays between Home, the nav pages, the pages under them and Privacy", () => {
    for (const path of ["/", "/privacy", "/programs/leadership-advisory", ...CCG_NAV.map(([h]) => h)]) expect(takesPassage(path), path).toBe(true);
  });

  it("never plays for sign-in, accounts, staff, the lab or the C-Suite", () => {
    for (const path of ["/login", "/register", "/account", "/account/profile", "/admin", "/admin/users", "/c-suite", "/c-suite/program", "/office", "/lab", "/forgot-password", "/reset-password"]) {
      expect(takesPassage(path), path).toBe(false);
    }
  });

  it("names no page it does not play for", () => {
    expect(passageLabelFor("/privacy")).toBeUndefined();
    expect(passageLabelFor("/login")).toBeUndefined();
  });
});
