"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  createRationDesk,
  type DeskData,
  type Family,
  type FamilyInput,
  type Item,
  type RationDesk,
  type Result,
  type Status,
} from "@/lib/ration-desk";
import { loadDeskData, saveDeskData } from "@/lib/storage";

type DeskContextValue = {
  families: Family[];
  stock: Record<Item, number>;
  lowStockItems: Item[];
  registerFamily: (input: FamilyInput) => Result<{ status: Status }>;
  addStock: (item: string, quantity: number) => Result;
};

const DeskContext = createContext<DeskContextValue | null>(null);

function extractFamilies(data: DeskData): Family[] {
  if (data && typeof data === "object" && Array.isArray((data as { families?: unknown }).families)) {
    return (data as { families: Family[] }).families;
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

  function syncFromDesk() {
    const data = deskRef.current.getData();
    setFamilies(extractFamilies(data));
    setStock(deskRef.current.getStock());
    setLowStockItems(deskRef.current.getLowStockItems());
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

  return (
    <DeskContext.Provider
      value={{ families, stock, lowStockItems, registerFamily, addStock }}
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
