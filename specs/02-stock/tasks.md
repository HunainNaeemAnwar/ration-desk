# Tasks: Stock management and low-stock warnings

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R11–R12, R14–R15, Edge): Write failing tests for initial stock, `addStock` validation, low-stock thresholds, and state isolation | Files: `tests/02-stock.test.ts` | Done when: `npx vitest run tests/02-stock.test.ts` runs and fails as expected
- [ ] 2 (R11–R12, R14–R15, Edge): Implement `addStock`, `getStock`, and `getLowStockItems` in `lib/ration-desk.ts` | Files: `lib/ration-desk.ts` | Done when: all tests in `tests/02-stock.test.ts` pass
- [ ] 3: Expose `stock`, `lowStockItems`, and `addStock` in `DeskProvider` and add `/stock` link to `Nav` | Files: `app/providers.tsx`, `components/Nav.tsx` | Done when: app compiles and stock persists in `localStorage` across refresh
- [ ] 4 (R11–R14): Build `/stock` UI (`StockForm`, `StockTable`, page, CSS) with units, low-stock warning, and package reference | Files: `components/StockForm.tsx`, `components/StockTable.tsx`, `app/stock/page.tsx`, `app/globals.css` | Done when: adding stock, validation errors, low-stock warning, and persistence work in browser
- [ ] Last: run `npm test` and `npm run build`, set `specs/02-stock/spec.md` status to Done | Done when: both are green
