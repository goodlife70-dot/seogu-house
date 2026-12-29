import { Download } from "lucide-react";
import { Soon } from "@/components/posts";
import { listResources } from "@/lib/content";
import { extension, fileSize } from "@/lib/files";
import { formatDate } from "@/lib/posts";
export const metadata = { title: "자료실" };

export default async function Archive() {
  const resources = await listResources();
  if (!resources.length) return <Soon title="자료실">누구나 내려받을 수 있는 자료를 모아 둘게요.</Soon>;
  return (
    <div className="page">
      <h1>자료실</h1>
      <p className="lead">누구나 내려받을 수 있어요.</p>
      <ul className="posts">
        {resources.map((r) => (
          <li key={r.id}><div className="post-card still">
            <strong>{r.title}</strong>
            {r.description && <p className="lines">{r.description}</p>}
            <span className="meta">{extension(r.file_name).toUpperCase()} · {fileSize(r.file_size)} · {formatDate(r.created_at)}</span>
            <a className="btn secondary" href={r.url} aria-label={`${r.title} 내려받기`}><Download aria-hidden size={20} />내려받기</a>
          </div></li>
        ))}
      </ul>
    </div>
  );
}
