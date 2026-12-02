import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { CSuiteGate } from "@/components/c-suite/CSuiteGate";
import { CSuiteMenu } from "@/components/c-suite/CSuiteMenu";
import { CSuiteNavLinks } from "@/components/c-suite/CSuiteNav";
import { currentAdmin } from "@/lib/admin-auth";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";
import "@/styles/c-suite.css";

// The GG8 section's own root layout, separate from the CCG site's (app/(ccg)/layout.tsx): no CCG
// navigation, footer, logo, fonts, stylesheet or motion. Its world is the pendopo (C_SUITE_DESIGN.md).
// Moving between this and a CCG page is a full page load, as with any two root layouts.
// It reads the session to show who is signed in, so every GG8 page renders on request.
// The GitHub Pages workflow deletes the (c-suite) group before the static export.

const display = localFont({
  src: [
    { path: "../../../public/fonts/c-suite/gloock-400-latin.woff2", weight: "400", style: "normal" },
    { path: "../../../public/fonts/c-suite/gloock-400-latin-ext.woff2", weight: "400", style: "normal" },
  ],
  variable: "--font-cs-display",
  display: "swap",
});

const text = localFont({
  src: [
    { path: "../../../public/fonts/c-suite/hanken-grotesk-latin.woff2", weight: "100 900", style: "normal" },
    { path: "../../../public/fonts/c-suite/hanken-grotesk-latin-ext.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-cs-text",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: C_SUITE_NAMES.full, template: `%s | ${C_SUITE_NAMES.full}` },
};

// Marks the page live before first paint so the scroll acts take their pinned layout at once.
// Without JavaScript the class never lands and every act renders as a plain document.
const LIVE = "document.documentElement.classList.add('cs-live')";

export default async function CSuiteRootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentAdmin();

  const who = user ? (
    <form method="post" action="/c-suite/sign-out" className="cs-who">
      <span>Signed in with your CCG account as {user.name}.</span>
      <Link href="/c-suite/membership/apply">Your application</Link>
      <button type="submit" className="cs-btn-line">
        Sign out
      </button>
    </form>
  ) : (
    <p className="cs-who">
      <Link className="cs-btn-line" href="/c-suite/sign-in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cs-btn-line__ccg" src="/c-suite/ccg-mark.webp" alt="" width={22} height={24} />
        Sign in with your CCG account
      </Link>
    </p>
  );

  // The phone menu's own, shorter version, so the page never carries the same sentence twice.
  const whoMenu = user ? (
    <form method="post" action="/c-suite/sign-out" className="cs-who">
      <span>Signed in as {user.name}.</span>
      <Link href="/c-suite/membership/apply">Your application</Link>
      <button type="submit" className="cs-btn-line">
        Sign out
      </button>
    </form>
  ) : (
    <p className="cs-who">
      <Link className="cs-btn-line" href="/c-suite/sign-in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cs-btn-line__ccg" src="/c-suite/ccg-mark.webp" alt="" width={22} height={24} />
        Sign in
      </Link>
    </p>
  );

  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LIVE }} />
      </head>
      <body className="c-suite">
        <header className="cs-lintel">
          <Link href="/c-suite" className="cs-brand" aria-label={`${C_SUITE_NAMES.full}, home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="cs-brand__emblem" src="/c-suite/emblem.webp" alt="" width={98} height={66} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="cs-brand__word" src="/c-suite/wordmark.webp" alt={C_SUITE_NAMES.full} width={161} height={53} />
          </Link>
          <nav className="cs-nav" aria-label={C_SUITE_NAMES.short}>
            <CSuiteNavLinks />
          </nav>
          {who}
          <CSuiteMenu>
            <nav aria-label={`${C_SUITE_NAMES.short} menu`}>
              <CSuiteNavLinks />
            </nav>
            {whoMenu}
          </CSuiteMenu>
        </header>
        <CSuiteGate />
        <main className="cs-main">{children}</main>
        <footer className="cs-foot">
          <p>
            {C_SUITE_NAMES.full} · Business Training + Golf · CCG
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cs-foot__ccg" src="/c-suite/ccg-logo.webp" alt="CK Coaching Group" width={361} height={150} />
        </footer>
      </body>
    </html>
  );
}
