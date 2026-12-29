# 서구민중의집 웹사이트

1. Node.js 22 이상을 설치하고 이 폴더에서 `npm install`
2. `.env.example`을 `.env.local`로 복사하고 Supabase 주소와 공개용 키를 적기
3. `npm run dev`를 실행하고 http://localhost:3000 열기

자동 시험은 사이트를 켠 상태에서 같은 환경 변수를 두고 `npm test`로 실행합니다.
시험은 가짜 회원을 만들므로, 실제 회원이 생긴 뒤에는 연습용 Supabase에서만 실행합니다.
관리자 시험은 `TEST_DB_URL`에 연습용 데이터베이스 주소가 있을 때만 돌고, 한글 파일 이름 때문에 `LC_ALL=C.UTF-8`이 필요합니다.
