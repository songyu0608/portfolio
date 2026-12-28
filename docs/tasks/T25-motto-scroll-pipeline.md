# T25: Home 표어 스크롤 파이프라인(C안)

| 항목 | 값 |
| --- | --- |
| 단계 | 8 |
| 선행 작업 | T23 |
| 담당 | claude |
| 상태 | in-progress |
| 브랜치 | `claude/project-thread-yx5wed` (실행 환경이 강제한 이름. PR 제목에 T25) |

## 목표

Home 표어 「BUILD. / WITH AI / VERIFY.」의 효과를 일하는 순서(만들기 → AI와 → 검증)를 보여 주는 스크롤 파이프라인으로 바꾼다. 표어 글자 크기·줄 높이·자간·색·글꼴은 T21 그대로 둔다.

## 배경

- 2026-12-28 사용자(choi)가 표어 효과 목업 세 안(claude.ai 비공개 아티팩트, 저장소에는 URL을 적지 않는다: A COMPILE, B X-RAY 렌즈, C 스크롤 파이프라인) 가운데 C안을 적용하기로 했다.
- C안: 스크롤하는 만큼 BUILD. 글자 블록이 위에서 떨어져 윤곽 자리에 놓이고, 화면 폭 파란 띠가 WITH AI를 덮어 흰 글자로 바꾸고, VERIFY. 글자가 검사처럼 하나씩 채워진다. 표어 아래 진행 표시(01 BUILD / 02 WITH AI / 03 VERIFY, 개수·막대).
- T23 표어 효과(글자 등장, 커서 근처 늘리기, 스크롤 밀기)와 WITH AI 뒤 커서 블록은 이 효과로 대체한다.

## 범위

포함:

- 표어 마크업(`src/components/HomeMotto.tsx`): BUILD. 글자마다 윤곽 자리 + 글자 블록, WITH AI 띠·흰 글자 겹침, VERIFY. 글자마다 검사 표시 대상, 진행 표시, 스크롤 연동용 빈 구간. HTML은 다 끝난 모습으로 나간다(띠가 덮인 WITH AI, 채워진 VERIFY., 강조색 마침표)
- 진행 스크립트(`src/scripts/motto.ts`): 진행 0~1 하나로 세 줄을 움직인다(transform·clip-path·속성만 바꿈)
  - 스크롤 연동: `(prefers-reduced-motion: no-preference) and (min-width: 64rem) and (min-height: 42rem)`. 표어와 진행 표시를 화면에 고정(`position: sticky`)하고 그 아래 빈 구간(110vh)을 지나는 비율로 WITH AI·VERIFY.를 진행한다. BUILD.는 들어오자마자 시간으로(약 1.4초) 진행한다. 위로 되돌리면 되돌아간다
  - 그 밖의 화면: 시간으로 끝까지 한 번(약 3.6초) 진행하고 멈춘다. 진행 표시·빈 구간 없음
- 고정·빈 구간·진행 표시·처음 상태(진행 0)는 CSS media(`scripting: enabled` 포함)로 처음부터 정한다. 스크립트가 붙을 때 아래 내용이 밀리지 않게 하기 위해서다(CLS)
- reduced-motion·JS 없음: 다 끝난 모습, 고정·빈 구간 없음. 실행 중 reduced-motion으로 바뀌면 다 끝난 모습으로 돌아간다. 강제 색상: 띠·흰 글자를 빼고 줄 글자만
- 진행 표시 단계 이름(`src/i18n/ui.ts` `home.hero.stages`, 두 언어 공통 영문, 장식)
- E2E(`tests/e2e/motion.chromium.spec.ts`): 스크롤 연동 진행·되돌림, 좁은 화면 시간 진행, reduced-motion·JS 없음에서 다 끝난 모습, 실행 중 reduce 전환

제외:

- 목업 C안의 「自動再生」 버튼·진행도 슬라이더(목업 확인용 조작), 「SCROLL ↓」 안내, 「ALL 7 CHECKS PASSED」 표시, 띠 안 글자가 오른쪽에서 밀려 들어오는 움직임과 띠 뒤 윤곽 글자 반복(띠가 지나가는 동안 두 글자가 겹쳐 읽기 어렵고, 반복 글자가 화면 폭을 넘어 가로 넘침 검사에 걸린다)
- 점 이름(T23)·일하는 방식 3칸(T23)·그 밖의 섹션

