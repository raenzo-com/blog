export interface HeadingCopyOptions {
  announce?: (message: string) => void;
  copiedDurationMs?: number;
}

const DEFAULT_COPIED_DURATION_MS = 2200;
const COPY_ERROR_DURATION_MS = 4000;
const SVG_NS = "http://www.w3.org/2000/svg";

export function buildHeadingUrl(
  id: string,
  locationLike: Pick<Location, "origin" | "pathname"> = window.location,
): string {
  const url = new URL(locationLike.pathname, locationLike.origin);
  url.hash = encodeURIComponent(id);
  return url.href;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === "undefined" || !document.body) {
    return false;
  }

  const prevFocus =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  document.body.append(textarea);

  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea.remove();
    if (prevFocus && prevFocus.isConnected) {
      prevFocus.focus({ preventScroll: true });
    }
  }
}

function createHashIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "12");
  svg.setAttribute("height", "12");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("heading-anchor-icon", "heading-anchor-icon-hash");

  const lines: Array<[string, string, string, string]> = [
    ["4", "9", "20", "9"],
    ["4", "15", "20", "15"],
    ["10", "3", "8", "21"],
    ["16", "3", "14", "21"],
  ];

  for (const [x1, y1, x2, y2] of lines) {
    const line = document.createElementNS(SVG_NS, "line");
    line.setAttribute("x1", x1);
    line.setAttribute("y1", y1);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);
    svg.append(line);
  }

  return svg;
}

function createCheckIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "12");
  svg.setAttribute("height", "12");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.5");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("heading-anchor-icon", "heading-anchor-icon-check");

  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", "M20 6 9 17l-5-5");
  svg.append(path);

  return svg;
}

function createErrorIcon(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "12");
  svg.setAttribute("height", "12");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.4");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("heading-anchor-icon", "heading-anchor-icon-error");

  const lines: Array<[string, string, string, string]> = [
    ["18", "6", "6", "18"],
    ["6", "6", "18", "18"],
  ];

  for (const [x1, y1, x2, y2] of lines) {
    const line = document.createElementNS(SVG_NS, "line");
    line.setAttribute("x1", x1);
    line.setAttribute("y1", y1);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);
    svg.append(line);
  }

  return svg;
}

function createAnchorBadge(): HTMLSpanElement {
  const badge = document.createElement("span");
  badge.className = "heading-anchor-badge not-heti";
  badge.setAttribute("aria-hidden", "true");
  badge.append(createHashIcon(), createCheckIcon(), createErrorIcon());
  return badge;
}

export function initHeadingCopyLinks(
  articleEl: HTMLElement,
  options: HeadingCopyOptions = {},
): void {
  const { announce, copiedDurationMs = DEFAULT_COPIED_DURATION_MS } = options;

  articleEl
    .querySelectorAll<HTMLElement>("h2[id], h3[id], h4[id]")
    .forEach((heading) => {
      if (heading.id === "footnote-label") {
        heading.classList.remove("sr-only");
        heading.textContent = "脚注";
        return;
      }

      if (heading.closest(".footnotes, section[data-footnotes]")) {
        return;
      }

      if (heading.dataset.headingLinkWired === "true") {
        return;
      }
      heading.dataset.headingLinkWired = "true";

      const id = heading.id;
      const headingLabel = (heading.textContent ?? "").trim();
      const encodedHash = `#${encodeURIComponent(id)}`;

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "heading-anchor not-heti";
      copyBtn.dataset.headingCopyLink = id;
      copyBtn.setAttribute(
        "aria-label",
        headingLabel ? `复制章节「${headingLabel}」的链接` : "复制章节链接",
      );
      copyBtn.title = "点击复制章节链接";
      copyBtn.append(createAnchorBadge());
      const errorTip = document.createElement("span");
      errorTip.className = "heading-anchor-error-tip not-heti";
      errorTip.setAttribute("aria-hidden", "true");
      errorTip.textContent = "复制失败，地址栏已更新";
      copyBtn.append(errorTip);
      heading.append(copyBtn);

      let resetTimer: number | null = null;

      copyBtn.addEventListener("click", () => {
        const url = buildHeadingUrl(id);
        if (window.location.hash !== encodedHash) {
          window.history.replaceState(null, "", encodedHash);
        }

        void copyTextToClipboard(url).then((ok) => {
          if (resetTimer !== null) {
            window.clearTimeout(resetTimer);
          }

          if (!ok) {
            delete copyBtn.dataset.copied;
            delete heading.dataset.copied;
            copyBtn.dataset.copyError = "true";
            announce?.("复制章节链接失败，地址栏已更新为章节链接，请手动复制");

            resetTimer = window.setTimeout(() => {
              delete copyBtn.dataset.copyError;
              resetTimer = null;
            }, COPY_ERROR_DURATION_MS);
            return;
          }

          delete copyBtn.dataset.copyError;
          copyBtn.dataset.copied = "true";
          heading.dataset.copied = "true";
          announce?.(
            headingLabel
              ? `已复制章节「${headingLabel}」的链接`
              : "章节链接已复制到剪贴板",
          );

          resetTimer = window.setTimeout(() => {
            delete copyBtn.dataset.copied;
            delete heading.dataset.copied;
            resetTimer = null;
          }, copiedDurationMs);
        });
      });
    });
}
