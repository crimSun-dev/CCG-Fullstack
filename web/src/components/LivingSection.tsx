import { LivingPhotos } from "@/components/LivingPhotos";
import { photosIn, type FieldName } from "@/content/closeups";

/**
 * A section whose background is a living field: its words, and people from CCG's events around them.
 * Without a field it is the same section with its words alone, and is no stage for photographs.
 */
export function LivingSection({ field, words = "left", className, children }: {
  field?: FieldName;
  /** The side the words stand on; the field's own layout must leave that side free. */
  words?: "left" | "right";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={["living-section", !field && "living-section--type", words === "right" && "living-section--right", className].filter(Boolean).join(" ")}
      {...(field ? { "data-stage": true, "data-photos": photosIn(field) } : {})}
    >
      {field && <LivingPhotos field={field} />}
      <div className="living-section__words" data-keep>
        {children}
      </div>
    </section>
  );
}
