import type { Metadata } from "next";
import { PageFrame } from "@/components/ConstructionField";
import { EnquireBand } from "@/components/scenes/EnquireBand";
import { TeamPerson } from "@/components/TeamPerson";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const people = await content.listPeople();

  // The five portraits and no event photograph (owner, 4 Dec 2026).
  return (
    <>
    <PageFrame>
      <h1 className="page__title">The CCG team</h1>
      <ul className="page__body team">
        {people.map((p) => (
          <TeamPerson key={p.id} person={p} showPhoto sizes="(min-width: 48rem) 11rem, 30vw" />
        ))}
      </ul>
    </PageFrame>
    <EnquireBand />
    </>
  );
}
