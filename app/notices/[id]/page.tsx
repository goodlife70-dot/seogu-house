import Link from "next/link";
import { notFound } from "next/navigation";
import { NoticeBadges } from "@/components/notices";
import { RichText } from "@/components/rich-text";
import { getNotice } from "@/lib/content";
import { formatDate } from "@/lib/posts";
import { getMe } from "@/lib/supabase/server";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: (await getNotice((await params).id))?.title ?? "알립니다" };
}
export default async function NoticePage({ params }: Props) {
  const [notice, me] = await Promise.all([getNotice((await params).id), getMe()]);
  if (!notice) notFound();
  return (
    <article className="page narrow">
      <Link className="back" href="/notices">← 알립니다 목록</Link>
      <NoticeBadges notice={notice} />
      <h1>{notice.title}</h1>
      <p className="meta">{formatDate(notice.created_at)}</p>
      <div className="post-body"><RichText text={notice.body} /></div>
      {me?.isAdmin && <div className="row"><Link className="btn secondary" href={`/admin/notices/${notice.id}`}>고치기</Link></div>}
    </article>
  );
}
