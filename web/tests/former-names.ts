// The section's former names and stored values, in one place. Tests use them only to prove that they
// are refused, redirected or absent. It is the one test file on the brand guard's allowlist
// (tests/unit/c-suite-brand.test.ts, design D1); nothing under src/ may import it.

export const FORMER = {
  // The old section path, redirected to /c-suite (next.config.mjs).
  path: "/gg8",
  // Every former name, including the five readings of the retired name lineup.
  names: [
    "Grand Golf Business Training Club",
    "GG8 TC",
    "GG8 Training Club",
    "Golden G8 (Gate) Training Club",
    "Grand Golf 8 Training Club",
    "Go Go Training Club",
    "Golf Group 8 Training Club",
  ],
  // What the guard and the absence checks look for: any of these, in any tracked file or page.
  pattern: /GG8|Gg8|gg8|Grand Golf|Golden G8|Go Go Training Club|Golf Group 8/,
  // The enquiry channel and interests as stored before migration 20261203030000_c_suite_channel.
  channel: "GG8",
  interests: ["gg8-event", "gg8-partnership", "gg8-general"],
  // The section's environment variables before the rename (design D4).
  variables: { database: "GG8_DATABASE_URL", direct: "GG8_DIRECT_URL", test: "TEST_GG8_DATABASE_URL" },
} as const;
