import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { DEV_FONT_PREFIX } from "./fonts";
import { runSiteFontSubsetting } from "./font-subset";

/**
 * Astro integration that:
 * 1. Serves source WOFF2 fonts under `/_dev/fonts/` during `astro dev`.
 * 2. Scans built HTML in `dist/` at `astro:build:done`, subsets each font family
 *    to the exact characters used across the site, writes hashed WOFF2 assets,
 *    and injects `<link rel="preload">` + inline `<style data-font-faces>` into `<head>`.
 */
export function fontSubsetIntegration(): AstroIntegration {
  let sourceFontsDir = path.resolve(process.cwd(), "src/assets/fonts");

  return {
    name: "raen-0l-font-subset",
    hooks: {
      "astro:config:setup": ({ config, updateConfig }) => {
        sourceFontsDir = fileURLToPath(
          new URL("./src/assets/fonts", config.root),
        );

        updateConfig({
          vite: {
            plugins: [
              {
                name: "raen-0l-dev-fonts",
                configureServer(server) {
                  server.middlewares.use((req, res, next) => {
                    const urlPath = (req.url ?? "").split("?")[0];
                    if (!urlPath.startsWith(DEV_FONT_PREFIX)) {
                      next();
                      return;
                    }
                    const fileName = path.basename(
                      urlPath.slice(DEV_FONT_PREFIX.length),
                    );
                    const filePath = path.join(sourceFontsDir, fileName);
                    if (
                      !fileName.endsWith(".woff2") ||
                      !fs.existsSync(filePath)
                    ) {
                      res.statusCode = 404;
                      res.end("Not found");
                      return;
                    }
                    res.setHeader("Content-Type", "font/woff2");
                    res.setHeader("Cache-Control", "public, max-age=3600");
                    fs.createReadStream(filePath).pipe(res);
                  });
                },
              },
            ],
          },
        });
      },
      "astro:build:done": async ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const assets = await runSiteFontSubsetting({
          distDir,
          sourceFontsDir,
        });
        for (const asset of assets) {
          const kb = (asset.bytes / 1024).toFixed(1);
          logger.info(
            `Subset ${asset.spec.family}: ${asset.glyphCharCount} chars -> ${asset.publicHref} (${kb} KB)`,
          );
        }
      },
    },
  };
}
