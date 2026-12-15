const fs = require('fs');

console.log('📚 ファインチューニングデータ変換開始...\n');

// data/chat_examples.jsonlを読み込み
const data = fs.readFileSync('data/chat_examples.jsonl', 'utf8')
    .split('\n')
    .filter(line => line.trim())
    .map(line => JSON.parse(line));

console.log(`✅ ${data.length}個の会話例を読み込みました`);

// Gemini Fine-tuning形式に変換
// 重要: roleは "user" と "model" を使用（"assistant"ではない）
const tuningData = data.map(item => ({
    messages: [
        { role: "user", content: item.messages[0].content },
        { role: "model", content: item.messages[1].content }
    ]
}));

// JSONL形式で保存（1行に1つのJSON）
const output = tuningData.map(item => JSON.stringify(item)).join('\n');
fs.writeFileSync('training_data.jsonl', output);

console.log(`✅ training_data.jsonl を作成しました`);
console.log(`\n📊 統計情報:`);
console.log(`   - 学習例数: ${tuningData.length}個`);
console.log(`   - ファイルサイズ: ${(output.length / 1024).toFixed(2)} KB`);

// サンプルを表示
console.log(`\n📝 サンプル（最初の3例）:`);
tuningData.slice(0, 3).forEach((item, index) => {
    console.log(`\n例 ${index + 1}:`);
    console.log(`  User: ${item.messages[0].content}`);
    console.log(`  Model: ${item.messages[1].content}`);
});

console.log(`\n✨ 完了！次のステップ:`);
console.log(`1. Google AI Studio にアクセス: https://aistudio.google.com/`);
console.log(`2. 左メニューから「Tuned models」を選択`);
console.log(`3. 「New tuned model」をクリック`);
console.log(`4. training_data.jsonl をアップロード`);
console.log(`5. Base model: gemini-1.5-flash-002 を選択`);
console.log(`6. 「Start tuning」をクリック`);
