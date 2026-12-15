# Spec: Distribution day

- Feature: 03 Distribution
- Status: In Progress

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
On distribution day, volunteers at the Karachi welfare desk need to verify a family by CNIC, check eligibility, confirm they have not already received ration this month, verify enough stock is available, deduct the right package for the family size, and issue a unique slip number without mistakes.

## 2. User stories
- As a volunteer, I want to enter a family's CNIC and distribution date so that I can issue their monthly ration package and a slip number.
- As a volunteer, I want ineligible, review-pending, or unregistered families to be refused with a clear reason, so that rations only go to approved families.
- As a volunteer, I want a family that already received ration in the same month to be refused, so that every eligible family gets one ration per month.
- As a volunteer, I want distribution to be refused with nothing changed when any package item is short in stock, so that stock never goes negative and no half-package is issued.

## 3. Rules
- R13: Each eligible family receives a package based on its member count:
  - Small (1 to 4 members): `flour` 10 kg, `rice` 5 kg, `sugar` 2 kg, `oil` 2 litres, `daal` 2 kg.
  - Large (5 to 7 members): `flour` 20 kg, `rice` 10 kg, `sugar` 4 kg, `oil` 4 litres, `daal` 4 kg.
  - Extra Large (8 or more members): `flour` 30 kg, `rice` 15 kg, `sugar` 6 kg, `oil` 6 litres, `daal` 6 kg.
- R16: Only `eligible` families receive ration. `review` and `not_eligible` families are refused with a clear message (`"Family is under review and cannot receive ration"` / `"Family is not eligible for ration"`).
- R17: A CNIC that is invalid (`"CNIC must look like 42101-1234567-1"`) or not registered (`"No family found with this CNIC"`) is refused.
- R18: A family gets ration only once per calendar month (`YYYY-MM` extracted from the distribution date). A second request in the same month is refused (`"Family already received ration this month"`). A request in a different month is allowed.
- R19: Before deducting anything, check all 5 items in stock against the required package. If any item is insufficient, refuse (`"Not enough <item> in stock"`) and change nothing (stock, distributions, and slip counter stay unchanged).
- R20: Giving ration reduces each item's stock by the package amount.
- R21: Every successful distribution gets a sequential slip number formatted as `SLIP-0001`, `SLIP-0002`, etc. Refused attempts do not consume a slip number.
- Date validation: The distribution date must be a valid calendar date in `YYYY-MM-DD` format (refused with `"Date must be in YYYY-MM-DD format"` otherwise). On the distribution screen, the date input prevents entering an invalid date format and defaults to today's date.

## 4. Acceptance criteria
- R13-a / R20-a / R21-a: Given an `eligible` family with `3` members and enough stock, when distributing on `"2026-12-15"`, then it succeeds with slip `"SLIP-0001"`, returns `{ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }`, and reduces stock by those exact amounts.
- R13-b / R20-a / R21-a: Given an `eligible` family with `6` members (`5–7`) and enough stock, when distributing after one prior distribution, then it succeeds with slip `"SLIP-0002"`, returns `{ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }`, and reduces stock by those exact amounts.
- R13-c / R20-a / R21-a: Given an `eligible` family with `8` (or `8+`) members and enough stock, when distributing, then it succeeds, returns `{ flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 }`, and reduces stock by those exact amounts. If stock is enough for Large (`20` flour) but below Extra Large (`25` flour), distribution is refused with `"Not enough flour in stock"`.
- R16-a: Given a `review` family, when distributing, then it is refused with a clear message and stock/slips do not change.
- R16-b: Given a `not_eligible` family, when distributing, then it is refused with a clear message and stock/slips do not change.
- R17-a: Given an unregistered CNIC (or malformed CNIC), when distributing, then it is refused with a clear message.
- R18-a: Given an `eligible` family that already received ration on `"2026-12-02"`, when requesting ration again on `"2026-12-20"`, then it is refused with `"Family already received ration this month"` and stock/slips do not change.
- R18-b: Given the same family, when requesting ration on `"2027-01-05"` (next month) with enough stock, then it succeeds with a new slip number.
- R19-a: Given `flour: 200, rice: 200, sugar: 100, oil: 100, daal: 1` and a Small package needing `daal: 2`, when distributing, then it is refused, no item in stock changes (including `flour`, `rice`, `sugar`, `oil`, `daal`), no distribution is recorded, and the next slip number stays unchanged.
- Date-a: Given an empty, malformed, or impossible date (`""`, `"15-12-2026"`, `"2026-02-30"`), when distributing, then it is refused with `"Date must be in YYYY-MM-DD format"`.

## 5. Edge cases
- Invalid calendar dates like `"2026-02-29"` (non-leap year) or `"2026-13-01"` are rejected, while `"2024-02-29"` (leap year) is accepted.
- A refused distribution (ineligible, duplicate month, insufficient stock, invalid date) never increments `nextSlip`.
- Saved desk data preserves past distributions and `nextSlip` across reloads.
- UI displays only masked CNICs (`42101-*******-1`), never full CNICs.

## 6. Not included
- Cancelling or editing a completed distribution.
- Printing paper receipts or sending SMS/WhatsApp messages.
- Monthly summary report and CSV export (Feature 4: Monthly report).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What format should slip numbers use (R21)? | `SLIP-0001`, `SLIP-0002`, ... (4-digit zero-padded sequential slip numbers). |
| How should invalid dates be handled? | Return an error if not valid `YYYY-MM-DD` in logic, and use a date picker on screen so users cannot type an invalid date. |

## 8. Change log
- v1 (2026-12-15): first version
- v2 (2026-12-15): Change 2 — added Extra Large package for 8+ members (`Large` is now 5–7 members)
