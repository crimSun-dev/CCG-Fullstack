// The only place the GG8 section's names are spelled out. Each name has one job:
//   short       links and labels
//   full        the site name: page headings, browser titles, formal text
//   membership  the one membership plan
// tests/unit/gg8-brand.test.ts fails if any of these strings appears elsewhere under src/, and if
// one of the retired names (listed in that test) appears anywhere.

export const GG8_NAMES = {
  short: "GG8 TC",
  full: "Grand Golf Business Training Club",
  membership: "Grand Golf Business Training Club Membership",
} as const;
