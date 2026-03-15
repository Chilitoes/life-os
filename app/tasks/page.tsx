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
} from "@/lib/store";
import type { ParsedInput, Task, Priority, TaskStatus } from "@/lib/types";
import { CheckSquare, Trash2, Circle, Clock, AlertCircle, Plus, X } from "lucide-react";
import { clsx } from "clsx";

type Filter = "all" | "today" | "overdue" | "done";

export default function TasksPage() {
  const { tasks, addTask, updateTask, deleteTask } = useTasks();
  const { addEvent } = useEvents();
  const { addExpense } = useExpenses();
  const { addHabit } = useHabits();
  const { addNote } = useNotes();
  const { addGoal } = useGoals();

  const dispatch = useDispatchParsed({ addTask, addEvent, addExpense, addHabit, addNote, addGoal });

  const [filter, setFilter] = useState<Filter>("all");
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDue, setNewDue] = useState("");
  const [newPriority, setNewPriority] = useState<Priority>("medium");

  const todayStr = today();

  const filtered = tasks.filter((t) => {
    if (filter === "today") return t.due_date === todayStr && t.status !== "done";
    if (filter === "overdue") return t.due_date && t.due_date < todayStr && t.status !== "done";
    if (filter === "done") return t.status === "done";
    return true;
  });

  const grouped = {
    todo: filtered.filter((t) => t.status === "todo"),
    "in-progress": filtered.filter((t) => t.status === "in-progress"),
    done: filtered.filter((t) => t.status === "done"),
  };

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addTask({
      title: newTitle.trim(),
      due_date: newDue || undefined,
      priority: newPriority,
      status: "todo",
    });
    setNewTitle("");
    setNewDue("");
    setNewPriority("medium");
    setShowForm(false);
  };

  return (
    <div className="flex-1 overflow-auto">
        <div className="border-b border-bg-border px-4 md:px-8 py-4 md:py-6">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-xl font-semibold text-text-primary mb-1">Tasks</h1>
            <p className="text-text-muted text-sm mb-5">
              {tasks.filter((t) => t.status !== "done").length} active ·{" "}
              {tasks.filter((t) => t.status === "done").length} completed
            </p>
            <UniversalInput onParsed={(p: ParsedInput) => dispatch(p)} />
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 md:px-8 py-4 md:py-6">
          {/* Filters */}
          <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1 -mx-1 px-1">
            {(["all", "today", "overdue", "done"] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={clsx(
                  "px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors",
                  filter === f
                    ? "bg-accent text-white"
                    : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
                )}
              >
                {f === "all"
                  ? `All (${tasks.length})`
                  : f === "today"
                  ? `Today (${tasks.filter((t) => t.due_date === todayStr && t.status !== "done").length})`
                  : f === "overdue"
                  ? `Overdue (${tasks.filter((t) => t.due_date && t.due_date < todayStr && t.status !== "done").length})`
                  : `Done (${tasks.filter((t) => t.status === "done").length})`}
              </button>
            ))}
            <button
              onClick={() => setShowForm(true)}
              className="ml-auto btn-primary flex items-center gap-2 text-sm flex-shrink-0"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">Add Task</span>
            </button>
          </div>

          {/* Quick Add Form */}
          {showForm && (
            <div className="card mb-6 border-accent/30">
              <div className="flex items-center gap-2 mb-3">
                <h3 className="font-medium text-text-primary">New Task</h3>
                <button onClick={() => setShowForm(false)} className="ml-auto text-text-muted hover:text-text-primary">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-3">
                <input
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  placeholder="Task title..."
                  className="input-base"
                />
                <div className="flex gap-3">
                  <input
                    type="date"
                    value={newDue}
                    onChange={(e) => setNewDue(e.target.value)}
                    className="input-base flex-1"
                  />
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as Priority)}
                    className="input-base flex-1"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleAdd} className="btn-primary text-sm">Add Task</button>
                  <button onClick={() => setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
                </div>
              </div>
            </div>
          )}

          {/* Columns */}
          {filter === "all" ? (
            <div className="grid md:grid-cols-3 gap-5">
              {(["todo", "in-progress", "done"] as TaskStatus[]).map((status) => (
                <Column
                  key={status}
                  status={status}
                  tasks={grouped[status]}
                  onUpdate={updateTask}
                  onDelete={deleteTask}
                />
              ))}
            </div>
          ) : (
            <TaskList tasks={filtered} onUpdate={updateTask} onDelete={deleteTask} />
          )}
        </div>
    </div>
  );
}

