import type { Metadata } from "next";
import Link from "next/link";
import { CourseAtlas } from "@/components/c-suite/CourseAtlas";
import { CourseShots } from "@/components/c-suite/CourseShots";
import { CSuiteScroll } from "@/components/c-suite/CSuiteScroll";
import { Lattice } from "@/components/c-suite/Lattice";
import { KeepWhole, Shot } from "@/components/c-suite/media";
import { View } from "@/components/c-suite/View";
import { C_SUITE_MEMBERSHIP, POSITIONS, SEATS_PER_SESSION } from "@/content/c-suite-membership-copy";
import { C_SUITE_CLOSING, C_SUITE_CLUB, C_SUITE_DESCRIPTION, C_SUITE_HERO, C_SUITE_VALUE, C_SUITE_VIEWS_NOTE } from "@/content/c-suite-copy";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

// Home. The root layout's default title is the site name, so none is set here.
export const metadata: Metadata = { description: C_SUITE_DESCRIPTION };

// The pendopo, walked through in six acts (scrollcraft/builds/c-suite-home/BRIEF.md):
//   1 the gate: layered planes, the carved screens slide away and the frames pass the camera
//   2 the club: a horizontal track of the three pillars
//   3 the city: the course atlas draws itself and the pins drop (the peak)
//   4 the value: an editorial spread
//   5 the offer: the membership listing card, wiped in
//   6 the close
// All copy comes from the content modules; nothing here is new wording except the atlas's.

// Event photographs from the registry (content/photos.ts), by slot. The gate's own image stays the
// generated one (owner, 3 Dec 2026).
const PILLAR_PHOTOS: Record<string, string> = { Learn: "s0114", Connect: "s0127", Play: "s0139" };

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

const ROW_SIZES = "(max-width: 960px) 100vw, 37vw";

