import type { Notice } from "@/lib/content";
import { isNew } from "@/lib/posts";
import { noticeCategories } from "@/lib/site";

export function NoticeBadges({ notice }: { notice: Notice }) {
  return (
    <span className="badges">
      {notice.pinned && <span className="badge new">중요 공지</span>}
      <span className="badge">{noticeCategories[notice.category]}</span>
      {isNew(notice.created_at) && <span className="badge orange">새 글</span>}
    </span>
  );
}
