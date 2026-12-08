import { defineConfig, devices } from "@playwright/test"
import { authFile, env } from "./e2e/env"

export default defineConfig({
  testDir: "./e2e",
  outputDir: "test-results",
  fullyParallel: true,
  forbidOnly: env.isCi,
  // The target is a live site: keep the load low.
  workers: 3,
  retries: env.isCi ? 1 : 0,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: env.isCi
    ? [["list"], ["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: env.baseUrl,
    // The site redirects to a translated home page based on browser language.
    locale: "en-US",
    trace: "retain-on-failure",
    screenshot: "only-on-failure"
  },
  projects: [
    {
      name: "desktop-chromium",
      testMatch: "specs/**/*.test.ts",
      testIgnore: ["**/specs/phone/**", "**/specs/signed-in/**"],
      use: { ...devices["Desktop Chrome"] }
    },
    {
      name: "phone",
      testMatch: "specs/**/*.test.ts",
      testIgnore: "**/specs/signed-in/**",
      grep: /@phone/,
      use: { ...devices["Pixel 7"] }
    },
    {
      name: "auth-setup",
      testMatch: "setup/auth.setup.ts",
      use: { ...devices["Desktop Chrome"] }
    },
    {
      name: "signed-in",
      testMatch: "specs/signed-in/**/*.test.ts",
      dependencies: ["auth-setup"],
      use: {
        ...devices["Desktop Chrome"],
        storageState: env.credentials ? authFile : undefined
      }
    }
  ]
})
