import { expect, test } from "@playwright/test";

const paths = ["/", "/about", "/programs", "/programs/care", "/community", "/community?board=visit", "/signup", "/login", "/donate", "/privacy", "/notices", "/archive"];
for (const width of [360, 768, 900, 1280]) {
  for (const size of ["normal", "large"]) {
    test(`화면 ${width}px ${size}`, async ({ page }) => {
      await page.addInitScript((s) => localStorage.setItem("text-size", s), size);
      await page.setViewportSize({ width, height: 800 });
      const problems: string[] = [];
      page.on("console", (m) => { if (m.type() === "error") problems.push(`console: ${m.text()}`); });
      for (const path of paths) {
        await page.goto(path);
        const found = await page.evaluate(() => {
          const out: string[] = [];
          if (document.documentElement.scrollWidth > innerWidth) out.push(`가로로 넘침 ${document.documentElement.scrollWidth}`);
          document.querySelectorAll<HTMLElement>("a, button, input:not([type=hidden]), textarea").forEach((el) => {
            const target = el.closest<HTMLElement>("label") ?? el;
            const r = target.getBoundingClientRect();
            if (!r.width || el.closest("p, .skip") || el.classList.contains("skip")) return; // 문장 속 링크는 제외
            if (r.height < 47.5 || r.width < 47.5) out.push(`작음 ${el.textContent?.trim() || el.id} ${Math.round(r.width)}x${Math.round(r.height)}`);
            if (r.right > innerWidth + 1 || r.left < -1) out.push(`잘림 ${el.textContent?.trim()}`);
          });
          return out;
        });
        problems.push(...found.map((f) => `${path}: ${f}`));
      }
      expect(problems).toEqual([]);
    });
  }
}

test("글자 크기를 기억하고, 계좌를 복사하고, 전화 주소가 있다", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/donate");
  await page.getByRole("button", { name: "글자 크게" }).click();
  await page.reload();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe("20px");
  await page.getByRole("button", { name: "계좌번호 복사" }).click();
  await expect(page.getByText("계좌번호를 복사했어요.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("100-029-345729");
  await page.goto("/");
  await expect(page.getByRole("link", { name: "전화하기" })).toHaveAttribute("href", "tel:032-573-2341");
});

test("홈과 단체소개: 메뉴로 오가고, 정해지지 않은 내용은 준비 중으로 보인다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "메뉴" }).click();
  await page.locator("#menu-panel").getByRole("link", { name: "단체소개" }).click();
  await expect(page.getByRole("heading", { name: "단체소개" })).toBeVisible();
  await expect(page.getByText("민중의 집은 주민-노동자가 생활연대의 주체가 되는 공동체 공간입니다.")).toBeVisible();
  await expect(page.locator(".tabs a")).toHaveCount(5);
  await page.setViewportSize({ width: 1280, height: 800 });
  const menu = page.getByRole("navigation", { name: "주 메뉴" });
  await expect(menu.getByRole("link").nth(1)).toHaveText("단체소개");
  await expect(menu.getByRole("link", { name: "단체소개" })).toHaveAttribute("aria-current", "page");
  await menu.getByRole("link", { name: "홈" }).click();
  await page.getByRole("link", { name: "프로그램 보기" }).click();
  await expect(page.locator("#programs")).toBeInViewport();
  await expect(page.locator("#programs li")).toHaveCount(3);
  await expect(page.getByText(/모집중|마감/)).toHaveCount(0);
  await page.getByRole("link", { name: "사업 전체 보기" }).click();
  await expect(page.getByRole("heading", { name: "사업안내" })).toBeVisible();
});
