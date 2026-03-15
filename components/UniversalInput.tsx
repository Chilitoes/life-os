"use client";

import { useState, useRef, useEffect } from "react";
import { Sparkles, Send } from "lucide-react";
import type { ParsedInput } from "@/lib/types";
import { parseLocal } from "@/lib/localParser";

const EXAMPLES = [
  "Lunch $12 at McDonalds",
  "Gym tomorrow 7pm",
  "Meeting with John Friday 3pm",
  "Buy groceries tomorrow",
  "Idea: start a bus tracking app",
  "Pay phone bill $40 on the 28th",
  "Run 5km daily habit",
  "Goal: read 12 books this year",
];

interface Props {
  onParsed: (parsed: ParsedInput) => void;
}

export default function UniversalInput({ onParsed }: Props) {
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<{ msg: string; ok: boolean } | null>(null);
  const [placeholder, setPlaceholder] = useState(EXAMPLES[0]);

  // Randomize placeholder client-side only (avoids SSR hydration mismatch)
  useEffect(() => {
    setPlaceholder(EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)]);
  }, []);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;

    try {
      const parsed = parseLocal(trimmed);
      onParsed(parsed);
      setValue("");
      setFeedback({ msg: getSuccessMessage(parsed), ok: true });
    } catch {
      setFeedback({ msg: "Couldn't parse that — try rephrasing", ok: false });
    } finally {
      setTimeout(() => setFeedback(null), 3000);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative">
        {/* Glow effect */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-accent/30 to-purple-600/30 rounded-2xl blur opacity-50" />

        <div className="relative flex items-center gap-3 bg-bg-card border border-bg-border rounded-2xl px-5 py-4 focus-within:border-accent/60 transition-colors">
          {/* AI icon */}
          <div className="flex-shrink-0">
            <Sparkles size={20} className="text-accent" />
          </div>

          {/* Input */}
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Try "${placeholder}"`}
            className="flex-1 bg-transparent text-text-primary placeholder-text-muted text-base outline-none"
            autoFocus
          />

          {/* Send button */}
          <button
            type="submit"
            disabled={!value.trim()}
            className="flex-shrink-0 w-8 h-8 bg-accent hover:bg-accent-hover disabled:opacity-30 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors"
          >
            <Send size={14} className="text-white" />
          </button>
        </div>
      </form>

      {/* Feedback */}
      {feedback && (
        <div
          className={`mt-2 text-sm px-4 py-2 rounded-lg ${
            feedback.ok
              ? "bg-status-success/10 text-status-success border border-status-success/20"
              : "bg-status-danger/10 text-status-danger border border-status-danger/20"
          }`}
        >
          {feedback.msg}
        </div>
      )}

      {/* Hint */}
      {!feedback && (
        <p className="mt-2 text-text-muted text-xs px-1">
          Type anything naturally — AI will classify and save it automatically ⌃↵
        </p>
      )}
    </div>
  );
}

function getSuccessMessage(parsed: ParsedInput): string {
  switch (parsed.type) {
    case "expense":
      return `💸 Expense logged: $${parsed.amount} at ${parsed.merchant}`;
    case "event":
      return `📅 Event added: ${parsed.title} on ${parsed.date}`;
    case "task":
      return `✅ Task added: ${parsed.title}`;
    case "reminder":
      return `⏰ Reminder set: ${parsed.title}`;
    case "note":
      return `📝 Note saved: ${parsed.title}`;
    case "habit":
      return `🔄 Habit tracked: ${parsed.name}`;
    case "goal":
      return `🎯 Goal set: ${parsed.title}`;
    default:
      return "✨ Saved!";
  }
}
