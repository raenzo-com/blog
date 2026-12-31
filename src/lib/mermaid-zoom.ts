export interface Size {
  width: number;
  height: number;
}

export interface ViewBoxState {
  x: number;
  y: number;
  width: number;
  height: number;
  canPanX: boolean;
  canPanY: boolean;
}

export const VIEWPORT_PAD = 16;
const ZOOM_STEP = 1.25;
const MAX_SCALE = 3;

export function computeFitScale(
  natural: Size,
  viewport: Size,
  pad = VIEWPORT_PAD,
): number {
  if (
    natural.width <= 0 ||
    natural.height <= 0 ||
    viewport.width <= 0 ||
    viewport.height <= 0
  ) {
    return 1;
  }
  const sx = viewport.width / (natural.width + pad * 2);
  const sy = viewport.height / (natural.height + pad * 2);
  return Math.min(1, sx, sy);
}

export function computeReadableScale(
  natural: Size,
  viewport: Size,
  pad = VIEWPORT_PAD,
): number {
  const fit = computeFitScale(natural, viewport, pad);
  const target = viewport.width < 480 ? 0.9 : 1;
  return Math.max(fit, target);
}

export function clampViewBox(
  natural: Size,
  viewport: Size,
  scale: number,
  x: number,
  y: number,
  pad = VIEWPORT_PAD,
): ViewBoxState {
  const safeScale = Math.max(scale, 0.05);
  const vbW = viewport.width / safeScale;
  const vbH = viewport.height / safeScale;
  const totalW = natural.width + pad * 2;
  const totalH = natural.height + pad * 2;

  const canPanX = vbW < totalW - 1;
  const canPanY = vbH < totalH - 1;

  const cx = canPanX
    ? Math.min(Math.max(x, -pad), natural.width + pad - vbW)
    : (natural.width - vbW) / 2;

  const cy = canPanY
    ? Math.min(Math.max(y, -pad), natural.height + pad - vbH)
    : (natural.height - vbH) / 2;

  return { x: cx, y: cy, width: vbW, height: vbH, canPanX, canPanY };
}

export interface MermaidZoomHandle {
  destroy: () => void;
}

export interface MermaidZoomOptions {
  announce?: (message: string) => void;
  /** Layout taken by `measureMermaidFigure` before any figure was mutated; read from the DOM when omitted. */
  measurement?: MermaidZoomMeasurement | null;
}

export interface MermaidZoomMeasurement {
  figureWidth: number;
  viewport: Size;
}

/**
 * Takes the layout reads `attachMermaidZoom` needs, without touching the DOM, so a page
 * with many figures can measure all of them before inserting any controls.
 */
export function measureMermaidFigure(
  figure: HTMLElement,
): MermaidZoomMeasurement | null {
  const stage = figure.querySelector<HTMLElement>("[data-mermaid-stage]");
  if (!stage) return null;
  return {
    figureWidth: figure.clientWidth,
    viewport: {
      width: Math.max(stage.clientWidth, 1),
      height: Math.max(stage.clientHeight, 1),
    },
  };
}

