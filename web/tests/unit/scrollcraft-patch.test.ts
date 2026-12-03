import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// motion-stability, D-02: the vendored scrollcraft engine is patched so a mount can be undone
// (public/vendor/SCROLLCRAFT_PATCHES.md). A re-vendored copy without the patch would bring back the
// leak, where every return to Home stacks another set of window listeners and frame loops.

const engine = readFileSync(path.resolve(__dirname, "../../public/vendor/scrollcraft.js"), "utf8");

/** The source of mount(): from its declaration to the global it is published on. */
const mountSource = (src: string) => src.slice(src.indexOf("function mount("), src.indexOf("global.ScrollCraft = {"));

export function patchProblems(src: string): string[] {
  const body = mountSource(src);
  const problems: string[] = [];
  if (!/CCG PATCH/.test(src)) problems.push("no CCG PATCH markers");
  if (!/api\.destroy\s*=\s*function/.test(body)) problems.push("mount() returns no destroy()");
  // Every window listener inside mount() must go through listen(), the recorder destroy() undoes.
  // (Element listeners such as `V.el.addEventListener` go away with their element and are not counted.)
  const bare = body
    .split("\n")
    .filter((l) => /(^|[^.\w])addEventListener\(/.test(l) && !/^\s*addEventListener\(type, fn, options\);/.test(l));
  if (bare.length) problems.push(`window listeners outside listen(): ${bare.map((l) => l.trim()).join(" | ")}`);
  if (!/if \(!alive\) return; \/\/ CCG PATCH[\s\S]*?\/\/ Deadband/.test(body)) problems.push("the seek loop does not stop when destroyed");
  if (!/function pointerTick\(\) \{\s*if \(!alive\) return;/.test(body)) problems.push("the pointer loop does not stop when destroyed");
  if (/\n\s*requestAnimationFrame\(tick\);\s*\n\s*document\.documentElement\.classList\.add\('sc-ready'\)/.test(body)) problems.push("the seek loop starts on pages with no clips");
  return problems;
}

describe("the vendored scrollcraft engine keeps its teardown patch", () => {
  it("can undo every listener and loop a mount starts", () => {
    expect(patchProblems(engine)).toEqual([]);
  });

  it("reports an unpatched copy", () => {
    const unpatched = engine
      .replace(/listen\('([a-z]+)', /g, "addEventListener('$1', ")
      .replace(/api\.destroy = function/, "api.gone = function")
      .replace(/if \(playheads\.length\) requestAnimationFrame\(tick\);/, "requestAnimationFrame(tick);");
    expect(patchProblems(unpatched).length).toBeGreaterThanOrEqual(3);
  });
});
