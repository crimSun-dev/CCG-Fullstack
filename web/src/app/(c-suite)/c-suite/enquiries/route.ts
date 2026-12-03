import type { NextRequest } from "next/server";
import { C_SUITE_SIGN_IN, cSuiteMemberFromRequest } from "@/lib/c-suite-access";
import { isHtmlFormPost, isSameOrigin, requestMeta, seeOther } from "@/lib/http";
import { RATE_LIMIT_WINDOW_MS, type LeadReceipt } from "@/lib/lead-service";
import { leadService } from "@/lib/services";

const CONTACT_PAGE = "/c-suite/contact";

// The members-only C-Suite enquiry write. It checks the session itself and never trusts that the
// contact page's gate ran. Order: same origin (403), session (401, or the C-Suite sign-in page for a
// form), then the lead service. JSON callers get 202 | 400 | 401 | 403 | 429. A browser posting the
// plain HTML form gets a 303 back to the contact page with the outcome. The enquiry is stored in
// CCG's lead table, so it does not depend on the section's own database.
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return Response.json({ error: "Cross-origin request" }, { status: 403 });

  const htmlForm = isHtmlFormPost(req);
  const account = await cSuiteMemberFromRequest(req);
  if (!account) {
    return htmlForm
      ? seeOther(req, `${C_SUITE_SIGN_IN}?next=${CONTACT_PAGE}`)
      : Response.json({ error: "Sign in required" }, { status: 401 });
  }

  const input = htmlForm ? fromForm(await req.formData()) : await req.json().catch(() => null);
  const receipt = await leadService().submitCSuite(input, requestMeta(req), account);

  if (htmlForm) return seeOther(req, `${CONTACT_PAGE}?enquiry=${receipt.ok ? "sent" : receipt.error}`);
  return toJson(receipt);
}

// No name or email: the sender is the signed-in account.
function fromForm(form: FormData): Record<string, unknown> {
  const text = (key: string) => {
    const v = form.get(key);
    return typeof v === "string" && v !== "" ? v : undefined;
  };
  return {
    phone: text("phone"),
    organization: text("organization"),
    interest: text("interest") ?? "c-suite-general",
    message: text("message"),
    consent: form.get("consent") === "true",
    companyWebsite: text("companyWebsite"),
  };
}

function toJson(receipt: LeadReceipt): Response {
  if (receipt.ok) return Response.json({ ok: true }, { status: 202 });
  if (receipt.error === "RATE_LIMITED") {
    return Response.json(
      { error: receipt.error },
      { status: 429, headers: { "Retry-After": String(RATE_LIMIT_WINDOW_MS / 1000) } },
    );
  }
  return Response.json({ error: receipt.error }, { status: 400 });
}
