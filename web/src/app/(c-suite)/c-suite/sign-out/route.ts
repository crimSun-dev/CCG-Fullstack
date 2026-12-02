import type { NextRequest } from "next/server";
import { clearedSessionCookie } from "@/lib/admin-auth";
import { isSameOrigin, seeOther } from "@/lib/http";
import { sessionService } from "@/lib/services";
import { SESSION_COOKIE } from "@/lib/session-service";

// Signs the CCG account out from the C-Suite section and stays in it. Same as /admin/logout: the
// session row is revoked, so an old copy of the cookie stops working too.
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return Response.json({ error: "Cross-origin request" }, { status: 403 });

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (token) await sessionService().revoke(token);

  const res = seeOther(req, "/c-suite");
  res.headers.append("Set-Cookie", clearedSessionCookie());
  return res;
}
