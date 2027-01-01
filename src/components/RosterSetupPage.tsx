import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Award,
  BarChart3,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Crown,
  Dices,
  Download,
  Eye,
  FolderOpen,
  Heart,
  History,
  Lock,
  Maximize2,
  Minimize2,
  Minus,
  Pencil,
  Plus,
  Radio,
  RotateCcw,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  Swords,
  Trash2,
  Trophy,
  Unlock,
  Upload,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  ARENA_THEME_LIST,
  getArenaTheme,
} from '../engine/arenaThemes';
import {
  getBiomeCatalogMeta,
} from '../engine/biomes/biomeCatalog';
import {
  GAME_PRESETS,
  GAME_PRESET_CATEGORIES,
  GamePresetCategory,
  getGamePresetById,
} from '../engine/gamePresets';
import { BannerPreviewByKey } from './PhaseBannerVisual';
import { BiomePickerModal } from './BiomePickerModal';
import {
  BiomeSpecificOptionsPanel,
  CrossBiomeSystemModifiersPanel,
} from './BiomeSpecificOptionsPanel';
import { SavedRosterLibraryModal } from './SavedRosterLibraryModal';
import { loadSavedRosters, type SavedRosterEntry } from '../engine/savedRosters';
import { useBannerExpanded } from '../engine/bannerStyle';
import { PRE_GAME_RELATION_BACKSTORIES } from '../engine/preGameRelBackstories';
import {
  ALL_EARNABLE_TRAIT_META,
  formatEvolvingTraitLabel,
} from '../engine/dynamicDramaEngine';
import {
  EvolvingTraitId,
  ArenaThemeId,
  CapitolBountyOdds,
  Courage,
  CrossBiomeEnvRuleId,
  CrossBiomeGimmickId,
  CrossBiomeThreatId,
  CustomStartingTeam,
  HaloSkullId,
  Morality,
  PreGameRelation,
  PreGameRelationType,
  Pronouns,
  SimulationConfig,
  TributeSetup,
  TributesPerDistrict,
  WEAPONS,
  getBiomeModeDefaultVars,
  getDefaultArmorSpawns,
  getDefaultDonationThreshold,
  getDefaultFinalEventWindowStart,
  getDefaultSimulationConfig,
  getDefaultTeamSizeCap,
  getDefaultWeaponSpawns,
} from '../engine/types';
import { HALO_SKULL_LIST } from '../engine/haloCatalog';
import {
  CROSS_BIOME_ENV_RULES,
  CROSS_BIOME_GIMMICKS,
  CROSS_BIOME_THREATS,
  CROSS_BIOME_WEAPON_POOLS,
  getBiomeMapLayoutMeta,
  getCrossBiomeCompatibility,
} from '../engine/crossBiomeVariables';
import {
  SEASON_SORT_COLUMNS,
  SeasonSortKey,
  SeasonStatsStore,
  SeasonTributeRecord,
  SortDirection,
  getDefaultSeasonSortDirection,
  getSeasonRecordByName,
  sortSeasonRecords,
} from '../engine/seasonStats';
import {
  ExportedTributeFile,
  ExportedTributeSeasonStats,
  buildTributeExportSourceFromSeasonRecord,
  buildTributeExportSourceFromSetup,
  downloadSingleTributeFile,
  parseSingleTributeFile,
} from '../engine/tributeFile';
import { TributeAvatar } from './TributeAvatar';
import { TributeMasteryIcons } from './TributeMasteryIcons';
import { getTributeInkStyle } from '../engine/tributeColors';
import { generateBalancedStats } from './TributeModal';
import {
  TRIBUTE_BADGE_MAP,
  hasAllTributeBadges,
  sanitizeBadgeList,
  unlockSeasonHistorianAchievement,
} from '../engine/badgesAndAchievements';
import {
  ExportedTributeHallOfFame,
  HallOfFameSavedTributeEntry,
  HallOfFameStore,
  buildExportedHallOfFameForTribute,
  isRecognizedTributeName,
  loadHallOfFame,
} from '../engine/hallOfFame';

export interface BulkApplyPayload {
  stats?: { str: number; dex: number; int: number; cha: number };
  randomizeStatsEach?: boolean;
  morality?: Morality | 'random';
  courage?: Courage | 'random';
  pronouns?: Pronouns | 'random';
  autoNameUnnamed: boolean;
}

interface RosterSetupPageProps {
  tributes: TributeSetup[];
  tributesPerDistrict: TributesPerDistrict;
  includeDistrict13: boolean;
  onToggleDistrict13: (include: boolean) => void;
  allowCustomStatTotals: boolean;
  onToggleCustomStatTotals: (allow: boolean) => void;
  editVariablesOpen: boolean;
  onToggleEditVariables: (open: boolean) => void;
  simConfig: SimulationConfig;
  onChangeSimConfig: (next: SimulationConfig) => void;
  onResetSimConfig: () => void;
  onChangeTributesPerDistrict: (count: TributesPerDistrict) => void;
  onEditTribute: (tribute: TributeSetup) => void;
  onAutoFillRemaining: () => void;
  onRandomizeAll: () => void;
  onResetAll: () => void;
  onImportRoster: (
    importedTributes: TributeSetup[],
    nextPerDistrict: TributesPerDistrict,
    nextIncludeDistrict13: boolean,
    hasCustomTotals: boolean,
    importedRelations?: PreGameRelation[],
    importedSeasonRecords?: SeasonTributeRecord[],
    importedHallOfFameByLowerName?: Record<string, ExportedTributeHallOfFame>
  ) => void;
  onBulkApply: (payload: BulkApplyPayload) => void;
  onStartSimulation: () => void;
  seasonStats: SeasonStatsStore;
  onResetSeasonStats: () => void;
  onRemoveSeasonTribute: (key: string) => void;
  lockedTributeIds: Set<string>;
  onToggleLockTribute: (id: string) => void;
  onLockAllTributes: () => void;
  onUnlockAllTributes: () => void;
  onRerollSingleTribute: (id: string) => void;
  onUploadSingleTribute: (
    slotId: string,
    parsed: ExportedTributeFile,
    includeSeasonStats?: boolean
  ) => void;
  onAchievementsUpdated?: () => void;
  hallOfFameStore: HallOfFameStore;
  onSaveTributeToHallOfFame: (
    tribute: TributeSetup
  ) => { saved: boolean; updated: boolean; error?: string };
  onLoadSavedTributeIntoSlot: (
    slotId: string,
    saved: HallOfFameSavedTributeEntry
  ) => void;
  onViewTributeCareerStats: (tributeName: string) => void;
  onPopulateVictorQuell?: () => {
    loadedCount: number;
    totalSlots: number;
    randomizedCount?: number;
  };
  pastVictorPoolCount?: number;
  externalRosterStatus?: {
    type: 'success' | 'error';
    message: string;
    nonce: number;
  } | null;
}

const DISTRICT_SIZE_OPTIONS: TributesPerDistrict[] = [1, 2, 3, 4, 5, 6, 7, 8];

const PERCENT_STEP_5 = Array.from({ length: 21 }, (_, i) => i * 5);
const ENCLOSED_INDOOR_BIOMES = new Set<ArenaThemeId>([
  'star_trek_enterprise',
  'fnaf_pizzeria',
  'alcatraz_prison',
  'abandoned_subway',
  'matrix_construct',
  'green_lantern_oa',
  'willy_wonka_factory',
  'labyrinth_maze',
  'the_backrooms',
  'living_leviathan',
  'orbital_station',
]);
const COUNT_0_TO_104 = Array.from({ length: 105 }, (_, i) => i);
const COUNT_1_TO_104 = Array.from({ length: 104 }, (_, i) => i + 1);
const RATE_MULTIPLIERS_10 = [0, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const PREDATOR_MULTIPLIERS = [0, 0.5, 1, 1.5, 2, 3, 5];
const PERSUASION_RATE_MULTIPLIERS = [0.25, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const TEAM_ODDS_MULTIPLIERS = [0, 0.5, 1, 2, 3, 4, 5];
const DONATION_THRESHOLD_VALUES = [
  1, 5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 140, 160, 180,
  200, 220, 240, 260, 280, 300, 320,
];
const CRITICAL_INJURY_LIMIT_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const FINAL_EVENT_WINDOW_STARTS = [1, 6, 11, 16, 21, 26, 31, 36, 41, 46];

function formatMultiplierLabel(val: number, zeroLabel = '0x (Off)'): string {
  if (val === 0) return zeroLabel;
  if (val === 0.25) return '¼x';
  if (val === 0.5) return '½x';
  return `${val}x`;
}

const VALID_PRONOUNS: Pronouns[] = ['he/him', 'she/her', 'they/them'];
const VALID_MORALITIES: Morality[] = ['good', 'neutral', 'evil'];
const VALID_COURAGES: Courage[] = ['brave', 'neutral', 'cowardly'];

function serializeRosterToTxt(
  tributes: TributeSetup[],
  tributesPerDistrict: TributesPerDistrict,
  includeDistrict13: boolean,
  preGameRelations: PreGameRelation[] = [],
  seasonStats?: SeasonStatsStore
): string {
  const lines: string[] = [
    '# Ultimate Hunger Games Simulator Roster',
    '# Format: District | Slot | Name | Pronouns | Morality | Courage | STR | DEX | INT | CHA',
    `TributesPerDistrict: ${tributesPerDistrict}`,
    `IncludeDistrict13: ${includeDistrict13 ? 'true' : 'false'}`,
    '',
  ];
  const sorted = [...tributes].sort((a, b) =>
    a.district !== b.district ? a.district - b.district : a.slot - b.slot
  );
  for (const t of sorted) {
    const safeName = (t.isEdited ? t.name : '').replace(/\|/g, '/').trim();
    lines.push(
      `${t.district} | ${t.slot} | ${safeName} | ${t.pronouns} | ${t.morality} | ${t.courage} | ${t.str} | ${t.dex} | ${t.int} | ${t.cha}`
    );
  }
  const portraits = sorted.filter((t) => t.avatarUrl && t.avatarUrl.trim().length > 0);
  if (portraits.length > 0) {
    lines.push('', '# Optional Portraits (TributeId | ImageURLOrData)');
    for (const t of portraits) {
      lines.push(`Portrait: ${t.id} | ${t.avatarUrl!.trim()}`);
    }
  }
  if (preGameRelations.length > 0) {
    lines.push('', '# Optional Pre-Game Relationships (TributeAId | TributeBId | ally|couple|rival)');
    for (const r of preGameRelations) {
      lines.push(`Relation: ${r.tributeAId} | ${r.tributeBId} | ${r.type}`);
    }
  }
  if (seasonStats) {
    const matchedStats: { safeName: string; rec: SeasonTributeRecord }[] = [];
    for (const t of sorted) {
      if (!t.isEdited || !t.name.trim()) continue;
      const rec = getSeasonRecordByName(seasonStats, t.name);
      if (rec && rec.gamesPlayed > 0) {
        matchedStats.push({
          safeName: t.name.replace(/\|/g, '/').trim(),
          rec,
        });
      }
    }
    if (matchedStats.length > 0) {
      lines.push(
        '',
        '# Optional Season Stats (Name | GamesPlayed | Wins | TotalKills | TotalRomances | TotalBetrayals | PlacementSum | BestPlacement | GoodDeeds | BadDeeds | Sex | Affairs | FundsReceived | Trophies | CurrentWinStreak | BestWinStreak | BestSingleGameKills | BestSingleGameRomances | BestSingleGameSex | BestSingleGameTrophies | BestPeakPopularity | BestPeakCombatScore | MaxSimultaneousHaters | BestDaysSurvived | BestGoodDeeds | BestBadDeeds | BestBetrayals | BestPolyculeSize | BestSingleGameFunds)'
      );
      for (const { safeName, rec } of matchedStats) {
        lines.push(
          `SeasonStats: ${safeName} | ${rec.gamesPlayed} | ${rec.wins} | ${rec.totalKills} | ${rec.totalRomances} | ${rec.totalBetrayals} | ${rec.placementSum} | ${rec.bestPlacement} | ${rec.totalGoodDeeds ?? 0} | ${rec.totalBadDeeds ?? 0} | ${rec.totalSex ?? 0} | ${rec.totalAffairs ?? 0} | ${rec.totalFundsReceived ?? 0} | ${rec.totalTrophies ?? 0} | ${rec.currentWinStreak ?? 0} | ${rec.bestWinStreak ?? 0} | ${rec.bestSingleGameKills ?? 0} | ${rec.bestSingleGameRomances ?? 0} | ${rec.bestSingleGameSex ?? 0} | ${rec.bestSingleGameTrophies ?? 0} | ${rec.bestPeakPopularity ?? 0} | ${rec.bestPeakCombatScore ?? 0} | ${rec.maxSimultaneousHaters ?? 0} | ${rec.bestSingleGameDaysSurvived ?? 0} | ${rec.bestSingleGameGoodDeeds ?? 0} | ${rec.bestSingleGameBadDeeds ?? 0} | ${rec.bestSingleGameBetrayals ?? 0} | ${rec.bestSingleGamePolyculeSize ?? 0} | ${rec.bestSingleGameFunds ?? 0}`
        );
      }
      const badgeLines = matchedStats
        .map(({ safeName, rec }) => {
          const validBadges = sanitizeBadgeList(rec.badges);
          return validBadges.length > 0
            ? `SeasonBadges: ${safeName} | ${validBadges.join(',')}`
            : null;
        })
        .filter((l): l is string => Boolean(l));
      if (badgeLines.length > 0) {
        lines.push('', '# Optional Tribute Badges (Name | badge_id_1,badge_id_2,...)');
        lines.push(...badgeLines);
      }
    }
  }
  if (typeof window !== 'undefined') {
    const hofStore = loadHallOfFame();
    const hofLines: string[] = [];
    for (const t of sorted) {
      if (!t.isEdited || !t.name.trim()) continue;
      const seasonRec = seasonStats ? getSeasonRecordByName(seasonStats, t.name) : undefined;
      const hofData = buildExportedHallOfFameForTribute(hofStore, t.name, seasonRec);
      if (
        hofData &&
        (hofData.inducted ||
          (hofData.victoryHistory && hofData.victoryHistory.length > 0) ||
          (hofData.bestSingleGameDaysSurvived ?? 0) > 0)
      ) {
        const safeName = t.name.replace(/\|/g, '/').trim();
        hofLines.push(`HallOfFame: ${safeName} | ${JSON.stringify(hofData)}`);
      }
    }
    if (hofLines.length > 0) {
      lines.push('', '# Optional Hall of Fame Data (Name | JSON)');
      lines.push(...hofLines);
    }
  }
  return lines.join('\n') + '\n';
}

function parseRosterFromTxt(text: string): {
  tributes: TributeSetup[];
  tributesPerDistrict: TributesPerDistrict;
  includeDistrict13: boolean;
  hasCustomTotals: boolean;
  editedLoaded: number;
  relations: PreGameRelation[];
  seasonStatsByLowerName: Map<string, ExportedTributeSeasonStats>;
  hallOfFameByLowerName: Map<string, ExportedTributeHallOfFame>;
  error?: string;
} {
  const rawLines = text.replace(/\r\n?/g, '\n').split('\n');
  let headerPerDistrict: number | null = null;
  let headerIncludeD13: boolean | null = null;
  const byId = new Map<string, TributeSetup>();
  const portraitsById = new Map<string, string>();
  const relations: PreGameRelation[] = [];
  const seasonStatsByLowerName = new Map<string, ExportedTributeSeasonStats>();
  const hallOfFameByLowerName = new Map<string, ExportedTributeHallOfFame>();
  let maxDistrictSeen = 12;
  let maxSlotSeen = 1;
  let hasCustomTotals = false;

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i].trim();
    if (!line || line.startsWith('#')) continue;

    const perMatch = /^TributesPerDistrict\s*:\s*(\d+)$/i.exec(line);
    if (perMatch) {
      const parsed = Number(perMatch[1]);
      if (parsed >= 1 && parsed <= 8) headerPerDistrict = parsed;
      continue;
    }

    const d13Match = /^IncludeDistrict13\s*:\s*(true|false|yes|no|1|0)$/i.exec(line);
    if (d13Match) {
      const val = d13Match[1].toLowerCase();
      headerIncludeD13 = val === 'true' || val === 'yes' || val === '1';
      continue;
    }

    const portraitMatch = /^Portrait\s*:\s*([^|]+?)\s*\|\s*(.+)$/i.exec(line);
    if (portraitMatch) {
      const tid = portraitMatch[1].trim();
      const url = portraitMatch[2].trim();
      if (tid && url) portraitsById.set(tid, url);
      continue;
    }

    const relMatch = /^Relation\s*:\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(ally|couple|rival)$/i.exec(line);
    if (relMatch) {
      relations.push({
        id: `rel_import_${relations.length + 1}`,
        tributeAId: relMatch[1].trim(),
        tributeBId: relMatch[2].trim(),
        type: relMatch[3].toLowerCase() as PreGameRelationType,
      });
      continue;
    }

    const statsMatch = /^SeasonStats\s*:\s*(.+)$/i.exec(line);
    if (statsMatch) {
      const sp = statsMatch[1].split('|').map((s) => s.trim());
      if (sp.length === 8 || sp.length === 14 || sp.length >= 23) {
        const sName = sp[0].toLowerCase();
        const gamesPlayed = Math.max(0, Math.round(Number(sp[1])));
        if (sName && Number.isFinite(gamesPlayed) && gamesPlayed > 0) {
          const wins = Math.min(gamesPlayed, Math.max(0, Math.round(Number(sp[2]) || 0)));
          const totalKills = Math.max(0, Math.round(Number(sp[3]) || 0));
          const totalRomances = Math.max(0, Math.round(Number(sp[4]) || 0));
          const totalBetrayals = Math.max(0, Math.round(Number(sp[5]) || 0));
          const placementSum = Math.max(gamesPlayed, Math.round(Number(sp[6]) || gamesPlayed));
          const bestPlacement = Math.max(1, Math.round(Number(sp[7]) || 1));
          const has14 = sp.length >= 14;
          const has23 = sp.length >= 23;
          const totalGoodDeeds = has14 ? Math.max(0, Math.round(Number(sp[8]) || 0)) : 0;
          const totalBadDeeds = has14 ? Math.max(0, Math.round(Number(sp[9]) || 0)) : 0;
          const totalSex = has14 ? Math.max(0, Math.round(Number(sp[10]) || 0)) : 0;
          const totalAffairs = has14 ? Math.max(0, Math.round(Number(sp[11]) || 0)) : 0;
          const rawFunds = has14 ? Number(sp[12]) : 0;
          const totalFundsReceived =
            Number.isFinite(rawFunds) && rawFunds > 0 ? Math.round(rawFunds * 10) / 10 : 0;
          const totalTrophies = has14 ? Math.max(0, Math.round(Number(sp[13]) || 0)) : 0;
          const currentWinStreak = has23 ? Math.max(0, Math.round(Number(sp[14]) || 0)) : 0;
          const bestWinStreak = has23
            ? Math.max(currentWinStreak, Math.round(Number(sp[15]) || 0))
            : 0;
          const bestSingleGameKills = has23 ? Math.max(0, Math.round(Number(sp[16]) || 0)) : 0;
          const bestSingleGameRomances = has23 ? Math.max(0, Math.round(Number(sp[17]) || 0)) : 0;
          const bestSingleGameSex = has23 ? Math.max(0, Math.round(Number(sp[18]) || 0)) : 0;
          const bestSingleGameTrophies = has23 ? Math.max(0, Math.round(Number(sp[19]) || 0)) : 0;
          const rawPeakPop = has23 ? Number(sp[20]) : 0;
          const bestPeakPopularity =
            Number.isFinite(rawPeakPop) && rawPeakPop > 0 ? Math.round(rawPeakPop * 10) / 10 : 0;
          const bestPeakCombatScore = has23 ? Math.max(0, Math.round(Number(sp[21]) || 0)) : 0;
          const maxSimultaneousHaters = has23 ? Math.max(0, Math.round(Number(sp[22]) || 0)) : 0;
          const has29 = sp.length >= 29;
          const bestSingleGameDaysSurvived = has29 ? Math.max(0, Math.round(Number(sp[23]) || 0)) : 0;
          const bestSingleGameGoodDeeds = has29 ? Math.max(0, Math.round(Number(sp[24]) || 0)) : 0;
          const bestSingleGameBadDeeds = has29 ? Math.max(0, Math.round(Number(sp[25]) || 0)) : 0;
          const bestSingleGameBetrayals = has29 ? Math.max(0, Math.round(Number(sp[26]) || 0)) : 0;
          const bestSingleGamePolyculeSize = has29 ? Math.max(0, Math.round(Number(sp[27]) || 0)) : 0;
          const rawBestFunds = has29 ? Number(sp[28]) : 0;
          const bestSingleGameFunds =
            Number.isFinite(rawBestFunds) && rawBestFunds > 0
              ? Math.round(rawBestFunds * 10) / 10
              : 0;
          const prevBadges = seasonStatsByLowerName.get(sName)?.badges;
          seasonStatsByLowerName.set(sName, {
            gamesPlayed,
            wins,
            totalKills,
            totalRomances,
            totalBetrayals,
            totalGoodDeeds,
            totalBadDeeds,
            totalSex,
            totalAffairs,
            totalFundsReceived,
            totalTrophies,
            placementSum,
            bestPlacement,
            currentWinStreak,
            bestWinStreak,
            bestSingleGameKills,
            bestSingleGameRomances,
            bestSingleGameSex,
            bestSingleGameTrophies,
            bestPeakPopularity,
            bestPeakCombatScore,
            maxSimultaneousHaters,
            bestSingleGameDaysSurvived,
            bestSingleGameGoodDeeds,
            bestSingleGameBadDeeds,
            bestSingleGameBetrayals,
            bestSingleGamePolyculeSize,
            bestSingleGameFunds,
            ...(prevBadges ? { badges: prevBadges } : {}),
          });
        }
      }
      continue;
    }

    const badgesMatch = /^SeasonBadges\s*:\s*([^|]+?)\s*\|\s*(.*)$/i.exec(line);
    if (badgesMatch) {
      const bName = badgesMatch[1].trim().toLowerCase();
      const rawIds = badgesMatch[2]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const validBadges = sanitizeBadgeList(rawIds);
      if (bName && validBadges.length > 0) {
        const existingStats = seasonStatsByLowerName.get(bName);
        if (existingStats) {
          existingStats.badges = Array.from(
            new Set([...(existingStats.badges ?? []), ...validBadges])
          );
        }
      }
      continue;
    }

    const hofMatch = /^HallOfFame\s*:\s*([^|]+?)\s*\|\s*(.+)$/i.exec(line);
    if (hofMatch) {
      const hName = hofMatch[1].trim().toLowerCase();
      try {
        const parsedHof = JSON.parse(hofMatch[2].trim()) as ExportedTributeHallOfFame;
        if (hName && parsedHof && typeof parsedHof === 'object') {
          hallOfFameByLowerName.set(hName, parsedHof);
        }
      } catch {
        // Ignore malformed HallOfFame line gracefully
      }
      continue;
    }

    const parts = line.split('|').map((p) => p.trim());
    if (parts.length !== 10) {
      return {
        tributes: [],
        tributesPerDistrict: 2,
        includeDistrict13: false,
        hasCustomTotals: false,
        editedLoaded: 0,
        relations: [],
        seasonStatsByLowerName,
        hallOfFameByLowerName,
        error: `Invalid format on line ${i + 1}. Expected 10 pipe-separated fields (District | Slot | Name | Pronouns | Morality | Courage | STR | DEX | INT | CHA).`,
      };
    }

    const district = Number(parts[0]);
    const slot = Number(parts[1]);
    const name = parts[2];
    const pronounsRaw = parts[3].toLowerCase() as Pronouns;
    const moralityRaw = parts[4].toLowerCase() as Morality;
    const courageRaw = parts[5].toLowerCase() as Courage;
    const str = Number(parts[6]);
    const dex = Number(parts[7]);
    const intStat = Number(parts[8]);
    const cha = Number(parts[9]);

    if (!Number.isInteger(district) || district < 1 || district > 13) {
      return {
        tributes: [],
        tributesPerDistrict: 2,
        includeDistrict13: false,
        hasCustomTotals: false,
        editedLoaded: 0,
        relations: [],
        seasonStatsByLowerName,
        hallOfFameByLowerName,
        error: `Invalid district on line ${i + 1} (must be 1 to 13).`,
      };
    }
    if (!Number.isInteger(slot) || slot < 1 || slot > 8) {
      return {
        tributes: [],
        tributesPerDistrict: 2,
        includeDistrict13: false,
        hasCustomTotals: false,
        editedLoaded: 0,
        relations: [],
        seasonStatsByLowerName,
        hallOfFameByLowerName,
        error: `Invalid slot on line ${i + 1} (must be 1 to 8).`,
      };
    }
    if (!VALID_PRONOUNS.includes(pronounsRaw)) {
      return {
        tributes: [],
        tributesPerDistrict: 2,
        includeDistrict13: false,
        hasCustomTotals: false,
        editedLoaded: 0,
        relations: [],
        seasonStatsByLowerName,
        hallOfFameByLowerName,
        error: `Invalid pronouns "${parts[3]}" on line ${i + 1}.`,
      };
    }
    if (!VALID_MORALITIES.includes(moralityRaw)) {
      return {
        tributes: [],
        tributesPerDistrict: 2,
        includeDistrict13: false,
        hasCustomTotals: false,
        editedLoaded: 0,
        relations: [],
        seasonStatsByLowerName,
        hallOfFameByLowerName,
        error: `Invalid morality "${parts[4]}" on line ${i + 1}.`,
      };
    }
    if (!VALID_COURAGES.includes(courageRaw)) {
      return {
        tributes: [],
        tributesPerDistrict: 2,
        includeDistrict13: false,
        hasCustomTotals: false,
        editedLoaded: 0,
        relations: [],
        seasonStatsByLowerName,
        hallOfFameByLowerName,
        error: `Invalid courage "${parts[5]}" on line ${i + 1}.`,
      };
    }
    if (
      ![str, dex, intStat, cha].every((n) => Number.isInteger(n) && n >= 0 && n <= 4)
    ) {
      return {
        tributes: [],
        tributesPerDistrict: 2,
        includeDistrict13: false,
        hasCustomTotals: false,
        editedLoaded: 0,
        relations: [],
        seasonStatsByLowerName,
        hallOfFameByLowerName,
        error: `Invalid stat values on line ${i + 1} (STR, DEX, INT, CHA must each be integers from 0 to 4).`,
      };
    }

    const isEdited = name.length > 0;
    if (isEdited && str + dex + intStat + cha !== 8) {
      hasCustomTotals = true;
    }
    if (district > maxDistrictSeen) maxDistrictSeen = district;
    if (slot > maxSlotSeen) maxSlotSeen = slot;

    const id = `d${district}_s${slot}`;
    byId.set(id, {
      id,
      district,
      slot: slot as TributeSetup['slot'],
      name,
      pronouns: pronounsRaw,
      str,
      dex,
      int: intStat,
      cha,
      morality: moralityRaw,
      courage: courageRaw,
      isEdited,
    });
  }

  for (const [tid, url] of portraitsById.entries()) {
    const existing = byId.get(tid);
    if (existing) {
      existing.avatarUrl = url;
    }
  }

  if (byId.size === 0) {
    return {
      tributes: [],
      tributesPerDistrict: 2,
      includeDistrict13: false,
      hasCustomTotals: false,
      editedLoaded: 0,
      relations: [],
      seasonStatsByLowerName,
      hallOfFameByLowerName,
      error: 'No tribute entries were found in the uploaded text file.',
    };
  }

  const tributes = Array.from(byId.values());
  const seenNames = new Set<string>();
  for (const t of tributes) {
    const lower = t.name.trim().toLowerCase();
    if (!lower) continue;
    if (seenNames.has(lower)) {
      return {
        tributes: [],
        tributesPerDistrict: 2,
        includeDistrict13: false,
        hasCustomTotals: false,
        editedLoaded: 0,
        relations: [],
        seasonStatsByLowerName,
        hallOfFameByLowerName,
        error: `Duplicate tribute name "${t.name}" found in roster file. Tribute names must be unique regardless of capitalization.`,
      };
    }
    seenNames.add(lower);
  }
  const finalPerDistrict = Math.min(
    8,
    Math.max(1, headerPerDistrict ?? maxSlotSeen, maxSlotSeen)
  ) as TributesPerDistrict;
  const finalIncludeD13 = (headerIncludeD13 ?? false) || maxDistrictSeen >= 13;
  const editedLoaded = tributes.filter((t) => t.isEdited).length;

  return {
    tributes,
    tributesPerDistrict: finalPerDistrict,
    includeDistrict13: finalIncludeD13,
    hasCustomTotals,
    editedLoaded,
    relations,
    seasonStatsByLowerName,
    hallOfFameByLowerName,
  };
}

