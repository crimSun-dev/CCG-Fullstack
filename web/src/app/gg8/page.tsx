import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/ConstructionField";
import {
  GG8_AGENDA,
  GG8_DESCRIPTION,
  GG8_GOLF,
  GG8_INTRO,
  GG8_PARTNERSHIP,
  GG8_PILLARS,
  GG8_TRAINING,
  GG8_WHY,
} from "@/content/gg8-copy";
import { gg8Metadata, requireGg8Member } from "@/lib/gg8-access";
import { GG8_NAMES } from "@/lib/gg8-brand";

export function generateMetadata(): Promise<Metadata> {
  return gg8Metadata({ title: GG8_NAMES.full, description: GG8_DESCRIPTION });
}

// Unstyled semantic HTML on purpose: the visual design comes in a later change.
export default async function Gg8Page() {
  await requireGg8Member("/gg8");

  return (
    <PageFrame>
      <h1 className="page__title">{GG8_NAMES.full}</h1>
      <p>{GG8_NAMES.tagline}</p>
      <div className="page__body prose">
        <section aria-labelledby="gg8-intro">
          <p>{GG8_INTRO.eyebrow}</p>
          <h2 id="gg8-intro">{GG8_INTRO.title}</h2>
          <p>{GG8_INTRO.line}</p>
          <p>{GG8_INTRO.partners}</p>
          <p>{GG8_INTRO.motto}</p>
        </section>

        <section aria-labelledby="gg8-pillars">
          <h2 id="gg8-pillars">{GG8_PILLARS.heading}</h2>
          <p>{GG8_PILLARS.lead}</p>
          <ol>
            {GG8_PILLARS.items.map((p) => (
              <li key={p.number}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
          <p>
            {GG8_PILLARS.formatLabel}: {GG8_PILLARS.format.join(" • ")}
          </p>
        </section>

        <section aria-labelledby="gg8-why">
          <h2 id="gg8-why">{GG8_WHY.heading}</h2>
          <p>{GG8_WHY.lead}</p>
          <ul>
            {GG8_WHY.items.map((w) => (
              <li key={w.title}>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="gg8-agenda">
          <h2 id="gg8-agenda">{GG8_AGENDA.heading}</h2>
          <p>
            <strong>{GG8_AGENDA.draft}</strong>
          </p>
          <ol>
            {GG8_AGENDA.items.map((a) => (
              <li key={a.time}>
                <time>{a.time}</time> {a.item}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="gg8-training">
          <h2 id="gg8-training">{GG8_TRAINING.heading}</h2>
          <p>{GG8_TRAINING.lead}</p>
          <ol>
            {GG8_TRAINING.steps.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <p>
            {GG8_TRAINING.themesLabel}: {GG8_TRAINING.themes.join(" • ")}
          </p>
        </section>

        <section aria-labelledby="gg8-golf">
          <h2 id="gg8-golf">{GG8_GOLF.heading}</h2>
          <p>{GG8_GOLF.lead}</p>
          <ul>
            {GG8_GOLF.items.map((g) => (
              <li key={g.title}>
                <h3>{g.title}</h3>
                <p>{g.text}</p>
              </li>
            ))}
          </ul>
          <p>
            {GG8_GOLF.suggestedLabel}: {GG8_GOLF.suggested.join(" • ")}
          </p>
        </section>

        <section aria-labelledby="gg8-partnership">
          <h2 id="gg8-partnership">{GG8_PARTNERSHIP.heading}</h2>
          <p>{GG8_PARTNERSHIP.lead}</p>
          {GG8_PARTNERSHIP.roles.map((r) => (
            <section key={r.partner} aria-label={r.partner}>
              <h3>{r.partner}</h3>
              <ul>
                {r.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
          <p>
            {GG8_PARTNERSHIP.sharedLabel}: {GG8_PARTNERSHIP.shared.join(" • ")}
          </p>
        </section>

        <p>
          <Link href="/gg8/contact">Contact {GG8_NAMES.short}</Link>
        </p>
      </div>
    </PageFrame>
  );
}
