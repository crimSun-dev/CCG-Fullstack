import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import { assetUrl } from "@/lib/asset-url";

const WEB = fileURLToPath(new URL("../..", import.meta.url));

// The files .github/workflows/pages.yml rewrites in place. Its "/brand/ swap already prefixes them.
const REWRITTEN = [
  "src/styles/site.css",
  "src/components/LogoMark.tsx",
  "src/components/home/ScrollStage.tsx",
  "src/app/(ccg)/layout.tsx",
  "src/app/(ccg)/coach/page.tsx",
];

async function configWith(pages: string | undefined) {
  vi.resetModules();
  if (pages === undefined) delete process.env.GITHUB_PAGES;
  else process.env.GITHUB_PAGES = pages;
  const url = `${new URL("../../next.config.mjs", import.meta.url).href}?pages=${pages ?? "unset"}`;
  return (await import(/* @vite-ignore */ url)).default as { env: Record<string, string>; basePath?: string };
}

describe("assetUrl", () => {
  const saved = process.env.GITHUB_PAGES;
  afterEach(() => {
    if (saved === undefined) delete process.env.GITHUB_PAGES;
    else process.env.GITHUB_PAGES = saved;
  });

  it("leaves paths alone on the server build", () => {
    expect(assetUrl("/photos/c0033-640.webp", "")).toBe("/photos/c0033-640.webp");
  });

  it("prefixes paths on the Pages build", () => {
    expect(assetUrl("/photos/c0033-640.webp", "/CCG-Fullstack")).toBe("/CCG-Fullstack/photos/c0033-640.webp");
    expect(assetUrl("/brand/ck-song.jpg", "/CCG-Fullstack")).toBe("/CCG-Fullstack/brand/ck-song.jpg");
  });

  it("refuses a relative path", () => {
    expect(() => assetUrl("photos/x.webp", "")).toThrow();
  });

  it("gets its prefix from next.config.mjs: empty on Hostinger, the base path on Pages", async () => {
    const server = await configWith(undefined);
    expect(server.env.NEXT_PUBLIC_ASSET_PREFIX).toBe("");
    const pages = await configWith("1");
    expect(pages.env.NEXT_PUBLIC_ASSET_PREFIX).toBe("/CCG-Fullstack");
    expect(pages.env.NEXT_PUBLIC_ASSET_PREFIX).toBe(pages.basePath);
  });

  it("is never called from a file the Pages workflow rewrites", () => {
    // The workflow sits at the repository root, which the NTFS working copy does not carry.
    const workflowPath = `${WEB}/../.github/workflows/pages.yml`;
    const workflow = existsSync(workflowPath) ? readFileSync(workflowPath, "utf8") : null;
    for (const file of REWRITTEN) {
      if (workflow) expect(workflow, `pages.yml no longer rewrites ${file}; update this list`).toContain(file);
      expect(readFileSync(`${WEB}/${file}`, "utf8"), file).not.toContain("assetUrl(");
    }
  });
});
