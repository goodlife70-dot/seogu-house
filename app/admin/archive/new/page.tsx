import { UploadForm } from "@/components/admin-form";
import { AdminHead } from "@/components/admin-head";
import { requireAdmin } from "@/lib/admin";
import { resourceFields } from "@/lib/admin-fields";
export const metadata = { title: "파일 올리기" };
export default async function Page() {
  await requireAdmin();
  return <div className="page narrow"><AdminHead title="파일 올리기" back="/admin/archive" backLabel="자료실" /><UploadForm fields={resourceFields} /></div>;
}
