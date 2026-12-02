import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { partnerTiles } from "@/content/partner-programs";
import { LOGOS } from "@/content/photos";
import { C_SUITE_HOME } from "@/lib/c-suite-paths";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";
import { FORMER } from "../former-names";
import { PUBLIC_PROGRAM_CODES } from "@/lib/publish-gate";

const SRC = fileURLToPath(new URL("../../src", import.meta.url));

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === "generated" ? [] : files(path);
    return /\.(ts|tsx)$/.test(e.name) ? [path] : [];
  });
}

describe("partner tiles", () => {
  it("are C-Suite then K-nity, after the three catalog programs that stay three", () => {
    expect(partnerTiles(false).map((t) => t.label)).toEqual(["C-Suite Business Coaching & Golf", "K-nity"]);
    expect([...PUBLIC_PROGRAM_CODES]).toEqual(["leadership-advisory", "group-coaching", "premium-coaching"]);
  });

  it("link C-Suite to the club home in the same tab, and K-nity out in a new tab", () => {
    const [cSuite, kNity] = partnerTiles(false);
    expect(cSuite.href).toBe(C_SUITE_HOME);
    expect(cSuite.external).toBe(false);
    expect(kNity.href).toBe("https://k-nity.com");
    expect(kNity.external).toBe(true);
  });

  it("drop the C-Suite link on the static Pages copy, and keep K-nity's", () => {
    const [cSuite, kNity] = partnerTiles(true);
    expect(cSuite.href).toBeNull();
    expect(kNity.href).toBe("https://k-nity.com");
  });

  it("use the two re-matted logos, whose alt names the program", () => {
    for (const tile of partnerTiles(false)) {
      const logo = LOGOS.find((l) => l.id === tile.logo);
      expect(logo?.alt, tile.id).toBe(tile.label);
    }
  });

  it("carry no price, calendar date, venue, camp, or former name, and the C-Suite tile names the section", () => {
    const text = partnerTiles(false).map((t) => t.label).join(" ");
    expect(text).not.toMatch(/\bcamp\b/i);
    expect(text).not.toMatch(/(Rp|IDR|USD|KRW|\$|₩|€)\s?\d|\d[\d.,]*\s?(juta|million|rupiah|won)\b/i);
    expect(text).not.toMatch(/\b\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)|\b(19|20)\d{2}\b|\d{1,2}\/\d{1,2}/i);
    expect(text).not.toMatch(/country club|golf club|golf & country|jababeka|rancamaya|resort/i);
    expect(text).not.toMatch(FORMER.pattern);
    expect(partnerTiles(false)[0]?.label).toBe(C_SUITE_NAMES.full);
  });

  it("are a logo and a link, with no descriptive line", () => {
    for (const tile of partnerTiles(false)) expect(Object.keys(tile).sort()).toEqual(["external", "href", "id", "label", "logo"]);
  });

  it("import the club path from one module only", () => {
    const importers = files(SRC)
      .filter((f) => /from\s+["'](?:@\/lib\/|\.\.?\/(?:[\w-]+\/)*)c-suite-paths["']/.test(readFileSync(f, "utf8")))
      .map((f) => relative(SRC, f).split(sep).join("/"));
    expect(importers).toEqual(["content/partner-programs.ts"]);
  });
});
