// The two partner tiles that follow the three catalog programs on / and /programs. They are links
// out, not catalog offers: no detail page, price, date, venue or "camp" (PUBLIC_PROGRAM_CODES stays
// three, and /programs/<anything else> stays 404). Each is its logo and a link, with no descriptive
// line: the partners' own sites do the talking (owner, 3 Dec 2026).

import { C_SUITE_HOME } from "@/lib/c-suite-paths";

export type PartnerTile = {
  id: "c-suite" | "k-nity";
  /** The owner's wording. */
  label: string;
  /** Registry id of the re-matted logo in public/partners/. */
  logo: "l-c-suite" | "l-k-nity";
  /** null on the static GitHub Pages copy, which may carry no link to the club section. */
  href: string | null;
  /** Opens in a new tab with noopener; its accessible name says so. */
  external: boolean;
};

/**
 * The tiles in display order. `staticCopy` is true on the GitHub Pages build, the only build that
 * sets an asset prefix; there the internal tile renders without a link.
 */
export function partnerTiles(staticCopy: boolean = Boolean(process.env.NEXT_PUBLIC_ASSET_PREFIX)): PartnerTile[] {
  return [
    {
      id: "c-suite",
      label: "C-Suite Business Coaching & Golf",
      logo: "l-c-suite",
      href: staticCopy ? null : C_SUITE_HOME,
      external: false,
    },
    {
      id: "k-nity",
      label: "K-nity",
      logo: "l-k-nity",
      href: "https://k-nity.com",
      external: true,
    },
  ];
}

export const NEW_TAB_NOTE = "opens in a new tab";
