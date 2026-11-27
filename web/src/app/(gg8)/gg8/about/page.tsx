import type { Metadata } from "next";
import Link from "next/link";
import { Img, Tags, Tee } from "@/components/gg8/media";
import { GG8_PLAN } from "@/content/gg8-membership-copy";
import { GG8_DELIVERY, GG8_FIRST_EVENT, GG8_IDENTITY, GG8_NAMING, GG8_OUTCOMES } from "@/content/gg8-copy";
import { GG8_NAMES } from "@/lib/gg8-brand";

export const metadata: Metadata = {
  title: "About",
  description: `${GG8_NAMES.full}: the identity, the names, how CCG delivers the club and what success looks like.`,
};

// The crest's three colours, in the deck's order, as the material they are drawn in.
const SWATCH: Record<string, string> = {
  Gold: "linear-gradient(135deg, #f0cd84, #e2a843 55%, #b98420)",
  White: "linear-gradient(135deg, #f8f4e8, #c4c2c4)",
  Green: "linear-gradient(135deg, #9fe3bf, #72d4a0 50%, #2f8a63)",
};

export default function Gg8AboutPage() {
  return (
    <>
      <header className="gg8-pagehead">
        <div className="gg8-sec__intro">
          <h1>About {GG8_NAMES.full}</h1>
          <p className="gg8-pagehead__lead">{GG8_IDENTITY.lead}</p>
        </div>
        <figure className="gg8-emblem-figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gg8/emblem.webp" alt={`The ${GG8_NAMES.short} crest: a gold G in a gold ring, two balls forming the 8, a driver and a jade tee`} width={391} height={264} />
        </figure>
        <nav className="gg8-index" aria-label="On this page">
          <ul>
            <li>
              <a href="#gg8-identity">{GG8_IDENTITY.title}</a>
            </li>
            <li>
              <a href="#gg8-naming">{GG8_NAMING.title}</a>
            </li>
            <li>
              <a href="#gg8-delivery">{GG8_DELIVERY.title}</a>
            </li>
            <li>
              <a href="#gg8-outcomes">{GG8_OUTCOMES.title}</a>
            </li>
            <li>
              <a href="#gg8-first-event">{GG8_FIRST_EVENT.title}</a>
            </li>
          </ul>
        </nav>
      </header>

      <section className="gg8-sec" aria-labelledby="gg8-identity">
        <div className="gg8-threshold">
          <span className="gg8-plate">{GG8_IDENTITY.heading}</span>
        </div>
        <h2 id="gg8-identity" style={{ marginBottom: 32 }}>
          {GG8_IDENTITY.title}
        </h2>
        <dl className="gg8-swatches">
          {GG8_IDENTITY.colors.map((c) => (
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

      <section className="gg8-sec" aria-labelledby="gg8-naming">
        <div className="gg8-threshold">
          <span className="gg8-plate">{GG8_NAMING.heading}</span>
        </div>
        <div className="gg8-sec__grid">
          <div className="gg8-sec__intro">
            <h2 id="gg8-naming">{GG8_NAMING.title}</h2>
            <figure className="gg8-figure">
              <Img src="/gg8/gate" alt={`Carved teak doors standing open onto the fairway, ${GG8_NAMES.gate}`} sizes="(max-width: 960px) 92vw, 36vw" />
            </figure>
            <h3 style={{ marginTop: 12, fontSize: 30 }}>{GG8_NAMING.goodGame.title}</h3>
            <p className="gg8-lead">{GG8_NAMING.goodGame.text}</p>
          </div>
          <dl className="gg8-defs">
            {GG8_NAMING.names.map((n) => (
              <div key={n.name}>
                <dt>{n.name}</dt>
                <dd>{n.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="gg8-sec" aria-labelledby="gg8-delivery">
        <div className="gg8-threshold">
          <span className="gg8-plate">{GG8_DELIVERY.heading}</span>
        </div>
        <div className="gg8-sec__grid gg8-sec__grid--flip">
          <div className="gg8-sec__intro">
            <h2 id="gg8-delivery">{GG8_DELIVERY.title}</h2>
            <p className="gg8-lead">{GG8_DELIVERY.role}</p>
            <ul className="gg8-list">
              {GG8_DELIVERY.items.map((item) => (
                <li key={item}>
                  <Tee />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Tags label={GG8_DELIVERY.alsoLabel} items={GG8_DELIVERY.also} />
          </div>
          <figure className="gg8-emblem-figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/gg8/lockup.webp" alt={`${GG8_NAMES.short} with CK Coaching Group`} width={900} height={300} style={{ width: "min(560px, 100%)" }} />
          </figure>
        </div>
      </section>

      <section className="gg8-sec" aria-labelledby="gg8-outcomes">
        <div className="gg8-threshold">
          <span className="gg8-plate">{GG8_OUTCOMES.heading}</span>
        </div>
        <div className="gg8-sec__grid">
          <div className="gg8-sec__intro">
            <h2 id="gg8-outcomes">{GG8_OUTCOMES.title}</h2>
            <p className="gg8-lead">{GG8_OUTCOMES.lead}</p>
            <p className="gg8-id">{GG8_OUTCOMES.leadAlt}</p>
          </div>
          <div className="gg8-sec__intro">
            <dl className="gg8-defs">
              {GG8_OUTCOMES.items.map((o) => (
                <div key={o.title}>
                  <dt>{o.title}</dt>
                  <dd>{o.text}</dd>
                </div>
              ))}
            </dl>
            <Tags label={GG8_OUTCOMES.afterLabel} items={GG8_OUTCOMES.after} />
          </div>
        </div>
      </section>

      <section className="gg8-sec" aria-labelledby="gg8-first-event">
        <div className="gg8-sec__grid">
          <div className="gg8-sec__intro">
            <h2 id="gg8-first-event">{GG8_FIRST_EVENT.title}</h2>
            <p className="gg8-lead">{GG8_FIRST_EVENT.lead}</p>
          </div>
          <ol className="gg8-howto">
            {GG8_FIRST_EVENT.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      </section>

      <div className="gg8-join">
        <p>{GG8_PLAN.priceLabel}</p>
        <Link className="gg8-plaque" href="/gg8/membership">
          <small>JOIN</small>
          <span>{GG8_NAMES.membership}</span>
        </Link>
      </div>
    </>
  );
}
