# MyFlightLog

보딩패스 카드로 모아 보는 내 여행 기록 웹앱이에요.

- 여행마다 항공사 고유 색의 보딩패스 카드 (앞면: 항공편·여정, 뒷면: 터미널·동행자·메모)
- 여행 추가, 고치기, 삭제
- 연도별 여행 막대 그래프
- 항공사·나라·도시 모아보기
- 주인 한 명만 로그인
- 전체 기록 공유 링크: 첫 화면 위쪽 **공유** 버튼으로 링크를 만들면, 그 주소를 아는 사람은 로그인 없이 모든 여행 카드를 볼 수 있어요 (추가·고치기 불가, 동행자·메모는 안 보여요). 끄면 예전 주소는 열리지 않아요.
- 티켓 공유 링크: 카드의 **공유** 버튼으로 링크를 만들면, 그 주소를 아는 사람은 로그인 없이 그 티켓 하나만 볼 수 있어요 (동행자·메모는 안 보여요). 언제든 끌 수 있고, 끄면 예전 링크는 열리지 않아요.

만든 재료: Next.js 16, Supabase (데이터베이스와 로그인), Vercel (호스팅)

## 처음 설정하기

### 1. Supabase

1. [supabase.com](https://supabase.com) 에서 GitHub 로 가입하고 **New project** 를 만들어요. 지역은 Northeast Asia (Seoul) 가 가까워요.
2. **SQL Editor** 에서 [`supabase/schema.sql`](supabase/schema.sql) 내용을 붙여 넣고 **Run** 해요.
3. **Authentication > Users > Add user > Create new user** 로 내 이메일과 비밀번호를 만들어요 (Auto Confirm 켜기).
4. **Authentication > Sign In / Providers** 에서 **Allow new users to sign up** 을 꺼요. 그러면 나 말고는 아무도 가입할 수 없어요.
5. 첫 데이터 넣기: 내 `flights.json` 으로 `node scripts/make-seed.mjs flights.json seed.sql` 을 실행하고, 만들어진 `seed.sql` 을 SQL Editor 에서 Run 해요. (여행 데이터는 개인 정보라 저장소에 올리지 않아요.)
6. **Project Settings > API Keys** 에서 Project URL 과 Publishable key 를 복사해 둬요.

### 2. Vercel

1. [vercel.com](https://vercel.com) 에서 GitHub 로 가입하고 **Add New > Project** 에서 이 저장소를 가져와요.
2. **Environment Variables** 에 두 값을 넣어요.
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. **Deploy**. 주소로 들어가서 3번에서 만든 계정으로 로그인해요.

## 스키마 바꾸기

`supabase/schema.sql` 은 여러 번 실행해도 괜찮아요. 새 기능(예: 공유 링크)이 스키마를 바꾸면, 배포 전에 SQL Editor 에서 파일 전체를 다시 Run 해요.

## 내 컴퓨터에서 실행하기

```bash
cp .env.example .env.local   # 값 채우기
npm install
npm run dev
```

## 데이터 모양

`trips` 표 한 줄이 여행 하나예요. 항공편(`flights`), 여정 도시(`stops`), 여행지(`destinations`)는 JSON 으로 함께 저장돼요. 모르는 값은 비워 둬요. 짐작으로 채우지 않아요.
