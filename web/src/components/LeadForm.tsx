"use client";

import { useState } from "react";
import { Arrow } from "@/components/Arrow";
import { LEAD_RECEIPT } from "@/content/deck-copy";

type Option = { value: string; label: string };

const ERRORS: Record<string, string> = {
  NO_CONSENT: "Please tick the consent box so we can store your enquiry.",
  INVALID: "Please check your name, email, and message length.",
  RATE_LIMITED: "Too many attempts from this connection. Please try again in a few minutes.",
};

// Signed in, the name and email come from the account, so only the choices and lengths can be wrong.
const SIGNED_IN_INVALID = "Please check your choice of interest and your message length.";

// The signed-in sender on a members-only form. Shown as text; the server takes it from the session.
export type LeadIdentity = { name: string; email: string };

// A real <form method="post"> that works with JavaScript off. With JavaScript on, it posts JSON
// and shows the receipt in place. It holds no content state and no token.
// `action` defaults to the public endpoint. With `identity`, the name and email inputs are left out.
export function LeadForm(props: {
  interests: readonly Option[];
  defaultInterest?: string;
  initialStatus?: string;
  action?: string;
  identity?: LeadIdentity;
}) {
  const action = props.action ?? "/api/v1/leads";
  const identity = props.identity;
  const [status, setStatus] = useState<string | undefined>(props.initialStatus);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    try {
      const res = await fetch(action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...(identity ? {} : { name: data.get("name"), email: data.get("email") }),
          phone: data.get("phone") || undefined,
          organization: data.get("organization") || undefined,
          interest: data.get("interest"),
          message: data.get("message") || undefined,
          consent: data.get("consent") === "true",
          companyWebsite: data.get("companyWebsite") || undefined,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setStatus(res.status === 202 ? "sent" : (body.error ?? "INVALID"));
    } catch {
      setStatus("NETWORK");
    } finally {
      setPending(false);
    }
  }

  if (status === "sent") return <p role="status" className="lead-receipt">{LEAD_RECEIPT}</p>;

  return (
    <form className="lead-form" method="post" action={action} onSubmit={onSubmit}>
      {status && (
        <p role="alert">
          {(identity && status === "INVALID" ? SIGNED_IN_INVALID : ERRORS[status]) ??
            "Something went wrong. Please try again or email us directly."}
        </p>
      )}
      {identity ? (
        <p>
          Sending as {identity.name} ({identity.email})
        </p>
      ) : (
      <div className="lead-form__row">
      <p>
        <label>
          Name <input name="name" required maxLength={120} autoComplete="name" />
        </label>
      </p>
      <p>
        <label>
          Email <input name="email" type="email" required autoComplete="email" />
        </label>
      </p>
      </div>
      )}
      <div className="lead-form__row">
      <p>
        <label>
          Phone (optional) <input name="phone" type="tel" maxLength={40} autoComplete="tel" />
        </label>
      </p>
      <p>
        <label>
          Organization (optional) <input name="organization" maxLength={200} autoComplete="organization" />
        </label>
      </p>
      </div>
      <p>
        <label>
          Interested in{" "}
          <select name="interest" defaultValue={props.defaultInterest ?? "general"}>
            {props.interests.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </p>
      <p>
        <label>
          Message (optional) <textarea name="message" maxLength={2000} rows={5} />
        </label>
      </p>
      {/* Honeypot: hidden from people, filled by naive bots. */}
      <p hidden aria-hidden="true">
        <label>
          Company website <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <p>
        <label className="lead-form__consent">
          <input name="consent" type="checkbox" value="true" required />
          <span>
            I agree that CK Coaching Group may store these details to reply to my enquiry. See the{" "}
            <a href="/privacy">privacy note</a>.
          </span>
        </label>
      </p>
      <p>
        <button type="submit" className="btn btn--primary" disabled={pending}>
          <span>{pending ? "Sending…" : "Send enquiry"}</span>
          <Arrow />
        </button>
      </p>
    </form>
  );
}
