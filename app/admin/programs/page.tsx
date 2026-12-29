import Link from "next/link";
import { PenLine } from "lucide-react";
import { deleteProgram } from "./actions";
import { AdminHead } from "@/components/admin-head";
import { DeleteButton } from "@/components/form";
import { requireAdmin } from "@/lib/admin";
import { listPrograms } from "@/lib/content";
export const metadata = { title: "프로그램 관리" };

export default async function Page({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  await requireAdmin();
  const programs = await listPrograms();
  return (
    <div className="page">
      <AdminHead title="프로그램" lead="최근에 올린 3개가 홈에 보이고, 모두 사업별 화면에 보여요. 끝난 프로그램은 지워 주세요." done={(await searchParams).done} />
      <Link className="btn primary start" href="/admin/programs/new"><PenLine aria-hidden size={20} />새 프로그램 올리기</Link>
      {!programs.length && <div className="empty"><strong>아직 프로그램이 없어요</strong><p>[새 프로그램 올리기]를 눌러 시작해 주세요.</p></div>}
      <ul className="posts">
        {programs.map((p, i) => (
          <li key={p.id}><div className="post-card still">
            <span className="badges"><span className="badge">{p.businesses?.name}</span>{i < 3 && <span className="badge gray">홈에 보임</span>}</span>
            <strong>{p.title}</strong><span className="meta">{p.schedule} · {p.place && `${p.place} · `}{p.target}</span>
            <div className="row"><Link className="btn secondary" href={`/admin/programs/${p.id}`} aria-label={`${p.title} 고치기`}>고치기</Link><DeleteButton id={p.id} action={deleteProgram} title="이 프로그램을 지울까요?" /></div>
          </div></li>
        ))}
      </ul>
    </div>
  );
}
