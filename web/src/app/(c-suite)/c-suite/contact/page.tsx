import type { Metadata } from "next";
import Link from "next/link";
import { C_SUITE_INTERESTS } from "@/content/c-suite-enquiry-copy";
import { requireCSuiteMember } from "@/lib/c-suite-access";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

export const metadata: Metadata = { title: "Contact", robots: { index: false, follow: false } };

// Outcomes carried back from a plain form post (?enquiry=). Fixed strings, never query text.
const OUTCOMES: Record<string, { role: "status" | "alert"; text: string }> = {
  sent: { role: "status", text: "Thank you. Your enquiry is in. We will reply within one business day." },
  INVALID: { role: "alert", text: "Please check your choice of interest and your message length." },
  NO_CONSENT: { role: "alert", text: "Please tick the consent box so we can store your enquiry." },
  RATE_LIMITED: { role: "alert", text: "Too many attempts from this connection. Please try again in a few minutes." },
};

type Props = { searchParams: Promise<{ enquiry?: string }> };

// The members-only enquiry form. It posts to /c-suite/enquiries, which checks the session again. The
// sender is the signed-in account, shown as text; the handler takes the name and email from the
// session, not the form. Enquiries go to CCG's lead table (channel C-Suite), so this page works
// whether or not the section's own database is set up. A plain HTML form; no JavaScript needed.
export default async function CSuiteContactPage({ searchParams }: Props) {
  const account = await requireCSuiteMember("/c-suite/contact");
  const { enquiry } = await searchParams;
  const outcome = enquiry ? OUTCOMES[enquiry] : undefined;

  return (
    <div className="cs-operate">
      <div className="cs-panel">
        <h1>Contact {C_SUITE_NAMES.short}</h1>
        <p className="cs-panel__meta">
          Sending as {account.name} ({account.email})
        </p>
        {outcome && <p role={outcome.role}>{outcome.text}</p>}
        {enquiry !== "sent" && (
          <form method="post" action="/c-suite/enquiries" className="cs-form">
            <p>
              <label className="cs-field">
                Interested in{" "}
                <select name="interest" defaultValue="c-suite-general">
                  {C_SUITE_INTERESTS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </p>
            <p>
              <label className="cs-field">
                Phone (optional) <input name="phone" type="tel" maxLength={40} autoComplete="tel" />
              </label>
            </p>
            <p>
              <label className="cs-field">
                Organization (optional) <input name="organization" maxLength={200} autoComplete="organization" />
              </label>
            </p>
            <p>
              <label className="cs-field">
                Message (optional) <textarea name="message" maxLength={2000} rows={5} />
              </label>
            </p>
            {/* Honeypot: hidden from people, filled by naive bots. */}
            <p hidden aria-hidden="true">
              <label>
                Company website <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
              </label>
            </p>
            <p>
              <label className="cs-check">
                <input name="consent" type="checkbox" value="true" required />{" "}
                <span>I agree that {C_SUITE_NAMES.short} may store these details to reply to my enquiry.</span>
              </label>
            </p>
            <p>
              <button type="submit" className="cs-btn">
                Send enquiry
              </button>
            </p>
          </form>
        )}
        <p>
          <Link className="cs-back" href="/c-suite">
            Back to {C_SUITE_NAMES.short}
          </Link>
        </p>
      </div>
    </div>
  );
}
