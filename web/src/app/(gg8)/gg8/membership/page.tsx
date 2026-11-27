import type { Metadata } from "next";
import Link from "next/link";
import { GG8_MEMBERSHIP, GG8_PLAN } from "@/content/gg8-membership-copy";
import { GG8_NAMES } from "@/lib/gg8-brand";

// The public listing: one plan, one price. Applying needs a CCG account (/gg8/membership/apply).
export const metadata: Metadata = {
  title: "Membership",
  description: `${GG8_NAMES.membership}: ${GG8_PLAN.priceLabel}.`,
};

export default function Gg8MembershipPage() {
  return (
    <>
      <p>
        <Link href="/gg8">{GG8_NAMES.full}</Link>
      </p>
      <h1>{GG8_NAMES.membership}</h1>
      <p>
        <strong>{GG8_PLAN.priceLabel}</strong>
      </p>

      <section aria-labelledby="gg8-includes">
        <h2 id="gg8-includes">{GG8_MEMBERSHIP.includesHeading}</h2>
        <ul>
          {GG8_MEMBERSHIP.includes.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p>{GG8_MEMBERSHIP.seats}</p>
      </section>

      <section aria-labelledby="gg8-eligibility">
        <h2 id="gg8-eligibility">{GG8_MEMBERSHIP.eligibilityHeading}</h2>
        <p>{GG8_MEMBERSHIP.eligibility}</p>
      </section>

      <section aria-labelledby="gg8-join">
        <h2 id="gg8-join">{GG8_MEMBERSHIP.paymentHeading}</h2>
        <p>{GG8_MEMBERSHIP.payment}</p>
        <p>
          <Link href="/gg8/membership/apply">{GG8_MEMBERSHIP.applyLabel}</Link>
        </p>
      </section>
    </>
  );
}
