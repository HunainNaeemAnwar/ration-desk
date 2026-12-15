# Spec: Stock management and low-stock warnings

- Feature: 02 Stock
- Status: In Progress

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the Karachi welfare desk currently track ration stock on paper, so items run out without warning. This feature lets volunteers record incoming stock for the 5 ration items, view current quantities and package sizes, and see clear low-stock warnings before supplies run out.

## 2. User stories
- As a volunteer, I want to add incoming quantities for flour, rice, sugar, oil, and daal, so that the desk always knows how much stock is available.
- As a volunteer, I want invalid items or non-positive quantities to be rejected without changing stock, so that inventory numbers stay accurate.
- As a volunteer, I want to see a warning when any item is running low, so that we can restock before distribution day.
- As a volunteer, I want to see the Small, Large, and Extra Large package quantities, so that I know how much of each item a family needs.

## 3. Rules
- R11: The desk keeps 5 items: `flour` (kg), `rice` (kg), `sugar` (kg), `oil` (litres), and `daal` (kg). Every item starts at `0`.
- R12: Volunteers add stock when it arrives. The item must be one of the 5 allowed items (rejected with `"Choose an item from the list"`), and the quantity must be a whole number above `0` (rejected with `"Quantity must be a whole number above 0"`). If invalid, nothing is saved.
- R13: Each family gets a ration package based on its member count:
  - Small (1 to 4 members): `flour` 10 kg, `rice` 5 kg, `sugar` 2 kg, `oil` 2 litres, `daal` 2 kg.
  - Large (5 to 7 members): `flour` 20 kg, `rice` 10 kg, `sugar` 4 kg, `oil` 4 litres, `daal` 4 kg.
  - Extra Large (8 or more members): `flour` 30 kg, `rice` 15 kg, `sugar` 6 kg, `oil` 6 litres, `daal` 6 kg.
- R14: Show a low-stock warning when an item falls below its threshold:
  - `flour` or `rice`: low when stock is below `200` (`< 200` kg).
  - `sugar`, `oil`, or `daal`: low when stock is below `100` (`< 100` kg/litres).
- R15: Stock can never go below `0`.

## 4. Acceptance criteria
- R11-a: Given a fresh desk with no saved data, when checking stock, then all 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`) have quantity `0`.
- R12-a: Given a fresh desk, when adding `250` to `flour`, then it succeeds and `flour` stock becomes `250` while other items stay `0`.
- R12-b: Given an unknown item `"salt"`, when adding stock, then it is refused with `"Choose an item from the list"` and stock does not change.
- R12-c: Given quantity `0`, `-10`, `2.5`, `NaN`, or `Infinity`, when adding stock to `flour`, then it is refused with `"Quantity must be a whole number above 0"` and stock does not change.
- R13-a: Given family sizes of `1–4` members, the Small package is `{ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }`; given `5–7` members, the Large package is `{ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }`; given `8–20` members, the Extra Large package is `{ flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 }`.
- R14-a: Given `flour` at `199` and `rice` at `200`, when checking low-stock items, then `flour` is included and `rice` is not.
- R14-b: Given `oil` at `99`, `sugar` at `100`, and `daal` at `0`, when checking low-stock items, then `oil` and `daal` are included and `sugar` is not.
- R14-c: Given all items are at or above their thresholds (`flour: 200`, `rice: 200`, `sugar: 100`, `oil: 100`, `daal: 100`), when checking low-stock items, then the list is empty.
- R15-a: Given saved data containing a negative stock value (e.g. `flour: -5`), when loading the desk, then `flour` is never negative (defaults to `0`).

## 5. Edge cases
- Adding stock to the same item multiple times sums the quantities accurately (`100` + `150` = `250`).
- Boundary values: `flour` / `rice` at `199` is low and at `200` is not low; `sugar` / `oil` / `daal` at `99` is low and at `100` is not low.
- Reading stock returns an isolated copy so mutating the returned object does not change stored stock.
- Non-string item names or non-number quantities are rejected cleanly without throwing or modifying state.

## 6. Not included
- Deducting stock during ration distribution (Feature 3: Distribution day).
- Editing or deleting previous stock additions.
- Stock history log or supplier details.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What quantity counts as "running low" for each item (R14)? | `flour` and `rice` are low when below `200` kg; `oil`, `sugar`, and `daal` are low when below `100` (litres/kg). |

## 8. Change log
- v1 (2026-12-14): first version
- v2 (2026-12-15): Change 2 — added Extra Large package for 8+ members (`Large` is now 5–7 members)
