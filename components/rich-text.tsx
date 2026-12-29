import type { ReactNode } from "react";

/** 관리자가 쓴 긴 글. "# "로 시작하는 줄은 작은 제목, 빈 줄은 문단 나눔, 전화번호와 주소(https)는 링크가 된다. HTML은 글자 그대로 보인다. */
export function RichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let lines: string[] = [];
  const flush = () => {
    if (lines.length) out.push(<p key={out.length} className="lines">{linkify(lines.join("\n"))}</p>);
    lines = [];
  };
  for (const line of text.split("\n")) {
    const heading = line.match(/^#+\s*(.+)$/);
    if (heading) { flush(); out.push(<h3 key={out.length}>{heading[1]}</h3>); }
    else if (line.trim()) lines.push(line);
    else flush();
  }
  flush();
  return <div className="rich">{out}</div>;
}

function linkify(text: string): ReactNode[] {
  return text.split(/(https?:\/\/[^\s<>"']+[^\s<>"'.,)]|0\d{1,2}-\d{3,4}-\d{4})/).map((part, i) =>
    i % 2 === 0 ? part
    : part.startsWith("http") ? <a key={i} href={part} target="_blank" rel="noreferrer">{part}</a>
    : <a key={i} href={`tel:${part}`}>{part}</a>);
}
