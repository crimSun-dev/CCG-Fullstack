// Close-ups cut from the supplied event photographs, for the living photo fields
// (components/LivingPhotos.tsx). They are details of frames the ledger already knows, so they are not
// event frames themselves and do not count against a page's frame cap. Which photographs each section
// has is the owner's brief (photo-brief.json; tests/unit/photo-brief.test.ts holds the two together).
// Crops live in closeup-crops.json ([centre x, centre y, height as a share of the short side,
// width / height]), which scripts/build-photos.py --only closeups reads too.

import CROPS from "./closeup-crops.json" with { type: "json" };
import BRIEF from "./photo-brief.json" with { type: "json" };
import REVISIONS from "./photo-revisions.json" with { type: "json" };
import { EVENT_FRAMES, photoPath, publishedWidths, revised } from "./photos";

export type CloseupId = keyof typeof CROPS;

/** The frame a close-up is cut from: "c0045b" is a second crop of c0045. */
export const frameOfCloseup = (id: CloseupId): string => id.slice(0, 5);
const KEPT: readonly string[] = BRIEF.kept["why-forces"];

export const closeupRatio = (id: CloseupId): number => CROPS[id][3];
/** A close-up's crop in its photograph: centre x and y (shares), height as a share of the short side, width / height. */
export const closeupCrop = (id: CloseupId): [number, number, number, number] => CROPS[id] as [number, number, number, number];
export const closeupPath = (id: CloseupId, width: number): string => `/closeups/${revised(id, REVISIONS.closeups)}-${width}.webp`;

/**
 * The widths a close-up is published at. The fewer a section has, the larger they are drawn, so those
 * in the owner's brief are also published at up to 960px, never wider than the crop itself.
 */
export function closeupWidths(id: CloseupId): number[] {
  const frame = EVENT_FRAMES.find((f) => f.id === frameOfCloseup(id));
  if (!frame || KEPT.includes(id)) return [240, 480];
  const [, , share, ratio] = closeupCrop(id);
  const top = Math.min(960, frame.width, Math.floor(share * Math.min(frame.width, frame.height) * ratio));
  return top > 480 ? [240, 480, top] : [240, 480];
}

/** Below this, a photograph is too small to stand behind a whole wide section without going soft. A tall
 *  one would show only a narrow slice there, with the people behind the words, so it keeps to the side too. */
const SECTION_WIDTH = 1600;

/**
 * The whole photograph behind a close-up, when the ledger publishes it: the close-up opens into the
 * room it was cut from. A small or a tall one reaches only over the side of the section away from the words
 * (site.css, [data-reach="side"]).
 */
export function backdropOf(id: CloseupId): { id: string; paths: { width: number; path: string }[]; focus: string; ratio: number; reach: "section" | "side" } | null {
  const frame = EVENT_FRAMES.find((f) => f.id === frameOfCloseup(id));
  if (!frame) return null;
  const { x, y, w, h } = frame.focal;
  const widths = publishedWidths(frame);
  return {
    id: frame.id,
    paths: widths.map((width) => ({ width, path: photoPath(frame, width) })),
    focus: `${((x + w / 2) * 100).toFixed(0)}% ${((y + h / 2) * 100).toFixed(0)}%`,
    ratio: frame.width / frame.height,
    reach: Math.max(...widths) < SECTION_WIDTH || frame.width < frame.height ? "side" : "section",
  };
}

/**
 * Where a photo rests: centre x and y and width, in % of the field. `phone` is the narrow layout.
 * `row` places it instead in a band above (0) or below (1) the section's content, at x %: see `rows`.
 * `tall` is the most of the field's height it may take, in %, on a wide screen and on a phone.
 */
export type Spot = { id: CloseupId; at: [number, number, number]; phone: [number, number, number]; tall?: [number, number]; row?: [number, 0 | 1] };
/** `rows`: the spots' bands are used below 1200px (on wider screens their `at`). */
export type Field = { label: string; spots: Spot[]; rows?: "narrow" };

type Place = Pick<Spot, "at" | "phone" | "tall">;
type Ids = [CloseupId, ...CloseupId[]];

// The layouts by count. The fewer the photographs, the larger each one (owner, 4 Dec 2026).

/** Beside a page title, in half the page. */
const HEAD: Record<number, Place[]> = {
  1: [{ at: [50, 50, 90], phone: [50, 50, 96], tall: [94, 98] }],
  2: [
    { at: [50, 26, 96], phone: [50, 26, 98], tall: [53, 53] },
    { at: [58, 74, 84], phone: [58, 74, 84], tall: [51, 51] },
  ],
  4: [
    { at: [26, 25, 49], phone: [26, 25, 49], tall: [48, 48] },
    { at: [75, 28, 49], phone: [75, 27, 49], tall: [48, 48] },
    { at: [25, 76, 49], phone: [25, 76, 49], tall: [46, 46] },
    { at: [75, 78, 49], phone: [75, 77, 49], tall: [42, 42] },
  ],
};

