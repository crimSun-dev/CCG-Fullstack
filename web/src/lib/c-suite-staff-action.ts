import type { NextRequest } from "next/server";
import { adminFromRequest } from "./admin-auth";
import { C_SUITE_SIGN_IN } from "./c-suite-access";
import { isCSuiteConnectionError, resetCSuiteAvailability } from "./c-suite-availability";
import { canDecideCSuite } from "./c-suite-roles";
import { isHtmlFormPost, isSameOrigin, seeOther } from "./http";
import type { MembershipLifecycle } from "./membership-lifecycle";
import type { AdminUser } from "./session-service";
import { cSuiteServices } from "./services";

// The checks every C-Suite staff action runs itself, in order, never trusting the page that showed the
// form: same origin (403), a session (401, or the C-Suite sign-in page for a form), ADMIN or OWNER
// (403), the C-Suite database OPEN (503). Returns the actor and the lifecycle service, or the answer.
export async function cSuiteStaffAction(req: NextRequest): Promise<{ actor: AdminUser; lifecycle: MembershipLifecycle } | Response> {
  if (!isSameOrigin(req)) return Response.json({ error: "Cross-origin request" }, { status: 403 });
  const actor = await adminFromRequest(req);
  if (!actor) {
    return isHtmlFormPost(req) ? seeOther(req, C_SUITE_SIGN_IN) : Response.json({ error: "Sign in required" }, { status: 401 });
  }
  if (!canDecideCSuite(actor.role)) return Response.json({ error: "FORBIDDEN" }, { status: 403 });
  const cSuite = await cSuiteServices();
  if (cSuite.status !== "OPEN") return Response.json({ error: "NOT_OPEN", reason: cSuite.status }, { status: 503 });
  return { actor, lifecycle: cSuite.lifecycle };
}

// Runs a C-Suite action; a lost database connection answers 503 instead of a server error.
export async function withCSuiteConnection(work: () => Promise<Response>): Promise<Response> {
  try {
    return await work();
  } catch (err) {
    if (!isCSuiteConnectionError(err)) throw err;
    resetCSuiteAvailability();
    return Response.json({ error: "NOT_OPEN", reason: "UNREACHABLE" }, { status: 503 });
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string) => UUID.test(value);

// Status codes for the lifecycle's refusals.
export const C_SUITE_ERROR_STATUS: Record<string, number> = {
  NOT_FOUND: 404,
  INVALID: 400,
  ALREADY_DECIDED: 409,
  ALREADY_MEMBER: 409,
  ALREADY_CANCELLED: 409,
  CANCELLED: 409,
  NOTHING_TO_WITHDRAW: 409,
};

// A form post goes back to `page` with a fixed code; a JSON caller gets `status` and the code.
export function cSuiteAnswer(req: NextRequest, page: string, result: { ok: true; done: string } | { ok: false; error: string }): Response {
  if (isHtmlFormPost(req)) {
    return seeOther(req, `${page}${page.includes("?") ? "&" : "?"}${result.ok ? `done=${result.done}` : `error=${result.error}`}`);
  }
  return result.ok
    ? Response.json({ ok: true, done: result.done }, { status: 200 })
    : Response.json({ error: result.error }, { status: C_SUITE_ERROR_STATUS[result.error] ?? 400 });
}

// The posted fields, from a plain form or a JSON body, as strings. Anything else reads as empty.
export async function readFields(req: NextRequest): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (isHtmlFormPost(req)) {
    for (const [key, value] of (await req.formData()).entries()) if (typeof value === "string") out[key] = value;
    return out;
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (body && typeof body === "object") {
    for (const [key, value] of Object.entries(body)) {
      if (typeof value === "string" || typeof value === "number") out[key] = String(value);
    }
  }
  return out;
}
