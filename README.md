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

## Build status — all phases complete

- **Phase 1 — Foundation:** project scaffold, Tailwind/shadcn setup, Supabase client (browser + server + middleware), full schema with RLS, email/password auth, protected dashboard shell.
- **Phase 2 — Core functionality:** inventory CRUD + image upload, sales recording with live profit preview, expense tracking, shared profit calculation.
- **Phase 3 — Reseller features:** Facebook Marketplace listing management (manual tracking, status updates), buyer CRM.
- **Phase 4 — Analytics:** 6-month revenue/profit chart, most-profitable products, unsold inventory report.
- **Phase 5 — Deployment:** Vercel-ready config, memory-conservative defaults below.

## Keeping free-tier memory/usage low

- Every list query (`inventory`, `customers`, `sales`, `listings`, `expenses`, `reports`) is capped with `.limit()` — no table is ever pulled in full. Raise the caps only if you add real pagination alongside them.
- `vercel.json` caps each function at 256 MB / 10s — plenty for this app's queries, and keeps you further from Vercel's free-tier function-execution ceiling.
- `next.config.mjs` narrows the generated image-size matrix so Next doesn't cache many unused image variants.
- Recharts (the heaviest client dependency) is dynamically imported only on `/reports`, not bundled into every page.
- Supabase free tier: the real limit to watch is **database size (500 MB)** and **storage (1 GB)**, not function memory. Compress product photos before upload if you're nearing the storage cap — the schema doesn't enforce a size limit itself.
- No cron jobs, realtime subscriptions, or background workers are used anywhere — everything is request-driven, so idle usage is ~zero.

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
