// While the passage (CSuiteGate) is closing, shut, or only just opening, entrances wait, so they play in
// the widening gap between them. html[data-gate] carries the phase.

const shut = (root: HTMLElement) =>
  root.dataset.gate === "closing" || root.dataset.gate === "shut" || (root.dataset.gate === "opening" && root.dataset.gateClear === undefined);

/** Runs `run` now, or once the passage has opened onto the page. Returns a function that calls it off. */
export function whenDoorsOpen(run: () => void): () => void {
  const root = document.documentElement;
  if (!shut(root)) {
    run();
    return () => undefined;
  }
  const watch = new MutationObserver(() => {
    if (shut(root)) return;
    watch.disconnect();
    run();
  });
  watch.observe(root, { attributes: true, attributeFilter: ["data-gate", "data-gate-clear"] });
  return () => watch.disconnect();
}
