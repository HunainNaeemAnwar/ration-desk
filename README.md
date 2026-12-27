# Ration Desk

A monthly ration distribution management web application built for a community welfare desk in Karachi. It replaces paper registers and ad-hoc tracking with structured family verification, staple stock monitoring, once-a-month ration slip issuance, and masked CSV reporting.

## Features

- **Overview Dashboard (`/`)** — Live desk readiness status, summary counters (registered families, supervisor review queue, total stock, slips issued), current stock snapshot, and latest distribution slip.
- **Family Registration & Eligibility (`/families`)** — Validates head of family name, CNIC format (`42101-1234567-1`), Pakistani mobile number (`03XXXXXXXXX`), Karachi area, family size (`1–20`), and monthly income. Automatically classifies families into `eligible`, `review`, or `not_eligible`, enforces the minimum Rs 10,000 income rule with a disabled-earner exemption, and masks CNICs (`42101-*******-1`) everywhere on screen.
- **Stock & Package Management (`/stock`)** — Tracks five staple commodities (`flour`, `rice`, `sugar`, `oil`, `daal`) with whole-number restocking, non-negative stock guarantees, low-stock alerts (`< 200` for flour/rice, `< 100` for sugar/oil/daal), and three size-based package tiers:
  - **Small (1–4 members):** 10 kg flour, 5 kg rice, 2 kg sugar, 2 L oil, 2 kg daal
  - **Large (5–7 members):** 20 kg flour, 10 kg rice, 4 kg sugar, 4 L oil, 4 kg daal
  - **Extra Large (8+ members):** 30 kg flour, 15 kg rice, 6 kg sugar, 6 L oil, 6 kg daal
- **Distribution Day (`/distribute`)** — Issues sequential slips (`SLIP-0001`, …) exclusively to `eligible` families once per calendar month, performing atomic stock checks before deducting inventory.
- **Monthly Report & CSV Export (`/report`)** — Summarizes families served, area-wise counts across all five Karachi areas (`Naya Nazimabad`, `Orangi`, `Korangi`, `Lyari`, `Malir`), stock consumed, and eligible families not yet served, with one-click masked CSV export.

> [!NOTE]
> All business rules live in pure TypeScript inside [`lib/ration-desk.ts`](lib/ration-desk.ts), while browser persistence uses `localStorage` via [`lib/storage.ts`](lib/storage.ts). Full CNICs are never displayed in the UI or exported in CSVs.

## Tech Stack

- **Framework:** Next.js (App Router) & React
- **Language:** TypeScript
- **Testing:** Vitest
- **Styling:** Plain CSS with CSS custom properties

## Project Structure

```text
ration-desk/
├── app/                # Next.js App Router pages and DeskProvider
│   ├── page.tsx        # Overview dashboard (/)
│   ├── families/       # Family registration (/families)
│   ├── stock/          # Stock management (/stock)
│   ├── distribute/     # Distribution day (/distribute)
│   └── report/         # Monthly report & CSV (/report)
├── components/         # Forms, tables, navigation, and report views
├── lib/                # Pure business rules (ration-desk.ts), CSV, storage
├── specs/              # Per-feature spec.md, plan.md, and tasks.md
└── tests/              # Vitest test suites (45 tests across 5 files)
```

## Getting Started

### Prerequisites

- Node.js 18+ and `npm`

### Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Run Tests & Build

```bash
# Run the full Vitest suite (45 tests)
npm test

# Run a single feature test file
npx vitest run tests/01-families.test.ts

# Create a production build
npm run build
```

> [!IMPORTANT]
> Use only made-up names, CNICs, and phone numbers when testing the app.

## Author

**Hunain** (Roll No: `0346-2990801`) — SMIT BootCamp 8.0
