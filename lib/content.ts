/**
 * 홈에 나오는 중요 공지와 프로그램. 운영자 화면이 생기기 전까지 여기에 직접 적는다.
 * 비워 두면 홈에는 "준비 중"이라는 자리 안내가 나온다. 지어낸 내용은 넣지 않는다.
 */
export type Notice = { title: string; date: string };
export type Program = { business: string; title: string; when: string; target: string };

// 예: { title: "공지 제목", date: "2027년 1월 2일" }
export const mainNotice: Notice | null = null;

// 예: { business: "동네사랑방", title: "프로그램 이름", when: "1월 14일 (목) 오후 2시", target: "누구나" }
export const programs: Program[] = [];

/** 단체소개 글을 단체가 확인하면 true로 바꾼다. 그 전에는 화면에 초안이라고 표시한다. */
export const aboutConfirmed: boolean = false;