export default function CSuiteHomePage() {
  return (
    <>
      <CSuiteScroll />
      <CourseShots />

      {/* 1. the gate */}
      <section className="cs-act cs-hero" data-act data-sc-act="gate" aria-labelledby="cs-hero">
        <div className="cs-stage">
          <div className="cs-hero__screen cs-hero__screen--l">
            <Lattice id="l" />
          </div>
          <div className="cs-hero__screen cs-hero__screen--r">
            <Lattice id="r" />
          </div>
          <div className="cs-hero__opening">
            <div className="cs-hero__plate">
              <Img src="/c-suite/gate" alt="Carved teak doors standing open onto the fairway at dawn" sizes="100vw" priority />
              <div className="cs-hero__beyond" aria-hidden="true">
                <Shot id="s0153" sizes="100vw" decorative />
              </div>
            </div>
            <div className="cs-hero__step cs-hero__step--1" />
            <div className="cs-hero__step cs-hero__step--2" />
            <div className="cs-hero__step cs-hero__step--3" />
            <p className="cs-hero__cap" aria-hidden="true">
              {C_SUITE_CLUB.pillars.map((p, i) => (
                <span key={p.number}>
                  {i > 0 && " · "}
                  <b>{p.number}</b> {p.title.toUpperCase()}
                </span>
              ))}
            </p>
            <div className="cs-hero__spine cs-spine" />
          </div>
          <i className="cs-hero__cord" style={{ left: 340 }} aria-hidden="true" />
          <i className="cs-hero__cord" style={{ left: 840 }} aria-hidden="true" />
          <div className="cs-hero__sign">
          <div className="cs-hero__board">
            <h1 id="cs-hero">{C_SUITE_NAMES.full}</h1>
            <p className="cs-hero__line">
              {C_SUITE_HERO.line}
            </p>
            <p className="cs-hero__promise">{C_SUITE_HERO.promise}</p>
            <div className="cs-hero__acts">
              <Link className="cs-plaque" href="/c-suite/membership">
                <small aria-hidden="true">MEMBERSHIP</small>
                <span aria-hidden="true">
                  {C_SUITE_MEMBERSHIP.applyLabel} <em>{C_SUITE_MEMBERSHIP.signUpWith}</em>
                </span>
                <span className="cs-sr">
                  {C_SUITE_NAMES.membership}: {C_SUITE_MEMBERSHIP.applyLabel.toLowerCase()} {C_SUITE_MEMBERSHIP.signUpWith}
                </span>
              </Link>
              <Link className="cs-textlink" href="/c-suite/program">
                See the program
              </Link>
            </div>
            <p className="cs-hero__foot">
              <span>{C_SUITE_HERO.eyebrow}</span>
              <span>By {C_SUITE_HERO.presenter}</span>
            </p>
          </div>
          </div>
          <p className="cs-hero__motto" aria-hidden="true">
            {C_SUITE_HERO.motto
              .split(". ")
              .map((s) => s.replace(/\.$/, ""))
              .map((s, i, all) => (
                <span key={s}>
                  {s}
                  {i < all.length - 1 ? "." : "."}
                </span>
              ))}
          </p>
          <p className="cs-sr">{C_SUITE_HERO.motto}</p>
        </div>
      </section>

      {/* 2. the club */}
      <section className="cs-act cs-club" data-act data-sc-act="club" aria-labelledby="cs-club">
        <div className="cs-stage">
          <div className="cs-club__head cs-threshold">
            <span className="cs-plate">{C_SUITE_CLUB.heading}</span>
          </div>
          <div className="cs-track" data-track>
            <div className="cs-track__intro">
              <h2 id="cs-club">{C_SUITE_CLUB.title}</h2>
              <p className="cs-lead">{C_SUITE_CLUB.lead}</p>
              <h3>{C_SUITE_CLUB.newWay}</h3>
              <dl className="cs-format">
                <dt>{C_SUITE_CLUB.formatLabel}</dt>
                <dd>
                  {C_SUITE_CLUB.format.map((f) => (
                    <span key={f}>{f}</span>
                  ))}
                </dd>
              </dl>
            </div>
            {C_SUITE_CLUB.pillars.map((p) => (
              <article className="cs-pillar" key={p.number}>
                <div className="cs-pillar__img">
                  <Shot id={PILLAR_PHOTOS[p.title]} className="cs-dissolve" sizes="(max-width: 960px) 92vw, 560px" />
                </div>
                <div className="cs-pillar__body">
                  <h3>
                    <span className="cs-pillar__num">{p.number}</span> {p.title}
                  </h3>
                  <p>{p.text}</p>
                  <p>{p.short}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="cs-club__spine cs-spine" />
        </div>
      </section>

      {/* 3. the city: the peak */}
      <section className="cs-act cs-city" data-act data-act-narrow=".cs-atlas__map" data-sc-act="city" aria-labelledby="cs-courses">
        <span id="courses" className="cs-anchor" aria-hidden="true" />
        <div className="cs-stage">
          <CourseAtlas />
          <div className="cs-city__spine cs-spine" />
        </div>
      </section>

      {/* 4. the value */}
      <section className="cs-value" data-sc-act="value" aria-labelledby="cs-value">
        {/* the pond is the backdrop of the four reasons, behind their words (design, decision 10) */}
        <div className="cs-value__stage">
          <View
            id="home-value"
            sizes="(max-width: 960px) 160vw, 100vw"
            caption={{ text: C_SUITE_VIEWS_NOTE, kind: "note" }}
            backdrop={{ side: "left" }}
          />
          <div className="cs-threshold">
            <span className="cs-plate">{C_SUITE_VALUE.heading}</span>
          </div>
          <div className="cs-value__head" data-in>
            <h2 id="cs-value">{C_SUITE_VALUE.title}</h2>
            <p className="cs-lead">{C_SUITE_VALUE.lead}</p>
          </div>
          <ul className="cs-value__items">
            {C_SUITE_VALUE.items.map((v) => (
              <li key={v.title} data-in>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
        {/* one hole, played left to right: the tee, the fairway, the cup */}
        <div className="cs-value__row" data-shot-row>
          {(["home-tee", "home-fairway", "home-cup"] as const).map((id, i) => (
            <View key={id} id={id} sizes={ROW_SIZES} caption={{ text: C_SUITE_CLOSING.stages[i], kind: "stage" }} />
          ))}
        </div>
      </section>

      {/* 5. the offer: the listing */}
      <section className="cs-offer" data-sc-act="offer" data-wipe aria-labelledby="cs-offer">
        <div className="cs-wipe">
          <div className="cs-wipe__in">
            <article className="cs-listing">
              <div className="cs-listing__photo">
                <Shot id="s0109" sizes="(max-width: 960px) 96vw, 420px" priority />
              </div>
              <div className="cs-listing__body">
                <h2 id="cs-offer">{C_SUITE_NAMES.membership}</h2>
                <dl className="cs-stats">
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
                <p className="cs-seats">{C_SUITE_MEMBERSHIP.seats}</p>
                <ul className="cs-includes" aria-label={C_SUITE_MEMBERSHIP.includesHeading}>
                  {C_SUITE_MEMBERSHIP.includes.map((line) => (
                    <li key={line}>
                      <Tee />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <div className="cs-who-can">
                  {POSITIONS.map((p) => (
                    <span key={p.value}>{p.label}</span>
                  ))}
                  <p>{C_SUITE_MEMBERSHIP.eligibility}</p>
                </div>
                <div className="cs-listing__acts">
                  <Link className="cs-plaque" href="/c-suite/membership">
                    {/* the action in the large face, as on the hero's plaque (critique, 5 Dec 2026) */}
                    <span>
                      {C_SUITE_MEMBERSHIP.applyLabel} <em>{C_SUITE_MEMBERSHIP.signUpWith}</em>
                    </span>
                  </Link>
                  <Link className="cs-textlink" href="/c-suite/program">
                    See the program
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
        <div className="cs-offer__spine cs-spine" />
      </section>

      {/* 6. close */}
      <section className="cs-close" data-sc-act="close" aria-labelledby="cs-closing">
        <div className="cs-close__words" data-in>
          <h2 id="cs-closing">
            <KeepWhole text={C_SUITE_CLOSING.title} />
          </h2>
          <p className="cs-close__line">{C_SUITE_CLOSING.line}</p>
          <p className="cs-close__stages">
            {C_SUITE_CLOSING.stages.map((s, i) => (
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
              <Link href="/c-suite/program">
                The program: the day, the masterclass, the course and the guest experience
                <Arrow />
              </Link>
            </li>
            <li>
              <Link href="/c-suite/about">
                About the club: delivery, outcomes and the first event
                <Arrow />
              </Link>
            </li>
            <li>
              <Link href="/c-suite/membership">
                Membership: {C_SUITE_MEMBERSHIP.applyLabel.toLowerCase()} {C_SUITE_MEMBERSHIP.signUpWith}
                <Arrow />
              </Link>
            </li>
          </ul>
        </nav>
      </section>
    </>
  );
}
