# 面談スケジューラー

## デプロイ手順（Vercel）

### 1. GitHubにアップロード

1. https://github.com/new でリポジトリ作成（名前: `mendan-app`）
2. このフォルダをアップロード:
   - GitHub Desktop を使うのが一番かんたん
   - または `git init && git add . && git commit -m "init" && git push`

### 2. Vercelにデプロイ

1. https://vercel.com にアクセス（GitHubアカウントでログイン）
2. 「Add New Project」→ `mendan-app` を選択
3. 「Environment Variables」に追加:
   ```
   Name:  ANTHROPIC_API_KEY
   Value: sk-ant-（コンソールで発行したAPIキー）
   ```
4. 「Deploy」ボタンを押すだけ

### 3. 完了

`https://mendan-app-xxxx.vercel.app` のようなURLが発行されます。
このURLを友達に送れば誰でも使えます。

---

## ローカルで動かす場合

```bash
npm install
cp .env.example .env.local
# .env.local の ANTHROPIC_API_KEY を編集

npm run dev
# → http://localhost:3000
```

## APIキー発行

https://console.anthropic.com/keys でAPIキーを発行してください。
サーバー側（Vercel）で管理するため、ユーザーにAPIキーを入力させる必要はありません。
