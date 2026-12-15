# AGENTS.md

## 1. About the Project

- Welfare desk app for monthly ration distribution in Karachi: Families, Stock, Distribution day, and Monthly report.
- Requirements live in `CLIENT-BRIEF.md`; feature specs live in `specs/`.

## 2. Tech and Folders

- Stack: Next.js (App Router), React, TypeScript, Vitest, plain CSS.
- `app/`: UI pages and providers.
- `lib/`: Business rules (`lib/ration-desk.ts`) and pure helpers.
- `tests/`: Vitest test suites (`tests/setup.test.ts` + feature tests).
- `specs/`: Per-feature `spec.md`, `plan.md`, and `tasks.md` (see `specs/README.md`).

## 3. Commands

| Task              | Command                                    |
| ----------------- | ------------------------------------------ |
| Install           | `npm install`                              |
| Dev server        | `npm run dev` (http://localhost:3000)      |
| Run all tests     | `npm test`                                 |
| Run one test file | `npx vitest run tests/01-families.test.ts` |
| Production build  | `npm run build`                            |

## 4. Workflow

- Order per feature: `branch` → `spec.md` → `plan.md` → `tasks.md` → `tests` → `code` → `PR`.
- Never write feature code before its `spec.md`, `plan.md`, and `tasks.md` are committed.
- Work on one task at a time and stop after each task for review.

## 5. Code Rules

- Keep business rules in `lib/` only; keep functions small with simple names.
- Never install a package or delete a file without asking first.

## 6. Testing Rules

- Every rule in a spec must have a Vitest test.
- Never delete or skip a test to make the suite pass.

## 7. Git Rules

- The user controls all git commands; never commit, branch, or push on your own.
- `main` must always work; guide the user to create one branch per feature and open a PR to `main`.

## 8. Safety and Data

- Use made-up data only; never use real names, CNICs, or phone numbers.
- Never display a full CNIC on screen or in CSV exports.
- Never commit secrets, `.env` values, or credit card details.

## 9. Task Done Checklist

- `npm test` passes with zero skipped tests.
- `npm run build` succeeds with zero errors.
- Current feature's `tasks.md` items are checked off.

## 10. Contract (`lib/ration-desk.ts`)

- Keep all exported names, inputs, and outputs unchanged; build internals only:
  `AREAS`, `ITEMS`, `Area`, `Item`, `Status`, `FamilyInput`, `Family`, `Fail`, `Result`, `MonthlyReport`, `DeskData`, `RationDesk`, `maskCnic`, `createRationDesk`.
- No React, `localStorage`, or database code in `lib/ration-desk.ts`.
- Add any new change-card input to `lib/ration-desk.ts` and this list:
  - `FamilyInput.hasDisabledEarner?: boolean` (Change 1: exempts family from minimum Rs 10,000 monthly income requirement)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
