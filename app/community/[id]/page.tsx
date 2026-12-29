import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/form";
import { deletePost } from "@/app/community/actions";
import { Badges } from "@/components/posts";
import { formatDate, getPost } from "@/lib/posts";
import { boards } from "@/lib/site";
import { getMe } from "@/lib/supabase/server";
type Props = { params: Promise<{ id: string }> };
export const metadata = { title: "글 보기" };
export default async function PostPage({ params }: Props) {
  const [post, me] = await Promise.all([getPost((await params).id), getMe()]);
  if (!post) notFound();
  const mine = me?.id === post.author_id && me.status === "approved";
  return (
    <article className="page narrow">
      <Link className="back" href={`/community?board=${post.board}`}>← {boards[post.board].label} 목록</Link>
      <Badges post={post} />
      <h1>{post.title ?? "한 줄 인사"}</h1>
      <p className="meta">{post.profiles?.nickname ?? "탈퇴한 회원"} · {formatDate(post.created_at)}{post.updated_at !== post.created_at && " · 고친 글"}</p>
      <div className={`post-body ${post.board}`}>{post.body}</div>
      {(mine || me?.isAdmin) && (
        <div className="row">
          {mine && <Link className="btn secondary" href={`/community/${post.id}/edit`}>수정</Link>}
          <DeleteButton id={post.id} action={deletePost} title="이 글을 지울까요?" />
        </div>
      )}
    </article>
  );
}
