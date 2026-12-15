"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Loader2, Trash2, Send, RefreshCw } from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatTester() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [tokenUsage, setTokenUsage] = useState<{
    promptTokens: number;
    candidatesTokens: number;
    totalTokens: number;
  } | null>(null);

  const [systemPrompt, setSystemPrompt] = useState("");

  const sendMyReply = () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");

    // Auto-generate partner response after user sends
    setTimeout(() => generatePartnerReply([...messages, userMessage]), 500);
  };

  const generatePartnerReply = async (currentMessages: Message[]) => {
    setIsLoading(true); // Assuming setLoading is a typo and should be setIsLoading
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: currentMessages,
          systemPrompt,
        })
      });

      const data = await response.json();

      if (data.error) {
        console.error("API Error:", data.error);
        alert(`Error: ${data.error}`);
        return;
      }

      // Update token usage
      if (data.tokenUsage) {
        setTokenUsage(data.tokenUsage);
      }

      const aiMessage: Message = {
        role: "assistant",
        content: data.content,
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (e) {
      console.error("Request error:", e);
      alert(`Failed to generate\n詳細: ${e instanceof Error ? e.message : '不明なエラー'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const restart = () => {
    if (confirm("チャット履歴をクリアしますか？")) {
      setMessages([{ role: "assistant", content: "初めまして！プロフィール写真の雰囲気が素敵だったのでいいねしました。よかったらお話ししませんか？" }]);
    }
  };

  const updateMessage = (index: number, newContent: string) => {
    const newMsgs = [...messages];
    newMsgs[index] = { ...newMsgs[index], content: newContent };
    setMessages(newMsgs);
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 overflow-hidden">
      {/* Sidebar / Settings */}
      <div className="w-80 bg-white dark:bg-slate-950 border-r p-4 hidden md:flex flex-col gap-4 overflow-y-auto">
        <h1 className="font-bold text-xl mb-4">マッチングアプリ 返信アシスト</h1>

        <Card className="p-3 bg-blue-50 dark:bg-blue-900/20 border-blue-200">
          <p className="text-xs text-gray-600 dark:text-gray-300">
            <strong>使い方:</strong><br />
            相手から届いたメッセージを入力すると、<br />
            AIがあなたの返信案を作ります。
          </p>
        </Card>

        <div className="space-y-2">
          <Label>追加の指示（空欄なら prompts.yaml の設定を使用）</Label>
          <Textarea
            className="h-64 text-xs font-mono"
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
          />
        </div>

        <div className="border-t pt-4 mt-auto">
          <Button variant="outline" className="w-full" onClick={restart}>
            <Trash2 className="mr-2 h-4 w-4" /> 会話をリセット
          </Button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-4 h-full">
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
          {messages.map((msg, idx) => {
            const isMe = msg.role === "user";

            return (
              <div key={idx} className={`flex ${isMe ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[80%] rounded-lg p-3 ${!isMe
                  ? "bg-white border border-gray-200 text-gray-800"
                  : "bg-blue-600 text-white"
                  }`}>
                  <div className="text-xs opacity-70 mb-1">
                    {isMe ? "相手" : "返信案（AI）"}
                  </div>
                  {msg.role === "user" ? (
                    <Textarea
                      className="bg-transparent border-white/20 text-white min-h-[60px] resize-none focus-visible:ring-1 focus-visible:ring-white/50"
                      value={msg.content}
                      onChange={(e) => updateMessage(idx, e.target.value)}
                    />
                  ) : (
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-500 rounded-lg p-3 max-w-[80%] flex items-center">
                <Loader2 className="animate-spin mr-2 h-4 w-4" /> 返信案を作成中...
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <Card className="p-4 shadow-lg border-t bg-white dark:bg-slate-950">
          <div className="flex flex-col gap-3">
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <Label className="mb-2 block text-xs text-gray-500">相手のメッセージを入力</Label>
                <Textarea
                  placeholder="例: カフェ巡りが好きです☕️"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="min-h-[80px]"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMyReply();
                    }
                  }}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <Button onClick={sendMyReply} disabled={isLoading} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md">
                <Send className="mr-2 h-4 w-4" /> 返信を送る
              </Button>
            </div>
          </div>

          {/* Token Usage Display */}
          {tokenUsage && (
            <div style={{
              marginTop: '16px',
              padding: '12px',
              backgroundColor: '#f5f5f5',
              borderRadius: '8px',
              fontSize: '12px',
              color: '#666',
              display: 'flex',
              justifyContent: 'space-around',
              flexWrap: 'wrap',
              gap: '8px'
            }}>
              <div>
                <strong>入力トークン:</strong> {tokenUsage.promptTokens}
              </div>
              <div>
                <strong>出力トークン:</strong> {tokenUsage.candidatesTokens}
              </div>
              <div>
                <strong>合計トークン:</strong> {tokenUsage.totalTokens}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
