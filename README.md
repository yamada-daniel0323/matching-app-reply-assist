# マッチングアプリ返信アシスト

マッチングアプリで届いたメッセージを入力すると、**Gemini が自分の返信案を作る** Web アプリです。
会話の流れ（直近10往復）を踏まえて、相手の文量やテンションに合わせた返信を生成します。

> 送信は人がやる前提の「返信案づくり」ツールです。アプリへの自動送信機能は持っていません。

## 工夫したところ

- **プロンプトを YAML に分離**：話し方の戦略（ミラーリング、共感 → 自己開示 → 質問の3段構成、食事の誘いから連絡先交換への流れ）と Few-Shot の会話例は `prompts.yaml` にまとめています。コードを触らずに調整できます。
- **画面から追加の指示**：サイドバーに書いた指示は、YAML の指示に追記されます。試行錯誤しやすくするためです。
- **会話履歴の制御**：直近20メッセージだけをプロンプトに入れて、トークン数を抑えています。使ったトークン数は画面に表示します。
- **学習データの整備**：会話例（`data/chat_examples.jsonl`、49件）は、ファインチューニング用の形式（`training_data.jsonl`）に変換できます。ChromaDB に入れて、似た会話例を検索する RAG にも使えます。
- **APIキー未設定でも動く**：キーがなければモックの応答を返します。画面の確認だけならキーは不要です。

## 技術スタック

Next.js 16（App Router）/ React 19 / TypeScript / Tailwind CSS / Google Gemini API / ChromaDB / js-yaml

## セットアップ

```bash
npm install
cp .env.example .env.local   # GEMINI_API_KEY を設定
npm run dev                  # http://localhost:3000
```

## 使い方

1. 相手から届いたメッセージを入力して送信する
2. AI が返信案を作る（会話履歴は自動で引き継がれる）
3. 必要に応じて、サイドバーに追加の指示を書く（例：「敬語で」「短めに」）

## スクリプト

| コマンド | 内容 |
|---|---|
| `node scripts/convert-to-tuning-format.js` | `data/chat_examples.jsonl` → `training_data.jsonl`（Gemini のチューニング形式）に変換 |
| `node scripts/setup-rag.js` | 会話例を ChromaDB に登録する（ChromaDB サーバーが必要） |
| `node scripts/check-env.js` | 環境変数をチェックする（`npm run dev` の前に自動で実行） |

## 構成

```
├── src/app/api/generate/route.ts   # Gemini 呼び出し（プロンプト組み立て・履歴制御）
├── src/app/page.tsx                # チャットUI
├── src/components/ui/              # UIコンポーネント
├── prompts.yaml                    # 話し方の戦略と Few-Shot 会話例
├── data/chat_examples.jsonl        # 会話例（自作）
├── training_data.jsonl             # チューニング用に変換したデータ
└── scripts/                        # 変換・RAG・環境チェック
```

デプロイ手順は [DEPLOY.md](./DEPLOY.md) を参照してください。

## 注意

返信案を作るための補助ツールです。実際のサービスで使う場合は、各サービスの利用規約を確認してください。

MIT License
