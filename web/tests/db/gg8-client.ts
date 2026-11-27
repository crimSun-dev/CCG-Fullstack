import { afterAll } from "vitest";
import { createGg8Client } from "@/lib/gg8-db";
import { testGg8DatabaseUrl } from "./test-database";

// The GG8 section's test database, as tests/db/client.ts is for the CCG one.
export const gg8 = createGg8Client(testGg8DatabaseUrl());

afterAll(async () => {
  await gg8.$disconnect();
});
