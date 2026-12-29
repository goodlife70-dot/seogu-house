import type { SiteContent } from "./content";
import { noticeCategories } from "./site";

/** 관리자 화면의 입력칸. 화면과 저장할 때의 확인이 같은 정의를 쓴다. 길이 제한은 데이터베이스와 같게 맞춘다. */
export type AdminField = {
  name: string; label: string; hint?: string; max?: number; required?: boolean;
  kind?: "line" | "short" | "long" | "check" | "choice"; // short: 짧은 여러 줄, long: 긴 글
  options?: { value: string; label: string }[];
  pattern?: keyof typeof patterns;
};
const patterns = {
  phone: { test: /^[0-9-]{9,14}$/, message: "전화번호는 숫자와 -로 적어 주세요. 예: 032-123-4567" },
  account: { test: /^[0-9-]{8,30}$/, message: "계좌번호는 숫자와 -로 적어 주세요." },
};
const longHint = "빈 줄을 넣으면 문단이 나뉘어요. 줄 맨 앞에 # 를 붙이면 작은 제목이 돼요.";
const emptyHint = "비워 두면 \"준비 중\"으로 보여요.";
type SiteField = AdminField & { name: keyof SiteContent };

export const siteParts: Record<string, { label: string; view: string; fields: SiteField[] }> = {
  home: { label: "홈", view: "/", fields: [
    { name: "hero_title", label: "큰 인사말", hint: "홈 맨 위의 큰 글씨예요. 줄을 바꾸면 그대로 나뉘어요.", kind: "short", max: 40, required: true },
    { name: "hero_text", label: "인사말 아래 한 줄", max: 100, required: true },
    { name: "who_text", label: "어떤 곳인지 알리는 글", hint: "홈 아래쪽 \"어떤 곳인가요?\"에 보여요.", kind: "short", max: 200, required: true },
  ] },
  about: { label: "단체소개", view: "/about", fields: [
    { name: "about_lead", label: "소개 문장", kind: "short", max: 200, required: true },
    { name: "about_greeting", label: "인사말", hint: `${emptyHint} ${longHint}`, kind: "long", max: 5000 },
    { name: "about_history", label: "걸어온 길", hint: `${emptyHint} ${longHint}`, kind: "long", max: 5000 },
    { name: "about_people", label: "함께하는 사람들", hint: `${emptyHint} 이름을 적을 때는 그분께 먼저 여쭤 주세요.`, kind: "long", max: 5000 },
  ] },
  contact: { label: "연락처와 후원", view: "/donate", fields: [
    { name: "address", label: "주소", max: 100, required: true },
    { name: "phone", label: "전화번호", max: 14, required: true, pattern: "phone" },
    { name: "hours", label: "운영시간", hint: "비워 두면 전화로 확인해 달라고 안내해요.", kind: "short", max: 200 },
    { name: "donate_text", label: "후원 안내 글", kind: "short", max: 200, required: true },
    { name: "bank", label: "은행", max: 20, required: true },
    { name: "account", label: "계좌번호", hint: "저장하기 전에 한 번 더 확인해 주세요.", max: 30, required: true, pattern: "account" },
    { name: "account_holder", label: "예금주", max: 30, required: true },
  ] },
  privacy: { label: "개인정보", view: "/privacy", fields: [
    { name: "privacy", label: "개인정보 처리방침", hint: longHint, kind: "long", max: 10000, required: true },
  ] },
};

export const businessFields: AdminField[] = [
  { name: "summary", label: "한 줄 소개", hint: `사업 카드에 보여요. ${emptyHint}`, max: 60 },
  { name: "body", label: "자세한 소개", hint: `${emptyHint} ${longHint}`, kind: "long", max: 5000 },
];
export const noticeFields: AdminField[] = [
  { name: "category", label: "분류", kind: "choice", options: Object.entries(noticeCategories).map(([value, label]) => ({ value, label })) },
  { name: "title", label: "제목", max: 80, required: true },
  { name: "body", label: "내용", hint: longHint, kind: "long", max: 5000, required: true },
  { name: "pinned", label: "중요 공지로 올리기 (홈과 목록 맨 위에 보여요)", kind: "check" },
];
export const programFields = (businesses: { id: string; name: string }[]): AdminField[] => [
  { name: "business_id", label: "어느 사업인가요?", kind: "choice", options: businesses.map((b) => ({ value: b.id, label: b.name })) },
  { name: "title", label: "프로그램 이름", max: 60, required: true },
  { name: "schedule", label: "날짜와 시간", hint: "예: 1월 14일 (목) 오후 2시, 매주 화요일 오전 10시", max: 60, required: true },
  { name: "place", label: "장소", max: 60 },
  { name: "target", label: "대상", hint: "예: 누구나, 초등학생", max: 60, required: true },
];
export const resourceFields: AdminField[] = [
  { name: "title", label: "자료 이름", max: 80, required: true },
  { name: "description", label: "설명", kind: "short", max: 300 },
];

/** 보낸 값을 정의대로 확인한다. errors가 비어 있으면 row를 그대로 저장할 수 있다. */
export function readFields(fields: AdminField[], form: FormData) {
  const errors: Record<string, string> = {}, values: Record<string, string> = {};
  const row: Record<string, any> = {}; // 표마다 칸이 달라 형식을 넓게 둔다. 값은 아래에서 확인한다
  for (const f of fields) {
    // 브라우저는 줄바꿈을 두 글자(\r\n)로 보내므로 하나로 맞춘다
    let value = String(form.get(f.name) ?? "").replace(/\r\n?/g, "\n").trim();
    if (f.kind === "check") { values[f.name] = value; row[f.name] = value === "on"; continue; }
    if (!f.kind || f.kind === "line") value = value.replace(/\n/g, " ");
    values[f.name] = value;
    row[f.name] = value;
    if (f.kind === "choice") { if (!f.options?.some((o) => o.value === value)) errors[f.name] = "하나를 골라 주세요."; }
    else if (f.required && !value) errors[f.name] = "빈칸이에요. 내용을 적어 주세요.";
    else if (f.max && [...value].length > f.max) errors[f.name] = `${f.max}자까지 쓸 수 있어요. 지금은 ${[...value].length}자예요.`;
    else if (f.pattern && value && !patterns[f.pattern].test.test(value)) errors[f.name] = patterns[f.pattern].message;
  }
  return { errors, values, row };
}
