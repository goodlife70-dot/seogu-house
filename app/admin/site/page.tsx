import Link from "next/link";
import { saveSite } from "./actions";
import { AdminForm } from "@/components/admin-form";
import { AdminHead } from "@/components/admin-head";
import { requireAdmin } from "@/lib/admin";
import { siteParts } from "@/lib/admin-fields";
import { getSite } from "@/lib/content";
export const metadata = { title: "사이트 내용 고치기" };

export default async function Page({ searchParams }: { searchParams: Promise<{ part?: string }> }) {
  await requireAdmin();
  const asked = (await searchParams).part ?? "home";
  const key = Object.hasOwn(siteParts, asked) ? asked : "home";
  const part = siteParts[key];
  return (
    <div className="page narrow">
      <AdminHead title="사이트 내용" lead="고칠 곳을 고르고, 다 고치면 맨 아래 [저장]을 눌러 주세요." />
      <nav className="board-tabs" aria-label="고칠 곳 고르기">
        {Object.entries(siteParts).map(([k, p]) => <Link key={k} href={`/admin/site?part=${k}`} aria-current={k === key ? "page" : undefined}>{p.label}</Link>)}
      </nav>
      <AdminForm key={key} action={saveSite} fields={part.fields} initial={await getSite()} hidden={{ part: key }} cancel="/admin" view={part.view} />
    </div>
  );
}
