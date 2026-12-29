import { expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

export const password = "test-pass-2026";
let n = 0;
export function person(label: string) {
  const id = `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}${n++}`;
  return { email: `test-${id}@example.com`, nickname: `${label}${id}`.slice(0, 12), name: "시험용" };
}
export type Person = ReturnType<typeof person>;

export async function fillSignup(page: Page, p: Person) {
  await page.goto("/signup");
  await page.getByLabel("이메일").fill(p.email);
  await page.getByLabel("비밀번호", { exact: true }).fill(password);
  await page.getByLabel("비밀번호 한 번 더").fill(password);
  await page.getByLabel("별명").fill(p.nickname);
  await page.getByLabel("이름", { exact: true }).fill(p.name);
}
export async function signup(page: Page, p: Person) {
  await fillSignup(page, p);
  await page.getByLabel(/개인정보 수집에 동의/).check();
  await page.getByLabel(/만 14세 이상/).check();
  await page.getByRole("button", { name: "회원가입" }).click();
  await expect(page.getByText("가입을 환영해요")).toBeVisible();
}
export async function login(page: Page, p: Person, pw = password) {
  await page.goto("/login");
  await page.getByLabel("이메일").fill(p.email);
  await page.getByLabel("비밀번호", { exact: true }).fill(pw);
  await page.getByRole("button", { name: "로그인" }).click();
}
export async function logout(page: Page) {
  await page.getByRole("button", { name: "메뉴" }).click();
  await page.getByRole("button", { name: "로그아웃" }).click();
  await expect(page).toHaveURL(/\/$/);
}
export async function write(page: Page, title: string, body = "시험 글입니다.\n둘째 줄") {
  await page.goto("/community/new?board=market");
  await page.getByLabel("제목").fill(title);
  await page.getByLabel("내용").fill(body);
  await page.getByRole("button", { name: "올리기" }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  return Number(page.url().match(/\/community\/(\d+)/)![1]);
}
/** 화면을 거치지 않고 데이터베이스에 바로 요청하는 회원 */
export async function api(p?: Person) {
  const c = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  if (p) { const { error } = await c.auth.signInWithPassword({ email: p.email, password }); if (error) throw error; }
  return c;
}
