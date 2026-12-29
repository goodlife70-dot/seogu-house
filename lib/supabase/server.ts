import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";

export async function createClient() {
  const store = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll(list) {
          try {
            list.forEach(({ name, value, options }) => store.set(name, value, options));
          } catch {
            // 화면을 그리는 중에는 쿠키를 쓸 수 없다. proxy.ts가 대신 갱신한다.
          }
        },
      },
    },
  );
}

export type Me = { id: string; nickname: string; status: string; isAdmin: boolean };

/** 로그인한 회원. 토큰의 서명을 확인한 값만 쓴다. */
export const getMe = cache(async (): Promise<Me | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return null;
  const [{ data: profile }, { data: member }] = await Promise.all([
    supabase.from("profiles").select("nickname").eq("id", id).maybeSingle(),
    supabase.from("members").select("status, role").eq("id", id).maybeSingle(),
  ]);
  if (!profile || !member) return null;
  return { id, nickname: profile.nickname, status: member.status, isAdmin: member.role === "admin" && member.status === "approved" };
});
