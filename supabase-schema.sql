-- ============================================================
-- Life OS — Supabase Schema
-- Run this in the Supabase SQL Editor (one-time setup)
-- ============================================================

-- Tasks
create table if not exists tasks (
  id            text primary key,
  title         text not null,
  due_date      text,
  priority      text not null default 'medium',
  status        text not null default 'todo',
  category      text,
  created_at    text not null
);

-- Calendar Events
create table if not exists events (
  id            text primary key,
  title         text not null,
  date          text not null,
  time          text,
  location      text,
  category      text not null default 'personal',
  notes         text,
  recurring     boolean default false,
  created_at    text not null
);

-- Expenses
create table if not exists expenses (
  id             text primary key,
  amount         numeric not null,
  merchant       text not null,
  category       text not null,
  date           text not null,
  payment_method text,
  notes          text,
  created_at     text not null
);

-- Habits  (completions stored as text array of YYYY-MM-DD strings)
create table if not exists habits (
  id           text primary key,
  name         text not null,
  frequency    text not null default 'daily',
  completions  text[] not null default '{}',
  created_at   text not null
);

-- Notes
create table if not exists notes (
  id         text primary key,
  title      text not null,
  content    text not null default '',
  tags       text[] not null default '{}',
  created_at text not null,
  updated_at text not null
);

-- Goals  (milestones stored as JSONB array)
create table if not exists goals (
  id          text primary key,
  title       text not null,
  description text,
  progress    integer not null default 0,
  target_date text,
  milestones  jsonb not null default '[]',
  created_at  text not null
);

-- ============================================================
-- Row Level Security
-- This is a personal app with no auth — disable RLS so the
-- anon key can read/write freely.
-- ============================================================
alter table tasks    disable row level security;
alter table events   disable row level security;
alter table expenses disable row level security;
alter table habits   disable row level security;
alter table notes    disable row level security;
alter table goals    disable row level security;
