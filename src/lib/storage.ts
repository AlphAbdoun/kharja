import { parseData } from "./validate";
import type { AppData } from "./types";

export const STORAGE_KEY = "kharja:data";

export function emptyData(): AppData {
  return { version: 1, groups: [] };
}

export function loadData(storage: Pick<Storage, "getItem" | "setItem">): AppData {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return emptyData();
  try {
    return parseData(JSON.parse(raw));
  } catch {
    storage.setItem(`${STORAGE_KEY}:unreadable`, raw);
    return emptyData();
  }
}

export function saveData(storage: Pick<Storage, "setItem">, data: AppData): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(data));
}
