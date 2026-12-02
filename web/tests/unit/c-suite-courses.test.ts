import { describe, expect, it } from "vitest";
import { ATLAS_COPY, COURSES, PUBLIC_COURSES, project } from "@/content/c-suite-courses";
import { C_SUITE_NAMES } from "@/lib/c-suite-brand";
import { FORMER } from "../former-names";

// The atlas is a guide to Jakarta golf, not a list of C-Suite venues, and every fact is sourced.
describe("C-Suite course atlas", () => {
  it("sources every course", () => {
    for (const c of COURSES) expect(c.sources.length, c.slug).toBeGreaterThan(0);
  });

  it("credits every photograph with its licence and source", () => {
    for (const c of COURSES.filter((x) => x.photo)) {
      expect(c.photo!.credit, c.slug).toBeTruthy();
      expect(c.photo!.license, c.slug).toMatch(/^CC BY/);
      expect(c.photo!.sourceUrl, c.slug).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });

  it("claims no venue, partnership, price or club name in any course record", () => {
    const names = Object.values(C_SUITE_NAMES);
    for (const c of COURSES) {
      const { opened: _opened, sources: _sources, site: _site, photo, ...rest } = c;
      const text = [JSON.stringify(rest), photo ? `${photo.alt} ${photo.credit}` : ""].join(" ");
      expect(text, c.slug).not.toMatch(/partner|official venue|\bRp\b|IDR|price/i);
      expect(text, c.slug).not.toMatch(FORMER.pattern);
      for (const n of names) expect(text, c.slug).not.toContain(n);
      expect(c.shortlisted ?? false, c.slug).toBe(false);
    }
  });

  it("hides courses still to be verified", () => {
    expect(PUBLIC_COURSES.some((c) => c.verify)).toBe(false);
    expect(PUBLIC_COURSES).toHaveLength(14);
    expect(COURSES.find((c) => c.slug === "matoa")?.verify).toBe(true);
  });

  it("says it is not a venue list, using the registered short name", () => {
    expect(ATLAS_COPY.disclaimer).toContain(C_SUITE_NAMES.short);
    expect(ATLAS_COPY.disclaimer).toMatch(/not a list of/);
  });

  it("projects every course inside the map frame", () => {
    for (const c of COURSES) {
      const { x, y } = project(c.lat, c.lon);
      expect(x, c.slug).toBeGreaterThanOrEqual(0);
      expect(x, c.slug).toBeLessThanOrEqual(1000);
      expect(y, c.slug).toBeGreaterThanOrEqual(0);
      expect(y, c.slug).toBeLessThanOrEqual(957);
    }
  });
});
