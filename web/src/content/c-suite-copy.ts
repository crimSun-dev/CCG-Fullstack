// Fixed copy for the GG8 pages, from two decks:
//   P = GG8/C_SUITE_Training_Club_Proposal.pptx (the newer proposal; its wording leads)
//   E = the Business Training & Golf event concept deck (the first one; adds its Bahasa Indonesia lines and detail)
// Slide numbers are noted per section. Text is the decks' own, with one edit on the owner's
// instruction: the magazine marketing agent is left out entirely (it only handles promotion), so
// "CCG × <agent>" reads "CCG" and that agent's columns and lines are dropped. Line breaks inside a
// text box are joined with a space. Nothing is invented: neither deck has a date, venue, price,
// faculty, guest, sponsor or testimonial, so neither do these pages (tests/unit/c-suite-copy.test.ts).
// Club names come from C_SUITE_NAMES only.

import { C_SUITE_NAMES } from "@/lib/c-suite-brand";

// Formal text for page metadata. P1.
export const C_SUITE_DESCRIPTION = `${C_SUITE_NAMES.full}: Business Training + Golf, a one-day executive program by CCG.`;

// Home: the opening. P1, E2.
export const C_SUITE_HERO = {
  eyebrow: "ONE-DAY EXECUTIVE EXPERIENCE", // E2
  subtitle: "Business Training + Golf", // P1
  line: "A one-day executive program", // P1
  promise: "Learning, leadership & meaningful connections.", // E2
  motto: "One Day. New Insights. Stronger Connections.", // E2
  presenter: "CCG", // P1, E2
} as const;

// Home: the club and its three pillars. P2, E3.
export const C_SUITE_CLUB = {
  heading: "THE CLUB",
  title: "Executive learning on and off the course",
  lead: "A private-club setting for Indonesian CEOs and business leaders to learn, play and build relationships.",
  leadId: "Satu hari yang menggabungkan insight bisnis dan relasi bernilai.", // E3
  newWay: "A NEW WAY TO LEARN & CONNECT", // E3
  pillars: [
    {
      number: "01",
      title: "Learn",
      text: "Work through a business challenge and leave with a practical next step.",
      short: "Business insights & practical tools", // E3
    },
    {
      number: "02",
      title: "Connect",
      text: "Exchange perspectives with peers during the session, over lunch and in the clubhouse.",
      short: "Peer exchange & executive networking", // E3
    },
    {
      number: "03",
      title: "Play",
      text: "Build rapport through a shared golf experience in small groups.",
      short: "Golf experience & relationship building", // E3
    },
  ],
  formatLabel: "The day",
  format: ["Masterclass", "Executive lunch", "Team golf", "Clubhouse networking"], // P2
} as const;

// Home: why convene. P5, E4.
export const C_SUITE_VALUE = {
  heading: "THE VALUE",
  title: "Why convene this group?",
  lead: "Four reasons for decision-makers to spend a day together.",
  leadId: "Menghadirkan value yang terasa sebelum, selama, dan setelah event.", // E4
  items: [
    {
      title: "Relevant insight",
      text: "A business topic the group can apply to current decisions.",
      textId: "Topik relevan dan langsung aplikatif", // E4 INSIGHT
    },
    {
      title: "Stronger relationships",
      text: "Time for substantive conversation with fellow decision-makers.",
      textId: "Pertemuan berkualitas antar decision makers", // E4 RELATIONSHIP
    },
    {
      title: "A shared experience",
      text: "A well-run, informal format that makes it easier to get to know peers.",
      textId: "Format premium namun informal & engaging", // E4 EXPERIENCE
    },
    {
      title: "Follow-through",
      text: "Warm introductions and a reason to continue promising conversations.",
      textId: "Peluang kolaborasi dan conversation lanjutan", // E4 FOLLOW-THROUGH
    },
  ],
} as const;

// Home: the closing line. E11.
export const C_SUITE_CLOSING = {
  title: "ONE DAY. LONG-TERM VALUE.",
  line: "Learn together. Play together. Grow relationships.",
  stages: ["Concept", "Discussion", "Co-creation"],
} as const;

// Program: the day. P6, E5. A draft: both decks say timing may change with the venue and golf format.
export const C_SUITE_AGENDA = {
  heading: "THE EVENT MAP",
  title: "Eight stops in one day",
  draft: "Draft timing, subject to venue and golf format.", // P6
  draftId: "Draft agenda — dapat disesuaikan dengan venue dan format golf.", // E5
  items: [
    { stop: "01", time: "07:00", item: "Registration & welcome coffee" },
    { stop: "02", time: "08:00", item: "Business training / masterclass" },
    { stop: "03", time: "10:00", item: "Coffee break & networking" },
    { stop: "04", time: "10:30", item: "Interactive session / case discussion" },
    { stop: "05", time: "12:00", item: "Lunch & executive networking" },
    { stop: "06", time: "13:00", item: "Golf briefing & group photo" },
    { stop: "07", time: "13:30", item: "Golf session / shotgun start" },
    { stop: "08", time: "17:30", item: "Clubhouse networking & closing" },
  ],
} as const;

// Program: the masterclass. P7, E6.
export const C_SUITE_MASTERCLASS = {
  heading: "THE MASTERCLASS",
  title: "One practical business challenge",
  lead: "CCG can shape the session around a decision that matters to the invited executives.", // P7
  focus: "A focused session built around a practical business challenge.", // E6
  steps: [
    { number: "1", title: "Frame", text: "Clarify the decision and what makes it difficult." },
    { number: "2", title: "Explore", text: "Compare tools, approaches and peer perspectives." },
    { number: "3", title: "Apply", text: "Choose a priority and define the next action." },
  ],
  themesLabel: "Potential themes",
  themes: ["Leadership", "Strategy", "Growth", "Innovation", "AI & Transformation"],
} as const;

