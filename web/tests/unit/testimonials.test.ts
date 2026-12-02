import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { listAllForStaff, listApproved, type Testimonial } from "@/content/testimonials";

const SRC = fileURLToPath(new URL("../../src", import.meta.url));
const PREVIEW_DIR = "app/(ccg)/admin/testimonials/";

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === "generated" ? [] : files(path);
    return /\.(ts|tsx)$/.test(e.name) ? [path] : [];
  });
}

const APPROVAL = { by: "The speaker", on: "2026-12-03", channel: "email" };

describe("testimonials", () => {
  it("cannot be approved without a speaker (checked by `pnpm typecheck`)", () => {
    // @ts-expect-error an approved testimonial needs a speaker
    const noSpeaker: Testimonial = { id: "x", status: "approved", speaker: null, approval: APPROVAL, text: "t" };
    // @ts-expect-error an approved testimonial needs its approval record
    const noApproval: Testimonial = { id: "y", status: "approved", speaker: { name: "A" }, text: "t" };
    // @ts-expect-error a draft carries no approval
    const draftWithApproval: Testimonial = { id: "z", status: "draft", speaker: null, approval: APPROVAL, text: "t" };
    // At run time the gate refuses them too.
    expect(listApproved([noSpeaker, noApproval, draftWithApproval])).toEqual([]);
  });

  it("has nothing approved today, so nothing is public", () => {
    expect(listApproved()).toEqual([]);
  });

  it("keeps the six drafts, all without a speaker", () => {
    const all = listAllForStaff();
    expect(all).toHaveLength(6);
    for (const t of all) {
      expect(t.status).toBe("draft");
      expect(t.speaker).toBeNull();
    }
    expect(all.filter((t) => t.aboutCkSong).map((t) => t.id)).toEqual(["stays-in-the-room"]);
  });

  it("puts an approved quote about CK Song first", () => {
    const entries: Testimonial[] = [
      { id: "a", status: "approved", speaker: { name: "A" }, approval: APPROVAL, text: "a" },
      { id: "b", status: "approved", speaker: { name: "B" }, approval: APPROVAL, text: "b", aboutCkSong: true },
      { id: "c", status: "draft", speaker: null, text: "c" },
    ];
    expect(listApproved(entries).map((t) => t.id)).toEqual(["b", "a"]);
  });

  it("lets only the staff preview import the full list", () => {
    const importers = files(SRC)
      .filter((f) => /\blistAllForStaff\b/.test(readFileSync(f, "utf8")))
      .map((f) => relative(SRC, f).split(sep).join("/"))
      .filter((f) => f !== "content/testimonials.ts");
    expect(importers.filter((f) => !f.startsWith(PREVIEW_DIR))).toEqual([]);
  });
});
