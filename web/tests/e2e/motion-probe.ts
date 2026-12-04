import type { Browser, Page, TestInfo } from "@playwright/test";

// motion-stability: what a visitor would see frame by frame, and what the page costs while it shows it.
// installProbe() runs in the page from the very first script (before the site's own), so it sees the
// first painted frame, wraps the few APIs whose use is the defect (frame loops, window listeners,
// WebGL contexts, canvas buffer writes, forced style reads, the C-Suite --p writes) and samples the
// watched elements once per frame. Everything here is engine-neutral except the CDP helpers at the
// bottom, which only Chromium has.

export type ElSample = {
  /** Stable per element for the life of the document. */
  key: string;
  /** Opacity multiplied up the ancestor chain; 0 when hidden. */
  opacity: number;
  /** Any part of it inside the viewport. */
  seen: boolean;
  /** Its section has a photograph as backdrop (a designed fade, not a blink). */
  taken: boolean;
  w: number;
  h: number;
  transform: string;
};
export type Frame = { t: number; scrollY: number; path: string; els: Record<string, ElSample[]>; p: number };
export type ProbeData = {
  frames: Frame[];
  inputAt: number | null;
  webglContexts: number;
  canvasSizeWrites: number;
  computedStyleCalls: { t: number }[];
  pWrites: { t: number; frame: number }[];
  listeners: number;
};

type ProbeConfig = { selectors: string[]; maxFrames: number };

declare global {
  interface Window {
    __motion: {
      watch(selectors: string[]): void;
      data(): ProbeData;
      reset(): void;
      startLoops(): void;
      stopLoops(): { frames: number; perpetual: number };
      listenerCount(): number;
      frameNo(): number;
    };
  }
}

