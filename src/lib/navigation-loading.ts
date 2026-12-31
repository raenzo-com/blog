export const LOADING_CURSOR_CLASS = "loading-cursor";
export const LOADING_PROBE_ATTR = "data-nav-loading-probe";
export const DEFAULT_NAV_LOADING_TIMEOUT_MS = 2_500;
export const DUPLICATE_CLICK_DEBOUNCE_MS = 400;

export interface NavLinkLike {
  getAttribute(name: string): string | null;
  hasAttribute(name: string): boolean;
  target?: string;
}

export interface LocationLike {
  href: string;
  origin: string;
  pathname: string;
  search: string;
}

export interface NavigationLoadingState {
  start(targetHref: string): boolean;
  clear(): void;
  getPendingHref(): string | null;
}

export interface NavigationLoadingOptions {
  timeoutMs?: number;
  debounceMs?: number;
}

interface EarlyNavLoadingBootstrap {
  pendingHref: string | null;
  cleanup: () => void;
}

declare global {
  interface Window {
    __raen0lEarlyNavLoading?: EarlyNavLoadingBootstrap;
    __raen0lNavLoading?: NavigationLoadingState & { destroy(): void };
    __raen0lStartNavLoading?: (href: string) => boolean;
  }
}

export function normalizeInternalUrl(
  rawHref: string | null | undefined,
  currentLocation: LocationLike,
): string | null {
  const trimmed = rawHref?.trim();
  if (!trimmed || trimmed.startsWith("#")) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed, currentLocation.href);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }

  if (parsed.origin !== currentLocation.origin) {
    return null;
  }

  if (
    parsed.pathname === currentLocation.pathname &&
    parsed.search === currentLocation.search &&
    parsed.hash !== ""
  ) {
    return null;
  }

  // Non-HTML feed/sitemap/asset endpoints may download in-place without navigating
  if (/\.(xml|txt|json|pdf|zip|png|svg|webp|woff2)$/i.test(parsed.pathname)) {
    return null;
  }

  return parsed.href;
}

export function resolveNavigableInternalUrl(
  link: NavLinkLike | null | undefined,
  currentLocation: LocationLike,
): string | null {
  if (!link) return null;

  if (
    link.hasAttribute("data-no-wait-cursor") ||
    link.hasAttribute("download")
  ) {
    return null;
  }

  const target = (link.target || link.getAttribute("target") || "")
    .trim()
    .toLowerCase();
  if (target && target !== "_self") {
    return null;
  }

  return normalizeInternalUrl(link.getAttribute("href"), currentLocation);
}

export function createNavigationLoadingState(
  onToggle: (active: boolean) => void,
  options: NavigationLoadingOptions = {},
): NavigationLoadingState {
  const timeoutMs = options.timeoutMs ?? DEFAULT_NAV_LOADING_TIMEOUT_MS;
  const debounceMs = options.debounceMs ?? DUPLICATE_CLICK_DEBOUNCE_MS;
  let pendingHref: string | null = null;
  let blockedHref: string | null = null;
  let resetTimer: ReturnType<typeof setTimeout> | null = null;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  const clear = () => {
    if (resetTimer !== null) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    pendingHref = null;
    blockedHref = null;
    onToggle(false);
  };

  const start = (targetHref: string): boolean => {
    if (blockedHref === targetHref) {
      return false;
    }

    pendingHref = targetHref;
    blockedHref = targetHref;
    onToggle(true);

    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (debounceMs > 0) {
      debounceTimer = setTimeout(() => {
        debounceTimer = null;
        blockedHref = null;
      }, debounceMs);
    }

    if (resetTimer !== null) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }

    if (timeoutMs > 0) {
      resetTimer = setTimeout(() => {
        resetTimer = null;
        pendingHref = null;
        blockedHref = null;
        onToggle(false);
      }, timeoutMs);
    }

    return true;
  };

  return {
    start,
    clear,
    getPendingHref: () => pendingHref,
  };
}

function getAnchorFromEventTarget(
  target: EventTarget | null,
): HTMLAnchorElement | null {
  const el =
    target instanceof Element
      ? target
      : target instanceof Node
        ? target.parentElement
        : null;
  return el ? el.closest<HTMLAnchorElement>("a[href]") : null;
}

