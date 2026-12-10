import { Courage, Morality, Pronouns, SimulationPage } from './types';

export interface SeasonTributeRecord {
  key: string; // normalized lowercase name
  name: string;
  lastDistrict: number;
  avatarUrl?: string;
  pronouns?: Pronouns;
  str?: number;
  dex?: number;
  int?: number;
  cha?: number;
  morality?: Morality;
  courage?: Courage;
  gamesPlayed: number;
  wins: number;
  totalKills: number;
  totalRomances: number;
  totalBetrayals: number;
  totalGoodDeeds: number;
  totalBadDeeds: number;
  totalSex: number;
  totalAffairs: number;
  totalFundsReceived: number;
  totalTrophies: number;
  placementSum: number;
  bestPlacement: number;
}

export interface SeasonStatsStore {
  gamesPlayed: number;
  recordedGameIds: string[];
  tributes: Record<string, SeasonTributeRecord>;
}

export type SeasonSortKey =
  | 'name'
  | 'gamesPlayed'
  | 'wins'
  | 'totalKills'
  | 'totalRomances'
  | 'totalSex'
  | 'totalAffairs'
  | 'totalBetrayals'
  | 'totalGoodDeeds'
  | 'totalBadDeeds'
  | 'totalFundsReceived'
  | 'totalTrophies'
  | 'avgPlace';

export type SortDirection = 'asc' | 'desc';

export const SEASON_SORT_COLUMNS: {
  key: SeasonSortKey;
  label: string;
  align: 'left' | 'right';
}[] = [
  { key: 'name', label: 'Tribute', align: 'left' },
  { key: 'gamesPlayed', label: 'Games', align: 'right' },
  { key: 'wins', label: 'Wins', align: 'right' },
  { key: 'totalKills', label: 'Kills', align: 'right' },
  { key: 'totalRomances', label: 'Romances', align: 'right' },
  { key: 'totalSex', label: 'Sex', align: 'right' },
  { key: 'totalAffairs', label: 'Affairs', align: 'right' },
  { key: 'totalBetrayals', label: 'Betrayals', align: 'right' },
  { key: 'totalGoodDeeds', label: 'Good', align: 'right' },
  { key: 'totalBadDeeds', label: 'Bad', align: 'right' },
  { key: 'totalFundsReceived', label: 'Funds', align: 'right' },
  { key: 'totalTrophies', label: 'Trophies', align: 'right' },
  { key: 'avgPlace', label: 'Avg Place', align: 'right' },
];

export function getDefaultSeasonSortDirection(key: SeasonSortKey): SortDirection {
  return key === 'name' || key === 'avgPlace' ? 'asc' : 'desc';
}