/** Behind a whole section, with its words at the left (mirrored when they stand at the right). On a phone site.css places them above and below the words. */
const BEHIND: Record<number, Place[]> = {
  1: [{ at: [75, 50, 45], phone: [50, 0, 92], tall: [84, 92] }],
  2: [
    { at: [70, 27, 38], phone: [46, 0, 88], tall: [49, 92] },
    { at: [80, 74, 38], phone: [54, 100, 88], tall: [49, 92] },
  ],
};

/** The layouts by count, read-only: the two-photograph layout behind a section stays although no field
 * uses it after 16 Dec 2026, because a field's behaviour and layout follow its count, not a list of fields. */
export const LAYOUTS: Readonly<Record<"head" | "behind", Readonly<Record<number, readonly Place[]>>>> = { head: HEAD, behind: BEHIND };

function layout(table: Record<number, Place[]>, ids: Ids): Place[] {
  const places = table[ids.length];
  if (!places) throw new Error(`There is no layout for ${ids.length} photographs.`);
  return places;
}

const head = (label: string, ...ids: Ids): Field => ({ label, spots: layout(HEAD, ids).map((place, i) => ({ id: ids[i], ...place })) });

const behind = (label: string, words: "left" | "right", ...ids: Ids): Field => ({
  label,
  spots: layout(BEHIND, ids).map(({ at: [x, y, w], ...rest }, i) => ({ id: ids[i], at: [words === "left" ? x : 100 - x, y, w], ...rest })),
});

export const FIELDS = {
  /**
   * Home, "Our vision": one photograph, in the band below the line on the white field (owner, 7 Dec 2026:
   * the group photograph went, CK Song speaking stays). As a field of one it opens once and stays.
   */
  vision: {
    label: "CK Song speaking to a full room at Power Talk 2.0",
    spots: [{ id: "c0058", at: [66, 100, 58], phone: [50, 100, 92], tall: [92, 92] }],
  },
  // The Vision section of /philosophy has no field: the owner took its photographs away on 7 Dec 2026.
  // On /philosophy every other section has a field behind it, and no photograph appears twice.
  philosophy: head("CCG's guests together, at a lunch and at a formal banquet", "c0070", "s0118"),
  "philosophy-mission": behind("CK Song beside a slide that lists integrity, generosity, competence and fresh ideas", "right", "c0045b"),
  "philosophy-purpose": behind("CK Song at the head of a long table in a working session", "left", "c0004"),
  "philosophy-values": behind("A seminar room from the back, the speaker beside a slide reading “Money is Meaning”", "right", "c0040"),
  "philosophy-benefits": behind("CK Song speaking to a seminar room", "left", "c0038"),
  /** /why, "The forces on a CEO": either side of the ring on a wide screen, in bands above and below it on others. */
  "why-forces": {
    label: "Leaders and coaches at CCG sessions and dinners",
    rows: "narrow",
    spots: [
      { id: "s0176", at: [9, 25, 15], phone: [16, 0, 22], row: [16, 0] },
      { id: "c0094b", at: [9, 51, 13], phone: [50, 0, 22], row: [50, 0] },
      { id: "s0168", at: [9, 77, 15], phone: [84, 0, 22], row: [84, 0] },
      { id: "c0045", at: [91, 26, 13], phone: [16, 100, 22], row: [16, 1] },
      { id: "s0127", at: [91, 52, 15], phone: [44, 100, 22], row: [44, 1] },
      { id: "c0086", at: [91, 77, 13], phone: [72, 100, 22], row: [72, 1] },
    ],
  },
  "why-research": behind("CK Song speaking to a seminar room", "left", "c0042"),
  programs: head("CK Song speaking to a full seminar room", "c0051"),
  "leadership-advisory": head("A small working session around a table", "c0021"),
  "group-coaching": head("A seminar room of leaders facing the speaker", "c0053"),
  "premium-coaching": head("CK Song and a colleague, arms folded, before a wall bearing a large letter G", "c0012"),
  locations: head("The Prominence at dusk, home of the Jakarta head office, and the office: its corridor, its desks and CK Hall", "n0006", "n0002", "n0003", "n0004"),
  /** The owner's choice of 7 Dec 2026: the closing panel's photograph, on the one page without that panel. */
  contact: head("Four colleagues in dark business clothes standing together", "c0025"),
} satisfies Record<string, Field>;
export type FieldName = keyof typeof FIELDS;

/** How many photographs a field has: with one it opens once and stays (lib/living-field.ts). */
export const photosIn = (field: FieldName): number => FIELDS[field].spots.length;
