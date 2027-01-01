/**
 * Scrolls `target` to the top of the viewport and keeps it there while deferred content
 * renders around it.
 *
 * `scrollIntoView` on a target inside `content-visibility: auto` blocks aims at the
 * placeholder sizes of the unrendered blocks above it. The browser's scroll anchoring
 * keeps *an* anchor node steady once those blocks render, but that node is not always
 * the target (and right after a client-side navigation the adjustment does not come at
 * all), so the target's position is re-checked every frame for a short while and the
 * scroll repeated if it drifted. Stops as soon as the reader scrolls or presses a key.
 */
const SETTLE_MS = 1000;
const DRIFT_PX = 1;
const READER_INPUT = ["wheel", "touchstart", "keydown", "mousedown"] as const;

export function scrollIntoViewAndSettle(target: HTMLElement): void {
  if (!target.isConnected) return;
  target.scrollIntoView({ block: "start" });

  const expectedTop = () =>
    parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const startedAt = performance.now();
  let frameId = 0;

  const stop = () => {
    window.cancelAnimationFrame(frameId);
    for (const type of READER_INPUT) {
      window.removeEventListener(type, stop, true);
    }
  };

  const tick = () => {
    if (!target.isConnected || performance.now() - startedAt > SETTLE_MS) {
      stop();
      return;
    }
    if (
      Math.abs(target.getBoundingClientRect().top - expectedTop()) > DRIFT_PX
    ) {
      target.scrollIntoView({ block: "start" });
    }
    frameId = window.requestAnimationFrame(tick);
  };

  for (const type of READER_INPUT) {
    window.addEventListener(type, stop, { capture: true, passive: true });
  }
  frameId = window.requestAnimationFrame(tick);
}
