# Snaxus

A Tinder-style snack voting app. Swipe or tap to vote like / neutral / dislike on office snacks, then check the public leaderboard to see what everyone thinks.

Built for DNAnexus employees to vote on office snacks.

## What it does

- **Swipe cards** — drag right to like, left to dislike, up for neutral
- **Action buttons** — tap the heart / X / ghost buttons instead of swiping
- **Leaderboard** — public view sorted by like ratio; shows a color-coded vote bar per snack
- **Google login** — only `@dnanexus.com` emails (and one test account) can vote
- **Reset votes** — logged-in users can wipe their votes and start over

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 + shadcn/ui
- Framer Motion (swipe animations)
- Jotai (state management)
- Supabase (auth + database)
- Biome.js (linting/formatting)
- Vitest + React Testing Library

## Prerequisites

- Node.js v20+
- pnpm (`npm install -g pnpm`)
- A Supabase project (see setup below)

## Local setup

### 1. Clone and install

```bash
git clone <repo-url>
cd snackies
pnpm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Both values are found in your Supabase project under **Settings → API**.

### 3. Set up Supabase

#### Enable Google OAuth

1. Supabase dashboard → **Authentication → Providers → Google**
2. Enable the Google provider
3. Set up OAuth credentials in [Google Cloud Console](https://console.cloud.google.com)
4. Add these redirect URLs:
   - `http://localhost:5173/auth/callback` (local dev)
   - `https://your-domain.com/auth/callback` (production)
5. Paste the Client ID and Client Secret into Supabase

#### Run the database migration

Run this SQL in the Supabase SQL editor:

```sql
-- votes table
create table public.votes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  snack_id text not null,
  vote_type text not null check (vote_type in ('like', 'neutral', 'dislike')),
  created_at timestamptz default now() not null,
  constraint unique_user_snack unique (user_id, snack_id)
);

create index idx_votes_snack_id on public.votes(snack_id);
create index idx_votes_user_id on public.votes(user_id);

alter table public.votes enable row level security;

create policy "Votes are publicly readable"
  on public.votes for select using (true);

create policy "Users can insert their own votes"
  on public.votes for insert with check (auth.uid() = user_id);

create policy "Users can update their own votes"
  on public.votes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own votes"
  on public.votes for delete using (auth.uid() = user_id);

-- Aggregation view for leaderboard
create or replace view public.vote_aggregates as
select
  snack_id,
  count(*) filter (where vote_type = 'like') as likes,
  count(*) filter (where vote_type = 'neutral') as neutrals,
  count(*) filter (where vote_type = 'dislike') as dislikes,
  count(*) as total
from public.votes
group by snack_id;
```

### 4. Run the dev server

```bash
pnpm dev
```

App runs at `http://localhost:5173`.

## Available commands

| Command | Description |
|---|---|
| `pnpm dev` | Start dev server |
| `pnpm build` | Production build |
| `pnpm preview` | Preview production build |
| `pnpm vitest run` | Run tests |
| `pnpm biome check .` | Lint check |
| `pnpm biome check --write .` | Lint and auto-fix |
| `pnpm tsc --noEmit` | Type check |

## Deployment

Hosted on **Cloudflare Pages**:

- **Build command:** `pnpm build`
- **Output directory:** `dist`
- **Node.js version:** 20
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Cloudflare Pages → **Settings → Environment variables**
