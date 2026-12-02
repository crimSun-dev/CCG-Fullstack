import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import { C_SUITE_SIGN_IN } from "@/lib/c-suite-access";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";
import { cSuiteDb } from "@/lib/c-suite-db";
import { canDecideCSuite, canReadCSuite } from "@/lib/c-suite-roles";
import { membershipState, todayJakarta, ymd } from "@/lib/membership-lifecycle";
import { cSuiteServices } from "@/lib/services";
import { C_SUITE_UNAVAILABLE as UNAVAILABLE } from "@/lib/c-suite-availability";

export const metadata: Metadata = { title: "Memberships", robots: { index: false, follow: false } };

const DONE: Record<string, string> = { payment: "Payment recorded.", cancelled: "Membership cancelled." };
const ERRORS: Record<string, string> = {
  CANCELLED: "That membership is cancelled and takes no payments.",
  ALREADY_CANCELLED: "That membership was already cancelled.",
  NOT_FOUND: "That membership no longer exists.",
  INVALID: "Not saved: give 1 to 12 months, the date it was paid and a reference of up to 120 characters.",
};

type Props = { searchParams: Promise<{ done?: string; error?: string }> };

// Memberships with their state (derived from the dates, Asia/Jakarta), paid-through date and
// payments. Everyone with a staff role reads; only ADMIN and OWNER record payments or cancel.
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

  const today = todayJakarta();
  const memberships = await db.membership.findMany({
    orderBy: { acceptedAt: "desc" },
    include: { payments: { orderBy: { recordedAt: "asc" } } },
  });

  return (
    <div className="cs-operate cs-staff">
      <h1>{C_SUITE_NAMES.membership}: memberships</h1>
      <p>
        Signed in as {user.name} ({user.role}). <Link href="/c-suite/staff">Applications</Link>
      </p>
      {params.done && DONE[params.done] && <p role="status">{DONE[params.done]}</p>}
      {params.error && <p role="alert">{ERRORS[params.error] ?? "Not saved."}</p>}
      <p>Payments are taken outside the site and recorded here by hand. Today in Jakarta: {today}.</p>

      {memberships.map((m) => {
        const paidThrough = ymd(m.paidThrough);
        const state = membershipState({ paidThrough, cancelledAt: m.cancelledAt }, today);
        return (
          <section key={m.id} aria-label={m.accountName}>
            <h2>
              {m.accountName} ({m.accountEmail})
            </h2>
            <dl>
              <dt>State</dt>
              <dd>{state}</dd>
              <dt>Plan</dt>
              <dd>
                {m.planCode}, IDR {m.priceIdr} per month
              </dd>
              <dt>Paid through</dt>
              <dd>{paidThrough ?? "No payment yet"}</dd>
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
            <div className="cs-table">
<table>
              <caption>Payments</caption>
              <thead>
                <tr>
                  <th>Paid on</th>
                  <th>Months</th>
                  <th>Amount (IDR)</th>
                  <th>Reference</th>
                  <th>Recorded</th>
                </tr>
              </thead>
              <tbody>
                {m.payments.map((p) => (
                  <tr key={p.id}>
                    <td>{ymd(p.paidOn)}</td>
                    <td>{p.months}</td>
                    <td>{p.amountIdr}</td>
                    <td>{p.reference}</td>
                    <td>
                      {p.recordedAt.toISOString()} by {p.recordedByName}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
</div>
            {decide && !m.cancelledAt && (
              <>
                <form method="post" action={`/c-suite/staff/memberships/${m.id}/payments`}>
                  <fieldset>
                    <legend>Record a payment</legend>
                    <label>
                      Months{" "}
                      <select name="months" defaultValue="1">
                        {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>{" "}
                    <label>
                      Paid on <input name="paidOn" type="date" required defaultValue={today} />
                    </label>{" "}
                    <label>
                      Reference <input name="reference" required maxLength={120} />
                    </label>{" "}
                    <button type="submit">Record payment</button>
                  </fieldset>
                </form>
                <form method="post" action={`/c-suite/staff/memberships/${m.id}/cancel`}>
                  <fieldset>
                    <legend>Cancel this membership</legend>
                    <label>
                      Note (optional) <input name="note" maxLength={1000} />
                    </label>{" "}
                    <button type="submit">Cancel membership</button>
                  </fieldset>
                </form>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
