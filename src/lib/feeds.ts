import {
  getPostUrl,
  getVisibleSortedPosts,
  type PostLike,
  type VisibilityOptions,
} from "./posts";
import { SITE } from "./site";

export interface RssFeedItem {
  title: string;
  description: string;
  link: string;
  pubDate: Date;
  categories: string[];
  author: string;
}

export function buildRssItems(
  posts: PostLike[],
  options: VisibilityOptions = {},
): RssFeedItem[] {
  const visible = getVisibleSortedPosts(posts, options);
  return visible.map((post) => ({
    title: post.data.title,
    description: post.data.description,
    link: getPostUrl(post),
    pubDate: post.data.pubDate,
    categories: post.data.tags,
    author: SITE.author,
  }));
}

export function shouldIncludeInSitemap(pageUrl: string): boolean {
  const pathname = pageUrl.startsWith("http")
    ? new URL(pageUrl).pathname
    : pageUrl;
  return (
    pathname !== "/search/" &&
    pathname !== "/search" &&
    pathname !== "/404/" &&
    pathname !== "/404" &&
    pathname !== "/404.html"
  );
}

export function buildRobotsTxt(siteUrl: string = SITE.url): string {
  const sitemapUrl = new URL("sitemap-index.xml", siteUrl).href;
  return `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`;
}
