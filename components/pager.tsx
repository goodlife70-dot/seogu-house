import Link from "next/link";

export const toPage = (v?: string) => Math.min(Math.max(Math.trunc(Number(v)) || 1, 1), 10000);

/** base는 "/notices?"처럼 page= 를 바로 붙일 수 있는 주소 */
export function Pager({ page, hasNext, base, newer = "새 글 쪽으로", older = "지난 글 보기" }: { page: number; hasNext: boolean; base: string; newer?: string; older?: string }) {
  if (page === 1 && !hasNext) return null;
  return (
    <nav className="pager" aria-label="쪽 이동">
      {page > 1 ? <Link className="btn secondary" href={`${base}page=${page - 1}`}>{newer}</Link> : <span />}
      {hasNext && <Link className="btn secondary" href={`${base}page=${page + 1}`}>{older}</Link>}
    </nav>
  );
}
