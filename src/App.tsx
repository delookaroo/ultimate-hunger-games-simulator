import { useEffect, useMemo, useState } from 'react';
import { Menu, Palette, Volume2, VolumeX, Wind, X } from 'lucide-react';
import { AchievementsModal } from './components/AchievementsModal';
import { HallOfFameModal } from './components/HallOfFameModal';
import { RulesModal } from './components/RulesModal';
import { ThemeGalleryModal } from './components/ThemeGalleryModal';
import { TributeCareerStatsModal } from './components/TributeCareerStatsModal';
import {
  RosterSetupPage,
  type BulkApplyPayload,
} from './components/RosterSetupPage';
import { ResultsPage } from './components/ResultsPage';
import { SimulationView } from './components/SimulationView';
import {
  SAMPLE_FIRST_NAMES,
  TributeModal,
  createRandomTributeValues,
  enforceStatRuleOnLoad,
  generateBalancedStats,
} from './components/TributeModal';
import {
  GamemakerAction,
  advanceSimulation,
  applyGamemakerAction,
  applyGamemakerTrainingScoreOverride,
  createInitialSimulation,
} from './engine/simulator';
import { soundEngine } from './engine/soundEffects';
import {
  SeasonStatsStore,
  SeasonTributeRecord,
  clearSeasonStats,
  getSeasonRecordByName,
  loadSeasonStats,
  recordCompletedGameToSeason,
  removeSeasonTribute,
  upsertBatchTributeSeasonRecords,
  upsertTributeSeasonRecord,
} from './engine/seasonStats';
import {
  ExportedTributeFile,
  ExportedTributeSeasonStats,
  buildTributeExportSourceFromSeasonRecord,
  downloadSingleTributeFile,
} from './engine/tributeFile';
import {
  USER_ACHIEVEMENT_DEFINITIONS,
  UserAchievementsStore,
  checkAndUnlockNamingAchievements,
  loadUserAchievements,
  recordCompletedGameAchievements,
  resetUserAchievements,
  saveUserAchievements,
  syncBadgeAchievementsFromSeason,
  unlockSpecialThemeIds,
} from './engine/badgesAndAchievements';
import {
  SITE_THEMES,
  ThemeUnlockContext,
  applySiteThemeToDocument,
  getHolidayDefaultSimulationConfig,
  getSiteThemeById,
  isSiteThemeUnlocked,
  loadInitialSiteThemeId,
  saveSiteThemePreference,
} from './engine/siteThemes';
import {
  ensureUniqueRosterColors,
  normalizeTributeColor,
  pickUniqueTributeColor,
} from './engine/tributeColors';
import {
  ExportedTributeHallOfFame,
  HallOfFameRecordSetNote,
  HallOfFameSavedTributeEntry,
  HallOfFameStore,
  HallOfFameVictorEntry,
  clearHallOfFame,
  getHeldRecordsForTribute,
  loadHallOfFame,
  mergeImportedTributesIntoHallOfFame,
  recordCompletedGameToHallOfFame,
  removeSavedGameFromHallOfFame,
  removeSavedTributeFromHallOfFame,
  saveGameToHallOfFame,
  saveTributeToHallOfFame,
  updateSavedTributeInHallOfFame,
} from './engine/hallOfFame';
import {
  ArenaThemeId,
  Courage,
  EngineState,
  Morality,
  PreGameRelation,
  Pronouns,
  SimulationConfig,
  SimulationPage,
  TributeSetup,
  TributesPerDistrict,
  getDefaultArmorSpawns,
  getDefaultDonationThreshold,
  getDefaultFinalEventWindowStart,
  getDefaultSimulationConfig,
  getDefaultTeamSizeCap,
  getDefaultWeaponSpawns,
} from './engine/types';

function collectCompletedBiomes(
  achStore: UserAchievementsStore,
  hofStore: HallOfFameStore
): ArenaThemeId[] {
  const biomeSet = new Set<ArenaThemeId>(achStore.completedBiomes ?? []);
  const breakdown = hofStore.lifetimeStats?.biomeBreakdown;
  if (breakdown) {
    for (const [biomeId, stat] of Object.entries(breakdown)) {
      if (stat && stat.games > 0) {
        biomeSet.add(biomeId as ArenaThemeId);
      }
    }
  }
  for (const pv of hofStore.pastVictors ?? []) {
    if (pv.arenaThemeId) biomeSet.add(pv.arenaThemeId);
  }
  for (const sg of hofStore.savedGames ?? []) {
    if (sg.arenaThemeId) biomeSet.add(sg.arenaThemeId);
  }
  return Array.from(biomeSet);
}

function createBlankRoster(): TributeSetup[] {
  const list: TributeSetup[] = [];
  for (let d = 1; d <= 13; d++) {
    for (const slot of [1, 2, 3, 4, 5, 6, 7, 8] as const) {
      list.push({
        id: `d${d}_s${slot}`,
        district: d,
        slot,
        name: '',
        pronouns: 'they/them',
        str: 2,
        dex: 2,
        int: 2,
        cha: 2,
        morality: 'neutral',
        courage: 'neutral',
        isEdited: false,
      });
    }
  }
  return list;
}

