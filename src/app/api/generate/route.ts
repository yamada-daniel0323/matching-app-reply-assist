import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import * as fs from "fs";
import * as path from "path";
import * as yaml from "js-yaml";

// Load prompts from YAML file
const promptsPath = path.join(process.cwd(), "prompts.yaml");
const promptsData = yaml.load(fs.readFileSync(promptsPath, "utf8")) as {
    system_instruction: string;
};

export async function POST(req: Request) {
    try {
        const { messages, systemPrompt } = await req.json();

        const apiKey = process.env.GEMINI_API_KEY;

        // Use mock response if no API key
        if (!apiKey) {
            // Simulate delay
            await new Promise((resolve) => setTimeout(resolve, 1000));
            return NextResponse.json({
                content: `【Simulated Gemini Response】\nGEMINI_API_KEY が設定されていません。\n\nこんにちは。APIキーを設定すると、Geminiによる生成結果が表示されます。`,
            });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: "gemini-3-flash-preview",
            generationConfig: {
                temperature: 0.8,
                topP: 0.9,
                topK: 40,
                maxOutputTokens: 150,
            }
        });

        // Use system instruction from YAML
        // 画面の「追加の指示」があれば YAML の指示に追記する
        const systemInstruction = systemPrompt?.trim()
            ? `${promptsData.system_instruction}\n\n### 【追加の指示】\n${systemPrompt.trim()}`
            : promptsData.system_instruction;

        // Construct the prompt with conversation history
        let prompt = systemInstruction + "\n\n";

        // Append conversation history (limit to last 10 turns = 20 messages)
        if (messages && messages.length > 0) {
            const recentMessages = messages.slice(-20);
            prompt += "【会話履歴】\n";
            recentMessages.forEach((msg: any) => {
                const roleLabel = msg.role === 'user' ? '相手' : 'あなた';
                prompt += `${roleLabel}: ${msg.content}\n`;
            });
            prompt += "\n【重要】上記の会話履歴を踏まえて、直前の相手のメッセージに対して適切に応答してください。";
        } else {
            prompt += "\n最初のメッセージを作成してください。";
        }

        // Generate with optimized parameters for natural conversation
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Get token usage information
        const usageMetadata = response.usageMetadata;
        const tokenUsage = {
            promptTokens: usageMetadata?.promptTokenCount || 0,
            candidatesTokens: usageMetadata?.candidatesTokenCount || 0,
            totalTokens: usageMetadata?.totalTokenCount || 0,
        };

        console.log("Generated response:", text);
        console.log("Token usage:", tokenUsage);

        return NextResponse.json({
            content: text,
            tokenUsage: tokenUsage
        });
    } catch (error: any) {
        console.error("Gemini API Error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to generate response" },
            { status: error.status || 500 }
        );
    }
}
