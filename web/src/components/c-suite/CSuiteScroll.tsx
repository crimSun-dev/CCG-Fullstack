"use client";

import { useEffect } from "react";

// The C-Suite scroll driver. One number per act: --p, 0 when the act's stage first pins and 1 when it
// releases. Everything that moves reads it in CSS (styles/c-suite.css), so this file never touches
// layout or creates DOM. It also measures each horizontal track's travel and lifts [data-in]
// elements once when they enter. With reduced motion the CSS pins every act at its resolved state.

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// While the gate (CSuiteGate) is closing, shut, or only just parting, entrances wait, so they play in
// the widening gap between the doors.
function whenGateOpen(run: () => void) {
  const root = document.documentElement;
  const shut = () =>
    root.dataset.gate === "closing" ||
    root.dataset.gate === "shut" ||
    (root.dataset.gate === "opening" && root.dataset.gateClear === undefined);
  if (!shut()) return run();
  const watch = new MutationObserver(() => {
    if (shut()) return;
    watch.disconnect();
    run();
  });
  watch.observe(root, { attributes: true, attributeFilter: ["data-gate", "data-gate-clear"] });
}

export function CSuiteScroll() {
  useEffect(() => {
    const acts = Array.from(document.querySelectorAll<HTMLElement>("[data-act]"));
    const tracks = Array.from(document.querySelectorAll<HTMLElement>("[data-track]"));
    const narrow = window.matchMedia("(max-width: 960px)");
    let frame = 0;

    const measure = () => {
      for (const track of tracks) {
        const stage = track.parentElement;
        const travel = narrow.matches || !stage ? 0 : Math.max(0, track.scrollWidth - stage.clientWidth);
        track.style.setProperty("--travel", `${travel}px`);
      }
    };

    const tick = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const act of acts) {
        // On phones an act may unpin; then it reads progress from one element rising into view.
        const sel = narrow.matches ? act.dataset.actNarrow : undefined;
        const el = sel ? act.querySelector<HTMLElement>(sel) : null;
        let p: number;
        if (el) {
          const r = el.getBoundingClientRect();
          p = clamp01((vh * 0.95 - r.top) / (vh * 0.75));
        } else {
          const r = act.getBoundingClientRect();
          const span = r.height - vh;
          p = span > 1 ? clamp01(-r.top / span) : r.top < 0 ? 1 : 0;
        }
        act.style.setProperty("--p", p.toFixed(4));
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      measure();
      schedule();
    };

    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            seen.unobserve(el);
            // A wipe waits for its pictures, so it never reveals an empty frame.
            const imgs = el.hasAttribute("data-wipe") ? Array.from(el.querySelectorAll("img")) : [];
            Promise.all(imgs.map((img) => img.decode().catch(() => undefined))).then(() =>
              whenGateOpen(() => el.classList.add("is-in")),
            );
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
    );
    document.querySelectorAll("[data-in], [data-wipe]").forEach((el) => seen.observe(el));

    measure();
    tick();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    narrow.addEventListener("change", resize);
    document.fonts?.ready.then(resize).catch(() => undefined);

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      narrow.removeEventListener("change", resize);
    };
  }, []);

  return null;
}
