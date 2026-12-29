import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests", fullyParallel: true, workers: 4, timeout: 30_000, reporter: "list",
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    locale: "ko-KR", viewport: { width: 390, height: 844 }, screenshot: "only-on-failure",
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
  },
});
