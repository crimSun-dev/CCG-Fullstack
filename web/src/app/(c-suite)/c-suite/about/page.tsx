import type { Metadata } from "next";
import Link from "next/link";
import { Tags, Tee } from "@/components/c-suite/media";
import { C_SUITE_DELIVERY, C_SUITE_FIRST_EVENT, C_SUITE_OUTCOMES } from "@/content/c-suite-copy";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

export const metadata: Metadata = {
  title: "About",
  description: `${C_SUITE_NAMES.full}: how CCG delivers the day, what success looks like and the steps toward the first event.`,
};

export default function CSuiteAboutPage() {
  return (
    <>
      <header className="cs-pagehead">
        <div className="cs-sec__intro">
          <h1>About {C_SUITE_NAMES.full}</h1>
        </div>
        <nav className="cs-index" aria-label="On this page">
          <ul>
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
            <p className="cs-aside">{C_SUITE_OUTCOMES.leadAlt}</p>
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
        <Link className="cs-plaque" href="/c-suite/membership">
          <small>JOIN</small>
          <span>{C_SUITE_NAMES.membership}</span>
        </Link>
      </div>
    </>
  );
}
