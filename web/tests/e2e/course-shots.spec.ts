import { expect, test, type Page } from "@playwright/test";
import { VIEW_IDS, VIEWS } from "../../src/content/c-suite-views";
import { ARRIVAL_WAIT, FLIGHT, OPENING } from "../../src/lib/course-shots";
import { blinks, installProbe, isChromium, metricsDuring, paintsDuring, perpetualLoops, probeData, resetProbe, sizesOf } from "./motion-probe";

// c-suite-site, "A Korean course photograph opens from a golf shot, once" and "Unframed photographs
// dissolve into the page" (openspec change c-suite-seamless-korean-course-photos).

const ONE = FLIGHT + OPENING;
const ROW = 2 * FLIGHT + ONE;
const view = (id: string) => `[data-view="${id}"]`;
const state = (page: Page, id: string) => page.locator(view(id)).getAttribute("data-shot");
/** Nothing of the shot lies over the photograph. */
const plain = (page: Page, id: string) =>
  page.locator(`${view(id)} .cs-shot`).evaluate((el) => {
    const s = getComputedStyle(el);
    return s.display === "none" || s.visibility === "hidden";
  });
const center = (page: Page, id: string) =>
  page.locator(view(id)).evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));

/** Notes every state any figure takes, from before the first paint. */
async function noteStates(page: Page) {
  await page.addInitScript(() => {
    const log: { view: string; state: string | null; t: number }[] = [];
    (window as unknown as { __shots: typeof log }).__shots = log;
    new MutationObserver((all) => {
      for (const m of all) {
        const f = m.target as HTMLElement;
        log.push({ view: f.dataset.view ?? "", state: f.getAttribute("data-shot"), t: performance.now() });
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-shot"] });
  });
}
const states = (page: Page) => page.evaluate(() => (window as unknown as { __shots: { view: string; state: string | null; t: number }[] }).__shots);

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("load");
  await page.waitForTimeout(400);
}

test.describe("the golf shot @motion", () => {
  test("scrolling to a course photograph: the ball lands, the view opens and stays @motion", async ({ page }) => {
    await noteStates(page);
    await open(page, "/c-suite");
    expect(await state(page, "home-value"), "below the first screen, covered before it is reached").toBe("armed");
    await center(page, "home-value");
    await expect(page.locator(view("home-value"))).toHaveAttribute("data-shot", "flying", { timeout: 5000 });
    await expect(page.locator(view("home-value"))).toHaveAttribute("data-shot", "done", { timeout: ONE + 2500 });
    expect(await plain(page, "home-value")).toBe(true);
    await page.waitForTimeout(1500);
    expect(await state(page, "home-value")).toBe("done");
    // Scrolled away and back, then resized or turned: still open, and no second shot.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(200);
    await center(page, "home-value");
    const size = page.viewportSize()!;
    await page.setViewportSize({ width: size.height, height: size.width });
    await page.waitForTimeout(400);
    expect((await states(page)).filter((s) => s.view === "home-value" && s.state === "flying").length).toBe(1);
    expect(await plain(page, "home-value")).toBe(true);
    const fills = await page.locator(`${view("home-value")} .cs-view__frame`).evaluate((f) => {
      const a = f.getBoundingClientRect();
      const b = f.querySelector("img")!.getBoundingClientRect();
      return Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1;
    });
    expect(fills, "the photograph fills its place after the turn").toBe(true);
  });

  test("the row plays a hole, left to right, one ball in the air at a time @motion", async ({ page, isMobile }) => {
    test.skip(isMobile, "side by side on a wide screen only");
    await noteStates(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "/c-suite");
    const ids = ["home-tee", "home-fairway", "home-cup"];
    for (const id of ids) expect(await state(page, id), id).toBe("armed");
    // Every frame: which balls are between being struck and landing.
    const air = page.evaluate(
      ([names, ms]) =>
        new Promise<number[][]>((done) => {
          const seen: number[][] = [];
          const end = performance.now() + (ms as number);
          const tick = () => {
            const up = (names as string[]).flatMap((n, i) => {
              const el = document.querySelector(`[data-view="${n}"][data-shot="flying"] .cs-shot__across`);
              const p = el?.getAnimations()[0]?.effect?.getComputedTiming();
              // WebKit reports a finished, filled animation at 0.9999999, not 1: within a thousandth of either
              // end the ball is on the ground.
              return p && typeof p.progress === "number" && p.progress > 0.001 && p.progress < 0.999 ? [i] : [];
            });
            seen.push(up);
            if (performance.now() < end) requestAnimationFrame(tick);
            else done(seen);
          };
          requestAnimationFrame(tick);
        }),
      [ids, ROW + 1800] as const,
    );
    await center(page, "home-fairway");
    const frames = await air;
    expect(Math.max(...frames.map((f) => f.length)), "balls in the air at once").toBe(1);
    const order = frames.flat().filter((v, i, all) => v !== all[i - 1]);
    expect(order, "the order they are struck in").toEqual([0, 1, 2]);
    for (const id of ids) await expect(page.locator(view(id))).toHaveAttribute("data-shot", "done");
  });

  test("in one column each photograph waits until it is reached @motion", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/c-suite");
    const tops = await page.locator(".cs-value__row .cs-view").evaluateAll((all) => all.map((e) => (e as HTMLElement).offsetTop));
    expect(new Set(tops).size, "one below another").toBe(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.locator(view("home-tee")).evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 560, behavior: "instant" }));
    await expect(page.locator(view("home-tee"))).toHaveAttribute("data-shot", "done", { timeout: ONE + 4000 });
    expect(await state(page, "home-cup"), "not reached yet").toBe("armed");
    await center(page, "home-cup");
    await expect(page.locator(view("home-cup"))).toHaveAttribute("data-shot", "done", { timeout: ONE + 4000 });
  });

  test("a photograph on screen when the page opens is never hidden @motion", async ({ page }) => {
    await noteStates(page);
    await open(page, "/c-suite/program#cs-masterclass");
    await center(page, "program-masterclass");
    await page.waitForTimeout(100);
    await page.reload();
    await page.waitForLoadState("load");
    await page.waitForTimeout(1500);
    const onScreen = await page.locator(view("program-masterclass")).evaluate((el) => el.getBoundingClientRect().top < innerHeight);
    expect(onScreen).toBe(true);
    expect((await states(page)).filter((s) => s.view === "program-masterclass"), "states taken after the reload").toEqual([]);
    expect(await plain(page, "program-masterclass")).toBe(true);
  });

  test("through the doors to Program, the ball is struck only once the doors have parted @motion", async ({ page }) => {
    await open(page, "/c-suite/about");
    await page.evaluate(() => {
      const log: { gate: string; clear: boolean; at: number }[] = [];
      (window as unknown as { __doors: typeof log }).__doors = log;
      const tick = () => {
        const el = document.querySelector('[data-opens="arrival"] .cs-shot__across');
        const a = el?.getAnimations()[0];
        if (a) log.push({ gate: document.documentElement.dataset.gate ?? "", clear: document.documentElement.dataset.gateClear !== undefined, at: Number(a.currentTime ?? 0) });
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await page.locator('a[href="/c-suite/program"]').first().evaluate((a) => (a as HTMLElement).click());
    await page.waitForURL("**/c-suite/program");
    await expect.poll(() => plain(page, "program-opening"), { timeout: 9000 }).toBe(true);
    const log = await page.evaluate(() => (window as unknown as { __doors: { gate: string; clear: boolean; at: number }[] }).__doors);
    const held = log.filter((l) => l.gate === "shut" || l.gate === "closing" || (l.gate === "opening" && !l.clear));
    expect(held.length, "frames seen with the doors still shut").toBeGreaterThan(0);
    expect(Math.max(...held.map((l) => l.at)), "time run behind shut doors, ms").toBeLessThanOrEqual(34);
    // The animation's time counts its wait: past ARRIVAL_WAIT, the ball is in the air.
    const moving = log.filter((l) => l.gate === "closing" || l.gate === "shut" || l.gate === "opening");
    expect(Math.max(...moving.map((l) => l.at)), "the ball struck while the doors still moved").toBeLessThanOrEqual(ARRIVAL_WAIT);
    expect(Math.max(...log.map((l) => l.at)), "the ball did fly").toBeGreaterThan(ARRIVAL_WAIT + FLIGHT * 0.9);
  });

  test("with reduced motion every photograph is simply there @motion", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ reducedMotion: "reduce", baseURL });
    const page = await context.newPage();
    await noteStates(page);
    for (const path of ["/c-suite", "/c-suite/program"]) {
      await open(page, path);
      for (const id of VIEW_IDS.filter((v) => VIEWS[v].page === path && VIEWS[v].land)) {
        await center(page, id);
        expect(await plain(page, id), id).toBe(true);
      }
      expect((await states(page)).filter((s) => s.state !== "done")).toEqual([]);
    }
    await context.close();
  });

  test("without JavaScript every photograph is simply there @motion", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    for (const path of ["/c-suite", "/c-suite/program"]) {
      await page.goto(path);
      for (const id of VIEW_IDS.filter((v) => VIEWS[v].page === path && VIEWS[v].land)) {
        await expect(page.locator(`${view(id)} .cs-shot`), id).toBeHidden();
      }
    }
    await context.close();
  });

  test("if the page's scripts fail, every photograph is shown within three seconds @motion", async ({ page }) => {
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    for (const path of ["/c-suite", "/c-suite/program"]) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(3000);
      for (const id of VIEW_IDS.filter((v) => VIEWS[v].page === path && VIEWS[v].land)) expect(await plain(page, id), id).toBe(true);
    }
  });

  test("a photograph that cannot load does not leave its place covered @motion", async ({ page }) => {
    await page.route("**/photos/v-home-value-*", (route) => route.abort());
    await open(page, "/c-suite");
    await center(page, "home-value");
    await expect(page.locator(view("home-value"))).toHaveAttribute("data-shot", "done", { timeout: 5000 });
    expect(await plain(page, "home-value")).toBe(true);
  });

  test("the ball keeps to its line, and nothing that moves is laid out larger than twice the photograph @motion", async ({ page }) => {
    await open(page, "/c-suite/program");
    const { off, worst, svg } = await page.locator(view("program-masterclass")).evaluate((figure, ms) => {
      (figure as HTMLElement).dataset.shot = "flying";
      const own = figure.getAnimations({ subtree: true });
      for (const a of own) a.pause();
      const ball = figure.querySelector(".cs-shot__up i")!;
      const airEl = figure.querySelector<HTMLElement>(".cs-shot__air")!;
      const air = airEl.getBoundingClientRect();
      // over a backdrop the box is mirrored, so the ball crosses it from right to left
      const mirrored = new DOMMatrix(getComputedStyle(airEl).transform === "none" ? undefined : getComputedStyle(airEl).transform).a < 0;
      let off = 0;
      for (let k = 0; k <= 20; k++) {
        const t = k / 20;
        for (const a of own) a.currentTime = t * ms;
        const b = ball.getBoundingClientRect();
        // The drawn curve: x runs with t, y = (1-t)²·100 + 2t(1-t)·-72 + t²·100, in hundredths of the box.
        const y = ((1 - t) ** 2 * 100 + 2 * t * (1 - t) * -72 + t ** 2 * 100) / 100;
        const along = mirrored ? 1 - t : t;
        off = Math.max(off, Math.hypot(b.x + b.width / 2 - (air.x + along * air.width), b.y + b.height / 2 - (air.y + y * air.height)));
      }
      const frame = figure.querySelector<HTMLElement>(".cs-view__frame")!;
      const area = frame.offsetWidth * frame.offsetHeight;
      const worst = Math.max(...Array.from(figure.querySelectorAll<HTMLElement>(".cs-shot i, .cs-shot span")).map((e) => (e.offsetWidth * e.offsetHeight) / area));
      const marks = figure.querySelectorAll(".cs-shot img, .cs-shot circle").length;
      return { off, worst, svg: marks };
    }, FLIGHT);
    expect(off, "furthest the ball strays from its line, px").toBeLessThan(2);
    expect(worst, "largest moving box, in photographs").toBeLessThanOrEqual(2);
    expect(svg, "no logo or picture is part of it").toBe(0);
  });

  test("an opening moves nothing on the page, and leaves nothing running @motion", async ({ page, browser }) => {
    test.setTimeout(60_000);
    await installProbe(page, [`${view("home-value")} img`, `${view("home-value")}`]);
    await open(page, "/c-suite");
    await center(page, "home-value");
    await resetProbe(page);
    await expect(page.locator(view("home-value"))).toHaveAttribute("data-shot", "done", { timeout: ONE + 4000 });
    const data = await probeData(page);
    expect(blinks(data)).toEqual([]);
    expect(sizesOf(data, view("home-value")).size, "laid-out sizes of the photograph's place").toBe(1);
    await center(page, "home-fairway");
    await page.waitForTimeout(ROW + 1500);
    expect((await perpetualLoops(page)).perpetual, "frame loops left running").toBe(0);
    const left = await page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).target?.closest?.(".cs-shot")).length);
    expect(left, "animations left on finished shots").toBe(0);
    const hints = await page.evaluate(() =>
      Array.from(document.querySelectorAll(".cs-view, .cs-view *")).filter((e) => getComputedStyle(e).willChange !== "auto").length,
    );
    expect(hints, "layer hints left on finished shots").toBe(0);
    if (isChromium(browser)) {
      const paints = await paintsDuring(browser, page, () => page.waitForTimeout(5000));
      expect(paints.paints, "paints in five seconds at rest").toBe(0);
    }
  });

  test("an opening lays nothing out per frame @motion", async ({ page, browser }) => {
    test.skip(!isChromium(browser), "measured through CDP");
    await open(page, "/c-suite/program");
    await center(page, "program-masterclass");
    await expect(page.locator(view("program-masterclass"))).toHaveAttribute("data-shot", "flying", { timeout: 5000 });
    const m = await metricsDuring(page, () => page.waitForTimeout(ONE - 300));
    expect(m.layouts, "layouts while a photograph opens").toBeLessThanOrEqual(4);
  });

  test("an opening does not repaint the photograph each frame @motion", async ({ page, browser }) => {
    test.skip(!isChromium(browser), "measured through a Chromium trace");
    await open(page, "/c-suite/program");
    await center(page, "program-masterclass");
    await expect(page.locator(view("program-masterclass"))).toHaveAttribute("data-shot", "flying", { timeout: 5000 });
    // Which nodes paint while it opens. An animated mask or clip would repaint the photograph itself, frame
    // after frame; the sheet and the overlay are painted when their layers are made, and then only moved.
    const cdp = await page.context().newCDPSession(page);
    const { root } = await cdp.send("DOM.getDocument");
    const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: `${view("program-masterclass")} img` });
    const { node } = await cdp.send("DOM.describeNode", { nodeId });
    await browser.startTracing(page, { categories: ["devtools.timeline"] });
    await page.waitForTimeout(ONE - 300);
    const events = (JSON.parse((await browser.stopTracing()).toString()) as { traceEvents: { name: string; ph: string; args?: { data?: { nodeId?: number } } }[] }).traceEvents;
    const paints = events.filter((e) => e.name === "Paint" && (e.ph === "X" || e.ph === "B"));
    expect(paints.filter((e) => e.args?.data?.nodeId === node.backendNodeId).length, "paints of the photograph").toBe(0);
    expect(paints.length, "paints in all, in some sixty frames").toBeLessThanOrEqual(30);
  });
});

