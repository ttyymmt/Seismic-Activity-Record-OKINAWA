# OKINAWA SEISMIC RECORD 1920—2026

気象庁の震度データベースから抽出した「沖縄県および周辺で観測された震度3以上の地震 718件」を 3D 俯瞰地図 + 自前 SVG タイムラインで時系列アニメーションするインタラクティブ Web ページ。配色・タイポグラフィは Figma の [PairStorming UI Design](https://www.figma.com/design/U8Ewl2ucZeQJzBS45B0Vlk/Pairstorming-UI-Design?node-id=1-3) のトークンに準拠。

## 構成

```
.
├── index.html            # 単一ファイルで完結する成果物 (HTML + CSS + JS + データ)
├── jma_seismic_data.csv  # 元データ (参考用、index.html に EQ_DATA として埋め込み済み)
├── _headers              # Cloudflare Pages のレスポンスヘッダ設定
└── README.md
```

## 技術スタック

- **地図**: [MapLibre GL JS 5.24.0](https://maplibre.org/) (3D俯瞰、地形データ込み)
- **地図タイル**: Carto Positron (`basemaps.cartocdn.com/light_all`, OSMベース、APIキー不要)。スタイル変更は `initMap` 内コメント参照(`light_nolabels` / `rastertiles/voyager` / `dark_all` に1行で差し替え可)
- **地形 DEM**: `demotiles.maplibre.org/terrain-tiles/`
- **タイムライン**: 自前の SVG
- **タイポグラフィ**: Noto Sans JP (Google Fonts)
- **デザイントークン**: Figma PairStorming UI Design (`theme/primary` `#5313fe` 他)

## 機能

- ▶ Play でアニメーション再生
- 10年スライディングウィンドウ(古い地震は順次フェードアウト)
- 震度フィルタ(3+/4+/5+)
- 再生速度 0.5x 〜 32x
- マップ・サイドバー・タイムラインが連動
- 震度4以上のマーカーは2倍サイズで強調
- ドラッグで地図回転、Shift+ドラッグでチルト

## デザイントークン

Figma node `1:3` (Colors) から取得した値を CSS 変数として `index.html` の `:root` に展開しています。

| 用途 | トークン | 値 |
|---|---|---|
| アクセント (Play/Filter active 等) | `theme/primary` | `#5313fe` |
| アクセントhover | `theme/primary_light` | `#7458bf` |
| 強調 (将来用) | `theme/secondary` | `#f5a623` |
| 背景 | `scale/thin` | `#f5f4f8` |
| サーフェス | `scale/white` | `#ffffff` |
| テキスト | `scale/black` / `black_1` / `black_3` | `#000000` / `#686269` / `#aba5ae` |
| 区切り線 | `scale/black_4` / `black_5` | `#d9d3db` / `#e3dfe7` |
| エラー / 震度5 | `state/error` | `#b8234e` |
| 選択ハイライト | `state/hover_selected` | `#f0ebff` |

震度カラー(青→紫グラデーション):

| 震度 | 色 |
|---|---|
| 6+ | `#5313fe` (一段深い紫、本データには出現しない) |
| 5+ | `#9013fe` |
| 4+ | `#6753dd` |
| 3+ | `#4878f0` |

地図のマーカーは `pitchAlignment: 'map'` / `rotationAlignment: 'map'` を指定しているため、地図を傾けるとマーカーも地面に追従して横長楕円に投影されます。

## ローカル開発

外部 CDN (MapLibre, OpenStreetMap タイル, Google Fonts) に依存するため、`file://` ではなく簡易サーバー経由で開きます。

```bash
# Python
python3 -m http.server 8000
# → http://localhost:8000

# あるいは Node
npx serve .
```

主要セクションの行範囲(行数は変動します。`grep` で確認してください):

| 行範囲(目安) | 内容 |
|---|---|
| `<style>` 内 `:root` | 色トークン(Figma 由来) |
| `EQ_DATA = [...]` 行 | 718件の地震データ配列 |
| `shindoColor` / `shindoColorTimeline` | 震度→色マッピング |
| `initMap` / `renderMap` | MapLibre 初期化と DEM 追加 |
| `renderSidebar` / `highlightItem` | サイドバー |
| `renderTimeline` | 自前 SVG タイムライン |
| `addQuakeWithPulse` / `stepAnimation` | アニメーション制御 |

## Cloudflare Pages へのデプロイ (Git 連携)

このリポジトリは静的サイトなのでビルド設定は不要です。

1. このディレクトリを GitHub / GitLab にプッシュします。
2. [Cloudflare Pages ダッシュボード](https://dash.cloudflare.com/?to=/:account/pages) → **Create a project** → **Connect to Git**。
3. 対象リポジトリを選択し、以下の設定で作成します。
   - **Production branch**: `main`
   - **Framework preset**: `None`
   - **Build command**: (空欄)
   - **Build output directory**: `/`
   - **Root directory**: (空欄、リポジトリ直下)
4. **Save and Deploy** を押すと、`<your-project>.pages.dev` で公開されます。
5. `_headers` でセキュリティヘッダと `Cache-Control` をリクエスト時に Cloudflare 側で付与します。

以降は `main` への push ごとに自動でビルド・デプロイされます。プレビューブランチも自動的にユニーク URL でホスティングされます。

### Wrangler CLI で手動デプロイする場合

```bash
npm i -g wrangler        # 初回のみ
wrangler login           # 初回のみ (ブラウザでCloudflareにログイン)
wrangler pages deploy . --project-name okinawa-seismic
```

## データソース

[気象庁 震度データベース検索](https://www.data.jma.go.jp/eqdb/data/shindo/index.html)

検索条件:
- 期間: 1920-01-01 〜 2026-05-18
- 観測震度: 3以上
- 都道府県: 沖縄県(コード80)

沖縄関連の震央地名で再フィルタした 718件を `EQ_DATA` に埋め込んでいます。

## 免責

本サイトは参考情報です。災害時は必ず気象庁および自治体の公式発表をご確認ください。
