# Plan: Stock management and low-stock warnings

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `addStock`, `getStock`, and `getLowStockItems` in `lib/ration-desk.ts` using the existing `ITEMS` contract and `state.stock` object, with strict integer validation and threshold checks (`flour`/`rice` `< 200`, `sugar`/`oil`/`daal` `< 100`). Write failing Vitest tests in `tests/02-stock.test.ts` first, make them pass, then expose stock state and actions through `DeskProvider` (`app/providers.tsx`) and build the `/stock` page UI.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Implements `addStock`, `getStock`, and `getLowStockItems` |
| `app/providers.tsx` | changed | Exposes `stock`, `lowStockItems`, and `addStock` in `DeskProvider` |
| `components/Nav.tsx` | changed | Adds `/stock` navigation link |
| `components/StockForm.tsx` | new | Form to pick an item (with unit) and add a positive whole-number quantity |
| `components/StockTable.tsx` | new | Shows current stock for all 5 items, low-stock warnings, and Small/Large/Extra Large package guide |
| `app/stock/page.tsx` | new | Composes `StockForm` and `StockTable` using `DeskProvider` |
| `app/globals.css` | changed | Adds low-stock warning badge/banner styles |
| `tests/02-stock.test.ts` | new | Vitest tests for R11–R15 and edge cases |

## 3. Data
Stored inside the existing `DeskData` shape in `localStorage` (`ration-desk-v1`):
```json
{
  "version": 1,
  "families": [],
  "stock": {
    "flour": 250,
    "rice": 200,
    "sugar": 100,
    "oil": 80,
    "daal": 120
  },
  "distributions": [],
  "nextSlip": 1
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `addStock(item, quantity)` | `item: string`, `quantity: number` | `{ ok: true }` or `{ ok: false, error }` | R11, R12, R15 |
| `getStock()` | none | Copy of `Record<Item, number>` | R11, R15, isolation |
| `getLowStockItems()` | none | `Item[]` of items below threshold | R14 |

## 5. Screens
- `/stock`:
  - Low-stock warning banner when one or more items are below threshold.
  - Add Stock form with item selector (showing units: kg / litres) and quantity input, displaying validation errors or a confirmation message.
  - Current Stock table listing all 5 items, their unit, current quantity, and an `OK` or `Low` status badge.
  - Package Sizes reference table showing Small (1–4 members), Large (5–7 members), and Extra Large (8+ members) quantities.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R11 initial stock starts at 0 for all 5 items | R11-a | `tests/02-stock.test.ts` |
| R12 valid addStock updates item and accumulates | R12-a, Edge | `tests/02-stock.test.ts` |
| R12 invalid item name is refused without saving | R12-b | `tests/02-stock.test.ts` |
| R12 invalid quantity (`0`, `-10`, `2.5`, `NaN`, `Infinity`) refused | R12-c | `tests/02-stock.test.ts` |
| R14 low-stock thresholds (`flour`/`rice` `< 200`, others `< 100`) | R14-a..c | `tests/02-stock.test.ts` |
| R15 negative saved stock resets safely to 0 and getStock returns copy | R15-a, Edge | `tests/02-stock.test.ts` |

## 7. Risks
- External mutation of object returned by `getStock()`: always return `{ ...state.stock }` copy.
- Floating-point or non-integer quantities passed at runtime: check `typeof quantity === "number" && Number.isInteger(quantity) && quantity > 0`.
- Corrupted `localStorage` stock values: `parseSavedState` only accepts non-negative integers and defaults invalid entries to `0`.
