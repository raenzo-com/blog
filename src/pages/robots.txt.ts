import type { APIContext } from "astro";
import { buildRobotsTxt } from "../lib/feeds";
import { SITE } from "../lib/site";

export function GET(context: APIContext): Response {
  const siteUrl = context.site ? context.site.href : SITE.url;
  return new Response(buildRobotsTxt(siteUrl), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
