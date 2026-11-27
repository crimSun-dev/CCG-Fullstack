import type { NextRequest } from "next/server";
import { sessionCookie } from "@/lib/admin-auth";
import { GG8_HOME_AFTER_SIGN_IN } from "@/lib/gg8-access";
import { isSameOrigin, seeOther } from "@/lib/http";
import { nextQuery, safeNext } from "@/lib/return-to";
import { sessionService } from "@/lib/services";

// The GG8 sign-in form's handler (/gg8/sign-in). It signs in a CCG account with the CCG session
// service and sets the same session cookie as /login: GG8 has no accounts or passwords of its own.
// A failure goes back to the GG8 page, never to the CCG one. Success lands on the allowed return
// page (src/lib/return-to.ts) or, without one, the GG8 membership listing.
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return Response.json({ error: "Cross-origin request" }, { status: 403 });

  const form = await req.formData();
  const next = safeNext(form.get("next"));
  const email = form.get("email");
  const password = form.get("password");
  const failed = () => {
    const query = nextQuery(next);
    return seeOther(req, `/gg8/sign-in${query ? `${query}&` : "?"}error=signin`);
  };

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) return failed();
  const result = await sessionService().login(email, password);
  if (!result) return failed();

  const res = seeOther(req, next ?? GG8_HOME_AFTER_SIGN_IN);
  res.headers.append("Set-Cookie", sessionCookie(result.token));
  return res;
}
