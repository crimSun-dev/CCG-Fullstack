// The photo registry: every published photograph, where it goes, and how it is described.
// Each of the 90 supplied event frames (40 CCG, 45 C-Suite, 4 supplied on 4 December 2026, 1 on 6 December) has one
// still place, or is published only to open from a living field (page "fields") or as C-Suite crops
// (page "views", c-suite-views.json; a frame with a C-Suite place may lend crops too), or is held back in
// photos-held-back.json with its reason; tests/unit/photo-ledger.test.ts checks it. The owner's brief
// for each section is photo-brief.json.
// Derivatives are built by hand with scripts/build-photos.py, never in `pnpm build`.

import MEASURES_JSON from "./photo-measures.json" with { type: "json" };
import HELD_BACK from "./photos-held-back.json" with { type: "json" };
import CROPS from "./portrait-crops.json" with { type: "json" };
import FRAME_CROPS from "./frame-crops.json" with { type: "json" };
import BRIEF from "./photo-brief.json" with { type: "json" };
import REVISIONS from "./photo-revisions.json" with { type: "json" };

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
  // The C-Suite section's pages: golf frames only, each standing alone with its own description.
  | "/c-suite"
  | "/c-suite/program"
  | "/c-suite/membership"
  | "/c-suite/sign-in"
  // The "Get in touch" panel that closes Home and every inner page but /contact: the same frame on all.
  | "enquire-band"
  // Nowhere still: the frame is published to open behind a section, from its close-up (closeups.ts).
  | "fields"
  // Nowhere whole: only crops of the frame are published, for slots on the C-Suite pages (c-suite-views.ts).
  | "views";

export type EventSet = "ccg" | "csuite" | "dec4" | "dec6" | "dec16";

/** Golf frames belong to the C-Suite section and never appear on a CCG page. */
export type Topic = "golf";

type Base = {
  id: string;
  /** Source file, relative to its supplied folder under Assets/ (or the public path for brand files). */
  source: string;
  /** Source pixel size, after EXIF orientation and the owner's crop (frame-crops.json). */
  width: number;
  height: number;
  focal: Focal;
};

/**
 * Home's testimonial slot: some frames wait for an approved testimonial, and one stands there until
 * then (owner, 3 Dec 2026). Frames without this are always shown.
 */
type Conditional = { shown?: "with-testimonials" | "until-testimonials"; topic?: Topic };

export type RunFrame = Base & Conditional & {
  set: EventSet;
  kind: "run";
  page: PhotoPage;
  section: string;
  /** Members of a run are atmosphere: the run carries the label and each image takes alt="". */
  run: string;
};

export type StandaloneFrame = Base & Conditional & {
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
  /** The head-and-shoulders crop published, in source pixels; width and height above are the crop's. */
  crop: { x: number; y: number; w: number; h: number };
};

export type LogoPhoto = Base & { kind: "logo"; alt: string };

export type Photo = EventFrame | PortraitPhoto | LogoPhoto;

/** One label per run: what a screen reader hears for the whole strip. */
export const RUNS: Record<string, { label: string }> = {
  "home-room": { label: "Leaders in the room: a speaker beneath a full screen, dinners in private rooms, and a group in a bright restaurant" },
};

const W = { w: 4000, h: 1868 }; // the phone camera's wide frame
const T = { w: 1868, h: 4000 }; // the same, held upright

function ccg(n: string): string {
  return `CCG/IMG-20261202-WA${n}.jpg`;
}
function cs(n: string): string {
  return `C-Suite/IMG-20261202-WA${n}.jpg`;
}
/** A file the owner supplied on 4 December that matches no earlier original. */
function supplied(id: string): string {
  for (const [folder, { photos }] of Object.entries(BRIEF.folders)) {
    const photo = photos.find((p) => p.frame === id);
    if (photo) return `Updated Format/CCG/${folder}/${photo.file}`;
  }
  throw new Error(`"${id}" is not in photo-brief.json`);
}
/** Frames the owner cropped: only what is inside the crop is ever published. */
const CROPPED = {
  c0070: { width: FRAME_CROPS.c0070.w, height: FRAME_CROPS.c0070.h },
  c0025: { width: FRAME_CROPS.c0025.w, height: FRAME_CROPS.c0025.h },
};
function f(x: number, y: number, w: number, h: number): Focal {
  return { x, y, w, h };
}

