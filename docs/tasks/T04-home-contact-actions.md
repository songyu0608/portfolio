# T04 후속: 홈 연락 버튼

- 담당: codex
- 상태: review
- 브랜치: `codex/T04-home-contact-actions`

## 범위

일·영문 홈 히어로에서 기존 행동 링크 두 개를 이메일·LinkedIn·GitHub 버튼으로 교체한다. 기존 연락처 콘텐츠와 사이트 색을 사용한다. 이메일은 채운 버튼으로, 나머지는 테두리 버튼으로 표시한다. 프로젝트 메뉴 및 대표 프로젝트, Contact 페이지, 푸터, 연락 폼, 배포와 접근 제어는 바꾸지 않는다.

## 수정 파일

`src/layouts/HomeLayout.astro`, `src/components/pages/HomePage.tsx`, `src/components/pages/HomePage.module.css`, `src/i18n/ui.ts`, 홈 관련 E2E 및 ARIA 스냅샷, PLAN 및 DESIGN 문서.

## 확인 기준

- 양쪽 홈에 세 링크가 순서대로 보이고 주소는 기존 Contact와 일치한다.
- 좁은 화면에서 넘치지 않고, 키보드로 세 버튼에 순서대로 접근할 수 있다.
- 양쪽 홈 접근성 스냅샷을 검토하고 포맷, lint, 타입, 빌드를 검사한다.
