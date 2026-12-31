import { describe, expect, it } from "vitest";
import {
  assertUniquePostSlugs,
  collectTags,
  estimateReadingTime,
  filterPostsByTagSlug,
  formatDate,
  getAdjacentPosts,
  getHomePaginatedPosts,
  getPostSlug,
  getPostYear,
  getRelatedPosts,
  groupPostsByYear,
  isPostVisible,
  normalizeSlug,
  normalizeTagSlug,
  paginatePosts,
  sortPostsDesc,
  type PostLike,
} from "../../src/lib/posts";
import {
  buildRobotsTxt,
  buildRssItems,
  shouldIncludeInSitemap,
} from "../../src/lib/feeds";

function makePost(
  id: string,
  overrides: Partial<PostLike["data"]> & { body?: string } = {},
): PostLike {
  const { body = "示例正文内容。", ...dataOverrides } = overrides;
  return {
    id,
    body,
    data: {
      title: `Post ${id}`,
      description: `Description for ${id}`,
      pubDate: new Date("2026-12-01T00:00:00+08:00"),
      tags: [],
      draft: false,
      ...dataOverrides,
    },
  };
}

describe("slug normalization and collision detection", () => {
  it("normalizes Latin case, whitespace, slashes, index.mdx suffix, and preserves CJK", () => {
    expect(normalizeSlug("  Hello World/index.mdx ")).toBe("hello-world");
    expect(normalizeSlug("/Astro 7 架构笔记/index.md")).toBe(
      "astro-7-架构笔记",
    );
    expect(normalizeSlug("  My   Post  ")).toBe("my-post");
    expect(() => normalizeSlug("   /index.mdx ")).toThrow();
  });

  it("prefers frontmatter slug override over folder id", () => {
    const post = makePost("folder-name/index.mdx", {
      slug: "Custom Slug 中文",
    });
    expect(getPostSlug(post)).toBe("custom-slug-中文");
  });

  it("fails build when normalized slugs collide", () => {
    const a = makePost("Hello-World/index.mdx");
    const b = makePost("another-folder/index.mdx", { slug: "hello world" });
    expect(() => assertUniquePostSlugs([a, b])).toThrow(
      /Duplicate normalized post slug "hello-world"/,
    );
  });
});

describe("tag normalization, collection, and filtering", () => {
  it("collapses case/whitespace variants, preserves first-seen label, sorts by count desc then zh-CN locale", () => {
    const posts = [
      makePost("a", { tags: [" Astro ", "中文排版", "astro"] }),
      makePost("b", { tags: ["ASTRO", "Catppuccin"] }),
      makePost("c", { tags: ["中文排版", "Web Dev"] }),
    ];

    expect(normalizeTagSlug("  Web   Dev ")).toBe("web-dev");
    expect(normalizeTagSlug("中文 排版")).toBe("中文-排版");

    const tags = collectTags(posts);
    expect(tags).toEqual([
      { label: "中文排版", slug: "中文排版", count: 2 },
      { label: "Astro", slug: "astro", count: 2 },
      { label: "Catppuccin", slug: "catppuccin", count: 1 },
      { label: "Web Dev", slug: "web-dev", count: 1 },
    ]);

    expect(filterPostsByTagSlug(posts, "web-dev").map((p) => p.id)).toEqual([
      "c",
    ]);
  });
});

describe("visibility filtering and sorting", () => {
  const now = new Date("2026-12-29T12:00:00+08:00");
  const published = makePost("published", {
    pubDate: new Date("2026-12-28T00:00:00+08:00"),
  });
  const draft = makePost("draft", {
    draft: true,
    pubDate: new Date("2026-12-28T00:00:00+08:00"),
  });
  const future = makePost("future", {
    pubDate: new Date("2026-12-30T00:00:00+08:00"),
  });

  it("hides drafts and future posts in production, shows them in dev", () => {
    expect(isPostVisible(published, { now, isDev: false })).toBe(true);
    expect(isPostVisible(draft, { now, isDev: false })).toBe(false);
    expect(isPostVisible(future, { now, isDev: false })).toBe(false);

    expect(isPostVisible(draft, { now, isDev: true })).toBe(true);
    expect(isPostVisible(future, { now, isDev: true })).toBe(true);
  });

  it("sorts posts by pubDate descending", () => {
    const p1 = makePost("old", {
      pubDate: new Date("2025-05-01T00:00:00+08:00"),
    });
    const p2 = makePost("mid", {
      pubDate: new Date("2026-01-01T00:00:00+08:00"),
    });
    const p3 = makePost("new", {
      pubDate: new Date("2026-12-28T00:00:00+08:00"),
    });
    expect(sortPostsDesc([p1, p3, p2]).map((p) => p.id)).toEqual([
      "new",
      "mid",
      "old",
    ]);
  });
});

