// 과거 프로젝트의 참여 이력. 기간과 상세 링크는 프로젝트 컬렉션에서 가져온다.
export const currentProjectSlug = 'data-platform';

export const pastEngagements = [
  {
    slug: 'insurance-commission-operations',
    ja: '保険代理店向け手数料管理のサブリーダー。契約と手数料の不整合を調べ、補正データの準備や新規事象の引き継ぎを担当。',
    en: 'Deputy lead for insurance agency commissions. Investigated discrepancies between contracts and fees, prepared corrections and handed over new cases.',
  },
  {
    slug: 'election-results-operations',
    ja: '選挙開票速報の運用チームのサブリーダー。当日用手順書の作成、障害切替テスト、データ送受信を担当。',
    en: 'Deputy operations lead for election coverage. Wrote the election-day runbook, tested failover and handled incoming and outgoing vote counts.',
  },
  {
    slug: 'customer-id-integration',
    ja: '自動車関連サービスの開発メンバー。顧客ID統合に伴うログインAPIの詳細設計からテストまでを担当。',
    en: 'Developer for automotive services. Designed, implemented and tested the login API for customer ID integration.',
  },
  {
    slug: 'newspaper-archive',
    ja: '新聞統合アーカイブのサブリーダー。画面・帳票の要件をまとめ、基本設計で作業を分担し、設計書をレビュー。',
    en: 'Deputy lead for the newspaper archive. Gathered screen and report requirements, assigned screen designs and reviewed the specifications.',
  },
  {
    slug: 'legal-search',
    ja: '法律情報検索の開発メンバー。外部連携用APIの開発と、テストで見つけた検索の遅延を調査・改善。',
    en: 'Developer for legal information search. Built an external API and investigated and resolved search delays found in testing.',
  },
  {
    slug: 'staff-leave-approval',
    ja: '教職員向け給与・休暇管理の開発メンバー。休暇申請・承認の画面とAPIを実装し、不具合修正と各工程のテストを担当。',
    en: 'Developer for school staff payroll and leave management. Implemented leave and approval screens and APIs, fixed defects and tested across development stages.',
  },
];

export const professionalSlugs = new Set([
  currentProjectSlug,
  ...pastEngagements.map((entry) => entry.slug),
]);
