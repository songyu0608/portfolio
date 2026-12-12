# T06 후속 · 기술 배지와 AI 개발 도구

- 담당 codex
- 상태 review
- 브랜치 `codex/T06-skill-badges`

## 범위

- 공용 `SkillTag`가 기술명 왼쪽에 작은 단색 아이콘을 붙이고, 스크린 리더에는 기존 기술명만 전달한다. 홈과 About, 프로젝트 카드와 상세가 같은 배지를 쓴다.
- 홈 주요 기술 아래에 기존 `ai-development` 목록을 따로 보여 준다. 프로젝트에서는 두 언어의 `data-platform`에만 사용한 도구를 명시한다. 주력 기술, 역할, 공정, 성과에는 포함하지 않는다.
- 수정 범위는 위 화면 컴포넌트와 스타일, 콘텐츠 스키마와 조회, 해당 프로젝트 원고 두 벌, 공통 번역, 관련 E2E와 접근성 스냅샷, 이 지시서와 PLAN이다. 로컬에서 빌드와 화면 검증까지만 진행한다.

## 아이콘 출처와 사용 범위

`src/components/SkillIcon.tsx`의 네 SVG는 이 저장소용으로 직접 그린 일반 그림이다. 제3자 로고의 경로, 아이콘 패키지, 참고 사이트의 자산을 가져오지 않았다. 이 그림에 따로 배포할 외부 저작권 고지는 없다. 기술명은 사용 기술을 식별하는 텍스트로 남긴다.

| 대상 | 그림 | 공식 로고 대신 그림을 쓴 근거 |
| --- | --- | --- |
| Python | 몸을 구부린 뱀 한 마리 | [PSF 정책](https://www.python.org/psf/trademarks/)의 파생 로고·색상 및 표기 조건을 고려해 두 마리 로고를 쓰지 않는다. |
| Java | J가 적힌 소스 파일 | [Oracle 지침 2쪽](https://www.oracle.com/rs/a/ocom/docs/java-licensing-logo-guidelines-1908204.pdf#page=2)에 따라 커피 잔 로고와 변형을 쓰지 않는다. |
| AWS Glue | 두 입력이 합쳐지는 흐름 | [AWS 아이콘 안내](https://aws.amazon.com/architecture/icons/) 및 [상표 지침 §9](https://aws.amazon.com/trademark-guidelines/)에서 배지용 단색 변형을 확인할 수 없어 서비스 로고를 쓰지 않는다. |
| GitHub | 버전 관리 브랜치 | [GitHub 로고 지침](https://brand.github.com/foundations/logo)에서 단순 기술 목록의 용도를 확인할 수 없어 Invertocat을 쓰지 않는다. |

## 확인 기준

이름이 정확히 일치할 때만 장식 SVG를 출력한다. 그 외 이름은 빈 자리 없이 글자로만 남긴다. 두 언어, 밝고 어두운 테마, 데스크톱과 좁은 모바일에서 줄바꿈, 기존 배지와 공정의 대비, 외부 요청, 접근성 트리를 확인한다. 포맷, lint, 타입, 정적 빌드와 Playwright 검사를 실행한다.
