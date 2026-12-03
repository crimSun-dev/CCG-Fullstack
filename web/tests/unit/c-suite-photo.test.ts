import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { focalPosition, Shot } from "@/components/c-suite/media";
import { photoById, publishedWidths } from "@/content/photos";

// The C-Suite section's own photograph (design D9): registry srcset, reserved size, lazy by default,
// and the focal region kept in view.

const render = (props: Parameters<typeof Shot>[0]) => renderToStaticMarkup(createElement(Shot, props));

describe("<Shot>", () => {
  it("maps the focal region's centre to object-position", () => {
    expect(focalPosition({ x: 0, y: 0, w: 1, h: 1 })).toBe("50.0% 50.0%");
    expect(focalPosition({ x: 0.2, y: 0.4, w: 0.6, h: 0.2 })).toBe("50.0% 50.0%");
    expect(focalPosition({ x: 0, y: 0.6, w: 0.4, h: 0.4 })).toBe("20.0% 80.0%");
  });

  it("renders the registry's widths, its size, its description and its focal point", () => {
    const photo = photoById("s0139");
    if (photo.kind !== "inset") throw new Error("s0139 should stand alone");
    const html = render({ id: "s0139", sizes: "50vw" });
    for (const w of publishedWidths(photo)) expect(html).toContain(`/photos/s0139-${w}.webp ${w}w`);
    expect(html).toContain(`alt="${photo.alt}"`);
    expect(html).toContain('width="1920"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain(`object-position:${focalPosition(photo.focal)}`);
  });

  it("loads eagerly when asked, and is silent when decorative", () => {
    const html = render({ id: "s0153", sizes: "100vw", priority: true, decorative: true });
    expect(html).toContain('loading="eager"');
    expect(html).toContain('alt=""');
  });

  it("refuses a frame that is not one of the golf frames", () => {
    expect(() => render({ id: "c0033", sizes: "100vw" })).toThrow(/not a golf frame/);
    expect(() => render({ id: "p-ck-song", sizes: "100vw" })).toThrow(/not a golf frame/);
  });
});
