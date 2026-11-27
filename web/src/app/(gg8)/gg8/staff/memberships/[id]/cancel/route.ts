import type { NextRequest } from "next/server";
import { gg8Answer, gg8StaffAction, isUuid, readFields, withGg8Connection } from "@/lib/gg8-staff-action";

// Cancel a membership that isn't cancelled (ADMIN and OWNER), with an optional note. A cancelled
// membership takes no more payments, and the account may apply again.
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const gate = await gg8StaffAction(req);
  if (gate instanceof Response) return gate;
  const { id } = await ctx.params;
  if (!isUuid(id)) return gg8Answer(req, "/gg8/staff/members", { ok: false, error: "NOT_FOUND" });

  const { note } = await readFields(req);
  return withGg8Connection(async () => {
    const result = await gate.lifecycle.cancel(gate.actor, id, note);
    return gg8Answer(req, "/gg8/staff/members", result.ok ? { ok: true, done: "cancelled" } : result);
  });
}
