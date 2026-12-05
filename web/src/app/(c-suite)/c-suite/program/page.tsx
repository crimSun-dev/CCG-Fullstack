import type { Metadata } from "next";
import Link from "next/link";
import { CourseShots } from "@/components/c-suite/CourseShots";
import { Tags } from "@/components/c-suite/media";
import { View } from "@/components/c-suite/View";
import { C_SUITE_AGENDA, C_SUITE_COURSE, C_SUITE_EXPERIENCE, C_SUITE_MASTERCLASS, C_SUITE_VIEWS_NOTE } from "@/content/c-suite-copy";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

export const metadata: Metadata = {
  title: "Program",
  description: `${C_SUITE_NAMES.full}: the one-day program, from the masterclass to the clubhouse.`,
};

/** A backdrop is the screen's width, and wider on a phone, where it covers the section's top part. */
const BACKDROP_SIZES = "(max-width: 960px) 160vw, 100vw";

// The day, room by room: the route of eight stops, the masterclass, the course, the guest journey.
export default function CSuiteProgramPage() {
  return (
    <>
      <CourseShots />
      <header className="cs-pagehead">
        <View
          id="program-opening"
          sizes={BACKDROP_SIZES}
          priority
          caption={{ text: C_SUITE_VIEWS_NOTE, kind: "note" }}
          backdrop={{ side: "left" }}
        />
        <div className="cs-sec__intro">
          <h1>The program</h1>
          <p className="cs-pagehead__lead">{C_SUITE_EXPERIENCE.journey}</p>
        </div>
        <nav className="cs-index" aria-label="On this page">
          <ul>
            <li>
              <a href="#cs-agenda">{C_SUITE_AGENDA.title}</a>
            </li>
            <li>
              <a href="#cs-masterclass">{C_SUITE_MASTERCLASS.title}</a>
            </li>
            <li>
              <a href="#cs-course">{C_SUITE_COURSE.title}</a>
            </li>
            <li>
              <a href="#cs-experience">{C_SUITE_EXPERIENCE.title}</a>
            </li>
          </ul>
        </nav>
      </header>

      <section className="cs-sec" aria-labelledby="cs-agenda">
        <div className="cs-threshold">
          <span className="cs-plate">{C_SUITE_AGENDA.heading}</span>
        </div>
        <div className="cs-sec__grid">
          <div className="cs-sec__intro">
            <h2 id="cs-agenda">{C_SUITE_AGENDA.title}</h2>
            <div className="cs-note">
              <strong>{C_SUITE_AGENDA.draft}</strong>
            </div>
          </div>
          <ol className="cs-route">
            {C_SUITE_AGENDA.items.map((a) => (
              <li key={a.stop}>
                <span className="cs-route__stop">{a.stop}</span>
                <span className="cs-route__mark" aria-hidden="true" />
                <span className="cs-route__what">
                  <time>{a.time}</time>
                  <span className="cs-route__item">{a.item}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="cs-sec cs-sec--backdrop" aria-labelledby="cs-masterclass">
        <View id="program-masterclass" sizes={BACKDROP_SIZES} backdrop={{ side: "left" }} />
        <div className="cs-threshold">
          <span className="cs-plate">{C_SUITE_MASTERCLASS.heading}</span>
        </div>
        <div className="cs-sec__grid" data-text="left">
          <div className="cs-sec__intro">
            <h2 id="cs-masterclass">{C_SUITE_MASTERCLASS.title}</h2>
            <p className="cs-lead">{C_SUITE_MASTERCLASS.lead}</p>
            <p className="cs-aside">{C_SUITE_MASTERCLASS.focus}</p>
            <Tags label={C_SUITE_MASTERCLASS.themesLabel} items={C_SUITE_MASTERCLASS.themes} />
          </div>
        </div>
        <ol className="cs-steps" style={{ marginTop: 48 }}>
          {C_SUITE_MASTERCLASS.steps.map((s) => (
            <li key={s.number}>
              <span className="cs-steps__n" aria-hidden="true">
                {s.number}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="cs-sec cs-sec--backdrop" aria-labelledby="cs-course">
        <View id="program-course" sizes={BACKDROP_SIZES} backdrop={{ side: "right" }} />
        <div className="cs-threshold">
          <span className="cs-plate">{C_SUITE_COURSE.heading}</span>
        </div>
        <div className="cs-sec__grid" data-text="right">
          <div className="cs-sec__intro">
            <h2 id="cs-course">{C_SUITE_COURSE.title}</h2>
            <p className="cs-lead">{C_SUITE_COURSE.lead}</p>
            <dl className="cs-defs">
              {C_SUITE_COURSE.moments.map((m) => (
                <div key={m.title}>
                  <dt>{m.title}</dt>
                  <dd>{m.text}</dd>
                </div>
              ))}
            </dl>
            <Tags label={C_SUITE_COURSE.suggestedLabel} items={C_SUITE_COURSE.suggested} />
          </div>
        </div>
        <ol className="cs-steps" style={{ marginTop: 48 }}>
          {C_SUITE_COURSE.steps.map((s) => (
            <li key={s.number}>
              <span className="cs-steps__n" aria-hidden="true">
                {s.number}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="cs-sec cs-sec--backdrop" aria-labelledby="cs-experience">
        <View id="program-guests" sizes={BACKDROP_SIZES} backdrop={{ side: "left" }} />
        <div className="cs-threshold">
          <span className="cs-plate">{C_SUITE_EXPERIENCE.heading}</span>
        </div>
        <div className="cs-sec__grid" data-text="left">
          <div className="cs-sec__intro">
            <h2 id="cs-experience">{C_SUITE_EXPERIENCE.title}</h2>
            <p className="cs-lead">{C_SUITE_EXPERIENCE.lead}</p>
            <Tags label={C_SUITE_EXPERIENCE.touchpointsLabel} items={C_SUITE_EXPERIENCE.touchpoints} />
          </div>
        </div>
        <ol className="cs-steps" style={{ marginTop: 48, ["--n" as string]: 5 }}>
          {C_SUITE_EXPERIENCE.steps.map((s) => (
            <li key={s.number}>
              <span className="cs-steps__n" aria-hidden="true">
                {s.number}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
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
