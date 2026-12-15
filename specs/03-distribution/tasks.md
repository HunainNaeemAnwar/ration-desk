# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R13, R16–R21, Date): Write failing tests for distribution rules, atomic stock check, slip numbering, date validation, and persistence | Files: `tests/03-distribution.test.ts` | Done when: `npx vitest run tests/03-distribution.test.ts` runs and fails as expected
- [x] 2 (R13, R16–R21, Date): Implement `distribute`, internal `DistributionRecord` state, and saved-state parsing in `lib/ration-desk.ts` | Files: `lib/ration-desk.ts` | Done when: all tests in `tests/03-distribution.test.ts` pass
- [x] 3: Expose `distribute` and `distributions` in `DeskProvider` and add `/distribute` link to `Nav` | Files: `app/providers.tsx`, `components/Nav.tsx` | Done when: app compiles and distribution state persists in `localStorage`
- [x] 4 (R13, R16–R21): Build `/distribute` UI (`DistributeForm`, `DistributionTable`, page, CSS) with `<input type="date" required />` and `maskCnic()` | Files: `components/DistributeForm.tsx`, `components/DistributionTable.tsx`, `app/distribute/page.tsx`, `app/globals.css` | Done when: distributing ration, refusal errors, slip display, and persistence work in browser
- [x] Last: run `npm test` and `npm run build`, set `specs/03-distribution/spec.md` status to Done | Done when: both are green
- [x] C2-1 (R13-c): Add failing Vitest tests in `tests/03-distribution.test.ts` for Extra Large package (`8+` members) and `7`-member Large boundary + insufficient Extra Large stock | Files: `tests/03-distribution.test.ts` | Done when: `npx vitest run tests/03-distribution.test.ts` fails on the new Extra Large test
- [x] C2-2 (R13): Add `EXTRA_LARGE_PACKAGE` and update `getPackageForMembers` in `lib/ration-desk.ts` | Files: `lib/ration-desk.ts` | Done when: all tests in `tests/03-distribution.test.ts` pass
- [x] C2-3: Update `DistributionTable.tsx` package label to support `"Extra Large"` | Files: `components/DistributionTable.tsx` | Done when: `/distribute` displays `"Extra Large"` for `flour >= 30`
- [x] C2-4: Run `npm test` and `npm run build`, set `specs/03-distribution/spec.md` status to Done | Done when: both are green
