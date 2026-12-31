import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

/**
 * Astro integration that inlines the static import closure of every
 * `<script type="module" src>` in the built pages and marks the result
 * `blocking="render"`.
 *
 * A module script is fetched only once the parser reaches it and each relative import
 * inside it costs another round trip, so on a slow link the graph finishes after first
 * paint. Every DOM change and forced layout the scripts then make is a separate long
 * task after FCP — exactly what Total Blocking Time counts. Inlined, the graph costs no
 * request at all; with `blocking="render"` the browser runs it as soon as parsing ends
 * and paints once, with the prose enhancements already in place. Dynamic `import()`s of
 * sibling chunks stay lazy so per-feature code (TOC, Mermaid zoom) is still fetched only
 * when a page needs it.
 */

const SCRIPT_TAG_RE = /<script\b[^>]*>/g;
const MODULE_SCRIPT_RE =
  /(?<![-\w])type\s*=\s*["']module["'][^>]*\bsrc\s*=\s*["']([^"']+)["']|\bsrc\s*=\s*["']([^"']+)["'][^>]*(?<![-\w])type\s*=\s*["']module["']/g;
const RELATIVE_DYNAMIC_IMPORT_RE = /(import\(\s*["'])\.\/([^"']+["']\s*\))/g;

export interface BundledModule {
  /** Bundled, minified ES module source with sibling dynamic imports on their public paths. */
  readonly code: string;
}

/**
 * Lists the `src` of every external module script in a page, in document order.
 * Inline `<script type="module">` bodies and classic scripts are not entries.
 */
export function collectModuleScripts(html: string): string[] {
  const srcs: string[] = [];
  for (const tag of html.match(SCRIPT_TAG_RE) ?? []) {
    MODULE_SCRIPT_RE.lastIndex = 0;
    const match = MODULE_SCRIPT_RE.exec(tag);
    if (match) srcs.push(match[1] ?? match[2] ?? "");
  }
  return srcs.filter(Boolean);
}

/**
 * Makes JS safe to paste between `<script>` tags: `</script` and `<!--` would otherwise
 * end the element or change the tokenizer state. `\x3C` is `<` inside any string or
 * regular expression, which is the only place a bundler emits those sequences.
 */
export function escapeInlineScript(code: string): string {
  return code.replace(/<(\/script>|!--)/g, "\\x3C$1");
}

/** Rewrites `import("./sibling.js")` left external by the bundler to its public chunk path. */
export function rewriteRelativeDynamicImports(
  code: string,
  chunkDirUrl: string,
): string {
  return code.replace(
    RELATIVE_DYNAMIC_IMPORT_RE,
    (_match, opening: string, rest: string) =>
      `${opening}${chunkDirUrl}${rest}`,
  );
}

/**
 * Bundles a built chunk and its static import closure into one minified ES module.
 * Dynamic imports of relative paths are kept external — they are per-feature chunks
 * that must stay lazy — and come out pointing at their public paths.
 */
export async function bundleChunk(options: {
  entryFile: string;
  chunkDirUrl: string;
}): Promise<BundledModule> {
  const result = await build({
    entryPoints: [options.entryFile],
    bundle: true,
    write: false,
    format: "esm",
    minify: true,
    target: "es2022",
    legalComments: "none",
    logLevel: "silent",
    plugins: [
      {
        name: "keep-dynamic-imports-lazy",
        setup(pluginBuild) {
          pluginBuild.onResolve({ filter: /.*/ }, (args) =>
            args.kind === "dynamic-import" && args.path.startsWith(".")
              ? { path: args.path, external: true }
              : undefined,
          );
        },
      },
    ],
  });
  const output = result.outputFiles[0];
  if (!output)
    throw new Error(`esbuild produced no output for ${options.entryFile}`);
  return {
    code: rewriteRelativeDynamicImports(output.text, options.chunkDirUrl),
  };
}

/** The `<script>` element that replaces an external module script with its inlined bundle. */
export function renderInlineModuleScript(code: string): string {
  return `<script type="module" blocking="render">${escapeInlineScript(code)}</script>`;
}

/**
 * Replaces the `<script type="module" src>` tag for `src` with `replacement`. Returns the
 * HTML unchanged when no such tag exists.
 */
export function replaceModuleScript(
  html: string,
  src: string,
  replacement: string,
): string {
  return html.replace(SCRIPT_TAG_RE, (tag) => {
    MODULE_SCRIPT_RE.lastIndex = 0;
    const match = MODULE_SCRIPT_RE.exec(tag);
    if (!match) return tag;
    return (match[1] ?? match[2]) === src ? replacement : tag;
  });
}

export function collectHtmlFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...collectHtmlFiles(full));
    else if (entry.isFile() && entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

function resolveChunkFile(
  url: string,
  distDir: string,
  base: string,
): string | null {
  const file = path.join(distDir, url.slice(base.length).split(/[?#]/)[0]);
  return url.startsWith(base) && file.startsWith(distDir) && fs.existsSync(file)
    ? file
    : null;
}

/**
 * Rewrites every built page so its module scripts are inlined and render-blocking.
 * Returns the number of scripts inlined. Bundles are cached per chunk URL because the
 * ClientRouter, for instance, is shared by every page.
 */
export async function inlinePageModules(options: {
  distDir: string;
  base: string;
}): Promise<number> {
  const { distDir, base } = options;
  const bundles = new Map<string, Promise<BundledModule | null>>();
  const bundleFor = (src: string): Promise<BundledModule | null> => {
    const cached = bundles.get(src);
    if (cached) return cached;
    const pending = (async () => {
      const entryFile = resolveChunkFile(src, distDir, base);
      if (!entryFile) return null;
      const chunkDirUrl = `${base}${path.relative(distDir, path.dirname(entryFile))}/`;
      return bundleChunk({ entryFile, chunkDirUrl });
    })();
    bundles.set(src, pending);
    return pending;
  };

  let inlined = 0;
  for (const file of collectHtmlFiles(distDir)) {
    let html = fs.readFileSync(file, "utf8");
    for (const src of collectModuleScripts(html)) {
      const bundle = await bundleFor(src);
      if (!bundle) continue;
      html = replaceModuleScript(
        html,
        src,
        renderInlineModuleScript(bundle.code),
      );
      inlined += 1;
    }
    fs.writeFileSync(file, html, "utf8");
  }
  return inlined;
}

export function inlineModulesIntegration(): AstroIntegration {
  let base = "/";
  return {
    name: "raen-0l-inline-modules",
    hooks: {
      "astro:config:setup": ({ config }) => {
        base = config.base;
      },
      "astro:build:done": async ({ dir, logger }) => {
        const inlined = await inlinePageModules({
          distDir: fileURLToPath(dir),
          base,
        });
        logger.info(`Inlined ${inlined} module scripts across the built pages`);
      },
    },
  };
}
