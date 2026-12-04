# T08-followup: 프로젝트 카드 hover 효과 교체 (틸트 → 떠오르기 + 테두리 그리기 + 화살표 밀기)

| 항목 | 값 |
| --- | --- |
| 단계 | 8 (디자인 후속) |
| 선행 작업 | T17 (PR #52) |
| 담당 | 미배정 |
| 상태 | todo |
| 브랜치 | `<agent>/T08-followup-card-hover` |

## 목표

프로젝트 카드의 마우스 틸트(T08, 스크립트)를 CSS만으로 만드는 세 효과의 조합으로 바꾼다. 카드가 떠오르고, 테두리가 한 바퀴 그려지고, 「詳細を見る →」의 화살표가 밀리며 제목 밑줄이 그어진다. 키보드 포커스에도 같은 효과가 나고, Home·Projects에서 틸트 스크립트가 빠진다.

## 배경

- 2026-11-01 사용자 결정. 대체 효과 5가지(떠오르기, 스포트라이트, 테두리 그리기, 화살표 밀기, 제목 디코딩)와 조합 4가지를 실제 카드 스타일의 시안 페이지(claude.ai 아티팩트, 비공개)에서 비교했다. choi가 **① 떠오르기 + ③ 테두리 그리기 + ④ 화살표 밀기**를 고르고, 테두리 속도를 **0.4초**로 정했다(시안은 0.6초).
- 바꾸는 이유
  - 스크립트가 필요 없다. Home·Projects의 인라인 틸트 스크립트(빌드 결과 1,129 bytes)가 빠진다.
  - 마우스와 키보드 포커스가 같은 효과를 보인다(틸트는 포커스 때 떠오르기만 했다).
  - 카드가 기울지 않아 글자가 흔들리지 않는다.
- 지금 규칙: `docs/DESIGN.md` §3 컨셉 2, §5 "프로젝트 카드"·"카드 틸트"·"모션", §11 "강제 색상 모드". 구조: `docs/ARCHITECTURE.md` §2 트리·"페이지 스크립트".
- T18(회사별 비공개 페이지, PR #54)은 `ProjectCard`를 import만 하므로 구현 순서와 관계없이 같은 카드 효과를 쓴다. 두 작업이 공유하는 `docs/DESIGN.md`, `docs/ARCHITECTURE.md`, `docs/PLAN.md`는 먼저 `in-progress`가 된 작업이 갱신한다. 그 변경이 병합되면 다음 작업이 최신 `main`에서 이어서 갱신한다(협업 규칙 §4).

### 확인한 공식 자료 (2026-11-01)

| 기능 | 쓰는 곳 | 처음 지원한 버전 | 출처 |
| --- | --- | --- | --- |
| `@property` (등록 사용자 속성, 각도 전환) | 테두리 그리기 | Chrome·Edge 85, Safari·iOS Safari 16.4, Firefox 128 | [caniuse: `@property`](https://caniuse.com/mdn-css_at-rules_property) |
| `mask-composite` (접두사 없음) | 테두리 고리 모양 | Chrome·Edge 120, Safari·iOS Safari 15.4, Firefox 53 | [caniuse: `mask-composite`](https://caniuse.com/mdn-css_properties_mask-composite) |

`@property`를 지원하지 않는 브라우저에서는 각도가 전환되지 않고 고리가 한 번에 다 그려진다(깨지지 않는다). Chrome 119 이하는 `-webkit-mask-composite: xor`를 함께 쓴다.

## 범위

포함:

1. **틸트 제거**
   - `src/scripts/card-tilt.ts`, `src/layouts/scripts/CardTiltScript.astro`를 지운다. `HomeLayout.astro`·`ProjectsLayout.astro`에서 import와 `<CardTiltScript />`를 뺀다.
   - `ProjectCard`의 `data-tilt`, CSS의 `.is-tilting`·`--tilt-x`·`--tilt-y` 규칙을 지운다.
   - 테스트가 카드를 찾는 표식이 필요하면 `data-tilt` 대신 `data-project-card`를 단다(동작과 무관한 표식).
2. **효과 조건**: 아래 세 효과는 "효과 상태"에서 켜진다.
   - 효과 상태 = `(hover: hover)`일 때의 `:hover`, 또는 언제나 `:has(.link:focus-visible)`(키보드 포커스).
   - `(hover: hover)`로 묶는 이유: 터치 기기에서 누른 뒤 hover가 남아 다른 카드로 돌아왔을 때 효과가 켜진 채 보이지 않게 한다.
3. **① 떠오르기**
   - `transform: translateY(-4px)`, 그림자를 새 토큰 `--shadow-card-raised`로 바꾼다.
   - `tokens.css`에서 기존 `--shadow-card` 옆에 `--shadow-card-raised`를 선언한다. 기본 `:root`는 `0 20px 40px rgb(18 22 25 / 14%)`, 시스템 다크의 `:root:not([data-theme])`와 수동 다크의 `:root[data-theme='dark']`는 모두 `0 20px 40px rgb(0 0 0 / 45%)`다.
   - 전환 200ms(`--duration-base`), `--ease-standard`. 들어갈 때와 나갈 때 같다.
4. **③ 테두리 그리기**
   - 카드 `::before`에 고리를 그린다: `inset: -1px`, `padding: 2px`, `border-radius: inherit`, 배경 `conic-gradient(var(--color-accent) var(--card-sweep), transparent 0)`, `mask`(content-box를 빼는 방식, `-webkit-mask-composite: xor` 병기), `pointer-events: none`.
   - `@property --card-sweep { syntax: '<angle>'; inherits: false; initial-value: 0deg; }`. 카드 `::before`에 기본값 `0deg`를 두고, hover 또는 키보드 포커스로 효과가 켜지면 같은 `::before`에 `360deg`와 진입 전환을 적용한다.
   - 위쪽 가운데에서 시작해 시계 방향으로 400ms(`--ease-standard`)에 걸쳐 그린다. 2026-11-01 사용자 결정.
   - hover와 키보드 포커스가 모두 풀리면 고리가 바로 사라지도록 기본 `::before`에는 전환을 두지 않는다.
   - 지금의 hover 경계 색 전환(T06, `border-color` → accent 200ms)은 지운다. 고리가 경계 위를 그리므로 두 가지를 같이 두면 경계가 먼저 다 바뀌어 고리가 보이지 않는다.
   - 고리는 장식이다. 포커스 링(`.link:focus-visible::after`, 2px accent, 간격 3px)은 그대로 두며, 고리와 겹치지 않는다(간격 3px 바깥).
5. **④ 화살표 밀기 + 제목 밑줄 그리기**
   - 「詳細を見る →」의 `→`를 `<span>`으로 감싸 `display: inline-block`과 `pointer-events: none`을 준다. 효과 상태에서 `translateX(6px)`로 200ms 동안 이동해도 화살표 자리는 제목 링크의 `::after`로 클릭된다.
     - 「詳細を見る」 문구는 지금처럼 `src/i18n/ui.ts`에서 가져온다. 화살표 글자는 지금도 컴포넌트에 있다(번역 대상 아님).
     - 문단은 지금처럼 `aria-hidden="true"`다.
   - 제목 링크 밑줄은 `text-decoration` 대신 배경으로 그린다: `linear-gradient(currentColor, currentColor) 0 100% / 0% 1px no-repeat` → 효과 상태에서 `100% 1px`, 300ms. 제목이 여러 줄이면 줄 순서대로 그어진다.
   - 일반 색상에서는 지금의 hover 밑줄(`text-decoration: underline`) 규칙을 지운다.
6. **동작 줄이기** (`prefers-reduced-motion: reduce`)
   - 움직임(떠오르기, 화살표 이동)과 모든 전환을 끈다.
   - 일반 색상의 효과 상태에서는 고리가 처음부터 다 그려진 채(경계가 accent) 밑줄이 바로 보이고 그림자도 바뀐다.
7. **강제 색상 모드** (`forced-colors: active`): 브라우저의 색 조정을 따른다(§11). 고리·밑줄 그라데이션과 그림자가 사라져도 효과 상태를 알아보도록 제목 링크에 `text-decoration: underline`을 복원한다. 동작 줄이기를 함께 켜도 hover에는 밑줄, 키보드 포커스에는 밑줄과 기존 포커스 링이 보인다.
8. **테스트** (`tests/e2e/motion.chromium.spec.ts`)
   - "프로젝트 카드 틸트" 테스트를 "프로젝트 카드 hover"로 바꾼다.
     - 동작 켜짐: 카드에 마우스를 올리면 카드 `transform`이 `none`이 아니고, `::before`의 `--card-sweep`이 끝나면 `360deg`다.
     - 동작 꺼짐: `transform`이 `none`이고, 고리는 바로 `360deg`다.
   - 포인터를 카드 밖에 두고 Tab으로 첫 카드 링크에 들어간다. 동작을 켰으면 카드가 떠오르는지 확인한다. 두 모드 모두 첫 카드 `::before`의 `--card-sweep`이 `360deg`가 되고, 포인터를 카드에 올렸다 빼도 그 값을 유지해야 한다. 포인터가 밖에 있는 채로 다음 카드로 Tab 하면 첫 고리는 즉시 `0deg`가 된다.
   - 틸트 스크립트가 없다: Home·Projects HTML에 `card-tilt`·`is-tilting`이 없다.
   - "카드 → 상세 전환" 테스트는 `[data-project-card] a`에서 목적지를 읽는다. 카드에 hover한 뒤 화살표 이동이 끝난 위치의 중앙을 마우스 좌표로 클릭해 해당 상세 URL에 도달하는지와 기존 전환 동작을 확인한다.
   - 접근성 트리 기준(`--update-snapshots`)은 바뀌지 않아야 한다(바뀌면 이유를 PR에 적는다).
9. **문서**
   - `docs/DESIGN.md`: §2 그림자 행에 `--shadow-card-raised`. §3 컨셉 2 행(틸트 → hover 조합). §5 "프로젝트 카드"의 hover 문장, "카드 틸트" 절을 "카드 hover 효과" 절로 바꿈, "모션" 문단. §11 "강제 색상 모드"·동작 줄이기 표.
   - `docs/ARCHITECTURE.md`: §2 트리에서 `card-tilt.ts`·`CardTiltScript.astro` 줄 삭제, "페이지 스크립트" 문장에서 카드 틸트 삭제.
   - `docs/PLAN.md`: 작업 지시서 표 상태, 결정 기록.
   - 이 지시서 상태.

제외:

- 스포트라이트·제목 디코딩 등 고르지 않은 효과
- 카드 → 상세 전환(View Transitions, T08), 카드 내용·정보 순서
- 이전·다음 링크 등 카드가 아닌 요소의 hover
- T18 회사별 비공개 페이지(그 지시서는 `ProjectCard`를 import만 한다)

## 수정 가능한 파일

이 목록 밖의 파일을 수정해야 하면 PR 설명에 이유를 적는다.

- `src/components/ProjectCard.tsx`, `src/components/ProjectCard.module.css`
- `src/styles/tokens.css` (`--shadow-card-raised`만)
- `src/layouts/HomeLayout.astro`, `src/layouts/ProjectsLayout.astro` (틸트 스크립트 import 제거만)
- 삭제: `src/scripts/card-tilt.ts`, `src/layouts/scripts/CardTiltScript.astro`
- `tests/e2e/motion.chromium.spec.ts`, 필요하면 `tests/e2e/**`의 카드 선택자, 접근성 트리 기준 파일
- `docs/DESIGN.md`, `docs/ARCHITECTURE.md`, `docs/PLAN.md`, `docs/tasks/T08-followup.md`

## 완료 조건

- [ ] 기본 색상과 모션 설정에서 Home·Projects 목록의 모든 카드(`full`·`compact`)에 마우스를 올리거나 키보드로 포커스하면 세 효과가 함께 보인다(떠오르기 200ms, 테두리 400ms, 화살표 200ms, 밑줄 300ms).
- [ ] 포인터가 나가도 키보드 포커스가 남으면 효과를 유지한다. 둘 다 풀리면 고리는 바로 사라지고 떠오르기·화살표·밑줄은 원래대로 돌아간다.
- [ ] `prefers-reduced-motion: reduce`에서 움직임·전환이 없다. 일반 색상에서는 고리·밑줄·그림자가 남고, 강제 색상에서는 hover 밑줄과 키보드 포커스의 밑줄·링이 보인다.
- [ ] 터치 에뮬레이션(`hover: none`)에서 hover 효과가 남아 있지 않다.
- [ ] 빌드 결과(Home·Projects HTML)에 틸트 스크립트가 없다.
- [ ] 포커스 링·Tab 순서·카드 전체 클릭 영역·카드 → 상세 전환이 그대로이고, 이동한 화살표 중앙에서도 해당 상세 페이지가 열린다.
- [ ] 기본 라이트에서는 라이트 그림자가 보이고, 시스템 다크와 헤더 버튼으로 선택한 다크에서는 같은 다크 그림자가 적용된다.
- [ ] `pnpm format:check`, `pnpm lint`, `pnpm check`, `pnpm build`, `pnpm test`, `pnpm test:workers` 통과, CI(`check`·`lighthouse`) 통과
- [ ] `docs/PLAN.md`의 진행 상태와 작업 지시서 표 갱신

## 확인 방법

```bash
pnpm build
pnpm test --project=chromium tests/e2e/motion.chromium.spec.ts
pnpm preview   # /ja/, /ja/projects/ 에서 마우스·Tab으로 확인
```

- Chromium에서 테마 선택을 초기화하고 시스템 다크를 켜 효과 상태의 그림자를 확인한다. 시스템 라이트로 돌린 뒤 헤더 버튼으로 다크를 선택해 같은 값인지 비교한다.
- DevTools Rendering에서 `forced-colors: active`와 `prefers-reduced-motion: reduce`를 함께 켠다. 포인터만 올렸을 때 제목 밑줄이 보이고, 포인터를 빼고 Tab으로 진입하면 밑줄과 카드 포커스 링이 보이며 글자가 가려지지 않는지 확인한다.
- 시안 페이지(claude.ai 아티팩트 「프로젝트 카드 hover 시안」의 「조합: ① + ③ + ④」)와 비교한다. 다른 점은 테두리 속도(0.6초 → 0.4초)와 효과 상태가 끝나면 고리가 바로 사라지는 것이다.

## 메모

- 밑줄 위치: 배경으로 그린 밑줄은 글자 상자 아래 끝에 그려져, 지금 `text-underline-offset: 0.2em`보다 조금 아래일 수 있다. 차이가 크면 `background-position`으로 맞추고 PR에 캡처를 올린다.
- CSS Modules: `@property`와 `--card-sweep` 이름이 빌드 뒤에도 바뀌지 않는지(해시가 붙지 않는지) 빌드 결과 CSS로 확인한다.
- 고리 두께: 경계(1px) 위에 2px 고리를 겹치므로 효과 상태의 경계는 약 2px로 보인다(시안과 같다).
- Safari 실기 확인은 §8의 기존 이월 항목(Safari 실기)과 함께 한다. CI WebKit E2E는 동작 테스트를 Chromium에서만 돌린다(`motion.chromium.spec.ts`).
