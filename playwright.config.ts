import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests", fullyParallel: true, workers: 4, timeout: 30_000, reporter: "list",
  // 관리자 시험은 사이트 내용을 잠시 바꾸므로 다른 시험이 끝난 뒤에 돈다
  projects: [
    { name: "방문자", testIgnore: "admin.spec.ts" },
    { name: "관리자", testMatch: "admin.spec.ts", dependencies: ["방문자"] },
  ],
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    locale: "ko-KR", viewport: { width: 390, height: 844 }, screenshot: "only-on-failure",
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
  },
});