export const EVENT_FRAMES: readonly EventFrame[] = [
  // Home
  { id: "c0035", set: "ccg", source: ccg("0035"), width: W.w, height: W.h, focal: f(0.02, 0.28, 0.85, 0.55), kind: "band", page: "/", section: "benefits", alt: "The Power Talk 2.0 participants gathered beneath the event banner, giving a thumbs up" },
  { id: "c0051", set: "ccg", source: ccg("0051"), width: W.w, height: W.h, focal: f(0.3, 0.3, 0.4, 0.4), kind: "band", page: "/", section: "why", alt: "A full seminar room seen from the back, rows of leaders facing the speaker and the screen" },
  { id: "c0007", set: "ccg", source: ccg("0007"), width: W.w, height: W.h, focal: f(0.05, 0.3, 0.75, 0.35), kind: "inset", page: "/", section: "programs:leadership-advisory", alt: "A small working session around a long wooden table, notes and phones out" },
  { id: "c0002", set: "ccg", source: ccg("0002"), width: W.w, height: W.h, focal: f(0.05, 0.3, 0.9, 0.45), kind: "inset", page: "/", section: "programs:group-coaching", alt: "A large group gathered behind a banner reading “CCG & GT: Growing Together with CK Song”" },
  { id: "c0021", set: "ccg", source: ccg("0021"), width: W.w, height: W.h, focal: f(0, 0.2, 1, 0.45), kind: "inset", page: "/", section: "programs:premium-coaching", alt: "Participants at a Power Talk 2.0 session, seated along a table with laptops and coffee" },
  { id: "s0139", set: "csuite", topic: "golf", source: cs("0139"), width: W.w, height: W.h, focal: f(0.2, 0.45, 0.6, 0.2), kind: "inset", page: "/c-suite", section: "pillar:play", alt: "A line of golfers posing together on a fairway, wooded hills behind" },
  { id: "c0038", set: "ccg", source: ccg("0038"), width: W.w, height: W.h, focal: f(0.6, 0.35, 0.3, 0.45), kind: "panel", page: "/", section: "testimonials:lead", shown: "with-testimonials", alt: "A speaker with a microphone presenting in front of a slide titled “Miracle of $1”" },
  { id: "c0057", set: "ccg", source: ccg("0057"), width: W.w, height: W.h, focal: f(0.3, 0.3, 0.4, 0.4), kind: "run", page: "/", section: "testimonials:rows", shown: "with-testimonials", run: "home-room" },
  { id: "c0065", set: "ccg", source: ccg("0065"), width: W.w, height: W.h, focal: f(0.1, 0.3, 0.75, 0.35), kind: "run", page: "/", section: "testimonials:rows", shown: "with-testimonials", run: "home-room" },
  { id: "c0081", set: "ccg", source: ccg("0081"), width: W.w, height: W.h, focal: f(0.1, 0.3, 0.8, 0.3), kind: "run", page: "/", section: "testimonials:rows", shown: "with-testimonials", run: "home-room" },
  { id: "c0070", set: "ccg", source: ccg("0070"), ...CROPPED.c0070, focal: f(0.02, 0.42, 0.93, 0.3), kind: "run", page: "/", section: "testimonials:rows", shown: "with-testimonials", run: "home-room" },

  { id: "c0027", set: "ccg", source: ccg("0027"), width: W.w, height: W.h, focal: f(0.25, 0.2, 0.55, 0.35), kind: "band", page: "/", section: "room", shown: "until-testimonials", alt: "A small team working through laptops at a conference table" },

  // The C-Suite section
  { id: "s0105", set: "csuite", topic: "golf", source: cs("0105"), width: 1080, height: 1438, focal: f(0.15, 0.55, 0.4, 0.2), kind: "inset", page: "/c-suite/membership", section: "listing", alt: "Three golfers on a fairway at dusk, palm trees against the evening sky" },
  { id: "s0109", set: "csuite", topic: "golf", source: cs("0109"), width: 1079, height: 1434, focal: f(0.1, 0.5, 0.8, 0.15), kind: "inset", page: "/c-suite", section: "listing", alt: "A group of golfers smiling together on a fairway lined with palm trees" },
  { id: "s0147", set: "csuite", topic: "golf", source: cs("0147"), width: T.w, height: T.h, focal: f(0, 0.4, 1, 0.5), kind: "inset", page: "/c-suite/sign-in", section: "side", alt: "A fairway climbing between trees under a clear blue sky" },
  { id: "s0153", set: "csuite", topic: "golf", source: cs("0153"), width: W.w, height: W.h, focal: f(0, 0.1, 1, 0.8), kind: "inset", page: "/c-suite", section: "hero:beyond", alt: "A long striped fairway between pine trees, hills and a clubhouse in the distance" },
  // The owner's fairway of 6 December 2026, in place of the clubhouse group photograph (s0114, held back).
  // Supplied loose in Assets/Updated Format; scripts/build-photos.py names the same file (LATER_FRAMES).
  { id: "n0005", set: "dec6", topic: "golf", source: "Updated Format/WhatsApp Image 2026-12-06 at 11.55.07.jpeg", width: 1280, height: 960, focal: f(0.3, 0.5, 0.42, 0.16), kind: "inset", page: "/c-suite", section: "pillar:learn", alt: "A striped fairway and a long bunker below a terraced garden with two thatched gazebos, tall trees and a blue sky behind" },
  { id: "s0127", set: "csuite", topic: "golf", source: cs("0127"), width: 4000, height: 3000, focal: f(0, 0.3, 1, 0.3), kind: "inset", page: "/c-suite", section: "pillar:connect", alt: "Players around a lunch table in a busy clubhouse dining hall" },

  // Published only as views: crops cut for one slot each (c-suite-views.json)
  { id: "s0143", set: "csuite", topic: "golf", source: cs("0143"), width: T.w, height: T.h, focal: f(0, 0.45, 0.8, 0.35), kind: "inset", page: "views", section: "views", alt: "A golf cart loaded with bags on a tree-shaded path" },
  { id: "s0145", set: "csuite", topic: "golf", source: cs("0145"), width: T.w, height: T.h, focal: f(0, 0.25, 1, 0.5), kind: "inset", page: "views", section: "views", alt: "A sunlit fairway in a valley, a hotel among the hills beyond" },
  { id: "s0151", set: "csuite", topic: "golf", source: cs("0151"), width: W.w, height: W.h, focal: f(0, 0.15, 1, 0.75), kind: "inset", page: "views", section: "views", alt: "A pond with a fountain beside a striped fairway, wooded hills beyond" },
  { id: "s0155", set: "csuite", topic: "golf", source: cs("0155"), width: T.w, height: T.h, focal: f(0.2, 0.3, 0.6, 0.65), kind: "inset", page: "views", section: "views", alt: "The pin standing in the cup on a green, pines behind" },

  // The panel that closes Home and every inner page but /contact. Since 7 Dec 2026 it also opens in the
  // /contact field (closeups.ts), the one page without the panel.
  { id: "c0025", set: "ccg", source: ccg("0025"), ...CROPPED.c0025, focal: f(0.15, 0.03, 0.7, 0.3), kind: "panel", page: "enquire-band", section: "panel", alt: "Four colleagues in dark business clothes standing together outside a glass shopfront" },

  // Published only to open behind a section, from its living field (closeups.ts)
  { id: "c0004", set: "ccg", source: ccg("0004"), width: T.w, height: T.h, focal: f(0.45, 0.33, 0.35, 0.2), kind: "panel", page: "fields", section: "fields", alt: "A speaker standing at the head of a long table during a working session, laptops and coffee in front of the group" },
  { id: "c0012", set: "ccg", source: ccg("0012"), width: T.w, height: T.h, focal: f(0.2, 0.28, 0.5, 0.15), kind: "panel", page: "fields", section: "fields", alt: "Two colleagues standing side by side in front of a wall bearing a large letter G" },
  { id: "c0040", set: "ccg", source: ccg("0040"), width: W.w, height: W.h, focal: f(0.25, 0.4, 0.5, 0.35), kind: "band", page: "fields", section: "fields", alt: "A seminar room from the back, the speaker beside a slide reading “Money is Meaning”" },
  { id: "c0042", set: "ccg", source: ccg("0042"), width: W.w, height: W.h, focal: f(0.3, 0.4, 0.5, 0.35), kind: "band", page: "fields", section: "fields", alt: "A seminar room from the back, the speaker beside a slide reading “Timing beats speed”" },
  { id: "c0045", set: "ccg", source: ccg("0045"), width: W.w, height: W.h, focal: f(0.35, 0.5, 0.18, 0.35), kind: "inset", page: "fields", section: "fields", alt: "A speaker presenting beside a slide that lists integrity, generosity, competence and fresh ideas" },
  { id: "c0053", set: "ccg", source: ccg("0053"), width: W.w, height: W.h, focal: f(0.35, 0.3, 0.35, 0.4), kind: "inset", page: "fields", section: "fields", alt: "A large seminar room from the back, every seat facing the presentation screen" },
  { id: "c0058", set: "ccg", source: ccg("0058"), width: W.w, height: W.h, focal: f(0.3, 0.3, 0.45, 0.4), kind: "band", page: "fields", section: "fields", alt: "CK Song before a slide reading “Power Talk 2.0 Leadership Building”, the room seen from the back" },
  { id: "s0118", set: "csuite", source: cs("0118"), width: 4160, height: 3120, focal: f(0.2, 0.3, 0.75, 0.35), kind: "band", page: "fields", section: "fields", alt: "Guests in suits along a long dressed banquet table, applauding a speaker with a microphone" },
  { id: "s0168", set: "csuite", source: cs("0168"), width: W.w, height: W.h, focal: f(0.2, 0.25, 0.65, 0.3), kind: "band", page: "fields", section: "fields", alt: "Colleagues seated at a café table in a sunlit room with large windows" },
  { id: "s0176", set: "csuite", source: cs("0176"), width: W.w, height: W.h, focal: f(0.1, 0.2, 0.8, 0.3), kind: "band", page: "fields", section: "fields", alt: "A working session around a table, a laptop open and notes spread out" },
  { id: "n0002", set: "dec4", source: supplied("n0002"), width: 960, height: 1280, focal: f(0.05, 0.2, 0.85, 0.5), kind: "panel", page: "fields", section: "fields", alt: "An office corridor curving past a blue reception desk and a signposted wall" },
  { id: "n0003", set: "dec4", source: supplied("n0003"), width: 1280, height: 960, focal: f(0.05, 0.35, 0.9, 0.5), kind: "band", page: "fields", section: "fields", alt: "A bright open office with rows of desks under a lit ceiling" },
  { id: "n0004", set: "dec4", source: supplied("n0004"), width: 1280, height: 960, focal: f(0.05, 0.1, 0.9, 0.6), kind: "band", page: "fields", section: "fields", alt: "CK Hall: tiered seating with blue cushions against red walls" },
  // The Prominence, the tower that houses the Jakarta head office (owner, 16 Dec 2026): built from a GIF of 100
  // colours, blurred 0.6 px so its sky keeps no dither (photo-brief.json, `denoise`).
  { id: "n0006", set: "dec16", source: supplied("n0006"), width: 1519, height: 760, focal: f(0.27, 0.03, 0.2, 0.86), kind: "panel", page: "fields", section: "fields", alt: "The Prominence, the tower that houses CCG's Jakarta head office, its glass lit in blue at dusk" },
];

