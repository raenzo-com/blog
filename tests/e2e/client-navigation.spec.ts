import { expect, test, type Page } from "@playwright/test";

declare global {
  interface Window {
    __raen0lDocMarker?: number;
  }
}

const HOME = "/";
const FIRST_POST = "/posts/hello-raen-0l/";
const OTHER_POSTS = [
  "/posts/typography-and-notes/",
  "/posts/hello-raen-0l/",
  "/posts/markdown-syntax-test/",
];

/**
 * Listener count on `window`, including listeners whose targets are not in the DOM.
 * Client-side navigation never unloads the window, so a page script that binds global
 * listeners per visit shows up here as growth.
 */
async function windowListenerCount(page: Page, type: string): Promise<number> {
  const cdp = await page.context().newCDPSession(page);
  try {
    const { result } = await cdp.send("Runtime.evaluate", {
      expression: "window",
    });
    if (!result.objectId)
      throw new Error("window did not evaluate to an object");
    const { listeners } = await cdp.send("DOMDebugger.getEventListeners", {
      objectId: result.objectId,
    });
    return listeners.filter((listener) => listener.type === type).length;
  } finally {
    await cdp.detach();
  }
}

/** Click a same-site link and wait for the ClientRouter to land on it. */
async function followLink(page: Page, selector: string, url: RegExp) {
  await page.locator(selector).first().click();
  await expect(page).toHaveURL(url);
}

async function waitForTocController(page: Page) {
  await page.waitForFunction(
    () => typeof window.__raen0lTocController?.destroy === "function",
  );
}

test.describe("client-side navigation", () => {
  test("swaps between Posts without a document load, re-running page scripts once per page", async ({
    page,
  }) => {
    await page.goto(HOME);
    await page.locator('[data-theme-option="mocha"]').click();
    await expect(page.locator("html")).toHaveClass(/\bmocha\b/);
    await page.evaluate(() => {
      window.__raen0lDocMarker = 1;
    });

    await followLink(
      page,
      `main a[href="${FIRST_POST}"]`,
      /\/posts\/hello-raen-0l\/$/,
    );
    expect(
      await page.evaluate(() => window.__raen0lDocMarker),
      "the window must survive: no document load",
    ).toBe(1);
    // The resolved Flavour is re-applied to the swapped document, not reset to the server default
    await expect(page.locator("html")).toHaveClass(/\bmocha\b/);
    // Page scripts ran on the swapped DOM
    await expect(
      page.locator("#article-body [data-heading-copy-link]").first(),
    ).toBeVisible();
    await waitForTocController(page);
    const scrollListeners = await windowListenerCount(page, "scroll");
    const resizeListeners = await windowListenerCount(page, "resize");
    expect(
      scrollListeners,
      "table of contents spy listens to scroll",
    ).toBeGreaterThan(0);

    // Post -> Post through the previous/next navigation: the previous controller is
    // released before the new one binds
    for (const href of OTHER_POSTS) {
      await followLink(
        page,
        `nav[aria-label="上下篇导航"] a[href="${href}"]`,
        new RegExp(`${href}$`),
      );
      await expect(page.locator("#article-body")).toBeVisible();
      await waitForTocController(page);
      await expect
        .poll(() => windowListenerCount(page, "scroll"), href)
        .toBe(scrollListeners);
      await expect
        .poll(() => windowListenerCount(page, "resize"), href)
        .toBe(resizeListeners);
    }

    // Post -> a page without a table of contents releases the controller entirely
    await followLink(page, 'header a[href="/"]', /\/$/);
    await page.waitForFunction(
      () => window.__raen0lTocController === undefined,
    );
    await expect(page.locator("main")).toBeVisible();
    await expect
      .poll(() => windowListenerCount(page, "scroll"))
      .toBe(scrollListeners - 1);
    await expect
      .poll(() => windowListenerCount(page, "resize"))
      .toBe(resizeListeners - 1);
  });

  test("keeps one popstate listener on the search page and re-applies the query on the way back", async ({
    page,
  }) => {
    await page.goto("/search/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("#inline-search-input")).toBeVisible();
    const popstateListeners = await windowListenerCount(page, "popstate");
    expect(popstateListeners).toBeGreaterThanOrEqual(2); // router + search page

    await page.locator("#inline-search-input").fill("mermaid");
    await expect(
      page.locator("#inline-search-results a[href^='/posts/']").first(),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/search\/\?q=mermaid$/);

    // Follow a result, then come back through history: the router reloads /search/?q=mermaid
    await page
      .locator("#inline-search-results a[href^='/posts/']")
      .first()
      .click();
    await expect(page).toHaveURL(/\/posts\/[^/]+\/$/);
    await expect(page.locator("#article-body")).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/search\/\?q=mermaid$/);
    await expect(page.locator("#inline-search-input")).toHaveValue("mermaid");
    await expect(
      page.locator("#inline-search-results a[href^='/posts/']").first(),
    ).toBeVisible();
    await expect
      .poll(() => windowListenerCount(page, "popstate"))
      .toBe(popstateListeners);
  });

  test("seeds the router's history entry on a fresh load and keeps it on TOC hash entries, so Back returns to the Post", async ({
    page,
  }) => {
    await page.goto(FIRST_POST);
    // A fresh entry carries the router's state without the router having had to read the
    // scroll position (and force the first layout) to write it
    expect(await page.evaluate(() => history.state)).toEqual(
      expect.objectContaining({ index: 0, scrollX: 0, scrollY: 0 }),
    );
    expect(await page.evaluate(() => typeof history.state?.sequence)).toBe(
      "string",
    );
    await waitForTocController(page);

    // A TOC link pushes a hash entry that keeps that state instead of a stateless one the
    // router skips on traversal
    const railLink = page
      .locator('aside[data-toc-rail] a[data-toc-variant="rail"]')
      .last();
    const slug = (await railLink.getAttribute("data-toc-link")) ?? "";
    await railLink.click();
    await expect
      .poll(() =>
        page.evaluate(() => decodeURIComponent(window.location.hash.slice(1))),
      )
      .toBe(slug);
    expect(await page.evaluate(() => history.state?.index)).toBe(0);

    await followLink(page, 'header a[href="/"]', /\/$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/posts\/hello-raen-0l\/#/);
    await expect(page.locator("#article-body")).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          (slug) =>
            Math.round(
              document.getElementById(slug)!.getBoundingClientRect().top,
            ),
          slug,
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
          slug,
        ),
      )
      .toBeLessThanOrEqual(100);
  });
});
