import type { Metadata } from "next";
import Link from "next/link";
import { Img, Tags, Tee } from "@/components/c-suite/media";
import { C_SUITE_PLAN } from "@/content/c-suite-membership-copy";
import { C_SUITE_DELIVERY, C_SUITE_FIRST_EVENT, C_SUITE_IDENTITY, C_SUITE_NAMING, C_SUITE_OUTCOMES } from "@/content/c-suite-copy";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

export const metadata: Metadata = {
  title: "About",
  description: `${C_SUITE_NAMES.full}: the identity, the names, how CCG delivers the club and what success looks like.`,
};

// The crest's three colours, in the deck's order, as the material they are drawn in.
const SWATCH: Record<string, string> = {
  Gold: "linear-gradient(135deg, #f0cd84, #e2a843 55%, #b98420)",
  White: "linear-gradient(135deg, #f8f4e8, #c4c2c4)",
  Green: "linear-gradient(135deg, #9fe3bf, #72d4a0 50%, #2f8a63)",
};

export default function CSuiteAboutPage() {
  return (
    <>
      <header className="cs-pagehead">
        <div className="cs-sec__intro">
          <h1>About {C_SUITE_NAMES.full}</h1>
          <p className="cs-pagehead__lead">{C_SUITE_IDENTITY.lead}</p>
        </div>
        <figure className="cs-emblem-figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/c-suite/emblem.webp" alt={`The ${C_SUITE_NAMES.short} crest: a gold G in a gold ring, two balls forming the 8, a driver and a jade tee`} width={391} height={264} />
        </figure>
        <nav className="cs-index" aria-label="On this page">
          <ul>
            <li>
              <a href="#cs-identity">{C_SUITE_IDENTITY.title}</a>
            </li>
            <li>
              <a href="#cs-naming">{C_SUITE_NAMING.title}</a>
            </li>
            <li>
              <a href="#cs-delivery">{C_SUITE_DELIVERY.title}</a>
            </li>
            <li>
              <a href="#cs-outcomes">{C_SUITE_OUTCOMES.title}</a>
            </li>
            <li>
              <a href="#cs-first-event">{C_SUITE_FIRST_EVENT.title}</a>
            </li>
          </ul>
        </nav>
      </header>

      <section className="cs-sec" aria-labelledby="cs-identity">
        <div className="cs-threshold">
          <span className="cs-plate">{C_SUITE_IDENTITY.heading}</span>
        </div>
        <h2 id="cs-identity" style={{ marginBottom: 32 }}>
          {C_SUITE_IDENTITY.title}
        </h2>
        <dl className="cs-swatches">
          {C_SUITE_IDENTITY.colors.map((c) => (
            <div key={c.name}>
              <i style={{ ["--sw" as string]: SWATCH[c.name] }} aria-hidden="true" />
              <dt>
                {c.name} <span>/ {c.meaning}</span>
              </dt>
              <dd>{c.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="cs-sec" aria-labelledby="cs-naming">
        <div className="cs-threshold">
          <span className="cs-plate">{C_SUITE_NAMING.heading}</span>
        </div>
        <div className="cs-sec__grid">
          <div className="cs-sec__intro">
            <h2 id="cs-naming">{C_SUITE_NAMING.title}</h2>
            <figure className="cs-figure">
              <Img src="/c-suite/gate" alt={`Carved teak doors standing open onto the fairway, ${C_SUITE_NAMES.gate}`} sizes="(max-width: 960px) 92vw, 36vw" />
            </figure>
            <h3 style={{ marginTop: 12, fontSize: 30 }}>{C_SUITE_NAMING.goodGame.title}</h3>
            <p className="cs-lead">{C_SUITE_NAMING.goodGame.text}</p>
          </div>
          <dl className="cs-defs">
            {C_SUITE_NAMING.names.map((n) => (
              <div key={n.name}>
                <dt>{n.name}</dt>
                <dd>{n.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="cs-sec" aria-labelledby="cs-delivery">
        <div className="cs-threshold">
          <span className="cs-plate">{C_SUITE_DELIVERY.heading}</span>
        </div>
        <div className="cs-sec__grid cs-sec__grid--flip">
          <div className="cs-sec__intro">
            <h2 id="cs-delivery">{C_SUITE_DELIVERY.title}</h2>
            <p className="cs-lead">{C_SUITE_DELIVERY.role}</p>
            <ul className="cs-list">
              {C_SUITE_DELIVERY.items.map((item) => (
                <li key={item}>
                  <Tee />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Tags label={C_SUITE_DELIVERY.alsoLabel} items={C_SUITE_DELIVERY.also} />
          </div>
          <figure className="cs-emblem-figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/c-suite/lockup.webp" alt={`${C_SUITE_NAMES.short} with CK Coaching Group`} width={900} height={300} style={{ width: "min(560px, 100%)" }} />
          </figure>
        </div>
      </section>

      <section className="cs-sec" aria-labelledby="cs-outcomes">
        <div className="cs-threshold">
          <span className="cs-plate">{C_SUITE_OUTCOMES.heading}</span>
        </div>
        <div className="cs-sec__grid">
          <div className="cs-sec__intro">
            <h2 id="cs-outcomes">{C_SUITE_OUTCOMES.title}</h2>
            <p className="cs-lead">{C_SUITE_OUTCOMES.lead}</p>
            <p className="cs-id">{C_SUITE_OUTCOMES.leadAlt}</p>
          </div>
          <div className="cs-sec__intro">
            <dl className="cs-defs">
              {C_SUITE_OUTCOMES.items.map((o) => (
                <div key={o.title}>
                  <dt>{o.title}</dt>
                  <dd>{o.text}</dd>
                </div>
              ))}
            </dl>
            <Tags label={C_SUITE_OUTCOMES.afterLabel} items={C_SUITE_OUTCOMES.after} />
          </div>
        </div>
      </section>

      <section className="cs-sec" aria-labelledby="cs-first-event">
        <div className="cs-sec__grid">
          <div className="cs-sec__intro">
            <h2 id="cs-first-event">{C_SUITE_FIRST_EVENT.title}</h2>
            <p className="cs-lead">{C_SUITE_FIRST_EVENT.lead}</p>
          </div>
          <ol className="cs-howto">
            {C_SUITE_FIRST_EVENT.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      </section>

      <div className="cs-join">
        <p>{C_SUITE_PLAN.priceLabel}</p>
        <Link className="cs-plaque" href="/c-suite/membership">
          <small>JOIN</small>
          <span>{C_SUITE_NAMES.membership}</span>
        </Link>
      </div>
    </>
  );
}
