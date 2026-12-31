import { expect, test, type Page } from "@playwright/test";

/**
 * Classic, space-taking scrollbars are what make this layout shift visible
 * (Windows, or macOS with a mouse). Playwright's headless Chromium hides
 * scrollbars by default, which would make these assertions vacuous.
 */
test.use({
  launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] },
  viewport: { width: 1440, height: 900 },
});

interface ShellMetrics {
  innerWidth: number;
  clientWidth: number;
  overflows: boolean;
  shellLeft: number;
  shellRight: number;
}

async function readShellMetrics(page: Page): Promise<ShellMetrics> {
  return page.evaluate(() => {
    const root = document.documentElement;
    const shell = document.getElementById("main-content");
    const rect = shell?.getBoundingClientRect();
    return {
      innerWidth: window.innerWidth,
      clientWidth: root.clientWidth,
      overflows: root.scrollHeight > root.clientHeight,
      shellLeft: rect?.left ?? NaN,
      shellRight: rect?.right ?? NaN,
    };
  });
}

async function load(page: Page, path: string): Promise<ShellMetrics> {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  return readShellMetrics(page);
}

test.describe("stable scrollbar gutter", () => {
  test("keeps the centered shell at the same horizontal position on short and long pages", async ({
    page,
  }) => {
    const longPage = await load(page, "/");
    const shortPage = await load(page, "/archives/");

    // Preconditions that make this test meaningful: the browser must reserve
    // real space for scrollbars and the two pages must differ in overflow.
    expect(longPage.overflows, "/ should overflow the viewport").toBe(true);
    expect(
      shortPage.overflows,
      "/archives/ should fit inside the viewport",
    ).toBe(false);
    expect(
      longPage.innerWidth - longPage.clientWidth,
      "scrollbar must take layout space (classic, not overlay)",
    ).toBeGreaterThan(0);

    // Without a stable gutter the short page is a full scrollbar-width wider,
    // nudging the centered shell sideways by half of it on every navigation.
    // (clientWidth cannot be used here: Chromium only subtracts a *rendered*
    // scrollbar, so it reports the full viewport on a short page either way.)
    expect(shortPage.shellLeft).toBeCloseTo(longPage.shellLeft, 2);
    expect(shortPage.shellRight).toBeCloseTo(longPage.shellRight, 2);
  });

  test("does not shift the shell when the search dialog locks page scrolling", async ({
    page,
  }) => {
    const before = await load(page, "/");
    expect(before.overflows).toBe(true);

    await page.keyboard.press("Control+k");
    await expect(page.locator("#site-search-dialog")).toBeVisible();
    const whileOpen = await readShellMetrics(page);
    expect(whileOpen.shellLeft).toBeCloseTo(before.shellLeft, 2);
    expect(whileOpen.shellRight).toBeCloseTo(before.shellRight, 2);

    await page.keyboard.press("Escape");
    await expect(page.locator("#site-search-dialog")).toBeHidden();
    const afterClose = await readShellMetrics(page);
    expect(afterClose.shellLeft).toBeCloseTo(before.shellLeft, 2);
    expect(afterClose.shellRight).toBeCloseTo(before.shellRight, 2);
  });
});
