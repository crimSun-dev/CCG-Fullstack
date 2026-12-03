// The one membership and its listing copy. There is no price and no payment: people sign up with
// their CCG account and every sign-up is reviewed (owner's decision, 3 Dec 2026). The inclusions
// come from the 27 Nov 2026 planning call (Voice261127_161434 transcription); every line marked
// "owner to confirm" is a draft until the owner signs it off. Left out on purpose until confirmed:
// venues, launch months and guest names.

import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

// The positions that may apply: the planning call's "Only for CEO, business owner, or GM", widened
// by the owner on 3 Dec 2026 to the other C-suite officers. Values match the C-Suite database CHECK
// membership_application_position (migration 20261203040000_executive_positions).
export const POSITIONS = [
  { value: "CEO", label: "CEO" },
  { value: "COO", label: "COO" },
  { value: "CFO", label: "CFO" },
  { value: "CIO", label: "CIO" },
  { value: "CMO", label: "CMO" },
  { value: "CTO", label: "CTO" },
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
    "A monthly session that combines business coaching, golf and networking.", // owner's planning call; "coaching" per design D13
    "Golf coaching on the day for members who do not play yet.", // owner to confirm
    "Networking with fellow CEOs, business owners and GMs, including members presenting their business.", // owner to confirm
  ],
  eligibilityHeading: "Who can join",
  eligibility: "Membership is open only to a CEO, COO, CFO, CIO, CMO or CTO, a business owner or a general manager (GM).", // owner, 3 Dec 2026
  seats: `Each session is limited to ${SEATS_PER_SESSION} places (12 flights of four).`, // owner to confirm
  joinHeading: "How to join",
  join: "Sign up with your CCG account. We review every application and will be in touch.", // design D7, owner confirmed 3 Dec 2026
  applyLabel: "Sign up",
  signUpWith: "with your CCG account", // design D7, owner confirmed 3 Dec 2026
} as const;

// The email an applicant gets after a staff decision. No price, payment or bank detail.
export const C_SUITE_DECISION_MAIL = {
  accepted: {
    subject: `${C_SUITE_NAMES.membership}: your application is accepted`, // owner to confirm
    lines: (name: string) => [
      `Hello ${name},`,
      `Your application for ${C_SUITE_NAMES.membership} is accepted.`, // design D7, owner confirmed 3 Dec 2026
      `We will be in touch with the next steps.`, // design D7, owner confirmed 3 Dec 2026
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
