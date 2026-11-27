import { describe, expect, it } from "vitest";
import { checkGg8Availability } from "@/lib/gg8-availability";
import { createGg8Client } from "@/lib/gg8-db";
import { GG8_EXPECTED_MIGRATION } from "@/generated/gg8-schema-version";
import { gg8 } from "./gg8-client";

// Whether GG8 applications may open: configured, reachable, and on this build's migrations.
describe("checkGg8Availability", () => {
  it("is NOT_CONFIGURED without a GG8 database", async () => {
    expect(await checkGg8Availability(null)).toBe("NOT_CONFIGURED");
  });

  it("is UNREACHABLE when the database can't be reached", async () => {
    const dead = createGg8Client("postgresql://nobody:x@127.0.0.1:1/nothing");
    expect(await checkGg8Availability(dead, GG8_EXPECTED_MIGRATION, 3_000)).toBe("UNREACHABLE");
  });

  it("is SCHEMA_BEHIND when the database lacks the migration this build expects", async () => {
    expect(await checkGg8Availability(gg8, "29991231000000_from_the_future")).toBe("SCHEMA_BEHIND");
  });

  it("is OPEN on the migrated test database", async () => {
    expect(GG8_EXPECTED_MIGRATION).toBe("20261202000000_lifecycle");
    expect(await checkGg8Availability(gg8)).toBe("OPEN");
  });
});
