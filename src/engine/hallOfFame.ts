import { SeasonStatsStore, SeasonTributeRecord } from './seasonStats';
import { ARENA_THEMES } from './arenaThemes';
import {
  ArenaThemeId,
  Courage,
  Morality,
  Pronouns,
  SimulationPage,
  TributeBadgeId,
  TributeSetup,
} from './types';
import { sanitizeBadgeList } from './badgesAndAchievements';

export const MAX_PAST_VICTORS = 50;
export const MAX_SAVED_GAMES = 25;
export const MAX_SAVED_TRIBUTES = 100;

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
  | 'most_haters_at_once'
  | 'most_blood_moon_kills'
  | 'most_champions_eliminated';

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
  {
    id: 'most_blood_moon_kills',
    title: 'Blood Moon Kill Record',
    unit: 'kills',
    direction: 'max',
    description: 'Most kills by a single tribute during Blood Moons in one game.',
  },
  {
    id: 'most_champions_eliminated',
    title: 'Champion Slayer Record',
    unit: 'victors',
    direction: 'max',
    description: 'Most past champions eliminated by a single tribute in one game.',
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

export interface HallOfFameRecordSetNote {
  recordId: HallOfFameRecordId;
  title: string;
  value: number;
  unit: string;
  holderName: string;
  holderDistrict?: number;
  detail?: string;
}

export interface HallOfFameAchievementNote {
  id: string;
  name: string;
}

export interface HallOfFameVictorEntry {
  gameNumber: number;
  gameSessionId: string;
  completedAt: string;
  startingTributeCount: number;
  daysLasted: number;
  arenaThemeId?: ArenaThemeId;
  finalEventType?: string | null;
  finalEventDisplayName?: string | null;
  resolutionText: string;
  victors: {
    name: string;
    district: number;
    kills: number;
    avatarUrl?: string;
  }[];
  isNoVictor: boolean;
  recordsSet?: HallOfFameRecordSetNote[];
  achievementsUnlocked?: HallOfFameAchievementNote[];
  startingRoster?: TributeSetup[];
  resultsSnapshot?: SimulationPage;
  bloodMoonCount?: number;
  bloodMoonTotalKills?: number;
  direWolvesSlain?: number;
  isFullVictorQuell?: boolean;
  gamemakerActionsLog?: string[];
  perfectTwelveNames?: string[];
  zeroScoreNames?: string[];
}

export interface HallOfFameSavedGameEntry extends HallOfFameVictorEntry {
  savedAt: string;
}

export interface HallOfFameSavedTributeEntry {
  key: string;
  name: string;
  savedAt: string;
  setup: TributeSetup;
}

export interface HallOfFameBiomeStat {
  games: number;
  totalDays: number;
  bloodMoons: number;
}

export interface HallOfFameLifetimeStats {
  totalGames: number;
  singleVictorGames: number;
  twoVictorGames: number;
  noVictorGames: number;
  tributeNameUsage: Record<string, { name: string; count: number }>;
  totalDeaths: number;
  totalKills: number;
  totalRomances: number;
  totalSex: number;
  totalAffairs: number;
  totalBetrayals: number;
  totalGoodDeeds: number;
  totalBadDeeds: number;
  totalFunds: number;
  totalTrophies: number;
  totalBadgeAwards: number;
  biomeBreakdown?: Record<ArenaThemeId, HallOfFameBiomeStat>;
  totalBloodMoons?: number;
  totalBloodMoonKills?: number;
  totalDireWolvesSlain?: number;
  totalPerfectTwelves?: number;
  totalZeroScores?: number;
  trainingScoreSum?: number;
  trainingScoreCount?: number;
  highestScoringVictor?: { name: string; score: number; gameNumber: number };
  lowestScoringVictor?: { name: string; score: number; gameNumber: number };
  totalVictorQuells?: number;
  victorQuellChampions?: Record<string, { name: string; wins: number }>;
  totalGamemakerGames?: number;
  totalGamemakerActions?: number;
}

export interface HallOfFameTributeVictory {
  gameNumber: number;
  completedAt: string;
  district: number;
  kills: number;
  daysLasted: number;
  coVictors?: string[];
  arenaThemeId?: ArenaThemeId;
  totalTributes?: number;
  trophies?: number;
  badges?: TributeBadgeId[];
}

export interface TributeCareerGameRecord {
  gameNumber: number;
  completedAt: string;
  arenaThemeId: ArenaThemeId;
  district: number;
  placement: number;
  totalTributes: number;
  isWin: boolean;
  kills: number;
  daysSurvived: number;
  causeOfDeath?: string;
  killerName?: string;
  coVictorNames?: string[];
  badges?: TributeBadgeId[];
  trophies?: number;
}

export interface CareerBondEntry {
  key: string;
  name: string;
  count: number;
}

export interface TributeCareerBonds {
  bestFriends: CareerBondEntry[];
  trueLoves: CareerBondEntry[];
  archnemeses: CareerBondEntry[];
  prey: CareerBondEntry[];
  predators: CareerBondEntry[];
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
  recentGames?: TributeCareerGameRecord[];
  teammateCounts?: Record<string, { name: string; count: number }>;
  romanceCounts?: Record<string, { name: string; count: number }>;
  rivalCounts?: Record<string, { name: string; count: number }>;
  killedCounts?: Record<string, { name: string; count: number }>;
  killedByCounts?: Record<string, { name: string; count: number }>;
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
  savedGames: HallOfFameSavedGameEntry[];
  savedTributes: HallOfFameSavedTributeEntry[];
  records: Partial<Record<HallOfFameRecordId, HallOfFameSingleGameRecord>>;
  /** Permanent tribute archive (stores victory histories + inducted legends even after Season Stats reset). */
  tributes: Record<string, HallOfFameLegendRecord>;
  lifetimeStats: HallOfFameLifetimeStats;
}

const HALL_OF_FAME_STORAGE_KEY = 'uhg_hall_of_fame_v1';

export function createEmptyBiomeBreakdown(): Record<ArenaThemeId, HallOfFameBiomeStat> {
  const out = {} as Record<ArenaThemeId, HallOfFameBiomeStat>;
  for (const id of Object.keys(ARENA_THEMES) as ArenaThemeId[]) {
    out[id] = { games: 0, totalDays: 0, bloodMoons: 0 };
  }
  return out;
}

export function createEmptyLifetimeStats(): HallOfFameLifetimeStats {
  return {
    totalGames: 0,
    singleVictorGames: 0,
    twoVictorGames: 0,
    noVictorGames: 0,
    tributeNameUsage: {},
    totalDeaths: 0,
    totalKills: 0,
    totalRomances: 0,
    totalSex: 0,
    totalAffairs: 0,
    totalBetrayals: 0,
    totalGoodDeeds: 0,
    totalBadDeeds: 0,
    totalFunds: 0,
    totalTrophies: 0,
    totalBadgeAwards: 0,
    biomeBreakdown: createEmptyBiomeBreakdown(),
    totalBloodMoons: 0,
    totalBloodMoonKills: 0,
    totalDireWolvesSlain: 0,
    totalPerfectTwelves: 0,
    totalZeroScores: 0,
    trainingScoreSum: 0,
    trainingScoreCount: 0,
    totalVictorQuells: 0,
    victorQuellChampions: {},
    totalGamemakerGames: 0,
    totalGamemakerActions: 0,
  };
}

export function createEmptyHallOfFameStore(): HallOfFameStore {
  return {
    gamesRecorded: 0,
    recordedGameIds: [],
    pastVictors: [],
    savedGames: [],
    savedTributes: [],
    records: {},
    tributes: {},
    lifetimeStats: createEmptyLifetimeStats(),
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

function sanitizeAvatarForStorage(url?: string): string | undefined {
  if (!url) return undefined;
  // Keep remote/relative URLs and small data URIs; strip oversized inline data URLs from bulk game snapshots
  if (url.startsWith('data:') && url.length > 24000) {
    return undefined;
  }
  return url;
}

function compactRosterForStorage(roster?: TributeSetup[]): TributeSetup[] | undefined {
  if (!roster || roster.length === 0) return undefined;
  return roster.map((t) => ({
    ...t,
    avatarUrl: sanitizeAvatarForStorage(t.avatarUrl),
  }));
}

function compactResultsPageForStorage(page: SimulationPage): SimulationPage {
  return {
    ...page,
    entries: [],
    introEntries: undefined,
    locationSections: undefined,
    outroEntries: undefined,
    rosterSnapshot: (page.rosterSnapshot ?? []).map((t) => ({
      ...t,
      avatarUrl: sanitizeAvatarForStorage(t.avatarUrl),
    })),
  };
}

function normalizeLifetimeStats(
  parsed: Partial<HallOfFameLifetimeStats> | undefined,
  fallbackPastVictors: HallOfFameVictorEntry[],
  fallbackGamesRecorded: number
): HallOfFameLifetimeStats {
  const base = createEmptyLifetimeStats();
  if (!parsed || typeof parsed !== 'object') {
    base.totalGames = Math.max(fallbackGamesRecorded, fallbackPastVictors.length);
    for (const pv of fallbackPastVictors) {
      if (pv.isNoVictor || pv.victors.length === 0) base.noVictorGames += 1;
      else if (pv.victors.length >= 2) base.twoVictorGames += 1;
      else base.singleVictorGames += 1;
    }
    return base;
  }

  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
  const usage: Record<string, { name: string; count: number }> = {};
  if (parsed.tributeNameUsage && typeof parsed.tributeNameUsage === 'object') {
    for (const [k, val] of Object.entries(parsed.tributeNameUsage)) {
      if (val && typeof val === 'object' && typeof val.name === 'string' && num(val.count) > 0) {
        usage[k] = { name: val.name, count: num(val.count) };
      }
    }
  }

  const biomeBreakdown = createEmptyBiomeBreakdown();
  if (parsed.biomeBreakdown && typeof parsed.biomeBreakdown === 'object') {
    for (const biome of Object.keys(ARENA_THEMES) as ArenaThemeId[]) {
      const b = parsed.biomeBreakdown[biome];
      if (b && typeof b === 'object') {
        biomeBreakdown[biome] = {
          games: num(b.games),
          totalDays: num(b.totalDays),
          bloodMoons: num(b.bloodMoons),
        };
      }
    }
  }
  const vqChamps: Record<string, { name: string; wins: number }> = {};
  if (parsed.victorQuellChampions && typeof parsed.victorQuellChampions === 'object') {
    for (const [k, val] of Object.entries(parsed.victorQuellChampions)) {
      if (val && typeof val === 'object' && typeof val.name === 'string' && num(val.wins) > 0) {
        vqChamps[k] = { name: val.name, wins: num(val.wins) };
      }
    }
  }

  return {
    totalGames: Math.max(num(parsed.totalGames), fallbackGamesRecorded),
    singleVictorGames: num(parsed.singleVictorGames),
    twoVictorGames: num(parsed.twoVictorGames),
    noVictorGames: num(parsed.noVictorGames),
    tributeNameUsage: usage,
    totalDeaths: num(parsed.totalDeaths),
    totalKills: num(parsed.totalKills),
    totalRomances: num(parsed.totalRomances),
    totalSex: num(parsed.totalSex),
    totalAffairs: num(parsed.totalAffairs),
    totalBetrayals: num(parsed.totalBetrayals),
    totalGoodDeeds: num(parsed.totalGoodDeeds),
    totalBadDeeds: num(parsed.totalBadDeeds),
    totalFunds: Math.round(num(parsed.totalFunds) * 10) / 10,
    totalTrophies: num(parsed.totalTrophies),
    totalBadgeAwards: num(parsed.totalBadgeAwards),
    biomeBreakdown,
    totalBloodMoons: num(parsed.totalBloodMoons),
    totalBloodMoonKills: num(parsed.totalBloodMoonKills),
    totalDireWolvesSlain: num(parsed.totalDireWolvesSlain),
    totalPerfectTwelves: num(parsed.totalPerfectTwelves),
    totalZeroScores: num(parsed.totalZeroScores),
    trainingScoreSum: num(parsed.trainingScoreSum),
    trainingScoreCount: num(parsed.trainingScoreCount),
    highestScoringVictor: parsed.highestScoringVictor,
    lowestScoringVictor: parsed.lowestScoringVictor,
    totalVictorQuells: num(parsed.totalVictorQuells),
    victorQuellChampions: vqChamps,
    totalGamemakerGames: num(parsed.totalGamemakerGames),
    totalGamemakerActions: num(parsed.totalGamemakerActions),
  };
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
          recentGames: Array.isArray(rec.recentGames) ? rec.recentGames.slice(0, 20) : [],
          teammateCounts: rec.teammateCounts && typeof rec.teammateCounts === 'object' ? { ...rec.teammateCounts } : {},
          romanceCounts: rec.romanceCounts && typeof rec.romanceCounts === 'object' ? { ...rec.romanceCounts } : {},
          rivalCounts: rec.rivalCounts && typeof rec.rivalCounts === 'object' ? { ...rec.rivalCounts } : {},
          killedCounts: rec.killedCounts && typeof rec.killedCounts === 'object' ? { ...rec.killedCounts } : {},
          killedByCounts: rec.killedByCounts && typeof rec.killedByCounts === 'object' ? { ...rec.killedByCounts } : {},
        };
      }
    }
    const gamesRecorded =
      typeof parsed.gamesRecorded === 'number' && parsed.gamesRecorded >= 0
        ? parsed.gamesRecorded
        : 0;
    const pastVictors = Array.isArray(parsed.pastVictors)
      ? parsed.pastVictors.slice(0, MAX_PAST_VICTORS)
      : [];
    const savedGames = Array.isArray(parsed.savedGames)
      ? parsed.savedGames.slice(0, MAX_SAVED_GAMES)
      : [];
    const savedTributes = Array.isArray(parsed.savedTributes)
      ? parsed.savedTributes.slice(0, MAX_SAVED_TRIBUTES)
      : [];

    return {
      gamesRecorded,
      recordedGameIds: Array.isArray(parsed.recordedGameIds)
        ? [...parsed.recordedGameIds]
        : [],
      pastVictors,
      savedGames,
      savedTributes,
      records:
        parsed.records && typeof parsed.records === 'object' ? { ...parsed.records } : {},
      tributes,
      lifetimeStats: normalizeLifetimeStats(parsed.lifetimeStats, pastVictors, gamesRecorded),
    };
  } catch {
    return createEmptyHallOfFameStore();
  }
}

