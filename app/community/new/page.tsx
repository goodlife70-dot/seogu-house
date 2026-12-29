import { redirect } from "next/navigation";
import { PostForm } from "@/components/form";
import { boards, site, toBoard } from "@/lib/site";
import { getMe } from "@/lib/supabase/server";
export const metadata = { title: "글쓰기" };
export default async function Page({ searchParams }: { searchParams: Promise<{ board?: string }> }) {
  const board = toBoard((await searchParams).board);
  const me = await getMe();
  if (!me) redirect(`/login?next=${encodeURIComponent(`/community/new?board=${board}`)}`);
  return (
    <div className="page narrow">
      <h1>{boards[board].label} 글쓰기</h1>
      {me.status === "approved" ? <PostForm board={board} /> : <p className="notice">지금은 글을 쓸 수 없는 상태예요. <a href={`tel:${site.phone}`}>{site.phone}</a>으로 문의해 주세요.</p>}
    </div>
  );
}
