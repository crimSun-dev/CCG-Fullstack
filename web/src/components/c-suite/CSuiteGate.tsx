"use client";

import { usePathname, useRouter } from "next/navigation";
import { startTransition, useCallback, useEffect, useRef } from "react";
import { ARRIVAL_FALLBACK, GATE_GIVE_UP_MS } from "@/lib/c-suite-arrival";
import { Lattice } from "./Lattice";

// The passage between C-Suite pages: two carved leaves swing shut over the old room while the next
// page loads behind them, then swing open onto it. The lintel stays above them throughout.
//
// It takes over a click only on a link to another C-Suite page (never staff pages, new tabs, modified
// clicks, downloads or same-page anchors). The page is fetched while the doors close and is shown
// only once they are shut, so the old room never vanishes behind open doors. html[data-gate] carries the
// phase for the CSS (styles/c-suite.css, "the gate"); arrival entrances are held while it is shut.
// Back and forward, and every visit without JavaScript, are plain navigations. A full-page arrival
// from CCG's C-Suite button finds the doors already shut (lib/c-suite-arrival.ts) and opens them.

type Phase = "idle" | "closing" | "shut" | "opening";
/** `from` is the page the passage left: arriving anywhere else counts, the named page or not. */
type Job = { path: string; from: string; closed: boolean; arrived: boolean; giveUp: number; closing: number };

const CLOSE_MS = 320;
const CLOSE_MS_REDUCED = 160;
const OPEN_MS = 640;
// The new room's arrival waits this long into the opening, so it plays in the widening gap.
const CLEAR_MS = 180;
const OPEN_MS_REDUCED = 220;
const GIVE_UP_MS = GATE_GIVE_UP_MS;

const setPhase = (phase: Phase) => {
  const root = document.documentElement;
  root.dataset.gate = phase;
  if (phase !== "opening") delete root.dataset.gateClear;
};

export function CSuiteGate() {
  const router = useRouter();
  const pathname = usePathname();
  const job = useRef<Job | null>(null);

  const open = useCallback(() => {
    const current = job.current;
    if (!current) return;
    window.clearTimeout(current.giveUp);
    job.current = null;
    setPhase("opening");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      if (document.documentElement.dataset.gate === "opening") document.documentElement.dataset.gateClear = "";
    }, reduced ? 0 : CLEAR_MS);
    window.setTimeout(() => {
      if (!job.current) setPhase("idle");
    }, reduced ? OPEN_MS_REDUCED : OPEN_MS);
  }, []);

  const openWhenReady = useCallback(() => {
    const current = job.current;
    // Two frames after arrival, so the new room has painted before the doors part.
    if (current?.closed && current.arrived) requestAnimationFrame(() => requestAnimationFrame(open));
  }, [open]);

  // The passage has arrived when the page changes, wherever it lands: the named page, or another one
  // (a members-only link that redirects a signed-out visitor to sign in). Before, only the named page
  // counted (motion-stability, D-20).
  useEffect(() => {
    const current = job.current;
    if (current && (pathname === current.path || pathname !== current.from)) {
      current.arrived = true;
      openWhenReady();
    }
  }, [pathname, openWhenReady]);

  useEffect(() => {
    if (document.documentElement.dataset.gate === "shut" && !job.current) {
      // Shut by the head script for a visitor arriving from CCG's C-Suite button: this page is the
      // arrival, so open onto it once it has painted. The gate's give-up replaces the script's.
      window.clearTimeout((window as unknown as Record<string, number | undefined>)[ARRIVAL_FALLBACK]);
      const arrival: Job = { path: window.location.pathname, from: window.location.pathname, closed: true, arrived: true, giveUp: 0, closing: 0 };
      job.current = arrival;
      arrival.giveUp = window.setTimeout(() => {
        if (job.current === arrival) open();
      }, GIVE_UP_MS);
      openWhenReady();
    } else if (!job.current) {
      setPhase("idle");
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (!/^\/c-suite(\/|$)/.test(url.pathname) || url.pathname.startsWith("/c-suite/staff")) return;
      if (url.pathname === window.location.pathname) return;

      e.preventDefault();
      e.stopPropagation();

      if (job.current) {
        window.clearTimeout(job.current.giveUp);
        window.clearTimeout(job.current.closing);
      }
      const next: Job = { path: url.pathname, from: window.location.pathname, closed: false, arrived: false, giveUp: 0, closing: 0 };
      job.current = next;
      next.giveUp = window.setTimeout(() => {
        if (job.current === next) open();
      }, GIVE_UP_MS);

      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      setPhase("closing");
      next.closing = window.setTimeout(() => {
        if (job.current !== next) return;
        next.closed = true;
        setPhase("shut");
        // The phone menu, closed over by the doors, is put away behind them.
        window.dispatchEvent(new Event("cSuite:shut"));
        startTransition(() => router.push(href));
      }, reduce.matches ? CLOSE_MS_REDUCED : CLOSE_MS);
    };

    // Back or Forward while the doors close or wait: the visitor has chosen another page, so the
    // passage is called off (its page is not pushed after all) and the doors open onto wherever the
    // browser goes. Without this they stayed shut until the give-up (motion-stability, D-20).
    const onPop = () => {
      const current = job.current;
      if (!current || current.arrived) return;
      window.clearTimeout(current.closing);
      open();
    };

    window.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, [router, open, openWhenReady]);

  return (
    <div className="cs-gate" aria-hidden="true">
      <div className="cs-gate__leaf cs-gate__leaf--l">
        <Lattice id="gate-l" />
        <i className="cs-gate__shade" />
      </div>
      <div className="cs-gate__leaf cs-gate__leaf--r">
        <Lattice id="gate-r" />
        <i className="cs-gate__shade" />
      </div>
      <i className="cs-gate__light" />
    </div>
  );
}
