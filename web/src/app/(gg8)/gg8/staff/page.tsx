import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import { GG8_SIGN_IN } from "@/lib/gg8-access";
import { GG8_UNAVAILABLE } from "@/lib/gg8-availability";
import { GG8_NAMES } from "@/lib/gg8-brand";
import { gg8Db } from "@/lib/gg8-db";
import { canDecideGg8, canReadGg8 } from "@/lib/gg8-roles";
import { gg8Services } from "@/lib/services";

export const metadata: Metadata = { title: "Staff", robots: { index: false, follow: false } };

const PER_PAGE = 50;
const STATUSES = ["SUBMITTED", "ACCEPTED", "DECLINED", "WITHDRAWN"] as const;

const DONE: Record<string, string> = { accepted: "Application accepted; the membership is created.", declined: "Application declined." };
const ERRORS: Record<string, string> = {
  ALREADY_DECIDED: "That application was already decided.",
  ALREADY_MEMBER: "That applicant already holds a membership.",
  NOT_FOUND: "That application no longer exists.",
  INVALID: "Not saved: the decision or note was not valid.",
};

type Props = { searchParams: Promise<{ page?: string; status?: string; done?: string; error?: string }> };

// Membership applications, newest first, 50 a page, filtered by status. Everyone with a staff role
// reads; only ADMIN and OWNER see accept and decline. Opening the page also runs the retention pass.
export default async function Gg8StaffPage({ searchParams }: Props) {
  const user = await currentAdmin();
  if (!user) redirect(GG8_SIGN_IN);
  if (!canReadGg8(user.role)) redirect("/gg8");
  const decide = canDecideGg8(user.role);

  const params = await searchParams;
  const status = (STATUSES as readonly string[]).includes(params.status ?? "") ? (params.status as (typeof STATUSES)[number]) : null;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const hrefFor = (p: number, s: string | null = status) => `/gg8/staff?${s ? `status=${s}&` : ""}page=${p}`;

  const gg8 = await gg8Services();
  const db = gg8Db();
  if (gg8.status !== "OPEN" || !db) {
    return (
      <div className="gg8-operate gg8-staff">
        <h1>{GG8_NAMES.membership}: applications</h1>
        <p role="status">{GG8_UNAVAILABLE[gg8.status === "OPEN" ? "NOT_CONFIGURED" : gg8.status]}</p>
      </div>
    );
  }

  // Erase contact details past the 12-month retention before listing.
  await gg8.lifecycle.redactExpired();

  const where = status ? { status } : {};
  const [applications, total] = await Promise.all([
    db.membershipApplication.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    db.membershipApplication.count({ where }),
  ]);
  const lastPage = Math.max(1, Math.ceil(total / PER_PAGE));

  return (
    <div className="gg8-operate gg8-staff">
      <h1>{GG8_NAMES.membership}: applications</h1>
      <p>
        Signed in as {user.name} ({user.role}). <Link href="/gg8/staff/members">Memberships and payments</Link>
      </p>
      {params.done && DONE[params.done] && <p role="status">{DONE[params.done]}</p>}
      {params.error && <p role="alert">{ERRORS[params.error] ?? "Not saved."}</p>}
      <p>PENDING and FAILED mean an email did not go out. Payment is arranged by hand.</p>

      <nav aria-label="Filter by status">
        <ul>
          <li>{status ? <Link href={hrefFor(1, null)}>All</Link> : <span aria-current="true">All</span>}</li>
          {STATUSES.map((s) => (
            <li key={s}>{s === status ? <span aria-current="true">{s}</span> : <Link href={hrefFor(1, s)}>{s}</Link>}</li>
          ))}
        </ul>
      </nav>

      <p>
        {total} application{total === 1 ? "" : "s"}. Page {page} of {lastPage}.
      </p>
      <div className="gg8-table">
<table>
        <thead>
          <tr>
            <th>Received</th>
            <th>Name</th>
            <th>Email</th>
            <th>Position</th>
            <th>Company</th>
            <th>Phone</th>
            <th>Message</th>
            <th>Plan</th>
            <th>Price (IDR)</th>
            <th>Status</th>
            <th>Decided</th>
            <th>Decision note</th>
            <th>Notice email</th>
            <th>Decision email</th>
            {decide && <th>Decide</th>}
          </tr>
        </thead>
        <tbody>
          {applications.map((a) => (
            <tr key={a.id}>
              <td>{a.createdAt.toISOString()}</td>
              <td>{a.accountName}</td>
              <td>{a.accountEmail}</td>
              <td>{a.position}</td>
              <td>{a.company}</td>
              <td>{a.redactedAt ? "(erased)" : a.phone}</td>
              <td>{a.redactedAt ? "(erased)" : a.message}</td>
              <td>{a.planCode}</td>
              <td>{a.priceIdr}</td>
              <td>{a.status}</td>
              <td>{a.decidedAt ? `${a.decidedByName ?? "the applicant"}, ${a.decidedAt.toISOString()}` : ""}</td>
              <td>{a.decisionNote}</td>
              <td>{a.emailStatus}</td>
              <td>{a.decisionEmailStatus}</td>
              {decide && (
                <td>
                  {a.status === "SUBMITTED" && (
                    <form method="post" action={`/gg8/staff/applications/${a.id}/decision`}>
                      <label>
                        Note (optional) <input name="note" maxLength={1000} />
                      </label>{" "}
                      <button type="submit" name="decision" value="ACCEPT">
                        Accept
                      </button>{" "}
                      <button type="submit" name="decision" value="DECLINE">
                        Decline
                      </button>
                    </form>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
</div>
      <p>
        {page > 1 && <Link href={hrefFor(page - 1)}>Newer</Link>} {page < lastPage && <Link href={hrefFor(page + 1)}>Older</Link>}
      </p>
    </div>
  );
}
