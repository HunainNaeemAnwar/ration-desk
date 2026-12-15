# Tasks: Feature 4 — Monthly report

1. [x] Write tests in `tests/04-monthly-report.test.ts` covering R22–R26, invalid month error, and CNIC masking in CSV.
2. [x] Implement `getMonthlyReport(month)` in `lib/ration-desk.ts` and `buildMonthlyReportCsv` in `lib/csv.ts`.
3. [x] Expose `getMonthlyReport` in `app/providers.tsx` and add `/report` link in `components/Nav.tsx`.
4. [x] Build `/report` UI (`app/report/page.tsx`, `components/ReportView.tsx`, `app/globals.css`) with `<input type="month" required />`, error alert, tables, masked CNICs, and CSV download.
Last. [x] Run `npm test` and `npm run build` and verify zero errors and zero skipped tests.
