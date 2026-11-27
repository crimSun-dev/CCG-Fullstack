import type { NextRequest } from "next/server";
import { GG8_SIGN_IN, gg8MemberFromRequest } from "@/lib/gg8-access";
import { withGg8Connection } from "@/lib/gg8-staff-action";
import { isHtmlFormPost, isSameOrigin, seeOther } from "@/lib/http";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { gg8Services, rateLimiter } from "@/lib/services";

const APPLY_PAGE = "/gg8/membership/apply";

// The applicant withdraws their own SUBMITTED application. JSON callers get 202 | 401 | 403 | 409 |
// 429 | 503; a plain form post goes back to the apply page with the outcome.
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return Response.json({ error: "Cross-origin request" }, { status: 403 });
  const htmlForm = isHtmlFormPost(req);
  const account = await gg8MemberFromRequest(req);
  if (!account) {
    return htmlForm ? seeOther(req, `${GG8_SIGN_IN}?next=${APPLY_PAGE}`) : Response.json({ error: "Sign in required" }, { status: 401 });
  }
  const gg8 = await gg8Services();
  if (gg8.status !== "OPEN") {
    return htmlForm ? seeOther(req, `${APPLY_PAGE}?application=NOT_OPEN`) : Response.json({ error: "NOT_OPEN", reason: gg8.status }, { status: 503 });
  }

  // 5 withdrawals per account per 10 minutes.
  const limit = await rateLimiter().hit("gg8.withdraw.account", account.id);
  if (!limit.allowed) {
    return htmlForm
      ? seeOther(req, `${APPLY_PAGE}?application=RATE_LIMITED`)
      : Response.json(
          { error: "RATE_LIMITED" },
          { status: 429, headers: { "Retry-After": String(RATE_LIMITS["gg8.withdraw.account"].windowMs / 1000) } },
        );
  }

  return withGg8Connection(async () => {
    const result = await gg8.lifecycle.withdraw(account);
    if (htmlForm) return seeOther(req, `${APPLY_PAGE}?application=${result.ok ? "withdrawn" : result.error}`);
    return result.ok ? Response.json({ ok: true }, { status: 202 }) : Response.json({ error: result.error }, { status: 409 });
  });
}