// Cropped so the five read as one team: heads at about the same size, eyes near the same line. The
// boxes live in portrait-crops.json, which scripts/build-photos.py reads too.
function portrait(id: keyof typeof CROPS, person: string, source: string, alt: string, replaceable?: true): PortraitPhoto {
  const crop = CROPS[id];
  return { id, kind: "portrait", person, source, crop, width: crop.w, height: crop.h, focal: f(0.15, 0.1, 0.7, 0.5), alt, ...(replaceable ? { replaceable } : {}) };
}

export const PORTRAITS: readonly PortraitPhoto[] = [
  // Cropped from the existing /coach portrait, whose own file and rendering are untouched.
  portrait("p-ck-song", "CK Song", "/brand/ck-song.jpg", "CK Song speaking on stage, microphone in hand"),
  portrait("p-erry", "Erry Sunarli", "PEOPLE/ERRY SUNARLI MANAGEMENT.jpeg", "Erry Sunarli smiling, in glasses, a dark suit and a striped tie"),
  // The owner's replacement of 23 December 2026, SANDI.jpeg; the earlier SANDI.jpg is held back.
  portrait("p-sandi", "Sandi Benedicta", "PEOPLE/SANDI.jpeg", "Sandi Benedicta speaking on stage in a black suit, microphone in hand"),
  portrait("p-oh", "JS OH", "PEOPLE/OH3.jpeg", "JS OH in a navy jacket and dark-framed glasses"),
  portrait("p-draven", "Draven Chen", "PEOPLE/Draven.jpg", "Draven Chen in sunglasses and a quilted jacket"),
];

