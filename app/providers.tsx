"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  createRationDesk,
  type DeskData,
  type Family,
  type FamilyInput,
  type Item,
  type MonthlyReport,
  type RationDesk,
  type Result,
  type Status,
} from "@/lib/ration-desk";
import { loadDeskData, saveDeskData } from "@/lib/storage";

export type DistributionEntry = {
  slip: string;
  cnic: string;
  date: string;
  package: Record<Item, number>;
};

type DeskContextValue = {
  families: Family[];
  stock: Record<Item, number>;
  lowStockItems: Item[];
  distributions: DistributionEntry[];
  registerFamily: (input: FamilyInput) => Result<{ status: Status }>;
  addStock: (item: string, quantity: number) => Result;
  distribute: (
    cnic: string,
    date: string,
  ) => Result<{ slip: string; package: Record<Item, number> }>;
  getMonthlyReport: (month: string) => MonthlyReport;
};

const DeskContext = createContext<DeskContextValue | null>(null);

function extractFamilies(data: DeskData): Family[] {
  if (data && typeof data === "object" && Array.isArray((data as { families?: unknown }).families)) {
    return (data as { families: Family[] }).families;
  }
  return [];
}

function extractDistributions(data: DeskData): DistributionEntry[] {
  if (
    data &&
    typeof data === "object" &&
    Array.isArray((data as { distributions?: unknown }).distributions)
  ) {
    return (data as { distributions: DistributionEntry[] }).distributions;
  }
  return [];
}

export function DeskProvider({ children }: { children: React.ReactNode }) {
  const deskRef = useRef<RationDesk>(createRationDesk());
  const [families, setFamilies] = useState<Family[]>(() =>
    extractFamilies(deskRef.current.getData()),
  );
  const [stock, setStock] = useState<Record<Item, number>>(() =>
    deskRef.current.getStock(),
  );
  const [lowStockItems, setLowStockItems] = useState<Item[]>(() =>
    deskRef.current.getLowStockItems(),
  );
  const [distributions, setDistributions] = useState<DistributionEntry[]>(() =>
    extractDistributions(deskRef.current.getData()),
  );

  function syncFromDesk() {
    const data = deskRef.current.getData();
    setFamilies(extractFamilies(data));
    setStock(deskRef.current.getStock());
    setLowStockItems(deskRef.current.getLowStockItems());
    setDistributions(extractDistributions(data));
    return data;
  }

  useEffect(() => {
    const saved = loadDeskData();
    deskRef.current = createRationDesk(saved);
    syncFromDesk();
  }, []);

  function registerFamily(input: FamilyInput): Result<{ status: Status }> {
    const res = deskRef.current.registerFamily(input);
    if (res.ok) {
      saveDeskData(syncFromDesk());
    }
    return res;
  }

  function addStock(item: string, quantity: number): Result {
    const res = deskRef.current.addStock(item, quantity);
    if (res.ok) {
      saveDeskData(syncFromDesk());
    }
    return res;
  }

  function distribute(
    cnic: string,
    date: string,
  ): Result<{ slip: string; package: Record<Item, number> }> {
    const res = deskRef.current.distribute(cnic, date);
    if (res.ok) {
      saveDeskData(syncFromDesk());
    }
    return res;
  }

  function getMonthlyReport(month: string): MonthlyReport {
    return deskRef.current.getMonthlyReport(month);
  }

  return (
    <DeskContext.Provider
      value={{
        families,
        stock,
        lowStockItems,
        distributions,
        registerFamily,
        addStock,
        distribute,
        getMonthlyReport,
      }}
    >
      {children}
    </DeskContext.Provider>
  );
}

export function useDesk(): DeskContextValue {
  const ctx = useContext(DeskContext);
  if (!ctx) {
    throw new Error("useDesk must be used inside DeskProvider");
  }
  return ctx;
}
