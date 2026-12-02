import { Arrow } from "@/components/Arrow";
import { Photo } from "@/components/Photo";
import { NEW_TAB_NOTE, partnerTiles, type PartnerTile } from "@/content/partner-programs";
import { framesFor, photoById } from "@/content/photos";

const LOGO_SIZES = "(min-width: 48rem) 22rem, 70vw";

/** The partner's wordmark, linked when the tile has somewhere to go. Its alt is the program name. */
function Mark({ tile }: { tile: PartnerTile }) {
  const logo = <Photo photo={photoById(tile.logo)} sizes={LOGO_SIZES} className="partner-tile__logo" />;
  if (!tile.href) return <span className="partner-tile__mark">{logo}</span>;
  return (
    <a
      className="partner-tile__mark"
      href={tile.href}
      {...(tile.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      data-partner-link={tile.id}
    >
      {logo}
      <Arrow out={tile.external} />
      {tile.external && <span className="ccg-visually-hidden"> ({NEW_TAB_NOTE})</span>}
    </a>
  );
}

/** Home: two more rows after the catalog rows in the same ruled list, each with its ledger frame. */
export function PartnerRows({ withFrames = false }: { withFrames?: boolean }) {
  return (
    <>
      {partnerTiles().map((tile) => {
        const frame = withFrames ? framesFor("/", `programs:${tile.id}`)[0] : undefined;
        return (
          <li key={tile.id} className="program-rows__partner" data-partner={tile.id}>
            <Mark tile={tile} />
            <div className="program-rows__meta">
              <p>{tile.line}</p>
            </div>
            {frame && <Photo photo={frame} sizes="(min-width: 54rem) 18rem, 40vw" className="frame frame--inset program-rows__frame" />}
          </li>
        );
      })}
    </>
  );
}

/** /programs: two more sections after the catalog sections. */
export function PartnerSections() {
  return (
    <>
      {partnerTiles().map((tile) => (
        <section key={tile.id} className="program-list__partner" data-partner={tile.id}>
          <h2>
            <Mark tile={tile} />
          </h2>
          <p>{tile.line}</p>
        </section>
      ))}
    </>
  );
}
