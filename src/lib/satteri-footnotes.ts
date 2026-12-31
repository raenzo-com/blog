import type { HastNode, HastPluginEntry } from "satteri";

/**
 * Build-time localization for GFM footnotes emitted by Sätteri:
 * - Removes `sr-only` from `#footnote-label` and sets its visible heading to `脚注`
 *   so both sighted readers and Pagefind see the localized Chinese heading.
 * - Localizes `a[data-footnote-backref]` `aria-label` from English to Chinese.
 */
export function createFootnotesPlugin(): HastPluginEntry {
  return () => ({
    name: "localize-footnotes",
    element: {
      filter: ["h2", "a"],
      visit(node, ctx) {
        const props = node.properties as Record<string, unknown> | undefined;
        if (!props) return;

        if (node.tagName === "h2" && props.id === "footnote-label") {
          const nextProps: Record<string, unknown> = { ...props };
          const rawClass = nextProps.className;
          if (Array.isArray(rawClass)) {
            const filtered = rawClass.filter((c) => c !== "sr-only");
            if (filtered.length > 0) {
              nextProps.className = filtered;
            } else {
              delete nextProps.className;
            }
          } else if (typeof rawClass === "string") {
            const filtered = rawClass
              .split(/\s+/)
              .filter((c) => c && c !== "sr-only");
            if (filtered.length > 0) {
              nextProps.className = filtered;
            } else {
              delete nextProps.className;
            }
          }

          nextProps["data-pagefind-ignore"] = "all";

          ctx.replaceNode(node, {
            type: "element",
            tagName: "h2",
            properties: nextProps,
            children: [{ type: "text", value: "脚注" }],
          } as unknown as HastNode);
          return;
        }

        if (
          node.tagName === "a" &&
          ("dataFootnoteBackref" in props || "data-footnote-backref" in props)
        ) {
          const nextProps: Record<string, unknown> = { ...props };
          const rawLabel =
            (typeof nextProps.ariaLabel === "string" && nextProps.ariaLabel) ||
            (typeof nextProps["aria-label"] === "string" &&
              nextProps["aria-label"]) ||
            "";
          const match = rawLabel.match(/(\d+(?:-\d+)?)\s*$/);
          const localized = match ? `返回引用 ${match[1]}` : "返回正文引用";
          delete nextProps.ariaLabel;
          nextProps["aria-label"] = localized;

          ctx.replaceNode(node, {
            ...node,
            properties: nextProps,
          } as unknown as HastNode);
        }
      },
    },
  });
}
