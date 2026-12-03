// The life of a living photo field, kept formal: each photograph rises gently into its place, then
// drifts very slowly, with a little depth as the page scrolls. One may swell into the photograph
// behind its section and settle back; while it is there, the others step out of its way. No dependency. Nothing runs while the field is off screen, the
// tab is hidden, or the visitor has paused it.

/** `ratio` is the photograph's width / height; `crop` is the close-up's place in it (closeups.ts). */
export type Backdrop = { focus: string; src: string; srcset: string; id: string; ratio?: number; crop?: [number, number, number, number] };

type Body = {
  el: HTMLElement;
  homeX: number;
  homeY: number;
  w: number;
  h: number;
  /** -1 to 1: how far, and which way, it moves with the scroll. */
  depth: number;
  seed: number;
  born: number;
  ox: number;
  oy: number;
  size: number;
  alpha: number;
};

const HOVER_INTENT = 200; // ms the pointer rests on a photo before it swells
// Owner, 3 Dec 2026: the turns must catch the eye at once and keep coming.
// Fixed timing (owner, 3 Dec 2026): the rhythm stays even; only the order of the photographs is shuffled.
const FIRST_TURN = 0.5; // s after the field starts (it does not wait for every close-up to arrive)
const HOLD = 2.4; // s it stays
const REST = 0.8; // s between one turn and the next: the shrink (EXIT) is over, the close-ups are back
const EXIT = 600; // ms to settle back into the close-up: quicker than the opening
const ARRIVE = 1.2; // s each photo takes to rise into place
const STAGGER = 0.14; // s between one arrival and the next
const SWELL = 1100; // ms to grow into the backdrop
// The mark opens around it: the photograph is the centre disc, and the two Cs of the emblem (CK Song
// and Coaching, public/brand/ccg-mark.svg) draw round it, turn through the logo's 45 degree opening
// to face right, and spread off the section as the photograph fills it.
const OPEN = 1100; // ms for the whole opening, in two beats:
const POP = 0.36; //   first the close-up opens to POP_SIZE times itself while the Cs draw and turn,
const POP_SIZE = 1.8; //  near enough to read as the mark, then it spreads to the section's far corner
const POP_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const SPREAD_EASE = "cubic-bezier(0.55, 0, 0.25, 1)";
// The plate (the photograph's GPU layer) may reach past the section to show the opening, but never
// past this many times the section's area: a tall phone section must not ask for a huge layer.
const PLATE_BUDGET = 2;
const SVG = "http://www.w3.org/2000/svg";
const FULL = "scale(1.15)"; // past the edges, so its soft border ends off the section
const PARALLAX = 22; // px at most
const DEPTHS = [0.9, -0.5, 0.4, -0.9, 0.6, -0.3];
const SLOW_FRAME = 40; // ms: a device that keeps missing frames this long is struggling
const QUIET_AFTER_SCROLL = 0.6; // s: no photograph takes the section by itself during or just after a scroll
const ease = (a: number) => 1 - (1 - a) ** 3;

/**
 * The order a field's photographs take their turns: shuffled, every one once before any comes round
 * again, and never the same one twice running (when there are two or more).
 */
export function createTurns(frames: readonly string[], random: () => number = Math.random) {
  let bag: string[] = [];
  let last: string | null = null;
  return {
    next(): string | null {
      if (!frames.length) return null;
      if (!bag.length) {
        bag = [...frames];
        for (let i = bag.length - 1; i > 0; i--) {
          const j = Math.floor(random() * (i + 1));
          [bag[i], bag[j]] = [bag[j], bag[i]];
        }
        if (bag.length > 1 && bag[0] === last) bag.push(bag.shift()!);
      }
      last = bag.shift()!;
      return last;
    },
  };
}

