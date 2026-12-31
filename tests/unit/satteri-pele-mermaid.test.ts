import type { HastNode } from "satteri";
import { describe, expect, it } from "vitest";
import {
  createPeleMermaidPlugin,
  makeDeterministicIdPrefix,
} from "../../src/lib/satteri-pele-mermaid";

interface ElementVisitor {
  element?: {
    visit: (node: HastNode, ctx: unknown) => void;
  };
}

function resolveVisitor(
  options?: Parameters<typeof createPeleMermaidPlugin>[0],
): (node: HastNode, ctx: unknown) => void {
  const entry = createPeleMermaidPlugin(options);
  const instance = (
    typeof entry === "function" ? entry({} as never) : entry
  ) as ElementVisitor | null | undefined;
  const visit = instance?.element?.visit;
  if (!visit) {
    throw new Error("Expected element visitor from createPeleMermaidPlugin");
  }
  return visit;
}

describe("satteri-pele-mermaid plugin", () => {
  it("produces deterministic id prefixes", () => {
    const a = makeDeterministicIdPrefix(
      "/posts/demo/index.mdx",
      0,
      "graph LR\nA-->B",
    );
    const b = makeDeterministicIdPrefix(
      "/posts/demo/index.mdx",
      0,
      "graph LR\nA-->B",
    );
    const c = makeDeterministicIdPrefix(
      "/posts/demo/index.mdx",
      1,
      "graph LR\nA-->B",
    );
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).toMatch(/^m-0-[0-9a-f]{8}$/);
  });

  it("replaces mermaid fenced pre/code with inline SVG figure, copy button, and collapsible source details", () => {
    const visit = resolveVisitor({ maxWidth: 672 });

    let replaced: unknown = null;
    const mermaidSource =
      "flowchart TD\n  accTitle: 示例图\n  A[开始] --> B[结束]\n";
    const preNode = {
      type: "element",
      tagName: "pre",
      properties: {},
      children: [
        {
          type: "element",
          tagName: "code",
          properties: { className: ["language-mermaid"] },
          children: [
            {
              type: "text",
              value: mermaidSource,
            },
          ],
        },
      ],
    };

    visit(preNode as unknown as HastNode, {
      fileURL: new URL("file:///src/content/posts/demo/index.mdx"),
      textContent: () => mermaidSource,
      replaceNode: (_old: unknown, next: unknown) => {
        replaced = next;
      },
    });

    expect(replaced).toBeTruthy();
    interface TestNode {
      tagName?: string;
      properties?: Record<string, unknown>;
      children?: TestNode[];
      value?: string;
    }
    const figure = replaced as TestNode;
    expect(figure.tagName).toBe("figure");
    expect(figure.properties?.className).toEqual([
      "mermaid-figure",
      "not-heti",
    ]);
    expect(figure.properties?.["data-pagefind-ignore"]).toBe("all");
    expect(figure.properties?.["data-diagram-type"]).toBe("flowchart");

    const header = figure.children?.[0];
    const stage = figure.children?.[1];
    const details = figure.children?.[2];
    expect(header?.tagName).toBe("div");
    expect(header?.properties?.className).toEqual(["mermaid-header"]);
    expect(stage?.tagName).toBe("div");
    expect(stage?.properties?.className).toEqual(["mermaid-stage"]);
    expect(details?.tagName).toBe("details");
    expect(details?.properties?.className).toEqual(["mermaid-source"]);

    const actions = header?.children?.[1];
    const copyBtn = actions?.children?.find(
      (child) => child.properties?.["data-mermaid-copy-btn"] === "true",
    );
    expect(copyBtn?.tagName).toBe("button");
    expect(copyBtn?.properties?.["data-mermaid-source"]).toBe(
      mermaidSource.replace(/\n$/, ""),
    );
    const serialized = JSON.stringify(details);
    expect(serialized).toContain("mermaid-source-pre");
    expect(serialized).toContain("A[开始] --> B[结束]");
  });

  it("throws a detailed error with file path and line on invalid mermaid syntax", () => {
    const visit = resolveVisitor();

    const preNode = {
      type: "element",
      tagName: "pre",
      position: { start: { line: 42, column: 1 } },
      properties: {},
      children: [
        {
          type: "element",
          tagName: "code",
          properties: { className: ["language-mermaid"] },
          children: [
            { type: "text", value: "not-a-valid-mermaid-diagram ???" },
          ],
        },
      ],
    };

    expect(() =>
      visit(preNode as unknown as HastNode, {
        fileURL: new URL("file:///src/content/posts/broken/index.mdx"),
        textContent: () => "not-a-valid-mermaid-diagram ???",
        replaceNode: () => {},
      }),
    ).toThrow(/\[pele-mermaid\].*broken\/index\.mdx:42/);
  });
});
