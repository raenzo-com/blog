import { expect, test } from "@playwright/test";

const ARTICLE_PATH = "/posts/hello-raen-0l/";

test.describe("routes and feeds", () => {
  test("exposes the RaeN 0L brand metadata and assets", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/RaeN 0L/);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      /RaeN 0L/,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://www.raenzo.com/og.png",
    );
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
      "href",
      "/avatar.png",
    );
    for (const asset of ["/favicon.svg", "/og.png", "/avatar.png"]) {
      expect((await request.get(asset)).status(), asset).toBe(200);
    }
  });

  test("core routes return 200 with single H1 and proper landmarks", async ({
    page,
  }) => {
    const routes = [
      "/",
      ARTICLE_PATH,
      "/archives/",
      "/tags/",
      "/tags/%E6%8E%92%E7%89%88/",
      "/search/",
      "/about/",
    ];

    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), `status for ${route}`).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("header").first()).toBeVisible();
      await expect(page.locator("main")).toBeVisible();
      await expect(page.locator("footer")).toBeVisible();
    }
  });

  test("RSS, sitemap, robots.txt, and 404 page work as specified", async ({
    request,
    page,
  }) => {
    const rss = await request.get("/rss.xml");
    expect(rss.status()).toBe(200);
    const rssText = await rss.text();
    expect(rssText).toContain("<language>zh-CN</language>");
    expect(rssText).toContain("你好，RaeN 0L：重建笔记与架构概览");

    const sitemapIndex = await request.get("/sitemap-index.xml");
    expect(sitemapIndex.status()).toBe(200);
    const sitemapIndexText = await sitemapIndex.text();
    expect(sitemapIndexText).toContain("sitemap-0.xml");

    const sitemap0 = await request.get("/sitemap-0.xml");
    expect(sitemap0.status()).toBe(200);
    const sitemapText = await sitemap0.text();
    expect(sitemapText).toContain("/archives/");
    expect(sitemapText).not.toContain("/search/");
    expect(sitemapText).not.toContain("/404");

    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain("Allow: /");
    expect(robotsText).toContain(
      "Sitemap: https://www.raenzo.com/sitemap-index.xml",
    );

    const notFound = await page.goto("/this-page-does-not-exist/");
    expect(notFound?.status()).toBe(404);
    await expect(page.locator("h1")).toContainText("页面未找到");
  });
});

test.describe("Catppuccin theme state and persistence", () => {
  test("follows system color scheme by default and persists manual selection without console errors", async ({
    browser,
  }) => {
    const consoleErrors: string[] = [];
    const context = await browser.newContext({ colorScheme: "dark" });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/");
    expect(
      await page.evaluate(() => document.documentElement.className),
    ).toContain("mocha");
    expect(
      await page.evaluate(() => document.documentElement.dataset.theme),
    ).toBe("system");
    expect(
      await page.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      ),
    ).toBe("rgb(30, 30, 46)");

    // Switch to manual Latte
    await page.locator('[data-theme-option="latte"]').click();
    expect(
      await page.evaluate(() => document.documentElement.className),
    ).toContain("latte");
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBe(
      "latte",
    );

    // Reload persists Latte even while OS is dark
    await page.reload();
    expect(
      await page.evaluate(() => document.documentElement.className),
    ).toContain("latte");
    expect(
      await page.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      ),
    ).toBe("rgb(239, 241, 245)");

    // Switch back to system -> resolves to Mocha again
    await page.locator('[data-theme-option="system"]').click();
    expect(
      await page.evaluate(() => document.documentElement.className),
    ).toContain("mocha");
    expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();

    expect(consoleErrors).toEqual([]);
    await context.close();
  });
});

