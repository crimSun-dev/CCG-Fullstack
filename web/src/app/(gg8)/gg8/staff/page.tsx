import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import { GG8_SIGN_IN } from "@/lib/gg8-access";
import { GG8_NAMES } from "@/lib/gg8-brand";
import { gg8Db } from "@/lib/gg8-db";
import { canReadLeads } from "@/lib/session-service";

export const metadata: Metadata = { title: "Staff", robots: { index: false, follow: false } };

// The GG8 section's own staff list of membership applications, read from its own database. The
// same CCG staff roles that read CCG enquiries (STAFF, EDITOR, ADMIN, OWNER) read these.
export default async function Gg8StaffPage() {
  const user = await currentAdmin();
  if (!user) redirect(GG8_SIGN_IN);
  if (!canReadLeads(user.role)) redirect("/gg8");

  const db = gg8Db();
  const applications = db
    ? await db.membershipApplication.findMany({ orderBy: { createdAt: "desc" } })
    : [];

  return (
    <>
      <h1>{GG8_NAMES.membership}: applications</h1>
      <p>
        Signed in as {user.name} ({user.role})
      </p>
      {!db && <p role="status">The GG8 database is not set up on this server, so there are no applications to show.</p>}
      <p>PENDING and FAILED mean the notice email did not go out. Payment is arranged by hand.</p>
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
            <th>Email status</th>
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
              <td>{a.phone}</td>
              <td>{a.message}</td>
              <td>{a.planCode}</td>
              <td>{a.priceIdr}</td>
              <td>{a.status}</td>
              <td>{a.emailStatus}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
