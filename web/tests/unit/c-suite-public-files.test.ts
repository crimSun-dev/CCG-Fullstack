import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// The section shows no logo of its own (design D8). Its public folder holds only what its pages may
// show, so a crest, emblem, wordmark, lockup, poster or icon cannot come back as a file. The one mark
// is CCG's, on the "Sign in with your CCG account" button (owner, 3 Dec 2026). Its photographs are
// the registry's golf frames under public/photos.

const WEB = fileURLToPath(new URL("../..", import.meta.url));
const PUBLIC = join(WEB, "public", "c-suite");
const ROUTE = join(WEB, "src", "app", "(c-suite)");

const DIRS = new Set(["courses"]); // the Jakarta course atlas plates
// The one generated image the owner kept: the gate in the home page's first screen.
const GATE = /^gate-(800|1600)\.webp(\.json)?$/;
const CCG_MARK = /^ccg-mark\.webp(\.json)?$/;
const LOGO_LIKE = /crest|emblem|wordmark|lockup|logo|mark|poster|icon|favicon|\.glb$/i;

describe("public/c-suite", () => {
  it("holds only the course plates, the gate image and CCG's mark", () => {
    const unexpected = readdirSync(PUBLIC, { withFileTypes: true })
      .filter((e) => (e.isDirectory() ? !DIRS.has(e.name) : !GATE.test(e.name) && !CCG_MARK.test(e.name)))
      .map((e) => e.name);
    expect(unexpected).toEqual([]);
  });

  it("has no logo-like file anywhere but CCG's mark, the course plates included", () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [e.name]));
    expect(walk(PUBLIC).filter((n) => LOGO_LIKE.test(n) && !CCG_MARK.test(n))).toEqual([]);
  });

  it("declares no tab icon file in the section's routes", () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [e.name]));
    expect(walk(ROUTE).filter((n) => /^(icon|apple-icon|favicon)\./.test(n))).toEqual([]);
    expect(existsSync(join(WEB, "src", "components", "c-suite", "CrestStage.tsx"))).toBe(false);
  });
});
