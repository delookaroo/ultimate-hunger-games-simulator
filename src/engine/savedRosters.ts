import {
  PreGameRelation,
  TributeSetup,
  TributesPerDistrict,
} from './types';

export interface SavedRosterEntry {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  tributesPerDistrict: TributesPerDistrict;
  includeDistrict13: boolean;
  allowCustomStatTotals: boolean;
  tributes: TributeSetup[];
  preGameRelations: PreGameRelation[];
}

const STORAGE_KEY = 'panem_saved_roster_library_v1';
export const MAX_SAVED_ROSTERS = 30;

function makeId(): string {
  return `roster_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function loadSavedRosters(): SavedRosterEntry[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedRosterEntry =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          Array.isArray(item.tributes)
      )
      .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
  } catch {
    return [];
  }
}

export function persistSavedRosters(entries: SavedRosterEntry[]): {
  ok: boolean;
  error?: string;
} {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ok: false, error: 'Local storage is unavailable in this browser.' };
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Browser storage is full. Try removing an older saved roster or using smaller custom portrait images.',
    };
  }
}

export function createSavedRosterEntry(params: {
  name: string;
  tributes: TributeSetup[];
  tributesPerDistrict: TributesPerDistrict;
  includeDistrict13: boolean;
  allowCustomStatTotals: boolean;
  preGameRelations: PreGameRelation[];
}): SavedRosterEntry {
  const now = Date.now();
  return {
    id: makeId(),
    name: params.name.trim() || 'Untitled Roster',
    createdAt: now,
    updatedAt: now,
    tributesPerDistrict: params.tributesPerDistrict,
    includeDistrict13: params.includeDistrict13,
    allowCustomStatTotals: params.allowCustomStatTotals,
    tributes: params.tributes.map((t) => ({ ...t })),
    preGameRelations: params.preGameRelations.map((r) => ({ ...r })),
  };
}

export function duplicateSavedRosterEntry(
  entry: SavedRosterEntry
): SavedRosterEntry {
  const now = Date.now();
  return {
    ...entry,
    id: makeId(),
    name: `${entry.name} (Copy)`,
    createdAt: now,
    updatedAt: now,
    tributes: entry.tributes.map((t) => ({ ...t })),
    preGameRelations: entry.preGameRelations.map((r) => ({ ...r })),
  };
}
