import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// The CCG site must never depend on the GG8 database: no CCG page, route or CCG-only library may
// import the GG8 database or its availability check. (services.ts is the shared composition root
// and builds the GG8 services only when asked.)
const SRC = fileURLToPath(new URL("../../src", import.meta.url));
const GG8_IMPORT = /from\s+["'](?:@\/lib\/|\.\.?\/(?:[\w-]+\/)*)(gg8-db|gg8-availability|gg8-staff-action)["']/;

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    return e.isDirectory() ? files(path) : /\.(ts|tsx)$/.test(e.name) ? [path] : [];
  });
}

const rel = (path: string) => relative(SRC, path).split(sep).join("/");
const isCcg = (path: string) => {
  const r = rel(path);
  if (r.startsWith("app/(gg8)/")) return false;
  if (r.startsWith("lib/")) return !/^lib\/(gg8-|membership-|services\.ts$)/.test(r);
  return r.startsWith("app/") || r.startsWith("components/") || r.startsWith("content/deck");
};

describe("GG8 isolation", () => {
  it("no CCG file imports the GG8 database or its availability check", () => {
    const offenders = files(SRC)
      .filter(isCcg)
      .filter((f) => GG8_IMPORT.test(readFileSync(f, "utf8")))
      .map(rel);
    expect(offenders).toEqual([]);
  });

  it("the check sees an import when one is there", () => {
    expect(GG8_IMPORT.test(`import { gg8Availability } from "@/lib/gg8-availability";`)).toBe(true);
    expect(GG8_IMPORT.test(`import { gg8Db } from "./gg8-db";`)).toBe(true);
  });
});
