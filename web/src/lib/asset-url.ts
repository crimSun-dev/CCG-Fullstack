// Every photograph and partner logo URL passes through here. A plain <img src> is not prefixed by
// basePath (only <Link> and next/image are), so the GitHub Pages copy, which is served under
// /CCG-Fullstack, needs the prefix added by hand. next.config.mjs sets NEXT_PUBLIC_ASSET_PREFIX
// through its `env` key, so the value is inlined at build time for server and client code alike.
//
// Never call this from the five files .github/workflows/pages.yml rewrites (site.css, LogoMark.tsx,
// ScrollStage.tsx, (ccg)/layout.tsx, coach/page.tsx): their "/brand/ literals are prefixed by that
// step already, and would be prefixed twice. tests/unit/asset-url.test.ts checks it.

export function assetUrl(path: string, prefix: string = process.env.NEXT_PUBLIC_ASSET_PREFIX ?? ""): string {
  if (!path.startsWith("/")) throw new Error(`assetUrl needs a root-relative path, got "${path}"`);
  return `${prefix}${path}`;
}
