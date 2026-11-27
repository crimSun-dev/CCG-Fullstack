import type { Metadata } from "next";
import CcgRootLayout from "./(ccg)/layout";
import CcgNotFound from "./(ccg)/not-found";

// The app has two root layouts, (ccg) and (gg8), so a URL that matches no route has no layout to
// borrow. Almost all of those are mistyped CCG addresses, so this renders CCG's own 404 inside
// CCG's root layout, exactly as before the split. Unmatched addresses under /gg8 never get here:
// (gg8)/gg8/[...missing] catches them and shows the GG8 section's bare 404.

export const metadata: Metadata = { title: "Page not found | CK Coaching Group" };

export default function GlobalNotFound() {
  return (
    <CcgRootLayout>
      <CcgNotFound />
    </CcgRootLayout>
  );
}
