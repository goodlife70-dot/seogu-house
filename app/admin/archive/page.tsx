import Link from "next/link";
import { Upload } from "lucide-react";
import { deleteResource } from "./actions";
import { AdminHead } from "@/components/admin-head";
import { DeleteButton } from "@/components/form";
import { requireAdmin } from "@/lib/admin";
import { listResources } from "@/lib/content";
import { fileSize } from "@/lib/files";
import { formatDate } from "@/lib/posts";
export const metadata = { title: "자료실 관리" };

export default async function Page({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  await requireAdmin();
  const resources = await listResources();
  return (
    <div className="page">
      <AdminHead title="자료실" lead="올린 파일은 누구나 내려받을 수 있어요." done={(await searchParams).done} />
      <Link className="btn primary start" href="/admin/archive/new"><Upload aria-hidden size={20} />파일 올리기</Link>
      {!resources.length && <div className="empty"><strong>아직 자료가 없어요</strong><p>[파일 올리기]를 눌러 첫 자료를 올려 주세요.</p></div>}
      <ul className="posts">
        {resources.map((r) => (
          <li key={r.id}><div className="post-card still">
            <strong>{r.title}</strong><span className="meta">{r.file_name} · {fileSize(r.file_size)} · {formatDate(r.created_at)}</span>
            <div className="row"><a className="btn secondary" href={r.url} aria-label={`${r.title} 내려받기`}>내려받기</a><DeleteButton id={r.id} action={deleteResource} title="이 자료를 지울까요?" /></div>
          </div></li>
        ))}
      </ul>
    </div>
  );
}
