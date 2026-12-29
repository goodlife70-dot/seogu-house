import { RichText } from "@/components/rich-text";
import { Visit } from "@/components/visit";
import { getSite } from "@/lib/content";
export const metadata = { title: "단체소개" };

export default async function About() {
  const site = await getSite();
  const parts = [["인사말", site.about_greeting], ["걸어온 길", site.about_history], ["함께하는 사람들", site.about_people]];
  const waiting = parts.filter(([, text]) => !text).map(([name]) => name);
  return (
    <>
      <section className="about-head"><div><h1>단체소개</h1><p className="about-lead lines">{site.about_lead}</p></div></section>
      <div className="page">
        {parts.map(([name, text]) => text && <section key={name} className="reading"><h2>{name}</h2><RichText text={text} /></section>)}
        {waiting.length > 0 && (
          <section>
            <h2>더 알려 드릴 이야기</h2>
            <div className="empty"><strong>준비 중이에요</strong><p>이곳에 담을 내용: {waiting.join(", ")}</p></div>
          </section>
        )}
        <Visit />
      </div>
    </>
  );
}
