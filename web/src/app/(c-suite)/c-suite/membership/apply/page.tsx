import type { Metadata } from "next";
import { C_SUITE_MEMBERSHIP, C_SUITE_PLAN, POSITIONS } from "@/content/c-suite-membership-copy";
import { requireCSuiteMember } from "@/lib/c-suite-access";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";
import { longDate, type AccountView } from "@/lib/membership-lifecycle";
import { cSuiteServices } from "@/lib/services";

export const metadata: Metadata = { title: "Apply", robots: { index: false, follow: false } };

// Outcomes carried back from a plain form post (?application=). Fixed strings, never query text.
const OUTCOMES: Record<string, { role: "status" | "alert"; text: string }> = {
  sent: { role: "status", text: "Thank you. Your application is in. We will contact you to arrange payment." },
  withdrawn: { role: "status", text: "Your application is withdrawn. You can apply again at any time." },
  INVALID: { role: "alert", text: "Please choose your position and give your company and phone number." },
  NO_CONSENT: { role: "alert", text: "Please tick the consent box so we can store your application." },
  RATE_LIMITED: { role: "alert", text: "Too many attempts. Please try again in a few minutes." },
  ALREADY_APPLIED: { role: "alert", text: "Your application is already with us." },
  ALREADY_MEMBER: { role: "alert", text: "You already hold a membership." },
  NOTHING_TO_WITHDRAW: { role: "alert", text: "There is no open application to withdraw." },
  NOT_OPEN: { role: "alert", text: "Applications are not open right now. Please try again later." },
};

type Props = { searchParams: Promise<{ application?: string }> };

// What the signed-in account sees: the form, its open application (with a withdraw button), or
// its membership's state. All plain HTML forms; no JavaScript needed.
export default async function CSuiteApplyPage({ searchParams }: Props) {
  const account = await requireCSuiteMember("/c-suite/membership/apply");
  const { application } = await searchParams;
  const outcome = application ? OUTCOMES[application] : undefined;
  const cSuite = await cSuiteServices();
  let view: AccountView | null = null;
  if (cSuite.status === "OPEN") {
    try {
      view = await cSuite.lifecycle.accountView(account.id);
    } catch {
      view = null; // the GG8 database went away after the check: show "not open right now"
    }
  }

  return (
    <div className="cs-operate">
      <div className="cs-panel">
        <h1>Apply: {C_SUITE_NAMES.membership}</h1>
        <p className="cs-panel__price">
          <strong>{C_SUITE_PLAN.priceLabel}</strong>
        </p>
        <p className="cs-panel__meta">
          Applying as {account.name} ({account.email})
        </p>
        {outcome && <p role={outcome.role}>{outcome.text}</p>}
        <AccountState view={view} />
      </div>
    </div>
  );
}

function AccountState({ view }: { view: AccountView | null }) {
  if (!view) return <p role="status">Applications are not open right now. Please try again later.</p>;

  if (view.kind === "SUBMITTED") {
    return (
      <section className="cs-ticket cs-ticket--gold" aria-labelledby="cs-your-application">
        <h2 id="cs-your-application">Your application</h2>
        <p>
          Your application is already with {C_SUITE_NAMES.short}, since {longDate(view.submittedOn)}. We will contact you
          to arrange payment.
        </p>
        <form method="post" action="/c-suite/membership/withdraw">
          <p>
            <button type="submit" className="cs-btn cs-btn--quiet">
              Withdraw my application
            </button>
          </p>
        </form>
      </section>
    );
  }

  if (view.kind === "MEMBER") {
    return (
      <section
        className={`cs-ticket ${view.state === "ACTIVE" ? "cs-ticket--jade" : view.state === "LAPSED" ? "cs-ticket--silver" : "cs-ticket--gold"}`}
        aria-labelledby="cs-your-membership"
      >
        <h2 id="cs-your-membership">Your membership</h2>
        {view.state === "PENDING_PAYMENT" && (
          <p>Your application is accepted. We will contact you to arrange payment.</p>
        )}
        {view.state === "ACTIVE" && view.paidThrough && (
          <p>You are a member, paid through {longDate(view.paidThrough)}.</p>
        )}
        {view.state === "LAPSED" && view.paidThrough && (
          <p>Your membership was paid through {longDate(view.paidThrough)}, which has passed. We will contact you.</p>
        )}
      </section>
    );
  }

  return (
    <form method="post" action="/c-suite/membership/applications" className="cs-form">
      <p>
        <label className="cs-field">
          Position{" "}
          <select name="position" required defaultValue="">
            <option value="" disabled>
              Choose one
            </option>
            {POSITIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </p>
      <p>
        <label className="cs-field">
          Company <input name="company" required maxLength={200} autoComplete="organization" />
        </label>
      </p>
      <p>
        <label className="cs-field">
          Phone <input name="phone" type="tel" required maxLength={40} autoComplete="tel" />
        </label>
      </p>
      <p>
        <label className="cs-field">
          Message (optional) <textarea name="message" maxLength={2000} rows={4} />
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
          <input name="consent" type="checkbox" value="true" required /> <span>I agree that {C_SUITE_NAMES.short} may store
          these details to review my application and contact me.</span>
        </label>
      </p>
      <p className="cs-panel__meta">{C_SUITE_MEMBERSHIP.payment}</p>
      <p>
        <button type="submit" className="cs-btn">
          Send application
        </button>
      </p>
    </form>
  );
}
