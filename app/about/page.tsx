import { Coffee, HandHeart, Handshake } from "lucide-react";
import { Visit } from "@/components/visit";
import { aboutConfirmed } from "@/lib/content";
export const metadata = { title: "단체소개" };

const ways = [
  [Coffee, "편하게 만나요", "공간과 프로그램으로 이웃이 관계를 맺고 이어 가도록 돕습니다."],
  [Handshake, "주민이 직접 만들어요", "세 사람 이상이 원하는 활동이 있으면 공간과 기획을 돕습니다."],
  [HandHeart, "서로 나눠요", "물건도 솜씨도 나누며, 누구나 같은 자리에서 만납니다."],
] as const;
const history = [
  ["2013년 4월", "문을 열었어요", "건지로249번길 1층에서 ‘우리동네 사랑방’과 함께 시작했습니다."],
  ["2015년", "석남로75, 2층으로 옮겼어요", "책장과 의자, 책상을 손수 만들어 새 공간을 꾸몄습니다."],
  ["지금", "석남로66, 1층에서 만나요", "일곱 가지 사업으로 이웃과 함께하고 있습니다."],
] as const;

export default function About() {
  return (
    <>
      <section className="about-head"><div><h1>단체소개</h1><p>서구민중의집은 이웃이 만나고 나누는 우리 동네 사랑방입니다.</p></div></section>
      <div className="page">
        {!aboutConfirmed && <p className="notice">이 소개 글은 2022년 5월 인천in 기사를 바탕으로 쓴 초안이에요. 사실이 맞는지 확인하고 있어요.</p>}
        <section>
          <h2>왜 모였나요?</h2>
          <p className="why">혼자 사는 사람이 늘고, 도시에서 이웃과 가까워지기는 점점 어려워졌습니다. 그래서 누구나 들를 수 있는 공간을 열고, 함께 배우고 돌보며 이웃이 되는 길을 만들고 있습니다.</p>
        </section>
        <section>
          <h2>이렇게 함께해요</h2>
          <ul className="ways">{ways.map(([Icon, title, text]) => <li key={title}><Icon aria-hidden size={28} /><strong>{title}</strong><p>{text}</p></li>)}</ul>
        </section>
        <section>
          <h2>걸어온 길</h2>
          <ol className="timeline">{history.map(([when, title, text]) => <li key={when}><b>{when}</b><div><strong>{title}</strong><p>{text}</p></div></li>)}</ol>
        </section>
        <section>
          <h2>인사말과 함께하는 사람들</h2>
          <div className="empty"><strong>준비 중이에요</strong><p>인사말과 운영하는 분들 소개를 이곳에 담을게요.</p></div>
        </section>
        <Visit />
      </div>
    </>
  );
}
