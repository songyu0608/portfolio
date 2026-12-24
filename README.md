# choi | バックエンドエンジニアのポートフォリオ

[プロジェクト一覧（日本語）](https://portfolio.songyu0608.workers.dev/ja/projects/) · [Projects (English)](https://portfolio.songyu0608.workers.dev/en/projects/)

実務で担当したプロジェクトの課題・設計・成果と、個人で開発したツールを紹介しています。

> A bilingual portfolio of choi’s backend engineering work and personal projects.

## 技術事例：モバイルでの LCP のばらつきを改善

トップページの紹介文をアニメーション中に透明にしていたため、描画のタイミングによっては、演出の終了まで LCP（最大コンテンツの描画）が遅れていました。

紹介文を最初から描画し、その上にアニメーションを重ねるように変更しました。Lighthouse で再計測し、変更前後のスクリーンショットを比較して表示が変わらないことも確認しました。

[PR #50 で再現手順・CSS の変更点・計測結果を見る](https://github.com/songyu0608/portfolio/pull/50)

## 構成と検証

- React と TypeScript で画面を実装し、Astro で日本語と英語の静的ページを生成します。コマンドパレットとターミナルは初めて開くときに読み込みます。
- Cloudflare Workers でビルド結果（`dist/`）を静的アセットとして配信します。
- [GitHub Actions](.github/workflows/ci.yml) で、コードの検査とビルド、Playwright の E2E テスト、Lighthouse の計測、Workers のリダイレクト・404・応答ヘッダーの検証を行います。

[アーキテクチャ](docs/ARCHITECTURE.md) · [デザイン](docs/DESIGN.md) · [レビュー手順](docs/REVIEW.md)

## ローカルで確認

Node.js 24.19.0 と pnpm 11.25.0 を使用します。

```sh
npm install --global pnpm@11.25.0
pnpm install --frozen-lockfile
pnpm dev
```

開発サーバーの `/ja/projects/` と `/en/projects/` で各言語のプロジェクト一覧を確認できます。

### ビルドとテスト

初回は `pnpm exec playwright install chromium webkit firefox` でブラウザーをインストールします。Linux でシステム依存パッケージも必要な場合は `install` の直後に `--with-deps` を追加してください。

```sh
pnpm format:check
pnpm lint
pnpm check
pnpm build
pnpm test
pnpm lighthouse
pnpm test:workers
```

テストと計測にはビルド済みの `dist/` を使用します。`pnpm test:workers` はテスト用のサーバーを自動で起動します。手動で確認する場合は、ビルド後に `pnpm preview`（Astro）または `pnpm preview:workers`（Wrangler）を実行してください。
