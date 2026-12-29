import { notFound } from "next/navigation";
import { saveBusiness } from "../actions";
import { AdminForm } from "@/components/admin-form";
import { AdminHead } from "@/components/admin-head";
import { requireAdmin } from "@/lib/admin";
import { businessFields } from "@/lib/admin-fields";
import { getBusiness } from "@/lib/content";
export const metadata = { title: "사업 소개 고치기" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const business = await getBusiness((await params).id);
  if (!business) notFound();
  return (
    <div className="page narrow">
      <AdminHead title={business.name} back="/admin/businesses" backLabel="사업 소개" />
      <AdminForm action={saveBusiness} fields={businessFields} initial={business} hidden={{ id: business.id }} cancel="/admin/businesses" view={`/programs/${business.id}`} />
    </div>
  );
}
