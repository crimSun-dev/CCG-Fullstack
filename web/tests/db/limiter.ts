import { createRateLimiter } from "@/lib/rate-limit";
import type { LoginResult } from "@/lib/session-service";
import { prisma } from "./client";

// The real limiter against the test database, for services that need one (SessionService.login).
export const testLimiter = createRateLimiter({ prisma, salt: "test-salt-long-enough-for-env", random: () => 1 });

// The client address service-level sign-ins use in tests.
export const META = { ip: "203.0.113.200" };

// A sign-in that must succeed; narrows the result for the test.
export function ok(result: LoginResult): Extract<LoginResult, { ok: true }> {
  if (!result.ok) throw new Error(`expected a successful sign-in, got ${result.reason}`);
  return result;
}
