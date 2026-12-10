"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { Lattice } from "./Lattice";

// The phone menu. Still a native <details>, so it opens and its links work without JavaScript.
// With JavaScript it closes the moment a link is chosen (and on Escape, and after any navigation),
// folds away instead of vanishing, and holds the page still while it is open.

const FOLD_MS = 240;

export function CSuiteMenu({ children }: { children: React.ReactNode }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  const close = useCallback((fold: boolean) => {
    const d = menu.current;
    if (!d || !d.open || d.dataset.closing !== undefined) return;
    if (!fold || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      d.open = false;
      return;
    }
    d.dataset.closing = "";
    window.setTimeout(() => {
      delete d.dataset.closing;
      d.open = false;
    }, FOLD_MS);
  }, []);

  // Any navigation, whatever started it, leaves the menu closed.
  useEffect(() => {
    const d = menu.current;
    if (d) {
      delete d.dataset.closing;
      d.open = false;
    }
  }, [pathname]);

  useEffect(() => {
    const d = menu.current;
    if (!d) return;
    const root = document.documentElement;
    const onToggle = () => root.classList.toggle("cs-menu-open", d.open);
    // When the passage takes over, it closes over the open menu; the menu is put away behind it.
    const onShut = () => close(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && d.open) {
        close(true);
        d.querySelector("summary")?.focus();
      }
    };
    d.addEventListener("toggle", onToggle);
    window.addEventListener("cSuite:shut", onShut);
    document.addEventListener("keydown", onKey);
    return () => {
      d.removeEventListener("toggle", onToggle);
      window.removeEventListener("cSuite:shut", onShut);
      document.removeEventListener("keydown", onKey);
      root.classList.remove("cs-menu-open");
    };
  }, [close]);

  return (
    <details className="cs-menu" ref={menu}>
      <summary
        onClick={(e) => {
          // Closing folds the panel away first; opening is left to the browser.
          if (menu.current?.open) {
            e.preventDefault();
            close(true);
          }
        }}
      >
        <span className="cs-menu__word cs-menu__word--open">Menu</span>
        <span className="cs-menu__word cs-menu__word--close">Close</span>
        <span className="cs-menu__glyph" aria-hidden="true" />
      </summary>
      <div
        className="cs-menu__panel"
        onClick={(e) => {
          // A link to this same page (or an anchor on it) still closes the menu.
          if ((e.target as Element).closest("a")) close(true);
        }}
      >
        <div className="cs-menu__sheet">
          <div className="cs-menu__carving" aria-hidden="true">
            <Lattice id="menu" />
          </div>
          {children}
        </div>
      </div>
    </details>
  );
}
