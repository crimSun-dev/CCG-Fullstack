import type { Metadata } from "next";
import Link from "next/link";
import { Img, Tee } from "@/components/c-suite/media";
import { C_SUITE_MEMBERSHIP, C_SUITE_PLAN, POSITIONS, SEATS_PER_SESSION } from "@/content/c-suite-membership-copy";
import { C_SUITE_CLUB } from "@/content/c-suite-copy";
import { C_SUITE_SIGN_IN } from "@/lib/c-suite-access";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

// The public listing: one plan, one price, laid out like a single property listing.
// Applying needs a CCG account (/c-suite/membership/apply).
export const metadata: Metadata = {
  title: "Membership",
  description: `${C_SUITE_NAMES.membership}: ${C_SUITE_PLAN.priceLabel}.`,
};

const FLIGHTS = SEATS_PER_SESSION / 4;

export default function CSuiteMembershipPage() {
  const [figure, ...rest] = C_SUITE_PLAN.priceLabel.split(" per ");
  const per = rest.length ? `per ${rest.join(" per ")}` : "";

  return (
    <div className="cs-member">
      <section className="cs-offer" aria-labelledby="cs-listing" style={{ paddingTop: 72 }}>
        <article className="cs-listing">
          <div className="cs-listing__photo">
            <Img src="/c-suite/poster" alt={`The event poster: a lake at sunset under the crest and the name ${C_SUITE_NAMES.full}`} sizes="(max-width: 960px) 96vw, 420px" priority />
          </div>
          <div className="cs-listing__body">
            <h1 id="cs-listing" style={{ fontSize: "clamp(32px, 3.2vw, 48px)", lineHeight: 1.06 }}>
              {C_SUITE_NAMES.membership}
            </h1>
            <p className="cs-price">
              <b>{figure}</b> <span>{per}</span>
            </p>
            <dl className="cs-stats">
              <div>
                <Tee />
                <dt>{SEATS_PER_SESSION}</dt>
                <dd>places per session</dd>
              </div>
              <div>
                <svg viewBox="0 0 22 22" aria-hidden="true">
                  <path d="M6 20V3l11 4-11 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M2 20h18" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <dt>{FLIGHTS}</dt>
                <dd>flights of four</dd>
              </div>
            </dl>
            <p className="cs-lead">{C_SUITE_CLUB.lead}</p>

            <section aria-labelledby="cs-includes" style={{ display: "grid", gap: 12 }}>
              <h2 id="cs-includes" style={{ fontSize: 24 }}>
                {C_SUITE_MEMBERSHIP.includesHeading}
              </h2>
              <ul className="cs-includes">
                {C_SUITE_MEMBERSHIP.includes.map((line) => (
                  <li key={line}>
                    <Tee />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <p className="cs-seats">{C_SUITE_MEMBERSHIP.seats}</p>
            </section>

            <section aria-labelledby="cs-eligibility" style={{ display: "grid", gap: 10 }}>
              <h2 id="cs-eligibility" style={{ fontSize: 24 }}>
                {C_SUITE_MEMBERSHIP.eligibilityHeading}
              </h2>
              <p>{C_SUITE_MEMBERSHIP.eligibility}</p>
              <ul className="cs-who-can" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {POSITIONS.map((p) => (
                  <li key={p.value}>
                    <span>{p.label}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="cs-listing__acts">
              <Link className="cs-btn" href="/c-suite/membership/apply">
                {C_SUITE_MEMBERSHIP.applyLabel}
              </Link>
              <Link className="cs-textlink" href="/c-suite/program">
                See what a session looks like
              </Link>
            </div>
          </div>
        </article>
      </section>

      <section className="cs-sec" aria-labelledby="cs-join">
        <div className="cs-sec__grid">
          <div className="cs-sec__intro">
            <h2 id="cs-join">{C_SUITE_MEMBERSHIP.paymentHeading}</h2>
            <p className="cs-lead">{C_SUITE_MEMBERSHIP.payment}</p>
          </div>
          <ol className="cs-howto">
            <li>
              <span>
                <Link href={`${C_SUITE_SIGN_IN}?next=/c-suite/membership/apply`}>Sign in with your CCG account</Link>, or create one.
              </span>
            </li>
            <li>
              <span>
                <Link href="/c-suite/membership/apply">Apply</Link>: your position, company and phone.
              </span>
            </li>
            <li>
              <span>We review your application and contact you to arrange payment of {C_SUITE_PLAN.priceLabel}.</span>
            </li>
          </ol>
        </div>
      </section>
    </div>
  );
}
