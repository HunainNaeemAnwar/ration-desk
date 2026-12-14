import type { DeskData } from "./ration-desk";

const STORAGE_KEY = "ration-desk-v1";

export function loadDeskData(): DeskData | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return undefined;
    }
    return JSON.parse(raw) as DeskData;
  } catch {
    return undefined;
  }
}

export function saveDeskData(data: DeskData): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota/access errors
  }
}
