// The C-Suite section's views: recorded crops of supplied golf frames, each cut for one slot
// (c-suite-views.json). A slot has its view's shape, so nothing is cropped again on the page and a
// landing point is always where it was recorded. Files are built by scripts/build-photos.py.

import REVISIONS from "./photo-revisions.json" with { type: "json" };
import VIEWS_JSON from "./c-suite-views.json" with { type: "json" };
import { EVENT_FRAMES, measuresById, revised, type PhotoPage } from "./photos";

export type ViewId = keyof typeof VIEWS_JSON.views;

export type View = {
  frame: string;
  box: { x: number; y: number; w: number; h: number };
  page: PhotoPage;
  section: string;
  alt: string;
  /** Where the golf shot lands, as shares of the view's width and height. Absent: it does not open that way. */
  land?: [number, number];
};

export const VIEWS = VIEWS_JSON.views as unknown as Readonly<Record<ViewId, View>>;
export const VIEW_IDS = Object.keys(VIEWS) as ViewId[];
/** Frames published as views and nowhere whole. */
export const VIEWS_ONLY: readonly string[] = VIEWS_JSON.only;

const WIDTHS = [640, 1280] as const;
const TOP_WIDTH = 1920;

/** The widths a view is published at, never wider than its box. The same rule is view_widths() in build-photos.py. */
export function viewWidths(id: ViewId): number[] {
  const top = Math.min(VIEWS[id].box.w, TOP_WIDTH);
  return [...WIDTHS.filter((w) => w < top), top];
}

export const viewPath = (id: ViewId, width: number): string => `/photos/v-${revised(id, REVISIONS.views)}-${width}.webp`;

export type Fades = { top: number; right: number; bottom: number; left: number };

/**
 * How far one side fades into the ground, in % of that side's dimension, from the mean relative
 * luminance of the 6% strip along it. Dark trees vanish into the green over a short fade; a bright sky
 * needs a long one, or it reads as a blurred rectangle.
 */
export const fadeFor = (luma: number): number => Math.round(14 + Math.min(1, luma / 0.35) * 20);

export function viewFades(id: ViewId): Fades {
  const m = measuresById(`v-${id}`);
  if (!m) throw new Error(`The view "${id}" has not been built`);
  const { top, right, bottom, left } = m.edges;
  return { top: fadeFor(top), right: fadeFor(right), bottom: fadeFor(bottom), left: fadeFor(left) };
}

/** Every event frame on a page, whole or as a view, once per place. */
export const framesOnPage = (page: PhotoPage): string[] => [
  ...EVENT_FRAMES.filter((f) => f.page === page).map((f) => f.id),
  ...VIEW_IDS.filter((id) => VIEWS[id].page === page).map((id) => VIEWS[id].frame),
];

/** The sheet's hole is clear out to this many hundredths of the figure's width at scale 1 (styles/c-suite.css). */
export const HOLE_CLEAR = 0.73;

/** How far into each side's fade the picture still shows: past 30% of it, the mask lets through under a sixth. */
export const FADE_SEEN = 0.3;

/**
 * How far the opening's sheet is scaled: just far enough that the clear hole reaches the furthest corner of
 * the picture that can be seen (each corner moved in by FADE_SEEN of its sides' fades) as the opening ends.
 * Scaled further, the end of the opening moved nothing anyone could see (motion review, 5 Dec 2026).
 */
export function openTo(id: ViewId): number | undefined {
  const { land, box } = VIEWS[id];
  if (!land) return undefined;
  const fade = viewFades(id);
  const tall = (100 * box.h) / box.w;
  const xs = [fade.left * FADE_SEEN, 100 - fade.right * FADE_SEEN];
  const ys = [(fade.top * FADE_SEEN * tall) / 100, tall - (fade.bottom * FADE_SEEN * tall) / 100];
  const far = Math.max(...xs.flatMap((x) => ys.map((y) => Math.hypot(x - land[0] * 100, y - land[1] * tall))));
  return Math.ceil(far / HOLE_CLEAR);
}
