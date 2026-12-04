"use client";

import { useEffect, useRef } from "react";
import { isDesktopPointer } from "@/lib/pointer";

// The black ground is a lit drafting table, not a void: a faint grid, two slow blue lights, and a
// third light that follows the pointer. This component only feeds the pointer position and the
// "scrolled" state to CSS (--mx/--my, html[data-scrolled]); everything else is in site.css.
// Gated to a mouse with no touchscreen (pointer.ts) and no reduced-motion preference.
//
// --mx/--my are set on the two elements whose lights read them (the ground and the top bar), not on
// <html>: a custom property on <html> is inherited by the whole document, so every pointer frame
// restyled every element on the page (motion-stability, D-03).
export function Ambient() {
  const ground = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const lit = [ground.current, document.querySelector<HTMLElement>(".site-head")].filter((e): e is HTMLDivElement | HTMLElement => !!e);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // No light follows the pointer on a device with a touchscreen, a touchpad or not (pointer.ts).
    const fine = isDesktopPointer();
    let raf = 0;
    let mx = 0.5;
    let my = 0.3;

    const onScroll = () => {
      const s = window.scrollY > 24;
      if (s !== (html.dataset.scrolled === "1")) html.dataset.scrolled = s ? "1" : "0";
    };
    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          for (const el of lit) {
            el.style.setProperty("--mx", `${mx}px`);
            el.style.setProperty("--my", `${my}px`);
          }
        });
    };

    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    if (fine && !reduce) {
      html.dataset.pointer = "1";
      addEventListener("pointermove", onMove, { passive: true });
    }
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ground} className="ambient" aria-hidden="true">
      <div className="ambient__grid" />
      <div className="ambient__glow ambient__glow--a" />
      <div className="ambient__glow ambient__glow--b" />
      <div className="ambient__pointer" />
    </div>
  );
}
