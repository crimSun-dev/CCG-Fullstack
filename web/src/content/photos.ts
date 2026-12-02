// The photo registry: every published photograph, where it goes, and how it is described.
// It is the code form of the photo ledger in
// openspec/changes/update-ccg-site-photos-testimonials-programs/design.md. Each of the 85 supplied
// event frames (40 CCG, 45 C-Suite) appears exactly once; tests/unit/photo-ledger.test.ts checks it.
// Derivatives are built by hand with scripts/build-photos.py, never in `pnpm build`.

import MEASURES_JSON from "./photo-measures.json" with { type: "json" };

export type PhotoKind = "band" | "run" | "panel" | "inset" | "portrait" | "logo";

/** The face or subject region, as fractions of the frame. It must stay visible at every width. */
export type Focal = { x: number; y: number; w: number; h: number };

export type PhotoPage =
  | "/"
  | "/why"
  | "/philosophy"
  | "/coach"
  | "/programs"
  | "/programs/leadership-advisory"
  | "/programs/group-coaching"
  | "/programs/premium-coaching"
  | "/team"
  | "/locations"
  | "/contact"
  // The shared enquiry band that closes every inner page; one frame of its pool per route.
  | "enquire-band";

export type EventSet = "ccg" | "csuite";

type Base = {
  id: string;
  /** Source file, relative to its supplied folder under Assets/ (or the public path for brand files). */
  source: string;
  /** Source pixel size, after EXIF orientation. */
  width: number;
  height: number;
  focal: Focal;
};

export type RunFrame = Base & {
  set: EventSet;
  kind: "run";
  page: PhotoPage;
  section: string;
  /** Members of a run are atmosphere: the run carries the label and each image takes alt="". */
  run: string;
};

export type StandaloneFrame = Base & {
  set: EventSet;
  kind: "band" | "panel" | "inset";
  page: PhotoPage;
  section: string;
  alt: string;
};

export type EventFrame = RunFrame | StandaloneFrame;

export type PortraitPhoto = Base & {
  kind: "portrait";
  /** Exact `person.name` in the database. */
  person: string;
  alt: string;
  /** Set when the file is a stand-in the owner means to replace. */
  replaceable?: true;
  /** Already published outside the pipeline (CK Song's portrait); used as is, at this one width. */
  publishedPath?: string;
};

export type LogoPhoto = Base & { kind: "logo"; alt: string };

export type Photo = EventFrame | PortraitPhoto | LogoPhoto;

/** One label per run: what a screen reader hears for the whole strip. */
export const RUNS: Record<string, { label: string }> = {
  "home-vision": { label: "The Power Talk 2.0 participants gathered for a group photograph beneath the event banner" },
  "home-why": { label: "A full seminar room seen from the back, rows of leaders facing the speaker and the screen" },
  "home-room": { label: "Leaders in the room: a speaker beneath a full screen, dinners in private rooms, and a group in a bright restaurant" },
  "home-benefits": { label: "A speaker presenting to the room in front of slides on integrity, generosity and smart cash flow" },
  "why-rooms": { label: "Coaching sessions from the back of the room: rows of participants facing the speaker and the screen" },
  "philosophy-values": { label: "A long dinner at a Korean restaurant, guests seated along both sides of the table" },
  "programs-course-1": { label: "On the course: golfers on an early fairway, an open sky, and the group gathered by the country club sign" },
  "programs-course-2": { label: "Golf carts on a tree-lined path and fairways rolling between forested hills" },
  "programs-course-3": { label: "A hole marker on the Oak course, a pond with a fountain, a striped fairway and a yellow pin flag" },
  "programs-room-1": { label: "In the clubhouse: tournament staff and players together, and award winners on the sponsors' stage" },
  "programs-room-2": { label: "A busy clubhouse dining hall, and players posing together in matching team shirts" },
  "locations-plaza": { label: "Seoul: colleagues in front of glass towers and big screens on a city plaza at dusk" },
  "locations-towers": { label: "Seoul: glass office towers under a blue sky, and a university banner inside a campus building" },
  "locations-streets": { label: "Seoul streets: apartment towers along a wide avenue at dusk" },
};