describe("date formatting in Asia/Shanghai and archive grouping", () => {
  it("formats dates and years in Asia/Shanghai timezone across UTC midnight boundary", () => {
    // 2026-12-31T18:00:00Z is 2027-01-01 02:00:00 in Asia/Shanghai
    const date = new Date("2026-12-31T18:00:00Z");
    expect(formatDate(date)).toBe("2027-01-01");
    expect(getPostYear(date)).toBe("2027");
  });

  it("groups posts by year descending", () => {
    const posts = sortPostsDesc([
      makePost("a", { pubDate: new Date("2025-03-10T00:00:00+08:00") }),
      makePost("b", { pubDate: new Date("2026-08-20T00:00:00+08:00") }),
      makePost("c", { pubDate: new Date("2026-02-01T00:00:00+08:00") }),
    ]);
    const grouped = groupPostsByYear(posts);
    expect(grouped.map((g) => [g.year, g.posts.map((p) => p.id)])).toEqual([
      ["2026", ["b", "c"]],
      ["2025", ["a"]],
    ]);
  });
});

describe("reading time estimation", () => {
  it("counts CJK chars and Latin words while stripping code, images, HTML, and imports", () => {
    const body = `
import Demo from "./Demo.astro";
export const meta = 1;

\`\`\`ts
const ignoredCode = "should not be counted at all";
\`\`\`

![配图](./diagram.svg)

这里有十个中文汉字测试，以及 \`inlineCode\` 和 [链接文字](https://example.com/very/long/url) with four latin words.
<div>HTML标签</div>
`;
    const stats = estimateReadingTime(body);
    // CJK chars: 这里有十个中文汉字测试(11) + 以及(2) + 和(1) + 链接文字(4) + 标签(2) = 20
    expect(stats.cjkChars).toBe(20);
    // Latin words: with, four, latin, words, HTML = 5
    expect(stats.latinWords).toBe(5);
    expect(stats.totalUnits).toBe(25);
    expect(stats.minutes).toBe(1);
  });

  it("scales minutes properly for longer CJK+Latin text", () => {
    const longBody = `${"汉".repeat(640)} ${"word ".repeat(200)}`;
    const stats = estimateReadingTime(longBody);
    // 640/320 + 200/200 = 3
    expect(stats.minutes).toBe(3);
  });
});

