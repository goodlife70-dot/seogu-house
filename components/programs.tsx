import Link from "next/link";
import { CalendarDays, Coffee, HandHeart, Handshake, HardHat, Languages, MapPin, Mountain, Palette } from "lucide-react";
import { listBusinesses, type Program } from "@/lib/content";

const icons: Record<string, typeof Coffee> = {
  sarangbang: Coffee, "dream-class": Palette, "korean-school": Languages, care: HandHeart,
  hiking: Mountain, solidarity: Handshake, union: HardHat,
};
/** 긴 이름이 좁은 카드에서 알맞은 곳에서 나뉘게 한다 */
export const BusinessName = ({ name }: { name: string }) => name === "발달장애꿈꾸는교실" ? <>발달장애<wbr />꿈꾸는교실</> : <>{name}</>;

export async function ProgramCards({ detail, showAll }: { detail?: boolean; showAll?: boolean }) {
  const businesses = await listBusinesses();
  return (
    <ul className={`programs ${detail ? "detail" : ""}`}>
      {businesses.map(({ id, name, summary }) => {
        const Icon = icons[id] ?? Coffee;
        return (
          <li key={id}>
            <Link href={`/programs/${id}`}><span className="icon"><Icon aria-hidden size={28} /></span><strong><BusinessName name={name} /></strong>
              {detail && <span className="meta">{summary || "소개 글 준비 중"}</span>}</Link>
          </li>
        );
      })}
      {showAll && <li className="all"><Link href="/programs">사업 전체 보기</Link></li>}
    </ul>
  );
}

/** 프로그램 카드. 하나도 없으면 waiting의 사업 이름으로 "준비 중" 자리를 보여 준다. */
export function ProgramList({ programs, waiting = [] }: { programs: Program[]; waiting?: string[] }) {
  return (
    <ul className="posts three">
      {programs.map((p) => (
        <li key={p.id}>
          <div className="post-card still">
            <span className="badges"><span className="badge">{p.businesses?.name}</span></span>
            <strong>{p.title}</strong>
            <span className="when"><CalendarDays aria-hidden size={22} />{p.schedule}</span>
            {p.place && <span className="place"><MapPin aria-hidden size={22} />{p.place}</span>}
            <span className="meta">대상: {p.target}</span>
          </div>
        </li>
      ))}
      {!programs.length && waiting.map((business) => (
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
