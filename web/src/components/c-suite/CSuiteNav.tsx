"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const C_SUITE_NAV = [
  ["/c-suite", "Home"],
  ["/c-suite/program", "Program"],
  ["/c-suite/about", "About"],
  ["/c-suite/membership", "Membership"],
  ["/c-suite#courses", "Courses"],
] as const;

// The lintel's links. Marks the current page for assistive tech and for the gold underline.
export function CSuiteNavLinks() {
  const path = usePathname();
  return (
    <ul>
      {C_SUITE_NAV.map(([href, label], i) => {
        const current = href.includes("#")
          ? false
          : href === "/c-suite"
            ? path === "/c-suite"
            : path === href || path.startsWith(`${href}/`);
        return (
          // --i staggers the phone menu's entrance; the desktop lintel ignores it.
          <li key={href} style={{ ["--i" as string]: i }}>
            <Link href={href} aria-current={current ? "page" : undefined}>
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