export function attachMermaidZoom(
  figure: HTMLElement,
  options: MermaidZoomOptions = {},
): MermaidZoomHandle | null {
  const { announce, measurement } = options;
  const stage = figure.querySelector<HTMLElement>("[data-mermaid-stage]");
  const controls = figure.querySelector<HTMLElement>(
    "[data-mermaid-zoom-controls]",
  );
  const svg = stage?.querySelector<SVGSVGElement>("svg.pele");
  if (!stage || !controls || !svg) return null;

  const natural: Size = {
    width:
      Number(figure.dataset.naturalWidth) ||
      Number(svg.getAttribute("width")) ||
      0,
    height:
      Number(figure.dataset.naturalHeight) ||
      Number(svg.getAttribute("height")) ||
      0,
  };
  if (natural.width <= 0 || natural.height <= 0) return null;

  const originalViewBox =
    svg.getAttribute("viewBox") ?? `0 0 ${natural.width} ${natural.height}`;

  const measureViewport = (): Size => ({
    width: Math.max(stage.clientWidth, 1),
    height: Math.max(stage.clientHeight, 1),
  });

  // Measure before inserting controls/hints so the initial sync never reads
  // layout after mutating the DOM (which would force a synchronous reflow).
  const initialFigureWidth = measurement?.figureWidth ?? figure.clientWidth;
  const initialViewport = measurement?.viewport ?? measureViewport();

  let active = false;
  let userModified = false;
  let scale = 1;
  let x = -VIEWPORT_PAD;
  let y = 0;
  let canPanX = false;
  let canPanY = false;

  // Header zoom controls (rendered once, shown only when diagram overflows column)
  const zoomOutBtn = document.createElement("button");
  zoomOutBtn.type = "button";
  zoomOutBtn.className = "mermaid-zoom-btn";
  zoomOutBtn.dataset.mermaidZoomOut = "true";
  zoomOutBtn.setAttribute("aria-label", "缩小图表");
  zoomOutBtn.title = "缩小图表 (-)";
  zoomOutBtn.textContent = "−";

  const pctBtn = document.createElement("button");
  pctBtn.type = "button";
  pctBtn.className = "mermaid-zoom-btn mermaid-zoom-pct";
  pctBtn.dataset.mermaidZoomReset = "true";
  pctBtn.setAttribute("aria-label", "重置为默认清晰比例，当前 100%");
  pctBtn.title = "重置为清晰视图 (0)";
  pctBtn.textContent = "100%";

  const zoomInBtn = document.createElement("button");
  zoomInBtn.type = "button";
  zoomInBtn.className = "mermaid-zoom-btn";
  zoomInBtn.dataset.mermaidZoomIn = "true";
  zoomInBtn.setAttribute("aria-label", "放大图表");
  zoomInBtn.title = "放大图表 (+)";
  zoomInBtn.textContent = "+";

  const fitBtn = document.createElement("button");
  fitBtn.type = "button";
  fitBtn.className = "mermaid-zoom-btn";
  fitBtn.dataset.mermaidZoomFit = "true";
  fitBtn.setAttribute("aria-label", "切换全览与清晰视图");
  fitBtn.setAttribute("aria-pressed", "false");
  fitBtn.title = "全览整张图表 (F)";
  fitBtn.textContent = "全览";

  controls.replaceChildren(zoomOutBtn, pctBtn, zoomInBtn, fitBtn);

  // Subtle bottom horizontal pan-position indicator & drag/shortcut cue below diagram canvas
  const finePointerMql =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(pointer: fine)")
      : null;

  const panHint = document.createElement("div");
  panHint.className = "mermaid-zoom-hint";
  panHint.setAttribute("aria-hidden", "true");
  panHint.hidden = true;

  const panHintPointer = document.createElement("span");
  panHintPointer.className = "mermaid-zoom-hint-pointer";
  const panHintKbd = document.createElement("span");
  panHintKbd.className = "mermaid-zoom-hint-kbd";
  panHintKbd.textContent = "方向键平移 · +/- 缩放 · F 全览 · 0 重置";
  panHint.append(panHintPointer, panHintKbd);

  const isApplePlatform =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/i.test(navigator.platform || "");

  const syncPanHintCopy = () => {
    const wheelMod = isApplePlatform ? "⌘" : "Ctrl";
    panHintPointer.textContent = finePointerMql?.matches
      ? `拖拽平移 · ${wheelMod}+滚轮缩放 · 双击切换全览`
      : "拖拽平移 · 双指缩放 · 双击切换全览";
  };
  syncPanHintCopy();

  const panTrack = document.createElement("div");
  panTrack.className = "mermaid-pan-track";
  panTrack.setAttribute("aria-hidden", "true");
  panTrack.hidden = true;
  const panThumb = document.createElement("div");
  panThumb.className = "mermaid-pan-thumb";
  panTrack.append(panThumb);
  stage.append(panTrack);
  stage.insertAdjacentElement("afterend", panHint);

  const getViewport = (): Size => measureViewport();

  const getFitScale = (viewport: Size = getViewport()) =>
    computeFitScale(natural, viewport);
  const getReadableScale = (viewport: Size = getViewport()) =>
    computeReadableScale(natural, viewport);

  const isAtFit = (viewport: Size = getViewport()) => {
    const fit = getFitScale(viewport);
    return Math.abs(scale - fit) <= fit * 0.025;
  };

  const render = (viewport: Size = getViewport()) => {
    if (!active) return;
    const fit = computeFitScale(natural, viewport);
    scale = Math.min(Math.max(scale, fit), MAX_SCALE);

    const vb = clampViewBox(natural, viewport, scale, x, y);
    x = vb.x;
    y = vb.y;
    canPanX = vb.canPanX;
    canPanY = vb.canPanY;

    svg.setAttribute(
      "viewBox",
      `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.width.toFixed(2)} ${vb.height.toFixed(2)}`,
    );

    stage.dataset.zoomScale = String(Math.round(scale * 100));
    // Preserve vertical page scrolling while allowing pinch-zoom gestures; lock both axes only in multi-axis zoomed pan
    stage.style.touchAction =
      canPanY && userModified ? "none" : canPanX ? "pan-y pinch-zoom" : "auto";

    if (isAtFit(viewport) && !userModified) {
      stage.style.height = `${Math.max(96, Math.min(440, Math.round(natural.height * fit + 40)))}px`;
    } else {
      stage.style.height = "";
    }

    const pctText = `${Math.round(scale * 100)}%`;
    pctBtn.textContent = pctText;
    pctBtn.setAttribute("aria-label", `重置为默认清晰比例，当前 ${pctText}`);
    zoomOutBtn.setAttribute(
      "aria-disabled",
      scale <= fit * 1.01 ? "true" : "false",
    );
    zoomInBtn.setAttribute(
      "aria-disabled",
      scale >= MAX_SCALE * 0.99 ? "true" : "false",
    );
    fitBtn.setAttribute("aria-pressed", isAtFit(viewport) ? "true" : "false");

    panHint.hidden = false;
    if (canPanX) {
      const totalW = natural.width + VIEWPORT_PAD * 2;
      const canPanLeft = vb.x > -VIEWPORT_PAD + 2;
      const canPanRight = vb.x + vb.width < natural.width + VIEWPORT_PAD - 2;
      stage.dataset.canPanLeft = canPanLeft ? "true" : "false";
      stage.dataset.canPanRight = canPanRight ? "true" : "false";
      const leftPct = Math.max(
        0,
        Math.min(100, ((vb.x + VIEWPORT_PAD) / totalW) * 100),
      );
      const widthPct = Math.max(
        6,
        Math.min(100 - leftPct, (vb.width / totalW) * 100),
      );
      panTrack.hidden = false;
      panThumb.style.left = `${leftPct.toFixed(2)}%`;
      panThumb.style.width = `${widthPct.toFixed(2)}%`;
    } else {
      delete stage.dataset.canPanLeft;
      delete stage.dataset.canPanRight;
      panTrack.hidden = true;
    }
  };

  const resetToReadable = (modified = true, viewport?: Size) => {
    scale = getReadableScale(viewport);
    x = -VIEWPORT_PAD;
    y = -VIEWPORT_PAD;
    userModified = modified;
    render(viewport);
  };

  const fitAll = (modified = true, viewport?: Size) => {
    scale = getFitScale(viewport);
    x = -VIEWPORT_PAD;
    y = -VIEWPORT_PAD;
    userModified = modified;
    render(viewport);
  };

  const zoomAt = (nextScale: number, clientX?: number, clientY?: number) => {
    if (!active) return;
    const viewport = getViewport();
    const fit = computeFitScale(natural, viewport);
    const clampedScale = Math.min(Math.max(nextScale, fit), MAX_SCALE);

    const rect = stage.getBoundingClientRect();
    const px = clientX !== undefined ? clientX - rect.left : rect.width / 2;
    const py = clientY !== undefined ? clientY - rect.top : rect.height / 2;

    const svgX = x + px / scale;
    const svgY = y + py / scale;

    scale = clampedScale;
    x = svgX - px / scale;
    y = svgY - py / scale;
    userModified = true;
    render(viewport);
  };

  const panBy = (dxPx: number, dyPx: number): boolean => {
    if (!active) return false;
    const prevX = x;
    const prevY = y;
    x -= dxPx / scale;
    y -= dyPx / scale;
    userModified = true;
    render();
    return Math.abs(x - prevX) > 0.01 || Math.abs(y - prevY) > 0.01;
  };

  const activate = (viewport?: Size) => {
    if (active) return;
    active = true;
    stage.dataset.zoomActive = "true";
    stage.setAttribute("tabindex", "0");
    stage.setAttribute("role", "region");
    stage.setAttribute("aria-label", "可拖拽缩放的 Mermaid 图表画布");
    stage.setAttribute(
      "aria-keyshortcuts",
      "+ - 0 f ArrowUp ArrowDown ArrowLeft ArrowRight",
    );
    controls.hidden = false;
    syncPanHintCopy();
    resetToReadable(false, viewport);
  };

  const deactivate = () => {
    if (!active) return;
    active = false;
    delete stage.dataset.zoomActive;
    delete stage.dataset.zoomScale;
    delete stage.dataset.dragging;
    delete stage.dataset.canPanLeft;
    delete stage.dataset.canPanRight;
    stage.removeAttribute("tabindex");
    stage.removeAttribute("role");
    stage.removeAttribute("aria-label");
    stage.removeAttribute("aria-keyshortcuts");
    stage.style.touchAction = "";
    stage.style.height = "";
    controls.hidden = true;
    panHint.hidden = true;
    panTrack.hidden = true;
    svg.setAttribute("viewBox", originalViewBox);
  };

  const syncMode = (initial?: { viewport: Size; figureWidth: number }) => {
    // Only auto-activate pan/zoom for wide horizontal diagrams or extreme overflows;
    // normal vertical flowcharts scale fluidly to mobile width without clipping or scroll traps.
    const viewport = initial?.viewport;
    const figureWidth = initial ? initial.figureWidth : figure.clientWidth;
    const availableWidth = Math.max(figureWidth - 32, 1);
    const isWideDiagram = figure.dataset.wideDiagram === "true";
    const needsZoom = isWideDiagram
      ? natural.width > availableWidth * 1.05
      : natural.width > availableWidth * 1.85;
    if (needsZoom) {
      if (!active) {
        activate(viewport);
      } else if (!userModified) {
        syncPanHintCopy();
        resetToReadable(false, viewport);
      } else if (isAtFit(viewport)) {
        fitAll(true, viewport);
      } else {
        render(viewport);
      }
    } else if (active) {
      deactivate();
    }
  };

  // Button actions (respect aria-disabled without dropping keyboard focus)
  const announceZoom = () => {
    announce?.(`图表缩放至 ${Math.round(scale * 100)}%`);
  };
  const onZoomInClick = () => {
    if (zoomInBtn.getAttribute("aria-disabled") === "true") return;
    zoomAt(scale * ZOOM_STEP);
    announceZoom();
  };
  const onZoomOutClick = () => {
    if (zoomOutBtn.getAttribute("aria-disabled") === "true") return;
    zoomAt(scale / ZOOM_STEP);
    announceZoom();
  };
  const onPctClick = () => {
    resetToReadable();
    announce?.(`已重置为清晰视图（${Math.round(scale * 100)}%）`);
  };
  const onFitClick = () => {
    if (isAtFit()) {
      resetToReadable();
      announce?.(`已切换为清晰视图（${Math.round(scale * 100)}%）`);
    } else {
      fitAll();
      announce?.(`已切换为全览视图（${Math.round(scale * 100)}%）`);
    }
  };

  zoomInBtn.addEventListener("click", onZoomInClick);
  zoomOutBtn.addEventListener("click", onZoomOutClick);
  pctBtn.addEventListener("click", onPctClick);
  fitBtn.addEventListener("click", onFitClick);

  // Pointer drag & two-finger pinch
  const pointers = new Map<number, { x: number; y: number }>();
  let pinchDistance = 0;

  const getPinchMetrics = () => {
    const [a, b] = [...pointers.values()];
    return {
      distance: Math.hypot(a.x - b.x, a.y - b.y),
      cx: (a.x + b.x) / 2,
      cy: (a.y + b.y) / 2,
    };
  };

  const onPointerDown = (e: PointerEvent) => {
    if (!active) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2) {
      pinchDistance = getPinchMetrics().distance;
      stage.setPointerCapture?.(e.pointerId);
      stage.dataset.dragging = "true";
    } else if (e.pointerType === "mouse" && (canPanX || canPanY)) {
      stage.setPointerCapture?.(e.pointerId);
      stage.dataset.dragging = "true";
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!active) return;
    const prev = pointers.get(e.pointerId);
    if (!prev) return;

    if (pointers.size === 2) {
      const before = getPinchMetrics();
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const after = getPinchMetrics();
      if (pinchDistance > 0 && before.distance > 0 && after.distance > 0) {
        zoomAt(scale * (after.distance / before.distance), after.cx, after.cy);
      }
      panBy(after.cx - before.cx, after.cy - before.cy);
      return;
    }

    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (e.pointerType === "mouse" || (canPanY && userModified)) {
      panBy(dx, dy);
    } else if (canPanX && Math.abs(dx) > Math.abs(dy)) {
      stage.dataset.dragging = "true";
      panBy(dx, 0);
    }
  };

  const onPointerEnd = (e: PointerEvent) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) {
      pinchDistance = 0;
    }
    if (pointers.size === 0) {
      delete stage.dataset.dragging;
    }
  };

  const onWheel = (e: WheelEvent) => {
    if (!active) return;
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = Math.min(Math.max(-e.deltaY, -36), 36);
      zoomAt(scale * 2 ** (delta * 0.015), e.clientX, e.clientY);
      return;
    }
    if (e.shiftKey && canPanX) {
      e.preventDefault();
      const delta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      panBy(-delta, 0);
      return;
    }
    if (
      canPanX &&
      Math.abs(e.deltaX) > Math.abs(e.deltaY) &&
      Math.abs(e.deltaX) > 0
    ) {
      const moved = panBy(-e.deltaX, 0);
      if (moved) {
        e.preventDefault();
      }
    }
  };

  const onDblClick = (e: MouseEvent) => {
    if (!active) return;
    e.preventDefault();
    if (isAtFit()) {
      resetToReadable();
    } else {
      fitAll();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!active || e.ctrlKey || e.metaKey || e.altKey) return;
    const step = 64;
    switch (e.key) {
      case "+":
      case "=":
        zoomAt(scale * ZOOM_STEP);
        announceZoom();
        break;
      case "-":
        zoomAt(scale / ZOOM_STEP);
        announceZoom();
        break;
      case "0":
        resetToReadable();
        announce?.(`已重置为清晰视图（${Math.round(scale * 100)}%）`);
        break;
      case "f":
      case "F":
        onFitClick();
        break;
      case "ArrowLeft":
        panBy(step, 0);
        break;
      case "ArrowRight":
        panBy(-step, 0);
        break;
      case "ArrowUp":
        panBy(0, step);
        break;
      case "ArrowDown":
        panBy(0, -step);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerup", onPointerEnd);
  stage.addEventListener("pointercancel", onPointerEnd);
  stage.addEventListener("wheel", onWheel, { passive: false });
  stage.addEventListener("dblclick", onDblClick);
  stage.addEventListener("keydown", onKeyDown);

  let ro: ResizeObserver | undefined;
  if ("ResizeObserver" in window) {
    ro = new ResizeObserver(() => {
      syncMode();
    });
    ro.observe(figure);
  }

  finePointerMql?.addEventListener?.("change", syncPanHintCopy);

  syncMode({ viewport: initialViewport, figureWidth: initialFigureWidth });

  return {
    destroy() {
      ro?.disconnect();
      finePointerMql?.removeEventListener?.("change", syncPanHintCopy);
      zoomInBtn.removeEventListener("click", onZoomInClick);
      zoomOutBtn.removeEventListener("click", onZoomOutClick);
      pctBtn.removeEventListener("click", onPctClick);
      fitBtn.removeEventListener("click", onFitClick);
      stage.removeEventListener("pointerdown", onPointerDown);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerup", onPointerEnd);
      stage.removeEventListener("pointercancel", onPointerEnd);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("dblclick", onDblClick);
      stage.removeEventListener("keydown", onKeyDown);
      deactivate();
      panHint.remove();
      panTrack.remove();
      controls.replaceChildren();
    },
  };
}
