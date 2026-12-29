import type { FormState } from "@/app/auth-actions";

/** 저장 결과를 쉬운 안내로 바꾼다. 문제가 없으면 null. 권한이 없으면 바뀐 줄이 0건이 된다. */
export function saveProblem(what: string, error: { code?: string; message: string } | null, rows: unknown[] | null): FormState | null {
  if (error) {
    console.error(`${what} 저장 실패`, error.code, error.message);
    return { message: "저장하지 못했어요. 잠시 뒤 다시 눌러 주세요." };
  }
  if (!rows?.length) return { message: "바뀐 내용이 없어요. 이미 지워졌거나 관리자 권한이 없는지 확인해 주세요." };
  return null;
}
