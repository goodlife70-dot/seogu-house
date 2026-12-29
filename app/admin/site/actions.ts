"use server";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/app/auth-actions";
import { saveProblem } from "@/app/admin/result";
import { requireAdmin } from "@/lib/admin";
import { readFields, siteParts } from "@/lib/admin-fields";

export async function saveSite(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const part = String(form.get("part"));
  if (!Object.hasOwn(siteParts, part)) return { message: "저장할 곳을 찾지 못했어요. 화면을 다시 열어 주세요." };
  const { errors, values, row } = readFields(siteParts[part].fields, form);
  if (Object.keys(errors).length) return { errors, values };
  const { data, error } = await supabase.from("site_content").update(row).eq("id", true).select("id");
  const problem = saveProblem("사이트 내용", error, data);
  if (problem) return { ...problem, values };
  revalidatePath("/", "layout");
  return { notice: "저장했어요.", values };
}
