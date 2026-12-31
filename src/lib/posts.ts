import { SITE } from "./site";

export interface PostData {
  title: string;
  description: string;
  pubDate: Date;
  updatedDate?: Date;
  tags: string[];
  draft: boolean;
  slug?: string;
}

export interface PostLike {
  id: string;
  body?: string;
  data: PostData;
}

export interface ReadingStats {
  minutes: number;
  cjkChars: number;
  latinWords: number;
  totalUnits: number;
}

export interface TagSummary {
  label: string;
  slug: string;
  count: number;
}

export interface VisibilityOptions {
  now?: Date;
  isDev?: boolean;
}

export interface PageSlice<T> {
  page: number;
  totalPages: number;
  items: T[];
  url: string;
  prevUrl: string | null;
  nextUrl: string | null;
}

export function normalizeSlug(raw: string): string {
  const normalized = raw
    .trim()
    .replace(/\/index\.mdx?$/i, "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\s+/g, "-")
    .replace(/[A-Z]+/g, (match) => match.toLowerCase());

  if (!normalized) {
    throw new Error(`Invalid post slug: "${raw}" normalized to empty string.`);
  }
  return normalized;
}

export function getPostSlug(entry: PostLike): string {
  const base = entry.data.slug ?? entry.id;
  return normalizeSlug(base);
}

export function getPostUrl(entry: PostLike): string {
  return `/posts/${encodeURIComponent(getPostSlug(entry))}/`;
}

export function assertUniquePostSlugs<T extends PostLike>(posts: T[]): void {
  const seen = new Map<string, string>();
  for (const post of posts) {
    const slug = getPostSlug(post);
    const existingId = seen.get(slug);
    if (existingId !== undefined) {
      throw new Error(
        `Duplicate normalized post slug "${slug}" found in entries "${existingId}" and "${post.id}".`,
      );
    }
    seen.set(slug, post.id);
  }
}

export function normalizeTagSlug(tag: string): string {
  return tag
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[A-Z]+/g, (match) => match.toLowerCase());
}

export function getTagUrl(tagSlug: string): string {
  return `/tags/${encodeURIComponent(tagSlug)}/`;
}

export function isPostVisible(
  entry: PostLike,
  options: VisibilityOptions = {},
): boolean {
  const isDev = options.isDev ?? Boolean(import.meta.env?.DEV);
  const now = options.now ?? new Date();
  if (!isDev && entry.data.draft) return false;
  if (!isDev && entry.data.pubDate.getTime() > now.getTime()) return false;
  return true;
}

export function sortPostsDesc<T extends PostLike>(posts: T[]): T[] {
  return [...posts].sort((a, b) => {
    const diff = b.data.pubDate.getTime() - a.data.pubDate.getTime();
    if (diff !== 0) return diff;
    return getPostSlug(a).localeCompare(getPostSlug(b), "en");
  });
}

export function getVisibleSortedPosts<T extends PostLike>(
  posts: T[],
  options: VisibilityOptions = {},
): T[] {
  assertUniquePostSlugs(posts);
  return sortPostsDesc(posts.filter((entry) => isPostVisible(entry, options)));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SITE.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getPostYear(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SITE.timeZone,
    year: "numeric",
  }).format(date);
}

export function groupPostsByYear<T extends PostLike>(
  postsDesc: T[],
): Array<{ year: string; posts: T[] }> {
  const groups = new Map<string, T[]>();
  for (const post of postsDesc) {
    const year = getPostYear(post.data.pubDate);
    const bucket = groups.get(year);
    if (bucket) {
      bucket.push(post);
    } else {
      groups.set(year, [post]);
    }
  }
  return Array.from(groups.entries())
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([year, posts]) => ({ year, posts }));
}

