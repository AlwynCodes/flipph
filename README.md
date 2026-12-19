# FlipPH

Reseller management platform for Filipino Facebook Marketplace sellers — inventory, listings, buyers, sales, expenses, and profit tracking in one dashboard.

## Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · shadcn-style components · Supabase (Postgres, Auth, Storage, RLS)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a free project at [supabase.com](https://supabase.com).
3. In the Supabase SQL editor, run the contents of `supabase/schema.sql`. This creates every table, enum, index, RLS policy, and the `product-images` storage bucket.
4. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and anon key (Project Settings → API).
5. Run the dev server:
   ```bash
   npm run dev
   ```
6. Visit `http://localhost:3000` — you'll land on `/login`. Sign up to create an account (a `profiles` row is created automatically via a database trigger).
7. Optional but recommended — generate accurate TypeScript types from your live schema (replaces the placeholder in `lib/types/database.ts`):
   ```bash
   npx supabase gen types typescript --project-id <your-project-ref> > lib/types/database.ts
   ```

## Deployment

**Recommended: Vercel free tier.** Push this repo to GitHub, import it in Vercel, add the two `NEXT_PUBLIC_*` env vars in the project settings, and deploy — no config needed.

**Cloudflare Pages** also works for a free-tier deploy, but requires the `@cloudflare/next-on-pages` adapter and extra care around middleware and server actions. Only choose this path if you specifically need to stay on Cloudflare.

## Build status

- **Phase 1 — Foundation (done):** project scaffold, Tailwind/shadcn setup, Supabase client (browser + server + middleware), full schema with RLS, email/password auth, protected dashboard shell with real (currently empty) stats.
- **Phase 2 — Core functionality:** inventory CRUD + image upload, sales recording, expense tracking, profit calculation. *(next)*
- **Phase 3 — Reseller features:** Facebook listing management, buyer CRM, reservations.
- **Phase 4 — Analytics:** charts and reports.
- **Phase 5 — Deployment:** production env verification, mobile QA.

## Project structure

```
app/
  (auth)/login, (auth)/signup       — public auth pages
  (dashboard)/...                   — protected routes, behind layout.tsx auth check
lib/supabase/                       — browser / server / middleware clients
supabase/schema.sql                 — full DB schema + RLS policies
components/ui/                      — shadcn-style primitives
components/dashboard/               — sidebar, stat cards
```
