import type { Metadata } from "next";
import Link from "next/link";
import { GG8_MEMBERSHIP, GG8_PLAN, POSITIONS } from "@/content/gg8-membership-copy";
import { GG8_CLUB } from "@/content/gg8-copy";
import { GG8_SIGN_IN } from "@/lib/gg8-access";
import { GG8_NAMES } from "@/lib/gg8-brand";

// The public listing: one plan, one price. Applying needs a CCG account (/gg8/membership/apply).
export const metadata: Metadata = {
  title: "Membership",
  description: `${GG8_NAMES.membership}: ${GG8_PLAN.priceLabel}.`,
};

// Skeleton only: semantic HTML, no visuals.
export default function Gg8MembershipPage() {
  return (
    <>
      <h1>{GG8_NAMES.membership}</h1>
      <p>
        <strong>{GG8_PLAN.priceLabel}</strong>
      </p>
      <p>{GG8_CLUB.lead}</p>

      <section aria-labelledby="gg8-includes">
        <h2 id="gg8-includes">{GG8_MEMBERSHIP.includesHeading}</h2>
        <ul>
          {GG8_MEMBERSHIP.includes.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p>{GG8_MEMBERSHIP.seats}</p>
        <p>
          <Link href="/gg8/program">See what a session looks like</Link>
        </p>
      </section>

      <section aria-labelledby="gg8-eligibility">
        <h2 id="gg8-eligibility">{GG8_MEMBERSHIP.eligibilityHeading}</h2>
        <p>{GG8_MEMBERSHIP.eligibility}</p>
        <ul>
          {POSITIONS.map((p) => (
            <li key={p.value}>{p.label}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="gg8-join">
        <h2 id="gg8-join">{GG8_MEMBERSHIP.paymentHeading}</h2>
        <ol>
          <li>
            <Link href={`${GG8_SIGN_IN}?next=/gg8/membership/apply`}>Sign in with your CCG account</Link>, or create one.
          </li>
          <li>
            <Link href="/gg8/membership/apply">{GG8_MEMBERSHIP.applyLabel}</Link>: your position, company and phone.
          </li>
          <li>We review your application and contact you to arrange payment of {GG8_PLAN.priceLabel}.</li>
        </ol>
        <p>{GG8_MEMBERSHIP.payment}</p>
      </section>
    </>
  );
}
