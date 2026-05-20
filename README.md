# 沖縄地震ダッシュボード

気象庁が発表した震源・震度情報のうち、沖縄県および周辺で発生・観測されたものを集約して可視化する Next.js (App Router) ベースの Web アプリです。

データは [P2P地震情報 JSON API v2](https://www.p2pquake.net/develop/json_api_v2/) (一次情報: 気象庁) から取得し、5分ごとに ISR で再生成します。

## 技術スタック

- Next.js 16 (App Router) / React 19
- TypeScript
- Tailwind CSS v4
- データ取得: `fetch` + `next: { revalidate: 300 }`

## ローカル開発

```bash
npm install
npm run dev
# http://localhost:3000
```

主要なエントリポイント:

- [src/app/page.tsx](src/app/page.tsx) — ダッシュボード本体 (Server Component)
- [src/lib/earthquake.ts](src/lib/earthquake.ts) — P2P API 連携・沖縄関連イベントの抽出・整形
- [src/components/](src/components/) — ScaleBadge / SummaryCards / EarthquakeCard

## ビルド / lint

```bash
npm run lint
npm run build
```

## Vercel へのデプロイ

このプロジェクトは追加設定なしで Vercel にデプロイできます。

### GitHub 経由 (推奨)

1. このディレクトリを GitHub リポジトリに push します。
2. [vercel.com/new](https://vercel.com/new) で対象リポジトリを Import します。
3. Framework は自動検出される **Next.js** のままで OK。Build / Output / Install すべて既定値のまま **Deploy** を押します。
4. 環境変数の設定は不要です (公開 API のみ使用)。

### Vercel CLI 経由

```bash
npm i -g vercel    # 初回のみ
vercel             # プレビュー環境にデプロイ
vercel --prod      # 本番環境にデプロイ
```

### 再生成の仕組み

- ホームページは `export const revalidate = 300` により最長5分間キャッシュされます。
- 5分経過後の最初のリクエストでバックグラウンドで再生成されます (ISR)。
- 強制再生成したい場合は Vercel ダッシュボード → Deployments → **Redeploy** を実行してください。

## データソースと免責

- 一次情報: 気象庁
- 配信: [P2P地震情報 JSON API v2](https://www.p2pquake.net/develop/json_api_v2/)
- 本サイトは参考情報です。災害時は必ず気象庁および自治体の公式発表をご確認ください。
