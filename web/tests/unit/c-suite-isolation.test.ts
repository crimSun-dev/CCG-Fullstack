import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// The CCG site must never depend on the C-Suite database: no CCG page, route or CCG-only library may
// import the C-Suite database or its availability check. (services.ts is the shared composition root
// and builds the C-Suite services only when asked.)
const SRC = fileURLToPath(new URL("../../src", import.meta.url));
const C_SUITE_IMPORT = /from\s+["'](?:@\/lib\/|\.\.?\/(?:[\w-]+\/)*)(c-suite-db|c-suite-availability|c-suite-staff-action)["']/;

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    return e.isDirectory() ? files(path) : /\.(ts|tsx)$/.test(e.name) ? [path] : [];
  });
}

const rel = (path: string) => relative(SRC, path).split(sep).join("/");
const isCcg = (path: string) => {
  const r = rel(path);
  if (r.startsWith("app/(c-suite)/")) return false;
  if (r.startsWith("lib/")) return !/^lib\/(c-suite-|membership-|services\.ts$)/.test(r);
  return r.startsWith("app/") || r.startsWith("components/") || r.startsWith("content/deck");
};

describe("C-Suite isolation", () => {
  it("no CCG file imports the C-Suite database or its availability check", () => {
    const offenders = files(SRC)
      .filter(isCcg)
      .filter((f) => C_SUITE_IMPORT.test(readFileSync(f, "utf8")))
      .map(rel);
    expect(offenders).toEqual([]);
  });

  it("the check sees an import when one is there", () => {
    expect(C_SUITE_IMPORT.test(`import { cSuiteAvailability } from "@/lib/c-suite-availability";`)).toBe(true);
    expect(C_SUITE_IMPORT.test(`import { cSuiteDb } from "./c-suite-db";`)).toBe(true);
  });
});