export function saveHallOfFame(store: HallOfFameStore): void {
  try {
    window.localStorage.setItem(HALL_OF_FAME_STORAGE_KEY, JSON.stringify(store));
    return;
  } catch {
    // Storage quota exceeded — progressively trim bulky snapshots from oldest unsaved pastVictors
  }

  try {
    const trimmed: HallOfFameStore = {
      ...store,
      pastVictors: store.pastVictors.map((pv, idx) =>
        idx >= 15 ? { ...pv, resultsSnapshot: undefined } : pv
      ),
    };
    window.localStorage.setItem(HALL_OF_FAME_STORAGE_KEY, JSON.stringify(trimmed));
    return;
  } catch {
    // Still too large; strip all pastVictors resultsSnapshots and older startingRosters
  }

  try {
    const trimmedMore: HallOfFameStore = {
      ...store,
      pastVictors: store.pastVictors.map((pv, idx) => ({
        ...pv,
        resultsSnapshot: undefined,
        startingRoster: idx >= 10 ? undefined : pv.startingRoster,
      })),
    };
    window.localStorage.setItem(HALL_OF_FAME_STORAGE_KEY, JSON.stringify(trimmedMore));
  } catch {
    // Ignore unrecoverable storage quota errors gracefully
  }
}

export function clearHallOfFame(): HallOfFameStore {
  const empty = createEmptyHallOfFameStore();
  saveHallOfFame(empty);
  return empty;
}

