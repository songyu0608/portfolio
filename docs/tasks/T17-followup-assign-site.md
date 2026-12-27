# T17-followup: 프로젝트 어사인용 사이트 버전 (주소·연락처·저장소 링크 분리)

| 항목 | 값 |
| --- | --- |
| 단계 | 8 |
| 선행 작업 | T17 (배포 기반, 구현 PR #52) |
| 담당 | codex |
| 상태 | review |
| 브랜치 | `codex/T17-followup-assign-site` |

번호: 열려 있는 PR #54(T18 회사별 비공개 페이지)·#55(T08-followup)와 번호가 겹치지 않게, 배포 기반(T17)의 후속으로 둔다.

## 목표

이직용 사이트(지금의 사이트)는 그대로 두고, 같은 원고로 만든 **프로젝트 어사인(社内·客先 프로젝트 배정)용 버전**을 다른 URL `https://profile.songyu0608.workers.dev`용으로 빌드한다. 어사인용 버전에는 회사 메일 주소만 나오고, GitHub·LinkedIn 링크와 이직용 문구·주소가 나오지 않는다.

## 배경

- 2026-11-04 사용자 결정(choi, 프로젝트 스레드):
  - 이직용 사이트는 유지하고, **사이트 링크(URL)만 다른 어사인용 버전**을 따로 둔다.
  - 어사인용 버전: **LinkedIn 링크 제거, GitHub 링크 제거**, 메일은 **회사 메일** `choi.s@ubicomo-hd.com`. 회사 메일을 Public 저장소에 그대로 올리는 것도 승인.
  - GitHub 링크를 빼는 이유: 어느 저장소로 링크해도 한 번 클릭으로 프로필 → Public인 이 저장소가 보이고, 저장소에는 이직용 문구(`docs/PLAN.md` §1 등)와 이직용 사이트 주소가 있다. 저장소를 Private으로 바꾸는 안은 택하지 않았다. 사이드 프로젝트는 사이트 안 설명으로만 어필한다.
  - 주소 이름: `profile` (→ `profile.songyu0608.workers.dev`, Claude 추천안).
- 열람 범위: 기본 사이트의 비로그인 HEAD는 2026-12-24에 200이었으나 계정 단위 Access 상태와 신규 Worker 보호 여부는 미확인이다. 첫 배포에서 바로 공개될 수 있으므로 배포를 보류한다.
- 남는 위험(사용자에게 알림): 주소의 `songyu0608`(Cloudflare 계정 하위 도메인)는 GitHub 로그인과 같다. 링크는 없어도 이름으로 검색하면 GitHub 프로필을 찾을 수 있다. 막으려면 커스텀 도메인이나 하위 도메인 변경(계정 전체, 이직용 주소도 바뀜)이 필요하며, 이 작업에서는 하지 않는다.
- 참고: `docs/ARCHITECTURE.md` §2 "배포"·"SEO", `docs/tasks/T07-contact.md`(연락처 데이터 규칙), `docs/tasks/T13-seo.md`(`site`에서 만드는 절대 URL).

## 설계

### 빌드 변형 `SITE_VARIANT`

- 빌드 때 환경 변수 `SITE_VARIANT`로 변형을 고른다. 값: `default`(이직용, 지정하지 않으면 이것) / `assign`(어사인용). 다른 값이면 빌드를 실패시킨다.
- 같은 페이지와 화면 컴포넌트를 쓴다. 빌드 시 연락처, 절대 주소, 개인 저장소 버튼 표시 여부를 결정한다. 브라우저에서 변형을 선택하지 않는다.
- 브라우저 JS에 변형 값이나 다른 변형의 연락처가 들어가지 않는다(명령 팔레트·터미널 데이터 포함).

### 연락처 데이터

- `variants.assign`에는 별도 `email`과 빈 `links: []`를 명시한다. 기본 연락처를 상속하지 않는다. `intro`·`placeholder`는 선택 사항이다. 소개를 덮어쓰고 표시가 없으면 임시 항목으로 센다. 소개를 상속하면 기본 표시를 유지한다.
- 어사인용 값:
  - `email.address`: `choi.s@ubicomo-hd.com`, `placeholder: false`
  - `links: []` (GitHub·LinkedIn 모두 없음. 링크가 0개일 때 Contact 페이지·푸터·터미널 `contact` 명령에서 빈 목록·빈 제목이 남지 않아야 한다)
  - `intro`: 이직 표현 없이 프로젝트 상담만 말한다. 기본안 ja 「プロジェクトのご相談は、メールでご連絡ください。〇 営業日以内に返信します。（仮）」, en 「For project inquiries, please contact me by email. I usually reply within X business days. (placeholder)」. `placeholder: true` 유지(원고 반영 때 확정).
- UI 문구 `src/i18n/ui.ts`의 Contact 페이지 description 「メール、GitHub などの連絡方法を掲載しています。」/「Ways to get in touch, including email and GitHub.」는 어사인용에서 틀린 말(GitHub 없음)이 되므로, 서비스 이름을 넣지 않은 두 변형 공통 문장으로 바꾼다. 기본안: 「連絡方法を掲載しています。」/「Ways to get in touch.」

### `site`(절대 URL)

- canonical·hreflang·OG·sitemap·robots의 절대 URL이 이직용 주소를 가리키면 어사인용 페이지에서 이직용 주소가 드러난다. 그래서 `site`도 변형마다 정한다.
  - `default`는 공개 주소 `https://portfolio.songyu0608.workers.dev`를 사용한다. 테스트의 기대 주소는 빌드 결과와 독립적으로 유지한다.
  - `assign`: `https://profile.songyu0608.workers.dev`

### 검색 노출

- 두 변형의 `noindex`를 유지한다. 검색 노출 변경은 별도 승인 사항이고 로그인 제한과 독립적이다.
- 어사인용은 기본 헤더를 나중에 변경하더라도 계속 `noindex`를 유지해야 한다.
  - `pnpm build:assign`이 빌드 뒤 `dist/_headers`의 `/*` 블록에 `X-Robots-Tag: noindex`가 없으면 넣는다(이미 있으면 그대로). 기본 빌드의 `dist/_headers`는 건드리지 않는다.
  - 누출 검사가 어사인용 `dist/_headers`에 이 줄이 있는지도 확인한다.
  - 완료 조건에서 `public/_headers`의 그 줄을 지운 상태로도 `pnpm build:assign` 결과에 `noindex`가 남는 것을 확인한다.

### 누출 검사

- `pnpm build`와 `pnpm build:assign` 모두 `scripts/check-variant.mjs`로 HTML(메타데이터 포함)·JS·JSON·XML·텍스트·SVG·CSS를 검사한다. 다른 변형의 메일 주소나 사이트 호스트가 있으면 실패한다. 로그에는 파일과 위반 종류만 남긴다.
- 어사인용은 기본 프로필과 하위 저장소 URL도 차단하고 `commands.json`의 연락처 링크가 비어 있는지 확인한다. 제3자 라이선스 출처는 허용하며 고지를 건너뛰거나 삭제하지 않는다. 프로젝트 카드에서 개인 저장소 버튼만 빼고 상세 페이지 링크는 유지한다.
- `pnpm build:assign` = `SITE_VARIANT=assign`으로 빌드 + 누출 검사. Windows에서도 돌도록 환경 변수 설정은 셸 문법에 기대지 않는다.
- HTML 문자 참조와 JSON의 이스케이프를 처리하고 URL 포트·경로 정규화와 메일·호스트 경계를 확인한다. 잠금 파일에 있던 `entities`와 `yaml`을 직접 개발 의존성으로 지정한다. YAML 오류에는 원문을 표시하지 않는다.
- CI 검사 작업은 일회용 checkout에서 가상 메일을 사용한다. 검사 기준인 `contact.yaml`은 그대로 두고 연락처를 읽을 때 메모리에서 치환한다. 별도 파일에는 가상 주소 두 개만 기록한다. 정적 출력에서는 상대 변형의 원래 주소와 치환 주소를 모두 검사한다. E2E 실패 때 위치와 상태만 출력하고 추적 파일·HTML 보고서를 보관하거나 업로드하지 않는다. 배포 작업은 기존 checkout과 명령을 유지한다.

### 배포

- `wrangler.jsonc`에 환경 `assign`을 추가하고 `env.assign.name`을 **`profile`로 명시**한다. 이름을 적지 않으면 Wrangler는 `<기본 이름>-<환경 이름>`(`portfolio-assign`)으로 배포한다([Wrangler 환경 문서](https://developers.cloudflare.com/workers/wrangler/environments/), 교차 리뷰 지적). 나머지 설정(정적 자산, 404, 끝 슬래시)은 같아야 하며, 환경으로 상속되는 키와 아닌 키는 같은 문서로 확인한다(확인 필요).
- CI는 기본 사이트의 기존 배포만 유지한다. 어사인용 배포 명령은 포함하지 않는다. Access와 권한을 확인하고 임시 항목을 모두 해소한 뒤 별도 승인된 변경으로만 추가한다.
- CI에서 기본 E2E·Workers 검사 후 `pnpm build:assign`과 누출 검사, 변형 전용 회귀 검사를 수행한다. #67은 두 번째 빌드의 SEO도 확인한다. Lighthouse는 기본 빌드에서 실행한다.
- 첫 배포 준비는 아래 절차에 따른다. 저장소의 설정이나 CI 통과는 Access 확인을 대신하지 않는다.

## 범위

포함:

- `SITE_VARIANT` 변형 빌드, 연락처 덮어쓰기, 변형별 `site`
- 링크 0개일 때 화면 처리(Contact·푸터·터미널)
- Contact description 문구 변경(공통)
- 누출 검사와 `pnpm build:assign`, 변형별 임시 문구 집계, 개인 저장소 버튼 처리, CI 검증 및 자동 배포 분리
- `wrangler.jsonc` 환경 `assign`
- 문서: `docs/ARCHITECTURE.md` §2 "배포"(변형 빌드·두 Worker), 결정 기록(새 A 번호), `AGENTS.md` §6 명령 목록에 `pnpm build:assign`, `docs/PLAN.md` 진행 상태

제외:

- 어사인용 버전을 회사 사람에게 여는 일(Access 정책 변경 또는 공개). 원고 반영 뒤 사용자가 정한다
- 커스텀 도메인, 계정 하위 도메인 변경
- 프로필·경력·프로젝트 원고의 변형별 차이(지금은 같은 원고. 필요해지면 따로 지시서)
- 사이드 프로젝트 데모 URL 링크(링크 칸이 아직 없다. 원고 반영 때)
- 저장소 Private 전환(택하지 않음)

## 수정 가능한 파일

이 목록 밖의 파일을 수정해야 하면 PR 설명에 이유를 적는다.

- `astro.config.mjs`, `scripts/build-assign.mjs`, `scripts/*.test.mjs`
- `src/content/contact.yaml`, `src/content.config.ts`, `src/lib/content.ts`
- `src/i18n/ui.ts` (Contact description만), `src/components/pages/PersonalProjects.tsx`, `src/lib/contact-variant.ts`
- `src/components/pages/ContactPage.tsx`, `src/components/SiteFooter.tsx`, `src/components/interactive/commands.ts`와 각 `*.module.css` (링크 0개 처리만)
- `scripts/check-variant.mjs` (새 파일), `package.json` (`scripts`만)
- `wrangler.jsonc`, `.github/workflows/ci.yml`
- `tests/e2e/**` (기준 스냅숏 갱신, 문구 변경 반영)
- `docs/ARCHITECTURE.md`, `docs/PLAN.md`, `AGENTS.md`(§6 명령만), 이 지시서

## 완료 조건

- [ ] 제3자 고지는 유지하고 개인 저장소 링크는 변형별로 분리한다.
- [ ] 임시 소개를 덮어쓴 변형이 잘못 0건으로 표시되지 않는지 확인한다.
- [ ] 어사인용 배포는 Access 확인과 명시적 승인 전까지 차단한다.

### 최초 구현 당시 확인 내역

- [x] `pnpm build`(기본) 결과가 지금과 같다: GitHub·LinkedIn 링크와 기존 메일이 그대로 나온다(Contact description 문구만 바뀜)
- [x] `pnpm build:assign`이 성공하고, 결과 HTML의 Contact·푸터에 회사 메일만 있고 GitHub·LinkedIn 링크가 없다. canonical·hreflang·OG·sitemap이 `https://profile.songyu0608.workers.dev`를 쓴다
- [x] 누출 검사가 실제로 잡는지 확인: 어사인용 덮어쓰기를 잠시 지운 빌드에서 실패하는 것을 PR에 적는다
- [x] `SITE_VARIANT`에 모르는 값을 주면 빌드가 실패한다
- [x] 링크 0개일 때 Contact 페이지·푸터·터미널 `contact` 출력에 빈 목록·빈 제목이 없다(어사인용 빌드 스크린샷 ja/en, 1280·375)
- [x] `public/_headers`의 `X-Robots-Tag` 줄을 잠시 지운 상태에서도 `pnpm build:assign` 결과 `dist/_headers`에 `X-Robots-Tag: noindex`가 있다(PR에 적는다)
- [x] `pnpm exec wrangler deploy --env assign --dry-run`(어사인용 빌드 뒤) 출력에서 Worker 이름이 `profile`이고 정적 자산 디렉터리·`not_found_handling`·`html_handling`이 기본과 같다(PR에 출력 일부를 적는다)
- [x] `pnpm lint`, `pnpm check`, `pnpm format:check`, `pnpm test`, `pnpm test:workers` 통과
- [x] CI 통과(`check`에 `build:assign` 단계 포함)
- [x] `docs/ARCHITECTURE.md`·`AGENTS.md`·`docs/PLAN.md` 갱신

## 사용자 준비 (choi)

1. 첫 배포 전에 소유자가 대상 호스트의 Access 정책, 허용 대상, 적용 범위를 확인한다. 새 Worker까지 보호되는지 확인할 수 없으면 중단한다.
2. 변형별 임시 항목 0건과 누출 검사 통과를 확인하고 별도 배포 승인을 받는다. 승인된 배포 후에는 비로그인 접근 차단과 승인된 사용자의 접근을 따로 검증한다.
3. 배포 API 토큰 권한이 계정의 Workers 전체 편집인지 확인한다. Worker 하나로 한정했다면 `profile` 배포가 실패한다(확인 필요).

## 메모

- 회사별 비공개 페이지(T18, PR #54 지시서)와는 다르다. T18은 지원 회사마다 토큰 URL로 내용을 바꾸는 이직용 기능이고, 이 작업은 연락처와 저장소 링크 노출을 분리한 사이트 전체의 두 번째 빌드다. T18 Worker 스크립트가 들어오면 어사인용 환경에는 비공개 페이지 경로를 넣지 않는다(T18 구현 때 확인).

## 이전 구현 결과 (2026-11-06)

아래는 최초 구현 시점의 기록이다. 현재 배포 및 검증 절차는 위 설계와 사용자 준비 항목을 따른다.

- main `3102979`에서 시작. 지시서가 main에 없어 문서 PR #56의 `300aa5d`에서 이 지시서를 가져왔다. #56을 merge하거나 다른 열린 지시서 PR을 변경하지 않았다.
- 데이터·site 선택, strict override, noindex 보장, 원본 기반 누출 검사, assign Worker profile과 CI 순차 빌드·배포 구현. Contact/푸터/터미널은 메일을 항상 포함하므로 links=[]에서 빈 출력이 생기지 않아 화면 파일은 바꾸지 않았다.
- 기본·assign 빌드, lint·check·format 검사와 실패 주입 검사 완료. 기본 연락처 override 제거 시 누출 검사가 실패하고, public noindex 제거 후에도 assign 출력에 noindex가 남는다. unknown 변형은 빌드 실패.
- dry-run 성공(실제 배포 없음). Wrangler 설정 해석에서 assign.name=profile과 기본/assign assets.directory·not_found_handling·html_handling 동일 확인.
- 로컬 브라우저·Workers 실행 제한은 CI에서 검증했다([실행 42231274186](https://github.com/songyu0608/portfolio/actions/runs/42231274186)). 3개 브라우저 E2E 397 passed / 4 skipped(기본 빌드에서 assign 전용 테스트), Workers 45 passed, 접근성 스냅숏 갱신 19 passed, assign 전용 검사 4 passed. Lighthouse desktop/mobile도 통과했다.
- 접근성 스냅숏은 `pnpm test --project=chromium tests/e2e/aria.chromium.spec.ts --update-snapshots`로 갱신하고 `git diff --exit-code -- tests/e2e/__snapshots__`로 확인했다. diff는 0이다. 바뀐 description은 head의 meta여서 body 접근성 트리에 포함되지 않는다.
- CI의 어사인 Contact·푸터·터미널 ja/en, 1280/375 캡처 8장을 모두 확인했다. `docs/tasks/evidence/T17-followup/` 및 PR #57에 첨부했다. 재현 테스트는 `tests/e2e/assign.chromium.spec.ts`.
- 범위 밖 파일: `scripts/build-assign.mjs`는 Windows 호환 환경 설정·Astro 실행·출력 헤더 보장을 검사 스크립트와 분리하기 위해 필요하다. `docs/tasks/evidence/T17-followup/*.png`는 요청된 스크린샷을 PR에서 지속적으로 볼 수 있게 보관한 검증 자료다. 새 의존성 없음.
