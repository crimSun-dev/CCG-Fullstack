import "dotenv/config";
import { defineConfig, devices } from "@playwright/test";

// Runs against `next start` on the test database. Build first: `pnpm build && pnpm test:e2e`.
const PORT = 3200;
const testDb = process.env.TEST_DATABASE_URL ?? "";
const testCSuiteDb = process.env.TEST_C_SUITE_DATABASE_URL ?? "";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  globalSetup: "./tests/e2e/global-setup.ts",
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    // TDD 5.3: a 390px-wide project for / and /contact.
    { name: "narrow", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" }, grep: /@narrow/ },
    // motion-stability: the motion checks in three engines and on phone and tablet profiles. Only
    // @motion specs run here; `desktop` runs them in Chromium too. tablet-chromium is the owner's
    // report device class (a Samsung tablet); its specs slow the CPU 4x through CDP (cpuThrottle).
    { name: "desktop-webkit", use: { ...devices["Desktop Safari"] }, grep: /@motion/ },
    { name: "desktop-firefox", use: { ...devices["Desktop Firefox"] }, grep: /@motion/ },
    { name: "phone-webkit", use: { ...devices["iPhone 13"] }, grep: /@motion/ },
    { name: "tablet-chromium", use: { ...devices["Galaxy Tab S4"] }, grep: /@motion/, metadata: { cpuThrottle: 4 } },
    { name: "tablet-webkit", use: { ...devices["iPad (gen 7)"] }, grep: /@motion/ },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/privacy`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: { DATABASE_URL: testDb, CCG_APP_DATABASE_URL: process.env.DATABASE_URL ?? "", C_SUITE_DATABASE_URL: testCSuiteDb },
  },
});
