# 학생 참여 포털 · OpenAI Student Collective | SNU

학기 로드맵, 회차별 실습 가이드, Studio Session, Showcase, 운영·협력 안내를 모은 정적 사이트입니다.

- 공개 주소: https://snu-student-collective.pages.dev/
- 배포: Cloudflare Pages 프로젝트 `snu-student-collective` (GitHub `main` 연동)
- 홈페이지: `/`와 `/en/`은 `../snu-preview/`의 한국어·영어 소개 페이지를 표시합니다. `node scripts/serve.mjs`로 실제 경로와 동일하게 확인합니다.
- 외부 패키지 없음. Node.js 20 이상만 있으면 됩니다. `npm install`이 필요하지 않습니다.
- 글꼴은 Pretendard를 jsDelivr에서 불러오고, 불러오지 못하면 기기 기본 글꼴로 보입니다.

화면은 짧게 유지합니다. 홈 카드에는 제목·한 줄 설명·체크 3개·버튼만 두고, 자세한 설명은 회차 페이지의 접히는 미션 안에 넣습니다.

이 폴더는 **운영진이 관리하는 안내 사이트**입니다. 학생이 고치는 기초 틀은 `../starter/`, 기존 워크숍 예제는 `../workshop1/`, `../workshop2/`입니다. 포털 빌드와 배포는 기존 Workshop Worker(`openai-ws-workshop1`)나 다른 Pages 프로젝트를 건드리지 않습니다.

## 실행·검사·배포

저장소 루트에서 실행합니다.

