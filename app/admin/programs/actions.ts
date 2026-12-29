"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/auth-actions";
import { saveProblem } from "@/app/admin/result";
import { requireAdmin } from "@/lib/admin";
import { programFields, readFields } from "@/lib/admin-fields";
import { listBusinesses } from "@/lib/content";

/** 번호(id)가 있으면 고치고, 없으면 새로 쓴다 */
export async function saveProgram(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { errors, values, row } = readFields(programFields(await listBusinesses()), form);
  if (Object.keys(errors).length) return { errors, values };
  const id = form.get("id");
  const table = supabase.from("programs");
  const { data, error } = await (id ? table.update(row).eq("id", Number(id)) : table.insert(row)).select("id");
  const problem = saveProblem("프로그램", error, data);
  if (problem) return { ...problem, values };
  revalidatePath("/", "layout");
  redirect("/admin/programs?done=saved");
}

export async function deleteProgram(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("programs").delete().eq("id", Number(form.get("id"))).select("id");
  if (error || !data.length) return { message: "지우지 못했어요. 이미 지워졌는지 목록을 다시 열어 확인해 주세요." };
  revalidatePath("/", "layout");
  redirect("/admin/programs?done=deleted");
}
