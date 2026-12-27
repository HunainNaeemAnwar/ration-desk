# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `distribute(cnic, date)` in `lib/ration-desk.ts` without changing any exported contract names or signatures. Validate CNIC and calendar date (`YYYY-MM-DD`), look up the family and check `status === "eligible"`, verify no prior distribution exists for the same family in `date.slice(0, 7)`, compute the Small (`1–4`), Large (`5–7`), or Extra Large (`8+`) package, verify all 5 stock items are sufficient before mutating state, then atomically deduct stock, record the distribution, and increment `nextSlip` (`SLIP-0001`, `SLIP-0002`, ...). Write failing Vitest tests in `tests/03-distribution.test.ts` first, make them pass, then connect `DeskProvider` (`app/providers.tsx`), `Nav`, and the `/distribute` page UI.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Implements `distribute`, internal `DistributionRecord` type, date/package/slip helpers, and saved-state parsing for `distributions` and `nextSlip` |
| `app/providers.tsx` | changed | Exposes `distribute` and `distributions` (read from `desk.getData().distributions`) in `DeskProvider` |
| `components/Nav.tsx` | changed | Adds `/distribute` ("Distribute") navigation link |
| `components/DistributeForm.tsx` | new | CNIC + `<input type="date" required />` (default today) form, shows refusal error or success slip card with masked CNIC |
| `components/DistributionTable.tsx` | new | Shows recorded distributions (Slip #, Date, Family Name, Masked CNIC, Area, Package size) |
| `app/distribute/page.tsx` | new | Composes `DistributeForm` and `DistributionTable` using `DeskProvider` |
| `app/globals.css` | changed | Adds slip confirmation card styles |
| `tests/03-distribution.test.ts` | new | Vitest tests for R13, R16–R21, date validation, and persistence |

## 3. Data
Stored inside the existing `DeskData` shape in `localStorage` (`ration-desk-v1`):
```json
{
  "version": 1,
  "families": [],
  "stock": { "flour": 190, "rice": 195, "sugar": 98, "oil": 98, "daal": 98 },
  "distributions": [
    {
      "slip": "SLIP-0001",
      "cnic": "42101-1234567-1",
      "date": "2026-12-15",
      "package": { "flour": 10, "rice": 5, "sugar": 2, "oil": 2, "daal": 2 }
    }
  ],
  "nextSlip": 2
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `distribute(cnic, date)` | `cnic: string`, `date: string` | `Result<{ slip: string; package: Record<Item, number> }>` | R13, R16–R21, Date |
| `isValidDate(date)` (internal) | `date: string` | `boolean` | Valid `YYYY-MM-DD` calendar date |
| `getPackageForMembers(members)` (internal) | `members: number` | `Record<Item, number>` | R13 Small / Large / Extra Large |
| `formatSlip(n)` (internal) | `n: number` | `string` | R21 `SLIP-0001` format |

## 5. Screens
- `/distribute`:
  - Form with CNIC input (`42101-1234567-1`) and `<input type="date" required />` defaulting to today's `YYYY-MM-DD`.
  - Success slip card showing Slip #, masked CNIC (`maskCnic`), family name, and package quantities.
  - Clear refusal error banner when validation, eligibility, monthly limit, or stock check fails.
  - Distributions table listing Slip #, Date, Family Name, Masked CNIC, Area, and Package (`Small` / `Large` / `Extra Large`).

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| R13 & R20 & R21 Small package (1–4 members) gives SLIP-0001 and deducts stock | R13-a, R20-a, R21-a | `tests/03-distribution.test.ts` |
| R13 & R20 & R21 Large package (5–7 members) gives SLIP-0002 and deducts stock | R13-b, R20-a, R21-a | `tests/03-distribution.test.ts` |
| R13 & R20 & R21 Extra Large package (8+ members) deducts 30/15/6/6/6 and refuses when short | R13-c, R20-a, R21-a | `tests/03-distribution.test.ts` |
| R16 review and not_eligible families are refused without changing stock or slips | R16-a, R16-b | `tests/03-distribution.test.ts` |
| R17 invalid or unregistered CNIC is refused | R17-a | `tests/03-distribution.test.ts` |
| R18 same-month distribution is refused; next month succeeds | R18-a, R18-b | `tests/03-distribution.test.ts` |
| R19 insufficient stock refuses atomically and leaves stock/slips unchanged | R19-a | `tests/03-distribution.test.ts` |
| Invalid or impossible dates are refused without changing state | Date-a, Edge | `tests/03-distribution.test.ts` |
| Persistence across `getData()` and `createRationDesk(saved)` preserves distributions and `nextSlip` | Edge | `tests/03-distribution.test.ts` |

## 7. Risks
- Partial stock deduction if stock is mutated before checking all 5 items: validate all 5 items in a loop before any deduction.
- Calendar edge cases like `"2026-02-30"` passing a simple regex: verify year/month/day against `Date.UTC(y, m - 1, d)`.
- Exposing full CNIC on screen: always render `maskCnic(cnic)` in `DistributeForm` and `DistributionTable`.
