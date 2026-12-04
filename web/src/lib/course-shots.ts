// "The shot": a Korean course photograph opens from where a golf ball lands, once, and stays (openspec
// change c-suite-seamless-korean-course-photos, decisions 5 and 6). CSS draws all of it
// (styles/c-suite.css, "the shot"); this only moves a figure through its states, in data-shot:
//
//   (none)  the photograph, plain. Where every figure starts, and where it stays if no script runs.
//   armed   covered in the wall's green. Only ever given to a figure the visitor has not reached.
//   flying  the ball is in the air, then the view opens.
//   done    the photograph, plain, for good.

import { whenDoorsOpen } from "./c-suite-doors";

/** The ball's flight and the view's opening, in ms. styles/c-suite.css reads them as --flight and --opening. */
export const FLIGHT = 700;
export const OPENING = 1100;
/**
 * How long Program's first photograph waits before its ball is struck, from the moment its arrival may
 * play: the doors finish parting 460 ms in and the title and index settle by about 1.2 s, so the shot is
 * the page's next moment, not one of three at once (motion review, 5 Dec 2026).
 */
export const ARRIVAL_WAIT = 900;
/** How long a photograph on screen may take to load before it is simply shown. */
export const PATIENCE = 3000;
/** The share of a photograph that must be on screen before its ball is struck. */
const ON_SCREEN = 0.35;

/** May this figure be covered? Only if all of it is still below the screen, so nothing seen is ever hidden. */
export const mayArm = (rect: { top: number }, screenHeight: number): boolean => rect.top >= screenHeight;

/** When each ball of a row is struck, in ms: the next leaves as the last one lands. */
export const strikes = (count: number): number[] => Array.from({ length: count }, (_, i) => i * FLIGHT);

const loaded = (img: HTMLImageElement | null): Promise<boolean> =>
  img ? Promise.race([img.decode().then(() => true, () => false), new Promise<boolean>((r) => setTimeout(() => r(false), PATIENCE))]) : Promise.resolve(false);

/** Arms the figures below the screen and plays each when it is reached. Returns the clean-up. */
export function playCourseShots(root: ParentNode = document): () => void {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const figures = Array.from(root.querySelectorAll<HTMLElement>('[data-opens="scroll"]'));
  const undo: (() => void)[] = [];
  let over = false;
  const finish = (f: HTMLElement) => {
    f.dataset.shot = "done";
    f.style.removeProperty("--wait");
  };
  if (still.matches || !("IntersectionObserver" in window)) return () => undefined;

  for (const f of figures) if (f.dataset.shot === undefined && mayArm(f.getBoundingClientRect(), window.innerHeight)) f.dataset.shot = "armed";

  /** A row plays as one while it stands side by side; in one column, or alone, a figure plays by itself. */
  const together = (f: HTMLElement): HTMLElement[] => {
    const row = f.closest<HTMLElement>("[data-shot-row]");
    if (!row) return [f];
    const all = Array.from(row.querySelectorAll<HTMLElement>('[data-opens="scroll"]'));
    const level = all.every((o) => Math.abs(o.offsetTop - all[0].offsetTop) < 2);
    return level ? all : [f];
  };

  const play = async (f: HTMLElement) => {
    const group = together(f).filter((o) => o.dataset.shot === "armed");
    for (const o of group) {
      seen.unobserve(o);
      o.dataset.shot = "ready"; // still covered; taken, so nothing plays it twice
    }
    const ok = await Promise.all(group.map((o) => loaded(o.querySelector("img"))));
    if (over) return;
    group.filter((_, i) => !ok[i]).forEach(finish);
    const flying = group.filter((o, i) => ok[i] && o.dataset.shot === "ready");
    undo.push(
      whenDoorsOpen(() => {
        const at = strikes(flying.length);
        flying.forEach((o, i) => {
          o.style.setProperty("--wait", `${at[i]}ms`);
          o.dataset.shot = "flying";
          const end = window.setTimeout(() => finish(o), at[i] + FLIGHT + OPENING + 120);
          undo.push(() => window.clearTimeout(end));
        });
      }),
    );
  };

  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting && (e.target as HTMLElement).dataset.shot === "armed") void play(e.target as HTMLElement);
    },
    { threshold: ON_SCREEN },
  );
  for (const f of figures) if (f.dataset.shot === "armed") seen.observe(f);

  const onStill = () => {
    if (still.matches) figures.forEach(finish);
  };
  still.addEventListener("change", onStill);

  return () => {
    over = true;
    seen.disconnect();
    still.removeEventListener("change", onStill);
    undo.forEach((u) => u());
    // Left part-way (the page is going, or the effect re-runs): never leave a photograph covered.
    for (const f of figures) if (f.dataset.shot && f.dataset.shot !== "done") delete f.dataset.shot;
  };
}
