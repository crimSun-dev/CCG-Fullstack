import type { Browser } from "@playwright/test";

// The checks every page with photographs must pass (ccg-public-site: "Photographs load lazily and
// stay light", "Photographs dissolve into the page", "Phones do not scroll sideways"). Run at device
// pixel ratio 1 on purpose: the narrow project's iPhone profile is DPR 3, which the budget excludes.

export const BUDGET = { 390: 1.2e6, 1440: 3.5e6 } as const;
export type Width = keyof typeof BUDGET;

const PHOTO_URL = /\/(photos|partners|closeups)\/[^/?]+\.webp|\/brand\/ck-song\.jpg/;

export type PhotoReport = {
  overflow: number;
  photoBytes: number;
  photoRequests: number;
  brokenImages: string[];
  cls: number;
  styled: string[];
  eager: number;
  /** The most event frames on screen at once, at any scroll position; a run counts once, portraits and logos not at all. */
  maxInViewport: number;
};

export async function photoReport(
  browser: Browser,
  url: string,
  width: Width,
  /** For the checks' own test: extra photographs injected into the page after it loads. */
  extraImages: string[] = [],
): Promise<PhotoReport> {
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.addInitScript(() => {
    (window as unknown as { __cls: number }).__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
        if (!entry.hadRecentInput) (window as unknown as { __cls: number }).__cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });

  let photoBytes = 0;
  let photoRequests = 0;
  const pending: Promise<void>[] = [];
  page.on("response", (res) => {
    if (!PHOTO_URL.test(new URL(res.url()).pathname)) return;
    photoRequests += 1;
    pending.push(
      res.body().then(
        (b) => void (photoBytes += b.length),
        () => undefined,
      ),
    );
  });

  await page.goto(url, { waitUntil: "load" });
  if (extraImages.length) {
    await page.evaluate((srcs) => {
      for (const src of srcs) {
        const img = document.createElement("img");
        img.src = src;
        img.dataset.photo = "injected";
        img.setAttribute("loading", "lazy");
        document.body.append(img);
      }
    }, extraImages);
  }
  // Walk the whole page so every lazy image is requested, then let them finish.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  let maxInViewport = 0;
  for (let y = 0; y <= height; y += 150) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(25);
    // A run is designed to read as one continuous strip (design D5), so it counts once.
    const inView = await page.evaluate(() => {
      const onScreen = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
      };
      const single = [...document.querySelectorAll("img[data-photo]:not([data-photo^='l-']):not([data-photo^='p-']):not([data-photo='injected'])")]
        .filter((img) => !img.closest(".frame-run"))
        .filter(onScreen).length;
      const runs = [...document.querySelectorAll(".frame-run")].filter(onScreen).length;
      return single + runs;
    });
    maxInViewport = Math.max(maxInViewport, inView);
  }
  // Images that are not drawn (a run's second pair on a phone) are never fetched, so they are left out.
  await page.waitForFunction(() => [...document.images].filter((img) => img.getClientRects().length).every((img) => img.complete), null, { timeout: 15_000 });
  await Promise.all(pending);

  const report = await page.evaluate(() => {
    const brokenImages = [...document.images].filter((img) => img.getClientRects().length && img.naturalWidth === 0).map((img) => img.currentSrc || img.src);
    const styled = [...document.querySelectorAll<HTMLImageElement>("img[data-photo]")]
      .filter((img) => {
        const s = getComputedStyle(img);
        const radius = Math.max(...["borderTopLeftRadius", "borderTopRightRadius", "borderBottomLeftRadius", "borderBottomRightRadius"].map((k) => parseFloat(s[k as "borderTopLeftRadius"]) || 0));
        const border = ["borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth"].some((k) => (parseFloat(s[k as "borderTopWidth"]) || 0) > 0 && s.borderStyle !== "none");
        return radius > 2 || border || (s.boxShadow !== "none" && s.boxShadow !== "");
      })
      .map((img) => img.dataset.photo ?? img.src);
    return {
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      brokenImages,
      styled,
      cls: (window as unknown as { __cls: number }).__cls,
      eager: [...document.querySelectorAll("img[data-photo]")].filter((img) => img.getAttribute("loading") !== "lazy").length,
    };
  });
  await context.close();
  return { ...report, photoBytes, photoRequests, maxInViewport };
}

/** Every violation of the shared checks, as readable lines; empty when the page passes. */
export function violations(r: PhotoReport, width: Width): string[] {
  const out: string[] = [];
  if (width === 390 && r.overflow > 0) out.push(`scrolls sideways by ${r.overflow}px`);
  if (r.brokenImages.length) out.push(`broken images: ${r.brokenImages.join(", ")}`);
  if (r.photoBytes > BUDGET[width]) out.push(`photo bytes ${r.photoBytes} over ${BUDGET[width]}`);
  if (r.cls >= 0.1) out.push(`layout shift ${r.cls.toFixed(3)}`);
  if (r.styled.length) out.push(`border, shadow or radius on: ${r.styled.join(", ")}`);
  if (r.eager > 1) out.push(`${r.eager} photographs load eagerly`);
  if (r.maxInViewport > 4) out.push(`${r.maxInViewport} frames or runs on screen at once (at most 4)`);
  return out;
}