const W = { w: 4000, h: 1868 }; // the phone camera's wide frame
const T = { w: 1868, h: 4000 }; // the same, held upright

function ccg(n: string): string {
  return `CCG/IMG-20261202-WA${n}.jpg`;
}
function cs(n: string): string {
  return `C-Suite/IMG-20261202-WA${n}.jpg`;
}
function f(x: number, y: number, w: number, h: number): Focal {
  return { x, y, w, h };
}

export const EVENT_FRAMES: readonly EventFrame[] = [
  // Home
  { id: "c0033", set: "ccg", source: ccg("0033"), width: W.w, height: W.h, focal: f(0.02, 0.28, 0.95, 0.45), kind: "run", page: "/", section: "vision", run: "home-vision" },
  { id: "c0035", set: "ccg", source: ccg("0035"), width: W.w, height: W.h, focal: f(0.02, 0.28, 0.95, 0.45), kind: "run", page: "/", section: "vision", run: "home-vision" },
  { id: "c0015", set: "ccg", source: ccg("0015"), width: T.w, height: T.h, focal: f(0.35, 0.18, 0.5, 0.4), kind: "panel", page: "/", section: "welcome", alt: "CK Song seated in a lounge chair, mid-conversation, gesturing with one hand" },
  { id: "c0051", set: "ccg", source: ccg("0051"), width: W.w, height: W.h, focal: f(0.3, 0.3, 0.4, 0.4), kind: "run", page: "/", section: "why", run: "home-why" },
  { id: "c0053", set: "ccg", source: ccg("0053"), width: W.w, height: W.h, focal: f(0.35, 0.3, 0.35, 0.4), kind: "run", page: "/", section: "why", run: "home-why" },
  { id: "c0007", set: "ccg", source: ccg("0007"), width: W.w, height: W.h, focal: f(0.05, 0.3, 0.75, 0.35), kind: "inset", page: "/", section: "programs:leadership-advisory", alt: "A small working session around a long wooden table, notes and phones out" },
  { id: "c0002", set: "ccg", source: ccg("0002"), width: W.w, height: W.h, focal: f(0.05, 0.3, 0.9, 0.45), kind: "inset", page: "/", section: "programs:group-coaching", alt: "A large group gathered behind a banner reading “CCG & GT: Growing Together with CK Song”" },
  { id: "c0021", set: "ccg", source: ccg("0021"), width: W.w, height: W.h, focal: f(0, 0.2, 1, 0.45), kind: "inset", page: "/", section: "programs:premium-coaching", alt: "Participants at a Power Talk 2.0 session, seated along a table with laptops and coffee" },
  { id: "s0139", set: "csuite", source: cs("0139"), width: W.w, height: W.h, focal: f(0.2, 0.45, 0.6, 0.2), kind: "inset", page: "/", section: "programs:c-suite", alt: "A line of golfers posing together on a fairway, wooded hills behind" },
  { id: "s0161", set: "csuite", source: cs("0161"), width: T.w, height: T.h, focal: f(0, 0.1, 1, 0.6), kind: "inset", page: "/", section: "programs:k-nity", alt: "A broad, tree-lined avenue in Seoul under a clear sky" },
  { id: "c0045", set: "ccg", source: ccg("0045"), width: W.w, height: W.h, focal: f(0.35, 0.5, 0.18, 0.35), kind: "run", page: "/", section: "benefits", run: "home-benefits" },
  { id: "c0048", set: "ccg", source: ccg("0048"), width: W.w, height: W.h, focal: f(0.65, 0.5, 0.18, 0.4), kind: "run", page: "/", section: "benefits", run: "home-benefits" },
  { id: "c0038", set: "ccg", source: ccg("0038"), width: W.w, height: W.h, focal: f(0.6, 0.35, 0.3, 0.45), kind: "panel", page: "/", section: "testimonials:lead", alt: "A speaker with a microphone presenting in front of a slide titled “Miracle of $1”" },
  { id: "c0057", set: "ccg", source: ccg("0057"), width: W.w, height: W.h, focal: f(0.3, 0.3, 0.4, 0.4), kind: "run", page: "/", section: "testimonials:rows", run: "home-room" },
  { id: "c0065", set: "ccg", source: ccg("0065"), width: W.w, height: W.h, focal: f(0.1, 0.3, 0.75, 0.35), kind: "run", page: "/", section: "testimonials:rows", run: "home-room" },
  { id: "c0081", set: "ccg", source: ccg("0081"), width: W.w, height: W.h, focal: f(0.1, 0.3, 0.8, 0.3), kind: "run", page: "/", section: "testimonials:rows", run: "home-room" },
  { id: "c0070", set: "ccg", source: ccg("0070"), width: W.w, height: W.h, focal: f(0.02, 0.3, 0.9, 0.25), kind: "run", page: "/", section: "testimonials:rows", run: "home-room" },
  { id: "c0078", set: "ccg", source: ccg("0078"), width: W.w, height: W.h, focal: f(0.05, 0.25, 0.9, 0.2), kind: "band", page: "/", section: "close", alt: "A group gathered on a city street at night, several giving a thumbs up" },

  // /why
  { id: "c0040", set: "ccg", source: ccg("0040"), width: W.w, height: W.h, focal: f(0.25, 0.4, 0.5, 0.35), kind: "run", page: "/why", section: "rooms", run: "why-rooms" },
  { id: "c0042", set: "ccg", source: ccg("0042"), width: W.w, height: W.h, focal: f(0.3, 0.4, 0.5, 0.35), kind: "run", page: "/why", section: "rooms", run: "why-rooms" },
  { id: "c0058", set: "ccg", source: ccg("0058"), width: W.w, height: W.h, focal: f(0.3, 0.3, 0.45, 0.4), kind: "run", page: "/why", section: "rooms", run: "why-rooms" },
  { id: "c0059", set: "ccg", source: ccg("0059"), width: 1280, height: 597, focal: f(0.3, 0.3, 0.45, 0.4), kind: "inset", page: "/why", section: "insets", alt: "Participants at desks facing a screen that reads “Power Talk 2.0 Leadership Building”" },
  { id: "c0054", set: "ccg", source: ccg("0054"), width: 1280, height: 597, focal: f(0.35, 0.3, 0.35, 0.4), kind: "inset", page: "/why", section: "insets", alt: "A large seminar room from the back, every seat facing the presentation screen" },

  // /philosophy
  { id: "c0010", set: "ccg", source: ccg("0010"), width: W.w, height: W.h, focal: f(0.15, 0.25, 0.75, 0.35), kind: "band", page: "/philosophy", section: "vision", alt: "A team standing together, arms folded, in front of a wall bearing a large letter G" },
  { id: "c0018", set: "ccg", source: ccg("0018"), width: W.w, height: W.h, focal: f(0.3, 0.25, 0.6, 0.45), kind: "band", page: "/philosophy", section: "mission", alt: "A group posing together behind a long table in a wood-panelled room" },
  { id: "c0023", set: "ccg", source: ccg("0023"), width: T.w, height: T.h, focal: f(0.05, 0.42, 0.9, 0.2), kind: "run", page: "/philosophy", section: "values", run: "philosophy-values" },
  { id: "c0029", set: "ccg", source: ccg("0029"), width: T.w, height: T.h, focal: f(0.05, 0.42, 0.9, 0.2), kind: "run", page: "/philosophy", section: "values", run: "philosophy-values" },
  { id: "c0031", set: "ccg", source: ccg("0031"), width: T.w, height: T.h, focal: f(0.05, 0.38, 0.9, 0.2), kind: "run", page: "/philosophy", section: "values", run: "philosophy-values" },
  { id: "c0063", set: "ccg", source: ccg("0063"), width: T.w, height: T.h, focal: f(0, 0.35, 1, 0.15), kind: "panel", page: "/philosophy", section: "purpose", alt: "A dinner party around a white table in a red room under a chandelier" },

  // /coach (the existing portrait is untouched; these three join it)
  { id: "c0004", set: "ccg", source: ccg("0004"), width: T.w, height: T.h, focal: f(0.45, 0.33, 0.35, 0.2), kind: "panel", page: "/coach", section: "frames", alt: "A speaker standing at the head of a long table during a working session, laptops and coffee in front of the group" },
  { id: "c0027", set: "ccg", source: ccg("0027"), width: W.w, height: W.h, focal: f(0.25, 0.2, 0.55, 0.35), kind: "band", page: "/coach", section: "frames", alt: "A small team working through laptops at a conference table" },
  { id: "c0061", set: "ccg", source: ccg("0061"), width: T.w, height: T.h, focal: f(0.3, 0.4, 0.35, 0.2), kind: "panel", page: "/coach", section: "frames", alt: "Two presenters at the front of a seminar room beneath a screen reading “Power Talk 2.0 Leadership Building”" },

  // /programs
  { id: "c0073", set: "ccg", source: ccg("0073"), width: T.w, height: T.h, focal: f(0.1, 0.5, 0.85, 0.12), kind: "panel", page: "/programs", section: "group-panels", alt: "A group of men in suits standing together in a marble lobby lined with flower stands" },
  { id: "c0025", set: "ccg", source: ccg("0025"), width: T.w, height: T.h, focal: f(0.2, 0.38, 0.5, 0.12), kind: "panel", page: "/programs", section: "group-panels", alt: "Four colleagues standing together on a city pavement outside a row of shops" },
  { id: "s0105", set: "csuite", source: cs("0105"), width: 1080, height: 1438, focal: f(0.15, 0.55, 0.4, 0.2), kind: "run", page: "/programs", section: "course", run: "programs-course-1" },
  { id: "s0106", set: "csuite", source: cs("0106"), width: 1080, height: 1434, focal: f(0, 0.1, 1, 0.8), kind: "run", page: "/programs", section: "course", run: "programs-course-1" },
  { id: "s0107", set: "csuite", source: cs("0107"), width: 1079, height: 1428, focal: f(0.1, 0.6, 0.8, 0.2), kind: "run", page: "/programs", section: "course", run: "programs-course-1" },
  { id: "s0109", set: "csuite", source: cs("0109"), width: 1079, height: 1434, focal: f(0.1, 0.5, 0.8, 0.15), kind: "run", page: "/programs", section: "course", run: "programs-course-1" },
  // A loud multicolour venue sign: an inset until the owner decides (proposal, open question 5).
  { id: "s0112", set: "csuite", source: cs("0112"), width: 4160, height: 2773, focal: f(0.05, 0.35, 0.9, 0.35), kind: "inset", page: "/programs", section: "course", alt: "Golfers gathered behind a large, colourful golf-day sign at a country club, palm trees behind" },
  { id: "s0141", set: "csuite", source: cs("0141"), width: T.w, height: T.h, focal: f(0, 0.4, 0.7, 0.45), kind: "run", page: "/programs", section: "course", run: "programs-course-2" },
  { id: "s0143", set: "csuite", source: cs("0143"), width: T.w, height: T.h, focal: f(0, 0.45, 0.8, 0.35), kind: "run", page: "/programs", section: "course", run: "programs-course-2" },
  { id: "s0145", set: "csuite", source: cs("0145"), width: T.w, height: T.h, focal: f(0, 0.25, 1, 0.5), kind: "run", page: "/programs", section: "course", run: "programs-course-2" },
  { id: "s0147", set: "csuite", source: cs("0147"), width: T.w, height: T.h, focal: f(0, 0.4, 1, 0.5), kind: "run", page: "/programs", section: "course", run: "programs-course-2" },
  { id: "s0149", set: "csuite", source: cs("0149"), width: T.w, height: T.h, focal: f(0.2, 0.3, 0.5, 0.45), kind: "run", page: "/programs", section: "course", run: "programs-course-3" },
  { id: "s0151", set: "csuite", source: cs("0151"), width: W.w, height: W.h, focal: f(0, 0.15, 1, 0.75), kind: "run", page: "/programs", section: "course", run: "programs-course-3" },
  { id: "s0153", set: "csuite", source: cs("0153"), width: W.w, height: W.h, focal: f(0, 0.1, 1, 0.8), kind: "run", page: "/programs", section: "course", run: "programs-course-3" },
  { id: "s0155", set: "csuite", source: cs("0155"), width: T.w, height: T.h, focal: f(0.3, 0.1, 0.5, 0.85), kind: "run", page: "/programs", section: "course", run: "programs-course-3" },
  { id: "s0114", set: "csuite", source: cs("0114"), width: 1079, height: 1434, focal: f(0, 0.35, 1, 0.3), kind: "run", page: "/programs", section: "room", run: "programs-room-1" },
  { id: "s0115", set: "csuite", source: cs("0115"), width: 1079, height: 1434, focal: f(0.15, 0.5, 0.75, 0.15), kind: "run", page: "/programs", section: "room", run: "programs-room-1" },
  { id: "s0125", set: "csuite", source: cs("0125"), width: 4000, height: 3000, focal: f(0.2, 0.4, 0.7, 0.25), kind: "run", page: "/programs", section: "room", run: "programs-room-1" },
  { id: "s0127", set: "csuite", source: cs("0127"), width: 4000, height: 3000, focal: f(0, 0.3, 1, 0.3), kind: "run", page: "/programs", section: "room", run: "programs-room-2" },
  { id: "s0129", set: "csuite", source: cs("0129"), width: 4000, height: 3000, focal: f(0.2, 0.2, 0.65, 0.2), kind: "run", page: "/programs", section: "room", run: "programs-room-2" },
  { id: "s0131", set: "csuite", source: cs("0131"), width: 3000, height: 4000, focal: f(0.05, 0.33, 0.7, 0.15), kind: "run", page: "/programs", section: "room", run: "programs-room-2" },

  // Program detail pages
  { id: "c0086", set: "ccg", source: ccg("0086"), width: 1600, height: 1200, focal: f(0.2, 0.38, 0.65, 0.25), kind: "band", page: "/programs/leadership-advisory", section: "frames", alt: "A working lunch around an oval table in a bright private dining room" },
  { id: "c0094", set: "ccg", source: ccg("0094"), width: 1280, height: 960, focal: f(0.15, 0.3, 0.8, 0.35), kind: "inset", page: "/programs/leadership-advisory", section: "frames", alt: "Four colleagues sharing a meal at a restaurant booth, smiling at the camera" },
  { id: "s0168", set: "csuite", source: cs("0168"), width: W.w, height: W.h, focal: f(0.2, 0.25, 0.65, 0.3), kind: "band", page: "/programs/leadership-advisory", section: "frames", alt: "Colleagues seated at a café table in a sunlit room with large windows" },
  { id: "c0096", set: "ccg", source: ccg("0096"), width: 1280, height: 960, focal: f(0, 0.05, 1, 0.65), kind: "inset", page: "/programs/group-coaching", section: "frames", alt: "A group taking a cheerful selfie on a city street in winter coats" },
  { id: "c0076", set: "ccg", source: ccg("0076"), width: 1600, height: 1168, focal: f(0.02, 0.2, 0.96, 0.3), kind: "band", page: "/programs/group-coaching", section: "frames", alt: "A group posing on a city street at night, several giving a thumbs up" },
  { id: "c0068", set: "ccg", source: ccg("0068"), width: T.w, height: T.h, focal: f(0, 0.45, 1, 0.2), kind: "panel", page: "/programs/premium-coaching", section: "frames", alt: "A small group at a restaurant table beside tall windows overlooking the water" },
  { id: "c0012", set: "ccg", source: ccg("0012"), width: T.w, height: T.h, focal: f(0.2, 0.28, 0.5, 0.15), kind: "panel", page: "/programs/premium-coaching", section: "frames", alt: "Two colleagues standing side by side in front of a wall bearing a large letter G" },
  { id: "s0176", set: "csuite", source: cs("0176"), width: W.w, height: W.h, focal: f(0.1, 0.2, 0.8, 0.3), kind: "band", page: "/programs/premium-coaching", section: "frames", alt: "A working session around a table, a laptop open and notes spread out" },

  // /team
  { id: "c0075", set: "ccg", source: ccg("0075"), width: 3000, height: 4000, focal: f(0.15, 0.47, 0.7, 0.22), kind: "panel", page: "/team", section: "frames", alt: "A team posing together around a round dining table in a pale, decorated room" },
  // A ceremony in traditional dress, off-theme: an inset until the owner decides (open question 5).
  { id: "c0071", set: "ccg", source: ccg("0071"), width: 1600, height: 1248, focal: f(0.05, 0.15, 0.9, 0.3), kind: "inset", page: "/team", section: "frames", alt: "Guests in traditional Korean dress standing together at a celebration" },
  { id: "s0118", set: "csuite", source: cs("0118"), width: 4160, height: 3120, focal: f(0, 0.12, 1, 0.4), kind: "band", page: "/team", section: "frames", alt: "A long banquet table, guests applauding a speaker" },
  { id: "s0119", set: "csuite", source: cs("0119"), width: 1040, height: 780, focal: f(0, 0.12, 1, 0.4), kind: "inset", page: "/team", section: "frames", alt: "Guests along a banquet table, applauding" },
  { id: "s0121", set: "csuite", source: cs("0121"), width: 4032, height: 3024, focal: f(0.2, 0.25, 0.65, 0.2), kind: "band", page: "/team", section: "frames", alt: "Three guests seated together on a leather sofa, laughing" },

  // /locations (Seoul side; no Jakarta photograph was supplied)
  { id: "s0101", set: "csuite", source: cs("0101"), width: 1078, height: 1532, focal: f(0.2, 0.55, 0.55, 0.15), kind: "run", page: "/locations", section: "seoul", run: "locations-plaza" },
  { id: "s0102", set: "csuite", source: cs("0102"), width: 1024, height: 1600, focal: f(0.2, 0.55, 0.55, 0.15), kind: "run", page: "/locations", section: "seoul", run: "locations-plaza" },
  { id: "s0103", set: "csuite", source: cs("0103"), width: 1080, height: 1407, focal: f(0.1, 0.05, 0.7, 0.7), kind: "run", page: "/locations", section: "seoul", run: "locations-plaza" },
  { id: "s0104", set: "csuite", source: cs("0104"), width: 1080, height: 1434, focal: f(0, 0.2, 1, 0.6), kind: "run", page: "/locations", section: "seoul", run: "locations-plaza" },
  { id: "s0157", set: "csuite", source: cs("0157"), width: T.w, height: T.h, focal: f(0, 0, 1, 0.9), kind: "run", page: "/locations", section: "seoul", run: "locations-towers" },
  { id: "s0159", set: "csuite", source: cs("0159"), width: T.w, height: T.h, focal: f(0, 0, 1, 0.8), kind: "run", page: "/locations", section: "seoul", run: "locations-towers" },
  { id: "s0164", set: "csuite", source: cs("0164"), width: T.w, height: T.h, focal: f(0.3, 0.25, 0.45, 0.25), kind: "run", page: "/locations", section: "seoul", run: "locations-towers" },
  { id: "s0170", set: "csuite", source: cs("0170"), width: T.w, height: T.h, focal: f(0, 0.2, 1, 0.6), kind: "run", page: "/locations", section: "seoul", run: "locations-streets" },
  { id: "s0172", set: "csuite", source: cs("0172"), width: T.w, height: T.h, focal: f(0, 0.25, 1, 0.6), kind: "run", page: "/locations", section: "seoul", run: "locations-streets" },
  { id: "s0162", set: "csuite", source: cs("0162"), width: 1600, height: 1567, focal: f(0.05, 0.05, 0.9, 0.85), kind: "panel", page: "/locations", section: "seoul", alt: "The angular stone gate of a university campus against a blue sky" },
  { id: "s0166", set: "csuite", source: cs("0166"), width: W.w, height: W.h, focal: f(0, 0.2, 1, 0.4), kind: "band", page: "/locations", section: "seoul", alt: "Students queuing along a campus walkway beside sculpted pine trees" },
  { id: "s0174", set: "csuite", source: cs("0174"), width: W.w, height: W.h, focal: f(0.05, 0.35, 0.85, 0.15), kind: "band", page: "/locations", section: "seoul", alt: "A group standing together on a tree-lined Seoul pavement" },

  // /contact (beside the address column, never behind the form)
  { id: "s0110", set: "csuite", source: cs("0110"), width: 1079, height: 732, focal: f(0.05, 0.1, 0.9, 0.5), kind: "inset", page: "/contact", section: "address", alt: "Guests around a lunch table, several in golf polos, smiling at the camera" },
  { id: "s0113", set: "csuite", source: cs("0113"), width: 1080, height: 806, focal: f(0.15, 0.3, 0.8, 0.3), kind: "inset", page: "/contact", section: "address", alt: "Dinner on a terrace overlooking city lights at dusk" },
  { id: "s0116", set: "csuite", source: cs("0116"), width: 1600, height: 1200, focal: f(0.05, 0.3, 0.9, 0.3), kind: "inset", page: "/contact", section: "address", alt: "A long lunch in a clubhouse dining room hung with colourful paintings" },
  { id: "s0117", set: "csuite", source: cs("0117"), width: 1600, height: 1349, focal: f(0.05, 0.28, 0.85, 0.25), kind: "inset", page: "/contact", section: "address", alt: "Three guests at a clubhouse table, one holding a camera" },

  // The shared enquiry band's pool
  { id: "s0123", set: "csuite", source: cs("0123"), width: 3000, height: 4000, focal: f(0, 0.3, 1, 0.35), kind: "panel", page: "enquire-band", section: "pool", alt: "Golfers relaxing at a clubhouse terrace table, raising their drinks" },
  { id: "s0134", set: "csuite", source: cs("0134"), width: W.w, height: W.h, focal: f(0, 0.2, 1, 0.6), kind: "band", page: "enquire-band", section: "pool", alt: "A long, lively table of golfers in a clubhouse looking out over the greens" },
  { id: "s0137", set: "csuite", source: cs("0137"), width: W.w, height: W.h, focal: f(0, 0.2, 1, 0.6), kind: "band", page: "enquire-band", section: "pool", alt: "Golfers talking over lunch at a long clubhouse table" },
];