test("every ball comes down on grass, and the last in the cup", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ reducedMotion: "reduce", baseURL });
  const page = await context.newPage();
  for (const path of ["/c-suite", "/c-suite/program"] as const) {
    await page.goto(path);
    for (const id of VIEW_IDS.filter((v) => VIEWS[v].page === path && VIEWS[v].land)) {
      const img = page.locator(`${view(id)} img`);
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
      // The mean colour of a small square around the landing point, and its darkest pixel, read from the
      // photograph itself.
      const [r, g, b, low] = await img.evaluate((i: HTMLImageElement, land) => {
        const c = document.createElement("canvas");
        c.width = i.naturalWidth;
        c.height = i.naturalHeight;
        const x = c.getContext("2d")!;
        x.drawImage(i, 0, 0);
        const k = Math.round(c.width * 0.012);
        const d = x.getImageData(Math.round(land[0] * c.width) - k, Math.round(land[1] * c.height) - k, 2 * k, 2 * k).data;
        const sum = [0, 0, 0];
        let darkest = 255;
        for (let n = 0; n < d.length; n += 4) {
          for (let j = 0; j < 3; j++) sum[j] += d[n + j];
          darkest = Math.min(darkest, (d[n] + d[n + 1] + d[n + 2]) / 3);
        }
        return [...sum.map((v) => v / (d.length / 4)), darkest];
      }, VIEWS[id].land!);
      if (id === "home-cup") {
        // the hole is near black inside, the green around it light
        expect(low, `${id}: the hole at the landing point`).toBeLessThan(45);
        expect((r + g + b) / 3, `${id}: the green around it`).toBeGreaterThan(low + 40);
      } else {
        expect(g, `${id}: green over red (${r.toFixed(0)},${g.toFixed(0)},${b.toFixed(0)})`).toBeGreaterThan(r + 8);
        // as a ratio, so grass in shade passes and water or sky (blue at least equal to green) does not
        expect(g / b, `${id}: green over blue, so not water or sky`).toBeGreaterThan(1.25);
      }
    }
  }
  await context.close();
});