## 수정 가능한 파일

- `src/components/HomeMotto.tsx`, `src/components/HomeMotto.module.css`
- `src/scripts/motto.ts`
- `src/components/pages/HomePage.tsx`(표어에 단계 이름 전달), `src/components/pages/HomePage.module.css`(`.heroDeco`를 크기 컨테이너로)
- `src/i18n/ui.ts`(`home.hero.stages`)
- `tests/e2e/motion.chromium.spec.ts`
- `docs/DESIGN.md` §5, `docs/PLAN.md`, 이 지시서

## 완료 조건

- [x] 표어의 글자 크기·줄 높이·자간이 T21과 같다
- [x] 스크롤 연동 화면에서 스크롤에 따라 WITH AI 띠·VERIFY. 통과가 진행되고, 위로 되돌리면 되돌아간다
- [x] 좁거나 낮은 화면에서는 고정 없이 시간으로 끝까지 진행하고 멈춘다
- [x] `prefers-reduced-motion: reduce`·JS 없음에서 다 끝난 모습이고 고정·빈 구간이 없다
- [x] 320px~1440px에서 가로 스크롤이 생기지 않는다. 텍스트 간격 주입(WCAG 1.4.12) 검사에서 잘린 요소가 없다
- [x] 375×667px에서 첫 화면에 표어와 이름(h1)이 들어온다(`docs/DESIGN.md` §5)
- [x] `pnpm lint`·`pnpm check`·`pnpm build`·`pnpm test`(Chromium)·`pnpm lighthouse`(Home) 통과
- [ ] CI 통과
- [x] `docs/PLAN.md`의 진행 상태와 작업 지시서 표 갱신

## 확인 방법

```bash
pnpm build
pnpm test --project=chromium tests/e2e/motion.chromium.spec.ts tests/e2e/layout.chromium.spec.ts
pnpm lighthouse -g "home"
pnpm preview   # /ja/, /en/ 를 1440×900에서 천천히 스크롤하고 되돌린다. 375px에서 새로 고친다. reduced-motion·다크 테마도 본다
```

## 메모

- 스크롤 연동에서는 빈 구간(110vh)만큼 이름(h1)·연락 버튼까지 스크롤하는 거리가 늘어난다. 1440×900 첫 화면에 h1이 들어오지 않는 것은 T23부터 같다. 375×667 기준(표어와 h1)은 스크롤 연동 조건(넓이 64rem 이상)에 들지 않아 그대로다.
- 띠는 `.heroDeco`(크기 컨테이너) 폭 `100cqw`이고 왼쪽 끝을 `(100% - 100cqw) / 2`만큼 당긴다. `.container`가 가운데 정렬(좌우 여백 같음)이라는 전제다. `100vw`를 쓰면 세로 스크롤바 폭만큼 넘친다.
- 띠 위치: line-height 0.86에서 IBM Plex Sans JP 대문자는 줄 상자 위 끝(약 0.005em)부터 약 0.755em까지다(1440px, 200px에서 측정). 띠는 -0.05em~0.805em으로 앞뒤 줄 글자와 같은 간격(약 0.055em)을 둔다.
- 로컬 Lighthouse 13(Home 3회 중앙값): `/ja/` mobile 100·CLS 0.002·LCP 905ms, desktop 100·CLS 0.005·LCP 243ms. `/en/` mobile 100·CLS 0.009·LCP 1879ms, desktop 100·CLS 0.017·LCP 242ms. T23(`/ja/` desktop CLS 약 0.025)보다 낮다.
- Firefox·WebKit 화면은 이 환경에서 보지 못했다(CI E2E만). `scripting` media는 Chrome 120·Firefox 113·Safari 17부터라, 그보다 오래된 브라우저는 고정·처음 상태 없이 다 끝난 모습에서 시간 진행만 한다.
