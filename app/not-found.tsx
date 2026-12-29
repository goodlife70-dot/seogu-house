import Link from "next/link";
export default function NotFound() {
  return <div className="page narrow"><h1>찾는 화면이 없어요</h1><p className="lead">글이 지워졌거나 주소가 바뀌었을 수 있어요.</p><Link className="btn primary" href="/">홈으로 가기</Link></div>;
}
