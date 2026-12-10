"use client";

import { usePathname, useRouter } from "next/navigation";
import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import { ARRIVAL_FALLBACK, GATE_GIVE_UP_MS } from "@/lib/c-suite-arrival";
import { navLabelFor } from "@/lib/c-suite-nav";

// The passage between C-Suite pages, drawn as golf: the page closes in on a cup while the next page loads
// behind a putting green, whose flag names that page, then a putter strokes the ball in and the next page
// opens out of the cup. The lintel
// stays above it throughout (c-suite-site: "The passage between C-Suite pages").
//
// It takes over a click only on a link to another C-Suite page (never staff pages, new tabs, modified
// clicks, downloads or same-page anchors). The page is fetched while the passage closes and is shown
// only once the passage is shut, so the old page never vanishes before it is covered. html[data-gate] carries the
// phase for the CSS (styles/c-suite.css, "the gate"); arrival entrances are held while it is shut.
// Back and forward, and every visit without JavaScript, are plain navigations. A full-page arrival
// from CCG's C-Suite button finds the passage already shut (lib/c-suite-arrival.ts) and opens it onto Home.

type Phase = "idle" | "closing" | "shut" | "opening";
/** `from` is the page the passage left: arriving anywhere else counts, the named page or not. */
type Job = { path: string; from: string; closed: boolean; arrived: boolean; giveUp: number; closing: number };

const CLOSE_MS = 320;
const CLOSE_MS_REDUCED = 160;
const OPEN_MS = 720;
// The new room's arrival waits this long into the opening (the putt has dropped), so it plays in the widening gap.
const CLEAR_MS = 260;
const OPEN_MS_REDUCED = 220;
// The clear and the end follow the animations' own animationend (a busy main thread can start them some
// 100 ms after the phase is written). These timers only stand in for an animation that never reports.
const CLEAR_SLACK_MS = 250;
const END_SLACK_MS = 400;
const END_SLACK_MS_REDUCED = 300;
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
  const gate = useRef<HTMLDivElement>(null);
  // Called off when the opening ends, or when another opening replaces it.
  const opening = useRef<AbortController | null>(null);
  // The page the flag names: Home until a link names another (the arrival from CCG always lands on Home).
  const [to, setTo] = useState("Home");

  const open = useCallback(() => {
    const current = job.current;
    if (!current) return;
    window.clearTimeout(current.giveUp);
    job.current = null;
    opening.current?.abort();
    const done = new AbortController();
    opening.current = done;
    setPhase("opening");
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The new page's entrance is released when the green has actually lifted, and the passage ends when the
    // hole has actually finished widening (with reduced motion, when the dim has lifted), so neither the
    // entrance nor the end of the fade is cut short by a clock running ahead of the animation (design,
    // decision 11).
    const clear = () => {
      if (!done.signal.aborted && root.dataset.gate === "opening" && root.dataset.gateClear === undefined) root.dataset.gateClear = "";
    };
    const finish = () => {
      if (done.signal.aborted) return;
      done.abort();
      if (!job.current) setPhase("idle");
    };
    gate.current?.addEventListener(
      "animationend",
      (e) => {
        if (e.animationName === "cs-green-lift") clear();
        else if (e.animationName === (reduced ? "cs-gate-dim" : "cs-cup-open")) finish();
      },
      { signal: done.signal },
    );
    if (reduced) clear();
    const clearLate = window.setTimeout(clear, reduced ? 0 : CLEAR_MS + CLEAR_SLACK_MS);
    const endLate = window.setTimeout(finish, reduced ? OPEN_MS_REDUCED + END_SLACK_MS_REDUCED : OPEN_MS + END_SLACK_MS);
    done.signal.addEventListener("abort", () => {
      window.clearTimeout(clearLate);
      window.clearTimeout(endLate);
    });
  }, []);

  const openWhenReady = useCallback(() => {
    const current = job.current;
    // Two frames after arrival, so the new page has painted before the passage opens.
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

      setTo(navLabelFor(url.pathname) ?? "");
      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      setPhase("closing");
      next.closing = window.setTimeout(() => {
        if (job.current !== next) return;
        next.closed = true;
        setPhase("shut");
        // The phone menu, closed over by the passage, is put away behind it.
        window.dispatchEvent(new Event("cSuite:shut"));
        startTransition(() => router.push(href));
      }, reduce.matches ? CLOSE_MS_REDUCED : CLOSE_MS);
    };

    // Back or Forward while the passage closes or waits: the visitor has chosen another page, so the
    // passage is called off (its page is not pushed after all) and it opens onto wherever the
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
    <div className="cs-gate" aria-hidden="true" ref={gate}>
      <i className="cs-gate__sheet" />
      <div className="cs-gate__green">
        <svg className="cs-gate__chart" viewBox="-440 -220 880 440" preserveAspectRatio="xMidYMid meet" fill="none" stroke="#e2a843" strokeWidth="1">
          {/* the green's edge, three contours and the break, as a yardage book draws a green */}
          <ellipse cx="0" cy="0" rx="420" ry="200" opacity="0.35" />
          <ellipse cx="-30" cy="-8" rx="320" ry="150" opacity="0.2" strokeDasharray="2 6" />
          <ellipse cx="-55" cy="-14" rx="220" ry="104" opacity="0.2" strokeDasharray="2 6" />
          <ellipse cx="-70" cy="-18" rx="124" ry="58" opacity="0.18" strokeDasharray="2 6" />
          <g opacity="0.35">
            <path d="M-300 70 l 26 -10 m -8 -6 l 8 6 l -9 4" />
            <path d="M250 -90 l -26 10 m 8 6 l -8 -6 l 9 -4" />
            <path d="M180 120 l -22 -14 m 2 10 l -2 -10 l 10 0" />
          </g>
        </svg>
        <i className="cs-gate__cup" />
        <span className="cs-gate__club">
          <i className="cs-gate__head" />
        </span>
        <span className="cs-gate__pin">
          <span className="cs-gate__flag">{to}</span>
        </span>
      </div>
      <i className="cs-gate__ball" />
      <i className="cs-gate__ring" />
    </div>
  );
}
