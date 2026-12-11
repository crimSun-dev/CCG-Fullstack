"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { behaviourOf, createField, type Backdrop } from "@/lib/living-field";
import { whenPassOver } from "@/lib/ccg-pass";

/** One Pause for every field on the page. */
const PAUSE_EVENT = "ccg:photos-paused";

export type LivingItem = {
  id: string;
  style: CSSProperties;
  sizes: string;
  src: string;
  srcSet: string;
  width: number;
  height: number;
  /** The whole photograph this close-up opens into; null when the ledger does not publish it. */
  backdrop: Backdrop | null;
};

/**
 * They rise gently into place one after another, then drift very slowly, with a little depth as the
 * page scrolls (lib/living-field.ts). Any wide one can swell into the photograph behind its section
 * and settle back to being one among many: under the pointer, on a tap, or in turn when nobody touches them.
 * A field of one photograph opens it once and keeps it, so it has nothing to pause.
 * The server renders every photo at rest, which is all a visitor sees without JavaScript or with
 * reduced motion (for a single photograph that is the whole of it behind the section: LivingPhotos).
 */
export function LivingField({ items, label, className }: { items: LivingItem[]; label: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const api = useRef<ReturnType<typeof createField> | null>(null);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = (arrived = false) => {
      api.current?.destroy();
      api.current = reduced.matches ? null : createField(el, { arrived });
      setLive(!reduced.matches);
      setPaused(false);
    };
    // A field on a page the passage is still opening onto starts once it is over, and a single photograph
    // then opens at once, as the second beat of the arrival (lib/ccg-pass.ts; motion review, round 1).
    const hold = whenPassOver(apply);
    const onReduced = () => apply();
    reduced.addEventListener("change", onReduced);
    const onPause = (e: Event) => {
      const value = (e as CustomEvent<boolean>).detail;
      api.current?.setPaused(value);
      setPaused(value);
    };
    window.addEventListener(PAUSE_EVENT, onPause);
    return () => {
      hold();
      window.removeEventListener(PAUSE_EVENT, onPause);
      reduced.removeEventListener("change", onReduced);
      api.current?.destroy();
      api.current = null;
    };
  }, []);

  return (
    <div ref={root} className={["living", className].filter(Boolean).join(" ")}>
      <div className="living__photos" role="img" aria-label={label}>
        {items.map((it) => (
          <span key={it.id} className="living__item" data-closeup={it.id} data-backdrop={it.backdrop ? JSON.stringify(it.backdrop) : undefined} style={it.style}>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-built WebP; no optimizer on either host */}
            <img src={it.src} srcSet={it.srcSet} sizes={it.sizes} width={it.width} height={it.height} alt="" loading="lazy" decoding="async" draggable={false} />
          </span>
        ))}
      </div>
      {live && behaviourOf(items.length) === "turns" && (
        <button
          type="button"
          className="living__pause"
          onClick={() => window.dispatchEvent(new CustomEvent(PAUSE_EVENT, { detail: !paused }))}
        >
          {paused ? "Play photos" : "Pause photos"}
        </button>
      )}
    </div>
  );
}
