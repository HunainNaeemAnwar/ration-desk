# Feature 4: Monthly report

- **Requirements:** R22–R26 (`CLIENT-BRIEF.md`)
- **Contract:** `MonthlyReport`, `getMonthlyReport(month)` in `lib/ration-desk.ts`
- **Status:** Draft

## Goal

Give the welfare desk a monthly summary of how many families received ration, how many were served per area, how much stock of each item was used, which eligible families were not served in that month, and a CSV download of the report.

## Rules & Requirements

- **R22 (Families served):** `getMonthlyReport(month)` returns `familiesServed`, the count of distributions recorded in `month` (`YYYY-MM`).
- **R23 (By area):** `byArea` includes every area in `AREAS`, each with the count of families served in that area during `month`, and `0` if none were served there.
- **R24 (Stock used):** `stockUsed` includes every item in `ITEMS`, each with the total quantity distributed during `month`, and `0` if none was used.
- **R25 (Not served eligible families):** `notServed` lists the CNICs of `eligible` families that did not receive ration in `month`, in the order they were registered. `ineligible` families are excluded.
- **R26 (CSV download):** Users can download the monthly report as a CSV file (`ration-report-YYYY-MM.csv`).
- **Security (CNIC masking):** Never display a full CNIC on `/report` or in CSV exports (`AGENTS.md` Section 8). UI and CSV export must mask every CNIC using `maskCnic()`.
- **Month validation:**
  - `month` must match `YYYY-MM` with month `01`–`12` (`^\d{4}-(0[1-9]|1[0-2])$`).
  - If `month` is invalid, `getMonthlyReport(month)` throws an `Error` (`"Invalid month. Use YYYY-MM."`), and the `/report` UI catches and displays an error message.
  - `/report` uses `<input type="month" required />` defaulting to the current month (`YYYY-MM`).

## Out of Scope

- Deleting or editing families
- SMS or WhatsApp notifications
- Printing
