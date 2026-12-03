import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// motion-stability, design decision 4: photographs and full-screen layers move only by transform and
// opacity, the properties a browser can animate without repainting or relaying out. This lint fails
// the build when a stylesheet animates or transitions anything else, or feeds a value that changes every
// frame (the C-Suite's scroll progress --p, the hero's --field-size) into a layout property. It is the
// rule behind 2566cae ("the opening is now a disc that only moves (no clip-path)") made permanent.

const STYLES = ["site.css", "scrollcraft.css", "c-suite.css"];
const dir = path.resolve(__dirname, "../../src/styles");

/** Repaint- or layout-bound when animated. */
const BANNED = /^(-webkit-)?(clip-path|filter|backdrop-filter|background-position|mask(-[a-z-]+)?|width|height|min-width|min-height|max-width|max-height|top|right|bottom|left|inset(-[a-z-]+)?|margin(-[a-z-]+)?|padding(-[a-z-]+)?)$/;
const LAYOUT = /^(width|height|min-width|min-height|max-width|max-height|top|right|bottom|left|inset(-[a-z-]+)?|margin(-[a-z-]+)?|padding(-[a-z-]+)?)$/;
/** Custom properties a script writes every frame. */
const PER_FRAME = ["--p", "--field-size", "--hero-p"];

/**
 * Small exceptions, each with its reason. Key: `file | where | property`, where `where` is the
 * selector of a transition or `@keyframes name`.
 */
const ALLOWED: Record<string, string> = {
  "site.css | .btn::before | clip-path": "button-sized hover wipe: one button's area, only while pointed at",
  "site.css | .nav-signin.nav-signin::before | clip-path": "the nav's sign-in button hover wipe: one small button, only while pointed at",
  "site.css | .operate .lab-launch__button::before | clip-path": "the staff lab button's hover wipe: one button, staff pages only",
  "site.css | .btn--primary | background-position": "button-sized hover sweep of the primary button's gradient, only while pointed at",
  "site.css | .logo-still img | filter": "the header logo's hover drop-shadow: a 40 px image, only while pointed at",
  "site.css | .site-nav ul::after | width": "the 2 px underline under the nav links, moving between links on hover",
  "site.css | .site-menu__glyph::before, .site-menu__glyph::after | top": "the phone menu button's two 2 px glyph lines folding into a cross",
  "site.css | .site-menu__glyph::before, .site-menu__glyph::after | width": "the phone menu button's two 2 px glyph lines folding into a cross",
  "c-suite.css | .cs-menu__glyph::before, .cs-menu__glyph::after | top": "the C-Suite phone menu button's 2 px glyph lines folding into a cross",
  "site.css | @keyframes ccg-light-cross | background-position": "the light band inside one partner wordmark (logo-sized, masked to the letters), once when first wholly on screen",
  "site.css | @keyframes ccg-light-answer | background-position": "the same partner-wordmark light band replayed on hover or focus of that one button",
  "c-suite.css | @keyframes cs-draw-x | clip-path": "the inner-page link index drawn in once on arrival (text, not a photograph), 760 ms",
  "c-suite.css | @keyframes cs-fill-up | clip-path": "flat colour swatches (a few small solid blocks, no image) filling as they scroll in",
  "site.css | @keyframes ccg-lights-up | filter":
    "the photo light (decision 13): measured in task 1.6 to add no paints in Chromium over a scroll through its range (373 with and without)",
};

/** Today's violations, removed one by one as each checkpoint fixes them (tasks.md 2.8, 3.12, 4.6). */
const EXPECTED_FAILURES: string[] = [
  // D-03: the ambient grid drifts by repainting.
  "site.css | @keyframes ccg-grid-drift | background-position",
  // D-13: the hero's construction drawing, ripples and dial take their size from the film every frame.
  "site.css | .hero__field | height <- per-frame value",
  "site.css | .hero__field | width <- per-frame value",
  "site.css | .hero__ripples | height <- per-frame value",
  "site.css | .hero__ripples | width <- per-frame value",
  "site.css | .hero__stage::before | width <- per-frame value",
  // D-21: the C-Suite doorway widens by changing its layout.
  "c-suite.css | .cs-hero__opening | left <- per-frame value",
  "c-suite.css | .cs-hero__opening | right <- per-frame value",
  "c-suite.css | .cs-hero__plate | inset <- per-frame value",
  // D-23: photographs (and the phone menu) revealed by clip-path.
  "c-suite.css | .cs-live [data-wipe] .cs-listing | clip-path",
  "c-suite.css | @keyframes cs-curtain-down | clip-path",
  "c-suite.css | @keyframes cs-curtain-up | clip-path",
  "c-suite.css | @keyframes cs-grow | clip-path",
  "c-suite.css | @keyframes cs-part | clip-path",
  "c-suite.css | @keyframes cs-part | filter",
  // D-24: blur and brightness animated on titles, photographs and the door leaves.
  "c-suite.css | @keyframes cs-arrive-title | filter",
  "c-suite.css | @keyframes cs-light-in | filter",
  "c-suite.css | @keyframes cs-leaf-l-open | filter",
  "c-suite.css | @keyframes cs-leaf-l-shut | filter",
  "c-suite.css | @keyframes cs-leaf-r-open | filter",
  "c-suite.css | @keyframes cs-leaf-r-shut | filter",
];

