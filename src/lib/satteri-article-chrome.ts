import type { HastNode, HastPluginEntry } from "satteri";

function getClassList(props: Record<string, unknown> | undefined): string[] {
  const raw = props?.className ?? props?.class;
  if (Array.isArray(raw)) {
    return raw.flatMap((v) => String(v).split(/\s+/)).filter(Boolean);
  }
  if (typeof raw === "string") {
    return raw.split(/\s+/).filter(Boolean);
  }
  return [];
}

/**
 * Wraps build-time Shiki `pre.astro-code` blocks in `.code-block-shell` and
 * wraps Markdown `<table>` elements in `.table-scroll-wrap` so code chrome and
 * responsive table scrolling render in static HTML with zero JS layout shift.
 */
export function createArticleChromePlugin(): HastPluginEntry {
  return () => ({
    name: "article-chrome",
    element: {
      filter: ["pre", "table"],
      visit(node, ctx) {
        const props = node.properties as Record<string, unknown> | undefined;
        const classes = getClassList(props);

        if (node.tagName === "pre") {
          if (
            !classes.includes("astro-code") ||
            classes.includes("mermaid-source-pre")
          ) {
            return;
          }

          const rawLang =
            typeof props?.dataLanguage === "string"
              ? props.dataLanguage
              : typeof props?.["data-language"] === "string"
                ? props["data-language"]
                : "text";
          const lang = rawLang.trim() || "text";

          const shell = {
            type: "element",
            tagName: "div",
            properties: {
              className: ["code-block-shell", "not-heti"],
              "data-pagefind-ignore": "all",
            },
            children: [
              {
                type: "element",
                tagName: "div",
                properties: {
                  className: ["code-block-header"],
                },
                children: [
                  {
                    type: "element",
                    tagName: "span",
                    properties: {},
                    children: [{ type: "text", value: lang }],
                  },
                  {
                    type: "element",
                    tagName: "button",
                    properties: {
                      type: "button",
                      className: ["code-copy-btn"],
                      "data-code-copy-btn": "true",
                      "aria-label": `复制 ${lang} 代码`,
                    },
                    children: [{ type: "text", value: "复制" }],
                  },
                ],
              },
              node,
            ],
          } as unknown as HastNode;

          ctx.replaceNode(node, shell);
          return;
        }

        if (node.tagName === "table") {
          const wrapper = {
            type: "element",
            tagName: "div",
            properties: {
              className: ["table-scroll-wrap", "not-heti"],
              tabIndex: 0,
              role: "region",
              "aria-label": "可横向滚动的表格",
            },
            children: [node],
          } as unknown as HastNode;

          ctx.replaceNode(node, wrapper);
        }
      },
    },
  });
}
