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
  framesShown,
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
  const held = Object.keys(NOT_PUBLISHED);

  it("accounts for all 40 CCG and 45 C-Suite frames: placed, or held back with a reason", () => {
    expect(EVENT_FRAMES.filter((p) => p.set === "ccg").length + held.filter((f) => f.startsWith("CCG/")).length).toBe(40);
    expect(EVENT_FRAMES.filter((p) => p.set === "csuite").length + held.filter((f) => f.startsWith("C-Suite/")).length).toBe(45);
    for (const [file, reason] of Object.entries(NOT_PUBLISHED)) expect(reason.trim(), file).not.toBe("");
  });

  it("never both places a frame and holds it back", () => {
    expect(EVENT_FRAMES.map((p) => p.source).filter((s) => held.includes(s))).toEqual([]);
  });

  it("gives Home's testimonial slot one photograph until a testimonial is approved, then five", () => {
    const now = framesShown("/", false).map((p) => p.id);
    const later = framesShown("/", true).map((p) => p.id);
    expect(now.filter((id) => !later.includes(id))).toEqual(["c0027"]);
    expect(later.filter((id) => !now.includes(id))).toEqual(["c0038", "c0057", "c0065", "c0081", "c0070"]);
  });

  it.skipIf(suppliedFiles("CCG").length === 0)("accounts for every supplied file, and none that is not supplied", () => {
    const supplied = [...suppliedFiles("CCG"), ...suppliedFiles("C-Suite")];
    const placed = [...EVENT_FRAMES.map((p) => p.source), ...held.filter((f) => !f.startsWith("PEOPLE/"))].sort();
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

  it("crops every portrait 4:5 and publishes it at the crop's own size, never enlarged", () => {
    for (const p of PORTRAITS) {
      expect(p.crop.w / p.crop.h, p.id).toBeCloseTo(0.8, 2);
      expect(publishedWidths(p), p.id).toEqual([p.crop.w]);
    }
  });

  it("holds the five team portraits in order and the two partner logos", () => {
    expect(PORTRAITS.map((p) => p.person)).toEqual(["CK Song", "Erry Sunarli", "Sandi Benedicta", "JS OH", "Draven Chen"]);
    expect(LOGOS.map((l) => l.alt)).toEqual(["C-Suite Business Coaching & Golf", "K-nity"]);
  });

  it("shows golf frames only on the C-Suite pages, and only golf frames there", () => {
    const cSuite = (p: EventFrame) => p.page.startsWith("/c-suite");
    expect(EVENT_FRAMES.filter((p) => p.topic === "golf" && !cSuite(p)).map((p) => p.id)).toEqual([]);
    expect(EVENT_FRAMES.filter((p) => cSuite(p) && (p.topic !== "golf" || p.kind === "run")).map((p) => p.id)).toEqual([]);
  });

  it("fills the C-Suite slots the owner chose (3 Dec 2026), each frame once", () => {
    const slots = EVENT_FRAMES.filter((p) => p.page.startsWith("/c-suite")).map((p) => `${p.page} ${p.section} ${p.id}`);
    expect(slots.sort()).toEqual(
      [
        "/c-suite hero:beyond s0153",
        "/c-suite pillar:learn s0114",
        "/c-suite pillar:connect s0127",
        "/c-suite pillar:play s0139",
        "/c-suite value:lead s0107",
        "/c-suite value:strip s0141",
        "/c-suite value:strip s0151",
        "/c-suite value:strip s0129",
        "/c-suite listing s0109",
        "/c-suite/program head s0131",
        "/c-suite/program masterclass s0115",
        "/c-suite/program course s0145",
        "/c-suite/program experience s0143",
        "/c-suite/membership listing s0105",
        "/c-suite/sign-in side s0147",
      ].sort(),
    );
  });

  it("leaves /programs with no frame of its own", () => {
    expect(EVENT_FRAMES.filter((p) => p.page === "/programs").map((p) => p.id)).toEqual([]);
  });

  it("keeps the enquiry band's pool at three frames", () => {
    expect(EVENT_FRAMES.filter((p) => p.page === "enquire-band").map((p) => p.id)).toEqual(["s0123", "s0134", "s0137"]);
  });
});