| 하려는 일 | 명령 |
| --- | --- |
| 미리보기 (빌드 후 http://localhost:5174/) | `npm run dev:portal` |
| 특정 시각의 화면 미리보기 (PowerShell) | `$env:PORTAL_NOW='2026-11-02T18:00:00+09:00'; npm.cmd run dev:portal` |
| 빌드만 (`portal/dist/`) | `npm run build:portal` |
| 자동 검사 | `npm run test:portal` |
| 외부 링크를 로그아웃 상태로 확인 | `npm run check:portal-links` |
| 공유 이미지(`public/og.png`) 다시 만들기 | `npm run og:portal` (Edge 또는 Chrome 필요) |
| 배포 | `main`에 push (Cloudflare가 자동 배포) |
| 비상 배포 (내 컴퓨터에서 바로 올리기) | `npm run deploy:portal` |

Windows PowerShell에서 `npm.ps1` 실행이 막히면 `npm.cmd run dev:portal`처럼 실행합니다. 콘텐츠를 고친 뒤 미리보기 서버를 다시 시작하세요.

**배포는 GitHub 연동으로 자동입니다(2026-10-30부터).** Cloudflare Pages 프로젝트 `snu-student-collective`가 이 저장소의 `main`에 연결되어 있어, push하면 Cloudflare가 직접 검사·빌드·배포합니다. 설정(대시보드 Settings → Build):

- Root directory `portal`, Build command `node --test tests/*.test.mjs && node scripts/build.mjs`, Build output `dist` (검사가 실패하면 배포하지 않음)
- Build watch paths: Include `*` (모든 push에서 빌드). `portal/*`처럼 좁히면 Root directory 기준으로 계산되어 모든 push가 "skipped"로 건너뛰어졌습니다(2026-10-30). 포털은 `portal` 밖의 `workshop2/` 예제도 복사하므로 좁히지 마세요.
- 빌드가 skipped/Idle로 남으면 Deployments에서 해당 항목의 Retry deployment로 수동 실행할 수 있습니다(수동 실행은 watch paths를 무시).
- 변수 `NODE_VERSION` = `22`

`npm run deploy:portal`은 자동 배포가 막혔을 때만 씁니다(먼저 `npx --yes wrangler@4.152.0 login`). 검사 → 빌드 → `portal/dist` 업로드 순서로 진행합니다.

## 내용 고치기

본문과 일정·링크는 **`content/` 폴더에서만** 고칩니다. 같은 값이 여러 페이지(홈, 로드맵, 워크숍 목록, 상세)에 자동으로 반영됩니다. Workshop 2 본문은 `content/workshop2.mjs`에서 관리하고 `workshops.mjs`가 불러옵니다.

| 바꾸려는 것 | 파일 · 위치 |
| --- | --- |
| 오픈채팅·협력 문의 링크, 운영진, 공개 주소 | `content/site.mjs`의 `links`, `operators`, `url` |
| 홈 카드의 짧은 제목·체크 3개·색 | `content/workshops.mjs`의 `shortTitle`, `highlights`, `color` (`green`/`blue`/`purple`/`orange`) |
| 회차 일정·장소·모집 상태 | `content/workshops.mjs`의 `event`, `recruitment` |
| 회차 자료 링크 | `content/workshops.mjs`의 `resources` |
| 단계별 미션·요청문 | `content/workshops.mjs`의 `missions` |
| 쇼츠 영상 | `content/workshops.mjs`의 `video` |
| Studio Session 일정 | `content/program.mjs`의 `studio.sessions`, `studio.event` |
| Showcase 일정·안내 | `content/program.mjs`의 `showcase` |
| 학생 프로젝트 카드 | `content/program.mjs`의 `projects` |
| 화면 디자인 | `src/styles.css` · 페이지 구조는 `src/pages.mjs` |

### 상태 값

행사 상태와 자료 상태는 따로 관리합니다. “행사는 끝났지만 자료는 열림”을 그대로 표현할 수 있습니다. 화면에는 ‘미정’ 대신 ‘준비 중’이라고 표시합니다.

| 필드 | 값 | 화면 표시 |
| --- | --- | --- |
| `event.status` | `done` / `scheduled` / `tbd`·`planning` | 진행 완료 / 날짜(예: 11/2 (월) 18:00) / 준비 중 |
| `event.start`, `event.end` | 시각(`+09:00`) | 있으면 상태가 시각에 맞춰 자동으로 바뀜: 시작 전 날짜 → 진행 중 → 진행 완료 |
| `recruitment` | `{ open: true, url: 'https://...' }` | ‘모집 중’ 표시와 ‘신청하기’ 버튼. 홈의 주 버튼도 신청으로 바뀜 |
| `materials` | `open` / `planning` | 자료 열림 / 준비 중. `planning`이면 미션·자료 영역을 그리지 않고 주제·상태만 보여줌 |
| `materialsOpenAt` | 시각(`+09:00`) | 이 시각 전에는 미션·슬라이드·예제를 숨기고 준비물만 보여줌. 시각이 되면 자동 공개 |

### 운영진 화면에서 자료 공개 관리

`/admin/?tab=materials` → **자료 공개**에서 회차별로 설정합니다. 기존 `OPERATOR_EMAILS`에 등록된 운영진만 저장할 수 있습니다.

- **예약 공개**: 날짜와 시간을 한국 시간으로 입력하고 **설정 저장**. 예약 시각부터 자동으로 열립니다. 지난 시각을 저장하면 바로 열립니다.
- **즉시 공개**: 원래 예약 시각보다 앞서 열 수 있습니다.
- **비공개**: 이미 열린 자료도 다시 닫습니다. 기존 학생 진도와 질문은 삭제하지 않습니다.
- 슬라이드 이미지, 수업 화면, 사이트 안의 예제(`/examples/`), 새 질문·진도 기록에 함께 적용됩니다. 행사 시작·종료 시각은 그대로입니다.
- 저장 후 새로 여는 페이지부터 반영됩니다. 이미 열어 둔 화면은 새로고침하세요. 설정과 마지막 수정자·시각은 DB에 남고, 이후 시간 변경에는 재배포가 필요 없습니다.
- 원본 Google Slides·GitHub의 공유 권한, 수업 전 준비물인 기본 ZIP(`/downloads/`)은 이 설정의 대상이 아닙니다.

**처음 적용할 때 한 번:** Supabase SQL Editor에서 [`learn-server/migrations/20261102_material_settings.sql`](../learn-server/migrations/20261102_material_settings.sql)을 실행한 뒤, 수업 서버를 먼저 배포하고 `/api/materials` 응답을 확인한 다음 포털을 배포합니다. 새 비밀값이나 계정은 필요 없습니다. 테이블을 만들지 않으면 새 서버의 공개 설정 조회와 상태 확인이 503이 되므로 반드시 SQL부터 적용하세요. 기존 행을 바꾸거나 지우지 않는 추가 테이블입니다.

관리 화면의 회차 목록·초기 공개 시각은 Render `WORKSHOP_OPEN_AT`에서 가져옵니다. 저장한 회차는 DB 값이 우선합니다. 포털에도 그 회차의 콘텐츠와 슬라이드가 준비되어 있어야 실제 페이지가 열립니다. 아직 작성되지 않은 회차를 설정만으로 공개할 수는 없습니다.

### 시간에 맞춰 자동으로 열리는 방식

실서비스에 수업 서버 연결값이 있으면 Pages 함수가 `/api/materials`의 현재 상태로 페이지를 그립니다. 빌드 결과의 `/_v/runtime.json`에는 콘텐츠, `/_v/materials/`에는 준비된 슬라이드·예제가 들어 있지만 내부 경로는 직접 접근할 수 없습니다. 설정을 읽지 못하면 예전 공개 상태로 돌아가지 않고 503 안내를 보여줍니다. 운영진 화면은 열려 있어 오류 확인과 재시도를 할 수 있습니다.

서버 연결이 없는 로컬 정적 미리보기는 아래 기존 시간표 방식으로 동작합니다. `/admin/?preview&tab=materials`는 화면 확인용이며 저장 버튼은 비활성화됩니다.

빌드할 때 화면이 바뀌는 시각(`materialsOpenAt`, 행사 시작·종료)마다 페이지 묶음을 `dist/_v/0/`, `dist/_v/1/` …로 따로 만듭니다. 배포된 사이트에서는 `functions/_middleware.js`(Cloudflare Pages 함수)가 요청마다 현재 시각을 보고 맞는 묶음을 보여줍니다. 그래서 공개 시각에 다시 배포할 필요가 없습니다.

- `/_v/…` 경로는 직접 열 수 없어 404가 나옵니다. 아직 열리지 않은 회차의 미션·슬라이드 주소·예제는 공개 시각 전에는 받을 수 없습니다.
- 단, 원본 GitHub 저장소와 Google Slides 자체는 링크를 아는 사람이면 이 사이트와 상관없이 열 수 있습니다. 완전히 막으려면 그쪽 공유 설정을 따로 바꾸세요.
- 서버 연결이 없는 정적 모드에서 시간표를 읽지 못하면 루트(`dist/`)의 빌드 시각 기준 화면을 보여줍니다. 실제 운영 모드에서는 공개 설정 확인 실패 시 503으로 차단합니다.
- 함수는 페이지 요청에만 실행되고, CSS·이미지 같은 공용 파일은 바로 내려갑니다(`dist/_routes.json`).

### 자주 하는 수정 예시

**다음 회차 일정이 확정됐을 때** (`content/workshops.mjs`, Workshop 2):

```js
event: { status: 'scheduled', start: '2026-11-16T18:00:00+09:00', end: '2026-11-16T19:00:00+09:00', place: '서울대학교 관악캠퍼스 ○○동 ○○○호' },
```

시각에는 반드시 `+09:00`을 붙입니다. 화면에는 “2026년 11월 16일 (월) 18:00–19:00 (한국 시간)”처럼 절대 날짜로 표시됩니다. 위 날짜와 장소는 형식 예시입니다.

**신청을 받기 시작할 때:** 그 회차용으로 새로 만든 폼 주소만 넣습니다. 지난 회차의 폼을 재사용하지 않습니다.

```js
recruitment: { open: true, url: 'https://forms.gle/새-폼-주소' },
```

모집이 끝나면 `open: false`로 바꿉니다. `event.end`가 있으면 행사가 끝난 뒤 ‘진행 완료’로 자동 표시됩니다.

**자료를 행사 시작에 맞춰 열 때:** `materials: 'open'`과 함께 `materialsOpenAt`에 시작 시각을 넣습니다. 그 회차의 예제 화면을 함께 공개하려면 `exampleDirs`에 저장소 폴더를 적습니다. 그 회차와 관련된 운영진 예제 카드에는 `workshop: 번호`를 붙이면 같은 시각에 공개됩니다.

```js
materials: 'open',
materialsOpenAt: '2026-11-02T18:00:00+09:00',
exampleDirs: ['workshop2/starter', 'workshop2/complete'],
```

**오픈채팅 주소가 생겼을 때** (`content/site.mjs`): `openChat: 'https://open.kakao.com/o/...'`. 값이 `null`이면 버튼이 나타나지 않습니다.

**쇼츠 영상 추가:** 영상 파일과 포스터 이미지를 `public/videos/`에 넣고 해당 회차에 다음처럼 적습니다. 사용자가 재생하기 전에는 영상을 내려받지 않고(`preload="none"`), 소리 자동 재생은 없습니다. 영상이 없으면 `video: null`로 두면 스크린샷이 대신 보입니다.

```js
video: { ready: true, src: '/videos/ws2.mp4', poster: '/videos/ws2.jpg', captions: '/videos/ws2.vtt', description: '영상과 같은 내용을 담은 짧은 설명' },
```

**학생 프로젝트 공개:** 제작자가 공개에 동의한 경우에만 `projects`에 `kind: 'student'`, `published: true`로 추가합니다. 이름은 공개 동의를 받은 경우에만 `maker`에 적습니다. 학생 프로젝트가 생기면 홈과 Showcase의 ‘준비 중’ 안내가 자동으로 프로젝트 카드로 바뀝니다.

### 지켜야 할 것

- 없는 링크는 `null`로 둡니다. `'#'`, `http://`, 다른 회차의 주소를 넣으면 빌드가 멈추고 이유를 알려줍니다.
- 확인되지 않은 참가 인원·후기·혜택·협력기관을 적지 않습니다. 운영진 예제와 학생 결과물을 구분합니다.
- 슬라이드는 학생용만 연결합니다(`kind: 'slides'`, `audience: 'student'`). 학생용은 발표본을 복사해 체크인·체크아웃 QR, 소개·조 만들기, 마무리 슬라이드를 빼고 실습 부분만 남긴 것으로, Drive `05_학생배포자료`에 있습니다. 공유 설정은 ‘링크가 있는 모든 사용자 · 뷰어’로 둡니다. 발표본 주소는 넣지 않습니다. 슬라이드 링크가 학생용(`kind: 'slides'`, `audience: 'student'`)이 아니면 빌드가 멈춥니다.
- 링크를 추가했다면 `npm run check:portal-links`로 로그아웃 상태 접근을 확인합니다.

## 파일 구조

```text
portal/
├─ content/           ← 일정·상태·링크·본문 (주로 여기만 수정)
│  ├─ site.mjs        ← 프로그램 정보, 운영진, 오픈채팅·문의 링크
│  ├─ workshops.mjs   ← 4개 회차, 자료, 미션
│  ├─ program.mjs     ← Studio Session, Showcase, 프로젝트, 협력 방식
│  ├─ recap.mjs       ← Recap(활동 기록): 행사별 날짜·한 줄·소개·사진
│  └─ en.mjs          ← 영어 페이지(/en/) 사전: 한국어 글 조각 → 영어
├─ src/
│  ├─ pages.mjs       ← 페이지별 화면 구성
│  ├─ layout.mjs      ← 공통 머리말·메뉴·바닥글·공유 메타데이터, 학습실 상단 바(learnLayout)
│  ├─ render.mjs      ← 상태 표시, 링크 검사, 요청문 복사 블록 등 공통 조각
│  ├─ schedule.mjs    ← 시각에 따른 행사·자료 상태 계산
│  ├─ routes.mjs      ← 정적 빌드·실서비스에서 함께 쓰는 경로와 페이지 렌더링
│  ├─ materials-runtime.mjs ← 저장된 공개 설정으로 페이지·슬라이드·예제 접근 처리
│  ├─ calendar.mjs    ← 홈 '다음 워크숍'의 달력, 캘린더 추가(Google·.ics), 지도 링크
│  ├─ i18n.mjs        ← 한국어 페이지를 en.mjs 사전으로 영어 페이지로 바꾸기(날짜 규칙, /en/ 링크)
│  ├─ styles.css      ← 디자인
│  ├─ main.js         ← 요청문 복사, 스크롤 떠오르기·버튼 물결, 다음 워크숍 D-day (영어 페이지면 버튼 글도 영어)
│  └─ home.js         ← 홈 배너의 돌아가는 지구 (끌어서 돌리기, 한 바퀴 돌리면 수업 듣기로)
├─ public/            ← 그대로 복사되는 파일 (이미지, og.png, favicon, _headers)
├─ scripts/
│  ├─ build.mjs       ← 콘텐츠 검사 후 dist/ 생성 (WS2 예제 화면도 복사)
│  ├─ serve.mjs       ← 로컬 미리보기 서버
│  ├─ check-links.mjs ← 외부 링크 확인
│  ├─ screenshot.mjs  ← 예제 화면·공유 이미지 캡처 (운영진용)
│  ├─ og-image.html   ← 공유 이미지 원본
│  ├─ earth-mask.mjs  ← 지구에 쓰는 육지 지도(earth-mask.png) 만들기 (운영진용)
│  ├─ slides-snapshot.mjs ← 학생용 슬라이드를 한 장씩 이미지로 받기 (운영진용)
│  └─ refresh-practice.py ← 과제 페이지의 '글로 읽기' 내용 갱신 (운영진용)
├─ slides/            ← 수업 화면용 슬라이드 이미지와 목록(manifest.json). 자료가 열린 회차만 사이트에 복사
├─ tests/             ← 상태별 버튼 노출, 내부 링크, 누락 처리 검사
├─ functions/
│  └─ _middleware.js  ← 요청 시각에 맞는 페이지 묶음을 보여주는 Pages 함수
└─ wrangler.jsonc     ← 포털 전용 Pages 설정
```

홈의 **다음 워크숍**은 진행 중이거나 날짜가 정해진 첫 회차를 달력과 지도로 보여줍니다. 지도는 회차의 `event.mapQuery`(예: `'서울대학교 56동'`)로 찾으니, Google 지도에서 맞는 건물이 나오는지 확인하고 적으세요. 값이 없으면 지도 없이 장소 글만 보입니다. `event.mapImage`(네이버 지도에서 장소를 찍은 16:10 그림, `public/images/place/`)가 있으면 그 그림을 보여 주고 누르면 네이버 지도가 열립니다.

### Recap (/recap/) — 활동 기록

행사 사진과 그날 한 일을 짧게 남기는 곳입니다. 수업 복습·자료·진도와는 별개예요. 메뉴의 `활동 기록 → Recap` 하나로만 들어가고, 기록마다 `/recap/<slug>/` 상세 화면(날짜·행사명·소개·사진·목록으로)이 만들어집니다.

1. 사진을 `public/images/recap/<slug>/`에 넣습니다(jpg·png·webp). **공개 동의를 받은 사진만**, 이름표·학번·노트북 화면 속 개인정보가 보이지 않게, 위치 정보(EXIF)를 지운 뒤 올립니다.
2. `content/recap.mjs`의 `recaps`에 기록을 하나 더합니다. 필드 설명은 파일 맨 위에 있습니다. 처음에는 `status: 'draft'`로 둡니다.
3. 초안 미리보기: `$env:PORTAL_DRAFTS='1'; npm.cmd run dev:portal` → http://localhost:5174/recap/ (초안에는 '초안 · 공개 안 됨' 표시). 배포 빌드에는 초안이 들어가지 않습니다.
4. 날짜·글·사진을 확인했으면 `status: 'published'`로 바꿉니다. 빌드가 실제 날짜(YYYY-MM-DD), 제목·한 줄·소개, 사진 파일 존재와 `alt`, `cover` 번호를 검사하고 빠진 게 있으면 멈춥니다.
5. 영어 페이지에 쓸 제목·한 줄·소개·사진 설명 번역을 `content/en.mjs`에 더합니다(빠지면 빌드가 알려 주고 검사가 실패합니다).

목록은 행사 날짜 최신순(같은 날이면 slug 순)이고, 공개 기록이 없으면 "아직 등록된 활동 기록이 없습니다."가 보입니다. 사진을 못 불러오면 틀은 그대로 두고 안내 글을 보여 줍니다.

### 영어 페이지 (/en/)

포털 페이지(홈·로드맵·워크숍·Studio·Showcase·운영)는 빌드할 때 `/en/<주소>`에 영어 페이지도 만들어집니다. 로고 옆 `EN` / `한국어` 버튼이 같은 페이지의 다른 언어로 이어 줍니다. 수업 듣기(`/learn/`)와 슬라이드·요청문은 한국어 그대로이고, 영어 페이지의 링크 글에 `(Korean)`을 붙입니다.

- 영어는 `content/en.mjs` 사전에서 찾습니다. 한국어 글을 바꾸면 그 조각은 영어 페이지에서 한국어로 남고, 빌드가 `영어 페이지에 번역 안 된 글 N개`라고 알려 줍니다. 테스트도 실패합니다.
- 목록 보기: `PORTAL_I18N=list npm run build:portal` (PowerShell: `$env:PORTAL_I18N='list'; npm run build:portal`). 나온 글을 그대로 키로 적고 영어를 넣으세요.
- 날짜(`2026년 11월 2일 (월)`, `11/2 (월)`)는 자동으로 바뀝니다. `A · B`처럼 이어진 글은 조각별로 찾습니다. 날짜가 정해진 회차마다 `/workshops/<번호>/event.ics` 캘린더 파일이 함께 만들어집니다.

홈 배너의 지구는 배너 그림 속 지구 자리(가로 49.8%, 세로 50.65%, 지름 43.3%)를 덮어 그립니다. 배너 그림을 바꾸면 `src/home.js`와 `src/styles.css`의 `.globe` 위치를 새 그림에 맞추세요.

`public/images/examples/`의 화면은 2026-10-27에 실제 예제를 캡처한 것입니다. 예제가 바뀌면 `node portal/scripts/screenshot.mjs <주소> portal/public/images/examples/<파일>.png 1280,800`으로 다시 캡처합니다.

## 수업 듣기 (/learn/)와 수업 서버

`/learn/`은 서울대 `@snu.ac.kr` 계정으로 로그인하는 수업 화면입니다. 로그인·진도·질문은 Render의 수업 서버(`../learn-server/`)가 처리하고, 이 포털은 화면과 전달만 맡습니다.

**수업 화면의 슬라이드**는 Google 슬라이드를 한 장씩 받은 이미지(`slides/`)로 보여줍니다. 처음에는 지금 단계의 과제 페이지만(`이 과제만`) 넘겨 보고, `강의 전체`를 누르면 모든 슬라이드를 순서대로 봅니다.

1. 슬라이드를 고쳤다면 `node portal/scripts/slides-snapshot.mjs`로 이미지를 다시 받습니다. 슬라이드는 '링크가 있는 모든 사용자 · 뷰어'로 공유되어 있어야 합니다.
2. 과제 페이지를 단계에 연결하려면 `content/workshops.mjs`의 미션(또는 선택지)에 `taskSlides: ['페이지 ID', …]`를 적습니다. 페이지 ID는 `slides/manifest.json`에서 찾습니다. 없으면 `slideId` 한 장만 보여줍니다.
3. 빌드는 `slideId`·`taskSlides`가 받은 슬라이드에 없으면 멈추고 알려줍니다. 이미지는 자료가 열린 회차만 사이트에 복사되므로 미리 받아 두어도 공개 시각 전에는 보이지 않습니다.

**힌트의 '화면으로 따라 하기'**는 미션이나 선택지에 `walkthrough`를 적으면 힌트 상자 맨 위에 나타납니다. 누르면 실제 화면 캡처 위에서 누를 곳만 밝게 강조하며 한 단계씩 넘기고, 휴대폰에서는 강조한 곳을 확대해 보여줍니다.

```js
walkthrough: {
  title: '기상청 인증키 받기',
  steps: [
    { image: '/images/walk/kma/01-login.webp', box: [81.34, 8.81, 8.24, 6.5], text: '오른쪽 위 로그인을 눌러요.' },
    { text: '로그인한 뒤의 화면은 그림 없이 글로만 안내해요.', note: '덧붙일 말' }
  ]
}
```

- `box`는 캡처 그림 기준 [왼쪽, 위, 너비, 높이] (%)입니다. 캡처는 1280×800(16:10)으로 찍어 `public/images/walk/`에 둡니다.
- 캡처에 이름·이메일·인증키가 보이면 안 됩니다. 로그인한 뒤의 화면은 가리고 찍거나 글 단계로 둡니다. 앱 화면(예: Codex)은 왼쪽 대화 목록·프로젝트 이름·계정 아이콘을 덮은 뒤 넣습니다.
- 그림 없는 단계는 그림 자리에 `blank` 문구를 보여줍니다(예: `blank: '📁 내 컴퓨터의 폴더 선택 창이 열려요'`). 없으면 '로그인한 뒤의 화면이에요'가 나옵니다.
- 그림 파일이 없거나 상자가 그림 밖이면 빌드가 멈추고 알려줍니다.

- 브라우저는 포털 주소의 `/api/*`로 요청하고, `functions/_middleware.js`가 Render로 그대로 전달합니다. 이때 `x-proxy-secret` 헤더를 붙여 포털을 거친 요청만 Render가 받게 합니다.
- Pages 비밀값 두 개가 필요합니다. 없으면 `/api/*`는 503(`LEARN_NOT_CONFIGURED`)을 돌려주고 화면은 "준비하고 있어요"를 보여줍니다.

```bash
npx --yes wrangler@4.152.0 pages secret put LEARN_API_ORIGIN --project-name snu-student-collective
npx --yes wrangler@4.152.0 pages secret put PROXY_SECRET --project-name snu-student-collective
```

`LEARN_API_ORIGIN`은 Render 서비스 주소(지금은 `https://snu-learn-server-0lw6.onrender.com`, 끝에 / 없음), `PROXY_SECRET`은 Render 환경값과 같은 32자 이상 값입니다(원본: 저장소에 올리지 않는 `learn-server/.env.proxy-secret`). 비밀값을 넣거나 바꾼 뒤에는 다시 배포해야 적용됩니다(Cloudflare 대시보드 Deployments에서 최근 배포의 Retry, 또는 포털 변경을 push).

### 수업 화면 만들기·고치기

- `/learn/`·`/learn/<회차>/`·`/learn/questions/`·`/admin/`은 포털 메뉴 없이 **학습실 화면**(얇은 상단 바: ← 포털 · SNU 학습실 · 수업 · 내 질문 · 이름/로그아웃)을 씁니다. `scripts/build.mjs`의 경로에 `layout: 'learn'`을 붙이면 이 화면이 됩니다(`src/layout.mjs`의 `learnLayout`).
- 로그인 전에는 가운데 로그인 카드만 보이고, 로그인을 확인하면(`src/learn.js`) 카드를 숨기고 내용을 엽니다.
- `/learn/`은 **수업 지도**입니다. 한 번에 섬 하나(스테이지)를 크게 보여줍니다: 왼쪽에 회차 이름·소개·상태 칩, 가운데 섬, 오른쪽에 미션 칸, 아래 양옆에 복습 섬·다음 섬 갈림길(넓은 화면에서만 점선으로 이음). 위 스테이지 줄(회차마다 한 칸 + FINAL)이나 갈림길을 누르면 가운데 섬과 미션 칸이 함께 바뀝니다. 중간 화면(1179px 이하)에서는 왼쪽 섬 · 오른쪽 이름과 미션 칸, 좁은 화면(759px 이하)에서는 이름 → 섬 → 미션 → 갈림길 순서로 쌓이고, 휴대폰에서는 스테이지 줄에 지금 보는 칸만 이름이 나옵니다.
  - 열린 회차: 미션 칸에 다음 미션(처음으로 안 끝낸 단계)·진도·미션 시작/이어하기, 섬 위 장치 버튼을 누르면 그 장치 설명이 나옵니다. 장치가 수업 단계(`step`)와 같으면 그 단계를 끝냈을 때 이름표에 ✓가 붙습니다. Workshop 01의 로그인·지도·날씨 블록은 실제 수업처럼 '셋 중 하나를 골라 연결'로 설명합니다.
  - 열리지 않은 회차·FINAL: 섬 그림과 여는 시각(또는 준비 중)·안내 페이지 링크만 있고, 수업 링크와 장치는 없습니다.
  - 복습 섬(`API 리플레이`, Workshop 01이 열려 있을 때): 로그인과 저장의 차이, 장소에 맞는 지도·날씨 연결, 실제 API 응답 확인을 상황 문제로 연습합니다. 오답을 고르면 그 선택이 해결하지 못하는 점을 설명하고, 정답 뒤에는 내 앱에서 직접 확인할 일을 보여줍니다. 맞히면 블록에 ✓가 붙지만 **저장하지 않고**(새로고침하면 처음부터) 수업 완료와도 상관없습니다. 문항의 `choices`는 `{ text, feedback }` 목록(`feedback`은 오답용), `answer`는 정답 위치, `explain`은 원리, `check`는 직접 확인할 일입니다.
  - 지금 여기: 진도를 불러오면 진행 중인 회차 → 안 시작한 열린 회차 → 열린 회차를 다 끝냈으면 복습 섬 순서로 정해, 그 섬에만 로봇과 '지금 여기'가 서고 처음 보여주는 섬이 됩니다. 스테이지 줄에는 끝낸 회차 ✓, 잠긴 회차 자물쇠, 지금 할 회차 점. 진도를 못 불러오면 로봇·완료 표시 없이 지도만 보입니다. 새로 끝낸 회차는 스테이지 줄 칸에서 별빛이 한 번 퍼집니다.
  - 섬 그림·장치 자리·설명·연습 문제는 `content/learn-map.mjs`(좌표는 그림 전체 기준 0~1)이고, 그림은 `public/images/learn-map/`(snu-map-handoff-v5의 투명 PNG를 웹용 WebP로 줄인 것: `island-01`~`04`, `island-final`, `island-review`, `robot`)입니다. 그림이 없는 회차(5회차부터)는 스테이지에서 빠지니, 회차를 늘리면 그림과 `learn-map.mjs` 항목을 함께 더하세요. 화면은 `src/learn-pages.mjs`, 스테이지 바꾸기·진도·연습 문제·갈림길 점선은 `src/learn.js`의 `initList`·`drawRoutes`가 맡습니다.
  - `/learn/<회차>/`는 왼쪽 단계 목록과 오른쪽 슬라이드·지금 단계를 보여줍니다. 휴대폰(900px 이하)에서는 단계 목록이 슬라이드 위의 접는 칸이 됩니다.
- 로그인 뒤 화면을 서버 없이 보려면 `npm run dev:portal`로 띄운 뒤 주소 끝에 `?preview`를 붙입니다(예: `http://localhost:5174/learn/01/?preview`). 가짜 이름·진도로 보여주며, `localhost`에서만 동작합니다.
- 수업 화면은 **자료가 열렸고 학생용 슬라이드(`kind: 'slides'`)와 미션이 있는 회차**에만 만들어집니다. 공개 시각(`materialsOpenAt`) 전에는 페이지 자체가 없습니다.
- 단계 내용은 `content/workshops.mjs`의 `missions`를 그대로 씁니다. 각 미션에 슬라이드를 적습니다:
  - `slideId`: 이 단계 강의가 시작되는 Google Slides 페이지 ID. 슬라이드를 연 주소 끝의 `#slide=id.<페이지 ID>`에서 `<페이지 ID>` 부분입니다.
  - `taskSlides`·`hintSlides`: 과제 페이지와 힌트 연결(아래 '과제 페이지·글로 읽기·힌트 연결').
  - 기능 선택지(`options`)에도 같은 값을 넣으면, 학생이 그 선택지를 펼칠 때 해당 슬라이드로 넘어갑니다.
- 새 회차를 등록할 때 수업 서버의 `WORKSHOP_OPEN_AT`(Render 설정, `render.yaml`)에 회차와 초기 시각을 추가합니다. 등록 후 공개 시간 변경은 `/admin/`의 **자료 공개**에서 합니다. 서버도 같은 DB 설정을 읽어 열린 회차의 진도·새 질문만 받습니다.

### 과제 페이지·글로 읽기·힌트 연결

Workshop 1은 기존 강의 페이지 사이에 과제 페이지 17장을 넣었습니다(기존 페이지 ID는 그대로). 1번 2장, 2번 3장, 3번 2장, 4번 공통 1장과 기능별 3장이며, 각 과제의 `taskSlides`에 연결되어 있습니다. 날씨·로그인·지도 중 하나를 펼치면 그 기능의 3장만 보입니다.

Workshop 2는 2026-11-02 최신 학생용 슬라이드 74장(설명 55장 + 과제 19장)을 반영했습니다. 첫 배포 4장 → GitHub 원본 보관 3장 → Cloudflare Git 연동 3장 → Preview 시험 4장 → 정식 반영·복구 5장입니다. 각 과제의 `taskSlides`와 `hintSlides`로 연결합니다. 초기 공개 시각은 2026년 11월 2일 18:00이며, 이후 변경은 운영진의 **자료 공개** 설정을 따릅니다.

- **글로 읽기**: 과제 페이지를 띄우면 슬라이드 아래에 '이 페이지 글로 읽기'가 생깁니다. 내용은 `content/practice-pages.mjs`에 있습니다(페이지 ID별 제목·본문).
- Workshop 2의 글은 `content/practice-pages-ws2.mjs`에 있습니다. 이미지 74장은 최신 학생용 원본에서 WebP로 내보내 `slides/`에 저장했습니다. 이후에는 아래 snapshot 명령으로 SVG·PNG로 다시 받아도 같은 뷰어에서 표시됩니다.
- 기본 예제 ZIP은 `public/downloads/workshop2-site.zip`입니다. `workshop2/starter/`의 HTML·CSS·JS 세 파일만 담았으며, `/downloads/*`는 공개 정적 파일입니다.
- **힌트에서 슬라이드로**: 미션·선택지의 `hintSlides: ['페이지 ID', …]`는 힌트 1·2·3 순서대로 '관련 실습 페이지 보기' 버튼이 열 페이지입니다. 같은 과제의 `taskSlides` 안에서만 고를 수 있고, 버튼이 필요 없는 힌트는 뒤에서 빼면 됩니다. 이 버튼은 수업 화면에만 나옵니다.
- 사이트의 슬라이드와 글은 **받아 둔 시점의 자료**입니다. Google Slides를 고쳐도 자동으로 바뀌지 않습니다.

슬라이드를 고친 뒤에는 이미지와 글을 함께 다시 받습니다. 글은 Google Slides `get_presentation` 전체 JSON에서 꺼내며, 페이지 ID로 찾기 때문에 앞쪽에 강의 페이지가 추가되어도 엉뚱한 장을 가져오지 않습니다. 운영진용 도구이며 사이트 실행에는 필요 없습니다.

```text
node portal/scripts/slides-snapshot.mjs
python portal/scripts/refresh-practice.py --presentation workshop1.json
python portal/scripts/refresh-practice.py --workshop 2 --presentation workshop2.json
npm run test:portal
npm run deploy:portal
```

새 과제 페이지를 추가하면 `practice-pages.mjs`의 페이지 항목과 `workshops.mjs`의 `taskSlides`·`hintSlides`도 추가합니다. 과제 자료에는 학생 개인정보나 비밀 키를 넣지 않습니다.

### 질문하기와 운영진 화면

- 수업 화면의 단계마다 **막혔어요 · 질문하기**가 있습니다. 진행 방식(예제 그대로/내 아이디어로), 질문 내용(2000자), 오류 문구, 오류 화면 이미지를 보낼 수 있습니다.
- 이미지는 3장까지, 장당 5MB, PNG·JPEG·WebP만 됩니다. 파일 선택, 끌어다 놓기, 캡처 후 붙여넣기(Ctrl+V)를 지원합니다. 이미지는 Supabase의 비공개 공간에 저장되고, 질문한 학생과 운영진에게만 10분짜리 주소로 보입니다.
- `/learn/questions/`(내 질문): 내 질문 목록과 대화, 추가 질문, "해결됐어요". 검색에는 나오지 않습니다(`sitemap.xml` 제외, `robots.txt` Disallow).
- `/admin/`(운영진): 수업 서버의 `OPERATOR_EMAILS`에 있는 계정만 쓸 수 있습니다. 질문 목록(답변 대기 먼저 보기, 회차 거르기), 답변(4000자, 이미지 가능), 상태 바꾸기, 단계별 완료 학생 수, **자료 공개**(예약·즉시 공개·비공개)를 관리합니다. 운영진 계정으로 로그인하면 학습실 상단 바에 '운영진' 링크가 보이고, 새 질문 알림 메일의 링크(`/admin/?q=<질문 id>`)로도 들어옵니다.
- 화면 스크립트: `src/learn.js`(로그인·공통 기능 `window.Learn`·수업 지도·수업 화면), `src/questions.js`(질문 칸·대화·이미지 올리기, 학생·운영진 공용), `src/admin.js`(운영진 화면). 페이지마다 필요한 것만 순서대로 불러옵니다(`scripts/build.mjs`의 `script`).
- 새 질문 메일은 수업 서버에 `RESEND_API_KEY`와 `NOTIFY_EMAIL`이 있을 때만 갑니다. 없어도 질문은 저장되고 `/admin/`에서 볼 수 있습니다.

## 워크숍 2 예제 화면

`../workshop2/starter`와 `../workshop2/complete`의 `index.html`·`app.js`·`styles.css`를 `/examples/workshop2/`에서 보여줍니다. 실서비스는 운영진의 자료 공개 설정에 따라 이 주소를 열고 닫으며, 정적 미리보기는 코드의 초기 시각을 따릅니다. 기존 Workshop 2 공개 Worker(`openai-ws`)는 2026-10-27 확인 시 삭제된 상태여서, 포털이 이 예제의 공개 위치를 맡습니다.