export function getTopTiedBonds(
  counts: Record<string, { name: string; count: number }> | undefined,
  maxTies = 3
): CareerBondEntry[] {
  if (!counts) return [];
  let maxCount = 0;
  const entries: CareerBondEntry[] = [];
  for (const [key, val] of Object.entries(counts)) {
    if (!val || typeof val.count !== 'number' || val.count <= 0 || !val.name) continue;
    if (val.count > maxCount) maxCount = val.count;
    entries.push({ key, name: val.name, count: val.count });
  }
  if (maxCount <= 0) return [];
  const tied = entries
    .filter((e) => e.count === maxCount)
    .sort((a, b) => a.name.localeCompare(b.name));
  // Allow ties of up to 3 tributes; if more than 3 tie, omit the category
  if (tied.length > maxTies) return [];
  return tied;
}

export function getTributeCareerBonds(
  record?: HallOfFameLegendRecord | null
): TributeCareerBonds {
  if (!record) {
    return {
      bestFriends: [],
      trueLoves: [],
      archnemeses: [],
      prey: [],
      predators: [],
    };
  }
  return {
    bestFriends: getTopTiedBonds(record.teammateCounts, 3),
    trueLoves: getTopTiedBonds(record.romanceCounts, 3),
    archnemeses: getTopTiedBonds(record.rivalCounts, 3),
    prey: getTopTiedBonds(record.killedCounts, 3),
    predators: getTopTiedBonds(record.killedByCounts, 3),
  };
}

export function isRecognizedTributeName(
  name: string,
  store?: HallOfFameStore | null
): boolean {
  const key = name.trim().toLowerCase();
  if (!key) return false;
  const s = store ?? loadHallOfFame();
  if (s.tributes[key] && (s.tributes[key].gamesPlayed ?? 0) > 0) return true;
  if ((s.lifetimeStats?.tributeNameUsage?.[key]?.count ?? 0) > 0) return true;
  return false;
}

export function getHallOfFameRecordByName(
  store: HallOfFameStore,
  name: string
): HallOfFameLegendRecord | undefined {
  const key = name.trim().toLowerCase();
  if (!key) return undefined;
  return store.tributes[key];
}

export function getHeldRecordsForTribute(
  store: HallOfFameStore,
  tributeName: string
): { def: HallOfFameRecordDefinition; record: HallOfFameSingleGameRecord }[] {
  const targetKey = tributeName.trim().toLowerCase();
  if (!targetKey) return [];
  const results: { def: HallOfFameRecordDefinition; record: HallOfFameSingleGameRecord }[] = [];
  for (const def of HALL_OF_FAME_RECORD_DEFINITIONS) {
    const rec = store.records[def.id];
    if (!rec) continue;
    const holderLower = rec.holderName.trim().toLowerCase();
    // Direct match or listed in multi-holder string (e.g. "A & B" or "A, B, C")
    const parts = holderLower.split(/\s*(?:&|,)\s*/);
    if (holderLower === targetKey || parts.includes(targetKey)) {
      results.push({ def, record: rec });
    }
  }
  return results;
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
  detail?: string,
  newlySetMap?: Map<HallOfFameRecordId, HallOfFameRecordSetNote>
): boolean {
  if (!Number.isFinite(value) || value <= 0) return false;
  const def = HALL_OF_FAME_RECORD_DEFINITIONS.find((d) => d.id === id);
  if (!def) return false;
  const roundedVal = Math.round(value * 10) / 10;
  const existing = store.records[id];
  const beats =
    !existing ||
    (def.direction === 'max' ? roundedVal > existing.value : roundedVal < existing.value);
  if (beats) {
    store.records[id] = {
      id,
      value: roundedVal,
      holderName,
      ...(typeof holderDistrict === 'number' ? { holderDistrict } : {}),
      gameNumber,
      achievedAt,
      ...(detail ? { detail } : {}),
    };
    if (newlySetMap) {
      newlySetMap.set(id, {
        recordId: id,
        title: def.title,
        value: roundedVal,
        unit: def.unit,
        holderName,
        ...(typeof holderDistrict === 'number' ? { holderDistrict } : {}),
        ...(detail ? { detail } : {}),
      });
    }
    return true;
  }
  return false;
}

export function extractDayFromPhaseLabel(
  phaseLabel: string | null | undefined,
  fallbackDay: number
): number {
  if (!phaseLabel) return Math.max(1, fallbackDay);
  if (/bloodbath/i.test(phaseLabel)) return 1;
  const m = /(?:Day|Night)\s+(\d+)/i.exec(phaseLabel);
  if (m) return Math.max(1, Number(m[1]) || 1);
  return Math.max(1, fallbackDay);
}

