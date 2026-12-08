# Blueprint Academy

A mobile-first personal engineering learning experience. The current branch contains an early UI prototype plus Supabase account/profile integration; academic progression and grading are not yet server-implemented.

## Run locally

```sh
npm install
cp .env.example .env.local
# Add the Supabase project URL and publishable (anon) key
npm run dev
```

Create a Supabase project and configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` or your hosting provider's environment settings. The publishable/anon key is designed for browser use; never use a `service_role` or secret key in frontend code.

Apply SQL in order from the Supabase SQL editor:

1. `supabase/schema.sql`
2. `supabase/phase-2.sql`
3. `supabase/phase-3-auth.sql`

The account screen uses Supabase email/password auth. Email confirmation behavior depends on your Supabase Auth settings. New users complete profile details in onboarding; those details are stored in `student_profiles` under RLS. Without environment values, the application runs in local demo mode.

## Build

```sh
npm run build
```

Build execution has not been run from this GitHub editing environment. This project still needs installation, build verification, migrations applied, and deployment configuration.
