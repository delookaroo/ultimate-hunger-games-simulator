import { SeasonStatsStore, SeasonTributeRecord } from './seasonStats';
import {
  Courage,
  Morality,
  Pronouns,
  SimulationPage,
  TributeBadgeId,
} from './types';
import { sanitizeBadgeList } from './badgesAndAchievements';

export type HallOfFameRecordId =
  | 'most_kills_single_game'
  | 'longest_game'
  | 'shortest_game'
  | 'deadliest_bloodbath'
  | 'largest_polycule'
  | 'deadliest_betrayal'
  | 'most_good_deeds_single_game'
  | 'most_bad_deeds_single_game'
  | 'most_trophies_single_game'
  | 'highest_popularity'
  | 'highest_combat_score'
  | 'most_funds_single_game'
  | 'most_romances_single_game'
  | 'most_sex_single_game'
  | 'most_haters_at_once';

export interface HallOfFameRecordDefinition {
  id: HallOfFameRecordId;
  title: string;
  unit: string;
  direction: 'max' | 'min';
  description: string;
}

export const HALL_OF_FAME_RECORD_DEFINITIONS: HallOfFameRecordDefinition[] = [
  {
    id: 'most_kills_single_game',
    title: 'Most Kills in One Game',
    unit: 'kills',
    direction: 'max',
    description: 'Highest single-game kill total by a tribute.',
  },
  {
    id: 'longest_game',
    title: 'Longest Games',
    unit: 'days',
    direction: 'max',
    description: 'Most days elapsed before a victor was crowned.',
  },
  {
    id: 'shortest_game',
    title: 'Shortest Games',
    unit: 'days',
    direction: 'min',
    description: 'Fewest days elapsed from Bloodbath to finale.',
  },
  {
    id: 'deadliest_bloodbath',
    title: 'Deadliest Bloodbath',
    unit: 'deaths',
    direction: 'max',
    description: 'Most tributes killed during a single Bloodbath.',
  },
  {
    id: 'largest_polycule',
    title: 'Largest Polycule',
    unit: 'tributes',
    direction: 'max',
    description: 'Most tributes in a single romantic relationship.',
  },
  {
    id: 'deadliest_betrayal',
    title: 'Deadliest Betrayal',
    unit: 'deaths',
    direction: 'max',
    description: 'Most deaths caused by a single betrayal event.',
  },
  {
    id: 'most_good_deeds_single_game',
    title: 'Most Good Deeds (One Game)',
    unit: 'deeds',
    direction: 'max',
    description: 'Highest good deeds recorded by one tribute in a single game.',
  },
  {
    id: 'most_bad_deeds_single_game',
    title: 'Most Bad Deeds (One Game)',
    unit: 'deeds',
    direction: 'max',
    description: 'Highest bad deeds recorded by one tribute in a single game.',
  },
  {
    id: 'most_trophies_single_game',
    title: 'Most Trophies (One Game)',
    unit: 'trophies',
    direction: 'max',
    description: 'Most end-of-game trophies won by one tribute in a single game.',
  },
  {
    id: 'highest_popularity',
    title: 'Highest Peak Popularity',
    unit: 'pop',
    direction: 'max',
    description: 'Highest Capitol popularity score reached in a single game.',
  },
  {
    id: 'highest_combat_score',
    title: 'Highest Combat Score',
    unit: 'score',
    direction: 'max',
    description: 'Highest peak combat score reached by a tribute.',
  },
  {
    id: 'most_funds_single_game',
    title: 'Most Sponsor Funds (One Game)',
    unit: 'funds',
    direction: 'max',
    description: 'Most Capitol sponsor funds received by one tribute in a game.',
  },
  {
    id: 'most_romances_single_game',
    title: 'Most Romances (One Game)',
    unit: 'romances',
    direction: 'max',
    description: 'Most separate romances a tribute entered in a single game.',
  },
  {
    id: 'most_sex_single_game',
    title: 'Most Intimate Encounters',
    unit: 'times',
    direction: 'max',
    description: 'Most times a tribute had sex in a single game.',
  },
  {
    id: 'most_haters_at_once',
    title: 'Most Simultaneous Haters',
    unit: 'haters',
    direction: 'max',
    description: 'Most tributes hating one tribute at the same time.',
  },
];

export interface HallOfFameSingleGameRecord {
  id: HallOfFameRecordId;
  value: number;
  holderName: string;
  holderDistrict?: number;
  gameNumber: number;
  achievedAt: string;
  detail?: string;
}

export interface HallOfFameVictorEntry {
  gameNumber: number;
  gameSessionId: string;
  completedAt: string;
  startingTributeCount: number;
  daysLasted: number;
  finalEventType?: string | null;
  resolutionText: string;
  victors: {
    name: string;
    district: number;
    kills: number;
    avatarUrl?: string;
  }[];
  isNoVictor: boolean;
}

