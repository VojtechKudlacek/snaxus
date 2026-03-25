# Learnings — What Would Have Prevented Phase 2

Analysis of the 9 post-automation fixes and their root causes.

---

## Root Causes of the Entire Second Phase

The 9 fixes fall into three distinct categories. Fixing the root cause in each would have eliminated the whole second phase.

---

### 1. Visual design was described in words, not behavior (Fixes 6, 7, 8, 9)

Four of the nine fixes — the most labor-intensive ones — all cascade from one ambiguity: the card layout was described as "mobile-first" and "visually pleasing" but never specified as full-bleed.

The initial prompt said: *"very visually pleasing with nice animations and easy to use."*

The AI correctly interpreted that as a centered card with aspect ratio and padding — a perfectly reasonable default for a card UI. Once you corrected to full-bleed, the header, buttons, gradients, button transparency, and button sizes all had to be redone.

**What would have prevented it:** A single sentence in SPEC.md:
> "The card fills the entire viewport edge-to-edge with no padding or aspect ratio constraint. The header and action buttons float as overlays above the image, separated from it by top/bottom gradients fading from black to transparent."

A rough wireframe (even ASCII art) in the spec would have been even better. Any visual design that's non-obvious — especially one that breaks standard "card in a box" assumptions — needs to be made explicit.

---

### 2. Data lifecycle on page load was never specified (Fixes 3, 4)

The spec described writing votes to Supabase on swipe. It never described reading them back. The AI implemented exactly what was spec'd — votes are saved — but didn't infer that they also need to be loaded on session restore to prevent re-voting after refresh.

Fix 4 (flash) is a direct consequence: once you add a loading fetch, you also need a loading state to cover the window before it resolves.

**What would have prevented it:** One requirement under Authentication or Voting:
> "On page load, after session is restored, fetch the user's existing votes from Supabase and hydrate local state. Show a loading skeleton during this fetch to prevent already-voted snacks from flashing on screen."

This is a standard pattern in any app with server-persisted local state, but it has to be stated explicitly in an AI-generated spec because the AI won't infer "persist = also restore."

---

### 3. A Supabase technical detail was missing from the SQL (Fix 1)

The spec included the full SQL migration but omitted the UPDATE policy. Supabase's `upsert` operation internally executes both INSERT and UPDATE — without the UPDATE policy the conflict-resolution path returns a 403 at runtime, which only surfaces when you actually try to vote.

**What would have prevented it:** A note in the SQL schema:
> "upsert requires both INSERT and UPDATE RLS policies. Without UPDATE, the conflict path is blocked."

Or simply including the policy in the migration SQL from the start (it's now in SPEC.md after the fix).

---

### Minor items

- **Fix 2 (key prop):** This is a React/Framer Motion implementation pitfall rather than a spec gap. The agent should have known that animated components driven by changing data need keys. Not really specifiable upfront — it's an agent quality issue.
- **Fix 5 (README):** Simply wasn't in the task list. Should have been added as a `docs` task.

---

## Summary

| Root cause | Fixes prevented |
|---|---|
| Full-bleed layout never stated explicitly | 6, 7, 8, 9 |
| Vote restore on session load never specified | 3, 4 |
| Supabase upsert UPDATE policy omitted from SQL | 1 |
| README not in task list | 5 |
| Agent implementation error (key prop) | 2 |

The biggest leverage is in **visual design**: whenever the intended layout deviates from a "normal" stacked UI, it needs to be spelled out with explicit spatial language or a mockup — not left to aesthetic interpretation.
