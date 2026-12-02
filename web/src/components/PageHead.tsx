import { LivingPhotos } from "@/components/LivingPhotos";
import type { FieldName } from "@/content/closeups";

/** An inner page's opening: its title, and beside it a living field of people from CCG's events. */
export function PageHead({ field, children }: { field: FieldName; children: React.ReactNode }) {
  return (
    <div className="page-head" data-stage>
      <div className="page-head__text">
        <div className="page-head__words" data-keep>
          {children}
        </div>
      </div>
      <LivingPhotos field={field} />
    </div>
  );
}
