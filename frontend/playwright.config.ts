import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "../e2e",
  fullyParallel: true,
  retries: 1,
  reporter: [["html"], ["json", { outputFile: "test-results.json" }]],
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "mobile", use: { ...devices["Pixel 5"] } },
  ],
  webServer: [
    {
      command: "npm run dev",
      port: 5001,
      cwd: "../backend",
      reuseExistingServer: true,
    },
    {
      command: "npm run dev",
      port: 5173,
      cwd: "../frontend",
      reuseExistingServer: true,
    },
  ],
})
