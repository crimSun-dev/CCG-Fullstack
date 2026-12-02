import type { CSSProperties } from "react";
import { Photo } from "@/components/Photo";
import type { EventFrame } from "@/content/photos";

/**
 * A few whole photographs at their own shapes, set off from one another rather than in a line, which
 * drift apart a little as they pass up the screen (site.css, "Drift").
 */
export function FrameScatter({ frames, className }: { frames: readonly EventFrame[]; className?: string }) {
  if (frames.length === 0) return null;
  // A tall photograph takes more than its own share of the row, or it would stand beside a wide one as a sliver.
  const share = (f: EventFrame) => Math.max(0.72, f.width / f.height);
  const total = frames.reduce((sum, f) => sum + share(f), 0);
  return (
    <div className={["scatter", className].filter(Boolean).join(" ")}>
      {frames.map((frame) => {
        const ratio = frame.width / frame.height;
        return (
          <div key={frame.id} className={ratio < 1 ? "scatter__item scatter__item--tall" : "scatter__item"} style={{ "--grow": share(frame).toFixed(3) } as CSSProperties}>
            <Photo
              photo={frame}
              sizes={`(min-width: 54rem) ${Math.ceil((share(frame) / total) * 92)}vw, ${ratio < 1 ? 48 : 88}vw`}
              className={ratio < 1 ? "frame frame--panel" : "frame frame--inset"}
            />
          </div>
        );
      })}
    </div>
  );
}
