import Link from "next/link";
import { CalendarDays, Megaphone } from "lucide-react";
import { mainNotice, programs } from "@/lib/content";

export function MainNotice() {
  return (
    <section className="main-notice" aria-label="중요 공지">
      <Link href="/notices">
        <Megaphone aria-hidden size={32} />
        <span className="top">
          <span className={`badge ${mainNotice ? "new" : "gray"}`}>중요 공지</span>
          {mainNotice && <span className="meta">{mainNotice.date}</span>}
        </span>
        <strong>{mainNotice?.title ?? "아직 등록된 공지가 없어요. 중요한 소식을 이곳에서 알려 드릴게요."}</strong>
      </Link>
    </section>
  );
}

// 프로그램이 정해지기 전에 보여 줄 자리
const waiting = ["동네사랑방", "민중산악회", "이주민한국어학교"];

export function HomePrograms() {
  return (
    <ul className="posts three">
      {programs.length
        ? programs.slice(0, 3).map((p) => (
            <li key={`${p.business}-${p.title}`}>
              <div className="post-card still">
                <span className="badges"><span className="badge">{p.business}</span></span>
                <strong>{p.title}</strong>
                <span className="when"><CalendarDays aria-hidden size={22} />{p.when}</span>
                <span className="meta">대상: {p.target}</span>
              </div>
            </li>
          ))
        : waiting.map((business) => (
            <li key={business}>
              <div className="post-card still waiting">
                <span className="badges"><span className="badge">{business}</span><span className="badge gray">준비 중</span></span>
                <strong>프로그램 소식을 준비하고 있어요</strong>
                <span className="when"><CalendarDays aria-hidden size={22} />날짜는 정해지면 알려 드려요</span>
              </div>
            </li>
          ))}
    </ul>
  );
}
