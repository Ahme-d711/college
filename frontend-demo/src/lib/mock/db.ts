import type { DB } from "../types";
import { buildSeed, DB_VERSION } from "./seed";

const KEY = "collegecare.db";
let cache: DB | null = null;

export function loadDB(): DB {
  if (cache) return cache;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DB;
        if (parsed.version === DB_VERSION) {
          cache = parsed;
          return cache;
        }
      }
    } catch {
      /* corrupted — reseed */
    }
  }
  cache = buildSeed();
  saveDB(cache);
  return cache;
}

export function saveDB(db: DB) {
  cache = db;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(db));
  } catch (e) {
    console.warn("[mock-db] could not persist", e);
  }
}

export function resetDB() {
  cache = buildSeed();
  saveDB(cache);
}

export function nextId(db: DB, prefix: string) {
  db.seq += 1;
  return `${prefix}-${db.seq}-${Math.random().toString(36).slice(2, 7)}`;
}