export function estimateReadingTime(rawBody: string | undefined): ReadingStats {
  const source = (rawBody ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^import\s.+$/gm, " ")
    .replace(/^export\s.+$/gm, " ");

  const cjkMatches = source.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g);
  const cjkChars = cjkMatches ? cjkMatches.length : 0;

  const nonCjk = source.replace(
    /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g,
    " ",
  );
  const latinMatches = nonCjk.match(/[A-Za-z0-9_'-]+/g);
  const latinWords = latinMatches ? latinMatches.length : 0;

  const totalUnits = cjkChars + latinWords;
  const minutes = Math.max(1, Math.ceil(cjkChars / 320 + latinWords / 200));

  return { minutes, cjkChars, latinWords, totalUnits };
}

export function collectTags(posts: PostLike[]): TagSummary[] {
  const map = new Map<string, TagSummary>();
  for (const post of posts) {
    const seenInPost = new Set<string>();
    for (const rawTag of post.data.tags) {
      const trimmed = rawTag.trim();
      if (!trimmed) continue;
      const slug = normalizeTagSlug(trimmed);
      if (!slug || seenInPost.has(slug)) continue;
      seenInPost.add(slug);
      const existing = map.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(slug, { label: trimmed, slug, count: 1 });
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.label.localeCompare(b.label, "zh-CN");
  });
}

export function filterPostsByTagSlug<T extends PostLike>(
  postsDesc: T[],
  tagSlug: string,
): T[] {
  const target = normalizeTagSlug(tagSlug);
  return postsDesc.filter((post) =>
    post.data.tags.some((t) => normalizeTagSlug(t) === target),
  );
}

export function getRelatedPosts<T extends PostLike>(
  current: T,
  allSortedDesc: T[],
  limit = 3,
): T[] {
  const currentSlug = getPostSlug(current);
  const currentTags = new Set(current.data.tags.map(normalizeTagSlug));
  if (currentTags.size === 0) return [];

  return allSortedDesc
    .filter((entry) => getPostSlug(entry) !== currentSlug)
    .map((entry) => {
      const entryUniqueTags = new Set(entry.data.tags.map(normalizeTagSlug));
      let shared = 0;
      for (const tag of entryUniqueTags) {
        if (currentTags.has(tag)) shared += 1;
      }
      return { entry, shared };
    })
    .filter((item) => item.shared > 0)
    .sort((a, b) => {
      if (b.shared !== a.shared) return b.shared - a.shared;
      return b.entry.data.pubDate.getTime() - a.entry.data.pubDate.getTime();
    })
    .slice(0, limit)
    .map((item) => item.entry);
}

export function getAdjacentPosts<T extends PostLike>(
  current: T,
  allSortedDesc: T[],
): { prev: T | null; next: T | null } {
  const currentSlug = getPostSlug(current);
  const index = allSortedDesc.findIndex((p) => getPostSlug(p) === currentSlug);
  if (index === -1) return { prev: null, next: null };

  // Chronological: newer post = next, older post = prev
  return {
    next: index > 0 ? allSortedDesc[index - 1] : null,
    prev: index < allSortedDesc.length - 1 ? allSortedDesc[index + 1] : null,
  };
}

export function getPageUrl(page: number): string {
  return page <= 1 ? "/" : `/page/${page}/`;
}

export interface HomePagination<T> {
  showLatestBand: boolean;
  latestThree: T[];
  browsePosts: T[];
  slices: Array<PageSlice<T>>;
}

export function getHomePaginatedPosts<T>(
  allPosts: T[],
  pageSize: number = SITE.postsPerPage,
): HomePagination<T> {
  const showLatestBand = allPosts.length > 3;
  const latestThree = showLatestBand ? allPosts.slice(0, 3) : [];
  const browsePosts = showLatestBand ? allPosts.slice(3) : allPosts;
  const slices = paginatePosts(browsePosts, pageSize);

  return {
    showLatestBand,
    latestThree,
    browsePosts,
    slices,
  };
}

export function paginatePosts<T>(
  posts: T[],
  pageSize: number = SITE.postsPerPage,
): Array<PageSlice<T>> {
  const totalPages = Math.max(1, Math.ceil(posts.length / pageSize));
  const slices: Array<PageSlice<T>> = [];

  for (let page = 1; page <= totalPages; page++) {
    const start = (page - 1) * pageSize;
    const items = posts.slice(start, start + pageSize);
    slices.push({
      page,
      totalPages,
      items,
      url: getPageUrl(page),
      prevUrl: page > 1 ? getPageUrl(page - 1) : null,
      nextUrl: page < totalPages ? getPageUrl(page + 1) : null,
    });
  }

  return slices;
}
