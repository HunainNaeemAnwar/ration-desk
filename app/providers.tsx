"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  createRationDesk,
  type DeskData,
  type Family,
  type FamilyInput,
  type RationDesk,
  type Result,
  type Status,
} from "@/lib/ration-desk";
import { loadDeskData, saveDeskData } from "@/lib/storage";

type DeskContextValue = {
  families: Family[];
  registerFamily: (input: FamilyInput) => Result<{ status: Status }>;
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
  const [families, setFamilies] = useState<Family[]>([]);

  useEffect(() => {
    const saved = loadDeskData();
    const loaded = createRationDesk(saved);
    deskRef.current = loaded;
    setFamilies(extractFamilies(loaded.getData()));
  }, []);

  function registerFamily(input: FamilyInput): Result<{ status: Status }> {
    const res = deskRef.current.registerFamily(input);
    if (res.ok) {
      const data = deskRef.current.getData();
      saveDeskData(data);
      setFamilies(extractFamilies(data));
    }
    return res;
  }

  return (
    <DeskContext.Provider value={{ families, registerFamily }}>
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
