import Link from "next/link";
import { CalendarDays, FileText, FolderDown, HeartHandshake, Megaphone, Users } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
export const metadata = { title: "관리자" };

const menus = [
  { href: "/admin/site", icon: FileText, label: "사이트 내용", hint: "홈 인사말, 단체소개, 연락처, 후원 계좌" },
  { href: "/admin/businesses", icon: HeartHandshake, label: "사업 소개", hint: "7개 사업의 소개 글" },
  { href: "/admin/notices", icon: Megaphone, label: "알립니다", hint: "공지, 행사, 소식 쓰기" },
  { href: "/admin/programs", icon: CalendarDays, label: "프로그램", hint: "홈에 보이는 프로그램" },
  { href: "/admin/archive", icon: FolderDown, label: "자료실", hint: "내려받을 파일 올리기" },
  { href: "/admin/people", icon: Users, label: "회원과 글", hint: "글쓰기 정지, 글 숨기기" },
];
export default async function Admin() {
  const { me } = await requireAdmin();
  return (
    <div className="page">
      <h1>관리자</h1>
      <p className="lead">{me.nickname} 님, 무엇을 고칠까요?</p>
      <ul className="posts">
        {menus.map(({ href, icon: Icon, label, hint }) => (
          <li key={href}><Link href={href} className="post-card admin-card"><Icon aria-hidden size={28} /><strong>{label}</strong><span className="meta">{hint}</span></Link></li>
        ))}
      </ul>
    </div>
  );
}
