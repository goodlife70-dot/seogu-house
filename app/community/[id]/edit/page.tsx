import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PostForm } from "@/components/form";
import { getPost } from "@/lib/posts";
import { getMe } from "@/lib/supabase/server";
export const metadata = { title: "글 수정" };
export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [post, me] = await Promise.all([getPost(id), getMe()]);
  if (!post) notFound();
  if (!me) redirect(`/login?next=${encodeURIComponent(`/community/${post.id}/edit`)}`);
  if (me.id !== post.author_id)
    return <div className="page narrow"><h1>고칠 수 없는 글이에요</h1><p className="notice">글은 쓴 분만 고칠 수 있어요.</p><Link className="btn secondary" href={`/community/${post.id}`}>글로 돌아가기</Link></div>;
  return <div className="page narrow"><h1>글 수정</h1><PostForm board={post.board} post={post} /></div>;
}
