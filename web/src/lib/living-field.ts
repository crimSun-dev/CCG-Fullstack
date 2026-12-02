// The life of a living photo field, kept formal: each photograph rises gently into its place, then
// drifts very slowly, with a little depth as the page scrolls. One may swell into the photograph
// behind its section and settle back; while it is there, the others step out of its way. No dependency. Nothing runs while the field is off screen, the
// tab is hidden, or the visitor has paused it.

export type Backdrop = { focus: string; src: string; srcset: string; id: string };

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
const FIRST_TURN = 3.6; // s after arriving before a photo takes the section by itself
const HOLD = 5; // s it stays
const REST = 2.6; // s the photographs are all back between one turn and the next
const ARRIVE = 1.2; // s each photo takes to rise into place
const STAGGER = 0.14; // s between one arrival and the next
const SWELL = 1100; // ms to grow into the backdrop
const FULL = "scale(1.15)"; // past the edges, so its soft border ends off the section
const PARALLAX = 22; // px at most
const DEPTHS = [0.9, -0.5, 0.4, -0.9, 0.6, -0.3];
const SLOW_FRAME = 40; // ms: a device that keeps missing frames this long is struggling
const QUIET_AFTER_SCROLL = 1.2; // s: no photograph takes the section by itself during or just after a scroll
const ease = (a: number) => 1 - (1 - a) ** 3;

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
  let lastScroll = -Infinity, slowFrames = 0, still = false;
  on(window, "scroll", () => (lastScroll = clock));

  // ---- one photograph takes the section, then settles back -----------------------------------------
  let taken: Body | null = null;
  let byHand = false;
  let takenAt = 0;
  let nextTurn = Infinity;
  let turnIndex = 0;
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
    layer.append(img);
    stage.prepend(layer);
    const s = layer.getBoundingClientRect(); // it may reach past the section's own edges
    const cx = r.left + r.width / 2 - s.left;
    const cy = r.top + r.height / 2 - s.top;
    const from = `translate(${cx - s.width / 2}px, ${cy - s.height / 2}px) scale(${Math.max(r.width / s.width, r.height / s.height)})`;
    layer.dataset.from = from;
    img.animate([{ transform: from, opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: FULL, opacity: 1 }], {
      duration: SWELL,
      easing: "cubic-bezier(0.22, 0.8, 0.2, 1)",
      fill: "both",
    });
    stage.classList.add("is-taken");
  }

  function drop(shrink: boolean) {
    const old = layer;
    layer = null;
    taken = null;
    if (!old) return;
    const img = old.firstElementChild as HTMLElement;
    const out = img.animate(
      shrink
        ? [{ transform: FULL, opacity: 1 }, { opacity: 1, offset: 0.6 }, { transform: old.dataset.from!, opacity: 0 }]
        : [{ opacity: 1 }, { opacity: 0 }],
      { duration: shrink ? SWELL * 0.8 : 500, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "both" },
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
      const transform = `translate(${p.ox.toFixed(1)}px, ${p.oy.toFixed(1)}px) scale(${p.size.toFixed(3)})`;
      const opacity = p.alpha.toFixed(2);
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
      if (able.length) void take(able[(turnIndex = (turnIndex + 3) % able.length)], false);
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
        nextTurn = clock + FIRST_TURN + STAGGER * bodies.length;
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
