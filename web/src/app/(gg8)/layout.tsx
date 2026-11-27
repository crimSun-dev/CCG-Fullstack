import type { Metadata } from "next";
import Link from "next/link";
import { currentAdmin } from "@/lib/admin-auth";
import { GG8_NAMES } from "@/lib/gg8-brand";

// The GG8 section's own root layout, separate from the CCG site's (app/(ccg)/layout.tsx): no CCG
// navigation, footer, logo, fonts, stylesheet or motion. Plain semantic HTML until the design
// pass. Moving between this and a CCG page is a full page load, as with any two root layouts.
// It reads the session to show who is signed in, so every GG8 page renders on request.
// The GitHub Pages workflow deletes the (gg8) group before the static export.

export const metadata: Metadata = {
  title: { default: GG8_NAMES.full, template: `%s | ${GG8_NAMES.full}` },
};

const NAV = [
  ["/gg8", "Home"],
  ["/gg8/program", "Program"],
  ["/gg8/about", "About"],
  ["/gg8/membership", "Membership"],
] as const;

export default async function Gg8RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentAdmin();

  return (
    <html lang="en">
      <body>
        <header>
          <p>
            <Link href="/gg8">{GG8_NAMES.full}</Link>
          </p>
          <nav aria-label={GG8_NAMES.short}>
            <ul>
              {NAV.map(([href, label]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          {user ? (
            <form method="post" action="/gg8/sign-out">
              <p>
                Signed in with your CCG account as {user.name}.{" "}
                <Link href="/gg8/membership/apply">Your application</Link> <button type="submit">Sign out</button>
              </p>
            </form>
          ) : (
            <p>
              <Link href="/gg8/sign-in">Sign in with your CCG account</Link>
            </p>
          )}
        </header>
        <main>{children}</main>
        <footer>
          <p>
            {GG8_NAMES.full} · Business Training + Golf · CCG
          </p>
        </footer>
      </body>
    </html>
  );
}
