/** @type {import("next").NextConfig} */
const pages = process.env.GITHUB_PAGES === "1";

const nextConfig = {
  poweredByHeader: false,
  // Two root layouts, (ccg) and (gg8): an unmatched URL is answered by app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  // Inlined at build time; src/lib/asset-url.ts prefixes photo and logo URLs with it.
  env: { NEXT_PUBLIC_ASSET_PREFIX: pages ? "/CCG-Fullstack" : "" },
  // GitHub project pages are static files under /CCG-Fullstack. The server app is unchanged.
  ...(pages
    ? { output: "export", basePath: "/CCG-Fullstack", images: { unoptimized: true } }
    : { output: "standalone" }),
};

export default nextConfig;
