import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";
import { FORMER } from "../former-names";

// The section's one name (design D1), and the guard that keeps every former name out of the
// repository: it reads every tracked file (git ls-files), so a forgotten script, workflow or doc
// cannot hide.

const WEB = fileURLToPath(new URL("../..", import.meta.url));
const SRC = join(WEB, "src");
const REGISTRY = "lib/c-suite-brand.ts";

// Files that may name the section's former names or values, each with its reason. Paths are
// relative to the repository root.
const ALLOW: { pattern: RegExp; reason: string }[] = [
  { pattern: /^openspec\//, reason: "specs, open changes and the archive record history and this rename" },
  { pattern: /^CRIMSUN_POOL\//, reason: "planning prompts (never committed)" },
  {
    pattern: /^web\/prisma\/migrations\/(20261127000000_gg8_channel|20261128000000_rate_limit|20261203030000_c_suite_channel)\//,
    reason: "applied migrations, and the one that converts the former values; renaming breaks _prisma_migrations",
  },
  {
    pattern: /^web\/prisma-c-suite\/migrations\/(20261201000000_membership|20261202000000_lifecycle|20261203000000_no_price)\//,
    reason: "applied migrations, and the one that renames the former audit table",
  },
  { pattern: /^web\/next\.config\.mjs$/, reason: "the one redirect from the former path" },
  { pattern: /^web\/scripts\/migrate-c-suite\.mjs$/, reason: "the one warning that names the former variable (design D4)" },
  { pattern: /^web\/tests\/former-names\.ts$/, reason: "the former names, for tests that prove they are refused or absent" },
  { pattern: /^web\/tests\/unit\/c-suite-brand\.test\.ts$/, reason: "this guard, which names the folders and files it allows" },
  // Until their tasks land; each entry goes with its task.
  { pattern: /^web\/public\/c-suite\/gate-(800|1600)\.webp\.json$/, reason: "the kept gate image's provenance names the deck file it came from" },
  { pattern: /^web\/PRODUCT\.md$/, reason: "rewritten in task 5.1" },
  { pattern: /^web\/\.impeccable\/surfaces\/src-app-gg8-gg8-page-tsx\.md$/, reason: "renamed in task 5.1" },
  { pattern: /^scrollcraft\//, reason: "renamed in task 5.1" },
];

const BINARY = /\.(png|webp|avif|jpe?g|gif|ico|glb|woff2?|ttf|pdf|pptx|docx|xlsx|zip|mp4|webm|mp3|wav)$/i;

// Every tracked file, as a path from the repository root. Where this is not a git checkout (the
// NTFS build copy), the folders and files that hold the product stand in for it.
function trackedFiles(): { rel: string; abs: string }[] {
  try {
    const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: WEB, encoding: "utf8" }).trim();
    return execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 64 << 20 })
      .split("\0")
      .filter(Boolean)
      .map((rel) => ({ rel, abs: join(root, rel) }))
      .filter((f) => existsSync(f.abs));
  } catch {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = join(dir, e.name);
        return e.isDirectory() ? (e.name === "generated" ? [] : walk(p)) : [p];
      });
    const dirs = ["src", "tests", "scripts", "prisma", "prisma-c-suite", "public"].map((d) => join(WEB, d)).filter(existsSync);
    const top = ["package.json", "next.config.mjs", "playwright.config.ts", "prisma.config.ts", "prisma.c-suite.config.ts", ".env.example", "vitest.config.ts", "PRODUCT.md", "DESIGN.md"]
      .map((f) => join(WEB, f))
      .filter(existsSync);
    return [...dirs.flatMap(walk), ...top].map((abs) => ({ rel: `web/${relative(WEB, abs).split(sep).join("/")}`, abs }));
  }
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "generated" ? [] : sourceFiles(path);
    return /\.(ts|tsx|css|md|mjs|js)$/.test(entry.name) ? [path] : [];
  });
}

describe("C_SUITE_NAMES", () => {
  it("holds the one name, its short form and the membership's name", () => {
    expect(C_SUITE_NAMES).toEqual({
      full: "C-Suite Business Coaching & Golf",
      short: "C-Suite",
      membership: "C-Suite Business Coaching & Golf Membership",
    });
  });

  it("is the only file under src/ that spells the full name, apart from CCG's own tile and logo", () => {
    // The two CCG files predate the section's module and stay free of section imports.
    const ccg = new Set(["content/partner-programs.ts", "content/photos.ts"]);
    const offenders = sourceFiles(SRC)
      .map((file) => ({ rel: relative(SRC, file).split(sep).join("/"), text: readFileSync(file, "utf8") }))
      .filter(({ rel, text }) => rel !== REGISTRY && !ccg.has(rel) && text.includes(C_SUITE_NAMES.full))
      .map(({ rel }) => rel);
    expect(offenders).toEqual([]);
  });

  it("never mentions SWA under src/", () => {
    const offenders = sourceFiles(SRC).filter((file) => /\bSWA\b/.test(readFileSync(file, "utf8")));
    expect(offenders.map((f) => relative(SRC, f))).toEqual([]);
  });
});

describe("no former name anywhere in the repository", () => {
  const files = trackedFiles();

  it("reads the repository", () => {
    expect(files.length).toBeGreaterThan(100);
    expect(files.some((f) => f.rel === "web/src/lib/c-suite-brand.ts")).toBe(true);
  });

  it("finds a former name in no tracked file's path or text outside the allowlist", () => {
    const offenders: string[] = [];
    for (const { rel, abs } of files) {
      if (ALLOW.some((a) => a.pattern.test(rel))) continue;
      if (FORMER.pattern.test(rel)) {
        offenders.push(`${rel} (path)`);
        continue;
      }
      if (BINARY.test(rel)) continue;
      const text = readFileSync(abs, "utf8");
      if (text.includes("\0")) continue;
      const line = text.split("\n").findIndex((l) => FORMER.pattern.test(l));
      if (line >= 0) offenders.push(`${rel}:${line + 1}`);
    }
    expect(offenders).toEqual([]);
  });

  it("gives every allowlist entry a reason", () => {
    for (const a of ALLOW) expect(a.reason.length, String(a.pattern)).toBeGreaterThan(10);
  });
});
