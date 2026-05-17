import type { Lucid, LucidSnapshot } from '../Lucid';

export function serializeSnapshot(lucid: Lucid): string {
  return JSON.stringify(lucid.dump(), null, 2);
}

export function deserializeSnapshot(json: string): LucidSnapshot {
  return JSON.parse(json) as LucidSnapshot;
}

export function saveToLocalStorage(key: string, lucid: Lucid): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(key, serializeSnapshot(lucid));
}

export function loadFromLocalStorage(key: string): LucidSnapshot | null {
  if (typeof localStorage === 'undefined') return null;
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return deserializeSnapshot(raw);
  } catch {
    return null;
  }
}
