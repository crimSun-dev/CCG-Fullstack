import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { adminFromRequest, currentAdmin } from "./admin-auth";
import type { ReturnPage } from "./return-to";
import type { AdminUser } from "./session-service";

// The one rule for who may apply for the GG8 membership. Today: any signed-in CCG account,
// whatever its role (GG8 has no accounts of its own). The GG8 overview and listing are public.
export function canEnterGg8(user: AdminUser | null): user is AdminUser {
  return user !== null;
}

// For server components: the apply page. Sign-in returns to `path`. Next answers a redirect()
// from a page with 307, the same as /account and /admin.
export async function requireGg8Member(path: ReturnPage): Promise<AdminUser> {
  const user = await currentAdmin();
  if (!canEnterGg8(user)) redirect(`/login?next=${path}`);
  return user;
}

// For route handlers. Null means refuse; the handler never assumes a page gate already ran.
export async function gg8MemberFromRequest(req: NextRequest): Promise<AdminUser | null> {
  const user = await adminFromRequest(req);
  return canEnterGg8(user) ? user : null;
}
