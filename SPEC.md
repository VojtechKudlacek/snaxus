# Snaxus v2 — Full App Specification

## Overview

Tinder-style snack voting web app. Users swipe or tap to vote like/neutral/dislike on snacks. A public leaderboard shows aggregated results. Built for DNAnexus employees to vote on office snacks.

**Domain:** snaxus.vojtechkudlacek.cz
**Hosting:** Cloudflare Pages (free tier)

---

## Tech Stack

- **Runtime:** Node.js (v20+), pnpm (no npm/yarn)
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 + shadcn/ui (new-york style, neutral base)
- **Animation:** Framer Motion
- **State Management:** Jotai
- **Linting/Formatting:** Biome.js (recommended rules, semicolons always)
- **Testing:** Vitest + React Testing Library
- **Auth + Database:** Supabase (free tier) with Google OAuth
- **Hosting:** Cloudflare Pages

---

## Global Layout & Visual Design

The app is **dark-themed throughout**. Background is `bg-stone-900`. All content is centered in a `max-w-[430px]` column that simulates a phone screen on desktop.

There are **two views**: the card swiping view and the leaderboard view. They share a header bar overlaid at the top.

### Root structure

```
fixed inset-0 bg-stone-900 flex justify-center overflow-hidden
  └── relative w-full max-w-[430px] h-full
        ├── Header overlay (absolute, z-30)
        ├── Top gradient (absolute, z-20) — from-black/60 to-transparent, h-32
        └── AnimatePresence view container (absolute inset-0)
```

### Header

The header is **absolutely positioned** and floats over both views as an overlay — it is NOT in normal document flow. It sits at `top-0 left-6 right-6 h-16` with `z-30`.

- **Left slot:** `AuthButton` component
- **Right slot:** toggle button (leaderboard icon or cards icon depending on current view)
- No title or background — the header is transparent, readable via the top gradient underneath it

### Top gradient

A `pointer-events-none absolute` div covering the top `h-32` of the screen with `bg-gradient-to-b from-black/60 to-transparent z-20`. This ensures header icons are legible over any card image.

### View transitions

Use Framer Motion `AnimatePresence mode="wait"`:
- **Cards view:** fade in/out only (`opacity: 0→1`, duration 0.18s easeOut)
- **Leaderboard view:** fade + slide (`opacity: 0→1, y: 10→0` in, `y: 0→-10` out, duration 0.18s easeOut)

---

## Card Swiping View

### Full-bleed card layout

The card fills the **entire viewport** edge to edge — no padding, no border radius on the container, no aspect ratio constraint. The `CardStack` component uses `absolute inset-0`.

Inside CardStack, there are these layers (bottom to top, by z-index):

1. **Blurred background** — a blurred, darkened, scaled-up copy of the current snack image: `absolute inset-0 w-full h-full object-cover scale-125 blur-3xl brightness-50`. This fills the background behind the card.
2. **SwipeCard** — the actual draggable card (`absolute inset-0`), see below
3. **LoginPrompt** — tooltip shown when unauthenticated user tries to vote (`z-50`)
4. **Vote feedback label** — large label (LIKE/NOPE/MEH) that flashes before advancing, `z-30`
5. **Bottom gradient** — `pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/90 to-transparent z-10`
6. **Bottom overlay** — `absolute inset-x-0 bottom-10 z-20`, contains:
   - Snack title: `text-white text-2xl font-bold text-center drop-shadow-lg`
   - `ActionButtons` component

### SwipeCard component

The card itself fills its container (`absolute inset-0`), styled with `rounded-3xl overflow-hidden`. It contains:

- A full-bleed `<img>` with `object-cover` covering the entire card
- Three directional label overlays (LIKE / NOPE / MEH) that fade in as the user drags, styled as large outlined text:
  - **LIKE** (top-left area, -rotate-12): `text-8xl font-black text-green-500 border-[6px] border-green-500 rounded-xl px-5 py-2`, positioned `absolute left-8 top-[15vh]`
  - **NOPE** (top-right area, rotate-12): same size in `text-red-500 border-red-500`, positioned `absolute right-8 top-[15vh]`
  - **MEH** (top-center): same size in `text-gray-400 border-gray-400`, positioned `absolute top-[15vh]` centered

**Drag behavior:**
- Horizontal threshold: 100px (right = like, left = dislike)
- Vertical threshold: -80px upward (up = neutral)
- Below threshold: spring back to center (`stiffness: 300, damping: 20`)
- Above threshold: exit animation off-screen

