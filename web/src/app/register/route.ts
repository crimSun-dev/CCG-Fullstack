import type { NextRequest } from "next/server";
import { adminFromRequest, sessionCookie } from "@/lib/admin-auth";
import { isSameOrigin, requestMeta, seeOther } from "@/lib/http";
import { authPage, escapeHtml, nextField, submitButton, tooManyAttempts } from "@/lib/login-page";
import { waitMinutes } from "@/lib/rate-limit";
import { landingFor, nextQuery, safeNext, type ReturnPage } from "@/lib/return-to";
import { rateLimiter, sessionService } from "@/lib/services";
import { PASSWORD_MIN } from "@/lib/session-service";

// Public sign-up. Every new account is MEMBER; STAFF comes from an ADMIN at /admin/users.
// An allowed `next` (src/lib/return-to.ts) is carried through every re-render and wins the landing.

function registerPage(
  status: number,
  opts: { error?: string; email?: string; name?: string; next?: ReturnPage | null } = {},
): Response {
  const next = opts.next ?? null;
  return authPage(status, {
    title: "Create an account",
    heading: "Create an account",
    error: opts.error,
    body: `<form method="post" action="/register">
${nextField(next)}<p><label>Full name <input name="name" required maxlength="120" autocomplete="name" value="${escapeHtml(opts.name ?? "")}"></label></p>
<p><label>Email <input name="email" type="email" required autocomplete="email" value="${escapeHtml(opts.email ?? "")}"></label></p>
<p><label>Password <input name="password" type="password" required minlength="${PASSWORD_MIN}" autocomplete="new-password"><span class="auth-hint">At least ${PASSWORD_MIN} characters.</span></label></p>
${submitButton("Create account")}
</form>
<p class="auth-links">Already registered? <a href="/login${nextQuery(next)}">Sign in</a></p>`,
  });
}

export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const user = await adminFromRequest(req);
  if (user) return seeOther(req, landingFor(user.role, next));
  return registerPage(200, { next });
}

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return Response.json({ error: "Cross-origin request" }, { status: 403 });
  const form = await req.formData();
  const text = (key: string) => {
    const v = form.get(key);
    return typeof v === "string" ? v : "";
  };
  const input = { email: text("email"), password: text("password"), name: text("name") };
  const next = safeNext(form.get("next"));

  // Every submission counts: 5 per client address per hour. Over it, no account is created.
  const limit = await rateLimiter().hit("register.ip", requestMeta(req).ip);
  if (!limit.allowed) {
    const res = registerPage(429, {
      error: tooManyAttempts(waitMinutes(limit.retryAfterSeconds)),
      email: input.email,
      name: input.name,
      next,
    });
    res.headers.set("Retry-After", String(limit.retryAfterSeconds));
    return res;
  }

  const result = await sessionService().register(input);
  if (!result.ok) {
    const status = result.error === "email_taken" ? 409 : 400;
    return registerPage(status, { error: result.message, email: input.email, name: input.name, next });
  }

  const res = seeOther(req, landingFor(result.user.role, next));
  res.headers.append("Set-Cookie", sessionCookie(result.token));
  return res;
}
