# Tasks: Stock management and low-stock warnings

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R11–R12, R14–R15, Edge): Write failing tests for initial stock, `addStock` validation, low-stock thresholds, and state isolation | Files: `tests/02-stock.test.ts` | Done when: `npx vitest run tests/02-stock.test.ts` runs and fails as expected
- [x] 2 (R11–R12, R14–R15, Edge): Implement `addStock`, `getStock`, and `getLowStockItems` in `lib/ration-desk.ts` | Files: `lib/ration-desk.ts` | Done when: all tests in `tests/02-stock.test.ts` pass
- [x] 3: Expose `stock`, `lowStockItems`, and `addStock` in `DeskProvider` and add `/stock` link to `Nav` | Files: `app/providers.tsx`, `components/Nav.tsx` | Done when: app compiles and stock persists in `localStorage` across refresh
- [x] 4 (R11–R14): Build `/stock` UI (`StockForm`, `StockTable`, page, CSS) with units, low-stock warning, and package reference | Files: `components/StockForm.tsx`, `components/StockTable.tsx`, `app/stock/page.tsx`, `app/globals.css` | Done when: adding stock, validation errors, low-stock warning, and persistence work in browser
- [x] Last: run `npm test` and `npm run build`, set `specs/02-stock/spec.md` status to Done | Done when: both are green
- [x] C2-1 (R13): Update `StockTable` Ration Package Sizes table to show `Large (5–7 members)` and `Extra Large (8+ members)` (`30/15/6/6/6`) | Files: `components/StockTable.tsx` | Done when: `/stock` shows all 3 package sizes and `npm run build` passes
- [x] C2-2: Run `npm test` and `npm run build`, set `specs/02-stock/spec.md` status to Done | Done when: both are green
