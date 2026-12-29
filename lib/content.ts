import { cache } from "react";
import { createClient } from "./supabase/server";
import type { NoticeCategory } from "./site";

/** 관리자가 고치는 사이트 내용을 읽는다. 쓰기는 app/admin/ 의 actions 파일들이 한다. */
export type SiteContent = {
  hero_title: string; hero_text: string; who_text: string;
  about_lead: string; about_history: string; about_greeting: string; about_people: string;
  address: string; phone: string; hours: string;
  donate_text: string; bank: string; account: string; account_holder: string; privacy: string;
};
export type Business = { id: string; name: string; summary: string; body: string };
export type Notice = { id: number; category: NoticeCategory; title: string; body: string; pinned: boolean; created_at: string; updated_at: string };
export type Program = { id: number; business_id: string; title: string; schedule: string; place: string; target: string; businesses: { name: string } | null };
export type Resource = { id: number; title: string; description: string; file_path: string; file_name: string; file_size: number; created_at: string };

const siteColumns = "hero_title, hero_text, who_text, about_lead, about_history, about_greeting, about_people, address, phone, hours, donate_text, bank, account, account_holder, privacy";
const noticeColumns = "id, category, title, body, pinned, created_at, updated_at";
const programColumns = "id, business_id, title, schedule, place, target, businesses(name)";
const resourceColumns = "id, title, description, file_path, file_name, file_size, created_at";
export const NOTICE_PAGE_SIZE = 12;

/** 읽지 못하면 오류를 낸다. 틀린 글이나 옛 계좌번호를 대신 보여 주지 않는다. */
export const getSite = cache(async (): Promise<SiteContent> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("site_content").select(siteColumns).single();
  if (error) throw new Error(`사이트 내용을 읽지 못함: ${error.message}`);
  return data;
});

/** 머리글과 바닥글용. 내용을 읽지 못해도 메뉴는 보여야 하므로 null을 돌려준다. */
export async function getSiteOrNull(): Promise<SiteContent | null> {
  try { return await getSite(); } catch (e) { console.error(e); return null; }
}

export const listBusinesses = cache(async (): Promise<Business[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("businesses").select("id, name, summary, body").order("sort");
  if (error) throw new Error(`사업을 읽지 못함: ${error.message}`);
  return data;
});
export const getBusiness = async (id: string) => (await listBusinesses()).find((b) => b.id === id) ?? null;

export async function mainNotice(): Promise<Notice | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("notices").select(noticeColumns).eq("pinned", true)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error(`중요 공지를 읽지 못함: ${error.message}`);
  return data;
}
/** 중요 공지가 먼저, 그다음 최신순 */
export async function listNotices(page: number) {
  const supabase = await createClient();
  const from = (page - 1) * NOTICE_PAGE_SIZE;
  const { data, error } = await supabase.from("notices").select(noticeColumns)
    .order("pinned", { ascending: false }).order("created_at", { ascending: false }).order("id", { ascending: false })
    .range(from, from + NOTICE_PAGE_SIZE);
  if (error) throw new Error(`공지를 읽지 못함: ${error.message}`);
  return { notices: data.slice(0, NOTICE_PAGE_SIZE) as Notice[], hasNext: data.length > NOTICE_PAGE_SIZE };
}
export const getNotice = cache(async (id: string): Promise<Notice | null> => {
  if (!isId(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("notices").select(noticeColumns).eq("id", Number(id)).maybeSingle();
  if (error) throw new Error(`공지를 읽지 못함: ${error.message}`);
  return data;
});

/** 새로 올린 것부터. 사업이나 개수를 정해 줄일 수 있다. */
export async function listPrograms({ business, limit = 200 }: { business?: string; limit?: number } = {}): Promise<Program[]> {
  const supabase = await createClient();
  let query = supabase.from("programs").select(programColumns).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(limit);
  if (business) query = query.eq("business_id", business);
  const { data, error } = await query;
  if (error) throw new Error(`프로그램을 읽지 못함: ${error.message}`);
  return data as unknown as Program[];
}
export async function getProgram(id: string): Promise<Program | null> {
  if (!isId(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("programs").select(programColumns).eq("id", Number(id)).maybeSingle();
  if (error) throw new Error(`프로그램을 읽지 못함: ${error.message}`);
  return data as unknown as Program | null;
}

/** 내려받기 주소(url)를 함께 돌려준다. 받는 파일 이름은 올릴 때의 이름이다. */
export async function listResources(): Promise<(Resource & { url: string })[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("resources").select(resourceColumns).order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error(`자료를 읽지 못함: ${error.message}`);
  return data.map((r) => ({
    ...r, url: supabase.storage.from("archive").getPublicUrl(r.file_path, { download: r.file_name }).data.publicUrl,
  }));
}

export const isId = (id: string) => /^\d{1,15}$/.test(id);
export const mapUrl = (address: string) => `https://map.kakao.com/?q=${encodeURIComponent(address.split(",")[0])}`;
