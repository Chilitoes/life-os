"use client";

import { useState } from "react";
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
  genId,
  now,
} from "@/lib/store";
import type { ParsedInput, Expense, ExpenseCategory } from "@/lib/types";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { format } from "date-fns";
import { Trash2, Plus, X, TrendingUp, TrendingDown } from "lucide-react";

const CATEGORY_COLORS: Record<string, string> = {
  food: "#f59e0b",
  transport: "#3b82f6",
  shopping: "#ec4899",
  entertainment: "#8b5cf6",
  utilities: "#06b6d4",
  health: "#10b981",
  education: "#f97316",
  other: "#6b7280",
};

const CATEGORY_EMOJIS: Record<string, string> = {
  food: "🍔",
  transport: "🚗",
  shopping: "🛍️",
  entertainment: "🎬",
  utilities: "💡",
  health: "💊",
  education: "📚",
  other: "💰",
};

export default function ExpensesPage() {
  const { addTask } = useTasks();
  const { addEvent } = useEvents();
  const { expenses, addExpense, deleteExpense } = useExpenses();
  const { addHabit } = useHabits();
  const { addNote } = useNotes();
  const { addGoal } = useGoals();

  const dispatch = useDispatchParsed({ addTask, addEvent, addExpense, addHabit, addNote, addGoal });

  const [showForm, setShowForm] = useState(false);
  const [newAmount, setNewAmount] = useState("");
  const [newMerchant, setNewMerchant] = useState("");
  const [newCategory, setNewCategory] = useState<ExpenseCategory>("food");
  const [newDate, setNewDate] = useState(today());
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), "yyyy-MM"));

  const monthExpenses = expenses.filter((e) => e.date.startsWith(selectedMonth));
  const total = monthExpenses.reduce((s, e) => s + e.amount, 0);

  // Chart data
  const byCategory = monthExpenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});
  const chartData = Object.entries(byCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // Previous month comparison
  const prevMonth = format(
    new Date(parseInt(selectedMonth.split("-")[0]), parseInt(selectedMonth.split("-")[1]) - 2, 1),
    "yyyy-MM"
  );
  const prevTotal = expenses
    .filter((e) => e.date.startsWith(prevMonth))
    .reduce((s, e) => s + e.amount, 0);
  const diff = total - prevTotal;
  const diffPct = prevTotal ? ((diff / prevTotal) * 100).toFixed(0) : null;

  const handleAdd = () => {
    const amt = parseFloat(newAmount);
    if (!amt || !newMerchant.trim()) return;
    addExpense({
      amount: amt,
      merchant: newMerchant.trim(),
      category: newCategory,
      date: newDate,
    });
    setNewAmount("");
    setNewMerchant("");
    setNewCategory("food");
    setNewDate(today());
    setShowForm(false);
  };

  const sorted = [...monthExpenses].sort((a, b) => b.date.localeCompare(a.date));

  // Month navigation
  const changeMonth = (dir: 1 | -1) => {
    const [y, m] = selectedMonth.split("-").map(Number);
    const d = new Date(y, m - 1 + dir, 1);
    setSelectedMonth(format(d, "yyyy-MM"));
  };

  return (
    <div className="flex-1 overflow-auto">
        <div className="border-b border-bg-border px-4 md:px-8 py-4 md:py-6">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-xl font-semibold text-text-primary mb-1">Expenses</h1>
            <p className="text-text-muted text-sm mb-5">{expenses.length} total transactions</p>
            <UniversalInput onParsed={(p: ParsedInput) => dispatch(p)} />
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 md:px-8 py-4 md:py-6 space-y-4 md:space-y-6">
          {/* Month Selector */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => changeMonth(-1)} className="btn-ghost px-2">←</button>
              <span className="text-text-primary font-medium">
                {format(new Date(selectedMonth + "-01"), "MMMM yyyy")}
              </span>
              <button onClick={() => changeMonth(1)} className="btn-ghost px-2">→</button>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary flex items-center gap-2 text-sm flex-shrink-0"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">Add Expense</span>
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-2 md:gap-4">
            <div className="card">
              <p className="section-title">Total Spent</p>
              <p className="text-lg md:text-2xl font-bold text-text-primary">${total.toFixed(2)}</p>
              {diffPct && (
                <p className={`text-xs mt-1 flex items-center gap-1 ${diff > 0 ? "text-status-danger" : "text-status-success"}`}>
                  {diff > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {Math.abs(Number(diffPct))}% vs last month
                </p>
              )}
            </div>
            <div className="card">
              <p className="section-title">Transactions</p>
              <p className="text-lg md:text-2xl font-bold text-text-primary">{monthExpenses.length}</p>
              <p className="text-xs text-text-muted mt-1">
                Avg ${monthExpenses.length ? (total / monthExpenses.length).toFixed(2) : "0"} each
              </p>
            </div>
            <div className="card">
              <p className="section-title">Top Category</p>
              {chartData[0] ? (
                <>
                  <p className="text-2xl font-bold text-text-primary">
                    {CATEGORY_EMOJIS[chartData[0].name]} {chartData[0].name}
                  </p>
                  <p className="text-xs text-text-muted mt-1">${chartData[0].value.toFixed(2)}</p>
                </>
              ) : (
                <p className="text-text-muted text-sm">—</p>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Chart */}
            {chartData.length > 0 && (
              <div className="card">
                <h3 className="font-medium text-text-primary mb-4">By Category</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {chartData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={CATEGORY_COLORS[entry.name] || "#6b7280"}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#13131e",
                        border: "1px solid #1e1e30",
                        borderRadius: "8px",
                        color: "#e8e8f0",
                        fontSize: "12px",
                      }}
                      formatter={(v: number) => [`$${v.toFixed(2)}`, ""]}
                    />
                    <Legend
                      formatter={(value) => (
                        <span style={{ color: "#7878a0", fontSize: "11px" }}>
                          {CATEGORY_EMOJIS[value]} {value}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Quick Add Form */}
            {showForm && (
              <div className="card border-accent/30">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-text-primary">Add Expense</h3>
                  <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary">
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-3">
                  <input
                    autoFocus
                    type="number"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    placeholder="Amount ($)"
                    className="input-base"
                  />
                  <input
                    value={newMerchant}
                    onChange={(e) => setNewMerchant(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                    placeholder="Merchant"
                    className="input-base"
                  />
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ExpenseCategory)}
                    className="input-base"
                  >
                    {Object.keys(CATEGORY_EMOJIS).map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_EMOJIS[cat]} {cat}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="input-base"
                  />
                  <button onClick={handleAdd} className="btn-primary w-full text-sm">
                    Save Expense
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Transactions List */}
          <div className="card">
            <h3 className="font-medium text-text-primary mb-4">Transactions</h3>
            {sorted.length === 0 ? (
              <div className="text-center py-10 text-text-muted">
                <p className="text-sm">No expenses this month</p>
                <p className="text-xs mt-1">Use the input box above to log expenses</p>
              </div>
            ) : (
              <div className="space-y-1">
                {sorted.map((expense) => (
                  <ExpenseRow key={expense.id} expense={expense} onDelete={deleteExpense} />
                ))}
              </div>
            )}
          </div>
        </div>
    </div>
  );
}

function ExpenseRow({
  expense,
  onDelete,
}: {
  expense: Expense;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="group flex items-center gap-4 p-3 rounded-xl hover:bg-bg-hover transition-colors">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
        style={{ background: `${CATEGORY_COLORS[expense.category]}20` }}>
        {CATEGORY_EMOJIS[expense.category]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-primary truncate">{expense.merchant}</p>
        <p className="text-xs text-text-muted capitalize">{expense.category} · {expense.date}</p>
      </div>
      <p className="text-sm font-semibold text-text-primary">${expense.amount.toFixed(2)}</p>
      <button
        onClick={() => onDelete(expense.id)}
        className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-status-danger transition-all"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}
