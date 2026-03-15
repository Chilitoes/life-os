/**
 * Local rule-based parser — no API key required.
 * Classifies natural language input into the 7 Life OS data types using
 * regex / keyword heuristics.
 */

import type { ParsedInput, ExpenseCategory, EventCategory, Priority } from "./types";

// ─── Date helpers ─────────────────────────────────────────────────────────────

function toYMD(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function todayDate(): Date {
  return new Date();
}

/** Parse relative date expressions and return a YYYY-MM-DD string. */
function parseDate(text: string): string | undefined {
  const lower = text.toLowerCase();
  const now = todayDate();

  if (/\btoday\b/.test(lower)) return toYMD(now);

  if (/\btomorrow\b/.test(lower)) {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    return toYMD(d);
  }

  if (/\bnext week\b/.test(lower)) {
    const d = new Date(now);
    d.setDate(d.getDate() + 7);
    return toYMD(d);
  }

  // "next Monday" / "this Friday" / bare weekday name
  const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  for (let i = 0; i < days.length; i++) {
    if (new RegExp(`\\b${days[i]}\\b`).test(lower)) {
      const d = new Date(now);
      const diff = (i - d.getDay() + 7) % 7 || 7; // always go forward
      d.setDate(d.getDate() + diff);
      return toYMD(d);
    }
  }

  // "on the 28th" / "on the 5th" / "the 28th"
  const ordinalMatch = lower.match(/\bon?\s+the\s+(\d{1,2})(?:st|nd|rd|th)?\b/) ||
                       lower.match(/\bthe\s+(\d{1,2})(?:st|nd|rd|th)\b/);
  if (ordinalMatch) {
    const day = parseInt(ordinalMatch[1], 10);
    const d = new Date(now.getFullYear(), now.getMonth(), day);
    if (d < now) d.setMonth(d.getMonth() + 1); // roll to next month if past
    return toYMD(d);
  }

  // "March 15" / "15 March"
  const months = ["january","february","march","april","may","june",
                  "july","august","september","october","november","december"];
  for (let i = 0; i < months.length; i++) {
    const re = new RegExp(`\\b${months[i]}\\s+(\\d{1,2})\\b|\\b(\\d{1,2})\\s+${months[i]}\\b`);
    const m = lower.match(re);
    if (m) {
      const day = parseInt(m[1] || m[2], 10);
      const d = new Date(now.getFullYear(), i, day);
      if (d < now) d.setFullYear(d.getFullYear() + 1);
      return toYMD(d);
    }
  }

  return undefined;
}

/** Parse a time expression and return HH:MM, or undefined. */
function parseTime(text: string): string | undefined {
  const lower = text.toLowerCase();

  // "7pm", "7:30pm", "7:30 pm", "19:00"
  const match = lower.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/) ||
                lower.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (match) {
    let hour = parseInt(match[1], 10);
    const min = parseInt(match[2] || "0", 10);
    const meridiem = match[3];
    if (meridiem === "pm" && hour < 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;
    return `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
  }

  if (/\bmorning\b/.test(lower)) return "09:00";
  if (/\bnoon\b/.test(lower)) return "12:00";
  if (/\bafternoon\b/.test(lower)) return "14:00";
  if (/\bevening\b|\btonight\b/.test(lower)) return "19:00";

  return undefined;
}

// ─── Category classifiers ─────────────────────────────────────────────────────

function detectExpenseCategory(lower: string): ExpenseCategory {
  if (/\b(lunch|dinner|breakfast|coffee|cafe|restaurant|food|eat|meal|pizza|burger|sushi|grocery|groceries|supermarket|mcdonald|kfc|starbucks)\b/.test(lower)) return "food";
  if (/\b(uber|lyft|taxi|bus|train|metro|gas|fuel|parking|transport|flight|ticket|fare)\b/.test(lower)) return "transport";
  if (/\b(amazon|shop|clothes|shirt|shoes|purchase|store|mall|buy)\b/.test(lower)) return "shopping";
  if (/\b(movie|cinema|netflix|spotify|game|concert|show|entertainment|fun)\b/.test(lower)) return "entertainment";
  if (/\b(electric|water|internet|phone|bill|utility|utilities|rent|subscription)\b/.test(lower)) return "utilities";
  if (/\b(doctor|pharmacy|medicine|gym|health|medical|dental|hospital|vitamin)\b/.test(lower)) return "health";
  if (/\b(course|book|udemy|class|school|tuition|education|learn|training)\b/.test(lower)) return "education";
  return "other";
}

function detectEventCategory(lower: string): EventCategory {
  if (/\b(meeting|work|office|project|deadline|standup|review|client|interview)\b/.test(lower)) return "work";
  if (/\b(doctor|gym|run|workout|exercise|yoga|health|dentist|therapy)\b/.test(lower)) return "health";
  if (/\b(party|dinner|drinks|hangout|friend|social|birthday|wedding|date)\b/.test(lower)) return "social";
  return "personal";
}

function detectPriority(lower: string): Priority {
  if (/\b(urgent|asap|critical|important|high priority|immediately|deadline)\b/.test(lower)) return "high";
  if (/\b(low priority|whenever|someday|eventually|no rush)\b/.test(lower)) return "low";
  return "medium";
}

// ─── Text cleanup ─────────────────────────────────────────────────────────────

/** Strip date/time noise from a title. */
function cleanTitle(input: string): string {
  return input
    .replace(/\b(today|tomorrow|next week|this week)\b/gi, "")
    .replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, "")
    .replace(/\bon?\s+the\s+\d{1,2}(?:st|nd|rd|th)?\b/gi, "")
    .replace(/\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\b/gi, "")
    .replace(/\b(morning|afternoon|evening|tonight|noon)\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Extract merchant name from expense text. */
function extractMerchant(input: string, amountToken: string): string {
  // e.g. "Lunch $12 at McDonalds" → "McDonalds"
  const atMatch = input.match(/\bat\s+([A-Za-z0-9 '&]+)/i);
  if (atMatch) return atMatch[1].trim();

  // Remove the amount token and common prepositions to get the remaining noun
  const clean = input
    .replace(amountToken, "")
    .replace(/\b(spent|paid|cost|bought|for|on|at|in)\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return clean || "Unknown";
}

// ─── Main parser ──────────────────────────────────────────────────────────────

export function parseLocal(input: string): ParsedInput {
  const lower = input.toLowerCase().trim();

  // ── 1. EXPENSE: contains a dollar amount ──────────────────────────────────
  const dollarMatch = input.match(/\$(\d+(?:\.\d{1,2})?)/);
  const expenseKeyword = /\b(spent|paid|bought|expense|cost|purchase)\b/.test(lower);
  if (dollarMatch || expenseKeyword) {
    const amount = dollarMatch ? parseFloat(dollarMatch[1]) : 0;
    const merchant = extractMerchant(input, dollarMatch?.[0] ?? "");
    return {
      type: "expense",
      amount,
      merchant,
      category: detectExpenseCategory(lower),
      date: parseDate(lower) ?? toYMD(todayDate()),
    };
  }

  // ── 2. GOAL: explicit prefix or strong keyword ────────────────────────────
  if (/^goal[:\s]/i.test(lower) ||
      /\b(goal|achieve|accomplish|target|milestone)\b/.test(lower)) {
    const title = input.replace(/^goal[:\s]*/i, "").trim();
    return {
      type: "goal",
      title: title || input,
      description: "",
      target_date: parseDate(lower),
      milestones: [],
    };
  }

  // ── 3. NOTE / IDEA: explicit prefix ───────────────────────────────────────
  if (/^(idea|note|thought|remember|memo|write)[:\s]/i.test(lower)) {
    const title = input.replace(/^(idea|note|thought|remember|memo|write)[:\s]*/i, "").trim();
    return {
      type: "note",
      title: title || input,
      content: "",
      tags: [],
    };
  }

  // ── 4. HABIT: habit / routine / daily / every day ─────────────────────────
  if (/\b(habit|daily|every day|each day|routine|streak|consistently|each morning|each night)\b/.test(lower)) {
    const name = input
      .replace(/\b(habit|daily|every day|each day|routine|streak)\b/gi, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    return {
      type: "habit",
      name: name || input,
      frequency: /\bweekly\b/.test(lower) ? "weekly" : "daily",
    };
  }

  // ── 5. REMINDER: explicit remind keyword ──────────────────────────────────
  if (/\b(remind|reminder|don'?t forget|alert me)\b/.test(lower)) {
    const title = input
      .replace(/\b(remind me to|remind me|reminder[:\s]*|don'?t forget to?)\b/gi, "")
      .trim();
    return {
      type: "reminder",
      title: cleanTitle(title) || input,
      date: parseDate(lower) ?? toYMD(todayDate()),
      time: parseTime(lower),
    };
  }

  // ── 6. EVENT: has a time expression OR is obviously calendar-like ─────────
  const hasTime = parseTime(lower) !== undefined;
  const hasDate = parseDate(lower) !== undefined;
  const eventKeyword = /\b(meeting|call|appointment|event|session|class|party|dinner|lunch|breakfast|interview|flight|trip|visit|catch up)\b/.test(lower);

  if (hasTime || (hasDate && eventKeyword)) {
    return {
      type: "event",
      title: cleanTitle(input),
      date: parseDate(lower) ?? toYMD(todayDate()),
      time: parseTime(lower),
      category: detectEventCategory(lower),
      notes: "",
    };
  }

  // ── 7. TASK: default fallback ─────────────────────────────────────────────
  return {
    type: "task",
    title: input,
    due_date: parseDate(lower),
    priority: detectPriority(lower),
  };
}
