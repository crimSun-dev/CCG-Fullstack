import type { Metadata } from "next";
import Link from "next/link";
import { CourseAtlas } from "@/components/gg8/CourseAtlas";
import { Gg8Scroll } from "@/components/gg8/Gg8Scroll";
import { CrestStage } from "@/components/gg8/CrestStage";
import { Lattice } from "@/components/gg8/Lattice";
import { KeepWhole } from "@/components/gg8/media";
import { GG8_MEMBERSHIP, GG8_PLAN, POSITIONS, SEATS_PER_SESSION } from "@/content/gg8-membership-copy";
import { GG8_CLOSING, GG8_CLUB, GG8_DESCRIPTION, GG8_HERO, GG8_VALUE } from "@/content/gg8-copy";
import { GG8_NAMES } from "@/lib/gg8-brand";

// Home. The root layout's default title is the site name, so none is set here.
export const metadata: Metadata = { description: GG8_DESCRIPTION };

// The pendopo, walked through in six acts (scrollcraft/builds/gg8-home/BRIEF.md):
//   1 the gate: layered planes, the carved screens slide away and the frames pass the camera
//   2 the club: a horizontal track of the three pillars
//   3 the city: the course atlas draws itself and the pins drop (the peak)
//   4 the value: an editorial spread
//   5 the offer: the membership listing card, wiped in
//   6 the close
// All copy comes from the content modules; nothing here is new wording except the atlas's.

const PILLAR_PHOTOS: Record<string, { src: string; alt: string }> = {
  Learn: { src: "/gg8/learn", alt: "Executives around a teak table in a masterclass, the fairway behind them" },
  Connect: { src: "/gg8/connect", alt: "Four executives in batik talking over lunch on a clubhouse terrace" },
  Play: { src: "/gg8/play", alt: "A flight of four walking a sunlit fairway between bunkers, seen from above" },
};

