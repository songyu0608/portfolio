# T21: Home 에디토리얼 레이아웃

| 항목 | 값 |
| --- | --- |
| 단계 | 8 |
| 선행 작업 | T17 |
| 담당 | claude |
| 상태 | in-progress |
| 브랜치 | `claude/project-thread-laz9tw` (실행 환경이 강제한 이름. PR 제목에 T21) |

## 목표

Home을 큰 표어, 번호를 붙인 섹션, 숫자 띠, 어두운 연락 띠로 구성한 에디토리얼 레이아웃으로 바꾼다. 처음 30초 안에 직함·현재 프로젝트·사용 기술·경력 규모·연락 방법을 한 페이지에서 볼 수 있게 한다.

## 배경

- 2026-12-27 사용자(choi)가 외부 스튜디오 사이트의 레이아웃(큰 영문 표어, 「01 / LABEL」 번호 라벨, 흐르는 로고 띠, 파란 숫자 띠, 어두운 연락 섹션)을 참고한 목업을 보고 적용을 요청했다. 목업은 claude.ai 비공개 아티팩트로 만들었다(저장소에는 URL을 적지 않는다).
- 색(E Blue)과 글꼴(IBM Plex Sans JP·Mono)은 바꾸지 않는다(`docs/PLAN.md` §2). 참고 사이트의 문구·로고·글꼴은 쓰지 않는다.
- 같은 날 사용자 요청: 기술 띠의 모든 기술에 로고를 넣는다(AWS 계열은 AWS 마크, SQL은 일반 데이터베이스 아이콘). 2026-10-30 아이콘 도입 승인(`docs/PLAN.md` §2 "기술 로고")의 적용이다.
- 배치 규칙은 `docs/DESIGN.md` §5.

## 범위

포함:

- Home 화면(`HomePage.tsx`·CSS Modules) 재구성: 히어로(영문 라벨·표어 「BUILD. / WITH AI / VERIFY.」·이름·직함·한 줄 소개·연락 버튼 3개·NOW 칸) → 01 기술 띠 → 02 숫자 띠 → 03 대표 프로젝트(기존 카드) → 04 경력 요약 → 05 연락 띠(메일 주소·복사 버튼·링크)
- 숫자 띠의 값은 콘텐츠에서 센다(실무 프로젝트 수, 가장 이른 시작 연도, 기술 수, AI 도구 수). 손으로 적은 수치는 넣지 않는다
- 띠 색 토큰(`--color-band*`) 추가, 라이트·다크 대비 확인
- 기술 로고 추가: AWS·AWS Glue·Amazon Aurora·Amazon Redshift(AWS 마크), Java, Spring, Oracle(Devicon, MIT), SQL(직접 그린 일반 아이콘). `public/brands/NOTICE.txt`에 출처·상표 고지
- 테스트(기술 배지 목록)와 접근성 트리 기준 갱신

제외:

- 헤더·푸터·About·Projects·Contact의 레이아웃 변경(로고는 공유 컴포넌트라 About·카드에도 보인다)
- 개인 개발 도구 섹션(목업에는 있었으나 Projects 「個人開発」에 이미 있어 Home에는 넣지 않는다)
- 연락 폼(T18 보류)
- 상표 사용 허가 확인(공개 배포 전에 한다, `public/brands/NOTICE.txt`)

## 수정 가능한 파일

- `src/components/pages/HomePage.tsx`, `src/components/pages/HomePage.module.css`, `src/components/pages/HomeDetails.module.css`(삭제)
- `src/components/SkillIcon.tsx`, `src/components/SkillIcon.module.css`
- `src/layouts/HomeLayout.astro`, `src/scripts/marquee.ts`(새 파일, 기술 띠 일시정지)
- `src/lib/content.ts`(`getHomeContent`, `HomeContent`)
- `src/i18n/ui.ts`(`home.*`)
- `src/styles/tokens.css`(띠 색 토큰)
- `public/brands/*`
- `tests/e2e/**`
- `src/scripts/copy-button.ts`, `src/components/pages/ContactPage.tsx`, `src/components/pages/ContactPage.module.css`, `src/components/CopyStatus.tsx`·`CopyStatus.module.css`(새 파일)(리뷰 반영: 복사 결과 표시)
- `src/styles/global.css`(리뷰 반영: 글자 확대 때 h1~h3·기술 배지 줄바꿈. main에서도 홈·About·상세가 24·32px에서 가로로 넘쳤다)
- `docs/PLAN.md`, `docs/DESIGN.md`, `docs/ARCHITECTURE.md`(스크립트 data 속성 목록), 이 파일

## 완료 조건

- [ ] `pnpm format:check`, `pnpm lint`, `pnpm check`, `pnpm build` 통과
- [ ] `pnpm test`(CI 3개 브라우저) 통과, 접근성 트리 기준 갱신 diff를 PR에 올림
- [ ] 320·375·1280px에서 가로 넘침 0, 라이트·다크·reduced-motion 캡처 확인
- [ ] 히어로 연락 버튼 3개·한 줄 소개 디코딩·카드 틸트가 그대로 동작
- [ ] Lighthouse CI 기준 통과
- [ ] `docs/PLAN.md`의 진행 상태와 작업 지시서 표 갱신

## 확인 방법

```bash
pnpm build && pnpm preview
# /ja/, /en/ 을 320·375·1280px, 라이트·다크, prefers-reduced-motion: reduce로 연다
pnpm test
pnpm lighthouse
```

## 메모

- 표어 「BUILD. / WITH AI / VERIFY.」(AI와 함께 만들고, 결과를 직접 검증한다)는 2026-12-27 choi가 Claude 후보 5개 중에서 골랐다(처음 안은 「READ. / BUILD / VERIFY.」). AI를 넣은 시스템 개발로 읽히는 말(AI SYSTEMS, LLM 등)은 경력과 맞지 않아 피했다.
- 기술 띠는 같은 목록 2개를 이어 흘리고, 두 번째 목록은 `aria-hidden`이다. 기본(JS 없음·reduced-motion·일시정지)은 멈춘 채 첫 목록만 여러 줄로 펼치고, 일시정지 버튼을 연결한 뒤에만 흐름을 켠다. 마우스를 올리면 잠시 멈춘다.
- 리뷰 반영(2026-12-27, PR #70 코멘트): ① 글자 확대 + 모션 감소에서 기술명이 잘리던 것 → 펼친 목록은 폭 안에서 줄바꿈 ② JS가 꺼져도 띠가 흐르던 것 → 위의 기본 정지 ③ 메일 복사 뒤 버튼 문구와 접근 가능한 이름이 어긋나던 것(Contact에도 있던 문제) → 버튼 문구는 그대로 두고 결과를 옆의 보이는 `role="status"`에 쓴다(`copy-button.ts`·`ContactPage.tsx`는 이 지시서 범위 밖이지만 같은 스크립트라 함께 고침). 재검토 반영(같은 날): 결과 문구가 나타날 때 복사 영역이 넓어져 버튼이 다음 줄로 밀리던 것 → Contact는 문구를 버튼 위로, Home은 라벨 줄로 옮기고, 결과 칸(`src/components/CopyStatus.tsx`, 새 파일)이 가장 긴 문구만큼 자리를 미리 잡음(글자 확대에서도 카드 안). 화면 아래 끝 성공·실패 검사(글꼴 16·24·32px)를 추가함. 남은 일: 영어 About 경력 표가 글자 확대(24·32px)에서 가로로 넘친다(main도 같음, 이 PR 밖).
