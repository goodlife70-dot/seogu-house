import Link from "next/link";
import { PenLine } from "lucide-react";
import { deleteNotice } from "./actions";
import { AdminHead } from "@/components/admin-head";
import { DeleteButton } from "@/components/form";
import { NoticeBadges } from "@/components/notices";
import { Pager, toPage } from "@/components/pager";
import { requireAdmin } from "@/lib/admin";
import { listNotices } from "@/lib/content";
import { formatDate } from "@/lib/posts";
export const metadata = { title: "알립니다 관리" };

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string; done?: string }> }) {
  await requireAdmin();
  const q = await searchParams;
  const page = toPage(q.page);
  const { notices, hasNext } = await listNotices(page);
  return (
    <div className="page">
      <AdminHead title="알립니다" lead="홈에는 가장 최근의 중요 공지 하나가 보여요." done={q.done} />
      <Link className="btn primary start" href="/admin/notices/new"><PenLine aria-hidden size={20} />새 글 쓰기</Link>
      {!notices.length && <div className="empty"><strong>아직 글이 없어요</strong><p>[새 글 쓰기]를 눌러 첫 소식을 알려 주세요.</p></div>}
      <ul className="posts">
        {notices.map((n) => (
          <li key={n.id}><div className="post-card still">
            <NoticeBadges notice={n} /><strong>{n.title}</strong><span className="meta">{formatDate(n.created_at)}</span>
            <div className="row"><Link className="btn secondary" href={`/admin/notices/${n.id}`} aria-label={`${n.title} 고치기`}>고치기</Link><DeleteButton id={n.id} action={deleteNotice} title="이 공지를 지울까요?" /></div>
          </div></li>
        ))}
      </ul>
      <Pager page={page} hasNext={hasNext} base="/admin/notices?" />
    </div>
  );
}
