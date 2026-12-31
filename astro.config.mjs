import { execSync } from "node:child_process";
import process from "node:process";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { satteri } from "@astrojs/markdown-satteri";
import tailwindcss from "@tailwindcss/vite";
import { fontSubsetIntegration } from "./src/lib/astro-font-subset";
import { inlineModulesIntegration } from "./src/lib/astro-inline-modules";
import { createArticleChromePlugin } from "./src/lib/satteri-article-chrome";
import { createFootnotesPlugin } from "./src/lib/satteri-footnotes";
import { createPeleMermaidPlugin } from "./src/lib/satteri-pele-mermaid";
import { createTaskListsPlugin } from "./src/lib/satteri-task-lists";

const COMMIT_ID_LENGTH = 7;

function resolveCommitId() {
  const fromEnv = process.env.PUBLIC_COMMIT_ID?.trim();
  if (fromEnv) {
    return fromEnv.slice(0, COMMIT_ID_LENGTH);
  }
  try {
    return execSync(`git rev-parse --short=${COMMIT_ID_LENGTH} HEAD`, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "dev";
  }
}

const commitId = resolveCommitId();

const LATTE_SHIKI_AA_MAP = {
  "#df8e1d": "#965e0b", // yellow -> 5.15:1 on --code-surface
  "#fe640b": "#b84200", // peach  -> 5.26:1
  "#40a02b": "#2b742d", // green  -> 5.52:1 (matches --brand-accent)
  "#179299": "#0e6f75", // teal   -> 5.66:1
  "#04a5e5": "#036c96", // sky    -> 5.56:1
  "#209fb5": "#116c7d", // sapphire -> 5.65:1
  "#e64553": "#b82433", // maroon -> 6.02:1
  "#dd7878": "#9c3e3e", // flamingo -> 6.09:1
  "#ea76cb": "#9e2d82", // pink   -> 6.22:1
  "#dc8a78": "#9a4a38", // rosewater -> 5.62:1
  "#7c7f93": "#5e6176", // overlay2 -> 5.83:1
  "#8c8fa1": "#5e6176", // overlay1 -> 5.83:1
  "#9ca0b0": "#5e6176", // overlay0 -> 5.83:1
  "#1e66f5": "#1652cc", // blue   -> 6.46:1
};

const shikiLatteContrastTransformer = {
  name: "latte-wcag-aa-contrast",
  span(hast) {
    const style = hast?.properties?.style;
    if (typeof style !== "string") return;
    hast.properties.style = style.replace(
      /--shiki-light:(#[0-9a-fA-F]{6})/g,
      (full, hex) => {
        const replacement = LATTE_SHIKI_AA_MAP[hex.toLowerCase()];
        return replacement ? `--shiki-light:${replacement}` : full;
      },
    );
  },
};

export default defineConfig({
  site: "https://www.raenzo.com/",
  output: "static",
  trailingSlash: "always",
  build: {
    format: "directory",
    // A linked stylesheet costs a full request round trip (RTT + edge TTFB) before first
    // paint on every page; inline it so the HTML document is the only render-blocking
    // request. The ClientRouter keeps identical inline <style> elements across
    // navigations, so client-side page changes do not re-parse them. See ADR-0013.
    inlineStylesheets: "always",
  },
  integrations: [
    mdx(),
    react(),
    sitemap({
      filter: (page) =>
        !page.endsWith("/search/") &&
        !page.endsWith("/404/") &&
        !page.endsWith("/404.html"),
    }),
    inlineModulesIntegration(),
    fontSubsetIntegration(),
  ],
  vite: {
    plugins: [tailwindcss()],
    define: {
      "import.meta.env.PUBLIC_COMMIT_ID": JSON.stringify(commitId),
    },
  },
  markdown: {
    syntaxHighlight: { type: "shiki", excludeLangs: ["mermaid"] },
    shikiConfig: {
      themes: { light: "catppuccin-latte", dark: "catppuccin-mocha" },
      defaultColor: false,
      wrap: false,
      transformers: [shikiLatteContrastTransformer],
    },
    processor: satteri({
      hastPlugins: [
        createArticleChromePlugin(),
        createPeleMermaidPlugin(),
        createFootnotesPlugin(),
        createTaskListsPlugin(),
      ],
    }),
  },
});
