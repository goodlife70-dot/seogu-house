import { expect, test } from "@playwright/test";
import { api, login, logout, person, signup, write } from "./helpers";

test("가입하고 로그인해 쓴 글이 남고, 자기 글을 고치고 지운다", async ({ page }) => {
  const a = person("가");
  await signup(page, a);
  await logout(page);
  await login(page, a);
  await expect(page).toHaveURL(/\/community/);
  const title = `의자 나눔 ${a.nickname}`;
  const id = await write(page, title);
  await page.reload();
  await expect(page.locator(".post-body")).toHaveText("시험 글입니다.\n둘째 줄", { useInnerText: true });
  await page.goto("/community?board=market");
  await expect(page.getByText(title)).toBeVisible();

  await page.goto(`/community/${id}`);
  await page.getByRole("link", { name: "수정" }).click();
  await expect(page.getByLabel("제목")).toHaveValue(title);
  await page.getByLabel("제목").fill(`${title} 고침`);
  await page.getByLabel("완료").check();
  await page.getByRole("button", { name: "고친 글 올리기" }).click();
  await expect(page.getByRole("heading", { name: `${title} 고침` })).toBeVisible();
  await expect(page.getByText("완료", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "삭제" }).click();
  await page.getByRole("button", { name: "그대로 두기" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "삭제" }).click();
  await page.getByRole("button", { name: "지우기" }).click();
  await expect(page.getByText("글을 지웠어요.")).toBeVisible();
  await page.goto(`/community/${id}`);
  await expect(page.getByRole("heading", { name: "찾는 화면이 없어요" })).toBeVisible();
});

test("남의 글은 어떤 방법으로도 고치거나 지울 수 없다", async ({ browser }) => {
  const pageA = await (await browser.newContext()).newPage();
  const pageB = await (await browser.newContext()).newPage();
  const a = person("가"), b = person("나");
  await Promise.all([signup(pageA, a), signup(pageB, b)]);
  const title = `가의 글 ${a.nickname}`;
  const [idA, idB] = await Promise.all([write(pageA, title), write(pageB, `나의 글 ${b.nickname}`)]);

  // 화면: 버튼이 없고, 주소를 직접 열어도 막힌다
  await pageB.goto(`/community/${idA}`);
  await expect(pageB.getByRole("heading", { name: title })).toBeVisible();
  await expect(pageB.getByRole("link", { name: "수정" })).toHaveCount(0);
  await expect(pageB.getByRole("button", { name: "삭제" })).toHaveCount(0);
  await pageB.goto(`/community/${idA}/edit`);
  await expect(pageB.getByRole("heading", { name: "고칠 수 없는 글이에요" })).toBeVisible();

  // 자기 글 수정 화면의 글 번호를 남의 글로 바꿔서 보낸다
  await pageB.goto(`/community/${idB}/edit`);
  await pageB.locator('input[name="id"]').evaluate((el, id) => { (el as HTMLInputElement).value = String(id); }, idA);
  await pageB.getByLabel("제목").fill("침입");
  await pageB.getByRole("button", { name: "고친 글 올리기" }).click();
  await expect(pageB.getByText("이 글은 쓴 분만 고칠 수 있어요.")).toBeVisible();

  // 데이터베이스에 바로 요청한다
  const [cb, ca] = await Promise.all([api(b), api(a)]);
  expect((await cb.from("posts").update({ title: "침입" }).eq("id", idA).select()).data).toEqual([]);
  expect((await cb.from("posts").delete().eq("id", idA).select()).data).toEqual([]);
  expect((await cb.from("posts").update({ author_id: (await ca.auth.getUser()).data.user!.id }).eq("id", idB)).error).not.toBeNull();
  expect((await cb.from("posts").insert({ board: "visit", body: "사칭", author_id: (await ca.auth.getUser()).data.user!.id })).error).not.toBeNull();
  expect((await cb.from("members").select("id")).data).toHaveLength(1);
  expect((await cb.from("members").update({ role: "admin" }).neq("name", "")).error).not.toBeNull();
  const anon = await api();
  expect((await anon.from("members").select("id")).error).not.toBeNull();
  expect((await anon.from("posts").insert({ board: "visit", body: "비회원" })).error).not.toBeNull();
  expect((await anon.from("posts").select("title").eq("id", idA).single()).data?.title).toBe(title);

  await Promise.all([ca.from("posts").delete().eq("id", idA), cb.from("posts").delete().eq("id", idB)]);
});

test("한 줄 인사와 스크립트가 든 글", async ({ page }) => {
  const a = person("다");
  await signup(page, a);
  await page.goto("/community/new?board=visit");
  await page.getByRole("button", { name: "올리기" }).click();
  await expect(page.getByText("인사말을 적어 주세요.")).toBeVisible();
  let ran = false;
  page.on("dialog", (d) => { ran = true; void d.dismiss(); });
  const body = `<img src=x onerror=alert(1)> ${a.nickname}`;
  await page.getByLabel("한 줄 인사").fill(body);
  await page.getByRole("button", { name: "올리기" }).click();
  await expect(page.locator(".post-body")).toHaveText(body);
  await page.goto("/community?board=visit");
  await expect(page.getByText(body)).toBeVisible();
  expect(ran).toBe(false);
  const c = await api(a);
  await c.from("posts").delete().eq("author_id", (await c.auth.getUser()).data.user!.id);
});
