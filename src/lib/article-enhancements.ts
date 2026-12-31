import { Heti } from "tailwindcss-heti/addon";
import { copyTextToClipboard, initHeadingCopyLinks } from "./heading-links";
import type { TocController } from "./toc-controller";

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

export interface EnhanceArticleOptions {
  enableToc?: boolean;
}

/**
 * Shared client-side prose enhancements for both PostLayout and PageLayout:
 * Heti spacing, heading anchor buttons, build/fallback code-copy wiring, TOC spy, and Mermaid zoom.
 */
export function enhanceArticleProse(options: EnhanceArticleOptions = {}): void {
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
      const win = window as Window & {
        __raen0lTocController?: TocController;
      };
      if (win.__raen0lTocController) {
        win.__raen0lTocController.destroy();
        win.__raen0lTocController = undefined;
      }
      win.__raen0lTocController = initArticleToc(article);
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
        if (figure.dataset.zoomWired !== "true") {
          figure.dataset.zoomWired = "true";
          attachMermaidZoom(figure, { announce });
        }
      });
    });
  }
}
