// Testimonials, with an approval gate. A testimonial is public only once the quoted person has
// approved its wording, their name, role and any photo pairing, and that approval is recorded here
// in a reviewed commit: who approved, when, and by which channel. PRODUCT.md makes unapproved
// testimonials "absent and not to be invented": until then the text below is a DRAFT, shown only to
// signed-in staff at /admin/testimonials, and never sent to a public page or its browser payload.
//
// Read public entries with listApproved(). listAllForStaff() is for the staff preview alone;
// tests/unit/testimonials.test.ts fails if any other file imports it.

export type Speaker = { name: string; role?: string; org?: string };

/** The speaker's consent: who gave it, on which date (YYYY-MM-DD), and how (email, WhatsApp, in person). */
export type Approval = { by: string; on: string; channel: string };

type Base = {
  id: string;
  text: string;
  /** Set when the quote is about CK Song; an approved one leads the section. */
  aboutCkSong?: true;
};

export type DraftTestimonial = Base & { status: "draft"; speaker: null; approval?: never };
export type ApprovedTestimonial = Base & { status: "approved"; speaker: Speaker; approval: Approval };
export type Testimonial = DraftTestimonial | ApprovedTestimonial;

// Drafted from the coaching deck's own language (design.md, appendix). No numbers or outcomes, so a
// real speaker can sincerely stand behind the words or edit them.
const ENTRIES: readonly Testimonial[] = [
  {
    id: "stays-in-the-room",
    status: "draft",
    speaker: null,
    aboutCkSong: true,
    text: "CK doesn't hand you answers. He asks the question you've been avoiding, and then he stays in the room while you work out what to do about it.",
  },
  {
    id: "leading-the-people",
    status: "draft",
    speaker: null,
    text: "I came for help with the business. I left with a clearer way of leading the people in it.",
  },
  {
    id: "permission-to-be-honest",
    status: "draft",
    speaker: null,
    text: "It felt less like a seminar and more like a room of leaders who finally had permission to be honest.",
  },
  {
    id: "respect-and-integrity",
    status: "draft",
    speaker: null,
    text: "Respect and Integrity aren't slogans here. You can feel them in how he runs the room.",
  },
  {
    id: "every-quarter",
    status: "draft",
    speaker: null,
    text: "Coming back every quarter, I realised the group was as valuable as the coaching.",
  },
  {
    id: "listens-first",
    status: "draft",
    speaker: null,
    text: "In Seoul or in Jakarta, it's the same: he listens first.",
  },
];

function isApproved(t: Testimonial): t is ApprovedTestimonial {
  return t.status === "approved" && t.speaker !== null && Boolean(t.approval?.by && t.approval.on && t.approval.channel);
}

/** Approved testimonials for public pages, the one about CK Song first. */
export function listApproved(entries: readonly Testimonial[] = ENTRIES): ApprovedTestimonial[] {
  const approved = entries.filter(isApproved);
  return [...approved.filter((t) => t.aboutCkSong), ...approved.filter((t) => !t.aboutCkSong)];
}

/** Every entry, drafts included. Staff preview only (/admin/testimonials). */
export function listAllForStaff(): readonly Testimonial[] {
  return ENTRIES;
}
