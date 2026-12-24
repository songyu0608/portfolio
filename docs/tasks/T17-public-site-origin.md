# T17 후속 · 기본 사이트 주소와 배포 확인

상태는 검토 중이다. 이 변경은 #57의 변형별 설정을 기준으로 한다.
기본 사이트 주소 변경은 #68에서 독립적으로 검토할 수 있다. #56의 결정을 반영한 #57에서도 같은 기본 주소를 쓴다.
#67은 #57 위에서 검증한다. #57의 이력을 보존해 main에 통합한 뒤 #67의 기준을 main으로 바꾸고,
그때의 main을 반영한 새 커밋으로 CI를 다시 확인한다. 기준 변경만으로 새 검사가 실행됐다고 판단하지 않는다.
이 문서의 점검 절차는 배포나 접근 정책 변경을 승인하지 않는다.

## 기본 사이트의 공개 범위

기본 사이트는 로그인 없이 열람하는 것을 목표로 한다.
검색 노출 여부는 별개이며 현재 두 빌드 모두 `X-Robots-Tag: noindex`를 유지한다.
2026-12-24에 쿠키와 인증 정보 없이 아래 두 주소에 보낸 HEAD 요청은 각각
HTTP 200과 `noindex`를 반환했다. 리디렉션은 따라가지 않았다.

- [일본어 프로젝트 목록](https://portfolio.songyu0608.workers.dev/ja/projects/)
- [영어 프로젝트 목록](https://portfolio.songyu0608.workers.dev/en/projects/)

이 결과만으로 본문 내용이나 계정의 Cloudflare Access 설정을 확정할 수 없다.
과거 공개 준비 목록의 잠금 해제와 검색 허용은 자동으로 실행할 절차가 아니다.
기본 사이트의 접근 목표를 다른 Worker에 적용하지 않는다.

### 어사인용 첫 배포 보류

CI는 어사인용을 빌드하고 검사하지만 해당 Worker로 배포하지 않는다.
소유자가 대상 호스트의 실제 Access 적용 범위, 허용 대상, 배포 권한을 확인해야 한다.
두 변형의 임시 항목을 따로 확인하고 어사인용 소개를 포함해 원고 검토를 마친 뒤
배포 단계를 추가하는 별도 변경과 명시적인 승인이 필요하다.

## 배포 전 검증

1. 두 빌드는 같은 `dist/`를 사용한다. 다음 빌드가 이전 파일을 바꾸기 전에 아래 순서로 검사한다.
2. SEO 검사는 호스트를 빌드 결과에서 추정하지 않는다. 승인된 배포 주소와 빌드한 HTML 경로를 조합해 canonical, OG 주소와 이미지, ja·en·x-default, sitemap의 모든 위치와 대체 링크, robots의 sitemap 주소를 대조한다.
3. 주소를 변경하면 설정과 독립 기대값을 각각 검토하고 공개 안내 링크도 확인한다. 접근 정책이나 검색 노출을 이 변경에 묶지 않는다.

```sh
node --test scripts/variant.test.mjs
pnpm build
pnpm test --project=chromium tests/e2e/seo.chromium.spec.ts tests/e2e/assign.chromium.spec.ts
pnpm build:assign
SITE_VARIANT=assign pnpm test --project=chromium tests/e2e/seo.chromium.spec.ts tests/e2e/assign.chromium.spec.ts
```

## 승인된 배포 후 점검

- 배포 전에는 각 Worker의 마지막 정상 버전 ID와 해당 커밋을 내부 기록에 남긴다. 배포 후에는 대상별 활성 버전과 CI의 커밋을 대조한다. 작업이 중간에 취소된 경우도 확인한다.
- 기본 사이트에서 쿠키 없이 아래 요청을 실행한다. 루트의 301과 `/ja/` 이동, 두 목록의 200과 `noindex`, 없는 경로의 404를 확인한다. 리디렉션 대상에 인증 정보가 포함될 수 있으므로 전체 헤더나 로그인 주소를 기록하지 않는다.
- 예상하지 못한 로그인 요구, 리디렉션, 오류, 헤더 누락이 있으면 추가 배포를 멈추고 영향 범위를 확인한다. 접근 정책은 그대로 둔다.

```sh
site=https://portfolio.songyu0608.workers.dev
for path in / /ja/projects/ /en/projects/ /__missing-site-check__/; do
  printf '%s\n' "$path"
  curl -q --head --silent --show-error --max-time 15 "$site$path" |
    awk 'tolower($1) ~ /^http\// { print $1, $2 }
         tolower($1) == "location:" { print "ja redirect", ($2 ~ /^(https:\/\/portfolio\.songyu0608\.workers\.dev)?\/ja\/\r?$/) }
         tolower($1) == "x-robots-tag:" { print "noindex", (tolower($2) ~ /^noindex\r?$/) }'
done
```

## 복구

1. 실패한 단계와 각 Worker의 활성 버전을 확인한다. 한쪽만 바뀌었을 수 있으므로 둘을 일괄 복구하지 않는다.
2. 배포 변경이 원인이고 복구 승인이 있으면 담당자가 해당 Worker의 배포 이력에서 기록해 둔 직전 정상 버전을 선택해 복원한다. 호환되지 않는 설정 변경이 있거나 정상 버전을 확인할 수 없으면 중단한다.
3. 활성 버전을 다시 대조하고 같은 상태 코드와 헤더를 확인한다. 원인과 복구 결과를 기록한 뒤 수정 PR의 CI를 확인한다. 다음 main 배포가 같은 문제를 다시 반영하지 않도록 한다.
