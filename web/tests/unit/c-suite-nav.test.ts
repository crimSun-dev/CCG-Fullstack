import { describe, expect, it } from "vitest";
import { C_SUITE_NAV, isCurrent, navLabelFor } from "@/lib/c-suite-nav";

// c-suite-site: "The passage between C-Suite pages" names the page it opens with the nav's own names.

describe("navLabelFor", () => {
  it("names every page in the nav", () => {
    expect(navLabelFor("/c-suite")).toBe("Home");
    expect(navLabelFor("/c-suite/program")).toBe("Program");
    expect(navLabelFor("/c-suite/about")).toBe("About");
    expect(navLabelFor("/c-suite/membership")).toBe("Membership");
  });

  it("names a page below a nav entry after that entry", () => {
    expect(navLabelFor("/c-suite/membership/apply")).toBe("Membership");
  });

  it("names the Courses link's page Home, since the passage is given a pathname without its anchor", () => {
    const courses = new URL("/c-suite#courses", "https://ajarin.org");
    expect(navLabelFor(courses.pathname)).toBe("Home");
  });

  it("names no page that is not in the nav", () => {
    expect(navLabelFor("/c-suite/sign-in")).toBeUndefined();
    expect(navLabelFor("/c-suite/enquiries")).toBeUndefined();
    expect(navLabelFor("/c-suite-other")).toBeUndefined();
    expect(navLabelFor("/")).toBeUndefined();
  });
});

describe("isCurrent", () => {
  it("marks Home only on the home page, and the anchored Courses entry never", () => {
    expect(isCurrent("/c-suite", "/c-suite")).toBe(true);
    expect(isCurrent("/c-suite", "/c-suite/program")).toBe(false);
    expect(isCurrent("/c-suite#courses", "/c-suite")).toBe(false);
  });

  it("gives each page at most one nav entry", () => {
    for (const path of ["/c-suite", "/c-suite/program", "/c-suite/about", "/c-suite/membership/apply"]) {
      expect(C_SUITE_NAV.filter(([href]) => isCurrent(href, path))).toHaveLength(1);
    }
  });
});
