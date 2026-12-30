import { describe, expect, it } from "vitest";
import {
  VIEWPORT_PAD,
  clampViewBox,
  computeFitScale,
  computeReadableScale,
} from "../../src/lib/mermaid-zoom";

describe("mermaid-zoom math helpers", () => {
  it("computes fit scale and keeps readable default at 100% on desktop", () => {
    const natural = { width: 1809, height: 150 };
    const desktopViewport = { width: 670, height: 222 };

    const fit = computeFitScale(natural, desktopViewport);
    expect(fit).toBeCloseTo(670 / (1809 + VIEWPORT_PAD * 2), 4);
    expect(fit).toBeLessThan(0.4);

    const readable = computeReadableScale(natural, desktopViewport);
    expect(readable).toBe(1);
  });

  it("uses 90% readable default on narrow mobile viewports", () => {
    const natural = { width: 1809, height: 150 };
    const mobileViewport = { width: 343, height: 222 };

    expect(computeReadableScale(natural, mobileViewport)).toBe(0.9);
  });

  it("aligns wide horizontal diagram at left start and centers vertically at readable 100% scale", () => {
    const natural = { width: 1809, height: 150 };
    const viewport = { width: 670, height: 222 };

    const vb = clampViewBox(natural, viewport, 1, -VIEWPORT_PAD, -VIEWPORT_PAD);
    expect(vb.x).toBe(-VIEWPORT_PAD);
    expect(vb.y).toBe((150 - 222) / 2);
    expect(vb.width).toBe(670);
    expect(vb.height).toBe(222);
    expect(vb.canPanX).toBe(true);
    expect(vb.canPanY).toBe(false);
  });

  it("centers both axes when zoomed out to fit overview", () => {
    const natural = { width: 1809, height: 150 };
    const viewport = { width: 670, height: 222 };
    const fit = computeFitScale(natural, viewport);

    const vb = clampViewBox(natural, viewport, fit, 999, 999);
    expect(vb.canPanX).toBe(false);
    expect(vb.canPanY).toBe(false);
    expect(vb.x).toBeCloseTo((1809 - vb.width) / 2, 2);
    expect(vb.y).toBeCloseTo((150 - vb.height) / 2, 2);
  });
});
