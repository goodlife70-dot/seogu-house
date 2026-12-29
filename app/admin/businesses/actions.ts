"use server";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/app/auth-actions";
import { saveProblem } from "@/app/admin/result";
import { requireAdmin } from "@/lib/admin";
import { businessFields, readFields } from "@/lib/admin-fields";

export async function saveBusiness(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { errors, values, row } = readFields(businessFields, form);
  if (Object.keys(errors).length) return { errors, values };
  const { data, error } = await supabase.from("businesses").update(row).eq("id", String(form.get("id"))).select("id");
  const problem = saveProblem("사업 소개", error, data);
  if (problem) return { ...problem, values };
  revalidatePath("/", "layout");
  return { notice: "저장했어요.", values };
}
