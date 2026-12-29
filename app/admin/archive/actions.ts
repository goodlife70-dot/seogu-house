"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/auth-actions";
import { saveProblem } from "@/app/admin/result";
import { requireAdmin } from "@/lib/admin";
import { readFields, resourceFields } from "@/lib/admin-fields";
import { extension, fileError, fileTypes } from "@/lib/files";

/** 파일을 보낼 일회용 주소를 만든다. 저장 이름은 임의로 짓고 원래 이름은 따로 기록한다. */
export async function prepareUpload(name: string, size: number): Promise<{ url: string; path: string; type: string } | { message: string }> {
  const { supabase } = await requireAdmin();
  const problem = fileError(name, size);
  if (problem) return { message: problem };
  const ext = extension(name);
  const path = `${randomUUID()}.${ext}`;
  const { data, error } = await supabase.storage.from("archive").createSignedUploadUrl(path);
  if (error) { console.error("올릴 주소를 만들지 못함", error.message); return { message: "지금은 파일을 올릴 수 없어요. 잠시 뒤 다시 해 주세요." }; }
  return { url: data.signedUrl, path, type: fileTypes[ext] };
}

export async function saveResource(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { errors, values, row } = readFields(resourceFields, form);
  if (Object.keys(errors).length) return { errors, values };
  const file_path = String(form.get("file_path") ?? "");
  const files = supabase.storage.from("archive");
  // 용량은 보낸 값을 믿지 않고 저장된 파일에서 읽는다
  const { data: info } = await files.info(file_path);
  if (!info?.size) return { message: "올린 파일을 찾지 못했어요. 파일을 다시 골라 주세요.", values };
  const file_name = String(form.get("file_name") ?? "").slice(-200) || file_path;
  const { data, error } = await supabase.from("resources").insert({ ...row, file_path, file_name, file_size: info.size }).select("id");
  const problem = saveProblem("자료", error, data);
  if (problem) { await files.remove([file_path]); return { ...problem, values }; }
  revalidatePath("/", "layout");
  redirect("/admin/archive?done=saved");
}

/** 파일을 먼저 지운다. 목록만 지워져 파일이 공개된 채 남는 일을 막는다. */
export async function deleteResource(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const failed = { message: "지우지 못했어요. 잠시 뒤 다시 눌러 주세요." };
  const id = Number(form.get("id"));
  const { data: found } = await supabase.from("resources").select("file_path").eq("id", id).maybeSingle();
  if (!found) return { message: "이미 지워진 자료예요. 목록을 다시 열어 주세요." };
  const { error: fileProblem } = await supabase.storage.from("archive").remove([found.file_path]);
  if (fileProblem) { console.error("파일 삭제 실패", fileProblem.message); return failed; }
  const { data, error } = await supabase.from("resources").delete().eq("id", id).select("id");
  if (error || !data.length) return failed;
  revalidatePath("/", "layout");
  redirect("/admin/archive?done=deleted");
}
