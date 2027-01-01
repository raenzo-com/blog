import { expect, test } from "@playwright/test";

const ARTICLE_PATH = "/posts/hello-raen-0l/";
const LONG_POST_PATH = "/posts/markdown-syntax-test/";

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

    // Hero and footer expose the 1S 0L 2C 2D formation and ry2d / UNIT 2D author identity
    await expect(
      page.locator('main a[href="/about/#formation"]'),
    ).toBeVisible();
    await expect(page.locator("main")).toContainText("ry2d");
    await expect(page.locator("footer")).toContainText("One soul to see today");
    await expect(page.locator("footer")).toContainText("UNIT 2D");

    // About page presents the UNIT 2D dossier, all four formation units, and theme-adaptive avatars
    await page.goto("/about/");
    await expect(page.locator("#article-body")).toContainText("UNIT 2D");
    await expect(page.locator("#article-body")).toContainText("ry2d");
    for (const code of ["1S", "0L", "2C", "2D"]) {
      await expect(page.locator("#article-body dl")).toContainText(code);
    }

    // Light mode (Latte) shows light-backed unit avatars and Mantle frame; dark mode (Mocha) switches to dark avatars
    await page.locator('[data-theme-option="latte"]').click();
    await expect(
      page.locator('#article-body img[data-avatar-theme="latte"]'),
    ).toHaveCount(5);
    for (const img of await page
      .locator('#article-body img[data-avatar-theme="latte"]')
      .all()) {
      await expect(img).toBeVisible();
    }
    for (const img of await page
      .locator('#article-body img[data-avatar-theme="mocha"]')
      .all()) {
      await expect(img).toBeHidden();
    }
    expect(
      await page
        .locator("#article-body [data-unit-avatar-frame]")
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor),
    ).toBe("rgb(230, 233, 239)");

    await page.locator('[data-theme-option="mocha"]').click();
    for (const img of await page
      .locator('#article-body img[data-avatar-theme="mocha"]')
      .all()) {
      await expect(img).toBeVisible();
    }
    for (const img of await page
      .locator('#article-body img[data-avatar-theme="latte"]')
      .all()) {
      await expect(img).toBeHidden();
    }
    expect(
      await page
        .locator("#article-body [data-unit-avatar-frame]")
        .first()
        .evaluate((el) => getComputedStyle(el).backgroundColor),
    ).toBe("rgb(24, 24, 37)");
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
    await expect(
      page.locator("main button[data-search-trigger]"),
    ).toBeVisible();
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

  test("flips the palette in one frame without animating card, search, or copy-button transitions", async ({
    page,
  }) => {
    await page.goto(ARTICLE_PATH);
    await page.locator('[data-theme-option="mocha"]').click();
    await expect(page.locator("html")).toHaveClass(/\bmocha\b/);

    const result = await page.evaluate(() => {
      const selectors = [
        "[data-search-trigger]",
        ".zed-card",
        ".code-copy-btn",
      ];
      const targets = selectors.map((selector) =>
        document.querySelector<HTMLElement>(selector),
      );
      const before = targets.map((el) =>
        el ? getComputedStyle(el).backgroundColor : null,
      );
      localStorage.setItem("theme", "latte");
      (
        window as unknown as {
          __applyRaen0lTheme: (doc: Document) => void;
        }
      ).__applyRaen0lTheme(document);
      const after = targets.map((el) =>
        el ? getComputedStyle(el).backgroundColor : null,
      );
      return {
        found: targets.every((el) => el !== null),
        changed: before.some((color, i) => color !== after[i]),
        runningTransitions: document
          .getAnimations()
          .filter((animation) => "transitionProperty" in animation).length,
        rootClass: document.documentElement.className,
      };
    });

    expect(result.found).toBe(true);
    expect(result.changed).toBe(true);
    expect(result.runningTransitions).toBe(0);
    expect(result.rootClass).toContain("latte");
    expect(result.rootClass).not.toContain("theme-switching");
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

    // Budget check: the ClientRouter is inlined into every page, so the homepage fetches no
    // JS bundle at all until a feature needs one, and Pagefind stays unloaded until search
    // opens (ADR-0012, ADR-0013, ADR-0007)
    expect(
      requestedUrls.some((url) => url.includes("/pagefind/")),
      "pagefind should not be loaded before opening search",
    ).toBe(false);
    expect(
      requestedUrls.filter((url) => /\/_astro\/.*\.js/.test(url)),
      "homepage should ship no external JS bundle",
    ).toEqual([]);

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

    // First option is pre-selected on render, and Tab stays trapped inside the search modal
    await expect(firstOption).toHaveAttribute("aria-selected", "true");
    await expect(input).toHaveAttribute(
      "aria-activedescendant",
      "site-search-opt-0",
    );

    // Tab traversal loops inside #site-search-dialog instead of escaping to document.body
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      const staysInside = await page.evaluate(() => {
        const dlg = document.getElementById("site-search-dialog");
        return Boolean(dlg && dlg.contains(document.activeElement));
      });
      expect(staysInside).toBe(true);
    }

    // Esc closes dialog and returns focus to trigger
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.locator("[data-search-trigger]")).toBeFocused();
  });

  test("/search/ inline page indexes and searches posts, keeps Ctrl+K focused inline, and carries noindex", async ({
    page,
  }) => {
    await page.goto("/search/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );

    // Clicking header search button or pressing Ctrl+K focuses inline input instead of opening duplicate modal
    await page.locator("[data-search-trigger]").first().click();
    await expect(page.locator("#site-search-dialog")).toBeHidden();
    const input = page.locator("#inline-search-input");
    await expect(input).toBeFocused();

    await input.fill("排版");
    const options = page.locator("#inline-search-results a.search-result-item");
    await expect(options.first()).toBeVisible({ timeout: 10_000 });
    expect(await options.count()).toBeGreaterThanOrEqual(1);

    // Rapid query change + immediate Enter must settle on the new query rather than stale previous result
    await input.fill("Mermaid");
    await page.keyboard.press("Enter");
    await page.waitForURL("**/posts/hello-raen-0l/");
  });
});

