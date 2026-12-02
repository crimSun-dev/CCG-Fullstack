import type { Metadata } from "next";
import { PageFrame } from "@/components/ConstructionField";
import { EnquireBand } from "@/components/scenes/EnquireBand";
import { TeamPerson } from "@/components/TeamPerson";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const people = await content.listPeople();

  return (
    <>
    <PageFrame>
      <h1 className="page__title">CCG management team</h1>
      <ul className="page__body team">
        {people.map((p) => (
          <TeamPerson key={p.id} person={p} />
        ))}
      </ul>
    </PageFrame>
    <EnquireBand />
    </>
  );
}
