# Engineering Portfolio

> A Japanese–English engineering portfolio built with Astro and verified on Cloudflare Workers.

バックエンド開発の経験と個人プロジェクトを日本語・英語で紹介するポートフォリオです。Cloudflare 上の配信先はアクセス制限付きです。ログインせずに確認する場合は、公開 PR・実行記録またはローカルプレビューをご覧ください。

## 技術事例：モバイルの初期表示を改善

モバイルで初期表示が遅くなる問題を再現し、テキスト表示の演出が LCP に及ぼす影響を切り分けました。CSS の変更後は再計測し、スクリーンショットで見た目が変わっていないことも確認しました。

- [PR #50：再現、原因の切り分け、変更と確認結果](https://github.com/songyu0608/portfolio/pull/50)
- [GitHub Actions：品質検査と Cloudflare 配備の成功](https://github.com/songyu0608/portfolio/actions/runs/48255851905)

## 構成と検証

- Astro で `/ja/` と `/en/` の静的ページを生成し、Cloudflare Workers で静的アセットを配信します。
- React と TypeScript で画面を実装。コマンド UI は必要になった時に読み込みます。
- Playwright の E2E、Lighthouse の性能計測、Workers のリダイレクト・404・応答ヘッダーの検証を GitHub Actions で実行します。検査を通った main の変更を配備します。

[アーキテクチャ](docs/ARCHITECTURE.md) · [設計](docs/DESIGN.md) · [進捗](docs/PLAN.md) · [レビュー手順](docs/REVIEW.md)

## ローカルで確認

Node.js 24.19.0、pnpm 11.25.0 を想定しています。

```sh
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile
pnpm dev
```

開発サーバーの `/ja/` は日本語、`/en/` は英語です。検証コマンドは `pnpm format:check`、`pnpm lint`、`pnpm check`、`pnpm build`、`pnpm test`、`pnpm lighthouse`。初回の E2E では `pnpm exec playwright install chromium webkit firefox` を実行します。Workers の確認はビルド後、別端末で `pnpm preview:workers` を起動して `pnpm test:workers` を実行します。
