# CLAUDE.md - Agent Conventions for Snaxus

## Project Reference

- Read **SPEC.md** for full app specification, features, schema, and setup instructions

## Commands

- Install deps: `pnpm install`
- Dev server: `pnpm dev`
- Build: `pnpm build`
- Lint check: `pnpm biome check .`
- Lint fix: `pnpm biome check --write .`
- Test: `pnpm vitest run`
- Type check: `pnpm tsc --noEmit`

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

## Import Alias

Use `@/` alias mapped to `src/` for all imports:
```ts
import { snacks } from "@/data/snacks";
```
