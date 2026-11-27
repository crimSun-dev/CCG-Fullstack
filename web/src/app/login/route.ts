import type { NextRequest } from "next/server";
import { adminFromRequest, sessionCookie } from "@/lib/admin-auth";
import { isSameOrigin, seeOther } from "@/lib/http";
import { LOGIN_FAILED, loginPage } from "@/lib/login-page";
import { landingFor, safeNext } from "@/lib/return-to";
import { googleOidc, sessionService } from "@/lib/services";

// Visitor sign-in. A MEMBER lands on /account. STAFF, EDITOR and ADMIN land on /admin. A `next`
// that is exactly an allowed GG8 page (src/lib/return-to.ts) wins over both; anything else is ignored.

export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const user = await adminFromRequest(req);
  if (user) return seeOther(req, landingFor(user.role, next));
  const notice = req.nextUrl.searchParams.get("reset") ? "Your password is set. Sign in with it now." : undefined;
  return loginPage(200, { googleAvailable: googleOidc() !== null, notice, next });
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

  const result = await sessionService().login(email, password);
  if (!result) return failed();

  const res = seeOther(req, landingFor(result.user.role, next));
  res.headers.append("Set-Cookie", sessionCookie(result.token));
  return res;
}
