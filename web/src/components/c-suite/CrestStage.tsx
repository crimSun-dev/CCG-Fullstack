"use client";

import { useEffect, useRef, useState } from "react";
import type { CrestMode, CrestScene } from "./crest-scene";

// The crest at the close. The still emblem renders first (and stays, with reduced motion, without
// WebGL, or if the model fails); the 3D crest fades in over it once loaded.
export function CrestStage({ alt, mode = "settle", className }: { alt: string; mode?: CrestMode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!document.createElement("canvas").getContext("webgl2")) return;

    let scene: CrestScene | null = null;
    let cancelled = false;
    let frame = 0;

    // Progress: 0 when the crest's box enters the bottom of the viewport, 1 when it reaches
    // two thirds of the way up.
    const measure = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      scene?.setProgress((vh - r.top) / (vh * 0.75));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const onPointer = (e: PointerEvent) => {
      scene?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };

    const near = new IntersectionObserver(
      async ([entry]) => {
        if (entry.isIntersecting && !scene) {
          near.disconnect();
          try {
            const { createCrestScene } = await import("./crest-scene");
            if (cancelled) return;
            scene = await createCrestScene(cv, "/c-suite/crest-3d.glb", mode);
            if (cancelled) {
              scene.dispose();
              return;
            }
            measure();
            setLive(true);
            seen.observe(el);
          } catch {
            // the still emblem stays
          }
        }
      },
      { rootMargin: "600px 0px" },
    );
    const seen = new IntersectionObserver(([entry]) => scene?.setVisible(entry.isIntersecting));
    near.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      cancelled = true;
      near.disconnect();
      seen.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      scene?.dispose();
    };
  }, [mode]);

  return (
    <div className={className ? `cs-crest ${className}` : "cs-crest"} ref={box} data-live={live}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cs-crest__still" src="/c-suite/emblem.webp" alt={alt} width={391} height={264} />
      <canvas className="cs-crest__canvas" ref={canvas} aria-hidden="true" />
    </div>
  );
}
