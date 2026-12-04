import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { View } from "@/components/c-suite/View";
import { fadeFor, framesOnPage, HOLE_CLEAR, openTo, VIEW_IDS, VIEWS, VIEWS_ONLY, viewFades, viewPath, viewWidths } from "@/content/c-suite-views";
import REVISIONS from "@/content/photo-revisions.json";
import { EVENT_FRAMES, photoById, publishedWidths } from "@/content/photos";

// The C-Suite views (openspec change c-suite-seamless-korean-course-photos): recorded crops of golf
// frames, one per slot.

const PAGES = ["/c-suite", "/c-suite/program", "/c-suite/membership", "/c-suite/sign-in"] as const;

describe("C-Suite views", () => {
  it("fills the slots the owner chose (4 Dec 2026)", () => {
    expect(VIEW_IDS.map((id) => `${VIEWS[id].page} ${VIEWS[id].section} ${VIEWS[id].frame}`)).toEqual([
      "/c-suite value:lead s0151",
      "/c-suite value:row s0145",
      "/c-suite value:row s0147",
      "/c-suite value:row s0155",
      "/c-suite/program head s0153",
      "/c-suite/program masterclass s0151",
      "/c-suite/program course s0145",
      "/c-suite/program experience s0143",
    ]);
  });

  it("cuts every view from inside a golf frame, and describes it", () => {
    for (const id of VIEW_IDS) {
      const { frame, box, alt } = VIEWS[id];
      const photo = photoById(frame);
      expect("topic" in photo && photo.topic, id).toBe("golf");
      expect(box.x >= 0 && box.y >= 0 && box.w > 0 && box.h > 0, id).toBe(true);
      expect(box.x + box.w, id).toBeLessThanOrEqual(photo.width);
      expect(box.y + box.h, id).toBeLessThanOrEqual(photo.height);
      expect(alt.trim(), id).not.toBe("");
    }
  });

  it("opens exactly the six Korean views with a golf shot that lands inside the photograph", () => {
    const open = VIEW_IDS.filter((id) => VIEWS[id].land);
    expect(open).toEqual(["home-value", "home-tee", "home-fairway", "home-cup", "program-opening", "program-masterclass"]);
    for (const id of open) {
      const [x, y] = VIEWS[id].land!;
      const fade = viewFades(id);
      // Clear of the faded sides, so the ball never comes down on bare wall.
      expect(x * 100, id).toBeGreaterThan(fade.left);
      expect(x * 100, id).toBeLessThan(100 - fade.right);
      expect(y * 100, id).toBeGreaterThan(fade.top);
      expect(y * 100, id).toBeLessThanOrEqual(100 - fade.bottom + 2);
    }
  });

  it("shows no frame twice on a page, whole and cropped counted together", () => {
    for (const page of PAGES) {
      const frames = framesOnPage(page);
      expect(frames.filter((f, i) => frames.indexOf(f) !== i), page).toEqual([]);
      expect(frames.length, page).toBeGreaterThan(0);
    }
  });

  it("publishes a frame that is only seen as views nowhere whole", () => {
    expect(EVENT_FRAMES.filter((f) => f.page === "views").map((f) => f.id).sort()).toEqual([...VIEWS_ONLY].sort());
    for (const id of VIEWS_ONLY) {
      expect(publishedWidths(photoById(id)), id).toEqual([]);
      expect(VIEW_IDS.some((v) => VIEWS[v].frame === id), id).toBe(true);
    }
  });

  it("never publishes a view wider than its crop", () => {
    for (const id of VIEW_IDS) expect(Math.max(...viewWidths(id)), id).toBeLessThanOrEqual(VIEWS[id].box.w);
    expect(viewWidths("home-value")).toEqual([640, 1280, 1920]);
    expect(viewWidths("home-tee")).toEqual([640, 1280, 1868]);
  });

  it("names a re-cut view anew, so no browser keeps the old one", () => {
    expect(REVISIONS.views).toBeTypeOf("object");
    for (const id of Object.keys(REVISIONS.views)) expect(VIEW_IDS).toContain(id);
    expect(viewPath("program-guests", 640)).toMatch(/^\/photos\/v-program-guests(r\d+)?-640\.webp$/);
  });

  it("fades a dark side over 14% and a bright sky over 34%", () => {
    expect(fadeFor(0)).toBe(14);
    expect(fadeFor(0.175)).toBe(24);
    expect(fadeFor(0.35)).toBe(34);
    expect(fadeFor(0.9)).toBe(34);
    const sky = viewFades("home-fairway");
    expect(sky.top, "sky above the fairway").toBeGreaterThan(sky.right);
  });
});

describe("<View>", () => {
  it("renders its widths, shape, fades, description and frame", () => {
    const html = renderToStaticMarkup(createElement(View, { id: "home-cup", sizes: "33vw" }));
    for (const w of viewWidths("home-cup")) expect(html).toContain(`${viewPath("home-cup", w)} ${w}w`);
    expect(html).toContain("aspect-ratio:1868 / 1168");
    expect(html).toContain(`--fade-t:${viewFades("home-cup").top}%`);
    expect(html).toContain(`alt="${VIEWS["home-cup"].alt}"`);
    expect(html).toContain('data-photo="s0155"');
    expect(html).toContain('loading="lazy"');
  });
});

describe("the opening's reach", () => {
  // The sheet is 80 hundredths of the figure wide and scales from 3 (styles/c-suite.css, "the shot").
  for (const id of VIEW_IDS.filter((v) => VIEWS[v].land)) {
    it(`${id}: the clear hole reaches the furthest corner that can be seen just as the opening ends, and the sheet covers it at the start`, () => {
      const { land, box } = VIEWS[id];
      const tall = (100 * box.h) / box.w;
      const far = Math.max(...[0, 100].flatMap((x) => [0, tall].map((y) => Math.hypot(x - land![0] * 100, y - land![1] * tall))));
      const end = openTo(id)!;
      const f = viewFades(id);
      const seen = Math.max(
        ...[f.left * 0.3, 100 - f.right * 0.3].flatMap((x) =>
          [(f.top * 0.3 * tall) / 100, tall - (f.bottom * 0.3 * tall) / 100].map((y) => Math.hypot(x - land![0] * 100, y - land![1] * tall)),
        ),
      );
      expect(end * HOLE_CLEAR, "clear over all that can be seen").toBeGreaterThanOrEqual(seen);
      expect(end * HOLE_CLEAR, "no further than the photograph's own corners").toBeLessThan(far);
      // From the landing point, the sheet's own square reaches 40 x 3 hundredths each way.
      expect(Math.max(land![0] * 100, 100 - land![0] * 100, land![1] * tall, tall - land![1] * tall)).toBeLessThanOrEqual(40 * 3);
    });
  }
  it("a view without a landing point has no opening", () => {
    for (const id of VIEW_IDS.filter((v) => !VIEWS[v].land)) expect(openTo(id)).toBeUndefined();
  });
});
