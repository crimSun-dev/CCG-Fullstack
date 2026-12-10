"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { C_SUITE_NAV, isCurrent } from "@/lib/c-suite-nav";

// The lintel's links. Marks the current page for assistive tech and for the gold underline.
export function CSuiteNavLinks() {
  const path = usePathname();
  return (
    <ul>
      {C_SUITE_NAV.map(([href, label], i) => {
        const current = isCurrent(href, path);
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
