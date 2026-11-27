import type { Metadata } from "next";
import Link from "next/link";
import { GG8_MEMBERSHIP, GG8_PLAN, POSITIONS } from "@/content/gg8-membership-copy";
import { requireGg8Member } from "@/lib/gg8-access";
import { GG8_NAMES } from "@/lib/gg8-brand";
import { membershipService } from "@/lib/services";

export const metadata: Metadata = { title: "Apply", robots: { index: false, follow: false } };

// Outcomes carried back from a plain form post (?application=). Fixed strings, never query text.
const OUTCOMES: Record<string, { role: "status" | "alert"; text: string }> = {
  sent: { role: "status", text: "Thank you. Your application is in. We will contact you to arrange payment." },
  INVALID: { role: "alert", text: "Please choose your position and give your company and phone number." },
  NO_CONSENT: { role: "alert", text: "Please tick the consent box so we can store your application." },
  RATE_LIMITED: { role: "alert", text: "Too many attempts. Please try again in a few minutes." },
  ALREADY_APPLIED: { role: "alert", text: "Your application is already with us." },
};

type Props = { searchParams: Promise<{ application?: string }> };

// A real <form method="post"> with no JavaScript. The applicant is the signed-in CCG account,
// shown as text; the handler takes the name and email from the session, not from this form.
export default async function Gg8ApplyPage({ searchParams }: Props) {
  const account = await requireGg8Member("/gg8/membership/apply");
  const { application } = await searchParams;
  const outcome = application ? OUTCOMES[application] : undefined;
  const service = membershipService();
  const open = service ? await service.openApplication(account.id) : null;

  return (
    <>
      <p>
        <Link href="/gg8/membership">{GG8_NAMES.membership}</Link>
      </p>
      <h1>Apply: {GG8_NAMES.membership}</h1>
      <p>
        <strong>{GG8_PLAN.priceLabel}</strong>
      </p>
      <p>
        Applying as {account.name} ({account.email})
      </p>
      {outcome && <p role={outcome.role}>{outcome.text}</p>}

      {!service ? (
        <p role="status">Applications are not open yet. Please check back soon.</p>
      ) : open ? (
        <p role="status">
          Your application is already with {GG8_NAMES.short}. We will contact you to arrange payment.
        </p>
      ) : (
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
      )}
    </>
  );
}
