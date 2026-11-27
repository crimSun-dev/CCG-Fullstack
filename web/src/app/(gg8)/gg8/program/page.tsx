import type { Metadata } from "next";
import Link from "next/link";
import { GG8_AGENDA, GG8_COURSE, GG8_EXPERIENCE, GG8_MASTERCLASS } from "@/content/gg8-copy";
import { GG8_NAMES } from "@/lib/gg8-brand";

export const metadata: Metadata = {
  title: "Program",
  description: `${GG8_NAMES.full}: the one-day program, from the masterclass to the clubhouse.`,
};

// Skeleton only: semantic HTML, no visuals.
export default function Gg8ProgramPage() {
  return (
    <>
      <h1>The program</h1>
      <nav aria-label="On this page">
        <ul>
          <li>
            <a href="#gg8-agenda">{GG8_AGENDA.title}</a>
          </li>
          <li>
            <a href="#gg8-masterclass">{GG8_MASTERCLASS.title}</a>
          </li>
          <li>
            <a href="#gg8-course">{GG8_COURSE.title}</a>
          </li>
          <li>
            <a href="#gg8-experience">{GG8_EXPERIENCE.title}</a>
          </li>
        </ul>
      </nav>

      <section aria-labelledby="gg8-agenda">
        <p>{GG8_AGENDA.heading}</p>
        <h2 id="gg8-agenda">{GG8_AGENDA.title}</h2>
        <p>
          <strong>{GG8_AGENDA.draft}</strong>
        </p>
        <p lang="id">{GG8_AGENDA.draftId}</p>
        <ol>
          {GG8_AGENDA.items.map((a) => (
            <li key={a.stop}>
              {a.stop} · <time>{a.time}</time> · {a.item}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="gg8-masterclass">
        <p>{GG8_MASTERCLASS.heading}</p>
        <h2 id="gg8-masterclass">{GG8_MASTERCLASS.title}</h2>
        <p>{GG8_MASTERCLASS.lead}</p>
        <p>{GG8_MASTERCLASS.focus}</p>
        <ol>
          {GG8_MASTERCLASS.steps.map((s) => (
            <li key={s.number}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <p>
          {GG8_MASTERCLASS.themesLabel}: {GG8_MASTERCLASS.themes.join(" • ")}
        </p>
      </section>

      <section aria-labelledby="gg8-course">
        <p>{GG8_COURSE.heading}</p>
        <h2 id="gg8-course">{GG8_COURSE.title}</h2>
        <p>{GG8_COURSE.lead}</p>
        <ol>
          {GG8_COURSE.steps.map((s) => (
            <li key={s.number}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <dl>
          {GG8_COURSE.moments.map((m) => (
            <div key={m.title}>
              <dt>{m.title}</dt>
              <dd>{m.text}</dd>
            </div>
          ))}
        </dl>
        <p>
          {GG8_COURSE.suggestedLabel}: {GG8_COURSE.suggested.join(" • ")}
        </p>
      </section>

      <section aria-labelledby="gg8-experience">
        <p>{GG8_EXPERIENCE.heading}</p>
        <h2 id="gg8-experience">{GG8_EXPERIENCE.title}</h2>
        <p>{GG8_EXPERIENCE.lead}</p>
        <p>{GG8_EXPERIENCE.journey}</p>
        <ol>
          {GG8_EXPERIENCE.steps.map((s) => (
            <li key={s.number}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <p>
          {GG8_EXPERIENCE.touchpointsLabel}: {GG8_EXPERIENCE.touchpoints.join(" • ")}
        </p>
      </section>

      <p>
        <Link href="/gg8/membership">Join: {GG8_NAMES.membership}</Link>
      </p>
    </>
  );
}
