# Spec: Family registration and eligibility

- Feature: 01 Families
- Status: Draft

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the Karachi welfare desk currently register families in a paper register and WhatsApp, which causes duplicate entries and unclear eligibility decisions. This feature lets volunteers register a family, automatically calculate eligibility from income per person, and protect personal CNIC details on screen.

## 2. User stories
- As a volunteer, I want to register a family with their CNIC, phone, area, members, and monthly income, so that we know whether they are eligible for ration.
- As a volunteer, I want duplicate CNICs and invalid entries to be rejected without saving, so that the family list stays clean and accurate.
- As a supervisor, I want families with borderline income to be marked for review, so that I can check difficult cases before any ration is given.
- As a volunteer, I want CNICs masked on screen, so that families' private CNIC details are protected at the desk.

## 3. Rules
- R1: Every family must have a non-empty head-of-family name (whitespace-only names are rejected with `"Name is required"`).
- R2: CNIC must be 5 digits, a dash, 7 digits, a dash, and 1 digit, like `42101-1234567-1` (rejected with `"CNIC must look like 42101-1234567-1"`).
- R3: Phone must be 11 digits starting with `03`, like `03001234567` (rejected with `"Phone must be 11 digits and start with 03"`).
- R4: Area must be one of the 5 allowed Karachi areas: Naya Nazimabad, Orangi, Korangi, Lyari, or Malir (rejected with `"Choose an area from the list"`).
- R5: Family members must be a whole number from 1 to 20 inclusive (rejected with `"Family members must be a whole number from 1 to 20"`).
- R6: Monthly income of the whole family must be a whole number of rupees, 0 or greater (rejected with `"Income must be a whole number of rupees"`), and at least Rs 10,000 unless the family's earner is a person with a disability (`hasDisabledEarner` is true). If `income < 10,000` and the earner is not disabled, registration is rejected with `"Minimum income is Rs 10,000 unless the earner has a disability"` and nothing is saved.
- R7: The same CNIC cannot be registered more than once (rejected with `"This CNIC is already registered"`).
- R8: Eligibility is decided by income per person (`income / members`):
  - up to Rs 8,000 per person: `eligible`
  - more than Rs 8,000 and up to Rs 12,000 per person: `review` (a supervisor must check; no ration yet)
  - more than Rs 12,000 per person: `not_eligible`
- R9: Never display a full CNIC on screen. Show CNIC as `42101-*******-1`.
- R10: If any rule fails, save nothing and return a clear error message.

## 4. Acceptance criteria
- R1-a: Given an empty or whitespace-only name `"   "`, when registering a family, then it is refused with `"Name is required"` and nothing is saved.
- R2-a: Given CNIC `"4210112345671"` (missing dashes), when registering a family, then it is refused with `"CNIC must look like 42101-1234567-1"`.
- R3-a: Given phone `"02131234567"` or `"0300123456"` (10 digits), when registering a family, then it is refused with `"Phone must be 11 digits and start with 03"`.
- R4-a: Given area `"Gulshan"`, when registering a family, then it is refused with `"Choose an area from the list"`.
- R5-a: Given members `0`, `21`, or `3.5`, when registering a family, then it is refused with `"Family members must be a whole number from 1 to 20"`.
- R6-a: Given income `-500` or `1200.5`, when registering a family, then it is refused with `"Income must be a whole number of rupees"`.
- R6-b: Given income `9999` and earner is not disabled (`hasDisabledEarner` false/omitted), when registering a family, then it is refused with `"Minimum income is Rs 10,000 unless the earner has a disability"` and nothing is saved.
- R6-c: Given income `0` or `5000` and earner has a disability (`hasDisabledEarner: true`), when registering a family, then registration succeeds and status is `eligible`.
- R7-a: Given a family with CNIC `"42101-1234567-1"` is already registered, when another family is registered with `"42101-1234567-1"`, then it is refused with `"This CNIC is already registered"` and the existing record is unchanged.
- R8-a: Given 4 members and Rs 32,000 income (Rs 8,000 per person), when registered, then status is `eligible`.
- R8-b: Given 4 members and Rs 32,004 income (Rs 8,001 per person), when registered, then status is `review`.
- R8-c: Given 1 member and Rs 12,000 income (Rs 12,000 per person), when registered, then status is `review`.
- R8-d: Given 1 member and Rs 12,001 income (Rs 12,001 per person), when registered, then status is `not_eligible`.
- R9-a: Given CNIC `"42101-1234567-1"`, when displayed on screen, then it appears as `"42101-*******-1"`.
- R10-a: Given a valid family followed by an invalid registration attempt, when the invalid attempt fails, then the total number of saved families does not increase.

## 5. Edge cases
- Leading or trailing spaces in the name (e.g. `"  Tariq Mahmood  "`) are trimmed before saving; if empty after trimming, it is rejected.
- Zero monthly income (`0` rupees) or income below Rs 10,000 is valid only when the earner has a disability (`hasDisabledEarner: true`), resulting in `eligible` (`income / members <= 8,000`).
- Non-integer income per person (e.g. `25000 / 3 = 8333.33...`) is compared using exact arithmetic without rounding up or down into the wrong bracket (`8333.33 > 8000` → `review`).
- Non-integer numbers (decimals, `NaN`, `Infinity`) for members or income, and missing/non-text values for name, CNIC, or phone, are rejected without saving.
- Reading a saved family record returns an isolated copy so external changes cannot alter stored eligibility status.
- Loading corrupted or tampered saved data starts cleanly with a fresh state instead of crashing or keeping invalid records.
- Only made-up names, CNICs, and phone numbers are used in examples and tests.

## 6. Not included
- Editing or deleting registered families.
- Approving or changing a `review` family's status in this version.
- Sending SMS or WhatsApp confirmation messages.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Is Rs 0 monthly income allowed? | Yes, a family with no income is valid and eligible (updated in Change 1: only when the earner has a disability). |
| What about exact boundary values like Rs 8,000 and Rs 12,000 per person? | Up to and including Rs 8,000 is `eligible`; Rs 8,001 to Rs 12,000 inclusive is `review`; above Rs 12,000 is `not_eligible`. |

## 8. Change log
- v1 (2026-12-12): first version
- v2 (2026-12-15): Change 1 — require minimum Rs 10,000 monthly income unless the earner has a disability (`hasDisabledEarner`)
