# Plan: Family registration and eligibility

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Put all family validation, eligibility calculation, and masking rules in `lib/ration-desk.ts` with isolated in-memory state per desk instance. Persist desk data in `localStorage` (`ration-desk-v1`) via `lib/storage.ts` and `app/providers.tsx`. Write failing Vitest tests in `tests/01-families.test.ts` for every acceptance criterion and edge case first, then implement `lib/ration-desk.ts`, and finally build the `/families` UI screen.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | `maskCnic`, `registerFamily`, `getFamily`, `getData`, `createRationDesk`, plus `hasDisabledEarner` on `FamilyInput` & `Family` |
| `AGENTS.md` | changed | Document `hasDisabledEarner` change-card input in Section 10 |
| `lib/storage.ts` | new | SSR-safe `localStorage` load and save using key `ration-desk-v1` |
| `app/providers.tsx` | new | `DeskProvider` context that loads saved data and saves after mutations |
| `app/layout.tsx` | changed | Wraps pages with `DeskProvider` and `Nav` |
| `components/Nav.tsx` | new | Top navigation links across desk screens |
| `components/FamilyForm.tsx` | new | Registration form with validation error & status badge |
| `components/FamilyTable.tsx` | new | Table of families with masked CNIC |
| `app/families/page.tsx` | new | Composes `FamilyForm` and `FamilyTable` using `DeskProvider` |
| `app/globals.css` | changed | Plain CSS styles for forms, buttons, status badges, and tables |
| `tests/01-families.test.ts` | new | Vitest tests for R1–R10 and edge cases |

## 3. Data
```json
{
  "version": 1,
  "families": [
    {
      "name": "Tariq Mahmood",
      "cnic": "42101-1234567-1",
      "phone": "03001234567",
      "area": "Orangi",
      "members": 4,
      "income": 24000,
      "hasDisabledEarner": false,
      "status": "eligible"
    }
  ],
  "stock": { "flour": 0, "rice": 0, "sugar": 0, "oil": 0, "daal": 0 },
  "distributions": [],
  "nextSlip": 1
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | `"42101-1234567-1"` | `"42101-*******-1"` | R9 |
| `registerFamily(input)` | `FamilyInput` | `{ ok: true, status }` or `{ ok: false, error }` | R1–R8, R10 (stores trimmed `name`) |
| `getFamily(cnic)` | CNIC string | Copy of `Family` (with trimmed `name`) or `undefined` | R7, isolation |
| `getData()` | none | Deep copy of `DeskData` | isolation |
| `createRationDesk(saved?)` | optional `DeskData` | `RationDesk` instance | safe load & isolation |

## 5. Screens
- `/families`: A registration form with inputs for Head Name, CNIC (`42101-1234567-1`), Phone (`03001234567`), Area (select from `AREAS`), Family Members (`1–20`), Monthly Income (Rs), and a checkbox for "Earner is a person with a disability".
- Submitting an invalid input shows the exact error message without saving.
- Submitting a valid family saves it, shows a status badge (`eligible`, `review`, or `not_eligible`), and adds a row to the families table with masked CNIC.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R1 empty or whitespace-only name is refused | R1-a | `tests/01-families.test.ts` |
| R2 invalid CNIC format is refused | R2-a | `tests/01-families.test.ts` |
| R3 invalid phone format is refused | R3-a | `tests/01-families.test.ts` |
| R4 area outside list is refused | R4-a | `tests/01-families.test.ts` |
| R5 invalid members (`0`, `21`, `3.5`, `NaN`) refused | R5-a | `tests/01-families.test.ts` |
| R6 invalid income (`-500`, `1200.5`, `Infinity`) refused | R6-a | `tests/01-families.test.ts` |
| R6-b income `< 10,000` without disabled earner refused; R6-c `< 10,000` with disabled earner accepted | R6-b, R6-c | `tests/01-families.test.ts` |
| R7 duplicate CNIC is refused without overwriting | R7-a | `tests/01-families.test.ts` |
| R8 eligibility boundaries (`8000`, `8001`, `12000`, `12001`, `0`) | R8-a..d | `tests/01-families.test.ts` |
| R9 `maskCnic` hides middle digits | R9-a | `tests/01-families.test.ts` |
| R10 failed registration saves nothing | R10-a | `tests/01-families.test.ts` |
| Edge: `getFamily` returns copy; `createRationDesk` isolates & handles corrupt `saved` | Edge cases | `tests/01-families.test.ts` |

## 7. Risks
- Floating-point division inaccuracy on `income / members`: use integer cross-multiplication (`income <= 8000 * members`).
- External mutation of returned family object: return `{ ...family }` copy from `getFamily` and deep copy from `getData`.
- Corrupted `localStorage` data: validate `saved` structure in `createRationDesk` and fall back to fresh state on invalid input.
- Missing `node_modules`: run `npm install` before executing Vitest or Next.js build.
