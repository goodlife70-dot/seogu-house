import Link from "next/link";
import { formatDate, isNew, type Post } from "@/lib/posts";
import { boards } from "@/lib/site";

export function Badges({ post, board }: { post: Post; board?: boolean }) {
  return (
    <span className="badges">
      {board && <span className="badge">{boards[post.board].label}</span>}
      {post.share_status === "open" && <span className="badge orange">나눔중</span>}
      {post.share_status === "done" && <span className="badge gray">완료</span>}
      {post.hidden && <span className="badge gray">숨긴 글</span>}
      {isNew(post.created_at) && <span className="badge new">새 글</span>}
    </span>
  );
}
export function PostList({ posts, showBoard }: { posts: Post[]; showBoard?: boolean }) {
  return (
    <ul className="posts">
      {posts.map((p) => (
        <li key={p.id}>
          <Link href={`/community/${p.id}`} className={`post-card ${p.board}`}>
            <Badges post={p} board={showBoard} />
            <strong>{p.title ?? p.body}</strong>
            {p.title && <span className="excerpt">{p.body}</span>}
            <span className="meta">{p.profiles?.nickname ?? "탈퇴한 회원"} · {formatDate(p.created_at)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
export function Soon({ title, children }: { title: string; children: string }) {
  return <div className="page narrow"><h1>{title}</h1><div className="empty"><strong>준비 중이에요</strong><p>{children}</p><Link className="btn secondary" href="/community">회원마당 보기</Link></div></div>;
}
