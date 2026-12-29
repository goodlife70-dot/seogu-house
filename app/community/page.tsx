import Link from "next/link";
import { PenLine } from "lucide-react";
import { Pager, toPage } from "@/components/pager";
import { PostList } from "@/components/posts";
import { listPosts } from "@/lib/posts";
import { boards, toBoard, type Board } from "@/lib/site";
export const metadata = { title: "회원마당" };
type Query = { board?: string; page?: string; welcome?: string; deleted?: string };
export default async function Community({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams;
  const board = toBoard(q.board);
  const page = toPage(q.page);
  const { posts, hasNext } = await listPosts(board, page);
  return (
    <div className="page">
      <h1>회원마당</h1>
      {q.welcome && <p className="notice" role="status">가입을 환영해요! 이제 글을 쓸 수 있어요.</p>}
      {q.deleted && <p className="notice" role="status">글을 지웠어요.</p>}
      <nav className="board-tabs" aria-label="게시판 고르기">
        {(Object.keys(boards) as Board[]).map((b) => <Link key={b} href={`/community?board=${b}`} aria-current={b === board ? "page" : undefined}>{boards[b].label}</Link>)}
      </nav>
      <div className="board-head"><p className="lead">{boards[board].intro}</p>
        <Link className="btn primary" href={`/community/new?board=${board}`}><PenLine aria-hidden size={20} />글쓰기</Link></div>
      {posts.length ? <PostList posts={posts} /> : <div className="empty"><strong>{page > 1 ? "더 볼 글이 없어요" : "아직 글이 없어요"}</strong><p>[글쓰기]를 눌러 첫 이야기를 들려주세요.</p></div>}
      <Pager page={page} hasNext={hasNext} base={`/community?board=${board}&`} />
    </div>
  );
}
