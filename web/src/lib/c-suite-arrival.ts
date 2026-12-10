// Arriving from CCG's C-Suite logo button through the passage (c-suite-site: "Arriving from CCG's C-Suite
// button opens through the passage"). The button leaves a one-shot mark in sessionStorage as it is
// pressed; the C-Suite root layout's head script reads it before first paint and shuts the gate, and
// CSuiteGate opens it once the page has painted. Any other visit finds no mark and opens plainly.
// No imports on purpose: the CCG button reads this too.

/** The sessionStorage key the button writes, holding the press time in ms. */
export const ARRIVAL_KEY = "c-suite:enter";
/** A mark older than this is stale and ignored (a press whose navigation never happened). */
export const ARRIVAL_FRESH_MS = 10_000;
/** The passage's safety give-up: it never stays shut longer than this. */
export const GATE_GIVE_UP_MS = 6000;
/** The window property holding the head script's fallback timer, which the gate cancels on adopting. */
export const ARRIVAL_FALLBACK = "__csGateFallback";

type Click = {
  defaultPrevented: boolean;
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
};

/** Whether a click on the button is the plain, same-tab press that should open through the passage. */
export function marksArrival(click: Click): boolean {
  return !click.defaultPrevented && click.button === 0 && !click.metaKey && !click.ctrlKey && !click.shiftKey && !click.altKey;
}

/** Leaves the mark. Storage that refuses the write (some private modes) is ignored: the link still goes. */
export function markArrival(storage: Pick<Storage, "setItem"> | undefined = globalThis.sessionStorage, now = Date.now()) {
  try {
    storage?.setItem(ARRIVAL_KEY, String(now));
  } catch {
    // no mark, so the page opens plainly
  }
}

/**
 * Runs in the C-Suite root layout's <head>, before first paint. A fresh mark shuts the gate at once,
 * so the page is never seen uncovered first; any mark is removed, so a reload opens plainly. If the
 * gate never adopts the arrival (a script failed), the fallback opens the page after the give-up.
 */
export const ARRIVAL_SCRIPT = `(function(){try{var s=sessionStorage,t=Number(s.getItem(${JSON.stringify(ARRIVAL_KEY)})),a=Date.now()-t;s.removeItem(${JSON.stringify(ARRIVAL_KEY)});if(t>0&&a>=0&&a<${ARRIVAL_FRESH_MS}){var d=document.documentElement;d.dataset.gate="shut";window.${ARRIVAL_FALLBACK}=setTimeout(function(){if(d.dataset.gate==="shut")d.dataset.gate="idle"},${GATE_GIVE_UP_MS})}}catch(e){}})()`;