**Exit animations:**
- Like: `{ x: 600, opacity: 0, rotate: 20 }`, duration 0.22s easeOut
- Dislike: `{ x: -600, opacity: 0, rotate: -20 }`, duration 0.22s easeOut
- Neutral: `{ y: -600, opacity: 0 }`, duration 0.22s easeOut

**Imperative handle:** SwipeCard exposes a `swipe(direction)` method via `useImperativeHandle` so ActionButtons can trigger the same exit animation programmatically.

**Key prop:** The `<SwipeCard>` element in CardStack MUST be keyed by `snack.id` (i.e. `key={topSnack.id}`). Without this, React reuses the same component instance and Framer Motion's internal animation state stays at the previous exit position when a new snack becomes the top card, causing the next card to never appear.

**Card fade-in:** Apply `animate-fade-in` class (0.2s opacity 0→1) to the card wrapper so each new card fades in smoothly.

### Vote feedback label

After a vote is triggered (either by swipe or button), show a large centered label before the card advances:

1. Show the vote label (`LIKE` / `NOPE` / `MEH`) with Framer Motion: `initial={{ opacity: 0, scale: 0.7 }}`, `animate={{ opacity: 1, scale: 1 }}`, duration 0.1s
2. Wait 350ms
3. Then call `submitVote()` and advance to the next card

The label uses the same styling as the drag overlays (color-matched border + text), centered via `absolute inset-0 flex items-center justify-center z-30`.

### Action buttons

Three circular buttons below the snack title, centered with `gap-8`:

| Button | Label | Size | Color |
|---|---|---|---|
| Dislike (✕) | `aria-label="Dislike"` | `w-18 h-18` | `border-red-400 text-red-400 hover:bg-red-400/20` |
| Neutral (—) | `aria-label="Meh"` | `w-14 h-14` | `border-gray-400 text-gray-300 hover:bg-gray-400/20` |
| Like (♥) | `aria-label="Like"` | `w-18 h-18` | `border-green-400 text-green-400 hover:bg-green-400/20` |

All buttons: `rounded-full bg-transparent border-2`, `active:scale-95 transition-transform`, `disabled:opacity-40`. They are disabled while animation is in progress.

### Loading state

`votesLoadingAtom` starts as `true`. While loading, CardStack renders a full-screen `animate-pulse` placeholder (`absolute inset-0 bg-muted`). This covers the window between page load and when existing votes are fetched from Supabase — preventing already-voted snacks from flashing on screen before being filtered out.

### Empty state

When all snacks have been voted on, show:

```
absolute inset-0 flex flex-col items-center justify-center gap-6
bg-neutral-900 text-center px-8
  🏆  (text-8xl, role="img" aria-label="trophy")
  "All done!"  (text-3xl font-black text-white tracking-tight)
  "You've rated every snack. Check the leaderboard to see what the office thinks."
    (text-white/60 text-lg max-w-xs)
  [divider: w-16 h-px bg-white/20]
  "New snacks coming soon"  (text-white/30 text-sm)
```

### Login prompt

When an unauthenticated user tries to swipe or tap a button, block the action and show a `LoginPrompt` tooltip for 2.5s (auto-dismiss). The prompt:

- Positioned `absolute top-2 left-0 right-0 flex justify-start px-2 z-50 pointer-events-none`
- A small dark tooltip: `bg-foreground text-background text-sm font-medium px-3 py-2 rounded-lg`, max-width 200px, text "Sign in to vote!"
- A CSS upward-pointing triangle arrow (`-top-2 left-3`) pointing toward the login icon in the top-left header
- Framer Motion fade + slide: `initial={{ opacity: 0, y: -8 }}`, `animate={{ opacity: 1, y: 0 }}`, duration 0.2s

---

## Leaderboard View

The leaderboard is **publicly visible** — no auth required.

### Layout

Scrollable column: `flex flex-col gap-3 px-4 pt-20 pb-8`. The `pt-20` clears the floating header overlay.

Only snacks that have **at least one vote** are shown (filter out snacks with 0 total votes).

### Sorting

Sorted by **like ratio** descending, then **neutral ratio** as tiebreaker:

```
b.likes/bTotal - a.likes/aTotal
  if equal → b.neutrals/bTotal - a.neutrals/aTotal
```

Snacks with zero total votes are sorted to the bottom.

### Each row

```
flex items-center gap-4 rounded-2xl bg-neutral-800 p-2
hover:bg-neutral-700 transition-colors
  ├── img: h-14 w-14 rounded-xl object-cover shrink-0
  └── flex-1 flex-col gap-1.5 min-w-0
        ├── title: truncate text-sm font-semibold text-white
        └── VoteBar component
```