function Column({
  status,
  tasks,
  onUpdate,
  onDelete,
}: {
  status: TaskStatus;
  tasks: Task[];
  onUpdate: (id: string, u: Partial<Task>) => void;
  onDelete: (id: string) => void;
}) {
  const labels: Record<TaskStatus, string> = {
    todo: "To Do",
    "in-progress": "In Progress",
    done: "Done",
  };
  const colors: Record<TaskStatus, string> = {
    todo: "text-text-muted",
    "in-progress": "text-status-warning",
    done: "text-status-success",
  };

  return (
    <div>
      <div className={`section-title ${colors[status]} mb-3`}>
        {labels[status]} · {tasks.length}
      </div>
      <div className="space-y-2">
        {tasks.map((t) => (
          <TaskCard key={t.id} task={t} onUpdate={onUpdate} onDelete={onDelete} />
        ))}
        {tasks.length === 0 && (
          <div className="text-text-muted text-sm py-4 text-center border border-dashed border-bg-border rounded-xl">
            Empty
          </div>
        )}
      </div>
    </div>
  );
}

function TaskList({
  tasks,
  onUpdate,
  onDelete,
}: {
  tasks: Task[];
  onUpdate: (id: string, u: Partial<Task>) => void;
  onDelete: (id: string) => void;
}) {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-16 text-text-muted">
        <CheckSquare size={32} className="mx-auto mb-3 opacity-50" />
        <p>No tasks here</p>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {tasks.map((t) => (
        <TaskCard key={t.id} task={t} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </div>
  );
}

function TaskCard({
  task,
  onUpdate,
  onDelete,
}: {
  task: Task;
  onUpdate: (id: string, u: Partial<Task>) => void;
  onDelete: (id: string) => void;
}) {
  const todayStr = today();
  const isOverdue = task.due_date && task.due_date < todayStr && task.status !== "done";

  const cycleStatus = () => {
    const next: Record<TaskStatus, TaskStatus> = {
      todo: "in-progress",
      "in-progress": "done",
      done: "todo",
    };
    onUpdate(task.id, { status: next[task.status] });
  };

  return (
    <div className="card group hover:border-accent/30">
      <div className="flex items-start gap-3">
        <button onClick={cycleStatus} className="mt-0.5 flex-shrink-0">
          {task.status === "done" ? (
            <CheckSquare size={18} className="text-status-success" />
          ) : task.status === "in-progress" ? (
            <Circle size={18} className="text-status-warning" />
          ) : (
            <Circle size={18} className="text-text-muted" />
          )}
        </button>
        <div className="flex-1 min-w-0">
          <p
            className={clsx(
              "text-sm",
              task.status === "done" ? "line-through text-text-muted" : "text-text-primary"
            )}
          >
            {task.title}
          </p>
          <div className="flex items-center gap-2 mt-1">
            {task.due_date && (
              <span
                className={clsx(
                  "text-xs flex items-center gap-1",
                  isOverdue ? "text-status-danger" : "text-text-muted"
                )}
              >
                {isOverdue && <AlertCircle size={10} />}
                <Clock size={10} />
                {task.due_date}
              </span>
            )}
            <PriorityBadge priority={task.priority} />
          </div>
        </div>
        <button
          onClick={() => onDelete(task.id)}
          className="opacity-0 group-hover:opacity-100 text-text-muted hover:text-status-danger transition-all"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const map: Record<Priority, string> = {
    high: "bg-status-danger/10 text-status-danger",
    medium: "bg-status-warning/10 text-status-warning",
    low: "bg-text-muted/10 text-text-muted",
  };
  return <span className={`badge ${map[priority]}`}>{priority}</span>;
}
