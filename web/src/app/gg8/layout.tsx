import type { Metadata } from "next";

// The members-only section. Any signed-in CCG account may enter (src/lib/gg8-access.ts).
// The gate is on each page, never here: a layout does not know which child is rendering, so a
// redirect from it would lose the return page (/gg8/contact would come back to /gg8), and it does
// not re-run on client navigation. tests/unit/gg8-gate-coverage.test.ts fails if a page forgets.
// Pages read the session cookie, so everything here is dynamic: no "use cache", no generateStaticParams.
// The GitHub Pages workflow deletes this folder before the static export.

// Never indexed. The GG8 title and description come from each page's generateMetadata, and only
// for a signed-in account, so a signed-out redirect carries no GG8 text.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Gg8Layout({ children }: { children: React.ReactNode }) {
  return children;
}
