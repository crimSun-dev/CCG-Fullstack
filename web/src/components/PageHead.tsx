import { LivingPhotos } from "@/components/LivingPhotos";
import { photosIn, type FieldName } from "@/content/closeups";

/**
 * An inner page's opening: its title and, beside it, the photographs the owner's brief gives the page.
 * Without a field it is type alone, across the page.
 */
export function PageHead({ field, children }: { field?: FieldName; children: React.ReactNode }) {
  return (
    <div className={field ? "page-head" : "page-head page-head--type"} {...(field ? { "data-stage": true, "data-photos": photosIn(field) } : {})}>
      <div className="page-head__text">
        <div className="page-head__words" data-keep>
          {children}
        </div>
      </div>
      {field && <LivingPhotos field={field} />}
    </div>
  );
}
