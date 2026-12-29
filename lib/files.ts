/** 자료실에 올릴 수 있는 파일. 형식을 바꾸면 마이그레이션의 archive 버킷 설정도 함께 바꾼다. */
export const fileTypes: Record<string, string> = {
  pdf: "application/pdf", hwp: "application/x-hwp", hwpx: "application/hwp+zip", zip: "application/zip",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
};
export const MAX_FILE_SIZE = 20 * 1024 * 1024;
export const extension = (name: string) => name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "";

export function fileError(name: string, size: number): string | null {
  if (!Object.hasOwn(fileTypes, extension(name))) return "이 형식은 올릴 수 없어요. PDF, 한글, 워드, 엑셀, 파워포인트, 사진, ZIP 파일을 골라 주세요.";
  if (size > MAX_FILE_SIZE) return "파일이 너무 커요. 20MB까지 올릴 수 있어요.";
  if (size === 0) return "빈 파일이에요. 다른 파일을 골라 주세요.";
  return null;
}
export const fileSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)}MB` : `${Math.max(1, Math.round(bytes / 1024))}KB`;
