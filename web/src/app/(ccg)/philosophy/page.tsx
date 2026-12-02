import type { Metadata } from "next";
import { PageFrame } from "@/components/ConstructionField";
import { FrameRun } from "@/components/FrameRun";
import { FrameScatter } from "@/components/FrameScatter";
import { LivingSection } from "@/components/LivingSection";
import { PageHead } from "@/components/PageHead";
import { framesFor } from "@/content/photos";
import { EnquireBand } from "@/components/scenes/EnquireBand";
import { BENEFITS, PHILOSOPHY } from "@/content/deck-copy";

export const metadata: Metadata = { title: "Philosophy" };

export default function PhilosophyPage() {
  return (
    <>
    <PageFrame>
      <PageHead field="philosophy">
        <h1 className="page__title">Philosophy</h1>
      </PageHead>
      <div className="page__body statements statements--living">
        <LivingSection field="philosophy-vision" className="statement">
          <h2>Vision</h2>
          <p>{PHILOSOPHY.vision}</p>
        </LivingSection>
        <LivingSection field="philosophy-mission" words="right" className="statement">
          <h2>Mission</h2>
          <p>{PHILOSOPHY.mission}</p>
        </LivingSection>
        <LivingSection field="philosophy-purpose" className="statement">
          <h2>Purpose: {PHILOSOPHY.purposeHeading}</h2>
          <p>{PHILOSOPHY.purpose}</p>
        </LivingSection>
        <LivingSection field="philosophy-values" words="right" className="statement statement--values">
          <h2>Our values</h2>
          <p>{PHILOSOPHY.values}</p>
        </LivingSection>
        <section className="statement">
          <h2>Coaching program benefits</h2>
          <div className="statement__beside">
            <ul>
              {BENEFITS.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <FrameScatter frames={framesFor("/philosophy", "purpose")} />
          </div>
          <FrameRun run="philosophy-values" className="statement__run" />
        </section>
      </div>
    </PageFrame>
    <EnquireBand page="/philosophy" />
    </>
  );
}
