import { Heti } from "tailwindcss-heti/addon";
import { copyTextToClipboard, initHeadingCopyLinks } from "./heading-links";
import type { MermaidZoomHandle } from "./mermaid-zoom";
import { scrollIntoViewAndSettle } from "./scroll-settle";

const COPY_SUCCESS_MS = 1600;
const COPY_ERROR_MS = 4000;

function selectElementText(el: HTMLElement | null): void {
  if (!el || typeof window === "undefined") return;
  try {
    const selection = window.getSelection();
    if (!selection) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    selection.removeAllRanges();
    selection.addRange(range);
  } catch {
    // ignore selection failures in restricted environments
  }
}

function showCopyErrorBanner(
  anchorHeader: HTMLElement | null,
  message: string,
): HTMLDivElement | null {
  if (!anchorHeader?.parentElement) return null;
  const existing = anchorHeader.parentElement.querySelector<HTMLDivElement>(
    ":scope > .copy-error-banner",
  );
  if (existing) {
    existing.textContent = message;
    return existing;
  }
  const banner = document.createElement("div");
  banner.className = "copy-error-banner not-heti";
  banner.setAttribute("aria-hidden", "true");
  banner.textContent = message;
  anchorHeader.insertAdjacentElement("afterend", banner);
  return banner;
}

function createLiveAnnouncer(): (message: string) => void {
  return (msg: string) => {
    const live = document.getElementById("article-live-region");
    if (!live) return;
    live.textContent = "";
    requestAnimationFrame(() => {
      live.textContent = msg;
    });
  };
}

interface CopyButtonOptions {
  errorMessage?: string;
  errorAnnounce?: string;
  onError?: () => void;
}

function wireCopyButton(
  btn: HTMLButtonElement,
  getText: () => string,
  successMsg: string,
  announce: (msg: string) => void,
  options: CopyButtonOptions = {},
): void {
  if (btn.dataset.copyWired === "true") return;
  btn.dataset.copyWired = "true";

  let resetTimer: number | null = null;
  let activeBanner: HTMLDivElement | null = null;

  btn.addEventListener("click", () => {
    if (resetTimer !== null) {
      window.clearTimeout(resetTimer);
      resetTimer = null;
    }
    if (activeBanner) {
      activeBanner.remove();
      activeBanner = null;
    }

    const text = getText();
    void copyTextToClipboard(text).then((ok) => {
      if (ok) {
        btn.textContent = "已复制";
        btn.dataset.copyState = "copied";
        announce(successMsg);
        resetTimer = window.setTimeout(() => {
          btn.textContent = "复制";
          delete btn.dataset.copyState;
          resetTimer = null;
        }, COPY_SUCCESS_MS);
      } else {
        btn.textContent = "复制失败";
        btn.dataset.copyState = "error";
        options.onError?.();
        const headerEl = btn.closest<HTMLElement>(
          ".code-block-header, .mermaid-header",
        );
        activeBanner = showCopyErrorBanner(
          headerEl,
          options.errorMessage ?? "复制失败，请手动选择复制",
        );
        announce(options.errorAnnounce ?? "复制失败，请手动选择复制");
        resetTimer = window.setTimeout(() => {
          btn.textContent = "复制";
          delete btn.dataset.copyState;
          if (activeBanner) {
            activeBanner.remove();
            activeBanner = null;
          }
          resetTimer = null;
        }, COPY_ERROR_MS);
      }
    });
  });
}

