import type { NextRequest } from "next/server";
import { gg8Answer, gg8StaffAction, isUuid, readFields, withGg8Connection } from "@/lib/gg8-staff-action";

// Accept or decline one SUBMITTED application (ADMIN and OWNER). Form fields: decision
// (ACCEPT | DECLINE) and an optional note. Accepting creates the membership in the same step.
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const gate = await gg8StaffAction(req);
  if (gate instanceof Response) return gate;
  const { id } = await ctx.params;
  if (!isUuid(id)) return gg8Answer(req, "/gg8/staff", { ok: false, error: "NOT_FOUND" });

  const { decision, note } = await readFields(req);
  if (decision !== "ACCEPT" && decision !== "DECLINE") return gg8Answer(req, "/gg8/staff", { ok: false, error: "INVALID" });

  return withGg8Connection(async () => {
    const result = await gate.lifecycle.decide(gate.actor, id, decision, note);
    return gg8Answer(req, "/gg8/staff", result.ok ? { ok: true, done: result.status.toLowerCase() } : result);
  });
}
