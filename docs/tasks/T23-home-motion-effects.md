# T23: Home 점 이름·표어 효과·일하는 방식 3칸

| 항목 | 값 |
| --- | --- |
| 단계 | 8 |
| 선행 작업 | T21 |
| 담당 | claude |
| 상태 | in-progress |
| 브랜치 | `claude/project-thread-qllm5m` (실행 환경이 강제한 이름. PR 제목에 T23) |

## 목표

Home 첫 화면에 움직임 있는 요소 두 가지(점으로 그린 로마자 이름, 표어 글자 효과)와 일하는 방식 3칸을 더한다. 레이아웃·색·글꼴·표어 글자 크기는 T21 그대로 둔다.

## 배경

- 2026-12-27 사용자(choi)가 별도로 만든 Home 목업(claude.ai 비공개 아티팩트, 저장소에는 URL을 적지 않는다)에서 세 부분만 현재 사이트에 가져오도록 요청했다: ① 표어 「BUILD. / WITH AI / VERIFY.」의 효과(글자 크기는 현재 사이트 그대로) ② 표어 아래 3칸(調べてから作る / AIの提案は照合する / 数字で確かめる) ③ 맨 위 이름 효과(점으로 그린 이름이 커서에 흩어짐).
- 목업의 글꼴(Anybody·Zen Kaku Gothic New)과 코발트 배경은 가져오지 않는다. 색은 E Blue 토큰, 글꼴은 IBM Plex Sans JP(`docs/PLAN.md` §2).
- 공통 규칙은 `docs/DESIGN.md` §3 "공통 구현 규칙"(지연 로딩·reduced-motion), 배치는 §5.

## 범위

포함:

- 점 이름(`src/components/NameField.tsx`, `src/scripts/name-field.ts`): 히어로 맨 위. 영어 프로필 이름(두 언어 공통)을 글자로 내보내고, 스크립트가 같은 자리에 점으로 다시 그린 캔버스를 얹는다. 등장(흩어진 점이 왼쪽부터 모임), 마우스·펜 포인터 근처 점이 밀려남. 색은 text·accent 토큰이고 테마 전환을 따른다
- 표어 효과(`src/components/HomeMotto.tsx`, `src/scripts/motto.ts`): 글자별 등장(CSS), 커서 근처 글자 늘리기(transform), 스크롤에 따른 줄 좌우 밀기(transform). 글자 크기·줄 높이·자간은 T21 값 그대로
- 일하는 방식 3칸: 히어로 바로 아래 섹션. 제목(h2)은 화면에 보이지 않고 칸 제목이 h3. 일본어·영어 문구(`src/i18n/ui.ts` `home.principles`)
- reduced-motion에서 위 움직임을 모두 끔(점 이름은 제자리 점만 그림). JS가 없으면 이름은 글자 그대로
- E2E(`tests/e2e/motion.chromium.spec.ts`)에 세 효과의 켜짐·꺼짐 검사 추가, 접근성 트리 기준 갱신

제외:

- 목업의 다른 부분(대표 사례 탭, 案件 목록·상세 창, 기간 막대, 다크 기술 목록, 코발트 연락 섹션)
- 영어 문구 확정(이번 PR의 영어는 기본안, choi 확인 전)

## 수정 가능한 파일

- `src/components/NameField.tsx`, `src/components/NameField.module.css` (새 파일)
- `src/components/HomeMotto.tsx`, `src/components/HomeMotto.module.css` (새 파일. 표어 마크업·스타일을 `HomePage`에서 옮김)
- `src/scripts/name-field.ts`, `src/scripts/motto.ts` (새 파일)
- `src/components/pages/HomePage.tsx`, `src/components/pages/HomePage.module.css`
- `src/layouts/HomeLayout.astro` (스크립트 import)
- `src/lib/content.ts` (`HomeContent.latinName`)
- `src/i18n/ui.ts` (`home.principles`)
- `tests/e2e/motion.chromium.spec.ts`, `tests/e2e/__snapshots__/**` (Home 접근성 트리)
- `tests/e2e/layout.chromium.spec.ts` (루트 32px에서 경력 글자·3칸 열 수 검사, 리뷰 반영)
- `tests/e2e/keyboard.spec.ts` (화면 안 판정에 1px 여유. Home 높이가 바뀌어 포커스된 링크 아래 끝이 화면 끝을 0.1px 넘는 경우가 생김)
- `docs/DESIGN.md` §5, `docs/PLAN.md`, 이 지시서

## 완료 조건

- [ ] 표어의 글자 크기·줄 높이·자간이 T21과 같다(효과는 transform만 쓴다)
- [ ] 점 이름이 라이트·다크 모두 토큰 색으로 그려지고, 테마를 바꾸면 다시 칠해진다
- [ ] `prefers-reduced-motion: reduce`에서 등장·커서 반응·스크롤 밀기가 모두 꺼진다. JS가 없으면 이름이 글자로 보인다
- [ ] 320px~1440px에서 가로 스크롤이 생기지 않는다
- [ ] 375×667px에서 첫 화면에 표어와 이름(h1)이 들어온다(`docs/DESIGN.md` §5)
- [ ] `pnpm lint`·`pnpm check`·`pnpm build`·`pnpm test`(Chromium)·`pnpm lighthouse` 통과
- [ ] CI 통과
- [ ] `docs/PLAN.md`의 진행 상태와 작업 지시서 표 갱신

## 확인 방법

```bash
pnpm build
pnpm test --project=chromium
pnpm lighthouse
pnpm preview   # /ja/, /en/ 에서 이름·표어에 마우스를 올리고 스크롤한다. 테마 버튼으로 점 색이 바뀌는지 본다
```

## 메모

- LCP: 표어 등장은 처음부터 옅게(opacity 0.15) 보이며 투명 0을 쓰지 않는다(`docs/DESIGN.md` §5 "한 줄 소개 디코딩"의 LCP 기록). 점 이름의 첫 그리기는 글꼴 로딩 뒤 `requestIdleCallback`으로 미룬다.
- 점 이름 띠는 히어로 맨 위에 둔다. 1440×900에서는 h1이 첫 화면 바로 아래로 내려간다(375×667 기준은 유지).
- 일하는 방식 3칸은 목업처럼 표어 바로 아래가 아니라 히어로(이름·연락 버튼·NOW) 아래에 둔다. 표어와 h1 사이에 두면 375×667 첫 화면에서 h1이 밀려나기 때문이다.
