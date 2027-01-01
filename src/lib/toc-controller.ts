const XL_MEDIA_QUERY = "(min-width: 1280px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export interface TocController {
  destroy: () => void;
  closeDropdown?: () => void;
}

export interface TocControllerOptions {
  /**
   * Scrolls a heading to the top of the viewport and keeps it there while the Article
   * Body's deferred blocks render. Passed in by `enhanceArticleProse` so this lazy chunk
   * shares no module with the page's inlined script (a shared module would become an
   * extra request and a second copy of the enhancements).
   */
  scrollToTarget?: (target: HTMLElement) => void;
}

// The live controller for the current Article Body, shared with the header's search dialog.
declare global {
  interface Window {
    __raen0lTocController?: TocController;
  }
}

interface HeadingEntry {
  slug: string;
  text: string;
  element: HTMLElement;
}

export function initArticleToc(
  articleEl: HTMLElement,
  options: TocControllerOptions = {},
): TocController {
  const scrollToTarget =
    options.scrollToTarget ??
    ((target: HTMLElement) => target.scrollIntoView({ block: "start" }));
  const railLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(
      'a[data-toc-link][data-toc-variant="rail"]',
    ),
  );
  const topLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(
      'a[data-toc-link][data-toc-variant="top"]',
    ),
  );

  const sourceLinks = railLinks.length > 0 ? railLinks : topLinks;
  if (sourceLinks.length === 0) {
    return { destroy: () => {} };
  }

  const headings: HeadingEntry[] = [];
  for (const link of sourceLinks) {
    const slug = link.dataset.tocLink ?? "";
    if (!slug) continue;
    const el = document.getElementById(slug);
    if (!el) continue;
    headings.push({
      slug,
      text: (link.textContent ?? "").trim(),
      element: el,
    });
  }

  if (headings.length === 0) {
    return { destroy: () => {} };
  }

  const topShell = document.querySelector<HTMLElement>("[data-toc-top-shell]");
  const topNav = document.querySelector<HTMLElement>("[data-toc-top-nav]");
  const topDetails = document.querySelector<HTMLElement>(
    "[data-toc-top-details]",
  );
  const topSummary = document.querySelector<HTMLElement>(
    "[data-toc-top-summary]",
  );
  const topPanel = document.querySelector<HTMLElement>("[data-toc-top-panel]");
  const topFadeTop = document.querySelector<HTMLElement>(
    "[data-toc-top-fade-top]",
  );
  const topFade = document.querySelector<HTMLElement>("[data-toc-top-fade]");
  const topScrim = document.querySelector<HTMLElement>("[data-toc-top-scrim]");
  const topLabel = document.querySelector<HTMLElement>(
    "[data-toc-current-label]",
  );
  const topCount = document.querySelector<HTMLElement>(
    "[data-toc-progress-count]",
  );
  const railAside = document.querySelector<HTMLElement>("[data-toc-rail]");
  const railScroll = document.querySelector<HTMLElement>(
    "[data-toc-rail-scroll]",
  );
  const railIndicator = document.querySelector<HTMLElement>(
    "[data-toc-rail-indicator]",
  );

  const siteHeader = document.querySelector<HTMLElement>("body > header");
  const siteHeaderBar = siteHeader?.querySelector<HTMLElement>(
    ":scope > .zed-shell-grid",
  );

  const xlMql = window.matchMedia(XL_MEDIA_QUERY);
  const isRailMode = () =>
    railAside ? getComputedStyle(railAside).display !== "none" : xlMql.matches;
  const reducedMotionMql = window.matchMedia(REDUCED_MOTION_QUERY);
  const prefersReducedMotion = () => reducedMotionMql.matches;

  const defaultTopLabel = topLabel?.dataset.defaultText || "目录";

  // While the panel is open, everything under its scrim leaves the tab order: the
  // shell's siblings inside <main> (Article header, divider, section) and the footer.
  // The shell itself stays operable; the site header sits above the scrim and stays live.
  const inertTargets: HTMLElement[] = [];
  if (topShell?.parentElement) {
    for (const sibling of Array.from(topShell.parentElement.children)) {
      if (sibling !== topShell && sibling instanceof HTMLElement) {
        inertTargets.push(sibling);
      }
    }
  }
  const footerEl = document.querySelector<HTMLElement>("body > footer");
  if (footerEl) inertTargets.push(footerEl);
  const setPageInert = (value: boolean) => {
    const mobileDrawer = document.getElementById("mobile-nav-drawer");
    const mobileDrawerOpen = Boolean(mobileDrawer && !mobileDrawer.hidden);
    for (const el of inertTargets) {
      if (!value && mobileDrawerOpen && el === footerEl) continue;
      el.inert = value;
    }
  };

  let headerHeight = 57;
  let topBarHeight = 44;
  let articleTop = 0;
  let articleHeight = 0;
  let currentScrollIndex = -2;
  let rafId: number | null = null;
  let isDropdownOpen = Boolean(topPanel && !topPanel.hidden);
  let transitionCleanup: (() => void) | null = null;

  if (topDetails) {
    topDetails.dataset.tocState = isDropdownOpen ? "open" : "closed";
  }
  if (topSummary) {
    topSummary.setAttribute("aria-expanded", isDropdownOpen ? "true" : "false");
  }

  function syncChromeMetrics() {
    if (siteHeaderBar) {
      const rect = siteHeaderBar.getBoundingClientRect();
      if (rect.height > 0) {
        headerHeight = Math.round(rect.height + 1);
      }
    } else if (siteHeader) {
      const rect = siteHeader.getBoundingClientRect();
      if (rect.height > 0) {
        headerHeight = Math.round(rect.height);
      }
    }

    document.documentElement.style.setProperty(
      "--site-header-height",
      `${headerHeight}px`,
    );
    if (topShell) {
      topShell.style.setProperty("--site-header-height", `${headerHeight}px`);
    }

    if (topSummary) {
      const rect = topSummary.getBoundingClientRect();
      if (rect.height > 0) {
        topBarHeight = Math.round(rect.height);
        if (topShell) {
          topShell.style.setProperty("--toc-top-height", `${topBarHeight}px`);
        }
      }
    }

    const scrollOffset = getScrollOffset() + 8;
    articleEl.style.setProperty("--article-scroll-margin", `${scrollOffset}px`);
    document.documentElement.style.setProperty(
      "--page-scroll-padding-top",
      `${scrollOffset}px`,
    );
  }

  function syncArticleMetrics() {
    const rect = articleEl.getBoundingClientRect();
    articleTop = rect.top + window.scrollY;
    articleHeight = articleEl.offsetHeight;
  }

  function getScrollOffset(): number {
    if (isRailMode()) {
      return headerHeight + 24;
    }
    return headerHeight + topBarHeight + 14;
  }

  function scrollLinkIntoContainer(
    container: HTMLElement | null,
    link: HTMLAnchorElement | undefined,
    smooth: boolean,
  ) {
    if (!container || !link) return;
    if (container.scrollHeight <= container.clientHeight + 2) return;

    const containerRect = container.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const targetTop =
      linkRect.top -
      containerRect.top +
      container.scrollTop -
      container.clientHeight / 2 +
      linkRect.height / 2;

    container.scrollTo({
      top: Math.max(0, targetTop),
      behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto",
    });
  }

  function updateRailIndicator(railIndex: number) {
    if (!railScroll || !railIndicator || !isRailMode()) return;
    const activeLink = railLinks[railIndex];
    if (!activeLink) {
      railIndicator.style.opacity = "0";
      return;
    }

    const scrollRect = railScroll.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    if (linkRect.height === 0) {
      railIndicator.style.opacity = "0";
      return;
    }

    const inset = 3;
    const top = linkRect.top - scrollRect.top + railScroll.scrollTop + inset;
    const height = Math.max(linkRect.height - inset * 2, 14);

    railIndicator.style.top = `${top}px`;
    railIndicator.style.height = `${height}px`;
    railIndicator.style.opacity = "1";
  }

  function isPastArticleBottom(): boolean {
    const triggerY = getScrollOffset() + 12;
    return (
      articleHeight > 0 &&
      window.scrollY + triggerY >= articleTop + articleHeight
    );
  }

  // Past the Article Body the sticky bar parks itself (visibility only, so its
  // height stays in flow and nothing shifts); it returns when the reader scrolls back up.
  function syncTopShellVisibility() {
    if (!topShell) return;
    if (isPastArticleBottom()) {
      if (isDropdownOpen) closeDropdown(false);
      topShell.dataset.pastArticle = "true";
    } else {
      delete topShell.dataset.pastArticle;
    }
  }

  function computeActiveIndex(): number {
    const triggerY = getScrollOffset() + 12;

    const maxScrollY =
      document.documentElement.scrollHeight - window.innerHeight;
    const atPageBottom = maxScrollY > 0 && window.scrollY >= maxScrollY - 4;
    const pastArticleBottom = isPastArticleBottom();

    if (atPageBottom || pastArticleBottom) {
      return headings.length - 1;
    }

    let active = -1;
    for (let i = 0; i < headings.length; i++) {
      if (headings[i].element.getBoundingClientRect().top <= triggerY) {
        active = i;
      } else {
        break;
      }
    }
    return active;
  }

  function applyActiveState(activeIndex: number, initial = false) {
    if (activeIndex === currentScrollIndex && !initial) return;
    currentScrollIndex = activeIndex;

    const activeSlug = activeIndex >= 0 ? headings[activeIndex].slug : null;
    // Before the first heading is reached nothing is current: no rail link is
    // marked and the indicator stays parked, so rail and bar agree with each other.
    const railSlug = activeSlug;

    for (const link of topLinks) {
      const isActive =
        activeSlug !== null && link.dataset.tocLink === activeSlug;
      link.dataset.active = isActive ? "true" : "false";
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }

    for (const link of railLinks) {
      const isActive = railSlug !== null && link.dataset.tocLink === railSlug;
      link.dataset.active = isActive ? "true" : "false";
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }

    if (topLabel) {
      topLabel.textContent =
        activeIndex >= 0 ? headings[activeIndex].text : defaultTopLabel;
    }
    if (topCount) {
      if (activeIndex >= 0) {
        topCount.textContent = `第 ${activeIndex + 1} / ${headings.length} 节`;
        topCount.hidden = false;
      } else {
        topCount.textContent = "";
        topCount.hidden = true;
      }
    }

    updateRailIndicator(activeIndex);
    if (isRailMode()) {
      scrollLinkIntoContainer(railScroll, railLinks[activeIndex], !initial);
    } else if (isDropdownOpen && activeIndex >= 0) {
      scrollLinkIntoContainer(topPanel, topLinks[activeIndex], !initial);
    }
  }

  function clearTransition() {
    if (transitionCleanup) {
      transitionCleanup();
      transitionCleanup = null;
    }
  }

  function syncTopPanelFade() {
    if (!topPanel) return;
    const hasOverflow = topPanel.scrollHeight > topPanel.clientHeight + 4;
    const atTop = topPanel.scrollTop <= 4;
    const atBottom =
      topPanel.scrollTop + topPanel.clientHeight >= topPanel.scrollHeight - 4;
    if (topFadeTop) {
      topFadeTop.hidden = !isDropdownOpen || !hasOverflow || atTop;
    }
    if (topFade) {
      topFade.hidden = !isDropdownOpen || !hasOverflow || atBottom;
    }
  }

  function syncScrimTop() {
    if (!topScrim || !topSummary) return;
    const bottom = Math.max(
      0,
      Math.round(topSummary.getBoundingClientRect().bottom),
    );
    topScrim.style.setProperty("--toc-scrim-top", `${bottom}px`);
  }

  function openDropdown() {
    if (!topDetails || !topPanel || isDropdownOpen) return;
    clearTransition();
    isDropdownOpen = true;
    topDetails.dataset.tocState = "open";
    topPanel.hidden = false;
    topSummary?.setAttribute("aria-expanded", "true");
    document.documentElement.dataset.tocOpen = "true";
    syncScrimTop();
    if (topScrim) topScrim.hidden = false;
    setPageInert(true);

    const scrollActive = () => {
      if (currentScrollIndex >= 0) {
        scrollLinkIntoContainer(topPanel, topLinks[currentScrollIndex], false);
      }
      syncTopPanelFade();
    };

    if (prefersReducedMotion()) {
      topPanel.style.maxHeight = "";
      scrollActive();
      return;
    }

    const maxPx = Math.round(window.innerHeight * 0.55);
    topPanel.style.maxHeight = "0px";
    // Force layout flush before transitioning max-height
    void topPanel.offsetHeight;
    const targetHeight = Math.min(topPanel.scrollHeight, maxPx);
    topPanel.style.maxHeight = `${targetHeight}px`;

    const finish = () => {
      clearTransition();
      if (topPanel && isDropdownOpen) {
        topPanel.style.maxHeight = "";
        scrollActive();
      }
    };

    const onEnd = (event: TransitionEvent) => {
      if (event.target === topPanel && event.propertyName === "max-height") {
        finish();
      }
    };

    const timer = window.setTimeout(finish, 320);
    topPanel.addEventListener("transitionend", onEnd);
    transitionCleanup = () => {
      window.clearTimeout(timer);
      topPanel.removeEventListener("transitionend", onEnd);
    };
  }

  function closeDropdown(restoreFocus = false) {
    if (!topDetails || !topPanel || !isDropdownOpen) return;
    clearTransition();
    isDropdownOpen = false;
    topDetails.dataset.tocState = "closed";
    topSummary?.setAttribute("aria-expanded", "false");
    delete document.documentElement.dataset.tocOpen;
    if (topScrim) topScrim.hidden = true;
    if (topFadeTop) topFadeTop.hidden = true;
    if (topFade) topFade.hidden = true;
    setPageInert(false);

    const finalize = () => {
      clearTransition();
      if (topPanel && !isDropdownOpen) {
        topPanel.hidden = true;
        topPanel.style.maxHeight = "";
      }
    };

    if (prefersReducedMotion()) {
      finalize();
    } else {
      const currentHeight = topPanel.getBoundingClientRect().height;
      topPanel.style.maxHeight = `${currentHeight}px`;
      void topPanel.offsetHeight;
      topPanel.style.maxHeight = "0px";

      const onEnd = (event: TransitionEvent) => {
        if (event.target === topPanel && event.propertyName === "max-height") {
          finalize();
        }
      };

      const timer = window.setTimeout(finalize, 320);
      topPanel.addEventListener("transitionend", onEnd);
      transitionCleanup = () => {
        window.clearTimeout(timer);
        topPanel.removeEventListener("transitionend", onEnd);
      };
    }

    if (restoreFocus && topSummary) {
      topSummary.focus();
    }
  }

  function updateOnScroll() {
    rafId = null;
    if (isDropdownOpen) {
      syncScrimTop();
    }
    syncTopShellVisibility();
    applyActiveState(computeActiveIndex(), false);
  }

  function scheduleScrollUpdate() {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(updateOnScroll);
  }

  function handleSummaryClick(event: MouseEvent) {
    event.preventDefault();
    if (isDropdownOpen) {
      closeDropdown(false);
    } else {
      openDropdown();
    }
  }

  function handleTocLinkClick(event: MouseEvent) {
    const link = event.currentTarget as HTMLAnchorElement | null;
    const slug = link?.dataset.tocLink;
    if (!slug) return;
    const target = document.getElementById(slug);
    if (!target) return;

    event.preventDefault();
    if (link.dataset.tocVariant === "top" && isDropdownOpen) {
      closeDropdown(false);
    }

    const currentHashSlug = decodeURIComponent(window.location.hash.slice(1));
    // The new hash entry keeps the ClientRouter's history state (index + sequence): an entry
    // pushed with `null` is one the router skips on Back/Forward, leaving the previous page's DOM
    // under this Post's URL.
    const nextState = history.state;
    if (currentHashSlug !== slug) {
      history.pushState(nextState, "", `#${slug}`);
    } else {
      history.replaceState(nextState, "", `#${slug}`);
    }

    if (!target.hasAttribute("tabindex")) {
      target.setAttribute("tabindex", "-1");
    }
    target.focus({ preventScroll: true });

    // scrollIntoView lets the browser lay out the target's skipped ancestors and
    // scroll-anchor the target under its scroll-margin-top. A computed scrollTo offset
    // (or a smooth animation) would aim at the estimated position of unrendered blocks
    // and land hundreds of pixels off once they render. Deferred to the next frame so
    // the click's own focus/close state settles before the browser picks the scroll anchor.
    window.requestAnimationFrame(() => {
      scrollToTarget(target);
    });
  }

  function handleDocumentClick(event: MouseEvent) {
    if (!isDropdownOpen || !topNav) return;
    const target = event.target as Node | null;
    if (target && (target === topScrim || !topNav.contains(target))) {
      closeDropdown(false);
    }
  }

  function handleDocumentKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && isDropdownOpen) {
      event.preventDefault();
      closeDropdown(true);
    }
  }

  function handleResize() {
    if (isRailMode() && isDropdownOpen) {
      closeDropdown(false);
    }
    syncChromeMetrics();
    syncArticleMetrics();
    if (isDropdownOpen) {
      syncScrimTop();
    }
    syncTopShellVisibility();
    applyActiveState(computeActiveIndex(), true);
  }

  function handleBreakpointChange() {
    handleResize();
  }

  // Bind interactions
  topSummary?.addEventListener("click", handleSummaryClick);
  topPanel?.addEventListener("scroll", syncTopPanelFade, { passive: true });
  const allLinks = [...railLinks, ...topLinks];
  for (const link of allLinks) {
    link.addEventListener("click", handleTocLinkClick);
  }

  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
  window.addEventListener("resize", handleResize, { passive: true });
  window.addEventListener("load", handleResize, { once: true });
  document.addEventListener("click", handleDocumentClick);
  document.addEventListener("keydown", handleDocumentKeydown);
  xlMql.addEventListener("change", handleBreakpointChange);

  const resizeObserver =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          if (isRailMode() && isDropdownOpen) {
            closeDropdown(false);
          }
          syncChromeMetrics();
          syncArticleMetrics();
          syncTopShellVisibility();
          updateRailIndicator(currentScrollIndex);
        })
      : null;

  if (resizeObserver) {
    resizeObserver.observe(articleEl);
    if (siteHeaderBar) resizeObserver.observe(siteHeaderBar);
    if (railScroll) resizeObserver.observe(railScroll);
  }

  // Initial paint sync
  syncChromeMetrics();
  syncArticleMetrics();
  syncTopShellVisibility();
  applyActiveState(computeActiveIndex(), true);

  return {
    closeDropdown: () => closeDropdown(false),
    destroy() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      clearTransition();
      delete document.documentElement.dataset.tocOpen;
      document.documentElement.style.removeProperty(
        "--page-scroll-padding-top",
      );
      setPageInert(false);
      topSummary?.removeEventListener("click", handleSummaryClick);
      topPanel?.removeEventListener("scroll", syncTopPanelFade);
      for (const link of allLinks) {
        link.removeEventListener("click", handleTocLinkClick);
      }
      window.removeEventListener("scroll", scheduleScrollUpdate);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("load", handleResize);
      document.removeEventListener("click", handleDocumentClick);
      document.removeEventListener("keydown", handleDocumentKeydown);
      xlMql.removeEventListener("change", handleBreakpointChange);
      resizeObserver?.disconnect();
    },
  };
}
