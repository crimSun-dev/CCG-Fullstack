import type { NextRequest } from "next/server";
import { adminFromRequest } from "@/lib/admin-auth";
import { logProxyShapeOnce } from "@/lib/client-ip";

// Whether the visitor is signed in, so the nav can offer "Your account" instead of "Sign in".
// Asked from the browser so the public pages stay static and cached; this answer is never cached.
export async function GET(req: NextRequest) {
  // Off unless LOG_PROXY_SHAPE=1: logs the proxy chain's shape once, to set TRUSTED_PROXY_HOPS.
  logProxyShapeOnce(req);
  const signedIn = (await adminFromRequest(req)) !== null;
  return Response.json({ signedIn }, { headers: { "Cache-Control": "no-store, private" } });
}
