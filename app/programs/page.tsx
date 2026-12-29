import { CallCard } from "@/components/call-card";
import { ProgramCards } from "@/components/programs";
export const metadata = { title: "사업안내" };
export default function Programs() {
  return (
    <div className="page">
      <h1>사업안내</h1>
      <p className="lead">서구민중의집이 이웃과 함께하는 일곱 가지 일이에요.</p>
      <ProgramCards detail />
      <CallCard />
    </div>
  );
}
