// Fixed copy for the members-only GG8 pages, transcribed verbatim from
// CCG_SWA_Business_Training_Golf_Event.pptx (slides 2–9). Line breaks inside a deck text box are
// joined with a space; the deck's own capitals, punctuation and English/Bahasa Indonesia mix are kept
// until the owner decides otherwise. Nothing here is invented: the deck has no date, venue, price,
// faculty, sponsor or testimonial, so neither do the pages (tests/unit/gg8-copy.test.ts).
// Club names come from GG8_NAMES only.

import { GG8_NAMES } from "@/lib/gg8-brand";

// Formal text for page metadata. The second sentence is the deck's own footer.
export const GG8_DESCRIPTION = `${GG8_NAMES.formal}. CCG × SWA | BUSINESS TRAINING & GOLF`;

// Slide 2.
export const GG8_INTRO = {
  eyebrow: "ONE-DAY EXECUTIVE EXPERIENCE",
  title: "BUSINESS TRAINING + GOLF",
  line: "Learning, leadership & meaningful connections.",
  partners: "CCG × SWA",
  motto: "One Day. New Insights. Stronger Connections.",
} as const;

// Slide 3: the three pillars.
export const GG8_PILLARS = {
  heading: "A NEW WAY TO LEARN & CONNECT",
  lead: "Satu hari yang menggabungkan insight bisnis dan relasi bernilai.",
  items: [
    { number: "01", title: "LEARN", text: "Business insights & practical tools" },
    { number: "02", title: "CONNECT", text: "Peer exchange & executive networking" },
    { number: "03", title: "PLAY", text: "Golf experience & relationship building" },
  ],
  formatLabel: "Format",
  format: ["curated business session", "lunch", "golf", "networking"],
} as const;

// Slide 4.
export const GG8_WHY = {
  heading: "WHY THIS EVENT?",
  lead: "Menghadirkan value yang terasa sebelum, selama, dan setelah event.",
  items: [
    { title: "INSIGHT", text: "Topik relevan dan langsung aplikatif" },
    { title: "RELATIONSHIP", text: "Pertemuan berkualitas antar decision makers" },
    { title: "EXPERIENCE", text: "Format premium namun informal & engaging" },
    { title: "FOLLOW-THROUGH", text: "Peluang kolaborasi dan conversation lanjutan" },
  ],
} as const;

// Slide 5. A draft: the deck says it may change with the venue and golf format.
export const GG8_AGENDA = {
  heading: "ONE-DAY EVENT FLOW",
  draft: "Draft agenda — dapat disesuaikan dengan venue dan format golf.",
  items: [
    { time: "07:00", item: "Registration & Welcome Coffee" },
    { time: "08:00", item: "Business Training / Masterclass" },
    { time: "10:00", item: "Coffee Break & Networking" },
    { time: "10:30", item: "Interactive Session / Case Discussion" },
    { time: "12:00", item: "Lunch & Executive Networking" },
    { time: "13:00", item: "Golf Briefing & Group Photo" },
    { time: "13:30", item: "Golf Session / Shotgun Start" },
    { time: "17:30", item: "Clubhouse Networking & Closing" },
  ],
} as const;

// Slide 6: the training flow and its possible themes.
export const GG8_TRAINING = {
  heading: "BUSINESS TRAINING",
  lead: "A focused session built around a practical business challenge.",
  steps: [
    { title: "FRAME", text: "Understand the business challenge" },
    { title: "EXPLORE", text: "Ideas, tools & peer perspectives" },
    { title: "APPLY", text: "Action priorities and next steps" },
  ],
  themesLabel: "Possible themes",
  themes: ["Leadership", "Strategy", "Growth", "Innovation", "AI & Transformation"],
} as const;

// Slide 7.
export const GG8_GOLF = {
  heading: "GOLF: THE NETWORKING PLATFORM",
  lead: "Beyond the classroom — conversations continue on the course.",
  items: [
    { title: "TEAM FORMAT", text: "Small groups & rotation" },
    { title: "COURSE", text: "Shared challenge & camaraderie" },
    { title: "CLUBHOUSE", text: "Relaxed dialogue & follow-up" },
  ],
  suggestedLabel: "Suggested",
  suggested: ["scramble format", "team pairing", "networking prompts", "prizes"],
} as const;

// Slide 9: who brings what.
export const GG8_PARTNERSHIP = {
  heading: "CCG × SWA: PARTNERSHIP MODEL",
  lead: "Co-create the content, community and experience.",
  roles: [
    { partner: "CCG", items: ["Business community & audience", "Networking / partnerships", "Participant engagement"] },
    { partner: "SWA", items: ["Learning design & faculty", "Training content / facilitation", "Thought leadership"] },
  ],
  sharedLabel: "Shared",
  shared: ["event positioning", "sponsorship", "venue", "participant journey", "post-event follow-up"],
} as const;

// The GG8 contact form's interests (src/lib/publish-gate.ts GG8_INTEREST_CODES), labelled in the
// deck's words: attend the event, partnership/sponsorship, anything else.
export const GG8_INTERESTS = [
  { value: "gg8-event", label: "Attend the event" },
  { value: "gg8-partnership", label: "Partnership / sponsorship" },
  { value: "gg8-general", label: "General enquiry" },
] as const;
