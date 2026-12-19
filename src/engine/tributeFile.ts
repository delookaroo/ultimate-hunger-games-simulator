import { SeasonTributeRecord } from './seasonStats';
import {
  Courage,
  Morality,
  Pronouns,
  TributeBadgeId,
  TributeSetup,
  TributeSnapshot,
} from './types';
import { sanitizeBadgeList, unlockSeasonHistorianAchievement } from './badgesAndAchievements';
import {
  ExportedTributeHallOfFame,
  HallOfFameTributeVictory,
  buildExportedHallOfFameForTribute,
  loadHallOfFame,
} from './hallOfFame';
import { normalizeTributeColor } from './tributeColors';

export interface ExportedTributeSeasonStats {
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
  badges?: TributeBadgeId[];
}

export interface ExportedTributeFile {
  format: 'uhg-tribute-v1';
  exportedAt: string;
  tribute: {
    name: string;
    pronouns: Pronouns;
    str: number;
    dex: number;
    int: number;
    cha: number;
    morality: Morality;
    courage: Courage;
    avatarUrl?: string;
    nameColor?: string;
    lastDistrict?: number;
  };
  seasonStats?: ExportedTributeSeasonStats;
  hallOfFame?: ExportedTributeHallOfFame;
}

export interface TributeExportSource {
  name: string;
  pronouns: Pronouns;
  str: number;
  dex: number;
  int: number;
  cha: number;
  morality: Morality;
  courage: Courage;
  avatarUrl?: string;
  nameColor?: string;
  district?: number;
}

export function buildTributeExportSourceFromSetup(t: TributeSetup): TributeExportSource {
  return {
    name: t.name.trim() || `Tribute ${t.slot}`,
    pronouns: t.pronouns,
    str: t.str,
    dex: t.dex,
    int: t.int,
    cha: t.cha,
    morality: t.morality,
    courage: t.courage,
    avatarUrl: t.avatarUrl,
    nameColor: t.nameColor,
    district: t.district,
  };
}

export function buildTributeExportSourceFromSnapshot(
  s: TributeSnapshot
): TributeExportSource {
  return {
    name: s.name,
    pronouns: s.pronouns,
    str: s.initialStr,
    dex: s.initialDex,
    int: s.initialInt,
    cha: s.initialCha,
    morality: s.morality,
    courage: s.courage,
    avatarUrl: s.avatarUrl,
    nameColor: s.nameColor,
    district: s.district,
  };
}

export function buildTributeExportSourceFromSeasonRecord(
  rec: SeasonTributeRecord
): TributeExportSource {
  return {
    name: rec.name,
    pronouns: rec.pronouns ?? 'they/them',
    str: typeof rec.str === 'number' ? rec.str : 2,
    dex: typeof rec.dex === 'number' ? rec.dex : 2,
    int: typeof rec.int === 'number' ? rec.int : 2,
    cha: typeof rec.cha === 'number' ? rec.cha : 2,
    morality: rec.morality ?? 'neutral',
    courage: rec.courage ?? 'neutral',
    avatarUrl: rec.avatarUrl,
    nameColor: rec.nameColor,
    district: rec.lastDistrict,
  };
}