export function recordCompletedGameToHallOfFame(
  resultsPage: SimulationPage,
  gameSessionId: string,
  seasonStore: SeasonStatsStore,
  options?: {
    startingRoster?: TributeSetup[];
    newlyUnlockedAchievements?: HallOfFameAchievementNote[];
  }
): {
  store: HallOfFameStore;
  newlySetRecords: HallOfFameRecordSetNote[];
  gameNumber: number;
} {
  const store = loadHallOfFame();
  if (store.recordedGameIds.includes(gameSessionId)) {
    const existingEntry = store.pastVictors.find((pv) => pv.gameSessionId === gameSessionId);
    return {
      store,
      newlySetRecords: existingEntry?.recordsSet ?? [],
      gameNumber: existingEntry?.gameNumber ?? store.gamesRecorded,
    };
  }

  const snapshot = resultsPage.rosterSnapshot ?? [];
  if (snapshot.length === 0) {
    return { store, newlySetRecords: [], gameNumber: store.gamesRecorded };
  }

  const nowIso = new Date().toISOString();
  store.gamesRecorded += 1;
  const gameNumber = store.gamesRecorded;
  store.recordedGameIds = [...store.recordedGameIds.slice(-199), gameSessionId];

  const newlySetMap = new Map<HallOfFameRecordId, HallOfFameRecordSetNote>();

  const daysLasted = Math.max(1, resultsPage.dayNumber || 1);
  const victorIds = new Set(resultsPage.victors?.ids ?? []);
  const victorsList = snapshot
    .filter((t) => victorIds.has(t.id))
    .map((t) => ({
      name: t.name,
      district: t.district,
      kills: t.kills,
      ...(t.avatarUrl ? { avatarUrl: sanitizeAvatarForStorage(t.avatarUrl) } : {}),
    }));

  // Update lifetime user statistics
  const ls = store.lifetimeStats;
  ls.totalGames += 1;
  if (victorsList.length === 0) ls.noVictorGames += 1;
  else if (victorsList.length >= 2) ls.twoVictorGames += 1;
  else ls.singleVictorGames += 1;

  // Biome, Blood Moon, Victor Quell, and Gamemaker lifetime tracking
  const gameBiome: ArenaThemeId = resultsPage.arenaThemeId ?? 'classic';
  if (!ls.biomeBreakdown) ls.biomeBreakdown = createEmptyBiomeBreakdown();
  if (!ls.biomeBreakdown[gameBiome]) {
    ls.biomeBreakdown[gameBiome] = { games: 0, totalDays: 0, bloodMoons: 0 };
  }
  const bmCount = resultsPage.bloodMoonCount ?? (resultsPage.gameAchievementFlags?.bloodMoonOccurred ? 1 : 0);
  const bmKills = resultsPage.bloodMoonTotalKills ?? 0;
  const dwSlain = resultsPage.direWolvesSlain ?? 0;
  ls.biomeBreakdown[gameBiome].games += 1;
  ls.biomeBreakdown[gameBiome].totalDays += daysLasted;
  ls.biomeBreakdown[gameBiome].bloodMoons += bmCount;
  ls.totalBloodMoons = (ls.totalBloodMoons ?? 0) + bmCount;
  ls.totalBloodMoonKills = (ls.totalBloodMoonKills ?? 0) + bmKills;
  ls.totalDireWolvesSlain = (ls.totalDireWolvesSlain ?? 0) + dwSlain;
  if (resultsPage.isFullVictorQuell) {
    ls.totalVictorQuells = (ls.totalVictorQuells ?? 0) + 1;
    if (!ls.victorQuellChampions) ls.victorQuellChampions = {};
    for (const v of victorsList) {
      const vk = v.name.trim().toLowerCase();
      if (!vk) continue;
      ls.victorQuellChampions[vk] = {
        name: v.name,
        wins: (ls.victorQuellChampions[vk]?.wins ?? 0) + 1,
      };
    }
  }
  const gmLog = resultsPage.gamemakerActionsLog ?? [];
  if (gmLog.length > 0) {
    ls.totalGamemakerGames = (ls.totalGamemakerGames ?? 0) + 1;
    ls.totalGamemakerActions = (ls.totalGamemakerActions ?? 0) + gmLog.length;
  }
  const perfectTwelveNames: string[] = [];
  const zeroScoreNames: string[] = [];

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
    `${snapshot.length}-tribute game`,
    newlySetMap
  );
  tryUpdateRecord(
    store,
    'shortest_game',
    daysLasted,
    gameSummaryHolder,
    gameNumber,
    nowIso,
    victorsList.length === 1 ? victorsList[0].district : undefined,
    `${snapshot.length}-tribute game`,
    newlySetMap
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
      `${bbDeaths} of ${snapshot.length} tributes fell in the Bloodbath`,
      newlySetMap
    );
  }

  // Romance & polycule records
  const polyculeMaxByTributeId = new Map<string, number>();
  const romanceCountById = new Map<string, number>();
  const allRomances = resultsPage.allRomances ?? [];
  ls.totalRomances += allRomances.length;
  for (const r of allRomances) {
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
        `Formed in ${r.startedPhaseLabel}`,
        newlySetMap
      );
    }
  }

  // Betrayal records
  const betrayalCountById = new Map<string, number>();
  const allBetrayals = resultsPage.allBetrayals ?? [];
  ls.totalBetrayals += allBetrayals.length;
  for (const b of allBetrayals) {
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
        `${b.phaseLabel}: ${b.summary}`,
        newlySetMap
      );
    }
  }

  // Trophy count map
  const trophyCountById = new Map<string, number>();
  for (const award of resultsPage.allTrophies ?? []) {
    for (const w of award.winners ?? []) {
      trophyCountById.set(w.tributeId, (trophyCountById.get(w.tributeId) ?? 0) + 1);
      ls.totalTrophies += 1;
    }
  }

  const deathPhaseById = new Map<string, string>();
  for (const d of resultsPage.allDeathsOrdered ?? []) {
    deathPhaseById.set(d.tributeId, d.phaseLabel);
  }

  // Tribute-level records, lifetime counters & Legend archival
  for (const t of snapshot) {
    const key = t.name.trim().toLowerCase();
    if (!key) continue;

    // Track tribute name usage across all games
    const prevUsage = ls.tributeNameUsage[key];
    ls.tributeNameUsage[key] = {
      name: t.name.trim(),
      count: (prevUsage?.count ?? 0) + 1,
    };

    const isWin = victorIds.has(t.id);
    if (!t.alive) ls.totalDeaths += 1;
    ls.totalKills += t.kills ?? 0;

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
    const gameAffairs = t.affairsCount ?? 0;
    const gameBadgeCount = (t.earnedBadgesThisGame ?? []).length;

    ls.totalSex += gameSex;
    ls.totalAffairs += gameAffairs;
    ls.totalGoodDeeds += gameGoodDeeds;
    ls.totalBadDeeds += gameBadDeeds;
    ls.totalFunds = Math.round((ls.totalFunds + gameFunds) * 10) / 10;
    ls.totalBadgeAwards += gameBadgeCount;

    const daysSurvived = isWin
      ? daysLasted
      : extractDayFromPhaseLabel(deathPhaseById.get(t.id), daysLasted);

    tryUpdateRecord(
      store,
      'most_kills_single_game',
      t.kills,
      t.name,
      gameNumber,
      nowIso,
      t.district,
      undefined,
      newlySetMap
    );
    tryUpdateRecord(
      store,
      'most_good_deeds_single_game',
      gameGoodDeeds,
      t.name,
      gameNumber,
      nowIso,
      t.district,
      undefined,
      newlySetMap
    );
    tryUpdateRecord(
      store,
      'most_bad_deeds_single_game',
      gameBadDeeds,
      t.name,
      gameNumber,
      nowIso,
      t.district,
      undefined,
      newlySetMap
    );
    tryUpdateRecord(
      store,
      'most_trophies_single_game',
      gameTrophies,
      t.name,
      gameNumber,
      nowIso,
      t.district,
      undefined,
      newlySetMap
    );
    tryUpdateRecord(
      store,
      'highest_popularity',
      gamePeakPop,
      t.name,
      gameNumber,
      nowIso,
      t.district,
      undefined,
      newlySetMap
    );
    tryUpdateRecord(
      store,
      'highest_combat_score',
      gamePeakCombat,
      t.name,
      gameNumber,
      nowIso,
      t.district,
      undefined,
      newlySetMap
    );
    tryUpdateRecord(
      store,
      'most_funds_single_game',
      gameFunds,
      t.name,
      gameNumber,
      nowIso,
      t.district,
      undefined,
      newlySetMap
    );
    tryUpdateRecord(
      store,
      'most_romances_single_game',
      gameRomances,
      t.name,
      gameNumber,
      nowIso,
      t.district,
      undefined,
      newlySetMap
    );
    tryUpdateRecord(
      store,
      'most_sex_single_game',
      gameSex,
      t.name,
      gameNumber,
      nowIso,
      t.district,
      undefined,
      newlySetMap
    );
    tryUpdateRecord(
      store,
      'most_haters_at_once',
      gameMaxHaters,
      t.name,
      gameNumber,
      nowIso,
      t.district,
      undefined,
      newlySetMap
    );
    const tBmKills = t.bloodMoonKills ?? gbs?.bloodMoonKills ?? 0;
    if (tBmKills > 0) {
      tryUpdateRecord(
        store,
        'most_blood_moon_kills',
        tBmKills,
        t.name,
        gameNumber,
        nowIso,
        t.district,
        undefined,
        newlySetMap
      );
    }
    const tChampsElim = t.championsEliminated ?? 0;
    if (tChampsElim > 0) {
      tryUpdateRecord(
        store,
        'most_champions_eliminated',
        tChampsElim,
        t.name,
        gameNumber,
        nowIso,
        t.district,
        undefined,
        newlySetMap
      );
    }
    const tTrainScore = t.trainingScore ?? gbs?.trainingScore;
    if (typeof tTrainScore === 'number') {
      ls.trainingScoreSum = (ls.trainingScoreSum ?? 0) + tTrainScore;
      ls.trainingScoreCount = (ls.trainingScoreCount ?? 0) + 1;
      if (tTrainScore === 12) {
        ls.totalPerfectTwelves = (ls.totalPerfectTwelves ?? 0) + 1;
        perfectTwelveNames.push(t.name);
      }
      if (tTrainScore === 0) {
        ls.totalZeroScores = (ls.totalZeroScores ?? 0) + 1;
        zeroScoreNames.push(t.name);
      }
      if (isWin) {
        if (!ls.highestScoringVictor || tTrainScore > ls.highestScoringVictor.score) {
          ls.highestScoringVictor = { name: t.name, score: tTrainScore, gameNumber };
        }
        if (!ls.lowestScoringVictor || tTrainScore < ls.lowestScoringVictor.score) {
          ls.lowestScoringVictor = { name: t.name, score: tTrainScore, gameNumber };
        }
      }
    }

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
    const coVictors = victorsList
      .filter((v) => v.name.trim().toLowerCase() !== key)
      .map((v) => v.name);

    const deathIdx = (resultsPage.allDeathsOrdered ?? []).findIndex(
      (d) => d.tributeId === t.id
    );
    const deathRec = deathIdx >= 0 ? (resultsPage.allDeathsOrdered ?? [])[deathIdx] : undefined;
    const gamePlacement = isWin
      ? 1
      : deathIdx >= 0
      ? Math.max(1, snapshot.length - deathIdx)
      : snapshot.length;

    const victoryHistory: HallOfFameTributeVictory[] = [...(existing?.victoryHistory ?? [])];
    if (isWin) {
      victoryHistory.unshift({
        gameNumber,
        completedAt: nowIso,
        district: t.district,
        kills: t.kills,
        daysLasted,
        arenaThemeId: gameBiome,
        totalTributes: snapshot.length,
        trophies: gameTrophies,
        ...(t.earnedBadgesThisGame && t.earnedBadgesThisGame.length > 0
          ? { badges: [...t.earnedBadgesThisGame] }
          : {}),
        ...(coVictors.length > 0 ? { coVictors } : {}),
      });
    }

    const recentGames: TributeCareerGameRecord[] = [
      {
        gameNumber,
        completedAt: nowIso,
        arenaThemeId: gameBiome,
        district: t.district,
        placement: gamePlacement,
        totalTributes: snapshot.length,
        isWin,
        kills: t.kills,
        daysSurvived,
        ...(deathRec?.causeOfDeath ? { causeOfDeath: deathRec.causeOfDeath } : {}),
        ...(deathRec?.killerName ? { killerName: deathRec.killerName } : {}),
        ...(isWin && coVictors.length > 0 ? { coVictorNames: coVictors } : {}),
        ...(t.earnedBadgesThisGame && t.earnedBadgesThisGame.length > 0
          ? { badges: [...t.earnedBadgesThisGame] }
          : {}),
        trophies: gameTrophies,
      },
      ...(existing?.recentGames ?? []),
    ].slice(0, 20);

    // Archive EVERY tribute who finishes a game so Career Stats, Recent Games & Bonds stay complete
    store.tributes[key] = {
      key,
      name: t.name,
      lastDistrict: t.district,
      avatarUrl: sanitizeAvatarForStorage(t.avatarUrl) ?? existing?.avatarUrl,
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
        (existing?.totalAffairs ?? 0) + gameAffairs,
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
        gamePlacement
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
      recentGames,
      teammateCounts: { ...(existing?.teammateCounts ?? {}) },
      romanceCounts: { ...(existing?.romanceCounts ?? {}) },
      rivalCounts: { ...(existing?.rivalCounts ?? {}) },
      killedCounts: { ...(existing?.killedCounts ?? {}) },
      killedByCounts: { ...(existing?.killedByCounts ?? {}) },
    };
  }

  // Record cross-game Career Bond tallies (Best Friend, True Love, Archnemesis, Prey, Predator)
  const snapshotNameByKey = new Map<string, string>();
  for (const t of snapshot) {
    const k = t.name.trim().toLowerCase();
    if (k) snapshotNameByKey.set(k, t.name);
  }
  const incBond = (
    ownerKey: string,
    field: 'teammateCounts' | 'romanceCounts' | 'rivalCounts' | 'killedCounts' | 'killedByCounts',
    otherKey: string,
    otherName: string
  ) => {
    if (!ownerKey || !otherKey || ownerKey === otherKey) return;
    const owner = store.tributes[ownerKey];
    if (!owner) return;
    if (!owner[field]) owner[field] = {};
    const map = owner[field]!;
    map[otherKey] = {
      name: otherName,
      count: (map[otherKey]?.count ?? 0) + 1,
    };
  };

  // 1. Best Friend (teammates shared in this game; skip full-roster co-op siege squads)
  const seenTeamPairs = new Set<string>();
  const coopSquadCutoff = Math.max(10, Math.floor(snapshot.length * 0.7));
  for (const tm of resultsPage.allTeams ?? []) {
    const memberKeys = new Set<string>();
    for (const nm of tm.initialMemberNames ?? []) {
      const k = nm.trim().toLowerCase();
      if (k && snapshotNameByKey.has(k)) memberKeys.add(k);
    }
    for (const ev of tm.events ?? []) {
      if (ev.kind === 'joined') {
        for (const nm of ev.tributeNames ?? []) {
          const k = nm.trim().toLowerCase();
          if (k && snapshotNameByKey.has(k)) memberKeys.add(k);
        }
      }
    }
    if (memberKeys.size < 2 || memberKeys.size >= coopSquadCutoff) continue;
    const arr = Array.from(memberKeys);
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        const a = arr[i];
        const b = arr[j];
        const pKey = a < b ? `${a}|${b}` : `${b}|${a}`;
        if (seenTeamPairs.has(pKey)) continue;
        seenTeamPairs.add(pKey);
        incBond(a, 'teammateCounts', b, snapshotNameByKey.get(b) ?? b);
        incBond(b, 'teammateCounts', a, snapshotNameByKey.get(a) ?? a);
      }
    }
  }

  // 2. True Love (romances shared in this game)
  const seenRomancePairs = new Set<string>();
  for (const rom of resultsPage.allRomances ?? []) {
    const names =
      rom.allMemberNames && rom.allMemberNames.length >= 2
        ? rom.allMemberNames
        : [rom.tributeAName, rom.tributeBName];
    const keys = Array.from(
      new Set(
        names
          .map((nm) => nm?.trim().toLowerCase() ?? '')
          .filter((k) => Boolean(k) && snapshotNameByKey.has(k))
      )
    );
    for (let i = 0; i < keys.length; i++) {
      for (let j = i + 1; j < keys.length; j++) {
        const a = keys[i];
        const b = keys[j];
        const pKey = a < b ? `${a}|${b}` : `${b}|${a}`;
        if (seenRomancePairs.has(pKey)) continue;
        seenRomancePairs.add(pKey);
        incBond(a, 'romanceCounts', b, snapshotNameByKey.get(b) ?? b);
        incBond(b, 'romanceCounts', a, snapshotNameByKey.get(a) ?? a);
      }
    }
  }

  // 3. Archnemesis (hatred / rivalries in this game)
  const seenRivalPairs = new Set<string>();
  const recordRivalPair = (nameA?: string, nameB?: string) => {
    const a = nameA?.trim().toLowerCase() ?? '';
    const b = nameB?.trim().toLowerCase() ?? '';
    if (!a || !b || a === b || !snapshotNameByKey.has(a) || !snapshotNameByKey.has(b)) return;
    const pKey = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (seenRivalPairs.has(pKey)) return;
    seenRivalPairs.add(pKey);
    incBond(a, 'rivalCounts', b, snapshotNameByKey.get(b) ?? b);
    incBond(b, 'rivalCounts', a, snapshotNameByKey.get(a) ?? a);
  };
  for (const pair of resultsPage.allHatePairs ?? []) {
    recordRivalPair(pair.aName, pair.bName);
  }
  for (const t of snapshot) {
    for (const h of t.hatedEntries ?? []) {
      recordRivalPair(t.name, h.targetName);
    }
  }
  for (const bet of resultsPage.allBetrayals ?? []) {
    for (const tn of bet.targetNames ?? []) recordRivalPair(bet.betrayerName, tn);
    for (const ht of bet.hatedTargets ?? []) recordRivalPair(bet.betrayerName, ht.targetName);
  }
  for (const rev of resultsPage.allRevenges ?? []) {
    recordRivalPair(rev.avengerName, rev.killerName);
  }

  // 4. Prey & Predator (tribute-on-tribute kills in this game)
  for (const d of resultsPage.allDeathsOrdered ?? []) {
    if (!d.killerName || !d.name) continue;
    const killerKey = d.killerName.trim().toLowerCase();
    const victimKey = d.name.trim().toLowerCase();
    if (
      !killerKey ||
      !victimKey ||
      killerKey === victimKey ||
      !snapshotNameByKey.has(killerKey) ||
      !snapshotNameByKey.has(victimKey)
    ) {
      continue;
    }
    incBond(killerKey, 'killedCounts', victimKey, snapshotNameByKey.get(victimKey) ?? d.name);
    incBond(victimKey, 'killedByCounts', killerKey, snapshotNameByKey.get(killerKey) ?? d.killerName);
  }

  const newlySetRecords = Array.from(newlySetMap.values());
  const achievementsUnlocked = (options?.newlyUnlockedAchievements ?? []).map((a) => ({
    id: a.id,
    name: a.name,
  }));

  const pastVictorEntry: HallOfFameVictorEntry = {
    gameNumber,
    gameSessionId,
    completedAt: nowIso,
    startingTributeCount: snapshot.length,
    daysLasted,
    arenaThemeId: resultsPage.arenaThemeId ?? 'classic',
    finalEventType: resultsPage.finalEventType ?? null,
    ...(resultsPage.finalEventDisplayName
      ? { finalEventDisplayName: resultsPage.finalEventDisplayName }
      : {}),
    resolutionText:
      resultsPage.victors?.resolutionText ||
      (victorsList.length === 0
        ? 'No tribute survived the arena.'
        : `${victorsList.map((v) => v.name).join(' and ')} won the Games.`),
    victors: victorsList,
    isNoVictor: victorsList.length === 0,
    ...(newlySetRecords.length > 0 ? { recordsSet: newlySetRecords } : {}),
    ...(achievementsUnlocked.length > 0 ? { achievementsUnlocked } : {}),
    ...(options?.startingRoster
      ? { startingRoster: compactRosterForStorage(options.startingRoster) }
      : {}),
    resultsSnapshot: compactResultsPageForStorage(resultsPage),
    ...(bmCount > 0 ? { bloodMoonCount: bmCount } : {}),
    ...(bmKills > 0 ? { bloodMoonTotalKills: bmKills } : {}),
    ...(dwSlain > 0 ? { direWolvesSlain: dwSlain } : {}),
    ...(resultsPage.isFullVictorQuell ? { isFullVictorQuell: true } : {}),
    ...(gmLog.length > 0 ? { gamemakerActionsLog: [...gmLog] } : {}),
    ...(perfectTwelveNames.length > 0 ? { perfectTwelveNames } : {}),
    ...(zeroScoreNames.length > 0 ? { zeroScoreNames } : {}),
  };
  store.pastVictors = [pastVictorEntry, ...store.pastVictors.slice(0, MAX_PAST_VICTORS - 1)];

  saveHallOfFame(store);
  return { store, newlySetRecords, gameNumber };
}

