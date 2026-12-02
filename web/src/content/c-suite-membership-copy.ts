// The one membership plan and its listing copy. The price is the owner's (27 Nov 2026). The
// inclusions come from the 27 Nov 2026 planning call (Voice261127_161434 transcription); every
// line marked "owner to confirm" is a draft until the owner signs it off. Left out on purpose until
// confirmed: venues, launch months, guest names, the per-event price and any yearly price.
// The GG8 database must hold a membership_plan row with this code and price (the retired membership-pricing capability);
// a new price is a new plan there, added in the same commit as this constant changes.

import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

export const C_SUITE_PLAN = {
  code: "gg8-monthly",
  priceIdr: 5_000_000,
  priceLabel: "Rp 5.000.000 per month",
} as const;

// The positions that may apply ("Only for CEO, business owner, or GM"). Values match the
// GG8 database CHECK membership_application_position.
export const POSITIONS = [
  { value: "CEO", label: "CEO" },
  { value: "OWNER", label: "Business owner" },
  { value: "GM", label: "General manager (GM)" },
] as const;

export type Position = (typeof POSITIONS)[number]["value"];

export function isPosition(value: string): value is Position {
  return POSITIONS.some((p) => p.value === value);
}

export const SEATS_PER_SESSION = 48;

export const C_SUITE_MEMBERSHIP = {
  includesHeading: "What membership includes",
  includes: [
    "A monthly session that combines business training, golf and networking.", // owner to confirm
    "Golf coaching on the day for members who do not play yet.", // owner to confirm
    "Networking with fellow CEOs, business owners and GMs, including members presenting their business.", // owner to confirm
  ],
  eligibilityHeading: "Who can join",
  eligibility: "Membership is open only to a CEO, a business owner or a general manager (GM).", // owner to confirm
  seats: `Each session is limited to ${SEATS_PER_SESSION} places (12 flights of four).`, // owner to confirm
  paymentHeading: "How to join",
  payment:
    "Apply with your CCG account. We review every application and arrange payment with you directly. This site takes no payment.",
  applyLabel: "Apply for membership",
} as const;

// The email an applicant gets after a staff decision. No price other than the plan price, and no
// bank or payment details: payment is arranged by hand. All of it owner to confirm.
export const C_SUITE_DECISION_MAIL = {
  accepted: {
    subject: `${C_SUITE_NAMES.membership}: your application is accepted`, // owner to confirm
    lines: (name: string, priceLabel: string) => [
      `Hello ${name},`,
      `Your application for ${C_SUITE_NAMES.membership} (${priceLabel}) is accepted.`, // owner to confirm
      `We will contact you to arrange payment.`, // owner to confirm
    ],
  },
  declined: {
    subject: `${C_SUITE_NAMES.membership}: your application`, // owner to confirm
    lines: (name: string) => [
      `Hello ${name},`,
      `Thank you for applying for ${C_SUITE_NAMES.membership}. We are not able to offer you a place at this time.`, // owner to confirm
    ],
  },
} as const;
