import { redirect } from "next/navigation";
import { LoginForm } from "@/components/form";
import { safeNext } from "@/lib/safe-next";
import { getMe } from "@/lib/supabase/server";
export const metadata = { title: "로그인" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getMe()) redirect(safeNext(next));
  return <div className="page narrow"><h1>로그인</h1><p className="lead">{next?.startsWith("/admin") ? "관리자 계정으로 로그인해 주세요." : next ? "글을 쓰려면 먼저 로그인해 주세요." : "다시 만나 반가워요."}</p><LoginForm next={safeNext(next)} /></div>;
}
