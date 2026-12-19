import { ArenaThemeId, Courage, Morality, Pronouns, SimulationPage, TributeBadgeId } from './types';
import {
  applyCareerBadgesToRecord,
  evaluateSingleGameBadgesForTribute,
  sanitizeBadgeList,
} from './badgesAndAchievements';

export interface SeasonTributeRecord {
  key: string; // normalized lowercase name
  name: string;
  lastDistrict: number;
  avatarUrl?: string;
  nameColor?: string;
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
  currentWinStreak?: number;
  bestWinStreak?: number;
  bestSingleGameKills?: number;
  bestSingleGameRomances?: number;
  bestSingleGameSex?: number;
  bestSingleGameTrophies?: number;
  bestPeakPopularity?: number;
  bestPeakCombatScore?: number;
  maxSimultaneousHaters?: number;
  bestSingleGameDaysSurvived?: number;
  bestSingleGameGoodDeeds?: number;
  bestSingleGameBadDeeds?: number;
  bestSingleGameBetrayals?: number;
  bestSingleGamePolyculeSize?: number;
  bestSingleGameFunds?: number;
  winningBiomes?: ArenaThemeId[];
  direWolvesSlain?: number;
  bloodMoonKills?: number;
  perfectTwelves?: number;
  zeroScores?: number;
  trainingScoreSum?: number;
  trainingScoreGames?: number;
  victorQuellWins?: number;
  badges?: TributeBadgeId[];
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
  | 'badges'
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
  { key: 'badges', label: 'Badges', align: 'right' },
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
      case 'badges':
        return rec.badges?.length ?? 0;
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

function normalizeSeasonRecord(rec: SeasonTributeRecord): SeasonTributeRecord {
  const normalized: SeasonTributeRecord = {
    ...rec,
    totalGoodDeeds: rec.totalGoodDeeds ?? 0,
    totalBadDeeds: rec.totalBadDeeds ?? 0,
    totalSex: rec.totalSex ?? 0,
    totalAffairs: rec.totalAffairs ?? 0,
    totalFundsReceived: rec.totalFundsReceived ?? 0,
    totalTrophies: rec.totalTrophies ?? 0,
    currentWinStreak: rec.currentWinStreak ?? 0,
    bestWinStreak: Math.max(rec.bestWinStreak ?? 0, rec.currentWinStreak ?? 0),
    bestSingleGameKills: rec.bestSingleGameKills ?? 0,
    bestSingleGameRomances: rec.bestSingleGameRomances ?? 0,
    bestSingleGameSex: rec.bestSingleGameSex ?? 0,
    bestSingleGameTrophies: rec.bestSingleGameTrophies ?? 0,
    bestPeakPopularity: rec.bestPeakPopularity ?? 0,
    bestPeakCombatScore: rec.bestPeakCombatScore ?? 0,
    maxSimultaneousHaters: rec.maxSimultaneousHaters ?? 0,
    bestSingleGameDaysSurvived: rec.bestSingleGameDaysSurvived ?? 0,
    bestSingleGameGoodDeeds: rec.bestSingleGameGoodDeeds ?? 0,
    bestSingleGameBadDeeds: rec.bestSingleGameBadDeeds ?? 0,
    bestSingleGameBetrayals: rec.bestSingleGameBetrayals ?? 0,
    bestSingleGamePolyculeSize: rec.bestSingleGamePolyculeSize ?? 0,
    bestSingleGameFunds: rec.bestSingleGameFunds ?? 0,
    winningBiomes: Array.isArray(rec.winningBiomes) ? Array.from(new Set(rec.winningBiomes)) : [],
    direWolvesSlain: rec.direWolvesSlain ?? 0,
    bloodMoonKills: rec.bloodMoonKills ?? 0,
    perfectTwelves: rec.perfectTwelves ?? 0,
    zeroScores: rec.zeroScores ?? 0,
    trainingScoreSum: rec.trainingScoreSum ?? 0,
    trainingScoreGames: rec.trainingScoreGames ?? 0,
    victorQuellWins: rec.victorQuellWins ?? 0,
    badges: sanitizeBadgeList(rec.badges),
  };
  applyCareerBadgesToRecord(normalized);
  return normalized;
}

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
      normalizedTributes[k] = normalizeSeasonRecord(rec);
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
    nextTributes[key] = normalizeSeasonRecord({
      ...record,
      key,
      name: record.name.trim(),
    });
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
  const deathPhaseById = new Map<string, string>();
  for (const d of resultsPage.allDeathsOrdered ?? []) {
    deathOrderById.set(d.tributeId, d.order);
    deathPhaseById.set(d.tributeId, d.phaseLabel);
  }
  const daysLasted = Math.max(1, resultsPage.dayNumber || 1);
  const parseDeathDay = (phaseLabel: string | undefined): number => {
    if (!phaseLabel) return daysLasted;
    if (/bloodbath/i.test(phaseLabel)) return 1;
    const m = /(?:Day|Night)\s+(\d+)/i.exec(phaseLabel);
    return m ? Math.max(1, Number(m[1]) || 1) : daysLasted;
  };

