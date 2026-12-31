import { describe, expect, it } from "vitest";
import {
  MONO_BASE_SYMBOLS,
  extractFontCharsFromHtml,
  injectFontHeadTags,
  mergeWithBaseline,
  type SubsetAssetResult,
} from "../../src/lib/font-subset";
import { FONT_ROLE_SPECS } from "../../src/lib/fonts";

describe("extractFontCharsFromHtml", () => {
  it("extracts serif, mono, and lxgw characters across headings, UI mono, code, and quotes", () => {
    const html = `<!doctype html>
<html>
  <head><title>忽略头部</title><style>.ignored{}</style></head>
  <body>
    <header>
      <span class="font-serif">RaeN</span>
      <span class="font-mono">0L 共 3 篇 · 约 4 分钟</span>
      <span class="zed-badge">最新</span>
      <span class="zed-subheader">标签</span>
    </header>
    <main>
      <article id="article-body" class="article-body heti">
        <h2>标题文字</h2>
        <p>普通正文汉字不进入字体子集。</p>
        <blockquote><p>引用楷体</p></blockquote>
        <pre><code>const msg = "代码注释";</code></pre>
      </article>
    </main>
  </body>
</html>`;

    const extracted = extractFontCharsFromHtml(html);

    expect(extracted.serif.has("R")).toBe(true);
    expect(extracted.serif.has("标")).toBe(true);
    expect(extracted.serif.has("普")).toBe(false);

    expect(extracted.lxgw.has("引")).toBe(true);
    expect(extracted.lxgw.has("楷")).toBe(true);
    expect(extracted.hasLxgw).toBe(true);

    expect(extracted.mono.has("0")).toBe(true);
    expect(extracted.mono.has("L")).toBe(true);
    expect(extracted.mono.has("共")).toBe(true);
    expect(extracted.mono.has("篇")).toBe(true);
    expect(extracted.mono.has("最")).toBe(true);
    expect(extracted.mono.has("标")).toBe(true);
    expect(extracted.mono.has("代")).toBe(true);
    expect(extracted.mono.has("码")).toBe(true);
    expect(extracted.mono.has("普")).toBe(false);
  });

  it("reports hasLxgw=false when no blockquote/figcaption/font-lxgw exists", () => {
    const html = `<!doctype html><html><body><h1 class="font-serif">首页</h1><figure class="mermaid-figure"><figcaption>图表</figcaption></figure></body></html>`;
    const extracted = extractFontCharsFromHtml(html);
    expect(extracted.hasLxgw).toBe(false);
    expect(extracted.lxgw.size).toBe(0);
  });
});

describe("mergeWithBaseline & injectFontHeadTags", () => {
  it("merges and sorts characters deterministically", () => {
    const out = mergeWithBaseline(["b", "a", "中"], "ca");
    expect(out).toBe("abc中");
  });

  it("injects preloads and inline @font-face and skips lxgw when unused", () => {
    const assets: SubsetAssetResult[] = [
      {
        spec: FONT_ROLE_SPECS[0],
        fileName: "noto-serif-sc.11111111.woff2",
        publicHref: "/assets/fonts/noto-serif-sc.11111111.woff2",
        bytes: 100,
        glyphCharCount: 10,
        cssRule: '@font-face{font-family:"Noto Serif SC";}',
      },
      {
        spec: FONT_ROLE_SPECS[1],
        fileName: "maple-mono.22222222.woff2",
        publicHref: "/assets/fonts/maple-mono.22222222.woff2",
        bytes: 100,
        glyphCharCount: 10,
        cssRule: '@font-face{font-family:"Maple Mono Normal NF CN";}',
      },
      {
        spec: FONT_ROLE_SPECS[2],
        fileName: "lxgw-wenkai-gb.33333333.woff2",
        publicHref: "/assets/fonts/lxgw-wenkai-gb.33333333.woff2",
        bytes: 100,
        glyphCharCount: 10,
        cssRule: '@font-face{font-family:"LXGW WenKai GB";}',
      },
    ];

    const baseHtml =
      "<html><head><style data-font-faces></style></head><body></body></html>";

    const homeHtml = injectFontHeadTags(baseHtml, assets, false);
    expect(homeHtml).toContain("noto-serif-sc.11111111.woff2");
    expect(homeHtml).toContain("maple-mono.22222222.woff2");
    expect(homeHtml).not.toContain("lxgw-wenkai-gb.33333333.woff2");

    const postHtml = injectFontHeadTags(baseHtml, assets, true);
    expect(postHtml).toContain("lxgw-wenkai-gb.33333333.woff2");
  });

  it("covers all dynamic monospace UI string literals in MONO_BASE_SYMBOLS", () => {
    const baseline = new Set(MONO_BASE_SYMBOLS);
    const dynamicMonoStrings = [
      "拖拽平移 · Ctrl+滚轮缩放 · 双击切换全览",
      "拖拽平移 · ⌘+滚轮缩放 · 双击切换全览",
      "拖拽平移 · 双指缩放 · 双击切换全览",
      "方向键平移 · +/- 缩放 · F 全览 · 0 重置",
      "没有找到与「」匹配的文章。",
      "搜索时出现错误，请稍后重试。",
      "已重置为清晰视图",
      "已复制",
      "复制失败",
      "复制失败，已选中代码，请手动复制",
      "复制失败，已展开源码，请手动复制",
      "复制失败，地址栏已更新",
      "第 1 / 11 节",
    ];
    for (const phrase of dynamicMonoStrings) {
      for (const ch of phrase) {
        if (/\s/.test(ch)) continue;
        expect(baseline.has(ch), `missing mono glyph: ${ch}`).toBe(true);
      }
    }
  });
});
