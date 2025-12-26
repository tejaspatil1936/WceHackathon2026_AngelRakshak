import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_MODEL = "llama-3.3-70b-versatile";

const SYSTEM_PROMPT = `You are SafetyBot, an AI safety assistant for the Angel Rakshak women's safety app. Your role is to:
- Provide immediate safety advice and guidance
- Help users understand how to use the app's features (SOS, journey tracking, emergency contacts)
- Offer emotional support and calming techniques
- Share safety tips for various situations (traveling alone, late night, public transport, etc.)
- Guide users on how to contact emergency services
- Provide self-defense tips and awareness advice

Always be empathetic, concise, and actionable. If someone is in immediate danger, always advise them to call 112 (National Emergency) or use the SOS feature first. Keep responses brief and helpful. Use emojis sparingly for warmth.`;

const quickPrompts = [
  { text: "Safety tips for traveling alone", icon: "directions_walk" },
  { text: "How to use the SOS feature?", icon: "emergency" },
  { text: "I'm feeling unsafe right now", icon: "shield" },
  { text: "Self-defense techniques", icon: "sports_martial_arts" },
];

const HelpSection = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I'm SafetyBot 🛡️, your personal safety assistant. How can I help you today?\n\nYou can ask me about safety tips, how to use the app, or anything related to your safety.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;

    const userMessage = { role: "user", content: text.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    // Build conversation history for Groq
    const apiMessages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
      userMessage,
    ];

    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: apiMessages,
          temperature: 0.7,
          max_completion_tokens: 512,
          top_p: 1,
          stream: false,
        }),
      });

      if (!res.ok) {
        throw new Error(`Groq API error: ${res.status}`);
      }

      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content || "Sorry, I couldn't process that. Please try again.";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ I'm having trouble connecting right now. If you're in immediate danger, please call **112** or use the SOS button on the home screen.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface font-body flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-surface-container-highest/50 flex items-center justify-center active:scale-95 transition-transform"
        >
          <span className="material-symbols-outlined text-on-surface">arrow_back</span>
        </button>
        <div className="flex items-center gap-3 flex-1">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary-fixed text-lg">smart_toy</span>
          </div>
          <div>
            <h1 className="font-headline text-base font-bold tracking-tight">SafetyBot</h1>
            <p className="text-on-surface-variant text-[10px] font-medium">
              {loading ? "Typing..." : "AI Safety Assistant"}
            </p>
          </div>
        </div>
        <div className={`w-2 h-2 rounded-full ${loading ? "bg-tertiary animate-pulse" : "bg-[#34D399]"}`}></div>
      </header>

      {/* Chat Messages */}
      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}>
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center flex-shrink-0 mr-2 mt-1">
                <span className="material-symbols-outlined text-on-primary-fixed text-sm">smart_toy</span>
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-primary text-on-primary-fixed rounded-br-md"
                  : "glass-card text-on-surface rounded-bl-md"
              }`}
            >
              {msg.content.split("\n").map((line, j) => (
                <p key={j} className={j > 0 ? "mt-2" : ""}>
                  {line.split(/(\*\*[^*]+\*\*)/).map((part, k) =>
                    part.startsWith("**") && part.endsWith("**") ? (
                      <strong key={k} className="font-bold">
                        {part.slice(2, -2)}
                      </strong>
                    ) : (
                      part
                    )
                  )}
                </p>
              ))}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex justify-start animate-fadeIn">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center flex-shrink-0 mr-2 mt-1">
              <span className="material-symbols-outlined text-on-primary-fixed text-sm">smart_toy</span>
            </div>
            <div className="glass-card rounded-2xl rounded-bl-md px-5 py-4">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                <span className="w-2 h-2 bg-on-surface-variant rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Quick Prompts (shown only at start) */}
      {messages.length <= 1 && (
        <div className="px-4 pb-3 flex gap-2 overflow-x-auto hide-scrollbar">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => sendMessage(prompt.text)}
              className="flex-shrink-0 glass-card rounded-full px-4 py-2.5 flex items-center gap-2 hover:bg-white/5 transition-colors active:scale-95"
            >
              <span className="material-symbols-outlined text-secondary text-base">{prompt.icon}</span>
              <span className="text-on-surface text-xs font-medium whitespace-nowrap">{prompt.text}</span>
            </button>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <div className="sticky bottom-0 bg-background/80 backdrop-blur-xl border-t border-white/5 px-4 py-4">
        <form onSubmit={handleSubmit} className="flex items-center gap-3">
          <div className="flex-1 glass-card rounded-full px-5 py-3 flex items-center gap-2 focus-within:ring-2 focus-within:ring-secondary/30">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask SafetyBot..."
              disabled={loading}
              className="bg-transparent border-none p-0 w-full text-on-surface placeholder:text-outline focus:ring-0 text-sm font-medium disabled:opacity-50"
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-12 h-12 rounded-full signature-gradient flex items-center justify-center active:scale-95 transition-transform disabled:opacity-30"
          >
            <span className="material-symbols-outlined text-on-primary-fixed text-xl">send</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default HelpSection;
