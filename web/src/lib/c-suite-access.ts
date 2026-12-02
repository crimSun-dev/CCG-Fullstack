import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { adminFromRequest, currentAdmin } from "./admin-auth";
import type { ReturnPage } from "./return-to";
import type { AdminUser } from "./session-service";

// The GG8 section's own sign-in page. It signs in a CCG account: GG8 has no accounts of its own.
export const C_SUITE_SIGN_IN = "/c-suite/sign-in";
// Where a GG8 sign-in lands when no return page was asked for.
export const C_SUITE_HOME_AFTER_SIGN_IN = "/c-suite/membership";

// The one rule for who may apply for the GG8 membership. Today: any signed-in CCG account,
// whatever its role. The GG8 overview, program, about and membership pages are public.
export function canEnterCSuite(user: AdminUser | null): user is AdminUser {
  return user !== null;
}

// For server components: the apply page. A signed-out visitor goes to the GG8 sign-in page and
// comes back to `path`. Next answers a redirect() from a page with 307.
export async function requireCSuiteMember(path: ReturnPage): Promise<AdminUser> {
  const user = await currentAdmin();
  if (!canEnterCSuite(user)) redirect(`${C_SUITE_SIGN_IN}?next=${path}`);
  return user;
}

// For route handlers. Null means refuse; the handler never assumes a page gate already ran.
export async function cSuiteMemberFromRequest(req: NextRequest): Promise<AdminUser | null> {
  const user = await adminFromRequest(req);
  return canEnterCSuite(user) ? user : null;
}
