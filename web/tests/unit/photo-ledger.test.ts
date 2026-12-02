import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  EVENT_FRAMES,
  LOGOS,
  NOT_PUBLISHED,
  PAGE_FRAME_CAP,
  PHOTOS,
  PORTRAITS,
  RUNS,
  publishedWidths,
  runMembers,
  type EventFrame,
  type PhotoPage,
} from "@/content/photos";

// The supplied folders live outside git (Assets/ is ignored). When they are on this machine the
// ledger is checked against the files themselves; otherwise against the counts the owner supplied.
const ASSETS = process.env.PHOTO_ASSETS_DIR ?? fileURLToPath(new URL("../../../Assets", import.meta.url));

function suppliedFiles(folder: string): string[] {
  if (!existsSync(ASSETS)) return [];
  const parent = readdirSync(ASSETS, { withFileTypes: true }).find(
    (d) => d.isDirectory() && existsSync(join(ASSETS, d.name, folder)),
  );
  if (!parent) return [];
  return readdirSync(join(ASSETS, parent.name, folder))
    .filter((n) => /\.(jpe?g|png)$/i.test(n))
    .map((n) => `${folder}/${n}`)
    .sort();
}

const INNER_PAGES: PhotoPage[] = [
  "/why",
  "/philosophy",
  "/coach",
  "/programs",
  "/programs/leadership-advisory",
  "/programs/group-coaching",
  "/programs/premium-coaching",
  "/team",
  "/locations",
  "/contact",
];

/** Frames a visitor sees on a page: its own, plus one enquiry-band frame on every inner page. */
function frameCountByPage(frames: readonly EventFrame[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const frame of frames) counts.set(frame.page, (counts.get(frame.page) ?? 0) + 1);
  for (const page of INNER_PAGES) counts.set(page, (counts.get(page) ?? 0) + 1);
  counts.delete("enquire-band");
  return counts;
}

describe("photo ledger", () => {
  it("holds 40 CCG and 45 C-Suite frames", () => {
    expect(EVENT_FRAMES.filter((p) => p.set === "ccg")).toHaveLength(40);
    expect(EVENT_FRAMES.filter((p) => p.set === "csuite")).toHaveLength(45);
  });

  it.skipIf(suppliedFiles("CCG").length === 0)("has an entry for every supplied file, and none that is not supplied", () => {
    const supplied = [...suppliedFiles("CCG"), ...suppliedFiles("C-Suite")];
    const placed = EVENT_FRAMES.map((p) => p.source).sort();
    expect(placed).toEqual(supplied.sort());

    const people = suppliedFiles("PEOPLE");
    const accounted = [...PORTRAITS.map((p) => p.source), ...Object.keys(NOT_PUBLISHED)];
    expect(people.filter((file) => !accounted.includes(file))).toEqual([]);
  });

  it("places every frame exactly once", () => {
    const ids = PHOTOS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const sources = EVENT_FRAMES.map((p) => p.source);
    const twice = sources.filter((s, i) => sources.indexOf(s) !== i);
    expect(twice).toEqual([]);
  });

  it(`puts no more than ${PAGE_FRAME_CAP} frames on any page`, () => {
    const over = [...frameCountByPage(EVENT_FRAMES)].filter(([, n]) => n > PAGE_FRAME_CAP);
    expect(over).toEqual([]);
  });

  it("describes every standalone image", () => {
    for (const photo of PHOTOS) {
      if (photo.kind === "run") continue;
      expect(photo.alt.trim(), photo.id).not.toBe("");
    }
  });

  it("gives every run one label, two to four members, and one page", () => {
    const used = new Set(EVENT_FRAMES.flatMap((p) => (p.kind === "run" ? [p.run] : [])));
    expect([...used].sort()).toEqual(Object.keys(RUNS).sort());
    for (const [id, { label }] of Object.entries(RUNS)) {
      const members = runMembers(id);
      expect(label.trim(), id).not.toBe("");
      expect(members.length, id).toBeGreaterThanOrEqual(2);
      expect(members.length, id).toBeLessThanOrEqual(4);
      expect(new Set(members.map((m) => m.page)).size, id).toBe(1);
      for (const member of members) expect("alt" in member, member.id).toBe(false);
    }
  });

  it("keeps each focal region inside its frame", () => {
    for (const { id, focal } of PHOTOS) {
      expect(focal.w > 0 && focal.h > 0, id).toBe(true);
      expect(focal.x >= 0 && focal.y >= 0, id).toBe(true);
      expect(focal.x + focal.w, id).toBeLessThanOrEqual(1.0001);
      expect(focal.y + focal.h, id).toBeLessThanOrEqual(1.0001);
    }
  });

  it("never publishes a width larger than the source", () => {
    for (const photo of PHOTOS) {
      const widths = publishedWidths(photo);
      expect(widths.length, photo.id).toBeGreaterThan(0);
      expect(Math.max(...widths), photo.id).toBeLessThanOrEqual(photo.width);
      expect([...widths].sort((a, b) => a - b), photo.id).toEqual(widths);
    }
  });

  it("publishes Sandi's 468 px portrait at 468, never enlarged", () => {
    expect(publishedWidths(PORTRAITS.find((p) => p.person === "Sandi Benedicta")!)).toEqual([468]);
  });

  it("holds the five team portraits in order and the two partner logos", () => {
    expect(PORTRAITS.map((p) => p.person)).toEqual(["CK Song", "Erry Sunarli", "Sandi Benedicta", "JS OH", "Draven Chen"]);
    expect(LOGOS.map((l) => l.alt)).toEqual(["C-Suite Business Coaching & Golf", "K-nity"]);
  });

  it("keeps the enquiry band's pool at three frames", () => {
    expect(EVENT_FRAMES.filter((p) => p.page === "enquire-band").map((p) => p.id)).toEqual(["s0123", "s0134", "s0137"]);
  });
});
