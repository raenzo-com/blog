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
  "#df8e1d": "#875308", // yellow    -> 5.28:1 on Latte Mantle (#e6e9ef)
  "#fe640b": "#ad3e00", // peach     -> 4.98:1
  "#40a02b": "#266b28", // green     -> 5.37:1 (matches --brand-accent)
  "#179299": "#0e6f75", // teal      -> 4.86:1
  "#04a5e5": "#036c96", // sky       -> 4.81:1 (matches --link-hover)
  "#209fb5": "#116c7d", // sapphire  -> 4.98:1
  "#e64553": "#b82433", // maroon    -> 5.17:1
  "#dd7878": "#9c3e3e", // flamingo  -> 5.44:1
  "#ea76cb": "#9e2d82", // pink      -> 5.48:1
  "#dc8a78": "#9a4a38", // rosewater -> 5.06:1
  "#d20f39": "#ab0c2e", // red       -> 6.12:1 (matches --brand-destructive)
  "#8839ef": "#7828db", // mauve     -> 5.53:1
  "#7287fd": "#5457b8", // lavender  -> 5.03:1 (matches --brand-lavender)
  "#1e66f5": "#1652cc", // blue      -> 5.55:1 (matches --link-color)
  "#7c7f93": "#585b70", // overlay2  -> 5.49:1
  "#8c8fa1": "#5e6176", // overlay1  -> 5.01:1
  "#9ca0b0": "#63667d", // overlay0  -> 4.63:1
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
