// The C-Suite section's navigation, and the one rule for which of its entries a page belongs to. The lintel
// uses it to mark the current page, and the passage (CSuiteGate) to name the page it is opening
// (c-suite-site: "The passage between C-Suite pages").

export const C_SUITE_NAV = [
  ["/c-suite", "Home"],
  ["/c-suite/program", "Program"],
  ["/c-suite/about", "About"],
  ["/c-suite/membership", "Membership"],
  ["/c-suite#courses", "Courses"],
] as const;

/** Whether the page at `path` belongs to the nav entry `href`. An entry with an anchor marks no page. */
export function isCurrent(href: string, path: string): boolean {
  if (href.includes("#")) return false;
  if (href === "/c-suite") return path === "/c-suite";
  return path === href || path.startsWith(`${href}/`);
}

/** The nav's name for the page at `path` (a pathname, without query or anchor), or undefined if it has none. */
export function navLabelFor(path: string): string | undefined {
  return C_SUITE_NAV.find(([href]) => isCurrent(href, path))?.[1];
}
