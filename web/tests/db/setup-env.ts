import { testDatabaseUrl, testCSuiteDatabaseUrl } from "./test-database";

const url = testDatabaseUrl();
const cSuite = testCSuiteDatabaseUrl();
process.env.CCG_APP_DATABASE_URL ??= process.env.DATABASE_URL ?? "";
process.env.DATABASE_URL = url;
// The C-Suite section's database, for the code under test (src/lib/c-suite-db.ts).
process.env.CCG_APP_C_SUITE_DATABASE_URL ??= process.env.C_SUITE_DATABASE_URL ?? "";
process.env.C_SUITE_DATABASE_URL = cSuite;