/** Runs in the page. Self-contained: it is serialised by addInitScript. */
function probe(config: ProbeConfig) {
  if ((window as unknown as { __motion?: unknown }).__motion) return;
  const raf = window.requestAnimationFrame.bind(window);
  const cs = window.getComputedStyle.bind(window);
  const addEL = EventTarget.prototype.addEventListener;
  const removeEL = EventTarget.prototype.removeEventListener;
  let selectors = [...config.selectors];
  let frames: Frame[] = [];
  let inputAt: number | null = null;
  let webglContexts = 0;
  let canvasSizeWrites = 0;
  let computedStyleCalls: { t: number }[] = [];
  let pWrites: { t: number; frame: number }[] = [];
  let frameNo = 0;

  // ---- input: the moment the visitor acts ------------------------------------------------------
  for (const type of ["pointerdown", "keydown", "wheel", "touchstart"]) {
    addEL.call(window, type, () => (inputAt ??= performance.now()), { capture: true, passive: true });
  }

  // ---- window listeners still attached -----------------------------------------------------------
  const live = new Map<string, Set<unknown>>();
  const keyOf = (type: string, opts: unknown) => `${type}|${typeof opts === "boolean" ? opts : !!(opts as { capture?: boolean } | undefined)?.capture}`;
  EventTarget.prototype.addEventListener = function (this: EventTarget, type: string, fn: unknown, opts?: unknown) {
    if (this === window && fn && !(typeof opts === "object" && (opts as { once?: boolean } | null)?.once)) {
      const k = keyOf(type, opts);
      const set = live.get(k) ?? new Set();
      set.add(fn);
      live.set(k, set);
      const signal = typeof opts === "object" ? (opts as { signal?: AbortSignal } | null)?.signal : undefined;
      signal?.addEventListener("abort", () => live.get(k)?.delete(fn), { once: true });
    }
    return addEL.call(this, type, fn as EventListener, opts as AddEventListenerOptions);
  } as typeof EventTarget.prototype.addEventListener;
  EventTarget.prototype.removeEventListener = function (this: EventTarget, type: string, fn: unknown, opts?: unknown) {
    if (this === window) live.get(keyOf(type, opts))?.delete(fn);
    return removeEL.call(this, type, fn as EventListener, opts as EventListenerOptions);
  } as typeof EventTarget.prototype.removeEventListener;

  // ---- frame loops: a callback that asks for every frame is a loop -------------------------------
  let counting = false;
  let countedFrames = 0;
  const seenIn = new Map<unknown, { last: number; n: number }>();
  window.requestAnimationFrame = (cb: FrameRequestCallback) =>
    raf((t) => {
      if (counting) {
        const s = seenIn.get(cb) ?? { last: -1, n: 0 };
        if (s.last !== frameNo) {
          s.last = frameNo;
          s.n++;
        }
        seenIn.set(cb, s);
      }
      cb(t);
    });
  // A loop re-requests the same function every frame. Two closures of one function are two loops,
  // so the callback's identity is the key.

  // ---- WebGL contexts and canvas drawing-buffer writes -------------------------------------------
  const withContext = new WeakSet<HTMLCanvasElement>();
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    const ctx = (getContext as (...a: unknown[]) => unknown).call(this, type, ...rest);
    if (ctx && /webgl/.test(type) && !withContext.has(this)) {
      withContext.add(this);
      webglContexts++;
    }
    return ctx;
  } as typeof HTMLCanvasElement.prototype.getContext;
  for (const prop of ["width", "height"] as const) {
    const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, prop)!;
    Object.defineProperty(HTMLCanvasElement.prototype, prop, {
      ...d,
      set(this: HTMLCanvasElement, v: number) {
        if (withContext.has(this)) canvasSizeWrites++;
        d.set!.call(this, v);
      },
    });
  }

  // ---- forced style reads from page code, and the C-Suite progress writes ------------------------
  window.getComputedStyle = ((el: Element, pseudo?: string | null) => {
    computedStyleCalls.push({ t: performance.now() });
    return cs(el, pseudo);
  }) as typeof window.getComputedStyle;
  const setProperty = CSSStyleDeclaration.prototype.setProperty;
  CSSStyleDeclaration.prototype.setProperty = function (this: CSSStyleDeclaration, name: string, value: string | null, prio?: string) {
    if (name === "--p") pWrites.push({ t: performance.now(), frame: frameNo });
    return setProperty.call(this, name, value, prio);
  };

  // ---- the per-frame sample ----------------------------------------------------------------------
  const keys = new WeakMap<Element, string>();
  let nextKey = 0;
  const keyFor = (el: Element) => {
    let k = keys.get(el);
    if (!k) keys.set(el, (k = `e${nextKey++}`));
    return k;
  };
  const opacityOf = (el: Element) => {
    let o = 1;
    for (let n: Element | null = el; n && o > 0; n = n.parentElement) {
      const s = cs(n);
      if (s.display === "none" || (n === el && s.visibility === "hidden")) return 0;
      o *= parseFloat(s.opacity || "1");
    }
    return o;
  };
  function sample(t: number) {
    frameNo++;
    if (counting) countedFrames++;
    if (frames.length < config.maxFrames && selectors.length) {
      const els: Record<string, ElSample[]> = {};
      for (const sel of selectors) {
        els[sel] = [...document.querySelectorAll(sel)].slice(0, 60).map((el) => {
          const r = el.getBoundingClientRect();
          const stage = el.closest("[data-stage]");
          return {
            key: keyFor(el),
            opacity: Math.round(opacityOf(el) * 1000) / 1000,
            seen: r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth,
            taken: !!stage && (stage.classList.contains("is-taken") || !!stage.querySelector(":scope > .living__backdrop")),
            // Layout size, not the transformed box: offsetWidth for HTML, clientWidth for an <svg>.
            w: el instanceof HTMLElement ? el.offsetWidth : el.clientWidth,
            h: el instanceof HTMLElement ? el.offsetHeight : el.clientHeight,
            transform: cs(el).transform,
          };
        });
      }
      frames.push({ t, scrollY: window.scrollY, path: location.pathname, els, p: pWrites.length });
    } else if (frames.length < config.maxFrames) {
      frames.push({ t, scrollY: window.scrollY, path: location.pathname, els: {}, p: pWrites.length });
    }
    raf(sample);
  }
  raf(sample);

  window.__motion = {
    watch(list) {
      selectors = [...list];
    },
    data: () => ({
      frames,
      inputAt,
      webglContexts,
      canvasSizeWrites,
      computedStyleCalls,
      pWrites,
      listeners: [...live.values()].reduce((n, s) => n + s.size, 0),
    }),
    reset() {
      frames = [];
      computedStyleCalls = [];
      pWrites = [];
      canvasSizeWrites = 0;
      inputAt = null;
    },
    startLoops() {
      seenIn.clear();
      countedFrames = 0;
      counting = true;
    },
    stopLoops() {
      counting = false;
      let perpetual = 0;
      for (const s of seenIn.values()) if (s.n >= countedFrames * 0.8) perpetual++;
      return { frames: countedFrames, perpetual };
    },
    listenerCount: () => [...live.values()].reduce((n, s) => n + s.size, 0),
    frameNo: () => frameNo,
  };
}

/** Install before the first navigation; it then runs in every document the page opens. */
export async function installProbe(page: Page, selectors: string[] = [], maxFrames = 4000) {
  await page.addInitScript(probe, { selectors, maxFrames } satisfies ProbeConfig);
}

export const probeData = (page: Page) => page.evaluate(() => window.__motion.data());
export const watch = (page: Page, selectors: string[]) => page.evaluate((s) => window.__motion.watch(s), selectors);
export const resetProbe = (page: Page) => page.evaluate(() => window.__motion.reset());

/** Frame loops that ran in at least 80% of the frames of `ms` milliseconds. */
export async function perpetualLoops(page: Page, ms = 1500) {
  await page.evaluate(() => window.__motion.startLoops());
  await page.waitForTimeout(ms);
  return page.evaluate(() => window.__motion.stopLoops());
}

