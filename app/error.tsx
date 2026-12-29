"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="page narrow"><h1>화면을 불러오지 못했어요</h1><p className="lead">잠시 뒤 다시 눌러 주세요. 계속 안 되면 전화로 알려 주세요.</p><button className="btn primary" onClick={reset}>다시 불러오기</button></div>;
}
