"use client";

import { format } from "date-fns";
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
import type { ParsedInput } from "@/lib/types";
import {
  CheckSquare,
  Calendar,
  DollarSign,
  Repeat2,
  Target,
  TrendingUp,
  Clock,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const { tasks, addTask } = useTasks();
  const { events, addEvent } = useEvents();
  const { expenses, addExpense } = useExpenses();
  const { habits, addHabit, toggleHabit, getStreak } = useHabits();
  const { addNote } = useNotes();
  const { goals, addGoal } = useGoals();

  const dispatch = useDispatchParsed({
    addTask,
    addEvent,
    addExpense,
    addHabit,
    addNote,
    addGoal,
  });

  const handleParsed = (parsed: ParsedInput) => dispatch(parsed);

  const todayStr = today();
  const todayTasks = tasks.filter((t) => t.status !== "done" && (!t.due_date || t.due_date <= todayStr));
  const overdueTasks = tasks.filter((t) => t.status !== "done" && t.due_date && t.due_date < todayStr);
  const upcomingEvents = events
    .filter((e) => e.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const thisMonth = format(new Date(), "yyyy-MM");
  const monthExpenses = expenses.filter((e) => e.date.startsWith(thisMonth));
  const monthTotal = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const recentExpenses = [...expenses].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 4);

  const todayHabits = habits.filter((h) => h.frequency === "daily");
  const completedToday = todayHabits.filter((h) => h.completions.includes(todayStr));

  const activeGoals = goals.filter((g) => g.progress < 100).slice(0, 3);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="border-b border-bg-border px-8 py-6">
          <div className="max-w-5xl mx-auto">
            <div className="mb-1 text-text-muted text-sm">
              {format(new Date(), "EEEE, MMMM d, yyyy")}
            </div>
            <h1 className="text-2xl font-semibold text-text-primary mb-6">
              {greeting()} 👋
            </h1>

            {/* Universal Input */}
            <UniversalInput onParsed={handleParsed} />
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="max-w-5xl mx-auto px-8 py-6 space-y-6">

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              icon={<CheckSquare size={18} className="text-status-info" />}
              label="Tasks Today"
              value={todayTasks.length}
              sub={overdueTasks.length > 0 ? `${overdueTasks.length} overdue` : "All on track"}
              subColor={overdueTasks.length > 0 ? "text-status-danger" : "text-status-success"}
              href="/tasks"
            />
            <StatCard
              icon={<Calendar size={18} className="text-accent" />}
              label="Upcoming Events"
              value={upcomingEvents.length}
              sub="Next 7 days"
              href="/calendar"
            />
            <StatCard
              icon={<DollarSign size={18} className="text-status-success" />}
              label="Spent This Month"
              value={`$${monthTotal.toFixed(0)}`}
              sub={`${monthExpenses.length} transactions`}
              href="/expenses"
            />
            <StatCard
              icon={<Repeat2 size={18} className="text-status-warning" />}
              label="Habits Today"
              value={`${completedToday.length}/${todayHabits.length}`}
              sub={
                todayHabits.length > 0
                  ? `${Math.round((completedToday.length / todayHabits.length) * 100)}% complete`
                  : "No habits yet"
              }
              href="/habits"
            />
          </div>

          {/* Main Content */}
          <div className="grid md:grid-cols-2 gap-6">

            {/* Today's Tasks */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-text-primary flex items-center gap-2">
                  <CheckSquare size={16} className="text-status-info" />
                  Today&apos;s Tasks
                </h2>
                <Link href="/tasks" className="text-xs text-text-muted hover:text-accent transition-colors">
                  View all →
                </Link>
              </div>
              {todayTasks.length === 0 ? (
                <EmptyState icon={<CheckSquare size={24} className="text-text-muted" />} text="No tasks today 🎉" />
              ) : (
                <div className="space-y-2">
                  {todayTasks.slice(0, 5).map((task) => (
                    <div
                      key={task.id}
                      className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-bg-hover transition-colors group"
                    >
                      <div
                        className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${
                          task.priority === "high"
                            ? "bg-status-danger"
                            : task.priority === "medium"
                            ? "bg-status-warning"
                            : "bg-text-muted"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-text-primary truncate">{task.title}</p>
                        {task.due_date && (
                          <p className="text-xs text-text-muted mt-0.5 flex items-center gap-1">
                            <Clock size={10} />
                            {task.due_date}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Upcoming Events */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-text-primary flex items-center gap-2">
                  <Calendar size={16} className="text-accent" />
                  Upcoming Events
                </h2>
                <Link href="/calendar" className="text-xs text-text-muted hover:text-accent transition-colors">
                  View all →
                </Link>
              </div>
              {upcomingEvents.length === 0 ? (
                <EmptyState icon={<Calendar size={24} className="text-text-muted" />} text="No upcoming events" />
              ) : (
                <div className="space-y-2">
                  {upcomingEvents.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-bg-hover transition-colors"
                    >
                      <div className="flex-shrink-0 w-10 text-center">
                        <div className="text-[10px] text-text-muted uppercase">
                          {format(new Date(event.date + "T12:00:00"), "MMM")}
                        </div>
                        <div className="text-lg font-bold text-accent leading-none">
                          {format(new Date(event.date + "T12:00:00"), "d")}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-text-primary truncate">{event.title}</p>
                        <p className="text-xs text-text-muted">
                          {event.time ?? "All day"}{event.location ? ` · ${event.location}` : ""}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Habits Tracker */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-text-primary flex items-center gap-2">
                  <Repeat2 size={16} className="text-status-warning" />
                  Today&apos;s Habits
                </h2>
                <Link href="/habits" className="text-xs text-text-muted hover:text-accent transition-colors">
                  View all →
                </Link>
              </div>
              {todayHabits.length === 0 ? (
                <EmptyState icon={<Repeat2 size={24} className="text-text-muted" />} text="Add habits to track daily" />
              ) : (
                <div className="space-y-2">
                  {todayHabits.map((habit) => {
                    const done = habit.completions.includes(todayStr);
                    const streak = getStreak(habit);
                    return (
                      <div
                        key={habit.id}
                        onClick={() => toggleHabit(habit.id, todayStr)}
                        className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-bg-hover transition-colors cursor-pointer"
                      >
                        <div
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                            done
                              ? "bg-status-success border-status-success"
                              : "border-bg-border"
                          }`}
                        >
                          {done && <span className="text-white text-xs">✓</span>}
                        </div>
                        <span className={`flex-1 text-sm ${done ? "line-through text-text-muted" : "text-text-primary"}`}>
                          {habit.name}
                        </span>
                        {streak > 0 && (
                          <span className="text-xs text-status-warning">🔥 {streak}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recent Expenses */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-text-primary flex items-center gap-2">
                  <DollarSign size={16} className="text-status-success" />
                  Recent Expenses
                </h2>
                <Link href="/expenses" className="text-xs text-text-muted hover:text-accent transition-colors">
                  View all →
                </Link>
              </div>
              {recentExpenses.length === 0 ? (
                <EmptyState icon={<DollarSign size={24} className="text-text-muted" />} text="No expenses logged yet" />
              ) : (
                <div className="space-y-2">
                  {recentExpenses.map((expense) => (
                    <div
                      key={expense.id}
                      className="flex items-center justify-between p-2.5 rounded-lg hover:bg-bg-hover transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{categoryEmoji(expense.category)}</span>
                        <div>
                          <p className="text-sm text-text-primary">{expense.merchant}</p>
                          <p className="text-xs text-text-muted capitalize">{expense.category}</p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-text-primary">
                        ${expense.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-bg-border flex justify-between text-sm">
                    <span className="text-text-muted">This month</span>
                    <span className="font-semibold text-text-primary">${monthTotal.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Goals Row */}
          {activeGoals.length > 0 && (
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-text-primary flex items-center gap-2">
                  <Target size={16} className="text-status-info" />
                  Active Goals
                </h2>
                <Link href="/goals" className="text-xs text-text-muted hover:text-accent transition-colors">
                  View all →
                </Link>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {activeGoals.map((goal) => (
                  <div key={goal.id} className="bg-bg-hover rounded-xl p-4">
                    <div className="flex items-start justify-between mb-3">
                      <p className="text-sm font-medium text-text-primary leading-snug">{goal.title}</p>
                      <span className="text-xs font-bold text-accent ml-2 flex-shrink-0">{goal.progress}%</span>
                    </div>
                    <div className="w-full bg-bg-border rounded-full h-1.5">
                      <div
                        className="bg-accent h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                    {goal.target_date && (
                      <p className="text-xs text-text-muted mt-2 flex items-center gap-1">
                        <TrendingUp size={10} />
                        Target: {goal.target_date}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
  sub,
  subColor = "text-text-muted",
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub: string;
  subColor?: string;
  href: string;
}) {
  return (
    <Link href={href} className="card hover:border-accent/40 hover:bg-bg-hover transition-all group cursor-pointer block">
      <div className="flex items-center justify-between mb-3">
        <div className="w-8 h-8 bg-bg-hover rounded-lg flex items-center justify-center group-hover:bg-bg-base transition-colors">
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold text-text-primary">{value}</div>
      <div className="text-xs text-text-muted mt-0.5">{label}</div>
      <div className={`text-xs mt-1 ${subColor}`}>{sub}</div>
    </Link>
  );
}

function EmptyState({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-text-muted gap-2">
      {icon}
      <p className="text-sm">{text}</p>
    </div>
  );
}

function categoryEmoji(cat: string): string {
  const map: Record<string, string> = {
    food: "🍔",
    transport: "🚗",
    shopping: "🛍️",
    entertainment: "🎬",
    utilities: "💡",
    health: "💊",
    education: "📚",
    other: "💰",
  };
  return map[cat] ?? "💰";
}
