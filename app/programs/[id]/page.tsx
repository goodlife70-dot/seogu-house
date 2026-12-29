import Link from "next/link";
import { notFound } from "next/navigation";
import { CallCard } from "@/components/call-card";
import { BusinessName, ProgramList } from "@/components/programs";
import { RichText } from "@/components/rich-text";
import { getBusiness, listPrograms } from "@/lib/content";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: (await getBusiness((await params).id))?.name ?? "사업안내" };
}
export default async function BusinessPage({ params }: Props) {
  const business = await getBusiness((await params).id);
  if (!business) notFound();
  const programs = await listPrograms({ business: business.id });
  return (
    <div className="page">
      <Link className="back" href="/programs">← 사업안내</Link>
      <h1><BusinessName name={business.name} /></h1>
      {business.summary && <p className="lead">{business.summary}</p>}
      {business.body ? <section className="reading"><RichText text={business.body} /></section>
        : <div className="empty"><strong>소개 글을 준비 중이에요</strong><p>먼저 전화로 안내해 드릴게요.</p></div>}
      {programs.length > 0 && <section><h2>프로그램</h2><ProgramList programs={programs} /></section>}
      <CallCard />
    </div>
  );
}
