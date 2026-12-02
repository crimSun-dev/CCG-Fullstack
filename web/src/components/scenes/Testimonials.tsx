import { Photo } from "@/components/Photo";
import { framesFor } from "@/content/photos";
import { listApproved, type ApprovedTestimonial } from "@/content/testimonials";

function attribution(t: ApprovedTestimonial): string {
  return [t.speaker.name, t.speaker.role, t.speaker.org].filter(Boolean).join(", ");
}

/**
 * Home's testimonials: approved quotes only, so while none is approved this renders nothing at all,
 * not even a heading. A quote about CK Song leads as one large pull quote beside the lead frame;
 * the rest follow as hairline-ruled rows. No quote-mark icon, star rating, avatar circle or card.
 * The photographs are atmosphere: their alt text never says the speaker is pictured.
 */
export function Testimonials({ entries = listApproved() }: { entries?: ApprovedTestimonial[] }) {
  if (entries.length === 0) return null;
  const [lead, ...rest] = entries;
  const leadFrame = framesFor("/", "testimonials:lead")[0];
  const rowFrames = framesFor("/", "testimonials:rows");

  return (
    <section className="testimonials" aria-labelledby="testimonials-title">
      <div className="ccg-wrap">
        <h2 id="testimonials-title">In their words</h2>
        <figure className="testimonials__lead">
          <blockquote className="testimonials__quote">
            <p>{lead.text}</p>
          </blockquote>
          <figcaption className="testimonials__by">{attribution(lead)}</figcaption>
          {leadFrame && <Photo photo={leadFrame} sizes="(min-width: 64rem) 40vw, 90vw" className="frame frame--dark testimonials__frame" />}
        </figure>
        {rest.length > 0 && (
          <ul className="testimonials__rows">
            {rest.map((t, i) => (
              <li key={t.id}>
                <figure>
                  <blockquote>
                    <p>{t.text}</p>
                  </blockquote>
                  <figcaption className="testimonials__by">{attribution(t)}</figcaption>
                </figure>
                {rowFrames[i] && <Photo photo={rowFrames[i]} sizes="(min-width: 48rem) 16rem, 60vw" className="frame frame--dark frame--inset" />}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
