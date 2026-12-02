// The two partner tiles that follow the three catalog programs on / and /programs. They are links
// out, not catalog offers: no detail page, price, date, venue or "camp" (PUBLIC_PROGRAM_CODES stays
// three, and /programs/<anything else> stays 404). Each line is the owner's drafted copy, pending
// confirmation (proposal, open question 4).

import { GG8_HOME } from "@/lib/gg8-paths";

export type PartnerTile = {
  id: "c-suite" | "k-nity";
  /** The owner's wording. */
  label: string;
  line: string;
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
      line: "A one-day executive experience of business training and golf.",
      logo: "l-c-suite",
      href: staticCopy ? null : GG8_HOME,
      external: false,
    },
    {
      id: "k-nity",
      label: "K-nity",
      line: "An official route for Indonesian families to Hanlim Arts School in Seoul.",
      logo: "l-k-nity",
      href: "https://k-nity.com",
      external: true,
    },
  ];
}

export const NEW_TAB_NOTE = "opens in a new tab";
