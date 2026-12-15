/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const match = /^(\d{5})-\d{7}-(\d)$/.exec(cnic);
  return match ? `${match[1]}-*******-${match[2]}` : cnic;
}

type StoredState = {
  version: 1;
  families: Family[];
  stock: Record<Item, number>;
  distributions: unknown[];
  nextSlip: number;
};

const VALID_STATUSES: readonly Status[] = ["eligible", "review", "not_eligible"];
const CNIC_RE = /^\d{5}-\d{7}-\d$/;
const PHONE_RE = /^03\d{9}$/;
const LOW_STOCK_THRESHOLDS: Record<Item, number> = {
  flour: 200,
  rice: 200,
  sugar: 100,
  oil: 100,
  daal: 100,
};

function createEmptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function createEmptyState(): StoredState {
  return {
    version: 1,
    families: [],
    stock: createEmptyStock(),
    distributions: [],
    nextSlip: 1,
  };
}

function computeStatus(members: number, income: number): Status {
  if (income <= 8000 * members) return "eligible";
  if (income <= 12000 * members) return "review";
  return "not_eligible";
}

function validateFamilyInput(input: FamilyInput): Result<{ family: Omit<Family, "status"> }> {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Name is required" };
  }

  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (name.length === 0) {
    return { ok: false, error: "Name is required" };
  }

  if (typeof input.cnic !== "string" || !CNIC_RE.test(input.cnic)) {
    return { ok: false, error: "CNIC must look like 42101-1234567-1" };
  }

  if (typeof input.phone !== "string" || !PHONE_RE.test(input.phone)) {
    return { ok: false, error: "Phone must be 11 digits and start with 03" };
  }

  if (typeof input.area !== "string" || !(AREAS as readonly string[]).includes(input.area)) {
    return { ok: false, error: "Choose an area from the list" };
  }

  if (
    typeof input.members !== "number" ||
    !Number.isInteger(input.members) ||
    input.members < 1 ||
    input.members > 20
  ) {
    return { ok: false, error: "Family members must be a whole number from 1 to 20" };
  }

  if (typeof input.income !== "number" || !Number.isInteger(input.income) || input.income < 0) {
    return { ok: false, error: "Income must be a whole number of rupees" };
  }

  return {
    ok: true,
    family: {
      name,
      cnic: input.cnic,
      phone: input.phone,
      area: input.area,
      members: input.members,
      income: input.income,
    },
  };
}

function parseSavedState(saved: DeskData): StoredState {
  if (!saved || typeof saved !== "object") {
    return createEmptyState();
  }

  const raw = saved as Record<string, unknown>;
  if (!Array.isArray(raw.families)) {
    return createEmptyState();
  }

  const families: Family[] = [];
  const seenCnics = new Set<string>();

  for (const item of raw.families) {
    const validated = validateFamilyInput(item as FamilyInput);
    if (!validated.ok) {
      return createEmptyState();
    }
    const rawStatus = (item as Record<string, unknown>).status;
    if (typeof rawStatus !== "string" || !VALID_STATUSES.includes(rawStatus as Status)) {
      return createEmptyState();
    }
    if (seenCnics.has(validated.family.cnic)) {
      return createEmptyState();
    }
    seenCnics.add(validated.family.cnic);
    families.push({
      ...validated.family,
      status: computeStatus(validated.family.members, validated.family.income),
    });
  }

  const stock = createEmptyStock();
  if (raw.stock && typeof raw.stock === "object") {
    const rawStock = raw.stock as Record<string, unknown>;
    for (const key of ITEMS) {
      const val = rawStock[key];
      if (typeof val === "number" && Number.isInteger(val) && val >= 0) {
        stock[key] = val;
      }
    }
  }

  const distributions = Array.isArray(raw.distributions)
    ? raw.distributions.map((d) =>
        typeof d === "object" && d !== null ? { ...(d as Record<string, unknown>) } : d,
      )
    : [];

  const nextSlip =
    typeof raw.nextSlip === "number" && Number.isInteger(raw.nextSlip) && raw.nextSlip >= 1
      ? raw.nextSlip
      : 1;

  return {
    version: 1,
    families,
    stock,
    distributions,
    nextSlip,
  };
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const state = parseSavedState(saved);

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const validated = validateFamilyInput(input);
      if (!validated.ok) {
        return validated;
      }

      if (state.families.some((f) => f.cnic === validated.family.cnic)) {
        return { ok: false, error: "This CNIC is already registered" };
      }

      const status = computeStatus(validated.family.members, validated.family.income);
      state.families.push({ ...validated.family, status });
      return { ok: true, status };
    },

    getFamily(cnic: string): Family | undefined {
      const found = state.families.find((f) => f.cnic === cnic);
      return found ? { ...found } : undefined;
    },

    addStock(item: string, quantity: number): Result {
      if (typeof item !== "string" || !(ITEMS as readonly string[]).includes(item)) {
        return { ok: false, error: "Choose an item from the list" };
      }

      if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "Quantity must be a whole number above 0" };
      }

      state.stock[item as Item] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return { ...state.stock };
    },

    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => state.stock[item] < LOW_STOCK_THRESHOLDS[item]);
    },

    distribute(): Result<{ slip: string; package: Record<Item, number> }> {
      throw new Error("Not built yet");
    },

    getMonthlyReport(): MonthlyReport {
      throw new Error("Not built yet");
    },

    getData(): DeskData {
      return {
        version: 1,
        families: state.families.map((f) => ({ ...f })),
        stock: { ...state.stock },
        distributions: state.distributions.map((d) =>
          typeof d === "object" && d !== null ? { ...(d as Record<string, unknown>) } : d,
        ),
        nextSlip: state.nextSlip,
      };
    },
  };
}