export function saveGameToHallOfFame(
  entry: HallOfFameVictorEntry
): { store: HallOfFameStore; saved: boolean; error?: string } {
  const store = loadHallOfFame();
  const alreadyIdx = store.savedGames.findIndex(
    (g) => g.gameSessionId === entry.gameSessionId
  );
  if (alreadyIdx >= 0) {
    // Refresh saved entry metadata if needed
    const updated: HallOfFameSavedGameEntry = {
      ...store.savedGames[alreadyIdx],
      ...entry,
      savedAt: store.savedGames[alreadyIdx].savedAt,
    };
    store.savedGames = [
      ...store.savedGames.slice(0, alreadyIdx),
      updated,
      ...store.savedGames.slice(alreadyIdx + 1),
    ];
    saveHallOfFame(store);
    return { store, saved: true };
  }

  if (store.savedGames.length >= MAX_SAVED_GAMES) {
    return {
      store,
      saved: false,
      error: `Saved Games limit reached (${MAX_SAVED_GAMES}). Remove an older saved game first.`,
    };
  }

  const savedEntry: HallOfFameSavedGameEntry = {
    ...entry,
    savedAt: new Date().toISOString(),
  };
  store.savedGames = [savedEntry, ...store.savedGames];
  saveHallOfFame(store);
  return { store, saved: true };
}

