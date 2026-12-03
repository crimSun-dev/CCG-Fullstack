// Close-ups of people, cut from the supplied event photographs, for the living photo fields
// (components/LivingPhotos.tsx). They are details of frames the ledger already knows, so they are not
// event frames themselves and do not count against a page's frame cap. Crops live in
// closeup-crops.json ([centre x, centre y, height as a share of the short side, width / height]),
// which scripts/build-photos.py --only closeups reads too.

import CROPS from "./closeup-crops.json" with { type: "json" };
import { EVENT_FRAMES, photoPath, publishedWidths } from "./photos";

export type CloseupId = keyof typeof CROPS;
export const CLOSEUP_WIDTHS = [240, 480] as const;

export const closeupRatio = (id: CloseupId): number => CROPS[id][3];
/** A close-up's crop in its photograph: centre x and y (shares), height as a share of the short side, width / height. */
export const closeupCrop = (id: CloseupId): [number, number, number, number] => CROPS[id] as [number, number, number, number];
export const closeupPath = (id: CloseupId, width: number): string => `/closeups/${id}-${width}.webp`;

/**
 * The whole photograph behind a close-up, when it is wide and large enough to stand behind a section:
 * the close-up opens into the room it was cut from.
 */
export function backdropOf(id: CloseupId): { id: string; paths: { width: number; path: string }[]; focus: string; ratio: number } | null {
  const frame = EVENT_FRAMES.find((f) => f.id === id.replace(/b$/, ""));
  if (!frame || frame.width < 1920 || frame.width / frame.height < 1.3) return null;
  const { x, y, w, h } = frame.focal;
  return {
    id: frame.id,
    paths: publishedWidths(frame).map((width) => ({ width, path: photoPath(frame, width) })),
    focus: `${((x + w / 2) * 100).toFixed(0)}% ${((y + h / 2) * 100).toFixed(0)}%`,
    ratio: frame.width / frame.height,
  };
}

/**
 * Where a photo rests: centre x and y and width, in % of the field. `phone` is the narrow layout.
 * `row` places it instead in a band above (0) or below (1) the section's content, at x %: see `rows`.
 */
export type Spot = { id: CloseupId; at: [number, number, number]; phone: [number, number, number]; row?: [number, 0 | 1] };
/** `rows`: the spots' bands are used always, or only below 1200px (on wider screens their `at`). */
export type Field = { label: string; spots: Spot[]; rows?: "always" | "narrow" };

const head = (label: string, ids: [CloseupId, CloseupId, CloseupId, CloseupId, CloseupId]): Field => {
  const at: Spot["at"][] = [[17, 34, 27], [47, 22, 25], [80, 36, 34], [34, 74, 33], [69, 80, 26]];
  const phone: Spot["at"][] = [[16, 32, 29], [48, 24, 27], [82, 34, 32], [32, 76, 33], [69, 78, 29]];
  return { label, spots: ids.map((id, i) => ({ id, at: at[i], phone: phone[i] })) };
};

/** Behind a whole section, with its words at the left or the right. */
const behind = (label: string, words: "left" | "right", ids: [CloseupId, CloseupId, CloseupId, CloseupId, CloseupId]): Field => {
  const at: Spot["at"][] = [[61, 23, 17], [85, 27, 22], [57, 80, 13], [76, 73, 19], [94, 76, 12]];
  const phone: Spot["at"][] = [[24, 13, 40], [75, 12, 41], [18, 86, 32], [51, 89, 30], [84, 85, 31]];
  const turn = ([x, y, w]: Spot["at"]): Spot["at"] => (words === "left" ? [x, y, w] : [100 - x, y, w]);
  return { label, spots: ids.map((id, i) => ({ id, at: turn(at[i]), phone: turn(phone[i]) })) };
};

