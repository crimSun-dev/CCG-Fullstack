import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import { C_SUITE_SIGN_IN } from "@/lib/c-suite-access";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";
import { cSuiteDb } from "@/lib/c-suite-db";
import { canDecideCSuite, canReadCSuite } from "@/lib/c-suite-roles";
import { membershipState } from "@/lib/membership-lifecycle";
import { cSuiteServices } from "@/lib/services";
import { C_SUITE_UNAVAILABLE as UNAVAILABLE } from "@/lib/c-suite-availability";

export const metadata: Metadata = { title: "Memberships", robots: { index: false, follow: false } };

const DONE: Record<string, string> = { cancelled: "Membership cancelled." };
const ERRORS: Record<string, string> = {
  ALREADY_CANCELLED: "That membership was already cancelled.",
  NOT_FOUND: "That membership no longer exists.",
  INVALID: "Not saved: a note can be at most 1000 characters.",
};

type Props = { searchParams: Promise<{ done?: string; error?: string }> };

// Memberships with their state: active from acceptance until cancelled. Everyone with a staff role
// reads; only ADMIN and OWNER cancel. There is no price and no payment.
export default async function CSuiteMembersPage({ searchParams }: Props) {
  const user = await currentAdmin();
  if (!user) redirect(C_SUITE_SIGN_IN);
  if (!canReadCSuite(user.role)) redirect("/c-suite");
  const decide = canDecideCSuite(user.role);
  const params = await searchParams;

  const cSuite = await cSuiteServices();
  const db = cSuiteDb();
  if (cSuite.status !== "OPEN" || !db) {
    return (
      <div className="cs-operate cs-staff">
        <h1>{C_SUITE_NAMES.membership}: memberships</h1>
        <p role="status">{UNAVAILABLE[cSuite.status === "OPEN" ? "NOT_CONFIGURED" : cSuite.status]}</p>
      </div>
    );
  }

  const memberships = await db.membership.findMany({ orderBy: { acceptedAt: "desc" } });

  return (
    <div className="cs-operate cs-staff">
      <h1>{C_SUITE_NAMES.membership}: memberships</h1>
      <p>
        Signed in as {user.name} ({user.role}). <Link href="/c-suite/staff">Applications</Link>
      </p>
      {params.done && DONE[params.done] && <p role="status">{DONE[params.done]}</p>}
      {params.error && <p role="alert">{ERRORS[params.error] ?? "Not saved."}</p>}

      {memberships.map((m) => (
        <section key={m.id} aria-label={m.accountName}>
          <h2>
            {m.accountName} ({m.accountEmail})
          </h2>
          <dl>
            <dt>State</dt>
            <dd>{membershipState(m)}</dd>
            <dt>Accepted</dt>
            <dd>{m.acceptedAt.toISOString()}</dd>
            {m.cancelledAt && (
              <>
                <dt>Cancelled</dt>
                <dd>
                  {m.cancelledAt.toISOString()} by {m.cancelledByName}
                  {m.cancelNote ? `: ${m.cancelNote}` : ""}
                </dd>
              </>
            )}
          </dl>
          {decide && !m.cancelledAt && (
            <form method="post" action={`/c-suite/staff/memberships/${m.id}/cancel`}>
              <fieldset>
                <legend>Cancel this membership</legend>
                <label>
                  Note (optional) <input name="note" maxLength={1000} />
                </label>{" "}
                <button type="submit">Cancel membership</button>
              </fieldset>
            </form>
          )}
        </section>
      ))}
    </div>
  );
}