export function sortSeasonRecords(
  records: SeasonTributeRecord[],
  sortKey: SeasonSortKey,
  sortDir: SortDirection
): SeasonTributeRecord[] {
  const getAvgPlace = (rec: SeasonTributeRecord) =>
    rec.placementSum / Math.max(1, rec.gamesPlayed);

  const getNumericValue = (rec: SeasonTributeRecord, key: Exclude<SeasonSortKey, 'name'>): number => {
    switch (key) {
      case 'gamesPlayed':
        return rec.gamesPlayed;
      case 'wins':
        return rec.wins;
      case 'totalKills':
        return rec.totalKills;
      case 'totalRomances':
        return rec.totalRomances;
      case 'totalSex':
        return rec.totalSex ?? 0;
      case 'totalAffairs':
        return rec.totalAffairs ?? 0;
      case 'totalBetrayals':
        return rec.totalBetrayals;
      case 'totalGoodDeeds':
        return rec.totalGoodDeeds ?? 0;
      case 'totalBadDeeds':
        return rec.totalBadDeeds ?? 0;
      case 'totalFundsReceived':
        return rec.totalFundsReceived ?? 0;
      case 'totalTrophies':
        return rec.totalTrophies ?? 0;
      case 'avgPlace':
        return getAvgPlace(rec);
    }
  };

  const dirMul = sortDir === 'asc' ? 1 : -1;

  return [...records].sort((a, b) => {
    let primary = 0;
    if (sortKey === 'name') {
      primary = a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }) * dirMul;
    } else {
      const diff = getNumericValue(a, sortKey) - getNumericValue(b, sortKey);
      if (Math.abs(diff) > 1e-9) {
        primary = diff * dirMul;
      }
    }
    if (primary !== 0) return primary;

    // Deterministic tie-breakers
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (b.totalKills !== a.totalKills) return b.totalKills - a.totalKills;
    const avgDiff = getAvgPlace(a) - getAvgPlace(b);
    if (Math.abs(avgDiff) > 1e-9) return avgDiff;
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  });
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
    const normalizedTributes: Record<string, SeasonTributeRecord> = {};
    for (const [k, rec] of Object.entries(parsed.tributes)) {
      if (!rec) continue;
      normalizedTributes[k] = {
        ...rec,
        totalGoodDeeds: rec.totalGoodDeeds ?? 0,
        totalBadDeeds: rec.totalBadDeeds ?? 0,
        totalSex: rec.totalSex ?? 0,
        totalAffairs: rec.totalAffairs ?? 0,
        totalFundsReceived: rec.totalFundsReceived ?? 0,
        totalTrophies: rec.totalTrophies ?? 0,
      };
    }
    return {
      gamesPlayed: parsed.gamesPlayed,
      recordedGameIds: Array.isArray(parsed.recordedGameIds) ? parsed.recordedGameIds : [],
      tributes: normalizedTributes,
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

export function getSeasonRecordByName(
  store: SeasonStatsStore,
  name: string
): SeasonTributeRecord | undefined {
  const key = name.trim().toLowerCase();
  if (!key) return undefined;
  return store.tributes[key];
}

export function removeSeasonTribute(key: string): SeasonStatsStore {
  const store = loadSeasonStats();
  if (store.tributes[key]) {
    const nextTributes = { ...store.tributes };
    delete nextTributes[key];
    const nextStore: SeasonStatsStore = {
      ...store,
      tributes: nextTributes,
      gamesPlayed:
        Object.keys(nextTributes).length === 0 ? 0 : store.gamesPlayed,
    };
    saveSeasonStats(nextStore);
    return nextStore;
  }
  return store;
}

export function upsertTributeSeasonRecord(
  record: SeasonTributeRecord
): SeasonStatsStore {
  return upsertBatchTributeSeasonRecords([record]);
}

export function upsertBatchTributeSeasonRecords(
  records: SeasonTributeRecord[]
): SeasonStatsStore {
  const store = loadSeasonStats();
  if (records.length === 0) return store;

  const nextTributes: Record<string, SeasonTributeRecord> = {
    ...store.tributes,
  };
  let maxGames = store.gamesPlayed;

  for (const record of records) {
    const key = record.name.trim().toLowerCase();
    if (!key || record.gamesPlayed <= 0) continue;
    nextTributes[key] = {
      ...record,
      key,
      name: record.name.trim(),
      totalGoodDeeds: record.totalGoodDeeds ?? 0,
      totalBadDeeds: record.totalBadDeeds ?? 0,
      totalSex: record.totalSex ?? 0,
      totalAffairs: record.totalAffairs ?? 0,
      totalFundsReceived: record.totalFundsReceived ?? 0,
      totalTrophies: record.totalTrophies ?? 0,
    };
    if (record.gamesPlayed > maxGames) {
      maxGames = record.gamesPlayed;
    }
  }

  const nextStore: SeasonStatsStore = {
    ...store,
    gamesPlayed: maxGames,
    tributes: nextTributes,
  };
  saveSeasonStats(nextStore);
  return nextStore;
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

  const trophyCountById = new Map<string, number>();
  for (const award of resultsPage.allTrophies ?? []) {
    for (const w of award.winners ?? []) {
      trophyCountById.set(w.tributeId, (trophyCountById.get(w.tributeId) ?? 0) + 1);
    }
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
    const gameGoodDeeds = t.goodDeedsGiven ?? 0;
    const gameBadDeeds = t.badDeedsCommitted ?? 0;
    const gameSex = t.sexCount ?? 0;
    const gameAffairs = t.affairsCount ?? 0;
    const gameFunds = Math.round((t.totalDonationFunds ?? 0) * 10) / 10;
    const gameTrophies = trophyCountById.get(t.id) ?? 0;

    const existing = store.tributes[key];
    if (existing) {
      existing.name = t.name;
      existing.lastDistrict = t.district;
      existing.avatarUrl = t.avatarUrl;
      existing.pronouns = t.pronouns;
      existing.str = t.initialStr;
      existing.dex = t.initialDex;
      existing.int = t.initialInt;
      existing.cha = t.initialCha;
      existing.morality = t.morality;
      existing.courage = t.courage;
      existing.gamesPlayed += 1;
      existing.wins += isWin ? 1 : 0;
      existing.totalKills += t.kills;
      existing.totalRomances += romanceCountById.get(t.id) ?? 0;
      existing.totalBetrayals += betrayalCountById.get(t.id) ?? 0;
      existing.totalGoodDeeds = (existing.totalGoodDeeds ?? 0) + gameGoodDeeds;
      existing.totalBadDeeds = (existing.totalBadDeeds ?? 0) + gameBadDeeds;
      existing.totalSex = (existing.totalSex ?? 0) + gameSex;
      existing.totalAffairs = (existing.totalAffairs ?? 0) + gameAffairs;
      existing.totalFundsReceived =
        Math.round(((existing.totalFundsReceived ?? 0) + gameFunds) * 10) / 10;
      existing.totalTrophies = (existing.totalTrophies ?? 0) + gameTrophies;
      existing.placementSum += placement;
      existing.bestPlacement = Math.min(existing.bestPlacement, placement);
    } else {
      store.tributes[key] = {
        key,
        name: t.name,
        lastDistrict: t.district,
        avatarUrl: t.avatarUrl,
        pronouns: t.pronouns,
        str: t.initialStr,
        dex: t.initialDex,
        int: t.initialInt,
        cha: t.initialCha,
        morality: t.morality,
        courage: t.courage,
        gamesPlayed: 1,
        wins: isWin ? 1 : 0,
        totalKills: t.kills,
        totalRomances: romanceCountById.get(t.id) ?? 0,
        totalBetrayals: betrayalCountById.get(t.id) ?? 0,
        totalGoodDeeds: gameGoodDeeds,
        totalBadDeeds: gameBadDeeds,
        totalSex: gameSex,
        totalAffairs: gameAffairs,
        totalFundsReceived: gameFunds,
        totalTrophies: gameTrophies,
        placementSum: placement,
        bestPlacement: placement,
      };
    }
  }

  saveSeasonStats(store);
  return store;
}
