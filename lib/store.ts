"use client";

import { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import { supabase } from "./supabase";
import type {
  Task,
  CalendarEvent,
  Expense,
  Habit,
  Note,
  Goal,
  Milestone,
  Priority,
  EventCategory,
  ParsedInput,
} from "./types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const genId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const today = () => format(new Date(), "yyyy-MM-dd");
export const now = () => new Date().toISOString();

// ─── Generic Hybrid Storage Hook ─────────────────────────────────────────────
// If NEXT_PUBLIC_SUPABASE_URL + ANON_KEY are set → uses Supabase (persists across
// devices/redeployments). Otherwise → localStorage (great for local dev).

function useTable<T extends { id: string; created_at: string }>(
  tableName: string,
  lsKey: string
) {
  const [items, setItems] = useState<T[]>([]);
  const [loaded, setLoaded] = useState(false);
  const db = supabase;

  // ── Load ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (db) {
      db.from(tableName)
        .select("*")
        .order("created_at", { ascending: false })
        .then(({ data }) => {
          if (data) setItems(data as T[]);
          setLoaded(true);
        });
    } else {
      try {
        const raw = localStorage.getItem(lsKey);
        if (raw) setItems(JSON.parse(raw) as T[]);
      } catch { /* ignore */ }
      setLoaded(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── localStorage sync helper (no-op when using Supabase) ─────────────────
  const persist = useCallback((next: T[]) => {
    if (!supabase) {
      try { localStorage.setItem(lsKey, JSON.stringify(next)); } catch { /* ignore */ }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lsKey]);

  // ── Optimistic insert ─────────────────────────────────────────────────────
  const insert = useCallback(async (item: T) => {
    setItems((prev) => { const next = [item, ...prev]; persist(next); return next; });
    if (db) await db.from(tableName).insert(item);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableName, persist]);

  // ── Optimistic patch ──────────────────────────────────────────────────────
  const patch = useCallback(async (id: string, updates: Partial<T>) => {
    setItems((prev) => { const next = prev.map((x) => x.id === id ? { ...x, ...updates } : x); persist(next); return next; });
    if (db) await db.from(tableName).update(updates).eq("id", id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableName, persist]);

  // ── Optimistic delete ─────────────────────────────────────────────────────
  const remove = useCallback(async (id: string) => {
    setItems((prev) => { const next = prev.filter((x) => x.id !== id); persist(next); return next; });
    if (db) await db.from(tableName).delete().eq("id", id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableName, persist]);

  return { items, setItems, insert, patch, remove, loaded, persist };
}

// ─── Tasks Store ─────────────────────────────────────────────────────────────

export function useTasks() {
  const { items: tasks, insert, patch, remove, loaded } = useTable<Task>("tasks", "life-os:tasks");

  const addTask = useCallback((data: Omit<Task, "id" | "created_at">) => {
    const task: Task = { id: genId(), created_at: now(), ...data };
    insert(task);
    return task;
  }, [insert]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => patch(id, updates), [patch]);
  const deleteTask = useCallback((id: string) => remove(id), [remove]);

  return { tasks, addTask, updateTask, deleteTask, loaded };
}

// ─── Events Store ────────────────────────────────────────────────────────────

export function useEvents() {
  const { items: events, insert, patch, remove, loaded } = useTable<CalendarEvent>("events", "life-os:events");

  const addEvent = useCallback((data: Omit<CalendarEvent, "id" | "created_at">) => {
    const event: CalendarEvent = { id: genId(), created_at: now(), ...data };
    insert(event);
    return event;
  }, [insert]);

  const updateEvent = useCallback((id: string, updates: Partial<CalendarEvent>) => patch(id, updates), [patch]);
  const deleteEvent = useCallback((id: string) => remove(id), [remove]);

  return { events, addEvent, updateEvent, deleteEvent, loaded };
}

// ─── Expenses Store ──────────────────────────────────────────────────────────

export function useExpenses() {
  const { items: expenses, insert, patch, remove, loaded } = useTable<Expense>("expenses", "life-os:expenses");

  const addExpense = useCallback((data: Omit<Expense, "id" | "created_at">) => {
    const expense: Expense = { id: genId(), created_at: now(), ...data };
    insert(expense);
    return expense;
  }, [insert]);

  const updateExpense = useCallback((id: string, updates: Partial<Expense>) => patch(id, updates), [patch]);
  const deleteExpense = useCallback((id: string) => remove(id), [remove]);

  return { expenses, addExpense, updateExpense, deleteExpense, loaded };
}

// ─── Habits Store ────────────────────────────────────────────────────────────

export function useHabits() {
  const { items: habits, setItems, insert, remove, loaded, persist } = useTable<Habit>("habits", "life-os:habits");

  const addHabit = useCallback((data: { name: string; frequency?: "daily" | "weekly" }) => {
    const habit: Habit = {
      id: genId(),
      name: data.name,
      frequency: data.frequency ?? "daily",
      completions: [],
      created_at: now(),
    };
    insert(habit);
    return habit;
  }, [insert]);

  const toggleHabit = useCallback(async (id: string, date: string) => {
    let newCompletions: string[] = [];
    setItems((prev) => {
      const next = prev.map((h) => {
        if (h.id !== id) return h;
        const already = h.completions.includes(date);
        const completions = already
          ? h.completions.filter((d) => d !== date)
          : [...h.completions, date];
        newCompletions = completions;
        return { ...h, completions };
      });
      persist(next);
      return next;
    });
    // newCompletions is set synchronously above before this line runs
    if (supabase) await supabase.from("habits").update({ completions: newCompletions }).eq("id", id);
  }, [setItems, persist]);

  const deleteHabit = useCallback((id: string) => remove(id), [remove]);

  const getStreak = useCallback((habit: Habit) => {
    let streak = 0;
    const d = new Date();
    while (true) {
      const dateStr = format(d, "yyyy-MM-dd");
      if (!habit.completions.includes(dateStr)) break;
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }, []);

  return { habits, addHabit, toggleHabit, deleteHabit, getStreak, loaded };
}

// ─── Notes Store ─────────────────────────────────────────────────────────────

export function useNotes() {
  const { items: notes, insert, patch, remove, loaded } = useTable<Note>("notes", "life-os:notes");

  const addNote = useCallback((data: Omit<Note, "id" | "created_at" | "updated_at">) => {
    const note: Note = { id: genId(), created_at: now(), updated_at: now(), ...data };
    insert(note);
    return note;
  }, [insert]);

  const updateNote = useCallback((id: string, updates: Partial<Note>) =>
    patch(id, { ...updates, updated_at: now() }), [patch]);

  const deleteNote = useCallback((id: string) => remove(id), [remove]);

  return { notes, addNote, updateNote, deleteNote, loaded };
}

// ─── Goals Store ─────────────────────────────────────────────────────────────

export function useGoals() {
  const { items: goals, setItems, insert, patch, remove, loaded, persist } = useTable<Goal>("goals", "life-os:goals");

  const addGoal = useCallback((data: Omit<Goal, "id" | "created_at">) => {
    const goal: Goal = { id: genId(), created_at: now(), ...data };
    insert(goal);
    return goal;
  }, [insert]);

  const updateGoal = useCallback((id: string, updates: Partial<Goal>) => patch(id, updates), [patch]);
  const deleteGoal = useCallback((id: string) => remove(id), [remove]);

  const toggleMilestone = useCallback(async (goalId: string, milestoneId: string) => {
    let updatedMilestones: Milestone[] = [];
    let updatedProgress = 0;
    setItems((prev) => {
      const next = prev.map((g) => {
        if (g.id !== goalId) return g;
        const milestones = g.milestones.map((m) =>
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        );
        const progress = milestones.length
          ? Math.round((milestones.filter((m) => m.completed).length / milestones.length) * 100)
          : g.progress;
        updatedMilestones = milestones;
        updatedProgress = progress;
        return { ...g, milestones, progress };
      });
      persist(next);
      return next;
    });
    if (supabase) {
      await supabase.from("goals").update({ milestones: updatedMilestones, progress: updatedProgress }).eq("id", goalId);
    }
  }, [setItems, persist]);

  return { goals, addGoal, updateGoal, deleteGoal, toggleMilestone, loaded };
}

// ─── Dispatch parsed input to correct store ───────────────────────────────────

export function useDispatchParsed(stores: {
  addTask: ReturnType<typeof useTasks>["addTask"];
  addEvent: ReturnType<typeof useEvents>["addEvent"];
  addExpense: ReturnType<typeof useExpenses>["addExpense"];
  addHabit: ReturnType<typeof useHabits>["addHabit"];
  addNote: ReturnType<typeof useNotes>["addNote"];
  addGoal: ReturnType<typeof useGoals>["addGoal"];
}) {
  return useCallback(
    (parsed: ParsedInput): string => {
      switch (parsed.type) {
        case "expense":
          stores.addExpense({
            amount: parsed.amount,
            merchant: parsed.merchant,
            category: parsed.category,
            date: parsed.date || today(),
            payment_method: parsed.payment_method,
            notes: parsed.notes,
          });
          return `💸 Logged $${parsed.amount} at ${parsed.merchant}`;

        case "event":
          stores.addEvent({
            title: parsed.title,
            date: parsed.date || today(),
            time: parsed.time,
            location: parsed.location,
            category: (parsed.category as EventCategory) || "personal",
            notes: parsed.notes,
          });
          return `📅 Added event: ${parsed.title}`;

        case "task":
          stores.addTask({
            title: parsed.title,
            due_date: parsed.due_date,
            priority: (parsed.priority as Priority) || "medium",
            status: "todo",
            category: parsed.category,
          });
          return `✅ Added task: ${parsed.title}`;

        case "reminder":
          stores.addTask({
            title: `⏰ ${parsed.title}`,
            due_date: parsed.date,
            priority: "high",
            status: "todo",
          });
          return `⏰ Reminder set: ${parsed.title}`;

        case "note":
          stores.addNote({
            title: parsed.title,
            content: parsed.content,
            tags: parsed.tags || [],
          });
          return `📝 Note saved: ${parsed.title}`;

        case "habit":
          stores.addHabit({
            name: parsed.name,
            frequency: parsed.frequency || "daily",
          });
          return `🔄 Habit added: ${parsed.name}`;

        case "goal":
          stores.addGoal({
            title: parsed.title,
            description: parsed.description,
            progress: 0,
            target_date: parsed.target_date,
            milestones: (parsed.milestones || []).map((m) => ({
              id: genId(),
              title: m,
              completed: false,
            })),
          });
          return `🎯 Goal set: ${parsed.title}`;

        default:
          return "Saved!";
      }
    },
    [stores]
  );
}