test.describe("Mermaid diagrams, article QoL, and Heti spacing", () => {
  test("renders inline Pele SVGs, copy buttons and collapsible source details, default-on readable zoom for wide diagrams, and theme CSS vars swap without SVG re-render", async ({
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

    // Both diagrams expose collapsible source details alongside copy buttons
    await expect(page.locator("details.mermaid-source")).toHaveCount(2);
    await expect(
      narrowFigure.locator("details.mermaid-source pre.mermaid-source-pre"),
    ).toContainText("flowchart TD");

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

    // Wide horizontal diagram opens at readable 100% scale and toggles fit-to-width overview on demand
    await expect(wideFigure.locator("svg.pele")).toBeVisible();
    await expect(wideFigure.locator("[data-mermaid-copy-btn]")).toBeVisible();
    const wideStage = wideFigure.locator("[data-mermaid-stage]");
    await expect(wideStage).toHaveAttribute("data-zoom-active", "true");
    await expect(
      wideFigure.locator("[data-mermaid-zoom-controls]"),
    ).toBeVisible();
    await expect(wideStage).toHaveAttribute("data-zoom-scale", "100");
    await expect(wideFigure.locator("[data-mermaid-zoom-reset]")).toHaveText(
      "100%",
    );
    await expect(wideFigure.locator("[data-mermaid-zoom-fit]")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    const stageBox = await wideStage.boundingBox();
    expect(stageBox?.height ?? 0).toBeGreaterThanOrEqual(210);

    await wideFigure.locator("[data-mermaid-zoom-in]").click();
    const zoomedInScale = Number(
      await wideStage.getAttribute("data-zoom-scale"),
    );
    expect(zoomedInScale).toBeGreaterThan(100);

    await wideFigure.locator("[data-mermaid-zoom-fit]").click();
    await expect(wideFigure.locator("[data-mermaid-zoom-fit]")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const fitScale = Number(await wideStage.getAttribute("data-zoom-scale"));
    expect(fitScale).toBeLessThan(60);

    await wideFigure.locator("[data-mermaid-zoom-reset]").click();
    await expect(wideStage).toHaveAttribute("data-zoom-scale", "100");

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

    // Article QoL: TOC rail + sliding indicator visible at 1440px, top sticky TOC hidden
    const railAside = page.locator("aside[data-toc-rail]");
    await expect(railAside).toBeVisible();
    await expect(page.locator("[data-toc-top-shell]")).toBeHidden();

    const railIndicator = page.locator("[data-toc-rail-indicator]");
    const railLinks = railAside.locator('a[data-toc-variant="rail"]');
    // At the top of the page no heading has been reached: nothing is current and the indicator is parked
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(railIndicator).toHaveCSS("opacity", "0");
    await expect(
      railAside.locator('a[data-toc-variant="rail"][aria-current]'),
    ).toHaveCount(0);

    const firstRailLink = railLinks.first();
    const firstRailSlug = await firstRailLink.getAttribute("data-toc-link");
    await firstRailLink.click();
    await expect
      .poll(() =>
        page.evaluate(() => decodeURIComponent(window.location.hash.slice(1))),
      )
      .toBe(firstRailSlug);
    await expect(firstRailLink).toHaveAttribute("data-active", "true");
    await expect(railIndicator).toHaveCSS("opacity", "1");
    const firstIndicatorTop = await railIndicator.evaluate((el) =>
      parseFloat(el.style.top || "0"),
    );

    const lastRailLink = railLinks.last();
    const lastRailSlug = await lastRailLink.getAttribute("data-toc-link");
    await lastRailLink.click();
    await expect
      .poll(() =>
        page.evaluate(() => decodeURIComponent(window.location.hash.slice(1))),
      )
      .toBe(lastRailSlug);
    await expect
      .poll(() =>
        railIndicator.evaluate((el) => parseFloat(el.style.top || "0")),
      )
      .toBeGreaterThan(firstIndicatorTop);
    // The jump lands on the heading itself (under the sticky header), not on an estimated
    // offset of the Post's deferred blocks
    await expect
      .poll(() =>
        page.evaluate(
          (slug) =>
            Math.round(
              document.getElementById(slug)!.getBoundingClientRect().top,
            ),
          lastRailSlug ?? "",
        ),
      )
      .toBeGreaterThanOrEqual(80);
    await expect
      .poll(() =>
        page.evaluate(
          (slug) =>
            Math.round(
              document.getElementById(slug)!.getBoundingClientRect().top,
            ),
          lastRailSlug ?? "",
        ),
      )
      .toBeLessThanOrEqual(100);

    // Footnote localized to 脚注 and excluded from TOC
    await expect(page.locator("#footnote-label")).toHaveText("脚注");
    await expect(page.locator('a[data-toc-link="footnote-label"]')).toHaveCount(
      0,
    );

    // Code block wrapped with copy button and ignored by Pagefind
    await expect(
      page.locator(
        '.code-block-shell[data-pagefind-ignore="all"] .code-copy-btn',
      ),
    ).toHaveCount(1);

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

    // Zed-style heading click-to-copy button: keeps heading semantics clean, copies full #slug URL without scroll jump
    const firstH2 = page.locator("#article-body h2[id]").first();
    const firstH2Id = (await firstH2.getAttribute("id")) ?? "";
    const firstH2CopyBtn = firstH2.locator("button.heading-anchor");
    await expect(firstH2).toContainText(/为什么采用静态优先的架构/);
    await expect(firstH2.locator("a.heading-anchor")).toHaveCount(0);
    await expect(firstH2CopyBtn).toBeAttached();
    // Footnote label must not get a copy-link button
    await expect(page.locator("#footnote-label .heading-anchor")).toHaveCount(
      0,
    );

    // Hovering a heading must not change its height or shift following prose
    await firstH2.scrollIntoViewIfNeeded();
    const beforeHoverMetrics = await firstH2.evaluate((el) => {
      const next = el.nextElementSibling;
      const rect = el.getBoundingClientRect();
      return {
        height: rect.height,
        nextOffset: next ? next.getBoundingClientRect().top - rect.top : null,
      };
    });
    await firstH2.hover();
    await expect(firstH2CopyBtn).toBeVisible();
    const afterHoverMetrics = await firstH2.evaluate((el) => {
      const next = el.nextElementSibling;
      const rect = el.getBoundingClientRect();
      return {
        height: rect.height,
        nextOffset: next ? next.getBoundingClientRect().top - rect.top : null,
      };
    });
    expect(afterHoverMetrics.height).toBe(beforeHoverMetrics.height);
    expect(afterHoverMetrics.nextOffset).toBe(beforeHoverMetrics.nextOffset);

    await firstH2CopyBtn.click();
    await expect(firstH2CopyBtn).toHaveAttribute("data-copied", "true");
    await expect
      .poll(() =>
        page.evaluate(() => decodeURIComponent(window.location.hash.slice(1))),
      )
      .toBe(firstH2Id);

    const copiedHeadingUrl = await page.evaluate(() =>
      navigator.clipboard.readText(),
    );
    const parsedCopiedUrl = new URL(copiedHeadingUrl);
    expect(parsedCopiedUrl.pathname).toBe(ARTICLE_PATH);
    expect(decodeURIComponent(parsedCopiedUrl.hash.slice(1))).toBe(firstH2Id);

    // Also works on h3 headings
    const firstH3 = page.locator("#article-body h3[id]").first();
    const firstH3Id = (await firstH3.getAttribute("id")) ?? "";
    const firstH3CopyBtn = firstH3.locator("button.heading-anchor");
    await firstH3.hover();
    await firstH3CopyBtn.click();
    await expect(firstH3CopyBtn).toHaveAttribute("data-copied", "true");
    const copiedH3Url = await page.evaluate(() =>
      navigator.clipboard.readText(),
    );
    expect(decodeURIComponent(new URL(copiedH3Url).hash.slice(1))).toBe(
      firstH3Id,
    );

    // Static prose pages (/about/) also wire click-to-copy heading buttons
    await page.goto("/about/");
    const aboutH2 = page.locator("#article-body h2[id]").first();
    const aboutH2Id = (await aboutH2.getAttribute("id")) ?? "";
    const aboutH2CopyBtn = aboutH2.locator("button.heading-anchor");
    await aboutH2.hover();
    await aboutH2CopyBtn.click();
    await expect(aboutH2CopyBtn).toHaveAttribute("data-copied", "true");
    const copiedAboutUrl = await page.evaluate(() =>
      navigator.clipboard.readText(),
    );
    expect(new URL(copiedAboutUrl).pathname).toBe("/about/");
    expect(decodeURIComponent(new URL(copiedAboutUrl).hash.slice(1))).toBe(
      aboutH2Id,
    );

    // Markdown syntax post: figcaption spans full figure width and task checkboxes are labeled
    await page.goto("/posts/markdown-syntax-test/");
    const captionWidthCheck = await page.evaluate(() => {
      const fig = document.querySelector(
        "#article-body figure:not(.mermaid-figure)",
      );
      const cap = fig?.querySelector("figcaption");
      if (!fig || !cap) return null;
      return {
        figWidth: fig.clientWidth,
        capWidth: cap.getBoundingClientRect().width,
        capDisplay: getComputedStyle(cap).display,
      };
    });
    expect(captionWidthCheck?.capDisplay).toBe("block");
    expect(captionWidthCheck?.capWidth ?? 0).toBeCloseTo(
      captionWidthCheck?.figWidth ?? -1,
      0,
    );

    const checkboxes = page.locator('#article-body input[type="checkbox"]');
    expect(await checkboxes.count()).toBeGreaterThan(0);
    for (const cb of await checkboxes.all()) {
      const label = await cb.getAttribute("aria-label");
      expect(label?.trim().length ?? 0).toBeGreaterThan(0);
    }
    expect(
      await page.evaluate(
        () =>
          getComputedStyle(document.querySelector("li.task-list-item")!)
            .listStyleType,
      ),
    ).toBe("none");
    await expect(
      page.locator("#article-body .table-scroll-wrap table"),
    ).toHaveCount(1);
  });
  test("defers off-screen Article Body blocks on long Posts while anchor jumps and the scrollbar stay accurate", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(LONG_POST_PATH);
    await page.waitForFunction(
      () => typeof window.__raen0lTocController?.destroy === "function",
    );

    // Every top-level Article Body block except headings skips its layout until it is
    // near the viewport; headings stay rendered so content-visibility's paint containment
    // cannot clip their hover anchor button
    const blocks = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("#article-body > *")].map(
        (el) => ({
          heading: /^H[1-6]$/.test(el.tagName),
          visibility: getComputedStyle(el).contentVisibility,
        }),
      ),
    );
    expect(blocks.length).toBeGreaterThan(30);
    expect(
      new Set(blocks.filter((b) => !b.heading).map((b) => b.visibility)),
    ).toEqual(new Set(["auto"]));
    expect(
      new Set(blocks.filter((b) => b.heading).map((b) => b.visibility)),
    ).toEqual(new Set(["visible"]));

    // The per-tag placeholder sizes keep the initial scroll height close to the rendered one
    const heights = await page.evaluate(() => {
      const estimated = document.documentElement.scrollHeight;
      const style = document.createElement("style");
      style.textContent =
        ".post-article-col .article-body > * { content-visibility: visible; }";
      document.head.append(style);
      const rendered = document.documentElement.scrollHeight;
      style.remove();
      return { estimated, rendered };
    });
    expect(
      Math.abs(heights.estimated - heights.rendered) / heights.rendered,
    ).toBeLessThan(0.1);

    // A TOC jump to a far heading lands on the heading under the sticky bar, not at the
    // estimated offset of the deferred blocks above it
    await page.locator("[data-toc-top-summary]").click();
    const lastLink = page.locator('a[data-toc-variant="top"]').last();
    const slug = (await lastLink.getAttribute("data-toc-link")) ?? "";
    await lastLink.click();
    await expect
      .poll(() =>
        page.evaluate(() => decodeURIComponent(window.location.hash.slice(1))),
      )
      .toBe(slug);
    const headingTop = () =>
      page.evaluate(
        (slug) =>
          Math.round(
            document.getElementById(slug)!.getBoundingClientRect().top,
          ),
        slug,
      );
    await expect.poll(headingTop).toBeGreaterThanOrEqual(100);
    await expect.poll(headingTop).toBeLessThanOrEqual(140);

    // The hash entry keeps the router's history state, so Back/Forward still resolve to this Post
    expect(await page.evaluate(() => history.state?.index)).toBe(0);

    // A fresh deep link lands the same way
    await page.goto(`${LONG_POST_PATH}#${encodeURIComponent(slug)}`);
    await page.waitForFunction(
      () => typeof window.__raen0lTocController?.destroy === "function",
    );
    await expect.poll(headingTop).toBeGreaterThanOrEqual(100);
    await expect.poll(headingTop).toBeLessThanOrEqual(140);
  });
});

