# CLAUDE.md - Agent Conventions for Snaxus

## Project Reference

- Read **SPEC.md** for full app specification, features, schema, and setup instructions
- Read **phase2.txt** for every post-automation fix, its root cause, and known upcoming issues

## Commands

- Install deps: `pnpm install`
- Dev server: `pnpm dev`
- Build: `pnpm build`
- Lint check: `pnpm biome check .`
- Lint fix: `pnpm biome check --write .`
- Test: `pnpm vitest run`
- Type check: `pnpm tsc --noEmit`

## Task Completion Checklist

Every task MUST complete ALL of these steps before finishing:

1. **Build:** `pnpm build` passes with no errors
2. **Lint:** `pnpm biome check .` passes (fix with `--write` if needed)
3. **Test:** `pnpm vitest run` passes with no failures
4. **Commit:** Use conventional commit format `<type>: <what was done>`
   - Types: `feat`, `fix`, `refactor`, `chore`, `test`, `docs`, `style`
   - Example: `feat: add swipe card component with drag gestures`
5. **Phase2:** After EVERY task, append an entry to `phase2.txt` documenting:
   - What was changed and in which files
   - The symptom that prompted the change
   - The root cause
   - What should have been specified upfront to avoid it
   Also update the "UPCOMING ISSUES" section: remove items now resolved, add any new ones discovered.

## Biome.js Configuration

- Extends `recommended` preset
- Semicolons: **always** (must be enforced)
- Biome config file: `biome.json`

## Code Conventions

- Always use **semicolons** at the end of statements
- Use **named exports**, not default exports
- Use **function declarations** for React components
- Tailwind for all styling; no inline style objects unless needed for dynamic Framer Motion values
- Every new component should have a basic test file
- Minimize external dependencies — use native fetch, Array methods, etc.
- Do NOT install lodash, axios, or similar utility libraries

## File Naming

- Components: **PascalCase** (e.g., `CardStack.tsx`)
- Non-components: **camelCase** (e.g., `snacks.ts`, `useVotes.ts`)
- Test files: colocated as `ComponentName.test.tsx`

## Directory Structure

```
src/
  components/    # React components
  hooks/         # Custom hooks
  store/         # Jotai atoms
  types/         # TypeScript types
  data/          # Snack data and constants
  lib/           # Supabase client, auth helpers
public/
  images/        # Static images
```

## Import Alias

Use `@/` alias mapped to `src/` for all imports:
```ts
import { snacks } from "@/data/snacks";
```
