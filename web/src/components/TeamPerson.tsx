import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { Photo } from "@/components/Photo";
import { NEW_TAB_NOTE } from "@/content/partner-programs";
import { photoById } from "@/content/photos";
import { teamMediaFor } from "@/content/team-media";
import type { Person } from "@/lib/content-repository";

type Props = {
  person: Pick<Person, "name" | "role" | "bio">;
  /** The portrait is shown once the framing recipe is in (task 8.2); text-only until then. */
  showPhoto?: boolean;
  sizes?: string;
};

/**
 * One member of the management team. No email or phone is ever rendered. A null role means the
 * title is not confirmed yet: the line is omitted, not guessed.
 */
export function TeamPerson({ person, showPhoto = false, sizes = "(min-width: 48rem) 14rem, 40vw" }: Props) {
  const media = teamMediaFor(person.name);
  const photo = showPhoto && media ? photoById(media.photo) : null;
  return (
    <li className={photo ? "team__person team__person--photo" : "team__person"} data-person={person.name}>
      {photo && <Photo photo={photo} sizes={sizes} className="frame frame--dark frame--inset team__portrait" />}
      <div className="team__text">
        <h2>{person.name}</h2>
        {person.role && <p>{person.role}</p>}
        {person.bio && <p>{person.bio}</p>}
        {media?.link && (
          <p className="team__link">
            {media.link.external ? (
              <a href={media.link.href} target="_blank" rel="noopener noreferrer" className="text-link">
                <span>{media.link.label}</span>
                <Arrow out />
                <span className="ccg-visually-hidden"> ({NEW_TAB_NOTE})</span>
              </a>
            ) : (
              <Link href={media.link.href} className="text-link">
                <span>{media.link.label}</span>
                <Arrow />
              </Link>
            )}
          </p>
        )}
      </div>
    </li>
  );
}
