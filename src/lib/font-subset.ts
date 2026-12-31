import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fontace } from "fontace";
import { fromHtml } from "hast-util-from-html";
import subsetFont from "subset-font";
import { FONT_ROLE_SPECS, type FontRoleSpec } from "./fonts";

export interface ExtractedPageFonts {
  serif: Set<string>;
  mono: Set<string>;
  lxgw: Set<string>;
  hasLxgw: boolean;
}

interface HastNodeLike {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNodeLike[];
}

interface WalkContext {
  inArticleBody: boolean;
  inMermaid: boolean;
  inFootnotes: boolean;
  inSerif: boolean;
  inMono: boolean;
  inLxgw: boolean;
}

const SKIP_TAGS = new Set(["head", "script", "style", "noscript", "template"]);

const MONO_CLASSES = new Set([
  "font-mono",
  "zed-subheader",
  "zed-badge",
  "mermaid-header",
  "mermaid-zoom-btn",
  "mermaid-zoom-hint",
  "mermaid-source-summary",
  "code-block-header",
  "code-copy-btn",
]);

const BASE_ASCII = Array.from({ length: 0x7f - 0x20 }, (_, i) =>
  String.fromCharCode(0x20 + i),
).join("");

const SERIF_BASE_SYMBOLS =
  BASE_ASCII + "·—–…“”‘’、。，．：；？！（）《》「」『』【】";
export const MONO_BASE_SYMBOLS =
  BASE_ASCII +
  "·—–…→←↑↓−⌘©®™°×÷±≈≠≤≥，、。「」“”‘’找到篇文章索引已就绪请输入关键词开始搜索暂不可用中出错条结果拖拽平移双指滚轮缩放双击切换全览放大查看复制失败当前为开发模式且尚未生成请先执行构建后再试检查网络连接重试没有与匹配显示前清空搜索浏览标签查看归档正在准备加载脚本流程图时序甘特状态类实体关系饼的现误稍晰视方向键重置第节选代码展源地址栏更新手动";
const LXGW_BASE_SYMBOLS =
  BASE_ASCII + "·—–…“”‘’、。，．：；？！（）《》「」『』【】";

function getClassList(props: Record<string, unknown> | undefined): Set<string> {
  if (!props) return new Set();
  const raw = props.className ?? props.class;
  if (Array.isArray(raw)) {
    return new Set(raw.flatMap((v) => String(v).split(/\s+/)).filter(Boolean));
  }
  if (typeof raw === "string") {
    return new Set(raw.split(/\s+/).filter(Boolean));
  }
  return new Set();
}

function hasAnyClass(classes: Set<string>, targets: Set<string>): boolean {
  for (const t of targets) {
    if (classes.has(t)) return true;
  }
  return false;
}

/**
 * Extracts characters used by each custom font role from a single built HTML document.
 */
export function extractFontCharsFromHtml(html: string): ExtractedPageFonts {
  const serif = new Set<string>();
  const mono = new Set<string>();
  const lxgw = new Set<string>();
  let hasLxgw = false;

  const tree = fromHtml(html) as unknown as HastNodeLike;

  function visit(node: HastNodeLike, ctx: WalkContext): void {
    if (node.type === "text") {
      const value = node.value ?? "";
      for (const ch of value) {
        if (/\s/.test(ch)) continue;
        if (ctx.inSerif) serif.add(ch);
        if (ctx.inMono) mono.add(ch);
        if (ctx.inLxgw) {
          lxgw.add(ch);
          hasLxgw = true;
        }
      }
      return;
    }

    if (node.type === "element") {
      const tag = (node.tagName ?? "").toLowerCase();
      if (SKIP_TAGS.has(tag)) return;

      const props = node.properties;
      const classes = getClassList(props);
      const id = typeof props?.id === "string" ? props.id : "";
      const styleAttr = typeof props?.style === "string" ? props.style : "";
      const fontFamilyAttr =
        typeof props?.fontFamily === "string"
          ? props.fontFamily
          : typeof props?.["font-family"] === "string"
            ? props["font-family"]
            : "";

      const inArticleBody =
        ctx.inArticleBody ||
        id === "article-body" ||
        classes.has("article-body");
      const inMermaid = ctx.inMermaid || classes.has("mermaid-figure");
      const inFootnotes =
        ctx.inFootnotes ||
        classes.has("footnotes") ||
        props?.dataFootnotes !== undefined ||
        props?.["data-footnotes"] !== undefined;

      const explicitMono =
        tag === "pre" ||
        tag === "code" ||
        tag === "kbd" ||
        (inFootnotes && tag === "h2") ||
        hasAnyClass(classes, MONO_CLASSES) ||
        /pele-font-mono|Maple Mono/i.test(styleAttr + " " + fontFamilyAttr);

      const explicitSerif =
        classes.has("font-serif") ||
        (inArticleBody && !inFootnotes && /^h[1-6]$/.test(tag));

      const explicitLxgw =
        classes.has("font-lxgw") ||
        tag === "blockquote" ||
        (tag === "figcaption" && !inMermaid);

      let inMono = ctx.inMono;
      let inSerif = ctx.inSerif;
      if (explicitMono) {
        inMono = true;
        inSerif = false;
      } else if (explicitSerif) {
        inSerif = true;
        inMono = false;
      } else if (
        classes.has("font-sans") ||
        classes.has("font-sans-no-emoji")
      ) {
        inMono = false;
        inSerif = false;
      }

      const nextCtx: WalkContext = {
        inArticleBody,
        inMermaid,
        inFootnotes,
        inSerif,
        inMono,
        inLxgw: ctx.inLxgw || explicitLxgw,
      };

      for (const child of node.children ?? []) {
        visit(child, nextCtx);
      }
      return;
    }

    for (const child of node.children ?? []) {
      visit(child, ctx);
    }
  }

  visit(tree, {
    inArticleBody: false,
    inMermaid: false,
    inFootnotes: false,
    inSerif: false,
    inMono: false,
    inLxgw: false,
  });

  return { serif, mono, lxgw, hasLxgw };
}

