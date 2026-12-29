import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { api, login, person, signup, write, type Person } from "./helpers";

// 관리자를 만들려면 데이터베이스에 직접 들어가야 하므로 연습용 Supabase에서만 돈다
const db = process.env.TEST_DB_URL;
test.skip(!db || !/127\.0\.0\.1|localhost/.test(db), "TEST_DB_URL(연습용 데이터베이스)이 있을 때만 시험한다");
test.describe.configure({ mode: "serial" });

const sql = (q: string) => execFileSync("psql", [db!, "-v", "ON_ERROR_STOP=1", "-c", q]);
async function admin(page: Page): Promise<Person> {
  const p = person("관");
  await signup(page, p);
  sql(`update public.members set role = 'admin' where id = (select id from auth.users where email = '${p.email}')`);
  return p;
}
const save = (page: Page) => page.getByRole("button", { name: "저장", exact: true }).click();
const removeIn = async (page: Page, title: string) => {
  await page.getByRole("listitem").filter({ hasText: title }).getByRole("button", { name: "삭제" }).click();
  await page.getByRole("button", { name: "지우기" }).click();
  await expect(page.getByText("지웠어요.")).toBeVisible();
};

test("관리자가 아니면 화면으로도 직접 요청으로도 고칠 수 없다", async ({ page }) => {
  await page.goto("/admin/site");
  await expect(page).toHaveURL(/\/login\?next=/);
  const p = person("일"), other = person("이");
  const c0 = await api();
  await signup(page, p);
  await expect(page.getByRole("link", { name: "관리자" })).toHaveCount(0);
  for (const path of ["", "/site", "/businesses", "/businesses/care", "/notices", "/notices/new", "/programs", "/programs/new", "/archive", "/archive/new", "/people", "/people?tab=posts"]) {
    await page.goto(`/admin${path}`);
    await expect(page.getByRole("heading", { name: "찾는 화면이 없어요" }), path).toBeVisible();
  }
  const postId = await write(page, `숨김 시험 ${p.nickname}`);
  await c0.auth.signUp({ email: other.email, password: "test-pass-2026", options: { data: { ...other, agreed: "true", over14: "true" } } });
  for (const c of [await api(p), await api()]) {
    const before = (await c.from("site_content").select("*").single()).data;
    await c.from("site_content").update({ account: "999-999-999999" }).eq("id", true);
    await c.from("businesses").update({ body: "침입" }).eq("id", "care");
    expect((await c.from("site_content").select("*").single()).data).toEqual(before);
    expect((await c.from("businesses").select("body").eq("id", "care").single()).data?.body).not.toBe("침입");
    expect((await c.from("notices").insert({ category: "notice", title: "침입", body: "침입" })).error).not.toBeNull();
    expect((await c.from("programs").insert({ business_id: "care", title: "침입", schedule: "x", target: "x" })).error).not.toBeNull();
    expect((await c.from("resources").insert({ title: "침입", file_path: `${crypto.randomUUID()}.pdf`, file_name: "a.pdf", file_size: 1 })).error).not.toBeNull();
    expect((await c.storage.from("archive").upload(`${crypto.randomUUID()}.pdf`, new Blob(["x"]), { contentType: "application/pdf" })).error).not.toBeNull();
    expect((await c.storage.from("archive").createSignedUploadUrl(`${crypto.randomUUID()}.pdf`)).error).not.toBeNull();
    expect((await c.rpc("set_post_hidden", { post_id: postId, hide: true })).error).not.toBeNull();
    expect((await c.from("members").update({ status: "approved" }).neq("name", "").select("id")).data ?? []).toEqual([]);
    expect((await c.from("members").update({ role: "admin" }).neq("name", "")).error).not.toBeNull();
  }
});

