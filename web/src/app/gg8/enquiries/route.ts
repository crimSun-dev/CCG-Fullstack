import type { NextRequest } from "next/server";
import { gg8MemberFromRequest } from "@/lib/gg8-access";
import { isHtmlFormPost, isSameOrigin, requestMeta, seeOther } from "@/lib/http";
import { RATE_LIMIT_WINDOW_MS, type LeadReceipt } from "@/lib/lead-service";
import { leadService } from "@/lib/services";

// The members-only GG8 enquiry write. It checks the session itself and never trusts that the
// /gg8/contact page gate ran. JSON callers get 202 | 400 | 401 | 403 | 429. A browser posting the
// plain HTML form (JavaScript off) gets a 303 back to /gg8/contact with the outcome, or to sign in.
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return Response.json({ error: "Cross-origin request" }, { status: 403 });

  const htmlForm = isHtmlFormPost(req);
  const account = await gg8MemberFromRequest(req);
  if (!account) {
    return htmlForm
      ? seeOther(req, "/login?next=/gg8/contact")
      : Response.json({ error: "Sign in required" }, { status: 401 });
  }

  const input = htmlForm ? fromForm(await req.formData()) : await req.json().catch(() => null);
  const receipt = await leadService().submitGg8(input, requestMeta(req), account);

  if (htmlForm) return seeOther(req, `/gg8/contact?lead=${receipt.ok ? "sent" : receipt.error}`);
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
    interest: text("interest") ?? "gg8-general",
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
