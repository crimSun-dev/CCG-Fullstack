import Link from "next/link";
import { Arrow } from "@/components/Arrow";
import { ConstructionField } from "@/components/ConstructionField";
import { Photo } from "@/components/Photo";
import { CLOSING_FRAME } from "@/content/photos";
import { content } from "@/lib/content";

// The close Home and every inner page but /contact end on: the one action, where to find CCG, and the
// same photograph everywhere (owner, 4 Dec 2026).
export async function EnquireBand() {
  const offices = await content.listOffices();
  return (
    <section className="close close--band frame-scrim" aria-label="Get in touch">
      <Photo photo={CLOSING_FRAME} sizes="(min-width: 54rem) 46rem, 100vw" className="frame frame--dark close__frame" />
      <span className="frame-scrim__veil" aria-hidden="true" />
      <ConstructionField className="close__field" />
      <div className="ccg-wrap close__grid">
        <p className="close__action">
          <Link href="/contact" className="close__link">
            <span>Get in touch</span>
            <Arrow />
          </Link>
        </p>
        <ul className="close__offices">
          {offices.map((o) => (
            <li key={o.id}>
              <span className="close__city">{o.city}</span>
              {o.address && <span className="close__address">{o.address}</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
