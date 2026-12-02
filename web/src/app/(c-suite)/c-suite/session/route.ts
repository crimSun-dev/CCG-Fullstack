import type { NextRequest } from "next/server";
import { sessionCookie } from "@/lib/admin-auth";
import { C_SUITE_HOME_AFTER_SIGN_IN } from "@/lib/c-suite-access";
import { isSameOrigin, requestMeta, seeOther } from "@/lib/http";
import { waitMinutes } from "@/lib/rate-limit";
import { nextQuery, safeNext } from "@/lib/return-to";
import { sessionService } from "@/lib/services";

// The C-Suite sign-in form's handler (/c-suite/sign-in). It signs in a CCG account with the CCG session
// service and sets the same session cookie as /login: C-Suite has no accounts or passwords of its own.
// A failure goes back to the C-Suite page, never to the CCG one. Success lands on the allowed return
// page (src/lib/return-to.ts) or, without one, the C-Suite membership listing.
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return Response.json({ error: "Cross-origin request" }, { status: 403 });

  const form = await req.formData();
  const next = safeNext(form.get("next"));
  const email = form.get("email");
  const password = form.get("password");
  // Back to the C-Suite sign-in page with a fixed error code; the page picks the message.
  const failed = (error: string) => {
    const query = nextQuery(next);
    return seeOther(req, `/c-suite/sign-in${query ? `${query}&` : "?"}${error}`);
  };

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) return failed("error=signin");
  const result = await sessionService().login(email, password, requestMeta(req));
  if (!result.ok && result.reason === "RATE_LIMITED") {
    return failed(`error=too_many&wait=${waitMinutes(result.retryAfterSeconds)}`);
  }
  if (!result.ok) return failed("error=signin");

  const res = seeOther(req, next ?? C_SUITE_HOME_AFTER_SIGN_IN);
  res.headers.append("Set-Cookie", sessionCookie(result.token));
  return res;
}
