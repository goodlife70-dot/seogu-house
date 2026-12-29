import { notFound, redirect } from "next/navigation";
import { createClient, getMe } from "./supabase/server";

/** 관리자 화면과 저장 기능의 첫 줄에서 부른다. 데이터베이스 규칙(RLS)도 같은 것을 다시 확인한다. */
export async function requireAdmin() {
  const me = await getMe();
  if (!me) redirect("/login?next=/admin");
  if (!me.isAdmin) notFound();
  return { me, supabase: await createClient() };
}
