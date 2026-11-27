import type { Metadata } from "next";
import Link from "next/link";
import { GG8_PLAN } from "@/content/gg8-membership-copy";
import { GG8_CLOSING, GG8_CLUB, GG8_DESCRIPTION, GG8_HERO, GG8_VALUE } from "@/content/gg8-copy";
import { GG8_NAMES } from "@/lib/gg8-brand";

// Home. The root layout's default title is the site name, so none is set here.
export const metadata: Metadata = { description: GG8_DESCRIPTION };

// Skeleton only: semantic HTML, no visuals. The design pass styles it later.
export default function Gg8HomePage() {
  return (
    <>
      <section aria-labelledby="gg8-hero">
        <p>{GG8_HERO.eyebrow}</p>
        <h1 id="gg8-hero">{GG8_NAMES.full}</h1>
        <p>
          <strong>{GG8_HERO.subtitle}</strong>: {GG8_HERO.line}
        </p>
        <p>{GG8_HERO.promise}</p>
        <p>{GG8_HERO.motto}</p>
        <p>By {GG8_HERO.presenter}</p>
        <p>
          <Link href="/gg8/membership">
            {GG8_NAMES.membership}: {GG8_PLAN.priceLabel}
          </Link>{" "}
          · <Link href="/gg8/program">See the program</Link>
        </p>
      </section>

      <section aria-labelledby="gg8-club">
        <p>{GG8_CLUB.heading}</p>
        <h2 id="gg8-club">{GG8_CLUB.title}</h2>
        <p>{GG8_CLUB.lead}</p>
        <p lang="id">{GG8_CLUB.leadId}</p>
        <h3>{GG8_CLUB.newWay}</h3>
        <ol>
          {GG8_CLUB.pillars.map((p) => (
            <li key={p.number}>
              <h4>
                {p.number} {p.title}
              </h4>
              <p>{p.text}</p>
              <p>{p.short}</p>
            </li>
          ))}
        </ol>
        <p>
          {GG8_CLUB.formatLabel}: {GG8_CLUB.format.join(" / ")}
        </p>
      </section>

      <section aria-labelledby="gg8-value">
        <p>{GG8_VALUE.heading}</p>
        <h2 id="gg8-value">{GG8_VALUE.title}</h2>
        <p>{GG8_VALUE.lead}</p>
        <p lang="id">{GG8_VALUE.leadId}</p>
        <ul>
          {GG8_VALUE.items.map((v) => (
            <li key={v.title}>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
              <p lang="id">{v.textId}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="gg8-closing">
        <h2 id="gg8-closing">{GG8_CLOSING.title}</h2>
        <p>{GG8_CLOSING.line}</p>
        <p>{GG8_CLOSING.stages.join(" • ")}</p>
      </section>

      <nav aria-label="More about the club">
        <ul>
          <li>
            <Link href="/gg8/program">The program: the day, the masterclass, the course and the guest experience</Link>
          </li>
          <li>
            <Link href="/gg8/about">About the club: identity, names, delivery and outcomes</Link>
          </li>
          <li>
            <Link href="/gg8/membership">Membership: {GG8_PLAN.priceLabel}</Link>
          </li>
        </ul>
      </nav>
    </>
  );
}
