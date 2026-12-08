import { SimulationPage } from './types';

export interface SeasonTributeRecord {
  key: string; // normalized lowercase name
  name: string;
  lastDistrict: number;
  avatarUrl?: string;
  gamesPlayed: number;
  wins: number;
  totalKills: number;
  totalRomances: number;
  totalBetrayals: number;
  placementSum: number;
  bestPlacement: number;
}

export interface SeasonStatsStore {
  gamesPlayed: number;
  recordedGameIds: string[];
  tributes: Record<string, SeasonTributeRecord>;
}

const STORAGE_KEY = 'uhg_season_stats_v1';

export function loadSeasonStats(): SeasonStatsStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { gamesPlayed: 0, recordedGameIds: [], tributes: {} };
    const parsed = JSON.parse(raw) as SeasonStatsStore;
    if (!parsed || typeof parsed.gamesPlayed !== 'number' || !parsed.tributes) {
      return { gamesPlayed: 0, recordedGameIds: [], tributes: {} };
    }
    return {
      gamesPlayed: parsed.gamesPlayed,
      recordedGameIds: Array.isArray(parsed.recordedGameIds) ? parsed.recordedGameIds : [],
      tributes: parsed.tributes,
    };
  } catch {
    return { gamesPlayed: 0, recordedGameIds: [], tributes: {} };
  }
}

export function saveSeasonStats(store: SeasonStatsStore): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearSeasonStats(): SeasonStatsStore {
  const empty: SeasonStatsStore = { gamesPlayed: 0, recordedGameIds: [], tributes: {} };
  saveSeasonStats(empty);
  return empty;
}

export function recordCompletedGameToSeason(
  resultsPage: SimulationPage,
  gameSessionId: string
): SeasonStatsStore {
  const store = loadSeasonStats();
  if (store.recordedGameIds.includes(gameSessionId)) {
    return store;
  }

  const snapshot = resultsPage.rosterSnapshot ?? [];
  const totalTributes = snapshot.length;
  if (totalTributes === 0) return store;

  const victorIds = new Set(resultsPage.victors?.ids ?? []);
  const deathOrderById = new Map<string, number>();
  for (const d of resultsPage.allDeathsOrdered ?? []) {
    deathOrderById.set(d.tributeId, d.order);
  }

  const romanceCountById = new Map<string, number>();
  for (const r of resultsPage.allRomances ?? []) {
    romanceCountById.set(r.tributeAId, (romanceCountById.get(r.tributeAId) ?? 0) + 1);
    romanceCountById.set(r.tributeBId, (romanceCountById.get(r.tributeBId) ?? 0) + 1);
  }

  const betrayalCountById = new Map<string, number>();
  for (const b of resultsPage.allBetrayals ?? []) {
    betrayalCountById.set(b.betrayerId, (betrayalCountById.get(b.betrayerId) ?? 0) + 1);
  }

  store.gamesPlayed += 1;
  store.recordedGameIds = [...store.recordedGameIds.slice(-99), gameSessionId];

  for (const t of snapshot) {
    const key = t.name.trim().toLowerCase();
    if (!key) continue;
    const isWin = victorIds.has(t.id);
    const deathOrder = deathOrderById.get(t.id);
    const placement = isWin
      ? 1
      : deathOrder !== undefined
      ? Math.max(1, totalTributes - deathOrder + 1)
      : totalTributes;

    const existing = store.tributes[key];
    if (existing) {
      existing.name = t.name;
      existing.lastDistrict = t.district;
      if (t.avatarUrl) existing.avatarUrl = t.avatarUrl;
      existing.gamesPlayed += 1;
      existing.wins += isWin ? 1 : 0;
      existing.totalKills += t.kills;
      existing.totalRomances += romanceCountById.get(t.id) ?? 0;
      existing.totalBetrayals += betrayalCountById.get(t.id) ?? 0;
      existing.placementSum += placement;
      existing.bestPlacement = Math.min(existing.bestPlacement, placement);
    } else {
      store.tributes[key] = {
        key,
        name: t.name,
        lastDistrict: t.district,
        avatarUrl: t.avatarUrl,
        gamesPlayed: 1,
        wins: isWin ? 1 : 0,
        totalKills: t.kills,
        totalRomances: romanceCountById.get(t.id) ?? 0,
        totalBetrayals: betrayalCountById.get(t.id) ?? 0,
        placementSum: placement,
        bestPlacement: placement,
      };
    }
  }

  saveSeasonStats(store);
  return store;
}
