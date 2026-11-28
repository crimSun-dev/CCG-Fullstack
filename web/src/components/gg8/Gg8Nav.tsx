"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const GG8_NAV = [
  ["/gg8", "Home"],
  ["/gg8/program", "Program"],
  ["/gg8/about", "About"],
  ["/gg8/membership", "Membership"],
  ["/gg8#courses", "Courses"],
] as const;

// The lintel's links. Marks the current page for assistive tech and for the gold underline.
export function Gg8NavLinks() {
  const path = usePathname();
  return (
    <ul>
      {GG8_NAV.map(([href, label], i) => {
        const current = href.includes("#")
          ? false
          : href === "/gg8"
            ? path === "/gg8"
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