/** A row above a section's content and a row below it, framing it (site.css sizes them to the band). */
const BANDS: Spot["row"][] = [[12, 0], [37, 0], [63, 0], [88, 0], [10, 1], [32, 1], [54, 1], [76, 1]];
const rows = (label: string, ids: CloseupId[]): Field => ({
  label,
  rows: "always",
  spots: ids.map((id, i) => ({ id, at: [BANDS[i]![0], BANDS[i]![1] * 100, 17], phone: [BANDS[i]![0], BANDS[i]![1] * 100, 23], row: BANDS[i] })),
});

export const FIELDS = {
  /** Home, "Our vision", around the line on the white field. */
  vision: {
    label: "Leaders, coaches and guests at CCG events in Seoul and Indonesia",
    spots: [
      { id: "c0065", at: [10, 14, 15], phone: [18, 7, 30] },
      { id: "c0012", at: [27, 15, 11], phone: [50, 9, 25] },
      { id: "s0121", at: [44, 12, 15], phone: [83, 6, 30] },
      { id: "c0081", at: [63, 15, 14], phone: [19, 21, 31] },
      { id: "c0010", at: [85, 16, 20], phone: [52, 23, 29] },
      { id: "c0018", at: [84, 45, 13], phone: [84, 20, 28] },
      { id: "s0110", at: [93, 63, 10], phone: [17, 78, 29] },
      { id: "c0096", at: [11, 87, 13], phone: [50, 80, 28] },
      { id: "s0116", at: [27, 86, 11], phone: [83, 77, 27] },
      { id: "s0174", at: [45, 88, 15], phone: [19, 92, 31] },
      { id: "c0070", at: [65, 84, 17], phone: [53, 94, 31] },
      { id: "c0025", at: [86, 80, 14], phone: [85, 91, 26] },
    ],
  },
  /** Home, "The job of a CEO": framing the words, the figures and the ring of pressures. */
  ceo: rows("Leaders and coaches at CCG sessions and dinners", ["s0176", "c0094b", "s0168", "c0045", "s0127", "c0086", "c0027", "c0081b"]),
  // On these two pages every section has a field behind it, and no close-up appears twice.
  philosophy: head("The CCG team and guests together", ["c0065", "c0012", "c0070", "c0081", "s0116b"]),
  "philosophy-vision": behind("The CCG team, arms folded, and guests at CCG events", "left", ["c0078", "c0010", "c0096", "s0174", "c0025"]),
  "philosophy-mission": behind("Colleagues laughing together at the table", "right", ["s0168", "c0018", "s0110", "c0081b", "s0123"]),
  "philosophy-purpose": behind("CK Song in conversation, and leaders working together", "left", ["s0121", "c0027", "c0094b", "s0176", "c0086"]),
  "philosophy-values": behind("CK Song speaking about values, and guests on the course", "right", ["c0065b", "c0045", "s0131", "s0127", "s0115"]),
  why: head("CK Song and leaders at work", ["c0007", "c0012", "c0027", "c0081b", "c0094"]),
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
  "why-research": behind("Leaders at coaching sessions", "left", ["c0078", "c0018", "c0025", "c0065b", "s0115"]),
  "why-coach": behind("CK Song and the leaders he works with", "right", ["c0081", "s0121", "c0096", "c0010", "s0131"]),
  programs: head("Leaders at coaching sessions and on the course", ["s0110", "c0012", "c0018", "s0168", "c0076"]),
  "leadership-advisory": head("Small working sessions", ["c0007", "c0065b", "c0027", "s0176", "s0121"]),
  "group-coaching": head("Groups of leaders together", ["c0081", "c0025", "c0010", "s0174", "c0078"]),
  "premium-coaching": head("CK Song in conversation with leaders", ["s0121", "c0045", "c0065b", "c0027", "c0081b"]),
  locations: head("Colleagues in Seoul and Indonesia", ["c0070", "c0096", "c0078", "s0139", "c0025"]),
  contact: head("Guests at CCG gatherings", ["c0065", "c0012", "c0081", "c0018", "c0081b"]),
} satisfies Record<string, Field>;
export type FieldName = keyof typeof FIELDS;
