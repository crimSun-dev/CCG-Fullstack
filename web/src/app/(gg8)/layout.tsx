import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { Gg8NavLinks } from "@/components/gg8/Gg8Nav";
import { currentAdmin } from "@/lib/admin-auth";
import { GG8_NAMES } from "@/lib/gg8-brand";
import "@/styles/gg8.css";

// The GG8 section's own root layout, separate from the CCG site's (app/(ccg)/layout.tsx): no CCG
// navigation, footer, logo, fonts, stylesheet or motion. Its world is the pendopo (GG8_DESIGN.md).
// Moving between this and a CCG page is a full page load, as with any two root layouts.
// It reads the session to show who is signed in, so every GG8 page renders on request.
// The GitHub Pages workflow deletes the (gg8) group before the static export.

const display = localFont({
  src: [
    { path: "../../../public/fonts/gg8/gloock-400-latin.woff2", weight: "400", style: "normal" },
    { path: "../../../public/fonts/gg8/gloock-400-latin-ext.woff2", weight: "400", style: "normal" },
  ],
  variable: "--font-gg8-display",
  display: "swap",
});

const text = localFont({
  src: [
    { path: "../../../public/fonts/gg8/hanken-grotesk-latin.woff2", weight: "100 900", style: "normal" },
    { path: "../../../public/fonts/gg8/hanken-grotesk-latin-ext.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-gg8-text",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: GG8_NAMES.full, template: `%s | ${GG8_NAMES.full}` },
};

// Marks the page live before first paint so the scroll acts take their pinned layout at once.
// Without JavaScript the class never lands and every act renders as a plain document.
const LIVE = "document.documentElement.classList.add('gg8-live')";

export default async function Gg8RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentAdmin();

  const who = user ? (
    <form method="post" action="/gg8/sign-out" className="gg8-who">
      <span>Signed in with your CCG account as {user.name}.</span>
      <Link href="/gg8/membership/apply">Your application</Link>
      <button type="submit" className="gg8-btn-line">
        Sign out
      </button>
    </form>
  ) : (
    <p className="gg8-who">
      <Link className="gg8-btn-line" href="/gg8/sign-in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="gg8-btn-line__ccg" src="/gg8/ccg-mark.webp" alt="" width={22} height={24} />
        Sign in with your CCG account
      </Link>
    </p>
  );

  // The phone menu's own, shorter version, so the page never carries the same sentence twice.
  const whoMenu = user ? (
    <form method="post" action="/gg8/sign-out" className="gg8-who">
      <span>Signed in as {user.name}.</span>
      <Link href="/gg8/membership/apply">Your application</Link>
      <button type="submit" className="gg8-btn-line">
        Sign out
      </button>
    </form>
  ) : (
    <p className="gg8-who">
      <Link className="gg8-btn-line" href="/gg8/sign-in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="gg8-btn-line__ccg" src="/gg8/ccg-mark.webp" alt="" width={22} height={24} />
        Sign in
      </Link>
    </p>
  );

  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LIVE }} />
      </head>
      <body className="gg8">
        <header className="gg8-lintel">
          <Link href="/gg8" className="gg8-brand" aria-label={`${GG8_NAMES.full}, home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="gg8-brand__emblem" src="/gg8/emblem.webp" alt="" width={98} height={66} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="gg8-brand__word" src="/gg8/wordmark.webp" alt={GG8_NAMES.full} width={161} height={53} />
          </Link>
          <nav className="gg8-nav" aria-label={GG8_NAMES.short}>
            <Gg8NavLinks />
          </nav>
          {who}
          <details className="gg8-menu">
            <summary>Menu</summary>
            <div className="gg8-menu__panel">
              <nav aria-label={`${GG8_NAMES.short} menu`}>
                <Gg8NavLinks />
              </nav>
              {whoMenu}
            </div>
          </details>
        </header>
        <main className="gg8-main">{children}</main>
        <footer className="gg8-foot">
          <p>
            {GG8_NAMES.full} · Business Training + Golf · CCG
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="gg8-foot__ccg" src="/gg8/ccg-logo.webp" alt="CK Coaching Group" width={361} height={150} />
        </footer>
      </body>
    </html>
  );
}