export function initNavigationLoading(
  options: NavigationLoadingOptions = {},
): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return () => {};
  }

  if (window.__raen0lNavLoading) {
    window.__raen0lNavLoading.clear();
    return window.__raen0lNavLoading.destroy;
  }

  let probeEl: HTMLDivElement | null = null;
  let probeRaf1: number | null = null;
  let probeRaf2: number | null = null;

  const removeProbe = () => {
    if (probeRaf1 !== null) {
      cancelAnimationFrame(probeRaf1);
      probeRaf1 = null;
    }
    if (probeRaf2 !== null) {
      cancelAnimationFrame(probeRaf2);
      probeRaf2 = null;
    }
    if (probeEl) {
      probeEl.remove();
      probeEl = null;
    }
  };

  // Chromium/Safari often skip OS cursor repaint when CSS cursor changes while
  // the pointer is stationary. Mounting a brief transparent hit-test probe
  // forces an immediate cursor repaint, then releases pointer-events after two
  // animation frames so the user can still click a different link.
  const triggerCursorRepaintProbe = () => {
    removeProbe();
    const host =
      document.querySelector<HTMLElement>("dialog[open]") ?? document.body;
    if (!host) return;

    const probe = document.createElement("div");
    probe.setAttribute(LOADING_PROBE_ATTR, "true");
    probe.setAttribute("aria-hidden", "true");
    probe.className = "nav-loading-cursor-probe";
    host.appendChild(probe);
    probeEl = probe;

    // Force synchronous style/layout flush so the wait cursor paints on the next frame
    void probe.offsetWidth;

    probeRaf1 = requestAnimationFrame(() => {
      probeRaf1 = null;
      probeRaf2 = requestAnimationFrame(() => {
        probeRaf2 = null;
        if (probeEl) {
          probeEl.style.pointerEvents = "none";
        }
      });
    });
  };

  const setActive = (active: boolean) => {
    document.documentElement.classList.toggle(LOADING_CURSOR_CLASS, active);
    if (document.body) {
      document.body.classList.toggle(LOADING_CURSOR_CLASS, active);
    }

    if (active) {
      triggerCursorRepaintProbe();
    } else {
      removeProbe();
    }
  };

  const state = createNavigationLoadingState(setActive, options);

  // Hand off from the inline <head> early-click listener if a click happened
  // before this module finished initializing (e.g. dev mode or Slow 3G).
  const early = window.__raen0lEarlyNavLoading;
  if (early) {
    const earlyHref = early.pendingHref;
    early.cleanup();
    delete window.__raen0lEarlyNavLoading;
    if (earlyHref) {
      state.start(earlyHref);
    }
  }

  const onClick = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const anchor = getAnchorFromEventTarget(event.target);
    const targetHref = resolveNavigableInternalUrl(anchor, window.location);
    if (!targetHref) return;

    if (!state.start(targetHref)) {
      event.preventDefault();
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && state.getPendingHref() !== null) {
      state.clear();
    }
  };

  const onPageShow = (event: PageTransitionEvent) => {
    // Only clear on bfcache restore (persisted === true); initial page load's
    // pageshow can fire after the user has already clicked a link while fonts/
    // assets were still loading.
    if (event.persisted) {
      state.clear();
    }
  };

  const onClear = () => {
    state.clear();
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      state.clear();
    }
  };

  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("pageshow", onPageShow);
  window.addEventListener("pagehide", onClear);
  document.addEventListener("astro:before-swap", onClear);
  document.addEventListener("astro:after-swap", onClear);
  document.addEventListener("astro:page-load", onClear);

  const destroy = () => {
    state.clear();
    document.removeEventListener("click", onClick);
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pageshow", onPageShow);
    window.removeEventListener("pagehide", onClear);
    document.removeEventListener("astro:before-swap", onClear);
    document.removeEventListener("astro:after-swap", onClear);
    document.removeEventListener("astro:page-load", onClear);
    delete window.__raen0lNavLoading;
    delete window.__raen0lStartNavLoading;
  };

  window.__raen0lNavLoading = { ...state, destroy };
  window.__raen0lStartNavLoading = (rawHref: string): boolean => {
    const normalized = normalizeInternalUrl(rawHref, window.location);
    if (!normalized) return true;
    return state.start(normalized);
  };

  return destroy;
}
