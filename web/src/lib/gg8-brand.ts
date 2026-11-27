// The only place the members' club names are spelled out. Each name has one job:
//   short     navigation and links
//   full      the page heading
//   tagline   secondary text beside or beneath the heading, never a heading
//   formal    formal text: page descriptions, staff email subjects
//   formalAlt the deck's alternative formal name
//   motif     the sign-in gate wording
// tests/unit/gg8-brand.test.ts fails if any of these strings appears elsewhere under src/.

export const GG8_NAMES = {
  short: "GG8 TC",
  full: "GG8 Training Club",
  tagline: "Go Go Training Club",
  formal: "Golf Group 8 Training Club",
  formalAlt: "Golf 8 (Business) Training Club",
  motif: "Golden G8 Gate",
} as const;