export const RosterSetupPage: React.FC<RosterSetupPageProps> = ({
  tributes,
  tributesPerDistrict,
  includeDistrict13,
  onToggleDistrict13,
  allowCustomStatTotals,
  onToggleCustomStatTotals,
  editVariablesOpen,
  onToggleEditVariables,
  simConfig,
  onChangeSimConfig,
  onResetSimConfig,
  onChangeTributesPerDistrict,
  onEditTribute,
  onAutoFillRemaining,
  onRandomizeAll,
  onResetAll,
  onImportRoster,
  onBulkApply,
  onStartSimulation,
  seasonStats,
  onResetSeasonStats,
  onRemoveSeasonTribute,
  lockedTributeIds,
  onToggleLockTribute,
  onLockAllTributes,
  onUnlockAllTributes,
  onRerollSingleTribute,
  onUploadSingleTribute,
  onAchievementsUpdated,
  hallOfFameStore,
  onSaveTributeToHallOfFame,
  onLoadSavedTributeIntoSlot,
  onViewTributeCareerStats,
  onPopulateVictorQuell,
  pastVictorPoolCount = 0,
  externalRosterStatus,
}) => {
  const updateConfig = <K extends keyof SimulationConfig>(
    key: K,
    value: SimulationConfig[K]
  ) => {
    onChangeSimConfig({ ...simConfig, [key]: value, activePresetId: undefined });
  };
  const [bannerExpanded, setBannerExpanded] = useBannerExpanded();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const singleTributeFileInputRef = useRef<HTMLInputElement | null>(null);
  const singleTributeTargetSlotRef = useRef<string | null>(null);
  const [rosterFileStatus, setRosterFileStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    if (externalRosterStatus) {
      setRosterFileStatus({
        type: externalRosterStatus.type,
        message: externalRosterStatus.message,
      });
    }
  }, [externalRosterStatus]);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [seasonOpen, setSeasonOpen] = useState(false);
  const [expandedSeasonKey, setExpandedSeasonKey] = useState<string | null>(null);
  const [loadSavedSlotId, setLoadSavedSlotId] = useState<string | null>(null);
  const [loadSavedQuery, setLoadSavedQuery] = useState('');
  const [presetPanelOpen, setPresetPanelOpen] = useState(false);
  const [presetCategory, setPresetCategory] = useState<'all' | GamePresetCategory>('all');
  const [savedLibraryOpen, setSavedLibraryOpen] = useState(false);
  const [savedRosterCount, setSavedRosterCount] = useState<number>(() => loadSavedRosters().length);

  const activePreset = getGamePresetById(simConfig.activePresetId);
  const applyGamePreset = (presetId: string) => {
    const preset = getGamePresetById(presetId);
    if (!preset) return;
    onChangeSimConfig(preset.buildConfig(tributesPerDistrict, simConfig));
  };

  const lockedActiveCount = tributes.filter((t) =>
    lockedTributeIds.has(t.id)
  ).length;

  const handleTriggerSingleTributeUpload = (slotId: string) => {
    singleTributeTargetSlotRef.current = slotId;
    singleTributeFileInputRef.current?.click();
  };

  const handleSingleTributeFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const targetSlotId = singleTributeTargetSlotRef.current;
    singleTributeTargetSlotRef.current = null;
    if (!file || !targetSlotId) return;

    try {
      const text = await file.text();
      const parsed = parseSingleTributeFile(text);
      if (!parsed.ok) {
        setRosterFileStatus({ type: 'error', message: parsed.error });
        return;
      }
      const uploadedNameLower = parsed.data.tribute.name.trim().toLowerCase();
      const duplicateOther = tributes.find(
        (t) =>
          t.id !== targetSlotId &&
          t.isEdited &&
          t.name.trim().toLowerCase() === uploadedNameLower
      );
      if (duplicateOther) {
        setRosterFileStatus({
          type: 'error',
          message: `Cannot upload "${parsed.data.tribute.name}" because District ${duplicateOther.district}, Tribute ${duplicateOther.slot} already uses that name (names must be unique regardless of capitalization).`,
        });
        return;
      }
      onUploadSingleTribute(targetSlotId, parsed.data, true);
      const slot = tributes.find((t) => t.id === targetSlotId);
      const slotLabel = slot
        ? `District ${slot.district}, Tribute ${slot.slot}`
        : targetSlotId;
      const restoredBadgeCount = parsed.data.seasonStats?.badges?.length ?? 0;
      const seasonNote =
        parsed.data.seasonStats && parsed.data.seasonStats.gamesPlayed > 0
          ? ` (restored career stats: ${parsed.data.seasonStats.gamesPlayed}G · ${parsed.data.seasonStats.wins}W · ${parsed.data.seasonStats.totalKills}K${restoredBadgeCount > 0 ? ` · ${restoredBadgeCount} ${restoredBadgeCount === 1 ? 'badge' : 'badges'}` : ''})`
          : '';
      const uploadedStatTotal =
        parsed.data.tribute.str +
        parsed.data.tribute.dex +
        parsed.data.tribute.int +
        parsed.data.tribute.cha;
      const randomizedNote =
        !allowCustomStatTotals && uploadedStatTotal !== 8
          ? ' — stats randomized to 8-point limit'
          : '';
      setRosterFileStatus({
        type: 'success',
        message: `Uploaded ${parsed.data.tribute.name} into ${slotLabel}${seasonNote}${randomizedNote}.`,
      });
    } catch {
      setRosterFileStatus({
        type: 'error',
        message: 'Could not read that tribute file.',
      });
    }
  };
  const [relAId, setRelAId] = useState<string>('');
  const [relBId, setRelBId] = useState<string>('');
  const [relType, setRelType] = useState<PreGameRelationType>('ally');
  const [relBackstory, setRelBackstory] = useState<string>('');
  const [relAssignBloodOath, setRelAssignBloodOath] = useState<boolean>(false);
  const [relVengefulA, setRelVengefulA] = useState<boolean>(false);
  const [relVengefulB, setRelVengefulB] = useState<boolean>(false);
  const [bulkStr, setBulkStr] = useState(2);
  const [bulkDex, setBulkDex] = useState(2);
  const [bulkInt, setBulkInt] = useState(2);
  const [bulkCha, setBulkCha] = useState(2);
  const [bulkMorality, setBulkMorality] = useState<
    Morality | 'random' | 'unchanged'
  >('unchanged');
  const [bulkCourage, setBulkCourage] = useState<
    Courage | 'random' | 'unchanged'
  >('unchanged');
  const [bulkPronouns, setBulkPronouns] = useState<
    Pronouns | 'random' | 'unchanged'
  >('unchanged');
  const [autoNameUnnamed, setAutoNameUnnamed] = useState(true);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Tabbed Setup Workspace & Clean UI State
  const [setupTab, setSetupTab] = useState<'roster' | 'arena' | 'rules' | 'social'>('roster');
  const [biomePickerOpen, setBiomePickerOpen] = useState(false);
  const [rosterSearch, setRosterSearch] = useState('');
  const [openToolbarMenu, setOpenToolbarMenu] = useState<'import_export' | 'tools' | null>(null);
  const toolbarMenuRef = useRef<HTMLDivElement | null>(null);
  const [rulesSectionOpen, setRulesSectionOpen] = useState({
    crossBiome: true,
    expandedBase: true,
    weather: true,
    combat: true,
    social: true,
    toggles: true,
  });

  const [favoriteBiomes, setFavoriteBiomes] = useState<ArenaThemeId[]>(() => {
    try {
      const raw = localStorage.getItem('uhgs_favorite_biomes');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [recentBiomes, setRecentBiomes] = useState<ArenaThemeId[]>(() => {
    try {
      const raw = localStorage.getItem('uhgs_recent_biomes');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!openToolbarMenu) return;
    const handleClick = (e: MouseEvent) => {
      if (toolbarMenuRef.current && !toolbarMenuRef.current.contains(e.target as Node)) {
        setOpenToolbarMenu(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenToolbarMenu(null);
    };
    document.addEventListener('mousedown', handleClick);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      window.removeEventListener('keydown', handleKey);
    };
  }, [openToolbarMenu]);

  useEffect(() => {
    if (!loadSavedSlotId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLoadSavedSlotId(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [loadSavedSlotId]);

  const handleToggleFavoriteBiome = (biomeId: ArenaThemeId) => {
    setFavoriteBiomes((prev) => {
      const next = prev.includes(biomeId)
        ? prev.filter((id) => id !== biomeId)
        : [biomeId, ...prev];
      try {
        localStorage.setItem('uhgs_favorite_biomes', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleSelectBiome = (biomeId: ArenaThemeId) => {
    const meta = getBiomeCatalogMeta(biomeId);
    const biomeDefaults = getBiomeModeDefaultVars(biomeId, {
      tributesPerDistrict,
      archipelagoMode: simConfig.archipelagoMode,
    });
    onChangeSimConfig({
      ...simConfig,
      arenaThemeSelection: biomeId,
      arenaThemeId: biomeId,
      biomeWeaponsOnly: Boolean(meta.defaultBiomeWeaponsOnly),
      noWeaponsOrArmor: Boolean(meta.defaultNoWeaponsOrArmor),
      finalEventWindowStart: biomeDefaults.finalEventWindowStart,
      eventChance: biomeDefaults.eventChance,
      randomEncounterChance: biomeDefaults.randomEncounterChance,
      tributeEncounterChance: biomeDefaults.tributeEncounterChance,
    });
    setRecentBiomes((prev) => {
      const next = [biomeId, ...prev.filter((id) => id !== biomeId)].slice(0, 8);
      try {
        localStorage.setItem('uhgs_recent_biomes', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const defaultRuleCfg = {
    ...getDefaultSimulationConfig(tributesPerDistrict),
    ...getBiomeModeDefaultVars(
      simConfig.arenaThemeSelection === 'random' ? 'classic' : simConfig.arenaThemeId,
      {
        tributesPerDistrict,
        archipelagoMode: simConfig.archipelagoMode,
      }
    ),
  };
  const modifiedRulesCount = (() => {
    let count = 0;
    const keys: (keyof SimulationConfig)[] = [
      'eventChance',
      'randomEncounterChance',
      'tributeEncounterChance',
      'rainChance',
      'thunderstormChance',
      'weatherEventChance',
      'bloodMoonOverride',
      'autoScaleGearSpawns',
      'weaponSpawns',
      'armorSpawns',
      'teamSizeCap',
      'teamOddsMultiplier',
      'romanceRateMultiplier',
      'horninessChance',
      'betrayalRateMultiplier',
      'persuasionRateMultiplier',
      'donationThreshold',
      'capitolBountyOdds',
      'criticalInjuryLimit',
      'finalEventWindowStart',
      'finalEventTriggerMode',
      'predatorMultiplier',
      'biomeTwistIntensity',
      'trainingScoreVariance',
      'affairsAndPolyculesMode',
      'criticalInjuryStatDecreases',
      'starvationDeathEnabled',
      'dehydrationDeathEnabled',
      'healingCriticalInjuriesEnabled',
      'nightlockForAll',
      'hatredMechanicsEnabled',
      'biomeWeaponsOnly',
      'noWeaponsOrArmor',
      'herpesEnabled',
      'crossBiomeGimmickDistribution',
      'crossBiomePowerBalance',
      'crossBiomeGearBalance',
      'crossBiomeThreatScaling',
      'crossBiomeBossClashFrequency',
      'crossBiomeThreatTiming',
      'combatLethality',
      'spareRate',
      'feastFrequency',
      'trapsAndAmbushes',
      'podiumMinesEnabled',
      'treeStandoffsAndRaidsEnabled',
      'infectionBleedingSeverity',
      'insanityRate',
      'moralityShiftsEnabled',
      'dynamicDramaRate',
      'vengeanceAndOathsRate',
      'lifeDebtsAndSacrificesEnabled',
      'teamMutiniesEnabled',
      'autoDistrictTeamsMode',
      'sameDistrictFinalTwoRule',
      'allSameTeamAutoWin',
    ];
    for (const k of keys) {
      if ((simConfig[k] ?? defaultRuleCfg[k]) !== defaultRuleCfg[k]) {
        count += 1;
      }
    }
    count += (simConfig.crossBiomeGimmicks?.length ?? 0);
    count += (simConfig.crossBiomeThreats?.length ?? 0);
    count += (simConfig.crossBiomeEnvRules?.length ?? 0);
    count += (simConfig.crossBiomeWeaponPools?.length ?? 0);
    if ((simConfig.arenaThemeId ?? 'classic') !== 'halo_ring') {
      count += (simConfig.haloSkulls?.length ?? 0);
    }
    return count;
  })();

  const isRandomBiomeSelected = simConfig.arenaThemeSelection === 'random';
  const activeArenaBiomeId: ArenaThemeId = simConfig.arenaThemeId ?? 'classic';
  const isEnclosedIndoorArena =
    !isRandomBiomeSelected && ENCLOSED_INDOOR_BIOMES.has(activeArenaBiomeId);
  const isNightlockDisabledArena =
    !isRandomBiomeSelected &&
    Boolean(getArenaTheme(activeArenaBiomeId).hazards?.disabledHazards?.includes('poison_berries'));
  const districtCount = includeDistrict13 ? 13 : 12;
  const totalTributes = tributes.length;
  const editedCount = tributes.filter((t) => t.isEdited).length;
  const activeNameKeys = new Set(
    tributes
      .filter((t) => t.isEdited && t.name.trim().length > 0)
      .map((t) => t.name.trim().toLowerCase())
  );
  const hasDuplicateNames =
    tributes.filter((t) => t.isEdited && t.name.trim().length > 0).length !==
    activeNameKeys.size;
  const allReady =
    editedCount === totalTributes && totalTributes > 0 && !hasDuplicateNames;
  const [seasonSortKey, setSeasonSortKey] = useState<SeasonSortKey>('wins');
  const [seasonSortDir, setSeasonSortDir] = useState<SortDirection>('desc');

  const handleSeasonSort = (key: SeasonSortKey) => {
    if (seasonSortKey === key) {
      setSeasonSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSeasonSortKey(key);
      setSeasonSortDir(getDefaultSeasonSortDirection(key));
    }
  };

  const visibleSeasonRecords = sortSeasonRecords(
    Object.values(seasonStats.tributes).filter((rec) =>
      activeNameKeys.has(rec.key)
    ),
    seasonSortKey,
    seasonSortDir
  );
  const preGameEnabled = Boolean(simConfig.preGameRelationshipsEnabled);
  const preGameRelations = simConfig.preGameRelations ?? [];
  const preGameTributeTraits = simConfig.preGameTributeTraits ?? {};
  const [traitPickerTributeId, setTraitPickerTributeId] = useState<string>('');
  const customTeamsEnabled = Boolean(simConfig.customStartingTeamsEnabled);
  const customTeams = simConfig.customStartingTeams ?? [];
  const [customTeamPickByTeamId, setCustomTeamPickByTeamId] = useState<
    Record<string, string>
  >({});
  const tributeById = new Map(tributes.map((t) => [t.id, t]));
  const activeTributeIds = new Set(tributes.map((t) => t.id));
  const selectedTraitTributeId =
    traitPickerTributeId && activeTributeIds.has(traitPickerTributeId)
      ? traitPickerTributeId
      : tributes[0]?.id ?? '';
  const handleTogglePreGameTrait = (tributeId: string, traitId: EvolvingTraitId) => {
    const current = preGameTributeTraits[tributeId] ?? [];
    const exists = current.includes(traitId);
    const nextList = exists
      ? current.filter((x) => x !== traitId)
      : [...current, traitId];
    const nextMap: Record<string, EvolvingTraitId[]> = { ...preGameTributeTraits };
    if (nextList.length === 0) {
      delete nextMap[tributeId];
    } else {
      nextMap[tributeId] = nextList;
    }
    updateConfig('preGameTributeTraits', nextMap);
  };
  const assignedTraitEntries = Object.entries(preGameTributeTraits).filter(
    ([tid, list]) => activeTributeIds.has(tid) && list.length > 0
  );

  // Build connected groups of pre-game allies & couples (must start on the same team)
  const requiredTeamRelations = preGameEnabled
    ? preGameRelations.filter(
        (r) =>
          (r.type === 'ally' || r.type === 'couple') &&
          activeTributeIds.has(r.tributeAId) &&
          activeTributeIds.has(r.tributeBId)
      )
    : [];

  const getLinkedPartnerGroup = (seedId: string): string[] => {
    const visited = new Set<string>([seedId]);
    const queue = [seedId];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const r of requiredTeamRelations) {
        if (r.tributeAId === cur && !visited.has(r.tributeBId)) {
          visited.add(r.tributeBId);
          queue.push(r.tributeBId);
        } else if (r.tributeBId === cur && !visited.has(r.tributeAId)) {
          visited.add(r.tributeAId);
          queue.push(r.tributeAId);
        }
      }
    }
    return Array.from(visited);
  };

  const getCustomTeamIdFor = (tributeId: string): string | null => {
    for (const ct of customTeams) {
      if (ct.memberIds.includes(tributeId)) return ct.id;
    }
    return null;
  };

  const customTeamConflicts: string[] = [];
  if (customTeamsEnabled && requiredTeamRelations.length > 0) {
    for (const r of requiredTeamRelations) {
      const teamA = getCustomTeamIdFor(r.tributeAId);
      const teamB = getCustomTeamIdFor(r.tributeBId);
      if (!teamA || !teamB || teamA !== teamB) {
        const tA = tributeById.get(r.tributeAId);
        const tB = tributeById.get(r.tributeBId);
        const nameA = tA ? (tA.isEdited && tA.name ? tA.name : `D${tA.district} T${tA.slot}`) : r.tributeAId;
        const nameB = tB ? (tB.isEdited && tB.name ? tB.name : `D${tB.district} T${tB.slot}`) : r.tributeBId;
        const kindLabel = r.type === 'couple' ? 'romantic couple' : 'pre-game allies';
        customTeamConflicts.push(`${nameA} & ${nameB} (${kindLabel}) must be on the same custom team.`);
      }
    }
  }
  const hasCustomTeamConflicts = customTeamConflicts.length > 0;
  const nonVictorCount = simConfig.victorQuellEnabled
    ? tributes.filter((t) => {
        if (!t.isEdited || !t.name.trim()) return true;
        const key = t.name.trim().toLowerCase();
        if ((t.pastWins ?? 0) > 0) return false;
        if ((seasonStats.tributes[key]?.wins ?? 0) > 0) return false;
        if ((hallOfFameStore.tributes[key]?.wins ?? 0) > 0) return false;
        return !hallOfFameStore.pastVictors.some((pv) =>
          pv.victors.some((v) => v.name.trim().toLowerCase() === key)
        );
      }).length
    : 0;
  const victorQuellBlocked = Boolean(simConfig.victorQuellEnabled) && nonVictorCount > 0;
  const effectiveAllReady =
    allReady && !hasCustomTeamConflicts && !victorQuellBlocked;

  const handleAddCustomTeam = () => {
    const nextTeam: CustomStartingTeam = {
      id: `cteam_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      memberIds: [],
    };
    updateConfig('customStartingTeams', [...customTeams, nextTeam]);
  };

  const handleRemoveCustomTeam = (teamId: string) => {
    updateConfig(
      'customStartingTeams',
      customTeams.filter((t) => t.id !== teamId)
    );
  };

  const handleAddMemberToCustomTeam = (teamId: string, tributeId: string) => {
    if (!tributeId) return;
    const groupIds = getLinkedPartnerGroup(tributeId);
    const groupSet = new Set(groupIds);
    const next = customTeams.map((ct) => {
      if (ct.id === teamId) {
        const merged = Array.from(new Set([...ct.memberIds, ...groupIds]));
        return { ...ct, memberIds: merged };
      }
      const remaining = ct.memberIds.filter((id) => !groupSet.has(id));
      const nextLeaderId =
        ct.leaderId && remaining.includes(ct.leaderId) ? ct.leaderId : undefined;
      return { ...ct, memberIds: remaining, leaderId: nextLeaderId };
    });
    updateConfig('customStartingTeams', next);
    setCustomTeamPickByTeamId((prev) => ({ ...prev, [teamId]: '' }));
  };

  const handleRemoveMemberFromCustomTeam = (teamId: string, tributeId: string) => {
    const groupIds = getLinkedPartnerGroup(tributeId);
    const groupSet = new Set(groupIds);
    const next = customTeams.map((ct) => {
      if (ct.id !== teamId) return ct;
      const remaining = ct.memberIds.filter((id) => !groupSet.has(id));
      const nextLeaderId =
        ct.leaderId && remaining.includes(ct.leaderId) ? ct.leaderId : undefined;
      return { ...ct, memberIds: remaining, leaderId: nextLeaderId };
    });
    updateConfig('customStartingTeams', next);
  };

  const handleSetCustomTeamLeader = (teamId: string, leaderId: string) => {
    const next = customTeams.map((ct) =>
      ct.id === teamId
        ? { ...ct, leaderId: leaderId || undefined }
        : ct
    );
    updateConfig('customStartingTeams', next);
  };

  const handleSyncPreGameToCustomTeams = () => {
    if (requiredTeamRelations.length === 0) return;
    let nextTeams = customTeams.map((ct) => ({ ...ct, memberIds: [...ct.memberIds] }));
    const processed = new Set<string>();
    for (const r of requiredTeamRelations) {
      if (processed.has(r.tributeAId)) continue;
      const group = getLinkedPartnerGroup(r.tributeAId);
      for (const id of group) processed.add(id);
      const groupSet = new Set(group);
      // Find first existing team containing any member of the group
      let targetIdx = nextTeams.findIndex((ct) =>
        ct.memberIds.some((id) => groupSet.has(id))
      );
      if (targetIdx === -1) {
        nextTeams.push({
          id: `cteam_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          memberIds: [...group],
        });
      } else {
        nextTeams = nextTeams.map((ct, idx) => {
          if (idx === targetIdx) {
            return { ...ct, memberIds: Array.from(new Set([...ct.memberIds, ...group])) };
          }
          const remaining = ct.memberIds.filter((id) => !groupSet.has(id));
          const nextLeaderId =
            ct.leaderId && remaining.includes(ct.leaderId) ? ct.leaderId : undefined;
          return { ...ct, memberIds: remaining, leaderId: nextLeaderId };
        });
      }
    }
    updateConfig('customStartingTeams', nextTeams);
  };

  const handleAddPreGameRelation = () => {
    if (!relAId || !relBId || relAId === relBId) return;
    const duplicate = preGameRelations.some(
      (r) =>
        (r.tributeAId === relAId && r.tributeBId === relBId) ||
        (r.tributeAId === relBId && r.tributeBId === relAId)
    );
    if (duplicate) return;
    const next: PreGameRelation = {
      id: `rel_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      tributeAId: relAId,
      tributeBId: relBId,
      type: relType,
      ...(relBackstory ? { backstory: relBackstory } : {}),
      ...(relType !== 'rival' && relAssignBloodOath ? { assignBloodOath: true } : {}),
      ...(relType === 'rival' && relVengefulA ? { vengefulA: true } : {}),
      ...(relType === 'rival' && relVengefulB ? { vengefulB: true } : {}),
    };
    const nextRelations = [...preGameRelations, next];
    setRelBackstory('');
    setRelAssignBloodOath(false);
    setRelVengefulA(false);
    setRelVengefulB(false);
    if (customTeamsEnabled && (relType === 'ally' || relType === 'couple')) {
      // Automatically keep newly linked allies/couples together on a custom team
      const teamA = customTeams.find((ct) => ct.memberIds.includes(relAId));
      const teamB = customTeams.find((ct) => ct.memberIds.includes(relBId));
      let nextTeams = customTeams.map((ct) => ({ ...ct, memberIds: [...ct.memberIds] }));
      if (teamA && !teamB) {
        nextTeams = nextTeams.map((ct) =>
          ct.id === teamA.id ? { ...ct, memberIds: [...ct.memberIds, relBId] } : ct
        );
      } else if (!teamA && teamB) {
        nextTeams = nextTeams.map((ct) =>
          ct.id === teamB.id ? { ...ct, memberIds: [...ct.memberIds, relAId] } : ct
        );
      } else if (teamA && teamB && teamA.id !== teamB.id) {
        nextTeams = nextTeams
          .filter((ct) => ct.id !== teamB.id)
          .map((ct) =>
            ct.id === teamA.id
              ? { ...ct, memberIds: Array.from(new Set([...ct.memberIds, ...teamB.memberIds])) }
              : ct
          );
      } else if (!teamA && !teamB) {
        nextTeams.push({
          id: `cteam_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          memberIds: [relAId, relBId],
        });
      }
      onChangeSimConfig({
        ...simConfig,
        preGameRelations: nextRelations,
        customStartingTeams: nextTeams,
      });
      return;
    }
    updateConfig('preGameRelations', nextRelations);
  };

  const handleRemovePreGameRelation = (id: string) => {
    updateConfig(
      'preGameRelations',
      preGameRelations.filter((r) => r.id !== id)
    );
  };

  const handleDownloadRoster = () => {
    const content = serializeRosterToTxt(
      tributes,
      tributesPerDistrict,
      includeDistrict13,
      preGameEnabled ? preGameRelations : [],
      seasonStats
    );
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hunger-games-roster-${districtCount}d-${totalTributes}t.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    unlockSeasonHistorianAchievement();
    onAchievementsUpdated?.();
    const statsIncludedCount = visibleSeasonRecords.length;
    setRosterFileStatus({
      type: 'success',
      message: `Downloaded roster file (${editedCount}/${totalTributes} configured tributes across ${districtCount} districts${statsIncludedCount > 0 ? `, including season stats & badges for ${statsIncludedCount}` : ''}).`,
    });
  };

  const handleUploadRosterFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseRosterFromTxt(content);
      if (parsed.error) {
        setRosterFileStatus({ type: 'error', message: parsed.error });
        return;
      }
      const importedSeasonRecords: SeasonTributeRecord[] = [];
      for (const t of parsed.tributes) {
        if (!t.isEdited || !t.name.trim()) continue;
        const key = t.name.trim().toLowerCase();
        const ss = parsed.seasonStatsByLowerName.get(key);
        if (ss && ss.gamesPlayed > 0) {
          importedSeasonRecords.push({
            key,
            name: t.name.trim(),
            lastDistrict: t.district,
            avatarUrl: t.avatarUrl,
            pronouns: t.pronouns,
            str: t.str,
            dex: t.dex,
            int: t.int,
            cha: t.cha,
            morality: t.morality,
            courage: t.courage,
            ...ss,
          });
        }
      }
      const importedHofObj: Record<string, ExportedTributeHallOfFame> = {};
      for (const [k, v] of parsed.hallOfFameByLowerName.entries()) {
        importedHofObj[k] = v;
      }
      onImportRoster(
        parsed.tributes,
        parsed.tributesPerDistrict,
        parsed.includeDistrict13,
        parsed.hasCustomTotals,
        parsed.relations.length > 0 ? parsed.relations : undefined,
        importedSeasonRecords.length > 0 ? importedSeasonRecords : undefined,
        Object.keys(importedHofObj).length > 0 ? importedHofObj : undefined
      );
      const loadedDistricts = parsed.includeDistrict13 ? 13 : 12;
      const loadedTotal = loadedDistricts * parsed.tributesPerDistrict;
      const seasonSummary =
        importedSeasonRecords.length > 0
          ? ` with season stats for ${importedSeasonRecords.length} tribute${importedSeasonRecords.length === 1 ? '' : 's'}`
          : '';
      const randomizedCustomCount = !allowCustomStatTotals
        ? parsed.tributes.filter(
            (t) => t.isEdited && t.str + t.dex + t.int + t.cha !== 8
          ).length
        : 0;
      const randomizedNote =
        randomizedCustomCount > 0
          ? ` — randomized stats for ${randomizedCustomCount} custom-total ${randomizedCustomCount === 1 ? 'tribute' : 'tributes'} to follow the 8-point limit`
          : '';
      setRosterFileStatus({
        type: 'success',
        message: `Loaded ${parsed.editedLoaded} configured tribute${parsed.editedLoaded === 1 ? '' : 's'} from "${file.name}"${seasonSummary} (${parsed.tributesPerDistrict} per district across ${loadedDistricts} districts, ${loadedTotal} slots)${randomizedNote}.`,
      });
    };
    reader.onerror = () => {
      setRosterFileStatus({
        type: 'error',
        message: `Could not read "${file.name}". Please select a valid .txt roster file.`,
      });
    };
    reader.readAsText(file);
  };

  const bulkStatsTotal = bulkStr + bulkDex + bulkInt + bulkCha;
  const isBulkStatsValid = allowCustomStatTotals || bulkStatsTotal === 8;
  const hasTraitSelection =
    bulkMorality !== 'unchanged' ||
    bulkCourage !== 'unchanged' ||
    bulkPronouns !== 'unchanged';

  const showFeedback = (message: string) => {
    setFeedbackMsg(message);
  };

  const handleRollBulkPreset = () => {
    const rolled = generateBalancedStats(allowCustomStatTotals);
    setBulkStr(rolled.str);
    setBulkDex(rolled.dex);
    setBulkInt(rolled.int);
    setBulkCha(rolled.cha);
  };

  const handleApplyStatsOnly = () => {
    if (!isBulkStatsValid) return;
    onBulkApply({
      stats: { str: bulkStr, dex: bulkDex, int: bulkInt, cha: bulkCha },
      autoNameUnnamed,
    });
    showFeedback(
      `Applied STR ${bulkStr} · DEX ${bulkDex} · INT ${bulkInt} · CHA ${bulkCha} to all ${totalTributes} tributes.`
    );
  };

  const handleRandomizeStatsEach = () => {
    onBulkApply({
      randomizeStatsEach: true,
      autoNameUnnamed,
    });
    showFeedback(
      `Assigned random ${allowCustomStatTotals ? 'custom-total' : '8-point'} attribute scores to all ${totalTributes} tributes.`
    );
  };

  const handleApplyTraitsOnly = () => {
    if (!hasTraitSelection) return;
    onBulkApply({
      morality: bulkMorality === 'unchanged' ? undefined : bulkMorality,
      courage: bulkCourage === 'unchanged' ? undefined : bulkCourage,
      pronouns: bulkPronouns === 'unchanged' ? undefined : bulkPronouns,
      autoNameUnnamed,
    });
    showFeedback(`Applied selected traits to all ${totalTributes} tributes.`);
  };

  const handleApplyAll = () => {
    if (!isBulkStatsValid) return;
    onBulkApply({
      stats: { str: bulkStr, dex: bulkDex, int: bulkInt, cha: bulkCha },
      morality: bulkMorality === 'unchanged' ? undefined : bulkMorality,
      courage: bulkCourage === 'unchanged' ? undefined : bulkCourage,
      pronouns: bulkPronouns === 'unchanged' ? undefined : bulkPronouns,
      autoNameUnnamed,
    });
    showFeedback(
      `Applied attributes${hasTraitSelection ? ' and selected traits' : ''} to all ${totalTributes} tributes.`
    );
  };

  const districts = Array.from({ length: districtCount }, (_, idx) => {
    const dNum = idx + 1;
    return {
      district: dNum,
      slots: tributes.filter((t) => t.district === dNum),
    };
  });

  const bulkStatRows: {
    key: string;
    label: string;
    short: string;
    value: number;
    setter: (v: number) => void;
  }[] = [
    { key: 'str', label: 'Strength', short: 'STR', value: bulkStr, setter: setBulkStr },
    { key: 'dex', label: 'Dexterity', short: 'DEX', value: bulkDex, setter: setBulkDex },
    { key: 'int', label: 'Intelligence', short: 'INT', value: bulkInt, setter: setBulkInt },
    { key: 'cha', label: 'Charisma', short: 'CHA', value: bulkCha, setter: setBulkCha },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative rounded-xl border border-[#2A3441] bg-[#181F26]">
        <div
          className={`relative w-full overflow-hidden rounded-t-xl transition-[height] duration-300 ease-out ${
            bannerExpanded
              ? 'h-80 sm:h-[26rem] md:h-[32rem] lg:h-[37rem] max-h-[75vh]'
              : 'h-64 sm:h-72'
          }`}
        >
          <BannerPreviewByKey
            bannerKey="home_staging"
            arenaThemeId={simConfig.arenaThemeId}
            expanded={bannerExpanded}
            alt="Underground Capitol tribute preparation atrium with glowing launch pods"
          />
          <div
            className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
              bannerExpanded
                ? 'bg-gradient-to-t from-[#0F1419]/95 via-[#0F1419]/35 to-transparent'
                : 'bg-gradient-to-t from-[#0F1419] via-[#0F1419]/65 to-[#0F1419]/25'
            }`}
          />

          <div className="phase-banner-hero-text absolute inset-0 flex flex-col justify-end p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setBannerExpanded(!bannerExpanded)}
              aria-expanded={bannerExpanded}
              title={bannerExpanded ? 'Collapse banner to compact height' : 'Expand banner to view more of the scene'}
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F8FAFC] bg-[#0F1419]/80 hover:bg-[#0F1419]/90 border border-white/20 hover:border-[#D4AF37]/70 rounded-lg backdrop-blur-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              {bannerExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Collapse Banner</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Expand Banner</span>
                </>
              )}
            </button>
            <p className="text-xs font-medium text-[#D4AF37] mb-1.5">
              {totalTributes} Tributes · {districtCount} Districts · Full Tactical Survival Simulation
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight max-w-2xl">
              Prepare the Arena Roster
            </h1>
            <p className="text-sm sm:text-base text-[#CBD5E1] mt-2 max-w-2xl">
              Configure all {totalTributes} tributes with names, pronouns,{' '}
              {allowCustomStatTotals ? '0–4' : '8-point'} attribute allocations, morality, and courage before launching the Bloodbath.
            </p>
          </div>
        </div>

        {/* Hidden File Inputs (always mounted across tabs) */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,text/plain"
          onChange={handleUploadRosterFile}
          className="hidden"
          aria-label="Upload saved roster text file"
        />
        <input
          ref={singleTributeFileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleSingleTributeFileChange}
          className="hidden"
          aria-label="Upload saved single tribute file"
        />

        {/* Tabbed Setup Workspace Navigation */}
        <div className="px-4 sm:px-6 pt-3 pb-0 bg-[#131920] border-t border-[#2A3441] flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Setup workspace tabs"
            className="flex items-center gap-1 overflow-x-auto max-w-full"
          >
            {(
              [
                {
                  id: 'roster',
                  label: 'Roster',
                  badge: `${editedCount}/${totalTributes}`,
                  badgeHighlight: allReady,
                },
                {
                  id: 'arena',
                  label: 'Arena & Presets',
                  badge:
                    simConfig.arenaThemeSelection === 'random'
                      ? 'Random'
                      : getArenaTheme(simConfig.arenaThemeId ?? 'classic').name,
                  badgeHighlight: false,
                },
                {
                  id: 'rules',
                  label: 'Rules & Variables',
                  badge: modifiedRulesCount > 0 ? `${modifiedRulesCount} Modified` : 'Default',
                  badgeHighlight: modifiedRulesCount > 0,
                },
                {
                  id: 'social',
                  label: 'Relationships & Modes',
                  badge:
                    preGameRelations.length +
                      customTeams.length +
                      (simConfig.preGameTrainingEnabled ? 1 : 0) +
                      (simConfig.gamemakerModeEnabled ? 1 : 0) +
                      (simConfig.victorQuellEnabled ? 1 : 0) +
                      (simConfig.pastGameRelationshipsEnabled ? 1 : 0) >
                    0
                      ? `${
                          preGameRelations.length +
                          customTeams.length +
                          (simConfig.preGameTrainingEnabled ? 1 : 0) +
                          (simConfig.gamemakerModeEnabled ? 1 : 0) +
                          (simConfig.victorQuellEnabled ? 1 : 0) +
                          (simConfig.pastGameRelationshipsEnabled ? 1 : 0)
                        } Active`
                      : undefined,
                  badgeHighlight: true,
                },
              ] as const
            ).map((tab) => {
              const active = setupTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSetupTab(tab.id);
                    if (tab.id === 'rules' && !editVariablesOpen) {
                      onToggleEditVariables(true);
                    }
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#D4AF37] text-[#F8FAFC] bg-[#181F26] rounded-t-lg'
                      : 'border-transparent text-[#94A3B8] hover:text-[#E6ECF2]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span
                      className={`text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded max-w-[130px] truncate ${
                        active
                          ? 'bg-[#D4AF37]/20 text-[#FDE68A]'
                          : tab.badgeHighlight
                          ? 'bg-[#D4AF37]/10 text-[#D4AF37]'
                          : 'bg-[#181F26] text-[#94A3B8]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center gap-2 pb-2 text-xs text-[#94A3B8]">
            <span className="font-mono tabular-nums font-semibold text-[#F8FAFC]">
              {editedCount}/{totalTributes} Ready
            </span>
            {lockedActiveCount > 0 && (
              <>
                <span aria-hidden="true" className="text-[#475569]">·</span>
                <span className="inline-flex items-center gap-1 text-[#D4AF37] font-mono tabular-nums">
                  <Lock className="w-3 h-3" />
                  {lockedActiveCount} Kept
                </span>
              </>
            )}
          </div>
        </div>

        {/* Active Tab Workspace Toolbar / Panel */}
        <div className="px-4 sm:px-6 py-4 bg-[#181F26] border-t border-[#2A3441] rounded-b-xl space-y-4">
          {setupTab === 'roster' && (
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              {/* Left: Per District & Readiness */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-medium text-[#94A3B8] whitespace-nowrap">
                    Per District
                  </span>
                  <div
                    role="group"
                    aria-label="Tributes per district"
                    className="inline-flex flex-wrap items-center p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg"
                  >
                    {DISTRICT_SIZE_OPTIONS.map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => onChangeTributesPerDistrict(count)}
                        aria-pressed={tributesPerDistrict === count}
                        className={`px-2 py-1 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          tributesPerDistrict === count
                            ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                            : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="inline-flex items-center gap-1.5 text-xs text-[#CBD5E1] cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={includeDistrict13}
                    onChange={(e) => onToggleDistrict13(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer"
                  />
                  <span>District 13</span>
                </label>

                <label className="inline-flex items-center gap-1.5 text-xs text-[#CBD5E1] cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={allowCustomStatTotals}
                    onChange={(e) => onToggleCustomStatTotals(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer"
                  />
                  <span>Custom stat totals</span>
                </label>
              </div>

              {/* Right: Compact Grouped Action Menus (No duplicate Start CTA) */}
              <div ref={toolbarMenuRef} className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={allReady}
                  onClick={onAutoFillRemaining}
                  title={allReady ? 'All tribute slots are already filled' : 'Auto-fill all remaining empty slots'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#0F1419] border rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    allReady
                      ? 'border-[#2A3441]/50 text-[#64748B] opacity-45 cursor-not-allowed'
                      : 'text-[#E6ECF2] border-[#2A3441] hover:border-[#D4AF37]/60 cursor-pointer'
                  }`}
                >
                  <Dices className={`w-3.5 h-3.5 ${allReady ? 'text-[#64748B]' : 'text-[#D4AF37]'}`} />
                  Auto-Fill Remaining
                </button>

                {/* Roster Tools Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    aria-expanded={openToolbarMenu === 'tools'}
                    onClick={() =>
                      setOpenToolbarMenu((cur) => (cur === 'tools' ? null : 'tools'))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      openToolbarMenu === 'tools'
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#FDE68A]'
                        : 'bg-[#0F1419] border-[#2A3441] text-[#E6ECF2] hover:border-[#D4AF37]/60'
                    }`}
                  >
                    <Wrench className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Roster Tools</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {openToolbarMenu === 'tools' && (
                    <div className="absolute right-0 mt-1.5 w-60 rounded-xl bg-[#131920] border border-[#2A3441] shadow-2xl p-1.5 z-40 space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          onRandomizeAll();
                          setOpenToolbarMenu(null);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#E6ECF2] hover:bg-[#181F26] rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <Dices className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                        <span>{lockedActiveCount > 0 ? 'Randomize Unlocked' : 'Randomize All'}</span>
                      </button>

                      {onPopulateVictorQuell && (
                        <button
                          type="button"
                          onClick={() => {
                            const result = onPopulateVictorQuell();
                            setOpenToolbarMenu(null);
                            if (result.loadedCount === 0) {
                              setRosterFileStatus({
                                type: 'error',
                                message:
                                  'No past winners recorded yet. Finish at least one simulation to populate a Victor Quell.',
                              });
                            } else {
                              const randomizedNote =
                                result.randomizedCount && result.randomizedCount > 0
                                  ? ` Randomized stats for ${result.randomizedCount} custom-total ${
                                      result.randomizedCount === 1 ? 'victor' : 'victors'
                                    } to follow the 8-point limit.`
                                  : '';
                              setRosterFileStatus({
                                type: 'success',
                                message: `Fill with Victors: Loaded ${result.loadedCount} past ${
                                  result.loadedCount === 1 ? 'victor' : 'victors'
                                } into unlocked roster slots${
                                  result.loadedCount < result.totalSlots
                                    ? ` (${result.totalSlots - result.loadedCount} slots remaining).`
                                    : ' — Victor Quell mode enabled!'
                                }${randomizedNote}`,
                              });
                            }
                          }}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 text-xs text-[#F5D76E] hover:bg-[#181F26] rounded-lg transition-colors cursor-pointer text-left"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Crown className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                            <span>Fill with Past Victors</span>
                          </span>
                          {pastVictorPoolCount > 0 && (
                            <span className="font-mono tabular-nums text-[11px] text-[#D4AF37]">
                              ({pastVictorPoolCount})
                            </span>
                          )}
                        </button>
                      )}

                      {lockedActiveCount < totalTributes ? (
                        <button
                          type="button"
                          onClick={() => {
                            onLockAllTributes();
                            setOpenToolbarMenu(null);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#E6ECF2] hover:bg-[#181F26] rounded-lg transition-colors cursor-pointer text-left"
                        >
                          <Lock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                          <span>Lock All Tributes</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onUnlockAllTributes();
                            setOpenToolbarMenu(null);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#F5D76E] hover:bg-[#181F26] rounded-lg transition-colors cursor-pointer text-left"
                        >
                          <Unlock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                          <span>Unlock All Tributes</span>
                        </button>
                      )}

                      {lockedActiveCount > 0 && lockedActiveCount < totalTributes && (
                        <button
                          type="button"
                          onClick={() => {
                            onUnlockAllTributes();
                            setOpenToolbarMenu(null);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#CBD5E1] hover:bg-[#181F26] rounded-lg transition-colors cursor-pointer text-left"
                        >
                          <Unlock className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                          <span>Unlock All ({lockedActiveCount} Kept)</span>
                        </button>
                      )}

                      <div className="my-1 border-t border-[#2A3441]" />

                      <button
                        type="button"
                        onClick={() => {
                          onResetAll();
                          setOpenToolbarMenu(null);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#FCA5A5] hover:bg-[#EF4444]/10 rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                        <span>{lockedActiveCount > 0 ? 'Reset Unlocked Slots' : 'Reset All Slots'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Saved Roster Library Button */}
                <button
                  type="button"
                  onClick={() => {
                    setOpenToolbarMenu(null);
                    setSavedLibraryOpen(true);
                  }}
                  title="Save current roster or switch between saved named casts"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border bg-[#0F1419] border-[#2A3441] text-[#E6ECF2] hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Saved Rosters</span>
                  {savedRosterCount > 0 && (
                    <span className="font-mono tabular-nums text-[11px] text-[#D4AF37]">
                      · {savedRosterCount}
                    </span>
                  )}
                </button>

                {/* Import / Export Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    aria-expanded={openToolbarMenu === 'import_export'}
                    onClick={() =>
                      setOpenToolbarMenu((cur) =>
                        cur === 'import_export' ? null : 'import_export'
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      openToolbarMenu === 'import_export'
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#FDE68A]'
                        : 'bg-[#0F1419] border-[#2A3441] text-[#E6ECF2] hover:border-[#D4AF37]/60'
                    }`}
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Import / Export</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {openToolbarMenu === 'import_export' && (
                    <div className="absolute right-0 mt-1.5 w-56 rounded-xl bg-[#131920] border border-[#2A3441] shadow-2xl p-1.5 z-40 space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          handleDownloadRoster();
                          setOpenToolbarMenu(null);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#E6ECF2] hover:bg-[#181F26] rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <Download className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                        <span>Download Roster (.txt)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenToolbarMenu(null);
                          fileInputRef.current?.click();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#E6ECF2] hover:bg-[#181F26] rounded-lg transition-colors cursor-pointer text-left"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                        <span>Upload Roster (.txt)</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {setupTab === 'arena' && (
            <div className="space-y-5">
              {/* Selected Biome Showcase Card */}
              {(() => {
                const isRandomSelected = simConfig.arenaThemeSelection === 'random';
                const activeBiomeId = simConfig.arenaThemeId ?? 'classic';
                const activeBiomeDef = getArenaTheme(activeBiomeId);
                const activeBiomeMeta = getBiomeCatalogMeta(activeBiomeId);
                const isActiveFav = favoriteBiomes.includes(activeBiomeId);

                const favDefs = favoriteBiomes
                  .map((id) => ARENA_THEME_LIST.find((b) => b.id === id))
                  .filter((b): b is (typeof ARENA_THEME_LIST)[number] => Boolean(b));
                const recentDefs = recentBiomes
                  .filter((id) => !favoriteBiomes.includes(id))
                  .map((id) => ARENA_THEME_LIST.find((b) => b.id === id))
                  .filter((b): b is (typeof ARENA_THEME_LIST)[number] => Boolean(b))
                  .slice(0, 6);

                return (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-[#0F1419] border border-[#2A3441] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                            <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
                            Selected Arena Biome
                          </span>
                          {!isRandomSelected && activeBiomeMeta.specialTag && (
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#FDE68A]">
                              {activeBiomeMeta.specialTag}
                            </span>
                          )}
                          {!isRandomSelected && simConfig.biomeWeaponsOnly && !simConfig.noWeaponsOrArmor && (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded border border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#BAE6FD]">
                              Biome Weapons Only
                            </span>
                          )}
                          {!isRandomSelected && simConfig.noWeaponsOrArmor && (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded border border-[#A855F7]/40 bg-[#A855F7]/10 text-[#E9D5FF]">
                              {activeBiomeMeta.superpowerMode ? 'Abilities as Weapons' : 'Hand-to-Hand Only'}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{
                              backgroundColor: isRandomSelected ? '#D4AF37' : activeBiomeDef.accentHex,
                            }}
                          />
                          <h2 className="text-lg font-bold text-[#F8FAFC] leading-snug break-words">
                            {isRandomSelected ? 'Random Arena Biome' : activeBiomeDef.name}
                          </h2>
                          {!isRandomSelected && (
                            <button
                              type="button"
                              onClick={() => handleToggleFavoriteBiome(activeBiomeId)}
                              title={isActiveFav ? 'Unpin from favorites' : 'Pin to favorites'}
                              aria-label={isActiveFav ? 'Unpin from favorites' : 'Pin to favorites'}
                              className="p-1 rounded text-[#94A3B8] hover:text-[#D4AF37] cursor-pointer"
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  isActiveFav ? 'fill-[#D4AF37] text-[#D4AF37]' : ''
                                }`}
                              />
                            </button>
                          )}
                        </div>

                        <p className="text-xs text-[#CBD5E1] leading-relaxed max-w-3xl">
                          {isRandomSelected
                            ? `A surprise arena will be drawn randomly from all ${ARENA_THEME_LIST.length} biomes when the simulation starts.`
                            : activeBiomeDef.description}
                        </p>

                        {!isRandomSelected && activeBiomeDef.uniqueMechanics && (
                          <p className="text-xs text-[#FDE68A]/90 leading-snug">
                            <span className="font-semibold">
                              {activeBiomeDef.uniqueMechanics.passiveTwist?.label ?? 'Biome Twist'}:
                            </span>{' '}
                            {activeBiomeDef.uniqueMechanics.guideSummary.weatherAndTwists}
                          </p>
                        )}

                        {!isRandomSelected && activeBiomeId === 'original_capitol_arena' && (
                          <div className="pt-1.5 rounded-lg border border-amber-500/35 bg-amber-950/25 px-3 py-2 space-y-1">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                              1st–9th Games · Pure 1-Day Gladiatorial Brawl
                            </div>
                            <p className="text-[11px] text-[#CBD5E1] leading-snug max-w-2xl">
                              Single location (The Capitol Amphitheater), zero Gamemaker disasters, zero weather, and zero arena hazards—tributes clash nonstop on the sand until 2, 1, or 0 remain on Day 1.
                            </p>
                          </div>
                        )}

                        {!isRandomSelected && activeBiomeId === 'fiftieth_hunger_games' && (
                          <div className="pt-1.5 rounded-lg border border-emerald-500/35 bg-emerald-950/25 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="space-y-0.5 max-w-xl">
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                                2nd Quarter Quell · Double Tributes (48 Tributes)
                              </div>
                              <p className="text-[11px] text-[#CBD5E1] leading-snug">
                                Canonically, twice as many tributes were reaped for the 50th Hunger Games (4 per district).
                              </p>
                            </div>
                            {tributesPerDistrict !== 4 ? (
                              <button
                                type="button"
                                onClick={() => onChangeTributesPerDistrict(4)}
                                className="px-3 py-1.5 text-xs font-semibold rounded-md bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer shrink-0"
                              >
                                Set 4 Per District (48 Tributes)
                              </button>
                            ) : (
                              <span className="text-[11px] font-semibold text-emerald-300 shrink-0">
                                4 Per District Active
                              </span>
                            )}
                          </div>
                        )}

                        {!isRandomSelected && activeBiomeId === 'archipelago' && (
                          <div className="pt-1.5 space-y-1.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                              Clockwork Archipelago Mode
                            </div>
                            <div className="inline-flex flex-wrap gap-1.5 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
                              <button
                                type="button"
                                onClick={() => {
                                  const modeDefs = getBiomeModeDefaultVars('archipelago', {
                                    tributesPerDistrict,
                                    archipelagoMode: 'standard',
                                  });
                                  onChangeSimConfig({
                                    ...simConfig,
                                    archipelagoMode: 'standard',
                                    ...modeDefs,
                                  });
                                }}
                                aria-pressed={(simConfig.archipelagoMode ?? 'breakout') === 'standard'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  (simConfig.archipelagoMode ?? 'breakout') === 'standard'
                                    ? 'bg-[#06B6D4] text-[#082F49]'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                Regular Biome (Quarter Quell)
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const modeDefs = getBiomeModeDefaultVars('archipelago', {
                                    tributesPerDistrict,
                                    archipelagoMode: 'breakout',
                                  });
                                  onChangeSimConfig({
                                    ...simConfig,
                                    archipelagoMode: 'breakout',
                                    ...modeDefs,
                                  });
                                }}
                                aria-pressed={(simConfig.archipelagoMode ?? 'breakout') === 'breakout'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  (simConfig.archipelagoMode ?? 'breakout') === 'breakout'
                                    ? 'bg-[#FACC15] text-[#0F172A]'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                Unique Mode: Rebel Breakout Escape
                              </button>
                            </div>
                            <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
                              {(simConfig.archipelagoMode ?? 'breakout') === 'breakout'
                                ? 'Alliances decode the 12-hour clock, claim Beetee’s wire spool, anchor it at the 12:00 Lightning Tree, and shatter the Forcefield Dome for District 13 hovercraft extraction (while rivals can sabotage the wire).'
                                : 'Classic Quarter Quell PvP survival featuring the full 12-hour rotating Clockwork Wheel, Spinning Cornucopia, Jabberjays, Forcefield shocks, and Catching Fire gear.'}
                            </p>
                          </div>
                        )}

                        {!isRandomSelected && activeBiomeId === 'star_trek_enterprise' && (
                          <div className="pt-1.5 space-y-1.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#22C55E]">
                              Enterprise Threat Mode
                            </div>
                            <div className="inline-flex flex-wrap gap-1.5 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({ ...simConfig, starTrekBorgEnabled: true })
                                }
                                aria-pressed={simConfig.starTrekBorgEnabled !== false}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  simConfig.starTrekBorgEnabled !== false
                                    ? 'bg-[#15803D] text-white'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                Borg Collective Active (Default)
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({ ...simConfig, starTrekBorgEnabled: false })
                                }
                                aria-pressed={simConfig.starTrekBorgEnabled === false}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  simConfig.starTrekBorgEnabled === false
                                    ? 'bg-[#DC2626] text-white'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                No Borg — Klingon & Romulan War
                              </button>
                            </div>
                            <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
                              {simConfig.starTrekBorgEnabled !== false
                                ? 'Borg outbreaks, adaptive shielding, Locutus of Borg, and assimilation threats stalk the decks — living crew must eliminate all active Borg drones before Victory can be declared.'
                                : 'Borg Collective outbreaks are completely disabled. In their place, Klingon Bird-of-Prey boarding raids and cloaked Romulan Warbird / Tal Shiar strikes intensify across every deck.'}
                            </p>
                          </div>
                        )}

                        {!isRandomSelected && activeBiomeId === 'green_lantern_oa' && (
                          <div className="pt-1.5 space-y-3">
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                                Blackest Night &amp; Black Lanterns
                              </div>
                              <div className="inline-flex flex-wrap gap-1.5 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChangeSimConfig({ ...simConfig, greenLanternBlackestNightEnabled: true })
                                  }
                                  aria-pressed={simConfig.greenLanternBlackestNightEnabled !== false}
                                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                    simConfig.greenLanternBlackestNightEnabled !== false
                                      ? 'bg-[#27272A] text-[#FAFAFA] border border-[#52525B]'
                                      : 'text-[#CBD5E1] hover:text-white'
                                  }`}
                                >
                                  Blackest Night Active (Default)
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChangeSimConfig({ ...simConfig, greenLanternBlackestNightEnabled: false })
                                  }
                                  aria-pressed={simConfig.greenLanternBlackestNightEnabled === false}
                                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                    simConfig.greenLanternBlackestNightEnabled === false
                                      ? 'bg-[#16A34A] text-white'
                                      : 'text-[#CBD5E1] hover:text-white'
                                  }`}
                                >
                                  Off — Emotional Spectrum War Only
                                </button>
                              </div>
                              <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
                                {simConfig.greenLanternBlackestNightEnabled !== false
                                  ? 'Fallen tributes charge the Blackest Night meter until Nekron rises with Black Lantern revenants and the Black Lantern Power Battery.'
                                  : 'Blackest Night, Nekron, Black Lantern rings, and the Black Power Battery are disabled — tributes battle purely across the seven living Emotional Spectrum Corps (plus White Lantern ascension).'}
                              </p>
                            </div>

                            <div className="space-y-1.5">
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">
                                Same-Corps Starting Teams
                              </div>
                              <div className="inline-flex flex-wrap gap-1.5 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChangeSimConfig({ ...simConfig, greenLanternCorpsTeamsEnabled: false })
                                  }
                                  aria-pressed={!simConfig.greenLanternCorpsTeamsEnabled}
                                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                    !simConfig.greenLanternCorpsTeamsEnabled
                                      ? 'bg-[#334155] text-white'
                                      : 'text-[#CBD5E1] hover:text-white'
                                  }`}
                                >
                                  Off — Standard Alliances (Default)
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChangeSimConfig({ ...simConfig, greenLanternCorpsTeamsEnabled: true })
                                  }
                                  aria-pressed={Boolean(simConfig.greenLanternCorpsTeamsEnabled)}
                                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                    simConfig.greenLanternCorpsTeamsEnabled
                                      ? 'bg-[#16A34A] text-white'
                                      : 'text-[#CBD5E1] hover:text-white'
                                  }`}
                                >
                                  Auto-Pair Same-Corps Teams at Start
                                </button>
                              </div>
                              <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
                                {simConfig.greenLanternCorpsTeamsEnabled
                                  ? 'All tributes of the same Lantern Corps are automatically paired onto unified Corps teams at the start (and stay synced if rings shift).'
                                  : 'Standard Hunger Games alliance rules apply — Lanterns may ally freely across different Corps.'}
                              </p>
                            </div>

                            <div className="space-y-1.5">
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
                                Starting Corps Odds &amp; Power Margin
                              </div>
                              <div className="inline-flex flex-wrap gap-1.5 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChangeSimConfig({ ...simConfig, greenLanternEqualCorpsOddsEnabled: false })
                                  }
                                  aria-pressed={!simConfig.greenLanternEqualCorpsOddsEnabled}
                                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                    !simConfig.greenLanternEqualCorpsOddsEnabled
                                      ? 'bg-[#334155] text-white'
                                      : 'text-[#CBD5E1] hover:text-white'
                                  }`}
                                >
                                  Canon Rarity &amp; Scaled Floors (Default)
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onChangeSimConfig({ ...simConfig, greenLanternEqualCorpsOddsEnabled: true })
                                  }
                                  aria-pressed={Boolean(simConfig.greenLanternEqualCorpsOddsEnabled)}
                                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                    simConfig.greenLanternEqualCorpsOddsEnabled
                                      ? 'bg-[#7C3AED] text-white'
                                      : 'text-[#CBD5E1] hover:text-white'
                                  }`}
                                >
                                  Equal 7-Corps Odds &amp; Wide Power Spread
                                </button>
                              </div>
                              <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
                                {simConfig.greenLanternEqualCorpsOddsEnabled
                                  ? 'All 7 starting Lantern Corps have equal baseline spawn odds (still steered by each tribute’s stats, morality, and courage), and every Corps rolls across the same wide Lv 1–9 starting power margin instead of rarer Corps guaranteeing higher floors.'
                                  : 'Canon rarity applies (Green most common, Yellow common, Blue/Red uncommon, Indigo/Violet rare, Orange ultra-rare), with rarer Corps guaranteeing higher initial power floors.'}
                              </p>
                            </div>
                          </div>
                        )}

                        {!isRandomSelected && activeBiomeId === 'capitol_city' && (
                          <div className="pt-1.5 space-y-1.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
                              The Capitol Game Mode
                            </div>
                            <div className="inline-flex flex-wrap gap-1.5 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({ ...simConfig, capitolMode: 'standard' })
                                }
                                aria-pressed={(simConfig.capitolMode ?? 'siege') === 'standard'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  (simConfig.capitolMode ?? 'siege') === 'standard'
                                    ? 'bg-[#E5C158] text-[#0F172A]'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                Regular Biome (76th Games PvP)
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({ ...simConfig, capitolMode: 'siege' })
                                }
                                aria-pressed={(simConfig.capitolMode ?? 'siege') === 'siege'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  (simConfig.capitolMode ?? 'siege') === 'siege'
                                    ? 'bg-[#F43F5E] text-white'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                Unique Mode: Storm Snow’s Mansion (Co-Op Siege)
                              </button>
                            </div>
                            <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
                              {(simConfig.capitolMode ?? 'siege') === 'siege'
                                ? 'All tributes unite as Star Squad 451 to battle scaled Gamemaker pods, Transfer sewer lizard mutts, and Peacekeepers across 5 stages to storm President Snow’s Mansion—with Rebellion Victory and Capitol Victory endings (~20% Capitol win chance at every roster size).'
                                : 'Classic 76th Hunger Games PvP across pod-mined Capitol avenues with Rebel Holo-Maps, Tigris’s underground fur-shop safe house, Transfer lizard mutts, and Peacekeeper hovercraft sweeps.'}
                            </p>
                          </div>
                        )}

                        {!isRandomSelected && activeBiomeId === 'star_wars_tatooine' && (
                          <div className="pt-1.5 space-y-1.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
                              Star Wars: Starting Force Users
                            </div>
                            <div className="inline-flex flex-wrap gap-1.5 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({ ...simConfig, starWarsStartingForceMode: 'none' })
                                }
                                aria-pressed={(simConfig.starWarsStartingForceMode ?? 'none') === 'none'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  (simConfig.starWarsStartingForceMode ?? 'none') === 'none'
                                    ? 'bg-[#64748B] text-white'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                Deed-Driven Only (Default)
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({ ...simConfig, starWarsStartingForceMode: 'some' })
                                }
                                aria-pressed={simConfig.starWarsStartingForceMode === 'some'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  simConfig.starWarsStartingForceMode === 'some'
                                    ? 'bg-[#38BDF8] text-[#082F49]'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                Some Start as Jedi / Sith
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({ ...simConfig, starWarsStartingForceMode: 'all' })
                                }
                                aria-pressed={simConfig.starWarsStartingForceMode === 'all'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  simConfig.starWarsStartingForceMode === 'all'
                                    ? 'bg-[#A855F7] text-white'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                All Start as Force Users
                              </button>
                            </div>
                            <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
                              {(simConfig.starWarsStartingForceMode ?? 'none') === 'all'
                                ? 'Every tribute starts awakened in the Force—split across Light Side Jedi and Dark Side Sith, with Dark Jedi remaining super rare (~4.5%)! Deeds can still shift alignments over time.'
                                : simConfig.starWarsStartingForceMode === 'some'
                                ? 'Roughly 30% of the roster starts already awakened as Jedi or Sith (with super-rare Dark Jedi possible). Remaining tributes can still awaken dynamically through their deeds.'
                                : 'Classic Tatooine rules: all tributes start unawakened and can awaken as Jedi, Sith, or rare Dark Jedi based on their good and bad deeds.'}
                            </p>
                          </div>
                        )}

                        {!isRandomSelected && activeBiomeId === 'giant_house' && (
                          <div className="pt-2 space-y-2">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE68A]">
                              Giant’s House Modifiers
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {(
                                [
                                  {
                                    key: 'giantHouseGiantRoutine',
                                    label: 'Giant Homeowner Routine',
                                    description:
                                      'Colossal footsteps thunder across rooms during the day while midnight kitchen trips rattle floorboards.',
                                    activeClass: 'bg-[#F59E0B] text-[#0F172A]',
                                  },
                                  {
                                    key: 'giantHouseHousecatEnabled',
                                    label: 'Prowling Housecat',
                                    description:
                                      'A house-sized tabby stalks miniature tributes day and night unless distracted with yarn or tuna lures.',
                                    activeClass: 'bg-[#EA580C] text-white',
                                  },
                                  {
                                    key: 'giantHouseRoombaEnabled',
                                    label: 'Robotic Vacuum (Roomba)',
                                    description:
                                      'A towering autonomous vacuum patrols the shag carpet, battering slow tributes and clearing loose tracks.',
                                    activeClass: 'bg-[#EF4444] text-white',
                                  },
                                  {
                                    key: 'giantHouseApplianceChaos',
                                    label: 'Appliance Chaos & Pests',
                                    description:
                                      'Triggers daytime ceiling-fan gales, scalding kettle steam bursts, garbage-disposal rumbles, and nocturnal household pests.',
                                    activeClass: 'bg-[#0EA5E9] text-[#082F49]',
                                  },
                                ] as const
                              ).map((mod) => {
                                const enabled = simConfig[mod.key] !== false;
                                return (
                                  <button
                                    key={mod.key}
                                    type="button"
                                    onClick={() =>
                                      onChangeSimConfig({
                                        ...simConfig,
                                        [mod.key]: !enabled,
                                      })
                                    }
                                    aria-pressed={enabled}
                                    className={`text-left rounded-lg border p-2.5 transition-colors cursor-pointer flex flex-col gap-1 ${
                                      enabled
                                        ? 'bg-[#16202C] border-[#D4AF37]/60'
                                        : 'bg-[#0F1419] border-[#2A3441] hover:border-[#475569]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs font-semibold text-[#F8FAFC] leading-snug">
                                        {mod.label}
                                      </span>
                                      <span
                                        className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded shrink-0 ${
                                          enabled
                                            ? mod.activeClass
                                            : 'bg-[#181F26] text-[#64748B] border border-[#2A3441]'
                                        }`}
                                      >
                                        {enabled ? 'ON' : 'OFF'}
                                      </span>
                                    </div>
                                    <span className="text-[11px] text-[#94A3B8] leading-snug">
                                      {mod.description}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {!isRandomSelected && activeBiomeId === 'alcatraz_prison' && (
                          <div className="pt-1.5 space-y-1.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                              Alcatraz Island Breakout Mode
                            </div>
                            <div className="inline-flex flex-wrap gap-1.5 bg-[#0F1419] p-1 rounded-lg border border-[#2A3441]">
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({ ...simConfig, alcatrazBreakoutMode: 'off' })
                                }
                                aria-pressed={(simConfig.alcatrazBreakoutMode ?? 'activated') === 'off'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  (simConfig.alcatrazBreakoutMode ?? 'activated') === 'off'
                                    ? 'bg-[#64748B] text-white'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                No Breakouts
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({ ...simConfig, alcatrazBreakoutMode: 'activated' })
                                }
                                aria-pressed={(simConfig.alcatrazBreakoutMode ?? 'activated') === 'activated'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  (simConfig.alcatrazBreakoutMode ?? 'activated') === 'activated'
                                    ? 'bg-[#38BDF8] text-[#082F49]'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                Breakouts Activated
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({
                                    ...simConfig,
                                    alcatrazBreakoutMode: 'first_ends_game',
                                  })
                                }
                                aria-pressed={simConfig.alcatrazBreakoutMode === 'first_ends_game'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  simConfig.alcatrazBreakoutMode === 'first_ends_game'
                                    ? 'bg-[#F59E0B] text-[#0F172A]'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                First Breakout Ends Game
                              </button>
                            </div>
                            <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
                              {(simConfig.alcatrazBreakoutMode ?? 'activated') === 'off'
                                ? 'No prison breakouts occur—completing a 3/3 Raincoat Escape Raft grants bay hazard immunity and a one-time foggy-surf combat escape only.'
                                : simConfig.alcatrazBreakoutMode === 'first_ends_game'
                                ? 'Rare (~25% of games): the first inmate or raft crew to launch across San Francisco Bay and slip past the Coast Guard searchlights immediately ends the game and wins!'
                                : 'Rare (~25% of games): inmates or raft crews who break off Alcatraz become additional Victors alongside whoever wins on the island—the game keeps going for everyone left behind!'}
                            </p>
                          </div>
                        )}
                        {!isRandomSelected && activeBiomeId === 'labyrinth_maze' && (
                          <div className="pt-2 space-y-1.5">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F5DFA0]">
                              Labyrinth Escape Mode (Gate of Dawn)
                            </div>
                            <div
                              role="group"
                              aria-label="Labyrinth Escape Mode"
                              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0F1419] border border-[#2A3441]"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({
                                    ...simConfig,
                                    labyrinthEscapeMode: 'off',
                                  })
                                }
                                aria-pressed={simConfig.labyrinthEscapeMode === 'off'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  simConfig.labyrinthEscapeMode === 'off'
                                    ? 'bg-[#EF4444] text-white'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                No Escapes
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({
                                    ...simConfig,
                                    labyrinthEscapeMode: 'activated',
                                  })
                                }
                                aria-pressed={(simConfig.labyrinthEscapeMode ?? 'activated') === 'activated'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  (simConfig.labyrinthEscapeMode ?? 'activated') === 'activated'
                                    ? 'bg-[#D4AF37] text-[#0F1419]'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                Escapes Active (Game Continues)
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({
                                    ...simConfig,
                                    labyrinthEscapeMode: 'first_ends_game',
                                  })
                                }
                                aria-pressed={simConfig.labyrinthEscapeMode === 'first_ends_game'}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                                  simConfig.labyrinthEscapeMode === 'first_ends_game'
                                    ? 'bg-[#10B981] text-[#042F2E]'
                                    : 'text-[#CBD5E1] hover:text-white'
                                }`}
                              >
                                First Escape Ends Game
                              </button>
                            </div>
                            <p className="text-[11px] text-[#94A3B8] leading-snug max-w-2xl">
                              {simConfig.labyrinthEscapeMode === 'off'
                                ? 'The Gate of Dawn stays sealed—progressing to Ring 4 unlocks hoplite armor and mythic relics until the Collapsing Labyrinth finale decides the last survivor.'
                                : simConfig.labyrinthEscapeMode === 'first_ends_game'
                                ? 'Race to Ring 5: the first tribute (or intact team with them) to unlock and pass through the Gate of Dawn immediately wins and ends the Games!'
                                : 'Tributes who navigate all 5 rings and breach the Gate of Dawn escape as Victors, while the Games continue for everyone still trapped inside the maze.'}
                            </p>
                          </div>
                        )}
                        {!isRandomSelected && (
                          <BiomeSpecificOptionsPanel
                            activeBiomeId={activeBiomeId}
                            simConfig={simConfig}
                            onChangeSimConfig={onChangeSimConfig}
                          />
                        )}
                      </div>

                      <div className="flex flex-wrap sm:flex-col items-stretch gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setBiomePickerOpen(true)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Compass className="w-3.5 h-3.5" />
                          Change Biome ({ARENA_THEME_LIST.length})
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeSimConfig({
                              ...simConfig,
                              arenaThemeSelection: 'random',
                            })
                          }
                          aria-pressed={isRandomSelected}
                          className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                            isRandomSelected
                              ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A]'
                              : 'bg-[#181F26] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
                          }`}
                        >
                          <Dices className="w-3.5 h-3.5 text-[#D4AF37]" />
                          Random Biome
                        </button>
                      </div>
                    </div>

                    {/* Halo Skulls Selector (Active when Halo: Installation 04 is selected) */}
                    {!isRandomSelected && activeBiomeId === 'halo_ring' && (() => {
                      const activeSkulls: HaloSkullId[] = simConfig.haloSkulls ?? [];
                      const toggleSkull = (id: HaloSkullId) => {
                        const next = activeSkulls.includes(id)
                          ? activeSkulls.filter((s) => s !== id)
                          : [...activeSkulls, id];
                        onChangeSimConfig({ ...simConfig, haloSkulls: next });
                      };
                      const allActive = activeSkulls.length === HALO_SKULL_LIST.length;
                      return (
                        <div className="rounded-xl bg-[#0F1419] border border-[#38BDF8]/40 p-3.5 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                              <span className="text-xs font-bold text-[#F8FAFC]">
                                Halo Skulls (Game Modifiers)
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[10px] font-mono tabular-nums text-[#7DD3FC]">
                                {activeSkulls.length}/{HALO_SKULL_LIST.length} Active
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeSimConfig({
                                    ...simConfig,
                                    haloSkulls: allActive
                                      ? []
                                      : HALO_SKULL_LIST.map((s) => s.id),
                                  })
                                }
                                className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#181F26] border border-[#2A3441] text-[#CBD5E1] hover:border-[#38BDF8]/60 transition-colors cursor-pointer"
                              >
                                {allActive ? 'Clear All' : 'Activate All (LASO)'}
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                            {HALO_SKULL_LIST.map((skull) => {
                              const enabled = activeSkulls.includes(skull.id);
                              const toneBadge =
                                skull.tone === 'fun'
                                  ? 'text-[#FDE68A]'
                                  : skull.tone === 'combat'
                                  ? 'text-[#7DD3FC]'
                                  : 'text-[#FCA5A5]';
                              return (
                                <button
                                  key={skull.id}
                                  type="button"
                                  onClick={() => toggleSkull(skull.id)}
                                  aria-pressed={enabled}
                                  className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                                    enabled
                                      ? 'bg-[#38BDF8]/15 border-[#38BDF8] shadow-sm'
                                      : 'bg-[#181F26] border-[#2A3441] hover:border-[#38BDF8]/50'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-xs font-bold text-[#F8FAFC]">
                                      {skull.name}
                                    </span>
                                    <span
                                      className={`text-[9.5px] font-mono font-bold uppercase ${
                                        enabled ? 'text-[#38BDF8]' : 'text-[#64748B]'
                                      }`}
                                    >
                                      {enabled ? 'ON' : 'OFF'}
                                    </span>
                                  </div>
                                  <div className={`text-[10px] font-semibold ${toneBadge}`}>
                                    {skull.tagline}
                                  </div>
                                  <div className="text-[10.5px] text-[#94A3B8] leading-snug">
                                    {skull.description}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Pinned Favorites & Recently Played Quick Strip */}
                    {(favDefs.length > 0 || recentDefs.length > 0) && (
                      <div className="flex flex-wrap items-center gap-2">
                        {favDefs.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D4AF37] mr-1">
                              <Star className="w-3 h-3 fill-[#D4AF37]" />
                              Favorites:
                            </span>
                            {favDefs.map((b) => {
                              const active = !isRandomSelected && activeBiomeId === b.id;
                              return (
                                <button
                                  key={`fav_${b.id}`}
                                  type="button"
                                  onClick={() => handleSelectBiome(b.id)}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A] font-semibold'
                                      : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/60'
                                  }`}
                                >
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: b.accentHex }}
                                  />
                                  {b.name}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {recentDefs.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#94A3B8] mr-1">
                              <Clock className="w-3 h-3" />
                              Recent:
                            </span>
                            {recentDefs.map((b) => {
                              const active = !isRandomSelected && activeBiomeId === b.id;
                              return (
                                <button
                                  key={`rec_${b.id}`}
                                  type="button"
                                  onClick={() => handleSelectBiome(b.id)}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer ${
                                    active
                                      ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#FDE68A] font-semibold'
                                      : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#D4AF37]/50'
                                  }`}
                                >
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: b.accentHex }}
                                  />
                                  {b.name}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Game Rules Preset Selector */}
              <div className="pt-4 border-t border-[#2A3441]/80 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                      <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Game Rules Preset</span>
                    </div>
                    {activePreset ? (
                      <span className="text-[11px] font-medium text-[#FDE68A] bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-2 py-0.5 rounded">
                        {activePreset.name}
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#94A3B8] bg-[#0F1419] border border-[#2A3441] px-2 py-0.5 rounded">
                        Custom Rules
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Quick select game rules preset"
                      value={activePreset?.id ?? ''}
                      onChange={(e) => {
                        if (e.target.value) applyGamePreset(e.target.value);
                      }}
                      className="bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37]/60 rounded-lg px-2.5 py-1.5 text-xs text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37] cursor-pointer max-w-[230px]"
                    >
                      <option value="" disabled>
                        Select a rules preset...
                      </option>
                      {GAME_PRESET_CATEGORIES.map((cat) => (
                        <optgroup key={cat.id} label={cat.label}>
                          {GAME_PRESETS.filter((p) => p.category === cat.id).map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setPresetPanelOpen((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        presetPanelOpen
                          ? 'bg-[#D4AF37]/15 border-[#D4AF37]/60 text-[#FDE68A]'
                          : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/50 hover:text-[#F8FAFC]'
                      }`}
                    >
                      <span>{presetPanelOpen ? 'Hide Cards' : `Browse All (${GAME_PRESETS.length})`}</span>
                      {presetPanelOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {activePreset && !presetPanelOpen && (
                  <p className="text-xs text-[#94A3B8]">{activePreset.tagline}</p>
                )}

                {presetPanelOpen && (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPresetCategory('all')}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                          presetCategory === 'all'
                            ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#FDE68A]'
                            : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        All ({GAME_PRESETS.length})
                      </button>
                      {GAME_PRESET_CATEGORIES.map((cat) => {
                        const count = GAME_PRESETS.filter((p) => p.category === cat.id).length;
                        const active = presetCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setPresetCategory(cat.id)}
                            className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#D4AF37]/15 border-[#D4AF37]/70 text-[#FDE68A]'
                                : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC]'
                            }`}
                          >
                            {cat.label} ({count})
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                      {GAME_PRESETS.filter(
                        (p) => presetCategory === 'all' || p.category === presetCategory
                      ).map((preset) => {
                        const isSelected = activePreset?.id === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => applyGamePreset(preset.id)}
                            aria-pressed={isSelected}
                            className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer flex flex-col justify-between gap-1 ${
                              isSelected
                                ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#F8FAFC]'
                                : 'bg-[#0F1419] border-[#2A3441] text-[#CBD5E1] hover:border-[#D4AF37]/50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold truncate">{preset.name}</span>
                              {preset.badgeText && (
                                <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#94A3B8] shrink-0">
                                  {preset.badgeText}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#94A3B8] leading-snug line-clamp-2">
                              {preset.tagline}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {setupTab === 'rules' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#CBD5E1]">
                <span className="font-semibold text-[#F8FAFC]">Simulation Rules &amp; Probabilities</span>
                <span className="font-mono tabular-nums px-2 py-0.5 rounded bg-[#0F1419] border border-[#2A3441] text-[#D4AF37]">
                  {modifiedRulesCount} Modified
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setRulesSectionOpen({
                      crossBiome: true,
                      expandedBase: true,
                      weather: true,
                      combat: true,
                      social: true,
                      toggles: true,
                    })
                  }
                  className="px-2.5 py-1 text-xs text-[#94A3B8] hover:text-[#F8FAFC] bg-[#0F1419] border border-[#2A3441] rounded-lg cursor-pointer"
                >
                  Expand All
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRulesSectionOpen({
                      crossBiome: false,
                      expandedBase: false,
                      weather: false,
                      combat: false,
                      social: false,
                      toggles: false,
                    })
                  }
                  className="px-2.5 py-1 text-xs text-[#94A3B8] hover:text-[#F8FAFC] bg-[#0F1419] border border-[#2A3441] rounded-lg cursor-pointer"
                >
                  Collapse All
                </button>
                <button
                  type="button"
                  onClick={onResetSimConfig}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:text-[#F8FAFC] hover:border-[#64748B] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset to Defaults
                </button>
              </div>
            </div>
          )}

          {setupTab === 'social' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <label
                title="Enables Pre-Game Training & Capitol Interviews (auto-adjusts default sponsor donation threshold by +40 and doubles CHA base popularity)"
                className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37]/50 cursor-pointer select-none transition-colors"
              >
                <input
                  type="checkbox"
                  checked={Boolean(simConfig.preGameTrainingEnabled)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    const prevDefault = getDefaultDonationThreshold(
                      tributesPerDistrict,
                      !checked
                    );
                    const nextDefault = getDefaultDonationThreshold(
                      tributesPerDistrict,
                      checked
                    );
                    const nextThreshold =
                      simConfig.donationThreshold === prevDefault
                        ? nextDefault
                        : simConfig.donationThreshold;
                    onChangeSimConfig({
                      ...simConfig,
                      preGameTrainingEnabled: checked,
                      donationThreshold: nextThreshold,
                    });
                  }}
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
                    <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                    <span>Pre-Game Training &amp; Interviews</span>
                  </div>
                  <p className="text-[11px] text-[#94A3B8] leading-snug">
                    Run Capitol training scores (0–12) and Caesar Flickerman interviews before the Bloodbath.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37]/50 cursor-pointer select-none transition-colors">
                <input
                  type="checkbox"
                  checked={Boolean(simConfig.gamemakerModeEnabled)}
                  onChange={(e) => updateConfig('gamemakerModeEnabled', e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
                    <Radio className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
                    <span>Head Gamemaker Mode</span>
                  </div>
                  <p className="text-[11px] text-[#94A3B8] leading-snug">
                    Intervene live during the game to trigger weather, arena disasters, bounties, and sponsor drops.
                  </p>
                </div>
              </label>

              <label
                title="Victor Quell: Game can only start when every active tribute is a previous victor"
                className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37]/50 cursor-pointer select-none transition-colors"
              >
                <input
                  type="checkbox"
                  checked={Boolean(simConfig.victorQuellEnabled)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    onChangeSimConfig({
                      ...simConfig,
                      victorQuellEnabled: checked,
                      ...(checked ? { pastGameRelationshipsEnabled: true } : {}),
                    });
                  }}
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
                    <Crown className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                    <span>All-Star Victor Quell</span>
                  </div>
                  <p className="text-[11px] text-[#94A3B8] leading-snug">
                    Require every active tribute to be a previous champion with Quarter Quell prestige and rivalries.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37]/50 cursor-pointer select-none transition-colors">
                <input
                  type="checkbox"
                  checked={Boolean(simConfig.pastGameRelationshipsEnabled)}
                  onChange={(e) =>
                    updateConfig('pastGameRelationshipsEnabled', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
                    <History className="w-3.5 h-3.5 text-[#2DD4BF] shrink-0" />
                    <span>Past Game Relationships &amp; Grudges</span>
                  </div>
                  <p className="text-[11px] text-[#94A3B8] leading-snug">
                    Carry over Best Friends, True Loves, Archnemeses, and past killers from prior Games (auto-enabled in Victor Quells, toggleable anytime).
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37]/50 cursor-pointer select-none transition-colors">
                <input
                  type="checkbox"
                  checked={preGameEnabled}
                  onChange={(e) => updateConfig('preGameRelationshipsEnabled', e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
                    <Heart className="w-3.5 h-3.5 text-[#EC4899] shrink-0" />
                    <span>Pre-Game Relationships &amp; Rivalries</span>
                  </div>
                  <p className="text-[11px] text-[#94A3B8] leading-snug">
                    Define starting allies, romantic couples, or bitter rivals before entering the arena.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0F1419] border border-[#2A3441] hover:border-[#D4AF37]/50 cursor-pointer select-none transition-colors">
                <input
                  type="checkbox"
                  checked={customTeamsEnabled}
                  onChange={(e) => updateConfig('customStartingTeamsEnabled', e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
                    <Users className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                    <span>Custom Starting Teams</span>
                  </div>
                  <p className="text-[11px] text-[#94A3B8] leading-snug">
                    Pre-assemble custom alliances and factions that launch together on Day 1.
                  </p>
                </div>
              </label>
            </div>
          )}

          {victorQuellBlocked && (
            <div
              role="alert"
              className="px-3.5 py-2 rounded-lg text-xs border bg-[#F59E0B]/10 border-[#F59E0B]/40 text-[#FDE68A] flex items-center justify-between gap-3"
            >
              <span>
                Victor Quell is enabled: every active tribute must be a previous victor ({nonVictorCount} {nonVictorCount === 1 ? 'slot is' : 'slots are'} not a previous victor yet).
              </span>
              <button
                type="button"
                onClick={() => updateConfig('victorQuellEnabled', false)}
                className="text-xs font-semibold underline hover:text-white cursor-pointer shrink-0"
              >
                Turn Off
              </button>
            </div>
          )}

          {rosterFileStatus && (
            <div
              role="status"
              className={`px-3.5 py-2 rounded-lg text-xs border flex items-center justify-between gap-3 ${
                rosterFileStatus.type === 'success'
                  ? 'bg-[#10B981]/10 border-[#10B981]/30 text-[#A7F3D0]'
                  : 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#FECACA]'
              }`}
            >
              <span>{rosterFileStatus.message}</span>
              <button
                type="button"
                onClick={() => setRosterFileStatus(null)}
                className="text-xs opacity-75 hover:opacity-100 cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Multi-Game Season Stats Panel (Roster Tab) */}
      {setupTab === 'roster' && seasonStats.gamesPlayed > 0 && visibleSeasonRecords.length > 0 && (
        <section
          aria-label="Multi-Game Season Stats"
          className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden"
        >
          <div
            className={`px-6 py-4 flex flex-wrap items-center justify-between gap-4 ${
              seasonOpen ? 'border-b border-[#2A3441]' : ''
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Trophy className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  Season Leaderboard
                </h2>
                <p className="text-xs text-[#94A3B8] font-mono tabular-nums">
                  {seasonStats.gamesPlayed} {seasonStats.gamesPlayed === 1 ? 'game' : 'games'} recorded · {visibleSeasonRecords.length} active {visibleSeasonRecords.length === 1 ? 'tribute' : 'tributes'} tracked
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onResetSeasonStats}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:text-[#FCA5A5] hover:border-[#EF4444]/50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Season
              </button>
              <button
                type="button"
                onClick={() => setSeasonOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap cursor-pointer"
              >
                {seasonOpen ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    Hide Standings
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    View Standings
                  </>
                )}
              </button>
            </div>
          </div>

          {seasonOpen && (
            <div className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#94A3B8]">
                  Lock any tributes below on their District cards to keep them across games. Click any column header to sort standings.
                </p>
                <div className="inline-flex items-center gap-1.5 shrink-0">
                  <label
                    htmlFor="roster-season-sort"
                    className="text-xs text-[#94A3B8] whitespace-nowrap"
                  >
                    Sort by:
                  </label>
                  <select
                    id="roster-season-sort"
                    value={seasonSortKey}
                    onChange={(e) => {
                      const nextKey = e.target.value as SeasonSortKey;
                      setSeasonSortKey(nextKey);
                      setSeasonSortDir(getDefaultSeasonSortDirection(nextKey));
                    }}
                    className="bg-[#0F1419] border border-[#2A3441] rounded-md px-2 py-1 text-xs text-[#E6ECF2] focus:outline-none focus:border-[#D4AF37]/60 cursor-pointer"
                  >
                    {SEASON_SORT_COLUMNS.map((col) => (
                      <option key={col.key} value={col.key}>
                        {col.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setSeasonSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
                    }
                    title={`Toggle sort order (${seasonSortDir === 'asc' ? 'Ascending' : 'Descending'})`}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-md hover:border-[#D4AF37]/60 hover:text-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    {seasonSortDir === 'asc' ? (
                      <ArrowUp className="w-3 h-3 text-[#D4AF37]" />
                    ) : (
                      <ArrowDown className="w-3 h-3 text-[#D4AF37]" />
                    )}
                    {seasonSortDir === 'asc' ? 'Asc' : 'Desc'}
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-[#181F26] z-10">
                    <tr className="border-b border-[#2A3441] text-[#94A3B8]">
                      <th className="py-2 pr-3 font-semibold whitespace-nowrap">#</th>
                      {SEASON_SORT_COLUMNS.map((col) => {
                        const isActive = seasonSortKey === col.key;
                        const ariaSort = isActive
                          ? seasonSortDir === 'asc'
                            ? 'ascending'
                            : 'descending'
                          : 'none';
                        return (
                          <th
                            key={col.key}
                            aria-sort={ariaSort}
                            className={`py-2 ${col.key === 'name' ? 'pr-3' : 'px-2'} font-semibold whitespace-nowrap ${
                              col.align === 'right' ? 'text-right' : 'text-left'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleSeasonSort(col.key)}
                              className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                col.align === 'right' ? 'justify-end ml-auto' : ''
                              } ${
                                isActive
                                  ? 'text-[#D4AF37] font-semibold'
                                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                              }`}
                            >
                              <span>{col.label}</span>
                              {isActive ? (
                                seasonSortDir === 'asc' ? (
                                  <ArrowUp className="w-3 h-3 shrink-0" />
                                ) : (
                                  <ArrowDown className="w-3 h-3 shrink-0" />
                                )
                              ) : (
                                <ArrowUpDown className="w-3 h-3 shrink-0 opacity-40" />
                              )}
                            </button>
                          </th>
                        );
                      })}
                      <th className="py-2 pl-2 font-semibold text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2A3441]/60">
                    {visibleSeasonRecords.map((rec, idx) => {
                      const badgeList = rec.badges ?? [];
                      const isExpanded = expandedSeasonKey === rec.key;
                      return (
                        <React.Fragment key={rec.key}>
                          <tr className="hover:bg-[#0F1419]/60">
                            <td className="py-2 pr-3 font-mono tabular-nums text-[#64748B]">
                              {idx + 1}
                            </td>
                            <td className="py-2 pr-3 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <TributeAvatar src={rec.avatarUrl} name={rec.name} size="xs" />
                                <span className="font-semibold text-[#F8FAFC]">{rec.name}</span>
                                <TributeMasteryIcons
                                  isPastVictor={rec.wins > 0 || (hallOfFameStore.tributes[rec.key]?.wins ?? 0) > 0}
                                  pastWins={Math.max(rec.wins, hallOfFameStore.tributes[rec.key]?.wins ?? 0)}
                                  isVictorQuellWinner={
                                    (rec.victorQuellWins ?? 0) > 0 ||
                                    (hallOfFameStore.lifetimeStats.victorQuellChampions?.[rec.key]?.wins ?? 0) > 0
                                  }
                                  victorQuellWins={Math.max(
                                    rec.victorQuellWins ?? 0,
                                    hallOfFameStore.lifetimeStats.victorQuellChampions?.[rec.key]?.wins ?? 0
                                  )}
                                  isInductedLegend={Boolean(
                                    hallOfFameStore.tributes[rec.key]?.inducted
                                  )}
                                  hasAllBadges={hasAllTributeBadges([
                                    ...(rec.badges ?? []),
                                    ...(hallOfFameStore.tributes[rec.key]?.badges ?? []),
                                  ])}
                                  size="xs"
                                />
                                <span className="text-[#64748B]">D{rec.lastDistrict}</span>
                              </div>
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#CBD5E1]">
                              {rec.gamesPlayed}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#D4AF37] font-semibold">
                              {rec.wins}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#F8FAFC]">
                              {rec.totalKills}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#F472B6]">
                              {rec.totalRomances}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#F9A8D4]">
                              {rec.totalSex ?? 0}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#FB7185]">
                              {rec.totalAffairs ?? 0}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#FB923C]">
                              {rec.totalBetrayals}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#34D399]">
                              {rec.totalGoodDeeds ?? 0}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#F87171]">
                              {rec.totalBadDeeds ?? 0}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#FBBF24]">
                              {Number.isInteger(rec.totalFundsReceived ?? 0)
                                ? rec.totalFundsReceived ?? 0
                                : (rec.totalFundsReceived ?? 0).toFixed(1)}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#D4AF37]">
                              {rec.totalTrophies ?? 0}
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedSeasonKey(isExpanded ? null : rec.key)
                                }
                                title={`Inspect ${rec.name}'s badges & career peaks`}
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                                  badgeList.length > 0
                                    ? 'text-[#D4AF37] hover:bg-[#D4AF37]/15 font-semibold'
                                    : 'text-[#64748B] hover:text-[#CBD5E1]'
                                }`}
                              >
                                <Award className="w-3 h-3 shrink-0" />
                                <span>{badgeList.length}</span>
                              </button>
                            </td>
                            <td className="py-2 px-2 text-right font-mono tabular-nums text-[#94A3B8]">
                              #{(rec.placementSum / Math.max(1, rec.gamesPlayed)).toFixed(1)}
                            </td>
                            <td className="py-2 pl-2 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => onViewTributeCareerStats(rec.name)}
                                  title={`View ${rec.name}'s full career stats & badges`}
                                  className="p-1 text-[#94A3B8] hover:text-[#D4AF37] rounded transition-colors cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    downloadSingleTributeFile(
                                      buildTributeExportSourceFromSeasonRecord(rec),
                                      rec
                                    );
                                    onAchievementsUpdated?.();
                                  }}
                                  title={`Download ${rec.name} with all stats & badges`}
                                  className="p-1 text-[#94A3B8] hover:text-[#D4AF37] rounded transition-colors cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onRemoveSeasonTribute(rec.key)}
                                  title={`Remove ${rec.name} from Season Leaderboard`}
                                  className="p-1 text-[#94A3B8] hover:text-[#FCA5A5] rounded transition-colors cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr className="bg-[#0F1419]/80">
                              <td
                                colSpan={SEASON_SORT_COLUMNS.length + 2}
                                className="px-4 py-3"
                              >
                                <div className="space-y-2.5">
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                                    <span className="font-semibold text-[#E6ECF2]">
                                      {rec.name} — Tribute Badges ({badgeList.length}/46)
                                    </span>
                                    <span className="font-mono tabular-nums">
                                      Win Streak: {rec.currentWinStreak ?? 0} (Best {rec.bestWinStreak ?? 0}) · Best Kills: {rec.bestSingleGameKills ?? 0} · Peak Combat: {rec.bestPeakCombatScore ?? 0} · Peak Pop: {rec.bestPeakPopularity ?? 0} · Max Haters: {rec.maxSimultaneousHaters ?? 0}
                                    </span>
                                  </div>
                                  {badgeList.length === 0 ? (
                                    <p className="text-xs text-[#64748B]">
                                      No badges earned yet.
                                    </p>
                                  ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                      {badgeList.map((bid) => {
                                        const def = TRIBUTE_BADGE_MAP[bid];
                                        if (!def) return null;
                                        return (
                                          <div
                                            key={bid}
                                            className="px-2.5 py-1.5 rounded-lg bg-[#181F26] border border-[#2A3441]"
                                          >
                                            <div className="text-xs font-semibold text-[#D4AF37]">
                                              {def.name}
                                            </div>
                                            <div className="text-[11px] text-[#94A3B8] leading-snug">
                                              {def.description}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Pre-Game Relationships & Rivalries Panel (Relationships & Modes Tab) */}
      {setupTab === 'social' && preGameEnabled && (
        <section
          aria-label="Pre-Game Relationships and Rivalries"
          className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-[#2A3441] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Heart className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  Pre-Game Relationships &amp; Rivalries
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Link tributes before the gong sounds as loyal allies, existing romantic couples, or bitter rivals.
                </p>
              </div>
            </div>
            {preGameRelations.length > 0 && (
              <button
                type="button"
                onClick={() => updateConfig('preGameRelations', [])}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:text-[#FCA5A5] hover:border-[#EF4444]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear All ({preGameRelations.length})
              </button>
            )}
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-[#CBD5E1]">Tribute A</span>
                <select
                  value={relAId}
                  onChange={(e) => setRelAId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="">Select tribute...</option>
                  {tributes.map((t) => (
                    <option key={t.id} value={t.id}>
                      D{t.district} · {t.isEdited && t.name ? t.name : `Tribute ${t.slot}`}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-[#CBD5E1]">Relationship Type</span>
                <select
                  value={relType}
                  onChange={(e) => {
                    const nextType = e.target.value as PreGameRelationType;
                    setRelType(nextType);
                    setRelBackstory('');
                    setRelAssignBloodOath(false);
                    setRelVengefulA(false);
                    setRelVengefulB(false);
                  }}
                  className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="ally">Loyal Allies (Start on same team + good deed)</option>
                  <option value="couple">Romantic Couple (Start in love + same team)</option>
                  <option value="rival">Bitter Rivals (Start hating each other)</option>
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-[#CBD5E1]">Tribute B</span>
                <select
                  value={relBId}
                  onChange={(e) => setRelBId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="">Select tribute...</option>
                  {tributes
                    .filter((t) => t.id !== relAId)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        D{t.district} · {t.isEdited && t.name ? t.name : `Tribute ${t.slot}`}
                      </option>
                    ))}
                </select>
              </label>

              <button
                type="button"
                onClick={handleAddPreGameRelation}
                disabled={!relAId || !relBId || relAId === relBId}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Link
              </button>
            </div>

            {(() => {
              const selA = relAId ? tributeById.get(relAId) : undefined;
              const selB = relBId ? tributeById.get(relBId) : undefined;
              const nameA = selA
                ? selA.isEdited && selA.name
                  ? selA.name
                  : `Tribute ${selA.slot}`
                : 'Tribute A';
              const nameB = selB
                ? selB.isEdited && selB.name
                  ? selB.name
                  : `Tribute ${selB.slot}`
                : 'Tribute B';
              const backstoryOptions = PRE_GAME_RELATION_BACKSTORIES[relType];
              return (
                <div className="bg-[#0F1419]/70 border border-[#2A3441] rounded-lg px-4 py-3 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  <label className="block space-y-1.5">
                    <span className="block text-xs font-medium text-[#CBD5E1]">
                      Origin / Nature of Relationship
                    </span>
                    <select
                      value={relBackstory}
                      onChange={(e) => setRelBackstory(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#181F26] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="">Default (General pre-game history)</option>
                      {backstoryOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="space-y-2">
                    <span className="block text-xs font-medium text-[#CBD5E1]">
                      Starting Bond / Trait Options
                    </span>
                    {relType === 'ally' && (
                      <label className="flex items-start gap-2.5 text-xs text-[#CBD5E1] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={relAssignBloodOath}
                          onChange={(e) => setRelAssignBloodOath(e.target.checked)}
                          className="mt-0.5 accent-[#D4AF37] cursor-pointer"
                        />
                        <span>
                          <span className="font-semibold text-[#F8FAFC]">
                            Assign Blood Oath / Protective Pact
                          </span>
                          <span className="block text-[11px] text-[#94A3B8]">
                            They enter the arena sworn to shield each other from lethal danger and resist turning on one another.
                          </span>
                        </span>
                      </label>
                    )}
                    {relType === 'couple' && (
                      <label className="flex items-start gap-2.5 text-xs text-[#CBD5E1] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={relAssignBloodOath}
                          onChange={(e) => setRelAssignBloodOath(e.target.checked)}
                          className="mt-0.5 accent-[#F472B6] cursor-pointer"
                        />
                        <span>
                          <span className="font-semibold text-[#F472B6]">
                            Assign Whirlwind Romance
                          </span>
                          <span className="block text-[11px] text-[#94A3B8]">
                            Deeply devoted pair — fiercely protective, far less likely to cheat, and reluctant to kill each other even in Final 2.
                          </span>
                        </span>
                      </label>
                    )}
                    {relType === 'rival' && (
                      <div className="space-y-1.5">
                        <label className="flex items-center gap-2.5 text-xs text-[#CBD5E1] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={relVengefulA}
                            onChange={(e) => setRelVengefulA(e.target.checked)}
                            className="accent-[#F87171] cursor-pointer"
                          />
                          <span>
                            Assign <span className="font-semibold text-[#FCA5A5]">Vengeful</span> to{' '}
                            <span className="font-semibold text-[#F8FAFC]">{nameA}</span> (against {nameB})
                          </span>
                        </label>
                        <label className="flex items-center gap-2.5 text-xs text-[#CBD5E1] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={relVengefulB}
                            onChange={(e) => setRelVengefulB(e.target.checked)}
                            className="accent-[#F87171] cursor-pointer"
                          />
                          <span>
                            Assign <span className="font-semibold text-[#FCA5A5]">Vengeful</span> to{' '}
                            <span className="font-semibold text-[#F8FAFC]">{nameB}</span> (against {nameA})
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {preGameRelations.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                No pre-game relationships added yet. Pick two tributes above to create an alliance, romance, or rivalry.
              </p>
            ) : (
              <div className="divide-y divide-[#2A3441] border border-[#2A3441] rounded-lg bg-[#0F1419]">
                {preGameRelations.map((rel) => {
                  const tA = tributeById.get(rel.tributeAId);
                  const tB = tributeById.get(rel.tributeBId);
                  const shortA = tA
                    ? tA.isEdited && tA.name
                      ? tA.name
                      : `Tribute ${tA.slot}`
                    : rel.tributeAId;
                  const shortB = tB
                    ? tB.isEdited && tB.name
                      ? tB.name
                      : `Tribute ${tB.slot}`
                    : rel.tributeBId;
                  const labelA = tA ? `${shortA} (D${tA.district})` : rel.tributeAId;
                  const labelB = tB ? `${shortB} (D${tB.district})` : rel.tributeBId;
                  const extraParts: string[] = [];
                  if (rel.assignBloodOath) {
                    extraParts.push(
                      rel.type === 'couple'
                        ? 'Whirlwind Romance'
                        : 'Blood Oath / Protective Pact'
                    );
                  }
                  if (rel.type === 'rival') {
                    const vengefulNames: string[] = [];
                    if (rel.vengefulA) vengefulNames.push(shortA);
                    if (rel.vengefulB) vengefulNames.push(shortB);
                    if (vengefulNames.length > 0) {
                      extraParts.push(`Vengeful: ${vengefulNames.join(', ')}`);
                    }
                  }
                  return (
                    <div
                      key={rel.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                          {rel.type === 'couple' ? (
                            <Heart className="w-3.5 h-3.5 text-[#F472B6] shrink-0" />
                          ) : rel.type === 'ally' ? (
                            <Shield className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                          ) : (
                            <Swords className="w-3.5 h-3.5 text-[#F87171] shrink-0" />
                          )}
                          <span className="font-semibold text-[#F8FAFC] truncate">{labelA}</span>
                          <span className="text-[#64748B]">↔</span>
                          <span className="font-semibold text-[#F8FAFC] truncate">{labelB}</span>
                          <span className="text-[#94A3B8]">
                            · {rel.type === 'couple' ? 'Romantic Couple' : rel.type === 'ally' ? 'Loyal Allies' : 'Bitter Rivals'}
                          </span>
                          {extraParts.length > 0 && (
                            <span
                              className={
                                rel.type === 'couple'
                                  ? 'text-[#F472B6] font-medium'
                                  : rel.type === 'rival'
                                    ? 'text-[#FCA5A5] font-medium'
                                    : 'text-[#D4AF37] font-medium'
                              }
                            >
                              · {extraParts.join(' · ')}
                            </span>
                          )}
                        </div>
                        {rel.backstory && (
                          <p className="text-[11px] text-[#94A3B8] pl-5.5 italic">
                            “{rel.backstory}”
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemovePreGameRelation(rel.id)}
                        aria-label="Remove relationship"
                        className="p-1 text-[#94A3B8] hover:text-[#FCA5A5] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Pre-Game Tribute Traits Panel (Relationships & Modes Tab) */}
      {setupTab === 'social' && tributes.length > 0 && (
        <section
          aria-label="Pre-Game Tribute Traits"
          className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-[#2A3441] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  Pre-Game Tribute Traits
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Optionally start any tribute with earnable arena traits before the bloodbath begins.
                </p>
              </div>
            </div>
            {assignedTraitEntries.length > 0 && (
              <button
                type="button"
                onClick={() => updateConfig('preGameTributeTraits', {})}
                className="text-xs text-[#94A3B8] hover:text-[#FCA5A5] cursor-pointer"
              >
                Clear All ({assignedTraitEntries.length})
              </button>
            )}
          </div>
          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="pregame-trait-tribute-select"
                className="text-xs font-semibold text-[#CBD5E1]"
              >
                Select Tribute:
              </label>
              <select
                id="pregame-trait-tribute-select"
                value={selectedTraitTributeId}
                onChange={(e) => setTraitPickerTributeId(e.target.value)}
                className="bg-[#0F1419] border border-[#2A3441] rounded-lg px-3 py-1.5 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]/60 cursor-pointer min-w-[220px]"
              >
                {tributes.map((t) => {
                  const displayName =
                    t.isEdited && t.name ? t.name : `Tribute ${t.slot}`;
                  const count = (preGameTributeTraits[t.id] ?? []).length;
                  return (
                    <option key={t.id} value={t.id}>
                      D{t.district} · {displayName}
                      {count > 0 ? ` (${count} ${count === 1 ? 'trait' : 'traits'})` : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            {selectedTraitTributeId && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {ALL_EARNABLE_TRAIT_META.map((trait) => {
                  const isAssigned = (
                    preGameTributeTraits[selectedTraitTributeId] ?? []
                  ).includes(trait.id);
                  return (
                    <label
                      key={trait.id}
                      className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer select-none transition-colors ${
                        isAssigned
                          ? 'bg-[#D4AF37]/10 border-[#D4AF37]/50'
                          : 'bg-[#0F1419] border-[#2A3441] hover:border-[#D4AF37]/35'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isAssigned}
                        onChange={() =>
                          handleTogglePreGameTrait(selectedTraitTributeId, trait.id)
                        }
                        className="mt-0.5 w-3.5 h-3.5 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                      />
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-xs font-semibold text-[#F8FAFC]">
                          {trait.label}
                        </div>
                        <p className="text-[11px] text-[#94A3B8] leading-snug">
                          {trait.shortDesc}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            {assignedTraitEntries.length > 0 && (
              <div className="divide-y divide-[#2A3441] border border-[#2A3441] rounded-lg bg-[#0F1419]">
                {assignedTraitEntries.map(([tid, list]) => {
                  const trib = tributeById.get(tid);
                  const displayName = trib
                    ? `${trib.isEdited && trib.name ? trib.name : `Tribute ${trib.slot}`} (D${trib.district})`
                    : tid;
                  return (
                    <div
                      key={tid}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-semibold text-[#F8FAFC]">
                          {displayName}
                        </span>
                        <span className="text-[#D4AF37]">
                          · {list.map((tr) => formatEvolvingTraitLabel(tr)).join(', ')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const nextMap = { ...preGameTributeTraits };
                          delete nextMap[tid];
                          updateConfig('preGameTributeTraits', nextMap);
                        }}
                        aria-label={`Clear traits for ${displayName}`}
                        className="p-1 text-[#94A3B8] hover:text-[#FCA5A5] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Custom Starting Teams Panel (Relationships & Modes Tab) */}
      {setupTab === 'social' && customTeamsEnabled && (
        <section
          aria-label="Custom Starting Teams"
          className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-[#2A3441] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Users className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#F8FAFC]">
                  Custom Starting Teams
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Random pre-game team formation is disabled. Any tribute not placed on a team of 2+ starts solo. Pre-game allies and romantic couples must share a team; rivals may still be placed on the same team.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {hasCustomTeamConflicts && (
                <button
                  type="button"
                  onClick={handleSyncPreGameToCustomTeams}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/40 rounded-lg hover:bg-[#D4AF37]/25 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Sync Couples &amp; Allies
                </button>
              )}
              {customTeams.length > 0 && (
                <button
                  type="button"
                  onClick={() => updateConfig('customStartingTeams', [])}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:text-[#FCA5A5] hover:border-[#EF4444]/50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Clear Teams
                </button>
              )}
              <button
                type="button"
                onClick={handleAddCustomTeam}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Team
              </button>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {hasCustomTeamConflicts && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/35 text-xs text-[#FECACA] space-y-1"
              >
                <div className="font-semibold text-[#FCA5A5]">
                  Custom teams conflict with your pre-game relationships:
                </div>
                <ul className="list-disc pl-4 space-y-0.5">
                  {customTeamConflicts.map((msg, idx) => (
                    <li key={idx}>{msg}</li>
                  ))}
                </ul>
              </div>
            )}

            {customTeams.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                No custom teams yet. Every tribute will start solo unless you add a team above.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {customTeams.map((ct, idx) => {
                  const activeMembers = ct.memberIds
                    .map((id) => tributeById.get(id))
                    .filter((t): t is TributeSetup => Boolean(t));
                  const assignedElsewhere = new Set(
                    customTeams.flatMap((other) => other.memberIds)
                  );
                  const availableToAdd = tributes.filter(
                    (t) => !ct.memberIds.includes(t.id)
                  );
                  const pickVal = customTeamPickByTeamId[ct.id] ?? '';

                  return (
                    <div
                      key={ct.id}
                      className="p-4 rounded-lg bg-[#0F1419] border border-[#2A3441] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#F8FAFC]">
                            Team {idx + 1}
                          </span>
                          <span className="text-xs font-mono tabular-nums text-[#94A3B8]">
                            ({activeMembers.length}{' '}
                            {activeMembers.length === 1 ? 'member — needs 2+' : 'members'})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomTeam(ct.id)}
                          aria-label={`Delete Team ${idx + 1}`}
                          className="p-1 text-[#94A3B8] hover:text-[#FCA5A5] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={pickVal}
                          onChange={(e) =>
                            setCustomTeamPickByTeamId((prev) => ({
                              ...prev,
                              [ct.id]: e.target.value,
                            }))
                          }
                          className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-[#181F26] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                        >
                          <option value="">Add tribute to Team {idx + 1}...</option>
                          {availableToAdd.map((t) => (
                            <option key={t.id} value={t.id}>
                              D{t.district} · {t.isEdited && t.name ? t.name : `Tribute ${t.slot}`}
                              {assignedElsewhere.has(t.id) ? ' (moves from other team)' : ''}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleAddMemberToCustomTeam(ct.id, pickVal)}
                          disabled={!pickVal}
                          className="px-3 py-1.5 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
                        >
                          Add
                        </button>
                      </div>

                      {activeMembers.length >= 2 && (
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] font-semibold text-[#94A3B8] shrink-0 flex items-center gap-1">
                            <Crown className="w-3 h-3 text-[#D4AF37]" />
                            Leader
                          </label>
                          <select
                            value={
                              ct.leaderId && activeMembers.some((m) => m.id === ct.leaderId)
                                ? ct.leaderId
                                : ''
                            }
                            onChange={(e) => handleSetCustomTeamLeader(ct.id, e.target.value)}
                            className="flex-1 min-w-0 px-2.5 py-1 text-xs bg-[#181F26] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                          >
                            <option value="">Auto (CHA-weighted)</option>
                            {activeMembers.map((m) => (
                              <option key={m.id} value={m.id}>
                                D{m.district} · {m.isEdited && m.name ? m.name : `Tribute ${m.slot}`}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {activeMembers.length === 0 ? (
                        <p className="text-[11px] text-[#64748B]">
                          No members assigned yet.
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {activeMembers.map((m) => {
                            const isSelectedLeader = ct.leaderId === m.id;
                            return (
                              <span
                                key={m.id}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs ${
                                  isSelectedLeader
                                    ? 'bg-[#D4AF37]/15 border border-[#D4AF37]/60 text-[#FDE68A]'
                                    : 'bg-[#181F26] border border-[#2A3441] text-[#E6ECF2]'
                                }`}
                              >
                                {activeMembers.length >= 2 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSetCustomTeamLeader(
                                        ct.id,
                                        isSelectedLeader ? '' : m.id
                                      )
                                    }
                                    title={
                                      isSelectedLeader
                                        ? 'Team leader (click to reset to auto)'
                                        : 'Set as team leader'
                                    }
                                    className={`cursor-pointer ${
                                      isSelectedLeader
                                        ? 'text-[#D4AF37]'
                                        : 'text-[#64748B] hover:text-[#D4AF37]'
                                    }`}
                                  >
                                    <Crown className="w-3 h-3" />
                                  </button>
                                )}
                                <span className="font-mono text-[10px] text-[#94A3B8]">
                                  D{m.district}
                                </span>
                                <span>
                                  {m.isEdited && m.name ? m.name : `Tribute ${m.slot}`}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMemberFromCustomTeam(ct.id, m.id)}
                                  aria-label={`Remove ${m.name || `Tribute ${m.slot}`} from Team ${idx + 1}`}
                                  className="text-[#94A3B8] hover:text-[#FCA5A5] cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Bulk Apply Panel (Roster Tab) */}
      {setupTab === 'roster' && (
      <section
        aria-label="Bulk Apply Options"
        className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden"
      >
        <div
          className={`px-6 py-4 flex flex-wrap items-center justify-between gap-4 ${
            bulkOpen ? 'border-b border-[#2A3441]' : ''
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <SlidersHorizontal className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#F8FAFC]">
                {lockedActiveCount > 0
                  ? 'Apply Stats & Traits to Unlocked Tributes'
                  : 'Apply Stats & Traits to All Tributes'}
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Set shared attribute scores, morality, courage, or pronouns across{' '}
                {lockedActiveCount > 0
                  ? `${totalTributes - lockedActiveCount} unlocked`
                  : `all ${totalTributes}`}{' '}
                active tributes at once.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            {bulkOpen && (
              <label className="inline-flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoNameUnnamed}
                  onChange={(e) => setAutoNameUnnamed(e.target.checked)}
                  className="w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer"
                />
                <span>Auto-name unnamed tributes</span>
              </label>
            )}

            <button
              type="button"
              onClick={() => setBulkOpen((v) => !v)}
              aria-expanded={bulkOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors whitespace-nowrap cursor-pointer"
            >
              {bulkOpen ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  Hide Options
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  Show Options
                </>
              )}
            </button>
          </div>
        </div>

        {bulkOpen && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column: Attribute Scores */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#F8FAFC]">
                      Attribute Scores
                    </h3>
                    <p className="text-xs text-[#94A3B8]">
                      {allowCustomStatTotals
                        ? '0 to 4 each. Custom stat total enabled (0 to 16).'
                        : '0 to 4 each. Total must equal 8 before applying.'}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-mono tabular-nums font-semibold whitespace-nowrap ${
                      isBulkStatsValid ? 'text-[#10B981]' : 'text-[#F59E0B]'
                    }`}
                  >
                    {allowCustomStatTotals ? (
                      <>Total: {bulkStatsTotal} / 16 max</>
                    ) : (
                      <>
                        Total: {bulkStatsTotal} / 8
                        {!isBulkStatsValid &&
                          (8 - bulkStatsTotal > 0
                            ? ` (${8 - bulkStatsTotal} left)`
                            : ` (${bulkStatsTotal - 8} over)`)}
                      </>
                    )}
                  </span>
                </div>

                <div className="divide-y divide-[#2A3441] border-y border-[#2A3441]">
                  {bulkStatRows.map((row) => (
                    <div
                      key={row.key}
                      className="py-2.5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium text-[#F8FAFC]">
                          {row.label}
                        </span>
                        <span className="text-xs font-mono text-[#64748B]">
                          {row.short}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => row.setter(Math.max(0, row.value - 1))}
                          disabled={row.value <= 0}
                          aria-label={`Decrease bulk ${row.label}`}
                          className="w-8 h-8 flex items-center justify-center rounded-md border border-[#2A3441] bg-[#0F1419] text-[#E6ECF2] hover:border-[#D4AF37] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono tabular-nums text-sm font-semibold text-[#F8FAFC]">
                          {row.value}
                        </span>
                        <button
                          type="button"
                          onClick={() => row.setter(Math.min(4, row.value + 1))}
                          disabled={row.value >= 4}
                          aria-label={`Increase bulk ${row.label}`}
                          className="w-8 h-8 flex items-center justify-center rounded-md border border-[#2A3441] bg-[#0F1419] text-[#E6ECF2] hover:border-[#D4AF37] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleApplyStatsOnly}
                    disabled={!isBulkStatsValid || totalTributes - lockedActiveCount === 0}
                    className="px-3.5 py-2 text-xs font-semibold text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37] hover:text-[#D4AF37] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {lockedActiveCount > 0
                      ? `Apply Stats to Unlocked (${totalTributes - lockedActiveCount})`
                      : 'Apply Stats to All'}
                  </button>
                  <button
                    type="button"
                    onClick={handleRollBulkPreset}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#64748B] hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Dices className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Roll Preset
                  </button>
                  <button
                    type="button"
                    onClick={handleRandomizeStatsEach}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#CBD5E1] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#64748B] hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Dices className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Randomize Stats for Each
                  </button>
                </div>
              </div>

              {/* Right Column: Personality Traits & Pronouns */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#F8FAFC]">
                    Personality Traits &amp; Pronouns
                  </h3>
                  <p className="text-xs text-[#94A3B8]">
                    Choose values to apply across all tributes, or leave unchanged.
                  </p>
                </div>

                <div className="space-y-3.5">
                  {/* Morality */}
                  <div>
                    <span className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                      Morality
                    </span>
                    <div
                      role="group"
                      aria-label="Bulk morality"
                      className="grid grid-cols-5 gap-1 p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg"
                    >
                      {(
                        [
                          { id: 'unchanged', label: 'Keep' },
                          { id: 'good', label: 'Good' },
                          { id: 'neutral', label: 'Neutral' },
                          { id: 'evil', label: 'Evil' },
                          { id: 'random', label: 'Random' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setBulkMorality(opt.id)}
                          aria-pressed={bulkMorality === opt.id}
                          className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                            bulkMorality === opt.id
                              ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Courage */}
                  <div>
                    <span className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                      Courage
                    </span>
                    <div
                      role="group"
                      aria-label="Bulk courage"
                      className="grid grid-cols-5 gap-1 p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg"
                    >
                      {(
                        [
                          { id: 'unchanged', label: 'Keep' },
                          { id: 'brave', label: 'Brave' },
                          { id: 'neutral', label: 'Neutral' },
                          { id: 'cowardly', label: 'Cowardly' },
                          { id: 'random', label: 'Random' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setBulkCourage(opt.id)}
                          aria-pressed={bulkCourage === opt.id}
                          className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                            bulkCourage === opt.id
                              ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Pronouns */}
                  <div>
                    <span className="block text-xs font-medium text-[#CBD5E1] mb-1.5">
                      Pronouns
                    </span>
                    <div
                      role="group"
                      aria-label="Bulk pronouns"
                      className="grid grid-cols-5 gap-1 p-1 bg-[#0F1419] border border-[#2A3441] rounded-lg"
                    >
                      {(
                        [
                          { id: 'unchanged', label: 'Keep' },
                          { id: 'he/him', label: 'he/him' },
                          { id: 'she/her', label: 'she/her' },
                          { id: 'they/them', label: 'they/them' },
                          { id: 'random', label: 'Random' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setBulkPronouns(opt.id)}
                          aria-pressed={bulkPronouns === opt.id}
                          className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                            bulkPronouns === opt.id
                              ? 'bg-[#D4AF37] text-[#0F1419] font-semibold'
                              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleApplyTraitsOnly}
                    disabled={!hasTraitSelection || totalTributes - lockedActiveCount === 0}
                    className="px-3.5 py-2 text-xs font-semibold text-[#E6ECF2] bg-[#0F1419] border border-[#2A3441] rounded-lg hover:border-[#D4AF37] hover:text-[#D4AF37] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {lockedActiveCount > 0
                      ? `Apply Traits to Unlocked (${totalTributes - lockedActiveCount})`
                      : 'Apply Traits to All'}
                  </button>
                </div>
              </div>
            </div>

            {/* Footer bar inside Bulk Apply */}
            <div className="pt-4 border-t border-[#2A3441] flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#10B981] min-h-[1rem]">
                {feedbackMsg ?? ''}
              </div>
              <button
                type="button"
                onClick={handleApplyAll}
                disabled={!isBulkStatsValid || totalTributes - lockedActiveCount === 0}
                className="px-5 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {lockedActiveCount > 0
                  ? `Apply Stats & Traits to Unlocked Tributes (${totalTributes - lockedActiveCount})`
                  : `Apply Stats & Traits to All (${totalTributes})`}
              </button>
            </div>
          </div>
        )}
      </section>
      )}

      {/* Game Variables Panel (Rules & Variables Tab — Categorized Collapsible Groups) */}
      {setupTab === 'rules' && (
        <section
          aria-label="Game Variables"
          className="space-y-4"
        >
          {/* Sub-Group 1: Weather, Encounters & Events */}
          <div className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setRulesSectionOpen((s) => ({ ...s, weather: !s.weather }))
              }
              className="w-full px-6 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#1E2631]/40 transition-colors cursor-pointer"
            >
              <div>
                <h2 className="text-sm font-bold text-[#F8FAFC]">
                  Weather, Encounters &amp; Events
                </h2>
                <p className="text-[11px] text-[#94A3B8]">
                  Arena disasters, random &amp; tribute encounters, rain, thunderstorms, weather phenomena, and Blood Moons.
                </p>
              </div>
              {rulesSectionOpen.weather ? (
                <ChevronUp className="w-4 h-4 text-[#94A3B8] shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#94A3B8] shrink-0" />
              )}
            </button>
            {rulesSectionOpen.weather && (
              <div className="px-6 pb-6 pt-3 border-t border-[#2A3441] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {/* 1. Event chance */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Event chance
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Arena disaster or The Feast (default 10%)
                </span>
                <select
                  value={simConfig.eventChance}
                  onChange={(e) => updateConfig('eventChance', Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 2. Random encounter chance */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Random encounter chance
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Springs, berries, tracker jackers, drops (default 10%)
                </span>
                <select
                  value={simConfig.randomEncounterChance}
                  onChange={(e) =>
                    updateConfig('randomEncounterChance', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 3. Tribute encounter chance */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Tribute encounter chance
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Chance to run into another party outside Cornucopia (default 10%)
                </span>
                <select
                  value={simConfig.tributeEncounterChance}
                  onChange={(e) =>
                    updateConfig('tributeEncounterChance', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 4. Odds of rain */}
              <label className={`block space-y-1.5 ${isEnclosedIndoorArena ? 'opacity-55' : ''}`}>
                <span className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                  <span>Odds of rain</span>
                  {isEnclosedIndoorArena && (
                    <span className="text-[10px] font-normal text-[#F59E0B]">
                      (Disabled on indoor arenas)
                    </span>
                  )}
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Rain probability each day and night (default 10%)
                </span>
                <select
                  disabled={isEnclosedIndoorArena}
                  value={simConfig.rainChance}
                  onChange={(e) => updateConfig('rainChance', Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37] disabled:cursor-not-allowed"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 5. Odds of rain storm being a thunderstorm */}
              <label className={`block space-y-1.5 ${isEnclosedIndoorArena ? 'opacity-55' : ''}`}>
                <span className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                  <span>Thunderstorm chance during rain</span>
                  {isEnclosedIndoorArena && (
                    <span className="text-[10px] font-normal text-[#F59E0B]">
                      (Disabled on indoor arenas)
                    </span>
                  )}
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Odds a rain storm is a thunderstorm (default 25%)
                </span>
                <select
                  disabled={isEnclosedIndoorArena}
                  value={simConfig.thunderstormChance}
                  onChange={(e) =>
                    updateConfig('thunderstormChance', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37] disabled:cursor-not-allowed"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 5b. Weather event chance (Fog, Heatwave, Freezing Night) */}
              <label className={`block space-y-1.5 ${isEnclosedIndoorArena ? 'opacity-55' : ''}`}>
                <span className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                  <span>Weather event chance</span>
                  {isEnclosedIndoorArena && (
                    <span className="text-[10px] font-normal text-[#F59E0B]">
                      (Disabled on indoor arenas)
                    </span>
                  )}
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Fog, heatwave, or freezing night odds each phase (default 10%)
                </span>
                <select
                  disabled={isEnclosedIndoorArena}
                  value={simConfig.weatherEventChance ?? 10}
                  onChange={(e) =>
                    updateConfig('weatherEventChance', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37] disabled:cursor-not-allowed"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 5c. Unified Blood Moon Frequency */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#FCA5A5]">
                  Blood Moon frequency (Night only)
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Nightly crimson Blood Moon cadence with dire wolves &amp; doubled betrayal (default: Very Rare 1%; Hyrule uses elevated 24% on default)
                </span>
                <select
                  value={
                    !simConfig.bloodMoonOverride || simConfig.bloodMoonOverride === 'default'
                      ? 'very_rare'
                      : simConfig.bloodMoonOverride
                  }
                  onChange={(e) =>
                    updateConfig(
                      'bloodMoonOverride',
                      e.target.value as 'off' | 'very_rare' | 'rare' | 'frequent' | 'eternal'
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="off">Off (0% — No Blood Moons)</option>
                  <option value="very_rare">Very Rare (1% Nightly — Default)</option>
                  <option value="rare">Rare (4% Nightly)</option>
                  <option value="frequent">Frequent (25% Nightly)</option>
                  <option value="eternal">Eternal Blood Moon (100% Every Night)</option>
                </select>
              </label>

              </div>
            )}
          </div>

          {/* Sub-Group 2: Combat, Loot & Survival */}
          <div className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setRulesSectionOpen((s) => ({ ...s, combat: !s.combat }))
              }
              className="w-full px-6 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#1E2631]/40 transition-colors cursor-pointer"
            >
              <div>
                <h2 className="text-sm font-bold text-[#F8FAFC]">
                  Combat, Loot, Teams &amp; Diplomacy
                </h2>
                <p className="text-[11px] text-[#94A3B8]">
                  Cornucopia weapons &amp; armor, alliances, romance, betrayal, persuasion, sponsors, bounties, and finale pacing.
                </p>
              </div>
              {rulesSectionOpen.combat ? (
                <ChevronUp className="w-4 h-4 text-[#94A3B8] shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#94A3B8] shrink-0" />
              )}
            </button>
            {rulesSectionOpen.combat && (
              <div className="px-6 pb-6 pt-3 border-t border-[#2A3441] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {/* 6. Number of Weapon Spawns */}
              <label className={`block space-y-1.5 ${simConfig.noWeaponsOrArmor ? 'opacity-55' : ''}`}>
                <span className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                  <span>Number of weapon spawns</span>
                  {simConfig.noWeaponsOrArmor && (
                    <span className="text-[10px] font-normal text-[#F59E0B]">
                      (Disabled by Hand-to-Hand Only)
                    </span>
                  )}
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Initial Cornucopia weapons (Auto scales to 2/3 of roster: {Math.round((2 / 3) * totalTributes)})
                </span>
                <select
                  disabled={Boolean(simConfig.noWeaponsOrArmor)}
                  value={simConfig.autoScaleGearSpawns ? 'auto' : String(simConfig.weaponSpawns)}
                  onChange={(e) => {
                    if (e.target.value === 'auto') {
                      onChangeSimConfig({
                        ...simConfig,
                        autoScaleGearSpawns: true,
                        weaponSpawns: getDefaultWeaponSpawns(tributesPerDistrict),
                        armorSpawns: getDefaultArmorSpawns(tributesPerDistrict),
                      });
                    } else {
                      onChangeSimConfig({
                        ...simConfig,
                        autoScaleGearSpawns: false,
                        weaponSpawns: Number(e.target.value),
                      });
                    }
                  }}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37] disabled:cursor-not-allowed"
                >
                  <option value="auto">
                    Auto (scales to roster: {Math.round((2 / 3) * totalTributes)})
                  </option>
                  {COUNT_0_TO_104.map((n) => (
                    <option key={n} value={String(n)}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              {/* 7. Number of Armor Spawns */}
              <label className={`block space-y-1.5 ${simConfig.noWeaponsOrArmor ? 'opacity-55' : ''}`}>
                <span className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                  <span>Number of armor spawns</span>
                  {simConfig.noWeaponsOrArmor && (
                    <span className="text-[10px] font-normal text-[#F59E0B]">
                      (Disabled by Hand-to-Hand Only)
                    </span>
                  )}
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Initial Cornucopia armor (Auto scales to 1/3 of roster: {Math.round((1 / 3) * totalTributes)})
                </span>
                <select
                  disabled={Boolean(simConfig.noWeaponsOrArmor)}
                  value={simConfig.autoScaleGearSpawns ? 'auto' : String(simConfig.armorSpawns)}
                  onChange={(e) => {
                    if (e.target.value === 'auto') {
                      onChangeSimConfig({
                        ...simConfig,
                        autoScaleGearSpawns: true,
                        weaponSpawns: getDefaultWeaponSpawns(tributesPerDistrict),
                        armorSpawns: getDefaultArmorSpawns(tributesPerDistrict),
                      });
                    } else {
                      onChangeSimConfig({
                        ...simConfig,
                        autoScaleGearSpawns: false,
                        armorSpawns: Number(e.target.value),
                      });
                    }
                  }}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37] disabled:cursor-not-allowed"
                >
                  <option value="auto">
                    Auto (scales to roster: {Math.round((1 / 3) * totalTributes)})
                  </option>
                  {COUNT_0_TO_104.map((n) => (
                    <option key={n} value={String(n)}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              {/* 8. Team size cap */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Team size cap
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Max members per team; &gt;6 uses group-of-6 rules (default {getDefaultTeamSizeCap(tributesPerDistrict)})
                </span>
                <select
                  value={simConfig.teamSizeCap}
                  onChange={(e) =>
                    updateConfig('teamSizeCap', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {COUNT_1_TO_104.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              {/* 9. Odds of being on a team multiplier */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Odds of being on a team multiplier
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Scales team formation &amp; recruitment; 0x disables teams (default 1x)
                </span>
                <select
                  value={simConfig.teamOddsMultiplier}
                  onChange={(e) =>
                    updateConfig('teamOddsMultiplier', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {TEAM_ODDS_MULTIPLIERS.map((m) => (
                    <option key={m} value={m}>
                      {formatMultiplierLabel(m, '0x (Teams Off)')}
                    </option>
                  ))}
                </select>
              </label>

              {/* 10. Romance/Seduction rate multiplier */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Romance / Seduction rate multiplier
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Scales seduction chance; 0x turns off romance (default 2x)
                </span>
                <select
                  value={simConfig.romanceRateMultiplier}
                  onChange={(e) =>
                    updateConfig('romanceRateMultiplier', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {RATE_MULTIPLIERS_10.map((m) => (
                    <option key={m} value={m}>
                      {formatMultiplierLabel(m, '0x (Romance Off)')}
                    </option>
                  ))}
                </select>
              </label>

              {/* 11. Horniness */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Horniness
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Nightly odds of sex for romantic couples (default 40%)
                </span>
                <select
                  value={simConfig.horninessChance}
                  onChange={(e) =>
                    updateConfig('horninessChance', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PERCENT_STEP_5.map((pct) => (
                    <option key={pct} value={pct}>
                      {pct}%
                    </option>
                  ))}
                </select>
              </label>

              {/* 12. Betrayal rate multiplier */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Betrayal rate multiplier
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Scales nightly betrayal chance; 0x disables betrayal (default 3x)
                </span>
                <select
                  value={simConfig.betrayalRateMultiplier}
                  onChange={(e) =>
                    updateConfig('betrayalRateMultiplier', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {RATE_MULTIPLIERS_10.map((m) => (
                    <option key={m} value={m}>
                      {formatMultiplierLabel(m, '0x (Betrayal Off)')}
                    </option>
                  ))}
                </select>
              </label>

              {/* 13. Persuasion rate multiplier */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Persuasion rate multiplier
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Scales all persuasion check odds (default 1x)
                </span>
                <select
                  value={simConfig.persuasionRateMultiplier ?? 1}
                  onChange={(e) =>
                    updateConfig('persuasionRateMultiplier', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PERSUASION_RATE_MULTIPLIERS.map((m) => (
                    <option key={m} value={m}>
                      {formatMultiplierLabel(m)}
                    </option>
                  ))}
                </select>
              </label>

              {/* 13. Donation threshold */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Donation threshold
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Sponsor funds needed for a parachute (default{' '}
                  {getDefaultDonationThreshold(
                    tributesPerDistrict,
                    Boolean(simConfig.preGameTrainingEnabled)
                  )}
                  )
                </span>
                <select
                  value={
                    simConfig.donationThreshold === null
                      ? 'off'
                      : String(simConfig.donationThreshold)
                  }
                  onChange={(e) =>
                    updateConfig(
                      'donationThreshold',
                      e.target.value === 'off' ? null : Number(e.target.value)
                    )
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {DONATION_THRESHOLD_VALUES.map((val) => (
                    <option key={val} value={String(val)}>
                      {val}
                    </option>
                  ))}
                  <option value="off">Off (No Donations)</option>
                </select>
              </label>

              {/* 13B. Capitol Bounty odds */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Capitol Bounty odds
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Daily chance the Capitol places a live bounty on a target (default Normal, 2%/day)
                </span>
                <select
                  value={simConfig.capitolBountyOdds ?? 'normal'}
                  onChange={(e) =>
                    updateConfig(
                      'capitolBountyOdds',
                      e.target.value as CapitolBountyOdds
                    )
                  }
                  className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="off">Off (0% — Gamemaker Only)</option>
                  <option value="low">Low (1% / Day)</option>
                  <option value="normal">Normal (2% / Day — Default)</option>
                  <option value="high">High (5% / Day)</option>
                  <option value="frequent">Frequent (10% / Day)</option>
                </select>
              </label>

              {/* 14. Critical injury limit */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Critical injury limit
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Fatal injury cap; higher caps allow extra wounds &amp; insanity (default 3)
                </span>
                <select
                  value={
                    simConfig.criticalInjuryLimit === null
                      ? 'unlimited'
                      : String(simConfig.criticalInjuryLimit)
                  }
                  onChange={(e) =>
                    updateConfig(
                      'criticalInjuryLimit',
                      e.target.value === 'unlimited'
                        ? null
                        : Number(e.target.value)
                    )
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {CRITICAL_INJURY_LIMIT_VALUES.map((val) => (
                    <option key={val} value={String(val)}>
                      {val}
                    </option>
                  ))}
                  <option value="unlimited">Unlimited</option>
                </select>
              </label>

              {/* 15. Final event window */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Final event trigger
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  {simConfig.finalEventTriggerMode && simConfig.finalEventTriggerMode !== 'day'
                    ? `Active Mode: Remaining Tributes (finale triggers on Night 2+ once ≤ ${simConfig.finalEventTriggerMode.replace('tributes_', '')} tributes remain)`
                    : `Active Mode: Night Window (finale rolls during Night ${simConfig.finalEventWindowStart} – Night ${simConfig.finalEventWindowStart + 4}; default Night ${getDefaultFinalEventWindowStart(tributesPerDistrict)} – ${getDefaultFinalEventWindowStart(tributesPerDistrict) + 4})`}
                </span>
                <select
                  value={
                    simConfig.finalEventTriggerMode && simConfig.finalEventTriggerMode !== 'day'
                      ? simConfig.finalEventTriggerMode
                      : `day:${simConfig.finalEventWindowStart}`
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.startsWith('tributes_')) {
                      onChangeSimConfig({
                        ...simConfig,
                        finalEventTriggerMode: val as
                          | 'tributes_6'
                          | 'tributes_5'
                          | 'tributes_4'
                          | 'tributes_3',
                      });
                    } else {
                      const startNum = Number(val.replace('day:', ''));
                      onChangeSimConfig({
                        ...simConfig,
                        finalEventTriggerMode: 'day',
                        finalEventWindowStart: Number.isFinite(startNum) ? startNum : 16,
                      });
                    }
                  }}
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  <optgroup label="By Night Window">
                    {FINAL_EVENT_WINDOW_STARTS.map((start) => (
                      <option key={start} value={`day:${start}`}>
                        Night {start} - Night {start + 4}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="By Remaining Tributes (Night 2+)">
                    <option value="tributes_6">When ≤ 6 Tributes Remain</option>
                    <option value="tributes_5">When ≤ 5 Tributes Remain</option>
                    <option value="tributes_4">When ≤ 4 Tributes Remain</option>
                    <option value="tributes_3">When ≤ 3 Tributes Remain</option>
                  </optgroup>
                </select>
              </label>

              {/* 15b. Predator & wildlife multiplier */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Predator &amp; wildlife multiplier
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Scales dangerous animal encounters; 0x disables wildlife predators (default 1x)
                </span>
                <select
                  value={simConfig.predatorMultiplier ?? 1}
                  onChange={(e) =>
                    updateConfig('predatorMultiplier', Number(e.target.value))
                  }
                  className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  {PREDATOR_MULTIPLIERS.map((m) => (
                    <option key={m} value={m}>
                      {formatMultiplierLabel(m, '0x (No Predators)')}
                    </option>
                  ))}
                </select>
              </label>

              {/* 15c. Biome twist intensity */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Biome twist intensity
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Controls biome-specific secondary hazard effects &amp; crafting twists (default Standard)
                </span>
                <select
                  value={simConfig.biomeTwistIntensity ?? 'standard'}
                  onChange={(e) =>
                    updateConfig(
                      'biomeTwistIntensity',
                      e.target.value as 'off' | 'standard' | 'intense'
                    )
                  }
                  className="w-full px-3 py-2 text-xs font-mono bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="off">Off (Hazard Damage Only)</option>
                  <option value="standard">Standard (Balanced Biome Twists)</option>
                  <option value="intense">Intense (Amplified Biome Twists)</option>
                </select>
              </label>

              {/* 15d. Training score variance */}
              <label className="block space-y-1.5">
                <span className="block text-xs font-semibold text-[#F8FAFC]">
                  Training score variance
                </span>
                <span className="block text-[11px] text-[#94A3B8]">
                  Spread of 0–12 Gamemaker scores during Pre-Game Training (default Standard)
                </span>
                <select
                  value={simConfig.trainingScoreVariance ?? 'standard'}
                  onChange={(e) =>
                    updateConfig(
                      'trainingScoreVariance',
                      e.target.value as 'tight' | 'standard' | 'wild'
                    )
                  }
                  className="w-full px-3 py-2 text-xs font-mono bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="tight">Tight (Predictable, Rare Extremes)</option>
                  <option value="standard">Standard (Balanced 0–12 Bell Curve)</option>
                  <option value="wild">Wild (Frequent 12/12 &amp; 0/12 Upsets)</option>
                </select>
              </label>

              </div>
            )}
          </div>

          {/* Sub-Group 3: Rule Toggles & Special Mechanics */}
          <div className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setRulesSectionOpen((s) => ({ ...s, toggles: !s.toggles }))
              }
              className="w-full px-6 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#1E2631]/40 transition-colors cursor-pointer"
            >
              <div>
                <h2 className="text-sm font-bold text-[#F8FAFC]">
                  Rule Toggles &amp; Special Mechanics
                </h2>
                <p className="text-[11px] text-[#94A3B8]">
                  Toggle survival lethality, injuries, affairs, Nightlock, hatred modifiers, biome gear rules, and rare twists.
                </p>
              </div>
              {rulesSectionOpen.toggles ? (
                <ChevronUp className="w-4 h-4 text-[#94A3B8] shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#94A3B8] shrink-0" />
              )}
            </button>
            {rulesSectionOpen.toggles && (
              <div className="px-6 pb-6 pt-3 border-t border-[#2A3441] grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {/* 15. Unified Affairs & Polycules */}
              <label className="flex flex-col gap-1.5 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] select-none">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Affairs &amp; polycules
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    Control secret cheating affairs, love triangles, and 3+ partner polycules (default: Affairs &amp; Polycules)
                  </div>
                </div>
                <select
                  value={
                    simConfig.affairsAndPolyculesMode ??
                    (simConfig.cheatingEnabled === false ||
                    simConfig.secretAffairsAndPolyculesEnabled === false
                      ? 'off'
                      : 'affairs_and_polycules')
                  }
                  onChange={(e) =>
                    updateConfig(
                      'affairsAndPolyculesMode',
                      e.target.value as 'off' | 'affairs_only' | 'affairs_and_polycules'
                    )
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-[#181F26] border border-[#2A3441] rounded-md text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="off">Off (Monogamous Couples Only)</option>
                  <option value="affairs_only">Affairs Only (No 3+ Polycules)</option>
                  <option value="affairs_and_polycules">Affairs &amp; Polycules (Default)</option>
                </select>
              </label>

              {/* 16. Critical Injury stat decreases */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.criticalInjuryStatDecreases}
                  onChange={(e) =>
                    updateConfig('criticalInjuryStatDecreases', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Critical injury stat decreases
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    Apply stat penalties from wounds, illness, and deprivation (default: On)
                  </div>
                </div>
              </label>

              {/* 17. Death from starvation */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.starvationDeathEnabled}
                  onChange={(e) =>
                    updateConfig('starvationDeathEnabled', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Death from starvation
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    If off, tributes take starvation injuries but cannot die from hunger (default: On)
                  </div>
                </div>
              </label>

              {/* 18. Death from dehydration */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.dehydrationDeathEnabled}
                  onChange={(e) =>
                    updateConfig('dehydrationDeathEnabled', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Death from dehydration
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    If off, tributes take dehydration injuries but cannot die from thirst (default: On)
                  </div>
                </div>
              </label>

              {/* 19. Healing from critical injuries */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.healingCriticalInjuriesEnabled}
                  onChange={(e) =>
                    updateConfig(
                      'healingCriticalInjuriesEnabled',
                      e.target.checked
                    )
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Healing from critical injuries
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    If off, critical injuries never heal and ointment, antibiotics, &amp; antipsychotics are disabled; bandages still prevent infections (default: On)
                  </div>
                </div>
              </label>

              {/* 20. Nightlock for all */}
              <label
                className={`flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] select-none ${
                  isNightlockDisabledArena ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                <input
                  type="checkbox"
                  disabled={isNightlockDisabledArena}
                  checked={simConfig.nightlockForAll}
                  onChange={(e) =>
                    updateConfig('nightlockForAll', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer disabled:cursor-not-allowed shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
                    <span>Nightlock for all</span>
                    {isNightlockDisabledArena && (
                      <span className="text-[10px] font-normal text-[#F59E0B]">
                        (Wilderness biomes only)
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    All tributes start with nightlock berries and always recognize them regardless of INT (default: Off; disabled on non-foraging arenas)
                  </div>
                </div>
              </label>

              {/* 20b. Hand-to-Hand Only (No Weapons or Armor) */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(simConfig.noWeaponsOrArmor)}
                  onChange={(e) =>
                    updateConfig('noWeaponsOrArmor', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Hand-to-Hand Only (No Weapons or Armor)
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    Disables all weapon/armor spawns, scavenging, crafting, and sponsor gear drops—pure unarmed or superpower combat (default: Off; auto-enabled on pure Superpower biomes)
                  </div>
                </div>
              </label>

              {/* 20c. Biome-Specific Weapons Only */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(simConfig.biomeWeaponsOnly)}
                  onChange={(e) =>
                    updateConfig('biomeWeaponsOnly', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Biome-Specific Weapons Only
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    Restricts Cornucopia, scavenging, crafting, and sponsor weapon pools exclusively to the active biome&apos;s signature arsenal (auto-enabled on themed franchise, sci-fi, and Middle-Earth biomes)
                  </div>
                </div>
              </label>

              {/* 21. Unified Hatred mechanics */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.hatredMechanicsEnabled ?? true}
                  onChange={(e) =>
                    updateConfig('hatredMechanicsEnabled', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Hatred mechanics (persuasion &amp; betrayal)
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    Apply persuasion/seduction penalties and boosted betrayal odds for hatred, killing a former ally, or killing a former romantic partner (default: On)
                  </div>
                </div>
              </label>

              {/* 22b. Training Center relationships */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.trainingRelationshipsEnabled ?? true}
                  onChange={(e) =>
                    updateConfig('trainingRelationshipsEnabled', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Training relationships
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    Allow random alliances, rivalries, and romances to spark during Pre-Game Training (default: On)
                  </div>
                </div>
              </label>

              {/* 22c. Capitol interviews */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.trainingInterviewsEnabled ?? true}
                  onChange={(e) =>
                    updateConfig('trainingInterviewsEnabled', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Capitol interviews
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    Run on-stage interview spotlights and popularity swings during Pre-Game Training (default: On)
                  </div>
                </div>
              </label>

              {/* 23. Herpes (always last) */}
              <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simConfig.herpesEnabled}
                  onChange={(e) =>
                    updateConfig('herpesEnabled', e.target.checked)
                  }
                  className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                />
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    Herpes
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    Each tribute has a hidden 16% chance to start with herpes and can transmit it during sex (default: Off)
                  </div>
                </div>
              </label>
              </div>
            )}
          </div>

          {/* Sub-Group 4: Expanded Base-Game Variables (17 Core Mechanics) */}
          <div className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setRulesSectionOpen((s) => ({ ...s, expandedBase: !s.expandedBase }))
              }
              className="w-full px-6 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#1E2631]/40 transition-colors cursor-pointer"
            >
              <div>
                <h2 className="text-sm font-bold text-[#F8FAFC]">
                  Expanded Base-Game Variables
                </h2>
                <p className="text-[11px] text-[#94A3B8]">
                  Fine-tune lethality, mercy, feasts, traps, podium mines, insanity, moral shifts, blood oaths, drama, and district/team win rules.
                </p>
              </div>
              {rulesSectionOpen.expandedBase ? (
                <ChevronUp className="w-4 h-4 text-[#94A3B8] shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#94A3B8] shrink-0" />
              )}
            </button>
            {rulesSectionOpen.expandedBase && (
              <div className="px-6 pb-6 pt-3 border-t border-[#2A3441] space-y-5">
                {/* Dropdown Controls (10) */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  <label className="block space-y-1.5">
                    <span className="block text-xs font-semibold text-[#F8FAFC]">
                      Combat lethality
                    </span>
                    <span className="block text-[11px] text-[#94A3B8]">
                      Controls direct kill vs. injury/retreat rates in clashes (default Normal)
                    </span>
                    <select
                      value={simConfig.combatLethality ?? 'normal'}
                      onChange={(e) =>
                        updateConfig(
                          'combatLethality',
                          e.target.value as 'low' | 'normal' | 'brutal'
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="low">Low (More Wounds &amp; Escapes)</option>
                      <option value="normal">Normal (Balanced Hunger Games)</option>
                      <option value="brutal">Brutal (High Instant-Kill Lethality)</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="block text-xs font-semibold text-[#F8FAFC]">
                      Mercy &amp; spare rate
                    </span>
                    <span className="block text-[11px] text-[#94A3B8]">
                      Odds victors spare defeated foes instead of executing them (default Normal)
                    </span>
                    <select
                      value={simConfig.spareRate ?? 'normal'}
                      onChange={(e) =>
                        updateConfig(
                          'spareRate',
                          e.target.value as 'off' | 'low' | 'normal' | 'high'
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="off">Off (No Mercy — Always Execute)</option>
                      <option value="low">Low (Rare Sparing)</option>
                      <option value="normal">Normal (Default)</option>
                      <option value="high">High (Frequent Sparing &amp; Grudges)</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="block text-xs font-semibold text-[#F8FAFC]">
                      The Feast frequency
                    </span>
                    <span className="block text-[11px] text-[#94A3B8]">
                      Controls Cornucopia Feast arena events (default Normal)
                    </span>
                    <select
                      value={simConfig.feastFrequency ?? 'normal'}
                      onChange={(e) =>
                        updateConfig(
                          'feastFrequency',
                          e.target.value as 'off' | 'normal' | 'frequent'
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="off">Off (No Feasts)</option>
                      <option value="normal">Normal (Standard Event Pool)</option>
                      <option value="frequent">Frequent (Double Feast Weight)</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="block text-xs font-semibold text-[#F8FAFC]">
                      Traps &amp; ambushes
                    </span>
                    <span className="block text-[11px] text-[#94A3B8]">
                      Controls trap placement &amp; snare/mine ambush frequency (default Normal)
                    </span>
                    <select
                      value={simConfig.trapsAndAmbushes ?? 'normal'}
                      onChange={(e) =>
                        updateConfig(
                          'trapsAndAmbushes',
                          e.target.value as 'off' | 'normal' | 'high'
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="off">Off (No Traps or Snares)</option>
                      <option value="normal">Normal (Default)</option>
                      <option value="high">High (Trap-Heavy Arena)</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="block text-xs font-semibold text-[#F8FAFC]">
                      Infection &amp; bleeding severity
                    </span>
                    <span className="block text-[11px] text-[#94A3B8]">
                      Risk of untreated wounds turning septic or bleeding out (default Normal)
                    </span>
                    <select
                      value={simConfig.infectionBleedingSeverity ?? 'normal'}
                      onChange={(e) =>
                        updateConfig(
                          'infectionBleedingSeverity',
                          e.target.value as 'off' | 'mild' | 'normal' | 'lethal'
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="off">Off (No Wound Infections / Bleed-Outs)</option>
                      <option value="mild">Mild (Halved Risk)</option>
                      <option value="normal">Normal (Default)</option>
                      <option value="lethal">Lethal (Double Risk)</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="block text-xs font-semibold text-[#F8FAFC]">
                      Insanity &amp; psychological fracture rate
                    </span>
                    <span className="block text-[11px] text-[#94A3B8]">
                      Odds of tributes snapping into insanity after trauma or kills (default Normal)
                    </span>
                    <select
                      value={simConfig.insanityRate ?? 'normal'}
                      onChange={(e) =>
                        updateConfig(
                          'insanityRate',
                          e.target.value as 'off' | 'low' | 'normal' | 'high'
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="off">Off (No Insanity Breakdowns)</option>
                      <option value="low">Low (Halved Odds)</option>
                      <option value="normal">Normal (Default)</option>
                      <option value="high">High (Doubled Trauma Breakdowns)</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="block text-xs font-semibold text-[#F8FAFC]">
                      Dynamic drama &amp; evolving traits
                    </span>
                    <span className="block text-[11px] text-[#94A3B8]">
                      Controls emergent narrative arcs, rivalries, and earnable traits (default Normal)
                    </span>
                    <select
                      value={simConfig.dynamicDramaRate ?? 'normal'}
                      onChange={(e) =>
                        updateConfig(
                          'dynamicDramaRate',
                          e.target.value as 'off' | 'normal' | 'high'
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="off">Off (Pure Classic Simulation)</option>
                      <option value="normal">Normal (Default)</option>
                      <option value="high">High (Heightened Storyline Arcs)</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="block text-xs font-semibold text-[#F8FAFC]">
                      Vengeance &amp; blood oaths
                    </span>
                    <span className="block text-[11px] text-[#94A3B8]">
                      Frequency of Blood Oaths, Protective Pacts, and Whirlwind Romances (default Normal)
                    </span>
                    <select
                      value={simConfig.vengeanceAndOathsRate ?? 'normal'}
                      onChange={(e) =>
                        updateConfig(
                          'vengeanceAndOathsRate',
                          e.target.value as 'off' | 'normal' | 'high'
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="off">Off (No Blood Oaths / Pacts)</option>
                      <option value="normal">Normal (Default)</option>
                      <option value="high">High (Frequent Sworn Oaths)</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="block text-xs font-semibold text-[#F8FAFC]">
                      Auto-District teams
                    </span>
                    <span className="block text-[11px] text-[#94A3B8]">
                      Automatically pair tributes from the same District on Day 1 (default Off)
                    </span>
                    <select
                      value={simConfig.autoDistrictTeamsMode ?? 'off'}
                      onChange={(e) =>
                        updateConfig(
                          'autoDistrictTeamsMode',
                          e.target.value as 'off' | 'start_paired' | 'permanent'
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="off">Off (Tributes Start Solo)</option>
                      <option value="start_paired">Start Paired (Can Split Later)</option>
                      <option value="permanent">Permanent District Teams (Unbreakable)</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="block text-xs font-semibold text-[#F8FAFC]">
                      Same-District Final Two rule
                    </span>
                    <span className="block text-[11px] text-[#94A3B8]">
                      Controls Capitol dual-victor rule when the last two share a District (default Standard)
                    </span>
                    <select
                      value={simConfig.sameDistrictFinalTwoRule ?? 'standard'}
                      onChange={(e) =>
                        updateConfig(
                          'sameDistrictFinalTwoRule',
                          e.target.value as 'standard' | 'always_honored' | 'never_allowed'
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="standard">Standard (Rule Announcement / Revocation)</option>
                      <option value="always_honored">Always Honored (Guaranteed Dual Victory)</option>
                      <option value="never_allowed">Never Allowed (Strictly 1 Sole Victor)</option>
                    </select>
                  </label>
                </div>

                {/* Toggle Controls (7) */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pt-1">
                  <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={simConfig.podiumMinesEnabled ?? true}
                      onChange={(e) => updateConfig('podiumMinesEnabled', e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-[#F8FAFC]">Podium mines at Bloodbath</div>
                      <div className="text-[11px] text-[#94A3B8]">
                        Allow clumsy tributes to step off launch plates early and detonate mines (default: On)
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={simConfig.treeStandoffsAndRaidsEnabled ?? true}
                      onChange={(e) => updateConfig('treeStandoffsAndRaidsEnabled', e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-[#F8FAFC]">Tree standoffs &amp; camp raids</div>
                      <div className="text-[11px] text-[#94A3B8]">
                        Enable tributes climbing trees to evade pursuers and nighttime stealth camp raids (default: On)
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={simConfig.moralityShiftsEnabled ?? true}
                      onChange={(e) => updateConfig('moralityShiftsEnabled', e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-[#F8FAFC]">Dynamic morality shifts</div>
                      <div className="text-[11px] text-[#94A3B8]">
                        Allow tributes&apos; morality (Good / Neutral / Evil) to drift based on arena deeds (default: On)
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={simConfig.lifeDebtsAndSacrificesEnabled ?? true}
                      onChange={(e) => updateConfig('lifeDebtsAndSacrificesEnabled', e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-[#F8FAFC]">Life debts &amp; heroic sacrifices</div>
                      <div className="text-[11px] text-[#94A3B8]">
                        Allow bonded allies and lovers to dive in front of fatal blows to save one another (default: On)
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={simConfig.teamMutiniesEnabled ?? true}
                      onChange={(e) => updateConfig('teamMutiniesEnabled', e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-[#F8FAFC]">Team mutinies &amp; coups</div>
                      <div className="text-[11px] text-[#94A3B8]">
                        Allow fractured alliances to exile or overthrow unpopular leaders mid-game (default: On)
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-lg bg-[#0F1419] border border-[#2A3441] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(simConfig.allSameTeamAutoWin)}
                      onChange={(e) => updateConfig('allSameTeamAutoWin', e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#2A3441] bg-[#0F1419] accent-[#D4AF37] cursor-pointer shrink-0"
                    />
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-[#FDE68A]">All-Same-Team &amp; Faction Auto-Win</div>
                      <div className="text-[11px] text-[#94A3B8]">
                        If every survivor belongs to the same team or biome faction (X-Men, Jedi/Sith, Halo, Wizard House, Elemental Nation, Lantern Corps, Castle Factions), crown them shared victors immediately (default: Off)
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Sub-Group 5: Cross-Biome Mechanics & Modifiers (Toggleable in ANY Biome) */}
          {(() => {
            const isRandomBiome = simConfig.arenaThemeSelection === 'random';
            const effectiveBiomeId: ArenaThemeId = simConfig.arenaThemeId ?? 'classic';
            const mapLayout = getBiomeMapLayoutMeta(effectiveBiomeId);
            const selectedGimmicks = simConfig.crossBiomeGimmicks ?? [];
            const selectedThreats = simConfig.crossBiomeThreats ?? [];
            const selectedEnvRules = simConfig.crossBiomeEnvRules ?? [];
            const selectedWeaponPools = simConfig.crossBiomeWeaponPools ?? [];
            const activeSkulls = simConfig.haloSkulls ?? [];
            const crossBiomeTotalCount =
              selectedGimmicks.length +
              selectedThreats.length +
              selectedEnvRules.length +
              selectedWeaponPools.length +
              (effectiveBiomeId !== 'halo_ring' ? activeSkulls.length : 0);

            const toggleGimmick = (id: CrossBiomeGimmickId) => {
              const next = selectedGimmicks.includes(id)
                ? selectedGimmicks.filter((x) => x !== id)
                : [...selectedGimmicks, id];
              updateConfig('crossBiomeGimmicks', next);
            };
            const toggleThreat = (id: CrossBiomeThreatId) => {
              const next = selectedThreats.includes(id)
                ? selectedThreats.filter((x) => x !== id)
                : [...selectedThreats, id];
              updateConfig('crossBiomeThreats', next);
            };
            const toggleEnvRule = (id: CrossBiomeEnvRuleId) => {
              const next = selectedEnvRules.includes(id)
                ? selectedEnvRules.filter((x) => x !== id)
                : [...selectedEnvRules, id];
              updateConfig('crossBiomeEnvRules', next);
            };
            const toggleWeaponPool = (id: string) => {
              const next = selectedWeaponPools.includes(id)
                ? selectedWeaponPools.filter((x) => x !== id)
                : [...selectedWeaponPools, id];
              updateConfig('crossBiomeWeaponPools', next);
            };
            const toggleSkull = (id: HaloSkullId) => {
              const next = activeSkulls.includes(id)
                ? activeSkulls.filter((x) => x !== id)
                : [...activeSkulls, id];
              updateConfig('haloSkulls', next);
            };
            const runChaosMixer = () => {
              const pickRandom = <T,>(arr: T[], count: number): T[] => {
                const copy = [...arr];
                for (let i = copy.length - 1; i > 0; i--) {
                  const j = Math.floor(Math.random() * (i + 1));
                  [copy[i], copy[j]] = [copy[j], copy[i]];
                }
                return copy.slice(0, count);
              };
              const compatGimmicks = CROSS_BIOME_GIMMICKS.filter((g) =>
                isRandomBiome ? true : getCrossBiomeCompatibility(effectiveBiomeId, 'gimmick', g.id).compatible
              );
              const compatThreats = CROSS_BIOME_THREATS.filter((t) =>
                isRandomBiome ? true : getCrossBiomeCompatibility(effectiveBiomeId, 'threat', t.id).compatible
              );
              const compatEnv = CROSS_BIOME_ENV_RULES.filter((e) =>
                isRandomBiome ? true : getCrossBiomeCompatibility(effectiveBiomeId, 'env_rule', e.id).compatible
              );
              onChangeSimConfig({
                ...simConfig,
                crossBiomeGimmicks: pickRandom(compatGimmicks, 3).map((g) => g.id),
                crossBiomeGimmickDistribution: 'random_one',
                crossBiomeThreats: pickRandom(compatThreats, 2).map((t) => t.id),
                crossBiomeEnvRules: pickRandom(compatEnv, 1).map((e) => e.id),
                crossBiomeWeaponPools: pickRandom(CROSS_BIOME_WEAPON_POOLS, 1).map((w) => w.id),
              });
            };
            const clearCrossBiome = () => {
              onChangeSimConfig({
                ...simConfig,
                crossBiomeGimmicks: [],
                crossBiomeGimmickDistribution: 'random_one',
                crossBiomePowerBalance: 'balanced',
                crossBiomeGearBalance: 'balanced',
                crossBiomeThreatScaling: 'balanced',
                crossBiomeBossClashFrequency: 'standard',
                crossBiomeThreatTiming: 'day_one',
                crossBiomeThreats: [],
                crossBiomeEnvRules: [],
                crossBiomeWeaponPools: [],
                ...(effectiveBiomeId !== 'halo_ring' ? { haloSkulls: [] } : {}),
              });
            };

            return (
              <div className="bg-[#181F26] border border-[#2A3441] rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setRulesSectionOpen((s) => ({ ...s, crossBiome: !s.crossBiome }))
                  }
                  className="w-full px-6 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#1E2631]/40 transition-colors cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" />
                      <h2 className="text-sm font-bold text-[#F8FAFC]">
                        Cross-Biome Mechanics &amp; Modifiers
                      </h2>
                      {crossBiomeTotalCount > 0 && (
                        <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[10px] font-mono font-bold text-[#FDE68A]">
                          {crossBiomeTotalCount} Active
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-[#0F1419] border border-[#2A3441] text-[10px] font-mono text-[#94A3B8]">
                        {isRandomBiome ? 'Random Biome Map' : mapLayout.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#94A3B8]">
                      Mix starting gimmicks, outbreaks, roaming bosses, environmental rules, armories, and Halo Skulls from any biome into your current arena. Incompatible options are grayed out.
                    </p>
                  </div>
                  {rulesSectionOpen.crossBiome ? (
                    <ChevronUp className="w-4 h-4 text-[#94A3B8] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#94A3B8] shrink-0" />
                  )}
                </button>

                {rulesSectionOpen.crossBiome && (
                  <div className="px-6 pb-6 pt-4 border-t border-[#2A3441] space-y-6">
                    {/* Quick Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2A3441]/60">
                      <p className="text-[11px] text-[#94A3B8]">
                        When 2+ Starting Gimmicks are enabled, tributes randomly receive one (configurable below) and a dedicated <span className="text-[#F8FAFC] font-semibold">Starting Gimmicks &amp; Origins Roster</span> page appears before the Bloodbath.
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={runChaosMixer}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/60 hover:bg-[#D4AF37]/25 text-xs font-semibold text-[#FDE68A] transition-colors cursor-pointer"
                        >
                          <Dices className="w-3.5 h-3.5" />
                          Chaos Mixer
                        </button>
                        {crossBiomeTotalCount > 0 && (
                          <button
                            type="button"
                            onClick={clearCrossBiome}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F1419] border border-[#2A3441] hover:border-[#64748B] text-xs text-[#CBD5E1] transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Clear All
                          </button>
                        )}
                      </div>
                    </div>

                    {/* A. Starting Gimmicks (17) */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                            1. Tribute Starting Gimmicks ({selectedGimmicks.length} selected)
                          </h3>
                          <p className="text-[11px] text-[#94A3B8]">
                            Powers, companions, and class trainings that tributes spawn with at the start of the Games.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {CROSS_BIOME_GIMMICKS.map((g) => {
                          const compat = isRandomBiome
                            ? { compatible: true }
                            : getCrossBiomeCompatibility(effectiveBiomeId, 'gimmick', g.id);
                          const isSelected = compat.compatible && selectedGimmicks.includes(g.id);
                          return (
                            <button
                              key={g.id}
                              type="button"
                              disabled={!compat.compatible}
                              onClick={() => compat.compatible && toggleGimmick(g.id)}
                              title={!compat.compatible ? compat.reason : g.description}
                              className={`text-left p-3 rounded-lg border transition-colors flex flex-col gap-1 ${
                                !compat.compatible
                                  ? 'bg-[#0B0F14] border-[#1E293B] opacity-45 cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-[#1E293B]/90 border-[#D4AF37] cursor-pointer'
                                  : 'bg-[#0F1419] border-[#2A3441] hover:border-[#475569] cursor-pointer'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC] min-w-0">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: g.accentHex }}
                                  />
                                  <span className="truncate">{g.label}</span>
                                </span>
                                {isSelected && (
                                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#D4AF37]/20 text-[#FDE68A] shrink-0">
                                    ON
                                  </span>
                                )}
                              </div>
                              <p className="text-[10.5px] text-[#94A3B8] leading-snug line-clamp-2">
                                {compat.compatible ? g.description : compat.reason}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      {/* Gimmick Distribution & Power Scaling Controls */}
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pt-2">
                        <label className="block space-y-1.5">
                          <span className="block text-xs font-semibold text-[#F8FAFC]">
                            Gimmick distribution mode
                          </span>
                          <span className="block text-[11px] text-[#94A3B8]">
                            Choose whether each tribute draws one random gimmick, mixes with normal tributes, or stacks every enabled gimmick (default Random 1)
                          </span>
                          <select
                            value={simConfig.crossBiomeGimmickDistribution ?? 'random_one'}
                            onChange={(e) =>
                              updateConfig(
                                'crossBiomeGimmickDistribution',
                                e.target.value as 'random_one' | 'include_normals' | 'stack_all'
                              )
                            }
                            className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                          >
                            <option value="random_one">Random 1 Per Tribute (Default)</option>
                            <option value="include_normals">Mix With Normal Tributes</option>
                            <option value="stack_all">Stack All Selected Gimmicks</option>
                          </select>
                        </label>

                        <label className="block space-y-1.5">
                          <span className="block text-xs font-semibold text-[#F8FAFC]">
                            Power &amp; gimmick scaling
                          </span>
                          <span className="block text-[11px] text-[#94A3B8]">
                            Normalize abilities across franchises for fair clashes, or use Canon mode for lore-accurate power gaps (default Balanced)
                          </span>
                          <select
                            value={simConfig.crossBiomePowerBalance ?? 'balanced'}
                            onChange={(e) =>
                              updateConfig(
                                'crossBiomePowerBalance',
                                e.target.value as 'balanced' | 'lore_chaos'
                              )
                            }
                            className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                          >
                            <option value="balanced">Balanced Scaling (Fair Mixed Fights — Default)</option>
                            <option value="lore_chaos">Canon Power Levels (Lore-Accurate Power Gaps)</option>
                          </select>
                        </label>

                        <label className="block space-y-1.5">
                          <span className="block text-xs font-semibold text-[#F8FAFC]">
                            Weapons, vehicles &amp; items scaling
                          </span>
                          <span className="block text-[11px] text-[#94A3B8]">
                            Keep cross-biome gear normalized, or switch to Canon mode where stronger sci-fi/mythic weapons hit harder and spawn more rarely (default Balanced)
                          </span>
                          <select
                            value={simConfig.crossBiomeGearBalance ?? 'balanced'}
                            onChange={(e) =>
                              updateConfig(
                                'crossBiomeGearBalance',
                                e.target.value as 'balanced' | 'canon'
                              )
                            }
                            className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                          >
                            <option value="balanced">Balanced Gear (Cross-Biome Normalized — Default)</option>
                            <option value="canon">Canon Strength &amp; Rarity (Stronger = Rarer)</option>
                          </select>
                        </label>

                        <label className="block space-y-1.5">
                          <span className="block text-xs font-semibold text-[#F8FAFC]">
                            Threats &amp; bosses scaling
                          </span>
                          <span className="block text-[11px] text-[#94A3B8]">
                            Keep roaming bosses arena-fightable for any roster, or use Canon mode where apex threats hit harder and appear more rarely (default Balanced)
                          </span>
                          <select
                            value={simConfig.crossBiomeThreatScaling ?? 'balanced'}
                            onChange={(e) =>
                              updateConfig(
                                'crossBiomeThreatScaling',
                                e.target.value as 'balanced' | 'canon'
                              )
                            }
                            className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                          >
                            <option value="balanced">Balanced Threats (Arena-Fightable — Default)</option>
                            <option value="canon">Canon Threat Strength &amp; Rarity (Stronger = Rarer)</option>
                          </select>
                        </label>

                        <label className="block space-y-1.5">
                          <span className="block text-xs font-semibold text-[#F8FAFC]">
                            Boss &amp; Threat Clash Frequency
                          </span>
                          <span className="block text-[11px] text-[#94A3B8]">
                            Controls how often multiple active roaming bosses and monster threats collide and fight each other instead of hunting tributes (default Standard)
                          </span>
                          <select
                            value={simConfig.crossBiomeBossClashFrequency ?? 'standard'}
                            onChange={(e) =>
                              updateConfig(
                                'crossBiomeBossClashFrequency',
                                e.target.value as 'rare' | 'standard' | 'brawl'
                              )
                            }
                            className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                          >
                            <option value="rare">Rare Clashes (Focus on Tributes)</option>
                            <option value="standard">Standard Boss Clashes (Default)</option>
                            <option value="brawl">Kaiju / Boss Brawl (Frequent Monster Fights)</option>
                          </select>
                        </label>

                        <label className="block space-y-1.5">
                          <span className="block text-xs font-semibold text-[#F8FAFC]">
                            Roaming Threat Arrival Timing
                          </span>
                          <span className="block text-[11px] text-[#94A3B8]">
                            Sets whether injected outbreaks and bosses spawn immediately on Day 1, stagger across Days 1–4, or wait until Day 3+ (default Day 1)
                          </span>
                          <select
                            value={simConfig.crossBiomeThreatTiming ?? 'day_one'}
                            onChange={(e) =>
                              updateConfig(
                                'crossBiomeThreatTiming',
                                e.target.value as 'day_one' | 'gradual' | 'mid_game'
                              )
                            }
                            className="w-full px-3 py-2 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] focus:outline-none focus:border-[#D4AF37]"
                          >
                            <option value="day_one">Day 1 Immediate (Default)</option>
                            <option value="gradual">Gradual Escalation (Staggered Days 1–4)</option>
                            <option value="mid_game">Mid-Game Arrival (Unleashed Day 3+)</option>
                          </select>
                        </label>
                      </div>
                    </div>

                    {/* B. World Threats & Roaming Bosses (16) */}
                    <div className="space-y-3 pt-3 border-t border-[#2A3441]/60">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                          2. World Outbreaks &amp; Roaming Bosses ({selectedThreats.length} selected)
                        </h3>
                        <p className="text-[11px] text-[#94A3B8]">
                          Inject hidden outbreaks (like The Thing layered atop gimmicks) and roaming bosses that patrol locations and clash with each other.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {CROSS_BIOME_THREATS.map((t) => {
                          const compat = isRandomBiome
                            ? { compatible: true }
                            : getCrossBiomeCompatibility(effectiveBiomeId, 'threat', t.id);
                          const isSelected = compat.compatible && selectedThreats.includes(t.id);
                          return (
                            <button
                              key={t.id}
                              type="button"
                              disabled={!compat.compatible}
                              onClick={() => compat.compatible && toggleThreat(t.id)}
                              title={!compat.compatible ? compat.reason : t.description}
                              className={`text-left p-3 rounded-lg border transition-colors flex flex-col gap-1 ${
                                !compat.compatible
                                  ? 'bg-[#0B0F14] border-[#1E293B] opacity-45 cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-[#1E293B]/90 border-[#EF4444]/80 cursor-pointer'
                                  : 'bg-[#0F1419] border-[#2A3441] hover:border-[#475569] cursor-pointer'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC] min-w-0">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: t.accentHex }}
                                  />
                                  <span className="truncate">{t.label}</span>
                                </span>
                                <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441] text-[#94A3B8] shrink-0">
                                  {isSelected ? 'ACTIVE' : t.kind === 'outbreak' ? 'Outbreak' : 'Boss'}
                                </span>
                              </div>
                              <p className="text-[10.5px] text-[#94A3B8] leading-snug line-clamp-2">
                                {compat.compatible ? t.description : compat.reason}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* C. Environmental Rules & Alternate Win Modes (8) */}
                    <div className="space-y-3 pt-3 border-t border-[#2A3441]/60">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                          3. Environmental Rules &amp; Alternate Win Conditions ({selectedEnvRules.length} selected)
                        </h3>
                        <p className="text-[11px] text-[#94A3B8]">
                          Layer biome hazards, potions, traps, or escape/rebel breakout win conditions onto compatible maps.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {CROSS_BIOME_ENV_RULES.map((env) => {
                          const compat = isRandomBiome
                            ? { compatible: true }
                            : getCrossBiomeCompatibility(effectiveBiomeId, 'env_rule', env.id);
                          const isSelected = compat.compatible && selectedEnvRules.includes(env.id);
                          return (
                            <button
                              key={env.id}
                              type="button"
                              disabled={!compat.compatible}
                              onClick={() => compat.compatible && toggleEnvRule(env.id)}
                              title={!compat.compatible ? compat.reason : env.description}
                              className={`text-left p-3 rounded-lg border transition-colors flex flex-col gap-1 ${
                                !compat.compatible
                                  ? 'bg-[#0B0F14] border-[#1E293B] opacity-45 cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-[#1E293B]/90 border-[#38BDF8] cursor-pointer'
                                  : 'bg-[#0F1419] border-[#2A3441] hover:border-[#475569] cursor-pointer'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC] min-w-0">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: env.accentHex }}
                                  />
                                  <span className="truncate">{env.label}</span>
                                </span>
                                {isSelected && (
                                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#38BDF8]/20 text-[#BAE6FD] shrink-0">
                                    ON
                                  </span>
                                )}
                              </div>
                              <p className="text-[10.5px] text-[#94A3B8] leading-snug line-clamp-2">
                                {compat.compatible ? env.description : compat.reason}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Dynamic Biome Modifiers for Any Active Cross-Biome Systems */}
                    <CrossBiomeSystemModifiersPanel
                      activeBiomeId={effectiveBiomeId}
                      isRandomBiome={isRandomBiome}
                      simConfig={simConfig}
                      onChangeSimConfig={onChangeSimConfig}
                    />

                    {/* D. Mixed Weapon Pools & Universal Halo Skulls */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-3 border-t border-[#2A3441]/60">
                      <div className="space-y-2.5">
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                            4. Cross-Biome Armory Pools ({selectedWeaponPools.length} mixed)
                          </h3>
                          <p className="text-[11px] text-[#94A3B8]">
                            Mix iconic weapons from other franchises into Cornucopia spawns and arena caches. Each card lists all included weapons.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          {CROSS_BIOME_WEAPON_POOLS.map((wp) => {
                            const isSelected = selectedWeaponPools.includes(wp.id);
                            const weaponNames = wp.weaponIds
                              .map((wid) => WEAPONS[wid]?.name ?? wid)
                              .join(' · ');
                            return (
                              <button
                                key={wp.id}
                                type="button"
                                onClick={() => toggleWeaponPool(wp.id)}
                                aria-pressed={isSelected}
                                className={`text-left px-3 py-2.5 rounded-lg border transition-colors flex flex-col gap-1 cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#1E293B]/90 border-[#D4AF37]'
                                    : 'bg-[#0F1419] border-[#2A3441] hover:border-[#475569]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 w-full">
                                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC] min-w-0">
                                    <span
                                      className="w-2.5 h-2.5 rounded-full shrink-0"
                                      style={{ backgroundColor: wp.accentHex }}
                                    />
                                    <span className={isSelected ? 'text-[#FDE68A]' : ''}>
                                      {wp.label}
                                    </span>
                                  </span>
                                  <span
                                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                                      isSelected
                                        ? 'bg-[#D4AF37]/20 text-[#FDE68A] font-bold'
                                        : 'bg-[#181F26] text-[#94A3B8] border border-[#2A3441]'
                                    }`}
                                  >
                                    {wp.weaponIds.length} weapons{isSelected ? ' · ON' : ''}
                                  </span>
                                </div>
                                <span className="text-[10.5px] text-[#94A3B8] leading-snug">
                                  {weaponNames}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                              5. Halo Gameplay Skulls — Any Biome ({activeSkulls.length}/{HALO_SKULL_LIST.length})
                            </h3>
                            <p className="text-[11px] text-[#94A3B8]">
                              Activate Halo modifier skulls in any arena. Each skull alters combat, loot, or chaos rules globally.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              updateConfig(
                                'haloSkulls',
                                activeSkulls.length === HALO_SKULL_LIST.length
                                  ? []
                                  : HALO_SKULL_LIST.map((s) => s.id)
                              )
                            }
                            className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#0F1419] border border-[#2A3441] text-[#CBD5E1] hover:border-[#84CC16]/60 transition-colors cursor-pointer shrink-0"
                          >
                            {activeSkulls.length === HALO_SKULL_LIST.length
                              ? 'Clear All'
                              : 'Activate All (LASO)'}
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-1">
                          {HALO_SKULL_LIST.map((skull) => {
                            const isSelected = activeSkulls.includes(skull.id);
                            const toneBadge =
                              skull.tone === 'fun'
                                ? 'text-[#FDE68A]'
                                : skull.tone === 'combat'
                                ? 'text-[#7DD3FC]'
                                : 'text-[#FCA5A5]';
                            return (
                              <button
                                key={skull.id}
                                type="button"
                                onClick={() => toggleSkull(skull.id)}
                                aria-pressed={isSelected}
                                className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                                  isSelected
                                    ? 'bg-[#84CC16]/15 border-[#84CC16]'
                                    : 'bg-[#0F1419] border-[#2A3441] hover:border-[#475569]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <span
                                    className={`text-xs font-bold ${
                                      isSelected ? 'text-[#D9F99D]' : 'text-[#F8FAFC]'
                                    }`}
                                  >
                                    {skull.name}
                                  </span>
                                  <span
                                    className={`text-[9.5px] font-mono font-bold uppercase shrink-0 ${
                                      isSelected ? 'text-[#84CC16]' : 'text-[#64748B]'
                                    }`}
                                  >
                                    {isSelected ? 'ON' : 'OFF'}
                                  </span>
                                </div>
                                <div className={`text-[10px] font-semibold ${toneBadge}`}>
                                  {skull.tagline}
                                </div>
                                <div className="text-[10.5px] text-[#94A3B8] leading-snug">
                                  {skull.description}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </section>
      )}

      {/* Districts Grid (Roster Tab) */}
      {setupTab === 'roster' && (
      <section aria-label="District Tributes" className="space-y-4">
        {/* Quick Search & District 1-13 Jump Strip */}
        <div className="bg-[#181F26] border border-[#2A3441] rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative md:w-72 shrink-0">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={rosterSearch}
              onChange={(e) => setRosterSearch(e.target.value)}
              placeholder="Find tribute or district..."
              className="w-full pl-8 pr-8 py-1.5 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder-[#64748B] focus:outline-none focus:border-[#D4AF37]"
            />
            {rosterSearch && (
              <button
                type="button"
                onClick={() => setRosterSearch('')}
                aria-label="Clear tribute search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0">
            <span className="text-[11px] font-medium text-[#94A3B8] whitespace-nowrap mr-1">
              Jump to:
            </span>
            {districts.map(({ district, slots }) => {
              const complete = slots.every((s) => s.isEdited);
              return (
                <button
                  key={`jump_${district}`}
                  type="button"
                  onClick={() => {
                    if (rosterSearch) setRosterSearch('');
                    setTimeout(() => {
                      document
                        .getElementById(`district-${district}`)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 0);
                  }}
                  className={`px-2 py-1 text-[11px] font-mono tabular-nums rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    complete
                      ? 'bg-[#10B981]/10 border-[#10B981]/35 text-[#34D399] hover:border-[#10B981]'
                      : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#D4AF37]/60'
                  }`}
                >
                  D{district}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {districts
            .filter(({ district, slots }) => {
              const q = rosterSearch.trim().toLowerCase();
              if (!q) return true;
              if (`district ${district}`.includes(q) || `d${district}` === q) return true;
              return slots.some(
                (s) =>
                  s.name.toLowerCase().includes(q) ||
                  s.morality.toLowerCase().includes(q) ||
                  s.courage.toLowerCase().includes(q)
              );
            })
            .map(({ district, slots }) => {
            const readyInDistrict = slots.filter((s) => s.isEdited).length;
            const districtComplete = readyInDistrict === tributesPerDistrict;
            return (
              <div
                key={district}
                id={`district-${district}`}
                className="bg-[#181F26] border border-[#2A3441] rounded-xl p-4 flex flex-col gap-3 scroll-mt-24"
              >
                <div className="flex items-center justify-between pb-2.5 border-b border-[#2A3441]">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#0F1419] border border-[#2A3441] text-[11px] font-mono font-bold text-[#D4AF37]">
                      {district}
                    </span>
                    <h2 className="text-sm font-bold text-[#F8FAFC] tracking-tight">
                      District {district}
                    </h2>
                  </div>
                  <span
                    className={`text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-md border ${
                      districtComplete
                        ? 'bg-[#10B981]/10 border-[#10B981]/40 text-[#34D399]'
                        : 'bg-[#0F1419] border-[#2A3441] text-[#94A3B8]'
                    }`}
                  >
                    {readyInDistrict} / {tributesPerDistrict} Ready
                  </span>
                </div>

                <div className="space-y-2.5">
                  {slots.map((t) => {
                    const isLocked = lockedTributeIds.has(t.id);
                    const nameKey = t.isEdited ? t.name.trim().toLowerCase() : '';
                    const seasonRec = t.isEdited
                      ? getSeasonRecordByName(seasonStats, t.name)
                      : undefined;
                    const hofRec = nameKey ? hallOfFameStore.tributes[nameKey] : undefined;
                    const isInductedLegend = Boolean(hofRec?.inducted);
                    const hasAllBadges = hasAllTributeBadges([
                      ...(seasonRec?.badges ?? []),
                      ...(hofRec?.badges ?? []),
                    ]);
                    const isSavedInHof =
                      Boolean(nameKey) &&
                      hallOfFameStore.savedTributes.some((s) => s.key === nameKey);
                    const isRecognizedTribute =
                      t.isEdited &&
                      Boolean(nameKey) &&
                      (isRecognizedTributeName(t.name, hallOfFameStore) ||
                        Boolean(seasonRec));

                    return (
                      <div
                        key={t.id}
                        className={`rounded-lg border p-3 transition-colors space-y-2.5 ${
                          isLocked
                            ? 'bg-[#D4AF37]/[0.06] border-[#D4AF37]/45'
                            : 'bg-[#0F1419]/75 border-[#2A3441]/90 hover:border-[#3A4758]'
                        }`}
                      >
                        {/* Identity & Stats Row */}
                        <div className="flex items-start gap-2.5">
                          <TributeAvatar
                            src={t.avatarUrl}
                            name={t.isEdited && t.name ? t.name : `Tribute ${t.slot}`}
                            nameColor={t.isEdited ? t.nameColor : undefined}
                            size="sm"
                            showFallback={t.isEdited}
                            className="mt-0.5 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span
                                  className={`text-sm font-semibold text-[#F8FAFC] truncate ${
                                    t.isEdited && t.nameColor ? 'tribute-ink' : ''
                                  }`}
                                  style={
                                    t.isEdited && t.nameColor
                                      ? (getTributeInkStyle(t.nameColor) as React.CSSProperties)
                                      : undefined
                                  }
                                >
                                  {t.isEdited && t.name
                                    ? t.name
                                    : `Unassigned Tribute ${t.slot}`}
                                </span>
                                {t.isEdited && (() => {
                                  const pastWinsCount = Math.max(
                                    t.pastWins ?? 0,
                                    seasonRec?.wins ?? 0,
                                    hofRec?.wins ?? 0
                                  );
                                  const vqWinsCount = Math.max(
                                    t.victorQuellWins ?? 0,
                                    seasonRec?.victorQuellWins ?? 0,
                                    nameKey
                                      ? hallOfFameStore.lifetimeStats.victorQuellChampions?.[nameKey]?.wins ?? 0
                                      : 0
                                  );
                                  return (
                                    <TributeMasteryIcons
                                      isPastVictor={pastWinsCount > 0}
                                      pastWins={pastWinsCount}
                                      isVictorQuellWinner={vqWinsCount > 0}
                                      victorQuellWins={vqWinsCount}
                                      isInductedLegend={isInductedLegend}
                                      hasAllBadges={hasAllBadges}
                                      showWinCount
                                      size="xs"
                                    />
                                  );
                                })()}
                              </div>
                              {isLocked && (
                                <span className="text-[10px] font-semibold text-[#D4AF37] uppercase tracking-wider shrink-0">
                                  Kept
                                </span>
                              )}
                            </div>

                            {t.isEdited ? (
                              <div className="mt-1.5 space-y-1.5">
                                <div className="text-[11px] text-[#94A3B8] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                  <span>{t.pronouns}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="capitalize">{t.morality}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="capitalize">{t.courage}</span>
                                  {seasonRec && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-mono tabular-nums text-[#D4AF37]">
                                        {seasonRec.gamesPlayed}G {seasonRec.wins}W {seasonRec.totalKills}K
                                      </span>
                                    </>
                                  )}
                                </div>
                                <div className="grid grid-cols-4 gap-1">
                                  {(
                                    [
                                      ['STR', t.str],
                                      ['DEX', t.dex],
                                      ['INT', t.int],
                                      ['CHA', t.cha],
                                    ] as const
                                  ).map(([lbl, val]) => (
                                    <div
                                      key={lbl}
                                      className="flex items-center justify-between px-1.5 py-0.5 rounded bg-[#181F26] border border-[#2A3441]/80 text-[10px] font-mono tabular-nums"
                                    >
                                      <span className="text-[#94A3B8]">{lbl}</span>
                                      <span className="font-bold text-[#F8FAFC]">{val}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : (
                              <p className="mt-1 text-xs text-[#64748B]">
                                Click Edit, Randomize, or Load to assign tribute
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Clean Bottom Action Bar */}
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2A3441]/60">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onToggleLockTribute(t.id)}
                              aria-pressed={isLocked}
                              title={
                                isLocked
                                  ? 'Locked (kept when changing other tributes) — click to unlock'
                                  : 'Keep / Lock this tribute when randomizing or swapping others'
                              }
                              className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                                isLocked
                                  ? 'bg-[#D4AF37]/15 border-[#D4AF37]/60 text-[#D4AF37]'
                                  : 'bg-[#181F26] border-[#2A3441] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#64748B]'
                              }`}
                            >
                              {isLocked ? (
                                <Lock className="w-3.5 h-3.5" />
                              ) : (
                                <Unlock className="w-3.5 h-3.5" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onRerollSingleTribute(t.id)}
                              disabled={isLocked}
                              title={
                                isLocked
                                  ? 'Unlock this tribute to reroll'
                                  : 'Randomize only this tribute'
                              }
                              className="p-1.5 rounded-md border border-[#2A3441] bg-[#181F26] text-[#94A3B8] hover:text-[#D4AF37] hover:border-[#D4AF37]/60 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                              <Dices className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setLoadSavedQuery('');
                                setLoadSavedSlotId(t.id);
                              }}
                              title="Load a Saved Tribute from the Hall of Fame into this slot"
                              className="p-1.5 rounded-md border border-[#2A3441] bg-[#181F26] text-[#94A3B8] hover:text-[#D4AF37] hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
                            >
                              <FolderOpen className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleTriggerSingleTributeUpload(t.id)}
                              title="Upload a saved tribute (.json) into this slot"
                              className="p-1.5 rounded-md border border-[#2A3441] bg-[#181F26] text-[#94A3B8] hover:text-[#D4AF37] hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
                            >
                              <Upload className="w-3.5 h-3.5" />
                            </button>

                            {t.isEdited && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = onSaveTributeToHallOfFame(t);
                                    if (res.saved) {
                                      setRosterFileStatus({
                                        type: 'success',
                                        message: res.updated
                                          ? `Updated "${t.name}" in Hall of Fame Saved Tributes.`
                                          : `Saved "${t.name}" to Hall of Fame Saved Tributes.`,
                                      });
                                    } else if (res.error) {
                                      setRosterFileStatus({
                                        type: 'error',
                                        message: res.error,
                                      });
                                    }
                                  }}
                                  title={
                                    isSavedInHof
                                      ? `Update ${t.name}'s saved stats & traits in the Hall of Fame`
                                      : `Save ${t.name} to Hall of Fame Saved Tributes`
                                  }
                                  className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                                    isSavedInHof
                                      ? 'bg-[#D4AF37]/15 border-[#D4AF37]/60 text-[#D4AF37]'
                                      : 'bg-[#181F26] border-[#2A3441] text-[#94A3B8] hover:text-[#D4AF37] hover:border-[#D4AF37]/60'
                                  }`}
                                >
                                  {isSavedInHof ? (
                                    <BookmarkCheck className="w-3.5 h-3.5" />
                                  ) : (
                                    <Bookmark className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                {isRecognizedTribute && (
                                  <button
                                    type="button"
                                    onClick={() => onViewTributeCareerStats(t.name)}
                                    title={`View ${t.name}'s Career Stats`}
                                    className="p-1.5 rounded-md border border-[#2A3441] bg-[#181F26] text-[#2DD4BF] hover:text-[#F8FAFC] hover:border-[#2DD4BF]/70 transition-colors cursor-pointer"
                                  >
                                    <BarChart3 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    downloadSingleTributeFile(
                                      buildTributeExportSourceFromSetup(t),
                                      seasonRec
                                    );
                                    onAchievementsUpdated?.();
                                  }}
                                  title={`Download ${t.name} with all stats & badges`}
                                  className="p-1.5 rounded-md border border-[#2A3441] bg-[#181F26] text-[#94A3B8] hover:text-[#D4AF37] hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onEditTribute(t)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-md hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      )}

      {/* Load Saved Tribute Picker Modal */}
      {loadSavedSlotId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLoadSavedSlotId(null);
          }}
        >
          <div className="bg-[#181F26] border border-[#2A3441] rounded-xl w-full max-w-2xl max-h-[82vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#2A3441] gap-3">
              <div>
                <h3 className="text-base font-bold text-[#F8FAFC]">
                  Load Saved Tribute
                </h3>
                <p className="text-xs text-[#94A3B8]">
                  Choose a tribute from your Hall of Fame Saved Tributes to load into this slot.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLoadSavedSlotId(null)}
                className="text-[#94A3B8] hover:text-[#F8FAFC] p-1.5 rounded-lg hover:bg-[#2A3441]/50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-[#2A3441] bg-[#131920]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={loadSavedQuery}
                  onChange={(e) => setLoadSavedQuery(e.target.value)}
                  placeholder="Search saved tributes..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#0F1419] border border-[#2A3441] rounded-lg text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="overflow-y-auto px-5 py-4 flex-1 space-y-2">
              {hallOfFameStore.savedTributes.length === 0 ? (
                <div className="text-center py-10 text-xs text-[#94A3B8]">
                  No tributes saved to the Hall of Fame yet. Use the bookmark icon on any configured tribute card to save one.
                </div>
              ) : (
                hallOfFameStore.savedTributes
                  .filter((st) =>
                    !loadSavedQuery.trim()
                      ? true
                      : st.name
                          .toLowerCase()
                          .includes(loadSavedQuery.trim().toLowerCase())
                  )
                  .map((st) => {
                    const dup = tributes.find(
                      (other) =>
                        other.id !== loadSavedSlotId &&
                        other.isEdited &&
                        other.name.trim().toLowerCase() === st.key
                    );
                    const hofRec = hallOfFameStore.tributes[st.key];
                    const seasonRec = getSeasonRecordByName(seasonStats, st.name);
                    const hasAll = hasAllTributeBadges([
                      ...(hofRec?.badges ?? []),
                      ...(seasonRec?.badges ?? []),
                    ]);
                    return (
                      <div
                        key={st.key}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#2A3441] bg-[#131920] px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <TributeAvatar
                            src={st.setup.avatarUrl}
                            name={st.name}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-semibold text-[#F8FAFC] truncate">
                                {st.name}
                              </span>
                              <TributeMasteryIcons
                                isPastVictor={
                                  (hofRec?.wins ?? 0) > 0 ||
                                  (seasonStats.tributes[st.key]?.wins ?? 0) > 0
                                }
                                pastWins={Math.max(
                                  hofRec?.wins ?? 0,
                                  seasonStats.tributes[st.key]?.wins ?? 0
                                )}
                                isVictorQuellWinner={
                                  (seasonStats.tributes[st.key]?.victorQuellWins ?? 0) > 0 ||
                                  (hallOfFameStore.lifetimeStats.victorQuellChampions?.[st.key]?.wins ?? 0) > 0
                                }
                                victorQuellWins={Math.max(
                                  seasonStats.tributes[st.key]?.victorQuellWins ?? 0,
                                  hallOfFameStore.lifetimeStats.victorQuellChampions?.[st.key]?.wins ?? 0
                                )}
                                isInductedLegend={Boolean(hofRec?.inducted)}
                                hasAllBadges={hasAll}
                                size="xs"
                              />
                              <span className="text-[11px] text-[#64748B]">
                                {st.setup.pronouns}
                              </span>
                            </div>
                            <div className="text-[11px] font-mono tabular-nums text-[#94A3B8] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                              <span className="whitespace-nowrap">STR {st.setup.str}</span>
                              <span aria-hidden="true">·</span>
                              <span className="whitespace-nowrap">DEX {st.setup.dex}</span>
                              <span aria-hidden="true">·</span>
                              <span className="whitespace-nowrap">INT {st.setup.int}</span>
                              <span aria-hidden="true">·</span>
                              <span className="whitespace-nowrap">CHA {st.setup.cha}</span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize whitespace-nowrap">
                                {st.setup.morality}/{st.setup.courage}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={Boolean(dup)}
                          onClick={() => {
                            const savedTotal =
                              st.setup.str + st.setup.dex + st.setup.int + st.setup.cha;
                            const wasRandomized =
                              !allowCustomStatTotals && savedTotal !== 8;
                            onLoadSavedTributeIntoSlot(loadSavedSlotId, st);
                            setRosterFileStatus({
                              type: 'success',
                              message: `Loaded saved tribute "${st.name}" into slot${
                                wasRandomized
                                  ? ' (stats randomized to fit the 8-point limit)'
                                  : ''
                              }.`,
                            });
                            setLoadSavedSlotId(null);
                          }}
                          title={
                            dup
                              ? `Already in roster (District ${dup.district})`
                              : `Load ${st.name} into this slot`
                          }
                          className="px-3 py-1.5 text-xs font-semibold rounded-md bg-[#D4AF37] text-[#0F1419] hover:bg-[#E2C04F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                        >
                          {dup ? `In D${dup.district}` : 'Load'}
                        </button>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      )}

      <BiomePickerModal
        open={biomePickerOpen}
        onClose={() => setBiomePickerOpen(false)}
        selectedBiomeId={simConfig.arenaThemeId ?? 'classic'}
        isRandomSelected={simConfig.arenaThemeSelection === 'random'}
        favoriteBiomes={favoriteBiomes}
        recentBiomes={recentBiomes}
        onToggleFavorite={handleToggleFavoriteBiome}
        onSelectBiome={handleSelectBiome}
        onSelectRandom={() =>
          onChangeSimConfig({
            ...simConfig,
            arenaThemeSelection: 'random',
          })
        }
      />

      <SavedRosterLibraryModal
        open={savedLibraryOpen}
        onClose={() => setSavedLibraryOpen(false)}
        currentTributes={tributes}
        tributesPerDistrict={tributesPerDistrict}
        includeDistrict13={includeDistrict13}
        allowCustomStatTotals={allowCustomStatTotals}
        preGameRelations={simConfig.preGameRelations ?? []}
        onCountChange={setSavedRosterCount}
        onLoadRoster={(entry: SavedRosterEntry) => {
          onImportRoster(
            entry.tributes,
            entry.tributesPerDistrict,
            entry.includeDistrict13,
            entry.allowCustomStatTotals,
            entry.preGameRelations
          );
          setRosterFileStatus({
            type: 'success',
            message: `Loaded saved roster "${entry.name}" (${entry.tributes.length} tributes).`,
          });
        }}
      />
    </div>
  );
};
