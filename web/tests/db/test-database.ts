import "dotenv/config";

// DB tests run against TEST_DATABASE_URL only. They truncate lead tables, so they must never
// reach the app database.
export function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error("TEST_DATABASE_URL is not set. DB tests need a throwaway Postgres database (see .env.example).");
  }
  // setup-env.ts points DATABASE_URL at the test database for the code under test; the original
  // value is kept in CCG_APP_DATABASE_URL so this check still means something afterwards.
  const appUrl = process.env.CCG_APP_DATABASE_URL ?? process.env.DATABASE_URL;
  if (appUrl && url === appUrl) {
    throw new Error("TEST_DATABASE_URL must differ from DATABASE_URL.");
  }
  return url;
}

// The C-Suite section's test database. Tests delete membership rows, so it must be none of the real
// databases and not the CCG test database either. setup-env.ts keeps the real C_SUITE_DATABASE_URL in
// CCG_APP_C_SUITE_DATABASE_URL before pointing C_SUITE_DATABASE_URL at this one.
export function testCSuiteDatabaseUrl(): string {
  const url = process.env.TEST_C_SUITE_DATABASE_URL;
  if (!url) {
    throw new Error("TEST_C_SUITE_DATABASE_URL is not set. DB tests need a throwaway Postgres database for C-Suite (see .env.example).");
  }
  const others = {
    TEST_DATABASE_URL: process.env.TEST_DATABASE_URL,
    DATABASE_URL: process.env.CCG_APP_DATABASE_URL ?? process.env.DATABASE_URL,
    C_SUITE_DATABASE_URL: process.env.CCG_APP_C_SUITE_DATABASE_URL ?? process.env.C_SUITE_DATABASE_URL,
    LAB_DATABASE_URL: process.env.LAB_DATABASE_URL,
  };
  for (const [name, other] of Object.entries(others)) {
    if (other && other === url) throw new Error(`TEST_C_SUITE_DATABASE_URL must differ from ${name}.`);
  }
  return url;
}
