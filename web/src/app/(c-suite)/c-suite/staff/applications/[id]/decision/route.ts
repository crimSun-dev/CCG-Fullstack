import type { NextRequest } from "next/server";
import { cSuiteAnswer, cSuiteStaffAction, isUuid, readFields, withCSuiteConnection } from "@/lib/c-suite-staff-action";

// Accept or decline one SUBMITTED application (ADMIN and OWNER). Form fields: decision
// (ACCEPT | DECLINE) and an optional note. Accepting creates the membership in the same step.
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const gate = await cSuiteStaffAction(req);
  if (gate instanceof Response) return gate;
  const { id } = await ctx.params;
  if (!isUuid(id)) return cSuiteAnswer(req, "/c-suite/staff", { ok: false, error: "NOT_FOUND" });

  const { decision, note } = await readFields(req);
  if (decision !== "ACCEPT" && decision !== "DECLINE") return cSuiteAnswer(req, "/c-suite/staff", { ok: false, error: "INVALID" });

  return withCSuiteConnection(async () => {
    const result = await gate.lifecycle.decide(gate.actor, id, decision, note);
    return cSuiteAnswer(req, "/c-suite/staff", result.ok ? { ok: true, done: result.status.toLowerCase() } : result);
  });
}
