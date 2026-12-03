import type { Metadata } from "next";
import { PageFrame } from "@/components/ConstructionField";
import { PageHead } from "@/components/PageHead";
import { EnquireBand } from "@/components/scenes/EnquireBand";
import Link from "next/link";
import { PartnerSections } from "@/components/PartnerTiles";
import { content } from "@/lib/content";

export const metadata: Metadata = { title: "Programs" };

// The programs, then the two partner tiles, then the enquiry band: no photographs below the tiles
// (owner, 3 Dec 2026).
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
    </PageFrame>
    <EnquireBand page="/programs" />
    </>
  );
}
