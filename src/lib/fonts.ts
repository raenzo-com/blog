export interface FontRoleSpec {
  id: "serif" | "mono" | "lxgw";
  slug: string;
  family: string;
  weight: string;
  style: "normal";
  sourceFile: string;
}

export const FONT_ROLE_SPECS: readonly FontRoleSpec[] = [
  {
    id: "serif",
    slug: "noto-serif-sc",
    family: "Noto Serif SC",
    weight: "200 900",
    style: "normal",
    sourceFile: "NotoSerifSC-VF.woff2",
  },
  {
    id: "mono",
    slug: "maple-mono",
    family: "Maple Mono Normal NF CN",
    weight: "400",
    style: "normal",
    sourceFile: "MapleMonoNormal-NF-CN-Regular.woff2",
  },
  {
    id: "lxgw",
    slug: "lxgw-wenkai-gb",
    family: "LXGW WenKai GB",
    weight: "400",
    style: "normal",
    sourceFile: "LXGWWenKaiGB-Regular.woff2",
  },
];

export const DEV_FONT_PREFIX = "/_dev/fonts/";

/**
 * Generates @font-face CSS pointing to local source WOFF2 fonts in `astro dev`.
 * Production builds replace `<style data-font-faces>` with subsetted CSS & preloads.
 */
export function getDevFontCss(): string {
  return FONT_ROLE_SPECS.map(
    (spec) =>
      `@font-face{font-family:"${spec.family}";src:url("${DEV_FONT_PREFIX}${spec.sourceFile}") format("woff2");font-style:${spec.style};font-weight:${spec.weight};font-display:optional;}`,
  ).join("");
}
