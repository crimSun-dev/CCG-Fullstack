import { Arrow } from "@/components/Arrow";
import { CSuiteArrivalLink } from "@/components/CSuiteArrivalLink";
import { LogoLight } from "@/components/LogoLight";
import { Photo } from "@/components/Photo";
import { NEW_TAB_NOTE, partnerTiles, type PartnerTile } from "@/content/partner-programs";
import { photoById, photoPath, publishedWidths } from "@/content/photos";
import { assetUrl } from "@/lib/asset-url";

const LOGO_SIZES = "(min-width: 48rem) 22rem, 70vw";

/**
 * A partner as a logo button: the wordmark and nothing else (owner, 3 Dec 2026: the partners' own
 * sites do the talking). Its alt is the program name. The light that crosses it is masked by the
 * logo itself, so it touches only the letters. On the static Pages copy C-Suite has nowhere to go and
 * is a plain plate.
 */
function LogoButton({ tile }: { tile: PartnerTile }) {
  const logo = photoById(tile.logo);
  const mark = assetUrl(photoPath(logo, Math.max(...publishedWidths(logo))));
  const face = (
    <span className="logo-button__face">
      <span className="logo-button__mark">
        <Photo photo={logo} sizes={LOGO_SIZES} className="logo-button__logo" />
        <LogoLight mark={mark} />
      </span>
      {tile.href && <Arrow out={tile.external} />}
    </span>
  );
  if (!tile.href) return <span className="logo-button">{face}</span>;
  // C-Suite's press leaves the mark that opens /c-suite through its passage; K-nity is a plain link out.
  const Anchor = tile.id === "c-suite" ? CSuiteArrivalLink : "a";
  return (
    <Anchor
      className="logo-button"
      href={tile.href}
      {...(tile.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      data-partner-link={tile.id}
    >
      {face}
      {tile.external && <span className="ccg-visually-hidden"> ({NEW_TAB_NOTE})</span>}
    </Anchor>
  );
}

/** Home: the last two entries of the programs list, side by side under the three rows. */
export function PartnerRows() {
  return partnerTiles().map((tile) => (
    <li key={tile.id} className="partner-entry" data-partner={tile.id}>
      <LogoButton tile={tile} />
    </li>
  ));
}

/** /programs: the same two buttons after the catalog sections. */
export function PartnerSections() {
  return partnerTiles().map((tile) => (
    <section key={tile.id} className="partner-entry" data-partner={tile.id}>
      <h2>
        <LogoButton tile={tile} />
      </h2>
    </section>
  ));
}