// Program: on the course. P8, E7.
export const C_SUITE_COURSE = {
  heading: "ON THE COURSE",
  title: "Golf makes room for conversation", // P8
  lead: "Beyond the classroom — conversations continue on the course.", // E7
  steps: [
    { number: "01", title: "Pair the teams", text: "Mix participants in small groups and use rotation where practical." },
    {
      number: "02",
      title: "Play a shared challenge",
      text: "A team scramble gives the group a common task and opens up conversation.",
    },
    {
      number: "03",
      title: "Reconnect in the clubhouse",
      text: "Continue the discussion, make introductions and recognize teams.",
    },
  ],
  // E7: the same three moments, as the first deck named them.
  moments: [
    { title: "Team format", text: "Small groups & rotation" },
    { title: "Course", text: "Shared challenge & camaraderie" },
    { title: "Clubhouse", text: "Relaxed dialogue & follow-up" },
  ],
  suggestedLabel: "Suggested",
  suggested: ["Scramble format", "Team pairing", "Conversation and networking prompts", "Prizes"], // P8, E7
} as const;

// Program: the guest experience. P9, E8.
export const C_SUITE_EXPERIENCE = {
  heading: "THE GUEST EXPERIENCE",
  title: "From first invitation to follow-up",
  lead: "The private-club feel comes from the guest list, the welcome and time to talk.", // P9
  journey: "A cohesive participant journey — from invitation to follow-up.", // E8
  steps: [
    { number: "1", title: "Invite", text: "A curated guest list and a clear reason to join." },
    { number: "2", title: "Arrive", text: "A warm welcome and easy check-in." },
    { number: "3", title: "Learn", text: "Practical content and time for peer input." },
    { number: "4", title: "Play", text: "Team golf with room for conversation." },
    { number: "5", title: "Connect", text: "Awards, clubhouse conversation and introductions." },
  ],
  touchpointsLabel: "Touchpoints",
  touchpoints: ["Invitations", "Welcome signage", "Training materials", "Golf kits", "A photo wall"],
} as const;

// About: the identity. P3.
export const C_SUITE_IDENTITY = {
  heading: "THE GG8 IDENTITY",
  title: "Gold, white and green",
  lead: "The club’s three “holy colors” express what members practice and what they build together.",
  colors: [
    { name: "Gold", meaning: "Legacy", text: "The nested Gs express excellence and the stature of the inner circle." },
    {
      name: "White",
      meaning: "Precision",
      text: "The silver-white balls form the 8. Along with the club, they express clarity and discipline.",
    },
    { name: "Green", meaning: "Growth", text: "The inverted tee stands for Training. The swing arc carries that idea into practice." },
  ],
} as const;

// About: the names. P4.
export const C_SUITE_NAMING = {
  heading: "NAMING & BRAND",
  title: "The GG8 wordplay",
  names: [
    {
      name: C_SUITE_NAMES.full,
      text: `The launch name leads with executive business training and golf. ${C_SUITE_NAMES.shortForm} is the short form.`,
    },
    { name: C_SUITE_NAMES.gate, text: "For invitations and member access. G8 echoes “gate,” the entry point to the inner circle." },
    { name: C_SUITE_NAMES.formalAlt, text: "An alternate formal reading that brings the crest’s golf-ball 8 into the full name." },
    { name: C_SUITE_NAMES.energetic, text: "An energetic reading of the two Gs for practice sessions and member meetups." },
    { name: C_SUITE_NAMES.peerGroup, text: "A reading that puts the peer group and shared training experience first." },
  ],
  goodGame: {
    title: "Good Game",
    text: "GG also means “Good Game,” a nod to sportsmanship and respect for the people you play with.",
  },
} as const;

// About: how it is delivered. P10, E9, with only CCG's part (see the note at the top).
export const C_SUITE_DELIVERY = {
  heading: "THE DELIVERY MODEL",
  title: "Delivered by CCG",
  role: "Training and executive community", // P10
  items: [
    "Masterclass design and facilitation", // P10
    "Executive invitations and networking", // P10
    "Participant engagement", // P10, E9
    "Business community & audience", // E9
    "Networking / partnerships", // E9
  ],
  alsoLabel: "Also part of delivery",
  also: ["Positioning", "Sponsorship", "Venue", "Guest experience", "Follow-up"], // P10, E9
} as const;

// About: what success looks like. P11, E10.
export const C_SUITE_OUTCOMES = {
  heading: "THE OUTCOMES",
  title: "What success looks like",
  lead: "Track participation, quality of engagement and what happens after the event.", // P11
  leadAlt: "Measure the quality of engagement — not only attendance.", // E10
  items: [
    { title: "Participants", text: "Attendance and fit with the intended executive audience" },
    { title: "Engagement", text: "Contribution to the training and feedback on its relevance" },
    { title: "Network", text: "New connections and conversations made during the day" },
    { title: "Opportunity", text: "Follow-up meetings or collaboration discussions" },
  ],
  afterLabel: "After the event",
  after: ["Survey", "Highlight recap", "Warm introductions", "Next steps"],
} as const;

// About: the first event, still being planned. P12.
export const C_SUITE_FIRST_EVENT = {
  title: "The first GG8 event",
  lead: "A discussion proposal for CCG",
  steps: [
    "Agree on the guest profile and shortlist venues",
    "Select the masterclass theme and golf format",
    "Confirm who owns delivery and follow-up",
  ],
} as const;
