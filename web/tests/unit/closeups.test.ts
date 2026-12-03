import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import CROPS from "@/content/closeup-crops.json";
import { backdropOf, closeupPath, CLOSEUP_WIDTHS, FIELDS, type CloseupId, type FieldName } from "@/content/closeups";
import { EVENT_FRAMES, NOT_PUBLISHED } from "@/content/photos";

const PUBLIC = fileURLToPath(new URL("../../public", import.meta.url));
const IDS = Object.keys(CROPS) as CloseupId[];
const idsOf = (field: FieldName) => FIELDS[field].spots.map((s) => s.id);

/** Every field a visitor meets on one page. */
const PAGES: Record<string, CloseupId[]> = {
  "/": [...idsOf("vision"), ...idsOf("ceo")],
  "/philosophy": (["philosophy", "philosophy-vision", "philosophy-mission", "philosophy-purpose", "philosophy-values"] as const).flatMap(idsOf),
  "/why": (["why", "why-forces", "why-research", "why-coach"] as const).flatMap(idsOf),
};

describe("close-ups", () => {
  it("are all used, and all built with their provenance", () => {
    const used = new Set<string>(Object.keys(FIELDS).flatMap((f) => idsOf(f as FieldName)));
    expect(IDS.filter((id) => !used.has(id))).toEqual([]);
    for (const id of IDS) for (const w of CLOSEUP_WIDTHS) {
      const file = join(PUBLIC, closeupPath(id, w));
      expect(existsSync(file), file).toBe(true);
      const card = JSON.parse(readFileSync(`${file}.json`, "utf8"));
      expect(card.consent, id).toMatch(/^owner-confirmed/);
    }
    expect(readdirSync(join(PUBLIC, "closeups")).filter((f) => f.endsWith(".webp"))).toHaveLength(IDS.length * CLOSEUP_WIDTHS.length);
  });

  it("are cut only from photographs the ledger publishes, or keeps for its close-ups", () => {
    for (const id of IDS) {
      const number = id.slice(1, 5);
      const folder = id[0] === "c" ? "CCG" : "C-Suite";
      const file = `${folder}/IMG-20261202-WA${number}.jpg`;
      // A frame taken off its page may still lend its faces, when its reason says so.
      const closeupOnly = /close-ups/.test(NOT_PUBLISHED[file] ?? "");
      expect(EVENT_FRAMES.some((f) => f.source === file) || closeupOnly, id).toBe(true);
    }
  });

  for (const [page, ids] of Object.entries(PAGES)) {
    it(`never repeat on ${page}`, () => {
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    });
  }

  it("give every field at least two photographs that can take over its section", () => {
    for (const field of Object.keys(FIELDS) as FieldName[]) {
      expect(idsOf(field).filter((id) => backdropOf(id)).length, field).toBeGreaterThanOrEqual(2);
    }
  });
});
