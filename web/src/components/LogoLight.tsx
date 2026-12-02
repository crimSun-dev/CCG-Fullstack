"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/**
 * The band of light that crosses a partner's wordmark. It crosses once, on the clock, the first time
 * the whole button is on screen; scroll only triggers it, so nobody stops on a half-lit logo. Hover
 * and keyboard focus replay it in CSS under their own keyframe name. With reduced motion it
 * never crosses; without JavaScript it answers hover and focus only.
 */
export function LogoLight({ mark }: { mark: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const light = ref.current;
    const button = light?.closest(".logo-button");
    if (!light || !button || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        // Already pointed at or focused: that light has just answered, so it is not played twice.
        if (!button.matches(":hover, :focus-visible")) light.classList.add("is-crossing");
      },
      { threshold: 0.99 },
    );
    seen.observe(button);
    // Cleared when done or interrupted by a hover, so leaving the button does not play it again.
    const done = () => light.classList.remove("is-crossing");
    light.addEventListener("animationend", done);
    light.addEventListener("animationcancel", done);
    return () => {
      seen.disconnect();
      light.removeEventListener("animationend", done);
      light.removeEventListener("animationcancel", done);
    };
  }, []);

  return <span ref={ref} className="logo-button__light" style={{ "--mark": `url("${mark}")` } as CSSProperties} aria-hidden="true" />;
}