test.describe("photographs without a frame have no edge", () => {
  const DISSOLVED: Record<string, string[]> = {
    "/c-suite": ["s0151", "s0145", "s0147", "s0155", "s0114", "s0127", "s0139"],
    "/c-suite/program": ["s0153", "s0151", "s0145", "s0143"],
    "/c-suite/sign-in": ["s0147"],
  };
  const FRAMED: Record<string, string[]> = { "/c-suite": ["s0109"], "/c-suite/membership": ["s0105"] };
  const look = (page: Page, id: string) =>
    page.locator(`img[data-photo="${id}"]`).evaluate((img) => {
      const s = getComputedStyle(img);
      const box = getComputedStyle(img.closest("figure") ?? img); // with no figure, the column around the photograph is layout, not a frame
      const line = [s, box].some((c) => parseFloat(c.borderTopWidth) > 0 || parseFloat(c.paddingTop) > 0 || c.boxShadow !== "none");
      return { mask: (s.maskImage || s.webkitMaskImage || "none") !== "none", line };
    });

  for (const [path, ids] of Object.entries(DISSOLVED)) {
    test(`dissolved on ${path}`, async ({ page }) => {
      await page.goto(path);
      for (const id of ids) expect(await look(page, id), id).toEqual({ mask: true, line: false });
    });
  }
  for (const [path, ids] of Object.entries(FRAMED)) {
    test(`still framed on ${path}`, async ({ page }) => {
      await page.goto(path);
      for (const id of ids) {
        expect((await look(page, id)).mask, id).toBe(false);
        expect(await page.locator(".cs-listing").first().evaluate((e) => getComputedStyle(e).boxShadow), "the gilt frame").not.toBe("none");
      }
    });
  }
  test("the row names its stages and the course photographs say what they are", async ({ page }) => {
    await page.goto("/c-suite");
    const stages = await page.locator(".cs-value__row figcaption").allTextContents();
    expect(stages).toEqual(["Concept", "Discussion", "Co-creation"]);
    for (const [path, id] of [["/c-suite", "home-value"], ["/c-suite/program", "program-opening"]] as const) {
      await page.goto(path);
      const note = page.locator(`${view(id)} figcaption`);
      await expect(note).toHaveText("Course photographs: Korea. Venue to be confirmed.");
      // beneath the photograph, never under the shot's cover
      expect(await note.evaluate((c) => c.closest(".cs-view__frame"))).toBeNull();
    }
  });

  test("the course-map cards and the gate keep their edges", async ({ page }) => {
    await page.goto("/c-suite");
    const masked = (sel: string) =>
      page.locator(sel).evaluateAll((all) =>
        all.filter((e) => {
          const s = getComputedStyle(e);
          return (s.maskImage || s.webkitMaskImage || "none") !== "none";
        }).length,
      );
    expect(await masked(".cs-gate, .cs-gate *"), "gate parts with a mask").toBe(0);
    await page.locator(".cs-atlas__item").first().click();
    await expect(page.locator(".cs-card__media img").first()).toBeVisible();
    expect(await masked(".cs-card, .cs-card *"), "map card parts with a mask").toBe(0);
  });

  test("the six stand on the flat wall their opening is painted in", async ({ page }) => {
    for (const path of ["/c-suite", "/c-suite/program"]) {
      await page.goto(path);
      const grounds = await page.locator("[data-opens]").evaluateAll((all) =>
        all.map((f) => {
          for (let n = f.parentElement; n; n = n.parentElement) {
            const s = getComputedStyle(n);
            if (s.backgroundImage !== "none") return `${n.className}: an image`;
            if (s.backgroundColor !== "rgba(0, 0, 0, 0)") return s.backgroundColor;
          }
          return "none";
        }),
      );
      expect(new Set(grounds)).toEqual(new Set(["rgb(4, 44, 34)"]));
    }
  });
});
