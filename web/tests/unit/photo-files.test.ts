import { execFileSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COACH_PORTRAITS, EVENT_FRAMES, LOGOS, NOT_PUBLISHED, PORTRAITS } from "@/content/photos";

const WEB = fileURLToPath(new URL("../..", import.meta.url));
const CAP_BYTES = 25 * 1024 * 1024;

function bytesIn(dir: string): number {
  return readdirSync(dir).reduce((sum, name) => sum + statSync(join(dir, name)).size, 0);
}

function trackedFiles(): string[] | null {
  try {
    return execFileSync("git", ["ls-files", "-z", "--full-name", "--", ":/"], { cwd: WEB, encoding: "utf8" }).split("\0").filter(Boolean);
  } catch {
    return null; // the NTFS working copy is not a git checkout
  }
}

describe("published photo set", () => {
  it("totals at most 25 MB, sidecars included", () => {
    const total = bytesIn(join(WEB, "public/photos")) + bytesIn(join(WEB, "public/partners")) + bytesIn(join(WEB, "public/closeups"));
    expect(total).toBeLessThanOrEqual(CAP_BYTES);
  });

  const tracked = trackedFiles();
  it.skipIf(tracked === null)("commits none of the supplied originals", () => {
    const supplied = new Set(
      [
        ...EVENT_FRAMES.map((p) => p.source),
        ...[...PORTRAITS, ...COACH_PORTRAITS].filter((p) => !p.source.startsWith("/brand/")).map((p) => p.source),
        ...Object.keys(NOT_PUBLISHED),
        ...LOGOS.map((l) => l.source),
      ].map((s) => basename(s).toLowerCase()),
    );
    const offenders = tracked!.filter(
      (f) => /\.(jpe?g|png)$/i.test(f) && (supplied.has(basename(f).toLowerCase()) || /(^|\/)Assets\//.test(f)),
    );
    expect(offenders).toEqual([]);
  });
});
