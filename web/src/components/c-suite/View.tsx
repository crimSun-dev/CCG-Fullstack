import type { CSSProperties } from "react";
import { openTo, VIEWS, viewFades, viewPath, viewWidths, type ViewId } from "@/content/c-suite-views";
import { ARRIVAL_WAIT } from "@/lib/course-shots";

type Props = {
  id: ViewId;
  /** The `sizes` attribute: how wide the view is drawn at each breakpoint. */
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Words under the photograph: a stage of the day (`stage`), or a plain note about the photographs (`note`). */
  caption?: { text: string; kind: "stage" | "note" };
  /**
   * The section's backdrop, behind its words and the full width of the screen (design, decision 10). The
   * parent must be positioned; `side` is where the words stand, which the veil shades.
   */
  backdrop?: { side: "left" | "right" };
};

/**
 * The golf shot that opens a Korean course view: a ball and its line, a ring where it lands, and the
 * wall's green over the photograph with a hole that grows from that point. Hidden unless
 * lib/course-shots.ts, or the page's arrival, sets it going.
 */
function CourseShot() {
  return (
    <span className="cs-shot" aria-hidden="true">
      <i className="cs-shot__sheet" />
      <i className="cs-shot__cover" />
      <i className="cs-shot__ring" />
      <span className="cs-shot__air">
        <span className="cs-shot__wipe">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
            <path d="M0 100 Q50 -72 100 100" fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
        </span>
        <span className="cs-shot__across">
          <span className="cs-shot__up">
            <i />
          </span>
        </span>
      </span>
    </span>
  );
}

/**
 * One view (content/c-suite-views.json) in its slot. The figure takes the view's own shape, so nothing
 * is cropped, and the photograph dissolves into the wall on all four sides, each side as far as its own
 * light needs (styles/c-suite.css, "the dissolving edge").
 */
export function View({ id, sizes, className, priority, caption, backdrop }: Props) {
  const view = VIEWS[id];
  const widths = viewWidths(id);
  const top = widths[widths.length - 1];
  const fade = viewFades(id);
  const style = {
    "--fade-t": `${fade.top}%`,
    "--fade-r": `${fade.right}%`,
    "--fade-b": `${fade.bottom}%`,
    "--fade-l": `${fade.left}%`,
    ...(view.land && {
      "--land-x": `${+(view.land[0] * 100).toFixed(2)}%`,
      "--land-y": `${+(view.land[1] * 100).toFixed(2)}%`,
      "--open-to": openTo(id),
    }),
    ...(view.land && priority && { "--wait": `${ARRIVAL_WAIT}ms` }),
    ...(backdrop && {
      "--ar": +(view.box.w / view.box.h).toFixed(4),
      "--lx": view.land ? view.land[0] : 0.5,
      "--ly": view.land ? view.land[1] : 0.5,
    }),
  } as CSSProperties;
  const classes = ["cs-view", backdrop && "cs-backdrop", className].filter(Boolean).join(" ");
  // In the first screen the shot is part of the page's arrival, in CSS alone; below it, a script plays it.
  const opens = view.land ? (priority ? "arrival" : "scroll") : undefined;
  return (
    <figure className={classes} data-view={id} data-opens={opens} data-side={backdrop?.side} style={style}>
      {/* The frame has the view's own shape; a caption sits beneath it, outside the shot. */}
      <div className="cs-view__frame" style={{ aspectRatio: `${view.box.w} / ${view.box.h}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- pre-built WebP, as on the rest of the site */}
        <img
          className="cs-dissolve"
          src={viewPath(id, widths.find((w) => w >= 960) ?? top)}
          srcSet={widths.map((w) => `${viewPath(id, w)} ${w}w`).join(", ")}
          sizes={sizes}
          width={top}
          height={Math.round((view.box.h * top) / view.box.w)}
          alt={view.alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          data-photo={view.frame}
        />
        {opens && <CourseShot />}
        {/* where the ball comes down: a backdrop plays when this point is well on screen */}
        {opens && backdrop && <i className="cs-view__mark" aria-hidden="true" />}
      </div>
      {/* the wall's own green over the backdrop's edges and behind its words; still, never animated */}
      {backdrop && <i className="cs-backdrop__veil" aria-hidden="true" />}
      {caption && <figcaption className={`cs-view__caption cs-view__caption--${caption.kind}`}>{caption.text}</figcaption>}
    </figure>
  );
}
