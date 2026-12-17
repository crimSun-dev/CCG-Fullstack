// Photos and links for the management team, keyed by the exact `person.name` in the database.
// People stay editable at /admin; their pictures are code-reviewed assets, so they live here rather
// than in a photo column. A name with no entry renders as a text-only row (TeamPerson), so a code
// rollback that leaves a database row behind cannot break /team.

export type TeamMedia = {
  /** Registry id in content/photos.ts (portrait, focal region and alt live there). */
  photo: string;
  link?: { href: string; label: string; external: boolean };
};

export const TEAM_MEDIA: Readonly<Record<string, TeamMedia>> = {
  // Cropped from the existing /coach portrait.
  "CK Song": { photo: "p-ck-song", link: { href: "/coach", label: "About CK Song", external: false } },
  "Erry Sunarli": { photo: "p-erry", link: { href: "https://www.errysunarli.com/", label: "Website", external: true } },
  // SANDI.jpg as replaced by the owner on 17 December 2026, cropped inside its white side bars.
  "Sandi Benedicta": { photo: "p-sandi" },
  "JS OH": { photo: "p-oh" },
  "Draven Chen": {
    photo: "p-draven",
    link: { href: "https://crimsun-dev.github.io/portfolio/", label: "Portfolio", external: true },
  },
};

export function teamMediaFor(name: string): TeamMedia | null {
  return Object.hasOwn(TEAM_MEDIA, name) ? TEAM_MEDIA[name] : null;
}
