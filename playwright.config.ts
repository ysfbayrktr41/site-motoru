import { defineConfig, devices } from "@playwright/test";

const CI = !!process.env.CI;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: CI,
  workers: CI ? 2 : 1,
  retries: CI ? 1 : 0,
  reporter: CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    viewport: { width: 1440, height: 900 },
    baseURL: "http://127.0.0.1:4173/site-motoru/",
    timezoneId: "Europe/Istanbul",
    contextOptions: { reducedMotion: "reduce" },
    actionTimeout: 8000,
    trace: "on-first-retry",
    // PW_CHANNEL=msedge or chrome uses an installed browser instead of downloading one
    channel: process.env.PW_CHANNEL || undefined,
  },
  webServer: {
    command: "node tests/server.mjs",
    url: "http://127.0.0.1:4173/site-motoru/",
    reuseExistingServer: !CI,
  },
});
