// The only place the section's names are spelled out (design D1). Each has one job:
//   full        the name: site name, page headings, browser titles, formal text
//   short       links and labels
//   membership  the one membership
// The section shows no logo; the name is set as type. tests/unit/c-suite-brand.test.ts fails if any
// of these strings appears elsewhere under src/, and if any former name appears in a tracked file.

export const C_SUITE_NAMES = {
  full: "C-Suite Business Coaching & Golf",
  short: "C-Suite",
  membership: "C-Suite Business Coaching & Golf Membership",
} as const;
