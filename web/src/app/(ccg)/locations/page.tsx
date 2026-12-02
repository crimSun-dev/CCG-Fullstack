import type { Metadata } from "next";
import { PageFrame } from "@/components/ConstructionField";
import { FrameRun } from "@/components/FrameRun";
import { FrameScatter } from "@/components/FrameScatter";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { framesFor, photoById } from "@/content/photos";
import { EnquireBand } from "@/components/scenes/EnquireBand";
import { content } from "@/lib/content";
import { OfficeRoute } from "@/components/scenes/OfficeRoute";

export const metadata: Metadata = { title: "Locations" };

const KIND_LABEL = { HEAD: "Head office", BRANCH: "Branch office" } as const;

export default async function LocationsPage() {
  const offices = await content.listOffices();

  return (
    <>
    <PageFrame>
      <PageHead field="locations">
        <h1 className="page__title">Office locations</h1>
      </PageHead>
      {offices.length > 1 && <OfficeRoute from={offices[0].city} to={offices[offices.length - 1].city} />}
      <div className="page__body offices">
        {offices.map((o) => (
          <section key={o.id}>
            <h2>{o.city}</h2>
            <p>{KIND_LABEL[o.kind]}</p>
            {o.address && <address>{o.address}</address>}
          </section>
        ))}
      </div>
      <div className="page-gallery">
        <Photo photo={photoById("s0174")} sizes="(min-width: 75rem) 72rem, 100vw" className="frame frame--dark home-band" />
        <FrameRun run="locations-plaza" />
        <FrameScatter frames={framesFor("/locations").filter((f) => f.id === "s0162" || f.id === "s0161")} />
        <FrameRun run="locations-towers" />
        <Photo photo={photoById("s0166")} sizes="(min-width: 75rem) 72rem, 100vw" className="frame frame--dark home-band" />
        <FrameRun run="locations-streets" className="statement__run" />
      </div>
    </PageFrame>
    <EnquireBand page="/locations" />
    </>
  );
}
