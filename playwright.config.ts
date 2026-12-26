import { defineConfig, devices } from "@playwright/test";

const port = 3187;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 2,
  timeout: 60000,
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  webServer: {
    command: `pnpm start -p ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      testIgnore: "**/tangkap-layar.spec.ts",
      use: { ...devices["Pixel 7"] },
    },
  ],
});
