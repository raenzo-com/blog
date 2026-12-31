import { describe, expect, it } from "vitest";
import {
  collectModuleScripts,
  escapeInlineScript,
  renderInlineModuleScript,
  replaceModuleScript,
  rewriteRelativeDynamicImports,
} from "../../src/lib/astro-inline-modules";

const page = [
  '<!doctype html><html><head><meta charset="utf-8">',
  '<script async src="https://cdn.example.com/beacon.min.js"></script>',
  '<script type="module" src="/_astro/ClientRouter.js"></script>',
  '<script type="module">console.log(1)</script>',
  '<script type="importmap">{}</script>',
  '<script src="/classic.js"></script>',
  "</head><body>",
  '<script src="/_astro/PostLayout.js" type="module"></script>',
  "</body></html>",
].join("");

describe("collectModuleScripts", () => {
  it("lists external module scripts in document order and nothing else", () => {
    expect(collectModuleScripts(page)).toEqual([
      "/_astro/ClientRouter.js",
      "/_astro/PostLayout.js",
    ]);
  });
});

describe("replaceModuleScript", () => {
  it("swaps exactly the tag with that src, whichever side of src the type sits", () => {
    const inline = renderInlineModuleScript("export const a=1");
    const once = replaceModuleScript(page, "/_astro/ClientRouter.js", inline);
    expect(once).toContain(
      '<script type="module" blocking="render">export const a=1</script>',
    );
    expect(once).toContain(
      '<script src="/_astro/PostLayout.js" type="module"></script>',
    );
    const twice = replaceModuleScript(once, "/_astro/PostLayout.js", inline);
    expect(twice.match(/blocking="render"/g)).toHaveLength(2);
    expect(twice).toContain('<script type="importmap">{}</script>');
  });

  it("leaves the page alone when the src is not a module script", () => {
    expect(replaceModuleScript(page, "/classic.js", "<script></script>")).toBe(
      page,
    );
  });
});

describe("escapeInlineScript / renderInlineModuleScript", () => {
  it("neutralises the sequences that would end the script element early", () => {
    expect(escapeInlineScript('const a="</script>";const b="<!--";')).toBe(
      'const a="\\x3C/script>";const b="\\x3C!--";',
    );
    expect(
      renderInlineModuleScript("import('./x')").startsWith(
        '<script type="module" blocking="render">',
      ),
    ).toBe(true);
  });
});

describe("rewriteRelativeDynamicImports", () => {
  it("points lazy sibling imports at their public chunk directory", () => {
    expect(
      rewriteRelativeDynamicImports(
        'const a=()=>import("./toc-controller.DX.js"),b=()=>import(\n  "./mermaid-zoom.B5.js"),c=()=>import("https://x.example/m.js"),d=1;',
        "/_astro/",
      ),
    ).toBe(
      'const a=()=>import("/_astro/toc-controller.DX.js"),b=()=>import(\n  "/_astro/mermaid-zoom.B5.js"),c=()=>import("https://x.example/m.js"),d=1;',
    );
  });
});
