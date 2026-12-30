"use client";

import React, { useState } from "react";
import { Loader2, MessageCircle, Send, Sparkles } from "lucide-react";
import {
  getOfflineLoopReply,
  LOOP_AI_SAFETY_NOTE,
  LOOP_AI_SUGGESTIONS,
  LoopAiContext,
  LoopAiResponse,
} from "@/lib/loopAi";

interface AskLoopAiCardProps {
  context: LoopAiContext;
}

export function AskLoopAiCard({ context }: AskLoopAiCardProps) {
  const [question, setQuestion] = useState("");
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const [result, setResult] = useState<LoopAiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const submitQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    setQuestion(trimmed);
    setLastQuestion(trimmed);
    setIsLoading(true);

    try {
      const response = await fetch("/api/ask-loop-ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: trimmed,
          context,
        }),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      const data = (await response.json()) as Partial<LoopAiResponse>;
      if (typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("Empty reply");
      }

      const isOffline = data.source === "offline";
      setResult({
        reply: data.reply,
        source: isOffline ? "offline" : "gemini",
        label: isOffline ? "Offline guide" : "Loop AI",
      });
    } catch {
      setResult({
        reply: getOfflineLoopReply(trimmed, context),
        source: "offline",
        label: "Offline guide",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitQuestion(question);
  };

  return (
    <section
      className="mt-4 reploop-card p-4"
      aria-labelledby="ask-loop-ai-heading"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-[9px] bg-accent/[0.12] border border-accent/25 flex items-center justify-center shrink-0">
            <Sparkles size={14} className="text-accent" aria-hidden="true" />
          </div>
          <h2
            id="ask-loop-ai-heading"
            className="text-[14px] font-bold text-ink-primary truncate"
          >
            Ask Loop AI
          </h2>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-secondary shrink-0">
          Movement tips
        </span>
      </div>

      {/* 3 Suggestion Chips */}
      <div
        className="mt-3 flex flex-wrap gap-1.5"
        role="group"
        aria-label="Quick questions"
      >
        {LOOP_AI_SUGGESTIONS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={isLoading}
            onClick={() => void submitQuestion(chip)}
            className="h-8 px-3 rounded-full bg-white/[0.04] border border-white/[0.09] text-[12px] font-semibold text-ink-secondary hover:text-ink-primary hover:border-accent/40 transition-colors disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Prompt Input */}
      <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-2">
        <label htmlFor="ask-loop-ai-input" className="sr-only">
          Ask Loop AI a movement question
        </label>
        <input
          id="ask-loop-ai-input"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={360}
          placeholder="Ask about pacing, form, or loops..."
          className="flex-1 min-w-0 h-10 px-3.5 rounded-[12px] bg-white/[0.035] border border-white/[0.1] text-[13px] text-ink-primary placeholder:text-ink-secondary/65 focus:outline-none focus:border-accent/55 focus:ring-1 focus:ring-accent/35 transition-colors"
        />
        <button
          type="submit"
          disabled={isLoading || !question.trim()}
          aria-label="Send question to Loop AI"
          className="w-10 h-10 rounded-[12px] bg-white/[0.07] border border-white/[0.12] text-accent flex items-center justify-center shrink-0 hover:bg-accent/[0.14] hover:border-accent/40 transition-colors disabled:opacity-45 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {isLoading ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Send size={15} aria-hidden="true" />
          )}
        </button>
      </form>

      {/* Reply Panel */}
      {(isLoading || result) && (
        <div
          className="mt-3 rounded-[14px] bg-white/[0.03] border border-white/[0.08] p-3.5"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-secondary truncate">
              <MessageCircle size={12} className="shrink-0" aria-hidden="true" />
              <span className="truncate">{lastQuestion}</span>
            </span>

            {result && !isLoading && (
              <span
                className={`text-[10px] font-bold uppercase tracking-[0.07em] px-2 py-0.5 rounded-full border shrink-0 ${
                  result.source === "offline"
                    ? "bg-white/[0.07] border-white/[0.14] text-ink-secondary"
                    : "bg-accent/[0.13] border-accent/30 text-accent"
                }`}
              >
                {result.label}
              </span>
            )}
          </div>

          {isLoading ? (
            <p className="text-[13px] text-ink-secondary">Thinking...</p>
          ) : result ? (
            <p className="text-[13px] leading-[1.55] text-ink-primary">
              {result.reply}
            </p>
          ) : null}

          <p className="mt-2 pt-2 border-t border-white/[0.07] text-[11px] text-ink-secondary leading-snug">
            {LOOP_AI_SAFETY_NOTE}
          </p>
        </div>
      )}

      {!isLoading && !result && (
        <p className="mt-2.5 text-[11px] text-ink-secondary leading-snug">
          {LOOP_AI_SAFETY_NOTE}
        </p>
      )}
    </section>
  );
}
