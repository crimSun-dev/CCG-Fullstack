import { describe, expect, it } from "vitest";
import { clientIp } from "@/lib/client-ip";

const req = (headers: Record<string, string>) => ({ headers: new Headers(headers) });

describe("clientIp (the trusted client address)", () => {
  it("ignores a forged leftmost entry with one trusted proxy", () => {
    // The visitor sent "1.2.3.4"; the proxy appended the address it really saw.
    expect(clientIp(req({ "x-forwarded-for": "1.2.3.4, 203.0.113.9" }), 1)).toBe("203.0.113.9");
    expect(clientIp(req({ "x-forwarded-for": "9.9.9.9, 8.8.8.8, 203.0.113.9" }), 1)).toBe("203.0.113.9");
  });

  it("changing the forged entry does not change the address", () => {
    const a = clientIp(req({ "x-forwarded-for": "1.1.1.1, 203.0.113.9" }), 1);
    const b = clientIp(req({ "x-forwarded-for": "2.2.2.2, 203.0.113.9" }), 1);
    expect(a).toBe(b);
  });

  it("with two trusted proxies, picks the second entry from the right", () => {
    expect(clientIp(req({ "x-forwarded-for": "1.2.3.4, 203.0.113.9, 10.0.0.2" }), 2)).toBe("203.0.113.9");
  });

  it("falls back to x-real-ip when there are fewer entries than hops", () => {
    expect(clientIp(req({ "x-forwarded-for": "203.0.113.9", "x-real-ip": "198.51.100.7" }), 2)).toBe("198.51.100.7");
    expect(clientIp(req({ "x-real-ip": "198.51.100.7" }), 1)).toBe("198.51.100.7");
    expect(clientIp(req({}), 1)).toBe("unknown");
  });

  it("with zero trusted proxies, ignores both headers", () => {
    expect(clientIp(req({ "x-forwarded-for": "1.2.3.4", "x-real-ip": "5.6.7.8" }), 0)).toBe("unknown");
  });

  it("trims whitespace and skips empty entries", () => {
    expect(clientIp(req({ "x-forwarded-for": "  1.2.3.4 ,   203.0.113.9  ," }), 1)).toBe("203.0.113.9");
  });
});

describe("logProxyShapeOnce", () => {
  it("is silent unless enabled, then logs the shape once and no address", async () => {
    const { logProxyShapeOnce, resetProxyShapeLog } = await import("@/lib/client-ip");
    resetProxyShapeLog();
    const r = req({ "x-forwarded-for": "1.2.3.4, 203.0.113.9", "x-real-ip": "203.0.113.9" });
    expect(logProxyShapeOnce(r, false)).toBeNull();
    const line = logProxyShapeOnce(r, true);
    expect(line).toBe("[proxy-shape] x-forwarded-for entries: 2; x-real-ip: present");
    expect(line).not.toMatch(/\d+\.\d+\.\d+\.\d+|[0-9a-f]*:[0-9a-f:]+/i);
    expect(logProxyShapeOnce(r, true)).toBeNull();
  });
});