function ensureFallbackCodeShells(
  article: HTMLElement,
  announce: (msg: string) => void,
): void {
  article.querySelectorAll<HTMLPreElement>("pre.astro-code").forEach((pre) => {
    const existingShell = pre.closest(".code-block-shell");
    if (existingShell) {
      const existingBtn = existingShell.querySelector<HTMLButtonElement>(
        "[data-code-copy-btn]",
      );
      if (existingBtn) {
        wireCopyButton(
          existingBtn,
          () => pre.textContent ?? "",
          "代码已复制到剪贴板",
          announce,
          {
            errorMessage: "复制失败，已选中代码，请手动复制",
            errorAnnounce: "复制失败，已选中代码，请手动复制",
            onError: () => selectElementText(pre.querySelector("code") ?? pre),
          },
        );
      }
      return;
    }

    const lang = pre.getAttribute("data-language") || "text";
    const shell = document.createElement("div");
    shell.className = "code-block-shell not-heti";
    shell.setAttribute("data-pagefind-ignore", "all");

    const header = document.createElement("div");
    header.className = "code-block-header";

    const label = document.createElement("span");
    label.textContent = lang;

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "code-copy-btn";
    copyBtn.dataset.codeCopyBtn = "true";
    copyBtn.setAttribute("aria-label", `复制 ${lang} 代码`);
    copyBtn.textContent = "复制";
    wireCopyButton(
      copyBtn,
      () => pre.textContent ?? "",
      "代码已复制到剪贴板",
      announce,
      {
        errorMessage: "复制失败，已选中代码，请手动复制",
        errorAnnounce: "复制失败，已选中代码，请手动复制",
        onError: () => selectElementText(pre.querySelector("code") ?? pre),
      },
    );

    header.append(label, copyBtn);
    pre.parentNode?.insertBefore(shell, pre);
    shell.append(header, pre);
  });
}

function syncScrollableTables(article: HTMLElement): void {
  const wraps = Array.from(
    article.querySelectorAll<HTMLElement>(".table-scroll-wrap"),
  );
  if (wraps.length === 0) return;

  const update = (wrap: HTMLElement) => {
    const overflows = wrap.scrollWidth > wrap.clientWidth + 1;
    if (overflows) {
      wrap.setAttribute("tabindex", "0");
      wrap.setAttribute("role", "region");
      wrap.setAttribute("aria-label", "可横向滚动的表格");
    } else {
      wrap.removeAttribute("tabindex");
      wrap.removeAttribute("role");
      wrap.removeAttribute("aria-label");
    }
  };

  wraps.forEach((wrap) => {
    if (typeof ResizeObserver === "undefined") {
      update(wrap);
      return;
    }
    if (wrap.dataset.tableOverflowWired !== "true") {
      wrap.dataset.tableOverflowWired = "true";
      // Only the observer reads `scrollWidth`: its first callback runs after layout, so
      // the read never forces a synchronous one in the middle of the prose pass, where
      // it would re-layout the whole Article Body right after Heti rewrote it.
      new ResizeObserver(() => update(wrap)).observe(wrap);
    }
  });
}

/** Zoom handles belong to the Mermaid figures of one page; a later page releases the detached ones. */
const pageScopedZoom: Array<{
  figure: HTMLElement;
  handle: MermaidZoomHandle;
}> = [];

/** The Article Body the current TOC controller was built for, so a repeat pass over the same page does not rebuild it. */
let tocArticle: HTMLElement | null = null;

/**
 * Runs `callback` in a task after the browser has rendered the current DOM: the
 * animation-frame callback runs before that frame's style recalc and layout, so the
 * timer queued from it fires once they are done. Geometry reads there find a clean
 * layout and never force a synchronous recalc of the freshly rewritten Article Body.
 */
function afterNextLayout(callback: () => void): void {
  window.requestAnimationFrame(() => window.setTimeout(callback, 0));
}

/**
 * Client-side navigation swaps the DOM without unloading the window, so enhancements
 * from the previous page keep their global listeners until something releases them.
 * The table of contents is released whenever the current page has none; zoom handles
 * are released once their figure is gone.
 */
function releaseDetachedEnhancements(): void {
  if (!document.querySelector("[data-toc-link]")) {
    window.__raen0lTocController?.destroy();
    window.__raen0lTocController = undefined;
    tocArticle = null;
  }

  for (let i = pageScopedZoom.length - 1; i >= 0; i--) {
    const entry = pageScopedZoom[i];
    if (entry.figure.isConnected) continue;
    entry.handle.destroy();
    pageScopedZoom.splice(i, 1);
  }
}

/**
 * Aligns a deep link with its target once the Article Body is enhanced. The browser's
 * own fragment scroll is aimed at the pre-enhancement DOM and at the placeholder sizes
 * of `content-visibility: auto` blocks, so it lands at the wrong offset; after a
 * client-side navigation the ClientRouter's restore or fragment scroll hits the same
 * placeholders. `scrollIntoView` lays out the target's ancestors and scroll-anchors it
 * under its `scroll-margin-top`.
 */
