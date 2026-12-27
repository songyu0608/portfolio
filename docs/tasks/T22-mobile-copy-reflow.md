# T22: 모바일 글자 확대 시 메일 복사 위치 회귀 검사

| 항목 | 값 |
| --- | --- |
| 단계 | 8 |
| 선행 작업 | T21 |
| 담당 | codex |
| 상태 | review |
| 브랜치 | `codex/T22-mobile-copy-reflow` |

## 목표

[#70에서 확인한 모바일 문제](https://github.com/songyu0608/portfolio/pull/70#issuecomment-8122520763)를 고친 [#71](https://github.com/songyu0608/portfolio/pull/71)의 화면을 유지하고, 짧은 화면에서 복사 결과가 표시되는 순간을 검사한다. 문구가 2초 뒤 사라지면서 위치가 복구되는 경우도 잡아야 한다.

## 수정 가능한 파일

- `tests/e2e/contact.spec.ts`, `docs/PLAN.md`, 이 지시서

## 완료 조건과 확인 방법

- [ ] 일본어·영어 Home과 Contact를 320×568·글꼴 24px, 375×667·글꼴 32px로 확인한다. 다크 모드에서 버튼 하단을 화면 아래 끝에서 10px 위에 두고 Enter를 누른다.
- [ ] 성공과 실패 모두 결과가 보일 때 버튼 위치가 유지된다. 버튼·결과는 화면 안에 있고 메일 주소·안내는 카드 밖으로 나가지 않는다.
- [ ] 기존 높이 800px의 클릭 검사를 유지한다. `pnpm build` 후 `pnpm test contact.spec.ts`와 CI 결과를 확인한다.
