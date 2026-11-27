import type { Metadata } from "next";
import Link from "next/link";
import { Img, Tee } from "@/components/gg8/media";
import { GG8_MEMBERSHIP, GG8_PLAN, POSITIONS, SEATS_PER_SESSION } from "@/content/gg8-membership-copy";
import { GG8_CLUB } from "@/content/gg8-copy";
import { GG8_SIGN_IN } from "@/lib/gg8-access";
import { GG8_NAMES } from "@/lib/gg8-brand";

// The public listing: one plan, one price, laid out like a single property listing.
// Applying needs a CCG account (/gg8/membership/apply).
export const metadata: Metadata = {
  title: "Membership",
  description: `${GG8_NAMES.membership}: ${GG8_PLAN.priceLabel}.`,
};

const FLIGHTS = SEATS_PER_SESSION / 4;

export default function Gg8MembershipPage() {
  const [figure, ...rest] = GG8_PLAN.priceLabel.split(" per ");
  const per = rest.length ? `per ${rest.join(" per ")}` : "";

  return (
    <div className="gg8-member">
      <section className="gg8-offer" aria-labelledby="gg8-listing" style={{ paddingTop: 72 }}>
        <article className="gg8-listing">
          <div className="gg8-listing__photo">
            <Img src="/gg8/poster" alt={`The event poster: a lake at sunset under the crest and the name ${GG8_NAMES.full}`} sizes="(max-width: 960px) 96vw, 420px" priority />
          </div>
          <div className="gg8-listing__body">
            <h1 id="gg8-listing" style={{ fontSize: "clamp(32px, 3.2vw, 48px)", lineHeight: 1.06 }}>
              {GG8_NAMES.membership}
            </h1>
            <p className="gg8-price">
              <b>{figure}</b> <span>{per}</span>
            </p>
            <dl className="gg8-stats">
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
            <p className="gg8-lead">{GG8_CLUB.lead}</p>

            <section aria-labelledby="gg8-includes" style={{ display: "grid", gap: 12 }}>
              <h2 id="gg8-includes" style={{ fontSize: 24 }}>
                {GG8_MEMBERSHIP.includesHeading}
              </h2>
              <ul className="gg8-includes">
                {GG8_MEMBERSHIP.includes.map((line) => (
                  <li key={line}>
                    <Tee />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <p className="gg8-seats">{GG8_MEMBERSHIP.seats}</p>
            </section>

            <section aria-labelledby="gg8-eligibility" style={{ display: "grid", gap: 10 }}>
              <h2 id="gg8-eligibility" style={{ fontSize: 24 }}>
                {GG8_MEMBERSHIP.eligibilityHeading}
              </h2>
              <p>{GG8_MEMBERSHIP.eligibility}</p>
              <ul className="gg8-who-can" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {POSITIONS.map((p) => (
                  <li key={p.value}>
                    <span>{p.label}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="gg8-listing__acts">
              <Link className="gg8-btn" href="/gg8/membership/apply">
                {GG8_MEMBERSHIP.applyLabel}
              </Link>
              <Link className="gg8-textlink" href="/gg8/program">
                See what a session looks like
              </Link>
            </div>
          </div>
        </article>
      </section>

      <section className="gg8-sec" aria-labelledby="gg8-join">
        <div className="gg8-sec__grid">
          <div className="gg8-sec__intro">
            <h2 id="gg8-join">{GG8_MEMBERSHIP.paymentHeading}</h2>
            <p className="gg8-lead">{GG8_MEMBERSHIP.payment}</p>
          </div>
          <ol className="gg8-howto">
            <li>
              <span>
                <Link href={`${GG8_SIGN_IN}?next=/gg8/membership/apply`}>Sign in with your CCG account</Link>, or create one.
              </span>
            </li>
            <li>
              <span>
                <Link href="/gg8/membership/apply">Apply</Link>: your position, company and phone.
              </span>
            </li>
            <li>
              <span>We review your application and contact you to arrange payment of {GG8_PLAN.priceLabel}.</span>
            </li>
          </ol>
        </div>
      </section>
    </div>
  );
}
