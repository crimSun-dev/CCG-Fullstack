import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { builtOf, measuresOf, PHOTOS, photoPath, publishedWidths } from "@/content/photos";

const PUBLIC = fileURLToPath(new URL("../../public", import.meta.url));
const DIRS = ["photos", "partners"];

function webps(): { rel: string; abs: string }[] {
  return DIRS.flatMap((dir) =>
    readdirSync(join(PUBLIC, dir))
      .filter((n) => n.endsWith(".webp"))
      .map((n) => ({ rel: `${dir}/${n}`, abs: join(PUBLIC, dir, n) })),
  );
}

function sidecar(abs: string): Record<string, unknown> {
  return JSON.parse(readFileSync(`${abs}.json`, "utf8")) as Record<string, unknown>;
}

describe("published photo files", () => {
  it("has a provenance sidecar beside every file, with every field", () => {
    for (const { rel, abs } of webps()) {
      expect(existsSync(`${abs}.json`), rel).toBe(true);
      const s = sidecar(abs);
      expect(typeof s.origin === "string" && s.origin.length > 0, rel).toBe(true);
      // JS OH's portrait was supplied a day after the first set, and the n frames on 4 December.
      expect(s.consent, rel).toBe(
        rel.startsWith("photos/p-oh-") ? "owner-supplied 2026-12-03" : rel.startsWith("photos/n") ? "owner-confirmed 2026-12-04" : "owner-confirmed 2026-12-02",
      );
      expect(String(s.createdAt), rel).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const source = s.source as { file: string; width: number; height: number };
      expect(source.file.length, rel).toBeGreaterThan(0);
      expect(source.width > 0 && source.height > 0, rel).toBe(true);
      expect(s.width as number, rel).toBeLessThanOrEqual(source.width);
      if (rel.startsWith("photos/")) {
        for (const key of ["edgeLuma", "p95Luma"]) {
          const v = s[key] as number;
          expect(v >= 0 && v <= 1, `${rel} ${key}=${v}`).toBe(true);
        }
      }
    }
  });

  it("has every width the registry publishes, and no stray file", () => {
    const expected = new Set(
      PHOTOS.flatMap((p) =>
        publishedWidths(p).map((w) => photoPath(p, w).slice(1)),
      ),
    );
    const actual = new Set(webps().map((f) => f.rel));
    expect([...expected].filter((f) => !actual.has(f))).toEqual([]);
    expect([...actual].filter((f) => !expected.has(f))).toEqual([]);
  });

  it("agrees with the pipeline on every source size and width", () => {
    for (const photo of PHOTOS) {
      const built = builtOf(photo.id);
      expect(built, photo.id).not.toBeNull();
      expect(built!.source, photo.id).toEqual({ width: photo.width, height: photo.height });
      expect(built!.widths, photo.id).toEqual(publishedWidths(photo));
    }
  });

  it("measures every event frame and portrait it builds, within 0 to 1", () => {
    for (const photo of PHOTOS) {
      if (photo.kind === "logo") continue;
      const m = measuresOf(photo);
      expect(m, photo.id).not.toBeNull();
      for (const v of [m!.edgeLuma, m!.p95Luma, ...Object.values(m!.edges)]) {
        expect(v >= 0 && v <= 1, `${photo.id} ${v}`).toBe(true);
      }
    }
  });
});
