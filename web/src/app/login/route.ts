import type { NextRequest } from "next/server";
import { adminFromRequest, sessionCookie } from "@/lib/admin-auth";
import { isSameOrigin, requestMeta, seeOther } from "@/lib/http";
import { LOGIN_FAILED, loginPage, tooManyAttempts } from "@/lib/login-page";
import { waitMinutes } from "@/lib/rate-limit";
import { landingFor, safeNext } from "@/lib/return-to";
import { googleOidc, sessionService } from "@/lib/services";

// Visitor sign-in. A MEMBER lands on /account. STAFF, EDITOR and ADMIN land on /admin. A `next`
// that is exactly an allowed C-Suite page (src/lib/return-to.ts) wins over both; anything else is ignored.

export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const user = await adminFromRequest(req);
  if (user) return seeOther(req, landingFor(user.role, next));
  const notice = req.nextUrl.searchParams.get("reset") ? "Your password is set. Sign in with it now." : undefined;
  // Sent back by the Google start limit. The wait is a whole number of minutes, never echoed text.
  const wait = Number(req.nextUrl.searchParams.get("wait"));
  const error =
    req.nextUrl.searchParams.get("error") === "too_many"
      ? tooManyAttempts(Number.isInteger(wait) && wait >= 1 && wait <= 60 ? wait : 15)
      : undefined;
  return loginPage(200, { googleAvailable: googleOidc() !== null, notice, error, next });
}

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return Response.json({ error: "Cross-origin request" }, { status: 403 });

  const form = await req.formData();
  // Validated again here: the hidden field is whatever the browser sent.
  const next = safeNext(form.get("next"));
  const failed = () => loginPage(401, { googleAvailable: googleOidc() !== null, error: LOGIN_FAILED, next });

  const email = form.get("email");
  const password = form.get("password");
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return failed();
  }

  const result = await sessionService().login(email, password, requestMeta(req));
  if (!result.ok && result.reason === "RATE_LIMITED") {
    const res = loginPage(429, {
      googleAvailable: googleOidc() !== null,
      error: tooManyAttempts(waitMinutes(result.retryAfterSeconds)),
      next,
    });
    res.headers.set("Retry-After", String(result.retryAfterSeconds));
    return res;
  }
  if (!result.ok) return failed();

  const res = seeOther(req, landingFor(result.user.role, next));
  res.headers.append("Set-Cookie", sessionCookie(result.token));
  return res;
}