export function mergeWithBaseline(
  chars: Iterable<string>,
  baseline: string,
): string {
  const merged = new Set<string>();
  for (const ch of baseline) merged.add(ch);
  for (const ch of chars) merged.add(ch);
  return [...merged]
    .sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!)
    .join("");
}

export interface SubsetAssetResult {
  spec: FontRoleSpec;
  fileName: string;
  publicHref: string;
  bytes: number;
  glyphCharCount: number;
  cssRule: string;
}

export async function createFontSubsetAsset(
  spec: FontRoleSpec,
  sourceBuffer: Buffer,
  text: string,
  outDir: string,
): Promise<SubsetAssetResult> {
  const subsetBuffer = await subsetFont(sourceBuffer, text, {
    targetFormat: "woff2",
  });
  const hash = createHash("sha256")
    .update(subsetBuffer)
    .digest("hex")
    .slice(0, 8);
  const fileName = `${spec.slug}.${hash}.woff2`;
  const publicHref = `/assets/fonts/${fileName}`;

  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(path.join(outDir, fileName), subsetBuffer);

  const meta = fontace(subsetBuffer);
  const unicodeRange = meta.unicodeRange
    ? `unicode-range:${meta.unicodeRange.replace(/,\s+/g, ",")};`
    : "";
  const cssRule = `@font-face{font-family:"${spec.family}";src:url("${publicHref}") format("woff2");font-style:${spec.style};font-weight:${spec.weight};font-display:optional;${unicodeRange}}`;

  return {
    spec,
    fileName,
    publicHref,
    bytes: subsetBuffer.length,
    glyphCharCount: [...new Set(text)].length,
    cssRule,
  };
}

const FONT_STYLE_TAG_RE = /<style\b[^>]*\bdata-font-faces\b[^>]*><\/style>/;

export function injectFontHeadTags(
  html: string,
  assets: readonly SubsetAssetResult[],
  includeLxgw: boolean,
): string {
  if (!FONT_STYLE_TAG_RE.test(html)) return html;

  const activeAssets = assets.filter(
    (a) => a.spec.id !== "lxgw" || includeLxgw,
  );
  const preloads = activeAssets
    .map(
      (a) =>
        `<link rel="preload" as="font" type="font/woff2" href="${a.publicHref}" crossorigin>`,
    )
    .join("");
  const inlineCss = activeAssets.map((a) => a.cssRule).join("");
  const replacement = `${preloads}<style data-font-faces>${inlineCss}</style>`;

  return html.replace(FONT_STYLE_TAG_RE, () => replacement);
}

async function collectHtmlFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectHtmlFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      files.push(full);
    }
  }
  return files;
}

export async function runSiteFontSubsetting(options: {
  distDir: string;
  sourceFontsDir: string;
}): Promise<SubsetAssetResult[]> {
  const htmlFiles = await collectHtmlFiles(options.distDir);
  if (htmlFiles.length === 0) return [];

  const siteSerif = new Set<string>();
  const siteMono = new Set<string>();
  const siteLxgw = new Set<string>();
  const pageData = new Map<string, { html: string; hasLxgw: boolean }>();

  for (const file of htmlFiles) {
    const html = await fs.readFile(file, "utf8");
    const extracted = extractFontCharsFromHtml(html);
    for (const ch of extracted.serif) siteSerif.add(ch);
    for (const ch of extracted.mono) siteMono.add(ch);
    for (const ch of extracted.lxgw) siteLxgw.add(ch);
    pageData.set(file, { html, hasLxgw: extracted.hasLxgw });
  }

  const textByRole: Record<FontRoleSpec["id"], string> = {
    serif: mergeWithBaseline(siteSerif, SERIF_BASE_SYMBOLS),
    mono: mergeWithBaseline(siteMono, MONO_BASE_SYMBOLS),
    lxgw: mergeWithBaseline(siteLxgw, LXGW_BASE_SYMBOLS),
  };

  const fontsOutDir = path.join(options.distDir, "assets", "fonts");
  const results: SubsetAssetResult[] = [];

  for (const spec of FONT_ROLE_SPECS) {
    const srcPath = path.join(options.sourceFontsDir, spec.sourceFile);
    const sourceBuffer = await fs.readFile(srcPath);
    const asset = await createFontSubsetAsset(
      spec,
      sourceBuffer,
      textByRole[spec.id],
      fontsOutDir,
    );
    results.push(asset);
  }

  await Promise.all(
    Array.from(pageData.entries()).map(async ([file, data]) => {
      const updated = injectFontHeadTags(data.html, results, data.hasLxgw);
      if (updated !== data.html) {
        await fs.writeFile(file, updated, "utf8");
      }
    }),
  );

  return results;
}
