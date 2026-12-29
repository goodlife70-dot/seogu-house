import { Phone } from "lucide-react";
import { ProgramCards } from "@/components/programs";
import { site } from "@/lib/site";
export const metadata = { title: "사업안내" };
export default function Programs() {
  return (
    <div className="page">
      <h1>사업안내</h1>
      <p className="lead">서구민중의집이 이웃과 함께하는 일곱 가지 일이에요.</p>
      <ProgramCards detail />
      <section className="visit"><div><h2>궁금한 점이 있으세요?</h2><p>자세한 소개를 준비하고 있어요. 먼저 전화로 안내해 드릴게요.</p></div>
        <a className="btn primary" href={`tel:${site.phone}`}><Phone aria-hidden size={20} />전화하기</a></section>
    </div>
  );
}
