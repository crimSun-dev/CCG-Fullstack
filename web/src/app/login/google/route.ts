import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { oidcCookie } from "@/lib/admin-auth";
import { GOOGLE_CALLBACK_PATH } from "@/lib/google-oidc";
import { publicUrl, requestMeta, seeOther } from "@/lib/http";
import { waitMinutes } from "@/lib/rate-limit";
import { nextQuery, safeNext } from "@/lib/return-to";
import { googleOidc, rateLimiter } from "@/lib/services";

// Starts the OpenID Connect round trip. `state` is the CSRF check on the callback, `nonce` ties
// the ID token to this browser. Both ride back in a short-lived HttpOnly cookie, with the allowed
// C-Suite return page (or nothing) as a third part: `state.nonce.next`. state and nonce are base64url,
// so they never contain "."; the callback validates `next` again before using it.
export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const google = googleOidc();
  if (!google) return seeOther(req, `/login${nextQuery(next)}`);

  // 30 starts per client address per 15 minutes. Over it, the visitor is not sent to Google.
  const limit = await rateLimiter().hit("google.start.ip", requestMeta(req).ip);
  if (!limit.allowed) return seeOther(req, `/login?error=too_many&wait=${waitMinutes(limit.retryAfterSeconds)}`);

  const state = randomBytes(32).toString("base64url");
  const nonce = randomBytes(32).toString("base64url");
  const location = google.authorizationUrl({
    redirectUri: publicUrl(req, GOOGLE_CALLBACK_PATH).toString(),
    state,
    nonce,
  });
  const res = new Response(null, { status: 303, headers: { Location: location } });
  res.headers.append("Set-Cookie", oidcCookie(`${state}.${nonce}.${next ?? ""}`));
  return res;
}
