# DESIGN — 디자인 토큰과 인터랙션 규칙

단계 2(T02)에서 정한 디자인 토큰과 채택된 인터랙션 컨셉을 정의한다. 색상·글꼴은 2026-10-30 사용자가 선택한 시안 E「Blue」·시안 3「IBM Plex」를 따른다.

## 1. 디자인 원칙

- 채용 담당자가 30초 안에 "누구이고, 무엇을 잘하고, 어떻게 연락하는지"를 알 수 있어야 한다.
- 핵심 정보는 클릭하지 않아도 보인다. 효과는 방문자가 원래 하는 행동(스크롤, 카드 클릭, 마우스 이동)에 붙인다.
- 플립처럼 정보를 뒷면에 숨기는 효과는 쓰지 않는다.
- 백엔드 엔지니어라는 정체성을 터미널·모노스페이스 요소로 은은하게 드러내되, 가독성을 해치지 않는다.
- 반응형(모바일 우선), 다크 모드 지원.

## 2. 디자인 토큰

실제 CSS 변수는 `src/styles/tokens.css`에 둔다. 색을 바꾸려면 이 파일의 라이트·다크 값을 함께 바꾼다. 회사별 강조색은 만들지 않는다.

### 색상

| 의미 | 라이트 | 다크 | 사용처 |
| --- | --- | --- | --- |
| background | `#F7F9FC` | `#0B0F17` | 페이지 바탕 |
| surface | `#FFFFFF` | `#141A24` | 카드·정보 면 |
| text | `#121619` | `#E8ECF2` | 본문·제목 |
| text-muted | `#525A63` | `#9CA6B4` | 설명·보조 라벨, 테두리 태그 |
| border | `#DDE1E6` | `#26303D` | 장식용 구분선. UI 식별 경계에 사용하지 않음 |
| accent | `#0F62FE` | `#78A9FF` | 링크·포커스·채운 주력 태그 |
| on-accent | `#FFFFFF` | `#0B0F17` | 강조색 위 글자 |
| success | `#0B6B3A` | `#6EE7A2` | 성공 상태 글자 |
| warning | `#8A4B00` | `#FFB454` | 경고 상태 글자 |
| error | `#B42318` | `#FF8F8F` | 오류 상태 글자 |

기본 테마는 `prefers-color-scheme`을 따른다. `<html data-theme="light">` 또는 `<html data-theme="dark">`가 있으면 그 값이 시스템 설정보다 우선한다. 수동 전환 UI(헤더의 테마 버튼)와 저장 규칙은 §4.

대비(WCAG 2.x 상대 휘도 공식으로 계산, 단위 `:1`, 값은 `background / surface` 순서). 색을 바꿀 때는 이 표를 다시 계산해 갱신한다. 일반 텍스트 4.5:1, UI 경계·포커스 3:1 이상을 유지한다.

| 조합 | 라이트 | 다크 |
| --- | --- | --- |
| text | 17.25 / 18.19 | 16.18 / 14.72 |
| text-muted (보조 글자·태그 경계) | 6.63 / 7.00 | 7.79 / 7.09 |
| accent (링크·포커스) | 4.74 / 5.00 | 8.14 / 7.41 |
| success / warning / error | 6.26 / 6.45 / 6.23 (background) | 12.43 / 10.88 / 8.75 (background) |
| on-accent / accent (채운 태그·주 버튼) | 5.00 | 8.14 |

라이트 `accent`의 background 대비 4.74:1은 기준 4.5:1에 가깝다. accent를 바꾸거나 background보다 어두운 면에 링크를 둘 때는 다시 측정한다.

