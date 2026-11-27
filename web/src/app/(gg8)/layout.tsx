import type { Metadata } from "next";
import { GG8_NAMES } from "@/lib/gg8-brand";

// The GG8 section's own root layout, separate from the CCG site's (app/(ccg)/layout.tsx): no CCG
// navigation, footer, logo, fonts, stylesheet or motion. Plain semantic HTML until the design
// pass. Moving between this and a CCG page is a full page load, as with any two root layouts.
// The GitHub Pages workflow deletes the (gg8) group before the static export.

export const metadata: Metadata = {
  title: { default: GG8_NAMES.full, template: `%s | ${GG8_NAMES.full}` },
};

export default function Gg8RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
