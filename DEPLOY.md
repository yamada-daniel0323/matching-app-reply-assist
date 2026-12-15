# デプロイガイド

このガイドでは、マッチングアプリ返信アシストを本番環境にデプロイする方法を説明します。

## Vercelへのデプロイ（推奨）

Vercelは、Next.jsアプリケーションのデプロイに最適なプラットフォームです。

### 前提条件

- [Vercel](https://vercel.com)アカウント
- GitHubアカウント（推奨）
- Gemini APIキー

### 手順

#### 1. GitHubリポジトリの作成（推奨）

```bash
# Gitリポジトリを初期化（まだの場合）
git init

# すべてのファイルをステージング
git add .

# 初回コミット
git commit -m "Initial commit"

# GitHubリポジトリを作成し、リモートを追加
git remote add origin https://github.com/your-username/your-repo-name.git

# プッシュ
git push -u origin main
```

> [!IMPORTANT]
> `.env.local`ファイルは`.gitignore`に含まれているため、GitHubにプッシュされません。これは正しい動作です。

#### 2. Vercelでプロジェクトをインポート

1. [Vercel Dashboard](https://vercel.com/dashboard)にログイン
2. 「Add New...」→「Project」をクリック
3. GitHubリポジトリを選択してインポート
4. プロジェクト設定を確認（デフォルトで問題ありません）

#### 3. 環境変数の設定

Vercelのプロジェクト設定で環境変数を追加します:

1. プロジェクトの「Settings」→「Environment Variables」に移動
2. 以下の環境変数を追加:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: あなたのGemini APIキー
   - **Environment**: Production、Preview、Development すべてにチェック

3. 「Save」をクリック

#### 4. デプロイ

環境変数を設定すると、Vercelが自動的にデプロイを開始します。

- デプロイの進行状況は「Deployments」タブで確認できます
- デプロイが完了すると、本番URLが表示されます（例: `https://your-project.vercel.app`）

### 自動デプロイ

GitHubリポジトリと連携している場合、以下の操作で自動的にデプロイされます:

- **本番デプロイ**: `main`ブランチへのプッシュ
- **プレビューデプロイ**: プルリクエストの作成

## その他のプラットフォーム

### Netlify

1. [Netlify](https://www.netlify.com/)にログイン
2. 「Add new site」→「Import an existing project」
3. GitHubリポジトリを選択
4. ビルド設定:
   - **Build command**: `npm run build`
   - **Publish directory**: `.next`
5. 環境変数を設定:
   - `GEMINI_API_KEY`: あなたのAPIキー
6. 「Deploy site」をクリック

### Railway

1. [Railway](https://railway.app/)にログイン
2. 「New Project」→「Deploy from GitHub repo」
3. リポジトリを選択
4. 環境変数を設定:
   - `GEMINI_API_KEY`: あなたのAPIキー
5. 自動的にデプロイが開始されます

### セルフホスティング（VPS/クラウド）

#### ビルド

```bash
npm run build
```

#### 起動

```bash
npm start
```

デフォルトでは`http://localhost:3000`で起動します。

#### PM2を使用した永続化（推奨）

```bash
# PM2をインストール
npm install -g pm2

# アプリケーションを起動
pm2 start npm --name "reply-assist" -- start

# 自動起動を設定
pm2 startup
pm2 save
```

#### Nginxリバースプロキシの設定例

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## カスタムドメインの設定

### Vercelでのカスタムドメイン

1. プロジェクトの「Settings」→「Domains」に移動
2. カスタムドメインを入力
3. DNSレコードを設定（Vercelが指示を表示します）
4. SSL証明書は自動的に発行されます

## トラブルシューティング

### ビルドエラー

**問題**: `GEMINI_API_KEY is not defined`

**解決策**: 環境変数が正しく設定されているか確認してください。

### APIエラー

**問題**: `429 Too Many Requests`

**解決策**: Gemini APIのクォータ制限に達しています。以下を確認:
- APIキーが有効か
- 無料枠の制限を超えていないか
- 必要に応じて有料プランへのアップグレードを検討

### デプロイ後に動作しない

**問題**: デプロイは成功したが、アプリケーションが動作しない

**解決策**:
1. ブラウザの開発者ツールでエラーを確認
2. Vercelのログを確認（「Deployments」→該当デプロイ→「Logs」）
3. 環境変数が正しく設定されているか再確認

## セキュリティのベストプラクティス

- ✅ APIキーは環境変数として設定し、コードに直接記述しない
- ✅ `.env.local`ファイルは`.gitignore`に含める
- ✅ 本番環境では異なるAPIキーを使用することを推奨
- ✅ 定期的にAPIキーをローテーションする

## パフォーマンス最適化

- **Edge Functions**: Vercel Edge Functionsを使用してレスポンス速度を向上
- **キャッシング**: 静的アセットのキャッシュを有効化
- **画像最適化**: Next.js Image コンポーネントを使用

## サポート

問題が発生した場合は、GitHubのIssuesで報告してください。
