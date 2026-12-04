// Which devices get the site's continuous motion (the drifting ground and close-ups, the pointer light,
// the header's running light, the orbit's turn) and which hold it still.
//
// The test is "is there a touchscreen", not "is the main pointer a mouse": a tablet with a keyboard cover
// and touchpad, or in desktop mode, reports a fine main pointer and was given the whole desktop workload,
// which is why the owner's Samsung tablet kept stuttering after the touch-screen fixes (motion-stability,
// D-26). site.css writes the same two queries out in full; tests/unit/pointer-gates.test.ts holds them
// together.

/** A mouse or trackpad, and no touchscreen at all: continuous motion runs. */
export const DESKTOP_POINTER = "(hover: hover) and (pointer: fine) and (not (any-pointer: coarse))";
/** Any touchscreen, whatever else is attached: decoration holds still and is drawn as few layers as it can be. */
export const TOUCH_DEVICE = "(hover: none), (pointer: coarse), (any-pointer: coarse)";

export const isDesktopPointer = (): boolean => typeof matchMedia === "function" && matchMedia(DESKTOP_POINTER).matches;
