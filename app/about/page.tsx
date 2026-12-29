import { Visit } from "@/components/visit";
export const metadata = { title: "단체소개" };

export default function About() {
  return (
    <>
      <section className="about-head"><div><h1>단체소개</h1><p className="about-lead">민중의 집은 주민-노동자가 생활연대의 주체가 되는 공동체 공간입니다.</p></div></section>
      <div className="page">
        <section>
          <h2>더 알려 드릴 이야기</h2>
          <div className="empty"><strong>준비 중이에요</strong><p>걸어온 길, 인사말, 함께하는 사람들을 이곳에 담을게요.</p></div>
        </section>
        <Visit />
      </div>
    </>
  );
}
