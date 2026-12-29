import Link from "next/link";
import { Coffee, HandHeart, Handshake, HardHat, Languages, Mountain, Palette } from "lucide-react";

const programs = [
  ["동네사랑방", Coffee], ["발달장애꿈꾸는교실", Palette], ["이주민한국어학교", Languages], ["마을통합돌봄", HandHeart],
  ["민중산악회", Mountain], ["지역생활연대", Handshake], ["노동조합과함께", HardHat],
] as const;

export function ProgramCards({ detail, showAll }: { detail?: boolean; showAll?: boolean }) {
  return (
    <ul className={`programs ${detail ? "detail" : ""}`}>
      {programs.map(([name, Icon]) => (
        <li key={name}><span className="icon"><Icon aria-hidden size={28} /></span><strong>{name === "발달장애꿈꾸는교실" ? <>발달장애<wbr />꿈꾸는교실</> : name}</strong>{detail && <span className="meta">소개 글 준비 중</span>}</li>
      ))}
      {showAll && <li className="all"><Link href="/programs">사업 전체 보기</Link></li>}
    </ul>
  );
}
