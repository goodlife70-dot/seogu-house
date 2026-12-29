/** 사이트 이름. 주소, 전화, 계좌처럼 관리자가 고치는 값은 lib/content.ts가 데이터베이스에서 읽는다. */
export const siteName = "서구민중의집";

export const nav = [
  { href: "/", label: "홈" },
  { href: "/about", label: "단체소개" },
  { href: "/notices", label: "알립니다" },
  { href: "/programs", label: "사업안내" },
  { href: "/community", label: "회원마당" },
  { href: "/archive", label: "자료실" },
] as const;
/** 휴대전화 아래 탭은 자리가 좁아 다섯 개만 둔다. 단체소개는 [메뉴]와 홈에서 들어간다. */
export const tabs = nav.filter((n) => n.href !== "/about");

export const boards = {
  market: { label: "나눔장터", intro: "안 쓰는 물건을 이웃과 나누고 바꿔요." },
  visit: { label: "오늘다녀가신분", intro: "다녀가신 인사를 한 줄로 남겨 주세요." },
} as const;
export type Board = keyof typeof boards;
export const toBoard = (v: unknown): Board => (v === "visit" ? "visit" : "market");

export const noticeCategories = { notice: "공지", event: "행사", news: "소식" } as const;
export type NoticeCategory = keyof typeof noticeCategories;