test("사이트 내용을 고치면 바로 보이고, 틀리면 알려 준다", async ({ page }) => {
  await admin(page);
  const c = await api();
  const { id: _id, updated_at: _at, ...original } = (await c.from("site_content").select("*").single()).data!;
  try {
    await page.goto("/");
    await page.getByRole("button", { name: "메뉴" }).click();
    await page.locator("#menu-panel").getByRole("link", { name: "관리자" }).click();
    await page.getByRole("link", { name: /사이트 내용/ }).click();
    await page.getByLabel("큰 인사말").fill("시험 첫 줄\n둘째 줄");
    await save(page);
    await expect(page.getByText("저장했어요.")).toBeVisible();
    await expect(page.getByLabel("큰 인사말")).toHaveValue("시험 첫 줄\n둘째 줄");
    await page.getByRole("link", { name: "사이트에서 보기" }).click();
    await expect(page.locator(".hero h1")).toHaveText("시험 첫 줄\n둘째 줄", { useInnerText: true });

    await page.goto("/admin/site?part=contact");
    await page.getByLabel("계좌번호").fill("모름");
    await page.getByLabel("주소").fill("");
    await save(page);
    await expect(page.getByText("계좌번호는 숫자와 -로 적어 주세요.")).toBeVisible();
    await expect(page.getByText("빈칸이에요.", { exact: false })).toBeVisible();
    await page.getByLabel("계좌번호").fill("111-222-333333");
    await page.getByLabel("주소").fill("시험동 1, 2층");
    await page.getByLabel("운영시간").fill("평일 10시");
    await save(page);
    await expect(page.getByText("저장했어요.")).toBeVisible();
    await page.goto("/donate");
    await expect(page.getByText("111-222-333333")).toBeVisible();
    await expect(page.locator("footer")).toContainText("운영시간 평일 10시");

    await page.goto("/admin/site?part=about");
    await page.getByLabel("걸어온 길").fill("# 처음\n문을 열었어요 <b>굵게</b>\n\n전화 032-111-2222");
    await save(page);
    await expect(page.getByText("저장했어요.")).toBeVisible();
    await page.goto("/about");
    await expect(page.getByRole("heading", { name: "처음" })).toBeVisible();
    await expect(page.getByText("<b>굵게</b>")).toBeVisible();
    await expect(page.getByRole("link", { name: "032-111-2222" })).toHaveAttribute("href", "tel:032-111-2222");
    await expect(page.getByText("이곳에 담을 내용: 인사말, 함께하는 사람들")).toBeVisible();
  } finally {
    const set = Object.entries(original).map(([k, v]) => `${k} = $q$${v}$q$`).join(", ");
    sql(`update public.site_content set ${set}`);
  }
});

test("사업 소개, 공지, 프로그램을 쓰고 고치고 지운다", async ({ page }) => {
  await admin(page);
  await page.goto("/admin/businesses/care");
  await page.getByLabel("한 줄 소개").fill("시험 한 줄");
  await page.getByLabel("자세한 소개").fill("시험 소개 글");
  await save(page);
  await page.getByRole("link", { name: "사이트에서 보기" }).click();
  await expect(page.getByText("시험 소개 글")).toBeVisible();
  await page.goto("/admin/businesses/care");
  await page.getByLabel("한 줄 소개").fill("");
  await page.getByLabel("자세한 소개").fill("");
  await save(page);
  await expect(page.getByText("저장했어요.")).toBeVisible();

  const tag = person("").nickname;
  await page.goto("/admin/notices/new");
  await page.getByRole("button", { name: "올리기" }).click();
  await expect(page.getByText("빈칸이에요.", { exact: false })).toHaveCount(2);
  await page.getByLabel("행사").check();
  await page.getByLabel("제목").fill(`공지 ${tag}`);
  await page.getByLabel("내용").fill("시험 공지 내용");
  await page.getByLabel(/중요 공지로 올리기/).check();
  await page.getByRole("button", { name: "올리기" }).click();
  await expect(page.getByText("저장했어요.", { exact: false })).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: new RegExp(`공지 ${tag}`) }).click();
  await expect(page.getByText("시험 공지 내용")).toBeVisible();
  await page.getByRole("link", { name: "고치기" }).click();
  await expect(page.getByLabel("행사")).toBeChecked();
  await page.getByLabel("제목").fill(`공지 ${tag} 고침`);
  await page.getByLabel(/중요 공지로 올리기/).uncheck();
  await save(page);
  await expect(page.getByText(`공지 ${tag} 고침`)).toBeVisible();
  await page.goto("/");
  await expect(page.getByText(`공지 ${tag}`)).toHaveCount(0);
  await page.goto("/admin/notices");
  await removeIn(page, `공지 ${tag}`);

  await page.goto("/admin/programs/new");
  await page.getByLabel("민중산악회").check();
  await page.getByLabel("프로그램 이름").fill(`산행 ${tag}`);
  await page.getByLabel("날짜와 시간").fill("매주 토요일");
  await page.getByLabel("대상").fill("누구나");
  await page.getByRole("button", { name: "올리기" }).click();
  await expect(page.getByText("저장했어요.", { exact: false })).toBeVisible();
  await page.goto("/");
  await expect(page.locator("#programs")).toContainText(`산행 ${tag}`);
  await page.goto("/programs/hiking");
  await expect(page.getByText(`산행 ${tag}`)).toBeVisible();
  await page.goto("/admin/programs");
  await removeIn(page, `산행 ${tag}`);
});

