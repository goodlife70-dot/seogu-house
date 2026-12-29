"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getMe } from "@/lib/supabase/server";
import { toBoard, type Board } from "@/lib/site";
import type { FormState } from "@/app/auth-actions";

function read(form: FormData, board: Board) {
  const title = String(form.get("title") ?? "").trim();
  // 브라우저는 줄바꿈을 두 글자(\r\n)로 보내므로 하나로 맞춘다
  const body = String(form.get("body") ?? "").replace(/\r\n?/g, "\n").trim();
  const share_status = form.get("share_status") === "done" ? "done" : "open";
  const values = { title, body, share_status };
  const errors: Record<string, string> = {};
  if (board === "market") {
    if (!title) errors.title = "제목을 적어 주세요.";
    else if ([...title].length > 60) errors.title = "제목은 60자까지 쓸 수 있어요.";
    if (!body) errors.body = "내용을 적어 주세요.";
    else if ([...body].length > 2000) errors.body = "내용은 2000자까지 쓸 수 있어요.";
    return { errors, values, row: { title, body, share_status } };
  }
  if (!body) errors.body = "인사말을 적어 주세요.";
  else if ([...body].length > 100 || body.includes("\n")) errors.body = "한 줄, 100자까지 쓸 수 있어요.";
  return { errors, values, row: { title: null, body, share_status: null } };
}

export async function createPost(_: FormState, form: FormData): Promise<FormState> {
  const board = toBoard(form.get("board"));
  const me = await getMe();
  if (!me) redirect(`/login?next=${encodeURIComponent(`/community/new?board=${board}`)}`);
  const { errors, values, row } = read(form, board);
  if (Object.keys(errors).length) return { errors, values };
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").insert({ board, ...row }).select("id").single();
  if (error) {
    console.error("글 저장 실패", error.code, error.message);
    return { message: me.status === "approved" ? "글을 올리지 못했어요. 잠시 뒤 다시 눌러 주세요." : "지금은 글을 쓸 수 없는 상태예요. 전화로 문의해 주세요.", values };
  }
  revalidatePath("/", "layout");
  redirect(`/community/${data.id}`);
}

export async function updatePost(_: FormState, form: FormData): Promise<FormState> {
  const id = Number(form.get("id"));
  const { errors, values, row } = read(form, toBoard(form.get("board")));
  if (Object.keys(errors).length) return { errors, values };
  const supabase = await createClient();
  // 남의 글이면 데이터베이스 규칙이 막아 바뀐 글이 0건이 된다
  const { data, error } = await supabase.from("posts").update(row).eq("id", id).select("id");
  if (error) {
    console.error("글 수정 실패", error.code, error.message);
    return { message: "고치지 못했어요. 잠시 뒤 다시 눌러 주세요.", values };
  }
  if (!data.length) return { message: "이 글은 쓴 분만 고칠 수 있어요.", values };
  revalidatePath("/", "layout");
  redirect(`/community/${id}`);
}

export async function deletePost(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").delete().eq("id", Number(form.get("id"))).select("board");
  if (error || !data.length) return { message: "이 글을 지우지 못했어요. 쓴 분과 운영자만 지울 수 있어요." };
  revalidatePath("/", "layout");
  redirect(`/community?board=${toBoard(data[0].board)}&deleted=1`);
}
