import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FrameRun } from "@/components/FrameRun";
import { RUNS, runMembers } from "@/content/photos";

const render = (props: Parameters<typeof FrameRun>[0]) => renderToStaticMarkup(createElement(FrameRun, props));

describe("<FrameRun>", () => {
  it("is one image to assistive technology, labelled once, with silent members", () => {
    const html = render({ run: "home-why" });
    expect(html.match(/aria-label="/g)).toHaveLength(1);
    expect(html).toContain(`aria-label="${RUNS["home-why"].label}"`);
    expect(html).toContain('role="img"');
    const imgs = html.match(/<img [^>]*>/g) ?? [];
    expect(imgs).toHaveLength(runMembers("home-why").length);
    for (const img of imgs) expect(img).toContain('alt=""');
  });

  it("renders every registered run, each 2 to 4 frames in ledger order", () => {
    for (const run of Object.keys(RUNS)) {
      const html = render({ run });
      const ids = [...html.matchAll(/data-photo="([^"]+)"/g)].map((m) => m[1]);
      expect(ids, run).toEqual(runMembers(run).map((m) => m.id));
    }
  });

  it("refuses fewer than two frames or more than four", () => {
    const four = runMembers("programs-course-1");
    expect(() => render({ run: "programs-course-1", members: four.slice(0, 1) })).toThrow(/2 to 4/);
    expect(() => render({ run: "programs-course-1", members: [...four, runMembers("programs-course-2")[0]] })).toThrow(/2 to 4/);
  });

  it("keeps each frame's aspect: its share of the row is its own ratio", () => {
    const html = render({ run: "programs-room-1" });
    const grows = [...html.matchAll(/flex-grow:([\d.]+)/g)].map((m) => Number(m[1]));
    const expected = runMembers("programs-room-1").map((m) => m.width / m.height);
    expect(grows).toHaveLength(expected.length);
    grows.forEach((g, i) => expect(g).toBeCloseTo(expected[i], 5));
  });

  it("uses the paper variant when asked, and never a radius, border or shadow inline", () => {
    const html = render({ run: "home-vision", ground: "paper" });
    expect(html).toContain("frame--paper");
    expect(html).not.toMatch(/border|radius|shadow/);
  });
});
