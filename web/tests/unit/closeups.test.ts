import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import CROPS from "@/content/closeup-crops.json";
import { backdropOf, closeupPath, closeupWidths, FIELDS, frameOfCloseup, LAYOUTS, type CloseupId, type FieldName } from "@/content/closeups";
import BRIEF from "@/content/photo-brief.json";
import { EVENT_FRAMES, NOT_PUBLISHED } from "@/content/photos";

const PUBLIC = fileURLToPath(new URL("../../public", import.meta.url));
const IDS = Object.keys(CROPS) as CloseupId[];
const idsOf = (field: FieldName) => FIELDS[field].spots.map((s) => s.id);

/** Every field a visitor meets on one page. */
const PAGES: Record<string, CloseupId[]> = {
  "/": idsOf("vision"),
  "/philosophy": (["philosophy", "philosophy-mission", "philosophy-purpose", "philosophy-values", "philosophy-benefits"] as const).flatMap(idsOf),
  "/why": (["why-forces", "why-research"] as const).flatMap(idsOf),
};

describe("close-ups", () => {
  // Owner, 7 Dec 2026: Home's Vision keeps CK Song speaking (c0058) alone; the group photograph (c0035)
  // leaves it, and the Vision section of /philosophy has no photograph.
  it("leave Home's Vision one photograph, and /philosophy's Vision none", () => {
    expect(idsOf("vision")).toEqual(["c0058"]);
    expect(Object.keys(FIELDS).filter((f) => f.includes("vision"))).toEqual(["vision"]);
    expect(IDS.filter((id) => frameOfCloseup(id) === "c0035")).toEqual([]);
  });

  // Owner, 16 Dec 2026: one photograph each, so each opens once and stays.
  it("leave Values, Benefits and \"What the research says\" one photograph each", () => {
    expect(idsOf("philosophy-values").map(frameOfCloseup)).toEqual(["c0040"]);
    expect(idsOf("philosophy-benefits").map(frameOfCloseup)).toEqual(["c0038"]);
    expect(idsOf("why-research").map(frameOfCloseup)).toEqual(["c0042"]);
  });

  it("are all used, and all built with their provenance", () => {
    const used = new Set<string>(Object.keys(FIELDS).flatMap((f) => idsOf(f as FieldName)));
    expect(IDS.filter((id) => !used.has(id))).toEqual([]);
    for (const id of IDS) for (const w of closeupWidths(id)) {
      const file = join(PUBLIC, closeupPath(id, w));
      expect(existsSync(file), file).toBe(true);
      const card = JSON.parse(readFileSync(`${file}.json`, "utf8"));
      expect(card.consent, id).toMatch(/^owner-confirmed/);
    }
    expect(readdirSync(join(PUBLIC, "closeups")).filter((f) => f.endsWith(".webp"))).toHaveLength(IDS.reduce((n, id) => n + closeupWidths(id).length, 0));
  });

  it("are cut only from photographs the ledger publishes, or keeps for its close-ups", () => {
    for (const id of IDS) {
      const number = id.slice(1, 5);
      const folder = id[0] === "c" ? "CCG" : "C-Suite";
      const file = EVENT_FRAMES.find((f) => f.id === frameOfCloseup(id))?.source ?? `${folder}/IMG-20261202-WA${number}.jpg`;
      // A frame taken off its page may still lend its faces, when its reason says so.
      const closeupOnly = /close-ups/.test(NOT_PUBLISHED[file] ?? "");
      expect(EVENT_FRAMES.some((f) => f.source === file) || closeupOnly, id).toBe(true);
    }
  });

  for (const [page, ids] of Object.entries(PAGES)) {
    it(`never repeat on ${page}`, () => {
      const frames = ids.map(frameOfCloseup);
      expect(frames.filter((id, i) => frames.indexOf(id) !== i)).toEqual([]);
    });
  }

  it("can all open, in every field the owner's brief fills, tall and small photographs included", () => {
    for (const field of Object.keys(FIELDS) as FieldName[]) {
      if (field in BRIEF.kept) continue;
      expect(idsOf(field).filter((id) => !backdropOf(id)), field).toEqual([]);
    }
  });

  it("open behind the whole section only when they are wide and large enough for it", () => {
    const reach = (id: CloseupId) => backdropOf(id)!.reach;
    expect((["n0006", "n0002", "n0003", "n0004", "c0004", "c0012", "c0025"] as const).map(reach)).toEqual(Array(7).fill("side"));
    expect((["c0058", "c0070", "s0118", "c0040", "c0038", "c0042"] as const).map(reach)).toEqual(Array(6).fill("section"));
  });

  // Recorded from the build before the owner's brief (119eeb4): this one field was to stay as it was.
  it("leave \"The forces on a CEO\" as it was: the same six, and the same four of them open", () => {
    expect(idsOf("why-forces")).toEqual(["s0176", "c0094b", "s0168", "c0045", "s0127", "c0086"]);
    expect(idsOf("why-forces").filter((id) => backdropOf(id))).toEqual(["s0176", "s0168", "c0045", "s0127"]);
    for (const id of idsOf("why-forces")) expect(closeupWidths(id), id).toEqual([240, 480]);
  });

  it("are larger the fewer a field has", () => {
    const narrowest = (field: FieldName) => Math.min(...FIELDS[field].spots.map((s) => s.at[2]));
    expect(narrowest("programs")).toBeGreaterThan(narrowest("philosophy"));
    expect(narrowest("philosophy")).toBeGreaterThan(narrowest("locations"));
    // Since 16 Dec 2026 no section has two photographs behind it; the layout for two is still the count's own.
    const widest = (places: readonly { at: [number, number, number] }[]) => Math.min(...places.map((p) => p.at[2]));
    expect(widest(LAYOUTS.behind[1])).toBeGreaterThan(widest(LAYOUTS.behind[2]));
    expect(widest(LAYOUTS.head[1])).toBeGreaterThan(widest(LAYOUTS.head[2]));
    expect(widest(LAYOUTS.head[2])).toBeGreaterThan(widest(LAYOUTS.head[4]));
  });
});