function Img({ src, alt, sizes, className, priority }: { src: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={`${src}-1600.webp`}
      srcSet={`${src}-800.webp 800w, ${src}-1600.webp 1600w`}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}

function Tee() {
  return (
    <svg viewBox="0 0 14 18" aria-hidden="true">
      <circle cx="7" cy="4" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2 8.5h10L8 11v6H6v-6z" fill="currentColor" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 18 12" aria-hidden="true">
      <path d="M0 6h16M11 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

const FLIGHTS = SEATS_PER_SESSION / 4;

export default function Gg8HomePage() {
  const [priceFigure, ...priceRest] = GG8_PLAN.priceLabel.split(" per ");
  const pricePer = priceRest.length ? `per ${priceRest.join(" per ")}` : "";

  return (
    <>
      <Gg8Scroll />

      {/* 1. the gate */}
      <section className="gg8-act gg8-hero" data-act data-sc-act="gate" aria-labelledby="gg8-hero">
        <div className="gg8-stage">
          <div className="gg8-hero__screen gg8-hero__screen--l">
            <Lattice id="l" />
          </div>
          <div className="gg8-hero__screen gg8-hero__screen--r">
            <Lattice id="r" />
          </div>
          <div className="gg8-hero__opening">
            <div className="gg8-hero__plate">
              <Img src="/gg8/gate" alt={`Carved teak doors standing open onto the fairway at dawn, ${GG8_NAMES.gate}`} sizes="100vw" priority />
              <div className="gg8-hero__beyond" aria-hidden="true">
                <Img src="/gg8/play" alt="" sizes="100vw" />
              </div>
            </div>
            <div className="gg8-hero__step gg8-hero__step--1" />
            <div className="gg8-hero__step gg8-hero__step--2" />
            <div className="gg8-hero__step gg8-hero__step--3" />
            <p className="gg8-hero__cap" aria-hidden="true">
              {GG8_CLUB.pillars.map((p, i) => (
                <span key={p.number}>
                  {i > 0 && " · "}
                  <b>{p.number}</b> {p.title.toUpperCase()}
                </span>
              ))}
            </p>
            <div className="gg8-hero__spine gg8-spine" />
          </div>
          <i className="gg8-hero__cord" style={{ left: 340 }} aria-hidden="true" />
          <i className="gg8-hero__cord" style={{ left: 840 }} aria-hidden="true" />
          <div className="gg8-hero__sign">
            <div className="gg8-hero__finial">
              <CrestStage alt="" mode="spin" className="gg8-crest--finial" />
            </div>
          <div className="gg8-hero__board">
            <h1 id="gg8-hero">{GG8_NAMES.full}</h1>
            <p className="gg8-hero__line">
              <strong>{GG8_HERO.subtitle}</strong>: {GG8_HERO.line}
            </p>
            <p className="gg8-hero__promise">{GG8_HERO.promise}</p>
            <div className="gg8-hero__acts">
              <Link className="gg8-plaque" href="/gg8/membership">
                <small aria-hidden="true">MEMBERSHIP</small>
                <span aria-hidden="true">
                  {priceFigure} <em>{pricePer}</em>
                </span>
                <span className="gg8-sr">
                  {GG8_NAMES.membership}: {GG8_PLAN.priceLabel}
                </span>
              </Link>
              <Link className="gg8-textlink" href="/gg8/program">
                See the program
              </Link>
            </div>
            <p className="gg8-hero__foot">
              <span>{GG8_HERO.eyebrow}</span>
              <span>By {GG8_HERO.presenter}</span>
            </p>
          </div>
          </div>
          <p className="gg8-hero__motto" aria-hidden="true">
            {GG8_HERO.motto
              .split(". ")
              .map((s) => s.replace(/\.$/, ""))
              .map((s, i, all) => (
                <span key={s}>
                  {s}
                  {i < all.length - 1 ? "." : "."}
                </span>
              ))}
          </p>
          <p className="gg8-sr">{GG8_HERO.motto}</p>
        </div>
      </section>

      {/* 2. the club */}
      <section className="gg8-act gg8-club" data-act data-sc-act="club" aria-labelledby="gg8-club">
        <div className="gg8-stage">
          <div className="gg8-club__head gg8-threshold">
            <span className="gg8-plate">{GG8_CLUB.heading}</span>
          </div>
          <div className="gg8-track" data-track>
            <div className="gg8-track__intro">
              <h2 id="gg8-club">{GG8_CLUB.title}</h2>
              <p className="gg8-lead">{GG8_CLUB.lead}</p>
              <p className="gg8-id" lang="id">
                {GG8_CLUB.leadId}
              </p>
              <h3>{GG8_CLUB.newWay}</h3>
              <dl className="gg8-format">
                <dt>{GG8_CLUB.formatLabel}</dt>
                <dd>
                  {GG8_CLUB.format.map((f) => (
                    <span key={f}>{f}</span>
                  ))}
                </dd>
              </dl>
            </div>
            {GG8_CLUB.pillars.map((p) => (
              <article className="gg8-pillar" key={p.number}>
                <div className="gg8-pillar__img">
                  <Img src={PILLAR_PHOTOS[p.title].src} alt={PILLAR_PHOTOS[p.title].alt} sizes="(max-width: 960px) 92vw, 560px" />
                </div>
                <div className="gg8-pillar__body">
                  <h3>
                    <span className="gg8-pillar__num">{p.number}</span> {p.title}
                  </h3>
                  <p>{p.text}</p>
                  <p>{p.short}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="gg8-club__spine gg8-spine" />
        </div>
      </section>

      {/* 3. the city: the peak */}
      <section className="gg8-act gg8-city" data-act data-act-narrow=".gg8-atlas__map" data-sc-act="city" aria-labelledby="gg8-courses">
        <span id="courses" className="gg8-anchor" aria-hidden="true" />
        <div className="gg8-stage">
          <CourseAtlas />
          <div className="gg8-city__spine gg8-spine" />
        </div>
      </section>

      {/* 4. the value */}
      <section className="gg8-value" data-sc-act="value" aria-labelledby="gg8-value">
        <div className="gg8-threshold">
          <span className="gg8-plate">{GG8_VALUE.heading}</span>
        </div>
        <div className="gg8-value__head" data-in>
          <h2 id="gg8-value">{GG8_VALUE.title}</h2>
          <p className="gg8-lead">{GG8_VALUE.lead}</p>
          <p className="gg8-id" lang="id">
            {GG8_VALUE.leadId}
          </p>
        </div>
        <figure className="gg8-value__lead-photo" data-in>
          <Img src="/gg8/arrive" alt="A clubhouse entrance with carved stone signage among tropical planting" sizes="(max-width: 960px) 92vw, 46vw" />
        </figure>
        <ul className="gg8-value__items">
          {GG8_VALUE.items.map((v) => (
            <li key={v.title} data-in>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
              <p className="gg8-id" lang="id">
                {v.textId}
              </p>
            </li>
          ))}
        </ul>
        <div className="gg8-value__strip">
          <figure data-in>
            <Img src="/gg8/carts" alt="Two club golf carts in forest green waiting on a stone drive" sizes="(max-width: 960px) 46vw, 34vw" />
          </figure>
          <figure data-in>
            <Img src="/gg8/kit" alt="A forest-green golf bag with gold trim, balls, tees and a towel" sizes="(max-width: 960px) 46vw, 28vw" />
          </figure>
          <figure data-in>
            <Img src="/gg8/invite" alt="Forest and ivory business cards with the gold crest on stone" sizes="(max-width: 960px) 92vw, 38vw" />
          </figure>
        </div>
      </section>

      {/* 5. the offer: the listing */}
      <section className="gg8-offer" data-sc-act="offer" data-wipe aria-labelledby="gg8-offer">
        <article className="gg8-listing">
          <div className="gg8-listing__photo">
            <Img src="/gg8/poster" alt={`The event poster: a lake at sunset under the crest and the name ${GG8_NAMES.full}`} sizes="(max-width: 960px) 96vw, 420px" priority />
          </div>
          <div className="gg8-listing__body">
            <h2 id="gg8-offer">{GG8_NAMES.membership}</h2>
            <p className="gg8-price" aria-label={GG8_PLAN.priceLabel}>
              <b aria-hidden="true">{priceFigure}</b> <span aria-hidden="true">{pricePer}</span>
            </p>
            <dl className="gg8-stats">
              <div>
                <Tee />
                <dt>{SEATS_PER_SESSION}</dt>
                <dd>places per session</dd>
              </div>
              <div>
                <svg viewBox="0 0 22 22" aria-hidden="true">
                  <path d="M6 20V3l11 4-11 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M2 20h18" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <dt>{FLIGHTS}</dt>
                <dd>flights of four</dd>
              </div>
            </dl>
            <p className="gg8-seats">{GG8_MEMBERSHIP.seats}</p>
            <ul className="gg8-includes" aria-label={GG8_MEMBERSHIP.includesHeading}>
              {GG8_MEMBERSHIP.includes.map((line) => (
                <li key={line}>
                  <Tee />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="gg8-who-can">
              {POSITIONS.map((p) => (
                <span key={p.value}>{p.label}</span>
              ))}
              <p>{GG8_MEMBERSHIP.eligibility}</p>
            </div>
            <div className="gg8-listing__acts">
              <Link className="gg8-plaque" href="/gg8/membership">
                <small>{GG8_MEMBERSHIP.applyLabel.toUpperCase()}</small>
                <span>
                  {priceFigure} <em>{pricePer}</em>
                </span>
              </Link>
              <Link className="gg8-textlink" href="/gg8/program">
                See the program
              </Link>
            </div>
          </div>
        </article>
        <div className="gg8-offer__spine gg8-spine" />
      </section>

      {/* 6. close */}
      <section className="gg8-close" data-sc-act="close" aria-labelledby="gg8-closing">
        <CrestStage alt={`The ${GG8_NAMES.short} crest`} />
        <div className="gg8-close__words" data-in>
          <h2 id="gg8-closing">
            <KeepWhole text={GG8_CLOSING.title} />
          </h2>
          <p className="gg8-close__line">{GG8_CLOSING.line}</p>
          <p className="gg8-close__stages">
            {GG8_CLOSING.stages.map((s, i) => (
              <span key={s} style={{ display: "contents" }}>
                {i > 0 && <i aria-hidden="true" />}
                <span>{s}</span>
              </span>
            ))}
          </p>
        </div>
        <nav aria-label="More about the club" data-in>
          <ul>
            <li>
              <Link href="/gg8/program">
                The program: the day, the masterclass, the course and the guest experience
                <Arrow />
              </Link>
            </li>
            <li>
              <Link href="/gg8/about">
                About the club: identity, names, delivery and outcomes
                <Arrow />
              </Link>
            </li>
            <li>
              <Link href="/gg8/membership">
                Membership: {GG8_PLAN.priceLabel}
                <Arrow />
              </Link>
            </li>
          </ul>
        </nav>
      </section>
    </>
  );
}
