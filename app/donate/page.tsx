import { CopyAccount } from "@/components/controls";
import { getSite } from "@/lib/content";
export const metadata = { title: "후원 안내" };
export default async function Donate() {
  const site = await getSite();
  return (
    <div className="page narrow">
      <h1>후원 안내</h1>
      <p className="lead lines">{site.donate_text}</p>
      <div className="account-card"><span>{site.bank}</span><strong>{site.account}</strong><span>예금주 {site.account_holder}</span></div>
      <CopyAccount value={site.account} />
      <p>이 사이트에서는 결제하지 않아요. 후원에 대해 궁금하시면 <a href={`tel:${site.phone}`}>{site.phone}</a>으로 전화해 주세요.</p>
    </div>
  );
}
