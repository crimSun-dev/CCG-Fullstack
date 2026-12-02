import type { Metadata } from "next";
import { PageFrame } from "@/components/ConstructionField";
import { Photo } from "@/components/Photo";
import { EnquireBand } from "@/components/scenes/EnquireBand";
import { TeamPerson } from "@/components/TeamPerson";
import { photoById } from "@/content/photos";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const people = await content.listPeople();
  // The photo ledger's frames for /team (src/content/photos.ts): one band under the title, then the
  // table, the ceremony and the sofa gathered after the people.
  const [banquet, banquetInset, table, ceremony, sofa] = ["s0118", "s0119", "c0075", "c0071", "s0121"].map(photoById);

  return (
    <>
    <PageFrame>
      <h1 className="page__title">CCG management team</h1>
      <Photo photo={banquet} sizes="(min-width: 75rem) 72rem, 100vw" className="frame frame--dark team__band" />
      <ul className="page__body team">
        {people.map((p) => (
          <TeamPerson key={p.id} person={p} showPhoto sizes="(min-width: 48rem) 11rem, 34vw" />
        ))}
      </ul>
      <div className="team__gathering">
        <Photo photo={table} sizes="(min-width: 48rem) 30vw, 70vw" className="frame frame--dark frame--panel team__gathering-panel" />
        <div className="team__gathering-side">
          <Photo photo={sofa} sizes="(min-width: 48rem) 45vw, 100vw" className="frame frame--dark" />
          <div className="team__gathering-insets">
            <Photo photo={ceremony} sizes="(min-width: 48rem) 20vw, 46vw" className="frame frame--dark frame--inset" />
            <Photo photo={banquetInset} sizes="(min-width: 48rem) 20vw, 46vw" className="frame frame--dark frame--inset" />
          </div>
        </div>
      </div>
    </PageFrame>
    <EnquireBand />
    </>
  );
}
