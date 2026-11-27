import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { GG8_NAMES } from "@/lib/gg8-brand";

const SRC = fileURLToPath(new URL("../../src", import.meta.url));
const REGISTRY = join("lib", "gg8-brand.ts");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "generated" ? [] : sourceFiles(path);
    return /\.(ts|tsx|css|md|mjs|js)$/.test(entry.name) ? [path] : [];
  });
}

describe("GG8_NAMES", () => {
  it("holds each name for its one job", () => {
    expect(GG8_NAMES).toEqual({
      short: "GG8 TC",
      full: "GG8 Training Club",
      tagline: "Go Go Training Club",
      formal: "Golf Group 8 Training Club",
      formalAlt: "Golf 8 (Business) Training Club",
      motif: "Golden G8 Gate",
    });
  });

  it("is the only file under src/ that spells a name out", () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(SRC)) {
      const rel = relative(SRC, file);
      if (rel === REGISTRY) continue;
      const text = readFileSync(file, "utf8");
      for (const name of Object.values(GG8_NAMES)) {
        if (text.includes(name)) offenders.push(`${rel.split(sep).join("/")}: "${name}"`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
