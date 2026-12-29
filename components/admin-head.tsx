import Link from "next/link";

const messages: Record<string, string> = { saved: "저장했어요. 사이트에 바로 보여요.", deleted: "지웠어요." };
/** 관리자 화면의 제목 줄. done은 저장이나 삭제 뒤에 붙는 주소 값이다. */
export function AdminHead({ title, lead, back = "/admin", backLabel = "관리자", done }: { title: string; lead?: string; back?: string; backLabel?: string; done?: string }) {
  return (
    <>
      <Link className="back" href={back}>← {backLabel}</Link>
      <h1>{title}</h1>
      {lead && <p className="lead">{lead}</p>}
      {done && messages[done] && <p className="notice" role="status">{messages[done]}</p>}
    </>
  );
}
