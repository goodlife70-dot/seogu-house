import { notFound } from "next/navigation";
import { saveProgram } from "../actions";
import { AdminForm } from "@/components/admin-form";
import { AdminHead } from "@/components/admin-head";
import { requireAdmin } from "@/lib/admin";
import { programFields } from "@/lib/admin-fields";
import { getProgram, listBusinesses } from "@/lib/content";
export const metadata = { title: "프로그램 쓰기" };

/** 주소가 /new 이면 새 프로그램, 번호이면 고치기 */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const program = id === "new" ? undefined : await getProgram(id);
  if (program === null) notFound();
  return (
    <div className="page narrow">
      <AdminHead title={program ? "프로그램 고치기" : "새 프로그램"} back="/admin/programs" backLabel="프로그램" />
      <AdminForm action={saveProgram} fields={programFields(await listBusinesses())} initial={program} hidden={program ? { id: program.id } : undefined} submit={program ? "저장" : "올리기"} cancel="/admin/programs" />
    </div>
  );
}
