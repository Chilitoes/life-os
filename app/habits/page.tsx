"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import UniversalInput from "@/components/UniversalInput";
import {
  useTasks,
  useEvents,
  useExpenses,
  useHabits,
  useNotes,
  useGoals,
  useDispatchParsed,
  today,
} from "@/lib/store";
import type { ParsedInput, Habit } from "@/lib/types";
import { format, subDays, eachDayOfInterval } from "date-fns";
import { Plus, Trash2, X, Flame } from "lucide-react";
import { clsx } from "clsx";

export default function HabitsPage() {
  const { addTask } = useTasks();
  const { addEvent } = useEvents();
  const { addExpense } = useExpenses();
  const { habits, addHabit, toggleHabit, deleteHabit, getStreak } = useHabits();
  const { addNote } = useNotes();
  const { addGoal } = useGoals();

  const dispatch = useDispatchParsed({ addTask, addEvent, addExpense, addHabit, addNote, addGoal });

  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newFreq, setNewFreq] = useState<"daily" | "weekly">("daily");

  const todayStr = today();
  const last14 = eachDayOfInterval({
    start: subDays(new Date(), 13),
    end: new Date(),
  }).map((d) => format(d, "yyyy-MM-dd"));

  const completedToday = habits.filter((h) => h.completions.includes(todayStr)).length;
  const totalHabits = habits.filter((h) => h.frequency === "daily").length;
  const completionRate = totalHabits
    ? Math.round((completedToday / totalHabits) * 100)
    : 0;

  const handleAdd = () => {
    if (!newName.trim()) return;
    addHabit({ name: newName.trim(), frequency: newFreq });
    setNewName("");
    setNewFreq("daily");
    setShowForm(false);
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="border-b border-bg-border px-8 py-6">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-xl font-semibold text-text-primary mb-1">Habits</h1>
            <p className="text-text-muted text-sm mb-5">{habits.length} habits tracked</p>
            <UniversalInput onParsed={(p: ParsedInput) => dispatch(p)} />
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-8 py-6 space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card text-center">
              <p className="text-3xl font-bold text-text-primary">{completedToday}</p>
              <p className="text-xs text-text-muted mt-1">Done Today</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-accent">{completionRate}%</p>
              <p className="text-xs text-text-muted mt-1">Completion Rate</p>
            </div>
            <div className="card text-center">
              <p className="text-3xl font-bold text-status-warning">
                {Math.max(...habits.map(getStreak), 0)}
              </p>
              <p className="text-xs text-text-muted mt-1">Best Streak 🔥</p>
            </div>
          </div>

          {/* Header + Add */}
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-text-primary">Today — {format(new Date(), "MMMM d")}</h2>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              <Plus size={14} />
              Add Habit
            </button>
          </div>

          {/* Add Form */}
          {showForm && (
            <div className="card border-accent/30">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-text-primary">New Habit</h3>
                <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-3">
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  placeholder="Habit name (e.g. Morning run, Read 30 min)"
                  className="input-base"
                />
                <select
                  value={newFreq}
                  onChange={(e) => setNewFreq(e.target.value as "daily" | "weekly")}
                  className="input-base"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
                <div className="flex gap-2">
                  <button onClick={handleAdd} className="btn-primary text-sm">Add Habit</button>
                  <button onClick={() => setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
                </div>
              </div>
            </div>
          )}

          {/* Habit Cards */}
          {habits.length === 0 ? (
            <div className="text-center py-16 text-text-muted">
              <div className="text-4xl mb-3">🔄</div>
              <p className="font-medium">No habits yet</p>
              <p className="text-sm mt-1">Start building your routine</p>
            </div>
          ) : (
            <div className="space-y-3">
              {habits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  todayStr={todayStr}
                  last14={last14}
                  onToggle={toggleHabit}
                  onDelete={deleteHabit}
                  streak={getStreak(habit)}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function HabitCard({
  habit,
  todayStr,
  last14,
  onToggle,
  onDelete,
  streak,
}: {
  habit: Habit;
  todayStr: string;
  last14: string[];
  onToggle: (id: string, date: string) => void;
  onDelete: (id: string) => void;
  streak: number;
}) {
  const doneToday = habit.completions.includes(todayStr);

  return (
    <div className={clsx("card group transition-all", doneToday && "border-status-success/30 bg-status-success/5")}>
      <div className="flex items-center gap-4">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(habit.id, todayStr)}
          className={clsx(
            "w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all",
            doneToday
              ? "bg-status-success border-status-success"
              : "border-bg-border hover:border-accent"
          )}
        >
          {doneToday && <span className="text-white text-sm">✓</span>}
        </button>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className={clsx("font-medium text-sm", doneToday ? "line-through text-text-muted" : "text-text-primary")}>
              {habit.name}
            </p>
            <span className="badge bg-bg-hover text-text-muted capitalize">{habit.frequency}</span>
            {streak > 0 && (
              <span className="flex items-center gap-1 text-xs text-status-warning font-medium">
                <Flame size={12} />
                {streak}d
              </span>
            )}
          </div>

          {/* 14-day heatmap */}
          <div className="flex gap-1 mt-2.5">
            {last14.map((date) => {
              const completed = habit.completions.includes(date);
              const isToday = date === todayStr;
              return (
                <button
                  key={date}
                  title={date}
                  onClick={() => onToggle(habit.id, date)}
                  className={clsx(
                    "w-4 h-4 rounded-sm transition-colors",
                    completed ? "bg-status-success" : "bg-bg-border",
                    isToday && !completed && "border border-accent/50"
                  )}
                />
              );
            })}
          </div>
        </div>

        {/* Delete */}
        <button
          onClick={() => onDelete(habit.id)}
          className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-status-danger transition-all"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
