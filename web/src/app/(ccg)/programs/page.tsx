import type { Metadata } from "next";
import { PageFrame } from "@/components/ConstructionField";
import { FrameRun } from "@/components/FrameRun";
import { FrameScatter } from "@/components/FrameScatter";
import { PageHead } from "@/components/PageHead";
import { Photo } from "@/components/Photo";
import { framesFor } from "@/content/photos";
import { EnquireBand } from "@/components/scenes/EnquireBand";
import Link from "next/link";
import { PartnerSections } from "@/components/PartnerTiles";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "Programs" };

export default async function ProgramsPage() {
  const programs = await content.listPublicPrograms();

  return (
    <>
    <PageFrame>
      <PageHead field="programs">
        <h1 className="page__title">Programs</h1>
      </PageHead>
      <div className="page__body program-list">
        {programs.map((p) => (
          <section key={p.code}>
            <h2>
              <Link href={`/programs/${p.code}`}>{p.title}</Link>
            </h2>
            <p>{p.summary}</p>
          </section>
        ))}
        <PartnerSections />
      </div>
      <div className="page-gallery">
        <FrameRun run="programs-room-1" />
        <FrameScatter frames={framesFor("/programs", "group-panels")} />
        <FrameRun run="programs-course-1" />
        <Photo photo={framesFor("/programs", "course").find((f) => f.kind !== "run")!} sizes="(min-width: 75rem) 72rem, 100vw" className="frame frame--dark home-band" />
        <FrameRun run="programs-room-2" />
        <FrameRun run="programs-course-3" />
        <FrameRun run="programs-course-2" />
      </div>
    </PageFrame>
    <EnquireBand page="/programs" />
    </>
  );
}
