// The client address for rate limits and for CK Virtual Lab. Each proxy appends the address it
// received from to the right of X-Forwarded-For, so the entries a client sends itself sit furthest
// left. With `hops` trusted proxies, the client address is the entry `hops` places from the right;
// anything to its left is the client's own, forgeable claim and is ignored.

type HeaderSource = { headers: { get(name: string): string | null } };

export function clientIp(req: HeaderSource, hops: number): string {
  if (hops <= 0) return "unknown";
  const entries = (req.headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (entries.length >= hops) return entries[entries.length - hops]!;
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

let proxyShapeLogged = false;

// One-time check of Hostinger's proxy chain (LOG_PROXY_SHAPE=1), to choose TRUSTED_PROXY_HOPS.
// It logs only how many X-Forwarded-For entries arrived and whether x-real-ip was set, never an
// address. Returns the line it logged, or null.
export function logProxyShapeOnce(req: HeaderSource, enabled = process.env.LOG_PROXY_SHAPE === "1"): string | null {
  if (!enabled || proxyShapeLogged) return null;
  proxyShapeLogged = true;
  const entries = (req.headers.get("x-forwarded-for") ?? "").split(",").filter((s) => s.trim()).length;
  const line = `[proxy-shape] x-forwarded-for entries: ${entries}; x-real-ip: ${req.headers.get("x-real-ip") ? "present" : "absent"}`;
  console.info(line);
  return line;
}

// For tests: forget that the line was logged.
export function resetProxyShapeLog(): void {
  proxyShapeLogged = false;
}
