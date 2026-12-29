import Link from "next/link";
import { Megaphone } from "lucide-react";
import { ProgramList } from "@/components/programs";
import { listPrograms, mainNotice } from "@/lib/content";
import { formatDate } from "@/lib/posts";

export async function MainNotice() {
  const notice = await mainNotice();
  return (
    <section className="main-notice" aria-label="중요 공지">
      <Link href={notice ? `/notices/${notice.id}` : "/notices"}>
        <Megaphone aria-hidden size={32} />
        <span className="top">
          <span className={`badge ${notice ? "new" : "gray"}`}>중요 공지</span>
          {notice && <span className="meta">{formatDate(notice.created_at)}</span>}
        </span>
        <strong>{notice?.title ?? "아직 등록된 공지가 없어요. 중요한 소식을 이곳에서 알려 드릴게요."}</strong>
      </Link>
    </section>
  );
}

export async function HomePrograms() {
  return <ProgramList programs={await listPrograms({ limit: 3 })} waiting={["동네사랑방", "민중산악회", "이주민한국어학교"]} />;
}
