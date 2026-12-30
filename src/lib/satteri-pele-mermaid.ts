import { fromHtml } from "hast-util-from-html";
import { PeleError, render } from "pele";
import type { HastNode, HastPluginEntry } from "satteri";

const FONT_SANS =
  '"SF Pro", "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif';
const FONT_MONO =
  '"Maple Mono Normal NF CN", "JetBrains Mono", "Cascadia Code", Consolas, monospace';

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
          const isWide = rendered.width > maxWidth * 1.15;

          const figureNode = {
            type: "element",
            tagName: "figure",
            properties: {
              className: ["mermaid-figure", "not-heti"],
              "data-pagefind-ignore": "all",
              "data-diagram-type": rendered.type,
              "data-natural-width": String(Math.round(rendered.width)),
              "data-natural-height": String(Math.round(rendered.height)),
              "data-wide-diagram": isWide ? "true" : "false",
              "aria-label": `Mermaid ${rendered.type} 图表`,
            },
            children: [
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
                tagName: "div",
                properties: {
                  className: ["mermaid-meta-bar"],
                },
                children: [
                  {
                    type: "element",
                    tagName: "span",
                    properties: { className: ["mermaid-meta-label"] },
                    children: [
                      {
                        type: "text",
                        value: `${rendered.type} · ${Math.round(rendered.width)}×${Math.round(rendered.height)}`,
                      },
                    ],
                  },
                  {
                    type: "element",
                    tagName: "details",
                    properties: { className: ["mermaid-source"] },
                    children: [
                      {
                        type: "element",
                        tagName: "summary",
                        properties: { className: ["mermaid-source-summary"] },
                        children: [{ type: "text", value: "源码" }],
                      },
                      {
                        type: "element",
                        tagName: "pre",
                        properties: { className: ["mermaid-source-pre"] },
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
              },
            ],
          } as unknown as HastNode;

          ctx.replaceNode(node, figureNode);
        },
      },
    };
  };
}
