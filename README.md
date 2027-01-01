# 모임 (moim.aroundtool.com)

동네 사람들과 여행, 커피, 책 이야기를 가볍게 나누는 술 없는 모임. 어라운드툴과 회원, 약관, 정지, 탈퇴가 모두 따로다.

- `web/` 화면 원본: template.html(모양), app.js(동작), legal/(약관). `python3 web/build.py` → `dist/`
- `server/` 모임 전용 서버(moim-api). 어라운드툴 서버와 따로 배포한다
- `server/sql/moim.sql` 모임 표와 함수. Supabase SQL Editor 에서 한 번 실행
- `test/server.mjs` 서버 시험, `test/ui.py` 처음부터 끝까지 눌러 보는 시험(가짜 자료)

- 회원 보기(`POST /members`)는 운영자만. 표를 바로 읽어서 SQL 을 새로 돌리지 않는다. 시험은 `test/rest.mjs` 가 흉내 낸다

## 서버 두 곳
- 화면이 부르는 서버는 Supabase Edge Function(`server/edge/`)이다. Cloudflare 는 한국 요청이 미국을 거쳐 느렸다(2026-12-30)
- Supabase 쪽은 쉬다 깰 때 1초쯤 걸려서, 읽기는 화면이 두 곳에 함께 물어 먼저 온 답을 쓴다. 쓰기와 대화는 Supabase 만 쓴다. 새벽 청소는 Cloudflare 가 한다. 코드는 `server/src/index.js` 하나로 같다. 고치면 두 곳 모두 배포한다

## 올리는 법
- `main` 가지가 원본, `gh-pages` 가지가 사이트에 나가는 파일(`dist/`)이다
- 화면을 고치면 `python3 web/build.py` → 시험 → `dist/` 를 `gh-pages` 에 올린다
- 서버(moim-api)는 어라운드툴 저장소의 비밀값(SUPABASE_URL, SUPABASE_SECRET_KEY, MOIM_SALT)으로 배포한다. MOIM_SALT 는 바꾸지 않는다
- 운동 모임은 보험을 정한 뒤 `server/wrangler.toml` 의 SPORT 를 on 으로
