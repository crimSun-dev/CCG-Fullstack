import type { Metadata } from "next";
import Link from "next/link";
import { Img, Tags } from "@/components/gg8/media";
import { GG8_PLAN } from "@/content/gg8-membership-copy";
import { GG8_AGENDA, GG8_COURSE, GG8_EXPERIENCE, GG8_MASTERCLASS } from "@/content/gg8-copy";
import { GG8_NAMES } from "@/lib/gg8-brand";

export const metadata: Metadata = {
  title: "Program",
  description: `${GG8_NAMES.full}: the one-day program, from the masterclass to the clubhouse.`,
};

// The day, room by room: the route of eight stops, the masterclass, the course, the guest journey.
export default function Gg8ProgramPage() {
  return (
    <>
      <header className="gg8-pagehead">
        <div className="gg8-sec__intro">
          <h1>The program</h1>
          <p className="gg8-pagehead__lead">{GG8_EXPERIENCE.journey}</p>
        </div>
        <figure className="gg8-pagehead__art">
          <Img src="/gg8/arrive" alt="A clubhouse entrance with carved stone signage among tropical planting" sizes="(max-width: 960px) 92vw, 42vw" priority />
        </figure>
        <nav className="gg8-index" aria-label="On this page">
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
      </header>

      <section className="gg8-sec" aria-labelledby="gg8-agenda">
        <div className="gg8-threshold">
          <span className="gg8-plate">{GG8_AGENDA.heading}</span>
        </div>
        <div className="gg8-sec__grid">
          <div className="gg8-sec__intro">
            <h2 id="gg8-agenda">{GG8_AGENDA.title}</h2>
            <div className="gg8-note">
              <strong>{GG8_AGENDA.draft}</strong>
              <span className="gg8-id" lang="id">
                {GG8_AGENDA.draftId}
              </span>
            </div>
          </div>
          <ol className="gg8-route">
            {GG8_AGENDA.items.map((a) => (
              <li key={a.stop}>
                <span className="gg8-route__stop">{a.stop}</span>
                <span className="gg8-route__mark" aria-hidden="true" />
                <span className="gg8-route__what">
                  <time>{a.time}</time>
                  <span className="gg8-route__item">{a.item}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="gg8-sec" aria-labelledby="gg8-masterclass">
        <div className="gg8-threshold">
          <span className="gg8-plate">{GG8_MASTERCLASS.heading}</span>
        </div>
        <div className="gg8-sec__grid gg8-sec__grid--flip">
          <div className="gg8-sec__intro">
            <h2 id="gg8-masterclass">{GG8_MASTERCLASS.title}</h2>
            <p className="gg8-lead">{GG8_MASTERCLASS.lead}</p>
            <p className="gg8-id">{GG8_MASTERCLASS.focus}</p>
            <Tags label={GG8_MASTERCLASS.themesLabel} items={GG8_MASTERCLASS.themes} />
          </div>
          <figure className="gg8-figure">
            <Img src="/gg8/learn" alt="Executives around a teak table in a masterclass, the fairway behind them" sizes="(max-width: 960px) 92vw, 40vw" />
          </figure>
        </div>
        <ol className="gg8-steps" style={{ marginTop: 48 }}>
          {GG8_MASTERCLASS.steps.map((s) => (
            <li key={s.number}>
              <span className="gg8-steps__n" aria-hidden="true">
                {s.number}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="gg8-sec" aria-labelledby="gg8-course">
        <div className="gg8-threshold">
          <span className="gg8-plate">{GG8_COURSE.heading}</span>
        </div>
        <div className="gg8-sec__grid">
          <figure className="gg8-figure">
            <Img src="/gg8/play" alt="A flight of four walking a sunlit fairway between bunkers, seen from above" sizes="(max-width: 960px) 92vw, 40vw" />
          </figure>
          <div className="gg8-sec__intro">
            <h2 id="gg8-course">{GG8_COURSE.title}</h2>
            <p className="gg8-lead">{GG8_COURSE.lead}</p>
            <dl className="gg8-defs">
              {GG8_COURSE.moments.map((m) => (
                <div key={m.title}>
                  <dt>{m.title}</dt>
                  <dd>{m.text}</dd>
                </div>
              ))}
            </dl>
            <Tags label={GG8_COURSE.suggestedLabel} items={GG8_COURSE.suggested} />
          </div>
        </div>
        <ol className="gg8-steps" style={{ marginTop: 48 }}>
          {GG8_COURSE.steps.map((s) => (
            <li key={s.number}>
              <span className="gg8-steps__n" aria-hidden="true">
                {s.number}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="gg8-sec" aria-labelledby="gg8-experience">
        <div className="gg8-threshold">
          <span className="gg8-plate">{GG8_EXPERIENCE.heading}</span>
        </div>
        <div className="gg8-sec__grid gg8-sec__grid--flip">
          <div className="gg8-sec__intro">
            <h2 id="gg8-experience">{GG8_EXPERIENCE.title}</h2>
            <p className="gg8-lead">{GG8_EXPERIENCE.lead}</p>
            <Tags label={GG8_EXPERIENCE.touchpointsLabel} items={GG8_EXPERIENCE.touchpoints} />
          </div>
          <figure className="gg8-figure">
            <Img src="/gg8/kit" alt="A forest-green golf bag with gold trim, balls, tees and a towel" sizes="(max-width: 960px) 92vw, 40vw" />
          </figure>
        </div>
        <ol className="gg8-steps" style={{ marginTop: 48, ["--n" as string]: 5 }}>
          {GG8_EXPERIENCE.steps.map((s) => (
            <li key={s.number}>
              <span className="gg8-steps__n" aria-hidden="true">
                {s.number}
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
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