시안 E의 핵심 색은 사용자가 선택했다. 상태색은 이 시안에 없어서 같은 배경에서 읽히는 색으로 T02에서 보충했다. `accent` 두 값은 [IBM Carbon의 Blue 60/40](https://www.carbondesignsystem.com/building-blocks/foundations/color/tokens)과 일치한다. 전체 테마는 Carbon 테마를 복제한 것이 아니다.

### 타이포그래피

- 본문·제목: IBM Plex Sans JP 400/700. 코드·보조 라벨: IBM Plex Mono 400. [IBM Plex](https://github.com/IBM/plex)는 SIL OFL 라이선스다.
- 웹에서는 Fontsource 패키지(`@fontsource/ibm-plex-sans-jp` 400·700, `@fontsource/ibm-plex-mono` 400)의 문자 범위별 서브셋을 자체 호스팅하고 `font-display: swap`을 사용한다. 외부 글꼴 도메인 요청은 없다. 일본어 대체 글꼴은 Hiragino Sans, Yu Gothic UI, Meiryo 순서다. 글꼴 요청이 실패해도 본문을 읽을 수 있어야 한다.
- 글꼴 로딩(T11): 빌드 통합 `scripts/font-subset.mjs`가 Fontsource CSS에서 `src/` 아래 텍스트 파일에 나오는 글자(주석 포함. 화면 문구의 `//` 등을 주석으로 오인해 지우지 않도록 주석을 가리지 않는다)를 포함하는 `@font-face`만 남긴다. 글꼴 파일은 바꾸지 않는다. 2026-10-31 빌드 기준 251개 중 71개가 남고 공통 CSS는 357,926B(gzip 172,802B)에서 52,819B(gzip 10,369B)가 되었다. 빌드 결과(HTML·JSON·JS 전체)에 쓰인 글자 중 남긴 범위가 덮지 않는 글자가 있으면 빌드가 실패한다. 코드에서 문자 범위를 나타내는 글자(정규식 등)는 화면 글자로 세지 않도록 코드 포인트(`\u{...}`)로 쓴다.
- 일본어 페이지는 히라가나 「あ」를 덮는 범위(가나·문장부호, 현재 Fontsource 번호 119)의 400·700 두 파일을 `<link rel="preload">`로 받는다. 영어 페이지는 preload하지 않는다. 이유: IBM Plex Sans JP의 가나가 대체 글꼴보다 조금 좁아(Linux Chromium의 대체 글꼴 기준 약 4%), 글꼴이 바뀔 때 Home 한 줄 소개의 줄 수가 바뀌어 아래 내용이 약 35px 올라갔다(CLS 약 0.3). 결과(T11 측정): Lighthouse 모바일·데스크톱(3회 중앙값)과 Playwright 1280px·375px(지연 150ms·1.6Mbps)에서 측정한 모든 페이지의 CLS가 0.1 이하다. 라틴 범위까지 preload하면 파일 4개가 대역을 나눠 늦게 도착해 Home CLS가 오히려 커졌다(약 0.36). T16부터 CI가 PR마다 Lighthouse 모바일·데스크톱 CLS(3회 중앙값 0.1 이하)를 검사한다. Playwright 지연 조건(150ms·1.6Mbps) 측정은 자동화하지 않았다.
- 한계: 3G 수준(지연 300ms·700kbps) 이하에서는 가나 글꼴이 첫 렌더 뒤에 도착해 Home CLS 약 0.3이 남는다(T10 main과 같은 수준. 같은 조건에서 잰 About·Projects·상세·Contact 일본어 페이지는 0.02 이하). 대체 글꼴 메트릭 맞춤(`size-adjust` 등)은 위 측정 조건에서 목표에 닿아 적용하지 않았다. 실제 대체 글꼴(Hiragino Sans, Yu Gothic UI, Meiryo)의 폭은 작업 환경에 없어 확인하지 못했다. 이 한계는 그대로 두고(2026-10-31 사용자 결정, `font-display: optional`·한 줄 소개 최소 높이는 쓰지 않음), 원고 반영 때 한 줄 소개 길이가 바뀌면 다시 잰다.
- 본문 16px. 줄높이 일본어 1.8, 영어 1.65. 작은 글자 14px, 라벨 12px. 제목은 h1 32~52px, h2 24~32px, h3 18px이며 제목 줄높이는 1.2다. 일본어 제목은 `word-break: auto-phrase`로 문절 단위 줄바꿈을 한다(지원하지 않는 브라우저는 기본 줄바꿈). 한 줄을 넘을 수 있는 일본어 콘텐츠 문구는 아래 T04 방식으로 문절을 나눈다. 본문 최대 줄 길이는 `66ch`다.
- `word-break: auto-phrase` 지원 현황(2026-10-30 확인, [web-features](https://web-platform-dx.github.io/web-features-explorer/features/word-break-auto-phrase)·[MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/word-break)): Chrome·Edge 119 이상만 지원(Baseline "Limited availability"). Firefox·Safari(iOS 포함)는 미지원이며 `word-break: normal`과 같은 기본 줄바꿈으로 표시된다.
  - T03 확인(Chromium, 320px·375px·1280px): 사이트 이름(`choi`)과 준비 페이지 제목(経歴·プロジェクト·連絡先)은 한 줄이라 차이가 없다. Home 확인 화면 h1 「読みやすさを、設計する。」는 auto-phrase에서 「読みやすさを、/設計する。」, 기본 줄바꿈에서는 375px·1280px에서 「読みやすさを、設計/する。」로 단어 중간에서 끊긴다.
  - Firefox·WebKit 실제 화면은 확인하지 못했다(작업 환경에 해당 브라우저 없음). 위 기본 줄바꿈 결과는 Chromium에서 `word-break: normal`로 바꿔 근사한 것이다.
  - `text-wrap: balance`는 대안이 되지 않는다. 같은 h1이 「読みやすさ/を、設計する。」로 더 어색하게 끊겼다.
  - T04 결정: 한 줄을 넘을 수 있는 일본어 제목·소개 문구(Home 한 줄 소개, 프로젝트 카드 제목)는 콘텐츠 파일에 문절 단위 배열로 쓰고, `src/components/Phrases.tsx`가 문절마다 인라인 span으로 감싸 출력한다. 감싸는 span에 `word-break: keep-all`(문절 안 줄바꿈 금지)과 `overflow-wrap: anywhere`(문절 하나가 줄보다 길 때 넘침 방지)를 주고, 마지막이 아닌 문절 끝에 CSS 생성 콘텐츠로 폭 없는 공백(`::after { content: '\200B' }`)을 넣어 문절 사이에서만 줄이 바뀌게 한다. `auto-phrase`에 의존하지 않으므로 Firefox·Safari에서도 같은 규칙이 적용된다. 영어는 일반 문자열이다. 의존성을 추가하는 [BudouX](https://github.com/google/budoux)는 쓰지 않는다.
  - 다른 방식을 쓰지 않은 이유(Chromium 접근성 트리로 확인): 문절마다 `display: inline-block` span으로 감싸거나 문절 사이에 `<wbr>`을 넣으면, 제목의 접근 가능한 이름이 「社内データ 連携基盤の 構築（仮）」처럼 문절 사이에 공백이 들어간다. 본문에 U+200B를 직접 넣으면 이름은 깨끗하지만 복사한 글자에 U+200B가 섞인다. CSS 생성 콘텐츠 방식은 이름에 일반 공백이 없고(U+200B만 포함), 복사·페이지 내 검색 결과는 원문과 같다. 실제 스크린 리더(VoiceOver, NVDA)의 읽기는 확인하지 못했다.
  - T04 확인(Chromium, 일본어 Home). `/`는 줄바꿈 위치다. 구현 결과는 `auto-phrase`를 켠 상태와 `word-break: normal`로 근사한 상태(Firefox·Safari 근사)에서 같았고, 아래 "문절 처리 없음"은 같은 문구를 나누지 않고 `word-break: normal`로 표시한 비교용이다.

    | 폭 | 문구 | 구현(문절 처리) | 문절 처리 없음(normal) |
    | --- | --- | --- | --- |
    | 320px | 한 줄 소개 | 止まらないバックエンドを、/設計から運用まで一貫して/担当します。（仮） | 止まらないバックエンドを、設計か/ら運用まで一貫して担当します。/（仮） |
    | 320px | 카드 제목 | 認証サービスの分離と/無停止移行（仮） | 認証サービスの分離と無停止/移行（仮） |
    | 375px | 한 줄 소개 | 止まらないバックエンドを、設計から/運用まで一貫して担当します。（仮） | 止まらないバックエンドを、設計から運用/まで一貫して担当します。（仮） |
    | 1280px | 전체 | 모두 한 줄 | 모두 한 줄 |

  - `keep-all`에서도 여는 괄호 앞은 줄바꿈 위치라서 「構築/（仮）」처럼 임시 표식이 다음 줄로 갈 수 있다. 표식은 원고 반영 시 사라지므로 따로 처리하지 않는다.
  - Firefox·WebKit 실제 화면은 T04에서도 확인하지 못했다(작업 환경에 Chromium만 있음). 단계 7 또는 해당 브라우저를 쓸 수 있는 환경에서 확인한다(PLAN §8).
- 모노스페이스는 코드·작은 라벨에만 쓴다. 일본어 긴 문장에는 사용하지 않는다.

### 간격·크기·모션

| 분류 | 값 | 이유 |
| --- | --- | --- |
| 간격 | 4, 8, 12, 16, 24, 32, 48, 64px | 4px 단위로 일관성 유지 |
| 본문 최대 폭 | 1120px (`70rem`) | 넓은 화면에서도 콘텐츠가 흩어지지 않게 함 |
| 반응형 전환점 | 640px (`40rem`), 1024px (`64rem`) | 640px부터 본문 2열·색상 3열, 1024px부터 색상 5열. CSS 미디어 쿼리에서 직접 사용 |
| 모서리 | 버튼 8px, 카드 12px, 태그 999px | 시안의 부드러운 면과 구분 |
| 그림자 | 라이트 `0 12px 32px rgb(18 22 25 / 8%)`, 다크 `0 12px 32px rgb(0 0 0 / 25%)` | 카드 깊이를 약하게 표현. 경계는 색만 의존하지 않음 |
| 모션 | 짧은 상태 변화 120ms, 보통 변화 200ms; `cubic-bezier(0.2, 0, 0, 1)` | 상태 피드백이 내용을 방해하지 않게 함 |

포커스 표시는 `2px solid accent`와 `3px` 바깥 간격을 기본으로 한다. `prefers-reduced-motion: reduce`에서는 장식 전환 효과를 제거한다. 키보드 포커스와 상태 의미는 그대로 유지한다.

## 3. 인터랙션 컨셉 (1~5 전부 채택)

참고용 시안: claude.ai 인터랙션 컨셉 캔버스(비공개 링크, 소유자 계정에서만 열림).

| # | 컨셉 | 성격 | 위치 | 규칙 |
| --- | --- | --- | --- | --- |
| 1 | Hero 문구 디코딩 + 日本語/English 전환 | 모두가 봄 | Home 상단 | 디코딩이 끝나기 전에도 최종 문구가 스크린 리더와 SEO에 노출되어야 함 |
| 2 | 프로젝트 카드 틸트 + 클릭 시 상세로 전환 | 핵심 동선 | Home, Projects | 카드 전체가 링크. 마우스 오버 시 떠오름, "詳細 →" 표시. 터치 기기에서는 틸트 없음. **T24(2026-12-28)에서 카드를 기간 타임라인 행으로 바꾸며 틸트를 행 hover로 대체했다**(§7 "기간 타임라인"). 상세로 전환은 그대로 |
| 3 | 터미널 모드 (추천 명령 버튼 포함) | 이스터에그 | 전역 | 핵심 정보를 여기에만 두지 않음. 3·4는 명령 목록을 공유 |
| 4 | 명령 팔레트 (⌘K / Ctrl+K) | 보조 탐색 | 전역 | 페이지 이동, 언어 전환, 테마 전환. 3과 같은 명령 정의를 사용 |
| 5 | 스크롤 경력 타임라인 | 모두가 봄 | About | 스크롤 진행에 따라 항목 강조. 애니메이션 없이도 전체 타임라인이 읽힘 |

### 공통 구현 규칙

- **명령 목록 공유**: 3(터미널)과 4(명령 팔레트)는 하나의 명령 정의 모듈(예: `src/components/interactive/commands.ts`)을 함께 쓴다.
- **지연 로딩**: 3·4는 첫 화면에 필요 없으므로 사용자가 열 때(단축키, 버튼) 동적 import한다. 1·2는 React island 없이 `<script>`(번들된 작은 TS 모듈, 페이지 레이아웃 `src/layouts/*Layout.astro`가 넣음)와 CSS View Transitions로 만든다(T08). 화면 컴포넌트는 React(`.tsx`)지만 빌드 때 HTML로만 렌더하므로 이 효과들에 React를 쓰지 않는다(T12). 5는 JS 없이 CSS 스크롤 기반 애니메이션(`animation-timeline: view()`)으로 만들고, 지원하지 않는 브라우저는 효과 없는 최종 상태다(T09). 3·4는 모든 페이지에 작은 런처(헤더 스크립트에 포함)만 넣고, 열 때 React UI 모듈·CSS와 언어별 명령 데이터(`/ja/commands.json` 등)를 불러온다. Astro `client:*` island는 쓰지 않는다(T10, §9).
- **지시서 나눔**: T08 = 1·2, T09 = 5, T10 = 3·4 (2026-10-31 사용자 결정).
- **reduced-motion**: `prefers-reduced-motion: reduce`이면 1·2·5의 애니메이션을 끄고 최종 상태를 바로 보여준다. 3·4는 기능은 유지하고 전환 효과만 끈다.
- **키보드**: 모든 인터랙션은 키보드로도 동작한다. 팔레트·터미널은 Esc로 닫고, 닫으면 포커스를 원래 위치로 되돌린다.
- **측정**: 배포 후 방문 분석으로 카드 클릭률을 확인하고 효과를 조정한다 (단계 9).

## 4. 공통 레이아웃 (T03)

모든 페이지는 `src/layouts/BaseLayout.astro`를 쓴다. 구성 순서: 본문 바로가기 → 헤더(사이트 이름, 주 내비게이션, 명령 팔레트 버튼, 언어 전환, 테마 버튼) → `<main id="main" tabindex="-1">` → 푸터. 키보드 포커스도 이 순서로 이동한다.

### 헤더

| 폭 | 배치 |
| --- | --- |
| 640px 미만 | 줄바꿈 배치. 1줄: 사이트 이름 + 내비게이션, 2줄: 명령 팔레트 버튼 + 언어 전환 + 테마 버튼(오른쪽 정렬, 팔레트 버튼은 T10). 항목 사이 간격 8px, 내비게이션 좌우 여백 8px. 글꼴이 대체 글꼴로 바뀌어 폭이 늘면 3줄로 늘어날 뿐 가로 스크롤은 생기지 않는다 |
| 640px 이상 | 한 줄. 사이트 이름은 왼쪽, 내비게이션·언어 전환·테마 버튼은 오른쪽. 항목 사이 간격 16px, 내비게이션 좌우 여백 12px |

- 햄버거 메뉴는 쓰지 않는다. 모든 항목을 항상 보여준다.
- 스크롤 고정은 하지 않는다. 640px 미만에서 헤더가 2줄이라 고정하면 본문 영역이 줄어들기 때문이다. 고정하지 않으므로 `scroll-padding-top`도 필요 없다. 나중에 고정하면 헤더 높이만큼 `scroll-padding-top`을 준다.
- 링크·버튼의 터치 대상은 최소 44×44px이다.
- 헤더 아래 구분선은 장식이므로 `border` 색을 쓴다.

### 내비게이션

- 항목: 経歴 / プロジェクト / 連絡先 (영어 About / Projects / Contact, 2026-10-30 사용자 확인). Home은 헤더 왼쪽의 「ホーム」 / Home 링크다. 홈 링크 문구는 `src/i18n/ui.ts`의 `nav.home`에 둔다. 다른 내비게이션 문구는 `src/i18n/ui.ts`의 `pages.*.name`이며 페이지 제목(h1, `<title>`)과 같은 값을 쓴다.
- 기본 링크는 `text-muted` 색, 밑줄 없음. 마우스를 올리면 `text` 색과 1px 밑줄.
- 현재 위치는 색 외에 굵기(700)와 2px `accent` 밑줄로 구분한다. 그 페이지 자체면 `aria-current="page"`, 하위 경로(예: 단계 4의 프로젝트 상세 `/ja/projects/<slug>/`)면 `aria-current="true"`를 붙이고 겉모습은 같다. 판정은 경로 접두어 비교다.
- Home(`/ja/`, `/en/`)에서는 내비게이션 항목 대신 홈 링크에 `aria-current="page"`와 같은 2px `accent` 밑줄을 붙인다(사이트 이름은 원래 굵은 글자).

### 언어 전환

- 「日本語」「English」를 항상 그 언어 표기로 모두 보여준다. 현재 언어는 링크가 아닌 굵은 `text` 색 글자(`aria-current="true"`), 다른 언어는 `accent` 색 밑줄 링크(`lang`, `hreflang` 포함)다. 사이의 세로선은 장식이다.
- 같은 페이지의 다른 언어 경로로 가는 일반 링크라 JS가 필요 없다. 경로 변환은 `src/i18n/paths.ts`의 `switchLocalePath` 하나로 한다.
- 브라우저 언어 자동 감지·리다이렉트는 하지 않는다.

### 테마 버튼

- 라이트·다크 2단계 토글. 접근 가능한 이름은 「ダークモード」/「Dark mode」(시각적으로 숨긴 텍스트), 상태는 `aria-pressed`(다크면 `true`)로 전한다.
- 아이콘은 적용 중인 테마를 나타낸다(라이트: 해, 다크: 달). 아이콘 표시는 CSS가 `data-theme`·시스템 설정을 보고 정하므로 첫 화면에서 아이콘이 바뀌어 보이지 않는다. 경계는 1px `text-muted`, 마우스를 올리면 `surface` 배경.
- 우선순위: 저장된 선택(`localStorage`) → 없으면 시스템 설정. 저장 값이 없는 동안 시스템 설정이 바뀌면 화면과 `aria-pressed`가 따라간다. 헤더 버튼에는 "시스템 설정으로 되돌리기"가 없고, 명령 팔레트·터미널의 「システム設定に合わせる」/`theme system`이 저장 값을 지운다(T10, §9).
- 저장 키: `theme`, 값 `light` / `dark`. 단계 5 명령 팔레트와 공유하므로 이름을 바꾸지 않는다. 키는 `src/scripts/theme.ts`의 `THEME_STORAGE_KEY` 한 곳에 있고, `<head>` 인라인 스크립트는 `define:vars`로 같은 값을 받는다.
- 첫 렌더 전 적용: `<head>`의 인라인 스크립트가 저장 값을 `<html data-theme>`에 넣는다. `localStorage` 접근이 막히면 아무것도 하지 않아 시스템 설정을 따르고, 버튼으로 바꾼 값은 그 페이지에서만 유지된다.
- JS가 꺼져 있으면 버튼을 숨긴다(인라인 스크립트가 붙이는 `html.js` 클래스가 있을 때만 표시). 이때는 시스템 설정만 적용된다.
- 테마 읽기·쓰기 함수(`getTheme`, `setTheme`, `toggleTheme`, `onThemeChange`, T10에서 추가한 `clearTheme`·`getThemePreference`)는 `src/scripts/theme.ts`에 있다. 다른 곳에서 테마를 바꿀 때도 이 함수를 쓴다. 버튼의 클릭 처리와 `aria-pressed` 동기화는 헤더 스크립트(`src/scripts/site-header.ts`, `BaseLayout.astro`가 넣음. 버튼은 `data-theme-toggle`로 찾는다)가 맡는다(T10에서 `ThemeToggle.astro`에서 옮김, T12에서 `SiteHeader.astro`의 `<script>`에서 파일로 옮김, §9 로딩).

### 본문 바로가기·푸터

- 본문 바로가기는 평소 화면 위로 숨겨 두고, 포커스를 받으면 왼쪽 위에 `accent` 배경 버튼 모양으로 나타난다.
- 바로가기를 누르면 `main`(`tabindex="-1"`)이 포커스를 받고, 다음 Tab은 `main` 안 첫 요소로 간다(T15). `main`의 포커스는 표시하지 않는다(`main:focus { outline: none }`). `main`은 조작 대상이 아니고 다음 Tab부터 정상 포커스 표시가 보이기 때문이다.
  - 이유: `tabindex`가 없을 때 Firefox(Playwright Firefox, T15 CI)는 프로젝트 상세에서 다음 Tab이 `main` 첫 링크(「← プロジェクト一覧」)를 건너뛰고 아래쪽 이전·다음 프로젝트 링크로 갔다. Chromium·WebKit과 Firefox의 다른 페이지는 `tabindex` 없이도 `main` 안 첫 요소로 갔다.
- 푸터: 연락 링크 목록(「メール」 → `contact.yaml`의 `links` 순서. 텍스트 링크 14px, text-muted, 밑줄, 높이 44px)과 저작권 표기(「© 빌드 연도 사이트 이름」). 640px 미만은 연락 링크가 위·저작권이 아래, 이상은 왼쪽 저작권·오른쪽 연락 링크다(T07). DOM 순서는 연락 링크가 먼저이고 640px 이상에서 `row-reverse`로 배치한다. 목록 이름은 「連絡先」/`Contact`. 값이 임시이면 서비스 이름 뒤에 「（仮）」 표식을 붙인다. 위 구분선은 장식이다.

### 대비 (헤더·푸터, T03에서 Chromium 계산 색으로 측정)

모두 기존 토큰 조합이다. 단위 `:1`, 바탕은 `background`.

| 요소 | 조합 | 라이트 | 다크 |
| --- | --- | --- | --- |
| 사이트 이름, 현재 내비게이션·현재 언어 글자 | text | 17.25 | 16.18 |
| 내비게이션 링크, 푸터 글자 | text-muted | 6.63 | 7.79 |
| 언어 링크 | accent | 4.74 | 8.14 |
| 현재 위치 밑줄(UI) | accent | 4.74 | 8.14 |
| 테마 버튼 아이콘 / 마우스를 올렸을 때(surface 위) | text | 17.25 / 18.19 | 16.18 / 14.72 |
| 테마 버튼 경계(UI) | text-muted | 6.63 | 7.79 |
| 포커스 표시(UI) | accent | 4.74 | 8.14 |
| 본문 바로가기 글자 / 바탕과의 경계 | on-accent·accent / accent | 5.00 / 4.74 | 8.14 / 8.14 |

### 모션

내비게이션 링크 색, 테마 버튼 배경의 120ms 전환만 있다. `prefers-reduced-motion: reduce`에서는 끈다.

## 5. Home (T04)

`src/components/pages/HomePage.tsx`(React 화면), 진입점 `src/layouts/HomeLayout.astro`(콘텐츠 조회·스크립트). 콘텐츠 값은 `src/content/`(조회는 `src/lib/content.ts`), UI 문구는 `src/i18n/ui.ts`의 `home.*`·`skill.*`·`project.*`에서 가져온다.

### 섹션 구성 (T21 에디토리얼 레이아웃, 2026-12-27)

순서: 히어로 → 일하는 방식 3칸(T23) → 01 기술 띠 → 02 숫자 띠 → 03 대표 프로젝트 → 04 경력 요약 → 05 연락 띠. 섹션마다 `<section aria-labelledby>`이고 제목은 h1(히어로 이름) → h2(섹션) → h3(카드·행)다. T04의 「히어로 → 핵심 기술 → 대표 프로젝트」를 2026-12-27 사용자 요청으로 바꿨다(`docs/tasks/T21-editorial-home.md`).

| 섹션 | 구성 |
| --- | --- |
| 히어로 | 점 이름(T23, 아래 "점 이름") → 영문 라벨(모노, 12px, 장식 `aria-hidden`) → 큰 표어 3줄(`home.hero.motto`, 700, `clamp(3.5rem, 1rem + 13vw, 12.5rem)`, 가운데 줄 accent, 다 끝난 모습은 가운데 줄이 화면 폭 accent 띠 + on-accent 글자이고 VERIFY. 마침표가 accent, 장식 `aria-hidden`, 효과는 아래 "표어 효과") → 스크롤 연동 화면에서만 진행 표시 3칸(`home.hero.stages`) → 왼쪽: h1 이름 → 직함(accent) → 한 줄 소개(디코딩) → 연락 버튼 3개(메일·LinkedIn·GitHub, T04와 같음). 오른쪽: NOW 칸(현재 프로젝트의 기간·제목·요약·기술, 링크 없음) |
| 일하는 방식 3칸 | T23. 위 선(1px text) 아래 3칸(섹션 폭 44rem 미만은 세로로 쌓음. 컨테이너 쿼리라 글자를 키우면 rem도 커져 한 열로 접힌다): 칸 제목(h3, 700, `clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)`, 가운데 칸만 accent) → 본문(15px, text-muted, 줄 높이 1.85). 섹션 제목 h2 「仕事の進め方」는 화면에 보이지 않는다(`.sr-only`). 문구는 `home.principles` |
| 01 기술 띠 | 영문 라벨 → h2 「使用技術」 + 소개 → 일시정지 버튼 → 모든 기술(`skills.yaml` 순서, 로고 + 이름)이 왼쪽으로 흐르는 띠 |
| 02 숫자 띠 | accent 배경 + on-accent 글자. h2 「数字で見る経歴」 + 4개: 실무 프로젝트 수, 가장 이른 시작 연도, 기술 수, AI 도구 수. 모두 콘텐츠에서 센다 |
| 03 대표 프로젝트 | 영문 라벨 → h2 「代表プロジェクト」 + 소개 + 「すべてのプロジェクト ↗」 → 대표 3건의 기간 타임라인 행(T24, §7 "기간 타임라인". 기술 칩 없음) |
| 04 경력 요약 | surface 배경. h2 「経歴」 + 「経歴を詳しく見る ↗」(→ About) → 실무 프로젝트 목록(`<ol>`, 시작이 늦은 순): 기간(모노) / 제목(상세 링크) / 역할(accent) |
| 05 연락 띠 | 띠 색(`--color-band*`). 영문 라벨 → h2 2줄 + 연락 소개 문단 → DIRECT(라벨 줄 오른쪽에 복사 결과) : 메일 주소(모노, 링크) + 복사 버튼(`copy-button.ts`, Contact와 같은 동작) / CHANNELS: 연락 링크 |

- h1은 이름이다(T04와 같음). 표어·영문 라벨은 장식이라 접근성 트리에 넣지 않는다. 섹션 제목은 h2 일본어·영어 문구다.
- 번호 라벨(`01 / TECH STACK` 등)과 표어는 두 언어가 같은 영문이며 `lang="en"`이다.
- 기술 띠: HTML은 멈춘 상태로 나간다. 첫 목록만 `.container`와 같은 폭에서 여러 줄로 펼쳐지고, 기술명도 폭이 모자라면 이름 안에서 줄을 바꾼다(글자 확대 때 잘리지 않게). 일시정지 버튼(`aria-pressed`, `src/scripts/marquee.ts`)을 보이고 연결한 뒤에만 스크립트가 `data-animate="true"`를 붙여, 모션을 허용한 환경에서 같은 목록 2개(두 번째는 `aria-hidden`)를 이어 48초에 한 바퀴 흘린다. 그래서 JS가 없으면 움직이지 않는다(WCAG 2.2.2). 마우스를 올리면 잠시 멈추고, 버튼을 누르면 흐름을 멈추고 전체 목록을 다시 펼친다(한 바퀴를 기다리지 않고 모두 볼 수 있게). `prefers-reduced-motion: reduce`에서는 흐르지 않고 버튼도 숨긴다. 기술 태그는 테두리 없이 큰 글자(20px, 700)와 24px 로고로 보인다.
- 섹션 사이 여백 64px, 섹션 머리와 본문 사이 32px. 띠(숫자·경력·연락)는 화면 폭 전체 배경이고 내용은 `.container` 폭이다.
- 375×667px에서 첫 화면은 표어와 이름까지다(연락 버튼은 스크롤 아래). T04의 "행동 링크가 첫 화면에 들어온다"는 T21에서 바꿨다.

### 점 이름 (T23)

`src/components/NameField.tsx`, `src/scripts/name-field.ts`. 히어로 맨 위, 장식(`aria-hidden`, 이름은 h1에 있음).

- 영어 프로필 이름(`profile/en.yaml`의 name, 두 언어 공통)을 700, `min(clamp(3rem, 1rem + 6.5vw, 7.5rem), (100vw - 2 × 16px) / 6.6)`로 한 줄에 내보낸다(이름은 약 6.46em).
- 스크립트가 글자마다 잰 자리에 같은 글꼴로 그려 채워진 칸을 고르고(간격 `max(3px, 글자 크기 / 26)`), 겹쳐 둔 캔버스에 점(text 색, 약 4%는 accent)으로 다시 그린 뒤 글자를 숨긴다(`data-ready`, 그리기에 성공한 뒤에만). JS가 없으면 글자 그대로이고, 샘플 캔버스를 쓸 수 없거나 픽셀 읽기가 실패하거나 뽑은 점이 없으면(처음·크기 변경 때 모두) 캔버스를 비우고 글자로 되돌린다. 캔버스는 절대 위치라 상자 크기가 바뀌지 않는다.
- 등장: 흩어진 점이 왼쪽부터 차례로 제자리로 모인다(약 1.2초). 커서: 마우스·펜 포인터 근처(반경 `max(60px, 글자 크기 × 0.75)`) 점이 밀려났다가 돌아온다. 움직임이 끝나면 그리기를 멈추고(포인터가 멈춰 있어도 점이 안정되면 멈추고, 포인터가 움직이거나 나가면 다시 시작), 화면 밖에서는 그리지 않는다. reduced-motion으로 바뀌면 예약된 프레임과 포인터를 지우고 제자리 점으로 되돌린다(변경 이벤트보다 먼저 돌아간 프레임도 설정을 다시 확인한다). 그리기(`fill`)가 실패하면 글자로 되돌리고, 다음 테마 변경 때 점을 다시 뽑는다.
- 첫 그리기는 글꼴 로딩 뒤 `requestIdleCallback`으로 미룬다. 테마 버튼(`themechange`)·시스템 색 설정이 바뀌면 다시 칠한다. 폭이 바뀌면 점 자리를 다시 뽑는다.
- reduced-motion: 등장·커서 반응 없이 제자리 점만 그린다.

### 표어 효과 (T25 스크롤 파이프라인, T23 효과를 대체)

`src/components/HomeMotto.tsx`, `src/scripts/motto.ts`. 글자 크기·줄 높이·자간은 T21 값 그대로이고, 효과는 transform·clip-path·속성(채움 여부)만 바꾼다. 세 줄이 일하는 순서다. 진행 0~1 하나로 움직인다.

- 0~0.34 BUILD.: 글자 블록이 위(-150%)에서 -10°/12° 기운 채 떨어져 옅은 윤곽 자리(text 22%)에 놓인다. 놓이면 윤곽을 지운다.
- 0.36~0.62 WITH AI: 화면 폭 accent 띠와 그 위 on-accent 글자가 화면 왼쪽부터 같은 x까지 드러난다(clip-path). 띠 폭은 `.heroDeco`(크기 컨테이너)의 `100cqw`라 가로 넘침이 없다. 띠는 글자 위아래로 약 0.055em씩 남긴다.
- 0.66~0.92 VERIFY.: 윤곽선 글자(text, `max(1px, 0.01em)`)가 왼쪽부터 하나씩 채워진다. 마침표는 accent.
- 진행 방법: 스크롤 연동(`(prefers-reduced-motion: no-preference) and (min-width: 64rem) and (min-height: 42rem)`)에서는 표어와 진행 표시(01 BUILD / 02 WITH AI / 03 VERIFY, 모노 12px, 개수 + 2px 막대)를 `position: sticky`(위 24px)로 고정하고, 그 아래 빈 구간(110vh)을 지나는 비율로 WITH AI·VERIFY.를 진행한다(위로 되돌리면 되돌아감). BUILD.는 들어오자마자 시간으로 약 1.4초. 그 밖의 화면은 고정 없이 시간으로 끝까지 약 3.6초 진행하고 멈춘다.
- 고정·빈 구간·진행 표시·처음 상태(진행 0)는 CSS media(`scripting: enabled` 포함)로 처음부터 정한다. 스크립트가 붙을 때 아래 내용이 밀리지 않는다.
- HTML은 다 끝난 모습이다. reduced-motion·JS 없음에서는 그대로이고 고정·빈 구간이 없다. 실행 중 바뀌면 예약된 프레임을 취소하고 inline 값을 지워 다 끝난 모습으로 돌아간다. 강제 색상에서는 띠·흰 글자를 빼고 줄 글자만 둔다.
- 스크롤 연동에서는 빈 구간만큼 이름(h1)·연락 버튼까지 스크롤하는 거리가 늘어난다(choi가 목업 메모를 보고 C안을 골랐다). 375×667은 스크롤 연동 조건에 들지 않아 첫 화면에 표어와 h1이 들어온다.
- CLS: 로컬 Lighthouse 13 Home 3회 중앙값 `/ja/` desktop 0.005·mobile 0.002, `/en/` desktop 0.017·mobile 0.009(T25). 글자는 줄 위 끝에 맞춘다(`vertical-align: top`, T23).

### 전환점별 배치

| 폭 | 배치 |
| --- | --- |
| 640px 미만 | 히어로 위 여백 48px. NOW 칸은 연락 버튼 아래. 숫자 2열, 경력 항목은 기간·제목·역할을 세로로 쌓는다 |
| 640px 이상 | 히어로 위 여백 64px. 경력 항목의 기간 11rem / 제목 / 역할 12rem 3칸은 화면 폭이 아니라 목록 폭 36rem 이상일 때다(컨테이너 쿼리, T23 리뷰: 640px·루트 32px에서 가운데 칸이 0px이 되어 제목·역할이 잘렸다) |
| 1024px 이상 | NOW 칸이 이름·연락 버튼 오른쪽. 숫자 4열 |

03 대표 프로젝트의 행 배치는 화면 폭이 아니라 목록 폭(컨테이너 쿼리)으로 바뀐다(§7 "기간 타임라인").

### 대비 (T21 띠)

| 요소 | 조합 | 라이트 | 다크 |
| --- | --- | --- | --- |
| 숫자 띠 글자 | on-accent / accent | 5.00 | 8.14 |
| 연락 띠 본문 | on-band / band (`#f7f9fc`/`#121619`, 다크 `#e8ecf2`/`#141a24`) | 17.25 | 14.72 |
| 연락 띠 라벨·소개 | band-muted / band (`#aab3bd`, 다크 `#9ca6b4`) | 8.57 | 7.09 |
| 복사 버튼 | band-accent / band (`#78a9ff`) | 7.72 | 7.41 |

### 프로젝트 카드 (T24에서 삭제)

T04~T23의 카드(`ProjectCard`)는 T24(2026-12-28 사용자 결정)에서 기간 타임라인 행으로 바꿨다. 행 구성은 §7 "기간 타임라인". 카드의 정보(期間·担当工程·役割·成果·技術)는 행에서도 모두 펼쳐 보인다(担当工程은 맡은 공정 이름만, 다섯 공정 표시는 상세).

### 대비 (Home)

새 토큰 조합은 없다. 모두 §2 대비 표의 기존 조합이다. 단위 `:1`.

| 요소 | 조합 | 라이트 | 다크 |
| --- | --- | --- | --- |
| 직함, 「すべてのプロジェクト」 링크 | accent / background | 4.74 | 8.14 |
| 한 줄 소개 | text / background | 17.25 | 16.18 |
| 범례 문구 | text-muted / background | 6.63 | 7.79 |
| 행 요약·라벨 | text-muted / background·surface(hover) | 6.63·7.00 | 7.79·7.09 |
| 행 값·성과 | text / background·surface(hover) | 17.25·18.19 | 16.18·14.72 |
| 채운 태그(주력) | on-accent / accent | 5.00 | 8.14 |
| 테두리 태그 경계(UI) | text-muted / background·surface | 6.63·7.00 | 7.79·7.09 |

### 한 줄 소개 디코딩 (컨셉 1, T08)

`src/scripts/hero-decode.ts`. 한 줄 소개 문단(`data-decode`)에만 적용한다.

- Home을 열 때마다 1회, 약 1초(1000ms) 재생한다. 앞에서부터 글자가 확정되고(ease-out), 확정되지 않은 글자는 50ms마다 임의 글자로 바뀐다. 헤더 언어 전환은 다른 언어의 Home으로 이동하므로 그때 다시 재생된다. 다른 페이지에는 없다.
- 임의 글자: 글자·숫자만 바꾸며 폭을 유지한다. 전각 문자(가나·한자·한글·전각 영숫자)는 전각 가타카나, 반각 문자(영숫자·반각 가나)는 영문 대문자·숫자. 공백·구두점·괄호는 그대로이고 글자 수는 바뀌지 않는다.
- 접근성: 최종 문구 문단은 그대로 두고(`.is-decoding`은 위치 기준만 정함), 문단 안의 내용(문절 span 포함)을 복제한 장식용 겹침 요소(`.decode-overlay`, `aria-hidden="true"`, `pointer-events: none`, `user-select: none`)가 페이지 배경(`--color-background`)으로 문단을 덮고 그 위에 임의 글자를 그린다. 접근성 트리·복사·HTML에는 처음부터 최종 문구만 있다. 재생이 끝나면 겹침 요소를 지운다.
- 겹침 요소는 문단 위 절대 위치(`inset: 0`, 넘침은 자름)라 문단 크기가 바뀌지 않는다. T08 시점 Home의 CLS 0.32~0.37은 디코딩과 무관한 글꼴 교체 때문이었고, T11 가나 글꼴 preload로 0.1 이하가 되었다(§2 타이포그래피).
- LCP
  - T11 측정(그때는 최종 문구를 투명하게 해 가림): 모바일 폭(412px)에서는 한 줄 소개가 LCP 요소라, 재생이 끝나 최종 문구가 보이는 시점이 LCP가 되었다(Playwright, 지연 150ms·1.6Mbps, 5회 중앙값: 재생 약 1.59s, reduced-motion으로 재생하지 않으면 약 0.66s). 1280px에서는 h1이 LCP 요소라 차이가 없다. Lighthouse 12 모바일 LCP는 1.2~1.7s(3회 중앙값 1.67s)였다.
  - T16 CI(Lighthouse 13): 디코딩 스크립트가 첫 페인트보다 먼저 실행되는 회차만 LCP가 재생 끝(관측 약 1.08s, 모바일 시뮬레이션 약 4.4s, Performance 85)이 되고, 나중에 실행되면 첫 페인트(약 0.76s, 100)였다. 로컬 10회 중 2회였고, CI에서 3회 중 2회가 걸려 기준(중앙값 90)을 넘지 못한 적이 있다.
  - 그래서 최종 문구를 투명하게 하지 않고 겹침 요소의 배경으로 덮는다(2026-11-01 사용자 결정). 당시 로컬 10회에서는 모두 첫 페인트가 LCP였고 성능은 100점이었다. 화면은 그대로다: 라이트·다크 × 412·1280px × ja·en × 재생 0·300·600ms·끝, 강제 색상의 캡처가 바꾸기 전과 픽셀 단위로 같다. 최종 문구가 다 보이는 때는 여전히 재생 끝(약 1초 뒤)이며, LCP는 그 시점을 재지 않는다.
  - 이후 일본어 모바일에서 임의 글자의 폭이 달라지면 복제한 문단 전체가 본문보다 큰 LCP 후보로 다시 잡히는 경우를 확인했다. 장식용 `.decode-overlay` 안에서만 문절을 `inline-block`으로 나누고 너비를 부모 안으로 제한한다. 본문의 문절은 접근성 트리에 공백이 생기지 않게 기존 `inline`을 유지한다.
- JS가 없거나 `prefers-reduced-motion: reduce`이거나 탭이 숨겨진 채 열리면 재생하지 않는다. 재생 중 탭이 숨겨지면 바로 최종 상태로 끝낸다.

### 카드 틸트 (컨셉 2, T08 → T24에서 삭제)

`card-tilt.ts`는 T24에서 카드와 함께 지웠다. 행에는 기울기 대신 hover 표시(§7 "기간 타임라인")가 있다. 기록: 조건은 `(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`의 마우스, 최대 4°와 `translateY(-4px)`였다.

### 모션

행동 링크는 기존 `.button`(떠오름 120ms·그림자 200ms)을 그대로 쓰며 `prefers-reduced-motion: reduce`에서 꺼진다(T02). 한 줄 소개 디코딩(T08)은 위 절. 점 이름·표어 효과(T23)도 위 절이며 reduced-motion에서 움직이지 않는다. reduced-motion에서는 디코딩·포커스 떠오름이 모두 꺼진다. 대표 프로젝트 행의 hover 전환과 행 → 상세 전환은 §7 모션(T24).

## 6. About (T05)

`src/components/pages/AboutPage.tsx`(진입점 `src/layouts/AboutLayout.astro`)와 하위 컴포넌트 `CareerTimeline.tsx`, `SkillStack.tsx`, `CertificationList.tsx`. 콘텐츠 값은 `src/content/`(조회는 `src/lib/content.ts`의 `getAboutContent`), UI 문구는 `src/i18n/ui.ts`의 `pages.about.*`·`about.*`·`skill.*`에서 가져온다.

### 섹션 구성

순서: 페이지 머리 → 職歴 → 技術スタック → 資格. 섹션마다 `<section aria-labelledby>`이고 제목은 h1(페이지 이름) → h2(섹션) → h3(회사·분류)다.

| 섹션 | 구성 |
| --- | --- |
| 페이지 머리 | h1 「経歴」/`About`(페이지 이름, T03 규칙) → 한 줄에 프로필 이름(20px, 700)과 직함(text-muted). 좁으면 두 줄로 내려간다 → 이력서 링크 목록(`<ul>`) |
| 職歴 | h2 + 타임라인(`<ol>`, 최신이 위, 콘텐츠의 `order` 순). 항목: 기간 → 회사명(h3) → 직무(text-muted) → 성과(`<ul>`) |
| 技術スタック | h2 + 범례 문구(Home과 같은 `skill.legend`) + 분류 블록 그리드. 블록: 위쪽 가는 구분선(border) + h3 + 태그 목록(`<ul>`, `SkillTag`). 분류·기술 순서는 `skills.yaml` 배열 순서 |
| 資格 | h2 + `<dl>`(시안 A, `docs/CONTENT.md` "자격증 표기 규칙"). 자격증이 0건이면 섹션을 출력하지 않는다 |

- 이력서 링크는 콘텐츠의 `resumes`가 있을 때만 출력한다. 없으면 빈 `<ul>`·빈 여백 없이 아무것도 출력하지 않는다. 첫 링크는 `.button--primary`, 나머지는 `.button`이고, 링크 앞에 내려받기 아이콘(인라인 SVG, `aria-hidden="true"`)을 둔다. 링크 문구(콘텐츠 값)에 「（PDF）」/`(PDF)`를 넣어 파일 형식을 알린다.
- 기술 스택 분류 h3: 영어가 아닌 페이지는 그 언어 분류 이름 옆에 영어 이름(모노스페이스 12px, 400, text-muted, `lang="en"`)을 보조로 붙인다. 영어 페이지는 영어 이름만 쓴다.

### 전환점별 배치

| 폭 | 배치 |
| --- | --- |
| 640px 미만 | 머리 위 여백 48px. 타임라인 기간은 회사명 위. 기술 스택 1열 |
| 640px 이상 | 머리 위 여백 64px. 타임라인 기간은 왼쪽 열(11rem, 열 간격 32px). 기술 스택 2열(열 간격 48px, 줄 간격 32px) |

- 섹션 사이 64px, 섹션 제목(또는 범례)과 본문 사이 24px, 이름·직함 줄과 이력서 링크 사이 24px.
- 1024px에서 바뀌는 배치는 없다.

### 경력 타임라인 (`src/components/CareerTimeline.tsx`)

- 점: 지름 14px, 중심을 기간 첫 줄 가운데에 맞춘다(위 6px). 현재 재직(`current: true`)은 accent로 채운 점, 나머지는 text-muted 2px 테두리 점이다.
- 세로선: 폭 2px, border 색. 이 항목의 점 중심에서 다음 항목의 점 중심까지 잇고, 마지막 항목 아래로는 늘이지 않는다.
- 선·점은 `::before`/`::after` 장식이라 접근성 트리에 나오지 않는다. 현재 재직 여부는 기간 문구(「現在」/`Present`)가 전한다.
- 기간: 14px, text-muted, 글꼴 `'IBM Plex Mono', var(--font-sans)`. 「現在」 같은 일본어가 섞이므로 일반 `monospace`로 넘어가 일본어 Windows에서 MS ゴシック가 쓰이지 않게, 모노스페이스 글꼴 다음에 본문 글꼴로 넘긴다.
- 모든 항목을 펼쳐 보인다. 아래 스크롤 강조는 선·점 색만 바꾸며, 효과가 없을 때의 화면(T05)이 최종 상태다.

### 스크롤 강조 (컨셉 5, T09)

`CareerTimeline.module.css`의 CSS 스크롤 기반 애니메이션만 쓴다(JS 없음).

- 기준선은 화면 가운데 가로선이다. 항목(`li`)마다 이름 있는 view timeline(`view-timeline: --timeline-item block`, `view-timeline-inset: 50%`)을 만들고 선(`::before`)과 점(`::after`)이 같은 timeline을 따른다. 의사 요소에 `view()`를 직접 주면 각자 자기 박스를 추적하기 때문이다.
- 선: 화면 가운데가 이 항목의 점에서 다음 항목의 점으로 가는 동안(`animation-range: cover 0% cover 100%`) border 색 선 위에 accent 선이 위에서 아래로 채워진다(`background-size`, 크기·위치는 바뀌지 않음).
- 점: 화면 가운데가 점에 닿으면(`cover 0%` ~ `cover 2%`) 테두리가 text-muted에서 accent가 된다. 앞 항목의 선이 다 채워지는 때와 같다. 현재 재직의 채운 점은 처음부터 accent다.
- 스크롤 위치에 묶인 상태라 되돌리면 되돌아가고, 페이지를 열 때 이미 화면 가운데보다 위에 있는 항목은 채워진 채로 보인다. 페이지 끝에서는 모든 선·점이 강조된다(1280×800·1280×1200·375×667 확인). 타임라인 아래 내용(기술 스택·자격증·푸터)이 화면 높이의 절반보다 짧아지면 마지막 항목에 닿지 못할 수 있으므로 원고 반영 때 다시 확인한다(2026-10-31 사용자 결정으로 가운데 기준 유지, `docs/PLAN.md` §8).
- 글자(기간·회사명·직무·성과)의 색·불투명도·위치는 바꾸지 않는다. 시안의 "흐린 글자가 나타남"은 멈춘 위치에서 대비 기준 아래로 남을 수 있어 적용하지 않았다.
- 적용 조건: `@supports (animation-timeline: view()) and (animation-range: entry)`이고 `@media screen and (prefers-reduced-motion: no-preference)`. 지원하지 않는 브라우저, reduced-motion, 인쇄에서는 T05 화면 그대로다.
- `animation` 단축 속성을 쓰면 빌드 압축(Lightning CSS)이 `animation-timeline`까지 단축 속성에 합쳐 Chromium이 규칙을 버린다(2026-10-31 확인). 개별 속성(`animation-name`, `animation-duration: auto` 등)으로 쓴다.
- 브라우저 지원(MDN browser-compat-data `css.properties.animation-timeline`·`view-timeline`·`view-timeline-inset`·`animation-range`, 2026-10-31 확인): Chrome·Edge 115, Safari 26, Firefox 159. 출처: [MDN animation-timeline](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline), [browser-compat-data](https://github.com/mdn/browser-compat-data/blob/main/css/properties/animation-timeline.json). 이 환경에서는 Chromium만 실제로 확인했다.

### 자격증 행 (`src/components/CertificationList.tsx`)

- 행: 그리드 `7rem | 나머지`(열 간격 24px, 위아래 12px), 목록 위와 각 행 아래에 가는 구분선(border). 목록 최대 폭 48rem. 320px에서도 두 열을 유지한다.
- 취득: `<dt>` 연월(모노스페이스 14px, text-muted), `<dd>` 이름.
- 학습 중: `<dt>` 「学習中」/`Studying`(14px, 700, accent), `<dd>`는 UI 문구 템플릿 `about.certifications.studyingName`(「{name} 取得に向けて学習中」/`Studying for {name}`)에 이름을 넣은 문장이다. 학습 중은 0~1개이고 맨 끝에 둔다(콘텐츠 검사).

### 대비 (About)

새 토큰 조합은 없다. 모두 §2 대비 표의 기존 조합이며 바탕은 background다. 단위 `:1`.

| 요소 | 조합 | 라이트 | 다크 |
| --- | --- | --- | --- |
| 이름, 회사명, 성과, 분류 이름, 자격증 이름 | text / background | 17.25 | 16.18 |
| 직함, 기간, 직무, 범례, 분류 영어 이름, 취득 연월 | text-muted / background | 6.63 | 7.79 |
| 「学習中」 라벨, 이력서 테두리 버튼 글자·경계 | accent / background | 4.74 | 8.14 |
| 이력서 주 버튼, 채운 태그(주력) | on-accent / accent | 5.00 | 8.14 |
| 타임라인 점 테두리 | text-muted / background | 6.63 | 7.79 |
| 타임라인 강조 점 테두리·채운 선(T09) | accent / background | 4.74 | 8.14 |

- 타임라인 세로선, 분류 구분선, 자격증 구분선은 border(장식용, §2)다. 정보를 전하지 않으므로 UI 경계 기준(3:1)의 대상이 아니다.

### 모션

이력서 링크는 기존 `.button`(떠오름 120ms·그림자 200ms)을 그대로 쓰며 `prefers-reduced-motion: reduce`에서 꺼진다(T02). 경력 타임라인의 스크롤 강조(T09)는 시간 기반 전환이 아니라 스크롤 위치에 묶인 선·점 색 변화이며, reduced-motion에서 꺼진다(위 절).

## 7. Projects (T06)

목록 `src/components/pages/ProjectsPage.tsx`(진입점 `src/layouts/ProjectsLayout.astro`), 상세 `src/components/pages/ProjectDetailPage.tsx`(진입점 `src/layouts/ProjectDetailLayout.astro`, 라우트 `src/pages/{ja,en}/projects/[slug].astro`), 担当工程 `src/components/PhaseList.tsx`. 콘텐츠 값은 `src/content/projects/`(조회는 `src/lib/content.ts`의 `getProjectsContent`·`getProjectPages`), UI 문구는 `src/i18n/ui.ts`의 `pages.projects.*`·`projects.*`·`project.*`에서 가져온다. 시안: claude.ai 디자인 캔버스 "T06 Projects 시안"(비공개, 2026-10-30 사용자 확인).

### 목록 구성

순서: 페이지 머리 → 実務プロジェクト(기간 타임라인) → 個人開発. 섹션마다 `<section aria-labelledby>`이고 제목은 h1(페이지 이름) → h2(섹션) → h3(행·카드)다. T06의 「代表 → その他」 두 묶음은 T24(2026-12-28 사용자 결정, B안)에서 시작이 늦은 순 한 목록으로 바꿨다. 대표 프로젝트는 행 안의 「代表プロジェクト」 표시로 구분한다.

| 섹션 | 구성 |
| --- | --- |
| 페이지 머리 | h1 「プロジェクト」/`Projects`(페이지 이름, T03 규칙) → 소개 문단(text-muted, 최대 40em) |
| 実務プロジェクト | h2 → 기술 칩 → 기간 타임라인(아래). 순서는 시작이 늦은 순 |
| 個人開発 | h2 → 번역 확장·GitHub 도구 카드(`PersonalProjects`, T24에서 바꾸지 않음) → 그 밖의 개인 프로젝트가 있으면 기간 타임라인(칩 없음) |

### 기간 타임라인 (`src/components/ProjectTimeline.tsx`, T24)

Projects 実務 목록과 Home 03이 쓴다. 기간 계산은 `src/lib/timeline.ts`다.

- 축: 모든 프로젝트 가운데 가장 이른 시작 연도 1월 ~ 가장 늦은 끝 연도 12월(끝이 없는 「現在」는 빌드한 달). 모든 행이 같은 축이라 기간을 세로로 비교할 수 있다. 눈금은 1년마다 border 색 세로선이다.
- 막대: accent, 알약 모양, 최소 6px. 진행 중이면 오른쪽 끝에 점(퍼지는 애니메이션 1.6초 반복). 막대·축·연도 글자는 장식(`aria-hidden`)이고, 같은 정보가 기간 글자(모노)에 있다.
- 행(`<ol>` 안 `article[data-project]`): 번호(모노, accent, `aria-hidden`) → 제목(h3, 18px 700, 상세 링크) → 기간(모노 12px) + 「代表プロジェクト」 → 요약(text-muted) → 役割(accent 700) · 맡은 공정 이름(「設計 · 開発 · テスト」, 라벨은 시각적으로 숨김) → 成果(대표 프로젝트만, 왼쪽 accent 2px 선) → 技術 배지(작은 크기, 라벨은 시각적으로 숨김) → 기간 막대 → 화살표(장식). 화면 순서와 HTML 순서는 같다.
- 행 전체가 상세 링크다(카드와 같은 늘린 링크 `::after`). 장식 축 칸은 `pointer-events: none`이라 막대·축을 눌러도 상세로 간다(T24 검수: 축이 링크 위를 덮어 막대를 눌러도 이동하지 않았다). Tab은 행마다 한 번 멈추고 포커스 링(2px accent)은 행 안쪽에 그린다. 기술 배지는 늘린 링크 위(`z-index: 1`)라 눌러도 이동하지 않는다.
- hover: 행 배경 surface, 제목 밑줄, 막대 굵어짐(12px → 18px, 넓은 배치), 화살표 6px 오른쪽(200ms). 키보드 포커스에서도 화살표가 움직인다.
- 배치(컨테이너 쿼리, 목록 폭 기준): 52rem 미만은 번호 / 정보 / 화살표 3칸이고 막대는 정보 아래(축 양 끝 연도 표시). 52rem 이상은 번호 2.75rem / 정보 최대 24rem / 축 / 화살표 4칸이고 목록 위에 연도 머리줄이 칸에 맞춰 보인다. 글자를 키우면 rem이 커져 좁은 배치로 접힌다.
- 목록 위 선은 1px text, 행 사이 선은 1px border다.

**기술 칩** (`src/content/project-filters.ts`, `src/scripts/project-filter.ts`): Projects 実務 목록 위. 「技術で探す」 + すべて·SQL·Java·AWS·Python·生成AI·COBOL(각 건수, 모노). 높이 44px 알약, 1px text-muted 테두리, 누른 칩은 text 면 + background 글자(`aria-pressed`). 칩을 누르면 그 기술을 쓰지 않은 행의 막대를 border 색, 번호를 text-muted로 바꾸고(진행 중 점은 text-muted로 남기고 애니메이션만 멈춤), 맞는 행의 기간 옆에 「該当」/`Match`(accent 면 알약, 12px 700)를 보인다. 색만으로 구분하지 않기 위함이다. **행은 숨기지 않는다**(AGENTS.md §7). 아래 알림 문구(`aria-live="polite"`)가 「SQLを使ったプロジェクト：5件（帯を青で表示）」처럼 알린다. 칩은 JS가 켜진 문서(`html.js`, `BaseLayout`이 첫 페인트 전에 붙임)에서만 CSS로 보인다(JS가 없으면 칩이 없다). 처음에는 스크립트가 연결한 뒤 `hidden`을 풀었으나, 목록이 칩 높이만큼 밀려 모바일 CLS가 약 0.2가 되었다(T24 CI). 어떤 기술이 어떤 칩에 드는지는 `project-filters.ts`의 규칙(기술 이름 매칭, 生成AI는 AI 도구가 있으면)이다.

### 상세 구성

T24(2026-12-28)에서 목업 B안의 「목록에서 연 패널」 모양으로 바꿨다. 상세는 그대로 프로젝트마다 주소가 있는 페이지이고(검색·공유·뒤로 가기·JS 없는 열람), 가운데 한 열(최대 46rem, 컨테이너 쿼리 기준)에 놓는다.

순서: 위 줄 → 머리 → 期間·役割·チーム → 기간 막대 → 担当工程 → 技術 → 본문 4절 → 이전·다음 프로젝트. 제목은 h1(프로젝트 제목) → h2(4절)다.

| 영역 | 구성 |
| --- | --- |
| 위 줄 | 「← プロジェクト一覧」/`← All projects`(14px, 700, accent, 높이 44px. 화살표는 `aria-hidden`) + 오른쪽 순번 「06 / 08」(모노 14px, 현재 번호 accent). 숫자 표시는 `aria-hidden`이고 시각적으로 숨긴 「全8件中6件目」/`Project 6 of 8`(`project.detail.position`)이 읽힌다. 아래 1px text 선 |
| 머리 | 대표 프로젝트면 「代表プロジェクト」 표시(accent 1px 테두리 알약, 12px, 700, `<p>`) → h1 제목(문절 처리) → 한 줄 요약(text-muted, 640px 미만 15px, 이상 18px) |
| 期間·役割·チーム | 위아래 1px border 선 사이의 `<dl>`(라벨 12px 700 text-muted). 期間은 모노스페이스. `team`이 없으면 チーム을 출력하지 않는다 |
| 기간 막대 | 목록과 같은 축·막대(높이 12px, 장식 `aria-hidden`) + 아래 연도(모노 12px, 칸마다. 30rem 미만은 한 해 걸러 감춤) |
| 担当工程·技術 | `<dl>`: 担当工程(아래 `PhaseList`) / 技術(태그) |
| 본문 4절 | 課題 / 設計 / 結果 / 技術. 절마다 `<section aria-labelledby>` + h2. 절 번호 「01」~「04」(모노스페이스 14px, accent)는 `aria-hidden` 장식. 절 사이 48px |
| 이전·다음 | `<nav aria-label="ほかのプロジェクト">` 안의 링크 2개(라벨 12px 700 text-muted + 제목 700). 위에 가는 구분선. 순서는 목록 표시 순서(実務 시작이 늦은 순 → 개인 개발)이고 끝과 처음이 이어진다. 전체가 2건이면 다음만 둔다. 순번도 이 순서다 |

- 課題·設計: 본문 문단 + 요점 목록(있으면 `<ul>`). 結果: 지표 칸 목록(있으면 `<ul>`, surface 면, 왼쪽 4px accent 띠(T24, 목업의 KEY RESULT), 라벨 13px 700 text-muted, 값 본문 글꼴 700 22px/26px, `tabular-nums`) → 보충 문단(있으면). 技術: `<dl>`(라벨 13px 700 text-muted). 2026-12-28 현재 `result.metrics`가 있는 프로젝트는 없다.
- 지표 값과 절 번호는 굵은 모노스페이스를 쓰지 않는다. IBM Plex Mono는 400만 불러오므로(글꼴 CSS를 늘리지 않음) 700은 합성 글꼴이 되기 때문이다. 지표 값은 「削減」 같은 일본어가 섞이므로 본문 글꼴로 쓴다.
- `<title>`은 `프로젝트 제목 | 사이트 이름`(문절 배열은 이어 붙임), `<meta name="description">`은 한 줄 요약이다. 헤더 「プロジェクト」에 `aria-current="true"`(T03 접두어 비교), 언어 전환은 같은 slug의 다른 언어 상세로 간다.

여러 칸 배치는 화면 폭이 아니라 상세 열 폭(컨테이너 쿼리)으로 바뀐다. 루트 글꼴을 키우면 한 열로 접힌다(T24 검수: 640px·루트 32px에서 技術 라벨 열 9rem 때문에 값이 62px 넘쳤다. main부터 있던 문제). 技術 값·이전·다음 제목은 긴 낱말도 칸 안에서 줄을 바꾼다.

| 폭 | 배치 |
| --- | --- |
| 상세 열 36rem 미만 | 위 여백 24px(화면 640px 미만). 期間 전체 폭, 役割·チーム 2칸. 절 번호는 h2 위. 지표 칸 1열. 技術 라벨은 값 위. 이전·다음 1열 |
| 상세 열 36rem 이상 | 위 여백 32px(화면 640px 이상). 期間·役割·チーム 3칸 한 줄. 절 번호는 왼쪽 열(72px, 열 간격 16px). 지표 칸 2열. 技術 라벨 열 9rem. 이전·다음 2열(다음은 오른쪽 칸, 오른쪽 정렬) |

### 担当工程 (`src/components/PhaseList.tsx`)

- 다섯 공정(要件定義・設計・開発・テスト・運用 / `Requirements`·`Design`·`Development`·`Testing`·`Operations`)을 `src/content.config.ts`의 `PHASES` 순서로 모두 보여 주는 `<ol>`이다. 콘텐츠 파일의 `phases` 순서와 무관하다(조회 함수가 정렬).
- T24부터 상세에서만 쓰며 모양은 단계 하나다: 지름 32px 원 5개를 2px 선으로 잇는다. 맡은 공정은 accent로 채운 원 + 체크(on-accent, 인라인 SVG `aria-hidden`) + 글자 text 700, 맡지 않은 공정은 2px 점선 text-muted 원 + 글자 text-muted. 이웃한 두 공정을 모두 맡았을 때만 사이 선이 accent이고 나머지는 border다.
- 색만으로 구분하지 않는다. 채움·체크·점선 모양에 더해 공정마다 시각적으로 숨긴 상태 텍스트(「（担当）」「（担当外）」/` (handled)`·` (not handled)`)가 있어 접근성 트리에서 「要件定義 （担当）」처럼 읽힌다.
- 배치: 상세 열 폭 34rem 이상은 가로 5칸(원 아래 이름, 가운데 정렬), 그 미만은 세로로 쌓는다(원 오른쪽 이름, 세로 선). 컨테이너 쿼리라 글자를 키우면 세로로 바뀐다. T15에서 칸 모양이 640~719px 영어 공정 이름을 잘랐던 문제를 같은 방식으로 피한다.
- 목록 행에서는 다섯 공정을 그리지 않고 맡은 공정 이름만 글자로 보인다(T24).
- T06~T23의 칸 모양(`size="card"`·`"detail"`)은 T24에서 지웠다.

### 대비 (Projects)

새 토큰 조합은 없다. 모두 §2 대비 표의 기존 조합이다. 단위 `:1`.

| 요소 | 조합 | 라이트 | 다크 |
| --- | --- | --- | --- |
| 맡은 공정 체크 | on-accent / accent | 5.00 | 8.14 |
| 맡지 않은 공정 글자·점선 원(UI) | text-muted / background | 6.63 | 7.79 |
| 누른 기술 칩 | background / text | 17.25 | 16.18 |
| 「該当」 표시 | on-accent / accent | 5.00 | 8.14 |
| 기술 칩 테두리(UI) | text-muted / background | 6.63 | 7.79 |
| 행 포커스 링(행 안쪽) | accent / background·surface | 4.74·5.00 | 8.14·7.41 |
| 돌아가기 링크, 「代表プロジェクト」 표시, 절 번호 | accent / background | 4.74 | 8.14 |
| 소개 문단, 상세 요약 | text-muted / background | 6.63 | 7.79 |
| 개요 라벨 | text-muted / background | 6.63 | 7.79 |
| 지표·이전·다음의 라벨 | text-muted / surface | 7.00 | 7.09 |
| 본문, 지표 값, 이전·다음 제목 | text / background·surface | 17.25·18.19 | 16.18·14.72 |

- 기간 막대·축 눈금은 장식(`aria-hidden`)이라 대비 기준의 대상이 아니다. 칩으로 흐리게 한 막대(border 색)도 같다. 흐림 여부는 알림 문구로 알린다.
- 지표 칸·이전·다음 링크의 테두리, 개요 위아래 선, 이전·다음 위 구분선은 border(장식용, §2)다. 면의 구분은 글자와 배치로도 드러나므로 UI 경계 기준(3:1)의 대상이 아니다.

### 모션

행 hover(배경·막대 굵기·화살표 이동, 200ms), 칩 색 전환(200ms), 이전·다음 링크 경계 색 전환(200ms), 진행 중 막대 끝 점(1.6초 반복)이 있다(T24). `prefers-reduced-motion: reduce`에서 전환과 점 애니메이션이 모두 꺼지고 화살표도 움직이지 않는다. 카드 틸트(T08)는 T24에서 지웠다.

**행(카드) → 상세 전환 (컨셉 2, T08)**: JS 없이 CSS cross-document View Transitions(`src/styles/view-transitions.css`)로 만든다.

- `@view-transition { navigation: auto; }`는 Home·Projects 목록·프로젝트 상세에서만 불러온다. 이동 전후 문서가 모두 규칙을 가져야 전환되므로 이 세 페이지 사이(카드 → 상세, 「一覧へ戻る」, 이전·다음, 뒤로 가기)에서만 일어나고, About·Contact로 가는 이동에는 없다.
- 행 제목(h3, T24 전에는 카드 제목)과 상세 h1은 같은 `view-transition-name: project-title-<slug>`를 가져 제목이 상세 제목 자리로 옮겨 간다. 나머지는 기본 크로스페이드다. 시간 280ms, `--ease-standard`. slug는 `src/lib/content.ts`가 영문 소문자·숫자·하이픈만 허용한다(CSS 식별자로 쓰기 위함).
- `prefers-reduced-motion: reduce`에서는 `navigation: none`으로 끈다.
- 브라우저 지원([MDN browser-compat-data `css.at-rules.view-transition`](https://github.com/mdn/browser-compat-data/blob/main/css/at-rules/view-transition.json), [MDN `@view-transition`](https://developer.mozilla.org/en-US/docs/Web/CSS/@view-transition), 2026-10-31 확인): Chrome·Edge 126 이상, Safari 18.2 이상(iOS 포함). Firefox는 미지원이며 일반 페이지 이동이 된다. 폴리필은 두지 않는다.
- 느린 연결: Chromium에서 Slow 4G 수준(지연 562ms, 내려받기 180KB/s)으로 낮춰도 카드 → 상세와 뒤로 가기 모두 제목 전환이 짝지어졌다(2026-10-31, T08). 그래서 `<link rel="expect" blocking="render">`는 넣지 않았다. 상세 페이지가 무거워져 제목이 페이드로 바뀌면 다시 검토한다.

## 8. Contact (T07)

`src/components/pages/ContactPage.tsx`(진입점 `src/layouts/ContactLayout.astro`). 연락처 값은 `src/content/contact.yaml`(조회는 `src/lib/content.ts`의 `getContactContent`), UI 문구는 `src/i18n/ui.ts`의 `pages.contact.*`·`contact.*`에서 가져온다. 시안: claude.ai 디자인 캔버스 "T07 Contact 시안"(비공개, 2026-10-30 사용자 확인).

### 구성

순서: 페이지 머리 → 연락 수단 목록. 제목은 h1(페이지 이름) → h2(시각적으로 숨긴 「連絡方法」)다. 연락 폼 자리·비활성 폼·희망 조건 칸은 두지 않는다(2026-10-30 사용자 결정, 연락 폼은 단계 8).

| 영역 | 구성 |
| --- | --- |
| 페이지 머리 | h1 「連絡先」/`Contact` → 소개 문단(`intro`, text-muted, 최대 40em) |
| 연락 수단 목록 | surface 면 + border + 모서리 12px(그림자 없음) 안의 `<ul>`, 항목 사이 border 구분선. 최대 폭 46em. 항목: 라벨(13px 700 text-muted) → 주소 링크(모노스페이스, accent) → (메일만) 복사 버튼. 순서는 メール → `links` 배열 순서 |

- 메일은 `mailto:`, GitHub·LinkedIn은 같은 탭에서 연다. 주소 문자열은 URL에서 `https://`와 끝 `/`를 뺀 값이다.
- 값이 임시(`placeholder: true`)이면 주소 링크 밖에 「（仮）」/`(placeholder)`(14px, text-muted, 본문 글꼴)를 붙인다.

| 폭 | 배치 |
| --- | --- |
| 640px 미만 | 위 여백 48px. 항목은 라벨 → 주소(16px) → 복사 버튼을 위아래로 쌓는다(안쪽 여백 16px) |
| 640px 이상 | 위 여백 64px. 항목은 「라벨(9rem) \| 주소(18px) \| 복사 버튼」 한 줄(안쪽 여백 16px·24px) |

### 복사 버튼

- 테두리 버튼(accent 1px, accent 글자 14px 700, 모서리 8px, 높이 44px) + 복사 아이콘(인라인 SVG, `aria-hidden`). 보이는 문구 「コピー」/`Copy`, 접근 가능한 이름 「メールアドレスをコピー」/`Copy email address`(보이는 문구를 포함).
- 누르면 `navigator.clipboard.writeText`로 주소를 복사하고 아이콘을 체크로 2초 바꾼 뒤 되돌린다. 결과 문구 「コピーしました」/`Copied`(실패하면 「コピーできませんでした」/`Couldn't copy`)는 보이는 `role="status"` 영역에 2초 쓴 뒤 비운다. Contact는 버튼 위(14px), Home 연락 띠는 `DIRECT` 라벨 줄(12px)이다. 버튼 아래에 두면 버튼이 화면 아래 끝에 있을 때 문구가 가려지고, Home에서 버튼 옆에 두면 복사 버튼이 메일 주소 아래 줄로 내려가 Tab 순서가 화면 순서와 어긋난다. 결과 칸(`src/components/CopyStatus.tsx`)은 성공·실패 문구를 보이지 않게(`visibility: hidden`, `aria-hidden`) 겹쳐 두어, 그 폭·글자 크기에서 가장 긴 문구가 차지하는 크기만큼 처음부터 자리를 잡는다. 그래서 문구가 나타나도 버튼이 움직이지 않고, 글자를 키워도 칸 안에서 줄을 바꿔 카드 밖으로 나가지 않는다. 칸은 복사 버튼이 보일 때만 그린다. 버튼 문구는 바꾸지 않는다: 바꾸면 보이는 문구와 접근 가능한 이름이 어긋난다(WCAG 2.5.3, axe `label-content-name-mismatch`). 2026-12-27 T21 리뷰 지적으로 바꿨다(그전에는 버튼 문구를 바꾸고 결과는 시각적으로 숨긴 영역으로만 알렸다). Home 연락 띠도 같은 스크립트를 쓴다.
- 점진적 향상: HTML에는 `hidden`으로 두고, 클립보드 API를 쓸 수 있을 때(`navigator.clipboard`, 보안 컨텍스트)만 스크립트가 보인다. JS가 없으면 주소와 `mailto:` 링크만으로 연락할 수 있다. 스크립트는 `src/scripts/copy-button.ts`(Contact 레이아웃이 `<script>`로 넣음)이며 React island를 쓰지 않는다.

### 대비 (Contact)

새 토큰 조합은 없다. 모두 §2·§4·§7 대비 표의 기존 조합이다. 단위 `:1`.

| 요소 | 조합 | 라이트 | 다크 |
| --- | --- | --- | --- |
| 주소 링크, 복사 버튼 글자·테두리(UI) | accent / surface | 5.00 | 7.41 |
| 복사 버튼 오버 시 글자 | accent / background | 4.74 | 8.14 |
| 항목 라벨, 임시 표식 | text-muted / surface | 7.00 | 7.09 |
| 소개 문단, 푸터 연락 링크·저작권 | text-muted / background | 6.63 | 7.79 |

- 목록 상자 테두리와 항목 구분선은 border(장식용, §2)다.

### 모션

복사 버튼 배경 전환(120ms)만 있다. `prefers-reduced-motion: reduce`에서 끈다. 복사 후 문구 전환은 상태 표시라 유지한다.

## 9. 명령 팔레트·터미널 (컨셉 3·4, T10)

명령 정의는 `src/components/interactive/commands.ts` 하나이고, 팔레트(`Palette.tsx`)와 터미널(`Terminal.tsx`)은 그 목록만 쓴다. UI 문구는 `src/i18n/ui.ts`의 `command.*`, 콘텐츠 값과 URL은 `/<locale>/commands.json`(`src/lib/content.ts`의 `getCommandData`)에서 받는다. 시안: claude.ai 디자인 캔버스 "T10 명령 팔레트·터미널 시안"(비공개, 2026-10-31).

### 로딩

- 헤더 스크립트(`src/scripts/site-header.ts`: 테마 버튼 처리 + `src/scripts/command-launcher.ts`, `BaseLayout.astro`의 `<script>`가 넣음)가 모든 페이지에 들어간다. 런처는 ⌘K / Ctrl+K(Alt·Shift 없이, IME 변환 중 제외)와 헤더 버튼을 받아, 처음 열 때만 `mount.tsx`(React)와 `commands.json`을 함께 불러오고 CSS(`command-ui.css`)를 `<link>`로 붙인 뒤 연다. 두 번째부터는 다시 받지 않는다.
- 테마 버튼 스크립트를 헤더 스크립트로 합친 이유: `theme.ts`를 팔레트 UI와 공유하므로, 따로 두면 테마 버튼 스크립트·런처·`theme.ts` 청크 세 파일을 받게 된다. 한 모듈로 두면 팔레트 UI가 이 모듈에서 `theme.ts`를 가져다 써서 페이지가 받는 파일이 하나다.
- CSS를 일반 import하면 Astro가 런처를 넣은 모든 페이지에 `<link>`를 추가하므로 `?url`로 URL만 받아 열 때 붙인다.
- 같은 페이지의 다른 언어 URL은 서버에서 `switchLocalePath`로 계산해 헤더 버튼의 `data-alternate`로 넘긴다. 데이터 URL은 `data-src`.
- 실패하면(네트워크 등) 콘솔에 오류를 남기고, 다음에 열 때 다시 불러온다.

### 헤더 버튼 (`src/components/CommandButton.tsx`)

- 44×44px 검색 아이콘 버튼, 경계 1px text-muted, 마우스를 올리면 surface 배경(테마 버튼과 같은 모양). 언어 전환 앞에 둔다. 접근 가능한 이름 「コマンドパレットを開く」/`Open command palette`, `aria-keyshortcuts="Meta+K Control+K"`.
- JS가 없으면 동작하지 않으므로 `html.js`일 때만 보인다.

### 팔레트

- `<dialog>`를 `showModal()`로 연다(이름 「コマンドパレット」). 너비 35rem(좁은 화면은 좌우 16px 여백), 위 여백 `min(15vh, 7.5rem)`. 구성: 검색 줄(아이콘 + 입력란 56px) → 목록(넘치면 목록만 스크롤) → 아래 줄(키 안내 「↑↓ 選択 / Enter 実行 / Esc 閉じる」 + 「閉じる」 버튼). 터치 기기(`hover: none`)에서는 키 안내를 숨긴다.
- 항목 묶음과 순서: 「ページ」(ホーム·経歴·プロジェクト·連絡先, 힌트는 경로) → 「プロジェクト」(목록 순서, 힌트는 상세 경로) → 「操作」(다른 언어로 전환, ライトモード·ダークモード·システム設定に合わせる(적용 중이면 힌트에 「· 適用中」), メールアドレスをコピー(클립보드를 쓸 수 있을 때만), 이력서 PDF(`profile.resumes`가 있을 때만), ターミナルを開く).
- 검색: 공백으로 나눈 모든 단어가 표시 이름·힌트·검색어(`open about`, `terminal`, slug 등)에 부분 일치(대소문자 무시)하면 남긴다. 없으면 「「…」に一致する項目はありません」.
- 조작: ↑↓ 선택(끝에서 멈춤), Enter 실행(IME 변환 중에는 ↑↓·Enter 모두 IME에 맡김), 클릭 실행, 마우스 이동으로 선택, Esc·배경 클릭·「閉じる」·⌘K / Ctrl+K로 닫기. 입력이 바뀌면 첫 항목을 선택한다.
- 실행: 페이지·언어는 이동, 테마는 적용 후 닫기, 메일 복사는 닫은 뒤 화면 아래 알림(「コピーしました」 등, 2초, 다이얼로그 밖의 `role="status"`), 터미널은 팔레트를 닫고 터미널을 연다.
- 접근성: [APG 콤보박스](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) 패턴. 입력란 `role="combobox"`(이름 「ページや操作を検索」, 시각적으로 숨긴 label), 목록 `role="listbox"`(이름 「候補」), 묶음 `role="group"`(묶음 이름), 항목 `role="option"` + `aria-selected`, 선택은 `aria-activedescendant`. 남은 항목 수는 시각적으로 숨긴 `role="status"`(「15 件」)로 알린다.
- 선택 항목: accent 12%를 surface에 섞은 배경 + 2px accent 안쪽 외곽선(색만으로 구분하지 않음).

### 터미널

- 팔레트의 「ターミナルを開く」에서만 연다. `<dialog>`(이름 「ターミナル」), 너비 55rem, 높이 `min(37.5rem, 100dvh - 32px)`, 모노스페이스 14px. 구성: 제목 줄(`guest@choi: ~` 장식 + 닫기 버튼 44px) → 출력(`role="log"`, 줄이 적으면 아래에 붙음) → `$` 입력란(시각적으로 숨긴 label 「コマンド」) → 추천 명령 버튼(`help`·`whoami`·`skills`·`projects`·`contact`·`clear`, 높이 44px, 최소 폭 6.5rem 격자).
- 명령: `help`, `whoami`, `skills`(주력 기술에 `*`), `projects`(상세 링크), `contact`(메일·GitHub·LinkedIn 링크), `open <home|about|projects|contact>`, `lang <ja|en>`(둘 다 「移動します: 」 + 목적지 링크를 출력하고 바로 이동), `theme <light|dark|system>`, `clear`, `exit`. 대소문자·앞뒤 공백 무시. 모르는 명령은 error 색 「command not found: …」, 인자가 틀리면 사용법.
- 입력 줄(`$ 명령`)은 accent, 보조 출력은 text-muted. 링크는 실제 `<a>`(문자열로 HTML을 만들지 않음). ↑↓로 이번에 연 동안 실행한 명령을 불러온다(IME 변환 중 제외). 출력은 최근 200줄까지.
- 처음 열면 입력란에 포커스. 닫으면(Esc·닫기 버튼·`exit`·⌘K / Ctrl+K) 팔레트를 연 원래 위치로 포커스를 돌려보낸다.
- 출력 영역은 `tabIndex={0}`으로 Tab 순서에 들어간다(입력란 바로 앞). 포커스하면 안쪽 2px accent 외곽선이 보이고 ↑↓·PageUp·PageDown·Home·End로 스크롤한다. 출력이 텍스트뿐이면(`help`) 안에 포커스할 곳이 없어서다(T14, §11 "스크롤 영역").

### 대비 (T10)

단위 `:1`. 선택 항목 배경(accent 12% + surface, 라이트 `#E2ECFF` / 다크 `#202B3E`)이 새 조합이다.

| 요소 | 조합 | 라이트 | 다크 |
| --- | --- | --- | --- |
| 항목 이름, 터미널 출력 | text / surface | 18.19 | 14.72 |
| 힌트, 묶음 제목, 키 안내, 보조 출력 | text-muted / surface | 7.00 | 7.09 |
| 선택 항목 이름 | text / 선택 배경 | 15.31 | 12.00 |
| 선택 항목 힌트 | text-muted / 선택 배경 | 5.89 | 5.78 |
| 선택 항목 외곽선(UI) | accent / 선택 배경 | 4.21 | 6.04 |
| 터미널 입력 줄·링크·프롬프트, 포커스 외곽선 | accent / surface | 5.00 | 7.41 |
| 터미널 오류 | error / surface | 6.57 | 7.96 |
| 추천 명령 버튼 경계(UI) | text-muted / surface | 7.00 | 7.09 |
| 복사 결과 알림 | background / text (반전) | 17.25 | 16.18 |

- 다이얼로그 테두리·구분선은 border(장식용)다. 다이얼로그 경계는 backdrop(`rgb(11 15 23 / 50%)`)으로 구분한다.

### 모션

열 때 불투명도 0 → 1, `translateY(-8px)` → 0, 200ms(`--duration-base`, `--ease-standard`). 닫을 때는 효과 없음. 헤더 버튼 배경 전환 120ms. `prefers-reduced-motion: reduce`에서는 모두 끄고 기능은 같다.

## 10. 파비콘·공유 이미지·404 (T13)

파비콘과 공유 이미지의 원본·만드는 방법은 `scripts/brand/README.md`, `<head>` 태그는 `docs/ARCHITECTURE.md` §2 "SEO". 만든 파일(`public/`)은 커밋한다.

### 파비콘

- 모양: 64×64 viewBox에 모서리 반경 14의 accent(`#0F62FE`) 둥근 사각형, 그 위에 on-accent(흰색) 소문자 `c`(사이트 이름 `choi`). `c`는 글자가 아니라 선(두께 9, 둥근 끝, 오른쪽이 열린 호)으로 그려 글꼴에 기대지 않는다. 16px에서도 모양이 남게 선을 굵게 했다.
- 라이트·다크 같은 모양·색이다(SVG 안에 `prefers-color-scheme`을 두지 않음). 색 사각형이라 탭 바탕이 밝든 어둡든 구분된다.
- 대비: on-accent / accent 5.00:1(§2 표와 같은 조합).
- 파일: `favicon.svg`(원본, SVG를 쓰는 브라우저), `favicon.ico`(16·32·48px PNG를 묶음. `/favicon.ico` 요청과 SVG를 받지 않는 Google 검색용), `apple-touch-icon.png`(180×180, accent 바탕을 꽉 채운 불투명 정사각형. iOS가 모서리를 둥글게 자른다).

### 공유 이미지 (`public/og/<locale>.png`)

- 1200×630 PNG, 언어별 1장(ja 약 21KB, en 약 27KB). 라이트 테마 색과 IBM Plex Sans JP를 쓴다.
- 배치: background(`#F7F9FC`) 바탕, 왼쪽에 프로필 이름(88px/700, text) → 24px 아래 문구 「ポートフォリオ」 / `Portfolio`(44px/400, text-muted), 오른쪽에 파비콘 모양 200px, 아래 가장자리에 16px accent 띠. 좌우 여백 104px, 세로 가운데 정렬.
- 대비: 이름 text / background 17.25:1, 문구 text-muted / background 6.63:1(§2). accent 띠·파비콘 모양은 장식이다.
- 넣지 않는 것: 직함·한 줄 소개 등 원고에서 바뀔 문구(원고 반영 때 다시 만들지 않기 위해), 다크 테마판, 페이지별 이미지.
- 대체 텍스트(`og:image:alt`)는 이미지 글자와 같다(프로필 이름 + 문구).

### 404 (`src/components/pages/NotFoundPage.tsx`)

- 한 페이지(`dist/404.html`)에 일본어 안내 뒤에 영어 안내를 둔다. 헤더·푸터·테마·명령 팔레트는 다른 페이지와 같고, 헤더 언어 전환은 `/en/`로 간다.
- 각 언어 구역: 제목(일본어 h1 「ページが見つかりません」, 영어 h2 "Page not found", 두 제목 모두 `--font-size-h2`로 같은 크기) → 12px 아래 설명 한 줄(text-muted) → 24px 아래 Home 버튼(일본어 「ホームへ戻る」 = 주 버튼 `/ja/`, 영어 "Back to home" = 테두리 버튼 `/en/`). 구역 너비는 40em까지.
- 영어 구역은 `lang="en"`이고, 위 48px 여백 뒤 border 구분선 + 48px 여백으로 나눈다. 두 구역 모두 `section` + `aria-labelledby`(제목)라 접근성 트리에 이름 있는 영역 2개가 나온다.
- 새 색 조합은 없다(제목·설명은 text·text-muted / background, 버튼은 전역 `.button`·`.button--primary`로 §2 표와 같음). JS 없이도 모두 읽히고 링크가 동작한다.
- 모션: 전역 `.button`의 기존 hover 효과만 있다.

## 11. 접근성 기준 (T14)

목표는 [WCAG 2.2](https://www.w3.org/TR/WCAG22/) AA다. 18페이지·404·명령 팔레트·터미널을 아래 도구와 조건으로 점검한다. 원고 반영 뒤와 단계 7 E2E에서도 같은 조건으로 다시 잰다. 지시서 작성 때의 사전 점검과 확인한 공식 문서는 `docs/tasks/T14-accessibility.md`.

### 점검 도구와 조건

| 점검 | 도구·조건 | 기준 |
| --- | --- | --- |
| 자동 검사 | axe-core(프로젝트 의존성 아님. Playwright `page.addScriptTag`로 넣음), 태그 `wcag2a`·`wcag2aa`·`wcag21a`·`wcag21aa`·`wcag22aa`·`best-practice`. 19페이지 × 라이트·다크 × 1280·375px, 팔레트·터미널을 연 상태(터미널은 출력이 넘친 상태) 라이트·다크 × 1280·375px. `networkidle`·`document.fonts.ready` 뒤, `reducedMotion: 'reduce'` | 위반 0건. 판정 보류는 목록과 판단을 PR에 적고, 실행한 axe 버전·규칙 ID를 남긴다 |
| Lighthouse | T14: 접근성 카테고리만, 모바일 1회. `/ja/`·`/en/about/`·`/ja/projects/`·`/ja/projects/order-api/`·`/ja/contact/`. T16부터 `pnpm lighthouse`(CI): 언어·페이지 종류마다 1페이지(10페이지) × 모바일·데스크톱 × 3회 | 100(T16부터 3회 모두) |
| 키보드 | 페이지 종류 6개(Home·About·Projects·상세·Contact·404)와 팔레트·터미널. 라이트·다크·강제 색상 | Tab 순서 = 화면 순서, Shift+Tab은 정확히 역순, 모든 링크·버튼에 포커스 표시, 가림 없음, 함정 없음(다이얼로그는 Esc로 나오고 포커스가 돌아옴), 본문 바로가기 동작 |
| 화면 크기·글자 | 320px·640px(1280px 화면의 200% 확대) 가로 넘침. 텍스트 간격(1.4.12: 줄 높이 1.5, 글자 간격 0.12em, 단어 간격 0.16em, 문단 뒤 2em)을 넣은 375·640px에서 잘림 | 0건 |
| 강제 색상 | Playwright `forcedColors: 'active'` × 라이트·다크. Home·About·상세·Contact, 팔레트·터미널 | 정보가 색·채움에만 기대지 않는다 |
| reduced-motion | 디코딩·틸트·카드 → 상세 전환·타임라인·팔레트 열림 | 모두 꺼진다(§3 공통 구현 규칙) |
| 구조 | 18페이지·404 | h1 1개, 제목 단계 건너뜀 없음, 같은 종류 랜드마크는 이름, `lang` 바름, 페이지 제목이 언어 안에서 겹치지 않음 |

강제 색상은 Playwright 에뮬레이션이라 Windows 고대비 테마의 실제 색과 다를 수 있다. T14는 Chromium에서, T15 E2E는 Chromium·WebKit·Firefox에서 에뮬레이션된다(`matchMedia('(forced-colors: active)')`가 켜짐)는 것을 확인하고 돌린다.

자동화(T15, `tests/e2e/`, `pnpm test`): 자동 검사 → `a11y.spec.ts`(세 브라우저 1280px, 팔레트·터미널 라이트)·`a11y.chromium.spec.ts`(375px, 팔레트·터미널 다크·375px), 키보드 → `keyboard.spec.ts`·`command-ui.spec.ts`(라이트, 세 브라우저. 본문 바로가기 뒤 `main` 포커스도 확인), 화면 크기·글자 → `layout.spec.ts`(320·640px 넘침, 세 브라우저)·`layout.chromium.spec.ts`(텍스트 간격), 강제 색상 → `forced-colors.spec.ts`(Home·About 주력 태그, 세 브라우저, 실제 그린 픽셀로 판정), reduced-motion → `motion.chromium.spec.ts`(`no-preference`에서 동작하는지도 확인), 구조 → `pages.spec.ts`·`aria.chromium.spec.ts`. Lighthouse → `tests/lighthouse/lighthouse.spec.ts`(T16, `pnpm lighthouse`, 접근성과 함께 성능·Best Practices·SEO 기준, `docs/ARCHITECTURE.md` §2 "테스트"). 키보드의 다크·강제 색상 조건과 팔레트·터미널의 강제 색상은 자동화하지 않았다.

### 포커스

- 기본은 §2의 `2px solid accent` + `3px` 바깥 간격이다.
- 바깥 외곽선이 잘리거나 엉뚱한 곳에 그려지는 곳만 바꾼다.
  - 프로젝트 카드: 링크 글자가 아니라 `::after`(카드 전체)에 그린다(§5).
  - 팔레트 검색 줄·터미널 입력 줄: 입력란 대신 줄 전체에 안쪽(`-2px`) 외곽선(§9).
  - 터미널 출력 영역: 안쪽(`-2px`) 외곽선. 다이얼로그가 `overflow: hidden`이라 바깥 외곽선은 잘린다. 대비는 §9 "포커스 외곽선"(accent / surface)과 같다.
- 헤더는 고정(sticky·fixed)이 아니라 포커스를 가리지 않는다(2.4.11). 헤더를 고정으로 바꾸면 `scroll-padding-top` 등으로 다시 점검한다.

### 강제 색상 모드

- 브라우저가 색을 바꾸고 `box-shadow`를 지우는 것을 기본으로 받아들인다. 강제 색상용 디자인을 따로 만들지 않는다.
- **정보인 표시**만 시스템 색(`CanvasText`·`Canvas` 등)으로 유지한다. 지금은 주력 기술 태그(`.tag--featured`) 하나다. 범례 「塗りつぶしたタグは主軸の技術です。」가 채움으로 뜻을 설명하기 때문이다(1.4.1).
  - `forced-color-adjust: none` + `background-color: CanvasText`·`border-color: CanvasText`·`color: Canvas`(`src/styles/global.css`).
  - `forced-color-adjust: none`이 없으면 글자 바탕판(Canvas 색)이 깔려 글자가 보이지 않는다.
- **장식이거나 문구로도 구분되는 표시**는 브라우저에 맡긴다. 예: 주 버튼과 테두리 버튼의 채움 차이, 카드 그림자.
- 이미 색 외의 단서가 있는 표시: 担当工程의 체크 아이콘·점선 테두리(§7), 현재 페이지의 굵기·밑줄(§4), 팔레트 선택 항목의 외곽선(§9), 포커스 외곽선.

### 스크롤 영역

- 내용이 넘쳐 스크롤되는 영역은 키보드로 끝까지 닿아야 한다(2.1.1).
- 안에 포커스할 요소가 없을 수 있으면 영역 자체에 `tabindex="0"`, 이름(`aria-label` 등), `:focus-visible` 표시를 둔다. 스크롤 영역을 Tab 순서에 넣지 않는 브라우저(예: Safari)가 있기 때문이다. 지금은 터미널 출력(`role="log"`)이다.
- 팔레트 목록(`role="listbox"`)은 예외다. 입력란(`role="combobox"`)에서 ↑↓로 선택을 옮기면 선택 항목이 보이도록 스크롤되므로 목록 자체는 포커스를 받지 않는다.

### 대상 크기

- AA 기준(2.5.8)은 24×24px 이상이거나, 24px 지름 원을 겹치지 않게 둘 간격이 있는 것이다.
- 헤더·버튼·아이콘 버튼·추천 명령은 높이 44px 이상이다(§4 헤더 규칙).
- Contact의 주소 링크(높이 약 23px)는 24px보다 작지만 간격 예외로 통과한다. axe `target-size`가 `target-offset` 검사로 판정했다.

### 이 환경에서 확인하지 못한 것

T14 작성 환경에는 Chromium만 있었다. WebKit·Firefox 엔진은 T15 E2E(CI)에서 확인했다.

- WebKit·Firefox(Playwright, Linux) 결과(T15)
  - 본문 바로가기: WebKit은 그대로 통과했다. Firefox는 상세 페이지에서 다음 Tab이 `main` 첫 링크를 건너뛰어 `main`에 `tabindex="-1"`을 두었다(§4 본문 바로가기).
  - 터미널 출력 포커스·키 스크롤, 키보드 Tab 순서·역순·포커스 표시·가림: 두 엔진 모두 통과
  - 강제 색상 에뮬레이션: 두 엔진 모두 켜지고 주력 태그 채움이 그려졌다.
  - axe(1280px 라이트·다크, 팔레트·터미널 라이트): 두 엔진 모두 위반 0
- 아래는 아직 확인하지 못했다. 해당 환경에서 확인한다(`docs/PLAN.md` §8 T03·T10·T14 항목).
  - 실제 스크린 리더(VoiceOver, NVDA, TalkBack)
  - Safari·iOS 실기. Playwright WebKit은 엔진 확인이지 Safari 설정까지 같지는 않다(예: macOS Safari는 기본 설정에서 Tab이 링크를 건너뛴다고 알려져 있으나 공식 문서는 확인하지 못했다).
  - Windows 고대비 테마의 실제 색
  - 실제 IME 입력(팔레트·터미널)