export const PORTRAITS: readonly PortraitPhoto[] = [
  // The existing /coach portrait. The newly supplied PEOPLE/CK SONG.jpeg was reviewed and rejected.
  { id: "p-ck-song", kind: "portrait", person: "CK Song", source: "/brand/ck-song.jpg", publishedPath: "/brand/ck-song.jpg", width: 604, height: 688, focal: f(0.3, 0.12, 0.35, 0.3), alt: "CK Song speaking on stage, microphone in hand" },
  { id: "p-erry", kind: "portrait", person: "Erry Sunarli", source: "PEOPLE/ERRY.jpg", width: 746, height: 1600, focal: f(0.3, 0.33, 0.45, 0.18), alt: "Erry Sunarli seated in a leather chair beside a window at night" },
  // Used as supplied, a second person at its left edge; cropped to Sandi by focal. To be replaced.
  { id: "p-sandi", kind: "portrait", person: "Sandi Benedicta", source: "PEOPLE/SANDI.jpg", width: 468, height: 936, focal: f(0.35, 0.03, 0.45, 0.2), alt: "Sandi Benedicta smiling, in a black jacket", replaceable: true },
  { id: "p-oh", kind: "portrait", person: "JS OH", source: "PEOPLE/OH.jpg", width: 960, height: 1280, focal: f(0.3, 0.17, 0.35, 0.22), alt: "JS OH in a navy overcoat and scarf" },
  { id: "p-draven", kind: "portrait", person: "Draven Chen", source: "PEOPLE/Draven.jpg", width: 1200, height: 1600, focal: f(0.4, 0.17, 0.25, 0.15), alt: "Draven Chen standing on a city plaza beneath glass towers" },
];