export function removeSavedGameFromHallOfFame(gameSessionId: string): HallOfFameStore {
  const store = loadHallOfFame();
  store.savedGames = store.savedGames.filter((g) => g.gameSessionId !== gameSessionId);
  saveHallOfFame(store);
  return store;
}

export function saveTributeToHallOfFame(
  setup: TributeSetup
): { store: HallOfFameStore; saved: boolean; updated: boolean; error?: string } {
  const store = loadHallOfFame();
  const cleanName = setup.name.trim();
  const key = cleanName.toLowerCase();
  if (!key) {
    return { store, saved: false, updated: false, error: 'Tribute must have a name.' };
  }

  const existingIdx = store.savedTributes.findIndex((t) => t.key === key);
  const nowIso = new Date().toISOString();
  const storedSetup: TributeSetup = {
    ...setup,
    name: cleanName,
    avatarUrl: sanitizeAvatarForStorage(setup.avatarUrl),
  };

  if (existingIdx >= 0) {
    const updatedEntry: HallOfFameSavedTributeEntry = {
      key,
      name: cleanName,
      savedAt: nowIso,
      setup: storedSetup,
    };
    store.savedTributes = [
      updatedEntry,
      ...store.savedTributes.filter((_, idx) => idx !== existingIdx),
    ];
    saveHallOfFame(store);
    return { store, saved: true, updated: true };
  }

  if (store.savedTributes.length >= MAX_SAVED_TRIBUTES) {
    return {
      store,
      saved: false,
      updated: false,
      error: `Saved Tributes limit reached (${MAX_SAVED_TRIBUTES}). Remove a saved tribute first.`,
    };
  }

  const newEntry: HallOfFameSavedTributeEntry = {
    key,
    name: cleanName,
    savedAt: nowIso,
    setup: storedSetup,
  };
  store.savedTributes = [newEntry, ...store.savedTributes];
  saveHallOfFame(store);
  return { store, saved: true, updated: false };
}

export function updateSavedTributeInHallOfFame(
  oldKey: string,
  updatedSetup: TributeSetup
): HallOfFameStore {
  const store = loadHallOfFame();
  const cleanName = updatedSetup.name.trim() || 'Unnamed Tribute';
  const newKey = cleanName.toLowerCase();
  const nowIso = new Date().toISOString();
  const storedSetup: TributeSetup = {
    ...updatedSetup,
    name: cleanName,
    avatarUrl: sanitizeAvatarForStorage(updatedSetup.avatarUrl),
  };

  const withoutOld = store.savedTributes.filter(
    (t) => t.key !== oldKey && t.key !== newKey
  );
  const updatedEntry: HallOfFameSavedTributeEntry = {
    key: newKey,
    name: cleanName,
    savedAt: nowIso,
    setup: storedSetup,
  };
  store.savedTributes = [updatedEntry, ...withoutOld].slice(0, MAX_SAVED_TRIBUTES);
  saveHallOfFame(store);
  return store;
}

