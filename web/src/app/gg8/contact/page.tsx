import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/ConstructionField";
import { LeadForm } from "@/components/LeadForm";
import { GG8_DESCRIPTION, GG8_INTERESTS } from "@/content/gg8-copy";
import { gg8Metadata, requireGg8Member } from "@/lib/gg8-access";
import { GG8_NAMES } from "@/lib/gg8-brand";

export function generateMetadata(): Promise<Metadata> {
  return gg8Metadata({ title: `Contact | ${GG8_NAMES.full}`, description: GG8_DESCRIPTION });
}

type Props = { searchParams: Promise<{ lead?: string }> };

// The form posts to /gg8/enquiries, which checks the session again. The sender is the signed-in
// account, shown as text; the handler takes the name and email from the session, not the form.
export default async function Gg8ContactPage({ searchParams }: Props) {
  const account = await requireGg8Member("/gg8/contact");
  // `lead` carries the outcome back to a browser that posted the form without JavaScript.
  const { lead } = await searchParams;

  return (
    <PageFrame>
      <h1 className="page__title">{GG8_NAMES.full}</h1>
      <section aria-labelledby="gg8-enquiry">
        <h2 id="gg8-enquiry">Send an enquiry</h2>
        <LeadForm
          action="/gg8/enquiries"
          identity={{ name: account.name, email: account.email }}
          interests={GG8_INTERESTS}
          defaultInterest="gg8-event"
          initialStatus={lead}
        />
      </section>
      <p>
        <Link href="/gg8">Back to {GG8_NAMES.short}</Link>
      </p>
    </PageFrame>
  );
}
