# Snaxus - Snack Voting App Specification

## Overview

Tinder-style snack voting web app. Users swipe or tap to vote like/neutral/dislike on snacks. A public leaderboard shows aggregated results. Built for DNAnexus employees to vote on office snacks.

**Domain:** snaxus.vojtechkudlacek.cz
**Hosting:** Cloudflare Pages (free tier)

## Tech Stack

- **Runtime:** Node.js (v20+), pnpm (no npm/yarn)
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **Animation:** Framer Motion
- **State Management:** Jotai
- **Linting/Formatting:** Biome.js
- **Testing:** Vitest + React Testing Library
- **Auth + Database:** Supabase (free tier) with Google OAuth
- **Hosting:** Cloudflare Pages

## Features

### Card Swiping

- Drag right = like (green), left = dislike (red), up = neutral (gray)
- Threshold-based: must drag past threshold to register vote
- Spring animation back to center if below threshold
- Exit animation in swipe direction if above threshold
- Only top card is interactive; next card visible behind it
- Card shows snack image and title

### Action Buttons

- Three buttons below the card stack:
  - Left: red **X** icon (dislike)
  - Center: gray **ghost question mark** icon (neutral)
  - Right: green **heart** icon (like)
- Clicking a button triggers the same exit animation as swiping
- Disabled while animation is in progress

### Empty State

- Shown when user has voted on every snack
- Message: "You've voted on everything! Check back later for new snacks."
- Friendly illustration or icon

### Leaderboard

- Public: visible to everyone, no auth required
- Toggle via **stats icon** button (top right of header)
- Sorted by like ratio descending, then neutral ratio descending as tiebreaker
  - Example: 10/6/4 (like/neutral/dislike) ranks above 8/8/4, which ranks above 8/6/6
- Each row:
  - Small thumbnail of snack image (left)
  - Row 1: Snack title
  - Row 2: Colored vote bar - three segments forming one continuous line:
    - Green segment: "X% (N)" for likes
    - Gray segment: "X% (N)" for neutrals
    - Red segment: "X% (N)" for dislikes
- When on leaderboard, top-right button changes to **cards icon** to switch back
- **Reset votes button:** Shown on leaderboard for logged-in users who have cast at least one vote. Clicking it deletes all of that user's votes so they can vote again on everything.

### Authentication

- Google OAuth via Supabase Auth
- **Login icon** (top left of header) opens Google sign-in
- After login, icon changes to **logout icon** (click to sign out)
- **Voting restriction:** Only the following can vote:
  - Any email with `@dnanexus.com` domain
  - `vkudlacek98@gmail.com` (test account)
- Anyone can log in with Google, but non-whitelisted emails see an error when trying to vote
- **Not logged in:** Swiping/tapping vote buttons shows an alert saying "You need to log in to vote" with an arrow pointing to the login icon. The swipe animation does not complete.

### Responsive Layout

- Mobile-first design
- On desktop: content centered with max-width (~430px), simulating a phone screen
- Visually pleasing with smooth animations throughout

## Snack Data

10 hardcoded snacks. All use a single placeholder image until real images are provided.

Defined in `src/data/snacks.ts`:

| ID | Title |
|---|---|
| milka_white_chocolate | Milka White Chocolate |
| haribo_goldbears | Haribo Goldbears |
| pringles_original | Pringles Original |
| oreo_classic | Oreo Classic |
| snickers_bar | Snickers Bar |
| lays_salted | Lay's Salted |
| kitkat_original | KitKat Original |
| doritos_nacho_cheese | Doritos Nacho Cheese |
| twix_caramel | Twix Caramel |
| skittles_original | Skittles Original |

Each snack has: `id` (string), `title` (string), `image` (string path).

## Supabase Setup

### 1. Create Project
1. Go to supabase.com and create a new project
2. Note the project URL and anon key

### 2. Enable Google Auth
1. In Supabase dashboard: Authentication → Providers → Google
2. Enable Google provider
3. Set up OAuth credentials in Google Cloud Console
4. Add redirect URL: `https://snaxus.vojtechkudlacek.cz/auth/callback` and `http://localhost:5173/auth/callback` for dev
5. Copy Client ID and Client Secret to Supabase

### 3. Run Database Migration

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

-- Users can update their own votes (required for upsert)
create policy "Users can update their own votes"
  on public.votes for update
  using (auth.uid() = user_id)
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

## Environment Variables

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Create `.env.local` for local development (gitignored).
Set these in Cloudflare Pages dashboard for production.

## Cloudflare Pages Deployment

- **Build command:** `pnpm build`
- **Build output directory:** `dist`
- **Root directory:** `/`
- **Node.js version:** 20
- Add environment variables in Cloudflare Pages → Settings → Environment variables

## Directory Structure

```
src/
  components/    # PascalCase .tsx files with colocated .test.tsx
  hooks/         # useXxx.ts custom hooks
  store/         # Jotai atoms
  types/         # TypeScript type definitions
  data/          # snacks.ts and constants
  lib/           # supabase.ts client, auth helpers
public/
  images/        # placeholder-snack.png (single placeholder for all snacks)
```
