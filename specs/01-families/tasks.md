# Tasks: Family registration and eligibility

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (Setup): Install dependencies (`npm install`) | Files: `package-lock.json` | Done when: `npx vitest run tests/setup.test.ts` passes
- [x] 2 (R1–R10, Edge): Write failing tests for family registration, eligibility boundaries, masking, and edge cases | Files: `tests/01-families.test.ts` | Done when: `npx vitest run tests/01-families.test.ts` runs and fails as expected
- [x] 3 (R9): Implement `maskCnic` | Files: `lib/ration-desk.ts` | Done when: masking test in `tests/01-families.test.ts` passes
- [x] 4 (R1–R8, R10, Edge): Implement `createRationDesk` family methods (`registerFamily`, `getFamily`, `getData`) with strict validation, integer eligibility check, and safe `saved` loading | Files: `lib/ration-desk.ts` | Done when: all tests in `tests/01-families.test.ts` pass
- [x] 5: Build `localStorage` persistence and `DeskProvider` | Files: `lib/storage.ts`, `app/providers.tsx`, `app/layout.tsx`, `components/Nav.tsx` | Done when: app compiles and persists desk state across refresh
- [x] 6 (R1–R10): Build modular `/families` UI (`FamilyForm`, `FamilyTable`, page, CSS) | Files: `components/FamilyForm.tsx`, `components/FamilyTable.tsx`, `app/families/page.tsx`, `app/globals.css` | Done when: valid/invalid registration, status badge, and masked CNIC display work in browser
- [x] Last: run `npm test` and `npm run build`, set `specs/01-families/spec.md` status to Done | Done when: both are green

### Change 1: Minimum income 10,000 + disabled earner exception
- [x] C1-1: Update `tests/01-families.test.ts` (update old `< 10,000` income test to pass `hasDisabledEarner: true`, and add R6-b & R6-c tests) | Done when: new tests fail before code change
- [x] C1-2: Add `hasDisabledEarner?: boolean` to `FamilyInput` & `Family` in `lib/ration-desk.ts`, enforce `income >= 10000 || hasDisabledEarner`, and document in `AGENTS.md` Section 10 | Done when: all `tests/01-families.test.ts` pass
- [x] C1-3: Add disabled earner checkbox to `components/FamilyForm.tsx` and indicator in `components/FamilyTable.tsx` | Done when: UI works cleanly
- [x] C1-4: Run `npm test` and `npm run build`, set `specs/01-families/spec.md` status to Done | Done when: all 5 test suites pass and build succeeds
