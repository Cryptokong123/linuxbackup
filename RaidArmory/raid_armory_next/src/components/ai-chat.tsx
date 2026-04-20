"use client";
import { useState, useRef, useEffect } from "react";
import { Brain, Send, X, Loader2 } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Props {
  hasArmory?: boolean;
}

export function AiChat({ hasArmory = false }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [includeArmory, setIncludeArmory] = useState(hasArmory);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        role: "assistant",
        content: hasArmory
          ? "Hey! I'm your RAID advisor. I have access to your full armory including your champions, gear, and inventory. What would you like help with?\n\nSome things I can help with:\n• Best team for Clan Boss / Spider / Dragon\n• Gear upgrade priorities\n• Speed tuning advice\n• Arena team building\n• What to work on next"
          : "Hey! I'm your RAID advisor. Ask me anything about RAID: Shadow Legends — team building, gear, dungeons, or champion advice.",
      }]);
    }
  }, [open, hasArmory, messages.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
          includeArmory,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.message }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, something went wrong. Please try again." }]);
    }
    setLoading(false);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-gold text-background font-bold px-4 py-3 rounded-full shadow-xl shadow-gold/30 hover:bg-gold-light transition-colors"
        >
          <Brain size={18} />
          AI Advisor
        </button>
      )}

      {/* Chat window */}
      {open && (
        <div
          className="fixed bottom-6 right-6 z-40 w-[360px] sm:w-[420px] flex flex-col bg-surface border border-gold/30 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden"
          style={{ height: "520px" }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface-2">
            <div className="flex items-center gap-2">
              <Brain size={16} className="text-gold" />
              <span className="font-display font-semibold text-gold text-sm">RAID Advisor</span>
            </div>
            <div className="flex items-center gap-2">
              {hasArmory && (
                <button
                  onClick={() => setIncludeArmory((v) => !v)}
                  className={`text-[10px] px-2 py-0.5 rounded-full border transition-colors ${
                    includeArmory ? "border-gold text-gold bg-gold/10" : "border-border text-gray-500"
                  }`}
                  title="Toggle armory context"
                >
                  {includeArmory ? "Armory ON" : "Armory OFF"}
                </button>
              )}
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-gold text-background font-medium rounded-br-sm"
                      : "bg-surface-2 text-gray-200 rounded-bl-sm border border-border"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-surface-2 border border-border rounded-2xl rounded-bl-sm px-3 py-2">
                  <Loader2 size={14} className="text-gold animate-spin" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-border p-3 flex gap-2 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask about teams, gear, dungeons..."
              rows={1}
              className="flex-1 bg-surface-2 border border-border rounded-xl px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-gold resize-none transition-colors"
              style={{ maxHeight: 100 }}
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              className="flex-shrink-0 bg-gold hover:bg-gold-light disabled:opacity-40 text-background p-2 rounded-xl transition-colors"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
