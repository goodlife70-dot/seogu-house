import { createClient } from "./supabase/server";
import { postColumns, type Post } from "./posts";

/** 관리자만 읽을 수 있는 목록. 다른 사람이 부르면 RLS가 자기 정보만 돌려준다. */
export type Member = { id: string; name: string; phone: string | null; status: string; role: string; created_at: string; profiles: { nickname: string } | null };
const SIZE = 30;

export async function listMembers(page: number) {
  const supabase = await createClient();
  const from = (page - 1) * SIZE;
  const { data, error } = await supabase.from("members").select("id, name, phone, status, role, created_at, profiles(nickname)")
    .order("created_at", { ascending: false }).order("id").range(from, from + SIZE);
  if (error) throw new Error(`회원 목록을 읽지 못함: ${error.message}`);
  return { rows: (data as unknown as Member[]).slice(0, SIZE), hasNext: data.length > SIZE };
}
/** 숨긴 글까지 모두 */
export async function listAllPosts(page: number) {
  const supabase = await createClient();
  const from = (page - 1) * SIZE;
  const { data, error } = await supabase.from("posts").select(postColumns)
    .order("created_at", { ascending: false }).order("id", { ascending: false }).range(from, from + SIZE);
  if (error) throw new Error(`글 목록을 읽지 못함: ${error.message}`);
  return { rows: (data as unknown as Post[]).slice(0, SIZE), hasNext: data.length > SIZE };
}
