# T24: 프로젝트 목록·상세를 기간 타임라인(B안)으로 바꾸기

| 항목 | 값 |
| --- | --- |
| 단계 | 8 |
| 선행 작업 | T23 |
| 담당 | claude |
| 상태 | in-progress |
| 브랜치 | `claude/project-thread-9fj6u9` (실행 환경이 강제한 이름. PR 제목에 T24) |

## 목표

Projects 목록, 프로젝트 상세, Home 03 대표 프로젝트를 카드 그리드에서 「기간 타임라인」 행으로 바꾼다. 채용 담당자가 언제·얼마 동안·무엇을 했는지를 한 화면에서 비교할 수 있게 한다. 색·글꼴·콘텐츠는 그대로 둔다.

## 배경

- 2026-12-28 사용자(choi)가 프로젝트 카드·상세 목업 두 안(claude.ai 비공개 아티팩트, 저장소에는 URL을 적지 않는다) 가운데 B안을 적용하기로 했다. B안은 최신순 행 + 행마다 같은 연도 축 위의 참가 기간 막대 + 기술 칩으로 해당 행 강조 + 패널 모양의 상세(担当工程 단계, 課題→設計→結果→技術 세로 단계)다.
- 같은 날 「Home 대표 3건도 B안 행으로」를 골랐다(결정 카드). Home 04 경력 요약 목록은 그대로 둔다.
- 카드 틸트(T08 컨셉 2)는 카드가 없어지므로 행 hover(배경·밑줄·막대 굵어짐·화살표 이동)로 바꾼다. 카드 → 상세 제목 전환(View Transitions)은 행 제목에서 그대로 쓴다.

## 범위

포함:

- 기간 계산(`src/lib/timeline.ts`): `period` 문자열(`YYYY.MM – YYYY.MM`, 끝이 없으면 진행 중)에서 축(가장 이른 시작 연도 ~ 가장 늦은 끝 연도)과 막대 위치(%)를 만든다. 진행 중이면 끝을 빌드한 달로 본다
- 타임라인 행(`src/components/ProjectTimeline.tsx`): 번호 → 제목(상세 링크, 행 전체로 늘림) → 기간·대표 표시 → 요약 → 役割·担当工程(맡은 공정 이름) → 成果(대표 프로젝트만) → 技術 → 기간 막대(장식, `aria-hidden`) → 화살표
- 기술 칩(`src/content/project-filters.ts`, `src/scripts/project-filter.ts`): Projects 実務 목록에만. 고른 기술을 쓰지 않은 행의 막대·번호를 회색으로 바꾸고 건수를 알림 문구로 알린다. **행은 숨기지 않는다**(AGENTS.md §7). JS가 없으면 칩을 출력만 하고 감춘다(`html.js` CSS. 스크립트가 연결한 뒤 보이게 하면 CLS가 생긴다)
- 목록 순서: 実務 프로젝트는 시작이 늦은 순(대표 표시는 행 안의 「代表プロジェクト」). 상세의 이전·다음과 순번(「06 / 08」)도 이 순서(実務 → 개인 개발)
- 상세(`src/components/pages/ProjectDetailPage.tsx`): 가운데 46rem 한 열. 위 줄(목록 링크 + 순번), 期間·役割·チーム, 기간 막대(장식), 担当工程 단계(`PhaseList` 원 5개 + 선), 技術, 4절, 이전·다음. 結果 지표 칸은 왼쪽 accent 띠(지표가 있을 때만)
- Home 03: 대표 3건을 같은 행 컴포넌트로(칩 없음)
- 지우는 파일: `ProjectCard`, `card-tilt.ts`, `CardTiltScript.astro`
- 테스트: 카드 선택자(`data-tilt`, `.project-grid article`)를 행(`article[data-project]`)으로 바꾸고, 틸트 검사를 진행 중 막대 점 애니메이션 검사로 바꾼다. 칩 동작 검사(`project-filter.spec.ts`) 추가. 접근성 트리 기준 갱신

제외:

- 콘텐츠 변경. 목업의 KEY RESULT 「約30秒 → 約1秒」는 콘텐츠에 `result.metrics`가 없어 넣지 않았다(필드를 채우면 상세 結果에 띠로 보인다. 넣을지는 choi 확인 전)
- 개인 개발 섹션(`PersonalProjects`의 GitHub 카드)
- 상세를 목록 위 패널(오버레이)로 여는 동작. 상세는 프로젝트마다 주소가 있는 페이지로 둔다(검색·공유·뒤로 가기·JS 없는 열람 때문). 모양만 패널처럼 한 열로 만든다

