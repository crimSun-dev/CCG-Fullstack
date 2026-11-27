import type { NextRequest } from "next/server";
import { formText, guardSignedIn } from "@/lib/admin-mutation";
import { env } from "@/lib/env";
import { seeOther, siteOrigin } from "@/lib/http";
import { waitMinutes } from "@/lib/rate-limit";
import { accountService, rateLimiter } from "@/lib/services";

// Step one of an email change: a code goes to the new address. Nothing changes until it comes back.
export async function POST(req: NextRequest) {
  const gate = await guardSignedIn(req);
  if (gate instanceof Response) return gate;
  const email = formText(await req.formData(), "email") ?? "";
  // 5 requests per account per hour, counted after the 60-second resend throttle.
  const result = await accountService().requestEmailChange(gate.user.id, email, siteOrigin(req, env().PUBLIC_SITE_URL), () =>
    rateLimiter().hit("email-change.account", gate.user.id),
  );
  if (result.ok) return seeOther(req, "/account?saved=email-sent");
  if (result.error === "too_many" && "retryAfterSeconds" in result) {
    return seeOther(req, `/account?error=too_many&wait=${waitMinutes(result.retryAfterSeconds)}`);
  }
  return seeOther(req, `/account?error=${result.error}`);
}
