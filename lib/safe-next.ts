/** 로그인 뒤 돌아갈 주소. 우리 사이트 안의 주소만 허용한다. */
export function safeNext(value: unknown): string {
  if (typeof value !== "string" || !/^\/(?![/\\])[^\s\\]*$/.test(value)) return "/community";
  return value;
}
