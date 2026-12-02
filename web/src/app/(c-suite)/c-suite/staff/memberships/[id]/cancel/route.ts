import type { NextRequest } from "next/server";
import { cSuiteAnswer, cSuiteStaffAction, isUuid, readFields, withCSuiteConnection } from "@/lib/c-suite-staff-action";

// Cancel a membership that isn't cancelled (ADMIN and OWNER), with an optional note. A cancelled
// membership takes no more payments, and the account may apply again.
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const gate = await cSuiteStaffAction(req);
  if (gate instanceof Response) return gate;
  const { id } = await ctx.params;
  if (!isUuid(id)) return cSuiteAnswer(req, "/c-suite/staff/members", { ok: false, error: "NOT_FOUND" });

  const { note } = await readFields(req);
  return withCSuiteConnection(async () => {
    const result = await gate.lifecycle.cancel(gate.actor, id, note);
    return cSuiteAnswer(req, "/c-suite/staff/members", result.ok ? { ok: true, done: "cancelled" } : result);
  });
}