/** Supplied files that are deliberately not published, with the reason. */
export const NOT_PUBLISHED: Readonly<Record<string, string>> = {
  "PEOPLE/CK SONG.jpeg": "Rejected by the owner on 2 Dec 2026: a bright wall and cluttered foreground that do not fall into the black ground; /brand/ck-song.jpg is used instead.",
};

export const LOGOS: readonly LogoPhoto[] = [
  { id: "l-c-suite", kind: "logo", source: "C-Suite Coaching & Golf.png", width: 1491, height: 383, focal: f(0, 0, 1, 1), alt: "C-Suite Business Coaching & Golf" },
  { id: "l-k-nity", kind: "logo", source: "Neon Gradient K-nity Logo.png", width: 2153, height: 692, focal: f(0, 0, 1, 1), alt: "K-nity" },
];

export const PHOTOS: readonly Photo[] = [...EVENT_FRAMES, ...PORTRAITS, ...LOGOS];

/**
 * Placements that carry type over the photograph, and the type's size class (WCAG "large" is 24px,
 * or 18.66px bold). lib/framing.ts darkens these frames enough for AA under the navy scrim, and
 * tests/unit/framing-contrast.test.ts checks every one.
 */
export const TEXT_OVER: Readonly<Record<string, "body" | "large">> = {
  // Home's close: "Get in touch" over the night group.
  c0078: "large",
  // The enquiry band that closes every inner page: "Get in touch" over the clubhouse frame.
  s0123: "large",
  s0134: "large",
  s0137: "large",
};

