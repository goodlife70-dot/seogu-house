import { expect, test } from "@playwright/test";
import { api, fillSignup, login, logout, password, person, signup } from "./helpers";

test("빈칸, 동의 없음, 만 14세 미만은 가입되지 않는다", async ({ page }) => {
  await page.goto("/signup");
  await page.getByRole("button", { name: "회원가입" }).click();
  await expect(page.getByText("이메일 주소를 확인해 주세요.", { exact: false })).toBeVisible();
  const p = person("라");
  await fillSignup(page, p);
  await page.getByRole("button", { name: "회원가입" }).click();
  await expect(page.getByText("개인정보 수집에 동의해야")).toBeVisible();
  await expect(page.getByText("만 14세 이상만 온라인으로")).toBeVisible();
  await expect(page.getByLabel("별명")).toHaveValue(p.nickname);
  // 화면을 거치지 않은 가입도 동의가 없으면 막힌다
  const c = await api();
  expect((await c.auth.signUp({ email: p.email, password, options: { data: { nickname: p.nickname, name: "시험" } } })).error).not.toBeNull();
});

test("이미 쓰는 이메일과 별명, 틀린 비밀번호를 알려 준다", async ({ page }) => {
  const p = person("마");
  await signup(page, p);
  await logout(page);
  await login(page, p, "wrong-password");
  await expect(page.getByText("이메일이나 비밀번호가 맞지 않아요.", { exact: false })).toBeVisible();
  const submit = async (q: typeof p) => {
    await fillSignup(page, q);
    await page.getByLabel(/개인정보 수집에 동의/).check();
    await page.getByLabel(/만 14세 이상/).check();
    await page.getByRole("button", { name: "회원가입" }).click();
  };
  await submit({ ...p, nickname: person("바").nickname });
  await expect(page.getByText("이미 가입한 이메일이에요.", { exact: false })).toBeVisible();
  await submit({ ...person("바"), nickname: p.nickname });
  await expect(page.getByText("이미 쓰고 있는 별명이에요.", { exact: false })).toBeVisible();
});

test("비회원은 로그인으로 안내하고, 로그인하면 글쓰기로 돌아온다", async ({ page }) => {
  const p = person("사");
  await signup(page, p);
  await logout(page);
  await page.goto("/community?board=visit");
  await page.getByRole("link", { name: "글쓰기" }).click();
  await expect(page.getByText("글을 쓰려면 먼저 로그인해 주세요.")).toBeVisible();
  await page.getByLabel("이메일").fill(p.email);
  await page.getByLabel("비밀번호", { exact: true }).fill(password);
  await page.getByRole("button", { name: "로그인" }).click();
  await expect(page.getByRole("heading", { name: "오늘다녀가신분 글쓰기" })).toBeVisible();
});

test("로그인 뒤 다른 사이트로 보내지 않는다", async ({ page }) => {
  for (const bad of ["//evil.example", "/\\evil.example", "https://evil.example"]) {
    await page.goto(`/login?next=${encodeURIComponent(bad)}`);
    await expect(page.locator('input[name="next"]')).toHaveValue("/community");
  }
});
