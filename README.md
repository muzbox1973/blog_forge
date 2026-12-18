# BLOGFORGE 1.0 RC2 | 설치와 운영

개인 블로그 한 개를 운영하는 시험판입니다. 실제 공개 전에 별도 테스트 계정에서 검증하세요. 본문은 소제목과 강조만 지원하며 이미지 업로드, 회원, 수익화, 자율 발행은 포함하지 않습니다.

## 내 PC에서 먼저 체험하기

0. **가장 쉬운 방법:** `BLOGFORGE.exe`를 빈 폴더에 두고 실행합니다. Node.js 설치가 필요 없고, 브라우저가 관리실을 자동으로 열며 창에 관리 키가 표시됩니다. 데이터(admin.secret, private.sqlite)는 exe와 같은 폴더에 저장됩니다. 서명되지 않은 exe라 Windows SmartScreen 경고가 뜰 수 있습니다.
1. ZIP을 새 폴더에 모두 풉니다. [Node.js](https://nodejs.org/) 24 LTS 이상(22.13 이상에서도 동작)이 필요합니다. 별도 npm 설치 없이 실행됩니다. Local-Windows.cmd는 실제로 node:sqlite를 불러와 실행 가능 여부를 검사합니다.
2. Windows에서는 Local-Windows.cmd를 실행합니다. 다른 환경은 압축 푼 폴더의 터미널에서 `node local.mjs`를 실행합니다.
3. 브라우저에서 http://127.0.0.1:8787/admin 을 엽니다. 같은 폴더에 생긴 admin.secret을 메모장으로 열어 키를 붙여 넣습니다. Start.html의 배포용 키와 다릅니다.
4. 이름, 소개, 테마를 저장합니다. 제목에 ‘산책 노트’, 주소에 walk, 본문에 ‘## 첫 산책’을 입력합니다. 초안 저장 후 블로그 보기에서 숨겨진 것을 확인하고 공개 발행하면 /p/walk 에 표시됩니다.
5. 터미널을 닫으면 종료됩니다. 같은 폴더에서 재시작하면 private.sqlite의 데이터가 유지됩니다. 키, DB, 백업은 공유하지 마세요.

## 배포자 최초 1회 준비

1. 실습 폴더와 별개로 원본 ZIP을 새로 풉니다. GitHub에서 공개 저장소를 만들고 원본 파일을 루트에 올립니다. 배포 권리와 공개 라이선스를 먼저 정하세요. 특히 .dev.vars.example과 .gitignore가 누락되지 않았는지 확인합니다. 실제 키나 사용자 데이터는 절대 올리지 않습니다.
2. Start.html을 열고 그 저장소 주소를 넣어 시험합니다. 공식 버튼 주소는 https://deploy.workers.cloudflare.com/?url=https://github.com/OWNER/REPO 입니다. OWNER와 REPO를 바꿔 배포 안내 페이지에 연결합니다. Start.html을 호스팅하는 경우 ?repo=https://github.com/OWNER/REPO 를 붙이면 주소가 미리 입력됩니다.
3. 타인에게 배포하기 전 빈 계정에서 아래 과정을 검증하고, 무료판만 공개합니다. 이번 패키지에는 공개 저장소나 운영 중인 배포 링크가 없습니다.

## 사용자의 Cloudflare 설치

1. Start.html에서 관리 키를 생성해 비밀번호 관리자에 저장합니다. 공식 배포 버튼을 눌러 Cloudflare와 GitHub 연결을 승인합니다. 저장소 접근 범위는 필요한 곳으로 제한합니다.
2. 새 Worker와 별도 D1 이름을 지정합니다. ADMIN_KEY에 관리 키를 입력하고 배포합니다. 비밀 입력란이 보이지 않으면 배포 후 Worker 설정 → Variables and Secrets에서 Secret으로 추가합니다. 키가 없으면 데이터 경로가 잠깁니다.
3. 배포 결과에서 DB 바인딩이 실제 D1에 연결되었는지 확인합니다. wrangler.jsonc의 blogforge-data는 자동 치환용 예시입니다. 자동 생성 실패 시 D1을 직접 만들고 복제된 저장소의 database_id를 실제 ID로 바꾼 뒤 재배포합니다. 처음 접속할 때 테이블이 생성됩니다.
4. 발급된 HTTPS 주소에 /admin을 붙여 관리 키로 로그인합니다. 8시간 후 다시 로그인합니다. 같은 IP에서 15분 동안 10회 틀리면 그 IP는 15분간 로그인이 막힙니다. 개인 도메인은 Cloudflare에서 도메인을 활성화하고 Worker의 Domains & Routes에서 연결합니다. 기본 주소와 개인 도메인을 동시에 공개하면 중복 주소가 생기므로 운영 주소를 확정하고 기존 주소 처리 규칙을 따로 검증합니다.
5. AI가 필요하면 Worker Secret에 OPENAI_API_KEY를 추가합니다. 모델 변수 AI_MODEL 기본값은 gpt-4o-mini입니다. 계정에서 Chat Completions를 지원하는 모델을 확인합니다. 로컬 실행 시에는 실행 환경의 OPENAI_API_KEY를 사용합니다. 파일에 직접 쓰지 마세요.
6. AI 작업실에서 소개와 편집 내용을 전송할 때마다 확인창이 뜹니다. 개인 정보나 비공개 자료를 지우세요. 하루 UTC 기준 20회이며 실패도 포함합니다. 응답이 45초(AI_TIMEOUT_MS로 변경 가능)를 넘기면 중단하고 504를 돌려줍니다. 금액 상한이 아니므로 공급자 측 비용 관리도 설정하세요. 결과는 직접 검토하고 필요한 부분만 반영하세요.

## 복구 및 점검

- 최대 글 40건, 합산 JSON 약 1.4MB, 본문 6만 자입니다. 단일 관리자, 단일 편집 탭을 전제로 합니다. 동시 저장은 마지막 요청이 앞선 수정을 덮어쓸 수 있습니다.
- 작업 전 백업 및 복구 → JSON 다운로드를 누르세요. 설정, 초안, 공개 글이 들어 있습니다. 키는 포함하지 않습니다. 새 설치에서 초기 설정을 마치고 파일로 전체 복원을 누릅니다. 병합이 아니므로 기존 내용을 먼저 내려받습니다.
- 글 변경 전 DB에 최근 5개 스냅샷을 유지합니다. 되돌리기는 직전 글 작업 전의 설정과 글 전체를 복구합니다. 반복 클릭하면 두 상태가 교체됩니다. 설정만 변경할 때는 스냅샷이 생기지 않습니다. 별도 보관용 정기 백업이 필요합니다.
- 쿠키가 유출된 것 같으면 관리실 아래의 **모든 기기에서 로그아웃**을 누릅니다. 발급된 모든 세션이 즉시 무효화됩니다. 키 유출 시에는 Worker Secret을 즉시 교체합니다. 로컬에서는 종료 후 admin.secret을 새 난수로 교체합니다. 일반 로그아웃은 현재 브라우저 쿠키만 지웁니다.
- 업데이트 전 JSON과 기존 코드 버전을 보관합니다. 별도 테스트 DB에 복원 후 검증하고 운영자가 승인한 버전을 배포합니다. 장애 시 이전 코드로 되돌리고 필요한 경우 해당 버전의 JSON을 복원합니다.
- 401은 키 또는 세션, 403은 주소와 요청 출처, 409는 중복 주소, 429는 로그인 시도 제한 또는 AI 한도, 503은 바인딩과 키 길이를 확인합니다. ADMIN_KEY가 없거나 짧으면 관리 API만 503이 되고 공개 블로그는 계속 보입니다.
- 공개 페이지·사이트맵은 브라우저에 60초 캐시됩니다. 발행·비공개 전환이 방문자 화면에 반영되기까지 최대 1분 걸릴 수 있습니다.
- 글 목록은 처음 작성한 날짜 순으로 정렬되고, 수정한 글은 본문 위에 수정 날짜가 함께 표시됩니다. 문제가 지속되면 Cloudflare 배포 로그를 확인하되 키를 로그에 남기지 마세요.

## 개발

`node test.mjs`로 로컬 검사를 실행합니다. `node build-exe.mjs`로 Windows용 `dist/BLOGFORGE.exe`(Node SEA)를 만듭니다. 빌드 시 npx로 esbuild와 postject를 받습니다. worker.mjs가 요청 처리와 D1 접근, ui.mjs가 HTML과 관리자 JS, local.mjs가 Node SQLite 어댑터입니다. 배포 도구는 Wrangler 4.176.0으로 고정했고 package-lock.json이 포함되어 있습니다. 실제 배포 전 이 버전으로 검증하세요.

- https://developers.cloudflare.com/workers/platform/deploy-buttons/
- https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/r2/get-started/