describe("related posts, adjacent posts, and pagination", () => {
  const p1 = makePost("p1", {
    pubDate: new Date("2026-12-28T00:00:00+08:00"),
    tags: ["Astro", "排版", "Catppuccin"],
  });
  const p2 = makePost("p2", {
    pubDate: new Date("2026-12-20T00:00:00+08:00"),
    tags: ["astro", "排版"],
  });
  const p3 = makePost("p3", {
    pubDate: new Date("2026-12-25T00:00:00+08:00"),
    tags: ["Catppuccin"],
  });
  const p4 = makePost("p4", {
    pubDate: new Date("2026-12-10T00:00:00+08:00"),
    tags: ["Astro"],
  });
  const p5 = makePost("p5", {
    pubDate: new Date("2026-12-05T00:00:00+08:00"),
    tags: ["排版"],
  });
  const pNoTags = makePost("p6", {
    pubDate: new Date("2026-12-01T00:00:00+08:00"),
    tags: [],
  });
  const sorted = sortPostsDesc([p1, p2, p3, p4, p5, pNoTags]);

  it("ranks related posts by shared tags desc then pubDate desc, limited to 3", () => {
    const related = getRelatedPosts(p1, sorted, 3);
    expect(related.map((p) => p.id)).toEqual(["p2", "p3", "p4"]);
    expect(getRelatedPosts(pNoTags, sorted, 3)).toEqual([]);
  });

  it("resolves prev (older) and next (newer) posts with boundary nulls", () => {
    expect(getAdjacentPosts(p1, sorted)).toEqual({ prev: p3, next: null });
    expect(getAdjacentPosts(p3, sorted)).toEqual({ prev: p2, next: p1 });
    expect(getAdjacentPosts(pNoTags, sorted)).toEqual({ prev: null, next: p5 });
  });

  it("paginates with canonical / for page 1 and /page/N/ for subsequent pages", () => {
    const items = Array.from({ length: 23 }, (_, i) => i + 1);
    const pages = paginatePosts(items, 10);
    expect(pages).toHaveLength(3);
    expect(pages[0]).toMatchObject({
      page: 1,
      totalPages: 3,
      url: "/",
      prevUrl: null,
      nextUrl: "/page/2/",
    });
    expect(pages[1]).toMatchObject({
      page: 2,
      totalPages: 3,
      url: "/page/2/",
      prevUrl: "/",
      nextUrl: "/page/3/",
    });
    expect(pages[2]).toMatchObject({
      page: 3,
      totalPages: 3,
      url: "/page/3/",
      prevUrl: "/page/2/",
      nextUrl: null,
    });
    expect(paginatePosts([], 10)).toHaveLength(1);
  });

  it("splits home and /page/N/ consistently without duplicating or orphaning posts", () => {
    const eleven = Array.from({ length: 11 }, (_, i) => i + 1);
    const elevenPlan = getHomePaginatedPosts(eleven, 10);
    expect(elevenPlan.showLatestBand).toBe(true);
    expect(elevenPlan.latestThree).toEqual([1, 2, 3]);
    expect(elevenPlan.browsePosts).toEqual([4, 5, 6, 7, 8, 9, 10, 11]);
    expect(elevenPlan.slices).toHaveLength(1);

    const fourteen = Array.from({ length: 14 }, (_, i) => i + 1);
    const fourteenPlan = getHomePaginatedPosts(fourteen, 10);
    expect(fourteenPlan.slices).toHaveLength(2);
    expect(fourteenPlan.slices[0].items).toEqual([
      4, 5, 6, 7, 8, 9, 10, 11, 12, 13,
    ]);
    expect(fourteenPlan.slices[1].items).toEqual([14]);
    expect(fourteenPlan.slices[0].totalPages).toBe(
      fourteenPlan.slices[1].totalPages,
    );
  });
});

describe("RSS, sitemap, and robots.txt helpers", () => {
  it("filters out drafts and future posts from RSS and emits description excerpts only", () => {
    const now = new Date("2026-12-29T12:00:00+08:00");
    const items = buildRssItems(
      [
        makePost("live", {
          pubDate: new Date("2026-12-28T00:00:00+08:00"),
          tags: ["Astro"],
          description: "简短摘要",
          body: "很长的正文内容不应进入 RSS",
        }),
        makePost("draft", { draft: true }),
        makePost("future", {
          pubDate: new Date("2027-01-01T00:00:00+08:00"),
        }),
      ],
      { now, isDev: false },
    );

    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      title: "Post live",
      description: "简短摘要",
      link: "/posts/live/",
      categories: ["Astro"],
      author: "Ryan Valor",
    });
    expect("content" in items[0]).toBe(false);
  });

  it("excludes /search/ and 404 from sitemap and generates valid robots.txt", () => {
    expect(shouldIncludeInSitemap("https://www.raenzo.com/")).toBe(true);
    expect(shouldIncludeInSitemap("https://www.raenzo.com/archives/")).toBe(
      true,
    );
    expect(shouldIncludeInSitemap("https://www.raenzo.com/search/")).toBe(
      false,
    );
    expect(shouldIncludeInSitemap("https://www.raenzo.com/404/")).toBe(false);
    expect(shouldIncludeInSitemap("https://www.raenzo.com/404.html")).toBe(
      false,
    );

    expect(buildRobotsTxt("https://www.raenzo.com/")).toBe(
      "User-agent: *\nAllow: /\n\nSitemap: https://www.raenzo.com/sitemap-index.xml\n",
    );
  });
});
