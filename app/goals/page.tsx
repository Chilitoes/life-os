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
  genId,
} from "@/lib/store";
import type { ParsedInput, Goal, Milestone } from "@/lib/types";
import { format } from "date-fns";
import {
  Plus,
  X,
  Trash2,
  Target,
  Check,
  ChevronDown,
  ChevronUp,
  Flag,
} from "lucide-react";
import { clsx } from "clsx";

export default function GoalsPage() {
  const { addTask } = useTasks();
  const { addEvent } = useEvents();
  const { addExpense } = useExpenses();
  const { addHabit } = useHabits();
  const { addNote } = useNotes();
  const { goals, addGoal, updateGoal, deleteGoal, toggleMilestone } = useGoals();

  const dispatch = useDispatchParsed({ addTask, addEvent, addExpense, addHabit, addNote, addGoal });

  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newTarget, setNewTarget] = useState("");
  const [newMilestones, setNewMilestones] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [addMilestone, setAddMilestone] = useState<{ goalId: string; text: string } | null>(null);

  const active = goals.filter((g) => g.progress < 100);
  const completed = goals.filter((g) => g.progress === 100);

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addGoal({
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      progress: 0,
      target_date: newTarget || undefined,
      milestones: newMilestones
        .split("\n")
        .map((m) => m.trim())
        .filter(Boolean)
        .map((m) => ({ id: genId(), title: m, completed: false })),
    });
    setNewTitle("");
    setNewDesc("");
    setNewTarget("");
    setNewMilestones("");
    setShowForm(false);
  };

  const handleAddMilestone = (goalId: string) => {
    if (!addMilestone?.text.trim()) return;
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;
    const milestones = [
      ...goal.milestones,
      { id: genId(), title: addMilestone.text.trim(), completed: false },
    ];
    const progress = milestones.length
      ? Math.round((milestones.filter((m) => m.completed).length / milestones.length) * 100)
      : 0;
    updateGoal(goalId, { milestones, progress });
    setAddMilestone(null);
  };

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="border-b border-bg-border px-8 py-6">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-xl font-semibold text-text-primary mb-1">Goals</h1>
            <p className="text-text-muted text-sm mb-5">
              {active.length} active · {completed.length} achieved
            </p>
            <UniversalInput onParsed={(p: ParsedInput) => dispatch(p)} />
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-8 py-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-text-primary">Active Goals</h2>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              <Plus size={14} />
              New Goal
            </button>
          </div>

          {/* New Goal Form */}
          {showForm && (
            <div className="card border-accent/30">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-text-primary">New Goal</h3>
                <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-3">
                <input
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Goal title"
                  className="input-base"
                />
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Description (optional)"
                  rows={2}
                  className="input-base resize-none"
                />
                <input
                  type="date"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  className="input-base"
                />
                <textarea
                  value={newMilestones}
                  onChange={(e) => setNewMilestones(e.target.value)}
                  placeholder="Milestones (one per line)"
                  rows={3}
                  className="input-base resize-none"
                />
                <div className="flex gap-2">
                  <button onClick={handleAdd} className="btn-primary text-sm">Create Goal</button>
                  <button onClick={() => setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
                </div>
              </div>
            </div>
          )}

          {/* Active Goals */}
          {active.length === 0 && !showForm ? (
            <div className="text-center py-16 text-text-muted">
              <div className="text-4xl mb-3">🎯</div>
              <p className="font-medium">No active goals</p>
              <p className="text-sm mt-1">Set a goal to get started</p>
            </div>
          ) : (
            <div className="space-y-4">
              {active.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  isExpanded={expanded.has(goal.id)}
                  onToggleExpand={toggleExpand}
                  onToggleMilestone={toggleMilestone}
                  onDelete={deleteGoal}
                  addingMilestone={addMilestone?.goalId === goal.id ? addMilestone.text : null}
                  onStartAddMilestone={() => setAddMilestone({ goalId: goal.id, text: "" })}
                  onChangeMilestoneText={(t) =>
                    setAddMilestone((prev) => (prev ? { ...prev, text: t } : null))
                  }
                  onSaveMilestone={() => handleAddMilestone(goal.id)}
                  onCancelMilestone={() => setAddMilestone(null)}
                />
              ))}
            </div>
          )}

          {/* Completed Goals */}
          {completed.length > 0 && (
            <div>
              <h2 className="font-medium text-text-muted mb-4 flex items-center gap-2">
                <Check size={16} className="text-status-success" />
                Achieved ({completed.length})
              </h2>
              <div className="space-y-3">
                {completed.map((goal) => (
                  <div key={goal.id} className="card opacity-60 hover:opacity-100 transition-opacity">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 bg-status-success rounded-full flex items-center justify-center flex-shrink-0">
                        <Check size={12} className="text-white" />
                      </div>
                      <p className="text-sm text-text-primary line-through">{goal.title}</p>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="ml-auto text-text-muted hover:text-status-danger transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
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

function GoalCard({
  goal,
  isExpanded,
  onToggleExpand,
  onToggleMilestone,
  onDelete,
  addingMilestone,
  onStartAddMilestone,
  onChangeMilestoneText,
  onSaveMilestone,
  onCancelMilestone,
}: {
  goal: Goal;
  isExpanded: boolean;
  onToggleExpand: (id: string) => void;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
  onDelete: (id: string) => void;
  addingMilestone: string | null;
  onStartAddMilestone: () => void;
  onChangeMilestoneText: (t: string) => void;
  onSaveMilestone: () => void;
  onCancelMilestone: () => void;
}) {
  const completedMs = goal.milestones.filter((m) => m.completed).length;
  const progressColor =
    goal.progress >= 75
      ? "bg-status-success"
      : goal.progress >= 40
      ? "bg-accent"
      : "bg-status-warning";

  return (
    <div className="card group">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Target size={16} className="text-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-text-primary text-sm">{goal.title}</h3>
            <span className="text-xs font-bold text-accent ml-auto">{goal.progress}%</span>
          </div>
          {goal.description && (
            <p className="text-xs text-text-secondary mt-0.5">{goal.description}</p>
          )}

          {/* Progress bar */}
          <div className="w-full bg-bg-border rounded-full h-1.5 mt-2">
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${progressColor}`}
              style={{ width: `${goal.progress}%` }}
            />
          </div>

          {/* Meta */}
          <div className="flex items-center gap-3 mt-1.5">
            {goal.target_date && (
              <span className="text-xs text-text-muted flex items-center gap-1">
                <Flag size={10} />
                {goal.target_date}
              </span>
            )}
            {goal.milestones.length > 0 && (
              <span className="text-xs text-text-muted">
                {completedMs}/{goal.milestones.length} milestones
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => onToggleExpand(goal.id)}
            className="p-1.5 text-text-muted hover:text-text-primary hover:bg-bg-hover rounded-lg transition-colors"
          >
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <button
            onClick={() => onDelete(goal.id)}
            className="p-1.5 opacity-0 group-hover:opacity-100 text-text-muted hover:text-status-danger hover:bg-bg-hover rounded-lg transition-all"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Milestones */}
      {isExpanded && (
        <div className="mt-4 pl-11 space-y-2">
          {goal.milestones.map((m) => (
            <button
              key={m.id}
              onClick={() => onToggleMilestone(goal.id, m.id)}
              className="flex items-center gap-2.5 w-full text-left group/m"
            >
              <div
                className={clsx(
                  "w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-all",
                  m.completed
                    ? "bg-status-success border-status-success"
                    : "border-bg-border group-hover/m:border-accent"
                )}
              >
                {m.completed && <Check size={10} className="text-white" />}
              </div>
              <span
                className={clsx(
                  "text-sm",
                  m.completed ? "line-through text-text-muted" : "text-text-secondary"
                )}
              >
                {m.title}
              </span>
            </button>
          ))}

          {/* Add milestone */}
          {addingMilestone !== null ? (
            <div className="flex gap-2">
              <input
                autoFocus
                value={addingMilestone}
                onChange={(e) => onChangeMilestoneText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onSaveMilestone();
                  if (e.key === "Escape") onCancelMilestone();
                }}
                placeholder="Milestone title"
                className="input-base text-sm flex-1"
              />
              <button onClick={onSaveMilestone} className="btn-primary text-xs px-3">Add</button>
              <button onClick={onCancelMilestone} className="btn-ghost text-xs px-2">
                <X size={12} />
              </button>
            </div>
          ) : (
            <button
              onClick={onStartAddMilestone}
              className="flex items-center gap-2 text-xs text-text-muted hover:text-accent transition-colors"
            >
              <Plus size={12} />
              Add milestone
            </button>
          )}
        </div>
      )}
    </div>
  );
}
