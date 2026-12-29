import { Phone } from "lucide-react";
import { getSite } from "@/lib/content";

export async function CallCard() {
  const { phone } = await getSite();
  return (
    <section className="visit"><div><h2>궁금한 점이 있으세요?</h2><p>전화로 안내해 드릴게요.</p></div>
      <a className="btn primary" href={`tel:${phone}`}><Phone aria-hidden size={20} />전화하기</a></section>
  );
}