export default function App() {
  const [tributesPerDistrict, setTributesPerDistrict] =
    useState<TributesPerDistrict>(2);
  const [includeDistrict13, setIncludeDistrict13] = useState(false);
  const [allSlots, setAllSlots] = useState<TributeSetup[]>(() =>
    createBlankRoster()
  );
  const [editingTribute, setEditingTribute] = useState<TributeSetup | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [hallOfFameOpen, setHallOfFameOpen] = useState(false);
  const [allowCustomStatTotals, setAllowCustomStatTotals] = useState(false);
  const [editVariablesOpen, setEditVariablesOpen] = useState(false);
  const [simConfig, setSimConfig] = useState<SimulationConfig>(
    () => getHolidayDefaultSimulationConfig(2).config
  );

  // Simulation state & page history
  const [mode, setMode] = useState<'setup' | 'simulating'>('setup');
  const [engineState, setEngineState] = useState<EngineState | null>(null);
  const [pages, setPages] = useState<SimulationPage[]>([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [hideRoutineSustenance, setHideRoutineSustenance] = useState(false);
  const [keyMomentsOnly, setKeyMomentsOnly] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => soundEngine.isEnabled());
  const [ambientEnabled, setAmbientEnabled] = useState(() =>
    soundEngine.isAmbientEnabled()
  );
  const [gameSessionId, setGameSessionId] = useState<string>('');
  const [seasonStats, setSeasonStats] = useState<SeasonStatsStore>(() =>
    loadSeasonStats()
  );
  const [achievementsStore, setAchievementsStore] = useState<UserAchievementsStore>(() =>
    loadUserAchievements()
  );
  const [hallOfFameStore, setHallOfFameStore] = useState<HallOfFameStore>(() =>
    loadHallOfFame()
  );
  const [lastGameUnlockedAchievementIds, setLastGameUnlockedAchievementIds] = useState<string[]>([]);
  const [lastGameNewlySetRecords, setLastGameNewlySetRecords] = useState<HallOfFameRecordSetNote[]>([]);
  const [lastStartingRoster, setLastStartingRoster] = useState<TributeSetup[]>([]);
  const [saveGameError, setSaveGameError] = useState<string | null>(null);
  const [archivedResultsView, setArchivedResultsView] = useState<HallOfFameVictorEntry | null>(null);
  const [careerStatsTributeName, setCareerStatsTributeName] = useState<string | null>(null);
  const [themeGalleryOpen, setThemeGalleryOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lockedTributeIds, setLockedTributeIds] = useState<Set<string>>(
    () => new Set()
  );

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);
  const [externalRosterStatus, setExternalRosterStatus] = useState<{
    type: 'success' | 'error';
    message: string;
    nonce: number;
  } | null>(null);

  const unlockedAchievementCount = useMemo(
    () =>
      USER_ACHIEVEMENT_DEFINITIONS.filter((d) => Boolean(achievementsStore.unlocked[d.id])).length,
    [achievementsStore]
  );

  const completedBiomes = useMemo(
    () => collectCompletedBiomes(achievementsStore, hallOfFameStore),
    [achievementsStore, hallOfFameStore]
  );

  // If Hall of Fame records completed biomes that achievementsStore missed (e.g. from a
  // prior localStorage quota overflow), backfill them into achievementsStore permanently.
  useEffect(() => {
    const existingSet = new Set(achievementsStore.completedBiomes ?? []);
    const missing = completedBiomes.filter((b) => !existingSet.has(b));
    if (missing.length === 0) return;
    const nextStore: UserAchievementsStore = {
      ...achievementsStore,
      completedBiomes: Array.from(new Set([...(achievementsStore.completedBiomes ?? []), ...missing])),
    };
    saveUserAchievements(nextStore);
    setAchievementsStore(nextStore);
  }, [achievementsStore, completedBiomes]);

  const unlockedThemeIds = useMemo(
    () => achievementsStore.unlockedThemeIds ?? [],
    [achievementsStore.unlockedThemeIds]
  );

  const themeUnlockContext = useMemo<ThemeUnlockContext>(
    () => ({
      gamesCompleted: Math.max(
        achievementsStore.gamesCompleted,
        hallOfFameStore.gamesRecorded
      ),
      seenFinalEventsCount: achievementsStore.seenFinalEvents.length,
      seenEndingTypes: achievementsStore.seenEndingTypes ?? [],
      savedHallOfFameGamesCount: hallOfFameStore.savedGames.length,
      hasPacifistAchievement: Boolean(achievementsStore.unlocked['pacifist_victor']),
    }),
    [achievementsStore, hallOfFameStore.savedGames.length, hallOfFameStore.gamesRecorded]
  );

  const [activeSiteThemeId, setActiveSiteThemeId] = useState<string>(() => {
    const initialAch = loadUserAchievements();
    const initialHof = loadHallOfFame();
    const initialCompletedBiomes = collectCompletedBiomes(initialAch, initialHof);
    const initialUnlocked = USER_ACHIEVEMENT_DEFINITIONS.filter((d) =>
      Boolean(initialAch.unlocked[d.id])
    ).length;
    return loadInitialSiteThemeId(
      initialUnlocked,
      new Date(),
      initialCompletedBiomes,
      initialAch.unlockedThemeIds ?? [],
      {
        gamesCompleted: Math.max(initialAch.gamesCompleted, initialHof.gamesRecorded),
        seenFinalEventsCount: initialAch.seenFinalEvents.length,
        seenEndingTypes: initialAch.seenEndingTypes ?? [],
        savedHallOfFameGamesCount: initialHof.savedGames.length,
        hasPacifistAchievement: Boolean(initialAch.unlocked['pacifist_victor']),
      }
    );
  });

  useEffect(() => {
    const theme = getSiteThemeById(activeSiteThemeId);
    if (
      !isSiteThemeUnlocked(
        theme,
        unlockedAchievementCount,
        completedBiomes,
        unlockedThemeIds,
        themeUnlockContext
      )
    ) {
      const fallback = getSiteThemeById('hunger_games');
      setActiveSiteThemeId(fallback.id);
      applySiteThemeToDocument(fallback);
      return;
    }
    applySiteThemeToDocument(theme);
  }, [
    activeSiteThemeId,
    unlockedAchievementCount,
    completedBiomes,
    unlockedThemeIds,
    themeUnlockContext,
  ]);

  const handleSelectSiteTheme = (themeId: string) => {
    const theme = getSiteThemeById(themeId);
    if (
      !isSiteThemeUnlocked(
        theme,
        unlockedAchievementCount,
        completedBiomes,
        unlockedThemeIds,
        themeUnlockContext
      )
    ) {
      return;
    }
    setActiveSiteThemeId(theme.id);
    saveSiteThemePreference(theme.id);
  };

  const refreshAchievements = () => {
    setAchievementsStore(loadUserAchievements());
  };

  const districtCount = includeDistrict13 ? 13 : 12;
  const roster = allSlots.filter(
    (t) => t.district <= districtCount && t.slot <= tributesPerDistrict
  );
  const editedRosterNames = roster
    .filter((t) => t.isEdited && t.name.trim().length > 0)
    .map((t) => t.name.trim().toLowerCase());
  const hasDuplicateNames =
    new Set(editedRosterNames).size !== editedRosterNames.length;
  const hasCustomTeamConflicts = (() => {
    if (!simConfig.customStartingTeamsEnabled || !simConfig.preGameRelationshipsEnabled) {
      return false;
    }
    const activeIds = new Set(roster.map((t) => t.id));
    const teams = simConfig.customStartingTeams ?? [];
    const teamOf = (id: string) => teams.find((ct) => ct.memberIds.includes(id))?.id ?? null;
    for (const rel of simConfig.preGameRelations ?? []) {
      if (rel.type !== 'ally' && rel.type !== 'couple') continue;
      if (!activeIds.has(rel.tributeAId) || !activeIds.has(rel.tributeBId)) continue;
      const tA = teamOf(rel.tributeAId);
      const tB = teamOf(rel.tributeBId);
      if (!tA || !tB || tA !== tB) return true;
    }
    return false;
  })();
  const isTributePastVictor = (t: TributeSetup): boolean => {
    if (!t.isEdited || !t.name.trim()) return false;
    const key = t.name.trim().toLowerCase();
    if ((t.pastWins ?? 0) > 0) return true;
    if ((seasonStats.tributes[key]?.wins ?? 0) > 0) return true;
    if ((hallOfFameStore.tributes[key]?.wins ?? 0) > 0) return true;
    return hallOfFameStore.pastVictors.some((pv) =>
      pv.victors.some((v) => v.name.trim().toLowerCase() === key)
    );
  };
  const allRosterArePastVictors =
    roster.length > 0 && roster.every((t) => isTributePastVictor(t));
  const victorQuellBlocked =
    Boolean(simConfig.victorQuellEnabled) && !allRosterArePastVictors;
  const allReady =
    roster.every((t) => t.isEdited) &&
    !hasDuplicateNames &&
    !hasCustomTeamConflicts &&
    !victorQuellBlocked;

  const handleChangeTributesPerDistrict = (nextCount: TributesPerDistrict) => {
    const prevDefWeapons = getDefaultWeaponSpawns(tributesPerDistrict);
    const prevDefArmors = getDefaultArmorSpawns(tributesPerDistrict);
    const prevDefTeamCap = getDefaultTeamSizeCap(tributesPerDistrict);
    const prevDefFinalStart = getDefaultFinalEventWindowStart(tributesPerDistrict);
    setSimConfig((prev) => {
      const trainingOn = Boolean(prev.preGameTrainingEnabled);
      const prevDefDonation = getDefaultDonationThreshold(
        tributesPerDistrict,
        trainingOn
      );
      return {
        ...prev,
        weaponSpawns:
          prev.weaponSpawns === prevDefWeapons
            ? getDefaultWeaponSpawns(nextCount)
            : prev.weaponSpawns,
        armorSpawns:
          prev.armorSpawns === prevDefArmors
            ? getDefaultArmorSpawns(nextCount)
            : prev.armorSpawns,
        teamSizeCap:
          prev.teamSizeCap === prevDefTeamCap
            ? getDefaultTeamSizeCap(nextCount)
            : prev.teamSizeCap,
        finalEventWindowStart:
          prev.finalEventWindowStart === prevDefFinalStart
            ? getDefaultFinalEventWindowStart(nextCount)
            : prev.finalEventWindowStart,
        donationThreshold:
          prev.donationThreshold === prevDefDonation
            ? getDefaultDonationThreshold(nextCount, trainingOn)
            : prev.donationThreshold,
      };
    });
    setTributesPerDistrict(nextCount);
  };

  const handleResetSimConfig = () => {
    setSimConfig(getHolidayDefaultSimulationConfig(tributesPerDistrict).config);
  };

  const handleToggleLockTribute = (id: string) => {
    setLockedTributeIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleUnlockAllTributes = () => {
    setLockedTributeIds(new Set());
  };

  const handleSaveTribute = (
    updated: TributeSetup,
    importedSeasonStats?: ExportedTributeSeasonStats,
    importedHallOfFame?: ExportedTributeHallOfFame
  ) => {
    setAllSlots((prev) => {
      const otherUsedColors = new Set(
        prev
          .filter(
            (t) =>
              t.id !== updated.id &&
              t.district <= districtCount &&
              t.slot <= tributesPerDistrict &&
              t.nameColor
          )
          .map((t) => normalizeTributeColor(t.nameColor))
          .filter((c): c is string => Boolean(c))
      );
      const desiredColor = normalizeTributeColor(updated.nameColor);
      const finalColor =
        desiredColor && !otherUsedColors.has(desiredColor)
          ? desiredColor
          : pickUniqueTributeColor(otherUsedColors);
      return prev.map((t) =>
        t.id === updated.id ? { ...updated, nameColor: finalColor } : t
      );
    });
    const namingAch = checkAndUnlockNamingAchievements([updated.name]);
    if (namingAch.newlyUnlocked.length > 0) {
      setAchievementsStore(namingAch.store);
    }
    if (importedSeasonStats && importedSeasonStats.gamesPlayed > 0) {
      const seasonRec: SeasonTributeRecord = {
        key: updated.name.trim().toLowerCase(),
        name: updated.name.trim(),
        lastDistrict: updated.district,
        avatarUrl: updated.avatarUrl,
        nameColor: updated.nameColor,
        pronouns: updated.pronouns,
        str: updated.str,
        dex: updated.dex,
        int: updated.int,
        cha: updated.cha,
        morality: updated.morality,
        courage: updated.courage,
        ...importedSeasonStats,
      };
      const nextSeason = upsertTributeSeasonRecord(seasonRec);
      setSeasonStats(nextSeason);
      setAchievementsStore(syncBadgeAchievementsFromSeason(nextSeason).store);
      setHallOfFameStore(
        mergeImportedTributesIntoHallOfFame([
          { seasonRecord: seasonRec, hallOfFame: importedHallOfFame },
        ])
      );
    }
    setEditingTribute(null);
  };

  const handleUploadSingleTributeToSlot = (
    slotId: string,
    parsed: ExportedTributeFile,
    includeSeasonStats = true
  ) => {
    const targetSlot = allSlots.find((s) => s.id === slotId);
    if (!targetSlot) return;
    const tb = parsed.tribute;
    const enforcedStats = enforceStatRuleOnLoad(tb, allowCustomStatTotals);
    const usedOtherColors = new Set(
      allSlots
        .filter(
          (t) =>
            t.id !== slotId &&
            t.district <= districtCount &&
            t.slot <= tributesPerDistrict &&
            t.nameColor
        )
        .map((t) => normalizeTributeColor(t.nameColor))
        .filter((c): c is string => Boolean(c))
    );
    const parsedColor = normalizeTributeColor(tb.nameColor);
    const finalColor =
      parsedColor && !usedOtherColors.has(parsedColor)
        ? parsedColor
        : pickUniqueTributeColor(usedOtherColors);
    const matchedSeason = getSeasonRecordByName(seasonStats, tb.name);
    const uploadedWins =
      includeSeasonStats && parsed.seasonStats
        ? parsed.seasonStats.wins
        : matchedSeason?.wins ?? 0;
    const updated: TributeSetup = {
      ...targetSlot,
      name: tb.name,
      pronouns: tb.pronouns,
      str: enforcedStats.str,
      dex: enforcedStats.dex,
      int: enforcedStats.int,
      cha: enforcedStats.cha,
      morality: tb.morality,
      courage: tb.courage,
      avatarUrl: tb.avatarUrl,
      nameColor: finalColor,
      pastWins: uploadedWins > 0 ? uploadedWins : undefined,
      victorQuellWins:
        uploadedWins > 0 ? matchedSeason?.victorQuellWins : undefined,
      pastWinningBiomes:
        uploadedWins > 0 ? matchedSeason?.winningBiomes : undefined,
      isEdited: true,
    };
    setAllSlots((prev) => prev.map((t) => (t.id === slotId ? updated : t)));
    const namingAch = checkAndUnlockNamingAchievements([updated.name]);
    if (namingAch.newlyUnlocked.length > 0) {
      setAchievementsStore(namingAch.store);
    }
    if (
      includeSeasonStats &&
      parsed.seasonStats &&
      parsed.seasonStats.gamesPlayed > 0
    ) {
      const seasonRec: SeasonTributeRecord = {
        key: updated.name.trim().toLowerCase(),
        name: updated.name.trim(),
        lastDistrict: updated.district,
        avatarUrl: updated.avatarUrl,
        nameColor: updated.nameColor,
        pronouns: updated.pronouns,
        str: updated.str,
        dex: updated.dex,
        int: updated.int,
        cha: updated.cha,
        morality: updated.morality,
        courage: updated.courage,
        ...parsed.seasonStats,
      };
      const nextSeason = upsertTributeSeasonRecord(seasonRec);
      setSeasonStats(nextSeason);
      setAchievementsStore(syncBadgeAchievementsFromSeason(nextSeason).store);
      setHallOfFameStore(
        mergeImportedTributesIntoHallOfFame([
          { seasonRecord: seasonRec, hallOfFame: parsed.hallOfFame },
        ])
      );
    }
  };

  const handleRerollSingleTribute = (slotId: string) => {
    if (lockedTributeIds.has(slotId)) return;
    setAllSlots((prev) => {
      const usedNames = new Set(
        prev
          .filter(
            (t) =>
              t.id !== slotId &&
              t.district <= districtCount &&
              t.slot <= tributesPerDistrict &&
              t.isEdited &&
              t.name.trim().length > 0
          )
          .map((t) => t.name.trim().toLowerCase())
      );
      const usedColors = new Set(
        prev
          .filter(
            (t) =>
              t.id !== slotId &&
              t.district <= districtCount &&
              t.slot <= tributesPerDistrict &&
              t.nameColor
          )
          .map((t) => normalizeTributeColor(t.nameColor))
          .filter((c): c is string => Boolean(c))
      );
      return prev.map((t) => {
        if (t.id !== slotId) return t;
        const fresh = createRandomTributeValues(
          { ...t, avatarUrl: undefined },
          usedNames,
          allowCustomStatTotals,
          usedColors
        );
        return fresh;
      });
    });
  };

  const handleLockAllTributes = () => {
    setLockedTributeIds(new Set(roster.map((t) => t.id)));
  };

  const handleClearTribute = (slotId: string) => {
    const blankSlot = createBlankRoster().find((b) => b.id === slotId);
    if (!blankSlot) return;
    setAllSlots((prev) =>
      prev.map((t) => (t.id === slotId ? { ...blankSlot } : t))
    );
    setLockedTributeIds((prev) => {
      if (!prev.has(slotId)) return prev;
      const next = new Set(prev);
      next.delete(slotId);
      return next;
    });
    setEditingTribute(null);
  };

  const handleAutoFillRemaining = () => {
    setAllSlots((prev) => {
      const usedNames = new Set(
        prev
          .filter(
            (t) =>
              t.district <= districtCount &&
              t.slot <= tributesPerDistrict &&
              t.isEdited &&
              t.name.trim().length > 0
          )
          .map((t) => t.name.trim().toLowerCase())
      );
      const usedColors = new Set(
        prev
          .filter(
            (t) =>
              t.district <= districtCount &&
              t.slot <= tributesPerDistrict &&
              t.isEdited &&
              t.nameColor
          )
          .map((t) => normalizeTributeColor(t.nameColor))
          .filter((c): c is string => Boolean(c))
      );
      return prev.map((t) => {
        if (
          t.district > districtCount ||
          t.slot > tributesPerDistrict ||
          t.isEdited ||
          lockedTributeIds.has(t.id)
        ) {
          return t;
        }
        const filled = createRandomTributeValues(
          t,
          usedNames,
          allowCustomStatTotals,
          usedColors
        );
        usedNames.add(filled.name.trim().toLowerCase());
        if (filled.nameColor) usedColors.add(filled.nameColor);
        return filled;
      });
    });
  };

  const handleRandomizeAll = () => {
    setAllSlots((prev) => {
      const usedNames = new Set<string>();
      const usedColors = new Set<string>();
      for (const t of prev) {
        const isInactiveSlot =
          t.district > districtCount || t.slot > tributesPerDistrict;
        if (
          (lockedTributeIds.has(t.id) || isInactiveSlot) &&
          t.name.trim().length > 0
        ) {
          usedNames.add(t.name.trim().toLowerCase());
        }
        if (lockedTributeIds.has(t.id) && !isInactiveSlot && t.nameColor) {
          const norm = normalizeTributeColor(t.nameColor);
          if (norm) usedColors.add(norm);
        }
      }
      return prev.map((t) => {
        if (
          t.district > districtCount ||
          t.slot > tributesPerDistrict ||
          lockedTributeIds.has(t.id)
        ) {
          return t;
        }
        const filled = createRandomTributeValues(
          { ...t, avatarUrl: undefined },
          usedNames,
          allowCustomStatTotals,
          usedColors
        );
        usedNames.add(filled.name.trim().toLowerCase());
        if (filled.nameColor) usedColors.add(filled.nameColor);
        return filled;
      });
    });
  };

  const handleResetAll = () => {
    const activeHasLocked = roster.some((t) => lockedTributeIds.has(t.id));
    if (activeHasLocked) {
      const blankById = new Map(createBlankRoster().map((b) => [b.id, b]));
      setAllSlots((prev) =>
        prev.map((t) => {
          if (
            t.district > districtCount ||
            t.slot > tributesPerDistrict ||
            lockedTributeIds.has(t.id)
          ) {
            return t;
          }
          return blankById.get(t.id) ?? t;
        })
      );
    } else {
      setAllSlots(createBlankRoster());
      setLockedTributeIds(new Set());
    }
  };

  const handleImportRoster = (
    importedTributes: TributeSetup[],
    nextPerDistrict: TributesPerDistrict,
    nextIncludeDistrict13: boolean,
    hasCustomTotals: boolean,
    importedRelations?: PreGameRelation[],
    importedSeasonRecords?: SeasonTributeRecord[],
    importedHallOfFameByLowerName?: Record<string, ExportedTributeHallOfFame>
  ) => {
    const normalizedImported = ensureUniqueRosterColors(
      importedTributes.map((t) => {
        if (!t.isEdited) return t;
        const enforced = enforceStatRuleOnLoad(t, allowCustomStatTotals);
        if (!enforced.wasRandomized) return t;
        return {
          ...t,
          str: enforced.str,
          dex: enforced.dex,
          int: enforced.int,
          cha: enforced.cha,
        };
      })
    );
    const byId = new Map(normalizedImported.map((t) => [t.id, t]));
    setAllSlots(
      createBlankRoster().map((blank) => byId.get(blank.id) ?? blank)
    );
    setLockedTributeIds(new Set());
    setIncludeDistrict13(nextIncludeDistrict13);
    if (nextPerDistrict !== tributesPerDistrict) {
      handleChangeTributesPerDistrict(nextPerDistrict);
    }
    void hasCustomTotals;
    const namingAch = checkAndUnlockNamingAchievements(importedTributes.map((t) => t.name));
    if (namingAch.newlyUnlocked.length > 0) {
      setAchievementsStore(namingAch.store);
    }
    if (importedSeasonRecords && importedSeasonRecords.length > 0) {
      const nextSeason = upsertBatchTributeSeasonRecords(importedSeasonRecords);
      setSeasonStats(nextSeason);
      setAchievementsStore(syncBadgeAchievementsFromSeason(nextSeason).store);
      setHallOfFameStore(
        mergeImportedTributesIntoHallOfFame(
          importedSeasonRecords.map((rec) => ({
            seasonRecord: rec,
            hallOfFame: importedHallOfFameByLowerName?.[rec.key],
          }))
        )
      );
    }
    setSimConfig((prev) => ({
      ...prev,
      preGameRelationshipsEnabled: Boolean(
        importedRelations && importedRelations.length > 0
      ),
      preGameRelations: importedRelations ?? [],
    }));
  };

  const handleBulkApply = (payload: BulkApplyPayload) => {
    setAllSlots((prev) => {
      const usedNamesLower = new Set(
        prev
          .filter((t) => t.name.trim().length > 0)
          .map((t) => t.name.trim().toLowerCase())
      );

      const pickUniqueName = (district: number) => {
        const available = SAMPLE_FIRST_NAMES.filter(
          (n) => !usedNamesLower.has(n.toLowerCase())
        );
        let chosen: string;
        if (available.length > 0) {
          chosen = available[Math.floor(Math.random() * available.length)];
        } else {
          const base =
            SAMPLE_FIRST_NAMES[
              Math.floor(Math.random() * SAMPLE_FIRST_NAMES.length)
            ];
          chosen = `${base} D${district}`;
          let suffix = 2;
          while (usedNamesLower.has(chosen.toLowerCase())) {
            chosen = `${base} D${district}-${suffix}`;
            suffix += 1;
          }
        }
        usedNamesLower.add(chosen.toLowerCase());
        return chosen;
      };

      const moralityList: Morality[] = ['good', 'neutral', 'evil'];
      const courageList: Courage[] = ['brave', 'neutral', 'cowardly'];
      const pronounsList: Pronouns[] = ['he/him', 'she/her', 'they/them'];

      const usedColors = new Set(
        prev
          .filter(
            (t) =>
              t.district <= districtCount &&
              t.slot <= tributesPerDistrict &&
              t.nameColor
          )
          .map((t) => normalizeTributeColor(t.nameColor))
          .filter((c): c is string => Boolean(c))
      );

      return prev.map((t) => {
        if (
          t.district > districtCount ||
          t.slot > tributesPerDistrict ||
          lockedTributeIds.has(t.id)
        ) {
          return t;
        }

        const nextStats = payload.randomizeStatsEach
          ? generateBalancedStats(allowCustomStatTotals)
          : payload.stats
          ? { ...payload.stats }
          : { str: t.str, dex: t.dex, int: t.int, cha: t.cha };

        const nextMorality =
          payload.morality === 'random'
            ? moralityList[Math.floor(Math.random() * moralityList.length)]
            : payload.morality ?? t.morality;

        const nextCourage =
          payload.courage === 'random'
            ? courageList[Math.floor(Math.random() * courageList.length)]
            : payload.courage ?? t.courage;

        const nextPronouns =
          payload.pronouns === 'random'
            ? pronounsList[Math.floor(Math.random() * pronounsList.length)]
            : payload.pronouns ?? t.pronouns;

        let nextName = t.name;
        let nextIsEdited = t.isEdited;
        if (payload.autoNameUnnamed && !nextName.trim()) {
          nextName = pickUniqueName(t.district);
          nextIsEdited = true;
        } else if (nextName.trim()) {
          nextIsEdited = true;
        }

        let nextColor = normalizeTributeColor(t.nameColor);
        if (!nextColor && nextIsEdited) {
          nextColor = pickUniqueTributeColor(usedColors);
          usedColors.add(nextColor);
        }

        return {
          ...t,
          ...nextStats,
          morality: nextMorality,
          courage: nextCourage,
          pronouns: nextPronouns,
          name: nextName,
          nameColor: nextColor ?? t.nameColor,
          isEdited: nextIsEdited,
        };
      });
    });
  };

  const recordIfResults = (
    page: SimulationPage,
    sessionId: string,
    startingRosterOverride?: TributeSetup[]
  ) => {
    if (page.kind === 'results' && sessionId) {
      const nextSeason = recordCompletedGameToSeason(page, sessionId);
      setSeasonStats(nextSeason);
      const currentHof = loadHallOfFame();
      const nextGameNumber = currentHof.recordedGameIds.includes(sessionId)
        ? currentHof.pastVictors.find((pv) => pv.gameSessionId === sessionId)?.gameNumber ??
          currentHof.gamesRecorded
        : currentHof.gamesRecorded + 1;
      const effectiveRoster = startingRosterOverride ?? lastStartingRoster;
      const defaultCfg = getHolidayDefaultSimulationConfig(tributesPerDistrict).config;
      const hasCustomSettings = JSON.stringify(simConfig) !== JSON.stringify(defaultCfg);
      const editedTributeCount = effectiveRoster.filter((t) => Boolean(t.isEdited)).length;
      const currentUnlockedThemesCount = SITE_THEMES.filter((t) =>
        isSiteThemeUnlocked(
          t,
          unlockedAchievementCount,
          completedBiomes,
          unlockedThemeIds,
          themeUnlockContext
        )
      ).length;
      const achResult = recordCompletedGameAchievements(
        page,
        sessionId,
        nextSeason,
        nextGameNumber,
        {
          hasCustomSettings,
          editedTributeCount,
          hallOfFameSavedGamesCount: currentHof.savedGames.length,
          currentUnlockedThemesCount,
        }
      );
      setAchievementsStore(achResult.store);
      setLastGameUnlockedAchievementIds(achResult.newlyUnlocked);
      const unlockedAchNotes = achResult.newlyUnlocked.map((id) => {
        const def = USER_ACHIEVEMENT_DEFINITIONS.find((a) => a.id === id);
        return { id, name: def?.name ?? id };
      });
      const hofResult = recordCompletedGameToHallOfFame(page, sessionId, nextSeason, {
        startingRoster: startingRosterOverride ?? lastStartingRoster,
        newlyUnlockedAchievements: unlockedAchNotes,
      });
      setHallOfFameStore(hofResult.store);
      setLastGameNewlySetRecords(hofResult.newlySetRecords);
      setSaveGameError(null);
    }
  };

  const launchFreshSimulation = () => {
    if (!allReady) return;
    const namingAch = checkAndUnlockNamingAchievements(roster.map((t) => t.name));
    if (namingAch.newlyUnlocked.length > 0) {
      setAchievementsStore(namingAch.store);
    }
    const pastWinsByKey = new Map<string, number>();
    const pastBiomesByKey = new Map<string, Set<import('./engine/types').ArenaThemeId>>();
    for (const pv of hallOfFameStore.pastVictors) {
      const biome = pv.arenaThemeId ?? 'classic';
      for (const v of pv.victors) {
        const k = v.name.trim().toLowerCase();
        pastWinsByKey.set(k, (pastWinsByKey.get(k) ?? 0) + 1);
        if (!pastBiomesByKey.has(k)) pastBiomesByKey.set(k, new Set());
        pastBiomesByKey.get(k)!.add(biome);
      }
    }
    const rosterCopy = ensureUniqueRosterColors(
      roster.map((t) => {
        const key = t.name.trim().toLowerCase();
        const sRec = seasonStats.tributes[key];
        const hofWins = pastWinsByKey.get(key) ?? 0;
        const totalPastWins = Math.max(t.pastWins ?? 0, sRec?.wins ?? 0, hofWins);
        const hofVqWins = hallOfFameStore.lifetimeStats.victorQuellChampions?.[key]?.wins ?? 0;
        const totalVqWins = Math.max(
          t.victorQuellWins ?? 0,
          sRec?.victorQuellWins ?? 0,
          hofVqWins
        );
        const biomeSet = new Set<import('./engine/types').ArenaThemeId>([
          ...(t.pastWinningBiomes ?? []),
          ...(sRec?.winningBiomes ?? []),
          ...(pastBiomesByKey.get(key) ?? []),
        ]);
        return {
          ...t,
          pastWins: totalPastWins > 0 ? totalPastWins : undefined,
          victorQuellWins: totalVqWins > 0 ? totalVqWins : undefined,
          pastWinningBiomes: biomeSet.size > 0 ? Array.from(biomeSet) : undefined,
        };
      })
    );
    setLastStartingRoster(rosterCopy);
    const nextSessionId = `game_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    setLastGameUnlockedAchievementIds([]);
    setLastGameNewlySetRecords([]);
    setSaveGameError(null);
    setArchivedResultsView(null);
    const { engineState: initEngine, initialPage } = createInitialSimulation(
      rosterCopy,
      simConfig
    );
    setGameSessionId(nextSessionId);
    setEngineState(initEngine);
    setPages([initialPage]);
    setCurrentPageIndex(0);
    setMode('simulating');
    recordIfResults(initialPage, nextSessionId, rosterCopy);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveGameToHallOfFame = (entry: HallOfFameVictorEntry) => {
    const res = saveGameToHallOfFame(entry);
    setHallOfFameStore(res.store);
    if (res.store.savedGames.length >= 3) {
      setAchievementsStore(unlockSpecialThemeIds(['win95_desktop']));
    }
    if (!res.saved && res.error) {
      setSaveGameError(res.error);
    } else {
      setSaveGameError(null);
    }
    return { saved: res.saved, error: res.error };
  };

  const handleRemoveSavedGame = (targetSessionId: string) => {
    setHallOfFameStore(removeSavedGameFromHallOfFame(targetSessionId));
  };

  const handleSaveTributeToHallOfFame = (tribute: TributeSetup) => {
    const res = saveTributeToHallOfFame(tribute);
    setHallOfFameStore(res.store);
    return { saved: res.saved, updated: res.updated, error: res.error };
  };

  const handleUpdateSavedTribute = (oldKey: string, updated: TributeSetup) => {
    setHallOfFameStore(updateSavedTributeInHallOfFame(oldKey, updated));
  };

  const handleRemoveSavedTribute = (key: string) => {
    setHallOfFameStore(removeSavedTributeFromHallOfFame(key));
  };

  const handleLoadSavedTributeIntoSlot = (
    slotId: string,
    saved: HallOfFameSavedTributeEntry
  ) => {
    const targetSlot = allSlots.find((s) => s.id === slotId);
    if (!targetSlot) return;
    const st = saved.setup;
    const enforcedStats = enforceStatRuleOnLoad(st, allowCustomStatTotals);
    const usedOtherColors = new Set(
      allSlots
        .filter(
          (t) =>
            t.id !== slotId &&
            t.district <= districtCount &&
            t.slot <= tributesPerDistrict &&
            t.nameColor
        )
        .map((t) => normalizeTributeColor(t.nameColor))
        .filter((c): c is string => Boolean(c))
    );
    const savedColor = normalizeTributeColor(st.nameColor);
    const finalColor =
      savedColor && !usedOtherColors.has(savedColor)
        ? savedColor
        : pickUniqueTributeColor(usedOtherColors);
    const matchedSeason = getSeasonRecordByName(seasonStats, st.name);
    const matchedWins = Math.max(st.pastWins ?? 0, matchedSeason?.wins ?? 0);
    const updated: TributeSetup = {
      ...targetSlot,
      name: st.name,
      pronouns: st.pronouns,
      str: enforcedStats.str,
      dex: enforcedStats.dex,
      int: enforcedStats.int,
      cha: enforcedStats.cha,
      morality: st.morality,
      courage: st.courage,
      avatarUrl: st.avatarUrl,
      nameColor: finalColor,
      pastWins: matchedWins > 0 ? matchedWins : undefined,
      victorQuellWins:
        matchedWins > 0
          ? matchedSeason?.victorQuellWins ?? st.victorQuellWins
          : undefined,
      pastWinningBiomes:
        matchedWins > 0
          ? matchedSeason?.winningBiomes ?? st.pastWinningBiomes
          : undefined,
      isEdited: true,
    };
    setAllSlots((prev) => prev.map((t) => (t.id === slotId ? updated : t)));
    const namingAch = checkAndUnlockNamingAchievements([updated.name]);
    if (namingAch.newlyUnlocked.length > 0) {
      setAchievementsStore(namingAch.store);
    }
  };

  const handleLoadRosterFromHallOfFame = (savedRoster: TributeSetup[]) => {
    if (!savedRoster || savedRoster.length === 0) return;
    const maxDistrict = Math.max(...savedRoster.map((t) => t.district));
    const maxSlot = Math.max(...savedRoster.map((t) => t.slot));
    const nextPerDistrict = Math.min(8, Math.max(1, maxSlot)) as TributesPerDistrict;
    const nextIncludeD13 = maxDistrict >= 13;
    let randomizedCount = 0;
    const normalizedSaved = ensureUniqueRosterColors(
      savedRoster.map((t) => {
        const enforced = enforceStatRuleOnLoad(t, allowCustomStatTotals);
        if (enforced.wasRandomized) randomizedCount += 1;
        return {
          ...t,
          str: enforced.str,
          dex: enforced.dex,
          int: enforced.int,
          cha: enforced.cha,
          isEdited: true,
        };
      })
    );
    const byId = new Map(normalizedSaved.map((t) => [t.id, t]));
    setAllSlots(createBlankRoster().map((blank) => byId.get(blank.id) ?? blank));
    setLockedTributeIds(new Set());
    setIncludeDistrict13(nextIncludeD13);
    if (nextPerDistrict !== tributesPerDistrict) {
      handleChangeTributesPerDistrict(nextPerDistrict);
    }
    const randomizedNote =
      randomizedCount > 0
        ? ` Randomized stats for ${randomizedCount} custom-total ${
            randomizedCount === 1 ? 'tribute' : 'tributes'
          } to follow the 8-point limit.`
        : '';
    setExternalRosterStatus({
      type: 'success',
      message: `Loaded ${savedRoster.length} ${
        savedRoster.length === 1 ? 'tribute' : 'tributes'
      } from Hall of Fame roster.${randomizedNote}`,
      nonce: Date.now(),
    });
    setArchivedResultsView(null);
    setHallOfFameOpen(false);
    setMode('setup');
    setEngineState(null);
    setPages([]);
    setCurrentPageIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pastVictorCandidates = useMemo<
    Omit<TributeSetup, 'id' | 'district' | 'slot' | 'isEdited'>[]
  >(() => {
    const seen = new Set<string>();
    const list: Omit<TributeSetup, 'id' | 'district' | 'slot' | 'isEdited'>[] = [];
    const savedByKey = new Map(
      hallOfFameStore.savedTributes.map((s) => [s.key, s.setup])
    );

    const addCandidate = (
      name: string,
      setup?: Partial<TributeSetup> | null
    ) => {
      const clean = name.trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);

      const savedSetup = savedByKey.get(key);
      const seasonRec = seasonStats.tributes[key];
      const hofRec = hallOfFameStore.tributes[key];
      const hofGamesWon = hallOfFameStore.pastVictors.filter((g) =>
        g.victors.some((v) => v.name.trim().toLowerCase() === key)
      );
      const pastWins = Math.max(
        seasonRec?.wins ?? 0,
        hofGamesWon.length,
        1
      );
      const victorQuellWins = Math.max(
        seasonRec?.victorQuellWins ?? 0,
        hallOfFameStore.lifetimeStats.victorQuellChampions?.[key]?.wins ?? 0
      );
      const pastWinningBiomes = Array.from(
        new Set<import('./engine/types').ArenaThemeId>([
          ...(seasonRec?.winningBiomes ?? []),
          ...hofGamesWon.map((g) => g.arenaThemeId ?? 'classic'),
        ])
      );

      list.push({
        name: clean,
        pronouns:
          setup?.pronouns ??
          savedSetup?.pronouns ??
          seasonRec?.pronouns ??
          'they/them',
        str: setup?.str ?? savedSetup?.str ?? seasonRec?.str ?? 2,
        dex: setup?.dex ?? savedSetup?.dex ?? seasonRec?.dex ?? 2,
        int: setup?.int ?? savedSetup?.int ?? seasonRec?.int ?? 2,
        cha: setup?.cha ?? savedSetup?.cha ?? seasonRec?.cha ?? 2,
        morality:
          setup?.morality ?? savedSetup?.morality ?? seasonRec?.morality ?? 'neutral',
        courage:
          setup?.courage ?? savedSetup?.courage ?? seasonRec?.courage ?? 'neutral',
        avatarUrl:
          setup?.avatarUrl ??
          savedSetup?.avatarUrl ??
          seasonRec?.avatarUrl ??
          hofRec?.avatarUrl,
        nameColor:
          setup?.nameColor ?? savedSetup?.nameColor ?? seasonRec?.nameColor,
        pastWins,
        victorQuellWins: victorQuellWins > 0 ? victorQuellWins : undefined,
        pastWinningBiomes,
      });
    };

    // 1. Walk Past Victors from newest to oldest, preferring each victor's actual starting roster setup
    for (const game of hallOfFameStore.pastVictors) {
      const rosterByLower = new Map(
        (game.startingRoster ?? []).map((t) => [t.name.trim().toLowerCase(), t])
      );
      for (const victor of game.victors) {
        const match = rosterByLower.get(victor.name.trim().toLowerCase());
        addCandidate(victor.name, match ?? { avatarUrl: victor.avatarUrl });
      }
    }

    // 2. Include any additional winners recorded in Season Stats
    const seasonWinners = Object.values(seasonStats.tributes)
      .filter((r) => r.wins > 0)
      .sort((a, b) => b.wins - a.wins || b.totalKills - a.totalKills);
    for (const rec of seasonWinners) {
      addCandidate(rec.name, rec);
    }

    return list;
  }, [hallOfFameStore, seasonStats]);

  const handlePopulateVictorQuell = (): {
    loadedCount: number;
    totalSlots: number;
    randomizedCount: number;
  } => {
    const activeUnlockedSlots = allSlots.filter(
      (t) =>
        t.district <= districtCount &&
        t.slot <= tributesPerDistrict &&
        !lockedTributeIds.has(t.id)
    );
    if (pastVictorCandidates.length === 0 || activeUnlockedSlots.length === 0) {
      return { loadedCount: 0, totalSlots: activeUnlockedSlots.length, randomizedCount: 0 };
    }

    const lockedNamesLower = new Set(
      allSlots
        .filter(
          (t) =>
            t.district <= districtCount &&
            t.slot <= tributesPerDistrict &&
            lockedTributeIds.has(t.id) &&
            t.name.trim()
        )
        .map((t) => t.name.trim().toLowerCase())
    );

    const availableVictors = pastVictorCandidates.filter(
      (v) => !lockedNamesLower.has(v.name.trim().toLowerCase())
    );
    const toPlace = availableVictors.slice(0, activeUnlockedSlots.length);
    if (toPlace.length === 0) {
      return { loadedCount: 0, totalSlots: activeUnlockedSlots.length, randomizedCount: 0 };
    }

    let randomizedCount = 0;
    const usedColors = new Set(
      allSlots
        .filter(
          (t) =>
            t.district <= districtCount &&
            t.slot <= tributesPerDistrict &&
            lockedTributeIds.has(t.id) &&
            t.nameColor
        )
        .map((t) => normalizeTributeColor(t.nameColor))
        .filter((c): c is string => Boolean(c))
    );
    const assignmentBySlotId = new Map<
      string,
      Omit<TributeSetup, 'id' | 'district' | 'slot' | 'isEdited'>
    >();
    toPlace.forEach((victor, idx) => {
      const enforced = enforceStatRuleOnLoad(victor, allowCustomStatTotals);
      if (enforced.wasRandomized) randomizedCount += 1;
      const desiredColor = normalizeTributeColor(victor.nameColor);
      const uniqueColor =
        desiredColor && !usedColors.has(desiredColor)
          ? desiredColor
          : pickUniqueTributeColor(usedColors);
      usedColors.add(uniqueColor);
      assignmentBySlotId.set(activeUnlockedSlots[idx].id, {
        ...victor,
        str: enforced.str,
        dex: enforced.dex,
        int: enforced.int,
        cha: enforced.cha,
        nameColor: uniqueColor,
      });
    });

    const lockedActiveSlots = allSlots.filter(
      (t) =>
        t.district <= districtCount &&
        t.slot <= tributesPerDistrict &&
        lockedTributeIds.has(t.id)
    );
    const allLockedAreVictors = lockedActiveSlots.every((t) =>
      isTributePastVictor(t)
    );
    const filledEntireRosterWithVictors =
      toPlace.length >= activeUnlockedSlots.length && allLockedAreVictors;

    setAllSlots((prev) =>
      prev.map((slot) => {
        const assigned = assignmentBySlotId.get(slot.id);
        if (!assigned) return slot;
        return {
          ...slot,
          ...assigned,
          isEdited: true,
        };
      })
    );
    if (filledEntireRosterWithVictors) {
      setSimConfig((prev) => ({
        ...prev,
        victorQuellEnabled: true,
      }));
    }
    setArchivedResultsView(null);
    setHallOfFameOpen(false);
    setMode('setup');
    setEngineState(null);
    setPages([]);
    setCurrentPageIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    return {
      loadedCount: toPlace.length,
      totalSlots: activeUnlockedSlots.length,
      randomizedCount,
    };
  };

  const handleGamemakerAction = (action: GamemakerAction) => {
    if (!engineState) return;
    const {
      engineState: nextEngine,
      logEntry,
      rosterSnapshot,
    } = applyGamemakerAction(engineState, action);
    setEngineState(nextEngine);
    setPages((prev) => {
      if (prev.length === 0) return prev;
      const targetIdx = Math.min(currentPageIndex, prev.length - 1);
      return prev.map((p, idx) => {
        if (idx !== targetIdx) return p;
        const nextEntries = logEntry ? [...p.entries, logEntry] : p.entries;
        const nextOutro =
          logEntry && Array.isArray(p.locationSections)
            ? [...(p.outroEntries ?? []), logEntry]
            : p.outroEntries;
        return {
          ...p,
          entries: nextEntries,
          outroEntries: nextOutro,
          rosterSnapshot,
        };
      });
    });
  };

  const handleOverrideTrainingScore = (tributeId: string, newScore: number) => {
    if (!engineState || pages.length === 0) return;
    const targetIdx = Math.min(currentPageIndex, pages.length - 1);
    const targetPage = pages[targetIdx];
    if (!targetPage || targetPage.kind !== 'training') return;
    const { engineState: nextEngine, page: updatedPage } =
      applyGamemakerTrainingScoreOverride(engineState, targetPage, tributeId, newScore);
    setEngineState(nextEngine);
    setPages((prev) => prev.map((p, idx) => (idx === targetIdx ? updatedPage : p)));
  };

  const handleStartSimulation = () => {
    launchFreshSimulation();
  };

  const handleRunAgainSameRoster = () => {
    launchFreshSimulation();
  };

  const handleResetSeasonStats = () => {
    setSeasonStats(clearSeasonStats());
  };

  const handleRemoveSeasonTribute = (key: string) => {
    setSeasonStats(removeSeasonTribute(key));
  };

  const handleReturnToEditorWithLocks = (keepIds?: string[]) => {
    if (keepIds && keepIds.length > 0) {
      setLockedTributeIds(new Set(keepIds));
    }
    setMode('setup');
    setEngineState(null);
    setPages([]);
    setCurrentPageIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isMajorMilestonePage = (p: SimulationPage): boolean =>
    p.kind === 'results' ||
    p.kind === 'event' ||
    p.kind === 'final_event' ||
    Boolean(p.activeWeather?.isBloodMoon) ||
    (p.kind === 'fallen' && (p.fallenThisCycle?.length ?? 0) > 0);

  const handleContinue = () => {
    if (currentPageIndex < pages.length - 1) {
      setCurrentPageIndex((idx) => idx + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!engineState) return;
    const { engineState: nextEngine, page: nextPage } =
      advanceSimulation(engineState);
    setEngineState(nextEngine);
    setPages((prev) => [...prev, nextPage]);
    setCurrentPageIndex((idx) => idx + 1);
    recordIfResults(nextPage, gameSessionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSkipToNextMajor = () => {
    // First check already-generated pages ahead
    for (let i = currentPageIndex + 1; i < pages.length; i++) {
      if (isMajorMilestonePage(pages[i])) {
        setCurrentPageIndex(i);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    if (!engineState) return;
    if (pages[pages.length - 1]?.kind === 'results') {
      setCurrentPageIndex(pages.length - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    let curEngine = engineState;
    const addedPages: SimulationPage[] = [];
    for (let step = 0; step < 200; step++) {
      const { engineState: nextEngine, page: nextPage } =
        advanceSimulation(curEngine);
      curEngine = nextEngine;
      addedPages.push(nextPage);
      if (isMajorMilestonePage(nextPage)) {
        break;
      }
    }

    if (addedPages.length === 0) return;
    const lastPage = addedPages[addedPages.length - 1];
    setEngineState(curEngine);
    setPages((prev) => [...prev, ...addedPages]);
    setCurrentPageIndex(pages.length + addedPages.length - 1);
    recordIfResults(lastPage, gameSessionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSimulateToEnd = () => {
    if (pages[pages.length - 1]?.kind === 'results') {
      setCurrentPageIndex(pages.length - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!engineState) return;

    let curEngine = engineState;
    const addedPages: SimulationPage[] = [];
    for (let step = 0; step < 400; step++) {
      const { engineState: nextEngine, page: nextPage } =
        advanceSimulation(curEngine);
      curEngine = nextEngine;
      addedPages.push(nextPage);
      if (nextPage.kind === 'results') {
        break;
      }
    }

    if (addedPages.length === 0) return;
    const lastPage = addedPages[addedPages.length - 1];
    setEngineState(curEngine);
    setPages((prev) => [...prev, ...addedPages]);
    setCurrentPageIndex(pages.length + addedPages.length - 1);
    recordIfResults(lastPage, gameSessionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex((idx) => idx - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectPage = (index: number) => {
    if (index >= 0 && index < pages.length) {
      setCurrentPageIndex(index);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleReturnToEditor = () => {
    setMode('setup');
    setEngineState(null);
    setPages([]);
    setCurrentPageIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activePage = pages[currentPageIndex];

  useEffect(() => {
    if (
      mode !== 'simulating' ||
      Boolean(archivedResultsView) ||
      !activePage ||
      activePage.kind === 'results'
    ) {
      soundEngine.stopAmbient();
    }
  }, [mode, archivedResultsView, activePage]);

  return (
    <div className="min-h-screen bg-[#0F1419] text-[#E6ECF2] flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="border-b border-[#2A3441] bg-[#0F1419]/95 sticky top-0 z-30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Title */}
          <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap truncate min-w-0">
            Ultimate Hunger Games Simulator
          </span>

          {/* Zone 2: Concise Single-Line Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#94A3B8]"
          >
            <button
              type="button"
              onClick={() => {
                if (mode === 'simulating') handleSelectPage(0);
                else window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {mode === 'simulating' ? 'Bloodbath' : 'Arena Roster'}
            </button>
            {mode === 'simulating' && pages.length > 1 && (
              <button
                type="button"
                onClick={() => handleSelectPage(pages.length - 1)}
                className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Latest Phase
              </button>
            )}
            <button
              type="button"
              onClick={() => setRulesOpen(true)}
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mechanics Guide
            </button>
            <button
              type="button"
              onClick={() => setHallOfFameOpen(true)}
              className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Hall of Fame</span>
              {hallOfFameStore.gamesRecorded > 0 && (
                <span className="text-xs font-mono tabular-nums text-[#D4AF37]/80">
                  {hallOfFameStore.gamesRecorded}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setAchievementsOpen(true)}
              className="hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>Achievements</span>
              <span className="text-xs font-mono tabular-nums text-[#D4AF37]/80">
                {Object.keys(achievementsStore.unlocked).length}/{USER_ACHIEVEMENT_DEFINITIONS.length}
              </span>
            </button>
          </nav>

          {/* Zone 3: Theme Switcher, Sound Toggles, Mobile Menu & Primary Action */}
          <div className="shrink-0 flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setThemeGalleryOpen(true)}
              aria-label="Open Site Theme Gallery"
              title={`Theme: ${getSiteThemeById(activeSiteThemeId).name} (click to switch themes)`}
              className="p-2 text-[#94A3B8] hover:text-[#D4AF37] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
            >
              <Palette className="w-4 h-4 text-[#D4AF37]" />
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !ambientEnabled;
                soundEngine.setAmbientEnabled(next);
                setAmbientEnabled(next);
              }}
              aria-label={ambientEnabled ? 'Mute ambient arena audio' : 'Unmute ambient arena audio'}
              title={
                ambientEnabled
                  ? 'Faint ambient weather & biome audio enabled (click to mute)'
                  : 'Ambient arena audio muted (click to enable)'
              }
              className="hidden sm:inline-flex p-2 text-[#94A3B8] hover:text-[#D4AF37] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
            >
              <Wind
                className={`w-4 h-4 ${
                  ambientEnabled && soundEnabled ? 'text-[#38BDF8]' : 'text-[#64748B]'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                soundEngine.setEnabled(next);
                setSoundEnabled(next);
                if (next) soundEngine.play('tick');
              }}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
              title={soundEnabled ? 'Sound effects enabled (click to mute)' : 'Sound effects muted (click to enable)'}
              className="hidden sm:inline-flex p-2 text-[#94A3B8] hover:text-[#D4AF37] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#D4AF37]" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
            {mode === 'setup' ? (
              <button
                type="button"
                onClick={handleStartSimulation}
                disabled={!allReady}
                className="px-3 sm:px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0F1419] rounded-lg hover:bg-[#E2C04F] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Simulation
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReturnToEditor}
                className="px-3 sm:px-4 py-2 text-xs font-semibold bg-[#181F26] text-[#E6ECF2] border border-[#2A3441] rounded-lg hover:border-[#D4AF37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                New Roster
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 text-[#CBD5E1] hover:text-[#D4AF37] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#2A3441] bg-[#131920] px-4 py-3 space-y-2 shadow-xl">
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (mode === 'simulating') handleSelectPage(0);
                  else window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full text-left px-3 py-2 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 cursor-pointer"
              >
                {mode === 'simulating' ? 'Bloodbath (Phase 1)' : 'Arena Roster'}
              </button>
              {mode === 'simulating' && pages.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleSelectPage(pages.length - 1);
                  }}
                  className="w-full text-left px-3 py-2 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 cursor-pointer"
                >
                  Latest Phase ({pages.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setRulesOpen(true);
                }}
                className="w-full text-left px-3 py-2 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 cursor-pointer"
              >
                Mechanics Guide
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setHallOfFameOpen(true);
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 cursor-pointer"
              >
                <span>Hall of Fame</span>
                {hallOfFameStore.gamesRecorded > 0 && (
                  <span className="text-xs font-mono tabular-nums text-[#D4AF37]">
                    {hallOfFameStore.gamesRecorded} games
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAchievementsOpen(true);
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 cursor-pointer"
              >
                <span>Achievements</span>
                <span className="text-xs font-mono tabular-nums text-[#D4AF37]">
                  {Object.keys(achievementsStore.unlocked).length}/{USER_ACHIEVEMENT_DEFINITIONS.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setThemeGalleryOpen(true);
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-medium text-[#E6ECF2] bg-[#181F26] border border-[#2A3441] rounded-lg hover:border-[#D4AF37]/60 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#D4AF37]" />
                  Site Theme Gallery
                </span>
                <span className="text-xs text-[#94A3B8] truncate max-w-[130px]">
                  {getSiteThemeById(activeSiteThemeId).name}
                </span>
              </button>
            </div>
            <div className="sm:hidden flex items-center gap-2 pt-2 border-t border-[#2A3441]">
              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  soundEngine.setEnabled(next);
                  setSoundEnabled(next);
                  if (next) soundEngine.play('tick');
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#CBD5E1] bg-[#181F26] border border-[#2A3441] rounded-lg cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#D4AF37]" /> : <VolumeX className="w-3.5 h-3.5" />}
                {soundEnabled ? 'SFX On' : 'SFX Muted'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !ambientEnabled;
                  soundEngine.setAmbientEnabled(next);
                  setAmbientEnabled(next);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-[#CBD5E1] bg-[#181F26] border border-[#2A3441] rounded-lg cursor-pointer"
              >
                <Wind className={`w-3.5 h-3.5 ${ambientEnabled && soundEnabled ? 'text-[#38BDF8]' : 'text-[#64748B]'}`} />
                {ambientEnabled ? 'Ambient On' : 'Ambient Off'}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8">
        {archivedResultsView?.resultsSnapshot ? (
          <ResultsPage
            page={archivedResultsView.resultsSnapshot}
            pages={[archivedResultsView.resultsSnapshot]}
            canGoBack={false}
            onPrevPage={() => {}}
            onReturnToEditor={() => {
              setArchivedResultsView(null);
              handleReturnToEditor();
            }}
            onSwapTributesForNextGame={() => {}}
            onRunAgainSameRoster={() => {}}
            seasonStats={seasonStats}
            onResetSeasonStats={handleResetSeasonStats}
            onRemoveSeasonTribute={handleRemoveSeasonTribute}
            onAchievementsUpdated={refreshAchievements}
            unlockedAchievementIdsThisGame={(
              archivedResultsView.achievementsUnlocked ?? []
            ).map((a) => a.id)}
            newlySetRecords={archivedResultsView.recordsSet ?? []}
            onSaveGameToHallOfFame={() =>
              handleSaveGameToHallOfFame(archivedResultsView)
            }
            isGameSavedToHallOfFame={hallOfFameStore.savedGames.some(
              (g) => g.gameSessionId === archivedResultsView.gameSessionId
            )}
            saveGameError={saveGameError}
            hallOfFameStore={hallOfFameStore}
            activeSiteThemeId={activeSiteThemeId}
            onViewTributeCareerStats={(name) => setCareerStatsTributeName(name)}
            archiveMode={{
              gameNumber: archivedResultsView.gameNumber,
              onBack: () => {
                setArchivedResultsView(null);
                setHallOfFameOpen(true);
              },
              onLoadRoster:
                archivedResultsView.startingRoster &&
                archivedResultsView.startingRoster.length > 0
                  ? () =>
                      handleLoadRosterFromHallOfFame(
                        archivedResultsView.startingRoster!
                      )
                  : undefined,
            }}
          />
        ) : mode === 'setup' ? (
          <RosterSetupPage
            tributes={roster}
            tributesPerDistrict={tributesPerDistrict}
            includeDistrict13={includeDistrict13}
            onToggleDistrict13={setIncludeDistrict13}
            allowCustomStatTotals={allowCustomStatTotals}
            onToggleCustomStatTotals={setAllowCustomStatTotals}
            editVariablesOpen={editVariablesOpen}
            onToggleEditVariables={setEditVariablesOpen}
            simConfig={simConfig}
            onChangeSimConfig={setSimConfig}
            onResetSimConfig={handleResetSimConfig}
            onChangeTributesPerDistrict={handleChangeTributesPerDistrict}
            onEditTribute={(t) => setEditingTribute(t)}
            onAutoFillRemaining={handleAutoFillRemaining}
            onRandomizeAll={handleRandomizeAll}
            onResetAll={handleResetAll}
            onImportRoster={handleImportRoster}
            onBulkApply={handleBulkApply}
            onStartSimulation={handleStartSimulation}
            seasonStats={seasonStats}
            onResetSeasonStats={handleResetSeasonStats}
            onRemoveSeasonTribute={handleRemoveSeasonTribute}
            lockedTributeIds={lockedTributeIds}
            onToggleLockTribute={handleToggleLockTribute}
            onLockAllTributes={handleLockAllTributes}
            onUnlockAllTributes={handleUnlockAllTributes}
            onRerollSingleTribute={handleRerollSingleTribute}
            onUploadSingleTribute={handleUploadSingleTributeToSlot}
            onAchievementsUpdated={refreshAchievements}
            hallOfFameStore={hallOfFameStore}
            onSaveTributeToHallOfFame={handleSaveTributeToHallOfFame}
            onLoadSavedTributeIntoSlot={handleLoadSavedTributeIntoSlot}
            onViewTributeCareerStats={(name) => setCareerStatsTributeName(name)}
            onPopulateVictorQuell={handlePopulateVictorQuell}
            pastVictorPoolCount={pastVictorCandidates.length}
            externalRosterStatus={externalRosterStatus}
          />
        ) : activePage?.kind === 'results' ? (
          (() => {
            const currentGameEntry = hallOfFameStore.pastVictors.find(
              (pv) => pv.gameSessionId === gameSessionId
            );
            const isCurrentSaved = hallOfFameStore.savedGames.some(
              (g) => g.gameSessionId === gameSessionId
            );
            return (
              <ResultsPage
                page={activePage}
                pages={pages}
                canGoBack={currentPageIndex > 0}
                onPrevPage={handlePrevPage}
                onReturnToEditor={handleReturnToEditor}
                onSwapTributesForNextGame={handleReturnToEditorWithLocks}
                onRunAgainSameRoster={handleRunAgainSameRoster}
                seasonStats={seasonStats}
                onResetSeasonStats={handleResetSeasonStats}
                onRemoveSeasonTribute={handleRemoveSeasonTribute}
                onAchievementsUpdated={refreshAchievements}
                unlockedAchievementIdsThisGame={lastGameUnlockedAchievementIds}
                newlySetRecords={lastGameNewlySetRecords}
                onSaveGameToHallOfFame={
                  currentGameEntry
                    ? () => handleSaveGameToHallOfFame(currentGameEntry)
                    : undefined
                }
                isGameSavedToHallOfFame={isCurrentSaved}
                saveGameError={saveGameError}
                hallOfFameStore={hallOfFameStore}
                activeSiteThemeId={activeSiteThemeId}
                onViewTributeCareerStats={(name) => setCareerStatsTributeName(name)}
              />
            );
          })()
        ) : activePage ? (
          <SimulationView
            pages={pages}
            currentIndex={currentPageIndex}
            activeSiteThemeId={activeSiteThemeId}
            hideRoutineSustenance={hideRoutineSustenance}
            onToggleHideRoutineSustenance={() =>
              setHideRoutineSustenance((prev) => !prev)
            }
            keyMomentsOnly={keyMomentsOnly}
            onToggleKeyMomentsOnly={() => setKeyMomentsOnly((prev) => !prev)}
            gamemakerModeEnabled={Boolean(simConfig.gamemakerModeEnabled)}
            gamemakerOverrides={engineState?.gamemakerOverrides}
            finalEventOccurred={Boolean(engineState?.finalEventOccurred)}
            twoVictorRuleActive={Boolean(engineState?.twoSameDistrictVictorsRuleActive)}
            gamemakerTwoVictorOutcome={engineState?.gamemakerTwoVictorOutcome ?? null}
            onGamemakerAction={handleGamemakerAction}
            onOverrideTrainingScore={handleOverrideTrainingScore}
            onPrevPage={handlePrevPage}
            onContinue={handleContinue}
            onSkipToNextMajor={handleSkipToNextMajor}
            onSimulateToEnd={handleSimulateToEnd}
            onSelectPage={handleSelectPage}
          />
        ) : null}
      </main>

      <footer className="border-t border-[#2A3441] py-5 px-4 sm:px-8 text-center text-xs text-[#64748B]">
        Ultimate Hunger Games Simulator · {mode === 'simulating' && activePage ? activePage.rosterSnapshot.length : roster.length}-Tribute Arena Survival Engine
      </footer>

      <TributeModal
        tribute={editingTribute}
        existingNames={roster
          .filter(
            (t) =>
              t.id !== editingTribute?.id &&
              t.isEdited &&
              t.name.trim().length > 0
          )
          .map((t) => t.name.trim())}
        usedColors={roster
          .filter((t) => t.id !== editingTribute?.id && Boolean(t.nameColor))
          .map((t) => t.nameColor!)}
        allowCustomStatTotals={allowCustomStatTotals}
        onToggleCustomStatTotals={setAllowCustomStatTotals}
        seasonStats={seasonStats}
        onClose={() => setEditingTribute(null)}
        onClear={handleClearTribute}
        onSave={handleSaveTribute}
      />

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />

      <ThemeGalleryModal
        open={themeGalleryOpen}
        onClose={() => setThemeGalleryOpen(false)}
        store={achievementsStore}
        activeThemeId={activeSiteThemeId}
        savedHallOfFameGamesCount={hallOfFameStore.savedGames.length}
        onSelectTheme={handleSelectSiteTheme}
      />

      <AchievementsModal
        open={achievementsOpen}
        onClose={() => setAchievementsOpen(false)}
        store={achievementsStore}
        activeThemeId={activeSiteThemeId}
        savedHallOfFameGamesCount={hallOfFameStore.savedGames.length}
        onSelectTheme={handleSelectSiteTheme}
        onSpecialThemeUnlocked={(nextStore) => setAchievementsStore(nextStore)}
        onImportAchievements={(nextStore, importedActiveThemeId) => {
          setAchievementsStore(nextStore);
          if (importedActiveThemeId) {
            const candidate = getSiteThemeById(importedActiveThemeId);
            const nextUnlockedCount = USER_ACHIEVEMENT_DEFINITIONS.filter((d) =>
              Boolean(nextStore.unlocked[d.id])
            ).length;
            const nextCtx: ThemeUnlockContext = {
              gamesCompleted: nextStore.gamesCompleted,
              seenFinalEventsCount: nextStore.seenFinalEvents.length,
              seenEndingTypes: nextStore.seenEndingTypes ?? [],
              savedHallOfFameGamesCount: hallOfFameStore.savedGames.length,
              hasPacifistAchievement: Boolean(nextStore.unlocked['pacifist_victor']),
            };
            if (
              candidate.id === importedActiveThemeId &&
              isSiteThemeUnlocked(
                candidate,
                nextUnlockedCount,
                nextStore.completedBiomes ?? [],
                nextStore.unlockedThemeIds ?? [],
                nextCtx
              )
            ) {
              setActiveSiteThemeId(candidate.id);
              saveSiteThemePreference(candidate.id);
            }
          }
        }}
        onResetAchievements={() => setAchievementsStore(resetUserAchievements())}
      />

      <HallOfFameModal
        open={hallOfFameOpen}
        onClose={() => setHallOfFameOpen(false)}
        store={hallOfFameStore}
        seasonStore={seasonStats}
        achievementsStore={achievementsStore}
        onResetHallOfFame={() => setHallOfFameStore(clearHallOfFame())}
        onAchievementsUpdated={refreshAchievements}
        onViewGameResults={(entry) => {
          if (!entry.resultsSnapshot) return;
          setHallOfFameOpen(false);
          setSaveGameError(null);
          setArchivedResultsView(entry);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLoadRosterFromGame={handleLoadRosterFromHallOfFame}
        onSaveGame={handleSaveGameToHallOfFame}
        onRemoveSavedGame={handleRemoveSavedGame}
        onViewTributeCareerStats={(name) => setCareerStatsTributeName(name)}
        onUpdateSavedTribute={handleUpdateSavedTribute}
        onRemoveSavedTribute={handleRemoveSavedTribute}
        onPopulateVictorQuell={
          pastVictorCandidates.length > 0
            ? () => {
                const result = handlePopulateVictorQuell();
                if (result.loadedCount === 0) {
                  setExternalRosterStatus({
                    type: 'error',
                    message:
                      'No unlocked roster slots were available to populate past victors.',
                    nonce: Date.now(),
                  });
                } else {
                  const randomizedNote =
                    result.randomizedCount > 0
                      ? ` Randomized stats for ${result.randomizedCount} custom-total ${
                          result.randomizedCount === 1 ? 'victor' : 'victors'
                        } to follow the 8-point limit.`
                      : '';
                  setExternalRosterStatus({
                    type: 'success',
                    message: `Victor Quell: Loaded ${result.loadedCount} past ${
                      result.loadedCount === 1 ? 'victor' : 'victors'
                    } into unlocked roster slots${
                      result.loadedCount < result.totalSlots
                        ? ` (${result.totalSlots - result.loadedCount} slots remaining).`
                        : '!'
                    }${randomizedNote}`,
                    nonce: Date.now(),
                  });
                }
              }
            : undefined
        }
        onImportHallOfFame={(nextStore) => setHallOfFameStore(nextStore)}
      />

      {careerStatsTributeName && (
        (() => {
          const key = careerStatsTributeName.trim().toLowerCase();
          const seasonRec = getSeasonRecordByName(seasonStats, careerStatsTributeName);
          const hofRec = hallOfFameStore.tributes[key];
          const savedEntry = hallOfFameStore.savedTributes.find((s) => s.key === key);
          const activeSlot = roster.find(
            (t) => t.isEdited && t.name.trim().toLowerCase() === key
          );
          const heldRecords = getHeldRecordsForTribute(
            hallOfFameStore,
            careerStatsTributeName
          );
          return (
            <TributeCareerStatsModal
              open={true}
              onClose={() => setCareerStatsTributeName(null)}
              tributeName={
                savedEntry?.name ??
                seasonRec?.name ??
                hofRec?.name ??
                activeSlot?.name ??
                careerStatsTributeName
              }
              avatarUrl={
                activeSlot?.avatarUrl ??
                savedEntry?.setup.avatarUrl ??
                seasonRec?.avatarUrl ??
                hofRec?.avatarUrl
              }
              seasonRecord={seasonRec}
              hofRecord={hofRec}
              savedSetup={savedEntry?.setup ?? activeSlot}
              heldRecords={heldRecords}
              onSelectTributeName={(nextName) => setCareerStatsTributeName(nextName)}
              onDownloadTribute={
                seasonRec
                  ? () => {
                      downloadSingleTributeFile(
                        buildTributeExportSourceFromSeasonRecord(seasonRec),
                        seasonRec
                      );
                      refreshAchievements();
                    }
                  : undefined
              }
            />
          );
        })()
      )}
    </div>
  );
}
