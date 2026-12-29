import Link from "next/link";
import { AdminHead } from "@/components/admin-head";
import { requireAdmin } from "@/lib/admin";
import { listBusinesses } from "@/lib/content";
export const metadata = { title: "사업 소개 고치기" };

export default async function Page() {
  await requireAdmin();
  const businesses = await listBusinesses();
  return (
    <div className="page">
      <AdminHead title="사업 소개" lead="고칠 사업을 골라 주세요." />
      <ul className="posts">
        {businesses.map((b) => (
          <li key={b.id}><Link className="post-card" href={`/admin/businesses/${b.id}`}>
            <strong>{b.name}</strong><span className="meta">{b.summary || "한 줄 소개가 없어요"} · {b.body ? "자세한 소개 있음" : "자세한 소개 없음"}</span>
          </Link></li>
        ))}
      </ul>
    </div>
  );
}
