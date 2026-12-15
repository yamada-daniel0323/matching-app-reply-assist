// Check and display environment variables at startup
const fs = require('fs');
const path = require('path');

console.log('\n========================================');
console.log('🔧 Environment Configuration Check');
console.log('========================================');

// Read .env.local file
const envPath = path.join(__dirname, '..', '.env.local');
let apiKey = null;

if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const match = envContent.match(/GEMINI_API_KEY=(.+)/);
    if (match) {
        apiKey = match[1].trim();
    }
}

if (apiKey) {
    console.log('✅ GEMINI_API_KEY is set');
    console.log('   First 10 chars:', apiKey.substring(0, 10) + '...');
    console.log('   Last 4 chars:', '...' + apiKey.substring(apiKey.length - 4));
    console.log('   Full length:', apiKey.length, 'characters');
} else {
    console.log('❌ GEMINI_API_KEY is NOT set');
}

console.log('========================================\n');
