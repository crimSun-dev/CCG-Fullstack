import type { Metadata } from "next";
import { PageFrame } from "@/components/ConstructionField";
import { Photo } from "@/components/Photo";
import { EnquireBand } from "@/components/scenes/EnquireBand";
import { BENEFITS, COACH, COACH_ERRY, WELCOME } from "@/content/deck-copy";
import { photoById } from "@/content/photos";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "The coach" };

const PORTRAIT_SRC = "/brand/ck-song.jpg";

export default async function CoachPage() {
  const people = await content.listPeople();
  const founder = people.find((p) => p.isFounder);
  const erry = people.find((p) => p.name === COACH_ERRY.name);

  return (
    <>
    <PageFrame>
      <h1 className="page__title">{COACH.heading}</h1>
      <div className="coach__lead">
        <div className="coach__intro">
          <h2 className="coach__name">{WELCOME.signedBy}</h2>
          <p className="coach__tagline">{COACH.tagline}</p>
          {founder && (
            <>
              {founder.role && <p className="coach__role">{founder.role}</p>}
              <p className="coach__bio">{founder.bio}</p>
            </>
          )}
        </div>
        {/* The stage was already dark; the mask lets it fall into the page ground instead of sitting in a box. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- a fixed brand photo at its drawn size */}
        <img
          className="coach__portrait"
          src={PORTRAIT_SRC}
          alt={`${WELCOME.signedBy} speaking on stage, microphone in hand`}
          width={604}
          height={688}
        />
      </div>
      {erry && (
        <section className="coach__lead coach__lead--next" data-person={erry.name}>
          <div className="coach__intro">
            <h2 className="coach__name">{erry.name}</h2>
            <p className="coach__tagline">{COACH_ERRY.tagline}</p>
            {erry.role && <p className="coach__role">{erry.role}</p>}
            {erry.bio && <p className="coach__bio">{erry.bio}</p>}
          </div>
          {/* A still portrait, like CK Song's; its fade follows the person, not the frame (site.css). */}
          <Photo
            photo={photoById("p-erry-coach")}
            sizes="(min-width: 1200px) 34rem, (min-width: 861px) 40vw, 100vw"
            className="frame coach__photo"
          />
        </section>
      )}
      <section className="coach__benefits">
        <h2>Coaching program benefits</h2>
        <ol className="benefits-home__list">
          {BENEFITS.map((b) => (
            <li key={b}>
              <span className="benefits-home__ring" aria-hidden="true" />
              <span>{b}</span>
            </li>
          ))}
        </ol>
      </section>
    </PageFrame>
    <EnquireBand />
    </>
  );
}