export interface HallOfFameTributeVictory {
  gameNumber: number;
  completedAt: string;
  district: number;
  kills: number;
  daysLasted: number;
  coVictors?: string[];
}

export interface HallOfFameLegendRecord {
  key: string;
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
  bestWinStreak: number;
  totalKills: number;
  totalRomances: number;
  totalSex: number;
  totalAffairs: number;
  totalBetrayals: number;
  totalGoodDeeds: number;
  totalBadDeeds: number;
  totalFundsReceived: number;
  totalTrophies: number;
  bestPlacement: number;
  bestSingleGameKills: number;
  bestSingleGameDaysSurvived: number;
  bestSingleGameGoodDeeds: number;
  bestSingleGameBadDeeds: number;
  bestSingleGameBetrayals: number;
  bestSingleGamePolyculeSize: number;
  bestSingleGameFunds: number;
  bestSingleGameRomances: number;
  bestSingleGameSex: number;
  bestSingleGameTrophies: number;
  bestPeakPopularity: number;
  bestPeakCombatScore: number;
  maxSimultaneousHaters: number;
  badges: TributeBadgeId[];
  inducted: boolean;
  inductedAt?: string;
  inductionReasons: string[];
  victoryHistory: HallOfFameTributeVictory[];
}

export interface ExportedTributeHallOfFame {
  inducted: boolean;
  inductedAt?: string;
  inductionReasons?: string[];
  bestSingleGameDaysSurvived?: number;
  bestSingleGameGoodDeeds?: number;
  bestSingleGameBadDeeds?: number;
  bestSingleGameBetrayals?: number;
  bestSingleGamePolyculeSize?: number;
  bestSingleGameFunds?: number;
  victoryHistory?: HallOfFameTributeVictory[];
}

export interface HallOfFameStore {
  gamesRecorded: number;
  recordedGameIds: string[];
  pastVictors: HallOfFameVictorEntry[];
  records: Partial<Record<HallOfFameRecordId, HallOfFameSingleGameRecord>>;
  /** Permanent tribute archive (stores victory histories + inducted legends even after Season Stats reset). */
  tributes: Record<string, HallOfFameLegendRecord>;
}

const HALL_OF_FAME_STORAGE_KEY = 'uhg_hall_of_fame_v1';

export function createEmptyHallOfFameStore(): HallOfFameStore {
  return {
    gamesRecorded: 0,
    recordedGameIds: [],
    pastVictors: [],
    records: {},
    tributes: {},
  };
}

export function computeInductionReasons(rec: {
  wins: number;
  bestWinStreak: number;
  totalKills: number;
  badges: TributeBadgeId[];
}): string[] {
  const reasons: string[] = [];
  if (rec.wins >= 3) reasons.push(`${rec.wins} Career Wins`);
  if (rec.bestWinStreak >= 2) reasons.push(`Back-to-Back Victor (${rec.bestWinStreak} Streak)`);
  if (rec.totalKills >= 50) reasons.push(`${rec.totalKills} Career Kills`);
  if ((rec.badges?.length ?? 0) >= 10) reasons.push(`${rec.badges.length} Tribute Badges`);
  return reasons;
}

export function loadHallOfFame(): HallOfFameStore {
  try {
    const raw = window.localStorage.getItem(HALL_OF_FAME_STORAGE_KEY);
    if (!raw) return createEmptyHallOfFameStore();
    const parsed = JSON.parse(raw) as Partial<HallOfFameStore>;
    if (!parsed || typeof parsed !== 'object') return createEmptyHallOfFameStore();
    const tributes: Record<string, HallOfFameLegendRecord> = {};
    if (parsed.tributes && typeof parsed.tributes === 'object') {
      for (const [k, rec] of Object.entries(parsed.tributes)) {
        if (!rec || typeof rec !== 'object') continue;
        const badges = sanitizeBadgeList(rec.badges);
        const reasons =
          Array.isArray(rec.inductionReasons) && rec.inductionReasons.length > 0
            ? rec.inductionReasons
            : computeInductionReasons({
                wins: rec.wins ?? 0,
                bestWinStreak: rec.bestWinStreak ?? 0,
                totalKills: rec.totalKills ?? 0,
                badges,
              });
        tributes[k] = {
          ...rec,
          key: k,
          badges,
          inductionReasons: reasons,
          inducted: Boolean(rec.inducted || reasons.length > 0),
          victoryHistory: Array.isArray(rec.victoryHistory) ? rec.victoryHistory : [],
        };
      }
    }
    return {
      gamesRecorded:
        typeof parsed.gamesRecorded === 'number' && parsed.gamesRecorded >= 0
          ? parsed.gamesRecorded
          : 0,
      recordedGameIds: Array.isArray(parsed.recordedGameIds)
        ? [...parsed.recordedGameIds]
        : [],
      pastVictors: Array.isArray(parsed.pastVictors) ? [...parsed.pastVictors] : [],
      records:
        parsed.records && typeof parsed.records === 'object' ? { ...parsed.records } : {},
      tributes,
    };
  } catch {
    return createEmptyHallOfFameStore();
  }
}

