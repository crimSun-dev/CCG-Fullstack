import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { adminFromRequest, currentAdmin } from "./admin-auth";
import type { ReturnPage } from "./return-to";
import type { AdminUser } from "./session-service";

// The one rule for who may enter the GG8 section. Today: any signed-in CCG account, whatever its
// role. Narrowing it later (invited members only) changes this function and nothing else.
export function canEnterGg8(user: AdminUser | null): user is AdminUser {
  return user !== null;
}

// For server components. Every GG8 page calls this with its own path, so sign-in returns there.
// Next answers a redirect() from a page with 307, the same as /account and /admin.
export async function requireGg8Member(path: ReturnPage): Promise<AdminUser> {
  const user = await currentAdmin();
  if (!canEnterGg8(user)) redirect(`/login?next=${path}`);
  return user;
}

const NOT_INDEXED = { robots: { index: false, follow: false } } satisfies Metadata;

// For generateMetadata. A signed-out request is about to be redirected; its response must not
// carry the GG8 title or description, so it gets only the robots directive.
export async function gg8Metadata(signedIn: Metadata): Promise<Metadata> {
  return canEnterGg8(await currentAdmin()) ? { ...signedIn, ...NOT_INDEXED } : NOT_INDEXED;
}

// For route handlers. Null means refuse; the handler never assumes a page gate already ran.
export async function gg8MemberFromRequest(req: NextRequest): Promise<AdminUser | null> {
  const user = await adminFromRequest(req);
  return canEnterGg8(user) ? user : null;
}
