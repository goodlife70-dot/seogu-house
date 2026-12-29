# 데이터와 권한 규칙

적용한 내용은 `supabase/migrations/`에 있습니다.

## 표
**profiles** (다른 사람에게 보여도 되는 정보)
- id(회원), nickname(별명)

**members** (본인과 운영자만 보는 정보)
- id, name(이름), phone(연락처), status(대기·승인·정지), role(회원·운영자), agreed_at(동의한 때), created_at

**posts** (게시글)
- id, board(나눔장터·오늘다녀가신분), title, body, share_status(나눔중·완료), author_id, hidden, created_at, updated_at
- 오늘다녀가신분은 한 줄 글이라 제목 없이 body만 씁니다.

**site_content** (줄 하나뿐)
- 홈 인사말, 단체소개 글, 주소, 전화, 운영시간, 후원 계좌, 개인정보 처리방침. 빈 글은 화면에 "준비 중"으로 나옵니다.

**businesses** (7개 사업)
- id(주소에 쓰는 이름), name, summary(한 줄 소개), body(자세한 소개). 이름과 순서는 화면에서 고칠 수 없습니다.

**notices** (알립니다): category(공지·행사·소식), title, body, pinned(중요 공지)

**programs**: business_id, title, schedule, place, target. 최근 3개가 홈에 나옵니다. 모집중·마감 표시는 두지 않습니다.

**resources** (자료실 목록): title, description, file_path, file_name, file_size. 파일은 저장소의 `archive` 버킷(공개, 20MB까지)에 있습니다.

비밀번호는 Supabase Auth가 암호화해 보관하고 우리 표에는 저장하지 않습니다.

## 누가 무엇을 할 수 있나
| 행동 | 비회원 | 회원(승인) | 글쓴이 | 운영자 |
|---|---|---|---|---|
| 글 읽기 | O | O | O | O |
| 글쓰기 | X | O | - | O |
| 글 수정 | X | X | O | X (자기 글만) |
| 글 삭제 | X | X | O | O |
| 이름·연락처 보기 | X | 본인 것만 | - | O |
| 글 숨기기 | X | X | X | O |
| 회원 정지와 해제 | X | X | X | O (자기 자신은 X) |
| 관리자 지정 | X | X | X | X (Supabase 관리 화면에서만) |
| 사이트 내용, 사업, 공지, 프로그램, 자료 고치기 | X | X | - | O |

대기 또는 정지 상태인 회원은 읽기만 합니다.
가입하면 상태는 바로 "승인"입니다. 승인제로 바꾸려면 `members.status`의 기본값을 `pending`으로 바꿉니다.
정지와 숨김은 관리자 화면(`/admin`)에서 합니다. 관리자 지정은 사고를 막기 위해 Supabase 관리 화면에서만 합니다.

## 만들 때 지킬 것
- 모든 표에 RLS를 켭니다. 규칙이 없으면 접근할 수 없는 상태가 기본입니다.
- 수정 규칙은 `using`과 `with check` 양쪽에서 `author_id = auth.uid()`를 확인합니다. 글쓴이를 남으로 바꾸는 것도 막습니다.
- 회원은 자기 status와 role을 바꿀 수 없습니다. 가입할 때 보낸 값으로 정하지도 않습니다.
- 필수 항목과 글자 수는 화면과 데이터베이스 양쪽에서 확인합니다.
- 서버에서 로그인 여부는 `getClaims()`로 확인하고, `getSession()`의 값은 권한 판단에 쓰지 않습니다.
- 사이트에는 공개용 키(publishable key)만 씁니다.