export function saveHallOfFame(store: HallOfFameStore): void {
  try {
    window.localStorage.setItem(HALL_OF_FAME_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearHallOfFame(): HallOfFameStore {
  const empty = createEmptyHallOfFameStore();
  saveHallOfFame(empty);
  return empty;
}

export function getHallOfFameRecordByName(
  store: HallOfFameStore,
  name: string
): HallOfFameLegendRecord | undefined {
  const key = name.trim().toLowerCase();
  if (!key) return undefined;
  return store.tributes[key];
}

export function buildExportedHallOfFameForTribute(
  hofStore: HallOfFameStore,
  name: string,
  seasonRecord?: SeasonTributeRecord
): ExportedTributeHallOfFame | undefined {
  const hof = getHallOfFameRecordByName(hofStore, name);
  const hasSeasonHofStats =
    seasonRecord &&
    ((seasonRecord.bestSingleGameDaysSurvived ?? 0) > 0 ||
      (seasonRecord.bestSingleGameGoodDeeds ?? 0) > 0 ||
      (seasonRecord.bestSingleGameBadDeeds ?? 0) > 0 ||
      (seasonRecord.bestSingleGameBetrayals ?? 0) > 0 ||
      (seasonRecord.bestSingleGamePolyculeSize ?? 0) > 0 ||
      (seasonRecord.bestSingleGameFunds ?? 0) > 0);

  if (!hof && !hasSeasonHofStats) return undefined;

  return {
    inducted: Boolean(hof?.inducted),
    ...(hof?.inductedAt ? { inductedAt: hof.inductedAt } : {}),
    ...(hof?.inductionReasons && hof.inductionReasons.length > 0
      ? { inductionReasons: [...hof.inductionReasons] }
      : {}),
    bestSingleGameDaysSurvived: Math.max(
      hof?.bestSingleGameDaysSurvived ?? 0,
      seasonRecord?.bestSingleGameDaysSurvived ?? 0
    ),
    bestSingleGameGoodDeeds: Math.max(
      hof?.bestSingleGameGoodDeeds ?? 0,
      seasonRecord?.bestSingleGameGoodDeeds ?? 0
    ),
    bestSingleGameBadDeeds: Math.max(
      hof?.bestSingleGameBadDeeds ?? 0,
      seasonRecord?.bestSingleGameBadDeeds ?? 0
    ),
    bestSingleGameBetrayals: Math.max(
      hof?.bestSingleGameBetrayals ?? 0,
      seasonRecord?.bestSingleGameBetrayals ?? 0
    ),
    bestSingleGamePolyculeSize: Math.max(
      hof?.bestSingleGamePolyculeSize ?? 0,
      seasonRecord?.bestSingleGamePolyculeSize ?? 0
    ),
    bestSingleGameFunds: Math.max(
      hof?.bestSingleGameFunds ?? 0,
      seasonRecord?.bestSingleGameFunds ?? 0
    ),
    ...(hof?.victoryHistory && hof.victoryHistory.length > 0
      ? { victoryHistory: hof.victoryHistory.map((v) => ({ ...v })) }
      : {}),
  };
}

function tryUpdateRecord(
  store: HallOfFameStore,
  id: HallOfFameRecordId,
  value: number,
  holderName: string,
  gameNumber: number,
  achievedAt: string,
  holderDistrict?: number,
  detail?: string
): void {
  if (!Number.isFinite(value) || value <= 0) return;
  const def = HALL_OF_FAME_RECORD_DEFINITIONS.find((d) => d.id === id);
  if (!def) return;
  const existing = store.records[id];
  const beats =
    !existing ||
    (def.direction === 'max' ? value > existing.value : value < existing.value);
  if (beats) {
    store.records[id] = {
      id,
      value: Math.round(value * 10) / 10,
      holderName,
      ...(typeof holderDistrict === 'number' ? { holderDistrict } : {}),
      gameNumber,
      achievedAt,
      ...(detail ? { detail } : {}),
    };
  }
}

export function extractDayFromPhaseLabel(phaseLabel: string | null | undefined, fallbackDay: number): number {
  if (!phaseLabel) return Math.max(1, fallbackDay);
  if (/bloodbath/i.test(phaseLabel)) return 1;
  const m = /(?:Day|Night)\s+(\d+)/i.exec(phaseLabel);
  if (m) return Math.max(1, Number(m[1]) || 1);
  return Math.max(1, fallbackDay);
}

export function recordCompletedGameToHallOfFame(
  resultsPage: SimulationPage,
  gameSessionId: string,
  seasonStore: SeasonStatsStore
): HallOfFameStore {
  const store = loadHallOfFame();
  if (store.recordedGameIds.includes(gameSessionId)) {
    return store;
  }

  const snapshot = resultsPage.rosterSnapshot ?? [];
  if (snapshot.length === 0) return store;

  const nowIso = new Date().toISOString();
  store.gamesRecorded += 1;
  const gameNumber = store.gamesRecorded;
  store.recordedGameIds = [...store.recordedGameIds.slice(-199), gameSessionId];

  const daysLasted = Math.max(1, resultsPage.dayNumber || 1);
  const victorIds = new Set(resultsPage.victors?.ids ?? []);
  const victorsList = snapshot
    .filter((t) => victorIds.has(t.id))
    .map((t) => ({
      name: t.name,
      district: t.district,
      kills: t.kills,
      ...(t.avatarUrl ? { avatarUrl: t.avatarUrl } : {}),
    }));

  const pastVictorEntry: HallOfFameVictorEntry = {
    gameNumber,
    gameSessionId,
    completedAt: nowIso,
    startingTributeCount: snapshot.length,
    daysLasted,
    finalEventType: resultsPage.finalEventType ?? null,
    resolutionText:
      resultsPage.victors?.resolutionText ||
      (victorsList.length === 0
        ? 'No tribute survived the arena.'
        : `${victorsList.map((v) => v.name).join(' and ')} won the Games.`),
    victors: victorsList,
    isNoVictor: victorsList.length === 0,
  };
  store.pastVictors = [pastVictorEntry, ...store.pastVictors.slice(0, 199)];

  // Game-level records
  const gameSummaryHolder =
    victorsList.length > 0
      ? victorsList.map((v) => v.name).join(' & ')
      : `Game #${gameNumber} (No Victor)`;
  tryUpdateRecord(
    store,
    'longest_game',
    daysLasted,
    gameSummaryHolder,
    gameNumber,
    nowIso,
    victorsList.length === 1 ? victorsList[0].district : undefined,
    `${snapshot.length}-tribute game`
  );
  tryUpdateRecord(
    store,
    'shortest_game',
    daysLasted,
    gameSummaryHolder,
    gameNumber,
    nowIso,
    victorsList.length === 1 ? victorsList[0].district : undefined,
    `${snapshot.length}-tribute game`
  );

  const bbDeaths =
    resultsPage.gameAchievementFlags?.bloodbathDeaths ??
    (resultsPage.allDeathsOrdered ?? []).filter((d) => /bloodbath/i.test(d.phaseLabel)).length;
  if (bbDeaths > 0) {
    tryUpdateRecord(
      store,
      'deadliest_bloodbath',
      bbDeaths,
      `Game #${gameNumber}`,
      gameNumber,
      nowIso,
      undefined,
      `${bbDeaths} of ${snapshot.length} tributes fell in the Bloodbath`
    );
  }

  // Romance & polycule records
  const polyculeMaxByTributeId = new Map<string, number>();
  const romanceCountById = new Map<string, number>();
  for (const r of resultsPage.allRomances ?? []) {
    const memberIds = Array.from(
      new Set([r.tributeAId, r.tributeBId, ...(r.allMemberIds ?? []), ...(r.memberIds ?? [])])
    );
    const size = Math.max(r.maxMemberCount ?? 2, memberIds.length);
    for (const pid of memberIds) {
      romanceCountById.set(pid, (romanceCountById.get(pid) ?? 0) + 1);
      polyculeMaxByTributeId.set(pid, Math.max(polyculeMaxByTributeId.get(pid) ?? 0, size));
    }
    if (size >= 3) {
      const names =
        r.allMemberNames && r.allMemberNames.length > 0
          ? r.allMemberNames.join(', ')
          : `${r.tributeAName} & ${r.tributeBName}`;
      tryUpdateRecord(
        store,
        'largest_polycule',
        size,
        names,
        gameNumber,
        nowIso,
        undefined,
        `Formed in ${r.startedPhaseLabel}`
      );
    }
  }

  // Betrayal records
  const betrayalCountById = new Map<string, number>();
  for (const b of resultsPage.allBetrayals ?? []) {
    betrayalCountById.set(b.betrayerId, (betrayalCountById.get(b.betrayerId) ?? 0) + 1);
    const deathCount = b.deaths?.length ?? 0;
    if (deathCount > 0) {
      tryUpdateRecord(
        store,
        'deadliest_betrayal',
        deathCount,
        b.betrayerName,
        gameNumber,
        nowIso,
        b.betrayerDistrict,
        `${b.phaseLabel}: ${b.summary}`
      );
    }
  }

  // Trophy count map
  const trophyCountById = new Map<string, number>();
  for (const award of resultsPage.allTrophies ?? []) {
    for (const w of award.winners ?? []) {
      trophyCountById.set(w.tributeId, (trophyCountById.get(w.tributeId) ?? 0) + 1);
    }
  }

  const deathPhaseById = new Map<string, string>();
  for (const d of resultsPage.allDeathsOrdered ?? []) {
    deathPhaseById.set(d.tributeId, d.phaseLabel);
  }

  // Tribute-level records & Legend archival
  for (const t of snapshot) {
    const key = t.name.trim().toLowerCase();
    if (!key) continue;
    const isWin = victorIds.has(t.id);
    const gbs = t.gameBadgeStats;
    const gamePeakPop = Math.round((gbs?.highestPopularity ?? t.popularity ?? 0) * 10) / 10;
    const gamePeakCombat = gbs?.highestCombatScore ?? 0;
    const gameMaxHaters = gbs?.maxSimultaneousHaters ?? 0;
    const gameTrophies = trophyCountById.get(t.id) ?? 0;
    const gameRomances = romanceCountById.get(t.id) ?? 0;
    const gameBetrayals = betrayalCountById.get(t.id) ?? 0;
    const gamePolycule = polyculeMaxByTributeId.get(t.id) ?? 0;
    const gameFunds = Math.round((t.totalDonationFunds ?? 0) * 10) / 10;
    const gameGoodDeeds = t.goodDeedsGiven ?? 0;
    const gameBadDeeds = t.badDeedsCommitted ?? 0;
    const gameSex = t.sexCount ?? 0;
    const daysSurvived = isWin
      ? daysLasted
      : extractDayFromPhaseLabel(deathPhaseById.get(t.id), daysLasted);

    tryUpdateRecord(store, 'most_kills_single_game', t.kills, t.name, gameNumber, nowIso, t.district);
    tryUpdateRecord(
      store,
      'most_good_deeds_single_game',
      gameGoodDeeds,
      t.name,
      gameNumber,
      nowIso,
      t.district
    );
    tryUpdateRecord(
      store,
      'most_bad_deeds_single_game',
      gameBadDeeds,
      t.name,
      gameNumber,
      nowIso,
      t.district
    );
    tryUpdateRecord(
      store,
      'most_trophies_single_game',
      gameTrophies,
      t.name,
      gameNumber,
      nowIso,
      t.district
    );
    tryUpdateRecord(
      store,
      'highest_popularity',
      gamePeakPop,
      t.name,
      gameNumber,
      nowIso,
      t.district
    );
    tryUpdateRecord(
      store,
      'highest_combat_score',
      gamePeakCombat,
      t.name,
      gameNumber,
      nowIso,
      t.district
    );
    tryUpdateRecord(
      store,
      'most_funds_single_game',
      gameFunds,
      t.name,
      gameNumber,
      nowIso,
      t.district
    );
    tryUpdateRecord(
      store,
      'most_romances_single_game',
      gameRomances,
      t.name,
      gameNumber,
      nowIso,
      t.district
    );
    tryUpdateRecord(
      store,
      'most_sex_single_game',
      gameSex,
      t.name,
      gameNumber,
      nowIso,
      t.district
    );
    tryUpdateRecord(
      store,
      'most_haters_at_once',
      gameMaxHaters,
      t.name,
      gameNumber,
      nowIso,
      t.district
    );

    const seasonRec = seasonStore.tributes[key];
    const existing = store.tributes[key];

    const mergedBadges = sanitizeBadgeList([
      ...(existing?.badges ?? []),
      ...(seasonRec?.badges ?? []),
      ...(t.earnedBadgesThisGame ?? []),
    ]);

    const wins = Math.max(
      existing ? existing.wins + (isWin ? 1 : 0) : isWin ? 1 : 0,
      seasonRec?.wins ?? 0
    );
    const gamesPlayed = Math.max(
      existing ? existing.gamesPlayed + 1 : 1,
      seasonRec?.gamesPlayed ?? 1
    );
    const totalKills = Math.max(
      existing ? existing.totalKills + t.kills : t.kills,
      seasonRec?.totalKills ?? 0
    );
    const bestWinStreak = Math.max(
      existing?.bestWinStreak ?? 0,
      seasonRec?.bestWinStreak ?? 0,
      isWin ? 1 : 0
    );
    const reasons = computeInductionReasons({
      wins,
      bestWinStreak,
      totalKills,
      badges: mergedBadges,
    });
    const isInducted = Boolean(existing?.inducted || reasons.length > 0);
    const victoryHistory: HallOfFameTributeVictory[] = [...(existing?.victoryHistory ?? [])];
    if (isWin) {
      const coVictors = victorsList
        .filter((v) => v.name.trim().toLowerCase() !== key)
        .map((v) => v.name);
      victoryHistory.unshift({
        gameNumber,
        completedAt: nowIso,
        district: t.district,
        kills: t.kills,
        daysLasted,
        ...(coVictors.length > 0 ? { coVictors } : {}),
      });
    }

    // Archive tribute in Hall of Fame store if they won, are inducted, or already existed there
    if (isInducted || isWin || existing) {
      store.tributes[key] = {
        key,
        name: t.name,
        lastDistrict: t.district,
        avatarUrl: t.avatarUrl ?? existing?.avatarUrl,
        pronouns: t.pronouns,
        str: t.initialStr,
        dex: t.initialDex,
        int: t.initialInt,
        cha: t.initialCha,
        morality: t.morality,
        courage: t.courage,
        gamesPlayed,
        wins,
        bestWinStreak,
        totalKills,
        totalRomances: Math.max(
          (existing?.totalRomances ?? 0) + gameRomances,
          seasonRec?.totalRomances ?? 0
        ),
        totalSex: Math.max((existing?.totalSex ?? 0) + gameSex, seasonRec?.totalSex ?? 0),
        totalAffairs: Math.max(
          (existing?.totalAffairs ?? 0) + (t.affairsCount ?? 0),
          seasonRec?.totalAffairs ?? 0
        ),
        totalBetrayals: Math.max(
          (existing?.totalBetrayals ?? 0) + gameBetrayals,
          seasonRec?.totalBetrayals ?? 0
        ),
        totalGoodDeeds: Math.max(
          (existing?.totalGoodDeeds ?? 0) + gameGoodDeeds,
          seasonRec?.totalGoodDeeds ?? 0
        ),
        totalBadDeeds: Math.max(
          (existing?.totalBadDeeds ?? 0) + gameBadDeeds,
          seasonRec?.totalBadDeeds ?? 0
        ),
        totalFundsReceived: Math.max(
          Math.round(((existing?.totalFundsReceived ?? 0) + gameFunds) * 10) / 10,
          seasonRec?.totalFundsReceived ?? 0
        ),
        totalTrophies: Math.max(
          (existing?.totalTrophies ?? 0) + gameTrophies,
          seasonRec?.totalTrophies ?? 0
        ),
        bestPlacement: Math.min(
          existing?.bestPlacement ?? 999,
          seasonRec?.bestPlacement ?? 999,
          isWin ? 1 : snapshot.length
        ),
        bestSingleGameKills: Math.max(
          existing?.bestSingleGameKills ?? 0,
          seasonRec?.bestSingleGameKills ?? 0,
          t.kills
        ),
        bestSingleGameDaysSurvived: Math.max(
          existing?.bestSingleGameDaysSurvived ?? 0,
          seasonRec?.bestSingleGameDaysSurvived ?? 0,
          daysSurvived
        ),
        bestSingleGameGoodDeeds: Math.max(
          existing?.bestSingleGameGoodDeeds ?? 0,
          seasonRec?.bestSingleGameGoodDeeds ?? 0,
          gameGoodDeeds
        ),
        bestSingleGameBadDeeds: Math.max(
          existing?.bestSingleGameBadDeeds ?? 0,
          seasonRec?.bestSingleGameBadDeeds ?? 0,
          gameBadDeeds
        ),
        bestSingleGameBetrayals: Math.max(
          existing?.bestSingleGameBetrayals ?? 0,
          seasonRec?.bestSingleGameBetrayals ?? 0,
          gameBetrayals
        ),
        bestSingleGamePolyculeSize: Math.max(
          existing?.bestSingleGamePolyculeSize ?? 0,
          seasonRec?.bestSingleGamePolyculeSize ?? 0,
          gamePolycule
        ),
        bestSingleGameFunds: Math.max(
          existing?.bestSingleGameFunds ?? 0,
          seasonRec?.bestSingleGameFunds ?? 0,
          gameFunds
        ),
        bestSingleGameRomances: Math.max(
          existing?.bestSingleGameRomances ?? 0,
          seasonRec?.bestSingleGameRomances ?? 0,
          gameRomances
        ),
        bestSingleGameSex: Math.max(
          existing?.bestSingleGameSex ?? 0,
          seasonRec?.bestSingleGameSex ?? 0,
          gameSex
        ),
        bestSingleGameTrophies: Math.max(
          existing?.bestSingleGameTrophies ?? 0,
          seasonRec?.bestSingleGameTrophies ?? 0,
          gameTrophies
        ),
        bestPeakPopularity: Math.max(
          existing?.bestPeakPopularity ?? 0,
          seasonRec?.bestPeakPopularity ?? 0,
          gamePeakPop
        ),
        bestPeakCombatScore: Math.max(
          existing?.bestPeakCombatScore ?? 0,
          seasonRec?.bestPeakCombatScore ?? 0,
          gamePeakCombat
        ),
        maxSimultaneousHaters: Math.max(
          existing?.maxSimultaneousHaters ?? 0,
          seasonRec?.maxSimultaneousHaters ?? 0,
          gameMaxHaters
        ),
        badges: mergedBadges,
        inducted: isInducted,
        inductedAt: existing?.inductedAt ?? (isInducted ? nowIso : undefined),
        inductionReasons: reasons,
        victoryHistory: victoryHistory.slice(0, 50),
      };
    }
  }

  saveHallOfFame(store);
  return store;
}

export function mergeImportedTributesIntoHallOfFame(
  items: {
    seasonRecord: SeasonTributeRecord;
    hallOfFame?: ExportedTributeHallOfFame;
  }[]
): HallOfFameStore {
  const store = loadHallOfFame();
  if (items.length === 0) return store;
  const nowIso = new Date().toISOString();

  for (const { seasonRecord: sr, hallOfFame: importedHof } of items) {
    const key = sr.name.trim().toLowerCase();
    if (!key) continue;
    const existing = store.tributes[key];
    const badges = sanitizeBadgeList([...(existing?.badges ?? []), ...(sr.badges ?? [])]);
    const wins = Math.max(existing?.wins ?? 0, sr.wins);
    const bestWinStreak = Math.max(existing?.bestWinStreak ?? 0, sr.bestWinStreak ?? 0);
    const totalKills = Math.max(existing?.totalKills ?? 0, sr.totalKills);
    const computedReasons = computeInductionReasons({
      wins,
      bestWinStreak,
      totalKills,
      badges,
    });
    const mergedReasons = Array.from(
      new Set([
        ...(existing?.inductionReasons ?? []),
        ...(importedHof?.inductionReasons ?? []),
        ...computedReasons,
      ])
    );
    const isInducted = Boolean(
      existing?.inducted || importedHof?.inducted || mergedReasons.length > 0
    );

    const existingVictories = existing?.victoryHistory ?? [];
    const importedVictories = importedHof?.victoryHistory ?? [];
    const seenVic = new Set(
      existingVictories.map((v) => `${v.gameNumber}|${v.completedAt}|${v.kills}`)
    );
    const mergedVictories = [...existingVictories];
    for (const v of importedVictories) {
      const sig = `${v.gameNumber}|${v.completedAt}|${v.kills}`;
      if (!seenVic.has(sig)) {
        seenVic.add(sig);
        mergedVictories.push(v);
      }
    }

    const bestKills = Math.max(
      existing?.bestSingleGameKills ?? 0,
      sr.bestSingleGameKills ?? 0
    );
    const bestDays = Math.max(
      existing?.bestSingleGameDaysSurvived ?? 0,
      sr.bestSingleGameDaysSurvived ?? 0,
      importedHof?.bestSingleGameDaysSurvived ?? 0
    );
    const bestGood = Math.max(
      existing?.bestSingleGameGoodDeeds ?? 0,
      sr.bestSingleGameGoodDeeds ?? 0,
      importedHof?.bestSingleGameGoodDeeds ?? 0
    );
    const bestBad = Math.max(
      existing?.bestSingleGameBadDeeds ?? 0,
      sr.bestSingleGameBadDeeds ?? 0,
      importedHof?.bestSingleGameBadDeeds ?? 0
    );
    const bestBetrayals = Math.max(
      existing?.bestSingleGameBetrayals ?? 0,
      sr.bestSingleGameBetrayals ?? 0,
      importedHof?.bestSingleGameBetrayals ?? 0
    );
    const bestPolycule = Math.max(
      existing?.bestSingleGamePolyculeSize ?? 0,
      sr.bestSingleGamePolyculeSize ?? 0,
      importedHof?.bestSingleGamePolyculeSize ?? 0
    );
    const bestFunds = Math.max(
      existing?.bestSingleGameFunds ?? 0,
      sr.bestSingleGameFunds ?? 0,
      importedHof?.bestSingleGameFunds ?? 0
    );
    const bestRomances = Math.max(
      existing?.bestSingleGameRomances ?? 0,
      sr.bestSingleGameRomances ?? 0
    );
    const bestSex = Math.max(
      existing?.bestSingleGameSex ?? 0,
      sr.bestSingleGameSex ?? 0
    );
    const bestTrophies = Math.max(
      existing?.bestSingleGameTrophies ?? 0,
      sr.bestSingleGameTrophies ?? 0
    );
    const bestPop = Math.max(
      existing?.bestPeakPopularity ?? 0,
      sr.bestPeakPopularity ?? 0
    );
    const bestCombat = Math.max(
      existing?.bestPeakCombatScore ?? 0,
      sr.bestPeakCombatScore ?? 0
    );
    const maxHaters = Math.max(
      existing?.maxSimultaneousHaters ?? 0,
      sr.maxSimultaneousHaters ?? 0
    );

    // Sync imported personal bests into All-Time Records if they beat current records
    const refGameNum = Math.max(store.gamesRecorded, 1);
    tryUpdateRecord(store, 'most_kills_single_game', bestKills, sr.name, refGameNum, nowIso, sr.lastDistrict, 'Restored from tribute file');
    tryUpdateRecord(store, 'most_good_deeds_single_game', bestGood, sr.name, refGameNum, nowIso, sr.lastDistrict, 'Restored from tribute file');
    tryUpdateRecord(store, 'most_bad_deeds_single_game', bestBad, sr.name, refGameNum, nowIso, sr.lastDistrict, 'Restored from tribute file');
    tryUpdateRecord(store, 'most_trophies_single_game', bestTrophies, sr.name, refGameNum, nowIso, sr.lastDistrict, 'Restored from tribute file');
    tryUpdateRecord(store, 'highest_popularity', bestPop, sr.name, refGameNum, nowIso, sr.lastDistrict, 'Restored from tribute file');
    tryUpdateRecord(store, 'highest_combat_score', bestCombat, sr.name, refGameNum, nowIso, sr.lastDistrict, 'Restored from tribute file');
    tryUpdateRecord(store, 'most_funds_single_game', bestFunds, sr.name, refGameNum, nowIso, sr.lastDistrict, 'Restored from tribute file');
    tryUpdateRecord(store, 'most_romances_single_game', bestRomances, sr.name, refGameNum, nowIso, sr.lastDistrict, 'Restored from tribute file');
    tryUpdateRecord(store, 'most_sex_single_game', bestSex, sr.name, refGameNum, nowIso, sr.lastDistrict, 'Restored from tribute file');
    tryUpdateRecord(store, 'most_haters_at_once', maxHaters, sr.name, refGameNum, nowIso, sr.lastDistrict, 'Restored from tribute file');
    if (bestPolycule >= 3) {
      tryUpdateRecord(store, 'largest_polycule', bestPolycule, sr.name, refGameNum, nowIso, sr.lastDistrict, 'Restored from tribute file');
    }

    if (isInducted || mergedVictories.length > 0 || existing) {
      store.tributes[key] = {
        key,
        name: sr.name,
        lastDistrict: sr.lastDistrict,
        avatarUrl: sr.avatarUrl ?? existing?.avatarUrl,
        pronouns: sr.pronouns ?? existing?.pronouns,
        str: sr.str ?? existing?.str,
        dex: sr.dex ?? existing?.dex,
        int: sr.int ?? existing?.int,
        cha: sr.cha ?? existing?.cha,
        morality: sr.morality ?? existing?.morality,
        courage: sr.courage ?? existing?.courage,
        gamesPlayed: Math.max(existing?.gamesPlayed ?? 0, sr.gamesPlayed),
        wins,
        bestWinStreak,
        totalKills,
        totalRomances: Math.max(existing?.totalRomances ?? 0, sr.totalRomances),
        totalSex: Math.max(existing?.totalSex ?? 0, sr.totalSex ?? 0),
        totalAffairs: Math.max(existing?.totalAffairs ?? 0, sr.totalAffairs ?? 0),
        totalBetrayals: Math.max(existing?.totalBetrayals ?? 0, sr.totalBetrayals),
        totalGoodDeeds: Math.max(existing?.totalGoodDeeds ?? 0, sr.totalGoodDeeds ?? 0),
        totalBadDeeds: Math.max(existing?.totalBadDeeds ?? 0, sr.totalBadDeeds ?? 0),
        totalFundsReceived: Math.max(
          existing?.totalFundsReceived ?? 0,
          sr.totalFundsReceived ?? 0
        ),
        totalTrophies: Math.max(existing?.totalTrophies ?? 0, sr.totalTrophies ?? 0),
        bestPlacement: Math.min(existing?.bestPlacement ?? 999, sr.bestPlacement),
        bestSingleGameKills: bestKills,
        bestSingleGameDaysSurvived: bestDays,
        bestSingleGameGoodDeeds: bestGood,
        bestSingleGameBadDeeds: bestBad,
        bestSingleGameBetrayals: bestBetrayals,
        bestSingleGamePolyculeSize: bestPolycule,
        bestSingleGameFunds: bestFunds,
        bestSingleGameRomances: bestRomances,
        bestSingleGameSex: bestSex,
        bestSingleGameTrophies: bestTrophies,
        bestPeakPopularity: bestPop,
        bestPeakCombatScore: bestCombat,
        maxSimultaneousHaters: maxHaters,
        badges,
        inducted: isInducted,
        inductedAt:
          existing?.inductedAt ?? importedHof?.inductedAt ?? (isInducted ? nowIso : undefined),
        inductionReasons: mergedReasons,
        victoryHistory: mergedVictories.slice(0, 50),
      };
    }
  }

  saveHallOfFame(store);
  return store;
}
