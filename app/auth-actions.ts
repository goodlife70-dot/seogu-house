"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

export type FormState = {
  message?: string;
  notice?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const values = {
    email: text(form, "email"), nickname: text(form, "nickname"),
    name: text(form, "name"), phone: text(form, "phone"),
  };
  const password = String(form.get("password") ?? "");
  const errors: Record<string, string> = {};
  if (!emailOk(values.email)) errors.email = "이메일 주소를 확인해 주세요. 예: hong@example.com";
  if (password.length < 8 || password.length > 72) errors.password = "비밀번호는 8자 이상으로 적어 주세요.";
  else if (password !== String(form.get("password2") ?? "")) errors.password2 = "두 비밀번호가 서로 달라요. 다시 적어 주세요.";
  if (values.nickname.length < 2 || values.nickname.length > 12) errors.nickname = "별명은 2자에서 12자 사이로 적어 주세요.";
  else if (/운영자|관리자/.test(values.nickname)) errors.nickname = "운영자로 보일 수 있는 별명은 쓸 수 없어요.";
  if (!values.name || values.name.length > 30) errors.name = "이름을 적어 주세요.";
  if (values.phone && !/^[0-9-]{9,14}$/.test(values.phone)) errors.phone = "전화번호는 숫자로 적어 주세요. 예: 010-1234-5678";
  if (form.get("over14") !== "on") errors.over14 = "만 14세 이상만 온라인으로 가입할 수 있어요. 만 14세 미만은 전화로 문의해 주세요.";
  if (form.get("agreed") !== "on") errors.agreed = "개인정보 수집에 동의해야 가입할 수 있어요.";
  if (Object.keys(errors).length) return { errors, values };

  const supabase = await createClient();
  const { data: taken } = await supabase.from("profiles").select("id").eq("nickname", values.nickname).maybeSingle();
  if (taken) return { errors: { nickname: "이미 쓰고 있는 별명이에요. 다른 별명을 적어 주세요." }, values };

  const { data, error } = await supabase.auth.signUp({
    email: values.email, password,
    options: { data: { nickname: values.nickname, name: values.name, phone: values.phone, over14: "true", agreed: "true" } },
  });
  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists")
      return { errors: { email: "이미 가입한 이메일이에요. 로그인해 주세요." }, values };
    if (error.code === "email_address_invalid") return { errors: { email: "쓸 수 없는 이메일이에요. 다른 이메일을 적어 주세요." }, values };
    if (error.code === "weak_password") return { errors: { password: "너무 쉬운 비밀번호예요. 더 길게 적어 주세요." }, values };
    console.error("가입 실패", error.code, error.message);
    return { message: "가입하지 못했어요. 잠시 뒤 다시 눌러 주세요. 계속 안 되면 전화로 알려 주세요.", values };
  }
  if (!data.session) return { notice: "확인 메일을 보냈어요. 메일 속 주소를 누른 뒤 로그인해 주세요." };
  revalidatePath("/", "layout");
  redirect("/community?welcome=1");
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email");
  const password = String(form.get("password") ?? "");
  const errors: Record<string, string> = {};
  if (!emailOk(email)) errors.email = "이메일 주소를 적어 주세요.";
  if (!password) errors.password = "비밀번호를 적어 주세요.";
  if (Object.keys(errors).length) return { errors, values: { email } };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const message =
      error.code === "invalid_credentials" ? "이메일이나 비밀번호가 맞지 않아요. 다시 확인해 주세요."
      : error.code === "email_not_confirmed" ? "아직 이메일 확인이 끝나지 않았어요. 받은 메일의 주소를 눌러 주세요."
      : error.status === 429 ? "너무 여러 번 시도했어요. 잠시 뒤 다시 해 주세요."
      : "로그인하지 못했어요. 잠시 뒤 다시 해 주세요.";
    return { message, values: { email } };
  }
  revalidatePath("/", "layout");
  redirect(safeNext(form.get("next")));
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/");
}
