import type { HastNode, HastPluginEntry } from "satteri";

function labelCheckboxes(
  children: HastNode[] | undefined,
  label: string,
): { children: HastNode[] | undefined; changed: boolean } {
  if (!children) return { children, changed: false };
  let changed = false;

  const next = children.map((child) => {
    if (child.type !== "element") return child;
    const props = (child.properties ?? {}) as Record<string, unknown>;

    if (child.tagName === "input" && props.type === "checkbox") {
      if (
        typeof props["aria-label"] === "string" ||
        typeof props.ariaLabel === "string"
      ) {
        return child;
      }
      changed = true;
      return {
        ...child,
        properties: {
          ...props,
          "aria-label": label,
        },
      } as unknown as HastNode;
    }

    const nested = labelCheckboxes(child.children, label);
    if (nested.changed) {
      changed = true;
      return {
        ...child,
        children: nested.children,
      } as unknown as HastNode;
    }

    return child;
  });

  return { children: changed ? next : children, changed };
}

/**
 * Build-time accessibility labeling for GFM task-list checkboxes emitted by Sätteri.
 */
export function createTaskListsPlugin(): HastPluginEntry {
  return () => ({
    name: "accessible-task-lists",
    element: {
      filter: ["li"],
      visit(node, ctx) {
        const props = node.properties as Record<string, unknown> | undefined;
        const classList = props?.className;
        const isTaskItem =
          (Array.isArray(classList) && classList.includes("task-list-item")) ||
          (typeof classList === "string" &&
            classList.split(/\s+/).includes("task-list-item"));
        if (!isTaskItem) return;

        const labelText = ctx.textContent(node).replace(/\s+/g, " ").trim();
        if (!labelText) return;

        const updated = labelCheckboxes(node.children, labelText);
        if (updated.changed) {
          ctx.replaceNode(node, {
            ...node,
            children: updated.children,
          } as unknown as HastNode);
        }
      },
    },
  });
}