  const romanceCountById = new Map<string, number>();
  const polyculeSizeById = new Map<string, number>();
  for (const r of resultsPage.allRomances ?? []) {
    const participants = Array.from(
      new Set([r.tributeAId, r.tributeBId, ...(r.allMemberIds ?? []), ...(r.memberIds ?? [])])
    );
    const polySize = Math.max(r.maxMemberCount ?? 2, participants.length);
    for (const pid of participants) {
      romanceCountById.set(pid, (romanceCountById.get(pid) ?? 0) + 1);
      polyculeSizeById.set(pid, Math.max(polyculeSizeById.get(pid) ?? 0, polySize));
    }
  }

  const betrayalCountById = new Map<string, number>();
  for (const b of resultsPage.allBetrayals ?? []) {
    betrayalCountById.set(b.betrayerId, (betrayalCountById.get(b.betrayerId) ?? 0) + 1);
  }

  const trophyCountById = new Map<string, number>();
  const darwinWinnerIds = new Set<string>();
  for (const award of resultsPage.allTrophies ?? []) {
    for (const w of award.winners ?? []) {
      trophyCountById.set(w.tributeId, (trophyCountById.get(w.tributeId) ?? 0) + 1);
      if (award.id === 'darwin_award') {
        darwinWinnerIds.add(w.tributeId);
      }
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
    const gameRomances = romanceCountById.get(t.id) ?? 0;
    const gameBetrayals = betrayalCountById.get(t.id) ?? 0;
    const gamePolycule = polyculeSizeById.get(t.id) ?? 0;
    const gameDaysSurvived = isWin ? daysLasted : parseDeathDay(deathPhaseById.get(t.id));
    const gbs = t.gameBadgeStats;
    const gamePeakPop = Math.round((gbs?.highestPopularity ?? t.popularity ?? 0) * 10) / 10;
    const gamePeakCombat = gbs?.highestCombatScore ?? 0;
    const gameMaxHaters = gbs?.maxSimultaneousHaters ?? 0;
    const singleGameBadges =
      t.earnedBadgesThisGame && t.earnedBadgesThisGame.length > 0
        ? t.earnedBadgesThisGame
        : evaluateSingleGameBadgesForTribute({
            snapshot: t,
            isWin,
            placement,
            gameRomances,
            gameSex,
            gameTrophies,
            wonDarwinAward: darwinWinnerIds.has(t.id),
            isFullVictorQuell: Boolean(resultsPage.isFullVictorQuell),
          });
    const gameBiome: ArenaThemeId = resultsPage.arenaThemeId ?? 'classic';
    const gameTrainingScore = t.trainingScore ?? gbs?.trainingScore;
    const gameBloodMoonKills = t.bloodMoonKills ?? gbs?.bloodMoonKills ?? 0;
    const gameKilledDireWolf = Boolean(t.killedDireWolf || gbs?.killedDireWolf);
    const isVictorQuellWin = isWin && Boolean(resultsPage.isFullVictorQuell);

    const existing = store.tributes[key];
    const prevBadges = new Set<TributeBadgeId>(existing?.badges ?? []);

    if (existing) {
      existing.name = t.name;
      existing.lastDistrict = t.district;
      existing.avatarUrl = t.avatarUrl;
      if (t.nameColor) existing.nameColor = t.nameColor;
      existing.pronouns = t.pronouns;
      existing.str = t.initialStr;
      existing.dex = t.initialDex;
      existing.int = t.initialInt;
      existing.cha = t.initialCha;
      existing.morality = t.morality;
      existing.courage = t.courage;
      existing.gamesPlayed += 1;
      existing.wins += isWin ? 1 : 0;
      existing.currentWinStreak = isWin ? (existing.currentWinStreak ?? 0) + 1 : 0;
      existing.bestWinStreak = Math.max(
        existing.bestWinStreak ?? 0,
        existing.currentWinStreak
      );
      existing.totalKills += t.kills;
      existing.totalRomances += gameRomances;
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
      existing.bestSingleGameKills = Math.max(existing.bestSingleGameKills ?? 0, t.kills);
      existing.bestSingleGameRomances = Math.max(
        existing.bestSingleGameRomances ?? 0,
        gameRomances
      );
      existing.bestSingleGameSex = Math.max(existing.bestSingleGameSex ?? 0, gameSex);
      existing.bestSingleGameTrophies = Math.max(
        existing.bestSingleGameTrophies ?? 0,
        gameTrophies
      );
      existing.bestPeakPopularity = Math.max(
        existing.bestPeakPopularity ?? 0,
        gamePeakPop
      );
      existing.bestPeakCombatScore = Math.max(
        existing.bestPeakCombatScore ?? 0,
        gamePeakCombat
      );
      existing.maxSimultaneousHaters = Math.max(
        existing.maxSimultaneousHaters ?? 0,
        gameMaxHaters
      );
      existing.bestSingleGameDaysSurvived = Math.max(
        existing.bestSingleGameDaysSurvived ?? 0,
        gameDaysSurvived
      );
      existing.bestSingleGameGoodDeeds = Math.max(
        existing.bestSingleGameGoodDeeds ?? 0,
        gameGoodDeeds
      );
      existing.bestSingleGameBadDeeds = Math.max(
        existing.bestSingleGameBadDeeds ?? 0,
        gameBadDeeds
      );
      existing.bestSingleGameBetrayals = Math.max(
        existing.bestSingleGameBetrayals ?? 0,
        gameBetrayals
      );
      existing.bestSingleGamePolyculeSize = Math.max(
        existing.bestSingleGamePolyculeSize ?? 0,
        gamePolycule
      );
      existing.bestSingleGameFunds = Math.max(
        existing.bestSingleGameFunds ?? 0,
        gameFunds
      );
      if (isWin) {
        const prevBiomes = new Set<ArenaThemeId>(existing.winningBiomes ?? []);
        prevBiomes.add(gameBiome);
        existing.winningBiomes = Array.from(prevBiomes);
      }
      if (gameKilledDireWolf) {
        existing.direWolvesSlain = (existing.direWolvesSlain ?? 0) + 1;
      }
      if (gameBloodMoonKills > 0) {
        existing.bloodMoonKills = (existing.bloodMoonKills ?? 0) + gameBloodMoonKills;
      }
      if (typeof gameTrainingScore === 'number') {
        existing.trainingScoreSum = (existing.trainingScoreSum ?? 0) + gameTrainingScore;
        existing.trainingScoreGames = (existing.trainingScoreGames ?? 0) + 1;
        if (gameTrainingScore === 12) existing.perfectTwelves = (existing.perfectTwelves ?? 0) + 1;
        if (gameTrainingScore === 0) existing.zeroScores = (existing.zeroScores ?? 0) + 1;
      }
      if (isVictorQuellWin) {
        existing.victorQuellWins = (existing.victorQuellWins ?? 0) + 1;
      }
      const mergedBadges = new Set<TributeBadgeId>([
        ...(existing.badges ?? []),
        ...singleGameBadges,
      ]);
      existing.badges = Array.from(mergedBadges);
      applyCareerBadgesToRecord(existing);

      const newlyUnlockedCareer = (existing.badges ?? []).filter((b) => !prevBadges.has(b));
      t.earnedBadgesThisGame = Array.from(
        new Set<TributeBadgeId>([...singleGameBadges, ...newlyUnlockedCareer])
      );
    } else {
      const created: SeasonTributeRecord = {
        key,
        name: t.name,
        lastDistrict: t.district,
        avatarUrl: t.avatarUrl,
        nameColor: t.nameColor,
        pronouns: t.pronouns,
        str: t.initialStr,
        dex: t.initialDex,
        int: t.initialInt,
        cha: t.initialCha,
        morality: t.morality,
        courage: t.courage,
        gamesPlayed: 1,
        wins: isWin ? 1 : 0,
        currentWinStreak: isWin ? 1 : 0,
        bestWinStreak: isWin ? 1 : 0,
        totalKills: t.kills,
        totalRomances: gameRomances,
        totalBetrayals: betrayalCountById.get(t.id) ?? 0,
        totalGoodDeeds: gameGoodDeeds,
        totalBadDeeds: gameBadDeeds,
        totalSex: gameSex,
        totalAffairs: gameAffairs,
        totalFundsReceived: gameFunds,
        totalTrophies: gameTrophies,
        placementSum: placement,
        bestPlacement: placement,
        bestSingleGameKills: t.kills,
        bestSingleGameRomances: gameRomances,
        bestSingleGameSex: gameSex,
        bestSingleGameTrophies: gameTrophies,
        bestPeakPopularity: gamePeakPop,
        bestPeakCombatScore: gamePeakCombat,
        maxSimultaneousHaters: gameMaxHaters,
        bestSingleGameDaysSurvived: gameDaysSurvived,
        bestSingleGameGoodDeeds: gameGoodDeeds,
        bestSingleGameBadDeeds: gameBadDeeds,
        bestSingleGameBetrayals: gameBetrayals,
        bestSingleGamePolyculeSize: gamePolycule,
        bestSingleGameFunds: gameFunds,
        winningBiomes: isWin ? [gameBiome] : [],
        direWolvesSlain: gameKilledDireWolf ? 1 : 0,
        bloodMoonKills: gameBloodMoonKills,
        perfectTwelves: gameTrainingScore === 12 ? 1 : 0,
        zeroScores: gameTrainingScore === 0 ? 1 : 0,
        trainingScoreSum: typeof gameTrainingScore === 'number' ? gameTrainingScore : 0,
        trainingScoreGames: typeof gameTrainingScore === 'number' ? 1 : 0,
        victorQuellWins: isVictorQuellWin ? 1 : 0,
        badges: [...singleGameBadges],
      };
      applyCareerBadgesToRecord(created);
      store.tributes[key] = created;
      t.earnedBadgesThisGame = Array.from(
        new Set<TributeBadgeId>([...singleGameBadges, ...(created.badges ?? [])])
      );
    }
  }

  saveSeasonStats(store);
  return store;
}

