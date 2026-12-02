import type { Metadata } from "next";
import Link from "next/link";
import { Img, Tags } from "@/components/c-suite/media";
import { C_SUITE_PLAN } from "@/content/c-suite-membership-copy";
import { C_SUITE_AGENDA, C_SUITE_COURSE, C_SUITE_EXPERIENCE, C_SUITE_MASTERCLASS } from "@/content/c-suite-copy";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

export const metadata: Metadata = {
  title: "Program",
  description: `${C_SUITE_NAMES.full}: the one-day program, from the masterclass to the clubhouse.`,
};

// The day, room by room: the route of eight stops, the masterclass, the course, the guest journey.
export default function CSuiteProgramPage() {
  return (
    <>
      <header className="cs-pagehead">
        <div className="cs-sec__intro">
          <h1>The program</h1>
          <p className="cs-pagehead__lead">{C_SUITE_EXPERIENCE.journey}</p>
        </div>
        <figure className="cs-pagehead__art">
          <Img src="/c-suite/arrive" alt="A clubhouse entrance with carved stone signage among tropical planting" sizes="(max-width: 960px) 92vw, 42vw" priority />
        </figure>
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
              <span className="cs-id" lang="id">
                {C_SUITE_AGENDA.draftId}
              </span>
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

      <section className="cs-sec" aria-labelledby="cs-masterclass">
        <div className="cs-threshold">
          <span className="cs-plate">{C_SUITE_MASTERCLASS.heading}</span>
        </div>
        <div className="cs-sec__grid cs-sec__grid--flip">
          <div className="cs-sec__intro">
            <h2 id="cs-masterclass">{C_SUITE_MASTERCLASS.title}</h2>
            <p className="cs-lead">{C_SUITE_MASTERCLASS.lead}</p>
            <p className="cs-id">{C_SUITE_MASTERCLASS.focus}</p>
            <Tags label={C_SUITE_MASTERCLASS.themesLabel} items={C_SUITE_MASTERCLASS.themes} />
          </div>
          <figure className="cs-figure">
            <Img src="/c-suite/learn" alt="Executives around a teak table in a masterclass, the fairway behind them" sizes="(max-width: 960px) 92vw, 40vw" />
          </figure>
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

      <section className="cs-sec" aria-labelledby="cs-course">
        <div className="cs-threshold">
          <span className="cs-plate">{C_SUITE_COURSE.heading}</span>
        </div>
        <div className="cs-sec__grid">
          <figure className="cs-figure">
            <Img src="/c-suite/play" alt="A flight of four walking a sunlit fairway between bunkers, seen from above" sizes="(max-width: 960px) 92vw, 40vw" />
          </figure>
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

      <section className="cs-sec" aria-labelledby="cs-experience">
        <div className="cs-threshold">
          <span className="cs-plate">{C_SUITE_EXPERIENCE.heading}</span>
        </div>
        <div className="cs-sec__grid cs-sec__grid--flip">
          <div className="cs-sec__intro">
            <h2 id="cs-experience">{C_SUITE_EXPERIENCE.title}</h2>
            <p className="cs-lead">{C_SUITE_EXPERIENCE.lead}</p>
            <Tags label={C_SUITE_EXPERIENCE.touchpointsLabel} items={C_SUITE_EXPERIENCE.touchpoints} />
          </div>
          <figure className="cs-figure">
            <Img src="/c-suite/kit" alt="A forest-green golf bag with gold trim, balls, tees and a towel" sizes="(max-width: 960px) 92vw, 40vw" />
          </figure>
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
        <p>{C_SUITE_PLAN.priceLabel}</p>
        <Link className="cs-plaque" href="/c-suite/membership">
          <small>JOIN</small>
          <span>{C_SUITE_NAMES.membership}</span>
        </Link>
      </div>
    </>
  );
}
