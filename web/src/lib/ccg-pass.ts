// While the passage between CCG pages (CcgPassage) is closing, shut, or only just opening, the page's own
// openings wait, so they play as the passage opens rather than unseen behind it. html[data-pass] carries the
// phase, and data-pass-clear marks the moment the lock completes and the page starts to show.

const covered = (root: HTMLElement) =>
  root.dataset.pass === "closing" || root.dataset.pass === "shut" || (root.dataset.pass === "opening" && root.dataset.passClear === undefined);

// Over: idle, or opening with the uncovering all but done (data-pass-ending), so the page's own opening follows
// the last visible change at once rather than after the hole's invisible last stretch (motion review, round 2).
const passing = (root: HTMLElement) => root.dataset.pass !== undefined && root.dataset.pass !== "idle" && root.dataset.passEnding === undefined;

/** Runs `run` once the passage is over (or all but over), with whether it had to wait. Returns a function that calls it off. */
export function whenPassOver(run: (waited: boolean) => void): () => void {
  const root = document.documentElement;
  if (!passing(root)) {
    run(false);
    return () => undefined;
  }
  const watch = new MutationObserver(() => {
    if (passing(root)) return;
    watch.disconnect();
    run(true);
  });
  watch.observe(root, { attributes: true, attributeFilter: ["data-pass", "data-pass-ending"] });
  return () => watch.disconnect();
}

/** Runs `run` now, or once the passage has opened onto the page. Returns a function that calls it off. */
export function whenPassOpen(run: () => void): () => void {
  const root = document.documentElement;
  if (!covered(root)) {
    run();
    return () => undefined;
  }
  const watch = new MutationObserver(() => {
    if (covered(root)) return;
    watch.disconnect();
    run();
  });
  watch.observe(root, { attributes: true, attributeFilter: ["data-pass", "data-pass-clear"] });
  return () => watch.disconnect();
}
