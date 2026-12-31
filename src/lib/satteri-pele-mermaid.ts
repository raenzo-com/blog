import { fromHtml } from "hast-util-from-html";
import { PeleError, render } from "pele";
import type { HastNode, HastPluginEntry } from "satteri";

const FONT_SANS =
  '"SF Pro", "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Noto Sans CJK SC", "Source Han Sans SC", "Microsoft YaHei", "WenQuanYi Micro Hei", sans-serif';
const FONT_MONO =
  '"Maple Mono Normal NF CN", "JetBrains Mono", "Cascadia Code", Consolas, "Noto Sans Mono CJK SC", monospace';

const DIAGRAM_TYPE_LABELS: Record<string, string> = {
  flowchart: "流程图",
  sequence: "时序图",
  gantt: "甘特图",
  state: "状态图",
  class: "类图",
  er: "实体关系图",
  pie: "饼图",
};

function getLocalizedDiagramLabel(type: string): string {
  return DIAGRAM_TYPE_LABELS[type] ?? `${type} 图表`;
}

export function fnv1aHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function makeDeterministicIdPrefix(
  filePath: string,
  ordinal: number,
  source: string,
): string {
  const digest = fnv1aHex(`${filePath}:${ordinal}:${source}`);
  return `m-${ordinal}-${digest}`;
}

export interface PeleMermaidPluginOptions {
  /** Max layout width passed to Pele (matches 42em article measure ~672px). */
  maxWidth?: number;
  /** Fixed timestamp for deterministic Gantt builds. */
  now?: Date;
}

export function createPeleMermaidPlugin(
  options: PeleMermaidPluginOptions = {},
): HastPluginEntry {
  const maxWidth = options.maxWidth ?? 672;
  const now = options.now ?? new Date("2026-12-29T00:00:00Z");

  return () => {
    let ordinal = 0;

    return {
      name: "pele-mermaid",
      element: {
        filter: ["pre"],
        visit(node, ctx) {
          const codeChild = node.children?.find(
            (child): child is Extract<HastNode, { type: "element" }> =>
              child.type === "element" && child.tagName === "code",
          );
          if (!codeChild) return;

          const classNames = codeChild.properties?.className;
          const isMermaid =
            (Array.isArray(classNames) &&
              classNames.includes("language-mermaid")) ||
            (typeof classNames === "string" &&
              classNames === "language-mermaid") ||
            (codeChild.data as { lang?: string } | undefined)?.lang ===
              "mermaid";
          if (!isMermaid) return;

          const source = ctx.textContent(codeChild).replace(/\n$/, "");
          const filePath = ctx.fileURL
            ? decodeURIComponent(ctx.fileURL.pathname)
            : "unknown.mdx";
          const idPrefix = makeDeterministicIdPrefix(
            filePath,
            ordinal++,
            source,
          );

          let rendered;
          try {
            rendered = render(source, {
              idPrefix,
              maxWidth,
              fontFamily: FONT_SANS,
              fontFamilyMono: FONT_MONO,
              now,
              links: false,
              images: false,
            });
          } catch (error) {
            if (error instanceof PeleError) {
              const line = node.position?.start?.line ?? error.line ?? 0;
              const detail = [
                `[pele-mermaid] Failed to render diagram in ${filePath}:${line}`,
                `  code: ${error.code}`,
                error.message,
                error.snippet ? `\n${error.snippet}` : "",
              ]
                .filter(Boolean)
                .join("\n");
              throw new Error(detail, { cause: error });
            }
            throw error;
          }

          const svgFragment = fromHtml(rendered.svg, { fragment: true });
          const naturalWidth = Math.round(rendered.width);
          const naturalHeight = Math.round(rendered.height);
          const isWide = rendered.width > maxWidth * 1.15;

          const figureNode = {
            type: "element",
            tagName: "figure",
            properties: {
              className: ["mermaid-figure", "not-heti"],
              "data-pagefind-ignore": "all",
              "data-diagram-type": rendered.type,
              "data-natural-width": String(naturalWidth),
              "data-natural-height": String(naturalHeight),
              "data-wide-diagram": isWide ? "true" : "false",
              style: `--mermaid-w: ${naturalWidth}px; --mermaid-h: ${naturalHeight}px;`,
              "aria-label": `Mermaid ${getLocalizedDiagramLabel(rendered.type)}`,
            },
            children: [
              {
                type: "element",
                tagName: "div",
                properties: {
                  className: ["mermaid-header"],
                },
                children: [
                  {
                    type: "element",
                    tagName: "span",
                    properties: { className: ["mermaid-meta-label"] },
                    children: [
                      {
                        type: "text",
                        value: `Mermaid · ${getLocalizedDiagramLabel(rendered.type)}`,
                      },
                    ],
                  },
                  {
                    type: "element",
                    tagName: "div",
                    properties: { className: ["mermaid-header-actions"] },
                    children: [
                      {
                        type: "element",
                        tagName: "div",
                        properties: {
                          className: ["mermaid-zoom-controls"],
                          "data-mermaid-zoom-controls": "true",
                          hidden: true,
                        },
                        children: [],
                      },
                      {
                        type: "element",
                        tagName: "button",
                        properties: {
                          type: "button",
                          className: ["code-copy-btn", "mermaid-copy-btn"],
                          "data-mermaid-copy-btn": "true",
                          "data-mermaid-source": source,
                          "aria-label": "复制 Mermaid 源码",
                        },
                        children: [{ type: "text", value: "复制" }],
                      },
                    ],
                  },
                ],
              },
              {
                type: "element",
                tagName: "div",
                properties: {
                  className: ["mermaid-stage"],
                  "data-mermaid-stage": "true",
                },
                children: svgFragment.children as HastNode[],
              },
              {
                type: "element",
                tagName: "details",
                properties: {
                  className: ["mermaid-source"],
                  "data-pagefind-ignore": "all",
                },
                children: [
                  {
                    type: "element",
                    tagName: "summary",
                    properties: {
                      className: ["mermaid-source-summary"],
                    },
                    children: [{ type: "text", value: "查看 Mermaid 源码" }],
                  },
                  {
                    type: "element",
                    tagName: "pre",
                    properties: {
                      className: ["mermaid-source-pre"],
                    },
                    children: [
                      {
                        type: "element",
                        tagName: "code",
                        properties: {},
                        children: [{ type: "text", value: source }],
                      },
                    ],
                  },
                ],
              },
            ],
          } as unknown as HastNode;

          ctx.replaceNode(node, figureNode);
        },
      },
    };
  };
}
