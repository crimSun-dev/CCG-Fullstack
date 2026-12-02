import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { FORMER } from "../former-names";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
    createElement("a", { href, ...rest }, children),
}));

const { SiteNav } = await import("@/components/SiteNav");

describe("SiteNav", () => {
  it("never links to the separate C-Suite section", () => {
    const html = renderToStaticMarkup(createElement(SiteNav));
    expect(html).not.toContain("/c-suite");
    expect(html).not.toMatch(FORMER.pattern);
    expect(html).toContain('href="/contact"');
  });
});