### VoteBar

A single `h-7` bar divided into three colored segments (green / yellow / red), displayed as `flex overflow-hidden rounded-lg`. Each segment's width is set via inline `style={{ width: "X%" }}`.

- Green (`bg-green-500/70`): likes
- Yellow (`bg-yellow-500/70`): neutrals
- Red (`bg-red-500/70`): dislikes
- Text label inside segment (e.g. `"50% (10)"`) is only shown if the segment is at least 18% wide
- If no votes yet: a single `bg-neutral-700` bar with "No votes yet" text

### Loading skeleton

While leaderboard data is loading from Supabase, show 5 animated placeholder rows:
`flex items-center gap-4 rounded-2xl bg-neutral-800 p-2 animate-pulse` with a square thumbnail placeholder and two rectangular content placeholders.

### Reset votes button

Shown only when the user is **logged in AND has at least one local vote**:
```
mt-4 self-center rounded-lg bg-red-500/15 px-4 py-2 text-sm font-medium
text-red-400 hover:bg-red-500/25 transition-colors
```
Text: "Reset my votes". On click, show `window.confirm("Reset all your votes?")`. If confirmed, delete all the user's votes from Supabase (optimistic clear with rollback on error), then refetch leaderboard.

---

## Authentication

Google OAuth via Supabase Auth.

### Header buttons

- **Left (AuthButton):** When logged out: person icon SVG (`aria-label="Sign in with Google"`). When logged in: `w-8 h-8 rounded-full` avatar (Google profile photo, or initial letter if no photo) with `aria-label="Sign out"`.
- **Right:** Toggle between leaderboard icon (bar chart SVG) and cards icon (fanned stacked rectangles SVG). Both are `text-white/70 hover:text-white`.

### Auth behavior

- Clicking the login button calls `supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } })`
- Clicking the logout avatar shows `window.confirm("Sign out?")`, then calls `supabase.auth.signOut()`
- `useAuth` hook syncs Supabase session to `userAtom` via `onAuthStateChange`

### Vote restoration on page load (CRITICAL)

On every page load, after the session is restored:

1. Call `supabase.auth.getSession()` to get the current session
2. If a user is logged in, fetch all their votes: `supabase.from("votes").select("snack_id, vote_type").eq("user_id", user.id)`
3. Hydrate `votesAtom` with the fetched votes so already-voted snacks are excluded from the card stack
4. Set `votesLoadingAtom` to `false` only after the fetch completes (or immediately if no user)
5. Also subscribe to `onAuthStateChange` to handle sign-in/sign-out events — on sign-out, clear `votesAtom`

**Without this, users can re-vote on all snacks after every page refresh.**

### Voting restriction

Only these users can vote:
- Any email ending in `@dnanexus.com`
- `vkudlacek98@gmail.com` (test account)

Anyone can log in with Google, but non-whitelisted emails get a `not_allowed` error when trying to vote. This check is in `useVotes` before the Supabase call. (Note: this is client-side only — not enforced server-side.)

---

## Vote Submission

Implemented in `useVotes` hook:

1. Check user is logged in → error `not_logged_in` if not
2. Check email is whitelisted → error `not_allowed` if not
3. **Optimistic update:** immediately write to `votesAtom` so the UI advances
4. Call `supabase.from("votes").upsert({ user_id, snack_id, vote_type }, { onConflict: "user_id,snack_id" })`
5. On error: **rollback** by deleting the snack from `votesAtom`, set error `submit_failed`

---

## State Management (Jotai)

```
userAtom          — User | null (Supabase user)
votesAtom         — Record<snackId, VoteDirection> (local vote state)
votesLoadingAtom  — boolean (true until initial vote fetch completes)
unvotedSnacksAtom — derived: snacks filtered by votesAtom
leaderboardAtom   — derived: all snacks with vote counts from votesAtom, sorted
```

`VoteDirection` = `"like" | "dislike" | "neutral"`

---

## Snack Data

10 hardcoded snacks in `src/data/snacks.ts`. All use a single placeholder image until real images are provided.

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

Each snack has: `id: string`, `title: string`, `image: string`.

Placeholder image: `public/images/placeholder-snack.png` — a minimal valid PNG.

---

## Supabase Setup

### 1. Create Project

1. Go to supabase.com and create a new project
2. Note the project URL and anon key

### 2. Enable Google Auth

