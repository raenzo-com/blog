import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // GitHub's ubuntu runners have 4 vCPUs; the default (half) leaves two idle.
  workers: process.env.CI ? 4 : undefined,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:4322",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command:
      "./node_modules/.bin/astro preview --host 127.0.0.1 --port 4322 --ignore-lock",
    url: "http://127.0.0.1:4322/",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
