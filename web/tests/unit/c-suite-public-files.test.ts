import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// The section shows no logo (design D8). Its public folder holds only what its pages may show, so a
// crest, emblem, wordmark, lockup, poster or icon cannot come back as a file.

const WEB = fileURLToPath(new URL("../..", import.meta.url));
const PUBLIC = join(WEB, "public", "c-suite");
const ROUTE = join(WEB, "src", "app", "(c-suite)");

const DIRS = new Set(["courses"]); // the Jakarta course atlas plates
// The generated deck images, until task 4.5 replaces the last of them with event photographs.
const INTERIM = /^(arrive|cards|carts|connect|gate|invite|kit|learn|play)-(800|1600)\.webp(\.json)?$/;
const LOGO_LIKE = /crest|emblem|wordmark|lockup|logo|mark|poster|icon|favicon|\.glb$/i;

describe("public/c-suite", () => {
  it("holds only the course plates and the interim deck images", () => {
    const unexpected = readdirSync(PUBLIC, { withFileTypes: true })
      .filter((e) => (e.isDirectory() ? !DIRS.has(e.name) : !INTERIM.test(e.name)))
      .map((e) => e.name);
    expect(unexpected).toEqual([]);
  });

  it("has no logo-like file anywhere, the course plates included", () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [e.name]));
    expect(walk(PUBLIC).filter((n) => LOGO_LIKE.test(n))).toEqual([]);
  });

  it("declares no tab icon file in the section's routes", () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [e.name]));
    expect(walk(ROUTE).filter((n) => /^(icon|apple-icon|favicon)\./.test(n))).toEqual([]);
    expect(existsSync(join(WEB, "src", "components", "c-suite", "CrestStage.tsx"))).toBe(false);
  });
});