/** Portraits on /coach, beside the person's own words (23 Dec 2026). CK Song's there is /brand/ck-song.jpg, outside this registry. */
export const COACH_PORTRAITS: readonly PortraitPhoto[] = [
  portrait("p-erry-coach", "Erry Sunarli", "PEOPLE/ERRY SUNARLI for COACH.jpeg", "Erry Sunarli smiling, hands folded, in a dark suit before a white portico"),
  // A wider crop of the team portrait's photograph, so that the three on /coach match in head size and frame (24 Dec 2026).
  portrait("p-sandi-coach", "Sandi Benedicta", "PEOPLE/SANDI.jpeg", "Sandi Benedicta speaking on stage in a black suit, microphone in one hand and a cue card in the other"),
];

/** Supplied files that are deliberately not published, with the reason. */
export const NOT_PUBLISHED: Readonly<Record<string, string>> = HELD_BACK;

export const LOGOS: readonly LogoPhoto[] = [
  { id: "l-c-suite", kind: "logo", source: "C-Suite Coaching & Golf.png", width: 1491, height: 383, focal: f(0, 0, 1, 1), alt: "C-Suite Business Coaching & Golf" },
  { id: "l-k-nity", kind: "logo", source: "Neon Gradient K-nity Logo.png", width: 2153, height: 692, focal: f(0, 0, 1, 1), alt: "K-nity" },
];

