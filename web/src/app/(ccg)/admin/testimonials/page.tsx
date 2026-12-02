import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import { canReadLeads } from "@/lib/session-service";
import { listAllForStaff } from "@/content/testimonials";

export const metadata: Metadata = { title: "Testimonials", robots: { index: false, follow: false } };

// Staff preview of every testimonial, drafts included. The only page allowed to read drafts
// (tests/unit/testimonials.test.ts). Publishing one is a code change that records the approval.
export default async function TestimonialsPreviewPage() {
  const admin = await currentAdmin();
  if (!admin) redirect("/login");
  if (!canReadLeads(admin.role)) redirect("/account");

  const entries = listAllForStaff();

  return (
    <div className="operate">
      <div className="ccg-wrap">
        <div className="operate__bar">
          <div>
            <h1>Testimonials</h1>
            <p className="operate__who">
              Drafts stay off the public site until the quoted person approves the wording, their name and role.
            </p>
          </div>
          <Link href="/admin">Back to admin</Link>
        </div>
        <ol className="testimonial-preview">
          {entries.map((t) => (
            <li key={t.id} data-status={t.status}>
              <p className="testimonial-preview__status">{t.status === "draft" ? "Draft, not approved" : "Approved"}</p>
              <blockquote>
                <p>{t.text}</p>
              </blockquote>
              <p className="testimonial-preview__by">
                {t.status === "approved"
                  ? `${[t.speaker.name, t.speaker.role, t.speaker.org].filter(Boolean).join(", ")}. Approved by ${t.approval.by} on ${t.approval.on} (${t.approval.channel}).`
                  : "No speaker yet."}
                {t.aboutCkSong ? " About CK Song; leads the section once approved." : ""}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