export function buildTributeFilePayload(
  source: TributeExportSource,
  seasonRecord?: SeasonTributeRecord
): ExportedTributeFile {
  const normalizedColor = normalizeTributeColor(source.nameColor);
  const payload: ExportedTributeFile = {
    format: 'uhg-tribute-v1',
    exportedAt: new Date().toISOString(),
    tribute: {
      name: source.name.trim(),
      pronouns: source.pronouns,
      str: clampStat(source.str),
      dex: clampStat(source.dex),
      int: clampStat(source.int),
      cha: clampStat(source.cha),
      morality: source.morality,
      courage: source.courage,
      ...(source.avatarUrl ? { avatarUrl: source.avatarUrl } : {}),
      ...(normalizedColor ? { nameColor: normalizedColor } : {}),
      ...(typeof source.district === 'number' ? { lastDistrict: source.district } : {}),
    },
  };

  if (seasonRecord && seasonRecord.gamesPlayed > 0) {
    payload.seasonStats = {
      gamesPlayed: seasonRecord.gamesPlayed,
      wins: seasonRecord.wins,
      totalKills: seasonRecord.totalKills,
      totalRomances: seasonRecord.totalRomances,
      totalBetrayals: seasonRecord.totalBetrayals,
      totalGoodDeeds: seasonRecord.totalGoodDeeds ?? 0,
      totalBadDeeds: seasonRecord.totalBadDeeds ?? 0,
      totalSex: seasonRecord.totalSex ?? 0,
      totalAffairs: seasonRecord.totalAffairs ?? 0,
      totalFundsReceived: seasonRecord.totalFundsReceived ?? 0,
      totalTrophies: seasonRecord.totalTrophies ?? 0,
      placementSum: seasonRecord.placementSum,
      bestPlacement: seasonRecord.bestPlacement,
      currentWinStreak: seasonRecord.currentWinStreak ?? 0,
      bestWinStreak: seasonRecord.bestWinStreak ?? 0,
      bestSingleGameKills: seasonRecord.bestSingleGameKills ?? 0,
      bestSingleGameRomances: seasonRecord.bestSingleGameRomances ?? 0,
      bestSingleGameSex: seasonRecord.bestSingleGameSex ?? 0,
      bestSingleGameTrophies: seasonRecord.bestSingleGameTrophies ?? 0,
      bestPeakPopularity: seasonRecord.bestPeakPopularity ?? 0,
      bestPeakCombatScore: seasonRecord.bestPeakCombatScore ?? 0,
      maxSimultaneousHaters: seasonRecord.maxSimultaneousHaters ?? 0,
      bestSingleGameDaysSurvived: seasonRecord.bestSingleGameDaysSurvived ?? 0,
      bestSingleGameGoodDeeds: seasonRecord.bestSingleGameGoodDeeds ?? 0,
      bestSingleGameBadDeeds: seasonRecord.bestSingleGameBadDeeds ?? 0,
      bestSingleGameBetrayals: seasonRecord.bestSingleGameBetrayals ?? 0,
      bestSingleGamePolyculeSize: seasonRecord.bestSingleGamePolyculeSize ?? 0,
      bestSingleGameFunds: seasonRecord.bestSingleGameFunds ?? 0,
      badges: sanitizeBadgeList(seasonRecord.badges),
    };
  }

  if (typeof window !== 'undefined') {
    const hofExport = buildExportedHallOfFameForTribute(
      loadHallOfFame(),
      source.name,
      seasonRecord
    );
    if (hofExport) {
      payload.hallOfFame = hofExport;
    }
  }

  return payload;
}

export function downloadSingleTributeFile(
  source: TributeExportSource,
  seasonRecord?: SeasonTributeRecord
): void {
  const payload = buildTributeFilePayload(source, seasonRecord);
  const slug =
    payload.tribute.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'tribute';
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug}-tribute.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  unlockSeasonHistorianAchievement();
}

function clampStat(val: unknown): number {
  const n = typeof val === 'number' ? Math.round(val) : Number(val);
  if (!Number.isFinite(n)) return 2;
  return Math.max(0, Math.min(4, n));
}

function normalizePronouns(val: unknown): Pronouns {
  if (val === 'he/him' || val === 'she/her' || val === 'they/them') return val;
  return 'they/them';
}

function normalizeMorality(val: unknown): Morality {
  if (val === 'good' || val === 'neutral' || val === 'evil') return val;
  return 'neutral';
}

function normalizeCourage(val: unknown): Courage {
  if (val === 'brave' || val === 'neutral' || val === 'cowardly') return val;
  return 'neutral';
}