1. Supabase dashboard: Authentication → Providers → Google
2. Enable Google provider
3. Set up OAuth credentials in Google Cloud Console
4. Add redirect URLs:
   - `https://snaxus.vojtechkudlacek.cz/auth/callback`
   - `http://localhost:5173/auth/callback`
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

-- Users can update their own votes
-- REQUIRED for upsert: Supabase upsert internally runs both INSERT and UPDATE.
-- Without this policy, the conflict-resolution path returns a 403.
create policy "Users can update their own votes"
  on public.votes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can delete their own votes (for reset feature)
create policy "Users can delete their own votes"
  on public.votes for delete
  using (auth.uid() = user_id);

-- Aggregation view (available for future server-side use)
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

---

## Environment Variables

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Create `.env.local` for local development (gitignored). Set in Cloudflare Pages dashboard for production.

---

## Cloudflare Pages Deployment

- **Build command:** `pnpm build`
- **Build output directory:** `dist`
- **Root directory:** `/`
- **Node.js version:** 20
- Add environment variables in Settings → Environment variables

---

## Directory Structure

```
src/
  components/    # PascalCase .tsx files, each with colocated .test.tsx
  hooks/         # useXxx.ts custom hooks
  store/         # Jotai atoms (snackStore.ts)
  types/         # TypeScript type definitions
  data/          # snacks.ts and constants
  lib/           # supabase.ts client
  integration/   # integration tests
public/
  images/        # placeholder-snack.png
```

---

## CSS & Animations

Tailwind v4 via `@import "tailwindcss"` in `index.css`. No `tailwind.config.js` needed.

shadcn/ui CSS variables are defined in `index.css` using `@layer base` and `@theme inline` for Tailwind v4 compatibility.

Custom keyframes defined in `index.css`:

```css
@keyframes fade-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}
.animate-fade-in {
  animation: fade-in 0.2s ease-out forwards;
}

@keyframes skeleton-pulse {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.4; }
}
.animate-skeleton {
  animation: skeleton-pulse 1.5s ease-in-out infinite;
}
```

Global base styles: `-webkit-font-smoothing: antialiased`, `scroll-behavior: smooth`, `min-height: 100dvh`.

---

## Code Conventions

- Semicolons always
- Named exports, not default exports
- Function declarations for React components
- Tailwind for all styling; inline `style` objects only for dynamic Framer Motion values (x, y, opacity, width percentages)
- Every new component has a colocated `.test.tsx`
- No lodash, axios, or unnecessary utility libraries
- `@/` alias mapped to `src/`

---

## Implementation Task List

```
1.  Initialize pnpm project with Vite React TypeScript scaffold
2.  Install and configure Biome.js with recommended rules and semicolons always
3.  Install and configure Vitest with React Testing Library and jsdom
4.  Install and configure Tailwind CSS v4 with Vite plugin
5.  Install and configure shadcn/ui dependencies and CSS variables
6.  Install Framer Motion and Jotai
7.  Define Snack type and hardcoded list of 10 snacks with placeholder image
8.  Create Jotai store: userAtom, votesAtom, votesLoadingAtom, unvotedSnacksAtom, leaderboardAtom
9.  Create SwipeCard component with Framer Motion drag, thresholds, overlays, imperative ref handle, and fade-in animation
10. Create ActionButtons component with dislike/neutral/like buttons, transparent with colored borders
11. Create EmptyState component
12. Create CardStack component: full-bleed absolute layout, blurred background, bottom gradient, snack title, loading skeleton, login guard, vote feedback label, SwipeCard keyed by snack.id
13. Create LoginPrompt component with tooltip and upward arrow
14. Create Leaderboard component with sorted rows, VoteBar, skeleton loading state, and reset votes button
15. Set up Supabase client with environment variables
16. Implement useAuth hook: session restore, vote hydration on load, votesLoadingAtom, sign-in/sign-out
17. Create AuthButton component: person icon when logged out, avatar/initial when logged in
18. Implement useVotes hook: email whitelist validation, optimistic update, Supabase upsert, rollback on error, resetVotes
19. Implement useLeaderboard hook: fetch all votes from Supabase, aggregate client-side, fall back to local atom
20. Assemble App.tsx: fixed full-screen container, floating header overlay, top gradient, AnimatePresence view transitions
21. Add global CSS: font smoothing, smooth scroll, button transitions, custom keyframes
22. Write README with local setup, env vars, Supabase SQL migration, and deployment guide
23. Write integration tests for swipe flow, vote submission, leaderboard sorting, and login guard
```
