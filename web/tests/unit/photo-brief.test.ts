import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { FIELDS, frameOfCloseup, type FieldName } from "@/content/closeups";
import BRIEF from "@/content/photo-brief.json";
import { EVENT_FRAMES, framesFor, NOT_PUBLISHED, type PhotoPage } from "@/content/photos";
import { behaviourOf } from "@/lib/living-field";

// The owner's photo brief of 4 December 2026 (photo-brief.json) against what the site shows.
type Folder = { photos: { file: string; frame: string; new?: boolean }[]; fields?: string[]; still?: string[] };
const FOLDERS = Object.entries(BRIEF.folders) as [string, Folder][];
const framesIn = (field: string) => FIELDS[field as FieldName].spots.map((s) => frameOfCloseup(s.id));
const SUPPLIED = fileURLToPath(new URL("../../../Assets/Updated Format/CCG", import.meta.url));

describe("the owner's photo brief", () => {
  it("fills each field with its folder's photographs, in order, and nothing else", () => {
    for (const [folder, { fields = [], photos }] of FOLDERS) {
      for (const field of fields) expect(framesIn(field), `${folder} in ${field}`).toEqual(photos.map((p) => p.frame));
    }
    const briefed = FOLDERS.flatMap(([, f]) => f.fields ?? []);
    expect(Object.keys(FIELDS).sort()).toEqual([...briefed, ...Object.keys(BRIEF.kept)].sort());
  });

  // Owner, 16 Dec 2026: "Money is Meaning" moves up from Benefits to Values; Benefits keeps "Miracle of $1".
  it("gives Values the \"Money is Meaning\" photograph and leaves Benefits \"Miracle of $1\" alone", () => {
    const frames = (folder: keyof typeof BRIEF.folders) => (BRIEF.folders[folder].photos as Folder["photos"]).map((p) => p.frame);
    expect(frames("Values")).toEqual(["c0040"]);
    expect(BRIEF.folders.Values.photos[0].file).toBe("WhatsApp Image 2026-12-04 at 14.06.57.jpeg");
    expect(frames("Benefits")).toEqual(["c0038"]);
  });

  it("puts the still photographs where their folders say", () => {
    for (const [folder, { still, photos }] of FOLDERS) {
      if (!still) continue;
      expect(framesFor(still[0] as PhotoPage, still[1]).map((f) => f.id), folder).toEqual(photos.map((p) => p.frame));
    }
  });

  it("removes what the owner asked to remove, from the place it was in", () => {
    for (const gone of BRIEF.removed as { field?: string; closeups?: string[]; page?: string; frames?: string[] }[]) {
      if (gone.page) {
        const left = framesFor(gone.page as PhotoPage).map((f) => f.id);
        expect(gone.frames!.filter((id) => left.includes(id)), gone.page).toEqual([]);
      } else if (gone.closeups) {
        const left: string[] = FIELDS[gone.field as FieldName].spots.map((s) => s.id);
        expect(gone.closeups.filter((id) => left.includes(id)), gone.field).toEqual([]);
      } else expect(gone.field! in FIELDS, gone.field).toBe(false);
    }
  });

  it("uses no photograph that is held back", () => {
    const sources = new Set(Object.keys(NOT_PUBLISHED));
    for (const [folder, { photos }] of FOLDERS) {
      for (const { frame } of photos) {
        const entry = EVENT_FRAMES.find((f) => f.id === frame);
        expect(entry, `${folder} ${frame}`).toBeDefined();
        expect(sources.has(entry!.source), frame).toBe(false);
      }
    }
  });

  // Assets/ is not in git; on the machine that has it, the brief must name exactly what was supplied.
  it.skipIf(!existsSync(SUPPLIED))("names every file the owner supplied", () => {
    for (const [folder, { photos }] of FOLDERS) expect(readdirSync(join(SUPPLIED, folder)).sort(), folder).toEqual(photos.map((p) => p.file).sort());
    const folders = readdirSync(SUPPLIED).filter((n) => n !== "Removed Parts");
    expect(folders.sort()).toEqual(FOLDERS.map(([n]) => n).sort());
    const captures = readdirSync(join(SUPPLIED, "Removed Parts")).map((n) => n.replace(/\.\w+$/, ""));
    expect(captures.sort()).toEqual(BRIEF.removed.flatMap((r) => r.captures as string[]).sort());
  });
});

describe("what a field does follows from how many photographs it has", () => {
  it("stays with one, takes turns with two or more, and is nothing with none", () => {
    expect([0, 1, 2, 3, 6].map(behaviourOf)).toEqual(["none", "stays", "turns", "turns", "turns"]);
  });

  it("has no other switch: no page or field names one", () => {
    const engine = readFileSync(fileURLToPath(new URL("../../src/lib/living-field.ts", import.meta.url)), "utf8");
    for (const field of Object.keys(FIELDS)) expect(engine, field).not.toContain(`"${field}"`);
  });
});
