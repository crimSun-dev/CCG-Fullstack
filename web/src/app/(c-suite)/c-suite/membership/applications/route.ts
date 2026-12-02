import type { NextRequest } from "next/server";
import { C_SUITE_SIGN_IN, cSuiteMemberFromRequest } from "@/lib/c-suite-access";
import { withCSuiteConnection } from "@/lib/c-suite-staff-action";
import { isHtmlFormPost, isSameOrigin, seeOther } from "@/lib/http";
import { APPLY_WINDOW_MS, type MembershipReceipt } from "@/lib/membership-service";
import { cSuiteServices } from "@/lib/services";

const APPLY_PAGE = "/c-suite/membership/apply";

// The C-Suite membership application write. It checks the session itself and never trusts that the
// apply page's gate ran. Order: same origin (403), session (401, or the C-Suite sign-in page for a
// form), the C-Suite database OPEN (503), then the service. JSON callers get 202 | 400 | 401 | 403 |
// 409 | 429 | 503. A browser posting the plain HTML form gets a 303 back to the apply page.
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return Response.json({ error: "Cross-origin request" }, { status: 403 });

  const htmlForm = isHtmlFormPost(req);
  const account = await cSuiteMemberFromRequest(req);
  if (!account) {
    return htmlForm
      ? seeOther(req, `${C_SUITE_SIGN_IN}?next=${APPLY_PAGE}`)
      : Response.json({ error: "Sign in required" }, { status: 401 });
  }

  const cSuite = await cSuiteServices();
  if (cSuite.status !== "OPEN") {
    return htmlForm
      ? seeOther(req, `${APPLY_PAGE}?application=NOT_OPEN`)
      : Response.json({ error: "NOT_OPEN", reason: cSuite.status }, { status: 503 });
  }

  const input = htmlForm ? fromForm(await req.formData()) : await req.json().catch(() => null);
  return withCSuiteConnection(async () => {
    const receipt = await cSuite.membership.submit(input, account);
    if (htmlForm) return seeOther(req, `${APPLY_PAGE}?application=${receipt.ok ? "sent" : receipt.error}`);
    return toJson(receipt);
  });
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
    case "ALREADY_MEMBER":
      return Response.json({ error: receipt.error }, { status: 409 });
    default:
      return Response.json({ error: receipt.error }, { status: 400 });
  }
}