/** Waits until `n` more frames have been painted. */
export const frames = (page: Page, n: number) =>
  page.evaluate(
    (count) =>
      new Promise<void>((done) => {
        const until = window.__motion.frameNo() + count;
        const check = () => (window.__motion.frameNo() >= until ? done() : setTimeout(check, 8));
        check();
      }),
    n,
  );

export type Blink = { selector: string; key: string; at: number; from: number; to: number };

/**
 * An element blinks when, having been seen fully lit (opacity >= threshold) and not part of a designed
 * transition (its section taken by a photograph), it later drops below the threshold while still on
 * screen and before the visitor acts.
 */
export function blinks(data: ProbeData, threshold = 0.95): Blink[] {
  const out: Blink[] = [];
  const lit = new Map<string, number>();
  const end = data.inputAt ?? Infinity;
  for (const f of data.frames) {
    if (f.t >= end) break;
    for (const [selector, list] of Object.entries(f.els)) {
      for (const s of list) {
        const id = `${selector}#${s.key}`;
        if (!s.seen || s.taken) continue;
        if (s.opacity >= threshold) lit.set(id, s.opacity);
        else if (lit.has(id)) {
          out.push({ selector, key: s.key, at: Math.round(f.t), from: lit.get(id)!, to: s.opacity });
          lit.delete(id);
        }
      }
    }
  }
  return out;
}

/** Gaps between consecutive sampled frames. */
export function frameGaps(data: ProbeData, from = 0, to = Infinity) {
  const ts = data.frames.map((f) => f.t).filter((t) => t >= from && t <= to);
  const gaps = ts.slice(1).map((t, i) => t - ts[i]);
  return { gaps, worst: gaps.length ? Math.max(...gaps) : 0, over50: gaps.filter((g) => g > 50).length };
}

/** Distinct layout sizes one element took across the sampled frames (1 = never resized). */
export function sizesOf(data: ProbeData, selector: string) {
  const sizes = new Set<string>();
  for (const f of data.frames) for (const s of f.els[selector] ?? []) sizes.add(`${s.w}x${s.h}`);
  return sizes;
}

// ---- Chromium only ------------------------------------------------------------------------------

export const isChromium = (browser: Browser) => browser.browserType().name() === "chromium";

/** Applies the project's CPU slowdown (tablet-chromium: 4x). No-op elsewhere. */
export async function throttle(page: Page, testInfo: TestInfo) {
  const rate = (testInfo.project.metadata as { cpuThrottle?: number } | undefined)?.cpuThrottle;
  if (!rate || !isChromium(page.context().browser()!)) return null;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate });
  return rate;
}

/** Chromium's own counters (LayoutCount, RecalcStyleCount, ...) around `fn`. */
export async function metricsDuring(page: Page, fn: () => Promise<unknown>) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  const read = async () =>
    Object.fromEntries(((await cdp.send("Performance.getMetrics")).metrics as { name: string; value: number }[]).map((m) => [m.name, m.value]));
  const before = await read();
  await fn();
  const after = await read();
  await cdp.detach();
  const delta = (k: string) => (after[k] ?? 0) - (before[k] ?? 0);
  return { layouts: delta("LayoutCount"), styles: delta("RecalcStyleCount"), seconds: delta("Timestamp") };
}

/** Counts the renderer's Paint and Layout trace events around `fn`. */
export async function paintsDuring(browser: Browser, page: Page, fn: () => Promise<unknown>) {
  await browser.startTracing(page, { categories: ["devtools.timeline"] });
  await fn();
  const buf = await browser.stopTracing();
  const events = (JSON.parse(buf.toString()) as { traceEvents: { name: string; ph: string }[] }).traceEvents;
  const count = (name: string) => events.filter((e) => e.name === name && (e.ph === "X" || e.ph === "B")).length;
  return { paints: count("Paint"), layouts: count("Layout") };
}

/**
 * What the compositor drew around `fn` (Chromium only): frames drawn, the most offscreen passes in one
 * frame, and its drawing time. On these machines it draws in software, so the time is a trend, not a
 * budget; the passes are structural and hold on any machine. The main-thread probes above never saw this
 * work, which is how the tablet kept stuttering while they passed (motion-stability, D-26 to D-30).
 */
export async function compositorDuring(browser: Browser, page: Page, fn: () => Promise<unknown>) {
  await browser.startTracing(page, { categories: ["viz", "cc", "benchmark"] });
  await fn();
  const events = (JSON.parse((await browser.stopTracing()).toString()) as { traceEvents: { name: string; ph: string; dur?: number; args?: Record<string, number> }[] }).traceEvents;
  const draws = events.filter((e) => e.name === "DirectRenderer::DrawFrame" && e.dur);
  const passes = events.filter((e) => e.name === "LayerTreeHostImpl::CalculateRenderPasses").map((e) => e.args?.["render_surface_list_size()"] ?? 0);
  return { frames: draws.length, passesMax: Math.max(0, ...passes), drawMs: draws.reduce((a, e) => a + e.dur! / 1000, 0) };
}
