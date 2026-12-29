import { notFound } from "next/navigation";
import { saveNotice } from "../actions";
import { AdminForm } from "@/components/admin-form";
import { AdminHead } from "@/components/admin-head";
import { requireAdmin } from "@/lib/admin";
import { noticeFields } from "@/lib/admin-fields";
import { getNotice } from "@/lib/content";
export const metadata = { title: "알립니다 쓰기" };

/** 주소가 /new 이면 새 글, 번호이면 고치기 */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const notice = id === "new" ? undefined : await getNotice(id);
  if (notice === null) notFound();
  return (
    <div className="page narrow">
      <AdminHead title={notice ? "글 고치기" : "새 글 쓰기"} back="/admin/notices" backLabel="알립니다" />
      <AdminForm action={saveNotice} fields={noticeFields} initial={notice} hidden={notice ? { id: notice.id } : undefined} submit={notice ? "저장" : "올리기"} cancel="/admin/notices" />
    </div>
  );
}
