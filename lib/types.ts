// ─── Core Data Types ─────────────────────────────────────────────────────────

export type Priority = "high" | "medium" | "low";
export type TaskStatus = "todo" | "in-progress" | "done";
export type EventCategory = "work" | "personal" | "health" | "social" | "other";
export type ExpenseCategory =
  | "food"
  | "transport"
  | "shopping"
  | "entertainment"
  | "utilities"
  | "health"
  | "education"
  | "other";

// ─── Task ────────────────────────────────────────────────────────────────────

export interface Task {
  id: string;
  title: string;
  due_date?: string; // YYYY-MM-DD
  priority: Priority;
  status: TaskStatus;
  category?: string;
  created_at: string;
}

// ─── Event ───────────────────────────────────────────────────────────────────

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM
  location?: string;
  category: EventCategory;
  notes?: string;
  recurring?: boolean;
  created_at: string;
}

// ─── Expense ─────────────────────────────────────────────────────────────────

export interface Expense {
  id: string;
  amount: number;
  merchant: string;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  payment_method?: string;
  notes?: string;
  created_at: string;
}

// ─── Habit ───────────────────────────────────────────────────────────────────

export interface Habit {
  id: string;
  name: string;
  frequency: "daily" | "weekly";
  created_at: string;
  completions: string[]; // array of YYYY-MM-DD strings
}

// ─── Note ────────────────────────────────────────────────────────────────────

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

// ─── Goal ────────────────────────────────────────────────────────────────────

export interface Goal {
  id: string;
  title: string;
  description?: string;
  progress: number; // 0-100
  target_date?: string; // YYYY-MM-DD
  milestones: Milestone[];
  created_at: string;
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

// ─── AI Parse Response ───────────────────────────────────────────────────────

export type ParsedInput =
  | { type: "expense"; amount: number; merchant: string; category: ExpenseCategory; date: string; payment_method?: string; notes?: string }
  | { type: "event"; title: string; date: string; time?: string; location?: string; category?: EventCategory; notes?: string }
  | { type: "task"; title: string; due_date?: string; priority?: Priority; category?: string }
  | { type: "note"; title: string; content: string; tags?: string[] }
  | { type: "habit"; name: string; frequency?: "daily" | "weekly" }
  | { type: "goal"; title: string; description?: string; target_date?: string; milestones?: string[] }
  | { type: "reminder"; title: string; date: string; time?: string };

// ─── App Store ───────────────────────────────────────────────────────────────

export interface AppStore {
  tasks: Task[];
  events: CalendarEvent[];
  expenses: Expense[];
  habits: Habit[];
  notes: Note[];
  goals: Goal[];
}
