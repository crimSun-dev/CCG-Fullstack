import { describe, expect, it } from "vitest";
import { checkCSuiteAvailability } from "@/lib/c-suite-availability";
import { createCSuiteClient } from "@/lib/c-suite-db";
import { C_SUITE_EXPECTED_MIGRATION } from "@/generated/c-suite-schema-version";
import { cSuite } from "./c-suite-client";

// Whether C-Suite applications may open: configured, reachable, and on this build's migrations.
describe("checkCSuiteAvailability", () => {
  it("is NOT_CONFIGURED without a C-Suite database", async () => {
    expect(await checkCSuiteAvailability(null)).toBe("NOT_CONFIGURED");
  });

  it("is UNREACHABLE when the database can't be reached", async () => {
    const dead = createCSuiteClient("postgresql://nobody:x@127.0.0.1:1/nothing");
    expect(await checkCSuiteAvailability(dead, C_SUITE_EXPECTED_MIGRATION, 3_000)).toBe("UNREACHABLE");
  });

  it("is SCHEMA_BEHIND when the database lacks the migration this build expects", async () => {
    expect(await checkCSuiteAvailability(cSuite, "29991231000000_from_the_future")).toBe("SCHEMA_BEHIND");
  });

  it("is OPEN on the migrated test database", async () => {
    expect(C_SUITE_EXPECTED_MIGRATION).toBe("20261203040000_executive_positions");
    expect(await checkCSuiteAvailability(cSuite)).toBe("OPEN");
  });
});