test.describe("Pagefind search modal and /search/ page", () => {
  test("does not load Pagefind on homepage initial load, opens via button and Cmd/Ctrl+K, returns indexed results, and restores focus on Esc", async ({
    page,
  }) => {
    const requestedUrls: string[] = [];
    page.on("request", (req) => requestedUrls.push(req.url()));

    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Budget check: 0 external JS bundles and 0 Pagefind requests on homepage initial load
    expect(
      requestedUrls.some((url) => url.includes("/pagefind/")),
      "pagefind should not be loaded before opening search",
    ).toBe(false);
    expect(
      requestedUrls.some((url) => /\/_astro\/.*\.js/.test(url)),
      "homepage should ship 0 external JS bundles",
    ).toBe(false);

    // Open with Ctrl+K
    await page.keyboard.press("Control+k");
    const dialog = page.locator("#site-search-dialog");
    await expect(dialog).toBeVisible();

    const input = page.locator("#site-search-input");
    await expect(input).toBeFocused();
    await input.fill("Catppuccin");

    const firstOption = page
      .locator('#site-search-results [role="option"]')
      .first();
    await expect(firstOption).toBeVisible({ timeout: 10_000 });
    await expect(firstOption).toContainText("你好，RaeN 0L");
    await expect(firstOption).toContainText("2026-12-28");
    await expect(firstOption).toContainText("Astro");

    // Verify ArrowDown keyboard navigation updates aria-selected & aria-activedescendant
    await page.keyboard.press("ArrowDown");
    await expect(firstOption).toHaveAttribute("aria-selected", "true");
    await expect(input).toHaveAttribute(
      "aria-activedescendant",
      "site-search-opt-0",
    );

    // Esc closes dialog and returns focus to trigger
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.locator("[data-search-trigger]")).toBeFocused();
  });

  test("/search/ inline page indexes and searches posts and carries noindex", async ({
    page,
  }) => {
    await page.goto("/search/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );

    const input = page.locator("#inline-search-input");
    await input.fill("排版");
    const options = page.locator('#inline-search-results [role="option"]');
    await expect(options.first()).toBeVisible({ timeout: 10_000 });
    expect(await options.count()).toBeGreaterThanOrEqual(1);
  });
});

