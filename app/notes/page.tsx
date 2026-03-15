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
} from "@/lib/store";
import type { ParsedInput, Note } from "@/lib/types";
import { format } from "date-fns";
import { Search, Plus, Trash2, X, Tag, Edit2, Check } from "lucide-react";
import { clsx } from "clsx";

export default function NotesPage() {
  const { addTask } = useTasks();
  const { addEvent } = useEvents();
  const { addExpense } = useExpenses();
  const { addHabit } = useHabits();
  const { notes, addNote, updateNote, deleteNote } = useNotes();
  const { addGoal } = useGoals();

  const dispatch = useDispatchParsed({ addTask, addEvent, addExpense, addHabit, addNote, addGoal });

  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newTags, setNewTags] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  // All unique tags
  const allTags = Array.from(new Set(notes.flatMap((n) => n.tags)));

  const filtered = notes.filter((n) => {
    const matchSearch =
      !search ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase());
    const matchTag = !selectedTag || n.tags.includes(selectedTag);
    return matchSearch && matchTag;
  });

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addNote({
      title: newTitle.trim(),
      content: newContent.trim(),
      tags: newTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setNewTitle("");
    setNewContent("");
    setNewTags("");
    setShowForm(false);
  };

  const startEdit = (note: Note) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
  };

  const saveEdit = (id: string) => {
    updateNote(id, { title: editTitle, content: editContent });
    setEditingId(null);
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="border-b border-bg-border px-8 py-6">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-xl font-semibold text-text-primary mb-1">Notes</h1>
            <p className="text-text-muted text-sm mb-5">{notes.length} notes · {allTags.length} tags</p>
            <UniversalInput onParsed={(p: ParsedInput) => dispatch(p)} />
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-8 py-6 space-y-5">
          {/* Search + Add */}
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes..."
                className="input-base pl-9"
              />
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary flex items-center gap-2 text-sm flex-shrink-0"
            >
              <Plus size={14} />
              New Note
            </button>
          </div>

          {/* Tags Filter */}
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedTag(null)}
                className={clsx(
                  "badge transition-colors",
                  !selectedTag
                    ? "bg-accent/20 text-accent"
                    : "bg-bg-hover text-text-muted hover:text-text-primary"
                )}
              >
                All
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                  className={clsx(
                    "badge transition-colors flex items-center gap-1",
                    selectedTag === tag
                      ? "bg-accent/20 text-accent"
                      : "bg-bg-hover text-text-muted hover:text-text-primary"
                  )}
                >
                  <Tag size={10} />
                  {tag}
                </button>
              ))}
            </div>
          )}

          {/* New Note Form */}
          {showForm && (
            <div className="card border-accent/30">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-text-primary">New Note</h3>
                <button onClick={() => setShowForm(false)} className="text-text-muted hover:text-text-primary">
                  <X size={16} />
                </button>
              </div>
              <div className="space-y-3">
                <input
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Title"
                  className="input-base font-medium"
                />
                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Write your note..."
                  rows={4}
                  className="input-base resize-none"
                />
                <input
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="Tags (comma separated: idea, work, personal)"
                  className="input-base"
                />
                <div className="flex gap-2">
                  <button onClick={handleAdd} className="btn-primary text-sm">Save Note</button>
                  <button onClick={() => setShowForm(false)} className="btn-ghost text-sm">Cancel</button>
                </div>
              </div>
            </div>
          )}

          {/* Notes Grid */}
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-text-muted">
              <div className="text-4xl mb-3">📝</div>
              <p className="font-medium">No notes yet</p>
              <p className="text-sm mt-1">Capture your thoughts and ideas</p>
            </div>
          ) : (
            <div className="columns-1 md:columns-2 gap-4 space-y-4">
              {filtered.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  isEditing={editingId === note.id}
                  editTitle={editTitle}
                  editContent={editContent}
                  onEditTitle={setEditTitle}
                  onEditContent={setEditContent}
                  onStartEdit={startEdit}
                  onSaveEdit={saveEdit}
                  onDelete={deleteNote}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function NoteCard({
  note,
  isEditing,
  editTitle,
  editContent,
  onEditTitle,
  onEditContent,
  onStartEdit,
  onSaveEdit,
  onDelete,
}: {
  note: Note;
  isEditing: boolean;
  editTitle: string;
  editContent: string;
  onEditTitle: (v: string) => void;
  onEditContent: (v: string) => void;
  onStartEdit: (n: Note) => void;
  onSaveEdit: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="card group break-inside-avoid mb-4">
      {isEditing ? (
        <div className="space-y-2">
          <input
            autoFocus
            value={editTitle}
            onChange={(e) => onEditTitle(e.target.value)}
            className="input-base font-medium text-sm"
          />
          <textarea
            value={editContent}
            onChange={(e) => onEditContent(e.target.value)}
            rows={4}
            className="input-base resize-none text-sm"
          />
          <div className="flex gap-2">
            <button
              onClick={() => onSaveEdit(note.id)}
              className="flex items-center gap-1 text-xs btn-primary py-1"
            >
              <Check size={12} />
              Save
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-medium text-text-primary text-sm leading-snug">{note.title}</h3>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-2">
              <button
                onClick={() => onStartEdit(note)}
                className="p-1 text-text-muted hover:text-accent rounded transition-colors"
              >
                <Edit2 size={12} />
              </button>
              <button
                onClick={() => onDelete(note.id)}
                className="p-1 text-text-muted hover:text-status-danger rounded transition-colors"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>

          {note.content && (
            <p className="text-text-secondary text-sm leading-relaxed mb-3 whitespace-pre-wrap">
              {note.content}
            </p>
          )}

          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-1">
              {note.tags.map((tag) => (
                <span key={tag} className="badge bg-accent/10 text-accent flex items-center gap-1">
                  <Tag size={9} />
                  {tag}
                </span>
              ))}
            </div>
            <span className="text-[10px] text-text-muted">
              {format(new Date(note.updated_at), "MMM d")}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
