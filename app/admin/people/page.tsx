import Link from "next/link";
import { deleteMemberPost, setMemberStatus, setPostHidden } from "./actions";
import { QuickButton } from "@/components/admin-form";
import { AdminHead } from "@/components/admin-head";
import { DeleteButton } from "@/components/form";
import { Pager, toPage } from "@/components/pager";
import { Badges } from "@/components/posts";
import { requireAdmin } from "@/lib/admin";
import { listAllPosts, listMembers } from "@/lib/people";
import { formatDate } from "@/lib/posts";
export const metadata = { title: "회원과 글 관리" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; page?: string; done?: string }> }) {
  const { me } = await requireAdmin();
  const q = await searchParams;
  const posts = q.tab === "posts";
  const page = toPage(q.page);
  return (
    <div className="page">
      <AdminHead title="회원과 글" lead={posts ? "숨긴 글은 쓴 분과 관리자에게만 보여요." : "정지한 회원은 글을 읽을 수만 있어요. 이름과 전화번호는 관리자만 봐요."} done={q.done} />
      <nav className="board-tabs" aria-label="목록 고르기">
        <Link href="/admin/people" aria-current={posts ? undefined : "page"}>회원</Link>
        <Link href="/admin/people?tab=posts" aria-current={posts ? "page" : undefined}>글</Link>
      </nav>
      {posts ? <Posts page={page} /> : <Members page={page} myId={me.id} />}
    </div>
  );
}

async function Members({ page, myId }: { page: number; myId: string }) {
  const { rows, hasNext } = await listMembers(page);
  return (
    <>
      <ul className="posts">
        {rows.map((m) => {
          const stopped = m.status !== "approved";
          return (
            <li key={m.id}><div className="post-card still">
              <span className="badges">{m.role === "admin" && <span className="badge new">관리자</span>}<span className={`badge ${stopped ? "gray" : ""}`}>{stopped ? "글쓰기 정지" : "글쓰기 가능"}</span></span>
              <strong>{m.profiles?.nickname}</strong>
              <span className="meta">{m.name} · {m.phone ? <a href={`tel:${m.phone}`}>{m.phone}</a> : "전화번호 없음"} · {formatDate(m.created_at)} 가입</span>
              {m.id !== myId && <QuickButton action={setMemberStatus} hidden={{ id: m.id, status: stopped ? "approved" : "suspended" }}>{stopped ? "정지 풀기" : "글쓰기 정지"}</QuickButton>}
            </div></li>
          );
        })}
      </ul>
      <Pager page={page} hasNext={hasNext} base="/admin/people?" newer="앞쪽" older="다음 쪽" />
    </>
  );
}

async function Posts({ page }: { page: number }) {
  const { rows, hasNext } = await listAllPosts(page);
  if (!rows.length) return <div className="empty"><strong>글이 없어요</strong></div>;
  return (
    <>
      <ul className="posts">
        {rows.map((p) => (
          <li key={p.id}><div className="post-card still">
            <Badges post={p} board />
            <strong><Link href={`/community/${p.id}`}>{p.title ?? p.body}</Link></strong>
            <span className="meta">{p.profiles?.nickname ?? "탈퇴한 회원"} · {formatDate(p.created_at)}</span>
            <div className="row">
              <QuickButton action={setPostHidden} hidden={{ id: p.id, hide: p.hidden ? 0 : 1 }}>{p.hidden ? "다시 보이기" : "숨기기"}</QuickButton>
              <DeleteButton id={p.id} action={deleteMemberPost} title="이 글을 지울까요?" />
            </div>
          </div></li>
        ))}
      </ul>
      <Pager page={page} hasNext={hasNext} base="/admin/people?tab=posts&" />
    </>
  );
}
