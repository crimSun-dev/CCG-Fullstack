import type { Metadata } from "next";
import CcgRootLayout from "./(ccg)/layout";
import CcgNotFound from "./(ccg)/not-found";

// The app has two root layouts, (ccg) and (c-suite), so a URL that matches no route has no layout to
// borrow. Almost all of those are mistyped CCG addresses, so this renders CCG's own 404 inside
// CCG's root layout, exactly as before the split. Unmatched addresses under /c-suite never get here:
// (c-suite)/c-suite/[...missing] catches them and shows the C-Suite section's bare 404.

export const metadata: Metadata = { title: "Page not found | CK Coaching Group" };

export default function GlobalNotFound() {
  return (
    <CcgRootLayout>
      <CcgNotFound />
    </CcgRootLayout>
  );
}