export function createField(root: HTMLElement) {
  const stage = root.closest<HTMLElement>("[data-stage]") ?? root;
  const box = root.querySelector<HTMLElement>(".living__photos")!;
  const abort = new AbortController();
  const { signal } = abort;
  const on = (t: EventTarget, type: string, fn: (e: Event) => void) => t.addEventListener(type, fn, { signal, passive: true });

  const bodies: Body[] = [...box.querySelectorAll<HTMLElement>(".living__item")].map((el, i) => ({
    el,
    homeX: 0,
    homeY: 0,
    w: 0,
    h: 0,
    depth: DEPTHS[i % DEPTHS.length],
    seed: i * 2.399 + 0.7,
    born: Infinity,
    ox: 0,
    oy: 0,
    size: 1,
    alpha: 0,
  }));
  // A field already on screen when the script arrives stays as it is; only one still below arrives.
  const box0 = box.getBoundingClientRect();
  const arrives = box0.top > window.innerHeight || box0.bottom < 0;
  root.classList.add("is-live");
  if (arrives) for (const p of bodies) p.el.style.opacity = "0";

  function measure() {
    for (const p of bodies) {
      p.w = p.el.offsetWidth;
      p.h = p.el.offsetHeight;
      p.homeX = p.el.offsetLeft;
      p.homeY = p.el.offsetTop;
    }
  }

  let started = false;
  let clock = 0;
  function start() {
    started = true;
    measure();
    bodies.forEach((p, i) => (p.born = arrives ? clock + STAGGER * i : clock - ARRIVE));
  }

  // ---- pointer -------------------------------------------------------------------------------------
  let px = -1e4;
  let py = -1e4;
  let pointing = false;
  let over: Body | null = null;
  let overSince = 0;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) {
    on(stage, "pointermove", (e) => {
      const b = box.getBoundingClientRect();
      px = (e as PointerEvent).clientX - b.left;
      py = (e as PointerEvent).clientY - b.top;
      pointing = true;
    });
    on(stage, "pointerleave", () => {
      pointing = false;
      px = py = -1e4;
    });
  }
  const hits = (p: Body, x: number, y: number, grow = 1) =>
    Math.abs(x - p.homeX - p.ox) < (p.w / 2) * grow && Math.abs(y - p.homeY - p.oy) < (p.h / 2) * grow;
  // The words lie over the photographs, so a tap is matched by where it lands.
  on(stage, "click", (e) => {
    if (paused || !started || (e.target as Element).closest("a, button")) return;
    const b = box.getBoundingClientRect();
    const x = (e as MouseEvent).clientX - b.left;
    const y = (e as MouseEvent).clientY - b.top;
    if (taken) return release();
    const hit = bodies.find((p) => hits(p, x, y));
    if (hit?.el.dataset.backdrop) void take(hit, true);
  });

  // Scrolling, and a device that cannot keep up: both quieten the field.
  // `data-living-still` on <html> starts a field as a struggling device would (for checks of the fallback).
  let lastScroll = -Infinity, slowFrames = 0, still = document.documentElement.hasAttribute("data-living-still");
  on(window, "scroll", () => (lastScroll = clock));

  // ---- one photograph takes the section, then settles back -----------------------------------------
  let taken: Body | null = null;
  let byHand = false;
  let takenAt = 0;
  let nextTurn = Infinity;
  // The order of turns: every photograph this field can open, shuffled, each once before any again.
  const frameOf = new Map(bodies.map((p) => [p, p.el.dataset.backdrop ? (JSON.parse(p.el.dataset.backdrop) as Backdrop).id : null]));
  const turns = createTurns([...new Set([...frameOf.values()].filter((f): f is string => !!f))]);
  let wish = 0;
  let layer: HTMLElement | null = null;

  async function take(p: Body, hand: boolean) {
    if (!p.el.dataset.backdrop || taken === p) return;
    const ticket = ++wish;
    const data = JSON.parse(p.el.dataset.backdrop) as Backdrop;
    const img = new Image();
    img.sizes = "100vw";
    img.srcset = data.srcset;
    img.src = data.src;
    img.alt = "";
    img.style.objectPosition = data.focus;
    try {
      await img.decode();
    } catch {
      return;
    }
    if (ticket !== wish || signal.aborted || paused) return;
    if (taken) drop(false);
    taken = p;
    byHand = hand;
    takenAt = clock;

    const r = p.el.getBoundingClientRect();
    layer = document.createElement("div");
    layer.className = "living__backdrop";
    layer.dataset.frame = data.id;
    const iris = document.createElement("div");
    iris.className = "living__iris";
    // The plate carries the photograph's movement and soft edge, and is its one GPU layer.
    const plate = document.createElement("div");
    plate.className = "living__plate";
    plate.append(img);
    iris.append(plate);
    layer.append(iris);
    stage.prepend(layer);
    const s = layer.getBoundingClientRect(); // it may reach past the section's own edges
    const W = s.width;
    const H = s.height;
    const cx = r.left + r.width / 2 - s.left;
    const cy = r.top + r.height / 2 - s.top;
    const radius = Math.min(r.width, r.height) / 2;

    // Where the photograph starts: its close-up's own crop laid exactly over the close-up, so the
    // opening shows the same faces. That needs the part of the photograph around the crop, which
    // `object-fit: cover` would cut away; the plate reaches out to it only while it stays within
    // twice the section's area, so a tall phone section never asks for a huge layer. Otherwise
    // (or with no crop) the section's own view of the photograph is fitted to the close-up.
    const fit = coverOf(data, s);
    const placed = fit ? onCloseup(data, r, s, cx, cy) : null;
    let box = { x0: 0, y0: 0, x1: W, y1: H };
    let crop: string | null = null;
    let popMost = radius * POP_SIZE;
    if (fit && placed && !still) {
      // The full pop first; if that needs too much of the photograph, a smaller one, down to none.
      for (const grow of [POP_SIZE, 1.4, 1]) {
        const half = (radius * grow) / placed.k;
        const want = {
          x0: Math.max(fit.ox, Math.min(0, placed.cropX - half)),
          y0: Math.max(fit.oy, Math.min(0, placed.cropY - half)),
          x1: Math.min(fit.ox + fit.rw, Math.max(W, placed.cropX + half)),
          y1: Math.min(fit.oy + fit.rh, Math.max(H, placed.cropY + half)),
        };
        if ((want.x1 - want.x0) * (want.y1 - want.y0) <= PLATE_BUDGET * W * H) {
          box = want;
          crop = placed.transform;
          popMost = radius * grow;
          break;
        }
      }
    }
    layer.dataset.mode = still ? "swell" : crop ? "mark" : "mark-cover"; // read by the motion checks
    layer.dataset.plate = `${Math.round(box.x1 - box.x0)}x${Math.round(box.y1 - box.y0)}`;
    Object.assign(plate.style, {
      left: `${box.x0}px`,
      top: `${box.y0}px`,
      width: `${box.x1 - box.x0}px`,
      height: `${box.y1 - box.y0}px`,
      transformOrigin: `${W / 2 - box.x0}px ${H / 2 - box.y0}px`, // the section's centre
    });
    if (fit) {
      Object.assign(img.style, { left: `${fit.ox - box.x0}px`, top: `${fit.oy - box.y0}px`, width: `${fit.rw}px`, height: `${fit.rh}px` });
    }
    // Without the crop, the section's own view of the photograph is fitted to the close-up.
    const start = crop && placed
      ? placed
      : { k: Math.max(r.width / W, r.height / H), tx: cx - W / 2, ty: cy - H / 2 };
    const from = crop ?? `translate(${start.tx}px, ${start.ty}px) scale(${start.k})`;
    layer.dataset.from = from;

    if (!still) {
      const st = stage.getBoundingClientRect();
      // What can be seen: the section, inside the window, below the sticky site header.
      const bar = document.querySelector(".site-head")?.getBoundingClientRect().bottom ?? 0;
      const seen = {
        x0: Math.max(0, st.left - s.left, -s.left),
        y0: Math.max(0, st.top - s.top, Math.max(0, bar) - s.top),
        x1: Math.min(W, st.right - s.left, window.innerWidth - s.left),
        y1: Math.min(H, st.bottom - s.top, window.innerHeight - s.top),
      };
      // The mark opens on the close-up itself. Its pop is as large as it can be, up to POP_SIZE: its
      // Cs stay inside what can be seen and off the section's words, and the disc inside the plate.
      const MARGIN = 32;
      const byEdge = (Math.min(cx - seen.x0, seen.x1 - cx, cy - seen.y0, seen.y1 - cy) - MARGIN) / 1.2;
      const words = [...stage.querySelectorAll<HTMLElement>("[data-keep]")].map((e) => {
        const b = e.getBoundingClientRect();
        return Math.hypot(Math.max(b.left - s.left - cx, 0, cx - (b.right - s.left)), Math.max(b.top - s.top - cy, 0, cy - (b.bottom - s.top)));
      });
      const byWords = words.length ? (Math.min(...words) - 12) / 1.2 : Infinity;
      // The plate's edges where they sit at the start, inside its soft edge.
      const k = start.k;
      const at = (v: number, mid: number, t: number) => mid + t + k * (v - mid);
      const soft = 0.065 * k;
      const pw = (box.x1 - box.x0) * soft;
      const phh = (box.y1 - box.y0) * soft;
      const byPhoto = Math.min(
        cx - (at(box.x0, W / 2, start.tx) + pw),
        at(box.x1, W / 2, start.tx) - pw - cx,
        cy - (at(box.y0, H / 2, start.ty) + phh),
        at(box.y1, H / 2, start.ty) - phh - cy,
      );
      const pop = Math.max(radius, Math.min(popMost, byEdge, byWords, byPhoto));
      openMark(layer, iris, cx, cy, radius, pop, W, H);
      // The photograph holds still inside the disc while the mark turns, then grows with the spread.
      plate.animate(
        [
          { transform: from, opacity: 0 },
          { transform: from, opacity: 1, offset: 0.12 },
          { transform: from, opacity: 1, offset: POP, easing: SPREAD_EASE },
          { transform: FULL, opacity: 1 },
        ],
        { duration: OPEN, fill: "both" },
      );
    } else {
      // A struggling device: the plain swell from the close-up, with nothing drawn but the plate.
      plate.animate([{ transform: from, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: FULL, opacity: 1 }], {
        duration: SWELL,
        easing: "cubic-bezier(0.22, 0.8, 0.2, 1)",
        fill: "both",
      });
    }
    stage.classList.add("is-taken");
  }

  /** The size and place `object-fit: cover` gives a photograph over the layer, at its focus. */
  function coverOf(data: Backdrop, s: DOMRect): { rw: number; rh: number; ox: number; oy: number } | null {
    if (!data.ratio) return null;
    const W = s.width;
    const H = s.height;
    const [rw, rh] = W / H > data.ratio ? [W, W / data.ratio] : [H * data.ratio, H];
    const [fx, fy] = data.focus.split(" ").map((v) => parseFloat(v) / 100);
    return { rw, rh, ox: (W - rw) * fx, oy: (H - rh) * fy };
  }
  /**
   * The transform (about the section's centre) that lays the close-up's crop exactly over the
   * close-up's box `r`, with its scale and the crop's centre in the covered photograph.
   */
  function onCloseup(data: Backdrop, r: DOMRect, s: DOMRect, cx: number, cy: number) {
    const fit = coverOf(data, s);
    if (!data.crop || !fit) return null;
    const [kx, ky, kh, kr] = data.crop;
    const W = s.width;
    const H = s.height;
    const { rw, rh, ox, oy } = fit;
    const cropX = ox + kx * rw;
    const cropY = oy + ky * rh;
    const k = r.width / (kh * Math.min(rw, rh) * kr);
    const tx = cx - W / 2 - k * (cropX - W / 2);
    const ty = cy - H / 2 - k * (cropY - H / 2);
    return { transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k.toFixed(4)})`, k, tx, ty, cropX, cropY };
  }

  /**
   * The opening: a circle from the close-up to the far corner, ringed by the emblem's two Cs, centred
   * on the close-up throughout. `pop` is the first beat's size (take() works it out). The Cs are drawn
   * once at the pop's size and only turned, scaled and faded, so no frame repaints them: they turn
   * into place with the pop, then fade as the opening spreads out through them.
   */
  function openMark(into: HTMLElement, iris: HTMLElement, cx: number, cy: number, from: number, pop: number, w: number, h: number) {
    const to = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 2;
    const at = `at ${cx}px ${cy}px`;
    iris.animate(
      [
        { clipPath: `circle(${from}px ${at})`, easing: POP_EASE },
        { clipPath: `circle(${pop}px ${at})`, offset: POP, easing: SPREAD_EASE },
        { clipPath: `circle(${to}px ${at})` },
      ],
      { duration: OPEN, fill: "both" },
    );

    const R = Math.ceil(pop * 1.2 + 3);
    const mark = document.createElementNS(SVG, "svg");
    mark.setAttribute("class", "living__mark");
    mark.setAttribute("viewBox", `${-R} ${-R} ${2 * R} ${2 * R}`);
    mark.setAttribute("aria-hidden", "true");
    Object.assign(mark.style, { left: `${cx - R}px`, top: `${cy - R}px`, width: `${2 * R}px`, height: `${2 * R}px` });
    // Outer C (CK Song) and inner C (Coaching), just outside the opening; each leaves a quarter open.
    // Each is a 270 degree arc from 45 to 315 degrees: the open quarter faces right, as in the mark.
    for (const [cls, k] of [["living__mark-outer", 1.2], ["living__mark-inner", 1.08]] as const) {
      const radius = pop * k;
      const d = (radius * Math.SQRT1_2).toFixed(2);
      const arc = document.createElementNS(SVG, "path");
      arc.setAttribute("class", cls);
      arc.setAttribute("d", `M${d} ${d}A${radius.toFixed(2)} ${radius.toFixed(2)} 0 1 1 ${d} -${d}`);
      mark.append(arc);
    }
    into.append(mark);
    const turn = mark.animate(
      [
        { transform: `rotate(-45deg) scale(${(from / pop).toFixed(4)})`, opacity: 0, easing: POP_EASE },
        { opacity: 1, offset: POP * 0.4 },
        { transform: "rotate(0deg) scale(1)", opacity: 1, offset: POP },
        { transform: "rotate(0deg) scale(1)", opacity: 0, offset: 0.62 },
        { transform: "rotate(0deg) scale(1)", opacity: 0 },
      ],
      { duration: OPEN, fill: "both" },
    );
    turn.finished.then(
      () => mark.remove(),
      () => mark.remove(),
    );
  }

  function drop(shrink: boolean) {
    const old = layer;
    layer = null;
    taken = null;
    if (!old) return;
    const plate = old.querySelector<HTMLElement>(".living__plate")!;
    const out = plate.animate(
      shrink
        ? [{ transform: FULL, opacity: 1 }, { opacity: 1, offset: 0.6 }, { transform: old.dataset.from!, opacity: 0 }]
        : [{ opacity: 1 }, { opacity: 0 }],
      { duration: shrink ? EXIT : 500, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "both" },
    );
    out.finished.then(
      () => old.remove(),
      () => old.remove(),
    );
  }
  function release() {
    wish++;
    if (!taken) return;
    drop(true);
    stage.classList.remove("is-taken");
    nextTurn = clock + REST;
  }

  // ---- motion --------------------------------------------------------------------------------------
  function step(dt: number) {
    clock += dt;
    const s = stage.getBoundingClientRect();
    // -1 while the section is below the middle of the screen, 1 once it is above it.
    const progress = Math.max(-1, Math.min(1, (window.innerHeight / 2 - (s.top + s.height / 2)) / window.innerHeight));
    const k = 1 - Math.exp(-5 * dt);
    const kAlpha = 1 - Math.exp(-8 * dt);
    for (const p of bodies) {
      const a = Math.max(0, Math.min(1, (clock - p.born) / ARRIVE));
      const e = ease(a);
      // Held still on a device that is struggling: a late frame would make the drift stutter.
      const tx = still ? 0 : Math.sin(clock * 0.33 + p.seed) * 5;
      const ty = still ? (1 - e) * 26 : Math.cos(clock * 0.27 + p.seed * 1.7) * 6 + progress * PARALLAX * p.depth + (1 - e) * 26;
      p.ox += (tx - p.ox) * k;
      p.oy = a < 1 ? ty : p.oy + (ty - p.oy) * k;
      const want = (p === over && !taken ? 1.035 : taken ? 0.96 : 1) * (0.94 + 0.06 * e);
      p.size = a < 1 ? want : p.size + (want - p.size) * k;
      const alpha = taken ? 0 : e;
      p.alpha = a < 1 ? alpha : p.alpha + (alpha - p.alpha) * kAlpha;
    }
  }

  // Written only when it changes, so a photograph at rest is never repainted.
  const drawn = new WeakMap<Body, string>();
  function draw() {
    for (const p of bodies) {
      const opacity = p.alpha.toFixed(2);
      // Hidden behind a backdrop: it holds its last place, so nothing is restyled while it cannot be seen.
      if (opacity === "0.00" && drawn.get(p)?.endsWith("0.00")) continue;
      const transform = `translate(${p.ox.toFixed(1)}px, ${p.oy.toFixed(1)}px) scale(${p.size.toFixed(3)})`;
      const key = transform + opacity;
      if (drawn.get(p) === key) continue;
      drawn.set(p, key);
      p.el.style.transform = transform;
      p.el.style.opacity = opacity;
    }
  }

  /** The section the visitor is looking at: the one across the middle of the screen. */
  function attended(): boolean {
    const r = stage.getBoundingClientRect();
    const middle = window.innerHeight / 2;
    return r.top < middle && r.bottom > middle;
  }

  function direct(now: number) {
    let hit: Body | null = null;
    if (pointing) {
      if (taken) hit = byHand && hits(taken, px, py, 1.15) ? taken : null;
      else hit = bodies.find((p) => clock > p.born + ARRIVE * 0.6 && hits(p, px, py, 0.92)) ?? null;
    }
    if (hit !== over) {
      wish++; // a photograph still loading for the last place is no longer wanted
      over = hit;
      overSince = now;
    }
    if (finePointer && over && over !== taken && now - overSince > HOVER_INTENT && over.el.dataset.backdrop) {
      overSince = Infinity;
      void take(over, true);
    } else if (taken && byHand && finePointer && !over) release();
    else if (taken && !byHand && (clock - takenAt > HOLD || !attended())) release();
    else if (taken && byHand && !finePointer && clock - takenAt > HOLD * 1.6) release();
    else if (!taken && !over && !still && clock > nextTurn && clock - lastScroll > QUIET_AFTER_SCROLL && attended()) {
      const able = bodies.filter((p) => p.el.dataset.backdrop);
      nextTurn = clock + 1.5; // while it loads
      // The next photograph in the shuffled order, opened from any close-up cut from it.
      const frame = turns.next();
      const from = able.filter((p) => frameOf.get(p) === frame);
      if (from.length) void take(from[Math.floor(Math.random() * from.length)], false);
    }
  }

  // ---- running -------------------------------------------------------------------------------------
  let raf = 0;
  let last = 0;
  let visible = false;
  let paused = false;
  function frame(now: number) {
    // Twenty late frames in a row (not a single hitch, nor a return from a hidden tab): hold still.
    const gap = now - last;
    slowFrames = gap > SLOW_FRAME && gap < 1000 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
    if (slowFrames > 20) still = true;
    step(Math.min(0.05, gap / 1000));
    last = now;
    direct(now);
    draw();
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    const run = visible && !paused && !document.hidden;
    if (run && !raf) {
      if (!started) {
        start();
        nextTurn = clock + FIRST_TURN;
      }
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }
  const seen = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (!visible && taken) release();
      sync();
    },
    { threshold: 0.12 },
  );
  seen.observe(box);
  const sized = new ResizeObserver(() => started && measure());
  sized.observe(stage);
  on(document, "visibilitychange", sync);

  return {
    setPaused(value: boolean) {
      if (value) {
        // Everything settles in its place and holds still, as it would with reduced motion.
        release();
        for (const p of bodies) {
          p.ox = p.oy = 0;
          p.size = p.alpha = 1;
          p.born = Math.min(p.born, clock - ARRIVE);
        }
        root.classList.add("is-paused");
        for (const p of bodies) drawn.delete(p);
        draw();
      } else root.classList.remove("is-paused");
      paused = value;
      sync();
    },
    destroy() {
      abort.abort();
      seen.disconnect();
      sized.disconnect();
      cancelAnimationFrame(raf);
      stage.querySelectorAll(":scope > .living__backdrop").forEach((e) => e.remove());
      stage.classList.remove("is-taken");
      root.classList.remove("is-paused", "is-live");
      for (const p of bodies) p.el.style.transform = p.el.style.opacity = "";
    },
  };
}
