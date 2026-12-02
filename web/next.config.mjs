/** @type {import("next").NextConfig} */
const pages = process.env.GITHUB_PAGES === "1";

const nextConfig = {
  poweredByHeader: false,
  // Two root layouts, (ccg) and (c-suite): an unmatched URL is answered by app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  // Inlined at build time; src/lib/asset-url.ts prefixes photo and logo URLs with it.
  env: { NEXT_PUBLIC_ASSET_PREFIX: pages ? "/CCG-Fullstack" : "" },
  // GitHub project pages are static files under /CCG-Fullstack. The server app is unchanged.
  ...(pages
    ? { output: "export", basePath: "/CCG-Fullstack", images: { unoptimized: true } }
    : {
        output: "standalone",
        // The section moved from /gg8 to /c-suite. 308 keeps the query and the method, so a cached
        // form that posts to the old address still reaches its handler. A static export cannot redirect.
        redirects: async () => [{ source: "/gg8/:path*", destination: "/c-suite/:path*", permanent: true }],
      }),
};

export default nextConfig;