export const PHOTOS: readonly Photo[] = [...EVENT_FRAMES, ...PORTRAITS, ...COACH_PORTRAITS, ...LOGOS];

/**
 * Placements that carry type over the photograph, and the type's size class (WCAG "large" is 24px,
 * or 18.66px bold). lib/framing.ts darkens these frames enough for AA under the navy scrim, and
 * tests/unit/framing-contrast.test.ts checks every one.
 */
export const TEXT_OVER: Readonly<Record<string, "body" | "large">> = {
  // The closing panel: "Get in touch" over the four colleagues.
  c0025: "large",
};

/** The most frames any one page may show, the closing panel's frame included. */
export const PAGE_FRAME_CAP = 24;

const WIDE_RATIO = 1.3;
const WIDE_WIDTHS = [640, 1280, 1920] as const;
const TALL_WIDTHS = [480, 960] as const;
/** A tall frame that opens behind a whole section is also published this wide, and at its own width. */
const TALL_OPEN_WIDTH = 1440;
const TOP_WIDTH = 1920;
/** A portrait crop wider than the last of these is published at both; a smaller one at its own width. */
const PORTRAIT_WIDTHS = [640, 1088] as const;

/** The frames the owner's brief gives to living fields: they open behind a section. */
const OPENS = new Set(Object.values(BRIEF.folders).flatMap((f) => ("fields" in f ? f.photos.map((p) => p.frame) : [])));

/**
 * The widths a photo is published at. Never wider than the source: when the source is narrower
 * than the largest standard width, the source width itself becomes the top width. The same rule is
 * widths_for() in scripts/build-photos.py.
 */
export function publishedWidths(photo: Photo): number[] {
  if ("page" in photo && photo.page === "views") return [];
  if (photo.kind === "portrait") return photo.width > PORTRAIT_WIDTHS[1] ? [...PORTRAIT_WIDTHS] : [photo.width];
  if (photo.kind === "logo") return [Math.min(320, photo.width), Math.min(640, photo.width)].filter((w, i, a) => a.indexOf(w) === i);
  const tall = photo.width / photo.height < WIDE_RATIO;
  if (tall && OPENS.has(photo.id)) {
    const top = Math.min(photo.width, TOP_WIDTH);
    return [...[...TALL_WIDTHS, TALL_OPEN_WIDTH].filter((w) => w < top), top];
  }
  const standard: readonly number[] = tall ? TALL_WIDTHS : WIDE_WIDTHS;
  const fits = standard.filter((w) => w <= photo.width);
  return fits.length === standard.length || fits.at(-1) === photo.width ? [...fits] : [...fits, photo.width];
}

/** An id as its file names carry it: "c0070r2" once the picture has changed (photo-revisions.json). */
export const revised = (id: string, revisions: Readonly<Record<string, number>>): string => (revisions[id] ? `${id}r${revisions[id]}` : id);

/**
 * Root-relative path of one published width. Callers pass it through assetUrl() so the GitHub
 * Pages copy gets its base path.
 */
export function photoPath(photo: Photo, width: number): string {
  return `/${photo.kind === "logo" ? "partners" : "photos"}/${revised(photo.id, REVISIONS.photos)}-${width}.webp`;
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

/** The pipeline's measurements for a photo; null for logos. */
export function measuresOf(photo: Photo): Measures | null {
  return measuresById(photo.id);
}

/** The same by id, for a photo or for a view ("v-home-tee"). */
export function measuresById(id: string): Measures | null {
  const m = MEASURED[id];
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

/** The event frames a visitor sees on a page, given whether any testimonial is approved. */
export function framesShown(page: PhotoPage, hasTestimonials: boolean): EventFrame[] {
  const hidden = hasTestimonials ? "until-testimonials" : "with-testimonials";
  return framesFor(page).filter((p) => p.shown !== hidden);
}

/** The photograph in every closing panel (owner, 4 Dec 2026). */
export const CLOSING_FRAME: EventFrame = framesFor("enquire-band")[0];

/** Members of one run, in order. */
export function runMembers(run: string): RunFrame[] {
  return EVENT_FRAMES.filter((p): p is RunFrame => p.kind === "run" && p.run === run);
}
