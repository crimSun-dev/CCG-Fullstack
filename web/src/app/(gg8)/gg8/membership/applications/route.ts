import type { NextRequest } from "next/server";
import { GG8_SIGN_IN, gg8MemberFromRequest } from "@/lib/gg8-access";
import { isHtmlFormPost, isSameOrigin, seeOther } from "@/lib/http";
import { APPLY_WINDOW_MS, type MembershipReceipt } from "@/lib/membership-service";
import { membershipService } from "@/lib/services";

const APPLY_PAGE = "/gg8/membership/apply";

// The GG8 membership application write. It checks the session itself and never trusts that the
// apply page's gate ran. JSON callers get 202 | 400 | 401 | 403 | 409 | 429 | 503. A browser
// posting the plain HTML form gets a 303 back to the apply page with the outcome, or to sign in.
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return Response.json({ error: "Cross-origin request" }, { status: 403 });

  const service = membershipService();
  if (!service) return Response.json({ error: "NOT_OPEN" }, { status: 503 });

  const htmlForm = isHtmlFormPost(req);
  const account = await gg8MemberFromRequest(req);
  if (!account) {
    return htmlForm
      ? seeOther(req, `${GG8_SIGN_IN}?next=${APPLY_PAGE}`)
      : Response.json({ error: "Sign in required" }, { status: 401 });
  }

  const input = htmlForm ? fromForm(await req.formData()) : await req.json().catch(() => null);
  const receipt = await service.submit(input, account);

  if (htmlForm) return seeOther(req, `${APPLY_PAGE}?application=${receipt.ok ? "sent" : receipt.error}`);
  return toJson(receipt);
}

// No name or email: the applicant is the signed-in account.
function fromForm(form: FormData): Record<string, unknown> {
  const text = (key: string) => {
    const v = form.get(key);
    return typeof v === "string" && v !== "" ? v : undefined;
  };
  return {
    position: text("position"),
    company: text("company") ?? "",
    phone: text("phone") ?? "",
    message: text("message"),
    consent: form.get("consent") === "true",
    companyWebsite: text("companyWebsite"),
  };
}

function toJson(receipt: MembershipReceipt): Response {
  if (receipt.ok) return Response.json({ ok: true }, { status: 202 });
  switch (receipt.error) {
    case "RATE_LIMITED":
      return Response.json(
        { error: receipt.error },
        { status: 429, headers: { "Retry-After": String(APPLY_WINDOW_MS / 1000) } },
      );
    case "ALREADY_APPLIED":
      return Response.json({ error: receipt.error }, { status: 409 });
    default:
      return Response.json({ error: receipt.error }, { status: 400 });
  }
}