test.describe("responsive layout and mobile navigation", () => {
  for (const width of [1440, 1024, 375]) {
    test(`no horizontal overflow at ${width}px on home and article`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/", ARTICLE_PATH, "/about/"]) {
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

  test("mobile nav drawer opens and closes cleanly and sticky top TOC works below xl", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(ARTICLE_PATH);

    const menuBtn = page.locator("[data-mobile-menu-toggle]");
    const drawer = page.locator("#mobile-nav-drawer");
    await expect(menuBtn).toBeVisible();
    await expect(drawer).toBeHidden();

    // Vertical narrow Mermaid flowchart on mobile stays fluid and never traps vertical scrolling
    const narrowStage = page
      .locator(
        'figure.mermaid-figure[data-wide-diagram="false"] [data-mermaid-stage]',
      )
      .first();
    await expect(narrowStage).not.toHaveAttribute("data-zoom-active", "true");
    expect(
      await narrowStage.evaluate((el) => getComputedStyle(el).touchAction),
    ).not.toBe("none");

    await menuBtn.click();
    await expect(drawer).toBeVisible();
    await expect(menuBtn).toHaveAttribute("aria-expanded", "true");
    expect(
      await page.evaluate(() => ({
        mainInert: Boolean(document.getElementById("main-content")?.inert),
        rootOverflow: document.documentElement.style.overflow,
      })),
    ).toEqual({ mainInert: true, rootOverflow: "hidden" });

    await menuBtn.click();
    await expect(drawer).toBeHidden();
    expect(
      await page.evaluate(() => ({
        mainInert: Boolean(document.getElementById("main-content")?.inert),
        rootOverflow: document.documentElement.style.overflow,
      })),
    ).toEqual({ mainInert: false, rootOverflow: "" });

    // Opening search modal closes an open mobile nav drawer
    await menuBtn.click();
    await expect(drawer).toBeVisible();
    await page.locator("[data-search-trigger]").first().click();
    await expect(page.locator("#site-search-dialog")).toBeVisible();
    await expect(drawer).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(page.locator("#site-search-dialog")).toBeHidden();

    // Resizing past desktop breakpoint closes an open mobile nav drawer cleanly
    await menuBtn.click();
    await expect(drawer).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 812 });
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(drawer).toBeHidden();
    await expect(menuBtn).toHaveAttribute("aria-expanded", "false");

    // Sticky top TOC visible at 375px, desktop rail hidden
    const topShell = page.locator("[data-toc-top-shell]");
    const topDetails = page.locator("[data-toc-top-details]");
    const topSummary = page.locator("[data-toc-top-summary]");
    const topLabel = page.locator("[data-toc-current-label]");
    const progressCount = page.locator("[data-toc-progress-count]");

    await expect(topShell).toBeVisible();
    await expect(page.locator("aside[data-toc-rail]")).toBeHidden();
    await expect(topLabel).toHaveText("目录");
    // No heading reached yet: no counter and no ring, so nothing reads as "0 / N loading"
    await expect(progressCount).toBeHidden();
    await expect(page.locator("[data-toc-progress-ring]")).toHaveCount(0);

    // Scroll into article body: bar sticks below header, counter reads "第 n / N 节", label tracks active heading
    await page.evaluate(() =>
      window.scrollTo({ top: 900, behavior: "instant" }),
    );
    await expect(progressCount).toBeVisible();
    await expect(progressCount).toHaveText(/^第 \d+ \/ \d+ 节$/);
    await expect(topLabel).not.toHaveText("目录");

    // Past the Article Body the bar parks itself instead of reading "N / N" over the footer
    await page.evaluate(() =>
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "instant",
      }),
    );
    await expect(topShell).toBeHidden();
    await page.evaluate(() =>
      window.scrollTo({ top: 900, behavior: "instant" }),
    );
    await expect(topShell).toBeVisible();

    // Opening mobile drawer mid-article overlays cleanly without jumping scrollY
    const beforeDrawerScrollY = await page.evaluate(() => window.scrollY);
    await menuBtn.click();
    await expect(drawer).toBeVisible();
    const afterDrawerScrollY = await page.evaluate(() => window.scrollY);
    expect(
      Math.abs(afterDrawerScrollY - beforeDrawerScrollY),
    ).toBeLessThanOrEqual(1);
    await menuBtn.click();
    await expect(drawer).toBeHidden();

    const stickyMetrics = await page.evaluate(() => {
      const header = document.querySelector("body > header > .zed-shell-grid");
      const shell = document.querySelector("[data-toc-top-shell]");
      return {
        headerHeight: header
          ? Math.round(header.getBoundingClientRect().height + 1)
          : 57,
        shellTop: shell ? Math.round(shell.getBoundingClientRect().top) : -1,
      };
    });
    expect(
      Math.abs(stickyMetrics.shellTop - stickyMetrics.headerHeight),
    ).toBeLessThanOrEqual(2);

    // Open floating dropdown, then close via Escape and restore focus
    await topSummary.click();
    await expect(topDetails).toHaveAttribute("data-toc-state", "open");
    await expect(page.locator("[data-toc-top-panel]")).toBeVisible();
    // Everything under the scrim leaves the tab order while the panel is open
    await expect(page.locator("#main-content > header")).toHaveJSProperty(
      "inert",
      true,
    );
    await expect(page.locator("#main-content > section")).toHaveJSProperty(
      "inert",
      true,
    );
    await expect(page.locator("body > footer")).toHaveJSProperty("inert", true);

    await page.keyboard.press("Escape");
    await expect(topDetails).toHaveAttribute("data-toc-state", "closed");
    await expect(topSummary).toBeFocused();
    await expect(page.locator("#main-content > header")).toHaveJSProperty(
      "inert",
      false,
    );
    await expect(page.locator("#main-content > section")).toHaveJSProperty(
      "inert",
      false,
    );
    await expect(page.locator("body > footer")).toHaveJSProperty(
      "inert",
      false,
    );

    // Open again and click a TOC link: updates hash, moves keyboard focus to heading, and auto-closes
    await topSummary.click();
    await expect(topDetails).toHaveAttribute("data-toc-state", "open");
    const firstTopLink = page.locator('a[data-toc-variant="top"]').first();
    const firstSlug = await firstTopLink.getAttribute("data-toc-link");
    await firstTopLink.click();

    await expect(topDetails).toHaveAttribute("data-toc-state", "closed");
    await expect
      .poll(() =>
        page.evaluate(() => decodeURIComponent(window.location.hash.slice(1))),
      )
      .toBe(firstSlug);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.id ?? ""))
      .toBe(firstSlug);
    await expect(page.locator("#main-content > section")).toHaveJSProperty(
      "inert",
      false,
    );

    // Opening mobile nav drawer while TOC is open closes TOC without clearing footer.inert
    await topSummary.click();
    await expect(topDetails).toHaveAttribute("data-toc-state", "open");
    await menuBtn.click();
    await expect(topDetails).toHaveAttribute("data-toc-state", "closed");
    await expect(drawer).toBeVisible();
    await page.waitForTimeout(350);
    await expect(page.locator("#main-content")).toHaveJSProperty("inert", true);
    await expect(page.locator("body > footer")).toHaveJSProperty("inert", true);
    await menuBtn.click();
    await expect(drawer).toBeHidden();

    // Open again and click outside the floating dropdown to close
    await topSummary.click();
    await expect(topDetails).toHaveAttribute("data-toc-state", "open");
    await page.mouse.click(20, 700);
    await expect(topDetails).toHaveAttribute("data-toc-state", "closed");
  });
});

