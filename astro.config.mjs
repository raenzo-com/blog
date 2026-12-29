import { execSync } from "node:child_process";
import process from "node:process";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { satteri } from "@astrojs/markdown-satteri";
import tailwindcss from "@tailwindcss/vite";
import { createPeleMermaidPlugin } from "./src/lib/satteri-pele-mermaid";

function resolveCommitId() {
  if (process.env.PUBLIC_COMMIT_ID) {
    return process.env.PUBLIC_COMMIT_ID.trim();
  }
  try {
    return execSync("git rev-parse --short HEAD", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "dev";
  }
}

const commitId = resolveCommitId();

export default defineConfig({
  site: "https://www.raenzo.com/",
  output: "static",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [
    mdx(),
    react(),
    sitemap({
      filter: (page) =>
        !page.endsWith("/search/") &&
        !page.endsWith("/404/") &&
        !page.endsWith("/404.html"),
    }),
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
    },
    processor: satteri({ hastPlugins: [createPeleMermaidPlugin()] }),
  },
});