type Decl = { file: string; where: string; keyframes: string | null; prop: string; value: string };

/** Walks a stylesheet into declarations with their enclosing selector and @keyframes, if any. */
export function declarations(file: string, css: string): Decl[] {
  const out: Decl[] = [];
  const stack: string[] = [];
  let buf = "";
  let quote: string | null = null;
  const flush = () => {
    const text = buf.trim();
    buf = "";
    const i = text.indexOf(":");
    if (i <= 0 || !stack.length) return;
    const prop = text.slice(0, i).trim().toLowerCase();
    if (!/^-{0,2}[a-z][a-z0-9-]*$/i.test(prop)) return;
    const kf = [...stack].reverse().find((h) => h.startsWith("@keyframes"));
    const where = kf ?? [...stack].reverse().find((h) => !h.startsWith("@")) ?? stack[stack.length - 1];
    out.push({ file, where: where.replace(/\s+/g, " "), keyframes: kf ? kf.replace(/^@keyframes\s+/, "") : null, prop, value: text.slice(i + 1).trim() });
  };
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const ch of src) {
    if (quote) {
      buf += ch;
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
    } else if (ch === "{") {
      stack.push(buf.trim().replace(/\s+/g, " "));
      buf = "";
    } else if (ch === "}") {
      flush();
      stack.pop();
    } else if (ch === ";") flush();
    else buf += ch;
  }
  return out;
}

/** The properties a `transition` or `transition-property` value names (commas inside functions kept). */
function transitioned(value: string): string[] {
  const items: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of value) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      items.push(cur);
      cur = "";
    } else cur += ch;
  }
  items.push(cur);
  return items.map((s) => s.trim().split(/\s+/)[0].toLowerCase()).filter(Boolean);
}

export function violations(decls: Decl[]): string[] {
  const out = new Set<string>();
  // Custom properties computed from a per-frame one change every frame too.
  const perFrame = new Set(PER_FRAME);
  for (let grew = true; grew; ) {
    grew = false;
    for (const d of decls) {
      if (d.prop.startsWith("--") && !perFrame.has(d.prop) && [...perFrame].some((v) => d.value.includes(`var(${v})`) || d.value.includes(`var(${v},`))) {
        perFrame.add(d.prop);
        grew = true;
      }
    }
  }
  for (const d of decls) {
    if (d.keyframes && BANNED.test(d.prop)) out.add(`${d.file} | ${d.where} | ${d.prop}`);
    if (!d.keyframes && (d.prop === "transition" || d.prop === "transition-property")) {
      for (const p of transitioned(d.value)) if (p === "all" || BANNED.test(p)) out.add(`${d.file} | ${d.where} | ${p}`);
    }
    if (LAYOUT.test(d.prop) && [...perFrame].some((v) => d.value.includes(`var(${v})`) || d.value.includes(`var(${v},`))) {
      out.add(`${d.file} | ${d.where} | ${d.prop} <- per-frame value`);
    }
  }
  return [...out].sort();
}

const all = () => STYLES.flatMap((f) => declarations(f, readFileSync(path.join(dir, f), "utf8")));

describe("motion lint (motion-stability, design decision 4)", () => {
  it("animates and transitions only compositor properties, and feeds no per-frame value into layout", () => {
    const found = violations(all()).filter((v) => !(v.replace(/ <- per-frame value$/, "") in ALLOWED) && !(v in ALLOWED));
    expect(found.filter((v) => !EXPECTED_FAILURES.includes(v)), "new motion that repaints or relayouts").toEqual([]);
    expect(EXPECTED_FAILURES.filter((v) => !found.includes(v)), "fixed: remove these from EXPECTED_FAILURES").toEqual([]);
  });

  it("gives every exception a reason", () => {
    for (const [key, reason] of Object.entries(ALLOWED)) expect(reason.length, key).toBeGreaterThan(20);
  });

  it("catches a clip-path animation, a filter transition and a per-frame value in layout", () => {
    const css = `@keyframes x { to { clip-path: inset(0); } } .a { transition: opacity 1s, filter 2s cubic-bezier(0.1, 0.2, 0.3, 1); } .b { --q: calc(var(--p) * 2); left: var(--q); } .c { background: url("data:a;b{c}"); transform: scale(var(--p)); }`;
    expect(violations(declarations("t.css", css))).toEqual(["t.css | .a | filter", "t.css | .b | left <- per-frame value", "t.css | @keyframes x | clip-path"]);
  });
});
