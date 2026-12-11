// The CCG site's header navigation, its one rule for which entry a page belongs to, and which pages the
// passage between CCG pages plays between. The header uses it to mark the current page, and the passage
// (CcgPassage) to name the page it is opening (ccg-public-site: "The passage between CCG pages").

export const CCG_NAV = [
  ["/philosophy", "Philosophy"],
  ["/why", "Why coaching"],
  ["/programs", "Programs"],
  ["/coach", "The coach"],
  ["/team", "Team"],
  ["/locations", "Locations"],
  ["/contact", "Contact"],
] as const;

/** Whether the page at `pathname` belongs to the nav entry `href`: the page itself, or one under it. */
export function isCurrent(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The public pages the passage plays between: Home, the nav's pages and the pages under them, and Privacy. */
export function takesPassage(pathname: string): boolean {
  return pathname === "/" || pathname === "/privacy" || CCG_NAV.some(([href]) => isCurrent(pathname, href));
}

/** The name the passage gives the page at `pathname` (without query or anchor): the nav's, "Home" for `/`. */
export function passageLabelFor(pathname: string): string | undefined {
  if (pathname === "/") return "Home";
  return CCG_NAV.find(([href]) => isCurrent(pathname, href))?.[1];
}
