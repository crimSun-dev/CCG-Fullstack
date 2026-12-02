import type { Metadata } from "next";
import { PageFrame } from "@/components/ConstructionField";
import { FrameRun } from "@/components/FrameRun";
import { Photo } from "@/components/Photo";
import { EnquireBand } from "@/components/scenes/EnquireBand";
import { TeamPerson } from "@/components/TeamPerson";
import { photoById } from "@/content/photos";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const people = await content.listPeople();

  // People first. The event photographs follow them (photo ledger, src/content/photos.ts).
  return (
    <>
    <PageFrame>
      <h1 className="page__title">The CCG team</h1>
      <ul className="page__body team">
        {people.map((p) => (
          <TeamPerson key={p.id} person={p} showPhoto sizes="(min-width: 48rem) 11rem, 30vw" />
        ))}
      </ul>
      <FrameRun run="team-gathering" className="team__gathering" />
      <Photo photo={photoById("s0118")} sizes="(min-width: 75rem) 72rem, 100vw" className="frame frame--dark team__band" />
    </PageFrame>
    <EnquireBand page="/team" />
    </>
  );
}
