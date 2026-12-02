// The only place the GG8 section's names are spelled out. The lineup is the GG8 Training Club
// proposal deck's "Naming & brand" slide. Each name has one job:
//   full        the launch name: site name, page headings, browser titles, formal text
//   short       links and labels
//   shortForm   the deck's short form of the launch name
//   membership  the one membership plan
//   gate        invitations and member access (G8 echoes "gate")
//   formalAlt   an alternate formal reading with the crest's golf-ball 8
//   energetic   practice sessions and member meetups
//   peerGroup   puts the peer group and shared training first
// tests/unit/c-suite-brand.test.ts fails if any of these strings appears elsewhere under src/.

export const C_SUITE_NAMES = {
  full: "Grand Golf Business Training Club",
  short: "GG8 TC",
  shortForm: "GG8 Training Club",
  membership: "Grand Golf Business Training Club Membership",
  gate: "Golden G8 (Gate) Training Club",
  formalAlt: "Grand Golf 8 Training Club",
  energetic: "Go Go Training Club",
  peerGroup: "Golf Group 8 Training Club",
} as const;
