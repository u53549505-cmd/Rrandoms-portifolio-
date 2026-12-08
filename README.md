# Blueprint Academy

A mobile-first personal virtual engineering school.

## Phase 1

- React + TypeScript + Vite foundation
- Tailwind CSS blueprint design system
- Supabase authentication-ready client
- Student onboarding and local profile persistence
- Structured academic stage/course/topic data model
- PostgreSQL schema and row-level security policies
- Locked Stage/Level journey preview

## Local development

```bash
npm install
npm run dev
```

## Supabase setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env` and fill in the project URL and anon key.
3. Apply `supabase/schema.sql` in the Supabase SQL editor.

Never place the Supabase service-role key in frontend code.
