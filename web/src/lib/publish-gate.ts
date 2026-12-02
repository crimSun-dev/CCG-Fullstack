// The only list of offers that exist in public. It never reads the database.
// The program table's CHECK constraint lists the same three strings; change both in one commit.

export const PUBLIC_PROGRAM_CODES = [
  "leadership-advisory",
  "group-coaching",
  "premium-coaching",
] as const;

export type ProgramCode = (typeof PUBLIC_PROGRAM_CODES)[number];

export class OfferNotPublicError extends Error {
  readonly code = "OFFER_NOT_PUBLIC" as const;
  constructor(readonly slug: string) {
    super(`Offer is not on the public site: ${slug}`);
  }
}

export function isPublicPath(slug: string): slug is ProgramCode {
  return (PUBLIC_PROGRAM_CODES as readonly string[]).includes(slug);
}

export function assertPublicCode(slug: string): ProgramCode {
  if (!isPublicPath(slug)) throw new OfferNotPublicError(slug);
  return slug;
}

// Interests of the C-Suite enquiries stored before the section moved to its own database. Nothing
// creates them any more; they stay so those rows remain valid and readable. C-Suite is not a
// program: these never appear in PUBLIC_PROGRAM_CODES or on the public /contact form. The lead
// table's `lead_interest` and `lead_channel_interest` CHECKs list the same strings (migration
// 20261203030000_c_suite_channel); change both in one commit.
export const C_SUITE_INTEREST_CODES = ["c-suite-event", "c-suite-partnership", "c-suite-general"] as const;

export type CSuiteInterest = (typeof C_SUITE_INTEREST_CODES)[number];

export function isCSuiteInterest(value: string): value is CSuiteInterest {
  return (C_SUITE_INTEREST_CODES as readonly string[]).includes(value);
}
