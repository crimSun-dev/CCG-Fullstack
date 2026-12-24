import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { FIELDS } from "@/content/closeups";
import { VIEW_IDS, VIEWS } from "@/content/c-suite-views";
import FRAME_CROPS from "@/content/frame-crops.json";
import {
  CLOSING_FRAME,
  COACH_PORTRAITS,
  EVENT_FRAMES,
  LOGOS,
  NOT_PUBLISHED,
  PAGE_FRAME_CAP,
  PHOTOS,
  PORTRAITS,
  RUNS,
  builtOf,
  framesShown,
  photoById,
  publishedWidths,
  runMembers,
  type EventFrame,
  type PhotoPage,
} from "@/content/photos";

// The supplied folders live outside git (Assets/ is ignored). When they are on this machine the
// ledger is checked against the files themselves; otherwise against the counts the owner supplied.
const ASSETS = process.env.PHOTO_ASSETS_DIR ?? fileURLToPath(new URL("../../../Assets", import.meta.url));

// The December downloads, by name: Assets/Updated Format also holds a CCG and a C-Suite folder.
const DOWNLOAD = /^(CCG|C-Suite|PEOPLE) ?-2026/;

function suppliedFiles(folder: string): string[] {
  if (!existsSync(ASSETS)) return [];
  const parent = readdirSync(ASSETS, { withFileTypes: true }).find(
    (d) => d.isDirectory() && DOWNLOAD.test(d.name) && existsSync(join(ASSETS, d.name, folder)),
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

/** Frames a visitor sees on a page: its own, plus the closing panel's (on /contact there is none). */
function frameCountByPage(frames: readonly EventFrame[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const frame of frames) counts.set(frame.page, (counts.get(frame.page) ?? 0) + 1);
  for (const page of ["/", ...INNER_PAGES]) if (page !== "/contact") counts.set(page, (counts.get(page) ?? 0) + 1);
  counts.delete("enquire-band");
  counts.delete("fields");
  counts.delete("views");
  return counts;
}

describe("photo ledger", () => {
  const held = Object.keys(NOT_PUBLISHED);

  it("accounts for all 91 frames, 40 CCG, 45 C-Suite, 4 new on 4 Dec (one replaced on 7 Dec), 1 on 6 Dec and 1 on 16 Dec: published, or held back with a reason", () => {
    expect(EVENT_FRAMES.filter((p) => p.set === "ccg").length + held.filter((f) => f.startsWith("CCG/")).length).toBe(40);
    expect(EVENT_FRAMES.filter((p) => p.set === "csuite").length + held.filter((f) => f.startsWith("C-Suite/")).length).toBe(45);
    expect(EVENT_FRAMES.filter((p) => p.set === "dec4").map((p) => p.id)).toEqual(["n0002", "n0003", "n0004"]);
    // n0001, the five at the restaurant table, left the /contact opening on 7 Dec 2026; its file moved to Removed Parts.
    expect(held.filter((f) => f.startsWith("Updated Format/CCG/"))).toEqual(["Updated Format/CCG/Removed Parts/WhatsApp Image 2026-12-04 at 14.41.50.jpeg"]);
    expect(EVENT_FRAMES.filter((p) => p.set === "dec6").map((p) => p.id)).toEqual(["n0005"]);
    expect(EVENT_FRAMES.filter((p) => p.set === "dec16").map((p) => p.id)).toEqual(["n0006"]);
    for (const [file, reason] of Object.entries(NOT_PUBLISHED)) expect(reason.trim(), file).not.toBe("");
  });

  it("publishes a frame without a still place only when a living field opens it", () => {
    const opened = new Set(Object.values(FIELDS).flatMap((f) => f.spots.map((s) => s.id.slice(0, 5))));
    const idle = EVENT_FRAMES.filter((p) => p.page === "fields" && !opened.has(p.id)).map((p) => p.id);
    expect(idle).toEqual([]);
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
    const placed = [...EVENT_FRAMES.filter((p) => p.set === "ccg" || p.set === "csuite").map((p) => p.source), ...held.filter((f) => f.startsWith("CCG/") || f.startsWith("C-Suite/"))].sort();
    expect(placed).toEqual(supplied.sort());

    const people = suppliedFiles("PEOPLE");
    const accounted = [...PORTRAITS, ...COACH_PORTRAITS].map((p) => p.source).concat(Object.keys(NOT_PUBLISHED));
    expect(people.filter((file) => !accounted.includes(file))).toEqual([]);
  });

  it("gives every frame at most one still place, crops on the C-Suite pages aside", () => {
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
      if ("page" in photo && photo.page === "views") {
        expect(widths, photo.id).toEqual([]);
        continue;
      }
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

  it("holds the coach portraits apart from the team's, at the widths /coach draws, and retires Erry's earlier photograph", () => {
    expect(COACH_PORTRAITS.map((p) => [p.id, p.person])).toEqual([["p-erry-coach", "Erry Sunarli"], ["p-sandi-coach", "Sandi Benedicta"]]);
    expect(publishedWidths(COACH_PORTRAITS[0])).toEqual([640, 1088]);
    const [erry, sandi] = COACH_PORTRAITS;
    expect(sandi.source).toBe("PEOPLE/SANDI.jpeg");
    expect(publishedWidths(sandi)).toEqual([900]);
    expect(Math.abs(sandi.width / sandi.height - erry.width / erry.height)).toBeLessThan(0.01);
    expect(PORTRAITS.find((p) => p.person === "Erry Sunarli")?.source).toBe("PEOPLE/ERRY SUNARLI MANAGEMENT.jpeg");
    expect(held).toContain("PEOPLE/ERRY.jpg");
  });

  it("shows Sandi Benedicta in the owner's photograph of 23 December, and retires the earlier one", () => {
    expect(PORTRAITS.find((p) => p.person === "Sandi Benedicta")?.source).toBe("PEOPLE/SANDI.jpeg");
    expect(held).toContain("PEOPLE/SANDI.jpg");
  });

  it("holds the five team portraits in order and the two partner logos", () => {
    expect(PORTRAITS.map((p) => p.person)).toEqual(["CK Song", "Erry Sunarli", "Sandi Benedicta", "JS OH", "Draven Chen"]);
    expect(LOGOS.map((l) => l.alt)).toEqual(["C-Suite Business Coaching & Golf", "K-nity"]);
  });

  it("shows golf frames only on the C-Suite pages, and only golf frames there", () => {
    const cSuite = (p: EventFrame) => p.page.startsWith("/c-suite") || p.page === "views";
    expect(EVENT_FRAMES.filter((p) => p.topic === "golf" && !cSuite(p)).map((p) => p.id)).toEqual([]);
    expect(EVENT_FRAMES.filter((p) => cSuite(p) && (p.topic !== "golf" || p.kind === "run")).map((p) => p.id)).toEqual([]);
  });

  // The other eight slots are views: c-suite-views.test.ts.
  it("keeps whole the C-Suite photographs the owner kept or chose (3, 4 and 6 Dec 2026)", () => {
    const slots = EVENT_FRAMES.filter((p) => p.page.startsWith("/c-suite")).map((p) => `${p.page} ${p.section} ${p.id}`);
    expect(slots.sort()).toEqual(
      [
        "/c-suite hero:beyond s0153",
        "/c-suite pillar:learn n0005",
        "/c-suite pillar:connect s0127",
        "/c-suite pillar:play s0139",
        "/c-suite listing s0109",
        "/c-suite/membership listing s0105",
        "/c-suite/sign-in side s0147",
      ].sort(),
    );
  });

  it("never publishes the street with the protest banners, or the five photographs the Korean courses replaced", () => {
    const banned = ["0157", "0107", "0115", "0129", "0131", "0141"].map((n) => `C-Suite/IMG-20261202-WA${n}.jpg`);
    const published = [...EVENT_FRAMES.map((p) => p.source), ...VIEW_IDS.map((id) => (photoById(VIEWS[id].frame) as EventFrame).source)];
    expect(published.filter((s) => banned.includes(s))).toEqual([]);
    for (const file of banned) expect(NOT_PUBLISHED[file], file).toBeTruthy();
  });

  // Owner, 16 Dec 2026: the "Hungry Tiger" slide (Korean text on the screen) leaves "What the research says",
  // and the Gangnam tower leaves the /locations opening. Neither may come back unnoticed.
  it("never publishes the slide with Korean text or the Seoul tower (owner, 16 Dec 2026)", () => {
    const banned = ["CCG/IMG-20261202-WA0048.jpg", "C-Suite/IMG-20261202-WA0103.jpg"];
    expect(EVENT_FRAMES.map((p) => p.source).filter((s) => banned.includes(s))).toEqual([]);
    for (const file of banned) expect(NOT_PUBLISHED[file], file).toBeTruthy();
  });

  it("leaves every inner page with no still frame of its own (owner, 4 Dec 2026)", () => {
    const still = EVENT_FRAMES.filter((p) => INNER_PAGES.includes(p.page)).map((p) => `${p.page} ${p.id}`);
    expect(still).toEqual([]);
  });

  it("closes every page on one and the same photograph", () => {
    expect(EVENT_FRAMES.filter((p) => p.page === "enquire-band").map((p) => p.id)).toEqual(["c0025"]);
    expect(CLOSING_FRAME.id).toBe("c0025");
  });

  it("never publishes more of a cropped frame than the owner left in it", () => {
    for (const [id, crop] of Object.entries(FRAME_CROPS)) {
      expect(photoById(id)).toMatchObject({ width: crop.w, height: crop.h });
      expect(builtOf(id)?.source, id).toEqual({ width: crop.w, height: crop.h });
    }
  });
});
