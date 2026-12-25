# LIVE SURVIVOR 3D

TikTok LIVE向けの3Dサバイバルゲーム試作。Three.js + Vite で動作します。

## 現在入っている機能

- 斜め上から見下ろす3Dカメラ
- 廃墟の街のプロシージャルなステージ
- WASD / 矢印キーによる移動
- 最も近い敵への自動射撃
- ゾンビの追跡・接触ダメージ
- 敵撃破、経験値回収、レベルアップ
- 3択の強化選択
- 妨害イベントのテストボタン（ゾンビ襲来・大型ゾンビ・空爆）
- GitHub Pagesへの自動デプロイ workflow

## ローカルで起動する

Node.js 22 以降を用意して、プロジェクトフォルダで実行します。

```bash
npm install
npm run dev
```

ターミナルに表示されるURL（通常は http://localhost:5173 ）をブラウザで開きます。

公開用ビルドを確認するには：

```bash
npm run build
npm run preview
```

## GitHubに公開する

1. GitHubで `live-survivor-3d` という名前の新しいリポジトリを作成します。
2. このフォルダの中身をリポジトリにアップロードして、`main` ブランチに push します。
3. GitHubのリポジトリで **Settings → Pages → Build and deployment → Source** を開き、**GitHub Actions** を選びます。
4. Actionsタブで `Deploy LIVE SURVIVOR 3D to GitHub Pages` が完了するのを待ちます。
5. Settings → Pages に公開URLが表示されます。

> 注意：このプロジェクトの `vite.config.js` はリポジトリ名を `live-survivor-3d` とする前提です。別名にする場合は `base` の `/live-survivor-3d/` を実際のリポジトリ名に変更してください。

## TikTok LIVE連携について

今の妨害ボタンはゲーム内テスト用です。TikTok LIVEのコメントやギフトを本当に受け取る機能はまだありません。公開後に、認証情報をブラウザへ置かずに受け取るサーバー側の中継機能を追加する設計です。