test.describe("navigation loading cursor and duplicate-click guard", () => {
  test("shows wait cursor during internal navigation, blocks duplicate clicks to the same link, and clears on load", async ({
    page,
  }) => {
    await page.goto("/");

    let archiveRequestCount = 0;
    await page.route("**/archives/", async (route) => {
      archiveRequestCount += 1;
      await new Promise((resolve) => setTimeout(resolve, 250));
      await route.continue();
    });

    const clickResult = await page.evaluate(() => {
      const link = document.querySelector<HTMLAnchorElement>(
        'header nav[aria-label="主导航"] a[href="/archives/"]',
      )!;
      const firstClick = new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        button: 0,
      });
      link.dispatchEvent(firstClick);

      const whileLoading = {
        firstPrevented: firstClick.defaultPrevented,
        hasClass: document.documentElement.classList.contains("loading-cursor"),
        rootCursor: getComputedStyle(document.documentElement).cursor,
        linkCursor: getComputedStyle(link).cursor,
      };

      const secondClick = new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        button: 0,
      });
      link.dispatchEvent(secondClick);

      return {
        ...whileLoading,
        secondPrevented: secondClick.defaultPrevented,
      };
    });

    // The first click is taken over by the ClientRouter (defaultPrevented), after this guard has
    // already started the wait cursor; the duplicate click is blocked here, before the router sees it
    expect(clickResult).toEqual({
      firstPrevented: true,
      hasClass: true,
      rootCursor: "wait",
      linkCursor: "wait",
      secondPrevented: true,
    });

    await page.waitForURL("**/archives/");
    await expect(page.locator("h1")).toContainText("归档");
    expect(archiveRequestCount).toBe(1);

    const afterNav = await page.evaluate(() => ({
      hasClass: document.documentElement.classList.contains("loading-cursor"),
      rootCursor: getComputedStyle(document.documentElement).cursor,
    }));
    expect(afterNav.hasClass).toBe(false);
    expect(afterNav.rootCursor).not.toBe("wait");
  });

  test("ignores same-page hash links and clears wait cursor on Escape or pageshow", async ({
    page,
  }) => {
    await page.goto(ARTICLE_PATH);

    // Same-page heading copy button should never activate loading cursor
    const firstHeadingBtn = page
      .locator("button[data-heading-copy-link]")
      .first();
    await firstHeadingBtn.click();
    expect(
      await page.evaluate(() =>
        document.documentElement.classList.contains("loading-cursor"),
      ),
    ).toBe(false);

    // Opt-out and Escape / pageshow cleanup
    await page.evaluate(() => {
      window.__raen0lStartNavLoading?.("/archives/");
    });
    expect(
      await page.evaluate(() =>
        document.documentElement.classList.contains("loading-cursor"),
      ),
    ).toBe(true);

    await page.keyboard.press("Escape");
    await expect
      .poll(() =>
        page.evaluate(() => ({
          hasClass:
            document.documentElement.classList.contains("loading-cursor"),
          hasBar: Boolean(document.querySelector("[data-nav-loading-bar]")),
        })),
      )
      .toEqual({ hasClass: false, hasBar: false });

    await page.evaluate(() => {
      window.__raen0lStartNavLoading?.("/archives/");
      window.dispatchEvent(
        new PageTransitionEvent("pageshow", { persisted: false }),
      );
    });
    expect(
      await page.evaluate(() =>
        document.documentElement.classList.contains("loading-cursor"),
      ),
    ).toBe(true);

    await page.evaluate(() => {
      window.dispatchEvent(
        new PageTransitionEvent("pageshow", { persisted: true }),
      );
    });
    expect(
      await page.evaluate(() =>
        document.documentElement.classList.contains("loading-cursor"),
      ),
    ).toBe(false);
  });
});