/** The most frames any one page may show, the enquiry band's frame included. */
export const PAGE_FRAME_CAP = 24;

const WIDE_RATIO = 1.3;
const WIDE_WIDTHS = [640, 1280, 1920] as const;
const TALL_WIDTHS = [480, 960] as const;

/**
 * The widths a photo is published at. Never wider than the source: when the source is narrower
 * than the largest standard width, the source width itself becomes the top width.
 */
export function publishedWidths(photo: Photo): number[] {
  if (photo.kind === "portrait" && photo.publishedPath) return [photo.width];
  if (photo.kind === "logo") return [Math.min(320, photo.width), Math.min(640, photo.width)].filter((w, i, a) => a.indexOf(w) === i);
  const standard: readonly number[] = photo.kind !== "portrait" && photo.width / photo.height >= WIDE_RATIO ? WIDE_WIDTHS : TALL_WIDTHS;
  const fits = standard.filter((w) => w <= photo.width);
  return fits.length === standard.length ? [...fits] : [...fits, photo.width];
}

/**
 * Root-relative path of one published width. Callers pass it through assetUrl() so the GitHub
 * Pages copy gets its base path.
 */
export function photoPath(photo: Photo, width: number): string {
  if (photo.kind === "portrait" && photo.publishedPath) return photo.publishedPath;
  return `/${photo.kind === "logo" ? "partners" : "photos"}/${photo.id}-${width}.webp`;
}