function sanitizeAvatarUrl(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:image/')) {
    return trimmed;
  }
  return undefined;
}

function nonNegInt(val: unknown, fallback = 0): number {
  const n = typeof val === 'number' ? Math.round(val) : Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return n;
}

function nonNegDecimal(val: unknown, fallback = 0): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.round(n * 10) / 10;
}

export function parseSingleTributeFile(
  rawText: string
): { ok: true; data: ExportedTributeFile } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: 'Invalid tribute file. Please upload a .json file downloaded from this simulator.',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Tribute file is empty or malformed.' };
  }

  const root = parsed as Record<string, unknown>;
  const tribRaw =
    root.tribute && typeof root.tribute === 'object'
      ? (root.tribute as Record<string, unknown>)
      : root;

  const rawName = typeof tribRaw.name === 'string' ? tribRaw.name.trim() : '';
  if (!rawName) {
    return { ok: false, error: 'Tribute file is missing a valid tribute name.' };
  }

  const avatarUrl = sanitizeAvatarUrl(tribRaw.avatarUrl);
  const nameColor = normalizeTributeColor(
    typeof tribRaw.nameColor === 'string' ? tribRaw.nameColor : undefined
  );
  const lastDistrict =
    typeof tribRaw.lastDistrict === 'number' &&
    Number.isFinite(tribRaw.lastDistrict) &&
    tribRaw.lastDistrict >= 1 &&
    tribRaw.lastDistrict <= 13
      ? Math.round(tribRaw.lastDistrict)
      : undefined;

  const tribute: ExportedTributeFile['tribute'] = {
    name: rawName.slice(0, 32),
    pronouns: normalizePronouns(tribRaw.pronouns),
    str: clampStat(tribRaw.str),
    dex: clampStat(tribRaw.dex),
    int: clampStat(tribRaw.int),
    cha: clampStat(tribRaw.cha),
    morality: normalizeMorality(tribRaw.morality),
    courage: normalizeCourage(tribRaw.courage),
    ...(avatarUrl ? { avatarUrl } : {}),
    ...(nameColor ? { nameColor } : {}),
    ...(lastDistrict ? { lastDistrict } : {}),
  };

  let seasonStats: ExportedTributeSeasonStats | undefined;
  if (root.seasonStats && typeof root.seasonStats === 'object') {
    const ss = root.seasonStats as Record<string, unknown>;
    const gamesPlayed = nonNegInt(ss.gamesPlayed, 0);
    if (gamesPlayed > 0) {
      const currentWinStreak = nonNegInt(ss.currentWinStreak, 0);
      const bestWinStreak = Math.max(currentWinStreak, nonNegInt(ss.bestWinStreak, 0));
      seasonStats = {
        gamesPlayed,
        wins: Math.min(gamesPlayed, nonNegInt(ss.wins, 0)),
        totalKills: nonNegInt(ss.totalKills, 0),
        totalRomances: nonNegInt(ss.totalRomances, 0),
        totalBetrayals: nonNegInt(ss.totalBetrayals, 0),
        totalGoodDeeds: nonNegInt(ss.totalGoodDeeds, 0),
        totalBadDeeds: nonNegInt(ss.totalBadDeeds, 0),
        totalSex: nonNegInt(ss.totalSex, 0),
        totalAffairs: nonNegInt(ss.totalAffairs, 0),
        totalFundsReceived: nonNegDecimal(ss.totalFundsReceived, 0),
        totalTrophies: nonNegInt(ss.totalTrophies, 0),
        placementSum: Math.max(gamesPlayed, nonNegInt(ss.placementSum, gamesPlayed)),
        bestPlacement: Math.max(1, nonNegInt(ss.bestPlacement, 1)),
        currentWinStreak,
        bestWinStreak,
        bestSingleGameKills: nonNegInt(ss.bestSingleGameKills, 0),
        bestSingleGameRomances: nonNegInt(ss.bestSingleGameRomances, 0),
        bestSingleGameSex: nonNegInt(ss.bestSingleGameSex, 0),
        bestSingleGameTrophies: nonNegInt(ss.bestSingleGameTrophies, 0),
        bestPeakPopularity: nonNegDecimal(ss.bestPeakPopularity, 0),
        bestPeakCombatScore: nonNegInt(ss.bestPeakCombatScore, 0),
        maxSimultaneousHaters: nonNegInt(ss.maxSimultaneousHaters, 0),
        bestSingleGameDaysSurvived: nonNegInt(ss.bestSingleGameDaysSurvived, 0),
        bestSingleGameGoodDeeds: nonNegInt(ss.bestSingleGameGoodDeeds, 0),
        bestSingleGameBadDeeds: nonNegInt(ss.bestSingleGameBadDeeds, 0),
        bestSingleGameBetrayals: nonNegInt(ss.bestSingleGameBetrayals, 0),
        bestSingleGamePolyculeSize: nonNegInt(ss.bestSingleGamePolyculeSize, 0),
        bestSingleGameFunds: nonNegDecimal(ss.bestSingleGameFunds, 0),
        badges: sanitizeBadgeList(ss.badges),
      };
    }
  }

  let hallOfFame: ExportedTributeHallOfFame | undefined;
  if (root.hallOfFame && typeof root.hallOfFame === 'object') {
    const hf = root.hallOfFame as Record<string, unknown>;
    const rawVictories = Array.isArray(hf.victoryHistory) ? hf.victoryHistory : [];
    const victoryHistory: HallOfFameTributeVictory[] = rawVictories
      .filter((v): v is Record<string, unknown> => Boolean(v && typeof v === 'object'))
      .map((v) => ({
        gameNumber: Math.max(1, nonNegInt(v.gameNumber, 1)),
        completedAt:
          typeof v.completedAt === 'string' ? v.completedAt : new Date().toISOString(),
        district: Math.max(1, Math.min(13, nonNegInt(v.district, 1))),
        kills: nonNegInt(v.kills, 0),
        daysLasted: Math.max(1, nonNegInt(v.daysLasted, 1)),
        ...(Array.isArray(v.coVictors) && v.coVictors.length > 0
          ? {
              coVictors: v.coVictors
                .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
                .map((c) => c.trim()),
            }
          : {}),
      }));
    hallOfFame = {
      inducted: Boolean(hf.inducted),
      ...(typeof hf.inductedAt === 'string' ? { inductedAt: hf.inductedAt } : {}),
      ...(Array.isArray(hf.inductionReasons)
        ? {
            inductionReasons: hf.inductionReasons.filter(
              (r): r is string => typeof r === 'string' && r.trim().length > 0
            ),
          }
        : {}),
      bestSingleGameDaysSurvived: nonNegInt(hf.bestSingleGameDaysSurvived, 0),
      bestSingleGameGoodDeeds: nonNegInt(hf.bestSingleGameGoodDeeds, 0),
      bestSingleGameBadDeeds: nonNegInt(hf.bestSingleGameBadDeeds, 0),
      bestSingleGameBetrayals: nonNegInt(hf.bestSingleGameBetrayals, 0),
      bestSingleGamePolyculeSize: nonNegInt(hf.bestSingleGamePolyculeSize, 0),
      bestSingleGameFunds: nonNegDecimal(hf.bestSingleGameFunds, 0),
      ...(victoryHistory.length > 0 ? { victoryHistory } : {}),
    };
  }

  return {
    ok: true,
    data: {
      format: 'uhg-tribute-v1',
      exportedAt:
        typeof root.exportedAt === 'string' ? root.exportedAt : new Date().toISOString(),
      tribute,
      ...(seasonStats ? { seasonStats } : {}),
      ...(hallOfFame ? { hallOfFame } : {}),
    },
  };
}
