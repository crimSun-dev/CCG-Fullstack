import type { Metadata } from "next";
import { PageFrame } from "@/components/ConstructionField";
import { Photo } from "@/components/Photo";
import { EnquireBand } from "@/components/scenes/EnquireBand";
import { BENEFITS, COACH, COACHES, WELCOME } from "@/content/deck-copy";
import { photoById } from "@/content/photos";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "The coach" };

const PORTRAIT_SRC = "/brand/ck-song.jpg";

export default async function CoachPage() {
  const people = await content.listPeople();
  const founder = people.find((p) => p.isFounder);
  // A person with no record is left out, not shown empty.
  const coaches = COACHES.flatMap((coach) => {
    const person = people.find((p) => p.name === coach.name);
    return person ? [{ ...coach, person }] : [];
  });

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
      {coaches.map(({ person, tagline, photo, photoClass }) => (
        <section key={person.id} className="coach__lead coach__lead--next" data-person={person.name}>
          <div className="coach__intro">
            <h2 className="coach__name">{person.name}</h2>
            {tagline && <p className="coach__tagline">{tagline}</p>}
            {person.role && <p className="coach__role">{person.role}</p>}
            {person.bio && <p className="coach__bio">{person.bio}</p>}
          </div>
          {/* A still portrait, like CK Song's; its fade follows the person, not the frame (site.css). */}
          <Photo
            photo={photoById(photo)}
            sizes="(min-width: 1200px) 34rem, (min-width: 861px) 40vw, 100vw"
            className={photoClass ? `frame coach__photo ${photoClass}` : "frame coach__photo"}
          />
        </section>
      ))}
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
