import { redirect } from "next/navigation";
import { SignupForm } from "@/components/form";
import { getMe } from "@/lib/supabase/server";
export const metadata = { title: "회원가입" };
export default async function Page() {
  if (await getMe()) redirect("/community");
  return <div className="page narrow"><h1>회원가입</h1><p className="lead">가입하면 바로 글을 쓸 수 있어요.</p><SignupForm /></div>;
}
