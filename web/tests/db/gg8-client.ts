import { afterAll } from "vitest";
import { createGg8Client } from "@/lib/gg8-db";
import { testGg8DatabaseUrl } from "./test-database";

// The GG8 section's test database, as tests/db/client.ts is for the CCG one.
export const gg8 = createGg8Client(testGg8DatabaseUrl());

afterAll(async () => {
  await gg8.$disconnect();
});

// Empties the GG8 test tables, children first. The audit trail is append-only (its trigger refuses
// deletes), so it keeps growing; tests look up audit events by their own ids.
export async function resetGg8Data(): Promise<void> {
  await gg8.membershipPayment.deleteMany();
  await gg8.membership.deleteMany();
  await gg8.membershipAttempt.deleteMany();
  await gg8.membershipApplication.deleteMany();
}
