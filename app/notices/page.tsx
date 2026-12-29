import Link from "next/link";
import { NoticeBadges } from "@/components/notices";
import { Pager, toPage } from "@/components/pager";
import { Soon } from "@/components/posts";
import { listNotices } from "@/lib/content";
import { formatDate } from "@/lib/posts";
export const metadata = { title: "알립니다" };

export default async function Notices({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = toPage((await searchParams).page);
  const { notices, hasNext } = await listNotices(page);
  if (!notices.length && page === 1) return <Soon title="알립니다">공지와 행사 소식을 이곳에서 알려 드릴게요.</Soon>;
  return (
    <div className="page">
      <h1>알립니다</h1>
      {!notices.length && <div className="empty"><strong>더 볼 글이 없어요</strong></div>}
      <ul className="posts">
        {notices.map((n) => (
          <li key={n.id}><Link className="post-card" href={`/notices/${n.id}`}>
            <NoticeBadges notice={n} /><strong>{n.title}</strong><span className="excerpt">{n.body}</span><span className="meta">{formatDate(n.created_at)}</span>
          </Link></li>
        ))}
      </ul>
      <Pager page={page} hasNext={hasNext} base="/notices?" />
    </div>
  );
}
