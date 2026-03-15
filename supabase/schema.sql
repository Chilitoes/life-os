-- ─────────────────────────────────────────────────────────────────────────────
-- Life OS — Supabase Schema
-- Run this in your Supabase SQL Editor to set up the database.
-- ─────────────────────────────────────────────────────────────────────────────

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Tasks ───────────────────────────────────────────────────────────────────
CREATE TABLE tasks (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  due_date    DATE,
  priority    TEXT CHECK (priority IN ('high', 'medium', 'low')) DEFAULT 'medium',
  status      TEXT CHECK (status IN ('todo', 'in-progress', 'done')) DEFAULT 'todo',
  category    TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Events ──────────────────────────────────────────────────────────────────
CREATE TABLE events (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  date        DATE NOT NULL,
  time        TIME,
  location    TEXT,
  category    TEXT CHECK (category IN ('work','personal','health','social','other')) DEFAULT 'personal',
  notes       TEXT,
  recurring   BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Expenses ────────────────────────────────────────────────────────────────
CREATE TABLE expenses (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  amount          DECIMAL(10,2) NOT NULL,
  merchant        TEXT NOT NULL,
  category        TEXT CHECK (category IN ('food','transport','shopping','entertainment','utilities','health','education','other')) DEFAULT 'other',
  date            DATE NOT NULL DEFAULT CURRENT_DATE,
  payment_method  TEXT,
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Habits ──────────────────────────────────────────────────────────────────
CREATE TABLE habits (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  frequency   TEXT CHECK (frequency IN ('daily', 'weekly')) DEFAULT 'daily',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE habit_completions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  habit_id    UUID REFERENCES habits(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  UNIQUE (habit_id, date)
);

-- ─── Notes ───────────────────────────────────────────────────────────────────
CREATE TABLE notes (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  content     TEXT DEFAULT '',
  tags        TEXT[] DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Goals ───────────────────────────────────────────────────────────────────
CREATE TABLE goals (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  description TEXT,
  progress    INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  target_date DATE,
  milestones  JSONB DEFAULT '[]',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_events_date ON events(date);
CREATE INDEX idx_expenses_date ON expenses(date);
CREATE INDEX idx_habit_completions_date ON habit_completions(date);
CREATE INDEX idx_notes_updated_at ON notes(updated_at DESC);

-- ─── Row Level Security (optional, for multi-user) ────────────────────────────
-- ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE events ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
