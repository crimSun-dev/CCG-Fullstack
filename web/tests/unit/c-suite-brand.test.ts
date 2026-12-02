import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

const SRC = fileURLToPath(new URL("../../src", import.meta.url));
const REGISTRY = "lib/c-suite-brand.ts";

// Spellings that are not in the proposal deck's lineup. They must not come back.
const RETIRED = ["Golden G8 Gate", "Golf 8 (Business) Training Club"];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "generated" ? [] : sourceFiles(path);
    return /\.(ts|tsx|css|md|mjs|js)$/.test(entry.name) ? [path] : [];
  });
}

const files = sourceFiles(SRC).map((file) => ({
  rel: relative(SRC, file).split(sep).join("/"),
  text: readFileSync(file, "utf8"),
}));

describe("C_SUITE_NAMES", () => {
  it("holds the proposal deck's name lineup", () => {
    expect(C_SUITE_NAMES).toEqual({
      full: "Grand Golf Business Training Club",
      short: "GG8 TC",
      shortForm: "GG8 Training Club",
      membership: "Grand Golf Business Training Club Membership",
      gate: "Golden G8 (Gate) Training Club",
      formalAlt: "Grand Golf 8 Training Club",
      energetic: "Go Go Training Club",
      peerGroup: "Golf Group 8 Training Club",
    });
  });

  it("is the only file under src/ that spells a name out", () => {
    const offenders: string[] = [];
    for (const { rel, text } of files) {
      if (rel === REGISTRY) continue;
      for (const name of Object.values(C_SUITE_NAMES)) {
        if (text.includes(name)) offenders.push(`${rel}: "${name}"`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("uses no retired spelling anywhere under src/", () => {
    const offenders = files.flatMap(({ rel, text }) => RETIRED.filter((n) => text.includes(n)).map((n) => `${rel}: "${n}"`));
    expect(offenders).toEqual([]);
  });

  it("never mentions SWA under src/", () => {
    expect(files.filter(({ text }) => /\bSWA\b/.test(text)).map(({ rel }) => rel)).toEqual([]);
  });
});
