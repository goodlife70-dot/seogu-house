export const site = {
  name: "서구민중의집",
  address: "인천시 서해구 석남로66, 1층",
  phone: "032-573-2341",
  bank: "신한",
  account: "100-029-345729",
  accountHolder: "서구민중의집",
};
export const mapUrl = `https://map.kakao.com/?q=${encodeURIComponent("인천 서해구 석남로 66")}`;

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
