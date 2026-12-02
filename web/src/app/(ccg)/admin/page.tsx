import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import { LabButton } from "@/components/LabButton";
import { canEditContent } from "@/lib/admin-mutation";
import { canReadLeads } from "@/lib/session-service";
import { db } from "@/lib/db";
import { liveContent } from "@/lib/services";
import { canManageRoles } from "@/lib/staff-roles";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const LEADS_PER_PAGE = 50;

// The enquiry list's channel filter. CCG is the public /contact form; C-Suite marks enquiries from
// the section's retired members-only form, kept readable. Any other value lists every channel.
const CHANNELS = ["CCG", "C_SUITE"] as const;
type Channel = (typeof CHANNELS)[number];
const CHANNEL_LABEL: Record<string, string> = { CCG: "CCG", C_SUITE: "C-Suite" };
const channelLabel = (c: string) => CHANNEL_LABEL[c] ?? c;
function channelFilter(value: string | undefined): Channel | undefined {
  return (CHANNELS as readonly string[]).includes(value ?? "") ? (value as Channel) : undefined;
}

type Props = { searchParams: Promise<{ page?: string; saved?: string; error?: string; channel?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  const admin = await currentAdmin();
  if (!admin) redirect("/login");
  // STAFF, EDITOR and ADMIN read enquiries. Only EDITOR and ADMIN see the content forms, the same
  // rule guardContentEdit applies to the posts.
  if (!canReadLeads(admin.role)) redirect("/account");
  const editor = canEditContent(admin.role);

  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const channel = channelFilter(params.channel);
  const where = channel ? { channel } : undefined;
  const repo = liveContent();
  // Keeps the filter on the pager links.
  const pageHref = (n: number) => `/admin?${channel ? `channel=${channel}&` : ""}page=${n}`;

  const [leads, leadCount, programs, people] = await Promise.all([
    db().lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * LEADS_PER_PAGE,
      take: LEADS_PER_PAGE,
    }),
    db().lead.count({ where }),
    editor ? repo.listPublicPrograms() : [],
    editor ? repo.listPeople() : [],
  ]);
  const lastPage = Math.max(1, Math.ceil(leadCount / LEADS_PER_PAGE));

  return (
    <div className="operate">
      <div className="ccg-wrap">
        <div className="operate__bar">
          <div>
            <h1>Admin</h1>
            <p className="operate__who">
              Signed in as {admin.name} ({admin.role})
            </p>
          </div>
          <LabButton role={admin.role} />
          <p className="admin-links">
            <Link href="/account">Your account</Link>
            {canManageRoles(admin.role) && <Link href="/admin/users">Accounts</Link>}
          </p>
          <form method="post" action="/admin/logout">
            <button type="submit" className="op-quiet">
              Sign out
            </button>
          </form>
        </div>
        {params.saved && <p role="status">Saved {params.saved}.</p>}
        {params.error === "lab" && (
          <p role="alert">CK Virtual Lab is not set up on this server yet, so the button cannot open it.</p>
        )}
        {params.error && params.error !== "lab" && <p role="alert">Not saved: {params.error}.</p>}

        <section className="admin-section">
          <h2>Leads ({leadCount})</h2>
          <p>PENDING and FAILED mean the notice email did not go out. Reply by hand.</p>
          <p className="admin-links" aria-label="Filter by channel">
            {channel ? <Link href="/admin">All channels</Link> : <span aria-current="true">All channels</span>}
            {CHANNELS.map((c) =>
              c === channel ? (
                <span key={c} aria-current="true">
                  {channelLabel(c)}
                </span>
              ) : (
                <Link key={c} href={`/admin?channel=${c}`}>
                  {channelLabel(c)}
                </Link>
              ),
            )}
          </p>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Received</th>
                  <th>Channel</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Organization</th>
                  <th>Interest</th>
                  <th>Message</th>
                  <th>Email status</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id}>
                    <td>{l.createdAt.toISOString()}</td>
                    <td>{channelLabel(l.channel)}</td>
                    <td>{l.name}</td>
                    <td>{l.email}</td>
                    <td>{l.phone}</td>
                    <td>{l.organization}</td>
                    <td>{l.interest}</td>
                    <td>{l.message}</td>
                    <td className={l.emailStatus === "SENT" ? undefined : "status-flag"}>
                      {l.emailStatus === "SENT" ? "SENT" : `${l.emailStatus} (needs a look)`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="admin-pager">
            Page {page} of {lastPage}
            {page > 1 && (
              <>
                {" "}
                <Link href={pageHref(page - 1)}>Newer</Link>
              </>
            )}
            {page < lastPage && (
              <>
                {" "}
                <Link href={pageHref(page + 1)}>Older</Link>
              </>
            )}
          </p>
        </section>

        {editor && (
          <>
            <section className="admin-section">
              <h2>Programs</h2>
              <p>Summaries only. Program codes are fixed by the code and the database; there is no create.</p>
              <div className="admin-forms">
                {programs.map((p) => (
                  <form key={p.code} className="admin-form" method="post" action={`/admin/programs/${p.code}`}>
                    <h3>{p.title}</h3>
                    <p>
                      <label>
                        Summary
                        <br />
                        <textarea
                          name="summary"
                          defaultValue={p.summary}
                          rows={3}
                          cols={80}
                          required
                          maxLength={1000}
                        />
                      </label>
                    </p>
                    <p>
                      <button type="submit">Save {p.title}</button>
                    </p>
                  </form>
                ))}
              </div>
            </section>

            <section className="admin-section">
              <h2>People</h2>
              <div className="admin-forms">
                {people.map((person) => (
                  <form key={person.id} className="admin-form" method="post" action={`/admin/people/${person.id}`}>
                    <h3>{person.name}</h3>
                    <p>
                      <label>
                        Role (leave empty to hide the title line){" "}
                        <input name="role" defaultValue={person.role ?? ""} maxLength={120} />
                      </label>
                    </p>
                    <p>
                      <label>
                        Bio
                        <br />
                        <textarea name="bio" defaultValue={person.bio} rows={4} cols={80} maxLength={4000} />
                      </label>
                    </p>
                    <p>
                      <button type="submit">Save {person.name}</button>
                    </p>
                  </form>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
