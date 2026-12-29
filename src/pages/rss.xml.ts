import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getCollection } from "astro:content";
import { buildRssItems } from "../lib/feeds";
import { SITE } from "../lib/site";

export async function GET(context: APIContext) {
  const posts = await getCollection("posts");
  const items = buildRssItems(posts);

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    customData: `<language>${SITE.lang}</language>`,
    items: items.map((item) => ({
      title: item.title,
      description: item.description,
      link: item.link,
      pubDate: item.pubDate,
      categories: item.categories,
      author: item.author,
    })),
  });
}
