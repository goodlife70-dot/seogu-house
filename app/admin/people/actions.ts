"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/auth-actions";
import { requireAdmin } from "@/lib/admin";

export async function setMemberStatus(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const status = form.get("status") === "suspended" ? "suspended" : "approved";
  const { data, error } = await supabase.from("members").update({ status }).eq("id", String(form.get("id"))).select("id");
  if (error || !data.length) return { message: "바꾸지 못했어요. 화면을 다시 열어 주세요." };
  revalidatePath("/admin/people");
  return {};
}

/** 글 내용은 관리자도 고칠 수 없고 숨김 표시만 바꾼다 */
export async function setPostHidden(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.rpc("set_post_hidden", { post_id: Number(form.get("id")), hide: form.get("hide") === "1" });
  if (error || !data) return { message: "바꾸지 못했어요. 화면을 다시 열어 주세요." };
  revalidatePath("/", "layout");
  return {};
}

export async function deleteMemberPost(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("posts").delete().eq("id", Number(form.get("id"))).select("id");
  if (error || !data.length) return { message: "지우지 못했어요. 이미 지워졌는지 목록을 다시 열어 확인해 주세요." };
  revalidatePath("/", "layout");
  redirect("/admin/people?tab=posts&done=deleted");
}
