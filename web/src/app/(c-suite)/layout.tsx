import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { CSuiteGate } from "@/components/c-suite/CSuiteGate";
import { CSuiteMenu } from "@/components/c-suite/CSuiteMenu";
import { CSuiteNavLinks } from "@/components/c-suite/CSuiteNav";
import { currentAdmin } from "@/lib/admin-auth";
import { ARRIVAL_SCRIPT } from "@/lib/c-suite-arrival";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";
import "@/styles/c-suite.css";

// The C-Suite section's own root layout, separate from the CCG site's (app/(ccg)/layout.tsx): no CCG
// navigation, footer, logo, fonts, stylesheet or motion. Its world is the pendopo (DESIGN.md, the C-Suite sections).
// Moving between this and a CCG page is a full page load, as with any two root layouts.
// It reads the session to show who is signed in, so every C-Suite page renders on request.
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
  // No logo, so no tab icon (design D8). An empty one stops browsers asking for a missing /favicon.ico.
  icons: { icon: "data:," },
};

// Marks the page live before first paint so the scroll acts take their pinned layout at once.
// Without JavaScript the class never lands and every act renders as a plain document.
const LIVE = "document.documentElement.classList.add('cs-live')";
// Then, if the visitor has just pressed CCG's C-Suite button, the passage is shut before first paint
// and CSuiteGate opens them once the page has painted (lib/c-suite-arrival.ts).
const HEAD = `${LIVE};${ARRIVAL_SCRIPT}`;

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
        {/* CCG's own mark: the account is a CCG account (owner, 3 Dec 2026). */}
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
        {/* CCG's own mark: the account is a CCG account (owner, 3 Dec 2026). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cs-btn-line__ccg" src="/c-suite/ccg-mark.webp" alt="" width={22} height={24} />
        Sign in
      </Link>
    </p>
  );

  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD }} />
      </head>
      <body className="c-suite">
        <header className="cs-lintel">
          <Link href="/c-suite" className="cs-brand" aria-label={`${C_SUITE_NAMES.full}, home`}>
            <span className="cs-brand__name">{C_SUITE_NAMES.full}</span>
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
            {C_SUITE_NAMES.full} · CCG
          </p>
          {/* Members only: a signed-out visitor is sent to sign in and comes back to the form. */}
          <p>
            <Link href="/c-suite/contact">Contact {C_SUITE_NAMES.short}</Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
