# 📝 Sticky TODO

デスクトップ上に付箋を自由に配置して、TODO とメモを管理できる Electron 製デスクトップアプリです。
ダークモードベースの落ち着いた UI に、やわらかいシャドウと発光感をまとった付箋カードが浮かびます。

![Sticky TODO](./docs/screenshot.png)

🌐 **[ブラウザで今すぐ試す（ライブデモ）](https://lionemikosan-sketch.github.io/sticky-todo/)** ／ 📦 [デスクトップ版をダウンロード](https://github.com/lionemikosan-sketch/sticky-todo/releases/latest)

> ライブデモはブラウザ上で動く体験版です（データはブラウザのローカルストレージに保存）。
> 「常に手前に表示」やウィンドウ操作などネイティブ機能はデスクトップ版（Electron）でのみ利用できます。

---

## ✨ 特長

- **付箋カード** — デスクトップ上を自由にドラッグ／リサイズ／ピン留め／複製／折りたたみ
- **2 つの付箋タイプ** — チェックリスト型（TODO）と自由記述型（メモ）
- **タスク管理** — 完了チェック・期限・優先度（高 / 中 / 低）・ドラッグ並び替え
- **検索** — タイトル・タスク・メモを横断検索し、ヒットした語をハイライト
- **テーマ／表示** — 5 色のカラーパレット、付箋ごとの透明度、ウィンドウ常時最前面
- **完全ローカル保存** — すべての状態を自動保存し、再起動後に完全復元
- **ショートカット** — `⌘/Ctrl + K` 検索、`⌘/Ctrl + N` 新規付箋
- **Windows / macOS** 対応のデスクトップアプリ構成

---

## 🧱 技術スタック

| 領域 | 採用技術 |
| --- | --- |
| デスクトップ | Electron 33 |
| UI | React 18 + TypeScript |
| ビルド | Vite 5 + `vite-plugin-electron` |
| 状態管理 | Zustand（`persist` ミドルウェアで localStorage 永続化） |
| スタイル | プレーン CSS（CSS 変数によるテーマ）|
| 配布 | electron-builder（dmg / zip / nsis）|

---

## 📁 ファイル構成

```
sticky-todo/
├─ package.json            # 依存・スクリプト・electron-builder 設定
├─ tsconfig.json
├─ vite.config.ts          # Vite + Electron プラグイン設定
├─ index.html
├─ electron/
│  ├─ main.ts              # メインプロセス（ウィンドウ生成・IPC）
│  └─ preload.ts           # contextBridge による安全な API 公開
└─ src/
   ├─ main.tsx             # React エントリ
   ├─ App.tsx              # 画面全体・ショートカット・ボード
   ├─ store.ts             # Zustand ストア（永続化・デモ投入）
   ├─ types.ts             # 型定義
   ├─ styles.css           # 全スタイル
   ├─ electron.d.ts        # window.electronAPI 型
   ├─ lib/
   │  ├─ colors.ts         # カラーパレット定義
   │  ├─ demoData.ts       # 初回起動時のサンプル付箋
   │  ├─ format.ts         # 日付・優先度フォーマッタ
   │  ├─ highlight.tsx     # 検索ハイライト
   │  └─ id.ts             # ユニーク ID 生成
   └─ components/
      ├─ TopBar.tsx        # 上部バー（検索・設定・ウィンドウ操作）
      ├─ StickyNote.tsx    # 付箋カード本体（ドラッグ／リサイズ）
      ├─ TaskRow.tsx       # タスク 1 行（チェック・期限・優先度・並び替え）
      ├─ NoteMenu.tsx      # 付箋の「…」メニュー
      ├─ AddButton.tsx     # 右下の追加ボタン（FAB）
      ├─ SettingsPanel.tsx # 設定パネル
      └─ Icons.tsx         # インライン SVG アイコン
```

---

## 🚀 セットアップ

前提: **Node.js 18 以上**（推奨 20+）と npm。

```bash
cd sticky-todo
npm install
```

## 🖥 開発起動

```bash
npm run dev
```

Vite の開発サーバーが立ち上がり、自動的に Electron ウィンドウが開きます。
ソースを編集するとホットリロードされます。

## 📦 ビルド（配布パッケージ作成）

```bash
# レンダラ + Electron をビルドし、OS 向けインストーラを生成
npm run dist          # 実行中の OS 向け
npm run dist:mac      # macOS (.dmg / .zip)
npm run dist:win      # Windows (.exe / nsis)
```

生成物は `release/` に出力されます。

> アイコンを差し替える場合は `build` セクション（package.json）に `mac.icon` /
> `win.icon` を追加し、`build/icon.icns`・`build/icon.ico` を用意してください。

---

## ⌨️ ショートカット

| キー | 動作 |
| --- | --- |
| `⌘ / Ctrl + K` | 検索ボックスにフォーカス |
| `⌘ / Ctrl + N` | 新規 TODO 付箋を追加 |
| `Enter` | タイトル／タスク編集を確定 |
| `Esc` | 編集・メニューを閉じる |

---

## 🧭 使い方

- **付箋を追加**: 右下の `＋` をクリック → TODO / メモを選択
- **移動**: 付箋ヘッダーをドラッグ
- **リサイズ**: 右下隅をドラッグ
- **タイトル編集**: タイトルをダブルクリック
- **タスク追加**: 「タスクを追加」をクリック
- **完了**: 左のチェックボックスをクリック（取り消し線で区別）
- **並び替え**: タスク行をドラッグして入れ替え
- **期限 / 優先度**: タスク行ホバー時のツールから設定
- **色・透明度・タイプ切替・複製・削除**: 付箋右上の `…` メニュー
- **常に手前に表示**: 上部バーのピンアイコン、または設定パネル

---

## 💾 保存について

状態は Zustand の `persist` を通じて `localStorage`（Electron の userData 配下に永続化）へ自動保存されます。保存対象:

位置 / サイズ / 色 / タイトル / タスク内容 / 完了状態 / 期限 / 優先度 /
折りたたみ状態 / ピン留め状態 / メモ内容 / 付箋タイプ / 透明度 / 重なり順 / 設定

アプリを閉じて再度開くと、すべて同じ状態で復元されます。

---

## 🔮 今後の拡張案

- 複数ボード / タグによる分類とフィルタ
- クラウド同期（任意のバックエンド or ファイル同期）
- 付箋・タスクのリマインダー通知（Electron Notification）
- マークダウン対応のメモ、画像添付
- ボードのズーム / パン、グリッドスナップ
- iCloud / Google ドライブ等への JSON エクスポート・インポート
- ライト／その他テーマの追加、フォントサイズ設定
- 完了タスクのアーカイブ・履歴
- グローバルホットキーでのクイック付箋作成

---

## 📄 ライセンス

MIT