test.describe("Mermaid diagrams, article QoL, and Heti spacing", () => {
  test("renders inline Pele SVGs, copy buttons without source details, default-on readable zoom for wide diagrams, and theme CSS vars swap without SVG re-render", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.goto(ARTICLE_PATH);
    await page.waitForLoadState("networkidle");

    // Two Mermaid diagrams: first narrow vertical, second wide horizontal
    const figures = page.locator("figure.mermaid-figure");
    await expect(figures).toHaveCount(2);

    const narrowFigure = figures.nth(0);
    const wideFigure = figures.nth(1);

    // Neither diagram exposes collapsible source viewer; both have copy buttons like code blocks
    await expect(page.locator("details.mermaid-source")).toHaveCount(0);

    await expect(narrowFigure.locator("svg.pele")).toBeVisible();
    await expect(narrowFigure.locator("[data-mermaid-copy-btn]")).toBeVisible();
    await expect(
      narrowFigure.locator("[data-mermaid-zoom-controls]"),
    ).toBeHidden();
    await expect(
      narrowFigure.locator("[data-mermaid-stage]"),
    ).not.toHaveAttribute("data-zoom-active", "true");

    // Copy button copies exact raw Mermaid source
    await narrowFigure.locator("[data-mermaid-copy-btn]").click();
    await expect(narrowFigure.locator("[data-mermaid-copy-btn]")).toHaveText(
      "已复制",
    );
    const copiedMermaid = await page.evaluate(() =>
      navigator.clipboard.readText(),
    );
    expect(copiedMermaid).toContain("flowchart TD");
    expect(copiedMermaid).toContain("读取 localStorage.theme");

    // Wide horizontal diagram has zoom active by default at crisp 100% readable scale
    await expect(wideFigure.locator("svg.pele")).toBeVisible();
    await expect(wideFigure.locator("[data-mermaid-copy-btn]")).toBeVisible();
    const wideStage = wideFigure.locator("[data-mermaid-stage]");
    await expect(wideStage).toHaveAttribute("data-zoom-active", "true");
    await expect(wideStage).toHaveAttribute("data-zoom-scale", "100");
    await expect(
      wideFigure.locator("[data-mermaid-zoom-controls]"),
    ).toBeVisible();
    await expect(wideFigure.locator("[data-mermaid-zoom-reset]")).toHaveText(
      "100%",
    );
    const stageBox = await wideStage.boundingBox();
    expect(stageBox?.height ?? 0).toBeGreaterThanOrEqual(210);

    // Zoom controls work: fit overview -> reset back to 100% -> zoom in
    await wideFigure.locator("[data-mermaid-zoom-fit]").click();
    await expect(wideFigure.locator("[data-mermaid-zoom-fit]")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const fitScale = Number(await wideStage.getAttribute("data-zoom-scale"));
    expect(fitScale).toBeLessThan(60);

    await wideFigure.locator("[data-mermaid-zoom-reset]").click();
    await expect(wideStage).toHaveAttribute("data-zoom-scale", "100");

    await wideFigure.locator("[data-mermaid-zoom-in]").click();
    const zoomedInScale = Number(
      await wideStage.getAttribute("data-zoom-scale"),
    );
    expect(zoomedInScale).toBeGreaterThan(100);

    // Theme switch updates --pele-accent without replacing SVG node
    await page.evaluate(() => {
      const svg = document.querySelector("figure.mermaid-figure svg.pele");
      if (svg) svg.setAttribute("data-identity-marker", "kept");
    });
    const latteAccent = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--pele-accent")
        .trim(),
    );
    await page.locator('[data-theme-option="mocha"]').click();
    const mochaAccent = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--pele-accent")
        .trim(),
    );
    expect(mochaAccent).not.toBe(latteAccent);
    await expect(
      narrowFigure.locator('svg.pele[data-identity-marker="kept"]'),
    ).toHaveCount(1);

    // Article QoL: TOC rail visible at 1440px, collapsible TOC hidden
    await expect(page.locator('aside[aria-label="文章目录"]')).toBeVisible();
    await expect(
      page.locator("details summary", { hasText: "文章目录" }),
    ).toBeHidden();

    // Footnote localized to 脚注 and excluded from TOC
    await expect(page.locator("#footnote-label")).toHaveText("脚注");
    await expect(page.locator('a[data-toc-link="footnote-label"]')).toHaveCount(
      0,
    );

    // Code block wrapped with copy button
    await expect(page.locator(".code-block-shell .code-copy-btn")).toHaveCount(
      1,
    );

    // Heti autoSpacing applied to article prose and 0 mutations inside code/Mermaid
    const hetiCounts = await page.evaluate(() => ({
      bodySpacings: document.querySelectorAll("#article-body heti-spacing")
        .length,
      codeSpacings: document.querySelectorAll(".code-block-shell heti-spacing")
        .length,
      mermaidSpacings: document.querySelectorAll(".mermaid-figure heti-spacing")
        .length,
    }));
    expect(hetiCounts.bodySpacings).toBeGreaterThan(0);
    expect(hetiCounts.codeSpacings).toBe(0);
    expect(hetiCounts.mermaidSpacings).toBe(0);

    // Related posts and prev/next navigation present
    await expect(page.locator('section[aria-label="相关文章"]')).toBeVisible();
    await expect(page.locator('nav[aria-label="上下篇导航"]')).toBeVisible();
  });
});

test.describe("responsive layout and mobile navigation", () => {
  for (const width of [1440, 1024, 375]) {
    test(`no horizontal overflow at ${width}px on home and article`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/", ARTICLE_PATH]) {
        await page.goto(path);
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth,
        );
        expect(overflow, `overflow at ${width}px on ${path}`).toBe(false);
      }
    });
  }

  test("mobile nav drawer opens and closes cleanly and collapsible TOC appears below xl", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(ARTICLE_PATH);

    const menuBtn = page.locator("[data-mobile-menu-toggle]");
    const drawer = page.locator("#mobile-nav-drawer");
    await expect(menuBtn).toBeVisible();
    await expect(drawer).toBeHidden();

    await menuBtn.click();
    await expect(drawer).toBeVisible();
    await expect(menuBtn).toHaveAttribute("aria-expanded", "true");

    await menuBtn.click();
    await expect(drawer).toBeHidden();

    // Collapsible TOC visible at 375px
    await expect(
      page.locator("details summary", { hasText: "文章目录" }),
    ).toBeVisible();
  });
});