## 수정 가능한 파일

- `src/lib/timeline.ts`, `src/content/project-filters.ts`, `src/components/ProjectTimeline.tsx`, `src/components/ProjectTimeline.module.css`, `src/scripts/project-filter.ts` (새 파일)
- `src/lib/content.ts` (`ProjectsContent`·`ProjectPage`·`HomeContent.timeline`, 정렬)
- `src/i18n/ui.ts` (`projects.timeline`), `src/i18n/experience.ts` (쓰지 않게 된 `otherWorkTitle` 삭제)
- `src/components/pages/ProjectsPage.tsx`·`.module.css`, `ProjectDetailPage.tsx`·`.module.css`, `HomePage.tsx`
- `src/components/PhaseList.tsx`·`.module.css` (단계 모양 하나로)
- `src/layouts/HomeLayout.astro`, `ProjectsLayout.astro`, `ProjectDetailLayout.astro`, `AboutLayout.astro`
- 삭제: `src/components/ProjectCard.tsx`·`.module.css`, `src/scripts/card-tilt.ts`, `src/layouts/scripts/CardTiltScript.astro`
- `tests/e2e/motion.chromium.spec.ts`, `skill-tags.spec.ts`, `keyboard.spec.ts`, `layout.chromium.spec.ts`, `project-filter.spec.ts`(새 파일), `tests/e2e/__snapshots__/**`
- `docs/DESIGN.md` §3·§5·§7, `docs/PLAN.md`, 이 지시서

## 완료 조건

- [x] Projects 実務 목록·Home 03이 타임라인 행이고, 행마다 같은 축 위에 참가 기간 막대가 있다. 진행 중 프로젝트는 끝에 점이 있다
- [x] 기술 칩을 눌러도 모든 행이 보이고(흐림만), 건수가 알림 문구로 나온다. JS가 없으면 칩이 보이지 않는다
- [x] 행 전체가 상세 링크이고(기간 막대·축을 눌러도 이동) Tab은 행마다 한 번 멈춘다. 포커스 링은 행 전체에 그린다. 기술 배지를 눌러도 이동하지 않는다
- [x] 상세에 위 줄 순번, 기간 막대, 担当工程 단계, 4절, 이전·다음이 있다. 担当工程은 좁은 칸(34rem 미만)에서 세로로 쌓인다
- [x] `prefers-reduced-motion: reduce`에서 진행 중 점 애니메이션·hover 전환이 꺼진다. 행 제목 → 상세 h1 전환은 그대로 동작한다
- [x] 320px~1440px, 루트 글꼴 24px·32px에서 가로 스크롤이 생기지 않는다. **예외**: 320px·루트 32px의 공통 헤더 넘침(약 26px)은 T24 전부터 있던 것으로 이 작업 범위 밖이다. 목록·상세 본문(main)은 넘치지 않는다(`layout.chromium.spec.ts`)
- [x] `pnpm lint`·`pnpm check`·`pnpm build`·`pnpm test`(Chromium) 통과
- [x] CI 통과(Firefox·WebKit·Lighthouse는 CI에서 확인)
- [x] `docs/DESIGN.md`·`docs/PLAN.md` 갱신

## 확인 방법

```bash
pnpm build
pnpm test --project=chromium
pnpm preview   # /ja/projects/ 에서 칩을 누른다. 행에 마우스를 올리고, 행을 눌러 상세로 간다. /ja/ 03 대표 프로젝트
```

## 메모

- 축의 오른쪽 끝은 가장 늦은 끝 연도(진행 중이면 빌드한 해)의 12월이다. 진행 중 막대의 길이는 빌드할 때 정해지므로, 배포가 없으면 늘어나지 않는다.
- 막대는 장식이다. 같은 정보가 행의 기간 글자(모노)에 있다. 막대 폭이 너무 짧아 보이지 않는 경우를 막으려고 최소 6px로 그린다.
- 검수(PR #74 코멘트, 2026-12-28) 반영: 막대·축 클릭, 상세 확대 넘침(main부터 있던 技術 라벨 열·이전·다음 링크), 흐린 행의 진행 중 점, 맞는 행 「該当」 글자, 상세 순번 읽기.
- 행 정보 칸의 대표 프로젝트 成果는 기존 카드가 보이던 정보를 그대로 둔 것이다(목업에는 없음). 클릭하지 않아도 핵심 성과가 보이게 하기 위함이다(AGENTS.md §7).
