# Plan: Feature 4 — Monthly report

## 1. Business Logic (`lib/ration-desk.ts`)

Keep `MonthlyReport` and `getMonthlyReport(month: string): MonthlyReport` signatures unchanged (`AGENTS.md` Section 10).

- Add `MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/` and `isValidMonth(month: string): boolean`.
- Implement `getMonthlyReport(month: string): MonthlyReport`:
  1. Validate `month` with `isValidMonth(month)`. If invalid, throw `new Error("Invalid month. Use YYYY-MM.")`.
  2. Initialize `byArea` with `0` for every area in `AREAS` and `stockUsed` with `0` for every item in `ITEMS`.
  3. Filter internal `distributions` where `d.date.startsWith(month + "-")`.
  4. Track served CNICs in a `Set<string>`, increment `byArea[family.area]`, and accumulate `stockUsed[item]` from `SMALL_PACKAGE` or `LARGE_PACKAGE` according to `d.package`.
  5. Compute `notServed` by filtering `families` where `f.status === "eligible"` and `!servedCnics.has(f.cnic)`, preserving registration order and mapping to `f.cnic`.
  6. Return `{ familiesServed: monthDistributions.length, byArea, stockUsed, notServed }`.

## 2. CSV Helper (`lib/csv.ts`)

Keep `lib/ration-desk.ts` free of UI/browser/CSV formatting concerns (`AGENTS.md` Section 10).

- Export `buildMonthlyReportCsv(month: string, report: MonthlyReport, families: readonly Family[]): string`.
- Format sections for:
  - Report header (`Month`, `Families Served`)
  - `Area,Families Served` (all 5 areas)
  - `Item,Quantity Used` (all 5 items)
  - `Not Served Eligible Families` (`Name,Masked CNIC,Area,Members`) — always using `maskCnic(cnic)` so no full CNIC appears in the CSV (`AGENTS.md` Section 8).

## 3. App State (`app/providers.tsx`) & Navigation (`components/Nav.tsx`)

- Expose `getMonthlyReport: (month: string) => MonthlyReport` on `DeskContextValue` in `app/providers.tsx`.
- Add `{ href: "/report", label: "Report" }` to `LINKS` in `components/Nav.tsx`.

## 4. UI (`app/report/page.tsx`, `components/ReportView.tsx`, `app/globals.css`)

- `app/report/page.tsx`: Page wrapper with heading and `<ReportView />`.
- `components/ReportView.tsx`:
  - `<input type="month" required />` defaulting to current `YYYY-MM`.
  - Calls `getMonthlyReport(month)` inside `try/catch`; shows an error alert if invalid.
  - Displays summary (`familiesServed`), By Area table (all 5 areas), Stock Used table (all 5 items with units), Not Served Eligible Families table (masked CNIC via `maskCnic`), and a **Download CSV** button that downloads `ration-report-${month}.csv`.

## 5. Tests (`tests/04-monthly-report.test.ts`)

- Test R22 (`familiesServed` counts only distributions in the requested month).
- Test R23 (`byArea` includes all 5 areas with `0` for unserved areas).
- Test R24 (`stockUsed` sums small/large packages for all 5 items, `0` when unused).
- Test R25 (`notServed` lists eligible unserved CNICs in registration order, excludes served & ineligible families).
- Test invalid month throws an `Error` (`""`, `"2026-13"`, `"2026-00"`, `"12-2026"`).
- Test R26 & Section 8 (`buildMonthlyReportCsv` includes report totals/areas/items and masks every CNIC — never outputs full CNIC).