test("자료를 올리면 누구나 받고, 지우면 파일도 사라진다", async ({ page, browser }) => {
  await admin(page);
  const title = `자료 ${person("").nickname}`;
  await page.goto("/admin/archive/new");
  await page.getByLabel("파일", { exact: true }).setInputFiles({ name: "나쁜.html", mimeType: "text/html", buffer: Buffer.from("<script>") });
  await page.getByRole("button", { name: "올리기" }).click();
  await expect(page.getByText("이 형식은 올릴 수 없어요.", { exact: false })).toBeVisible();
  await page.getByLabel("파일", { exact: true }).setInputFiles({ name: "소식지 1월.hwp", mimeType: "", buffer: Buffer.from("시험 파일") });
  await page.getByLabel("자료 이름").fill(title);
  await page.getByRole("button", { name: "올리기" }).click();
  await expect(page.getByText("저장했어요.", { exact: false })).toBeVisible();

  const guest = await (await browser.newContext()).newPage();
  await guest.goto("/archive");
  const link = guest.getByRole("link", { name: `${title} 내려받기` });
  const href = (await link.getAttribute("href"))!;
  const [download] = await Promise.all([guest.waitForEvent("download"), link.click()]);
  expect(download.suggestedFilename()).toBe("소식지 1월.hwp");
  await page.goto("/admin/archive");
  await removeIn(page, title);
  expect((await guest.request.get(`${href}&again=1`)).ok()).toBe(false);
});

test("회원을 정지하고 글을 숨긴다. 글 내용은 관리자도 못 고친다", async ({ page, browser }) => {
  const writer = person("글");
  const w = await (await browser.newContext()).newPage();
  await signup(w, writer);
  const title = `숨길 글 ${writer.nickname}`;
  const id = await write(w, title);
  const boss = await admin(page);
  const guest = await api();
  const item = (text: string) => page.getByRole("listitem").filter({ hasText: text });

  await page.goto("/admin/people?tab=posts");
  await item(title).getByRole("button", { name: "숨기기" }).click();
  await expect(item(title).getByText("숨긴 글", { exact: true })).toBeVisible();
  expect((await guest.from("posts").select("id").eq("id", id)).data).toEqual([]);
  await w.goto("/community");
  await expect(w.getByText(title)).toHaveCount(0);
  await item(title).getByRole("button", { name: "다시 보이기" }).click();
  await expect(item(title).getByText("숨긴 글", { exact: true })).toHaveCount(0);
  expect((await guest.from("posts").select("id").eq("id", id)).data).toHaveLength(1);

  await page.goto("/admin/people");
  await item(writer.nickname).getByRole("button", { name: "글쓰기 정지" }).click();
  await expect(item(writer.nickname).getByRole("button", { name: "정지 풀기" })).toBeVisible();
  await w.goto("/community/new");
  await expect(w.getByText("지금은 글을 쓸 수 없는 상태예요.", { exact: false })).toBeVisible();
  await expect(item(boss.nickname).getByRole("button")).toHaveCount(0);

  const c = await api(boss);
  expect((await c.from("posts").update({ title: "바꿈" }).eq("id", id).select()).data).toEqual([]);
  const myId = (await c.auth.getUser()).data.user!.id;
  expect((await c.from("members").update({ status: "suspended" }).eq("id", myId).select("id")).data).toEqual([]);
  expect((await c.from("members").update({ role: "admin" }).neq("id", myId)).error).not.toBeNull();

  await page.goto("/admin/people?tab=posts");
  await removeIn(page, title);
});

test("관리자 화면이 휴대전화와 큰 글씨에서 잘리지 않는다", async ({ page }) => {
  await admin(page);
  await page.evaluate(() => localStorage.setItem("text-size", "large"));
  for (const width of [360, 900, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["", "/site", "/site?part=contact", "/businesses", "/businesses/care", "/notices", "/notices/new", "/programs/new", "/archive/new", "/people", "/people?tab=posts"]) {
      await page.goto(`/admin${path}`);
      const bad = await page.evaluate(() => [
        ...(document.documentElement.scrollWidth > innerWidth ? [`넘침 ${document.documentElement.scrollWidth}`] : []),
        ...[...document.querySelectorAll<HTMLElement>("main a, main button, main input:not([type=hidden]), main textarea, header a, header button")].flatMap((el) => {
          const r = (el.closest("label") ?? el).getBoundingClientRect();
          return r.width && !el.closest("main strong") && (r.height < 47.5 || r.right > innerWidth + 1) ? [`${el.textContent} ${r.width}x${r.height}`] : [];
        }),
      ]);
      expect(bad, `${width} ${path}`).toEqual([]);
    }
  }
});
