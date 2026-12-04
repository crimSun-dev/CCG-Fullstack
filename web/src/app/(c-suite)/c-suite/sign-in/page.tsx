import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import { C_SUITE_HOME_AFTER_SIGN_IN } from "@/lib/c-suite-access";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";
import { Shot } from "@/components/c-suite/media";
import { tooManyAttempts } from "@/lib/login-page";
import { RETURN_PAGES, safeNext } from "@/lib/return-to";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ next?: string; error?: string; wait?: string }> };

// The wait from the query, as a whole number of minutes from 1 to 60; anything else reads as 15.
function waitFrom(raw: string | undefined): number {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= 60 ? n : 15;
}

// The C-Suite section's sign-in page. C-Suite has no accounts of its own: members sign in with their CCG
// account, and the form posts to /c-suite/session, which uses the CCG session service. Creating an
// account, resetting a password and Google sign-in are CCG's own pages; each comes back to the
// requested return page (the enquiry form or the membership application), else the application.
export default async function CSuiteSignInPage({ searchParams }: Props) {
  const params = await searchParams;
  const next = safeNext(params.next);
  if (await currentAdmin()) redirect(next ?? C_SUITE_HOME_AFTER_SIGN_IN);

  // Where CCG's own pages return to: the requested page, else the application.
  const back = next ?? RETURN_PAGES[0];

  return (
    <div className="cs-operate cs-signin">
      <div className="cs-signin__gate">
        <Shot id="s0147" className="cs-signin__photo cs-dissolve" sizes="(max-width: 960px) 100vw, 50vw" priority decorative />
      </div>

      <div className="cs-panel">
        <h1>Sign in with your CCG account</h1>
        <p className="cs-panel__meta">
          {C_SUITE_NAMES.full} uses your CCG account. There is no separate {C_SUITE_NAMES.short} password: sign in with the
          email and password of your CCG account, or create one.
        </p>
        {next && (
          <p className="cs-panel__meta">
            After signing in you&apos;ll return to {next === "/c-suite/contact" ? "the enquiry form" : "your application"}.
          </p>
        )}
        {params.error === "signin" && <p role="alert">Email or password is incorrect.</p>}
        {params.error === "too_many" && <p role="alert">{tooManyAttempts(waitFrom(params.wait))}</p>}

        <form method="post" action="/c-suite/session" className="cs-form">
          {next && <input type="hidden" name="next" value={next} />}
          <label className="cs-field">
            Email <input name="email" type="email" required autoComplete="username" />
          </label>
          <label className="cs-field">
            Password <input name="password" type="password" required autoComplete="current-password" />
          </label>
          <p>
            <button type="submit" className="cs-btn">
              Sign in
            </button>
          </p>
        </form>

        <section className="cs-ways" aria-labelledby="cs-other-ways">
          <h2 id="cs-other-ways">Other ways in</h2>
          <ul>
            <li>
              No CCG account yet? <Link href={`/register?next=${back}`}>Create a CCG account</Link>
            </li>
            <li>
              <Link href={`/login/google?next=${back}`}>Continue with Google</Link> (uses a CCG account linked to Google)
            </li>
            <li>
              <Link href="/forgot-password">Forgot your password?</Link>
            </li>
          </ul>
        </section>

        <p>
          <Link className="cs-back" href="/c-suite/membership">
            Back to {C_SUITE_NAMES.membership}
          </Link>
        </p>
      </div>
    </div>
  );
}
