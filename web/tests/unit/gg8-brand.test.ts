import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { GG8_NAMES } from "@/lib/gg8-brand";

const SRC = fileURLToPath(new URL("../../src", import.meta.url));
const REGISTRY = join("lib", "gg8-brand.ts");

// Names the club no longer uses. They must not come back, not even in the registry.
const RETIRED = [
  "GG8 Training Club",
  "Go Go Training Club",
  "Golf Group 8 Training Club",
  "Golf 8 (Business) Training Club",
  "Golden G8 Gate",
];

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

describe("GG8_NAMES", () => {
  it("holds each name for its one job", () => {
    expect(GG8_NAMES).toEqual({
      short: "GG8 TC",
      full: "Grand Golf Business Training Club",
      membership: "Grand Golf Business Training Club Membership",
    });
  });

  it("is the only file under src/ that spells a name out", () => {
    const offenders: string[] = [];
    for (const { rel, text } of files) {
      if (rel === REGISTRY.split(sep).join("/")) continue;
      // "full" is a prefix of "membership", so checking both catches either spelling.
      for (const name of Object.values(GG8_NAMES)) {
        if (text.includes(name)) offenders.push(`${rel}: "${name}"`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("uses none of the retired names anywhere under src/", () => {
    const offenders = files.flatMap(({ rel, text }) => RETIRED.filter((n) => text.includes(n)).map((n) => `${rel}: "${n}"`));
    expect(offenders).toEqual([]);
  });
});
