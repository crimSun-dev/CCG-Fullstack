import type { Metadata } from "next";
import Link from "next/link";
import { GG8_DELIVERY, GG8_FIRST_EVENT, GG8_IDENTITY, GG8_NAMING, GG8_OUTCOMES } from "@/content/gg8-copy";
import { GG8_NAMES } from "@/lib/gg8-brand";

export const metadata: Metadata = {
  title: "About",
  description: `${GG8_NAMES.full}: the identity, the names, how CCG delivers the club and what success looks like.`,
};

// Skeleton only: semantic HTML, no visuals (the crest and colors come with the design pass).
export default function Gg8AboutPage() {
  return (
    <>
      <h1>About {GG8_NAMES.full}</h1>
      <nav aria-label="On this page">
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

      <section aria-labelledby="gg8-identity">
        <p>{GG8_IDENTITY.heading}</p>
        <h2 id="gg8-identity">{GG8_IDENTITY.title}</h2>
        <p>{GG8_IDENTITY.lead}</p>
        <dl>
          {GG8_IDENTITY.colors.map((c) => (
            <div key={c.name}>
              <dt>
                {c.name} / {c.meaning}
              </dt>
              <dd>{c.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="gg8-naming">
        <p>{GG8_NAMING.heading}</p>
        <h2 id="gg8-naming">{GG8_NAMING.title}</h2>
        <dl>
          {GG8_NAMING.names.map((n) => (
            <div key={n.name}>
              <dt>{n.name}</dt>
              <dd>{n.text}</dd>
            </div>
          ))}
        </dl>
        <h3>{GG8_NAMING.goodGame.title}</h3>
        <p>{GG8_NAMING.goodGame.text}</p>
      </section>

      <section aria-labelledby="gg8-delivery">
        <p>{GG8_DELIVERY.heading}</p>
        <h2 id="gg8-delivery">{GG8_DELIVERY.title}</h2>
        <p>{GG8_DELIVERY.role}</p>
        <ul>
          {GG8_DELIVERY.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>
          {GG8_DELIVERY.alsoLabel}: {GG8_DELIVERY.also.join(" • ")}
        </p>
      </section>

      <section aria-labelledby="gg8-outcomes">
        <p>{GG8_OUTCOMES.heading}</p>
        <h2 id="gg8-outcomes">{GG8_OUTCOMES.title}</h2>
        <p>{GG8_OUTCOMES.lead}</p>
        <p>{GG8_OUTCOMES.leadAlt}</p>
        <dl>
          {GG8_OUTCOMES.items.map((o) => (
            <div key={o.title}>
              <dt>{o.title}</dt>
              <dd>{o.text}</dd>
            </div>
          ))}
        </dl>
        <p>
          {GG8_OUTCOMES.afterLabel}: {GG8_OUTCOMES.after.join(" • ")}
        </p>
      </section>

      <section aria-labelledby="gg8-first-event">
        <h2 id="gg8-first-event">{GG8_FIRST_EVENT.title}</h2>
        <p>{GG8_FIRST_EVENT.lead}</p>
        <ol>
          {GG8_FIRST_EVENT.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <p>
        <Link href="/gg8/membership">Join: {GG8_NAMES.membership}</Link>
      </p>
    </>
  );
}