export type Measures = {
  /** Mean relative luminance of the four 6% edge strips, 0 to 1. */
  edgeLuma: number;
  edges: { top: number; right: number; bottom: number; left: number };
  /** 95th-percentile relative luminance of the whole frame, 0 to 1. */
  p95Luma: number;
};

type MeasuresFile = Record<string, Partial<Measures> & { source: { width: number; height: number }; widths: number[] }>;
const MEASURED = MEASURES_JSON as MeasuresFile;

/** The pipeline's measurements for a photo; null for files it does not build (CK Song's portrait). */
export function measuresOf(photo: Photo): Measures | null {
  const m = MEASURED[photo.id];
  if (!m || m.edgeLuma === undefined || m.p95Luma === undefined || !m.edges) return null;
  return { edgeLuma: m.edgeLuma, edges: m.edges, p95Luma: m.p95Luma };
}

/** What the pipeline recorded for a photo: its source size and the widths it wrote. */
export function builtOf(id: string): { source: { width: number; height: number }; widths: number[] } | null {
  const m = MEASURED[id];
  return m ? { source: m.source, widths: m.widths } : null;
}

export function photoById(id: string): Photo {
  const photo = PHOTOS.find((p) => p.id === id);
  if (!photo) throw new Error(`Unknown photo "${id}"`);
  return photo;
}

/** Event frames the ledger gives a page, optionally one section of it, in ledger order. */
export function framesFor(page: PhotoPage, section?: string): EventFrame[] {
  return EVENT_FRAMES.filter((p) => p.page === page && (section === undefined || p.section === section));
}

/** Members of one run, in order. */
export function runMembers(run: string): RunFrame[] {
  return EVENT_FRAMES.filter((p): p is RunFrame => p.kind === "run" && p.run === run);
}
