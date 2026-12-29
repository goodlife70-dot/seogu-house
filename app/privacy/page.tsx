import { RichText } from "@/components/rich-text";
import { getSite } from "@/lib/content";
export const metadata = { title: "개인정보 처리방침" };
export default async function Privacy() {
  return <div className="page narrow"><h1>개인정보 처리방침</h1><RichText text={(await getSite()).privacy} /></div>;
}
