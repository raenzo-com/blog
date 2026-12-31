const RING_RADIUS = 7;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const XL_MEDIA_QUERY = "(min-width: 1280px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export interface TocController {
  destroy: () => void;
  closeDropdown?: () => void;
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

export function initArticleToc(articleEl: HTMLElement): TocController {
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
  const progressRing = document.querySelector<SVGCircleElement>(
    "[data-toc-progress-ring]",
  );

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
  const reducedMotionMql = window.matchMedia(REDUCED_MOTION_QUERY);
  const prefersReducedMotion = () => reducedMotionMql.matches;

  const defaultTopLabel = topLabel?.dataset.defaultText || "目录";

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

    articleEl.style.setProperty(
      "--article-scroll-margin",
      `${getScrollOffset() + 8}px`,
    );
  }

  function syncArticleMetrics() {
    const rect = articleEl.getBoundingClientRect();
    articleTop = rect.top + window.scrollY;
    articleHeight = articleEl.offsetHeight;
  }

  function getScrollOffset(): number {
    if (xlMql.matches) {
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
    if (!railScroll || !railIndicator || !xlMql.matches) return;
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

  function updateProgressRing() {
    if (!progressRing) return;

    const offset = getScrollOffset();
    const maxScrollY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );

    let progress = 0;
    if (articleHeight > 0 && maxScrollY > 0) {
      const startY = Math.max(0, articleTop - offset);
      const naturalEndY = Math.max(startY, articleTop + articleHeight - offset);
      const endY = Math.min(naturalEndY, maxScrollY);
      const span = endY - startY;

      if (span <= 0) {
        progress = window.scrollY >= startY ? 1 : 0;
      } else if (window.scrollY >= endY) {
        progress = 1;
      } else if (window.scrollY > startY) {
        progress = Math.min(Math.max((window.scrollY - startY) / span, 0), 1);
      }
    }

    const dashOffset = RING_CIRCUMFERENCE * (1 - progress);
    progressRing.style.strokeDashoffset = dashOffset.toFixed(3);
    progressRing.dataset.progress = Math.round(progress * 100).toString();
  }

  function computeActiveIndex(): number {
    const triggerY = getScrollOffset() + 12;

    const maxScrollY =
      document.documentElement.scrollHeight - window.innerHeight;
    const atPageBottom = maxScrollY > 0 && window.scrollY >= maxScrollY - 4;
    const pastArticleBottom =
      articleHeight > 0 &&
      window.scrollY + triggerY >= articleTop + articleHeight;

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
    const railIndex = activeIndex >= 0 ? activeIndex : 0;
    const railSlug = headings[railIndex]?.slug ?? null;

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
      topCount.textContent = `${activeIndex >= 0 ? activeIndex + 1 : 0} / ${headings.length}`;
    }

    updateRailIndicator(railIndex);
    if (xlMql.matches) {
      scrollLinkIntoContainer(railScroll, railLinks[railIndex], !initial);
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
    updateProgressRing();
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
    const top = Math.max(
      0,
      target.getBoundingClientRect().top + window.scrollY - getScrollOffset(),
    );

    const currentHashSlug = decodeURIComponent(window.location.hash.slice(1));
    if (currentHashSlug !== slug) {
      history.pushState(null, "", `#${slug}`);
    } else {
      history.replaceState(null, "", `#${slug}`);
    }

    if (!target.hasAttribute("tabindex")) {
      target.setAttribute("tabindex", "-1");
    }
    target.focus({ preventScroll: true });

    window.scrollTo({
      top,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });

    if (link.dataset.tocVariant === "top" && isDropdownOpen) {
      closeDropdown(false);
    }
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
    syncChromeMetrics();
    syncArticleMetrics();
    if (isDropdownOpen) {
      syncScrimTop();
    }
    updateProgressRing();
    applyActiveState(computeActiveIndex(), true);
  }

  function handleBreakpointChange(event: MediaQueryListEvent) {
    if (event.matches && isDropdownOpen) {
      closeDropdown(false);
    }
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
          syncChromeMetrics();
          syncArticleMetrics();
          updateProgressRing();
          updateRailIndicator(currentScrollIndex >= 0 ? currentScrollIndex : 0);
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
  updateProgressRing();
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
