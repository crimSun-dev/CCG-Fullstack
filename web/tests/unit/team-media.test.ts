import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TeamPerson } from "@/components/TeamPerson";
import { COACHES } from "@/content/deck-copy";
import { photoById, publishedWidths } from "@/content/photos";
import { TEAM_MEDIA, teamMediaFor } from "@/content/team-media";

// The seeded names, read from the seed's source so this unit test loads no database code.
const SEED = readFileSync(fileURLToPath(new URL("../../prisma/seed.ts", import.meta.url)), "utf8");
const PEOPLE_BLOCK = SEED.slice(SEED.indexOf("export const people"), SEED.indexOf("const offices"));
const SEEDED = [...PEOPLE_BLOCK.matchAll(/name: "([^"]+)"/g)].map((m) => m[1]);

describe("team media", () => {
  it("covers every seeded person, by exact name", () => {
    expect(SEEDED).toEqual(["CK Song", "Erry Sunarli", "Sandi Benedicta", "JS OH", "Draven Chen"]);
    for (const name of SEEDED) expect(teamMediaFor(name), name).not.toBeNull();
    expect(Object.keys(TEAM_MEDIA).sort()).toEqual([...SEEDED].sort());
  });

  it("points every entry at a portrait in the registry", () => {
    for (const [name, media] of Object.entries(TEAM_MEDIA)) {
      expect(photoById(media.photo).kind, name).toBe("portrait");
    }
  });

  it("presents Erry Sunarli, then Sandi Benedicta after CK Song on /coach, each a seeded person with their own portrait", () => {
    expect(COACHES.map((c) => c.name)).toEqual(["Erry Sunarli", "Sandi Benedicta"]);
    for (const { name, photo } of COACHES) {
      expect(SEEDED).toContain(name);
      const portrait = photoById(photo);
      expect(portrait.kind === "portrait" && portrait.person, name).toBe(name);
    }
    expect(COACHES[1].tagline).toBeUndefined();
  });

  it("crops CK Song's portrait from the existing one, and no longer marks Sandi's replaceable", () => {
    const ck = photoById(TEAM_MEDIA["CK Song"].photo);
    expect(ck.kind === "portrait" && ck.source).toBe("/brand/ck-song.jpg");
    const sandi = photoById(TEAM_MEDIA["Sandi Benedicta"].photo);
    expect(sandi.kind === "portrait" && sandi.replaceable).toBeUndefined();
    expect(Math.max(...publishedWidths(sandi))).toBeLessThanOrEqual(sandi.width);
  });

  it("links Draven's portfolio in a new tab, without the opener", () => {
    const html = renderToStaticMarkup(
      createElement(TeamPerson, { person: { name: "Draven Chen", role: "Lead Developer", bio: "" } }),
    );
    expect(html).toContain('href="https://crimsun-dev.github.io/portfolio/"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("opens in a new tab");
  });

  it("renders a person with no entry as a text-only row, without throwing", () => {
    const html = renderToStaticMarkup(
      createElement(TeamPerson, { person: { name: "Someone New", role: "Advisor", bio: "" }, showPhoto: true }),
    );
    expect(html).toContain("Someone New");
    expect(html).toContain("Advisor");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<a ");
  });

  it("shows the portrait when asked, and never an email or phone", () => {
    const html = renderToStaticMarkup(
      createElement(TeamPerson, { person: { name: "JS OH", role: "GM Korea", bio: "" }, showPhoto: true }),
    );
    expect(html).toContain('data-photo="p-oh"');
    expect(html).not.toMatch(/mailto:|tel:/);
  });

  it("links CK Song's row to /coach in the same tab", () => {
    const html = renderToStaticMarkup(createElement(TeamPerson, { person: { name: "CK Song", role: "Head of Coach", bio: "" } }));
    expect(html).toContain('href="/coach"');
    expect(html).not.toContain("target=");
  });

  it("links Erry's website in a new tab, without the opener", () => {
    const html = renderToStaticMarkup(createElement(TeamPerson, { person: { name: "Erry Sunarli", role: "GM Indonesia", bio: "" } }));
    expect(html).toContain("GM Indonesia");
    expect(html).toContain('href="https://www.errysunarli.com/"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("opens in a new tab");
  });

  it("omits a role that is not confirmed", () => {
    const html = renderToStaticMarkup(createElement(TeamPerson, { person: { name: "Sandi Benedicta", role: null, bio: "" } }));
    expect(html).toContain("Sandi Benedicta");
    expect(html).not.toContain("<p");
  });
});
