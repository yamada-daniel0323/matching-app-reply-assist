const { ChromaClient } = require('chromadb');
const fs = require('fs');

async function setupRAG() {
    console.log('🚀 RAGシステムのセットアップ開始...\n');

    // Chromaクライアントを初期化
    const client = new ChromaClient();

    // コレクションを作成（既存の場合は削除して再作成）
    try {
        await client.deleteCollection({ name: "chat_examples" });
        console.log('✅ 既存のコレクションを削除しました');
    } catch (e) {
        // コレクションが存在しない場合は無視
    }

    const collection = await client.createCollection({
        name: "chat_examples",
        metadata: { "hnsw:space": "cosine" }
    });
    console.log('✅ 新しいコレクションを作成しました\n');

    // data/chat_examples.jsonlから会話例を読み込み
    const data = fs.readFileSync('data/chat_examples.jsonl', 'utf8')
        .split('\n')
        .filter(line => line.trim())
        .map(line => JSON.parse(line));

    console.log(`📚 ${data.length}個の会話例を読み込みました\n`);

    // ベクトルDBに追加
    const documents = [];
    const metadatas = [];
    const ids = [];

    data.forEach((item, index) => {
        const userMessage = item.messages[0].content;
        const assistantMessage = item.messages[1].content;

        // ユーザーメッセージをドキュメントとして保存
        documents.push(userMessage);
        metadatas.push({
            user: userMessage,
            assistant: assistantMessage,
            index: index
        });
        ids.push(`example_${index}`);
    });

    // 一括追加
    await collection.add({
        documents: documents,
        metadatas: metadatas,
        ids: ids
    });

    console.log('✅ ベクトルDBに会話例を追加しました');
    console.log(`   - ドキュメント数: ${documents.length}個`);
    console.log(`   - ベクトル化完了\n`);

    // テスト検索
    console.log('🔍 テスト検索を実行...\n');
    const testQuery = "カフェ巡り好きです";
    const results = await collection.query({
        queryTexts: [testQuery],
        nResults: 3
    });

    console.log(`クエリ: "${testQuery}"`);
    console.log('\n関連する会話例（上位3件）:');
    results.metadatas[0].forEach((meta, i) => {
        console.log(`\n${i + 1}. User: ${meta.user}`);
        console.log(`   Assistant: ${meta.assistant}`);
    });

    console.log('\n✨ RAGシステムのセットアップ完了！');
    console.log('\n次のステップ:');
    console.log('1. APIルートを更新してRAGを統合');
    console.log('2. 動的にFew-shot例を選択');
    console.log('3. トークン消費を50-60%削減');
}

setupRAG().catch(console.error);
