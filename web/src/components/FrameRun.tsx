import type { CSSProperties } from "react";
import { Photo } from "@/components/Photo";
import { RUNS, runMembers, type RunFrame } from "@/content/photos";

type Props = {
  run: string;
  className?: string;
  /** For tests: members other than the registry's. */
  members?: RunFrame[];
};

export const RUN_MIN = 2;
export const RUN_MAX = 4;

/**
 * Two to four frames in one row, aspect-true (each frame's share of the row is its own aspect
 * ratio, so heights match and nothing is cropped), their feathered ends overlapping into one
 * horizon. The run is one image to assistive technology: one label, silent members. On a phone the
 * frames go two to a row. Never a grid, carousel or lightbox (design D5).
 */
export function FrameRun({ run, className, members }: Props) {
  const frames = members ?? runMembers(run);
  if (frames.length < RUN_MIN || frames.length > RUN_MAX) {
    throw new Error(`Run "${run}" has ${frames.length} frames; a run holds ${RUN_MIN} to ${RUN_MAX}.`);
  }
  const label = RUNS[run]?.label;
  if (!label) throw new Error(`Run "${run}" has no label.`);
  const total = frames.reduce((sum, f) => sum + f.width / f.height, 0);

  return (
    <div
      className={["frame-run", `frame-run--${frames.length}`, className].filter(Boolean).join(" ")}
      role="img"
      aria-label={label}
      data-run={run}
    >
      {frames.map((frame, i) => {
        const ratio = frame.width / frame.height;
        // On a phone the frames go two to a row; each takes its own ratio's share, so heights match.
        const mate = frames[i % 2 === 0 ? i + 1 : i - 1];
        const pair = mate ? Math.round((ratio / (ratio + mate.width / mate.height)) * 1000) / 10 : 100;
        const share = Math.round((ratio / total) * 1000) / 10;
        return (
          <Photo
            key={frame.id}
            photo={frame}
            decorative
            className="frame frame--dark frame-run__frame"
            sizes={`(min-width: 40rem) ${Math.min(100, Math.ceil(share * 1.15))}vw, ${pair}vw`}
            style={{ flexGrow: ratio, "--pair": `${pair}%` } as CSSProperties}
          />
        );
      })}
    </div>
  );
}