export function removeSavedTributeFromHallOfFame(key: string): HallOfFameStore {
  const store = loadHallOfFame();
  store.savedTributes = store.savedTributes.filter((t) => t.key !== key);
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
    const bestSex = Math.max(existing?.bestSingleGameSex ?? 0, sr.bestSingleGameSex ?? 0);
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
    tryUpdateRecord(
      store,
      'most_kills_single_game',
      bestKills,
      sr.name,
      refGameNum,
      nowIso,
      sr.lastDistrict,
      'Restored from tribute file'
    );
    tryUpdateRecord(
      store,
      'most_good_deeds_single_game',
      bestGood,
      sr.name,
      refGameNum,
      nowIso,
      sr.lastDistrict,
      'Restored from tribute file'
    );
    tryUpdateRecord(
      store,
      'most_bad_deeds_single_game',
      bestBad,
      sr.name,
      refGameNum,
      nowIso,
      sr.lastDistrict,
      'Restored from tribute file'
    );
    tryUpdateRecord(
      store,
      'most_trophies_single_game',
      bestTrophies,
      sr.name,
      refGameNum,
      nowIso,
      sr.lastDistrict,
      'Restored from tribute file'
    );
    tryUpdateRecord(
      store,
      'highest_popularity',
      bestPop,
      sr.name,
      refGameNum,
      nowIso,
      sr.lastDistrict,
      'Restored from tribute file'
    );
    tryUpdateRecord(
      store,
      'highest_combat_score',
      bestCombat,
      sr.name,
      refGameNum,
      nowIso,
      sr.lastDistrict,
      'Restored from tribute file'
    );
    tryUpdateRecord(
      store,
      'most_funds_single_game',
      bestFunds,
      sr.name,
      refGameNum,
      nowIso,
      sr.lastDistrict,
      'Restored from tribute file'
    );
    tryUpdateRecord(
      store,
      'most_romances_single_game',
      bestRomances,
      sr.name,
      refGameNum,
      nowIso,
      sr.lastDistrict,
      'Restored from tribute file'
    );
    tryUpdateRecord(
      store,
      'most_sex_single_game',
      bestSex,
      sr.name,
      refGameNum,
      nowIso,
      sr.lastDistrict,
      'Restored from tribute file'
    );
    tryUpdateRecord(
      store,
      'most_haters_at_once',
      maxHaters,
      sr.name,
      refGameNum,
      nowIso,
      sr.lastDistrict,
      'Restored from tribute file'
    );
    if (bestPolycule >= 3) {
      tryUpdateRecord(
        store,
        'largest_polycule',
        bestPolycule,
        sr.name,
        refGameNum,
        nowIso,
        sr.lastDistrict,
        'Restored from tribute file'
      );
    }

    if (isInducted || mergedVictories.length > 0 || existing) {
      store.tributes[key] = {
        key,
        name: sr.name,
        lastDistrict: sr.lastDistrict,
        avatarUrl: sanitizeAvatarForStorage(sr.avatarUrl) ?? existing?.avatarUrl,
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

export interface HallOfFameArchiveFile {
  format: 'uhg-hall-of-fame-archive';
  version: 1;
  exportedAt: string;
  store: HallOfFameStore;
}

export function exportHallOfFameArchive(store: HallOfFameStore): string {
  const payload: HallOfFameArchiveFile = {
    format: 'uhg-hall-of-fame-archive',
    version: 1,
    exportedAt: new Date().toISOString(),
    store,
  };
  return JSON.stringify(payload, null, 2);
}

export function downloadHallOfFameArchive(store: HallOfFameStore): void {
  const json = exportHallOfFameArchive(store);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `hunger-games-hall-of-fame-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function sanitizeImportedStore(raw: Partial<HallOfFameStore>): HallOfFameStore {
  const tributes: Record<string, HallOfFameLegendRecord> = {};
  if (raw.tributes && typeof raw.tributes === 'object') {
    for (const [k, rec] of Object.entries(raw.tributes)) {
      if (!rec || typeof rec !== 'object' || !rec.name) continue;
      const key = k.trim().toLowerCase();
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
      tributes[key] = {
        ...rec,
        key,
        badges,
        inductionReasons: reasons,
        inducted: Boolean(rec.inducted || reasons.length > 0),
        victoryHistory: Array.isArray(rec.victoryHistory) ? rec.victoryHistory : [],
      };
    }
  }
  const pastVictors = Array.isArray(raw.pastVictors)
    ? raw.pastVictors.slice(0, MAX_PAST_VICTORS)
    : [];
  const savedGames = Array.isArray(raw.savedGames)
    ? raw.savedGames.slice(0, MAX_SAVED_GAMES)
    : [];
  const savedTributes = Array.isArray(raw.savedTributes)
    ? raw.savedTributes.slice(0, MAX_SAVED_TRIBUTES)
    : [];
  const gamesRecorded =
    typeof raw.gamesRecorded === 'number' && raw.gamesRecorded >= 0
      ? Math.max(raw.gamesRecorded, pastVictors.length)
      : pastVictors.length;
  return {
    gamesRecorded,
    recordedGameIds: Array.isArray(raw.recordedGameIds)
      ? Array.from(new Set(raw.recordedGameIds.filter((x) => typeof x === 'string')))
      : pastVictors.map((pv) => pv.gameSessionId),
    pastVictors,
    savedGames,
    savedTributes,
    records: raw.records && typeof raw.records === 'object' ? { ...raw.records } : {},
    tributes,
    lifetimeStats: normalizeLifetimeStats(raw.lifetimeStats, pastVictors, gamesRecorded),
  };
}

function mergeRecordCounts(
  a: Record<string, number>,
  b: Record<string, number>
): Record<string, number> {
  const out: Record<string, number> = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (typeof v === 'number' && Number.isFinite(v)) {
      out[k] = (out[k] ?? 0) + v;
    }
  }
  return out;
}

export function importHallOfFameArchive(
  rawJson: string,
  mode: 'merge' | 'replace' = 'merge'
): { store: HallOfFameStore; summary: string; error?: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      store: loadHallOfFame(),
      summary: '',
      error: 'Invalid JSON file. Please select a valid Hall of Fame archive (.json).',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      store: loadHallOfFame(),
      summary: '',
      error: 'Archive file is empty or malformed.',
    };
  }

  const envelope = parsed as Partial<HallOfFameArchiveFile> & Partial<HallOfFameStore>;
  const rawStore: Partial<HallOfFameStore> | undefined =
    envelope.format === 'uhg-hall-of-fame-archive' && envelope.store
      ? envelope.store
      : Array.isArray(envelope.pastVictors) ||
        Array.isArray(envelope.savedGames) ||
        envelope.tributes
      ? envelope
      : undefined;

  if (!rawStore || typeof rawStore !== 'object') {
    return {
      store: loadHallOfFame(),
      summary: '',
      error: 'This file does not appear to be a Hunger Games Hall of Fame archive.',
    };
  }

  const incoming = sanitizeImportedStore(rawStore);

  if (mode === 'replace') {
    saveHallOfFame(incoming);
    return {
      store: incoming,
      summary: `Replaced Hall of Fame with ${incoming.pastVictors.length} past victor games, ${incoming.savedGames.length} saved games, and ${incoming.savedTributes.length} saved tributes.`,
    };
  }

  // Merge mode: preserve local history while deduplicating shared games and combining records
  const current = loadHallOfFame();
  const seenVictorIds = new Set(current.pastVictors.map((pv) => pv.gameSessionId));
  let addedPastVictors = 0;
  const mergedPastVictors = [...current.pastVictors];
  for (const pv of incoming.pastVictors) {
    if (!seenVictorIds.has(pv.gameSessionId)) {
      seenVictorIds.add(pv.gameSessionId);
      mergedPastVictors.push(pv);
      addedPastVictors += 1;
    }
  }
  mergedPastVictors.sort((a, b) => b.completedAt.localeCompare(a.completedAt));

  const seenSavedGameIds = new Set(current.savedGames.map((sg) => sg.gameSessionId));
  let addedSavedGames = 0;
  const mergedSavedGames = [...current.savedGames];
  for (const sg of incoming.savedGames) {
    if (!seenSavedGameIds.has(sg.gameSessionId)) {
      seenSavedGameIds.add(sg.gameSessionId);
      mergedSavedGames.push(sg);
      addedSavedGames += 1;
    }
  }

  const seenSavedTributeKeys = new Set(current.savedTributes.map((st) => st.key));
  let addedSavedTributes = 0;
  const mergedSavedTributes = [...current.savedTributes];
  for (const st of incoming.savedTributes) {
    if (!seenSavedTributeKeys.has(st.key)) {
      seenSavedTributeKeys.add(st.key);
      mergedSavedTributes.push(st);
      addedSavedTributes += 1;
    }
  }

  const mergedRecords: Partial<Record<HallOfFameRecordId, HallOfFameSingleGameRecord>> = {
    ...current.records,
  };
  for (const def of HALL_OF_FAME_RECORD_DEFINITIONS) {
    const curRec = mergedRecords[def.id];
    const incRec = incoming.records[def.id];
    if (!incRec) continue;
    if (!curRec) {
      mergedRecords[def.id] = incRec;
    } else {
      const better =
        def.direction === 'max' ? incRec.value > curRec.value : incRec.value < curRec.value;
      if (better) mergedRecords[def.id] = incRec;
    }
  }

  const mergedTributes: Record<string, HallOfFameLegendRecord> = { ...current.tributes };
  for (const [key, inc] of Object.entries(incoming.tributes)) {
    const ex = mergedTributes[key];
    if (!ex) {
      mergedTributes[key] = inc;
      continue;
    }
    const badges = sanitizeBadgeList([...ex.badges, ...inc.badges]);
    const victoryKey = (v: HallOfFameTributeVictory) => `${v.completedAt}|${v.gameNumber}|${v.district}`;
    const victoryMap = new Map(ex.victoryHistory.map((v) => [victoryKey(v), v]));
    for (const v of inc.victoryHistory) {
      const vk = victoryKey(v);
      if (!victoryMap.has(vk)) victoryMap.set(vk, v);
    }
    const mergedVictories = Array.from(victoryMap.values()).sort((a, b) =>
      b.completedAt.localeCompare(a.completedAt)
    );
    const wins = Math.max(ex.wins, inc.wins, mergedVictories.length);
    const bestWinStreak = Math.max(ex.bestWinStreak, inc.bestWinStreak);
    const totalKills = Math.max(ex.totalKills, inc.totalKills);
    const reasons = Array.from(
      new Set([
        ...ex.inductionReasons,
        ...inc.inductionReasons,
        ...computeInductionReasons({ wins, bestWinStreak, totalKills, badges }),
      ])
    );
    mergedTributes[key] = {
      ...ex,
      avatarUrl: ex.avatarUrl ?? inc.avatarUrl,
      gamesPlayed: Math.max(ex.gamesPlayed, inc.gamesPlayed),
      wins,
      bestWinStreak,
      totalKills,
      totalRomances: Math.max(ex.totalRomances, inc.totalRomances),
      totalSex: Math.max(ex.totalSex, inc.totalSex),
      totalAffairs: Math.max(ex.totalAffairs, inc.totalAffairs),
      totalBetrayals: Math.max(ex.totalBetrayals, inc.totalBetrayals),
      totalGoodDeeds: Math.max(ex.totalGoodDeeds, inc.totalGoodDeeds),
      totalBadDeeds: Math.max(ex.totalBadDeeds, inc.totalBadDeeds),
      totalFundsReceived: Math.max(ex.totalFundsReceived, inc.totalFundsReceived),
      totalTrophies: Math.max(ex.totalTrophies, inc.totalTrophies),
      bestPlacement: Math.min(ex.bestPlacement, inc.bestPlacement),
      bestSingleGameKills: Math.max(ex.bestSingleGameKills, inc.bestSingleGameKills),
      bestSingleGameDaysSurvived: Math.max(
        ex.bestSingleGameDaysSurvived,
        inc.bestSingleGameDaysSurvived
      ),
      bestSingleGameGoodDeeds: Math.max(ex.bestSingleGameGoodDeeds, inc.bestSingleGameGoodDeeds),
      bestSingleGameBadDeeds: Math.max(ex.bestSingleGameBadDeeds, inc.bestSingleGameBadDeeds),
      bestSingleGameBetrayals: Math.max(ex.bestSingleGameBetrayals, inc.bestSingleGameBetrayals),
      bestSingleGamePolyculeSize: Math.max(
        ex.bestSingleGamePolyculeSize,
        inc.bestSingleGamePolyculeSize
      ),
      bestSingleGameFunds: Math.max(ex.bestSingleGameFunds, inc.bestSingleGameFunds),
      bestSingleGameRomances: Math.max(ex.bestSingleGameRomances, inc.bestSingleGameRomances),
      bestSingleGameSex: Math.max(ex.bestSingleGameSex, inc.bestSingleGameSex),
      bestSingleGameTrophies: Math.max(ex.bestSingleGameTrophies, inc.bestSingleGameTrophies),
      bestPeakPopularity: Math.max(ex.bestPeakPopularity, inc.bestPeakPopularity),
      bestPeakCombatScore: Math.max(ex.bestPeakCombatScore, inc.bestPeakCombatScore),
      maxSimultaneousHaters: Math.max(ex.maxSimultaneousHaters, inc.maxSimultaneousHaters),
      badges,
      inducted: Boolean(ex.inducted || inc.inducted || reasons.length > 0),
      inductionReasons: reasons,
      victoryHistory: mergedVictories.slice(0, 50),
      recentGames: [...(ex.recentGames ?? []), ...(inc.recentGames ?? [])]
        .sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || ''))
        .filter((g, idx, arr) => arr.findIndex((x) => x.completedAt === g.completedAt && x.gameNumber === g.gameNumber) === idx)
        .slice(0, 20),
      teammateCounts: (() => {
        const merged: Record<string, { name: string; count: number }> = { ...(ex.teammateCounts ?? {}) };
        for (const [k, v] of Object.entries(inc.teammateCounts ?? {})) {
          merged[k] = { name: v.name, count: Math.max(merged[k]?.count ?? 0, v.count) };
        }
        return merged;
      })(),
      romanceCounts: (() => {
        const merged: Record<string, { name: string; count: number }> = { ...(ex.romanceCounts ?? {}) };
        for (const [k, v] of Object.entries(inc.romanceCounts ?? {})) {
          merged[k] = { name: v.name, count: Math.max(merged[k]?.count ?? 0, v.count) };
        }
        return merged;
      })(),
      rivalCounts: (() => {
        const merged: Record<string, { name: string; count: number }> = { ...(ex.rivalCounts ?? {}) };
        for (const [k, v] of Object.entries(inc.rivalCounts ?? {})) {
          merged[k] = { name: v.name, count: Math.max(merged[k]?.count ?? 0, v.count) };
        }
        return merged;
      })(),
      killedCounts: (() => {
        const merged: Record<string, { name: string; count: number }> = { ...(ex.killedCounts ?? {}) };
        for (const [k, v] of Object.entries(inc.killedCounts ?? {})) {
          merged[k] = { name: v.name, count: Math.max(merged[k]?.count ?? 0, v.count) };
        }
        return merged;
      })(),
      killedByCounts: (() => {
        const merged: Record<string, { name: string; count: number }> = { ...(ex.killedByCounts ?? {}) };
        for (const [k, v] of Object.entries(inc.killedByCounts ?? {})) {
          merged[k] = { name: v.name, count: Math.max(merged[k]?.count ?? 0, v.count) };
        }
        return merged;
      })(),
    };
  }

  const mergedRecordedIds = Array.from(
    new Set([...current.recordedGameIds, ...incoming.recordedGameIds])
  );
  const newUniqueGamesCount = Math.max(
    addedPastVictors,
    mergedRecordedIds.length - current.recordedGameIds.length
  );
  const curLs = current.lifetimeStats;
  const incLs = incoming.lifetimeStats;

  const mergedNameUsage: Record<string, { name: string; count: number }> = {};
  for (const [k, entry] of Object.entries(curLs.tributeNameUsage ?? {})) {
    mergedNameUsage[k] = { name: entry.name, count: entry.count };
  }
  for (const [k, entry] of Object.entries(incLs.tributeNameUsage ?? {})) {
    if (mergedNameUsage[k]) {
      mergedNameUsage[k].count += entry.count;
    } else {
      mergedNameUsage[k] = { name: entry.name, count: entry.count };
    }
  }

  const mergedStore: HallOfFameStore = {
    gamesRecorded: Math.max(
      current.gamesRecorded + newUniqueGamesCount,
      mergedPastVictors.length
    ),
    recordedGameIds: mergedRecordedIds,
    pastVictors: mergedPastVictors.slice(0, MAX_PAST_VICTORS),
    savedGames: mergedSavedGames.slice(0, MAX_SAVED_GAMES),
    savedTributes: mergedSavedTributes.slice(0, MAX_SAVED_TRIBUTES),
    records: mergedRecords,
    tributes: mergedTributes,
    lifetimeStats:
      newUniqueGamesCount > 0
        ? {
            totalGames: curLs.totalGames + incLs.totalGames,
            singleVictorGames: curLs.singleVictorGames + incLs.singleVictorGames,
            twoVictorGames: curLs.twoVictorGames + incLs.twoVictorGames,
            noVictorGames: curLs.noVictorGames + incLs.noVictorGames,
            tributeNameUsage: mergedNameUsage,
            totalDeaths: curLs.totalDeaths + incLs.totalDeaths,
            totalKills: curLs.totalKills + incLs.totalKills,
            totalRomances: curLs.totalRomances + incLs.totalRomances,
            totalSex: curLs.totalSex + incLs.totalSex,
            totalAffairs: curLs.totalAffairs + incLs.totalAffairs,
            totalBetrayals: curLs.totalBetrayals + incLs.totalBetrayals,
            totalGoodDeeds: curLs.totalGoodDeeds + incLs.totalGoodDeeds,
            totalBadDeeds: curLs.totalBadDeeds + incLs.totalBadDeeds,
            totalFunds: curLs.totalFunds + incLs.totalFunds,
            totalTrophies: curLs.totalTrophies + incLs.totalTrophies,
            totalBadgeAwards: curLs.totalBadgeAwards + incLs.totalBadgeAwards,
          }
        : curLs,
  };

  saveHallOfFame(mergedStore);
  return {
    store: mergedStore,
    summary: `Merged archive: +${addedPastVictors} past victor games, +${addedSavedGames} saved games, +${addedSavedTributes} saved tributes.`,
  };
}

