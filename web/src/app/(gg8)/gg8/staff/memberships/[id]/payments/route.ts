import type { NextRequest } from "next/server";
import { gg8Answer, gg8StaffAction, isUuid, readFields, withGg8Connection } from "@/lib/gg8-staff-action";

// Record a payment taken outside the site (ADMIN and OWNER). Form fields: months (1–12), paidOn
// (YYYY-MM-DD) and reference (a receipt or invoice number). The amount is months × the plan price.
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const gate = await gg8StaffAction(req);
  if (gate instanceof Response) return gate;
  const { id } = await ctx.params;
  if (!isUuid(id)) return gg8Answer(req, "/gg8/staff/members", { ok: false, error: "NOT_FOUND" });

  const fields = await readFields(req);
  const text = (key: string) => fields[key] ?? "";
  return withGg8Connection(async () => {
    const result = await gate.lifecycle.recordPayment(gate.actor, id, {
      months: Number(text("months")),
      paidOn: text("paidOn"),
      reference: text("reference"),
    });
    return gg8Answer(req, "/gg8/staff/members", result.ok ? { ok: true, done: "payment" } : result);
  });
}
