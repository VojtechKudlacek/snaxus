# Snaxus - Implementation Plan

## Context
Building a Tinder-like snack voting web app ("Snaxus") from scratch. Users swipe on snack cards to vote like/neutral/dislike, with a leaderboard view showing aggregated results. The project will be fully implemented by an AI agent running tasks sequentially via `run_project.sh`.

## What We're Creating (this session)

### 1. SPEC.md
Full app specification covering:
- Overview (Tinder-style snack voting)
- Tech stack (React/TS/Vite, Tailwind+shadcn/ui, Framer Motion, Jotai, Biome, Vitest, Supabase, Cloudflare Pages)
- Features: card swiping, action buttons, empty state, leaderboard (public), Google auth, reset votes button
- Auth policy: anyone can log in with Google, but only @dnanexus.com emails and vkudlacek98@gmail.com can vote. Others see leaderboard but get error when trying to vote.
- Snack data: 10 hardcoded snacks, single placeholder image, IDs like `milka_white_chocolate`
- Supabase schema SQL (votes table with RLS, vote_aggregates view)
- Supabase + Google OAuth setup instructions
- Cloudflare Pages deployment config
- Environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)

### 2. CLAUDE.md
Agent conventions:
- Reference to SPEC.md and claude-progress.txt
- Commands: `pnpm install`, `pnpm dev`, `pnpm build`, `pnpm biome check .`, `pnpm test run`
- Task completion checklist: build, lint, test, commit, log progress
- Conventional commit format: `<type>: <description>` (feat/fix/refactor/chore/test/docs/style)
- Code conventions: named exports, file naming, directory structure, `@/` import alias
- Minimal dependencies rule
- Biome.js: extends recommended, semicolons always

### 3. claude-tasks.txt (22 tasks)
```
Initialize pnpm project with Vite React TypeScript scaffold
Install and configure Biome.js extending recommended config with semicolons always
Install and configure Vitest with React Testing Library and jsdom
Install and configure Tailwind CSS v4 with Vite plugin
Install and configure shadcn/ui with required dependencies
Install Framer Motion and Jotai
Define snack data types and hardcoded list of 10 snacks with placeholder image
Create app layout shell with header and centered mobile-first container
Create swipe card component with Framer Motion drag gestures and animations
Create card stack view that renders top card from unvoted snack list using Jotai state
Create three action buttons that trigger programmatic swipe animations
Create empty state component shown when all snacks have been voted on
Create leaderboard view with sorted snack list, thumbnail, title, and colored vote bar
Add toggle between card stack view and leaderboard view via header button
Set up Supabase client library and environment variable configuration
Implement Google Auth login and logout with Supabase Auth and user state in Jotai
Implement login-required alert with arrow pointing to login icon when swiping while not logged in
Implement vote submission to Supabase with upsert and optimistic local state update
Implement vote aggregation fetch for leaderboard from Supabase
Add reset all votes button on leaderboard for logged-in users who have voted
Add global CSS polish, transitions, responsive max-width, and loading states
Write integration tests for card swiping, voting flow, and leaderboard sorting
```

### 4. claude-progress.txt
Empty file (populated as tasks complete).

### 5. run_project.sh update
Fix line 48: replace hardcoded `feat: $task` with instruction to choose appropriate conventional commit type.

### 6. Git init
Initialize git repository if not already done.

## Supabase Schema (included in SPEC.md)
```sql
create table public.votes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  snack_id text not null,
  vote_type text not null check (vote_type in ('like', 'neutral', 'dislike')),
  created_at timestamptz default now() not null,
  constraint unique_user_snack unique (user_id, snack_id)
);

-- Indexes
create index idx_votes_snack_id on public.votes(snack_id);
create index idx_votes_user_id on public.votes(user_id);

-- Enable RLS
alter table public.votes enable row level security;

-- Anyone can read votes (leaderboard is public)
create policy "Votes are publicly readable"
  on public.votes for select
  using (true);

-- Users can insert their own votes
create policy "Users can insert their own votes"
  on public.votes for insert
  with check (auth.uid() = user_id);

-- Users can delete their own votes (for reset feature)
create policy "Users can delete their own votes"
  on public.votes for delete
  using (auth.uid() = user_id);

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

## Directory Structure
```
src/
  components/    # PascalCase .tsx files
  hooks/         # useXxx.ts custom hooks
  store/         # Jotai atoms
  types/         # TypeScript types
  data/          # snacks.ts and constants
  lib/           # supabase.ts client
public/
  images/        # placeholder-snack.png
```

## The 10 Snacks
1. milka_white_chocolate — Milka White Chocolate
2. haribo_goldbears — Haribo Goldbears
3. pringles_original — Pringles Original
4. oreo_classic — Oreo Classic
5. snickers_bar — Snickers Bar
6. lays_salted — Lay's Salted
7. kitkat_original — KitKat Original
8. doritos_nacho_cheese — Doritos Nacho Cheese
9. twix_caramel — Twix Caramel
10. skittles_original — Skittles Original

## Auth Policy
- Anyone can log in with Google OAuth
- Only these users can vote:
  - Any `@dnanexus.com` email
  - `vkudlacek98@gmail.com` (test account)
- Non-whitelisted users can view the leaderboard but get an error when trying to vote
- Leaderboard is fully public (no auth required to view)

## Verification
After running all tasks via `run_project.sh`:
- `pnpm build` succeeds
- `pnpm biome check .` passes
- `pnpm vitest run` passes
- Git log shows 22 conventional commits
- Dev server runs and shows card swiping UI
