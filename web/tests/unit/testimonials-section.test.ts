import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Testimonials } from "@/components/scenes/Testimonials";
import { listApproved, type ApprovedTestimonial } from "@/content/testimonials";

// A fixture only: no real person has approved any wording yet.
const CK: ApprovedTestimonial = {
  id: "fixture-ck",
  status: "approved",
  aboutCkSong: true,
  text: "Fixture quote about CK.",
  speaker: { name: "Fixture Speaker", role: "Fixture Role", org: "Fixture Org" },
  approval: { by: "Fixture Speaker", on: "2026-12-03", channel: "email" },
};
const OTHER: ApprovedTestimonial = {
  id: "fixture-other",
  status: "approved",
  text: "Fixture second quote.",
  speaker: { name: "Second Speaker" },
  approval: { by: "Second Speaker", on: "2026-12-03", channel: "in person" },
};

describe("Home testimonials section", () => {
  it("renders nothing, not even a heading, while nothing is approved", () => {
    expect(listApproved()).toEqual([]);
    expect(renderToStaticMarkup(createElement(Testimonials))).toBe("");
    expect(renderToStaticMarkup(createElement(Testimonials, { entries: [] }))).toBe("");
  });

  it("leads with the quote about CK Song, attributed exactly as approved", () => {
    const html = renderToStaticMarkup(createElement(Testimonials, { entries: listApproved([OTHER, CK]) }));
    const lead = html.slice(html.indexOf("testimonials__lead"), html.indexOf("testimonials__rows"));
    expect(lead).toContain("Fixture quote about CK.");
    expect(lead).toContain("Fixture Speaker, Fixture Role, Fixture Org");
    expect(html.indexOf("Fixture quote about CK.")).toBeLessThan(html.indexOf("Fixture second quote."));
    expect(html).toContain(">Second Speaker<");
    // Nothing the speaker did not approve: no invented role for the second speaker.
    expect(html).not.toMatch(/Second Speaker,/);
  });

  it("places the lead frame beside the pull quote without claiming the speaker is pictured", () => {
    const html = renderToStaticMarkup(createElement(Testimonials, { entries: [CK] }));
    expect(html).toContain('data-photo="c0038"');
    const alt = /data-photo="c0038"[^>]*/.exec(html)?.[0] ?? html;
    expect(html).toMatch(/alt="A speaker with a microphone/);
    expect(alt).not.toMatch(/Fixture Speaker/);
  });

  it("uses no star rating, avatar circle or quote-mark icon", () => {
    // Alt text may quote a slide title; only the rendered decoration is checked.
    const html = renderToStaticMarkup(createElement(Testimonials, { entries: [CK, OTHER] })).replace(/alt="[^"]*"/g, "");
    expect(html).not.toMatch(/★|☆|star|rating|avatar|quote-icon|[“”❝❞]/i);
    expect(html).not.toContain("<svg");
  });
});
