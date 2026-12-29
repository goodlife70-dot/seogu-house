import { createClient } from "./supabase/server";
import type { Board } from "./site";

export type Post = {
  id: number;
  board: Board;
  title: string | null;
  body: string;
  share_status: "open" | "done" | null;
  author_id: string;
  hidden: boolean;
  created_at: string;
  updated_at: string;
  profiles: { nickname: string } | null;
};
export const postColumns = "id, board, title, body, share_status, author_id, hidden, created_at, updated_at, profiles(nickname)";
export const PAGE_SIZE = 12;

export async function listPosts(board: Board, page: number) {
  const supabase = await createClient();
  const from = (page - 1) * PAGE_SIZE;
  // 다음 쪽이 있는지 알기 위해 한 건 더 읽는다
  const { data, error } = await supabase
    .from("posts").select(postColumns).eq("board", board).eq("hidden", false)
    .order("created_at", { ascending: false }).order("id", { ascending: false })
    .range(from, from + PAGE_SIZE);
  if (error) throw new Error(`글 목록을 읽지 못함: ${error.message}`);
  const rows = data as unknown as Post[];
  return { posts: rows.slice(0, PAGE_SIZE), hasNext: rows.length > PAGE_SIZE };
}

/** 홈 화면용. 실패해도 홈은 보여야 하므로 null을 돌려준다. */
export async function latestPosts(): Promise<Post[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts").select(postColumns).eq("hidden", false).order("created_at", { ascending: false }).limit(3);
  if (error) { console.error("새 글을 읽지 못함", error.message); return null; }
  return data as unknown as Post[];
}

export async function getPost(id: string): Promise<Post | null> {
  if (!/^\d{1,15}$/.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").select(postColumns).eq("id", Number(id)).maybeSingle();
  if (error) throw new Error(`글을 읽지 못함: ${error.message}`);
  return data as unknown as Post | null;
}

export const isNew = (iso: string) => Date.now() - new Date(iso).getTime() < 2 * 24 * 60 * 60 * 1000;
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric" }).format(new Date(iso));
