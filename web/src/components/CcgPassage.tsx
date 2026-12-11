"use client";

import { usePathname, useRouter } from "next/navigation";
import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import { ConstructionField } from "@/components/ConstructionField";
import { passageLabelFor, takesPassage } from "@/lib/ccg-nav";

// The passage between CCG pages, drawn from the emblem: the page closes onto the mark's pale centre while
// the next page loads behind the mark, whose two Cs stand turned apart and whose caption names that page;
// then the Cs turn and lock, as in the logo deck, and the next page opens out of the centre. The header
// stays above it throughout (ccg-public-site: "The passage between CCG pages"; design in the openspec
// change ccg-lock-passage-and-international-photos).
//
// The machine is the C-Suite passage's (components/c-suite/CSuiteGate.tsx), with its own phase attribute,
// html[data-pass], so neither can ever match the other's selectors: it takes over a click only on a link
// to another public CCG page, prefetches while it closes, pushes the page once it is shut, opens two
// frames after the page changes (wherever it lands) or on Back/Forward, and gives up after 6 s. Arrival
// entrances are held until data-pass-clear (lib/ccg-pass.ts). Without JavaScript every link is plain.

type Phase = "idle" | "closing" | "shut" | "opening";
/** `from` is the page the passage left: arriving anywhere else counts, the named page or not. */
type Job = { path: string; from: string; closed: boolean; arrived: boolean; giveUp: number; closing: number };

const CLOSE_MS = 360;
const CLOSE_MS_REDUCED = 160;
const OPEN_MS = 760;
// The new page's entrance waits this long into the opening: the lock has finished.
const CLEAR_MS = 260;
const OPEN_MS_REDUCED = 220;
// The clear and the end follow the animations' own animationend; these only stand in for one that never reports.
const CLEAR_SLACK_MS = 250;
const END_SLACK_MS = 400;
const END_SLACK_MS_REDUCED = 300;
const GIVE_UP_MS = 6000;
const MAX_PHOTO_WAIT_MS = 400;

const setPhase = (phase: Phase) => {
  const root = document.documentElement;
  root.dataset.pass = phase;
  if (phase !== "opening") {
    delete root.dataset.passClear;
    delete root.dataset.passEnding;
  }
};

// The flat mark's parts (public/brand/ccg-mark.svg), centred on the rings.
const OUTER = "M70.711 -70.711A100 100 0 1 0 70.711 70.711L51.315 51.315A72.57 72.57 0 1 1 51.315 -51.315Z";
const INNER = "M42.384 -42.384A59.94 59.94 0 1 0 42.384 42.384L22.875 22.875A32.35 32.35 0 1 1 22.875 -22.875Z";
const WEDGE = "M42.384 42.384A59.94 59.94 0 0 0 59.94 0L32.35 0A32.35 32.35 0 0 1 22.875 22.875Z";

export function CcgPassage() {
  const router = useRouter();
  const pathname = usePathname();
  const job = useRef<Job | null>(null);
  const pass = useRef<HTMLDivElement>(null);
  // Called off when the opening ends, or when another opening replaces it.
  const opening = useRef<AbortController | null>(null);
  const [to, setTo] = useState("");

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

    // The entrance is released when the lock has actually finished, and the passage ends when the centre has
    // actually finished opening (with reduced motion, when the dim has lifted).
    const clear = () => {
      if (!done.signal.aborted && root.dataset.pass === "opening" && root.dataset.passClear === undefined) root.dataset.passClear = "";
    };
    const finish = () => {
      if (done.signal.aborted) return;
      done.abort();
      if (!job.current) setPhase("idle");
    };
    pass.current?.addEventListener(
      "animationend",
      (e) => {
        if (e.animationName === "ccg-pass-lock-outer") clear();
        else if (e.animationName === "ccg-pass-ending") root.dataset.passEnding = "";
        else if (e.animationName === (reduced ? "ccg-pass-dim" : "ccg-pass-open")) finish();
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
    if (!current?.closed || !current.arrived) return;
    // Two frames after arrival, so the new page has painted before the passage opens.
    const now = () => requestAnimationFrame(() => requestAnimationFrame(open));
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return now();
    // With reduced motion a single photograph is the section's background from the first paint, so the dim
    // lifts only once those on screen have decoded (at most 400 ms): it lifted over a page with none (motion
    // review, round 1).
    const shown = [...document.querySelectorAll<HTMLImageElement>("main .living__rest img")].filter((img) => img.getBoundingClientRect().top < innerHeight);
    const decoded = Promise.all(shown.map((img) => img.decode().catch(() => undefined)));
    Promise.race([decoded, new Promise((r) => setTimeout(r, MAX_PHOTO_WAIT_MS))]).then(() => {
      if (job.current === current) now();
    });
  }, [open]);

  // The passage has arrived when the page changes, wherever it lands (a link that redirects included).
  useEffect(() => {
    const current = job.current;
    if (current && (pathname === current.path || pathname !== current.from)) {
      current.arrived = true;
      openWhenReady();
    }
  }, [pathname, openWhenReady]);

  useEffect(() => {
    if (!job.current) setPhase("idle");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (!takesPassage(window.location.pathname) || !takesPassage(url.pathname)) return;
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

      setTo(passageLabelFor(url.pathname) ?? "");
      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      setPhase("closing");
      next.closing = window.setTimeout(() => {
        if (job.current !== next) return;
        next.closed = true;
        setPhase("shut");
        // The phone menu, closed over by the passage, is put away behind it.
        document.querySelector<HTMLDetailsElement>(".site-menu")?.removeAttribute("open");
        startTransition(() => router.push(href));
      }, reduce.matches ? CLOSE_MS_REDUCED : CLOSE_MS);
    };

    // Back or Forward while the passage closes or waits: the visitor chose another page, so the passage is
    // called off and opens onto wherever the browser goes.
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
  }, [router, open]);

  return (
    <div className="ccg-pass" aria-hidden="true" ref={pass}>
      <i className="ccg-pass__sheet" />
      <div className="ccg-pass__stage">
        <div className="ccg-pass__mark">
          <ConstructionField className="ccg-pass__field" accent={false} />
          <svg className="ccg-pass__c ccg-pass__c--outer" viewBox="-100 -100 200 200">
            <path d={OUTER} />
          </svg>
          <svg className="ccg-pass__c ccg-pass__c--inner" viewBox="-100 -100 200 200">
            <path d={INNER} />
            <path className="ccg-pass__wedge" d={WEDGE} />
          </svg>
          <i className="ccg-pass__disc" />
          <i className="ccg-pass__ring" />
        </div>
        <p className="ccg-pass__name">{to}</p>
      </div>
    </div>
  );
}
