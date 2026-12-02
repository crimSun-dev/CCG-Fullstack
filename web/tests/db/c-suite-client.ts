import { afterAll } from "vitest";
import { createCSuiteClient } from "@/lib/c-suite-db";
import { testCSuiteDatabaseUrl } from "./test-database";

// The C-Suite section's test database, as tests/db/client.ts is for the CCG one.
export const cSuite = createCSuiteClient(testCSuiteDatabaseUrl());

afterAll(async () => {
  await cSuite.$disconnect();
});

// Empties the C-Suite test tables, children first. The audit trail is append-only (its trigger refuses
// deletes), so it keeps growing; tests look up audit events by their own ids.
export async function resetCSuiteData(): Promise<void> {
  await cSuite.membership.deleteMany();
  await cSuite.membershipAttempt.deleteMany();
  await cSuite.membershipApplication.deleteMany();
}
