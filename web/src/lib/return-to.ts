import { homeForRole } from "./session-service";

// The only pages sign-in may return to: the C-Suite membership application and the C-Suite enquiry
// form, the two C-Suite pages that need a CCG account. The first is the default. A value is honoured when it is exactly one of these strings: no prefix
// match, no query, no fragment, no decoding, no normalization. That leaves an open redirect
// nothing to parse (`//evil`, `/\evil`, `/c-suite/../admin` and `%2Fc-suite` all fail).
export const RETURN_PAGES = ["/c-suite/membership/apply", "/c-suite/contact"] as const;

export type ReturnPage = (typeof RETURN_PAGES)[number];

export function safeNext(raw: unknown): ReturnPage | null {
  if (typeof raw !== "string") return null;
  return (RETURN_PAGES as readonly string[]).includes(raw) ? (raw as ReturnPage) : null;
}

// Where a successful sign-in lands: the requested return page, else the role's home.
export function landingFor(role: string, next: ReturnPage | null): string {
  return next ?? homeForRole(role);
}

// `?next=...` for a link that carries the return page on, or "" when there is none. The value is
// one of RETURN_PAGES, so it needs no encoding ("/" is legal in a query).
export function nextQuery(next: ReturnPage | null): string {
  return next ? `?next=${next}` : "";
}