function scrollToHashTarget(article: HTMLElement): void {
  const raw = window.location.hash.slice(1);
  if (!raw) return;
  let id: string;
  try {
    id = decodeURIComponent(raw);
  } catch {
    return;
  }
  const target = document.getElementById(id);
  if (!target || !article.contains(target)) return;
  scrollIntoViewAndSettle(target);
}

export interface EnhanceArticleOptions {
  enableToc?: boolean;
}

/**
 * Shared client-side prose enhancements for both PostLayout and PageLayout:
 * Heti spacing, heading anchor buttons, build/fallback code-copy wiring, TOC spy, and Mermaid zoom.
 * Idempotent per page (wired flags) and safe to re-run on every `astro:page-load`.
 */
export function enhanceArticleProse(options: EnhanceArticleOptions = {}): void {
  releaseDetachedEnhancements();

  const article = document.getElementById("article-body");
  if (!article) return;

  const announce = createLiveAnnouncer();

  if (article.dataset.hetiSpaced !== "true") {
    article.dataset.hetiSpaced = "true";
    const heti = new Heti("#article-body");
    heti.spacingElement(article);
  }

  initHeadingCopyLinks(article, { announce });
  ensureFallbackCodeShells(article, announce);
  syncScrollableTables(article);
  if (document.readyState === "complete") {
    // A swapped page: the router has already scrolled, against the placeholders of the
    // freshly swapped blocks. Re-align once that layout exists, not before.
    afterNextLayout(() => {
      if (article.isConnected) scrollToHashTarget(article);
    });
  } else {
    // A loading page: before its first paint, so the correction is never seen.
    scrollToHashTarget(article);
  }

  if (
    options.enableToc &&
    !(tocArticle === article && window.__raen0lTocController)
  ) {
    void import("./toc-controller").then(({ initArticleToc }) => {
      // The reader may have navigated on while the chunk loaded; the new page runs its own pass.
      if (!article.isConnected) return;
      afterNextLayout(() => {
        if (!article.isConnected) return;
        window.__raen0lTocController?.destroy();
        window.__raen0lTocController = initArticleToc(article, {
          scrollToTarget: scrollIntoViewAndSettle,
        });
        tocArticle = article;
      });
    });
  }

  const mermaidFigures = Array.from(
    article.querySelectorAll<HTMLElement>("figure.mermaid-figure"),
  );
  if (mermaidFigures.length > 0) {
    mermaidFigures.forEach((figure) => {
      const copyBtn = figure.querySelector<HTMLButtonElement>(
        "[data-mermaid-copy-btn]",
      );
      if (copyBtn) {
        wireCopyButton(
          copyBtn,
          () => copyBtn.dataset.mermaidSource ?? "",
          "Mermaid 源码已复制到剪贴板",
          announce,
          {
            errorMessage: "复制失败，已展开源码，请手动复制",
            errorAnnounce: "复制失败，已展开 Mermaid 源码，请手动复制",
            onError: () => {
              const sourceDetails = figure.querySelector<HTMLDetailsElement>(
                "details.mermaid-source",
              );
              if (sourceDetails) {
                sourceDetails.open = true;
                selectElementText(
                  sourceDetails.querySelector<HTMLElement>("pre code, pre"),
                );
              }
            },
          },
        );
      }
    });

    void import("./mermaid-zoom").then(
      ({ attachMermaidZoom, measureMermaidFigure }) => {
        const pending = mermaidFigures.filter(
          (figure) => figure.dataset.zoomWired !== "true" && figure.isConnected,
        );
        afterNextLayout(() => {
          // Every figure is measured before the first control is inserted, so the pass
          // reads layout once instead of forcing a reflow per figure.
          const measurements = pending.map((figure) =>
            measureMermaidFigure(figure),
          );
          pending.forEach((figure, index) => {
            if (!figure.isConnected) return;
            figure.dataset.zoomWired = "true";
            const handle = attachMermaidZoom(figure, {
              announce,
              measurement: measurements[index],
            });
            if (handle) pageScopedZoom.push({ figure, handle });
          });
        });
      },
    );
  }
}
