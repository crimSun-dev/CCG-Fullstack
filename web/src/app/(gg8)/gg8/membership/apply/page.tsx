import type { Metadata } from "next";
import { GG8_MEMBERSHIP, GG8_PLAN, POSITIONS } from "@/content/gg8-membership-copy";
import { requireGg8Member } from "@/lib/gg8-access";
import { GG8_NAMES } from "@/lib/gg8-brand";
import { longDate, type AccountView } from "@/lib/membership-lifecycle";
import { gg8Services } from "@/lib/services";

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
export default async function Gg8ApplyPage({ searchParams }: Props) {
  const account = await requireGg8Member("/gg8/membership/apply");
  const { application } = await searchParams;
  const outcome = application ? OUTCOMES[application] : undefined;
  const gg8 = await gg8Services();
  let view: AccountView | null = null;
  if (gg8.status === "OPEN") {
    try {
      view = await gg8.lifecycle.accountView(account.id);
    } catch {
      view = null; // the GG8 database went away after the check: show "not open right now"
    }
  }

  return (
    <>
      <h1>Apply: {GG8_NAMES.membership}</h1>
      <p>
        <strong>{GG8_PLAN.priceLabel}</strong>
      </p>
      <p>
        Applying as {account.name} ({account.email})
      </p>
      {outcome && <p role={outcome.role}>{outcome.text}</p>}
      <AccountState view={view} />
    </>
  );
}

function AccountState({ view }: { view: AccountView | null }) {
  if (!view) return <p role="status">Applications are not open right now. Please try again later.</p>;

  if (view.kind === "SUBMITTED") {
    return (
      <section aria-labelledby="gg8-your-application">
        <h2 id="gg8-your-application">Your application</h2>
        <p>
          Your application is already with {GG8_NAMES.short}, since {longDate(view.submittedOn)}. We will contact you
          to arrange payment.
        </p>
        <form method="post" action="/gg8/membership/withdraw">
          <p>
            <button type="submit">Withdraw my application</button>
          </p>
        </form>
      </section>
    );
  }

  if (view.kind === "MEMBER") {
    return (
      <section aria-labelledby="gg8-your-membership">
        <h2 id="gg8-your-membership">Your membership</h2>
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
    <form method="post" action="/gg8/membership/applications">
      <p>
        <label>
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
        <label>
          Company <input name="company" required maxLength={200} autoComplete="organization" />
        </label>
      </p>
      <p>
        <label>
          Phone <input name="phone" type="tel" required maxLength={40} autoComplete="tel" />
        </label>
      </p>
      <p>
        <label>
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
        <label>
          <input name="consent" type="checkbox" value="true" required /> I agree that {GG8_NAMES.short} may store
          these details to review my application and contact me.
        </label>
      </p>
      <p>{GG8_MEMBERSHIP.payment}</p>
      <p>
        <button type="submit">Send application</button>
      </p>
    </form>
  );
}
