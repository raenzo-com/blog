import { Heti } from "tailwindcss-heti/addon";
import { copyTextToClipboard, initHeadingCopyLinks } from "./heading-links";
import type { MermaidZoomHandle } from "./mermaid-zoom";

const COPY_SUCCESS_MS = 1600;
const COPY_ERROR_MS = 1800;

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

function wireCopyButton(
  btn: HTMLButtonElement,
  getText: () => string,
  successMsg: string,
  announce: (msg: string) => void,
): void {
  if (btn.dataset.copyWired === "true") return;
  btn.dataset.copyWired = "true";

  let resetTimer: number | null = null;

  btn.addEventListener("click", () => {
    if (resetTimer !== null) {
      window.clearTimeout(resetTimer);
      resetTimer = null;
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
        announce("复制失败，请手动选择复制");
        resetTimer = window.setTimeout(() => {
          btn.textContent = "复制";
          delete btn.dataset.copyState;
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
    update(wrap);
    if (
      wrap.dataset.tableOverflowWired !== "true" &&
      typeof ResizeObserver !== "undefined"
    ) {
      wrap.dataset.tableOverflowWired = "true";
      const ro = new ResizeObserver(() => update(wrap));
      ro.observe(wrap);
    }
  });
}

/** Zoom handles belong to the Mermaid figures of one page; a later page releases the detached ones. */
const pageScopedZoom: Array<{
  figure: HTMLElement;
  handle: MermaidZoomHandle;
}> = [];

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
  }

  for (let i = pageScopedZoom.length - 1; i >= 0; i--) {
    const entry = pageScopedZoom[i];
    if (entry.figure.isConnected) continue;
    entry.handle.destroy();
    pageScopedZoom.splice(i, 1);
  }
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

  if (options.enableToc) {
    void import("./toc-controller").then(({ initArticleToc }) => {
      // The reader may have navigated on while the chunk loaded; the new page runs its own pass.
      if (!article.isConnected) return;
      window.__raen0lTocController?.destroy();
      window.__raen0lTocController = initArticleToc(article);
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
        );
      }
    });

    void import("./mermaid-zoom").then(({ attachMermaidZoom }) => {
      mermaidFigures.forEach((figure) => {
        if (figure.dataset.zoomWired === "true" || !figure.isConnected) {
          return;
        }
        figure.dataset.zoomWired = "true";
        const handle = attachMermaidZoom(figure, { announce });
        if (handle) pageScopedZoom.push({ figure, handle });
      });
    });
  }
}
