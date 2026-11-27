import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
    createElement("a", { href, ...rest }, children),
}));

const { navLinks, SiteNav } = await import("@/components/SiteNav");

describe("SiteNav GG8 link", () => {
  it("adds GG8 TC -> /gg8 when the server app asks for it", () => {
    expect(navLinks(true).at(-1)).toEqual(["/gg8", "GG8 TC"]);
    const html = renderToStaticMarkup(createElement(SiteNav, { gg8: true }));
    expect(html).toContain('<a href="/gg8">GG8 TC</a>');
  });

  it("has no GG8 link with the flag off (the GitHub Pages build) or unset", () => {
    expect(navLinks(false).some(([href]) => href === "/gg8")).toBe(false);
    for (const props of [{ gg8: false }, {}]) {
      const html = renderToStaticMarkup(createElement(SiteNav, props));
      expect(html).not.toContain("/gg8");
      expect(html).not.toContain("GG8 TC");
      expect(html).toContain('href="/contact"');
    }
  });
});
