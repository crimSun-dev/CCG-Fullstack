import { testDatabaseUrl, testGg8DatabaseUrl } from "./test-database";

const url = testDatabaseUrl();
const gg8 = testGg8DatabaseUrl();
process.env.CCG_APP_DATABASE_URL ??= process.env.DATABASE_URL ?? "";
process.env.DATABASE_URL = url;
// The GG8 section's database, for the code under test (src/lib/gg8-db.ts).
process.env.CCG_APP_GG8_DATABASE_URL ??= process.env.GG8_DATABASE_URL ?? "";
process.env.GG8_DATABASE_URL = gg8;
