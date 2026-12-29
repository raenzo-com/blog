import preloadManifest from "../../public/assets/fonts/preload-manifest.json";

/**
 * Returns critical Noto Serif SC woff2 shard URLs to <link rel="preload">.
 */
export function getCriticalHeadingShards(): string[] {
  return Array.isArray(preloadManifest.criticalHeadingShards)
    ? preloadManifest.criticalHeadingShards
    : [];
}
