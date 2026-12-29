import { CopyAccount } from "@/components/controls";
import { site } from "@/lib/site";
export const metadata = { title: "후원 안내" };
export default function Donate() {
  return (
    <div className="page narrow">
      <h1>후원 안내</h1>
      <p className="lead">보내 주시는 마음으로 동네의 문을 열어 둡니다.</p>
      <div className="account-card"><span>{site.bank}은행</span><strong>{site.account}</strong><span>예금주 {site.accountHolder}</span></div>
      <CopyAccount value={site.account} />
      <p>이 사이트에서는 결제하지 않아요. 후원에 대해 궁금하시면 <a href={`tel:${site.phone}`}>{site.phone}</a>으로 전화해 주세요.</p>
    </div>
  );
}
