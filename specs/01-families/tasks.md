# Tasks: Family registration and eligibility

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (Setup): Install dependencies (`npm install`) | Files: `package-lock.json` | Done when: `npx vitest run tests/setup.test.ts` passes
- [ ] 2 (R1–R10, Edge): Write failing tests for family registration, eligibility boundaries, masking, and edge cases | Files: `tests/01-families.test.ts` | Done when: `npx vitest run tests/01-families.test.ts` runs and fails as expected
- [ ] 3 (R9): Implement `maskCnic` | Files: `lib/ration-desk.ts` | Done when: masking test in `tests/01-families.test.ts` passes
- [ ] 4 (R1–R8, R10, Edge): Implement `createRationDesk` family methods (`registerFamily`, `getFamily`, `getData`) with strict validation, integer eligibility check, and safe `saved` loading | Files: `lib/ration-desk.ts` | Done when: all tests in `tests/01-families.test.ts` pass
- [ ] 5: Build `localStorage` persistence and `DeskProvider` | Files: `lib/storage.ts`, `app/providers.tsx`, `app/layout.tsx`, `components/Nav.tsx` | Done when: app compiles and persists desk state across refresh
- [ ] 6 (R1–R10): Build modular `/families` UI (`FamilyForm`, `FamilyTable`, page, CSS) | Files: `components/FamilyForm.tsx`, `components/FamilyTable.tsx`, `app/families/page.tsx`, `app/globals.css` | Done when: valid/invalid registration, status badge, and masked CNIC display work in browser
- [ ] Last: run `npm test` and `npm run build`, set `specs/01-families/spec.md` status to Done | Done when: both are green
