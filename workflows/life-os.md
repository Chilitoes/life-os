# Workflow: Life OS

## Objective
Run and maintain the Life OS web application — a personal life management system with AI-powered natural language input.

## Stack
- **Frontend/API**: Next.js 14 (App Router, TypeScript)
- **Storage**: localStorage (default) · Supabase (optional cloud sync)
- **AI Parsing**: Claude Haiku via `@anthropic-ai/sdk`
- **Charts**: Recharts
- **Styling**: Tailwind CSS

## Required Inputs
- `ANTHROPIC_API_KEY` in `.env.local`

## Structure
```
life-os/
├── app/
│   ├── page.tsx              # Dashboard
│   ├── tasks/page.tsx
│   ├── calendar/page.tsx
│   ├── expenses/page.tsx
│   ├── habits/page.tsx
│   ├── notes/page.tsx
│   ├── goals/page.tsx
│   └── api/ai-parse/route.ts # Claude Haiku parser
├── components/
│   ├── Sidebar.tsx
│   └── UniversalInput.tsx
├── lib/
│   ├── types.ts              # All TypeScript types
│   └── store.ts              # localStorage hooks
├── supabase/schema.sql       # Optional cloud DB
└── workflows/life-os.md      # This file
```

## How to Run

### 1. Install dependencies
```bash
cd life-os
npm install
```

### 2. Set up environment
```bash
cp .env.local.example .env.local
# Edit .env.local — add ANTHROPIC_API_KEY
```

### 3. Start dev server
```bash
npm run dev
# Opens at http://localhost:3000
```

### 4. Build for production
```bash
npm run build && npm start
```

## AI Input Flow
1. User types natural language in `UniversalInput`
2. `POST /api/ai-parse` sends text to `claude-haiku-4-5`
3. Claude returns structured JSON (type + fields)
4. `useDispatchParsed()` routes JSON to correct store
5. Data persists to `localStorage`

## Modules
| Module    | Route       | Data Key            |
|-----------|-------------|---------------------|
| Dashboard | `/`         | all stores          |
| Tasks     | `/tasks`    | `life-os:tasks`     |
| Calendar  | `/calendar` | `life-os:events`    |
| Expenses  | `/expenses` | `life-os:expenses`  |
| Habits    | `/habits`   | `life-os:habits`    |
| Notes     | `/notes`    | `life-os:notes`     |
| Goals     | `/goals`    | `life-os:goals`     |

## Extending with Supabase
1. Create a Supabase project
2. Run `supabase/schema.sql` in the SQL Editor
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`
4. Install: `npm install @supabase/supabase-js`
5. Replace `localStorage` calls in `lib/store.ts` with Supabase client calls

## Deploy to Vercel
```bash
vercel --prod
# Set ANTHROPIC_API_KEY in Vercel Environment Variables
```

## Known Edge Cases
- AI parse may fail if ANTHROPIC_API_KEY is missing → shows error in UI
- Relative dates ("next Friday") depend on Claude's interpretation — verify for edge cases
- localStorage limit ~5MB — sufficient for personal use; upgrade to Supabase for large datasets
- All data is local-only by default — no backup unless Supabase is configured

## Future Upgrades
- [ ] Supabase sync for cross-device access
- [ ] Weekly AI life review (summarize week's data via Claude)
- [ ] Subscription tracker (recurring expenses)
- [ ] Travel planner integration
- [ ] Mobile PWA (add to home screen)
- [ ] CSV export for expenses
- [ ] Recurring events
- [ ] Google Calendar sync
