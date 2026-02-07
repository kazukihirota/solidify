# Solidify - Project Plan

A cross-platform mobile (iPhone + iPad) + web app for capturing learnings in
your own words and reviewing them with spaced repetition.

## Core Value Proposition

Force yourself to explain concepts in your own words (Feynman technique), then
resurface them for spaced revision. This is different from passive
note-taking—it's about active synthesis to prove you actually understood
something.

---

## Tech Stack

| Layer               | Technology                       | Rationale                                   |
| ------------------- | -------------------------------- | ------------------------------------------- |
| **Frontend**        | Expo (React Native) + TypeScript | Single codebase for iOS, Android, iPad, Web |
| **Backend**         | Supabase                         | Auth (OTP), PostgreSQL DB, real-time sync   |
| **State**           | Zustand (installed)              | Lightweight state management                |
| **Package Manager** | pnpm                             | User preference                             |

---

## MVP Features (Current Focus)

### ✅ Implemented

- [x] Project setup with Expo + TypeScript
- [x] Expo Router file-based navigation
- [x] Tab navigation (Capture, Entries, Review, Settings)
- [x] Dark mode support with automatic theme detection
- [x] QuickCapture component with source type picker
- [x] Entry list with search and source filtering
- [x] Entry detail view with edit/delete
- [x] Review screen with "this week's entries" and "entries to revisit"
- [x] Spaced repetition logic (2^n days formula)
- [x] Settings screen with OTP authentication
- [x] Database schema with RLS policies
- [x] Full API layer (lib/api.ts) with CRUD operations

### 🔲 Remaining for MVP

- [ ] Fix web dependencies and verify app runs
- [ ] Set up Supabase project and run migration
- [ ] Test full auth flow
- [ ] Test entry CRUD flow
- [ ] iPad responsive layout improvements (optional for v1)

---

## Deferred to v2

- AI-generated weekly summaries
- Offline support (SQLite + sync)
- Push notifications
- Public sharing of learnings

---

## Database Schema

Located in: `supabase/migrations/001_initial_schema.sql`

Tables:

- `profiles` - User profiles (auto-created on signup)
- `entries` - Learning entries with content, source_type, source_name
- `tags` - User's tags
- `entry_tags` - Junction table for many-to-many

All tables have Row Level Security (RLS) policies so users can only access their
own data.

---

## Project Structure

```
solidify/
├── app/                        # Expo Router (file-based routing)
│   ├── _layout.tsx             # Root layout with Stack navigator
│   ├── (tabs)/                 # Tab navigation group
│   │   ├── _layout.tsx         # Tab bar configuration
│   │   ├── index.tsx           # Home / Quick Capture
│   │   ├── entries.tsx         # Entry list with search/filter
│   │   ├── review.tsx          # Weekly review & spaced repetition
│   │   └── settings.tsx        # Auth & account settings
│   └── entry/
│       └── [id].tsx            # Entry detail/edit screen
├── components/
│   ├── EntryCard.tsx           # Reusable entry card
│   ├── SourcePicker.tsx        # Source type selector (course/book/work/other)
│   └── ReviewCard.tsx          # Card for spaced repetition with "mark reviewed"
├── lib/
│   ├── supabase.ts             # Supabase client configuration
│   └── api.ts                  # All CRUD operations and queries
├── types/
│   └── index.ts                # TypeScript type definitions
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql  # Database schema
├── .env.example                # Environment variables template
└── PLAN.md                     # This file
```

---

## Key Files for Context

### lib/api.ts

Contains all data operations:

- `createEntry()` - Create new learning entry with tags
- `getEntries()` - List entries with optional filters
- `getEntry()` - Get single entry by ID
- `updateEntry()` - Update entry content/source
- `deleteEntry()` - Delete entry
- `markAsReviewed()` - Increment review count, update last_reviewed_at
- `getEntriesToRevisit()` - Spaced repetition query (entries due for review)
- `getThisWeeksEntries()` - Entries created this week
- `getTags()` - List user's tags

### Spaced Repetition Algorithm

Formula: `next_review = created_at + (2 ^ review_count) days`

- After 1st review: 2 days
- After 2nd review: 4 days
- After 3rd review: 8 days
- etc.

---

## Setup Instructions

1. **Install dependencies**: `pnpm install`
2. **Set up Supabase**:
   - Create project at supabase.com
   - Run `supabase/migrations/001_initial_schema.sql` in SQL Editor
   - Copy `.env.example` to `.env` and add credentials
3. **Run the app**: `pnpm expo start`

---

## Design Decisions

1. **Quick Capture is primary**: Home screen immediately shows input, no
   navigation required
2. **Dark mode default**: Better for evening study sessions
3. **Source types**: course/book/work/other with emoji indicators
4. **Tags**: Comma-separated input, auto-created on first use
5. **OTP auth**: No passwords, just email verification codes
