import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Photo } from "@/components/Photo";
import { PHOTOS, photoById, publishedWidths, type Photo as PhotoEntry } from "@/content/photos";

function render(photo: PhotoEntry, extra: Record<string, unknown> = {}): HTMLAttrs {
  const html = renderToStaticMarkup(createElement(Photo, { photo, sizes: "50vw", ...extra }));
  return attrs(html);
}

type HTMLAttrs = Record<string, string>;
function attrs(html: string): HTMLAttrs {
  const out: HTMLAttrs = {};
  // HTML attribute names are case-insensitive; React writes some in camelCase (srcSet).
  for (const m of html.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)) out[m[1].toLowerCase()] = m[2];
  return out;
}

describe("<Photo>", () => {
  const band = photoById("c0051");

  it("renders srcset from the registry's widths and the given sizes", () => {
    const a = render(band);
    expect(a.srcset).toBe(
      "/photos/c0051-640.webp 640w, /photos/c0051-1280.webp 1280w, /photos/c0051-1920.webp 1920w",
    );
    expect(a.sizes).toBe("50vw");
    expect(a.src).toBe("/photos/c0051-1280.webp");
  });

  it("declares width and height in the frame's aspect", () => {
    const a = render(band);
    expect(a.width).toBe("1920");
    expect(a.height).toBe(String(Math.round((1868 * 1920) / 4000)));
  });

  it("loads lazily and decodes asynchronously unless it is the page's one eager frame", () => {
    expect(render(band).loading).toBe("lazy");
    expect(render(band).decoding).toBe("async");
    expect(render(band).fetchpriority).toBeUndefined();
    const eager = render(band, { eager: true });
    expect(eager.loading).toBe("eager");
    expect(eager.fetchpriority).toBe("high");
  });

  it("takes alt from the registry for a standalone image", () => {
    expect(render(band).alt).toBe(band.kind === "band" ? band.alt : "");
    expect(render(band).alt).not.toBe("");
  });

  it("is silent inside a run", () => {
    const member = photoById("c0057");
    expect(member.kind).toBe("run");
    const html = renderToStaticMarkup(createElement(Photo, { photo: member, sizes: "33vw" }));
    expect(html).toContain('alt=""');
    expect(render(band, { decorative: true }).alt).toBe("");
  });

  it("is never drawn wider than its largest file, which is never wider than the source", () => {
    for (const photo of PHOTOS) {
      if ("page" in photo && photo.page === "views") continue; // published only as C-Suite crops, never through <Photo>
      const top = Math.max(...publishedWidths(photo));
      const a = render(photo);
      // .photo in site.css turns this into max-width; an inline max-width would defeat every class cap.
      expect(a.style, photo.id).toContain(`--src-max:${top}px`);
      expect(a.style, photo.id).not.toContain("max-width");
      expect(a.class, photo.id).toMatch(/^photo\b/);
      expect(Number(a.width), photo.id).toBe(top);
      expect(top, photo.id).toBeLessThanOrEqual(photo.width);
    }
  });

  it("serves a portrait at its crop's one size", () => {
    const a = render(photoById("p-ck-song"));
    expect(a.src).toBe("/photos/p-ck-song-304.webp");
    expect(a.srcset).toBe("/photos/p-ck-song-304.webp 304w");
  });

  it("prefixes every URL on the Pages build", () => {
    const saved = process.env.NEXT_PUBLIC_ASSET_PREFIX;
    process.env.NEXT_PUBLIC_ASSET_PREFIX = "/CCG-Fullstack";
    try {
      const a = render(band);
      expect(a.src.startsWith("/CCG-Fullstack/photos/")).toBe(true);
      for (const part of a.srcset.split(", ")) expect(part.startsWith("/CCG-Fullstack/photos/")).toBe(true);
    } finally {
      if (saved === undefined) delete process.env.NEXT_PUBLIC_ASSET_PREFIX;
      else process.env.NEXT_PUBLIC_ASSET_PREFIX = saved;
    }
  });
});
