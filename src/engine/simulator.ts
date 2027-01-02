import {
  ARMORS,
  ArenaEventSuicideContext,
  ArenaThemeId,
  AvpClashReport,
  DeathRecord,
  EngineState,
  GamemakerForcedEvent,
  GamemakerForcedFinalEvent,
  GamemakerForcedWeather,
  GamemakerOverrides,
  GamemakerQueuedEncounterKind,
  LocationId,
  LocationLogSection,
  LogEntry,
  RomanceRecord,
  SimulationConfig,
  SimulationPage,
  TeamSnapshot,
  TeamState,
  TributeSetup,
  TributeSnapshot,
  TributeState,
  TributesPerDistrict,
  WEAPONS,
  getBiomeModeDefaultVars,
  getDefaultDonationThreshold,
  getDefaultSimulationConfig,
} from './types';
import { ensureUniqueRosterColors } from './tributeColors';
import { getTributeCareerBonds, loadHallOfFame } from './hallOfFame';
import {
  buildCurrentRomancesSnapshot,
  buildRosterSnapshot,
  buildTeamsSnapshot,
  createTrackedLogs,
} from './snapshotHelpers';
import {
  ARENA_THEMES,
  BiomeAreaEventDef,
  getArenaTheme,
  getBiomeArmorIdForTier,
  getThemeLocationNarrative,
  resolveBiomeArmorId,
  resolveBiomeWeaponId,
  setActiveBiomeWeaponsOnly,
} from './arenaThemes';
import { getBiomeCatalogMeta, getSuperpowerModeForBiome } from './biomes/biomeCatalog';
import { getActiveHolodeckProgram } from './holodeckPrograms';
import {
  ArcticThingPhaseCallbacks,
  GuestKaijuDef,
  KAIJU_THREAT_LABEL,
  addGodzillaNuclearCharge,
  applyGodzillaFinalEventOutcome,
  applyTokyoDistrictDestruction,
  assignSuperpowersAndBuildPage,
  buildArcticStationSummary,
  buildKaijuLedgerSnapshot,
  dropKaijuClashRelic,
  ensureGodzillaResultsEpilogue,
  getDirectedArcticSuspicion,
  getKaijuClashConfig,
  getTributeThingHunterBonus,
  initArcticThingIfNeeded,
  initGodzillaEcosystem,
  isArcticClearedHuman,
  isSoloUnexposedThing,
  moveGodzillaAndGuestKaiju,
  pickGodzillaKaijuArrival,
  processArcticThingPhase,
  processSuperpowerPhaseMechanics,
  recordGodzillaFinalEventKill,
  recordKaijuCrossfireInLedger,
  recordPowerEvolutionTrigger,
  runArcticFinalEventExposedThingCoalition,
  runGodzillaSectorHazards,
  tryEvolveSuperpowersForPhase,
} from './specialBiomeSystems';
import {
  buildBlackestNightSummary,
  buildComicCrisisBossReport,
  buildLanternCorpsDirectory,
  getEffectiveLanternCorps,
  getLanternCorpsDisplayMeta,
  isGreenLanternCorpsAutoWinMode,
  isGreenLanternCorpsTeamsMode,
  processComicUniversePhase,
  startBlackestNightEvent,
  syncBatmanGothamPhaseState,
  syncGreenLanternPhaseState,
  syncXavierTeamworkFlags,
} from './comicSystems';
import {
  getCanonArmorSpawnWeight,
  getMixedCrossBiomeWeaponPool,
  getWeaponCanonSpawnWeight,
  hasCrossBiomeGimmickPool,
  initCrossBiomeMechanics,
  pickWeaponWithGearBalance,
} from './crossBiomeVariables';
import {
  checkQuell50PoisonedForage,
  isOriginalCapitolArena,
} from './hungerGamesClassicBiomes';
import {
  getCompanionHuntingBonus,
  hasActiveCompanion,
  runDynamicDramaPhaseEvents,
  runFallenTributeBroadcastReactions,
} from './dynamicDramaEngine';
import {
  buildBiomeMapOverlay,
  initBiomeMechanics,
  processBiomePhaseEffects,
  refreshTributeBiomeTags,
} from './biomeMechanicsEngine';
import { hasSpringfieldRadProtection } from './springfieldSystem';
import { forceAllZionTributesJackIn, isTributeInZion } from './matrixSystem';
import { isArchipelagoBreakoutMode } from './archipelagoSystem';
import {
  assignCapitolSiegeRoles,
  initCapitolSiegeState,
  isCapitolSiegeMode,
} from './capitolSiegeSystem';
import { resetFnafForDayStart } from './fnafSystem';
import { resolveWonkaResultsOutcome } from './wonkaSystem';
import {
  ensureLabyrinthInitialized,
  getLabyrinthRingLabel,
  syncAllLabyrinthLocations,
  syncLabyrinthTributeLocation,
} from './labyrinthSystem';
import {
  forceBorgDronesToFinalBattle,
  getActiveStarTrekBorgDrones,
  hasActiveStarTrekBorgDrones,
  runStarTrekFinalBattleBorgCoalition,
} from './starTrekSystem';
import {
  overrideTributeTrainingScore,
  runPreGameTrainingPhase,
} from './preGameTraining';
import {
  buildStorylinesSnapshot,
  getRivalTrackingMoveTarget,
  recordRivalTrackingMove,
  syncStorylinesAfterPhase,
} from './storylines';
import {
  HALO_ARMOR_META,
  HALO_EQUIPMENT,
  HALO_GRENADES,
  rollHaloArmorId,
  rollHaloEquipmentId,
  rollHaloGrenadeId,
  rollHaloWeaponId,
} from './haloCatalog';
import {
  addHaloEquipment,
  addHaloGrenade,
  ensureHaloTributeState,
  equipOptimalHaloWeapons,
  getHaloVehicleHuntingBonus,
  getHaloVehicleTravelBonus,
  hasHaloSkull,
  initCornucopiaHaloVehicles,
  sanitizeHaloDualWield,
  syncHaloVehicleLocationForParty,
  tryClaimCornucopiaHaloVehicle,
} from './haloSystem';
import { syncMadMaxVehicleLocationForParty } from './madMaxSystem';
import {
  evaluateStarWarsForceDeedTrigger,
  syncStarWarsVehicleLocationForParty,
} from './starWarsSystem';

import { buildBossCardForMapEntity } from './entityCardBuilder';

function buildKaijuMapStateSnapshot(state: EngineState): SimulationPage['kaijuMapState'] {
  if (state.config.arenaThemeId !== 'godzilla_tokyo') return undefined;
  const godzillaAlive = state.godzillaAlive !== false;
  const godzillaLocation = state.godzillaLocation ?? null;
  const guestKaiju = state.activeGuestKaiju ? { ...state.activeGuestKaiju } : null;
  return {
    godzillaLocation,
    godzillaAlive,
    guestKaiju,
    godzillaBossCard:
      godzillaAlive && godzillaLocation
        ? buildBossCardForMapEntity(state, 'Godzilla', godzillaLocation, {
            id: 'godzilla',
            colorHex: '#38BDF8',
            detail: 'King of the Monsters',
            icon: 'beast',
          })
        : undefined,
    guestKaijuBossCard:
      guestKaiju
        ? buildBossCardForMapEntity(state, guestKaiju.name, guestKaiju.location, {
            id: `guest_kaiju_${guestKaiju.id}`,
            colorHex: '#FB923C',
            detail: 'Apex Challenger Kaiju',
            icon: 'beast',
          })
        : undefined,
  };
}

function buildAvpClashReport(state: EngineState): AvpClashReport | undefined {
  const themeId = state.config.arenaThemeId;
  const activeThreats = state.config.crossBiomeThreats ?? [];
  const sys = state.biomeSystemState ?? {};

  const isAvpNative = themeId === 'avp_pyramid';
  const hasPredators =
    isAvpNative || themeId === 'predator_jungle' || activeThreats.includes('predator_hunter');
  const hasXenos =
    isAvpNative ||
    themeId === 'orbital_station' ||
    themeId === 'hadleys_hope' ||
    activeThreats.includes('xenomorph_hive');
  const hasRecordedClashes =
    (sys.avpTotalClashes ?? 0) > 0 ||
    (sys.avpPredatorXenoKills ?? 0) > 0 ||
    (sys.avpXenoPredatorKills ?? 0) > 0;

  if (!((hasPredators && hasXenos) || hasRecordedClashes)) {
    return undefined;
  }

  const deathLogPredKills = state.deathLog.filter((d) =>
    /yautja|predator|youngblood|scar|celtic|chopper|jungle hunter|plasmacaster|combi-stick|wristblade|netgun/i.test(
      d.causeOfDeath
    ) && !/xenomorph|chestburster|facehugger/i.test(d.causeOfDeath)
  ).length;
  const deathLogXenoKills = state.deathLog.filter((d) =>
    /xenomorph|big chap|chestburster|facehugger|\bgrid\b|hive swarm|hive cocoon/i.test(
      d.causeOfDeath
    )
  ).length;

  const slainPredNames = [...(sys.avpPredatorsSlainByXenos ?? [])];

  if (isAvpNative) {
    const preds = sys.avpPredators ?? [];
    const sumPredXeno = preds.reduce((sum, p) => sum + (p.xenoKills ?? 0), 0);
    const predatorXenoKills = Math.max(sys.avpPredatorXenoKills ?? 0, sumPredXeno);
    const xenoPredatorKills = Math.max(sys.avpXenoPredatorKills ?? 0, slainPredNames.length);
    const predatorTributeKills = Math.max(
      sys.avpPredatorTributeKills ?? 0,
      preds.reduce((sum, p) => sum + (p.tributeKills ?? 0), 0),
      deathLogPredKills
    );
    const xenoTributeKills = Math.max(sys.avpXenoTributeKills ?? 0, deathLogXenoKills);
    const predatorsTotal = Math.max(preds.length, 3);
    const predatorsRemaining = preds.filter((p) => p.alive).length;
    const xenosRemaining =
      (sys.avpWarriorsActive ?? 0) +
      (sys.avpGridAlive ? 1 : 0) +
      (sys.avpQueenAlive ? 1 : 0);
    const xenosTotalSlain = Math.max(
      predatorXenoKills,
      (sys.avpWarriorsSlain ?? 0) +
        (sys.avpGridAlive === false ? 1 : 0) +
        (sys.avpQueenAlive === false ? 1 : 0)
    );

    return {
      active: true,
      isCrossBiome: false,
      predatorXenoKills,
      xenoPredatorKills,
      predatorTributeKills,
      xenoTributeKills,
      totalClashes: Math.max(sys.avpTotalClashes ?? 0, predatorXenoKills + xenoPredatorKills),
      predatorsRemaining,
      predatorsTotal,
      xenosRemaining,
      xenosTotalSlain,
      predatorNamesSlainByXenos: slainPredNames,
    };
  }

  const predatorXenoKills = sys.avpPredatorXenoKills ?? 0;
  const xenoPredatorKills = Math.max(sys.avpXenoPredatorKills ?? 0, slainPredNames.length);
  const predatorTributeKills = Math.max(sys.avpPredatorTributeKills ?? 0, deathLogPredKills);
  const xenoTributeKills = Math.max(sys.avpXenoTributeKills ?? 0, deathLogXenoKills);

  const predatorsRemaining =
    themeId === 'predator_jungle'
      ? sys.predHunterAlive === false
        ? 0
        : 1
      : sys.crossBiomePredatorCount ?? 0;
  const predatorsTotal =
    themeId === 'predator_jungle'
      ? 1
      : Math.max(
          sys.crossBiomePredatorInitialCount ?? 0,
          predatorsRemaining + xenoPredatorKills
        );

  const xenosRemaining =
    themeId === 'orbital_station'
      ? sys.nostromoBigChapAlive === false
        ? 0
        : 1
      : themeId === 'hadleys_hope'
      ? (sys.aliensWarriorsActive ?? 0) + (sys.aliensQueenAlive === false ? 0 : 1)
      : sys.crossBiomeXenoCount ?? 0;
  const xenosTotalSlain = Math.max(
    predatorXenoKills,
    sys.crossBiomeXenoSlainTotal ?? 0,
    sys.aliensWarriorsSlain ?? 0
  );

  return {
    active: true,
    isCrossBiome: true,
    predatorXenoKills,
    xenoPredatorKills,
    predatorTributeKills,
    xenoTributeKills,
    totalClashes: Math.max(sys.avpTotalClashes ?? 0, predatorXenoKills + xenoPredatorKills),
    predatorsRemaining,
    predatorsTotal,
    xenosRemaining,
    xenosTotalSlain,
    predatorNamesSlainByXenos: slainPredNames,
  };
}

function locText(state: EngineState, loc: LocationId): string {
  return getThemeLocationNarrative(state.config.arenaThemeId, loc);
}
import {
  DonationPackage,
  addFoodToTribute,
  addInsanityPoints,
  addWaterToTribute,
  applyCriticalInjury,
  areTeammatesTogether,
  assignTrapToOwner,
  beginDeferredRespects,
  canCoatWeaponWithPoison,
  chooseWoundBodyPart,
  deliverDonationPackage,
  destroyHalfItemsFromMineBlast,
  dissolveTeamIfSingle,
  distributeMeatLbsToParty,
  eatAndDrinkForTribute,
  electNewTeamLeader,
  endDeferredRespectsAndFlush,
  endTeamRecord,
  enforceAllCriticalInjuryIncapacitations,
  finalizePendingCriticalDeaths,
  flushDeferredRegroupPsych,
  formatCriticalInjuryLabel,
  getIllnessDuration,
  getRemainingFoodCapacity,
  getTeamMembers,
  getTotalFood,
  getTotalWater,
  getWoundDuration,
  isCriticallyIncapacitated,
  isPartyAtFoodCapacity,
  killTribute,
  nextId,
  partyHasWaterFilter,
  planNightDonation,
  processHealingHalfDay,
  processHeatwaveDayDrinking,
  processNightDonations,
  purifyPartyWaterIfFiltered,
  recordGoodDeed,
  recordTeamMembershipEvent,
  resolvePendingMineExplosionsForLoc,
  resolveSoleSurvivorCriticalInjury,
  shareNightFoodAndWaterForTeam,
  treatFoodAndWaterForGroup,
  tryTreatAllCriticalInjuriesImmediate,
} from './injuriesAndNeeds';
import {
  addHate,
  applyPreGameRelationships,
  attemptDayCampSupplyTheftBetrayal,
  buildBetrayalContextNote,
  buildBetrayalTeamAftermath,
  canFormAlliance,
  finalizeBetrayalAllyKillBadDeeds,
  formInitialTeams,
  isInRomanceWith,
  mergePartiesIntoTeam,
  processNightApologiesForTeam,
  processNightBetrayalForTeam,
  processNightBreakupsForTributes,
  processNightComfortingForTeam,
  processNightRomanceForTeam,
  processPhaseInsanityEvents,
  recordBetrayal,
  setCurrentHateClock,
} from './teamsAndSocial';
import { evaluateSingleGameBadgesForTribute } from './badgesAndAchievements';
import {
  RandomEncounterCampTarget,
  RandomEncounterPreRoll,
  RandomEncounterStepResult,
  clearTreeStandoff,
  consolidateFallenLootLogs,
  electTemporaryLeader,
  getFinalTwoBadBloodReasons,
  getFinalTwoRomanceBetrayalDetectChance,
  getPartyLeader,
  lootDefeatedLosers,
  preRollRandomEncounter,
  resolveChaoticFight,
  resolveChaseWithOptionalTrapLure,
  resolveCornucopiaFight,
  resolveNightEndTreeStandoffs,
  resolveNightlockOrStandoff,
  resolvePendingTreeStandoffsPostCombat,
  resolveRandomEncounterForParty,
  resolveTeamVsTeamCombat,
  resolveTributeEncounterForParty,
  syncAllTeamsNightlockAwareness,
  tryEvilFakeNightlockFinalTwoPersuasion,
  tryFinalTwoSpottedEncounter,
} from './combatAndEncounters';
import {
  awardCombinedSponsorSpotlight,
  awardSponsorSpotlight,
  computePopularityValue,
  computeSimulationTrophies,
  computeTributeSexCounts,
  createInitialCareerStats,
  getKarmaLuckScore,
  recordGoodDeedPerformed,
  recordHazardEncounter,
  recordLightningStrike,
  refreshAllTributePeaks,
  setDeedRecordedListener,
  setTributeLocation,
} from './trophies';
import {
  chooseBestArmorFromPool,
  chooseBestWeaponFromPool,
  canUseWeapon,
  deduplicateHateReasons,
  formatNameList,
  formatTributeNames,
  formatWeaponWithArticle,
  getEffectiveMorality,
  getPronouns,
  pickRandom,
  pv,
  rollChance,
  setActiveCombatStateRef,
  setActiveHaloStateRef,
  setActiveArenaStealthBonus,
  setActiveCombatNightPhase,
  setActiveComicCombatContext,
  setActiveDragonCombatEnv,
  setBloodMoonActive,
  shuffle,
  v,
} from './weaponsAndText';

function deepCloneState(state: EngineState): EngineState {
  return JSON.parse(JSON.stringify(state)) as EngineState;
}

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

/**
 * Routes phase event entries (superpower mechanics, comic universe events, evolutions)
 * into the Arena Chronicle area section where they occurred instead of dumping them at the end.
 */
function routeLogsToLocationBuckets(
  state: EngineState,
  entries: LogEntry[],
  locLogsByLoc: Record<LocationId, LogEntry[]>,
  fallbackOutroLogs: LogEntry[]
): void {
  if (entries.length === 0) return;
  const theme = getArenaTheme(state.config.arenaThemeId);
  const labelPairs: Array<{ loc: LocationId; labelLower: string }> = ALL_LOCATIONS.map((loc) => ({
    loc,
    labelLower: (theme.locationLabels[loc] ?? '').toLowerCase(),
  })).sort((a, b) => b.labelLower.length - a.labelLower.length);

  for (const entry of entries) {
    // Keep victory/game-ending climax banners in outroLogs so they appear cleanly at the bottom
    if (entry.victorIds && entry.victorIds.length > 0) {
      fallbackOutroLogs.push(entry);
      continue;
    }
    let targetLoc: LocationId | undefined = entry.locationId;
    if (!targetLoc && entry.text) {
      const lowerText = entry.text.toLowerCase();
      for (const pair of labelPairs) {
        if (pair.labelLower && lowerText.includes(pair.labelLower)) {
          targetLoc = pair.loc;
          break;
        }
      }
    }
    if (!targetLoc && entry.involvedIds && entry.involvedIds.length > 0) {
      for (const tid of entry.involvedIds) {
        const trib = state.tributes[tid];
        if (trib?.location && locLogsByLoc[trib.location]) {
          targetLoc = trib.location;
          break;
        }
      }
    }
    if (targetLoc && locLogsByLoc[targetLoc]) {
      locLogsByLoc[targetLoc].push(entry);
    } else {
      fallbackOutroLogs.push(entry);
    }
  }
}

function hubShortName(state: EngineState): string {
  return getArenaTheme(state.config.arenaThemeId).locationLabels.cornucopia.replace(
    /^the\s+/i,
    ''
  );
}

function pickMostPopulatedLocation(state: EngineState): LocationId {
  const counts: Record<LocationId, number> = {
    cornucopia: 0,
    forest: 0,
    field: 0,
    lake: 0,
  };
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (t && t.alive) {
      counts[t.location] += 1;
    }
  }
  const maxCount = Math.max(...ALL_LOCATIONS.map((loc) => counts[loc]));
  const tied = ALL_LOCATIONS.filter((loc) => counts[loc] === maxCount);
  return pickRandom(tied);
}

function pickPhaseBannerLocation(state: EngineState): LocationId {
  if (
    state.config.arenaThemeId === 'godzilla_tokyo' &&
    !state.finalEventOccurred &&
    state.godzillaAlive &&
    state.godzillaLocation
  ) {
    return state.godzillaLocation;
  }
  return pickMostPopulatedLocation(state);
}

function rollCornucopiaWeapon(biomeId?: ArenaThemeId, state?: EngineState): string {
  const canonMode = state?.config.crossBiomeGearBalance === 'canon';
  const maxAttempts = canonMode ? 4 : 1;
  let resolved = 'shortsword';
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const r = Math.random() * 100;
    let base: string;
    if (r < 13.3333) base = 'mace';
    else if (r < 20) base = 'sickle';
    else if (r < 30) base = 'throwing_axes';
    else if (r < 40) base = 'spear';
    else if (r < 42.5) base = 'longsword';
    else if (r < 45) base = 'battleaxe';
    else if (r < 61) base = 'daggers';
    else if (r < 69) base = 'javelin';
    else if (r < 74) base = 'rapier';
    else if (r < 84) base = 'bow';
    else if (r < 89) base = 'crossbow';
    else if (r < 99) base = 'shortsword';
    else base = 'trident';
    resolved = resolveBiomeWeaponId(base, biomeId);
    if (!canonMode) break;
    // Stronger canon weapons have proportionally lower acceptance probability, making them much rarer!
    const acceptProb = Math.min(1, getWeaponCanonSpawnWeight(resolved));
    if (Math.random() <= acceptProb) break;
  }
  return resolved;
}

function rollCornucopiaArmor(biomeId?: ArenaThemeId, state?: EngineState): string {
  const canonMode = state?.config.crossBiomeGearBalance === 'canon';
  const maxAttempts = canonMode ? 3 : 1;
  let resolved = 'padded';
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const r = Math.random() * 100;
    let base: string;
    if (r < 50) base = 'padded';
    else if (r < 80) base = 'leather';
    else if (r < 95) base = 'chainmail';
    else base = 'kevlar';
    resolved = resolveBiomeArmorId(base, biomeId);
    if (!canonMode) break;
    const acceptProb = Math.min(1, getCanonArmorSpawnWeight(resolved));
    if (Math.random() <= acceptProb) break;
  }
  return resolved;
}

export function getRestockLootCounts(remainingTributeCount: number): {
  weapons: number;
  armors: number;
} {
  return {
    weapons: Math.round((2 / 3) * remainingTributeCount),
    armors: Math.round((1 / 3) * remainingTributeCount),
  };
}

function spawnCornucopiaLoot(
  state: EngineState,
  overrides?: { weapons?: number; armors?: number }
): void {
  if (state.config.noWeaponsOrArmor) return;
  const biomeId = state.config.arenaThemeId ?? 'classic';
  const autoScale = Boolean(state.config.autoScaleGearSpawns);
  const baseWeapons =
    overrides?.weapons ??
    (autoScale ? Math.round((2 / 3) * state.tributeOrder.length) : state.config.weaponSpawns);
  const baseArmors =
    overrides?.armors ??
    (autoScale ? Math.round((1 / 3) * state.tributeOrder.length) : state.config.armorSpawns);
  const weaponCount = baseWeapons;
  const armorCount =
    biomeId === 'halo_ring' && overrides?.armors === undefined
      ? Math.round(baseArmors * 1.5)
      : baseArmors;
  const mixedWeaponPool = getMixedCrossBiomeWeaponPool(state);
  for (let i = 0; i < weaponCount; i++) {
    if (mixedWeaponPool.length > 0 && rollChance(0.45)) {
      state.cornucopiaWeapons.push(pickWeaponWithGearBalance(mixedWeaponPool, state));
    } else {
      state.cornucopiaWeapons.push(rollCornucopiaWeapon(biomeId, state));
    }
  }
  for (let i = 0; i < armorCount; i++) {
    state.cornucopiaArmors.push(rollCornucopiaArmor(biomeId, state));
  }
}

export function getBloodbathDecision(
  teamSize: number,
  courage: TributeState['courage']
): 'run' | 'swipe' | 'fight' {
  const r = Math.random();
  if (teamSize === 1) {
    if (courage === 'cowardly') return 'run';
    if (courage === 'neutral') return r < 0.2 ? 'fight' : r < 0.4 ? 'swipe' : 'run';
    return r < 0.4 ? 'fight' : r < 0.8 ? 'swipe' : 'run';
  }
  if (teamSize === 2) {
    if (courage === 'cowardly') return r < 0.2 ? 'fight' : r < 0.4 ? 'swipe' : 'run';
    if (courage === 'neutral') return r < 0.4 ? 'fight' : r < 0.8 ? 'swipe' : 'run';
    return r < 0.6 ? 'fight' : 'swipe';
  }
  if (teamSize === 3) {
    if (courage === 'cowardly') return r < 0.4 ? 'fight' : r < 0.8 ? 'swipe' : 'run';
    if (courage === 'neutral') return r < 0.6 ? 'fight' : 'swipe';
    return r < 0.8 ? 'fight' : 'swipe';
  }
  if (teamSize === 4) {
    if (courage === 'cowardly') return r < 0.6 ? 'fight' : 'swipe';
    if (courage === 'neutral') return r < 0.8 ? 'fight' : 'swipe';
    return 'fight';
  }
  if (teamSize === 5) {
    if (courage === 'cowardly') return r < 0.8 ? 'fight' : 'swipe';
    return 'fight';
  }
  // 6+
  return 'fight';
}

export function getRestockDecision(
  teamSize: number,
  courage: TributeState['courage']
): 'run' | 'swipe' | 'fight' {
  const r = Math.random();
  if (teamSize === 1) {
    if (courage === 'cowardly') return 'run';
    if (courage === 'neutral') return r < 0.25 ? 'fight' : r < 0.5 ? 'swipe' : 'run';
    return r < 0.5 ? 'fight' : 'swipe';
  }
  if (teamSize === 2) {
    if (courage === 'cowardly') return r < 0.75 ? 'run' : 'swipe';
    if (courage === 'neutral') return r < 0.25 ? 'fight' : r < 0.75 ? 'swipe' : 'run';
    return r < 0.5 ? 'fight' : 'swipe';
  }
  if (teamSize === 3) {
    if (courage === 'cowardly') return r < 0.5 ? 'run' : 'swipe';
    if (courage === 'neutral') return r < 0.5 ? 'fight' : 'swipe';
    return r < 0.75 ? 'fight' : 'swipe';
  }
  if (teamSize === 4) {
    if (courage === 'cowardly') return r < 0.25 ? 'run' : r < 0.75 ? 'swipe' : 'fight';
    if (courage === 'neutral') return r < 0.75 ? 'fight' : 'swipe';
    return 'fight';
  }
  if (teamSize === 5) {
    if (courage === 'cowardly') return r < 0.5 ? 'swipe' : 'fight';
    if (courage === 'neutral') return r < 0.25 ? 'swipe' : 'fight';
    return 'fight';
  }
  // 6
  if (courage === 'cowardly') return r < 0.25 ? 'swipe' : 'fight';
  return 'fight';
}

function getCornucopiaMoveChance(
  teamSize: number,
  courage: TributeState['courage']
): number {
  if (teamSize === 1) {
    return courage === 'cowardly' ? 0 : courage === 'neutral' ? 0.1 : 0.2;
  }
  if (teamSize === 2) {
    return courage === 'cowardly' ? 0.05 : courage === 'neutral' ? 0.15 : 0.25;
  }
  if (teamSize === 3) {
    return courage === 'cowardly' ? 0.1 : courage === 'neutral' ? 0.2 : 0.3;
  }
  if (teamSize === 4) {
    return courage === 'cowardly' ? 0.2 : courage === 'neutral' ? 0.25 : 0.3;
  }
  return courage === 'cowardly' ? 0.25 : courage === 'neutral' ? 0.3 : 0.35;
}

function sameLabyrinthRing(state: EngineState, a: TributeState, b: TributeState): boolean {
  if (state.config.arenaThemeId !== 'labyrinth_maze') return true;
  return (a.biomeState?.labyrinthRing ?? 0) === (b.biomeState?.labyrinthRing ?? 0);
}

function getActiveParties(state: EngineState): TributeState[][] {
  const isLab = state.config.arenaThemeId === 'labyrinth_maze';
  const seenTeamLocs = new Set<string>();
  const parties: TributeState[][] = [];
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t.alive || isTributeInZion(t)) continue;
    if (t.teamId && state.teams[t.teamId]) {
      const ringKey = isLab ? `::r${t.biomeState?.labyrinthRing ?? 0}` : '';
      const teamLocKey = `${t.teamId}::${t.location}${ringKey}`;
      if (!seenTeamLocs.has(teamLocKey)) {
        seenTeamLocs.add(teamLocKey);
        const members = getTeamMembers(state, t.teamId).filter(
          (m) =>
            m.location === t.location &&
            !isTributeInZion(m) &&
            sameLabyrinthRing(state, m, t)
        );
        if (members.length > 0) parties.push(members);
      }
    } else {
      parties.push([t]);
    }
  }
  return parties;
}

function setPartyLocation(
  state: EngineState,
  party: TributeState[],
  loc: LocationId,
  options?: { onlyPartyMembers?: boolean }
): void {
  const targetLoc: LocationId = state.finalEventOccurred ? 'cornucopia' : loc;
  const originLoc = party[0]?.location;
  const teamIds = new Set<string>();
  for (const m of party) {
    if (m.alive) {
      const lockedInCellblock = Boolean(
        (m.biomeState?.alcatrazLockedDownLoc && m.location === m.biomeState.alcatrazLockedDownLoc) ||
          (m.biomeState?.hiveSilkCocoonedTurns ?? 0) > 0
      );
      if (!state.finalEventOccurred && ((m.arcticQuarantinedPhases ?? 0) > 0 || lockedInCellblock || isTributeInZion(m))) continue;
      setTributeLocation(m, targetLoc);
    }
    if (m.teamId) teamIds.add(m.teamId);
  }
  if (options?.onlyPartyMembers) return;
  for (const teamId of teamIds) {
    const team = state.teams[teamId];
    if (team) {
      team.location = targetLoc;
      for (const memberId of team.memberIds) {
        const mem = state.tributes[memberId];
        if (!mem || !mem.alive) continue;
        const memLocked = Boolean(
          (mem.biomeState?.alcatrazLockedDownLoc && mem.location === mem.biomeState.alcatrazLockedDownLoc) ||
            (mem.biomeState?.hiveSilkCocoonedTurns ?? 0) > 0
        );
        if (!state.finalEventOccurred && ((mem.arcticQuarantinedPhases ?? 0) > 0 || memLocked || isTributeInZion(mem))) continue;
        // Only relocate teammates who were actually in the same starting location as the moving party
        if (!state.finalEventOccurred && originLoc && mem.location !== originLoc) continue;
        setTributeLocation(mem, targetLoc);
      }
    }
  }
  if (state.config.arenaThemeId === 'halo_ring') {
    syncHaloVehicleLocationForParty(state, party, targetLoc);
  } else if (state.config.arenaThemeId === 'mad_max') {
    syncMadMaxVehicleLocationForParty(state, party, targetLoc);
  } else if (state.config.arenaThemeId === 'star_wars_tatooine') {
    syncStarWarsVehicleLocationForParty(state, party, targetLoc);
  }
}

export function createInitialSimulation(
  setups: TributeSetup[],
  configOverrides?: Partial<SimulationConfig>
): {
  engineState: EngineState;
  initialPage: SimulationPage;
} {
  const districtCount = new Set(setups.map((s) => s.district)).size || 12;
  const tributesPerDistrict = Math.max(
    1,
    Math.min(8, Math.round(setups.length / districtCount))
  ) as TributesPerDistrict;
  const baseDefaults = getDefaultSimulationConfig(tributesPerDistrict);
  const resolvedConfig: SimulationConfig = {
    ...baseDefaults,
    ...configOverrides,
  };
  const activeCrossGimmicks = resolvedConfig.crossBiomeGimmicks ?? [];
  const hasCrossGimmicks = activeCrossGimmicks.length > 0;
  if (resolvedConfig.arenaThemeSelection === 'random') {
    const allThemeIds = Object.keys(ARENA_THEMES) as ArenaThemeId[];
    resolvedConfig.arenaThemeId = pickRandom(allThemeIds);
    const pickedMeta = getBiomeCatalogMeta(resolvedConfig.arenaThemeId);
    const allowGearWithCrossMonsters =
      hasCrossGimmicks &&
      (resolvedConfig.arenaThemeId === 'monster_tamer' ||
        activeCrossGimmicks.includes('monster_tamer')) &&
      configOverrides?.noWeaponsOrArmor !== true;
    if (
      !allowGearWithCrossMonsters &&
      (pickedMeta.defaultNoWeaponsOrArmor ||
        (Boolean(getSuperpowerModeForBiome(resolvedConfig.arenaThemeId)) &&
          !pickedMeta.defaultBiomeWeaponsOnly))
    ) {
      resolvedConfig.noWeaponsOrArmor = true;
    }
    if (
      pickedMeta.defaultBiomeWeaponsOnly &&
      !(resolvedConfig.arenaThemeId === 'monster_tamer' && hasCrossGimmicks)
    ) {
      resolvedConfig.biomeWeaponsOnly = true;
    }
  } else {
    const pickedMeta = getBiomeCatalogMeta(resolvedConfig.arenaThemeId ?? 'classic');
    const allowGearWithCrossMonsters =
      hasCrossGimmicks &&
      (resolvedConfig.arenaThemeId === 'monster_tamer' ||
        activeCrossGimmicks.includes('monster_tamer')) &&
      configOverrides?.noWeaponsOrArmor !== true;
    if (
      !allowGearWithCrossMonsters &&
      (resolvedConfig.arenaThemeId === 'dragon_rider_peaks' ||
        resolvedConfig.arenaThemeId === 'monster_tamer' ||
        pickedMeta.defaultNoWeaponsOrArmor ||
        (Boolean(getSuperpowerModeForBiome(resolvedConfig.arenaThemeId ?? 'classic')) &&
          !pickedMeta.defaultBiomeWeaponsOnly))
    ) {
      resolvedConfig.noWeaponsOrArmor = true;
    }
    if (
      pickedMeta.defaultBiomeWeaponsOnly &&
      configOverrides?.biomeWeaponsOnly === undefined &&
      !(resolvedConfig.arenaThemeId === 'monster_tamer' && hasCrossGimmicks)
    ) {
      resolvedConfig.biomeWeaponsOnly = true;
    }
  }
  if (resolvedConfig.preGameTrainingEnabled && configOverrides?.donationThreshold === undefined) {
    resolvedConfig.donationThreshold = getDefaultDonationThreshold(tributesPerDistrict, true);
  }
  const biomeModeDefaults = getBiomeModeDefaultVars(resolvedConfig.arenaThemeId, {
    tributesPerDistrict,
    archipelagoMode: resolvedConfig.archipelagoMode,
  });
  if (configOverrides?.finalEventWindowStart === undefined) {
    resolvedConfig.finalEventWindowStart = biomeModeDefaults.finalEventWindowStart;
  }
  if (configOverrides?.eventChance === undefined) {
    resolvedConfig.eventChance = biomeModeDefaults.eventChance;
  }
  if (configOverrides?.randomEncounterChance === undefined) {
    resolvedConfig.randomEncounterChance = biomeModeDefaults.randomEncounterChance;
  }
  if (configOverrides?.tributeEncounterChance === undefined) {
    resolvedConfig.tributeEncounterChance = biomeModeDefaults.tributeEncounterChance;
  }

  const sortedSetups = ensureUniqueRosterColors(
    [...setups].sort((a, b) =>
      a.district !== b.district ? a.district - b.district : a.slot - b.slot
    )
  );
  const isFullVictorQuell =
    sortedSetups.length > 0 && sortedSetups.every((s) => (s.pastWins ?? 0) > 0);

  const tributes: Record<string, TributeState> = {};
  const tributeOrder: string[] = [];

  const hungerThresholds = [30, 34, 38, 41, 45];
  const thirstThresholds = [4, 4, 5, 5, 6];

  for (const s of sortedSetups) {
    const combatStatPreference =
      s.str > s.dex ? 'strength' : s.dex > s.str ? 'dex' : 'either';

    tributes[s.id] = {
      id: s.id,
      district: s.district,
      slot: s.slot,
      name: s.name.trim(),
      pronouns: s.pronouns,
      morality: s.morality,
      courage: s.courage,
      avatarUrl: s.avatarUrl,
      nameColor: s.nameColor || '#60A5FA',
      initialStr: s.str,
      initialDex: s.dex,
      initialInt: s.int,
      initialCha: s.cha,
      str: s.str,
      dex: s.dex,
      int: s.int,
      cha: resolvedConfig.preGameTributeTraits?.[s.id]?.includes('heartbroken')
        ? Math.max(-2, s.cha - 1)
        : s.cha,
      combatStatPreference,
      alive: true,
      kills: 0,
      killedNames: [],
      randomEnemyKills: 0,
      randomEnemyKillsByType: {},
      deathOrder: null,
      causeOfDeath: null,
      deathPhaseLabel: null,
      killedById: null,
      location:
        resolvedConfig.arenaThemeId === 'capitol_city' &&
        (resolvedConfig.capitolMode ?? 'siege') === 'siege'
          ? 'field'
          : 'cornucopia',
      teamId: null,
      formerBetrayedIds: [],
      weaponId:
        resolvedConfig.arenaThemeId === 'halo_ring' && !resolvedConfig.noWeaponsOrArmor
          ? 'halo_combat_knife'
          : 'fists',
      weaponPoisoned: false,
      armorId:
        resolvedConfig.arenaThemeId === 'halo_ring' && !resolvedConfig.noWeaponsOrArmor
          ? 'halo_unsc_uniform'
          : 'none',
      hasWaterFilter: false,
      treatedFood: 0,
      untreatedFood: 0,
      untreatedGrooslingFood: 0,
      treatedWater: 2,
      untreatedWater: 0,
      bandages: 0,
      medicinalHerbs: 0,
      antipsychotics: 0,
      ointment: 0,
      antibiotics: 0,
      nightlockBerries: resolvedConfig.nightlockForAll ? 1 : 0,
      knowsNightlock: resolvedConfig.nightlockForAll,
      trap: null,
      trapDormant: false,
      pendingMineExplosion: false,
      hunger: 0,
      thirst: 0,
      hungerThreshold: hungerThresholds[Math.max(0, Math.min(4, s.str))] ?? 30,
      thirstThreshold: thirstThresholds[s.str] ?? 4,
      insanityPoints: 0,
      insanityThreshold: 4 + s.int,
      criticalInjuries: [],
      pendingCriticalDeath: false,
      pendingCriticalDeathIsSuicide: false,
      hasHerpes: resolvedConfig.herpesEnabled ? rollChance(0.16) : false,
      loverId: null,
      loverIds: [],
      wasEverInRomance: false,
      cheatedOnById: null,
      cheatedWithId: null,
      cheatedByAffairIds: [],
      cheatedOnByHistoryIds: [],
      cheatedWithHistory: [],
      brokeUpWithIds: [],
      dumpedByIds: [],
      hatedTributes: [],
      killedLoverOfIds: [],
      forgivenLoverKillerBetrayalIds: [],
      killedLoverDetails: [],
      killedAllyGrudges: [],
      sparedByIds: [],
      goodDeedsToward: {},
      permanentGoodDeedsToward: {},
      badDeedsToward: {},
      woundedByIds: [],
      affairPopularityBonus: 0,
      vendettaPopularityBonus: 0,
      spotlightPopularityBonus: 0,
      donationFund: 0,
      hasConcussionHearingLoss: false,
      hasSleepingSyrup: false,
      isCamouflaged: false,
      inTreeStandoffId: null,
      watchingTreeStandoffId: null,
      pastWins: s.pastWins ?? 0,
      victorQuellWins: s.victorQuellWins ?? 0,
      pastWinningBiomes: s.pastWinningBiomes ? [...s.pastWinningBiomes] : undefined,
      hasFurCloak: false,
      hasWaterCatchTarp: false,
      evolvingTraits:
        resolvedConfig.preGameTributeTraits?.[s.id]?.length
          ? Array.from(new Set(resolvedConfig.preGameTributeTraits[s.id]))
          : undefined,
      stats: createInitialCareerStats(
        Math.max(s.str, s.dex),
        (s.cha + 1) * (resolvedConfig.preGameTrainingEnabled ? 2 : 1)
      ),
    };
    tributeOrder.push(s.id);
  }

  const state: EngineState = {
    config: resolvedConfig,
    dayNumber: 1,
    pendingPhase: { type: 'day', dayNumber: 1, skipRandomEvent: true },
    tributes,
    tributeOrder,
    teams: {},
    cornucopiaWeapons: [],
    cornucopiaArmors: [],
    pendingMineHolderId: null,
    deathLog: [],
    deathsThisCycle: [],
    romanceHistory: [],
    orgyCount: 0,
    secretAffairs: [],
    endedSecretAffairIntimacy: [],
    arenaEventHistory: [],
    teamHistory: [],
    betrayalHistory: [],
    revengeHistory: [],
    storylines: [],
    nightGoodDeedsThisPhase: [],
    isNightPhase: false,
    isHeatwaveDay: false,
    isFoggy: false,
    isThunderstormPhase: false,
    isBloodMoon: false,
    gamemakerOverrides: {},
    gamemakerActionsUsed: {
      weather: false,
      arenaEvent: false,
      supplyDrop: false,
      twoVictorRule: false,
      log: [],
    },
    isFullVictorQuell,
    bloodMoonCount: 0,
    bloodMoonTotalKills: 0,
    direWolvesSlain: 0,
    finalEventOccurred: false,
    finalEventType: null,
    finalEventDisplayName: null,
    twoSameDistrictVictorsRuleActive: false,
    sameDistrictRuleRevoked: false,
    gamemakerTwoVictorOutcome: null,
    preGameRelationsApplied: false,
    treeStandoffs: [],
    lastFallenIntoMuttsOrFish: null,
    gameOver: false,
    victorIds: [],
    victoryMessage: '',
    achievementFlags: {
      startingTributeCount: tributeOrder.length,
      bloodbathDeaths: 0,
      isFullVictorQuell,
    },
    inBloodbathPhase: !resolvedConfig.preGameTrainingEnabled,
    inFinalePhase: false,
  };

  // Build Past Game Relationships & Grudges lookup (active in Victor Quells unless disabled, or whenever toggled ON)
  const pastGameBondsActive =
    resolvedConfig.pastGameRelationshipsEnabled !== undefined
      ? Boolean(resolvedConfig.pastGameRelationshipsEnabled)
      : Boolean(resolvedConfig.victorQuellEnabled) || isFullVictorQuell;

  if (pastGameBondsActive) {
    try {
      const hofStore = loadHallOfFame();
      const idByNameKey = new Map<string, string>();
      for (const id of tributeOrder) {
        const k = tributes[id]?.name.trim().toLowerCase();
        if (k) idByNameKey.set(k, id);
      }
      const bestFriends: Record<string, string[]> = {};
      const trueLoves: Record<string, string[]> = {};
      const archnemeses: Record<string, string[]> = {};
      const predators: Record<string, string[]> = {};

      for (const id of tributeOrder) {
        const k = tributes[id]?.name.trim().toLowerCase();
        if (!k) continue;
        const rec = hofStore.tributes[k];
        if (!rec) continue;
        const bonds = getTributeCareerBonds(rec);
        const mapIds = (arr: { key: string }[]) =>
          arr
            .map((b) => idByNameKey.get(b.key))
            .filter((oid): oid is string => Boolean(oid) && oid !== id);
        const bf = mapIds(bonds.bestFriends);
        const tl = mapIds(bonds.trueLoves);
        const an = mapIds(bonds.archnemeses);
        const pr = mapIds(bonds.predators);
        if (bf.length > 0) bestFriends[id] = bf;
        if (tl.length > 0) trueLoves[id] = tl;
        if (an.length > 0) archnemeses[id] = an;
        if (pr.length > 0) predators[id] = pr;
      }

      state.pastBondsLookup = {
        active: true,
        bestFriends,
        trueLoves,
        archnemeses,
        predators,
      };
    } catch {
      // Ignore storage access errors in headless/restricted environments
    }
  }

  setCurrentHateClock(0, 'Pre-Game');
  setActiveArenaStealthBonus(getArenaTheme(resolvedConfig.arenaThemeId).terrain.stealthBonus);
  setActiveBiomeWeaponsOnly(Boolean(resolvedConfig.biomeWeaponsOnly));
  initGodzillaEcosystem(state, Math.random);
  initArcticThingIfNeeded(state);
  try {
    const biomeCeremonyPage = initBiomeMechanics(
      state,
      Math.random,
      () => nextId('log'),
      buildRosterSnapshot
    );
    const hasMixedGimmicks = hasCrossBiomeGimmickPool(state);
    const crossBiomePage = initCrossBiomeMechanics(
      state,
      Math.random,
      () => nextId('log'),
      buildRosterSnapshot
    );
    const originPage =
      crossBiomePage ??
      (hasMixedGimmicks
        ? null
        : assignSuperpowersAndBuildPage(
            state,
            Math.random,
            () => nextId('log'),
            buildRosterSnapshot
          )) ??
      biomeCeremonyPage;

    applyBiomeFactionStartingTeams(state);

    if (resolvedConfig.preGameTrainingEnabled) {
      const trainingPage = runPreGameTrainingPhase(state, {
        buildRosterSnapshot,
        buildTeamsSnapshot,
        buildCurrentRomancesSnapshot,
      });
      if (originPage) {
        trainingPage.entries = [...originPage.entries, ...trainingPage.entries];
        trainingPage.title = `${originPage.title} & ${trainingPage.title}`;
        trainingPage.isOriginStoriesPage = true;
        if (originPage.isMixedGimmicksPage) {
          trainingPage.isMixedGimmicksPage = true;
          trainingPage.gimmickRosterSummary = originPage.gimmickRosterSummary;
        }
        if (originPage.isMonsterStarterPage) {
          trainingPage.isMonsterStarterPage = true;
        }
      }
      trainingPage.biomeMapOverlay = buildBiomeMapOverlay(state);
      trainingPage.startBiomeMapOverlay = buildBiomeMapOverlay(state);
      return { engineState: state, initialPage: trainingPage };
    }

    if (originPage) {
      state.pendingPhase = { type: 'bloodbath', dayNumber: 1 };
      state.inBloodbathPhase = false;
      return { engineState: state, initialPage: originPage };
    }

    const bloodbathPage = runBloodbathPhase(state);
    return { engineState: state, initialPage: bloodbathPage };
  } finally {
    setActiveArenaStealthBonus(0);
    setActiveBiomeWeaponsOnly(false);
  }
}



function runBloodbathPhase(state: EngineState): SimulationPage {
  state.inBloodbathPhase = true;
  state.pendingPhase = { type: 'day', dayNumber: 1, skipRandomEvent: true };

  // Capture start-of-phase state before any bloodbath events unfold
  const startRosterSnapshot = buildRosterSnapshot(state);
  const startTeamsSnapshot = buildTeamsSnapshot(state);
  const startRomancesSnapshot = buildCurrentRomancesSnapshot(state);
  const startBiomeMapOverlay = buildBiomeMapOverlay(state);

  // Run Bloodbath (Day 1)
  const logs: LogEntry[] = createTrackedLogs(state);
  const phaseLabel = 'The Bloodbath';

  setActiveComicCombatContext(
    state.config.arenaThemeId,
    false,
    state.comicWorldState?.lanternDecree?.id ?? null
  );
  syncXavierTeamworkFlags(state);
  syncGreenLanternPhaseState(state);
  syncBatmanGothamPhaseState(state);

  // CAPITOL CO-OP SIEGE MODE: Star Squad 451 Deployment Drop in Pod-Mined Marble Boulevards (field)
  if (isCapitolSiegeMode(state)) {
    initCapitolSiegeState(state, Math.random);
    const livingAll = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive);
    if (livingAll.length > 0) {
      const commander = [...livingAll].sort((a, b) => b.int + b.cha - (a.int + a.cha))[0];
      state.teams = {
        star_squad_rebellion: {
          id: 'star_squad_rebellion',
          leaderId: commander.id,
          memberIds: livingAll.map((t) => t.id),
          location: 'field',
          trap: null,
        },
      };
      for (const t of livingAll) {
        t.teamId = 'star_squad_rebellion';
        t.location = 'field';
      }
      const { roleCounts, holoHolders, medics } = assignCapitolSiegeRoles(
        state,
        livingAll,
        Math.random,
        refreshTributeBiomeTags
      );
      logs.push({
        id: nextId('log'),
        category: 'arena',
        locationId: 'field',
        text: `STAR SQUAD 451 DEPLOYMENT — District 13 hovercraft drop all ${livingAll.length} tributes together into the Pod-Mined Marble Boulevards behind the Outer Capitol Barricades under ${commander.name}’s command! Every tribute unites as one Rebel Strike Force to fight through Capitol soldiers, mutts, and Gamemaker pods to storm President Snow’s Mansion.`,
        involvedIds: [commander.id],
      });
      logs.push({
        id: nextId('log'),
        category: 'supply',
        locationId: 'field',
        text: `REBEL SQUAD ROLES ASSIGNED: ${roleCounts.vanguard} Shock Trooper${roleCounts.vanguard === 1 ? '' : 's'} (heavy rifles & ballistic armor), ${roleCounts.medic} Field Medic${roleCounts.medic === 1 ? '' : 's'} (trauma kits & antipsychotics), ${roleCounts.engineer} Pod Sapper${roleCounts.engineer === 1 ? '' : 's'} (Holo-Map disarm gear), ${roleCounts.scout} Recon Marksman${roleCounts.scout === 1 ? '' : 's'} (cloaks & precision bows), ${roleCounts.propo} Propo Officer${roleCounts.propo === 1 ? '' : 's'} (Rebellion supply drops & morale), and ${roleCounts.demolitions} Breacher${roleCounts.demolitions === 1 ? '' : 's'} (explosives & rations).`,
        involvedIds: [],
      });
      if (holoHolders.length > 0) {
        logs.push({
          id: nextId('log'),
          category: 'supply',
          locationId: 'field',
          text: `${formatTributeNames(holoHolders)} activate${holoHolders.length === 1 ? 's' : ''} the Rebel Holo-Map (armed with the emergency "Nightlock, Nightlock, Nightlock" self-destruct charge)${medics.length > 0 ? `, while Field Medic${medics.length === 1 ? '' : 's'} ${formatTributeNames(medics)} check bandages, antibiotics, and antipsychotic vials` : ''}.`,
          involvedIds: [...holoHolders.map((h) => h.id), ...medics.map((m) => m.id)],
        });
      }
    }
    state.inBloodbathPhase = false;
    state.achievementFlags.bloodbathDeaths = 0;
    refreshAllTributePeaks(state);
    state.arenaEventHistory.push({
      id: nextId('evt'),
      name: 'Star Squad 451 Deployment',
      phaseLabel: 'Day 1',
      locationLabel: getArenaTheme(state.config.arenaThemeId).locationLabels.field,
      isFinalEvent: false,
      deathsCount: 0,
      deadTributeNames: [],
    });
    syncStorylinesAfterPhase(state, logs, 'Star Squad Deployment', {
      awardPhaseBuzz: false,
      allowBroadcasts: true,
    });
    const deployedRoster = buildRosterSnapshot(state);
    const deployedTeams = buildTeamsSnapshot(state);
    const deployedOverlay = buildBiomeMapOverlay(state);
    return {
      id: nextId('page'),
      kind: 'bloodbath',
      title: 'Star Squad 451 Deployment — Day 1',
      subtitle: 'All tributes deploy into the Pod-Mined Marble Boulevards as one Rebel Strike Force marching on President Snow’s Mansion.',
      dayNumber: 1,
      arenaThemeId: state.config.arenaThemeId ?? 'capitol_city',
      activeWeather: {
        hazardName: 'Star Squad 451 Deployment',
        hazardLocation: 'field',
        hazardLocations: ['field'],
        hazardEventId: 'bloodbath',
      },
      entries: [...logs],
      rosterSnapshot: deployedRoster,
      teamsSnapshot: deployedTeams,
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
      startRosterSnapshot: deployedRoster,
      startTeamsSnapshot: deployedTeams,
      startRomancesSnapshot,
      startOrangeEventTributeIds: [],
      storylinesSnapshot: buildStorylinesSnapshot(state),
      kaijuMapState: buildKaijuMapStateSnapshot(state),
      kaijuLedgerSnapshot: buildKaijuLedgerSnapshot(state),
      biomeMapOverlay: deployedOverlay,
      startBiomeMapOverlay: deployedOverlay,
    };
  }

  applyPreGameRelationships(state, logs);
  formInitialTeams(state);
  spawnCornucopiaLoot(state);
  initCornucopiaHaloVehicles(state);

  // Arctic Horror Station: announce pre-lockdown Patient Zero assimilations at the start of the Bloodbath
  if (state.config.arenaThemeId === 'arctic_station') {
    const patientZeros = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t && t.alive && t.isAssimilatedThing && t.thingIsPatientZero);
    for (const pz of patientZeros) {
      const how =
        pz.thingAssimilatedHow ??
        'was secretly assimilated before Outpost 31 sealed its blast doors';
      const detail = how.charAt(0).toLowerCase() + how.slice(1);
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        locationId: 'cornucopia',
        text: `PATIENT ZERO — Before Outpost 31 locked down, ${pz.name} ${detail}. The Thing now walks among the crew wearing ${pz.name}'s face.`,
        involvedIds: [pz.id],
        assimilatedIds: [pz.id],
      });
    }
  }

  // Announce initial alliances
  const teamList = Object.values(state.teams);
  if (teamList.length > 0) {
    for (const tm of teamList) {
      const leader = state.tributes[tm.leaderId];
      const members = tm.memberIds.map((id) => state.tributes[id].name);
      const corpsSuffix = tm.id.startsWith('gl_corps_') ? tm.id.slice('gl_corps_'.length) : null;
      const corpsMeta = corpsSuffix ? getLanternCorpsDisplayMeta(corpsSuffix) : null;
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: corpsMeta
          ? `LANTERN CORPS ALLIANCE — The ${corpsMeta.corpsName} unites before the gong under ${leader.name} (${formatNameList(members)})!`
          : `Before the gong sounds, an alliance forms led by ${leader.name} (${formatNameList(members)}).`,
        involvedIds: tm.memberIds,
      });
    }
  }

  if (state.config.arenaThemeId === 'labyrinth_maze') {
    ensureLabyrinthInitialized(state, Math.random);
  }

  // Launch platforms rise & countdown begins (each tribute has 0.5% chance to step off early before or after "1...")
  const isClassicHub = (state.config.arenaThemeId ?? 'classic') === 'classic';
  const isLabyrinthBloodbath = state.config.arenaThemeId === 'labyrinth_maze';
  logs.push({
    id: nextId('log'),
    category: 'system',
    text: isLabyrinthBloodbath
      ? `One by one, the tributes are raised up through the launch tubes into the Ring 0 Entry Courtyard at the rim of The Shifting Labyrinth, surrounded by bronze weapon racks and towering limestone arches.`
      : `One by one, the tributes are raised up through the launch tubes onto their metal platforms surrounding ${isClassicHub ? 'the golden Cornucopia' : locText(state, 'cornucopia')}.`,
  });
  logs.push({
    id: nextId('log'),
    category: 'system',
    text: `The sixty-second countdown begins across the arena.`,
  });

  const earlyPodiumBeforeOne: TributeState[] = [];
  const earlyPodiumAfterOne: TributeState[] = [];
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (t && t.alive && !(t.isAssimilatedThing && !t.thingExposed) && rollChance(0.005)) {
      if (rollChance(0.5)) {
        earlyPodiumBeforeOne.push(t);
      } else {
        earlyPodiumAfterOne.push(t);
      }
    }
  }

  const triggerPodiumMineDeath = (t: TributeState): void => {
    if (!t.alive) return;
    const tp = getPronouns(t);
    const messages: string[] = [];
    if (t.int <= 0) {
      messages.push(
        `Completely forgetting about the countdown, ${t.name} casually steps right off ${tp.poss} platform—setting off the hidden landmine and blowing ${tp.refl} up instantly!`,
        `${t.name} forgets to wait for the gong and walks straight off ${tp.poss} launch plate, triggering the landmine beneath ${tp.obj}!`
      );
    }
    if (t.dex <= 0) {
      messages.push(
        `${t.name} drops ${tp.poss} district token and lunges clumsily off ${tp.poss} platform to catch it, setting off the podium landmine in a fatal blast!`,
        `Losing ${tp.poss} balance on the metal plate, ${t.name} stumbles right off the platform and sets off the landmine!`
      );
    }
    if (t.courage === 'cowardly') {
      messages.push(
        `Overwhelmed by terror as the countdown ticks down, ${t.name} faints dead away and tumbles off ${tp.poss} platform onto the landmine!`,
        `Shaking uncontrollably on the platform, ${t.name} loses ${tp.poss} balance in a panic and falls off onto the podium landmine!`
      );
    }
    if (t.courage === 'brave') {
      messages.push(
        `Too eager and jumpy to wait for the gong, ${t.name} leaps off ${tp.poss} platform too early and triggers the landmine beneath ${tp.obj}!`,
        `Impatient for the fight to begin, ${t.name} springs forward a split second too soon and sets off ${tp.poss} podium landmine!`
      );
    }
    if (messages.length === 0) {
      messages.push(
        `Misjudging the countdown, ${t.name} steps off ${tp.poss} platform too early and sets off a lethal podium landmine!`,
        `Startled by a sudden sound from the arena, ${t.name} shifts a foot off ${tp.poss} platform and detonates the landmine!`
      );
    }
    recordHazardEncounter(t);
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom(messages),
      involvedIds: [t.id],
    });
    destroyHalfItemsFromMineBlast(t);
    killTribute(state, t, 'stepped off the launch podium early and set off a landmine', phaseLabel, logs);
  };

  beginDeferredRespects(state);

  for (const count of [3, 2, 1] as const) {
    if (count === 1 && !isOriginalCapitolArena(state)) {
      for (const earlyT of earlyPodiumBeforeOne) {
        triggerPodiumMineDeath(earlyT);
      }
    }
    logs.push({
      id: nextId('log'),
      category: 'system',
      text: `${count}...`,
    });
    if (count === 1 && !isOriginalCapitolArena(state)) {
      for (const earlyT of earlyPodiumAfterOne) {
        triggerPodiumMineDeath(earlyT);
      }
    }
  }
  logs.push({
    id: nextId('log'),
    category: 'system',
    text: `The gong sounds—the Hunger Games have begun!`,
  });

  if (checkSameTeamOrEndgame(state, logs, phaseLabel)) {
    endDeferredRespectsAndFlush(state, logs);
    syncStorylinesAfterPhase(state, logs, phaseLabel, {
      awardPhaseBuzz: false,
      allowBroadcasts: false,
    });
    ensureVictorAnnouncementLogged(state, logs);
    const initialPage: SimulationPage = {
      id: nextId('page'),
      kind: 'bloodbath',
      title: 'The Bloodbath — Day 1',
      subtitle: `Tributes launch off their pedestals around ${locText(state, 'cornucopia')}.`,
      dayNumber: 1,
      arenaThemeId: state.config.arenaThemeId ?? 'classic',
      entries: [...logs],
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
      startRosterSnapshot,
      startTeamsSnapshot,
      startRomancesSnapshot,
      startOrangeEventTributeIds: [],
      storylinesSnapshot: buildStorylinesSnapshot(state),
      victorIds: state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined,
    };
    return initialPage;
  }

  const parties = getActiveParties(state);
  const runners: TributeState[][] = [];
  const swipersAll: TributeState[] = [];
  const fightersAll: TributeState[] = [];
  const fighterParties: TributeState[][] = [];

  for (const party of parties) {
    const leader = getPartyLeader(state, party);
    let dec = getBloodbathDecision(party.length, leader.courage);
    if (state.config.arenaThemeId === 'arctic_station') {
      // Arctic Horror: Outpost 31 lockdown starts with tense scrambling, not a mass slaughter.
      // Vast majority scatter or swipe gear and run; very few stay to fight!
      const rArc = Math.random();
      if (dec === 'fight') {
        dec = rArc < 0.1 ? 'fight' : rArc < 0.52 ? 'swipe' : 'run';
      } else if (dec === 'swipe' && rArc < 0.22) {
        dec = 'run';
      }
    } else if (state.config.arenaThemeId === 'godzilla_tokyo') {
      // Godzilla Tokyo: giant Kaiju roar overhead—tributes prioritize fleeing & grabbing gear over Bloodbath slaughter
      const rGz = Math.random();
      if (dec === 'fight') {
        dec = rGz < 0.25 ? 'fight' : rGz < 0.62 ? 'swipe' : 'run';
      } else if (dec === 'swipe' && rGz < 0.18) {
        dec = 'run';
      }
    }
    if (dec === 'run') {
      runners.push(party);
    } else if (dec === 'swipe') {
      swipersAll.push(...party);
    } else {
      fightersAll.push(...party);
      fighterParties.push(party);
    }
  }

  const bloodbathHubPhrase = isLabyrinthBloodbath
    ? 'the Ring 0 Entry Courtyard supply cache'
    : locText(state, 'cornucopia');

  if (swipersAll.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'movement',
      text: state.config.noWeaponsOrArmor
        ? `${formatTributeNames(swipersAll)} ${pv(swipersAll, 'dashes', 'dash')} toward ${bloodbathHubPhrase} to swipe medical supplies and flee.`
        : `${formatTributeNames(swipersAll)} ${pv(swipersAll, 'dashes', 'dash')} toward ${bloodbathHubPhrase} to swipe a weapon and flee.`,
      involvedIds: swipersAll.map((p) => p.id),
    });
  }

  for (const fParty of fighterParties) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `${formatTributeNames(fParty)} ${pv(fParty, 'charges', 'charge')} straight into ${bloodbathHubPhrase} to fight for control!`,
      involvedIds: fParty.map((p) => p.id),
    });
  }

  const isOrigArena = isOriginalCapitolArena(state);
  const outerRegions: LocationId[] = isOrigArena
    ? ['cornucopia']
    : isLabyrinthBloodbath
    ? ['forest']
    : ['forest', 'field', 'lake'];
  const runnersByDest: Record<LocationId, TributeState[]> = {
    cornucopia: [],
    forest: [],
    field: [],
    lake: [],
  };
  for (const rParty of runners) {
    const dest = pickRandom(outerRegions);
    setPartyLocation(state, rParty, dest);
    runnersByDest[dest].push(...rParty);
  }
  for (const dest of outerRegions) {
    const group = runnersByDest[dest];
    if (group.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: isOrigArena
          ? `${formatTributeNames(group)} ${pv(group, 'pulls', 'pull')} back from the central weapon pile toward the marble walls of ${locText(state, 'cornucopia')}.`
          : isLabyrinthBloodbath
          ? `${formatTributeNames(group)} ${pv(group, 'breaks', 'break')} away from the Entry Courtyard supply cache and ${pv(group, 'slips', 'slip')} into the Ring 0 stone arches.`
          : `${formatTributeNames(group)} ${pv(group, 'retreats', 'retreat')} immediately from ${locText(state, 'cornucopia')} into ${locText(state, dest)}.`,
        involvedIds: group.map((p) => p.id),
      });
    }
  }

  // Swipers grab weapons & supplies in DEX order (25% fail to grab a weapon; independent 25% chance to grab bandages).
  // Fighters grab weapons during Round 1 of the Cornucopia fight based on DEX comparisons.
  const orderedSwipers = shuffle([...swipersAll]).sort((a, b) => b.dex - a.dex);
  const grabGroups = new Map<
    string,
    {
      weaponText: string;
      armorText: string;
      hasMed: boolean;
      tributes: TributeState[];
    }
  >();
  const medOnlySwipers: TributeState[] = [];
  const emptyHandedSwipers: TributeState[] = [];
  const isHaloBloodbath = state.config.arenaThemeId === 'halo_ring';

  for (const sw of orderedSwipers) {
    let grabbedWeaponText = '';
    let grabbedArmorText = '';
    if (!state.config.noWeaponsOrArmor && rollChance(isHaloBloodbath ? 0.84 : 0.75)) {
      const usable = state.cornucopiaWeapons.filter((wId) => canUseWeapon(sw, wId));
      if (usable.length > 0) {
        const picked = pickRandom(usable);
        const idx = state.cornucopiaWeapons.indexOf(picked);
        if (idx >= 0) state.cornucopiaWeapons.splice(idx, 1);
        sw.weaponId = picked;
        grabbedWeaponText = formatWeaponWithArticle(picked);
      }
    }

    if (
      isHaloBloodbath &&
      !state.config.noWeaponsOrArmor &&
      state.cornucopiaArmors.length > 0 &&
      rollChance(0.52)
    ) {
      const currentArmorTier = ARMORS[sw.armorId]?.tier ?? 0;
      const upgrades = state.cornucopiaArmors.filter(
        (aId) => (ARMORS[aId]?.tier ?? 0) > currentArmorTier
      );
      if (upgrades.length > 0) {
        const pickedArmor = pickRandom(upgrades);
        const aIdx = state.cornucopiaArmors.indexOf(pickedArmor);
        if (aIdx >= 0) state.cornucopiaArmors.splice(aIdx, 1);
        sw.armorId = pickedArmor;
        if (pickedArmor === 'halo_mjolnir_plate') {
          ensureHaloTributeState(sw).energyShieldUp = true;
        }
        grabbedArmorText = ARMORS[pickedArmor]?.name ?? 'armor';
      }
    }

    const grabbedMed = rollChance(0.25);
    if (grabbedMed) {
      sw.bandages += 1;
    }

    if (grabbedWeaponText || grabbedArmorText) {
      const key = `${grabbedWeaponText}|${grabbedArmorText}|${grabbedMed ? 'med' : 'nomed'}`;
      const existing = grabGroups.get(key);
      if (existing) {
        existing.tributes.push(sw);
      } else {
        grabGroups.set(key, {
          weaponText: grabbedWeaponText,
          armorText: grabbedArmorText,
          hasMed: grabbedMed,
          tributes: [sw],
        });
      }
    } else if (grabbedMed) {
      medOnlySwipers.push(sw);
    } else {
      emptyHandedSwipers.push(sw);
    }
  }

  for (const grp of grabGroups.values()) {
    const names = formatTributeNames(grp.tributes);
    const eachStr = grp.tributes.length > 1 ? 'each ' : '';
    const verb = pv(grp.tributes, 'snatches', 'snatch');
    const lootItems: string[] = [];
    if (grp.weaponText) lootItems.push(grp.weaponText);
    if (grp.armorText) lootItems.push(grp.armorText);
    if (grp.hasMed) lootItems.push('bandages');
    const lootPhrase =
      lootItems.length === 1
        ? lootItems[0]
        : lootItems.length === 2
        ? `${lootItems[0]} and ${lootItems[1]}`
        : `${lootItems[0]}, ${lootItems[1]}, and ${lootItems[2]}`;
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${names} ${eachStr}${verb} ${lootPhrase} from ${bloodbathHubPhrase}.`,
      involvedIds: grp.tributes.map((t) => t.id),
    });
  }
  if (medOnlySwipers.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: state.config.noWeaponsOrArmor
        ? `${formatTributeNames(medOnlySwipers)} ${pv(medOnlySwipers, 'manages', 'manage')} to swipe bandages from ${locText(state, 'cornucopia')} in the scramble.`
        : `${formatTributeNames(medOnlySwipers)} ${pv(medOnlySwipers, 'fails', 'fail')} to grab a weapon in the scramble, but ${pv(medOnlySwipers, 'manages', 'manage')} to swipe bandages from ${locText(state, 'cornucopia')}.`,
      involvedIds: medOnlySwipers.map((t) => t.id),
    });
  }
  if (emptyHandedSwipers.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'movement',
      text: state.config.noWeaponsOrArmor
        ? `${formatTributeNames(emptyHandedSwipers)} ${pv(emptyHandedSwipers, 'darts', 'dart')} into ${locText(state, 'cornucopia')}, but ${pv(emptyHandedSwipers, 'fails', 'fail')} to swipe any supplies in the chaos.`
        : `${formatTributeNames(emptyHandedSwipers)} ${pv(emptyHandedSwipers, 'darts', 'dart')} into ${locText(state, 'cornucopia')}, but ${pv(emptyHandedSwipers, 'fails', 'fail')} to grab a weapon in the chaos.`,
      involvedIds: emptyHandedSwipers.map((t) => t.id),
    });
  }
  refreshAllTributePeaks(state);

  // Determine which swipers escape immediately (dex > all fighters) vs forced into round 1
  const maxFighterDex =
    fightersAll.length > 0 ? Math.max(...fightersAll.map((f) => f.dex)) : -99;

  const immediateEscapingSwipers: TributeState[] = [];
  const engagedSwipers: TributeState[] = [];

  for (const sw of swipersAll) {
    if (fightersAll.length === 0 || sw.dex > maxFighterDex) {
      immediateEscapingSwipers.push(sw);
    } else {
      engagedSwipers.push(sw);
    }
  }

  // Group immediate escaping swipers by team so teammates stay in same region
  const swiperEscapeTeamMap = new Map<string, LocationId>();
  const escapedByDest: Record<LocationId, TributeState[]> = {
    cornucopia: [],
    forest: [],
    field: [],
    lake: [],
  };
  for (const sw of immediateEscapingSwipers) {
    let dest: LocationId;
    if (sw.teamId && swiperEscapeTeamMap.has(sw.teamId)) {
      dest = swiperEscapeTeamMap.get(sw.teamId)!;
    } else {
      dest = pickRandom(outerRegions);
      if (sw.teamId) swiperEscapeTeamMap.set(sw.teamId, dest);
    }
    setTributeLocation(sw, dest);
    if (sw.teamId && state.teams[sw.teamId]) {
      state.teams[sw.teamId].location = dest;
    }
    escapedByDest[dest].push(sw);
  }
  for (const dest of outerRegions) {
    const group = escapedByDest[dest];
    if (group.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: isOrigArena
          ? `With superior speed, ${formatTributeNames(group)} ${pv(group, 'breaks', 'break')} away from the central melee to the outer sand of ${locText(state, 'cornucopia')} before the clash intensifies.`
          : isLabyrinthBloodbath
          ? `With superior speed, ${formatTributeNames(group)} ${pv(group, 'breaks', 'break')} clear of the Entry Courtyard melee and ${pv(group, 'slips', 'slip')} into the Ring 0 stone arches before fighting erupts.`
          : `With superior speed, ${formatTributeNames(group)} ${pv(group, 'escapes', 'escape')} ${locText(state, 'cornucopia')} into ${locText(state, dest)} before fighting erupts.`,
        involvedIds: group.map((t) => t.id),
      });
    }
  }

  // Check if engaged swipers still fight if there are fighters
  const deathsBeforeBloodbathClash = state.deathLog.length;
  let bloodbathWinners: TributeState[] = [];
  let hadBloodbathFighting = false;
  const bloodbathFledIdSet = new Set<string>(immediateEscapingSwipers.map((sw) => sw.id));
  if (fightersAll.length > 0 || engagedSwipers.length > 0) {
    const result = resolveCornucopiaFight(
      state,
      fightersAll,
      engagedSwipers,
      logs,
      phaseLabel,
      {
        allowCornucopiaMidLoot: true,
        escapeLocations: outerRegions,
        teamEscapeMap: swiperEscapeTeamMap,
        isBloodbath: true,
      }
    );
    bloodbathWinners = result.winningParty;
    hadBloodbathFighting = result.hadFighting;
    for (const fid of result.fledIds) bloodbathFledIdSet.add(fid);
  }

  // Experience Bloodbath insanity check (50% for everyone who swiped or fought) — only if at least 5 kills occurred
  const bloodbathKills = state.deathLog
    .slice(deathsBeforeBloodbathClash)
    .filter((d) => Boolean(d.killerId)).length;
  if (bloodbathKills >= 5) {
    const bloodbathParticipants = [...swipersAll, ...fightersAll].filter((t) => t.alive);
    for (const p of bloodbathParticipants) {
      if (rollChance(0.5)) {
        addInsanityPoints(
          state,
          p,
          1,
          `The carnage of the Bloodbath shakes ${p.name}`,
          logs,
          phaseLabel
        );
      }
    }
  }

  // Winner stocks up on everything at the Cornucopia (including wounded teammates whose team secured the Cornucopia,
  // excluding any tribute who already fled the Cornucopia earlier in the Bloodbath)
  const finalBloodbathWinners: TributeState[] = [];
  const seenBbWinnerIds = new Set<string>();
  for (const w of bloodbathWinners) {
    if (!w.alive || w.location !== 'cornucopia' || bloodbathFledIdSet.has(w.id)) continue;
    if (!seenBbWinnerIds.has(w.id)) {
      seenBbWinnerIds.add(w.id);
      finalBloodbathWinners.push(w);
    }
    if (w.teamId && state.teams[w.teamId]) {
      for (const tm of getTeamMembers(state, w.teamId)) {
        if (
          tm.alive &&
          tm.location === 'cornucopia' &&
          !bloodbathFledIdSet.has(tm.id) &&
          !seenBbWinnerIds.has(tm.id)
        ) {
          seenBbWinnerIds.add(tm.id);
          finalBloodbathWinners.push(tm);
        }
      }
    }
  }
  if (finalBloodbathWinners.length > 0) {
    const leader = getPartyLeader(state, finalBloodbathWinners);
    const ordered = [
      leader,
      ...shuffle(finalBloodbathWinners.filter((w) => w.id !== leader.id)),
    ];

    for (const w of ordered) {
      w.stats.wonBloodbathFullLoot = true;
      const wRes = chooseBestWeaponFromPool(w, state.cornucopiaWeapons, true);
      if (wRes.chosenId !== w.weaponId) {
        w.weaponId = wRes.chosenId;
        w.weaponPoisoned = false;
      }
      state.cornucopiaWeapons = wRes.remainingPool;

      const aRes = chooseBestArmorFromPool(w, state.cornucopiaArmors);
      w.armorId = aRes.chosenId;
      state.cornucopiaArmors = aRes.remainingPool;
      if (state.config.arenaThemeId === 'halo_ring') {
        if (w.weaponId === 'fists' && !state.config.noWeaponsOrArmor) {
          equipOptimalHaloWeapons(w, [rollHaloWeaponId()]);
        }
        sanitizeHaloDualWield(w);
        if (w.armorId === 'halo_mjolnir_plate') {
          ensureHaloTributeState(w).energyShieldUp = true;
        }
        addHaloGrenade(w, rollHaloGrenadeId());
        if (rollChance(hasHaloSkull(state, 'catch') ? 0.9 : 0.55)) {
          addHaloGrenade(w, rollHaloGrenadeId());
        }
        if (rollChance(0.65)) {
          addHaloEquipment(w, rollHaloEquipmentId());
        }
      }

      w.bandages += 2;
      addFoodToTribute(w, 15, true);
      w.treatedWater = 2;
      w.untreatedWater = 0;
    }

    if (state.config.arenaThemeId === 'halo_ring') {
      tryClaimCornucopiaHaloVehicle(
        state,
        ordered,
        logs,
        () => nextId('log'),
        'after winning the Bloodbath'
      );
    }

    const mineHolder = [...ordered].sort((a, b) => b.int - a.int)[0];
    const skipMinesChance =
      mineHolder.int <= -2
        ? 0.6
        : mineHolder.int === -1
        ? 0.7
        : mineHolder.int === 0
        ? 0.8
        : mineHolder.int === 1
        ? 0.9
        : 0;
    const bbGearPart = state.config.noWeaponsOrArmor
      ? '5 days of rations'
      : 'the best weapons and armor, 5 days of rations';
    const skipsMines =
      state.config.podiumMinesEnabled === false ||
      isOriginalCapitolArena(state) ||
      (skipMinesChance > 0 && rollChance(skipMinesChance));
    if (skipsMines) {
      state.pendingMineHolderId = null;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text:
          state.config.podiumMinesEnabled === false || isOriginalCapitolArena(state)
            ? `${formatTributeNames(ordered)} ${pv(ordered, 'claims', 'claim')} control of ${locText(state, 'cornucopia')}, seizing ${bbGearPart}, and bandages.`
            : `${formatTributeNames(ordered)} ${pv(ordered, 'claims', 'claim')} victory at ${locText(state, 'cornucopia')}, stocking up on ${bbGearPart}, and bandages (${mineHolder.name} thinks better of it and leaves the mines behind).`,
        involvedIds: ordered.map((w) => w.id),
      });
    } else {
      state.pendingMineHolderId = mineHolder.id;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${formatTributeNames(ordered)} ${pv(ordered, 'claims', 'claim')} victory at ${locText(state, 'cornucopia')}, stocking up on ${bbGearPart}, bandages, and mines (${mineHolder.name} takes the mines).`,
        involvedIds: ordered.map((w) => w.id),
      });
    }

    if (hadBloodbathFighting) {
      const winnerNames = formatTributeNames(ordered);
      const hubShort = hubShortName(state);
      const spotlightMoment =
        ordered.length === 1
          ? `${winnerNames} dominates the Bloodbath clash and seizes the ${hubShort} spoils, captivating Capitol sponsors.`
          : `${winnerNames} dominate the Bloodbath clash and seize the ${hubShort} spoils, captivating Capitol sponsors.`;
      awardCombinedSponsorSpotlight(state, ordered, spotlightMoment, logs, [], 3);
    }

    tryTreatAllCriticalInjuriesImmediate(state, ordered, logs, phaseLabel);
  }

  finalizePendingCriticalDeaths(state, logs, phaseLabel, undefined, (allies, fallen) =>
    lootDefeatedLosers(state, allies, fallen, logs, phaseLabel)
  );
  consolidateFallenLootLogs(logs);
  state.inBloodbathPhase = false;
  state.achievementFlags.bloodbathDeaths = state.deathLog.length;
  checkSameTeamOrEndgame(state, logs, phaseLabel);
  endDeferredRespectsAndFlush(state, logs);

  if (!state.gameOver) {
    const livingWinners = finalBloodbathWinners.filter((w) => w.alive);
    if (livingWinners.length > 0) {
      if (isLabyrinthBloodbath) {
        // In The Shifting Labyrinth, everyone begins in Ring 0 (Entry Courtyard) — never Ring 4 (Inner Sanctum)!
        for (const w of livingWinners) {
          if (!w.biomeState) w.biomeState = {};
          w.biomeState.labyrinthProgress = Math.max(w.biomeState.labyrinthProgress ?? 0, 12);
          w.biomeState.labyrinthRing = 0;
        }
        setPartyLocation(state, livingWinners, 'forest');
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${formatTributeNames(livingWinners)} ${pv(livingWinners, 'packs', 'pack')} ${livingWinners.length === 1 ? getPronouns(livingWinners[0]).poss : 'their'} Entry Courtyard spoils and ${pv(livingWinners, 'presses', 'press')} into the outer corridors of Ring 0.`,
          involvedIds: livingWinners.map((w) => w.id),
        });
      } else if (!isOrigArena && rollChance(0.5)) {
        const dest = pickRandom(outerRegions);
        setPartyLocation(state, livingWinners, dest);
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${formatTributeNames(livingWinners)} ${pv(livingWinners, 'packs', 'pack')} ${livingWinners.length === 1 ? getPronouns(livingWinners[0]).poss : 'their'} spoils and ${pv(livingWinners, 'heads', 'head')} into ${locText(state, dest)}.`,
          involvedIds: livingWinners.map((w) => w.id),
        });
      } else {
        setPartyLocation(state, livingWinners, 'cornucopia');
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: isOrigArena
            ? `${formatTributeNames(livingWinners)} ${pv(livingWinners, 'holds', 'hold')} the center of ${locText(state, 'cornucopia')}, weapons raised as the surviving tributes circle the sand.`
            : `${formatTributeNames(livingWinners)} ${pv(livingWinners, 'decides', 'decide')} to hold ${locText(state, 'cornucopia')} as ${livingWinners.length === 1 ? getPronouns(livingWinners[0]).poss : 'their'} base.`,
          involvedIds: livingWinners.map((w) => w.id),
        });
      }
    }
  }

  if (isLabyrinthBloodbath) {
    syncAllLabyrinthLocations(state);
  }

  syncSleepingSyrupAndCamouflage(state, logs);
  refreshAllTributePeaks(state);

  const bloodbathDeathsList = state.deathLog.filter((d) => d.phaseLabel === phaseLabel);
  state.arenaEventHistory.push({
    id: nextId('evt'),
    name: 'The Bloodbath',
    phaseLabel: 'Day 1',
    locationLabel: getArenaTheme(state.config.arenaThemeId).locationLabels.cornucopia,
    isFinalEvent: false,
    deathsCount: bloodbathDeathsList.length,
    deadTributeNames: bloodbathDeathsList.map((d) => d.name),
  });

  syncStorylinesAfterPhase(state, logs, phaseLabel, {
    awardPhaseBuzz: false,
    allowBroadcasts: !state.gameOver,
  });
  ensureVictorAnnouncementLogged(state, logs);

  const initialPage: SimulationPage = {
    id: nextId('page'),
    kind: 'bloodbath',
    title: 'The Bloodbath — Day 1',
    subtitle: `Tributes launch off their pedestals around ${locText(state, 'cornucopia')}.`,
    dayNumber: 1,
    arenaThemeId: state.config.arenaThemeId ?? 'classic',
    activeWeather: {
      hazardName: 'The Bloodbath',
      hazardLocation: 'cornucopia',
      hazardLocations: ['cornucopia'],
      hazardEventId: 'bloodbath',
    },
    entries: [...logs],
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
    startRosterSnapshot,
    startTeamsSnapshot,
    startRomancesSnapshot,
    startOrangeEventTributeIds: [],
    storylinesSnapshot: buildStorylinesSnapshot(state),
    victorIds: state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined,
    kaijuMapState: buildKaijuMapStateSnapshot(state),
    kaijuLedgerSnapshot: buildKaijuLedgerSnapshot(state),
    biomeMapOverlay: buildBiomeMapOverlay(state),
    startBiomeMapOverlay,
  };

  return initialPage;
}

/**
 * Mordor (lotr_mordor) Mount Doom One Ring Finale Climax & Ringwraith Ending.
 * Runs once after the final event / all combat has concluded and before the victor crowning log is finalized.
 * Returns true if the surviving victor set changed (e.g., a 2-victor struggle at Mount Doom turned fatal).
 */
function resolveMordorMountDoomEnding(
  state: EngineState,
  logs: LogEntry[]
): boolean {
  if (
    state.config.arenaThemeId !== 'lotr_mordor' ||
    !state.gameOver ||
    state.victorIds.length === 0 ||
    state.mordorMountDoomEndingResolved
  ) {
    return false;
  }
  state.mordorMountDoomEndingResolved = true;

  const sys = state.biomeSystemState ?? (state.biomeSystemState = { initialized: true });
  if (sys.oneRingDestroyed) return false;

  const victors = state.victorIds
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
  if (victors.length === 0) return false;

  const bearer = victors.find((v) => Boolean(v.biomeState?.hasOneRing));
  if (!bearer) return false;

  const corruption = Math.round(bearer.biomeState?.ringCorruption ?? 0);
  const atMountDoom = bearer.location === 'cornucopia';
  const bp = getPronouns(bearer);
  const phaseLabel = state.finalEventOccurred
    ? 'Mount Doom Finale'
    : `Day ${state.dayNumber} Finale`;

  const destroyRingAtMountDoom = (destroyedByLabel: string): void => {
    if (bearer.biomeState) {
      bearer.biomeState.hasOneRing = false;
      bearer.biomeState.ringCorruption = 0;
      bearer.biomeState.destroyedOneRing = true;
    }
    sys.oneRingDestroyed = true;
    sys.oneRingHolderId = null;
    sys.oneRingLocation = null;
    sys.nazgulLocation = null;
    sys.lidlessEyeLocation = null;
    sys.oneRingDestroyedByName = destroyedByLabel;
    refreshTributeBiomeTags(bearer);
  };

  // --- CASE 1: Sole Victor carrying the One Ring ---
  if (victors.length === 1) {
    if (atMountDoom && corruption < 100) {
      destroyRingAtMountDoom(bearer.name);
      sys.mordorEndingOutcome = 'destroyed_solo';
      logs.push({
        id: nextId('log'),
        category: 'arena',
        text: `MOUNT DOOM — THE ONE RING DESTROYED! With the final battle concluded above the Cracks of Doom, ${bearer.name} resists the One Ring’s pull (${corruption}% corruption), holds it over the scorching magma, and drops the One Ring into the fires of Mount Doom—destroying it forever as Barad-dûr crumbles in the distance!`,
        involvedIds: [bearer.id],
      });
      state.victoryMessage = `${bearer.name} of District ${bearer.district} is the Victor of Mordor, having dropped the One Ring into the fires of Mount Doom and destroyed it forever!`;
      return false;
    }

    // Ring was NOT destroyed -> eventually becomes a Ringwraith!
    sys.mordorEndingOutcome = 'ringwraith_solo';
    logs.push({
      id: nextId('log'),
      category: 'arena',
      text: atMountDoom
        ? `MOUNT DOOM — CONSUMED BY THE RING! Standing alone above the fires of Mount Doom at 100% corruption, ${bearer.name} cannot bear to cast the One Ring into the lava. Slipping the golden band back onto ${bp.poss} finger, ${bearer.name} leaves Mordor with the Ring unbroken—doomed to wither beneath its shadow and eventually become a Ringwraith.`
        : `THE ONE RING ENDURES! Leaving Mordor without ever casting the One Ring into the fires of Mount Doom (${corruption}% corruption), ${bearer.name} keeps the cursed ring upon ${bp.poss} hand—doomed to fade into the unseen world and eventually become a Ringwraith.`,
      involvedIds: [bearer.id],
    });
    state.victoryMessage = `${bearer.name} of District ${bearer.district} is crowned Victor of Mordor, yet never destroys the One Ring—doomed to fade beneath its shadow and eventually become a Ringwraith.`;
    return false;
  }

  // --- CASE 2: Two Victors, one carrying the One Ring ---
  const other = victors.find((v) => v.id !== bearer.id);
  if (!other) return false;

  if (atMountDoom && corruption < 100) {
    destroyRingAtMountDoom(bearer.name);
    sys.mordorEndingOutcome = 'destroyed_duo';
    logs.push({
      id: nextId('log'),
      category: 'arena',
      text: `MOUNT DOOM — THE ONE RING DESTROYED! With all combat concluded above the Cracks of Doom, ${bearer.name}—steadied by ${other.name} at ${bp.poss} side—overcomes the One Ring’s whisper (${corruption}% corruption) and drops the One Ring into the fires of Mount Doom, destroying it forever!`,
      involvedIds: [bearer.id, other.id],
    });
    state.victoryMessage = `${victors[0].name} and ${victors[1].name} are crowned joint Victors of Mordor after dropping the One Ring into the fires of Mount Doom and destroying it forever!`;
    return false;
  }

  if (atMountDoom && corruption >= 100) {
    // Full-corruption Ring Bearer refuses to drop the Ring; the other victor tries to force them!
    // 3 possible outcomes:
    //  1) Struggle & Drop (~38%): other victor forces bearer to drop Ring into Mount Doom; both survive!
    //  2) Push Into the Fire (~31%): other victor pushes bearer into the lava, killing them to destroy the Ring!
    //  3) Corrupted Betrayal (~31%): bearer kills the other victor and keeps the Ring -> Ringwraith ending!
    const statDiff = (other.str + other.dex - (bearer.str + bearer.dex)) * 0.025;
    const struggleChance = 0.38;
    const pushChance = Math.max(0.22, Math.min(0.40, 0.31 + statDiff));
    const roll = Math.random();

    if (roll < struggleChance) {
      destroyRingAtMountDoom(`${other.name} & ${bearer.name}`);
      sys.mordorEndingOutcome = 'destroyed_struggle';
      logs.push({
        id: nextId('log'),
        category: 'arena',
        text: `MOUNT DOOM — DESPERATE STRUGGLE AT THE BRINK! At 100% corruption, ${bearer.name} turns from the molten chasm, refusing to part with the One Ring! ${other.name} tackles ${bearer.name} at the scorching ledge—during a frantic struggle above the lava, ${other.name} wrenches ${bearer.name}’s clenched fist open and forces ${bearer.name} to drop the One Ring into the fires of Mount Doom, destroying it forever while pulling ${bearer.name} back to safety!`,
        involvedIds: [other.id, bearer.id],
      });
      state.victoryMessage = `${victors[0].name} and ${victors[1].name} are crowned joint Victors of Mordor after ${other.name} forced the corrupted ${bearer.name} to drop the One Ring into the fires of Mount Doom during a desperate struggle!`;
      return false;
    }

    if (roll < struggleChance + pushChance) {
      destroyRingAtMountDoom(other.name);
      sys.mordorEndingOutcome = 'destroyed_push';
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `MOUNT DOOM — SACRIFICE IN THE FIRES! Completely consumed at 100% corruption, ${bearer.name} clings fanatically to the One Ring at the rim of Mount Doom. Realizing there is no other way to destroy the Ring, ${other.name} lunges forward in a desperate struggle and pushes ${bearer.name}—Ring and all—into the molten fires of Mount Doom! ${bearer.name} perishes in the lava as the One Ring melts away forever!`,
        involvedIds: [other.id, bearer.id],
      });
      killTribute(
        state,
        bearer,
        `pushed into the fires of Mount Doom by ${other.name} to destroy the One Ring`,
        phaseLabel,
        logs,
        other.id
      );
      state.victorIds = [other.id];
      state.victoryMessage = `${other.name} of District ${other.district} is the sole Victor of Mordor, having pushed the corrupted ${bearer.name} into the fires of Mount Doom to destroy the One Ring forever!`;
      if (state.pendingPhase.type === 'results' && state.deathsThisCycle.length > 0) {
        state.pendingPhase = { type: 'fallen', dayNumber: state.dayNumber };
      }
      return true;
    }

    // Corrupted Ring Bearer kills the other potential victor and keeps the Ring -> Ringwraith!
    sys.mordorEndingOutcome = 'ringwraith_betrayal';
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `MOUNT DOOM — THE RING CLAIMS ITS MASTER! Consumed at 100% corruption, ${bearer.name} snaps as ${other.name} tries to force the One Ring into the fires of Mount Doom! Blinded by Sauron’s malice, ${bearer.name} strikes down ${other.name} at the volcano’s rim and keeps the One Ring for ${bp.obj}self!`,
      involvedIds: [bearer.id, other.id],
    });
    killTribute(
      state,
      other,
      `slain by ${bearer.name} at Mount Doom over the One Ring`,
      phaseLabel,
      logs,
      bearer.id
    );
    logs.push({
      id: nextId('log'),
      category: 'arena',
      text: `THE RING ENDURES — FADING INTO SHADOW: Standing alone atop Mount Doom with the unbroken One Ring gleaming upon ${bp.poss} hand, ${bearer.name} claims a dark victory—doomed to wither beneath its curse and eventually become a Ringwraith.`,
      involvedIds: [bearer.id],
    });
    state.victorIds = [bearer.id];
    state.victoryMessage = `${bearer.name} of District ${bearer.district} kills ${other.name} at Mount Doom to keep the One Ring—crowned sole Victor, yet doomed to fade under its curse and eventually become a Ringwraith.`;
    if (state.pendingPhase.type === 'results' && state.deathsThisCycle.length > 0) {
      state.pendingPhase = { type: 'fallen', dayNumber: state.dayNumber };
    }
    return true;
  }

  // Two victors not at Mount Doom -> Ring never destroyed -> Ringwraith fate
  sys.mordorEndingOutcome = 'ringwraith_duo';
  logs.push({
    id: nextId('log'),
    category: 'arena',
    text: `THE ONE RING ENDURES! Though ${victors[0].name} and ${victors[1].name} both survive Mordor, ${bearer.name} never casts the One Ring into the fires of Mount Doom (${corruption}% corruption)—doomed to fade beneath Sauron’s shadow and eventually become a Ringwraith.`,
    involvedIds: [bearer.id, other.id],
  });
  state.victoryMessage = `${victors[0].name} and ${victors[1].name} are crowned joint Victors of Mordor, but because ${bearer.name} never destroys the One Ring, ${bp.subj} ${bp.subj === 'they' ? 'are' : 'is'} doomed to eventually become a Ringwraith.`;
  return false;
}

function isRequireEscapeToWinActive(state: EngineState): boolean {
  if (!state.config.requireEscapeToWin) return false;
  if (
    state.config.arenaThemeId === 'alcatraz_prison' &&
    (state.config.alcatrazBreakoutMode ?? 'activated') !== 'off'
  ) {
    return true;
  }
  if (
    state.config.arenaThemeId === 'labyrinth_maze' &&
    (state.config.labyrinthEscapeMode ?? 'activated') !== 'off'
  ) {
    return true;
  }
  if (
    state.config.arenaThemeId === 'the_backrooms' &&
    (state.config.backroomsEscapeMode ?? 'activated') !== 'off'
  ) {
    return true;
  }
  if (
    state.config.arenaThemeId === 'orbital_station' &&
    (state.config.nostromoSelfDestructMode ?? 'standard') !== 'off'
  ) {
    return true;
  }
  if (
    state.config.arenaThemeId === 'hadleys_hope' ||
    state.config.arenaThemeId === 'predator_jungle'
  ) {
    return true;
  }
  if (
    state.config.arenaThemeId === 'willy_wonka_factory' &&
    state.config.wonkaTicketEscapeMode === 'escape_victor'
  ) {
    return true;
  }
  if (
    state.config.arenaThemeId === 'living_leviathan' &&
    (state.config.leviathanEscapeMode ?? 'activated') !== 'off'
  ) {
    return true;
  }
  return false;
}

function applyBiomeFactionStartingTeams(state: EngineState): void {
  const biomeId = state.config.arenaThemeId;
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
  if (living.length < 2) return;

  const createGroupedTeams = (
    groups: Map<string, { label: string; color: string; members: TributeState[] }>
  ) => {
    for (const [key, g] of groups.entries()) {
      if (g.members.length < 2) continue;
      const leader =
        [...g.members].sort((a, b) => b.cha - a.cha || b.str - a.str)[0] ?? g.members[0];
      const teamId = `faction_${key}`;
      state.teams[teamId] = {
        id: teamId,
        leaderId: leader.id,
        memberIds: g.members.map((m) => m.id),
        location: leader.location,
        trap: null,
        orgyOccurred: false,
      };
      for (const m of g.members) {
        m.teamId = teamId;
        m.location = leader.location;
      }
    }
  };

  // X-Men: Xavier's School vs Brotherhood of Mutants
  if (biomeId === 'xmen_mansion' && state.config.xmenFactionTeamsEnabled) {
    const groups = new Map<string, { label: string; color: string; members: TributeState[] }>();
    for (const t of living) {
      const isBro = t.mutantFaction === 'brotherhood' || t.comicAlignment === 'villain';
      const key = isBro ? 'xmen_brotherhood' : 'xmen_xavier';
      const existing = groups.get(key) ?? {
        label: isBro ? 'Brotherhood of Mutants' : "Xavier's School",
        color: isBro ? '#EF4444' : '#38BDF8',
        members: [],
      };
      existing.members.push(t);
      groups.set(key, existing);
    }
    createGroupedTeams(groups);
    return;
  }

  // Star Wars: Tatooine — Jedi Order vs. Sith Empire starting faction teams
  if (biomeId === 'star_wars_tatooine' && state.config.starWarsFactionTeamsEnabled) {
    const groups = new Map<string, { label: string; color: string; members: TributeState[] }>();
    living.forEach((t, idx) => {
      if (!t.biomeState) t.biomeState = {};
      let align = t.biomeState.forceAlignment;
      if (!align) {
        const isDark =
          state.config.starWarsDarkSideRate === 'off'
            ? false
            : t.morality === 'evil'
            ? true
            : t.morality === 'good'
            ? false
            : idx % 2 === 1;
        align = isDark ? 'dark' : 'light';
        t.biomeState.forceAlignment = align;
        t.biomeState.swKyberColor = isDark ? 'crimson' : idx % 3 === 0 ? 'green' : 'blue';
      }
      const isSith = align === 'dark' || align === 'dark_jedi';
      const key = isSith ? 'sw_sith' : 'sw_jedi';
      const existing = groups.get(key) ?? {
        label: isSith ? 'Sith Empire' : 'Jedi Order',
        color: isSith ? '#EF4444' : '#38BDF8',
        members: [],
      };
      existing.members.push(t);
      groups.set(key, existing);
    });
    createGroupedTeams(groups);
    return;
  }

  // Halo: Installation 04 — UNSC Spartans vs. Covenant Separatists starting faction teams
  if (biomeId === 'halo_ring' && state.config.haloFactionTeamsEnabled) {
    const groups = new Map<string, { label: string; color: string; members: TributeState[] }>();
    living.forEach((t, idx) => {
      if (!t.biomeState) t.biomeState = {};
      const existingFac = (t.biomeState as Record<string, unknown>).haloFactionTeam as
        | 'unsc'
        | 'covenant'
        | undefined;
      const isCov =
        existingFac === 'covenant'
          ? true
          : existingFac === 'unsc'
          ? false
          : t.morality === 'evil'
          ? true
          : t.morality === 'good'
          ? false
          : idx % 2 === 1;
      (t.biomeState as Record<string, unknown>).haloFactionTeam = isCov ? 'covenant' : 'unsc';
      const key = isCov ? 'halo_covenant' : 'halo_unsc';
      const existing = groups.get(key) ?? {
        label: isCov ? 'Covenant Separatists' : 'UNSC Spartans',
        color: isCov ? '#A855F7' : '#22C55E',
        members: [],
      };
      existing.members.push(t);
      groups.set(key, existing);
    });
    createGroupedTeams(groups);
    return;
  }

  // Marvel / DC / Spider-Man: Hero vs Villain starting faction teams
  if (
    (biomeId === 'marvel_universe' ||
      biomeId === 'dc_universe' ||
      biomeId === 'spiderman_nyc') &&
    state.config.comicAlignmentTeamsEnabled
  ) {
    const groups = new Map<string, { label: string; color: string; members: TributeState[] }>();
    for (const t of living) {
      const isVillain = t.comicAlignment === 'villain';
      const key = isVillain ? 'comic_villains' : 'comic_heroes';
      const existing = groups.get(key) ?? {
        label: isVillain ? 'Villain Syndicate' : 'Hero Alliance',
        color: isVillain ? '#DC2626' : '#3B82F6',
        members: [],
      };
      existing.members.push(t);
      groups.set(key, existing);
    }
    createGroupedTeams(groups);
    return;
  }

  // Wizard School: Sort into 4 House teams
  if (biomeId === 'wizard_school' && state.config.wizardHouseTeamsEnabled) {
    const houses: {
      key: string;
      house: 'Gryffindor' | 'Hufflepuff' | 'Ravenclaw' | 'Slytherin';
      label: string;
      color: string;
    }[] = [
      { key: 'gryffindor', house: 'Gryffindor', label: 'House Gryffindor', color: '#EF4444' },
      { key: 'slytherin', house: 'Slytherin', label: 'House Slytherin', color: '#10B981' },
      { key: 'ravenclaw', house: 'Ravenclaw', label: 'House Ravenclaw', color: '#38BDF8' },
      { key: 'hufflepuff', house: 'Hufflepuff', label: 'House Hufflepuff', color: '#F59E0B' },
    ];
    const groups = new Map<string, { label: string; color: string; members: TributeState[] }>();
    living.forEach((t, idx) => {
      if (!t.biomeState) t.biomeState = {};
      const existingHouse = t.biomeState.wizardHouse;
      const chosen =
        houses.find((h) => h.house === existingHouse) ??
        houses[
          t.courage === 'brave'
            ? 0
            : t.morality === 'evil'
            ? 1
            : t.int >= 3
            ? 2
            : idx % 4
        ];
      t.biomeState.wizardHouse = chosen.house;
      const grp = groups.get(chosen.key) ?? {
        label: chosen.label,
        color: chosen.color,
        members: [],
      };
      grp.members.push(t);
      groups.set(chosen.key, grp);
    });
    createGroupedTeams(groups);
    return;
  }

  // Elemental Kingdom: Group by Bending Nation
  if (biomeId === 'elemental_kingdom' && state.config.elementalNationTeamsEnabled) {
    const nationColors: Record<string, string> = {
      Fire: '#F97316',
      Water: '#38BDF8',
      Earth: '#84CC16',
      Air: '#E2E8F0',
      Chi: '#C084FC',
    };
    const groups = new Map<string, { label: string; color: string; members: TributeState[] }>();
    for (const t of living) {
      const el = t.elementType || 'Earth';
      const key = `nation_${el.toLowerCase()}`;
      const grp = groups.get(key) ?? {
        label: `${el} Nation`,
        color: nationColors[el] ?? '#D4AF37',
        members: [],
      };
      grp.members.push(t);
      groups.set(key, grp);
    }
    createGroupedTeams(groups);
    return;
  }

  // Lord of the Rings Biomes: Fellowship Mode (Good tributes start allied as the Fellowship)
  if (biomeId?.startsWith('lotr_') && state.config.lotrFellowshipModeEnabled) {
    const goodTributes = living.filter((t) => t.morality === 'good');
    if (goodTributes.length >= 2) {
      const groups = new Map<string, { label: string; color: string; members: TributeState[] }>();
      groups.set('lotr_fellowship', {
        label: 'The Fellowship',
        color: '#D4AF37',
        members: goodTributes,
      });
      createGroupedTeams(groups);
    }
  }
}

function ensureVictorAnnouncementLogged(
  state: EngineState,
  logs: LogEntry[],
  locationSections?: LocationLogSection[]
): void {
  if (!state.gameOver || state.victorAnnouncementLogged) {
    return;
  }

  // Alcatraz, Shifting Labyrinth, USCSS Nostromo (Narcissus Shuttle), LV-426 Hadley's Hope (Cheyenne Dropship), & Val Verde Jungle (Extraction Chopper): restore any escaped tributes and merge them as additional Victors!
  const alcatrazEscapedIds =
    state.config.arenaThemeId === 'alcatraz_prison'
      ? state.biomeSystemState?.alcatrazEscapedIds ?? []
      : state.config.arenaThemeId === 'labyrinth_maze'
      ? state.biomeSystemState?.labyrinthEscapedIds ?? []
      : state.config.arenaThemeId === 'the_backrooms'
      ? state.biomeSystemState?.backroomsEscapedIds ?? []
      : state.config.arenaThemeId === 'orbital_station'
      ? state.biomeSystemState?.nostromoNarcissusEscapedIds ?? []
      : state.config.arenaThemeId === 'hadleys_hope'
      ? state.biomeSystemState?.aliensDropshipEscapedIds ?? []
      : state.config.arenaThemeId === 'predator_jungle'
      ? state.biomeSystemState?.predChopperExtractedIds ?? []
      : state.config.arenaThemeId === 'willy_wonka_factory'
      ? state.biomeSystemState?.wonkaEscapedIds ?? []
      : state.config.arenaThemeId === 'living_leviathan'
      ? state.biomeSystemState?.leviathanEscapedIds ?? []
      : [];
  const isLabyrinthEscapeMerge = state.config.arenaThemeId === 'labyrinth_maze';
  const isBackroomsEscapeMerge = state.config.arenaThemeId === 'the_backrooms';
  const isNostromoEscapeMerge = state.config.arenaThemeId === 'orbital_station';
  const isHadleysEscapeMerge = state.config.arenaThemeId === 'hadleys_hope';
  const isPredatorChopperMerge = state.config.arenaThemeId === 'predator_jungle';
  const isWonkaEscapeMerge = state.config.arenaThemeId === 'willy_wonka_factory';
  const isLeviathanEscapeMerge = state.config.arenaThemeId === 'living_leviathan';
  let mergedAlcatrazAdditionalVictors = false;
  const requireEscape = isRequireEscapeToWinActive(state);
  if (requireEscape) {
    const escapedSet = new Set(alcatrazEscapedIds);
    const nonEscapedLiving = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive && !escapedSet.has(t.id)));
    const escapedTributes = alcatrazEscapedIds
      .map((eid) => state.tributes[eid])
      .filter((t): t is TributeState => Boolean(t));
    for (const et of escapedTributes) {
      et.alive = true;
    }
    // Keep non-escaped survivors alive on the results standings, but exclude them from victorIds
    state.victorIds = escapedTributes.map((et) => et.id);
    const arenaWord = isBackroomsEscapeMerge
      ? 'the Backrooms'
      : isLeviathanEscapeMerge
      ? 'the Living Leviathan'
      : isLabyrinthEscapeMerge
      ? 'the Shifting Labyrinth'
      : isNostromoEscapeMerge
      ? 'the USCSS Nostromo'
      : isHadleysEscapeMerge
      ? "LV-426 Hadley's Hope"
      : isPredatorChopperMerge
      ? 'the Val Verde Jungle'
      : isWonkaEscapeMerge
      ? "Willy Wonka's Chocolate Factory"
      : 'Alcatraz Island';
    const victoryPrefix = isBackroomsEscapeMerge
      ? 'FRONTROOMS ESCAPE VICTORY!'
      : isLeviathanEscapeMerge
      ? 'BLOWHOLE EJECTION ESCAPE!'
      : isLabyrinthEscapeMerge
      ? 'LABYRINTH ESCAPE VICTORY!'
      : isNostromoEscapeMerge
      ? 'NARCISSUS SHUTTLE ESCAPE!'
      : isHadleysEscapeMerge
      ? 'CHEYENNE DROPSHIP EXTRACTION!'
      : isPredatorChopperMerge
      ? '“GET TO THE CHOPPA!” EXTRACTION VICTORY!'
      : isWonkaEscapeMerge
      ? 'GREAT GLASS ELEVATOR ESCAPE!'
      : 'ALCATRAZ BREAKOUT VICTORY!';
    if (escapedTributes.length === 0) {
      state.victoryMessage =
        nonEscapedLiving.length > 0
          ? `ESCAPE REQUIRED! Although ${formatTributeNames(nonEscapedLiving)} survived the final collapse inside ${arenaWord}, no tribute escaped — there is no Victor!`
          : `ESCAPE REQUIRED! No tribute escaped ${arenaWord} before the final collapse — there is no Victor!`;
    } else if (nonEscapedLiving.length > 0) {
      state.victoryMessage = `${victoryPrefix} ${formatTributeNames(escapedTributes)} escaped ${arenaWord} and ${escapedTributes.length === 1 ? 'is' : 'are'} crowned Victor${escapedTributes.length === 1 ? '' : 's'}! ${formatTributeNames(nonEscapedLiving)} survived inside without escaping and ${nonEscapedLiving.length === 1 ? 'remains' : 'remain'} Alive (not crowned Victor).`;
    } else {
      state.victoryMessage = `${victoryPrefix} ${formatTributeNames(escapedTributes)} escaped ${arenaWord} and ${escapedTributes.length === 1 ? 'is' : 'are'} crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
    }
  } else if (alcatrazEscapedIds.length > 0) {
    const escapedTributes: TributeState[] = [];
    for (const eid of alcatrazEscapedIds) {
      const et = state.tributes[eid];
      if (!et) continue;
      et.alive = true;
      escapedTributes.push(et);
      if (!state.victorIds.includes(eid)) {
        state.victorIds.push(eid);
        mergedAlcatrazAdditionalVictors = true;
      }
    }
    if (mergedAlcatrazAdditionalVictors && escapedTributes.length > 0) {
      const escNames = formatTributeNames(escapedTributes);
      const nonEscapedVictors = state.victorIds
        .filter((id) => !alcatrazEscapedIds.includes(id))
        .map((id) => state.tributes[id])
        .filter((t): t is TributeState => Boolean(t));
      if (isPredatorChopperMerge) {
        if (nonEscapedVictors.length === 0) {
          state.victoryMessage = `“GET TO THE CHOPPA!” EXTRACTION VICTORY! No one else made it out of Val Verde — ${escNames}, who climbed aboard the Extraction Chopper above the canopy, ${escapedTributes.length === 1 ? 'is' : 'are'} crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        } else {
          const baseMsg = state.victoryMessage
            ? state.victoryMessage
            : `${formatTributeNames(nonEscapedVictors)} survived the Val Verde Jungle Hunt.`;
          state.victoryMessage = `${baseMsg} Additionally, ${escNames} extracted aboard the Val Verde Chopper and ${escapedTributes.length === 1 ? 'is' : 'are'} also crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        }
      } else if (isNostromoEscapeMerge) {
        if (nonEscapedVictors.length === 0) {
          state.victoryMessage = `NARCISSUS SHUTTLE ESCAPE! Nobody survived aboard the USCSS Nostromo — ${escNames}, who launched clear aboard the Narcissus escape shuttle, ${escapedTributes.length === 1 ? 'is' : 'are'} crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        } else {
          const baseMsg = state.victoryMessage
            ? state.victoryMessage
            : `${formatTributeNames(nonEscapedVictors)} survived the final crisis aboard the USCSS Nostromo.`;
          state.victoryMessage = `${baseMsg} Additionally, ${escNames} launched clear aboard the Narcissus escape shuttle and ${escapedTributes.length === 1 ? 'is' : 'are'} also crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        }
      } else if (isHadleysEscapeMerge) {
        if (nonEscapedVictors.length === 0) {
          state.victoryMessage = `CHEYENNE DROPSHIP EXTRACTION! LV-426 was lost to the Hive and Reactor Meltdown — ${escNames}, who extracted aboard Bishop’s UD-4L Cheyenne Dropship, ${escapedTributes.length === 1 ? 'is' : 'are'} crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        } else {
          const baseMsg = state.victoryMessage
            ? state.victoryMessage
            : `${formatTributeNames(nonEscapedVictors)} held Hadley’s Hope to the bitter end.`;
          state.victoryMessage = `${baseMsg} Additionally, ${escNames} extracted aboard Bishop’s Cheyenne Dropship and ${escapedTributes.length === 1 ? 'is' : 'are'} also crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        }
      } else if (isWonkaEscapeMerge) {
        if (nonEscapedVictors.length === 0) {
          state.victoryMessage = `GREAT GLASS ELEVATOR ESCAPE! No remaining guest survived inside the factory — ${escNames}, who inherited the Chocolate Factory and soared through the glass roof, ${escapedTributes.length === 1 ? 'is' : 'are'} crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        } else {
          const baseMsg = state.victoryMessage
            ? state.victoryMessage
            : `${formatTributeNames(nonEscapedVictors)} survived the final chaos inside Willy Wonka's Factory.`;
          state.victoryMessage = `${baseMsg} Additionally, ${escNames} soared out through the glass roof aboard the Great Glass Elevator and ${escapedTributes.length === 1 ? 'is' : 'are'} also crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        }
      } else if (isBackroomsEscapeMerge) {
        if (nonEscapedVictors.length === 0) {
          state.victoryMessage = `FRONTROOMS ESCAPE VICTORY! No remaining tribute survived the endless fluorescent maze — ${escNames}, who escaped through the Level 3999 Exit Door back to reality, ${escapedTributes.length === 1 ? 'is' : 'are'} crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        } else {
          const baseMsg = state.victoryMessage
            ? state.victoryMessage
            : nonEscapedVictors.length === 1
            ? `${nonEscapedVictors[0].name} of District ${nonEscapedVictors[0].district} survived the final battle inside the Backrooms.`
            : `${formatTributeNames(nonEscapedVictors)} survived the final battle inside the Backrooms.`;
          state.victoryMessage = `${baseMsg} Additionally, ${escNames} escaped through the Level 3999 Exit Door to the Frontrooms and ${escapedTributes.length === 1 ? 'is' : 'are'} also crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        }
      } else if (isLeviathanEscapeMerge) {
        if (nonEscapedVictors.length === 0) {
          state.victoryMessage = `BLOWHOLE EJECTION ESCAPE! No remaining tribute survived inside the Leviathan’s belly — ${escNames}, who triggered the gag reflex and rocketed into the open ocean, ${escapedTributes.length === 1 ? 'is' : 'are'} crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        } else {
          const baseMsg = state.victoryMessage
            ? state.victoryMessage
            : nonEscapedVictors.length === 1
            ? `${nonEscapedVictors[0].name} of District ${nonEscapedVictors[0].district} conquered the belly of the Living Leviathan.`
            : `${formatTributeNames(nonEscapedVictors)} conquered the belly of the Living Leviathan.`;
          state.victoryMessage = `${baseMsg} Additionally, ${escNames} triggered a Blowhole Ejection into the open ocean and ${escapedTributes.length === 1 ? 'is' : 'are'} also crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        }
      } else if (isLabyrinthEscapeMerge) {
        if (nonEscapedVictors.length === 0) {
          state.victoryMessage = `LABYRINTH ESCAPE VICTORY! No tribute remained inside the collapsing corridors — ${escNames}, who escaped through the Gate of Dawn earlier, ${escapedTributes.length === 1 ? 'is' : 'are'} crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        } else {
          const baseMsg = state.victoryMessage
            ? state.victoryMessage
            : nonEscapedVictors.length === 1
            ? `${nonEscapedVictors[0].name} of District ${nonEscapedVictors[0].district} conquered the final battle inside the Labyrinth.`
            : `${formatTributeNames(nonEscapedVictors)} conquered the final battle inside the Labyrinth.`;
          state.victoryMessage = `${baseMsg} Additionally, ${escNames} escaped the Labyrinth through the Gate of Dawn earlier and ${escapedTributes.length === 1 ? 'is' : 'are'} also crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
        }
      } else if (nonEscapedVictors.length === 0) {
        state.victoryMessage = `ALCATRAZ BREAKOUT VICTORY! No remaining inmate survived on the island — ${escNames}, who successfully escaped Alcatraz across San Francisco Bay earlier, ${escapedTributes.length === 1 ? 'is' : 'are'} crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
      } else {
        const baseMsg = state.victoryMessage
          ? state.victoryMessage
          : nonEscapedVictors.length === 1
          ? `${nonEscapedVictors[0].name} of District ${nonEscapedVictors[0].district} won the battle on Alcatraz Island.`
          : `${formatTributeNames(nonEscapedVictors)} won the battle on Alcatraz Island.`;
        state.victoryMessage = `${baseMsg} Additionally, ${escNames} successfully escaped Alcatraz Island earlier and ${escapedTributes.length === 1 ? 'is' : 'are'} also crowned Victor${escapedTributes.length === 1 ? '' : 's'}!`;
      }
    }
  }

  if (state.victorIds.length === 0) {
    state.victorAnnouncementLogged = true;
    return;
  }
  if (
    state.config.arenaThemeId === 'avp_pyramid' &&
    state.biomeSystemState &&
    !state.biomeSystemState.avpQueenAlive
  ) {
    const honoredVictors = state.victorIds
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t?.biomeState?.avpBloodedByPredator));
    if (honoredVictors.length > 0) {
      for (const hv of honoredVictors) {
        if (hv.biomeState) hv.biomeState.avpElderHonored = true;
      }
      state.biomeSystemState.avpElderHonorWinnerName = honoredVictors[0].name;
      const hvNames = formatTributeNames(honoredVictors);
      const elderText = `YAUTJA ELDER HONOR! As the Antarctic blizzard clears, a colossal Yautja Mothership decloaks above the Frozen Whaling Station—the Elder Predator steps forward, nods at the Blooded glyph on ${hvNames}, and presents a ceremonial Elder Combi-Stick in silent warrior respect!`;
      logs.push({
        id: nextId('log'),
        category: 'arena',
        text: elderText,
        involvedIds: honoredVictors.map((v) => v.id),
      });
      if (state.victoryMessage && !state.victoryMessage.includes('Elder Predator')) {
        state.victoryMessage = `${state.victoryMessage} The Yautja Elder Predator honors Blooded warrior ${hvNames} with a ceremonial Combi-Stick before departing into orbit.`;
      }
    }
  }
  state.victorAnnouncementLogged = true;

  const mordorVictorChanged = resolveMordorMountDoomEnding(state, logs);
  const mordorOutcome =
    state.config.arenaThemeId === 'lotr_mordor'
      ? state.biomeSystemState?.mordorEndingOutcome ?? null
      : null;

  // If Mount Doom's 2-victor struggle turned fatal, remove any stale 2-victor crowning announcement first!
  if (mordorVictorChanged) {
    for (let i = logs.length - 1; i >= 0; i--) {
      if (logs[i].victorIds && logs[i].victorIds!.length > 0) {
        logs.splice(i, 1);
      }
    }
    if (locationSections && locationSections.length > 0) {
      for (let s = locationSections.length - 1; s >= 0; s--) {
        const sec = locationSections[s];
        for (let i = sec.entries.length - 1; i >= 0; i--) {
          if (sec.entries[i].victorIds && sec.entries[i].victorIds!.length > 0) {
            sec.entries.splice(i, 1);
          }
        }
        if (sec.entries.length === 0) {
          locationSections.splice(s, 1);
        }
      }
    }
  }

  // If a crowning announcement was already logged earlier (e.g. Two-Victor Rule or Nightlock),
  // relocate it to the very end of the final event logs after post-combat respects/spotlights.
  const existingIdx = logs.findIndex((e) => e.victorIds && e.victorIds.length > 0);
  if (existingIdx !== -1) {
    const [victorEntry] = logs.splice(existingIdx, 1);
    if ((mordorOutcome || mergedAlcatrazAdditionalVictors) && state.victoryMessage) {
      victorEntry.text = `Trumpets ring out across the arena! ${state.victoryMessage}`;
      victorEntry.victorIds = [...state.victorIds];
    }
    logs.push(victorEntry);
    return;
  }

  if (locationSections && locationSections.length > 0) {
    for (let s = 0; s < locationSections.length; s++) {
      const sec = locationSections[s];
      const idx = sec.entries.findIndex((e) => e.victorIds && e.victorIds.length > 0);
      if (idx !== -1) {
        const [victorEntry] = sec.entries.splice(idx, 1);
        if (sec.entries.length === 0) {
          locationSections.splice(s, 1);
        }
        if ((mordorOutcome || mergedAlcatrazAdditionalVictors) && state.victoryMessage) {
          victorEntry.text = `Trumpets ring out across the arena! ${state.victoryMessage}`;
          victorEntry.victorIds = [...state.victorIds];
        }
        logs.push(victorEntry);
        return;
      }
    }
  }

  const victors = state.victorIds
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t));
  if (victors.length === 0) return;

  const vNamesList = victors.map((v) => v.name);
  const formattedMultiNames =
    vNamesList.length <= 2
      ? vNamesList.join(' and ')
      : vNamesList.length <= 5
      ? `${vNamesList.slice(0, -1).join(', ')}, and ${vNamesList[vNamesList.length - 1]}`
      : `${vNamesList.slice(0, 5).join(', ')} and ${vNamesList.length - 5} other ${vNamesList.length - 5 === 1 ? 'survivor' : 'survivors'}`;

  const isMultiSurvivorCustomOutcome =
    isCapitolSiegeMode(state) ||
    (isArchipelagoBreakoutMode(state) && Boolean(state.biomeSystemState?.archBreakoutSucceeded)) ||
    alcatrazEscapedIds.length > 0 ||
    (isGreenLanternCorpsAutoWinMode(state) && victors.length >= 2) ||
    (state.config.arenaThemeId !== 'green_lantern_oa' &&
      Boolean(state.config.allSameTeamAutoWin || state.config.greenLanternCorpsAutoWinEnabled) &&
      victors.length >= 2);

  const text =
    isMultiSurvivorCustomOutcome && state.victoryMessage
      ? state.victoryMessage
      : mordorOutcome && state.victoryMessage
      ? `Trumpets ring out across the arena! ${state.victoryMessage}`
      : victors.length > 2
      ? state.victoryMessage
        ? state.victoryMessage
        : `Victory! ${victors.length} survivors (${formattedMultiNames}) emerge victorious together!`
      : victors.length === 1
      ? `Trumpets ring out across the arena! ${victors[0].name} of District ${victors[0].district} is crowned the Victor of the Hunger Games!`
      : victors[0].district === victors[1].district
      ? `Trumpets ring out across the arena! ${victors[0].name} and ${victors[1].name} of District ${victors[0].district} are crowned joint Victors of the Hunger Games!`
      : `Trumpets ring out across the arena! ${victors[0].name} (District ${victors[0].district}) and ${victors[1].name} (District ${victors[1].district}) are crowned joint Victors of the Hunger Games!`;

  logs.push({
    id: nextId('log'),
    category: 'gamemaker',
    text,
    involvedIds: victors.map((v) => v.id),
    victorIds: victors.map((v) => v.id),
  });
}

function buildArcticThingCallbacks(state: EngineState): ArcticThingPhaseCallbacks {
  const detachTributeCleanly = (
    tribute: TributeState,
    phaseLabel: string,
    reason: string
  ): void => {
    const teamId = tribute.teamId;
    if (!teamId || !state.teams[teamId]) {
      tribute.teamId = null;
      return;
    }
    const team = state.teams[teamId];
    const others = getTeamMembers(state, teamId).filter((m) => m.id !== tribute.id);
    team.memberIds = team.memberIds.filter((id) => id !== tribute.id);
    tribute.teamId = null;
    recordTeamMembershipEvent(state, teamId, 'left', [tribute], phaseLabel, reason);
    if (others.length === 0) {
      delete state.teams[teamId];
      endTeamRecord(state, teamId, phaseLabel, reason);
    } else {
      if (team.leaderId === tribute.id && others.length >= 2) {
        electNewTeamLeader(state, team);
      }
      dissolveTeamIfSingle(state, teamId, phaseLabel, reason);
    }
  };

  return {
    killAndRecord: (victim, cause, killer, pl, targetLogs) =>
      killTribute(state, victim, cause, pl, targetLogs, killer?.id),
    untrackExposedThing: (thing, reason, pl) => {
      detachTributeCleanly(thing, pl, 'exposed as a Thing and broke away from the roster');
      if (thing.inTreeStandoffId) {
        clearTreeStandoff(state, thing.inTreeStandoffId);
      }
      // Clear any active romances referencing this untracked monster
      const oldLovers = Array.from(
        new Set([...(thing.loverIds ?? []), ...(thing.loverId ? [thing.loverId] : [])])
      );
      for (const partnerId of oldLovers) {
        const partner = state.tributes[partnerId];
        if (partner) {
          partner.loverIds = (partner.loverIds ?? []).filter((id) => id !== thing.id);
          if (partner.loverId === thing.id) {
            partner.loverId = partner.loverIds[0] ?? null;
          }
        }
      }
      thing.loverIds = [];
      thing.loverId = null;
      thing.alive = false;
      thing.isInfiltratorThing = false;
      thing.thingExposed = true;
      thing.thingUntracked = true;
      thing.pendingCriticalDeath = false;
      thing.pendingCriticalDeathIsSuicide = false;
      thing.pendingMineExplosion = false;
      const order = state.deathLog.length + 1;
      thing.deathOrder = order;
      thing.causeOfDeath = reason;
      thing.deathPhaseLabel = pl;
      thing.killedById = null;
      thing.bodyInaccessible = true;
      state.deathLog.push({
        tributeId: thing.id,
        name: thing.name,
        district: thing.district,
        avatarUrl: thing.avatarUrl,
        causeOfDeath: reason,
        phaseLabel: pl,
        order,
        location: thing.location,
        criticalInjuries: [],
        killerId: null,
        killerName: null,
      });
    },
    joinTeam: (soloThing, targetParty, pl, reason) => {
      const livingTarget = targetParty.filter((t) => t.alive && t.id !== soloThing.id);
      if (!soloThing.alive || livingTarget.length === 0) return false;
      if (!canFormAlliance(state, livingTarget, [soloThing])) return false;
      setTributeLocation(soloThing, livingTarget[0].location);
      mergePartiesIntoTeam(state, livingTarget, [soloThing], undefined, pl, reason);
      return true;
    },
    removeFromTeam: (tribute, pl, reason) => {
      detachTributeCleanly(tribute, pl, reason);
    },
    addParanoiaGrudge: (accuser, target) => {
      addHate(accuser, target, 'unbelieved_accusation', 'suspecting them of being a Thing');
      addHate(target, accuser, 'unbelieved_accusation', 'being falsely accused of being a Thing');
    },
  };
}

function tryArcticThingsFinishAllDownedHumans(
  state: EngineState,
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  if (state.config.arenaThemeId !== 'arctic_station') return false;
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
  const livingHumans = living.filter((t) => !t.isAssimilatedThing);
  const activeThings = living.filter(
    (t) => t.isAssimilatedThing && !isCriticallyIncapacitated(state, t)
  );
  if (activeThings.length === 0 || livingHumans.length === 0) return false;
  if (!livingHumans.every((h) => isCriticallyIncapacitated(state, h))) return false;

  for (const th of activeThings) {
    th.thingRevealed = true;
    th.teamId = null;
  }

  const thingNames = formatTributeNames(activeThings);
  const humanNames = formatTributeNames(livingHumans);
  logs.push({
    id: nextId('log'),
    category: 'arena',
    text: `NO HUMAN LEFT STANDING! With ${humanNames} critically downed and helpless in the snow, ${thingNames} drop all human pretense—their bodies splitting into writhing tendrils as ${activeThings.length === 1 ? 'the Thing closes in' : 'the Things converge'} to finish off the last survivors of Outpost 31!`,
    involvedIds: [...activeThings.map((t) => t.id), ...livingHumans.map((h) => h.id)],
  });

  for (const human of livingHumans) {
    if (!human.alive) continue;
    const killer =
      activeThings.find((t) => t.location === human.location) ?? pickRandom(activeThings);
    if (human.teamId && state.teams[human.teamId]) {
      human.teamId = null;
    }
    killTribute(
      state,
      human,
      `finished off while downed by the Thing (${killer.name})`,
      phaseLabel,
      logs,
      killer.id
    );
  }

  const survivingThings = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive && t.isAssimilatedThing));
  const remainingHumans = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive && !t.isAssimilatedThing));

  if (remainingHumans.length === 0 && survivingThings.length > 0) {
    state.gameOver = true;
    state.victorIds = [];
    state.arcticStationOutcome = 'thing_victory';
    const finalThingNames = formatTributeNames(survivingThings);
    state.victoryMessage = `THE THING WINS! Every human at Outpost 31 was downed and finished off — only assimilated organism${survivingThings.length === 1 ? '' : 's'} (${finalThingNames}) remain.`;
    logs.push({
      id: nextId('log'),
      category: 'arena',
      text: `TOTAL ASSIMILATION — No human tributes remain alive at Outpost 31! Only ${finalThingNames} walk the ice in stolen flesh. THE THING WINS!`,
      involvedIds: survivingThings.map((t) => t.id),
    });
    return true;
  }

  return false;
}

function resolveArcticFinalTwo(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  if (tryArcticThingsFinishAllDownedHumans(state, logs, phaseLabel)) {
    return true;
  }
  const aIsThing = Boolean(tA.isAssimilatedThing);
  const bIsThing = Boolean(tB.isAssimilatedThing);

  if (aIsThing && bIsThing) {
    state.gameOver = true;
    state.victorIds = [];
    state.arcticStationOutcome = 'thing_victory';
    state.victoryMessage =
      `THE THING WINS! Only assimilated organisms (${tA.name} and ${tB.name}) remain amid the dead, powerless ruins of Outpost 31. No human survived to be extracted.`;
    logs.push({
      id: nextId('log'),
      category: 'arena',
      text: `THE THING CLAIMS OUTPOST 31! Only assimilated imitations (${tA.name} and ${tB.name}) remain in the dark, powerless compound — humanity has been completely eradicated.`,
      involvedIds: [tA.id, tB.id],
    });
    return true;
  }

  // Break any remaining shared team before the standoff decision
  if (tA.teamId && tA.teamId === tB.teamId && state.teams[tA.teamId]) {
    const oldId = tA.teamId;
    delete state.teams[oldId];
    endTeamRecord(state, oldId, phaseLabel, 'dissolved in the powerless final standoff');
  }
  tA.teamId = null;
  tB.teamId = null;

  const badBloodReasons = getFinalTwoBadBloodReasons(state, tA, tB);
  const hasBadBlood = badBloodReasons.length > 0;
  const areLovers = isInRomanceWith(tA, tB);
  const areBloodOath =
    (tA.bloodOathPartnerId === tB.id || tB.bloodOathPartnerId === tA.id) && !hasBadBlood;

  const bothHuman = !aIsThing && !bIsThing;
  // Distinguish severe personal bad blood (killed lover/ally/betrayal) from routine Outpost 31 paranoia accusations
  const hasSevereBadBlood =
    hasBadBlood &&
    badBloodReasons.some(
      (r) => !r.toLowerCase().includes('being a thing')
    );

  // Decide for each survivor whether they choose to sit down in the cold and wait, or snap out of paranoia and attack.
  // An unexposed Thing ALWAYS calmly chooses to sit in the cold and wait for the human to freeze (only fighting back if attacked).
  // When BOTH remaining survivors are human, they are far less likely to fight each other!
  const decideSitOut = (self: TributeState, other: TributeState): boolean => {
    if (self.isAssimilatedThing) return true;
    if (bothHuman) {
      if (areBloodOath) return rollChance(0.98);
      if (areLovers && !hasSevereBadBlood) return rollChance(0.95);
      if (hasSevereBadBlood) return rollChance(0.58);
      const effM = getEffectiveMorality(self);
      let sitChance = effM === 'good' ? 0.92 : effM === 'neutral' ? 0.87 : 0.68;
      if (
        isArcticClearedHuman(other, state.dayNumber) ||
        getDirectedArcticSuspicion(self, other) < 2.0
      ) {
        sitChance += 0.04;
      }
      if (self.insanityPoints >= Math.max(2, self.insanityThreshold - 1)) {
        sitChance -= 0.08;
      }
      return rollChance(Math.max(0.50, Math.min(0.96, sitChance)));
    }
    if (areBloodOath) return rollChance(0.90);
    if (areLovers && !hasBadBlood) return rollChance(0.82);
    if (hasBadBlood) return rollChance(0.18);
    const effM = getEffectiveMorality(self);
    let sitChance = effM === 'good' ? 0.66 : effM === 'neutral' ? 0.54 : 0.30;
    // Veteran Thing-hunters are sharper at noticing the silent, frost-free breath of an unexposed Thing
    const hunterBonus = getTributeThingHunterBonus(self);
    if (hunterBonus > 0) {
      sitChance -= Math.min(0.12, hunterBonus * 0.12);
    }
    if (self.insanityPoints >= Math.max(2, self.insanityThreshold - 1)) {
      sitChance -= 0.14;
    }
    return rollChance(Math.max(0.12, Math.min(0.86, sitChance)));
  };

  const aSits = decideSitOut(tA, tB);
  const bSits = decideSitOut(tB, tA);

  logs.push({
    id: nextId('log'),
    category: 'arena',
    text: `FINAL TWO IN THE DARK — With the generators dead and Outpost 31 plunging toward -90°C, ${tA.name} and ${tB.name} face each other through drifting frost, forced to decide whether to attack out of paranoia or lower their weapons and wait out the cold together.`,
    involvedIds: [tA.id, tB.id],
  });

  if (aSits && bSits) {
    if (!aIsThing && !bIsThing) {
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `Neither ${tA.name} nor ${tB.name} pulls the trigger. Exhausted and shivering in the pitch-black ruins of the Main Generator Compound, they sit down in the freezing snow side by side to wait for the end — both fully human. Detecting no Thing left among them, Gamemaker extraction hovercrafts pierce the storm just in time to pull BOTH survivors from the dead outpost!`,
        involvedIds: [tA.id, tB.id],
      });
      state.gameOver = true;
      state.victorIds = [tA.id, tB.id];
      state.arcticStationOutcome = 'two_victors';
      state.victoryMessage = `TWO HUMAN VICTORS! ${tA.name} (District ${tA.district}) and ${tB.name} (District ${tB.district}) refused to kill each other in the dead dark of Outpost 31 and were extracted together by the Gamemakers!`;
      return true;
    } else {
      const human = aIsThing ? tB : tA;
      const thing = aIsThing ? tA : tB;
      const hp = getPronouns(human);
      const tp = getPronouns(thing);
      logs.push({
        id: nextId('log'),
        category: 'arena',
        text: `${human.name} lowers ${hp.poss} weapon and sits down in the freezing dark beside ${thing.name}, choosing to wait out the end rather than give in to paranoia. ${thing.name} sits motionless across from ${hp.obj}, breath never fogging in the subzero air — silently waiting as ${human.name} slowly freezes to death before claiming the dead outpost alone.`,
        involvedIds: [human.id, thing.id],
      });
      killTribute(
        state,
        human,
        `froze to death waiting in the dark beside an unexposed Thing (${thing.name})`,
        phaseLabel,
        logs,
        thing.id
      );
      state.gameOver = true;
      state.victorIds = [];
      state.arcticStationOutcome = 'thing_victory';
      state.victoryMessage = `THE THING WINS! ${human.name} chose to sit out the cold beside ${thing.name}, never realizing ${tp.subj} was an unexposed Thing. The organism simply waited for the last human to freeze to death.`;
      return true;
    }
  }

  // At least one human snaps out of paranoia and attacks!
  const attackers = [
    ...(!aSits ? [tA] : []),
    ...(!bSits ? [tB] : []),
  ];
  const attackerNames = formatTributeNames(attackers);
  logs.push({
    id: nextId('log'),
    category: 'combat',
    text:
      attackers.length === 2
        ? `Paranoia wins out in the freezing dark — ${tA.name} and ${tB.name} both lunge at each other, certain the other cannot be human!`
        : `Paranoia overwhelms ${attackerNames} in the pitch-black ruins — refusing to sit beside a possible monster, ${attackerNames} ${attackers.length === 1 ? 'attacks' : 'attack'}!`,
    involvedIds: [tA.id, tB.id],
  });

  // If either combatant is an unexposed Thing, its cover breaks in the desperate final duel!
  if (aIsThing || bIsThing) {
    const thing = aIsThing ? tA : tB;
    thing.isInfiltratorThing = false;
    thing.thingExposed = true;
    if (!thing.thingExposedWhen) thing.thingExposedWhen = phaseLabel;
    if (!thing.thingExposedHow) {
      thing.thingExposedHow = 'Exposed in the blacked-out Final Two standoff';
    }
    logs.push({
      id: nextId('log'),
      category: 'arena',
      text: `THE MASK SPLITS! Under attack in the blacked-out compound, ${thing.name}'s human disguise tears open permanently into a shrieking mass of alien tendrils for the final duel!`,
      involvedIds: [tA.id, tB.id],
    });
  }

  let duelRounds = 0;
  while (tA.alive && tB.alive && duelRounds < 25) {
    duelRounds += 1;
    resolveTeamVsTeamCombat(state, [tA], [tB], logs, phaseLabel, {
      skipEatingUnrecognizedNightlock: true,
      disableSpares: true,
    });
    finalizePendingCriticalDeaths(state, logs, phaseLabel);
  }

  const remaining = [tA, tB].filter((t) => t.alive);
  if (remaining.length === 0) {
    state.gameOver = true;
    state.victorIds = [];
    state.arcticStationOutcome = 'no_victor';
    state.victoryMessage =
      'NO VICTOR — Both final survivors perished in the blacked-out ruins of Outpost 31. Only frozen silence remains.';
    return true;
  }

  const sole = remaining[0];
  if (sole.isAssimilatedThing) {
    state.gameOver = true;
    state.victorIds = [];
    state.arcticStationOutcome = 'thing_victory';
    state.victoryMessage = `THE THING WINS! ${sole.name} slaughtered the final human survivor amid the dead, powerless ruins of Outpost 31.`;
    return true;
  }

  const injLimit = state.config.criticalInjuryLimit;
  if (
    injLimit !== null &&
    sole.pendingCriticalDeath &&
    sole.criticalInjuries.length >= injLimit
  ) {
    const saved = resolveSoleSurvivorCriticalInjury(state, sole, logs, phaseLabel);
    if (!saved || !sole.alive) {
      state.gameOver = true;
      state.victorIds = [];
      state.arcticStationOutcome = 'no_victor';
      state.victoryMessage =
        'NO VICTOR — The last human survivor succumbed to fatal injuries in the freezing dark of Outpost 31 before extraction could arrive.';
      return true;
    }
  }

  state.gameOver = true;
  state.victorIds = [sole.id];
  state.arcticStationOutcome = 'one_victor';
  state.victoryMessage = `SOLE HUMAN VICTOR! ${sole.name} of District ${sole.district} survived the Outpost 31 nightmare and was extracted by Gamemaker hovercraft before the -90°C blackout claimed ${getPronouns(sole).obj}.`;
  logs.push({
    id: nextId('log'),
    category: 'arena',
    text: `GAMEMAKER EXTRACTION — With Outpost 31's power dead and temperatures plummeting toward -90°C, a Gamemaker rescue craft descends through the blizzard to extract sole human survivor ${sole.name} from the frozen ruins.`,
    involvedIds: [sole.id],
  });
  return true;
}

function checkSameTeamOrEndgame(
  state: EngineState,
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  if (state.gameOver) return true;
  beginDeferredRespects(state);
  try {

  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive);

  // During active Blackest Night, all living tributes fight together in Coalition of Light until Nekron falls (or all living perish!)
  if (state.comicWorldState?.blackestNightActive) {
    if (living.length === 0) {
      state.comicWorldState.blackestNightVictory = true;
      state.comicWorldState.blackestNightActive = false;
      state.gameOver = true;
      state.victorIds = [];
      state.victoryMessage =
        'THE BLACKEST NIGHT TRIUMPHS! Nekron and the Black Lantern Corps extinguish every living light across Oa. Death claims total victory.';
      return true;
    }
    return false;
  }

  // Star Trek: Borg Collective Assimilation Victory & Active Drone Endgame Lock
  if (state.config.arenaThemeId === 'star_trek_enterprise') {
    const sys = state.biomeSystemState;
    const activeBorgDrones = getActiveStarTrekBorgDrones(state);
    const borgAutoWin = state.config.starTrekBorgAutoWinEnabled !== false;
    if (
      borgAutoWin &&
      (sys?.stBorgCollectiveVictory ||
        (living.length === 0 &&
          sys?.borgOutbreakActive &&
          (activeBorgDrones.length > 0 ||
            (state.deathLog.length > 0 &&
              /borg/i.test(state.deathLog[state.deathLog.length - 1]?.causeOfDeath ?? '')))))
    ) {
      if (sys) sys.stBorgCollectiveVictory = true;
      state.gameOver = true;
      state.victorIds = [];
      state.victoryMessage =
        'BORG COLLECTIVE VICTORY! Resistance was futile—the Collective has assimilated the U.S.S. Enterprise and every remaining survivor.';
      return true;
    }
    // The game CANNOT end while active Borg drones remain (when Borg Collective Win is enabled)
    if (borgAutoWin && activeBorgDrones.length > 0 && living.length >= 1) {
      return false;
    }
  }

  // Capitol Co-Op Siege Mode: all tributes fight together to storm President Snow's Mansion (Rebellion Victory vs Capitol Victory)
  if (isCapitolSiegeMode(state)) {
    const sys = state.biomeSystemState ?? (state.biomeSystemState = {});
    if (living.length === 0) {
      sys.capitolSiegeCompleted = true;
      sys.capitolSiegeOutcome = 'capitol_victory';
      state.gameOver = true;
      state.victorIds = [];
      state.victoryMessage =
        'CAPITOL VICTORY — President Snow’s Gamemaker pods, Peacekeepers, and Transfer lizard mutts wipe out the Rebel Strike Force before Snow’s Mansion can fall.';
      return true;
    }
    if (sys.capitolSiegeCompleted) {
      state.gameOver = true;
      if (sys.capitolSiegeOutcome === 'rebellion_victory' && state.victorIds.length === 0) {
        state.victorIds = living.map((t) => t.id);
      }
      return true;
    }
    // Keep going until Stage 5 is cleared or all rebels fall (even if only 1 rebel remains!)
    return false;
  }

  // Clockwork Archipelago Rebel Breakout Mode: District 13 Hovercraft Extraction early victory!
  if (isArchipelagoBreakoutMode(state) && state.biomeSystemState?.archBreakoutSucceeded) {
    state.gameOver = true;
    if (state.victorIds.length === 0) {
      state.victorIds = (state.biomeSystemState.archBreakoutExtractedIds ?? []).filter(
        (id) => state.tributes[id]?.alive
      );
    }
    return true;
  }

  // Kingdom of Camelot (or Cross-Biome Relic Quest): Holy Grail Ascension Victory!
  if ((state.biomeSystemState?.camelotGrailAscendedIds?.length ?? 0) > 0) {
    state.gameOver = true;
    if (state.victorIds.length === 0) {
      state.victorIds = (state.biomeSystemState?.camelotGrailAscendedIds ?? []).filter(
        (id) => state.tributes[id]?.alive
      );
    }
    return true;
  }

  // Ancient Egypt & Valley of Kings (or Cross-Biome Plagues & Tombs): Living Pharaoh Ascension Victory!
  if ((state.biomeSystemState?.egyptPharaohAscendedIds?.length ?? 0) > 0) {
    state.gameOver = true;
    if (state.victorIds.length === 0) {
      state.victorIds = (state.biomeSystemState?.egyptPharaohAscendedIds ?? []).filter(
        (id) => state.tributes[id]?.alive
      );
    }
    return true;
  }

  // Arctic Horror Station (The Thing): dedicated endgame rules!
  if (state.config.arenaThemeId === 'arctic_station') {
    if (living.length === 0) {
      state.gameOver = true;
      state.victorIds = [];
      state.arcticStationOutcome = 'no_victor';
      state.victoryMessage =
        'NO VICTOR — Every tribute at Outpost 31 has perished beneath the polar blackout. Only silence remains on the ice.';
      return true;
    }

    if (tryArcticThingsFinishAllDownedHumans(state, logs, phaseLabel)) {
      return true;
    }

    // If ONLY Things remain alive (1 or more), the Thing wins immediately!
    if (living.every((t) => t.isAssimilatedThing)) {
      state.gameOver = true;
      state.victorIds = [];
      state.arcticStationOutcome = 'thing_victory';
      const thingNames = formatTributeNames(living);
      state.victoryMessage = `THE THING WINS! Every human at Outpost 31 has been eliminated — only assimilated organism${living.length === 1 ? '' : 's'} (${thingNames}) remain.`;
      logs.push({
        id: nextId('log'),
        category: 'arena',
        text: `TOTAL ASSIMILATION — No human tributes remain alive at Outpost 31! Only ${thingNames} walk the ice in stolen flesh. THE THING WINS!`,
        involvedIds: living.map((t) => t.id),
      });
      return true;
    }

    // Exactly 1 living tribute (guaranteed human since all-Thing check passed above)
    if (living.length === 1) {
      const sole = living[0];
      const injLimit = state.config.criticalInjuryLimit;
      if (
        injLimit !== null &&
        sole.pendingCriticalDeath &&
        sole.criticalInjuries.length >= injLimit
      ) {
        const saved = resolveSoleSurvivorCriticalInjury(state, sole, logs, phaseLabel);
        if (!saved || !sole.alive) {
          state.gameOver = true;
          state.victorIds = [];
          state.arcticStationOutcome = 'no_victor';
          state.victoryMessage =
            'NO VICTOR — The last human survivor succumbed before extraction could reach Outpost 31.';
          return true;
        }
      }
      state.gameOver = true;
      state.victorIds = [sole.id];
      state.arcticStationOutcome = 'one_victor';
      state.victoryMessage = state.arcticPowerOutage || state.finalEventOccurred
        ? `SOLE HUMAN VICTOR! ${sole.name} of District ${sole.district} outlasted the Outpost 31 outbreak and was extracted by Gamemaker intervention from the powerless station!`
        : `SOLE HUMAN VICTOR! ${sole.name} of District ${sole.district} is the sole human survivor and Victor of Outpost 31!`;
      return true;
    }

    // Before the Final Event: all remaining tributes being on the same team (or 2 tributes remaining)
    // does NOT end the game — the game keeps going because of the Thing threat!
    if (!state.finalEventOccurred) {
      return false;
    }

    // During / after the Final Event:
    if (living.length === 2) {
      return resolveArcticFinalTwo(state, living[0], living[1], logs, phaseLabel);
    }

    // 3+ living tributes during the Final Battle: if all are on one team (or same romance),
    // paranoia shatters the alliance! At most ONE bonded pair (lovers or blood-oath allies) may stick together.
    const arcticFirstTeam = living[0].teamId;
    const arcticAllSameTeam =
      arcticFirstTeam !== null && living.every((t) => t.teamId === arcticFirstTeam);
    const arcticAllSameRomance =
      living.length >= 2 &&
      living.every((a) => living.every((b) => a.id === b.id || isInRomanceWith(a, b)));

    if (!arcticAllSameTeam && !arcticAllSameRomance) return false;

    state.inFinalePhase = true;
    state.finalFightFormerAllyIds = living.map((t) => t.id);

    // Find at most one bonded pair (lovers or blood-oath/protective-pact pair) who may stick together
    let bondedPairIds: [string, string] | null = null;
    if (!arcticAllSameRomance && rollChance(0.55)) {
      const candidatePairs: Array<[TributeState, TributeState]> = [];
      for (let i = 0; i < living.length; i++) {
        for (let j = i + 1; j < living.length; j++) {
          const a = living[i];
          const b = living[j];
          const isLoverPair = isInRomanceWith(a, b);
          const isOathPair = a.bloodOathPartnerId === b.id || b.bloodOathPartnerId === a.id;
          if (isLoverPair || isOathPair) {
            candidatePairs.push([a, b]);
          }
        }
      }
      if (candidatePairs.length > 0) {
        const picked = pickRandom(candidatePairs);
        bondedPairIds = [picked[0].id, picked[1].id];
      }
    }

    const bondedPairNames = bondedPairIds
      ? `${state.tributes[bondedPairIds[0]].name} and ${state.tributes[bondedPairIds[1]].name}`
      : null;

    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: bondedPairNames
        ? `PARANOIA SHATTERS THE ALLIANCE! Trapped in the blacked-out Main Generator Compound with the power dead, the final ${living.length} survivors (${formatTributeNames(living)}) fracture in terror — everyone turns on everyone else, with only ${bondedPairNames} refusing to abandon each other!`
        : `PARANOIA SHATTERS THE ALLIANCE! Trapped in the pitch-black ruins of the Main Generator Compound with no power and no way to know who is still human, the final ${living.length} allies (${formatTributeNames(living)}) snap and turn on one another in a frantic every-tribute-for-themselves bloodbath!`,
      involvedIds: living.map((l) => l.id),
    });

    if (arcticAllSameTeam && arcticFirstTeam && state.teams[arcticFirstTeam]) {
      delete state.teams[arcticFirstTeam];
      endTeamRecord(
        state,
        arcticFirstTeam,
        phaseLabel,
        'shattered by Outpost 31 final-battle paranoia'
      );
    }
    for (const m of living) m.teamId = null;

    const buildArcticBreakupFactions = (pool: TributeState[]): TributeState[][] => {
      const used = new Set<string>();
      const factions: TributeState[][] = [];
      if (bondedPairIds) {
        const p1 = pool.find((t) => t.id === bondedPairIds![0] && t.alive);
        const p2 = pool.find((t) => t.id === bondedPairIds![1] && t.alive);
        if (p1 && p2 && pool.length >= 3) {
          factions.push([p1, p2]);
          used.add(p1.id);
          used.add(p2.id);
        }
      }
      for (const t of pool) {
        if (!t.alive || used.has(t.id)) continue;
        used.add(t.id);
        factions.push([t]);
      }
      return factions;
    };

    let remaining = [...living];
    let rounds = 0;
    while (remaining.length >= 3 && rounds < 40) {
      rounds += 1;
      // If any exposed Thing exists mid-final-fight, ALL living humans immediately unite to kill it first!
      runArcticFinalEventExposedThingCoalition(
        state,
        phaseLabel,
        logs,
        Math.random,
        () => nextId('log'),
        buildArcticThingCallbacks(state)
      );
      remaining = remaining.filter((t) => t.alive);
      if (tryArcticThingsFinishAllDownedHumans(state, logs, phaseLabel)) {
        return true;
      }
      if (remaining.length < 3 || remaining.every((t) => t.isAssimilatedThing)) break;

      const activeRemaining = remaining.filter((t) => !isCriticallyIncapacitated(state, t));
      const activeFactions = buildArcticBreakupFactions(activeRemaining);
      if (activeFactions.length < 2) {
        finalizePendingCriticalDeaths(state, logs, phaseLabel);
        remaining = remaining.filter((t) => t.alive);
        if (tryArcticThingsFinishAllDownedHumans(state, logs, phaseLabel)) {
          return true;
        }
        if (remaining.length >= 3 && remaining.every((t) => isCriticallyIncapacitated(state, t))) {
          break;
        }
        continue;
      }
      // Prioritize fighting whichever faction a living human is most suspicious of first!
      let bestPair: [TributeState[], TributeState[]] | null = null;
      let bestSusp = 0;
      const shuffledFactions = shuffle(activeFactions);
      for (let i = 0; i < shuffledFactions.length; i++) {
        for (let j = i + 1; j < shuffledFactions.length; j++) {
          const fA = shuffledFactions[i];
          const fB = shuffledFactions[j];
          let pairSusp = 0;
          for (const a of fA) {
            if (!a.isAssimilatedThing) {
              for (const b of fB) {
                pairSusp = Math.max(pairSusp, getDirectedArcticSuspicion(a, b));
              }
            }
          }
          for (const b of fB) {
            if (!b.isAssimilatedThing) {
              for (const a of fA) {
                pairSusp = Math.max(pairSusp, getDirectedArcticSuspicion(b, a));
              }
            }
          }
          if (pairSusp > bestSusp) {
            bestSusp = pairSusp;
            bestPair = [fA, fB];
          }
        }
      }
      const [sideA, sideB] = bestPair ?? [shuffledFactions[0], shuffledFactions[1]];
      resolveTeamVsTeamCombat(state, sideA, sideB, logs, phaseLabel, {
        skipEatingUnrecognizedNightlock: true,
        disableSpares: rounds >= 8,
      });
      remaining = remaining.filter((t) => t.alive);
    }

    finalizePendingCriticalDeaths(state, logs, phaseLabel);
    remaining = remaining.filter((t) => t.alive);

    if (remaining.length === 0) {
      state.gameOver = true;
      state.victorIds = [];
      state.arcticStationOutcome = 'no_victor';
      state.victoryMessage =
        'NO VICTOR — Paranoia consumed every last survivor in the powerless ruins of Outpost 31.';
      return true;
    }
    if (remaining.every((t) => t.isAssimilatedThing)) {
      state.gameOver = true;
      state.victorIds = [];
      state.arcticStationOutcome = 'thing_victory';
      state.victoryMessage = `THE THING WINS! Only assimilated organism${remaining.length === 1 ? '' : 's'} (${formatTributeNames(remaining)}) survived the paranoid final collapse of Outpost 31.`;
      return true;
    }
    if (remaining.length === 1) {
      const sole = remaining[0];
      const injLimit = state.config.criticalInjuryLimit;
      if (
        injLimit !== null &&
        sole.pendingCriticalDeath &&
        sole.criticalInjuries.length >= injLimit
      ) {
        const saved = resolveSoleSurvivorCriticalInjury(state, sole, logs, phaseLabel);
        if (!saved || !sole.alive) {
          state.gameOver = true;
          state.victorIds = [];
          state.arcticStationOutcome = 'no_victor';
          state.victoryMessage =
            'NO VICTOR — The last human survivor bled out in the freezing dark of Outpost 31 before Gamemaker extraction could arrive.';
          return true;
        }
      }
      state.gameOver = true;
      state.victorIds = [sole.id];
      state.arcticStationOutcome = 'one_victor';
      state.victoryMessage = `SOLE HUMAN VICTOR! ${sole.name} of District ${sole.district} survived the paranoid final clash in the dead ruins of Outpost 31 and was extracted by Gamemaker hovercraft!`;
      return true;
    }
    return resolveArcticFinalTwo(state, remaining[0], remaining[1], logs, phaseLabel);
  }

  if (living.length === 0) {
    state.gameOver = true;
    const escapedIds =
      state.config.arenaThemeId === 'alcatraz_prison'
        ? state.biomeSystemState?.alcatrazEscapedIds ?? []
        : state.config.arenaThemeId === 'labyrinth_maze'
        ? state.biomeSystemState?.labyrinthEscapedIds ?? []
        : state.config.arenaThemeId === 'the_backrooms'
        ? state.biomeSystemState?.backroomsEscapedIds ?? []
        : state.config.arenaThemeId === 'orbital_station'
        ? state.biomeSystemState?.nostromoNarcissusEscapedIds ?? []
        : state.config.arenaThemeId === 'hadleys_hope'
        ? state.biomeSystemState?.aliensDropshipEscapedIds ?? []
        : state.config.arenaThemeId === 'predator_jungle'
        ? state.biomeSystemState?.predChopperExtractedIds ?? []
        : state.config.arenaThemeId === 'willy_wonka_factory'
        ? state.biomeSystemState?.wonkaEscapedIds ?? []
        : state.config.arenaThemeId === 'living_leviathan'
        ? state.biomeSystemState?.leviathanEscapedIds ?? []
        : [];
    if (escapedIds.length > 0) {
      const escapedList = escapedIds
        .map((id) => state.tributes[id])
        .filter((t): t is TributeState => Boolean(t));
      for (const et of escapedList) et.alive = true;
      state.victorIds = escapedList.map((et) => et.id);
      state.victoryMessage =
        state.config.arenaThemeId === 'predator_jungle'
          ? `“GET TO THE CHOPPA!” EXTRACTION VICTORY! No one survived on the jungle floor — ${formatTributeNames(escapedList)}, who extracted aboard the Val Verde Chopper, ${escapedList.length === 1 ? 'is' : 'are'} crowned Victor${escapedList.length === 1 ? '' : 's'}!`
          : state.config.arenaThemeId === 'orbital_station'
          ? `NARCISSUS SHUTTLE ESCAPE! Nobody survived aboard the USCSS Nostromo — ${formatTributeNames(escapedList)}, who escaped aboard the Narcissus shuttle, ${escapedList.length === 1 ? 'is' : 'are'} crowned Victor${escapedList.length === 1 ? '' : 's'}!`
          : state.config.arenaThemeId === 'hadleys_hope'
          ? `CHEYENNE DROPSHIP EXTRACTION! Hadley’s Hope was wiped off LV-426 — ${formatTributeNames(escapedList)}, who extracted aboard Bishop’s Cheyenne Dropship, ${escapedList.length === 1 ? 'is' : 'are'} crowned Victor${escapedList.length === 1 ? '' : 's'}!`
          : state.config.arenaThemeId === 'willy_wonka_factory'
          ? `GREAT GLASS ELEVATOR ESCAPE! No remaining guest survived inside the factory — ${formatTributeNames(escapedList)}, who soared through the glass roof aboard the Great Glass Elevator, ${escapedList.length === 1 ? 'is' : 'are'} crowned Victor${escapedList.length === 1 ? '' : 's'}!`
          : state.config.arenaThemeId === 'the_backrooms'
          ? `FRONTROOMS ESCAPE VICTORY! No remaining tribute survived inside the endless halls — ${formatTributeNames(escapedList)}, who escaped through the Level 3999 Exit Door back to reality, ${escapedList.length === 1 ? 'is' : 'are'} crowned Victor${escapedList.length === 1 ? '' : 's'}!`
          : state.config.arenaThemeId === 'living_leviathan'
          ? `BLOWHOLE EJECTION ESCAPE! No remaining tribute survived inside the Leviathan’s belly — ${formatTributeNames(escapedList)}, who triggered the gag reflex and rocketed out into the open ocean, ${escapedList.length === 1 ? 'is' : 'are'} crowned Victor${escapedList.length === 1 ? '' : 's'}!`
          : state.config.arenaThemeId === 'labyrinth_maze'
          ? `LABYRINTH ESCAPE VICTORY! No remaining tribute survived inside the maze — ${formatTributeNames(escapedList)}, who escaped through the Gate of Dawn earlier, ${escapedList.length === 1 ? 'is' : 'are'} crowned Victor${escapedList.length === 1 ? '' : 's'}!`
          : `ALCATRAZ BREAKOUT VICTORY! No remaining inmate survived on the island — ${formatTributeNames(escapedList)}, who escaped Alcatraz earlier, ${escapedList.length === 1 ? 'is' : 'are'} crowned Victor${escapedList.length === 1 ? '' : 's'}!`;
    } else {
      state.victorIds = [];
      state.victoryMessage = 'Every tribute in the arena has perished. There is no victor.';
    }
    return true;
  }

  // Alcatraz & Shifting Labyrinth: Require Escape to Win keeps the game running while >= 1 non-escaped tribute is alive until the Final Event occurs!
  if (isRequireEscapeToWinActive(state) && living.length > 0 && !state.finalEventOccurred) {
    return false;
  }

  if (living.length === 1) {
    const sole = living[0];
    const injLimit = state.config.criticalInjuryLimit;
    if (
      injLimit !== null &&
      sole.pendingCriticalDeath &&
      sole.criticalInjuries.length >= injLimit
    ) {
      const saved = resolveSoleSurvivorCriticalInjury(state, sole, logs, phaseLabel);
      if (!saved || !sole.alive) {
        state.gameOver = true;
        state.victorIds = [];
        state.victoryMessage = 'Every tribute in the arena has perished. There is no victor.';
        return true;
      }
    }
    state.gameOver = true;
    state.victorIds = [sole.id];
    state.victoryMessage = `${sole.name} of District ${sole.district} is the sole survivor and Victor of the Hunger Games!`;
    return true;
  }

  // X-Men Faction Shared Victory (Xavier's School vs Brotherhood)
  if (
    state.config.arenaThemeId === 'xmen_mansion' &&
    Boolean(state.config.allSameTeamAutoWin || state.config.xmenFactionAutoWinEnabled) &&
    living.length >= 2 &&
    living.every(
      (t) =>
        Boolean(t.mutantFaction) && t.mutantFaction === living[0].mutantFaction
    )
  ) {
    const fac = living[0].mutantFaction;
    const factionLabel = fac === 'brotherhood' ? 'Brotherhood of Mutants' : "Xavier's School";
    state.gameOver = true;
    state.victorIds = living.map((t) => t.id);
    state.victoryMessage = `${factionLabel.toUpperCase()} VICTORY! All ${living.length} surviving mutants (${formatTributeNames(living)}) belong to ${factionLabel} and claim automatic shared Victory!`;
    return true;
  }

  // Star Wars: Jedi Order vs. Sith Empire Shared Victory
  if (
    state.config.arenaThemeId === 'star_wars_tatooine' &&
    Boolean(state.config.allSameTeamAutoWin || state.config.starWarsFactionAutoWinEnabled) &&
    living.length >= 2
  ) {
    const getSwSide = (t: TributeState): 'jedi' | 'sith' | null => {
      const a = t.biomeState?.forceAlignment;
      if (a === 'light') return 'jedi';
      if (a === 'dark' || a === 'dark_jedi') return 'sith';
      return null;
    };
    const firstSide = getSwSide(living[0]);
    if (firstSide && living.every((t) => getSwSide(t) === firstSide)) {
      const label = firstSide === 'sith' ? 'Sith Empire' : 'Jedi Order';
      state.gameOver = true;
      state.victorIds = living.map((t) => t.id);
      state.victoryMessage = `${label.toUpperCase()} VICTORY! All ${living.length} surviving Force-sensitives (${formatTributeNames(living)}) stand united under the ${label} and claim automatic shared Victory over Tatooine!`;
      return true;
    }
  }

  // Halo: UNSC Spartans vs. Covenant Separatists Shared Victory
  if (
    state.config.arenaThemeId === 'halo_ring' &&
    Boolean(state.config.allSameTeamAutoWin || state.config.haloFactionAutoWinEnabled) &&
    living.length >= 2
  ) {
    const getHaloFac = (t: TributeState) =>
      (t.biomeState as Record<string, unknown> | undefined)?.haloFactionTeam as
        | 'unsc'
        | 'covenant'
        | undefined;
    const firstFac = getHaloFac(living[0]);
    if (firstFac && living.every((t) => getHaloFac(t) === firstFac)) {
      const label = firstFac === 'covenant' ? 'Covenant Separatists' : 'UNSC Spartans';
      state.gameOver = true;
      state.victorIds = living.map((t) => t.id);
      state.victoryMessage = `${label.toUpperCase()} VICTORY! All ${living.length} surviving warriors (${formatTributeNames(living)}) fight under the ${label} banner and claim automatic shared Victory on Installation 04!`;
      return true;
    }
  }

  // Wizard School House Shared Victory
  if (
    state.config.arenaThemeId === 'wizard_school' &&
    Boolean(state.config.allSameTeamAutoWin || state.config.wizardHouseAutoWinEnabled) &&
    living.length >= 2 &&
    living.every((t) => Boolean(t.biomeState?.wizardHouse) && t.biomeState?.wizardHouse === living[0].biomeState?.wizardHouse)
  ) {
    const house = living[0].biomeState!.wizardHouse!;
    state.gameOver = true;
    state.victorIds = living.map((t) => t.id);
    state.victoryMessage = `HOUSE ${house.toUpperCase()} VICTORY! All ${living.length} remaining wizards (${formatTributeNames(living)}) belong to House ${house} and claim the House Cup & shared Victory!`;
    return true;
  }

  // Elemental Kingdom Nation Shared Victory
  if (
    state.config.arenaThemeId === 'elemental_kingdom' &&
    Boolean(state.config.allSameTeamAutoWin || state.config.elementalNationAutoWinEnabled) &&
    living.length >= 2 &&
    living.every((t) => Boolean(t.elementType) && t.elementType === living[0].elementType)
  ) {
    const nation = living[0].elementType!;
    state.gameOver = true;
    state.victorIds = living.map((t) => t.id);
    state.victoryMessage = `${nation.toUpperCase()} NATION VICTORY! All ${living.length} surviving benders (${formatTributeNames(living)}) hail from the ${nation} Nation and claim shared Victory!`;
    return true;
  }

  // Transylvanian Haunted Castle: Gothic Faction Shared Victory (Vampires / Werewolves / Monster Hunters)
  if (
    state.config.arenaThemeId === 'haunted_castle' &&
    state.config.hauntedCastleCurseMode === 'factions' &&
    Boolean(state.config.allSameTeamAutoWin || state.config.hauntedCastleFactionAutoWinEnabled) &&
    living.length >= 2 &&
    living.every(
      (t) =>
        Boolean(t.biomeState?.castleFaction) &&
        t.biomeState?.castleFaction === living[0].biomeState?.castleFaction
    )
  ) {
    const fac = living[0].biomeState!.castleFaction!;
    const label =
      fac === 'vampire'
        ? 'VAMPIRE COVEN'
        : fac === 'werewolf'
        ? 'LYCANTHROPE PACK'
        : 'VAN HELSING HUNTER ORDER';
    state.gameOver = true;
    state.victorIds = living.map((t) => t.id);
    state.victoryMessage = `${label} VICTORY! All ${living.length} surviving tributes (${formatTributeNames(living)}) belong to the ${label} and claim shared dominion over the Transylvanian Castle!`;
    return true;
  }

  // Eldritch Harbor of Innsmouth: Cult of the Old Ones Shared Victory
  if (
    state.config.arenaThemeId === 'lovecraft' &&
    state.config.lovecraftCultAutoWinEnabled &&
    living.length >= 2 &&
    living.every((t) => Boolean(t.biomeState?.eldritchWorshipper))
  ) {
    state.gameOver = true;
    state.victorIds = living.map((t) => t.id);
    state.victoryMessage = `THE STARS ARE RIGHT — CULTIST ASCENSION! All ${living.length} remaining tributes (${formatTributeNames(living)}) are devoted Cultists of the Old Ones and claim shared cosmic Victory over Innsmouth Harbor!`;
    return true;
  }

  // Green Lantern: Black Lantern Power Battery Bearer wins immediately if ONLY their Black Lantern Minions remain alive!
  if (state.config.arenaThemeId === 'green_lantern_oa') {
    const batteryBearer = living.find((t) => t.hasBlackPowerBattery);
    if (
      batteryBearer &&
      living.every(
        (t) =>
          t.id === batteryBearer.id ||
          (t.isBlackLanternMinion && t.blackLanternMasterId === batteryBearer.id)
      )
    ) {
      syncGreenLanternPhaseState(state);
      const survivingMinions = living.filter((t) => t.id !== batteryBearer.id);
      state.gameOver = true;
      state.victorIds = [batteryBearer.id];
      state.victoryMessage =
        survivingMinions.length > 0
          ? `BLACK POWER BATTERY DOMINION! ${batteryBearer.name} of District ${batteryBearer.district} claims sole Victory over Oa, commanding ${survivingMinions.length} surviving Black Lantern Minion${survivingMinions.length === 1 ? '' : 's'} (${formatTributeNames(survivingMinions)}) without needing to destroy them!`
          : `BLACK POWER BATTERY DOMINION! ${batteryBearer.name} of District ${batteryBearer.district} claims Victory over Oa with the Black Lantern Power Battery!`;
      return true;
    }

    // Green Lantern Corps Shared Victory modifier: if all remaining living tributes belong to the same Lantern Corps, they automatically win together!
    if (isGreenLanternCorpsAutoWinMode(state) && living.length >= 2) {
      const firstCorps = getEffectiveLanternCorps(living[0]);
      if (firstCorps && living.every((t) => getEffectiveLanternCorps(t) === firstCorps)) {
        syncGreenLanternPhaseState(state);
        const meta = getLanternCorpsDisplayMeta(firstCorps);
        state.gameOver = true;
        state.victorIds = living.map((t) => t.id);
        state.victoryMessage = `${meta.corpsName.toUpperCase()} VICTORY! All ${living.length} remaining Lanterns on Oa (${formatTributeNames(living)}) wield the light of ${meta.emotion} and claim automatic shared Victory for the ${meta.corpsName}!`;
        return true;
      }
    }
  }

  // Cross-Biome Lantern Corps Shared Victory modifier: if enabled alongside Lantern Rings gimmick and all survivors share one Corps, they win together!
  if (
    state.config.arenaThemeId !== 'green_lantern_oa' &&
    Boolean(state.config.allSameTeamAutoWin || state.config.greenLanternCorpsAutoWinEnabled) &&
    living.length >= 2 &&
    living.every((t) => Boolean(t.lanternColor) && t.lanternColor === living[0].lanternColor)
  ) {
    const corpColor = living[0].lanternColor!;
    state.gameOver = true;
    state.victorIds = living.map((t) => t.id);
    state.victoryMessage = `${corpColor.toUpperCase()} LANTERN CORPS VICTORY! All ${living.length} remaining Lanterns (${formatTributeNames(living)}) wield the ${corpColor} light together and claim automatic shared Victory!`;
    return true;
  }

  if (living.length === 2) {
    if (checkSameDistrictRuleForFinalTwo(state, living[0], living[1], logs)) {
      return true;
    }
  }

  // Check if all living tributes are on the SAME team OR all in the same romantic relationship
  const firstTeamId = living[0].teamId;
  const allSameTeam =
    firstTeamId !== null && living.every((t) => t.teamId === firstTeamId);
  const areAllInSameRomance = (pool: TributeState[]): boolean =>
    pool.length >= 2 &&
    pool.every((a) => pool.every((b) => a.id === b.id || isInRomanceWith(a, b)));
  const allLivingInSameRomance = areAllInSameRomance(living);

  if (!allSameTeam && !allLivingInSameRomance) return false;

  // Base-Game Variable: All-Same-Team Automatic Shared Victory
  if (allSameTeam && state.config.allSameTeamAutoWin && living.length >= 2) {
    logs.push({
      id: nextId('log'),
      category: 'gamemaker',
      text: `ALLIANCE SHARED VICTORY! With no enemies left standing in the arena, allied teammates ${formatTributeNames(living)} lay down their weapons and claim shared Victory together!`,
      involvedIds: living.map((t) => t.id),
      victorIds: living.map((t) => t.id),
    });
    state.gameOver = true;
    state.victorIds = living.map((t) => t.id);
    state.victoryMessage = `ALLIANCE VICTORY! ${formatTributeNames(living)} stood united to the very end and won the Hunger Games together as a team!`;
    return true;
  }
  state.inFinalePhase = true;
  state.finalFightFormerAllyIds = living.map((t) => t.id);
  if (allLivingInSameRomance && living.length >= 3) {
    state.achievementFlags.tragicPolycule = true;
  }

  // If 3 or more on the same team (or all in the same romance): turn on one another until 2, 1, or 0 remain
  // Romantic partners stick together against non-partner allies first; if ALL remaining tributes are in
  // a romance together, they turn on each other until only 2 remain, then follow 2-tribute romance logic.
  if (living.length >= 3) {
    const buildEndgameFactions = (pool: TributeState[]): TributeState[][] => {
      if (pool.length >= 3 && areAllInSameRomance(pool)) {
        return pool.map((t) => [t]);
      }
      const used = new Set<string>();
      const factions: TributeState[][] = [];
      // First: bind any Black Lantern Power Battery Master and their living Black Lantern Minions into one indivisible faction
      const batteryMasters = pool.filter((t) => t.alive && t.hasBlackPowerBattery);
      for (const master of batteryMasters) {
        if (used.has(master.id)) continue;
        const group: TributeState[] = [master];
        used.add(master.id);
        for (const o of pool) {
          if (
            o.alive &&
            !used.has(o.id) &&
            o.isBlackLanternMinion &&
            o.blackLanternMasterId === master.id
          ) {
            used.add(o.id);
            group.push(o);
          }
        }
        factions.push(group);
      }
      for (const t of pool) {
        if (!t.alive || used.has(t.id)) continue;
        const group: TributeState[] = [t];
        used.add(t.id);
        for (const o of pool) {
          if (!o.alive || used.has(o.id)) continue;
          if (group.some((m) => isInRomanceWith(m, o))) {
            used.add(o.id);
            group.push(o);
          }
        }
        factions.push(group);
      }
      return factions;
    };

    const initialFactions = buildEndgameFactions(living);
    const hasCouples = !allLivingInSameRomance && initialFactions.some((f) => f.length >= 2);
    let loggedAllRomanceTurnOnEachOther = allLivingInSameRomance;

    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: allLivingInSameRomance
        ? `With no one left in the arena outside their relationship, the final ${living.length} romantic partners (${formatTributeNames(living)}) realize not all of them can survive and turn on one another!`
        : hasCouples
        ? `With no enemies left in the arena, the final ${living.length} allies (${formatTributeNames(living)}) turn on one another—with bonded allies sticking together against the rest!`
        : `With no enemies left in the arena, the final ${living.length} allies (${formatTributeNames(living)}) turn on one another in a desperate free-for-all!`,
      involvedIds: living.map((l) => l.id),
    });

    // Break the old shared team so factions can fight cleanly (Black Lantern Minions remain bound to their Master)
    if (allSameTeam && firstTeamId && state.teams[firstTeamId]) {
      const oldTeamId = firstTeamId;
      delete state.teams[oldTeamId];
      endTeamRecord(
        state,
        oldTeamId,
        phaseLabel,
        'turned on each other in the finale'
      );
    }
    for (const m of living) m.teamId = null;
    if (state.config.arenaThemeId === 'green_lantern_oa') {
      syncGreenLanternPhaseState(state);
    }

    let remaining = [...living];
    let sameTeamRounds = 0;
    let turnedOnOwnRomanceInFinale = allLivingInSameRomance;
    while (remaining.length >= 3 && sameTeamRounds < 40) {
      sameTeamRounds += 1;
      const activeRemaining = remaining.filter((t) => !isCriticallyIncapacitated(state, t));
      if (
        !loggedAllRomanceTurnOnEachOther &&
        activeRemaining.length >= 3 &&
        areAllInSameRomance(activeRemaining)
      ) {
        loggedAllRomanceTurnOnEachOther = true;
        turnedOnOwnRomanceInFinale = true;
        state.achievementFlags.tragicPolycule = true;
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `With only their relationship left standing, the remaining ${activeRemaining.length} romantic partners (${formatTributeNames(activeRemaining)}) reluctantly turn on one another!`,
          involvedIds: activeRemaining.map((m) => m.id),
        });
      }
      const activeFactions = buildEndgameFactions(activeRemaining);
      if (activeFactions.length < 2) {
        finalizePendingCriticalDeaths(state, logs, phaseLabel);
        remaining = remaining.filter((t) => t.alive);
        if (remaining.length >= 3 && remaining.every((t) => isCriticallyIncapacitated(state, t))) {
          break;
        }
        continue;
      }
      const shuffledFactions = shuffle(activeFactions);
      const sideA = shuffledFactions[0];
      const sideB = shuffledFactions[1];
      resolveTeamVsTeamCombat(state, sideA, sideB, logs, phaseLabel, {
        skipEatingUnrecognizedNightlock: true,
        disableSpares: sameTeamRounds >= 10,
      });
      remaining = remaining.filter((t) => t.alive);
    }

    finalizePendingCriticalDeaths(state, logs, phaseLabel);
    remaining = remaining.filter((t) => t.alive);

    if (remaining.length === 0) {
      state.gameOver = true;
      state.victorIds = [];
      state.victoryMessage = 'All remaining tributes perished in the final clash. There is no victor.';
      return true;
    }
    if (remaining.length === 1) {
      const sole = remaining[0];
      const injLimit = state.config.criticalInjuryLimit;
      if (
        injLimit !== null &&
        sole.pendingCriticalDeath &&
        sole.criticalInjuries.length >= injLimit
      ) {
        const saved = resolveSoleSurvivorCriticalInjury(state, sole, logs, phaseLabel);
        if (!saved || !sole.alive) {
          state.gameOver = true;
          state.victorIds = [];
          state.victoryMessage = 'All remaining tributes perished in the final clash. There is no victor.';
          return true;
        }
      }
      state.gameOver = true;
      state.victorIds = [sole.id];
      state.victoryMessage = `${sole.name} of District ${sole.district} emerges as the sole Victor!`;
      return true;
    }

    // Green Lantern: if ONLY the Black Lantern Power Battery Bearer and their Minions remain, crown the Bearer immediately!
    if (state.config.arenaThemeId === 'green_lantern_oa') {
      const remBearer = remaining.find((t) => t.hasBlackPowerBattery);
      if (
        remBearer &&
        remaining.every(
          (t) =>
            t.id === remBearer.id ||
            (t.isBlackLanternMinion && t.blackLanternMasterId === remBearer.id)
        )
      ) {
        syncGreenLanternPhaseState(state);
        const survivingMinions = remaining.filter((t) => t.id !== remBearer.id);
        state.gameOver = true;
        state.victorIds = [remBearer.id];
        state.victoryMessage =
          survivingMinions.length > 0
            ? `BLACK POWER BATTERY DOMINION! ${remBearer.name} of District ${remBearer.district} claims sole Victory over Oa, commanding ${survivingMinions.length} surviving Black Lantern Minion${survivingMinions.length === 1 ? '' : 's'} (${formatTributeNames(survivingMinions)}) without needing to destroy them!`
            : `BLACK POWER BATTERY DOMINION! ${remBearer.name} of District ${remBearer.district} claims Victory over Oa with the Black Lantern Power Battery!`;
        return true;
      }

      if (isGreenLanternCorpsAutoWinMode(state) && remaining.length >= 2) {
        const firstRemCorps = getEffectiveLanternCorps(remaining[0]);
        if (firstRemCorps && remaining.every((t) => getEffectiveLanternCorps(t) === firstRemCorps)) {
          syncGreenLanternPhaseState(state);
          const meta = getLanternCorpsDisplayMeta(firstRemCorps);
          state.gameOver = true;
          state.victorIds = remaining.map((t) => t.id);
          state.victoryMessage = `${meta.corpsName.toUpperCase()} VICTORY! All ${remaining.length} remaining Lanterns on Oa (${formatTributeNames(remaining)}) wield the light of ${meta.emotion} and claim automatic shared Victory for the ${meta.corpsName}!`;
          return true;
        }
      }
    }

    // Re-evaluate the final 2 survivors (if they came from an all-romance finale, apply 2-tribute romance logic)
    return resolveFinalTwoTributes(state, remaining[0], remaining[1], logs, phaseLabel, true, {
      useRomanceFinalTwoAfterForcedTurn:
        turnedOnOwnRomanceInFinale && isInRomanceWith(remaining[0], remaining[1]),
    });
  }

  // Exactly 2 living tributes on the same team (or in the same romance)
  return resolveFinalTwoTributes(state, living[0], living[1], logs, phaseLabel, true);
  } finally {
    state.finalFightFormerAllyIds = undefined;
    if (state.config.arenaThemeId === 'green_lantern_oa') {
      syncGreenLanternPhaseState(state);
    }
    endDeferredRespectsAndFlush(state, logs);
  }
}

function syncSleepingSyrupAndCamouflage(
  state: EngineState,
  logsOrByLoc?: LogEntry[] | Record<LocationId, LogEntry[]>
): void {
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t || !t.alive) continue;
    if (t.bandages > 0 && !t.hasSleepingSyrup) {
      t.hasSleepingSyrup = true;
    }
    const shouldCamouflage =
      !state.finalEventOccurred &&
      t.teamId === null &&
      t.criticalInjuries.length >= 1 &&
      t.int >= 3;
    if (shouldCamouflage && !t.isCamouflaged) {
      t.isCamouflaged = true;
      const targetLogs = Array.isArray(logsOrByLoc)
        ? logsOrByLoc
        : logsOrByLoc
        ? logsOrByLoc[t.location]
        : undefined;
      if (targetLogs) {
        const p = getPronouns(t);
        targetLogs.push({
          id: nextId('log'),
          category: 'movement',
          text:
            t.location === 'cornucopia'
              ? `Badly wounded and alone, ${t.name} conceals ${p.refl} among overturned crates in the shadow of ${(state.config.arenaThemeId ?? 'classic') === 'classic' ? 'the golden Cornucopia' : locText(state, 'cornucopia')}.`
              : `Badly wounded and alone, ${t.name} uses mud, leaves, and bark to camouflage ${p.refl} from passing tributes.`,
          involvedIds: [t.id],
        });
      }
    } else if (!shouldCamouflage && t.isCamouflaged) {
      t.isCamouflaged = false;
    }
  }
}

function checkSameDistrictRuleForFinalTwo(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[]
): boolean {
  if (state.gameOver) return true;
  const sdRule = state.config.sameDistrictFinalTwoRule ?? 'standard';
  if (sdRule === 'never_allowed') return false;
  if (sdRule === 'always_honored' && tA.district === tB.district) {
    tA.stats.starCrossedFinale = true;
    tB.stats.starCrossedFinale = true;
    state.achievementFlags.starCrossedVictors = true;
    logs.push({
      id: nextId('log'),
      category: 'gamemaker',
      text: `Trumpets ring out across the arena! Honoring the Same-District Two-Victor Rule, the Gamemakers crown ${tA.name} and ${tB.name} of District ${tA.district} as joint Victors!`,
      involvedIds: [tA.id, tB.id],
      victorIds: [tA.id, tB.id],
    });
    state.gameOver = true;
    state.victorIds = [tA.id, tB.id];
    state.victoryMessage = `${tA.name} and ${tB.name} of District ${tA.district} win the Hunger Games together under the Same-District Two-Victor Rule!`;
    return true;
  }
  if (
    !state.twoSameDistrictVictorsRuleActive ||
    state.sameDistrictRuleRevoked ||
    tA.district !== tB.district
  ) {
    return false;
  }
  const honored =
    state.gamemakerTwoVictorOutcome === 'honored'
      ? true
      : state.gamemakerTwoVictorOutcome === 'revoked'
      ? false
      : rollChance(0.5);
  if (honored) {
    tA.stats.starCrossedFinale = true;
    tB.stats.starCrossedFinale = true;
    state.achievementFlags.starCrossedVictors = true;
    logs.push({
      id: nextId('log'),
      category: 'gamemaker',
      text: `Trumpets ring out across the arena! The Gamemakers honor their rule change, crowning ${tA.name} and ${tB.name} of District ${tA.district} as joint Victors of the Hunger Games!`,
      involvedIds: [tA.id, tB.id],
      victorIds: [tA.id, tB.id],
    });
    state.gameOver = true;
    state.victorIds = [tA.id, tB.id];
    state.victoryMessage = `${tA.name} and ${tB.name} of District ${tA.district} win the Hunger Games together under the Gamemakers' two-victor rule!`;
    return true;
  }
  state.sameDistrictRuleRevoked = true;
  logs.push({
    id: nextId('log'),
    category: 'hazard',
    text: `A cold announcement echoes across the arena: the Gamemakers have revoked the two-victor rule! Only one tribute can win—${tA.name} and ${tB.name} of District ${tA.district} are ordered to finish the Games.`,
    involvedIds: [tA.id, tB.id],
  });
  return false;
}

function resolveFinalTwoTributes(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  phaseLabel: string,
  wereAllies: boolean,
  options?: { useRomanceFinalTwoAfterForcedTurn?: boolean }
): boolean {
  if (checkSameDistrictRuleForFinalTwo(state, tA, tB, logs)) {
    return true;
  }
  const inRomance = isInRomanceWith(tA, tB);
  const effA = getEffectiveMorality(tA);
  const effB = getEffectiveMorality(tB);
  const killedEachOthersLover =
    tA.killedLoverOfIds.includes(tB.id) || tB.killedLoverOfIds.includes(tA.id);

  const forceFinalTwoFightToDeath = (
    reasonMsg: string | null,
    endReason: string
  ): boolean => {
    if (reasonMsg) {
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: reasonMsg,
        involvedIds: [tA.id, tB.id],
      });
    }
    if (tA.teamId && state.teams[tA.teamId]) {
      const tmId = tA.teamId;
      delete state.teams[tmId];
      endTeamRecord(state, tmId, phaseLabel, endReason);
    }
    tA.teamId = null;
    tB.teamId = null;
    let finalFightSafety = 0;
    while (tA.alive && tB.alive && finalFightSafety < 30) {
      finalFightSafety += 1;
      if (isCriticallyIncapacitated(state, tA) && isCriticallyIncapacitated(state, tB)) {
        finalizePendingCriticalDeaths(state, logs, phaseLabel);
        break;
      }
      resolveTeamVsTeamCombat(state, [tA], [tB], logs, phaseLabel, {
        skipEatingUnrecognizedNightlock: true,
      });
    }
    let survivors = [tA, tB].filter((t) => t.alive);
    if (survivors.length === 1) {
      const sole = survivors[0];
      const injLimit = state.config.criticalInjuryLimit;
      if (
        injLimit !== null &&
        sole.pendingCriticalDeath &&
        sole.criticalInjuries.length >= injLimit
      ) {
        resolveSoleSurvivorCriticalInjury(state, sole, logs, phaseLabel);
        survivors = [tA, tB].filter((t) => t.alive);
      }
    }
    state.gameOver = true;
    state.victorIds = survivors.map((s) => s.id);
    state.victoryMessage =
      survivors.length === 1
        ? `${survivors[0].name} of District ${survivors[0].district} is the Victor of the Hunger Games!`
        : 'Both final tributes perished simultaneously. There is no victor.';
    return true;
  };

  const ensureEvilHasSharedBerries = (evil: TributeState, other: TributeState): boolean => {
    if (evil.nightlockBerries > 0) return true;
    if ((wereAllies || inRomance) && other.nightlockBerries > 0) {
      other.nightlockBerries -= 1;
      evil.nightlockBerries += 1;
      return true;
    }
    return false;
  };

  // If the final two have any bad blood between them, they always fight to the death
  // (unless they just survived a forced all-romance finale turn-on-each-other and are still lovers)
  const badBloodReasons = options?.useRomanceFinalTwoAfterForcedTurn
    ? []
    : getFinalTwoBadBloodReasons(state, tA, tB);
  if (badBloodReasons.length > 0) {
    return forceFinalTwoFightToDeath(
      `Only ${tA.name} and ${tB.name} remain—and with bad blood between them (${badBloodReasons.join('; ')}), neither will back down. They collide in a final fight to the death!`,
      'turned on each other in the finale'
    );
  }

  const areBloodOath =
    (tA.bloodOathPartnerId === tB.id && tB.bloodOathPartnerId === tA.id);
  const oathBondLabel =
    (tA.bloodOathKind ?? tB.bloodOathKind) === 'whirlwind_romance'
      ? 'Whirlwind Romance'
      : (tA.bloodOathKind ?? tB.bloodOathKind) === 'protective_pact'
      ? 'Protective Pact'
      : 'Blood Oath';

  if (inRomance) {
    const resolveEvilPartnerFinaleBetrayal = (
      evil: TributeState,
      victim: TributeState
    ): boolean => {
      if (ensureEvilHasSharedBerries(evil, victim)) {
        const tricked = tryEvilFakeNightlockFinalTwoPersuasion(
          state,
          evil,
          victim,
          logs,
          phaseLabel,
          'romance'
        );
        if (tricked) return true;
        return forceFinalTwoFightToDeath(null, 'turned on each other in the finale');
      }

      const detectChance = getFinalTwoRomanceBetrayalDetectChance(victim, evil);
      if (rollChance(detectChance)) {
        const vp = getPronouns(victim);
        const ep = getPronouns(evil);
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `${evil.name} moves in close to betray and kill ${ep.poss} romantic partner ${victim.name} for the crown, but ${victim.name} reads ${ep.poss} intentions in time—realizing ${evil.name} plans to kill ${vp.obj}, ${victim.name} breaks away and opts to fight!`,
          involvedIds: [evil.id, victim.id],
        });
        return forceFinalTwoFightToDeath(null, 'turned on each other in the finale');
      }

      const wep = WEAPONS[evil.weaponId] || WEAPONS.fists;
      const finaleNote = buildBetrayalContextNote(state, evil, [victim], {
        mentionPartnerInline: true,
      });
      const surpriseMsg =
        (wep.style === 'ranged' || wep.style === 'unarmed'
          ? `${evil.name} embraces ${getPronouns(evil).poss} romantic partner ${victim.name} closely—then ruthlessly chokes ${getPronouns(victim).obj} out by surprise!`
          : `${evil.name} draws ${getPronouns(evil).poss} romantic partner ${victim.name} into an embrace, then stabs ${getPronouns(victim).obj} fatally with ${getPronouns(evil).poss} ${wep.name.toLowerCase()}!`) +
        finaleNote;
      logs.push({
        id: nextId('log'),
        category: 'betrayal',
        text: surpriseMsg,
        involvedIds: [evil.id, victim.id],
        betrayerIds: [evil.id],
      });
      const hadSharedTeam = Boolean(evil.teamId && evil.teamId === victim.teamId);
      const betrayalIdx = state.betrayalHistory.length;
      recordBetrayal(state, {
        phaseLabel,
        betrayer: evil,
        kind: 'lover_finale_betrayal',
        summary: `${evil.name} betrayed and killed ${getPronouns(evil).poss} romantic partner ${victim.name} in the finale.`,
        targets: [victim],
      });
      killTribute(
        state,
        victim,
        `betrayed and killed by ${getPronouns(victim).poss} lover ${evil.name}`,
        phaseLabel,
        logs,
        evil.id,
        false,
        'betrayed'
      );
      if (state.betrayalHistory[betrayalIdx]) {
        state.betrayalHistory[betrayalIdx].teamAftermath = hadSharedTeam
          ? buildBetrayalTeamAftermath(state, [evil.id, victim.id])
          : `No team remained; ${evil.name} stood alone as the sole survivor.`;
        state.betrayalHistory[betrayalIdx].deaths = [
          {
            tributeId: victim.id,
            tributeName: victim.name,
            district: victim.district,
            causeOfDeath:
              victim.causeOfDeath ?? `betrayed and killed by ${evil.name}`,
            killerName: evil.name,
          },
        ];
        finalizeBetrayalAllyKillBadDeeds(state, state.betrayalHistory[betrayalIdx], [
          {
            tributeId: victim.id,
            name: victim.name,
            killerId: evil.id,
          },
        ]);
      }
      state.gameOver = true;
      state.victorIds = [evil.id];
      state.victoryMessage = `${evil.name} of District ${evil.district} wins the Hunger Games by betraying ${getPronouns(evil).poss} romantic partner ${victim.name}!`;
      return true;
    };

    // Whirlwind Romance / Blood Oath dramatically reduces the odds of killing a romantic partner in the final 2—even if Evil!
    if (areBloodOath && (effA === 'evil' || effB === 'evil')) {
      const sparePartnerOdds = effA === 'evil' && effB === 'evil' ? 0.78 : 0.84;
      if (rollChance(sparePartnerOdds)) {
        logs.push({
          id: nextId('log'),
          category: 'romance',
          text: `Even with the crown within reach, the unbreakable ${oathBondLabel} between ${tA.name} and ${tB.name} stays their blades—neither can bring themselves to strike down the one person they swore to protect.`,
          involvedIds: [tA.id, tB.id],
          orangeEventIds: [tA.id, tB.id],
        });
        return resolveNightlockOrStandoff(state, tA, tB, logs, phaseLabel, 'romance');
      }
    }

    if (effA === 'evil' && effB !== 'evil') {
      return resolveEvilPartnerFinaleBetrayal(tA, tB);
    }

    if (effB === 'evil' && effA !== 'evil') {
      return resolveEvilPartnerFinaleBetrayal(tB, tA);
    }

    if (effA === 'evil' && effB === 'evil') {
      return forceFinalTwoFightToDeath(
        `Both ${tA.name} and ${tB.name} refuse to yield and turn their romance into a final duel to the death!`,
        'turned on each other in the finale'
      );
    }

    // Both good or neutral in romance
    return resolveNightlockOrStandoff(state, tA, tB, logs, phaseLabel, 'romance');
  }

  // Blood Oath / Protective Pact partners in Final Two: drastically lower odds of killing each other (even if Neutral or Evil!)
  if (areBloodOath && !killedEachOthersLover) {
    const spareOathOdds =
      effA === 'good' && effB === 'good'
        ? 0.96
        : effA === 'evil' || effB === 'evil'
        ? 0.75
        : 0.88;
    if (rollChance(spareOathOdds)) {
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `Bound by their ${oathBondLabel}, ${tA.name} and ${tB.name} lower their weapons—refusing to break their vow and kill one another for the Gamemakers' entertainment.`,
        involvedIds: [tA.id, tB.id],
        orangeEventIds: [tA.id, tB.id],
      });
      return resolveNightlockOrStandoff(state, tA, tB, logs, phaseLabel, 'allies');
    }
  }

  // Not in romance, same team
  if (wereAllies && effA === 'good' && effB === 'good' && !killedEachOthersLover) {
    return resolveNightlockOrStandoff(state, tA, tB, logs, phaseLabel, 'allies');
  }

  // If the same-district two-victor rule was revoked, non-evil same-district allies are also willing to defy the Capitol
  if (
    wereAllies &&
    state.sameDistrictRuleRevoked &&
    tA.district === tB.district &&
    effA !== 'evil' &&
    effB !== 'evil' &&
    !killedEachOthersLover &&
    rollChance(0.5)
  ) {
    return resolveNightlockOrStandoff(state, tA, tB, logs, phaseLabel, 'allies');
  }

  const hasSharedNightlock = tA.nightlockBerries > 0 || tB.nightlockBerries > 0;
  const evilAllyPair =
    wereAllies && effA === 'evil' && effB !== 'evil' && hasSharedNightlock
      ? { evil: tA, victim: tB }
      : wereAllies && effB === 'evil' && effA !== 'evil' && hasSharedNightlock
      ? { evil: tB, victim: tA }
      : null;

  if (evilAllyPair) {
    ensureEvilHasSharedBerries(evilAllyPair.evil, evilAllyPair.victim);
    const tricked = tryEvilFakeNightlockFinalTwoPersuasion(
      state,
      evilAllyPair.evil,
      evilAllyPair.victim,
      logs,
      phaseLabel,
      'allies'
    );
    if (tricked) return true;
    return forceFinalTwoFightToDeath(null, 'turned on each other in the finale');
  }

  // Otherwise fight to the death (no starvation option for evil tributes or incompatible allies)
  return forceFinalTwoFightToDeath(
    `Only ${tA.name} and ${tB.name} remain. The former allies turn on each other for the final fight!`,
    'turned on each other in the finale'
  );
}

function applyKaijuCriticalInjury(
  state: EngineState,
  vic: TributeState,
  kind: 'burn' | 'blunt' | 'claw_gash' | 'poison',
  customLogText: (partLabel: string) => string,
  logs: LogEntry[],
  phaseLabel: string
): void {
  if (!vic.alive) return;
  if (kind === 'poison') {
    const poisonStats = shuffle<'str' | 'dex' | 'int' | 'cha'>(['str', 'dex', 'int', 'cha']).slice(0, 2) as [
      'str' | 'dex' | 'int' | 'cha',
      'str' | 'dex' | 'int' | 'cha',
    ];
    logs.push({
      id: nextId('log'),
      category: 'arena',
      text: customLogText('bloodstream'),
      involvedIds: [vic.id],
      orangeEventIds: [vic.id],
    });
    applyCriticalInjury(
      state,
      vic,
      {
        id: nextId('inj'),
        kind: 'poison',
        daysRemaining: Math.max(1, 3 - vic.initialStr * 0.5),
        poisonStatPenalties: poisonStats,
      },
      logs,
      phaseLabel,
      undefined,
      true
    );
    return;
  }

  const part = chooseWoundBodyPart(vic);
  const partLabel = part === 'stomach' ? 'torso' : part;
  logs.push({
    id: nextId('log'),
    category: 'arena',
    text: customLogText(partLabel),
    involvedIds: [vic.id],
    orangeEventIds: [vic.id],
  });
  if (kind === 'blunt' || kind === 'claw_gash') {
    const isBlunt = kind === 'blunt';
    applyCriticalInjury(
      state,
      vic,
      {
        id: nextId('inj'),
        kind: 'wound',
        bodyPart: part,
        woundType: isBlunt ? 'bruise' : 'gash',
        isBlunt,
        isBandaged: false,
        halfDaysUnbandaged: 0,
        daysRemaining: getWoundDuration(vic.initialStr),
      },
      logs,
      phaseLabel,
      undefined,
      true
    );
  } else {
    applyCriticalInjury(
      state,
      vic,
      {
        id: nextId('inj'),
        kind: 'wound',
        bodyPart: part,
        woundType: 'burn',
        isBlunt: false,
        isBandaged: false,
        halfDaysUnbandaged: 0,
        daysRemaining: getWoundDuration(vic.initialStr),
      },
      logs,
      phaseLabel,
      undefined,
      true
    );
  }
}

function runGodzillaVsKaijuEvent(
  state: EngineState,
  dayNumber: number,
  isNight: boolean,
  clashKaiju: GuestKaijuDef,
  clashLoc: LocationId,
  moveLogs: LogEntry[]
): SimulationPage {
  const phaseLabel = `Arena Event (${isNight ? 'Night' : 'Day'} ${dayNumber})`;
  const deathsBefore = state.deathLog.length;
  const startRosterSnapshot = buildRosterSnapshot(state);
  const startTeamsSnapshot = buildTeamsSnapshot(state);
  const startRomancesSnapshot = buildCurrentRomancesSnapshot(state);
  const startBiomeMapOverlay = buildBiomeMapOverlay(state);
  const logs: LogEntry[] = createTrackedLogs(state);
  const theme = getArenaTheme('godzilla_tokyo');
  const locDisplay = theme.locationLabels[clashLoc];

  for (const ml of moveLogs) {
    logs.push(ml);
  }

  const tributesInSector = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive && t.location === clashLoc);

  const clashCfg = getKaijuClashConfig(clashKaiju);

  logs.push({
    id: nextId('log'),
    category: 'arena',
    text: `TITAN CLASH IN ${locDisplay.toUpperCase()} [${KAIJU_THREAT_LABEL[clashKaiju.threatLevel].toUpperCase()}] — ${clashKaiju.clashIntro}`,
    involvedIds: tributesInSector.map((t) => t.id),
    orangeEventIds: tributesInSector.map((t) => t.id),
  });

  state.deferImmediateMedicalTreatment = true;
  let caughtInCrossfire = 0;
  let escapedUnscathed = 0;
  let injuredInCrossfire = 0;
  let killedInCrossfire = 0;
  const survivorNames: string[] = [];
  const casualtyNames: string[] = [];
  const crossfireTributeOutcomes: {
    tribute: TributeState;
    outcome: 'escaped' | 'injured' | 'killed';
    cause?: string;
  }[] = [];

  for (const t of tributesInSector) {
    const stillAliveCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
    if (stillAliveCount <= 1) break;
    // Higher-threat Kaiju clashes are far more likely to catch & kill fleeing tributes in the crossfire!
    if (!rollChance(clashCfg.caughtChance)) continue;
    caughtInCrossfire += 1;
    recordHazardEncounter(t);
    const d = Math.max(-4, Math.min(4, t.dex));
    const shelterMod = t.biomeState?.inSubwayShelter ? 0.78 : 1.0;
    const deathChance = Math.max(0.12, (clashCfg.deathBase - d * 0.025) * shelterMod);
    const injuryChance = Math.max(0.08, (clashCfg.injuryBase - d * 0.02) * shelterMod);
    const roll = Math.random();
    if (roll < deathChance) {
      killedInCrossfire += 1;
      casualtyNames.push(t.name);
      crossfireTributeOutcomes.push({
        tribute: t,
        outcome: 'killed',
        cause: clashKaiju.clashDeathVerb,
      });
      logs.push({
        id: nextId('log'),
        category: 'arena',
        text: `${t.name} is caught directly in the skyscraper-leveling crossfire of Godzilla vs. ${clashKaiju.name} and does not survive!`,
        involvedIds: [t.id],
        diedIds: [t.id],
        orangeEventIds: [t.id],
      });
      killTribute(state, t, clashKaiju.clashDeathVerb, phaseLabel, logs);
    } else if (roll < deathChance + injuryChance) {
      injuredInCrossfire += 1;
      survivorNames.push(t.name);
      crossfireTributeOutcomes.push({ tribute: t, outcome: 'injured' });
      applyKaijuCriticalInjury(
        state,
        t,
        clashKaiju.injuryKind,
        (partLabel) => `${t.name} ${clashKaiju.clashInjuryPhrase(partLabel, getPronouns(t).poss)}!`,
        logs,
        phaseLabel
      );
    } else {
      escapedUnscathed += 1;
      survivorNames.push(t.name);
      crossfireTributeOutcomes.push({ tribute: t, outcome: 'escaped' });
      t.arenaEventsSurvivedCount = (t.arenaEventsSurvivedCount ?? 0) + 1;
      t.survivedEventOrInjuryThisPhase = true;
      logs.push({
        id: nextId('log'),
        category: 'arena',
        text: `${t.name} dives beneath a reinforced subway arch and narrowly survives the titanic battle between Godzilla and ${clashKaiju.name}!`,
        involvedIds: [t.id],
        orangeEventIds: [t.id],
      });
    }
  }
  state.deferImmediateMedicalTreatment = false;
  tryTreatAllCriticalInjuriesImmediate(
    state,
    tributesInSector.filter((t) => t.alive),
    logs,
    phaseLabel
  );

  logs.push({
    id: nextId('log'),
    category: 'arena',
    text: clashKaiju.godzillaWinText,
  });

  // Apply threat-scaled district destruction, drop salvageable Clash Relic, and raise Godzilla's Nuclear Charge!
  applyTokyoDistrictDestruction(
    state,
    clashLoc,
    clashCfg.clashDestruction,
    `Godzilla vs. ${clashKaiju.name}`,
    logs,
    () => nextId('log')
  );
  dropKaijuClashRelic(state, clashKaiju, clashLoc, logs, () => nextId('log'));
  addGodzillaNuclearCharge(
    state,
    clashCfg.nuclearChargeGain,
    logs,
    () => nextId('log'),
    `Defeating ${clashKaiju.name} (${KAIJU_THREAT_LABEL[clashKaiju.threatLevel]})`
  );

  // Guest Kaiju is killed by Godzilla and can never appear again during this game
  const killedKaijuSet = new Set(state.godzillaKilledKaijuIds ?? []);
  killedKaijuSet.add(clashKaiju.id);
  state.godzillaKilledKaijuIds = Array.from(killedKaijuSet);
  state.activeGuestKaiju = null;
  state.godzillaKaijuJustArrived = false;

  recordKaijuCrossfireInLedger(
    state,
    {
      id: nextId('clash'),
      phaseLabel: `${isNight ? 'Night' : 'Day'} ${dayNumber}`,
      kaijuId: clashKaiju.id,
      kaijuName: clashKaiju.name,
      location: clashLoc,
      locationLabel: locDisplay,
      tributesInSector: tributesInSector.length,
      caughtInCrossfire,
      escapedUnscathed,
      injured: injuredInCrossfire,
      killed: killedInCrossfire,
      survivorNames,
      casualtyNames,
    },
    crossfireTributeOutcomes,
    `${isNight ? 'Night' : 'Day'} ${dayNumber}`
  );

  const clashDeaths = state.deathLog.slice(deathsBefore);
  state.arenaEventHistory.push({
    id: nextId('evt'),
    name: `Godzilla vs. ${clashKaiju.name}`,
    phaseLabel: `${isNight ? 'Night' : 'Day'} ${dayNumber}`,
    locationLabel: locDisplay,
    deathsCount: clashDeaths.length,
    deadTributeNames: clashDeaths.map((d) => d.name),
  });

  return {
    id: nextId('page'),
    kind: 'event',
    title: `Arena Event — Godzilla vs. ${clashKaiju.name}`,
    subtitle: `${isNight ? 'Night' : 'Day'} ${dayNumber} Titan Clash`,
    dayNumber,
    arenaThemeId: state.config.arenaThemeId ?? 'godzilla_tokyo',
    activeWeather: {
      hazardLocation: clashLoc,
      hazardName: `Godzilla vs. ${clashKaiju.name}`,
      hazardEventId: `mb_godzilla_tokyo_ev_vs_${clashKaiju.id}`,
    },
    entries: logs,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
    startRosterSnapshot,
    startTeamsSnapshot,
    startRomancesSnapshot,
    startOrangeEventTributeIds: tributesInSector.map((t) => t.id),
    storylinesSnapshot: buildStorylinesSnapshot(state),
    victorIds: state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined,
    kaijuMapState: buildKaijuMapStateSnapshot(state),
    kaijuLedgerSnapshot: buildKaijuLedgerSnapshot(state),
    biomeMapOverlay: buildBiomeMapOverlay(state),
    startBiomeMapOverlay,
  };
}

function runArenaDisasterOrRestock(
  state: EngineState,
  dayNumber: number,
  isNight: boolean,
  forcedEvent?: GamemakerForcedEvent | null
): SimulationPage | null {
  // Original Capitol Arena (1st–9th Games) NEVER triggers arena events or disasters
  if (isOriginalCapitolArena(state)) {
    return null;
  }
  // Godzilla biome rule: NO other arena events can occur while another Kaiju is active!
  if (state.config.arenaThemeId === 'godzilla_tokyo' && state.activeGuestKaiju) {
    return null;
  }

  const baseEventChance = state.config.eventChance / 100;
  const isArchBreakout =
    state.config.arenaThemeId === 'archipelago' &&
    (state.config.archipelagoMode ?? 'breakout') === 'breakout';
  const archBreakoutStage =
    isArchBreakout && !state.biomeSystemState?.archBreakoutSucceeded
      ? state.biomeSystemState?.archBreakoutStage ?? 0
      : 0;
  const eventChance =
    state.config.arenaThemeId === 'godzilla_tokyo'
      ? Math.min(0.95, baseEventChance * 2)
      : isArchBreakout
      ? Math.min(0.92, baseEventChance + archBreakoutStage * 0.05)
      : baseEventChance;
  if (!forcedEvent && !rollChance(eventChance)) return null;

  const phaseLabel = `Arena Event (${isNight ? 'Night' : 'Day'} ${dayNumber})`;
  const deathsBefore = state.deathLog.length;
  const startRosterSnapshot = buildRosterSnapshot(state);
  const startTeamsSnapshot = buildTeamsSnapshot(state);
  const startRomancesSnapshot = buildCurrentRomancesSnapshot(state);
  const logs: LogEntry[] = createTrackedLogs(state);
  const healingEnabled = state.config.healingCriticalInjuriesEnabled;

  // Godzilla biome bespoke Arena Events: ONLY The Feast OR one of the 9 live Kaiju Arrival Events!
  // Kaiju Arrivals NEVER clear out tributes, NEVER spawn in Godzilla's sector, NEVER respawn a dead Kaiju,
  // and NEVER fall through to generic static disasters.
  let godzillaChoseFeast = false;
  if (state.config.arenaThemeId === 'godzilla_tokyo') {
    if (forcedEvent === 'feast') {
      godzillaChoseFeast = true;
    } else {
      const isForcedKaiju = Boolean(forcedEvent?.startsWith('kaiju_'));
      const shouldRunFeast = !isForcedKaiju && rollChance(0.22);
      if (shouldRunFeast) {
        godzillaChoseFeast = true;
      } else {
        const forcedKaijuId = isForcedKaiju
          ? forcedEvent!.replace(/^kaiju_/, '')
          : null;
        const arrival = pickGodzillaKaijuArrival(
          state,
          Math.random,
          forcedKaijuId,
          `${isNight ? 'Night' : 'Day'} ${dayNumber}`
        );
        if (!arrival) {
          // If all 9 Kaiju have already spawned/died (or forced Kaiju is already dead), never fall through
          if (!isForcedKaiju && rollChance(0.35)) {
            godzillaChoseFeast = true;
          } else {
            return null;
          }
        } else {
          const { kaiju, spawnLoc } = arrival;
          const theme = getArenaTheme('godzilla_tokyo');
          const locDisplay = theme.locationLabels[spawnLoc];
          const startBiomeMapOverlay = buildBiomeMapOverlay(state);
          const witnesses = state.tributeOrder
            .map((id) => state.tributes[id])
            .filter((t) => t && t.alive && t.location === spawnLoc);

          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: `KAIJU ALERT — ${kaiju.arrivalText} ${kaiju.name} descends upon ${locDisplay}!`,
            involvedIds: witnesses.map((w) => w.id),
          });

          if (witnesses.length > 0) {
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `${formatTributeNames(witnesses)} ${pv(witnesses, 'freezes', 'freeze')} in awe beneath the towering silhouette of ${kaiju.name}, diving into the shadows of ${locDisplay} as the titan claims the district.`,
              involvedIds: witnesses.map((w) => w.id),
            });
          } else {
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `${locDisplay} falls under ${kaiju.name}’s shadow while civil defense sirens wail across Tokyo. No other arena events can trigger while ${kaiju.name} stalks the city!`,
            });
          }

          state.arenaEventHistory.push({
            id: nextId('evt'),
            name: `Kaiju Arrival: ${kaiju.name}`,
            phaseLabel: `${isNight ? 'Night' : 'Day'} ${dayNumber}`,
            locationLabel: locDisplay,
            deathsCount: 0,
            deadTributeNames: [],
          });

          return {
            id: nextId('page'),
            kind: 'event',
            title: `Arena Event — Kaiju Arrival: ${kaiju.name}`,
            subtitle: `${isNight ? 'Night' : 'Day'} ${dayNumber} Event`,
            dayNumber,
            arenaThemeId: 'godzilla_tokyo',
            activeWeather: {
              hazardLocation: spawnLoc,
              hazardName: `Kaiju Arrival: ${kaiju.name}`,
              hazardEventId: `mb_godzilla_tokyo_ev_arrival_${kaiju.id}`,
            },
            entries: logs,
            rosterSnapshot: buildRosterSnapshot(state),
            teamsSnapshot: buildTeamsSnapshot(state),
            romancesSnapshot: buildCurrentRomancesSnapshot(state),
            startRosterSnapshot,
            startTeamsSnapshot,
            startRomancesSnapshot,
            startOrangeEventTributeIds: [],
            storylinesSnapshot: buildStorylinesSnapshot(state),
            victorIds: state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined,
            kaijuMapState: buildKaijuMapStateSnapshot(state),
            kaijuLedgerSnapshot: buildKaijuLedgerSnapshot(state),
            biomeMapOverlay: buildBiomeMapOverlay(state),
            startBiomeMapOverlay,
          };
        }
      }
    }
  }

  const feastProb =
    state.config.feastFrequency === 'off'
      ? 0
      : state.config.feastFrequency === 'frequent'
      ? 0.55
      : 0.25;
  if (
    godzillaChoseFeast ||
    forcedEvent === 'feast' ||
    (!forcedEvent &&
      feastProb > 0 &&
      state.config.arenaThemeId !== 'labyrinth_maze' &&
      rollChance(feastProb))
  ) {
    // THE FEAST (Cornucopia Restock)
    resetPhaseTransientFlags(state);
    state.isFoggy = false;
    state.isThunderstormPhase = false;
    const remainingTributeCount = state.tributeOrder.filter(
      (id) => state.tributes[id]?.alive
    ).length;
    spawnCornucopiaLoot(state, getRestockLootCounts(remainingTributeCount));
    const feastGearLead = state.config.noWeaponsOrArmor
      ? 'Fresh rations'
      : 'Fresh weapons, armor, rations';
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `A massive Feast announcement echoes across the arena! ${feastGearLead}, ${healingEnabled ? 'bandages, ointment, antibiotics, and antipsychotic pills' : 'and bandages'} appear at ${locText(state, 'cornucopia')}.`,
    });

    const parties = getActiveParties(state);
    const alreadyAtCornucopia: TributeState[][] = [];
    const alreadyAtCornucopiaFighterIds = new Set<string>();
    const travelersSwiping: TributeState[] = [];
    const travelersFighting: TributeState[] = [];
    const feastIgnorers: TributeState[] = [];
    const feastNormalSwipers: TributeState[] = [];
    const feastDesperateSwipers: TributeState[] = [];
    const feastStayedBehindIds = new Set<string>();
    const feastPartialTeamInfo = new Map<
      string,
      { origLoc: LocationId; stayedIds: string[] }
    >();
    const injuryCap = state.config.criticalInjuryLimit;

    const moveFeastGoingGroup = (
      fullParty: TributeState[],
      goingGroup: TributeState[]
    ): void => {
      const goingIdSet = new Set(goingGroup.map((g) => g.id));
      const stayedBehind = fullParty.filter((m) => m.alive && !goingIdSet.has(m.id));
      const teamId = goingGroup[0]?.teamId ?? null;
      if (stayedBehind.length === 0 || !teamId || !state.teams[teamId]) {
        setPartyLocation(state, goingGroup, 'cornucopia');
        return;
      }
      const origLoc = stayedBehind[0].location;
      feastPartialTeamInfo.set(teamId, {
        origLoc,
        stayedIds: stayedBehind.map((s) => s.id),
      });
      const goSubId = `feast_go_${teamId}`;
      const staySubId = `feast_stay_${teamId}`;
      for (const m of goingGroup) {
        if (!m.alive) continue;
        setTributeLocation(m, 'cornucopia');
        m.separatedFromTeam = true;
        m.currentSubgroupId = goSubId;
      }
      for (const s of stayedBehind) {
        if (!s.alive) continue;
        s.separatedFromTeam = true;
        s.currentSubgroupId = staySubId;
        feastStayedBehindIds.add(s.id);
      }
    };

    for (const party of parties) {
      const ableMembers = party.filter(
        (m) => m.alive && !isCriticallyIncapacitated(state, m)
      );
      if (ableMembers.length === 0) continue;

      if (party[0].location === 'cornucopia') {
        // Already at Cornucopia: include ALL living, non-incapacitated allies on the team!
        const leader = getPartyLeader(state, ableMembers);
        const dec = getRestockDecision(ableMembers.length, leader.courage);
        alreadyAtCornucopia.push(ableMembers);
        // Stock up immediately before others arrive
        const ordered = [
          leader,
          ...shuffle(ableMembers.filter((h) => h.id !== leader.id)),
        ];
        for (const h of ordered) {
          const wRes = chooseBestWeaponFromPool(h, state.cornucopiaWeapons, true);
          if (wRes.chosenId !== h.weaponId) {
            h.weaponId = wRes.chosenId;
            h.weaponPoisoned = false;
          }
          state.cornucopiaWeapons = wRes.remainingPool;
          const aRes = chooseBestArmorFromPool(h, state.cornucopiaArmors);
          h.armorId = aRes.chosenId;
          state.cornucopiaArmors = aRes.remainingPool;
          if (h.bandages + h.medicinalHerbs === 0) h.bandages += 1;
          if (healingEnabled) {
            if (h.antipsychotics === 0) h.antipsychotics += 1;
            if (h.ointment === 0) h.ointment += 1;
            if (h.antibiotics === 0) h.antibiotics += 1;
          }
          addFoodToTribute(h, 15, true);
          if (!state.finalEventOccurred) {
            h.treatedWater = 2;
          }
        }
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `Already camped at ${locText(state, 'cornucopia')}, ${formatTributeNames(ordered)} immediately ${pv(ordered, 'stocks', 'stock')} up on the Feast supplies.`,
          involvedIds: ordered.map((h) => h.id),
        });
        tryTreatAllCriticalInjuriesImmediate(state, ordered, logs, phaseLabel);
        const allStillCriticallyWounded =
          injuryCap !== null &&
          ordered.every((m) => m.criticalInjuries.length >= Math.max(1, injuryCap - 1));
        if (
          !state.finalEventOccurred &&
          (allStillCriticallyWounded || dec === 'run' || dec === 'swipe')
        ) {
          const dest = pickRandom(['forest', 'field', 'lake'] as LocationId[]);
          setPartyLocation(state, party, dest);
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `Having grabbed what ${ordered.length === 1 ? `${getPronouns(ordered[0]).subj} ${v(ordered[0], 'needs', 'need')}` : 'they need'}, ${formatTributeNames(ordered)} ${pv(ordered, 'slips', 'slip')} out into ${locText(state, dest)} before rivals arrive.`,
            involvedIds: ordered.map((h) => h.id),
          });
        } else {
          travelersFighting.push(...ordered);
          for (const h of ordered) alreadyAtCornucopiaFighterIds.add(h.id);
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: state.finalEventOccurred
              ? `${formatTributeNames(ordered)} ${pv(ordered, 'cannot', 'cannot')} leave ${locText(state, 'cornucopia')} and ${pv(ordered, 'stays', 'stay')} to fight any challengers!`
              : `${formatTributeNames(ordered)} ${pv(ordered, 'stays', 'stay')} at ${locText(state, 'cornucopia')} to fight any challengers!`,
            involvedIds: ordered.map((h) => h.id),
          });
        }
        continue;
      }

      syncSleepingSyrupAndCamouflage(state);
      const desperateInjuryThreshold =
        injuryCap !== null ? Math.min(2, Math.max(1, injuryCap - 1)) : 2;
      const healthy = ableMembers.filter(
        (m) => m.criticalInjuries.length < desperateInjuryThreshold
      );
      let isDesperateSwipe = false;
      let going: TributeState[] = healthy;
      let dec: 'run' | 'swipe' | 'fight';

      if (healthy.length === 0) {
        // A solo tribute with 2+ critical injuries OR an entire team where everyone has 2+ critical injuries
        // may go to the Feast out of desperation, strictly to swipe (never to fight).
        // Odds determined by the decision-maker's courage: 25% cowardly, 50% neutral, 75% brave.
        const leader = getPartyLeader(state, ableMembers);
        const desperationSwipeChance =
          leader.courage === 'brave' ? 0.75 : leader.courage === 'neutral' ? 0.5 : 0.25;
        if (rollChance(desperationSwipeChance)) {
          isDesperateSwipe = true;
          going = [...ableMembers];
          dec = 'swipe';
        } else {
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `${formatTributeNames(party)} ${pv(party, 'is', 'are')} too critically injured to risk going to the Feast.`,
            involvedIds: party.map((p) => p.id),
          });
          continue;
        }
      } else {
        const leader = getPartyLeader(state, healthy);
        dec = getRestockDecision(healthy.length, leader.courage);

        if (dec !== 'run') {
          // Check for a romantic partner on the same team with 2 critical injuries who insists on coming to the Feast
          const goingIds = new Set(going.map((h) => h.id));
          const insistentPartners = ableMembers.filter(
            (m) =>
              !goingIds.has(m.id) &&
              m.criticalInjuries.length === 2 &&
              m.loverId !== null &&
              goingIds.has(m.loverId)
          );
          for (const woundedPartner of insistentPartners) {
            const healthyPartner = going.find((h) => h.id === woundedPartner.loverId);
            if (!healthyPartner) continue;
            const wp = getPronouns(woundedPartner);
            if (healthyPartner.int >= 2 && healthyPartner.hasSleepingSyrup) {
              healthyPartner.hasSleepingSyrup = false;
              recordGoodDeed(
                healthyPartner,
                woundedPartner,
                state,
                'keeping them safely back at camp during the Feast'
              );
              logs.push({
                id: nextId('log'),
                category: 'social',
                text: `${woundedPartner.name} insists on coming to the Feast despite having two critical injuries, so ${healthyPartner.name} slips sleeping syrup into ${woundedPartner.name}'s food to keep ${wp.obj} safely asleep back at camp.`,
                involvedIds: [healthyPartner.id, woundedPartner.id],
              });
            } else {
              going.push(woundedPartner);
              goingIds.add(woundedPartner.id);
              logs.push({
                id: nextId('log'),
                category: 'social',
                text: `Despite having two critical injuries, ${woundedPartner.name} refuses to let ${wp.poss} romantic partner ${healthyPartner.name} go alone and insists on coming to the Feast.`,
                involvedIds: [woundedPartner.id, healthyPartner.id],
              });
            }
          }
        }
      }

      {
        if (dec === 'run') {
          feastIgnorers.push(...going);
        } else if (dec === 'swipe') {
          moveFeastGoingGroup(party, going);
          travelersSwiping.push(...going);
          if (
            isDesperateSwipe ||
            going.some(
              (h) =>
                h.bandages + h.medicinalHerbs === 0 ||
                (healingEnabled &&
                  (h.antipsychotics === 0 || h.ointment === 0 || h.antibiotics === 0))
            )
          ) {
            for (const h of going) {
              if (h.bandages + h.medicinalHerbs === 0) h.bandages += 1;
              if (healingEnabled) {
                if (h.antipsychotics === 0) h.antipsychotics += 1;
                if (h.ointment === 0) h.ointment += 1;
                if (h.antibiotics === 0) h.antibiotics += 1;
              }
              if (h.weaponId === 'fists') {
                const usable = state.cornucopiaWeapons.filter((w) => canUseWeapon(h, w));
                if (usable.length > 0) {
                  const chosen = pickRandom(usable);
                  const idx = state.cornucopiaWeapons.indexOf(chosen);
                  if (idx >= 0) state.cornucopiaWeapons.splice(idx, 1);
                  h.weaponId = chosen;
                }
              }
              addFoodToTribute(h, 3, true);
              addWaterToTribute(h, 1, true);
            }
          }
          if (isDesperateSwipe) {
            feastDesperateSwipers.push(...going);
          } else {
            feastNormalSwipers.push(...going);
          }
        } else {
          moveFeastGoingGroup(party, going);
          for (const h of going) {
            if (h.weaponId === 'fists') {
              const usable = state.cornucopiaWeapons.filter((w) => canUseWeapon(h, w));
              if (usable.length > 0) {
                const chosen = pickRandom(usable);
                const idx = state.cornucopiaWeapons.indexOf(chosen);
                if (idx >= 0) state.cornucopiaWeapons.splice(idx, 1);
                h.weaponId = chosen;
              }
            }
          }
          travelersFighting.push(...going);
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `${formatTributeNames(going)} ${pv(going, 'marches', 'march')} on ${locText(state, 'cornucopia')} to contest the Feast!`,
            involvedIds: going.map((h) => h.id),
          });
        }
      }
    }
    if (feastIgnorers.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `${formatTributeNames(feastIgnorers)} ${pv(feastIgnorers, 'ignores', 'ignore')} the Feast and ${pv(feastIgnorers, 'stays', 'stay')} hidden.`,
        involvedIds: feastIgnorers.map((h) => h.id),
      });
    }
    const feastSpareNoun = state.config.noWeaponsOrArmor ? 'supplies' : 'gear';
    if (feastNormalSwipers.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${formatTributeNames(feastNormalSwipers)} ${pv(feastNormalSwipers, 'rushes', 'rush')} ${locText(state, 'cornucopia')} to swipe food, water, medicine, and spare ${feastSpareNoun}.`,
        involvedIds: feastNormalSwipers.map((h) => h.id),
      });
    }
    if (feastDesperateSwipers.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `Out of desperation despite ${feastDesperateSwipers.length === 1 ? getPronouns(feastDesperateSwipers[0]).poss : 'their'} critical injuries, ${formatTributeNames(feastDesperateSwipers)} ${pv(feastDesperateSwipers, 'rushes', 'rush')} ${locText(state, 'cornucopia')} to swipe food, water, medicine, and spare ${feastSpareNoun}.`,
        involvedIds: feastDesperateSwipers.map((h) => h.id),
      });
    }
    refreshAllTributePeaks(state);

    const hasStationedFighters = alreadyAtCornucopiaFighterIds.size > 0;
    const maxFighterDex =
      travelersFighting.length > 0
        ? Math.max(...travelersFighting.map((f) => f.dex))
        : -99;
    const outerRegions: LocationId[] = ['forest', 'field', 'lake'];
    const engagedSwipers: TributeState[] = [];
    const escapedImmediately: TributeState[] = [];
    const restockEscapeTeamMap = new Map<string, LocationId>();
    const feastEscapedByDest: Record<LocationId, TributeState[]> = {
      cornucopia: [],
      forest: [],
      field: [],
      lake: [],
    };

    for (const sw of travelersSwiping) {
      if (
        !state.finalEventOccurred &&
        !hasStationedFighters &&
        (travelersFighting.length === 0 || sw.dex > maxFighterDex)
      ) {
        let dest: LocationId;
        if (sw.teamId && restockEscapeTeamMap.has(sw.teamId)) {
          dest = restockEscapeTeamMap.get(sw.teamId)!;
        } else {
          dest = pickRandom(outerRegions);
          if (sw.teamId) restockEscapeTeamMap.set(sw.teamId, dest);
        }
        setTributeLocation(sw, dest);
        if (sw.teamId && state.teams[sw.teamId]) state.teams[sw.teamId].location = dest;
        escapedImmediately.push(sw);
        feastEscapedByDest[dest].push(sw);
      } else {
        engagedSwipers.push(sw);
      }
    }
    for (const dest of outerRegions) {
      const group = feastEscapedByDest[dest];
      if (group.length > 0) {
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${formatTributeNames(group)} ${pv(group, 'escapes', 'escape')} the Feast swiftly into ${locText(state, dest)} without being intercepted.`,
          involvedIds: group.map((t) => t.id),
        });
      }
    }

    const deathsBeforeFeastClash = state.deathLog.length;
    let hadFeastFighting = false;
    let winners: TributeState[] = [];
    let escapedAfterClash: TributeState[] = [];
    if (travelersFighting.length > 0 || engagedSwipers.length > 0) {
      const res = resolveCornucopiaFight(
        state,
        travelersFighting,
        engagedSwipers,
        logs,
        phaseLabel,
        {
          allowCornucopiaMidLoot: true,
          escapeLocations: state.finalEventOccurred ? undefined : outerRegions,
          teamEscapeMap: restockEscapeTeamMap,
          alreadyPresentFighterIds: alreadyAtCornucopiaFighterIds,
          stayedBehindIds: feastStayedBehindIds,
        }
      );
      winners = res.winningParty;
      hadFeastFighting = res.hadFighting;
      escapedAfterClash = res.escapedSwipers;
    }

    const allEscapedSwipers = [...escapedImmediately, ...escapedAfterClash].filter((t) => t.alive);
    if (allEscapedSwipers.length > 0) {
      tryTreatAllCriticalInjuriesImmediate(state, allEscapedSwipers, logs, phaseLabel);
    }

    const feastKills = state.deathLog
      .slice(deathsBeforeFeastClash)
      .filter((d) => Boolean(d.killerId)).length;
    if (feastKills >= 5) {
      const activeParticipants = [...travelersSwiping, ...travelersFighting].filter(
        (t) => t.alive
      );
      for (const p of activeParticipants) {
        if (rollChance(0.5)) {
          addInsanityPoints(
            state,
            p,
            1,
            `The chaos of the Feast rattles ${p.name}`,
            logs,
            phaseLabel
          );
        }
      }
    }

    const aliveWinnersRaw = winners.filter((w) => w.alive);
    const aliveWinnersExpanded: TributeState[] = [];
    const seenWinnerIds = new Set<string>();
    for (const w of aliveWinnersRaw) {
      if (!seenWinnerIds.has(w.id)) {
        seenWinnerIds.add(w.id);
        aliveWinnersExpanded.push(w);
      }
      if (w.teamId && state.teams[w.teamId]) {
        for (const tm of getTeamMembers(state, w.teamId)) {
          if (
            tm.alive &&
            tm.location === 'cornucopia' &&
            !feastStayedBehindIds.has(tm.id) &&
            areTeammatesTogether(w, tm) &&
            !isCriticallyIncapacitated(state, tm) &&
            !seenWinnerIds.has(tm.id)
          ) {
            seenWinnerIds.add(tm.id);
            aliveWinnersExpanded.push(tm);
          }
        }
      }
    }
    if (aliveWinnersExpanded.length > 0) {
      const leader = getPartyLeader(state, aliveWinnersExpanded);
      const ordered = [
        leader,
        ...shuffle(aliveWinnersExpanded.filter((w) => w.id !== leader.id)),
      ];
      for (const w of ordered) {
        const wRes = chooseBestWeaponFromPool(w, state.cornucopiaWeapons, true);
        if (wRes.chosenId !== w.weaponId) {
          w.weaponId = wRes.chosenId;
          w.weaponPoisoned = false;
        }
        state.cornucopiaWeapons = wRes.remainingPool;
        const aRes = chooseBestArmorFromPool(w, state.cornucopiaArmors);
        w.armorId = aRes.chosenId;
        state.cornucopiaArmors = aRes.remainingPool;
        if (w.bandages + w.medicinalHerbs === 0) w.bandages += 1;
        if (healingEnabled) {
          if (w.antipsychotics === 0) w.antipsychotics += 1;
          if (w.ointment === 0) w.ointment += 1;
          if (w.antibiotics === 0) w.antibiotics += 1;
        }
        addFoodToTribute(w, 15, true);
        if (!state.finalEventOccurred) {
          w.treatedWater = 2;
        }
      }
      const feastRemainNoun = state.config.noWeaponsOrArmor ? 'supplies and rations' : 'gear and rations';
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: hadFeastFighting
          ? `${formatTributeNames(ordered)} ${pv(ordered, 'wins', 'win')} the Feast clash and ${pv(ordered, 'claims', 'claim')} the remaining ${hubShortName(state)} ${feastRemainNoun}.`
          : `${formatTributeNames(ordered)} ${pv(ordered, 'goes', 'go')} unchallenged at the Feast and ${pv(ordered, 'claims', 'claim')} the remaining ${hubShortName(state)} ${feastRemainNoun}.`,
        involvedIds: ordered.map((w) => w.id),
      });
      tryTreatAllCriticalInjuriesImmediate(state, ordered, logs, phaseLabel);
      if (state.config.arenaThemeId === 'halo_ring') {
        tryClaimCornucopiaHaloVehicle(
          state,
          ordered,
          logs,
          () => nextId('log'),
          'after claiming the Feast'
        );
      }
    }

    // Tag orangeEventIds ONLY for active Feast participants on Feast action entries (never non-participants, medical, sponsor, or social respects/takeovers)
    const feastParticipantIds = new Set<string>();
    for (const grp of alreadyAtCornucopia) {
      for (const t of grp) feastParticipantIds.add(t.id);
    }
    for (const t of travelersSwiping) feastParticipantIds.add(t.id);
    for (const t of travelersFighting) feastParticipantIds.add(t.id);
    for (const entry of logs) {
      if (
        entry.category === 'medical' ||
        entry.category === 'sponsor' ||
        entry.category === 'social' ||
        entry.category === 'system'
      ) {
        continue;
      }
      if (/\bignores?\s+the\s+Feast\b/i.test(entry.text)) {
        entry.orangeEventIds = [];
        continue;
      }
      const matchedParticipants = (entry.involvedIds ?? []).filter((id) =>
        feastParticipantIds.has(id)
      );
      if (matchedParticipants.length > 0) {
        entry.orangeEventIds = matchedParticipants;
      }
    }

    finalizePendingCriticalDeaths(state, logs, phaseLabel, undefined, (allies, fallen) =>
      lootDefeatedLosers(state, allies, fallen, logs, phaseLabel)
    );

    // Regroup any teams whose critically injured teammates stayed back at camp during the Feast
    if (feastPartialTeamInfo.size > 0 && !state.gameOver) {
      let hadFeastRegroup = false;
      for (const [teamId, info] of feastPartialTeamInfo.entries()) {
        const { origLoc, stayedIds } = info;
        const team = state.teams[teamId];
        const currentMembers = team
          ? getTeamMembers(state, teamId)
          : stayedIds
              .map((id) => state.tributes[id])
              .filter((t): t is TributeState => Boolean(t && t.alive));
        if (currentMembers.length === 0) continue;
        const waitingAtCamp = currentMembers.filter((m) => feastStayedBehindIds.has(m.id));
        const returningMembers = currentMembers.filter((m) => !feastStayedBehindIds.has(m.id));

        if (waitingAtCamp.length > 0 && returningMembers.length > 0) {
          const regroupLoc: LocationId = state.finalEventOccurred ? 'cornucopia' : origLoc;
          if (team) team.location = regroupLoc;
          for (const m of currentMembers) {
            setTributeLocation(m, regroupLoc);
            m.separatedFromTeam = false;
            m.currentSubgroupId = undefined;
          }
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: state.finalEventOccurred
              ? `${formatTributeNames(waitingAtCamp)} ${pv(waitingAtCamp, 'rejoins', 'rejoin')} ${formatTributeNames(returningMembers)} at ${locText(state, 'cornucopia')}.`
              : `After the Feast, ${formatTributeNames(returningMembers)} ${pv(returningMembers, 'returns', 'return')} to ${locText(state, regroupLoc)} to regroup with ${formatTributeNames(waitingAtCamp)}.`,
            involvedIds: currentMembers.map((m) => m.id),
          });
          flushDeferredRegroupPsych(state, currentMembers, logs, phaseLabel);
          tryTreatAllCriticalInjuriesImmediate(state, currentMembers, logs, phaseLabel);
          hadFeastRegroup = true;
        } else if (waitingAtCamp.length > 0) {
          const regroupLoc: LocationId = state.finalEventOccurred ? 'cornucopia' : origLoc;
          if (team) team.location = regroupLoc;
          for (const m of waitingAtCamp) {
            setTributeLocation(m, regroupLoc);
            m.separatedFromTeam = false;
            m.currentSubgroupId = undefined;
          }
          flushDeferredRegroupPsych(state, waitingAtCamp, logs, phaseLabel);
          tryTreatAllCriticalInjuriesImmediate(state, waitingAtCamp, logs, phaseLabel);
          hadFeastRegroup = true;
        } else {
          for (const m of returningMembers) {
            m.separatedFromTeam = false;
            m.currentSubgroupId = undefined;
          }
        }
      }
      // Clear any lingering Feast subgroup flags (e.g. if a Feast participant joined another team mid-clash)
      for (const id of state.tributeOrder) {
        const t = state.tributes[id];
        if (
          t &&
          t.alive &&
          t.currentSubgroupId &&
          (t.currentSubgroupId.startsWith('feast_go_') ||
            t.currentSubgroupId.startsWith('feast_stay_'))
        ) {
          t.separatedFromTeam = false;
          t.currentSubgroupId = undefined;
        }
      }
      if (hadFeastRegroup && !state.gameOver) {
        finalizePendingCriticalDeaths(state, logs, phaseLabel, undefined, (allies, fallen) =>
          lootDefeatedLosers(state, allies, fallen, logs, phaseLabel)
        );
      }
    }
    consolidateFallenLootLogs(logs);
    refreshAllTributePeaks(state);

    const restockDeaths = state.deathLog.slice(deathsBefore);
    state.arenaEventHistory.push({
      id: nextId('evt'),
      name: 'The Feast',
      phaseLabel: `${isNight ? 'Night' : 'Day'} ${dayNumber}`,
      locationLabel: getArenaTheme(state.config.arenaThemeId).locationLabels.cornucopia,
      deathsCount: restockDeaths.length,
      deadTributeNames: restockDeaths.map((d) => d.name),
    });

    syncStorylinesAfterPhase(state, logs, `${isNight ? 'Night' : 'Day'} ${dayNumber} Feast`, {
      awardPhaseBuzz: false,
      allowBroadcasts: !state.gameOver,
    });
    ensureVictorAnnouncementLogged(state, logs);

    return {
      id: nextId('page'),
      kind: 'event',
      title: `Arena Event — The Feast`,
      subtitle: `${isNight ? 'Night' : 'Day'} ${dayNumber} Event`,
      dayNumber,
      arenaThemeId: state.config.arenaThemeId ?? 'classic',
      activeWeather: {
        hazardLocation: 'cornucopia',
        ...(state.config.arenaThemeId === 'labyrinth_maze' ? { hazardRings: [4] } : {}),
        hazardName: 'The Feast',
      },
      entries: logs,
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
      startRosterSnapshot,
      startTeamsSnapshot,
      startRomancesSnapshot,
      startOrangeEventTributeIds: [],
      storylinesSnapshot: buildStorylinesSnapshot(state),
      victorIds: state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined,
      kaijuMapState: buildKaijuMapStateSnapshot(state),
      kaijuLedgerSnapshot: buildKaijuLedgerSnapshot(state),
    };
  }

  // Hard guard: Godzilla biome only runs Kaiju Arrivals or The Feast (never generic disasters or Godzilla Rampage)
  if (state.config.arenaThemeId === 'godzilla_tokyo') {
    return null;
  }

  // DISASTER EVENT — Biome-specific hazards (2 unique hazards per outer region!)
  const theme = getArenaTheme(state.config.arenaThemeId);
  const regionEvents = theme.arenaEvents;

  const archBreakoutStageForTarget =
    state.config.arenaThemeId === 'archipelago' &&
    (state.config.archipelagoMode ?? 'breakout') === 'breakout' &&
    !state.biomeSystemState?.archBreakoutSucceeded
      ? state.biomeSystemState?.archBreakoutStage ?? 0
      : 0;
  const archBreakoutCrewSet = new Set(state.biomeSystemState?.archBreakoutCrewIds ?? []);

  const regionRaffle: ('forest' | 'lake' | 'field')[] = [];
  for (const loc of ['forest', 'lake', 'field'] as const) {
    const inRegion = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t.alive && t.location === loc && !isTributeInZion(t));
    const activeBorgInLoc =
      state.config.arenaThemeId === 'star_trek_enterprise' && hasActiveStarTrekBorgDrones(state)
        ? getActiveStarTrekBorgDrones(state).filter((b) => b.location === loc).length
        : 0;
    const activeBLInLoc =
      state.config.arenaThemeId === 'green_lantern_oa' && state.comicWorldState?.blackestNightActive
        ? (state.comicWorldState.blackLanterns ?? []).filter((bl) => bl.alive && bl.location === loc).length
        : 0;
    if (inRegion.length === 0 && activeBorgInLoc === 0 && activeBLInLoc === 0) continue;
    const avgKarmaLuck =
      inRegion.length > 0
        ? Math.round(inRegion.reduce((sum, t) => sum + getKarmaLuckScore(t), 0) / inRegion.length)
        : 0;
    const hasBreakoutCrewInLoc =
      archBreakoutStageForTarget > 0 &&
      inRegion.some(
        (t) => Boolean(t.biomeState?.archInBreakoutCrew) || archBreakoutCrewSet.has(t.id)
      );
    const alcatrazBayBonus =
      state.config.arenaThemeId === 'alcatraz_prison' && loc === 'lake' ? 3 : 0;
    const entries =
      Math.max(1, 5 - avgKarmaLuck) +
      (hasBreakoutCrewInLoc ? archBreakoutStageForTarget * 5 : 0) +
      alcatrazBayBonus +
      (activeBorgInLoc > 0 || activeBLInLoc > 0 ? 2 : 0);
    for (let i = 0; i < entries; i++) regionRaffle.push(loc);
  }

  let rawChosenEvent: BiomeAreaEventDef | undefined;
  if (forcedEvent) {
    const allDisasters = [
      ...regionEvents.forest,
      ...regionEvents.lake,
      ...regionEvents.field,
    ];
    rawChosenEvent = allDisasters.find(
      (ev) => ev.id === forcedEvent || ev.bannerKey === forcedEvent
    );
    if (!rawChosenEvent) {
      const classicEvents = getArenaTheme('classic').arenaEvents;
      rawChosenEvent = [
        ...classicEvents.forest,
        ...classicEvents.lake,
        ...classicEvents.field,
      ].find((ev) => ev.id === forcedEvent);
    }
  }
  if (!rawChosenEvent) {
    if (regionRaffle.length === 0) return null;
    const chosenLoc = pickRandom(regionRaffle);
    let pool = regionEvents[chosenLoc];
    if (state.config.arenaThemeId === 'fnaf_pizzeria') {
      const fnafLvls = state.config.fnafCustomNightLevels;
      const foxyOff = typeof fnafLvls?.foxy === 'number' && fnafLvls.foxy <= 0;
      const puppetOff = typeof fnafLvls?.puppet === 'number' && fnafLvls.puppet <= 0;
      const filtered = pool.filter(
        (ev) =>
          !(foxyOff && ev.id === 'tornado') &&
          !(puppetOff && ev.id === 'acidic_fog')
      );
      if (filtered.length > 0) pool = filtered;
    }
    rawChosenEvent = pickRandom(pool);
  }
  let holodeckEventBannerKey: string | undefined;
  let holodeckDisplayOverride: string | undefined;
  let chosenEvent: BiomeAreaEventDef = rawChosenEvent;
  if (state.config.arenaThemeId === 'star_trek_enterprise' && rawChosenEvent.loc === 'forest') {
    const activeHolodeck = getActiveHolodeckProgram(state);
    const he = activeHolodeck.arenaEvent;
    holodeckEventBannerKey = he.bannerKey;
    holodeckDisplayOverride = `Deck 11 Holodeck (${activeHolodeck.name} · ${activeHolodeck.series})`;
    chosenEvent = {
      ...rawChosenEvent,
      eventName: he.eventName,
      bannerKey: he.bannerKey,
      introText: he.introText,
      verbDeath: he.verbDeath,
      failDetail: (name: string) => `${name} ${he.failPhrase} and is killed!`,
      escapeText: (name: string) => `${name} ${he.escapePhrase} and escapes Deck 11 unharmed!`,
      injuryKind: he.injuryKind,
    };
  }
  let chosenLabRing: number | undefined;
  if (state.config.arenaThemeId === 'labyrinth_maze') {
    const labCandidateRings: number[] =
      chosenEvent.loc === 'forest'
        ? [0, 1]
        : chosenEvent.loc === 'lake'
        ? [2]
        : chosenEvent.loc === 'field'
        ? [3]
        : [4];
    const occupiedLabRings = labCandidateRings.filter((r) =>
      state.tributeOrder.some((id) => {
        const t = state.tributes[id];
        return t?.alive && !t.biomeState?.labyrinthEscaped && (t.biomeState?.labyrinthRing ?? 0) === r;
      })
    );
    chosenLabRing =
      occupiedLabRings.length > 0
        ? pickRandom(occupiedLabRings)
        : pickRandom(labCandidateRings);
  }
  const victims = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => {
      if (!t.alive || isTributeInZion(t)) return false;
      if (state.config.arenaThemeId === 'labyrinth_maze' && chosenLabRing !== undefined) {
        return !t.biomeState?.labyrinthEscaped && (t.biomeState?.labyrinthRing ?? 0) === chosenLabRing;
      }
      return t.location === chosenEvent.loc;
    });

  state.activeArenaEventSuicideContext = chosenEvent.id as ArenaEventSuicideContext;
  const labRingLabel = chosenLabRing !== undefined ? getLabyrinthRingLabel(chosenLabRing) : undefined;
  const chosenLocNarrative = labRingLabel ?? holodeckDisplayOverride ?? locText(state, chosenEvent.loc);
  const chosenLocDisplay = labRingLabel ?? holodeckDisplayOverride ?? theme.locationLabels[chosenEvent.loc];
  const targetedBreakoutVictims =
    archBreakoutStageForTarget >= 2
      ? victims.filter(
          (v) => Boolean(v.biomeState?.archInBreakoutCrew) || archBreakoutCrewSet.has(v.id)
        )
      : [];

  try {
    if (targetedBreakoutVictims.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'gamemaker',
        text: `GAMEMAKER TARGETED DISASTER! Tracking rebel breakout activity (Stage ${archBreakoutStageForTarget}/5) around ${formatTributeNames(targetedBreakoutVictims)}, Capitol Gamemakers aim a deliberate arena disaster straight into ${chosenLocDisplay}!`,
        involvedIds: targetedBreakoutVictims.map((v) => v.id),
      });
    }
    logs.push({
      id: nextId('log'),
      category: 'arena',
      text: chosenEvent.introText,
      involvedIds: victims.map((v) => v.id),
    });

    const otherOuter: LocationId[] = (['forest', 'field', 'lake'] as LocationId[]).filter(
      (l) => l !== chosenEvent.loc
    );

    const partyDestMap = new Map<string, LocationId>();
    const twistIntensity = state.config.biomeTwistIntensity ?? 'standard';
    const twistMult = twistIntensity === 'off' ? 0 : twistIntensity === 'intense' ? 1.5 : 1;

    state.deferImmediateMedicalTreatment = true;
    for (const vic of victims) {
      recordHazardEncounter(vic);
      const d = Math.max(-4, Math.min(4, vic.dex));
      let deathChance = 0.3 - d * 0.05; // -4->50%, ..., 4->10%
      let secondChance = d < 0 ? 1 - deathChance : 0.6 - d * 0.1; // -4..0 -> rest, 1->50%, 2->40%, 3->30%, 4->20%
      const trappedInTree = chosenEvent.loc === 'forest' && Boolean(vic.inTreeStandoffId);
      if (trappedInTree) {
        // Being stuck in a tree during a Forest Arena Event halves the odds of escaping alive and uninjured
        const unharmed = Math.max(0, 1 - deathChance - secondChance);
        const lostUnharmed = unharmed * 0.5;
        deathChance += lostUnharmed * 0.5;
        secondChance += lostUnharmed * 0.5;
        if (vic.inTreeStandoffId) {
          clearTreeStandoff(state, vic.inTreeStandoffId);
        }
      }
      const r = Math.random();
      const vp = getPronouns(vic);

      // Alcatraz 3/3 Raincoat Escape Raft: bay-survival evasion vs riptides & shoreline patrol gunboats
      if (
        state.config.arenaThemeId === 'alcatraz_prison' &&
        (chosenEvent.id === 'tidal_wave' || (chosenEvent.id === 'tornado' && chosenEvent.loc === 'lake')) &&
        (vic.biomeState?.escapeRaftParts ?? 0) >= 3
      ) {
        logs.push({
          id: nextId('log'),
          category: 'arena',
          text:
            chosenEvent.id === 'tidal_wave'
              ? `RAINCOAT ESCAPE RAFT! ${vic.name} rides the freezing Golden Gate riptide atop ${vp.poss} inflated Raincoat Escape Raft (3/3), paddling clear of ${chosenLocNarrative} completely unharmed!`
              : `FOGGY-SURF EVASION! Launching ${vp.poss} Raincoat Escape Raft (3/3) into the low fogbank beneath the patrol gunboats’ floodlights, ${vic.name} slips away from ${chosenLocNarrative} unscathed!`,
          involvedIds: [vic.id],
        });
        const dest = pickRandom(otherOuter);
        setTributeLocation(vic, dest);
        continue;
      }

      // Haunted Autumn Moor Warding Iron Charm: shields bearers from Rolling Barrow Fog, Phantom Bell Stampede & Barrow Hounds
      if (
        state.config.arenaThemeId === 'moor' &&
        (vic.hasWardingCharm || vic.biomeCraftedPerk === 'hazard_ward') &&
        (chosenEvent.bannerKey === 'moor_fog' ||
          chosenEvent.bannerKey === 'moor_bell_stampede' ||
          chosenEvent.id === 'monkey_mutts')
      ) {
        if (rollChance(0.55)) {
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text:
              chosenEvent.bannerKey === 'moor_fog'
                ? `WARDING IRON CHARM! Clutching ${vp.poss} cold iron charm, ${vic.name} cuts cleanly through the Rolling Barrow Fog and escapes ${chosenLocNarrative} unscathed!`
                : chosenEvent.bannerKey === 'moor_bell_stampede'
                ? `WARDING IRON CHARM! Gripping ${vp.poss} iron ward against the maddening toll, ${vic.name} keeps ${vp.poss} bearings and breaks clear of ${chosenLocNarrative} unharmed!`
                : `WARDING IRON CHARM! Raising ${vp.poss} iron ward against the pale barrow hounds, ${vic.name} breaks their lunge and slips out of ${chosenLocNarrative} unscathed!`,
            involvedIds: [vic.id],
          });
          const dest = pickRandom(otherOuter);
          setTributeLocation(vic, dest);
          continue;
        }
        deathChance *= 0.45;
        secondChance *= 0.65;
      }

      // Abandoned Waterpark Pier Electrician Kit: emergency-brake & power-cut mitigation against mechanical ride Arena Events
      if (
        state.config.arenaThemeId === 'abandoned_waterpark' &&
        (vic.hasBiomeCraftedItem || vic.biomeCraftedPerk === 'hazard_ward') &&
        (chosenEvent.id === 'dust_storm' ||
          chosenEvent.id === 'glass_lightning' ||
          chosenEvent.id === 'tidal_wave')
      ) {
        if (rollChance(0.45)) {
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text:
              chosenEvent.id === 'dust_storm'
                ? `EMERGENCY BRAKE TRIPPED! Using ${vp.poss} Pier Electrician Kit, ${vic.name} shorts the lift-hill control box and ducks clear of the derailing coaster in ${chosenLocNarrative} unharmed!`
                : chosenEvent.id === 'glass_lightning'
                ? `INSULATED BREAKER CUT! With ${vp.poss} rubber-soled Pier Electrician Kit, ${vic.name} grounds the surging neon junction and slips out of ${chosenLocNarrative} unscathed!`
                : `WAVE-PUMP SHUTOFF! Jamming ${vp.poss} Pier Electrician Kit into the pump relay, ${vic.name} stalls the hydraulic surge long enough to escape ${chosenLocNarrative} unharmed!`,
            involvedIds: [vic.id],
          });
          const dest = pickRandom(otherOuter);
          setTributeLocation(vic, dest);
          continue;
        }
        deathChance *= 0.5;
        secondChance *= 0.65;
      }

      if (r < deathChance) {
        logs.push({
          id: nextId('log'),
          category: 'arena',
          text: chosenEvent.failDetail(vic.name, vp.poss),
          involvedIds: [vic.id],
        });
        killTribute(state, vic, chosenEvent.verbDeath, phaseLabel, logs);
      } else if (r < deathChance + secondChance) {
        if (chosenEvent.injuryKind === 'str_check') {
          // STR check in place of injury: -2 or lower -> 0%, -1 -> 12.5%, 0 -> 25%, 1 -> 37.5%, 2 -> 50%, 3 -> 62.5%, 4 -> 75%
          const clampedStr = Math.max(-2, Math.min(4, vic.str));
          const strPassChance = (clampedStr + 2) * 0.125;
          if (rollChance(strPassChance)) {
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: chosenEvent.strPassText
                ? chosenEvent.strPassText(vic.name, chosenLocNarrative)
                : `${vic.name} braces hard against the ${chosenEvent.eventName.toLowerCase().replace(/^the\s+/i, '')} and scrambles clear of ${chosenLocNarrative} unharmed.`,
              involvedIds: [vic.id],
            });
          } else {
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: chosenEvent.strFailText
                ? chosenEvent.strFailText(vic.name, vp.poss)
                : `${vic.name} cannot resist the brutal force of the ${chosenEvent.eventName.toLowerCase().replace(/^the\s+/i, '')} and is killed!`,
              involvedIds: [vic.id],
            });
            killTribute(
              state,
              vic,
              chosenEvent.strFailCause ?? chosenEvent.verbDeath,
              phaseLabel,
              logs
            );
          }
        } else if (chosenEvent.injuryKind === 'valley_fever') {
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: chosenEvent.injuryText
              ? chosenEvent.injuryText(vic.name, vp.poss, 'lungs', chosenLocNarrative)
              : `${vic.name} escapes the ${chosenEvent.eventName.toLowerCase()}, but inhales toxic particulate and contracts valley fever.`,
            involvedIds: [vic.id],
          });
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'illness',
              illnessSubtype: 'valley fever',
              daysRemaining: 4 - vic.initialStr * 0.5,
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        } else if (chosenEvent.injuryKind === 'hypothermia') {
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: chosenEvent.injuryText
              ? chosenEvent.injuryText(vic.name, vp.poss, 'body', chosenLocNarrative)
              : `${vic.name} escapes ${chosenLocNarrative}, but the brutal cold leaves ${vp.obj} suffering from severe hypothermia.`,
            involvedIds: [vic.id],
          });
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'illness',
              illnessSubtype: 'hypothermia',
              daysRemaining: Math.max(1, 3 - vic.initialStr * 0.5),
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        } else if (chosenEvent.injuryKind === 'poison') {
          if (
            state.config.arenaThemeId === 'springfield' &&
            (chosenEvent.id === 'acidic_fog' || chosenEvent.id === 'tidal_wave') &&
            hasSpringfieldRadProtection(vic)
          ) {
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `HAZMAT SHIELDING! ${vic.name}’s ${ARMORS[vic.armorId!]?.name ?? 'Springfield Nuclear Hazmat Suit'} seals out the ${chosenEvent.eventName.toLowerCase()}, leaving ${vic.name} completely unpoisoned!`,
              involvedIds: [vic.id],
            });
          } else if (
            state.config.arenaThemeId === 'springfield' &&
            chosenEvent.id === 'tidal_wave' &&
            vic.biomeState?.mutation === 'blinky_gills'
          ) {
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `BLINKY GILLS IMMUNITY! Flaring ${vp.poss} mutated Blinky gills, ${vic.name} swims straight through the ${chosenEvent.eventName.toLowerCase()} without suffering poisoning!`,
              involvedIds: [vic.id],
            });
          } else {
            const poisonStats = shuffle<'str' | 'dex' | 'int' | 'cha'>(['str', 'dex', 'int', 'cha']).slice(0, 2) as [
              'str' | 'dex' | 'int' | 'cha',
              'str' | 'dex' | 'int' | 'cha',
            ];
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: chosenEvent.injuryText
                ? chosenEvent.injuryText(vic.name, vp.poss, 'bloodstream', chosenLocNarrative)
                : `${vic.name} escapes ${chosenLocNarrative}, but suffers severe poisoning from the ${chosenEvent.eventName.toLowerCase()}.`,
              involvedIds: [vic.id],
            });
            applyCriticalInjury(
              state,
              vic,
              {
                id: nextId('inj'),
                kind: 'poison',
                daysRemaining: Math.max(1, 3 - vic.initialStr * 0.5),
                poisonStatPenalties: poisonStats,
              },
              logs,
              phaseLabel,
              undefined,
              true
            );
          }
        } else if (chosenEvent.injuryKind === 'claw_gash' || chosenEvent.injuryKind === 'blunt') {
          const part = chooseWoundBodyPart(vic);
          const partLabel = part === 'stomach' ? 'torso' : part;
          const isBlunt = chosenEvent.injuryKind === 'blunt';
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: chosenEvent.injuryText
              ? chosenEvent.injuryText(vic.name, vp.poss, partLabel, chosenLocNarrative)
              : `${vic.name} escapes ${chosenLocNarrative}, but suffers a severe ${isBlunt ? 'crushing blow' : 'gash'} across ${vp.poss} ${partLabel}.`,
            involvedIds: [vic.id],
          });
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'wound',
              bodyPart: part,
              woundType: isBlunt ? 'bruise' : 'gash',
              isBlunt,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: getWoundDuration(vic.initialStr),
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        } else {
          const part = chooseWoundBodyPart(vic);
          const partLabel = part === 'stomach' ? 'torso' : part;
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: chosenEvent.injuryText
              ? chosenEvent.injuryText(vic.name, vp.poss, partLabel, chosenLocNarrative)
              : `${vic.name} escapes ${chosenLocNarrative} with severe burns across ${vp.poss} ${partLabel}.`,
            involvedIds: [vic.id],
          });
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'wound',
              bodyPart: part,
              woundType: 'burn',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: getWoundDuration(vic.initialStr),
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        }
      } else {
        logs.push({
          id: nextId('log'),
          category: 'arena',
          text: chosenEvent.escapeText(vic.name, chosenLocNarrative),
          involvedIds: [vic.id],
        });
      }

      if (vic.alive && chosenEvent.secondaryEffect && twistMult > 0) {
        const eff = chosenEvent.secondaryEffect;
        const clearTrapInSector = (reasonText: string) => {
          if (vic.trap) {
            vic.trap = null;
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: reasonText,
              involvedIds: [vic.id],
            });
          } else if (vic.teamId && state.teams[vic.teamId]?.trap) {
            state.teams[vic.teamId].trap = null;
            state.teams[vic.teamId].trapOwnerId = null;
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: reasonText,
              involvedIds: [vic.id],
            });
          }
        };

        if (eff === 'dehydration') {
          const waterLoss = twistIntensity === 'intense' ? 1.0 : 0.5;
          if (vic.treatedWater >= waterLoss) {
            vic.treatedWater = Math.max(0, Math.round((vic.treatedWater - waterLoss) * 10) / 10);
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `The searing desert air from the ${chosenEvent.eventName.toLowerCase()} forces ${vic.name} to gulp down ${waterLoss} gal of clean water just to stay upright.`,
              involvedIds: [vic.id],
            });
          } else if (vic.untreatedWater >= 0.5) {
            vic.untreatedWater = Math.max(0, Math.round((vic.untreatedWater - 0.5) * 10) / 10);
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `The blistering heat drains ${vic.name}'s canteen as ${vp.subj} ${v(vic, 'flees', 'flee')} ${chosenLocNarrative}.`,
              involvedIds: [vic.id],
            });
          }
        } else if (eff === 'sand_bury') {
          clearTrapInSector(
            `Drifting dunes from the ${chosenEvent.eventName.toLowerCase()} bury and ruin ${vic.name}'s concealed trap in ${chosenLocNarrative}.`
          );
          if (vic.treatedWater >= 0.5 && rollChance(0.35 * twistMult)) {
            vic.treatedWater = Math.max(0, Math.round((vic.treatedWater - 0.5) * 10) / 10);
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `Grit and scorching wind force ${vic.name} to drain 0.5 gal of water clearing ${vp.poss} throat.`,
              involvedIds: [vic.id],
            });
          }
        } else if (eff === 'alkali_scald') {
          if (vic.untreatedWater > 0) {
            vic.untreatedWater = 0;
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `Boiling sulfur mist from the ${chosenEvent.eventName.toLowerCase()} contaminates ${vic.name}'s untreated water supply!`,
              involvedIds: [vic.id],
            });
          }
        } else if (
          eff === 'scorpion_venom' &&
          !vic.criticalInjuries.some((ci) => ci.kind === 'poison') &&
          rollChance(0.24 * twistMult)
        ) {
          const poisonStats = shuffle<'str' | 'dex' | 'int' | 'cha'>(['str', 'dex', 'int', 'cha']).slice(0, 2) as [
            'str' | 'dex' | 'int' | 'cha',
            'str' | 'dex' | 'int' | 'cha',
          ];
          logs.push({
            id: nextId('log'),
            category: 'wildlife',
            text: `A stray emperor scorpion lashes ${vic.name}'s ankle during the panic, pumping neurotoxin into ${vp.poss} veins!`,
            involvedIds: [vic.id],
          });
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'poison',
              daysRemaining: Math.max(1, 3 - vic.initialStr * 0.5),
              poisonStatPenalties: poisonStats,
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        } else if (eff === 'sinkhole_pull' || eff === 'crevasse_split') {
          const foodLost = Math.min(vic.treatedFood + vic.untreatedFood, twistIntensity === 'intense' ? 4 : 2);
          if (foodLost > 0 && rollChance(0.45 * twistMult)) {
            const fromUntreated = Math.min(vic.untreatedFood, foodLost);
            vic.untreatedFood = Math.max(0, Math.round((vic.untreatedFood - fromUntreated) * 10) / 10);
            const rem = foodLost - fromUntreated;
            if (rem > 0) {
              vic.treatedFood = Math.max(0, Math.round((vic.treatedFood - rem) * 10) / 10);
            }
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `As the ground gives way beneath ${chosenLocNarrative}, ${vic.name} drops ${Math.round(foodLost)} lbs of rations into the abyss to save ${vp.refl}.`,
              involvedIds: [vic.id],
            });
          }
        } else if (eff === 'avalanche_crush') {
          clearTrapInSector(
            `Tons of avalanche snow obliterate ${vic.name}'s trap across ${chosenLocNarrative}.`
          );
        } else if (
          (eff === 'hypothermia_chill' || eff === 'ice_plunge' || eff === 'blizzard_douse') &&
          !vic.criticalInjuries.some((ci) => ci.kind === 'illness' && ci.illnessSubtype === 'hypothermia') &&
          rollChance((eff === 'ice_plunge' ? 0.35 : 0.24) * twistMult * (vic.hasFurCloak ? 0.5 : 1))
        ) {
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text:
              eff === 'ice_plunge'
                ? `Freezing meltwater soaks ${vic.name}'s clothes in ${chosenLocNarrative}, triggering sudden hypothermia!`
                : `Even after escaping ${chosenLocNarrative}, the bone-deep arctic chill leaves ${vic.name} shivering with onset hypothermia.`,
            involvedIds: [vic.id],
          });
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'illness',
              illnessSubtype: 'hypothermia',
              daysRemaining: Math.max(1, 3 - vic.initialStr * 0.5),
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        } else if (
          eff === 'spore_poison' &&
          !vic.criticalInjuries.some((ci) => ci.kind === 'poison') &&
          rollChance(0.22 * twistMult)
        ) {
          const poisonStats = shuffle<'str' | 'dex' | 'int' | 'cha'>(['str', 'dex', 'int', 'cha']).slice(0, 2) as [
            'str' | 'dex' | 'int' | 'cha',
            'str' | 'dex' | 'int' | 'cha',
          ];
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: `Lingering toxic jungle spores cling to ${vic.name}'s lungs after fleeing ${chosenLocNarrative}, poisoning ${vp.poss} bloodstream!`,
            involvedIds: [vic.id],
          });
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'poison',
              daysRemaining: Math.max(1, 3 - vic.initialStr * 0.5),
              poisonStatPenalties: poisonStats,
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        } else if (eff === 'monsoon_wash') {
          const washed = Math.min(vic.treatedFood + vic.untreatedFood, twistIntensity === 'intense' ? 4 : 3);
          if (washed > 0 && rollChance(0.45 * twistMult)) {
            const fromUntreated = Math.min(vic.untreatedFood, washed);
            vic.untreatedFood = Math.max(0, Math.round((vic.untreatedFood - fromUntreated) * 10) / 10);
            const rem = washed - fromUntreated;
            if (rem > 0) vic.treatedFood = Math.max(0, Math.round((vic.treatedFood - rem) * 10) / 10);
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `The raging torrent sweeps ${Math.round(washed)} lbs of food straight out of ${vic.name}'s pack!`,
              involvedIds: [vic.id],
            });
          }
        } else if (eff === 'fever_miasma' && rollChance(0.45 * twistMult)) {
          addInsanityPoints(
            state,
            vic,
            1,
            `Hallucinogenic marsh fumes from ${chosenLocNarrative} cloud ${vic.name}'s mind`,
            logs,
            phaseLabel,
            undefined,
            true
          );
        } else if (eff === 'vine_snare' && vic.str <= 1 && rollChance(0.28 * twistMult)) {
          const bp = chooseWoundBodyPart(vic);
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: `Razor-barbed jungle vines slash ${vic.name}'s ${bp} as ${vp.subj} ${v(vic, 'tears', 'tear')} free!`,
            involvedIds: [vic.id],
          });
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'wound',
              bodyPart: bp,
              woundType: 'gash',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: getWoundDuration(vic.initialStr),
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        } else if (eff === 'smog_corrode' && vic.armorId !== 'none' && rollChance(0.35 * twistMult)) {
          const curTier = ARMORS[vic.armorId]?.tier ?? 0;
          const prevName = ARMORS[vic.armorId]?.name ?? 'armor';
          vic.armorId =
            curTier <= 1
              ? 'none'
              : getBiomeArmorIdForTier(curTier - 1, state.config.arenaThemeId);
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: `Corrosive chlorine vapor eats through ${vic.name}'s ${prevName.toLowerCase()}, degrading ${vp.poss} protection!`,
            involvedIds: [vic.id],
          });
        } else if (eff === 'arc_shock') {
          clearTrapInSector(
            `An electrical surge from the ${chosenEvent.eventName.toLowerCase()} fries ${vic.name}'s trap in ${chosenLocNarrative}!`
          );
          if ((ARMORS[vic.armorId]?.tier ?? 0) >= 3 && rollChance(0.35 * twistMult)) {
            const bp = chooseWoundBodyPart(vic);
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `High-voltage arcs ground straight through ${vic.name}'s heavy armor, searing ${vp.poss} ${bp}!`,
              involvedIds: [vic.id],
            });
            applyCriticalInjury(
              state,
              vic,
              {
                id: nextId('inj'),
                kind: 'wound',
                bodyPart: bp,
                woundType: 'burn',
                isBlunt: false,
                isBandaged: false,
                halfDaysUnbandaged: 0,
                daysRemaining: getWoundDuration(vic.initialStr),
              },
              logs,
              phaseLabel,
              undefined,
              true
            );
          }
        } else if (
          (eff === 'ruins_salvage' || eff === 'cave_in') &&
          rollChance(0.28 * twistMult)
        ) {
          if (rollChance(0.5)) {
            vic.bandages += 1;
            logs.push({
              id: nextId('log'),
              category: 'supply',
              text: `While scrambling clear of the wreckage in ${chosenLocNarrative}, ${vic.name} snatches a sealed roll of bandages from a cracked bunker wall.`,
              involvedIds: [vic.id],
            });
          } else {
            addFoodToTribute(vic, 3, true);
            logs.push({
              id: nextId('log'),
              category: 'supply',
              text: `Fleeing through the shattered masonry of ${chosenLocNarrative}, ${vic.name} grabs 3 lbs of intact emergency rations from an exposed cache.`,
              involvedIds: [vic.id],
            });
          }
        } else if (eff === 'mirage_brine') {
          if (vic.untreatedWater > 0 || vic.treatedWater >= 0.5) {
            if (vic.untreatedWater > 0) {
              vic.untreatedWater = 0;
              logs.push({
                id: nextId('log'),
                category: 'arena',
                text: `The poisoned waters of ${chosenLocNarrative} ruin all of ${vic.name}'s untreated water reserves!`,
                involvedIds: [vic.id],
              });
            } else if (rollChance(0.45 * twistMult)) {
              vic.treatedWater = Math.max(0, Math.round((vic.treatedWater - 0.5) * 10) / 10);
              logs.push({
                id: nextId('log'),
                category: 'arena',
                text: `Choking on caustic oasis vapor, ${vic.name} burns through 0.5 gal of clean water flushing out ${vp.poss} throat.`,
                involvedIds: [vic.id],
              });
            }
          }
          if (rollChance(0.32 * twistMult)) {
            addInsanityPoints(
              state,
              vic,
              1,
              `Hallucinogenic fumes from the poisoned oasis rattle ${vic.name}'s mind`,
              logs,
              phaseLabel,
              undefined,
              true
            );
          }
        } else if (eff === 'glass_shrapnel') {
          clearTrapInSector(
            `Dry lightning bolts from the ${chosenEvent.eventName.toLowerCase()} fuse and shatter ${vic.name}'s trap in ${chosenLocNarrative}!`
          );
          if (vic.armorId !== 'none' && rollChance(0.28 * twistMult)) {
            const curTier = ARMORS[vic.armorId]?.tier ?? 0;
            const prevName = ARMORS[vic.armorId]?.name ?? 'armor';
            vic.armorId =
              curTier <= 1
                ? 'none'
                : getBiomeArmorIdForTier(curTier - 1, state.config.arenaThemeId);
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `Exploding shards of molten fulgurite glass slice through ${vic.name}'s ${prevName.toLowerCase()}, degrading ${vp.poss} protection!`,
              involvedIds: [vic.id],
            });
          }
        } else if (eff === 'aurora_emp') {
          clearTrapInSector(
            `The blinding geomagnetic surge from the ${chosenEvent.eventName.toLowerCase()} shorts out ${vic.name}'s trap in ${chosenLocNarrative}!`
          );
          if (rollChance(0.5 * twistMult)) {
            addInsanityPoints(
              state,
              vic,
              1,
              `The roaring strobing lights and pitch-black sensory shock of the magnetic aurora deeply unsettle ${vic.name}`,
              logs,
              phaseLabel,
              undefined,
              true
            );
          }
        } else if (eff === 'cryo_scald') {
          if (
            !vic.criticalInjuries.some((ci) => ci.kind === 'illness' && ci.illnessSubtype === 'hypothermia') &&
            rollChance(0.32 * twistMult * (vic.hasFurCloak ? 0.5 : 1))
          ) {
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `Scalding geyser spray flash-freezes across ${vic.name}'s clothes as ${vp.subj} ${v(vic, 'flees', 'flee')} ${chosenLocNarrative}, triggering sudden hypothermia!`,
              involvedIds: [vic.id],
            });
            applyCriticalInjury(
              state,
              vic,
              {
                id: nextId('inj'),
                kind: 'illness',
                illnessSubtype: 'hypothermia',
                daysRemaining: Math.max(1, 3 - vic.initialStr * 0.5),
              },
              logs,
              phaseLabel,
              undefined,
              true
            );
          }
        } else if (eff === 'piranha_frenzy') {
          const alreadyBleeding = vic.criticalInjuries.some(
            (ci) => ci.kind === 'wound' && !ci.isBlunt && !ci.isBandaged
          );
          if (rollChance((alreadyBleeding ? 0.5 : 0.22) * twistMult)) {
            const bp = chooseWoundBodyPart(vic);
            logs.push({
              id: nextId('log'),
              category: 'wildlife',
              text: alreadyBleeding
                ? `Drawn straight to the scent of ${vic.name}'s unbandaged wound, leaping piranhas tear a fresh gash across ${vp.poss} ${bp}!`
                : `A snapping piranha latches onto ${vic.name}'s ${bp} before ${vp.subj} can climb clear of ${chosenLocNarrative}!`,
              involvedIds: [vic.id],
            });
            applyCriticalInjury(
              state,
              vic,
              {
                id: nextId('inj'),
                kind: 'wound',
                bodyPart: bp,
                woundType: 'gash',
                isBlunt: false,
                isBandaged: false,
                halfDaysUnbandaged: 0,
                daysRemaining: getWoundDuration(vic.initialStr),
              },
              logs,
              phaseLabel,
              undefined,
              true
            );
          }
        } else if (eff === 'ant_swarm') {
          clearTrapInSector(
            `The unstoppable march of army ants swarms over and ruins ${vic.name}'s camp trap in ${chosenLocNarrative}!`
          );
          const foodLost = Math.min(vic.treatedFood + vic.untreatedFood, twistIntensity === 'intense' ? 4 : 3);
          if (foodLost > 0 && rollChance(0.55 * twistMult)) {
            const fromUntreated = Math.min(vic.untreatedFood, foodLost);
            vic.untreatedFood = Math.max(0, Math.round((vic.untreatedFood - fromUntreated) * 10) / 10);
            const rem = foodLost - fromUntreated;
            if (rem > 0) vic.treatedFood = Math.max(0, Math.round((vic.treatedFood - rem) * 10) / 10);
            logs.push({
              id: nextId('log'),
              category: 'wildlife',
              text: `${vic.name} throws down ${Math.round(foodLost)} lbs of rations to distract the seething army ant column while fleeing ${chosenLocNarrative}.`,
              involvedIds: [vic.id],
            });
          }
        } else if (eff === 'glass_downdraft') {
          if (vic.armorId !== 'none' && rollChance(0.32 * twistMult)) {
            const curTier = ARMORS[vic.armorId]?.tier ?? 0;
            const prevName = ARMORS[vic.armorId]?.name ?? 'armor';
            vic.armorId =
              curTier <= 1
                ? 'none'
                : getBiomeArmorIdForTier(curTier - 1, state.config.arenaThemeId);
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `Whirling sheets of shattered skyscraper glass shred ${vic.name}'s ${prevName.toLowerCase()}, degrading ${vp.poss} protection!`,
              involvedIds: [vic.id],
            });
          } else if (vic.bandages > 0 && rollChance(0.3 * twistMult)) {
            vic.bandages = Math.max(0, vic.bandages - 1);
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `Flying glass slices open ${vic.name}'s pack in ${chosenLocNarrative}, shredding a roll of bandages.`,
              involvedIds: [vic.id],
            });
          }
        } else if (eff === 'drone_sweep') {
          if (vic.isCamouflaged) {
            vic.isCamouflaged = false;
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `Thermal sensors on the Capitol Peacekeeper drones strip away ${vic.name}'s camouflage across ${chosenLocNarrative}!`,
              involvedIds: [vic.id],
            });
          }
          clearTrapInSector(
            `Capitol Peacekeeper drones detect and detonate ${vic.name}'s concealed trap in ${chosenLocNarrative}!`
          );
          if (rollChance(0.38 * twistMult)) {
            addInsanityPoints(
              state,
              vic,
              1,
              `Being hunted across open rubble by crimson Peacekeeper drone spotlights rattles ${vic.name}'s nerves`,
              logs,
              phaseLabel,
              undefined,
              true
            );
          }
        }
      }

      if (vic.alive) {
        if (state.config.arenaThemeId === 'labyrinth_maze') {
          syncLabyrinthTributeLocation(state, vic);
        } else {
          let dest: LocationId;
          if (vic.teamId && partyDestMap.has(vic.teamId)) {
            dest = partyDestMap.get(vic.teamId)!;
          } else {
            dest = pickRandom(otherOuter);
            if (vic.teamId) partyDestMap.set(vic.teamId, dest);
          }
          setTributeLocation(vic, dest);
          if (vic.teamId && state.teams[vic.teamId]) {
            state.teams[vic.teamId].location = dest;
          }
        }

        if (rollChance(0.5)) {
          addInsanityPoints(
            state,
            vic,
            1,
            `Surviving the ${chosenEvent.eventName.toLowerCase()} leaves ${vic.name} deeply rattled`,
            logs,
            phaseLabel,
            undefined,
            true
          );
        }
      }
    }

    // Arena Events also impact active Borg drones (Star Trek) and active Black Lanterns (Green Lantern) in the affected sector!
    if (state.config.arenaThemeId === 'star_trek_enterprise' && hasActiveStarTrekBorgDrones(state)) {
      const bioOnlyEvent =
        chosenEvent.injuryKind === 'poison' ||
        chosenEvent.injuryKind === 'valley_fever' ||
        /gas|spore|toxic|poison|plague|disease|dehydrat|starv/i.test(
          `${chosenEvent.id} ${chosenEvent.eventName}`
        );
      if (!bioOnlyEvent) {
        const borgInSector = getActiveStarTrekBorgDrones(state).filter(
          (b) => b.location === chosenEvent.loc
        );
        if (borgInSector.length > 0) {
          const destroyedDrones: TributeState[] = [];
          const survivedDrones: TributeState[] = [];
          const locutusId = state.biomeSystemState?.stLocutusId;
          for (const drone of borgInSector) {
            if (Math.random() < 0.36) {
              if (!drone.biomeState) drone.biomeState = {};
              drone.biomeState.stBorgDroneActive = false;
              drone.biomeState.borgDestroyedWhen = phaseLabel;
              drone.biomeState.borgDestroyedCause = `Destroyed by ${chosenEvent.eventName} in ${chosenLocDisplay}`;
              if (locutusId === drone.id && state.biomeSystemState) {
                state.biomeSystemState.stLocutusDefeated = true;
              }
              destroyedDrones.push(drone);
            } else {
              const nextDeck = pickRandom(otherOuter);
              drone.location = nextDeck;
              survivedDrones.push(drone);
            }
          }
          if (destroyedDrones.length > 0) {
            const dNames = destroyedDrones.map((d) =>
              locutusId === d.id ? `Locutus (${d.name})` : `${d.name} of Borg`
            );
            logs.push({
              id: nextId('log'),
              category: 'arena',
              locationId: chosenEvent.loc,
              text: `BORG EVENT CASUALTIES! The ${chosenEvent.eventName} tearing through ${chosenLocNarrative} overwhelms Borg personal shielding—shorting out and destroying ${dNames.join(', ')}!`,
              involvedIds: destroyedDrones.map((d) => d.id),
            });
          }
          if (survivedDrones.length > 0) {
            const sNames = survivedDrones.map((d) =>
              locutusId === d.id ? `Locutus (${d.name})` : `${d.name} of Borg`
            );
            logs.push({
              id: nextId('log'),
              category: 'arena',
              locationId: chosenEvent.loc,
              text: `BORG ADAPTATION! Shield harmonics flare emerald across ${chosenLocNarrative} as ${sNames.join(', ')} withstand the ${chosenEvent.eventName.toLowerCase()} and march relentlessly onto adjacent decks!`,
              involvedIds: survivedDrones.map((d) => d.id),
            });
          }
        }
      }
    }

    if (
      state.config.arenaThemeId === 'green_lantern_oa' &&
      state.comicWorldState?.blackestNightActive &&
      (state.comicWorldState.blackLanterns?.length ?? 0) > 0
    ) {
      const bioOnlyEvent =
        chosenEvent.injuryKind === 'poison' ||
        chosenEvent.injuryKind === 'valley_fever' ||
        /gas|spore|toxic|poison|plague|disease|dehydrat|starv/i.test(
          `${chosenEvent.id} ${chosenEvent.eventName}`
        );
      if (!bioOnlyEvent) {
        const blInSector = (state.comicWorldState.blackLanterns ?? []).filter(
          (bl) => bl.alive && bl.location === chosenEvent.loc
        );
        if (blInSector.length > 0) {
          const destroyedBLs: typeof blInSector = [];
          const survivedBLs: typeof blInSector = [];
          for (const bl of blInSector) {
            if (Math.random() < 0.34) {
              bl.alive = false;
              bl.hp = 0;
              const blTrib = state.tributes[bl.tributeId];
              if (blTrib) {
                blTrib.blackLanternDestroyedWhen = phaseLabel;
                blTrib.blackLanternDestroyedCause = `Vaporized by ${chosenEvent.eventName} in ${chosenLocDisplay}`;
              }
              destroyedBLs.push(bl);
            } else {
              bl.location = pickRandom(otherOuter);
              survivedBLs.push(bl);
            }
          }
          if (destroyedBLs.length > 0) {
            logs.push({
              id: nextId('log'),
              category: 'arena',
              locationId: chosenEvent.loc,
              text: `BLACK LANTERN EVENT CASUALTIES! The ${chosenEvent.eventName} ripping across ${chosenLocNarrative} obliterates Black Lantern${destroyedBLs.length === 1 ? '' : 's'} ${destroyedBLs.map((b) => b.name).join(', ')}, turning their dark rings to ash!`,
              involvedIds: destroyedBLs.map((b) => b.tributeId),
              blackLanternIds: destroyedBLs.map((b) => b.tributeId),
            });
          }
          if (survivedBLs.length > 0) {
            logs.push({
              id: nextId('log'),
              category: 'arena',
              locationId: chosenEvent.loc,
              text: `UNDEAD RESILIENCE! Black Lantern${survivedBLs.length === 1 ? '' : 's'} ${survivedBLs.map((b) => b.name).join(', ')} regenerate straight through the ${chosenEvent.eventName.toLowerCase()} in ${chosenLocNarrative} and drift out toward neighboring sectors!`,
              involvedIds: survivedBLs.map((b) => b.tributeId),
              blackLanternIds: survivedBLs.map((b) => b.tributeId),
            });
          }
        }
      }
    }

    state.deferImmediateMedicalTreatment = false;

    // After the event resolves for every tribute, surviving tributes & allies can treat/dress wounds
    const disasterActionEndIdx = logs.length;
    for (let li = 0; li < disasterActionEndIdx; li++) {
      const entry = logs[li];
      if (
        entry &&
        (entry.category === 'arena' ||
          entry.category === 'wildlife' ||
          entry.category === 'hazard')
      ) {
        const ids = Array.from(
          new Set([...(entry.involvedIds ?? []), ...(entry.diedIds ?? [])])
        );
        if (ids.length > 0) {
          entry.orangeEventIds = ids;
        }
      }
    }

    tryTreatAllCriticalInjuriesImmediate(
      state,
      victims.filter((v) => v.alive),
      logs,
      phaseLabel
    );

    finalizePendingCriticalDeaths(state, logs, phaseLabel, undefined, (allies, fallen) =>
      lootDefeatedLosers(state, allies, fallen, logs, phaseLabel)
    );
    for (const vic of victims) {
      if (vic.alive) {
        vic.arenaEventsSurvivedCount = (vic.arenaEventsSurvivedCount ?? 0) + 1;
        vic.survivedEventOrInjuryThisPhase = true;
        recordPowerEvolutionTrigger(
          state,
          vic,
          'arena_event',
          `surviving ${chosenEvent.eventName}`
        );
        if (vic.arenaEventsSurvivedCount >= 3) {
          state.achievementFlags.againstTheElements = true;
        }
        if (forcedEvent) {
          vic.survivedGamemakerThreat = true;
        }
      }
    }
  } finally {
    state.deferImmediateMedicalTreatment = false;
    state.activeArenaEventSuicideContext = null;
  }
  const disasterDeaths = state.deathLog.slice(deathsBefore);
  state.arenaEventHistory.push({
    id: nextId('evt'),
    name: chosenEvent.eventName,
    phaseLabel: `${isNight ? 'Night' : 'Day'} ${dayNumber}`,
    locationLabel: chosenLocDisplay,
    deathsCount: disasterDeaths.length,
    deadTributeNames: disasterDeaths.map((d) => d.name),
  });

  if (state.config.arenaThemeId === 'fnaf_pizzeria' && chosenEvent.id === 'fire_storm') {
    if (!state.biomeSystemState) state.biomeSystemState = {};
    state.biomeSystemState.fnafSprinklerWetTurns = 2;
  }

  syncStorylinesAfterPhase(state, logs, `${isNight ? 'Night' : 'Day'} ${dayNumber} Event`, {
    awardPhaseBuzz: false,
    allowBroadcasts: !state.gameOver,
  });
  ensureVictorAnnouncementLogged(state, logs);

  return {
    id: nextId('page'),
    kind: 'event',
    title: `Arena Event — ${chosenEvent.eventName}`,
    subtitle: `${isNight ? 'Night' : 'Day'} ${dayNumber} Hazard in ${chosenLocDisplay}`,
    dayNumber,
    arenaThemeId: state.config.arenaThemeId ?? 'classic',
    ...(holodeckEventBannerKey ? { customBannerKey: holodeckEventBannerKey } : {}),
    activeWeather: {
      hazardLocation: chosenEvent.loc,
      ...(chosenLabRing !== undefined ? { hazardRings: [chosenLabRing] } : {}),
      hazardName: chosenEvent.eventName,
      hazardEventId: chosenEvent.bannerKey,
    },
    entries: logs,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
    startRosterSnapshot,
    startTeamsSnapshot,
    startRomancesSnapshot,
    startOrangeEventTributeIds: victims.map((v) => v.id),
    storylinesSnapshot: buildStorylinesSnapshot(state),
    victorIds: state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined,
  };
}

/**
 * Strict Final Event invariant: once a Final Event has occurred, every living tribute
 * (and every active team) MUST be in the final showdown area ('cornucopia')—no exceptions.
 * Anyone saved from death during evacuation or combat by a forcefield, revival, or artifact
 * is immediately brought into 'cornucopia' and remains there.
 */
function enforceFinalEventLocationInvariant(state: EngineState): void {
  if (!state.finalEventOccurred) return;
  const escapedSet = new Set(
    state.config.arenaThemeId === 'alcatraz_prison'
      ? state.biomeSystemState?.alcatrazEscapedIds ?? []
      : state.config.arenaThemeId === 'labyrinth_maze'
      ? state.biomeSystemState?.labyrinthEscapedIds ?? []
      : state.config.arenaThemeId === 'the_backrooms'
      ? state.biomeSystemState?.backroomsEscapedIds ?? []
      : state.config.arenaThemeId === 'orbital_station'
      ? state.biomeSystemState?.nostromoNarcissusEscapedIds ?? []
      : state.config.arenaThemeId === 'hadleys_hope'
      ? state.biomeSystemState?.aliensDropshipEscapedIds ?? []
      : state.config.arenaThemeId === 'predator_jungle'
      ? state.biomeSystemState?.predChopperExtractedIds ?? []
      : state.config.arenaThemeId === 'willy_wonka_factory'
      ? state.biomeSystemState?.wonkaEscapedIds ?? []
      : state.config.arenaThemeId === 'living_leviathan'
      ? state.biomeSystemState?.leviathanEscapedIds ?? []
      : []
  );
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t || !t.alive || escapedSet.has(t.id)) continue;
    if (t.location !== 'cornucopia') {
      t.location = 'cornucopia';
    }
    if (t.biomeState?.matrixInZion) {
      t.biomeState.matrixInZion = false;
    }
  }
  for (const tm of Object.values(state.teams)) {
    if (tm.location !== 'cornucopia') {
      tm.location = 'cornucopia';
    }
  }
}

function runFinalEventAndBattle(
  state: EngineState,
  dayNumber: number,
  forcedFinalEvent?: GamemakerForcedFinalEvent | null
): SimulationPage {
  const startRosterSnapshot = buildRosterSnapshot(state);
  const startTeamsSnapshot = buildTeamsSnapshot(state);
  const startRomancesSnapshot = buildCurrentRomancesSnapshot(state);
  const startBiomeMapOverlay = buildBiomeMapOverlay(state);
  const startOuterIds = state.tributeOrder.filter(
    (id) => state.tributes[id]?.alive && state.tributes[id].location !== 'cornucopia'
  );
  const startOuterIdSet = new Set(startOuterIds);

  resetPhaseTransientFlags(state);
  state.finalEventOccurred = true;
  state.inFinalePhase = true;
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (t) t.isCamouflaged = false;
  }
  state.isFoggy = false;
  state.isThunderstormPhase = false;
  const phaseLabel = `Final Event (Night ${dayNumber})`;
  const deathsBeforeFinal = state.deathLog.length;
  const logs: LogEntry[] = createTrackedLogs(state);

  if (state.config.arenaThemeId === 'matrix_construct') {
    forceAllZionTributesJackIn(
      state,
      logs,
      () => nextId('log'),
      'the Final Event broadcast lock pulls every Real-World Zion tribute back into the Construct Armory',
      'cornucopia'
    );
  }

  const finalTheme = getArenaTheme(state.config.arenaThemeId);
  const biomeFinalTypes = finalTheme.finalEvents;
  const classicFinalTypes = getArenaTheme('classic').finalEvents;

  const blockBlackestNightFinal =
    Boolean(state.comicWorldState?.blackestNightTriggered) ||
    state.config.greenLanternBlackestNightEnabled === false;
  let eligibleBiomeFinals =
    blockBlackestNightFinal && biomeFinalTypes.length > 1
      ? biomeFinalTypes.filter((ft) => !ft.bannerKey.includes('blackest_night'))
      : biomeFinalTypes;
  if (
    state.config.arenaThemeId === 'nutcracker_kingdom' &&
    state.biomeSystemState?.mouseKingAlive === false &&
    eligibleBiomeFinals.length > 1
  ) {
    const withoutSlainMouseKing = eligibleBiomeFinals.filter(
      (ft) => !ft.bannerKey.includes('mouse_king_siege')
    );
    if (withoutSlainMouseKing.length > 0) {
      eligibleBiomeFinals = withoutSlainMouseKing;
    }
  }
  if (state.config.arenaThemeId === 'fnaf_pizzeria' && eligibleBiomeFinals.length > 1) {
    const fnafLvls = state.config.fnafCustomNightLevels;
    const goldenOff = typeof fnafLvls?.goldenFreddy === 'number' && fnafLvls.goldenFreddy <= 0;
    const allMainOff =
      typeof fnafLvls?.freddy === 'number' &&
      fnafLvls.freddy <= 0 &&
      typeof fnafLvls?.bonnie === 'number' &&
      fnafLvls.bonnie <= 0 &&
      typeof fnafLvls?.chica === 'number' &&
      fnafLvls.chica <= 0 &&
      typeof fnafLvls?.foxy === 'number' &&
      fnafLvls.foxy <= 0;
    const filteredFnafFinals = eligibleBiomeFinals.filter(
      (ft) =>
        !(goldenOff && ft.bannerKey.includes('golden_hallucination')) &&
        !(allMainOff && ft.bannerKey.includes('endoskeleton_amalgamation'))
    );
    if (filteredFnafFinals.length > 0) {
      eligibleBiomeFinals = filteredFnafFinals;
    }
  }

  // Godzilla Biome: Burning Godzilla Final Event ONLY occurs if Godzilla reached Meltdown (100% nuclear charge)!
  // Otherwise, only Destoroyah, SpaceGodzilla, or Oxygen Destroyer may occur.
  if (state.config.arenaThemeId === 'godzilla_tokyo' && biomeFinalTypes.length > 1) {
    if (state.godzillaMeltdownTriggered) {
      const burningOpt = biomeFinalTypes.filter((ft) => ft.bannerKey.includes('burning_godzilla'));
      if (burningOpt.length > 0) eligibleBiomeFinals = burningOpt;
    } else {
      const nonBurning = eligibleBiomeFinals.filter((ft) => !ft.bannerKey.includes('burning_godzilla'));
      if (nonBurning.length > 0) eligibleBiomeFinals = nonBurning;
    }
  }

  if (state.config.arenaThemeId === 'alcatraz_prison' && eligibleBiomeFinals.length > 1) {
    const bayFloodOpt = eligibleBiomeFinals.find((ft) => ft.id === 'flood');
    if (bayFloodOpt) {
      eligibleBiomeFinals = [...eligibleBiomeFinals, bayFloodOpt];
    }
  }

  const chosen =
    (forcedFinalEvent
      ? biomeFinalTypes.find((ft) => ft.id === forcedFinalEvent) ??
        classicFinalTypes.find((ft) => ft.id === forcedFinalEvent)
      : undefined) ?? pickRandom([...(eligibleBiomeFinals.length > 0 ? eligibleBiomeFinals : biomeFinalTypes)]);
  state.finalEventType = chosen.id;
  state.finalEventDisplayName = chosen.title;
  state.activeArenaEventSuicideContext = chosen.id;
  const godzillaFinalFateLog = applyGodzillaFinalEventOutcome(state, chosen.bannerKey);
  beginDeferredRespects(state);
  let gameEnded = false;
  try {
    logs.push({
      id: nextId('log'),
      category: 'arena',
      text: chosen.intro,
    });
    if (state.config.arenaThemeId === 'arctic_station') {
      state.arcticPowerOutage = true;
      logs.push({
        id: nextId('log'),
        category: 'arena',
        text: `TOTAL STATION BLACKOUT — Outpost 31's diesel generators sputter and die, plunging every corridor and the Main Generator Compound into -90°C pitch-blackness. Every survivor left in the dead station is doomed to freeze unless Gamemakers intervene to extract the final human victor(s).`,
      });
    }
    if (godzillaFinalFateLog) {
      logs.push({
        id: nextId('log'),
        category: 'arena',
        text: godzillaFinalFateLog,
      });
    }

    const isLabyrinthFinal = state.config.arenaThemeId === 'labyrinth_maze';
    if (isLabyrinthFinal) {
      syncAllLabyrinthLocations(state);
      if (state.biomeSystemState) {
        state.biomeSystemState.labyrinthCollapsedOuterRings = 4;
      }
    }

    const livingBefore = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t.alive);

    state.deferImmediateMedicalTreatment = true;
    for (const t of livingBefore) {
      if (isLabyrinthFinal) {
        const tRing = t.biomeState?.labyrinthRing ?? 0;
        if (tRing >= 4) {
          t.location = 'cornucopia';
          if (t.teamId && state.teams[t.teamId]) state.teams[t.teamId].location = 'cornucopia';
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: `Already inside ${locText(state, 'cornucopia')}, ${t.name} stands firm at the brazen core as the outer rings of the Labyrinth collapse behind ${getPronouns(t).obj}.`,
            involvedIds: [t.id],
            orangeEventIds: [],
          });
        } else {
          recordHazardEncounter(t);
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: `Trapped in ${getLabyrinthRingLabel(tRing)} when the outer Labyrinth collapses, ${t.name} never reached the Inner Sanctum (Ring 4) and ${chosen.failText}!`,
            involvedIds: [t.id],
            orangeEventIds: [t.id],
          });
          killTribute(state, t, chosen.cause, phaseLabel, logs);
          // Strict Labyrinth rule: tributes outside the Inner Sanctum (Ring 4) are GUARANTEED to die on the Final Event
          if (t.alive) {
            const order = state.deathLog.length + 1;
            t.alive = false;
            t.deathOrder = order;
            t.causeOfDeath = chosen.cause;
            t.deathPhaseLabel = phaseLabel;
            const forcedRec: DeathRecord = {
              tributeId: t.id,
              name: t.name,
              district: t.district,
              avatarUrl: t.avatarUrl,
              causeOfDeath: chosen.cause,
              phaseLabel,
              order,
              location: t.location,
              criticalInjuries: [],
              killerId: null,
              killerName: null,
            };
            if (!state.deathLog.some((d) => d.tributeId === t.id)) {
              state.deathLog.push(forcedRec);
            }
            if (!state.deathsThisCycle.some((d) => d.tributeId === t.id)) {
              state.deathsThisCycle.push(forcedRec);
            }
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `No ward or miracle can save ${t.name} outside the Inner Sanctum — the collapsing outer ring seals ${getPronouns(t).poss} fate in ${getLabyrinthRingLabel(tRing)}.`,
              involvedIds: [t.id],
              diedIds: [t.id],
              orangeEventIds: [t.id],
            });
          }
        }
      } else if (t.location === 'cornucopia') {
        logs.push({
          id: nextId('log'),
          category: 'arena',
          text: `Already positioned at ${locText(state, 'cornucopia')}, ${t.name} climbs safely onto the summit.`,
          involvedIds: [t.id],
          orangeEventIds: [],
        });
      } else {
        recordHazardEncounter(t);
        if (
          state.config.arenaThemeId === 'alcatraz_prison' &&
          (chosen.id === 'flood' ||
            (chosen.id === 'mutts' && (t.location === 'lake' || t.location === 'field'))) &&
          (t.biomeState?.escapeRaftParts ?? 0) >= 3
        ) {
          setTributeLocation(t, 'cornucopia');
          if (t.teamId && state.teams[t.teamId]) state.teams[t.teamId].location = 'cornucopia';
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text:
              chosen.id === 'flood'
                ? `RAINCOAT ESCAPE RAFT! Riding the surging San Francisco Bay Tsunami on ${getPronouns(t).poss} assembled Raincoat Escape Raft (3/3), ${t.name} paddles straight onto the dry upper tiers of ${locText(state, 'cornucopia')} unharmed!`
                : `RAINCOAT ESCAPE RAFT FLANK! Skirting the Armored Riot Squad sweep along the foggy seawall on ${getPronouns(t).poss} assembled Raincoat Escape Raft (3/3), ${t.name} reaches ${locText(state, 'cornucopia')} unharmed!`,
            involvedIds: [t.id],
            orangeEventIds: [t.id],
          });
          continue;
        }
        const stat = Math.max(-4, Math.min(4, chosen.useStr ? t.str : t.dex));
        const deathChance = 0.3 - stat * 0.05; // -4->50%, ..., 4->10%
        if (rollChance(deathChance)) {
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: `${t.name} ${chosen.failText} before reaching ${locText(state, 'cornucopia')}.`,
            involvedIds: [t.id],
            orangeEventIds: [t.id],
          });
          killTribute(state, t, chosen.cause, phaseLabel, logs);
          if (t.alive) {
            // Strict Final Event invariant: anyone saved from death (e.g. Forcefield, Transporter, Revival, Artifact)
            // MUST still make it to the final showdown area—no one stays stranded outside 'cornucopia'.
            setTributeLocation(t, 'cornucopia');
            if (t.teamId && state.teams[t.teamId]) state.teams[t.teamId].location = 'cornucopia';
            logs.push({
              id: nextId('log'),
              category: 'arena',
              text: `Barely cheating death, ${t.name} scrambles straight onto ${locText(state, 'cornucopia')} for the final showdown!`,
              involvedIds: [t.id],
              orangeEventIds: [t.id],
            });
          } else if (state.config.arenaThemeId === 'godzilla_tokyo') {
            recordGodzillaFinalEventKill(
              state,
              t,
              chosen.bannerKey,
              chosen.cause,
              phaseLabel
            );
          }
        } else {
          setTributeLocation(t, 'cornucopia');
          if (t.teamId && state.teams[t.teamId]) state.teams[t.teamId].location = 'cornucopia';
          logs.push({
            id: nextId('log'),
            category: 'arena',
            text: `${t.name} fights through the chaos and climbs onto ${locText(state, 'cornucopia')}.`,
            involvedIds: [t.id],
            orangeEventIds: [t.id],
          });
        }
      }

      if (t.alive && rollChance(0.5)) {
        const beforeInsanityIdx = logs.length;
        addInsanityPoints(
          state,
          t,
          1,
          `The terror of the final event pushes ${t.name}'s nerves to the edge`,
          logs,
          phaseLabel,
          undefined,
          true
        );
        if (startOuterIdSet.has(t.id)) {
          for (let li = beforeInsanityIdx; li < logs.length; li++) {
            if (logs[li].category === 'hazard' || logs[li].category === 'arena') {
              logs[li].orangeEventIds = [t.id];
            }
          }
        }
      }
    }
    state.deferImmediateMedicalTreatment = false;
    enforceFinalEventLocationInvariant(state);

    tryTreatAllCriticalInjuriesImmediate(
      state,
      livingBefore.filter((t) => t.alive),
      logs,
      phaseLabel
    );

    // Pre-showdown deaths before reaching the Cornucopia are not Cornucopia edge-fall mercy-kill candidates
    state.lastFallenIntoMuttsOrFish = null;

    // Arctic Horror Station: bring ALL still-living exposed Things to the Cornucopia first;
    // all living humans unite to destroy every exposed Thing before any other fighting begins!
    if (state.config.arenaThemeId === 'arctic_station') {
      runArcticFinalEventExposedThingCoalition(
        state,
        phaseLabel,
        logs,
        Math.random,
        () => nextId('log'),
        buildArcticThingCallbacks(state)
      );
    }

    // Star Trek: beam all active Borg drones straight to the Main Bridge ('cornucopia') for the Final Battle!
    if (
      state.config.arenaThemeId === 'star_trek_enterprise' &&
      hasActiveStarTrekBorgDrones(state)
    ) {
      forceBorgDronesToFinalBattle(state, logs, () => nextId('log'));
    }

    const tryFinalEventMercyKill = () => {
      if (!state.lastFallenIntoMuttsOrFish || !chosen.mercyKillEnabled) {
        state.lastFallenIntoMuttsOrFish = null;
        return;
      }
      const fallenInfo = state.lastFallenIntoMuttsOrFish;
      const fallenTribute = state.tributes[fallenInfo.tributeId];
      const livingSurvivors = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t.alive && t.id !== fallenInfo.killerId);
      if (livingSurvivors.length > 0 && fallenTribute) {
        const goodSurvivors = livingSurvivors.filter(
          (t) => getEffectiveMorality(t) === 'good'
        );
        const neutralSurvivors = livingSurvivors.filter(
          (t) => getEffectiveMorality(t) === 'neutral'
        );
        let mercyKiller: TributeState | null = null;
        if (goodSurvivors.length > 0) {
          mercyKiller = pickRandom(goodSurvivors);
        } else if (neutralSurvivors.length > 0) {
          for (const ns of shuffle(neutralSurvivors)) {
            if (rollChance(0.5)) {
              mercyKiller = ns;
              break;
            }
          }
        }
        if (mercyKiller) {
          const hazardText =
            fallenInfo.hazardLabel ??
            chosen.mercyKillHazardLabel ??
            (fallenInfo.kind === 'lizard_mutts'
              ? 'the pack of lizard mutts'
              : fallenInfo.kind === 'mutts'
              ? 'the pack of mutts'
              : 'the swarm of carnivorous fish');
          const cornLabel = finalTheme.locationNarrativeLabels.cornucopia;
          const fp = getPronouns(fallenTribute);
          mercyKiller.stats.mercyKilledInFinalEvent = true;
          state.achievementFlags.mercyInTheMadness = true;
          recordGoodDeedPerformed(mercyKiller, `Mercy-killed ${fallenInfo.tributeName}`);
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `Hearing ${fallenInfo.tributeName} still crying out in agony among ${hazardText} below ${cornLabel}, ${mercyKiller.name} puts ${fallenInfo.tributeName} out of ${fp.poss} misery with a swift mercy kill.`,
            involvedIds: [mercyKiller.id, fallenInfo.tributeId],
          });
          awardSponsorSpotlight(
            state,
            mercyKiller,
            `${mercyKiller.name} shows compassion by granting ${fallenInfo.tributeName} a swift mercy kill.`,
            logs,
            [fallenInfo.tributeId],
            1
          );
        }
      }
      state.lastFallenIntoMuttsOrFish = null;
    };

    // Keep resolving encounters and same-team turn-ons during the Final Event until
    // only 1, 2 (resolved), or 0 tributes remain and the showdown is decided.
    let battleWave = 0;
    let showdownSafety = 0;
    let staleRounds = 0;

    while (!state.gameOver && showdownSafety < 80) {
      showdownSafety += 1;
      if (state.config.arenaThemeId === 'arctic_station') {
        runArcticFinalEventExposedThingCoalition(
          state,
          'The Final Battle',
          logs,
          Math.random,
          () => nextId('log'),
          buildArcticThingCallbacks(state)
        );
      }
      if (
        state.config.arenaThemeId === 'star_trek_enterprise' &&
        hasActiveStarTrekBorgDrones(state)
      ) {
        runStarTrekFinalBattleBorgCoalition(
          state,
          'The Final Battle',
          logs,
          Math.random,
          () => nextId('log'),
          (v, cause, killerId, targetLogs) =>
            killTribute(state, v, cause, 'The Final Battle', targetLogs, killerId ?? undefined),
          (v, desc) => {
            if (!v.alive) return;
            applyCriticalInjury(
              state,
              v,
              {
                id: nextId('inj'),
                kind: 'wound',
                woundType: 'plasma burn',
                bodyPart: Math.random() < 0.5 ? 'left arm' : 'right arm',
                isBlunt: false,
                isBandaged: false,
                halfDaysUnbandaged: 0,
                daysRemaining: 3,
                causedByName: desc,
              },
              logs,
              'The Final Battle',
              undefined,
              true
            );
            enforceAllCriticalInjuryIncapacitations(state, logs, 'The Final Battle', [v.id]);
          }
        );
        enforceAllCriticalInjuryIncapacitations(state, logs, 'The Final Battle');
        finalizePendingCriticalDeaths(state, logs, 'The Final Battle');
      }
      const living = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t.alive);

      if (
        state.config.arenaThemeId === 'arctic_station' &&
        tryArcticThingsFinishAllDownedHumans(state, logs, 'The Final Battle')
      ) {
        break;
      }

      if (
        living.length === 0 ||
        (living.length === 1 && !hasActiveStarTrekBorgDrones(state)) ||
        (state.config.arenaThemeId === 'arctic_station' &&
          living.every((t) => t.isAssimilatedThing))
      ) {
        tryFinalEventMercyKill();
        checkSameTeamOrEndgame(state, logs, 'The Final Battle');
        break;
      }

      // Star Trek Endgame Lock: as long as even a SINGLE Borg drone lives during the Final Battle,
      // living survivors MUST keep fighting the Borg and NEVER turn on each other or trigger Final Two standoffs!
      if (
        state.config.arenaThemeId === 'star_trek_enterprise' &&
        living.length >= 1 &&
        hasActiveStarTrekBorgDrones(state)
      ) {
        continue;
      }

      const distinctTeams = new Set(
        living.map((t) => t.teamId ?? `solo_${t.id}`)
      );
      const allInSameRomance =
        living.length >= 2 &&
        living.every((a) =>
          living.every((b) => a.id === b.id || isInRomanceWith(a, b))
        );

      if (distinctTeams.size === 1 || allInSameRomance) {
        if (living.length === 2) {
          tryFinalEventMercyKill();
        }
        checkSameTeamOrEndgame(state, logs, 'The Final Battle');
        finalizePendingCriticalDeaths(
          state,
          logs,
          'The Final Battle',
          undefined,
          (allies, fallen) =>
            lootDefeatedLosers(state, allies, fallen, logs, 'The Final Battle')
        );
        if (state.gameOver) break;
        continue;
      }

      const prevLivingCount = living.length;
      const prevTeamCount = distinctTeams.size;

      if (living.length === 2) {
        const [tA, tB] = living;
        if (state.config.arenaThemeId === 'arctic_station') {
          tryFinalEventMercyKill();
          resolveArcticFinalTwo(state, tA, tB, logs, 'The Final Battle');
          break;
        }
        if (checkSameDistrictRuleForFinalTwo(state, tA, tB, logs)) {
          break;
        }
        if (isInRomanceWith(tA, tB)) {
          resolveFinalTwoTributes(state, tA, tB, logs, 'The Final Battle', false);
          break;
        }
        const logsBeforeFinalTwoCheck = logs.length;
        const agreedToStandDown = tryFinalTwoSpottedEncounter(
          state,
          tA,
          tB,
          logs,
          'The Final Battle'
        );
        if (agreedToStandDown || state.gameOver) {
          break;
        }
        if (logs.length === logsBeforeFinalTwoCheck) {
          const finalHubTop =
            (state.config.arenaThemeId ?? 'classic') === 'classic'
              ? 'the golden Cornucopia'
              : locText(state, 'cornucopia');
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text:
              battleWave === 0
                ? `Atop ${finalHubTop}, the final 2 tributes (${tA.name} and ${tB.name}) engage in the decisive battle!`
                : `Only ${tA.name} and ${tB.name} remain atop ${locText(state, 'cornucopia')}—they square off for the decisive showdown!`,
            involvedIds: [tA.id, tB.id],
          });
        }
        battleWave += 1;
        resolveChaoticFight(state, [tA, tB], [], logs, 'The Final Battle', {
          disableSpares: staleRounds >= 5,
        });
      } else {
        const finalHubTop =
          (state.config.arenaThemeId ?? 'classic') === 'classic'
            ? 'the golden Cornucopia'
            : locText(state, 'cornucopia');
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text:
            battleWave === 0
              ? `Atop ${finalHubTop}, the final ${living.length} tributes engage in the decisive battle!`
              : `With ${living.length} rivals still standing atop ${locText(state, 'cornucopia')}, the surviving tributes clash again!`,
          involvedIds: living.map((t) => t.id),
        });
        battleWave += 1;
        resolveChaoticFight(state, living, [], logs, 'The Final Battle', {
          disableSpares: staleRounds >= 5,
        });
      }

      finalizePendingCriticalDeaths(
        state,
        logs,
        'The Final Battle',
        undefined,
        (allies, fallen) =>
          lootDefeatedLosers(state, allies, fallen, logs, 'The Final Battle')
      );

      const afterLiving = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t.alive);
      const afterTeams = new Set(
        afterLiving.map((t) => t.teamId ?? `solo_${t.id}`)
      );
      if (
        afterLiving.length === prevLivingCount &&
        afterTeams.size === prevTeamCount
      ) {
        staleRounds += 1;
      } else {
        staleRounds = 0;
      }
    }

    // Hard guarantee: Star Trek Final Battle NEVER finishes while both living humans and active Borg coexist
    if (
      state.config.arenaThemeId === 'star_trek_enterprise' &&
      !state.gameOver &&
      hasActiveStarTrekBorgDrones(state)
    ) {
      let borgFinishSafety = 0;
      while (
        hasActiveStarTrekBorgDrones(state) &&
        state.tributeOrder.some((id) => state.tributes[id]?.alive) &&
        borgFinishSafety < 60
      ) {
        borgFinishSafety += 1;
        runStarTrekFinalBattleBorgCoalition(
          state,
          'The Final Battle',
          logs,
          Math.random,
          () => nextId('log'),
          (v, cause, killerId, targetLogs) =>
            killTribute(state, v, cause, 'The Final Battle', targetLogs, killerId ?? undefined),
          (v, desc) => {
            if (!v.alive) return;
            applyCriticalInjury(
              state,
              v,
              {
                id: nextId('inj'),
                kind: 'wound',
                woundType: 'plasma burn',
                bodyPart: Math.random() < 0.5 ? 'left arm' : 'right arm',
                isBlunt: false,
                isBandaged: false,
                halfDaysUnbandaged: 0,
                daysRemaining: 3,
                causedByName: desc,
              },
              logs,
              'The Final Battle',
              undefined,
              true
            );
            enforceAllCriticalInjuryIncapacitations(state, logs, 'The Final Battle', [v.id]);
          }
        );
        enforceAllCriticalInjuryIncapacitations(state, logs, 'The Final Battle');
        finalizePendingCriticalDeaths(state, logs, 'The Final Battle');
      }
    }

    tryFinalEventMercyKill();
    gameEnded = checkSameTeamOrEndgame(state, logs, 'The Final Battle');
    for (const id of state.tributeOrder) {
      const t = state.tributes[id];
      if (t && t.alive) {
        t.arenaEventsSurvivedCount = (t.arenaEventsSurvivedCount ?? 0) + 1;
        t.survivedEventOrInjuryThisPhase = true;
        if (t.arenaEventsSurvivedCount >= 3) {
          state.achievementFlags.againstTheElements = true;
        }
        if (forcedFinalEvent) {
          t.survivedGamemakerThreat = true;
        }
      }
    }
  } finally {
    state.deferImmediateMedicalTreatment = false;
    state.activeArenaEventSuicideContext = null;
    endDeferredRespectsAndFlush(state, logs);
  }

  if (state.deathsThisCycle.length > 0) {
    state.pendingPhase = { type: 'fallen', dayNumber };
  } else if (gameEnded || state.gameOver) {
    state.pendingPhase = { type: 'results' };
  } else {
    state.dayNumber = dayNumber + 1;
    state.pendingPhase = { type: 'day', dayNumber: dayNumber + 1 };
  }

  const finalDeaths = state.deathLog.slice(deathsBeforeFinal);
  state.arenaEventHistory.push({
    id: nextId('evt'),
    name: chosen.title,
    phaseLabel: `Night ${dayNumber}`,
    locationLabel: 'Entire Arena',
    isFinalEvent: true,
    deathsCount: finalDeaths.length,
    deadTributeNames: finalDeaths.map((d) => d.name),
  });

  syncStorylinesAfterPhase(state, logs, phaseLabel, {
    awardPhaseBuzz: false,
    allowBroadcasts: !state.gameOver,
  });
  ensureVictorAnnouncementLogged(state, logs);
  enforceFinalEventLocationInvariant(state);

  return {
    id: nextId('page'),
    kind: 'final_event',
    title: `Final Event — ${chosen.title}`,
    subtitle: `Night ${dayNumber} Finale at ${locText(state, 'cornucopia')}`,
    dayNumber,
    arenaThemeId: state.config.arenaThemeId ?? 'classic',
    activeWeather: {
      isFinalEvent: true,
      hazardName: chosen.title,
      hazardEventId: chosen.bannerKey,
      hazardLocations: ['forest', 'field', 'lake'],
    },
    entries: [...logs],
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
    startRosterSnapshot,
    startTeamsSnapshot,
    startRomancesSnapshot,
    startOrangeEventTributeIds: startOuterIds,
    storylinesSnapshot: buildStorylinesSnapshot(state),
    victorIds: state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined,
    kaijuMapState: buildKaijuMapStateSnapshot(state),
    kaijuLedgerSnapshot: buildKaijuLedgerSnapshot(state),
    godzillaFinalEventId: state.godzillaFinalEventId ?? null,
    biomeMapOverlay: buildBiomeMapOverlay(state),
    startBiomeMapOverlay,
  };
}

const PHASE_LOCATION_ORDER: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

/**
 * Whenever a tribute changes locations during a Day or Night phase (so their logs span
 * 2+ location sections on the same page), append clear cross-reference notes:
 * - On the leaving message in the earlier location: direct the reader to their arrival in the destination.
 * - On the arriving/first message in the destination: direct the reader to their prior events in the earlier location.
 */
function annotateCrossLocationTransitions(
  state: EngineState,
  locLogsByLoc: Record<LocationId, LogEntry[]>
): void {
  const theme = getArenaTheme(state.config.arenaThemeId);
  const labelOf = (loc: LocationId) => theme.locationLabels[loc] ?? loc;
  const parseSeq = (id: string): number => {
    const idx = id.lastIndexOf('_');
    const n = idx >= 0 ? Number(id.slice(idx + 1)) : Number(id);
    return Number.isFinite(n) ? n : 0;
  };

  const timelineByTribute = new Map<
    string,
    { loc: LocationId; entry: LogEntry; seq: number; order: number }[]
  >();
  let orderCounter = 0;
  for (const loc of PHASE_LOCATION_ORDER) {
    for (const entry of locLogsByLoc[loc]) {
      const ids = entry.involvedIds;
      if (!ids || ids.length === 0) continue;
      const seq = parseSeq(entry.id);
      const ord = orderCounter++;
      for (const tid of ids) {
        let arr = timelineByTribute.get(tid);
        if (!arr) {
          arr = [];
          timelineByTribute.set(tid, arr);
        }
        arr.push({ loc, entry, seq, order: ord });
      }
    }
  }

  // Group annotations per entry so parties moving together receive one clean note per transition
  const leaveNotes = new Map<
    LogEntry,
    Map<LocationId, { names: Set<string>; targetEntryId: string }>
  >();
  const arriveNotes = new Map<
    LogEntry,
    Map<LocationId, { names: Set<string>; targetEntryId: string }>
  >();

  for (const [tid, items] of timelineByTribute.entries()) {
    if (items.length < 2) continue;
    const distinctLocs = new Set(items.map((x) => x.loc));
    if (distinctLocs.size < 2) continue;
    const tributeName = state.tributes[tid]?.name;
    if (!tributeName) continue;

    items.sort((a, b) => a.seq - b.seq || a.order - b.order);
    for (let i = 0; i < items.length - 1; i++) {
      const prev = items[i];
      const curr = items[i + 1];
      if (prev.loc === curr.loc) continue;

      let lMap = leaveNotes.get(prev.entry);
      if (!lMap) {
        lMap = new Map();
        leaveNotes.set(prev.entry, lMap);
      }
      let lBucket = lMap.get(curr.loc);
      if (!lBucket) {
        lBucket = { names: new Set(), targetEntryId: curr.entry.id };
        lMap.set(curr.loc, lBucket);
      }
      lBucket.names.add(tributeName);

      let aMap = arriveNotes.get(curr.entry);
      if (!aMap) {
        aMap = new Map();
        arriveNotes.set(curr.entry, aMap);
      }
      let aBucket = aMap.get(prev.loc);
      if (!aBucket) {
        aBucket = { names: new Set(), targetEntryId: prev.entry.id };
        aMap.set(prev.loc, aBucket);
      }
      aBucket.names.add(tributeName);
    }
  }

  for (const [entry, toMap] of leaveNotes.entries()) {
    if (entry.text.includes('Continue ')) continue;
    const bracketedParts: string[] = [];
    const links: NonNullable<LogEntry['narrativeLinks']> = [
      ...(entry.narrativeLinks ?? []),
    ];
    for (const [toLoc, bucket] of toMap.entries()) {
      const toLabel = labelOf(toLoc);
      const who =
        bucket.names.size <= 2
          ? `${Array.from(bucket.names).join(' & ')}'s`
          : 'their';
      const noteText = `[Continue ${who} narrative in ${toLabel} (see arrival there).]`;
      bracketedParts.push(noteText);
      links.push({
        text: noteText,
        targetEntryId: bucket.targetEntryId,
        targetLoc: toLoc,
        direction: 'next',
      });
    }
    if (bracketedParts.length > 0) {
      entry.text = `${entry.text} ${bracketedParts.join(' ')}`;
      entry.narrativeLinks = links;
    }
  }

  for (const [entry, fromMap] of arriveNotes.entries()) {
    if (entry.text.includes('Arrived from ')) continue;
    const bracketedParts: string[] = [];
    const links: NonNullable<LogEntry['narrativeLinks']> = [
      ...(entry.narrativeLinks ?? []),
    ];
    for (const [fromLoc, bucket] of fromMap.entries()) {
      const fromLabel = labelOf(fromLoc);
      const who =
        bucket.names.size <= 2
          ? `${Array.from(bucket.names).join(' & ')}'s`
          : 'their';
      const noteText = `[Arrived from ${fromLabel} — see ${fromLabel} for ${who} earlier events.]`;
      bracketedParts.push(noteText);
      links.push({
        text: noteText,
        targetEntryId: bucket.targetEntryId,
        targetLoc: fromLoc,
        direction: 'prev',
      });
    }
    if (bracketedParts.length > 0) {
      entry.text = `${entry.text} ${bracketedParts.join(' ')}`;
      entry.narrativeLinks = links;
    }
  }
}

function createLocationLogBuckets(state: EngineState): Record<LocationId, LogEntry[]> {
  return {
    cornucopia: createTrackedLogs(state),
    forest: createTrackedLogs(state),
    field: createTrackedLogs(state),
    lake: createTrackedLogs(state),
  };
}

function handlePartyMovement(
  state: EngineState,
  party: TributeState[],
  arrivalLogsByLoc: Record<LocationId, LogEntry[]>,
  barrierLogsByLoc: Record<LocationId, LogEntry[]>,
  phaseLabel: string
): boolean {
  if (state.finalEventOccurred) return false;
  // In The Shifting Labyrinth, ring movement is driven strictly by Labyrinth progression — never random region hopping
  if (state.config.arenaThemeId === 'labyrinth_maze') return false;
  const living = party.filter((p) => p.alive);
  if (living.length === 0) return false;
  // Parties with a critically incapacitated dying member or locked in a tree standoff stay put
  if (
    living.some(
      (p) =>
        isCriticallyIncapacitated(state, p) ||
        Boolean(p.inTreeStandoffId) ||
        Boolean(p.watchingTreeStandoffId)
    )
  ) {
    return false;
  }

  const currentLoc = living[0].location;
  const leader = getPartyLeader(state, living);

  // In Godzilla: Tokyo Kaiju Zone, tributes sharing a district with Godzilla or an active Guest Kaiju
  // are far more likely to evacuate to another sector (scaled by courage: 78% cowardly, 62% neutral, 48% brave).
  let kaijuInSectorName: string | null = null;
  if (state.config.arenaThemeId === 'godzilla_tokyo') {
    if (state.godzillaAlive !== false && state.godzillaLocation === currentLoc) {
      kaijuInSectorName = 'Godzilla';
    } else if (state.activeGuestKaiju && state.activeGuestKaiju.location === currentLoc) {
      kaijuInSectorName = state.activeGuestKaiju.name;
    }
  }

  let leaveChance = currentLoc === 'cornucopia' ? 0.5 : 0.2;
  if (kaijuInSectorName) {
    leaveChance =
      leader.courage === 'cowardly' ? 0.78 : leader.courage === 'brave' ? 0.48 : 0.62;
  }
  if (state.config.arenaThemeId === 'halo_ring') {
    leaveChance = Math.min(0.88, leaveChance + getHaloVehicleTravelBonus(state, living));
  }

  const rivalTrack = getRivalTrackingMoveTarget(state, living);
  const normalMove = rollChance(leaveChance);
  const proactiveRivalMove =
    !normalMove && Boolean(rivalTrack && rollChance(rivalTrack.proactiveLeaveChance));
  if (!normalMove && !proactiveRivalMove) return false;

  // Check int <= 0 barrier death before moving (1% chance)
  for (const m of living) {
    if (m.int <= 0 && rollChance(0.01)) {
      recordHazardEncounter(m);
      state.achievementFlags.naturalSelection = true;
      barrierLogsByLoc[currentLoc].push({
        id: nextId('log'),
        category: 'hazard',
        text: `While trying to navigate to a new region, ${m.name} wanders blindly into the lethal arena perimeter barrier and is killed instantly.`,
        involvedIds: [m.id],
      });
      killTribute(
        state,
        m,
        'killed after walking into the arena perimeter barrier',
        phaseLabel,
        barrierLogsByLoc[currentLoc]
      );
      if (living.length > 1) {
        return false; // Team cancels changing locations
      }
      return false;
    }
  }

  const floodedShipDecks = new Set<LocationId>(
    state.config.arenaThemeId === 'sinking_ocean_liner'
      ? state.biomeSystemState?.floodedDecks ?? []
      : []
  );
  const sealedBiodomeLocs = new Set<LocationId>();
  if (state.config.arenaThemeId === 'biodome') {
    if (state.biomeSystemState?.biodomeSealedSector) {
      sealedBiodomeLocs.add(state.biomeSystemState.biodomeSealedSector);
    }
    if (state.biomeSystemState?.biodomePermanentSealedSector) {
      sealedBiodomeLocs.add(state.biomeSystemState.biodomePermanentSealedSector);
    }
  }

  const rawOuterPool: LocationId[] = ['forest', 'field', 'lake'];
  const unblockedOuterPool = rawOuterPool.filter(
    (loc) => !floodedShipDecks.has(loc) && !sealedBiodomeLocs.has(loc)
  );
  const availableOuterPool: LocationId[] =
    unblockedOuterPool.length > 0 ? unblockedOuterPool : rawOuterPool;
  const allOuterSubmerged =
    state.config.arenaThemeId === 'sinking_ocean_liner' && unblockedOuterPool.length === 0;

  const kaijuOccupied = new Set<LocationId>();
  if (state.config.arenaThemeId === 'godzilla_tokyo') {
    if (state.godzillaAlive !== false && state.godzillaLocation) {
      kaijuOccupied.add(state.godzillaLocation);
    }
    if (state.activeGuestKaiju) {
      kaijuOccupied.add(state.activeGuestKaiju.location);
    }
  }
  const pickKaijuAwareDest = (pool: LocationId[]): LocationId => {
    if (pool.length <= 1 || kaijuOccupied.size === 0) {
      return pickRandom(pool);
    }
    const weighted = pool.map((loc) => ({
      loc,
      weight: kaijuOccupied.has(loc) ? 0.16 : 1.0,
    }));
    const totalW = weighted.reduce((s, w) => s + w.weight, 0);
    let roll = Math.random() * totalW;
    for (const w of weighted) {
      roll -= w.weight;
      if (roll <= 0) return w.loc;
    }
    return weighted[weighted.length - 1].loc;
  };

  let dest: LocationId;
  let usedRivalTrack = false;

  if (
    rivalTrack &&
    !kaijuInSectorName &&
    !floodedShipDecks.has(rivalTrack.dest) &&
    !sealedBiodomeLocs.has(rivalTrack.dest) &&
    (!kaijuOccupied.has(rivalTrack.dest) || rollChance(0.18)) &&
    (proactiveRivalMove || rollChance(rivalTrack.steerChance))
  ) {
    dest = rivalTrack.dest;
    usedRivalTrack = true;
  } else if (allOuterSubmerged) {
    // Once all 3 lower decks are underwater on the sinking liner, survivors stay on/move up to the Boat Deck
    if (currentLoc === 'cornucopia') return false;
    dest = 'cornucopia';
  } else if (currentLoc === 'cornucopia') {
    dest = pickKaijuAwareDest(availableOuterPool);
  } else {
    const baseCornucopiaChance = getCornucopiaMoveChance(living.length, leader.courage);
    const cornucopiaChance = kaijuInSectorName
      ? Math.min(0.58, baseCornucopiaChance + 0.18)
      : floodedShipDecks.has(currentLoc)
      ? Math.min(0.75, baseCornucopiaChance + 0.35)
      : kaijuOccupied.has('cornucopia')
      ? baseCornucopiaChance * 0.16
      : baseCornucopiaChance;
    if (rollChance(cornucopiaChance)) {
      dest = 'cornucopia';
    } else {
      const otherOuter = availableOuterPool.filter((l) => l !== currentLoc);
      if (otherOuter.length > 0) {
        dest = pickKaijuAwareDest(otherOuter);
      } else if (state.config.arenaThemeId === 'sinking_ocean_liner') {
        dest = 'cornucopia';
      } else {
        const fallbackOuter = (['forest', 'field', 'lake'] as LocationId[]).filter(
          (l) => l !== currentLoc && !sealedBiodomeLocs.has(l)
        );
        dest = pickKaijuAwareDest(
          fallbackOuter.length > 0 ? fallbackOuter : (['cornucopia'] as LocationId[])
        );
      }
    }
  }

  // Handle quarantined captives in Arctic Outpost 31:
  // One guard group MUST stay behind with quarantined captives. If the group is large enough
  // (4+ non-quarantined members), split off smaller patrol squads to relocate to other sectors;
  // otherwise the whole group stays put until quarantine resolves.
  const quarantinedMembers = living.filter((p) => (p.arcticQuarantinedPhases ?? 0) > 0);
  if (quarantinedMembers.length > 0) {
    const ableMembers = living.filter((p) => (p.arcticQuarantinedPhases ?? 0) <= 0);
    if (ableMembers.length < 4) {
      return false;
    }
    const guardCount = ableMembers.length >= 7 ? 3 : 2;
    const sortedAble = [...ableMembers].sort((a, b) => b.int - a.int);
    const guards = sortedAble.slice(0, guardCount);
    const movers = shuffle(sortedAble.slice(guardCount));

    const otherLocsForSplit = (['cornucopia', 'forest', 'field', 'lake'] as LocationId[]).filter(
      (l) => l !== currentLoc
    );
    const destPool = otherLocsForSplit.length > 0 ? otherLocsForSplit : [dest];
    const squads: { members: TributeState[]; targetLoc: LocationId }[] = [];
    if (movers.length >= 6 && destPool.length >= 2) {
      const half = Math.ceil(movers.length / 2);
      const shuffledDests = shuffle(destPool);
      squads.push({ members: movers.slice(0, half), targetLoc: shuffledDests[0] });
      squads.push({ members: movers.slice(half), targetLoc: shuffledDests[1] });
    } else {
      squads.push({ members: movers, targetLoc: dest });
    }

    const guardNames = formatTributeNames(guards);
    const captiveNames = formatTributeNames(quarantinedMembers);
    for (const sq of squads) {
      setPartyLocation(state, sq.members, sq.targetLoc, { onlyPartyMembers: true });
      const sqNames = formatTributeNames(sq.members);
      arrivalLogsByLoc[sq.targetLoc].push({
        id: nextId('log'),
        category: 'movement',
        text: `Leaving ${guardNames} behind in ${locText(state, currentLoc)} to watch over quarantined captive ${captiveNames}, ${sqNames} ${pv(sq.members, 'splits', 'split')} off into a smaller patrol group and ${pv(sq.members, 'moves', 'move')} into ${locText(state, sq.targetLoc)}.`,
        involvedIds: [...sq.members.map((m) => m.id), ...guards.map((g) => g.id), ...quarantinedMembers.map((q) => q.id)],
      });
    }
    return true;
  }

  // In Arctic Outpost 31, large teams (6+ in one sector) regularly split into smaller 2–4 person
  // patrol squads across multiple sectors instead of roaming as one giant herd.
  if (
    state.config.arenaThemeId === 'arctic_station' &&
    living.length >= 6 &&
    !state.finalEventOccurred &&
    rollChance(0.65)
  ) {
    const shuffledMembers = shuffle([...living]);
    const stayCount = Math.max(2, Math.min(4, Math.floor(shuffledMembers.length * 0.4)));
    const stayers = shuffledMembers.slice(0, stayCount);
    const movers = shuffledMembers.slice(stayCount);
    const otherOpenLocs = (['cornucopia', 'forest', 'field', 'lake'] as LocationId[]).filter(
      (l) => l !== currentLoc
    );
    const squads: { members: TributeState[]; targetLoc: LocationId }[] = [];
    if (movers.length >= 6 && otherOpenLocs.length >= 2) {
      const half = Math.ceil(movers.length / 2);
      const shuffledDests = shuffle(otherOpenLocs);
      squads.push({ members: movers.slice(0, half), targetLoc: shuffledDests[0] });
      squads.push({ members: movers.slice(half), targetLoc: shuffledDests[1] });
    } else {
      squads.push({ members: movers, targetLoc: dest });
    }
    const stayNames = formatTributeNames(stayers);
    for (const sq of squads) {
      setPartyLocation(state, sq.members, sq.targetLoc, { onlyPartyMembers: true });
      const sqNames = formatTributeNames(sq.members);
      arrivalLogsByLoc[sq.targetLoc].push({
        id: nextId('log'),
        category: 'movement',
        text: `Splitting into smaller Outpost 31 patrol groups while ${stayNames} ${pv(stayers, 'holds', 'hold')} ${locText(state, currentLoc)}, ${sqNames} ${pv(sq.members, 'moves', 'move')} into ${locText(state, sq.targetLoc)}.`,
        involvedIds: [...sq.members.map((m) => m.id), ...stayers.map((s) => s.id)],
      });
    }
    return true;
  }

  setPartyLocation(state, living, dest);
  const destLogs = arrivalLogsByLoc[dest];
  if (usedRivalTrack && rivalTrack) {
    recordRivalTrackingMove(state, rivalTrack, living, destLogs, currentLoc, phaseLabel);
  } else if (kaijuInSectorName) {
    const mNames = formatTributeNames(living);
    destLogs.push({
      id: nextId('log'),
      category: 'movement',
      text: pickRandom([
        `Fleeing ${kaijuInSectorName}’s shadow in ${locText(state, currentLoc)}, ${mNames} ${pv(living, 'evacuates', 'evacuate')} into ${locText(state, dest)}!`,
        `With ${kaijuInSectorName} tearing through ${locText(state, currentLoc)}, ${mNames} ${pv(living, 'scrambles', 'scramble')} clear into ${locText(state, dest)}.`,
        `Refusing to stay underfoot as ${kaijuInSectorName} prowls ${locText(state, currentLoc)}, ${mNames} ${pv(living, 'bolts', 'bolt')} into ${locText(state, dest)}!`,
      ]),
      involvedIds: living.map((m) => m.id),
    });
  } else {
    const mNames = formatTributeNames(living);
    const mPoss = living.length === 1 ? getPronouns(living[0]).poss : 'their';
    destLogs.push({
      id: nextId('log'),
      category: 'movement',
      text: pickRandom([
        `${mNames} ${pv(living, 'arrives', 'arrive')} at ${locText(state, dest)} from ${locText(state, currentLoc)}.`,
        `${mNames} ${pv(living, 'makes', 'make')} ${mPoss} way into ${locText(state, dest)} from ${locText(state, currentLoc)}.`,
        `Leaving ${locText(state, currentLoc)} behind, ${mNames} ${pv(living, 'reaches', 'reach')} ${locText(state, dest)}.`,
        `${mNames} ${pv(living, 'travels', 'travel')} from ${locText(state, currentLoc)} and ${pv(living, 'enters', 'enter')} ${locText(state, dest)}.`,
        `Moving out of ${locText(state, currentLoc)}, ${mNames} ${pv(living, 'crosses', 'cross')} into ${locText(state, dest)}.`,
      ]),
      involvedIds: living.map((m) => m.id),
    });
  }

  if (dest === 'cornucopia') {
    const ordered = [
      leader,
      ...shuffle(living.filter((m) => m.id !== leader.id)),
    ];
    for (const m of ordered) {
      m.treatedWater = 2;
      m.untreatedWater = 0;
      if (!state.config.noWeaponsOrArmor) {
        const wRes = chooseBestWeaponFromPool(m, state.cornucopiaWeapons, true);
        if (wRes.chosenId !== m.weaponId) {
          m.weaponId = wRes.chosenId;
          m.weaponPoisoned = false;
          state.cornucopiaWeapons = wRes.remainingPool;
          destLogs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${m.name} picks up ${formatWeaponWithArticle(m.weaponId)} left at ${locText(state, 'cornucopia')}.`,
            involvedIds: [m.id],
          });
        }
        const aRes = chooseBestArmorFromPool(m, state.cornucopiaArmors);
        if (aRes.chosenId !== m.armorId) {
          m.armorId = aRes.chosenId;
          state.cornucopiaArmors = aRes.remainingPool;
          destLogs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${m.name} equips ${ARMORS[m.armorId].name.toLowerCase()} found at ${locText(state, 'cornucopia')}.`,
            involvedIds: [m.id],
          });
        }
      }
      if (state.config.arenaThemeId === 'halo_ring') {
        tryClaimCornucopiaHaloVehicle(
          state,
          ordered,
          destLogs,
          () => nextId('log'),
          'from the Cornucopia staging pad'
        );
      }
    }
    destLogs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(ordered)} ${pv(ordered, 'refills', 'refill')} ${ordered.length === 1 ? `${getPronouns(ordered[0]).poss} water tumbler` : 'their water tumblers'} from the ${hubShortName(state)} supply barrels.`,
      involvedIds: ordered.map((m) => m.id),
      isRoutineSustenance: true,
    });
  }

  return true;
}

function handleDayCrafting(
  state: EngineState,
  party: TributeState[],
  logs: LogEntry[]
): Set<string> {
  const craftedIds = new Set<string>();
  const bareKnuckle = Boolean(state.config.noWeaponsOrArmor);
  for (const t of party) {
    if (!t.alive || isCriticallyIncapacitated(state, t)) continue;
    const curTier = WEAPONS[t.weaponId]?.tier ?? 0;

    // Halo: Installation 04 — replace primitive rocks/bows/spears/slingshots with authentic UNSC/Covenant field salvage!
    if (state.config.arenaThemeId === 'halo_ring') {
      sanitizeHaloDualWield(t);
      if (bareKnuckle) continue;
      const famineActive = hasHaloSkull(state, 'famine');
      // Tuned-down field salvage since every tribute starts with a Combat Knife + UNSC Uniform
      if (
        (t.weaponId === 'fists' || t.weaponId === 'halo_combat_knife' || curTier <= 3) &&
        rollChance(famineActive ? 0.18 : 0.36)
      ) {
        const salvagedWep = rollHaloWeaponId();
        const eq = equipOptimalHaloWeapons(t, [salvagedWep]);
        if (eq.changed) {
          t.craftedWeaponToday = true;
          craftedIds.add(t.id);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${t.name} salvages a working ${eq.equippedLabel} from a scattered UNSC supply locker.`,
            involvedIds: [t.id],
          });
          continue;
        }
      }
      // Armed tributes without armor or equipment can salvage Marine/ODST/Spartan armor, grenades, or Equipment!
      if (t.armorId === 'none' && rollChance(famineActive ? 0.22 : 0.42)) {
        const armId = rollHaloArmorId();
        const armMeta = HALO_ARMOR_META[armId];
        if (armMeta) {
          t.armorId = armId;
          if (armMeta.grantsEnergyShield) ensureHaloTributeState(t).energyShieldUp = true;
          craftedIds.add(t.id);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${t.name} strips intact ${armMeta.name} from a downed Marine drop rack and straps it on.`,
            involvedIds: [t.id],
          });
          continue;
        }
      }
      if ((t.biomeState?.haloEquipment?.length ?? 0) === 0 && rollChance(0.28)) {
        const eqId = rollHaloEquipmentId();
        if (addHaloEquipment(t, eqId)) {
          craftedIds.add(t.id);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${t.name} pries a deployable ${HALO_EQUIPMENT[eqId].name} out of a Forerunner alcove.`,
            involvedIds: [t.id],
          });
          continue;
        }
      }
      if ((t.biomeState?.haloGrenades?.length ?? 0) < 2 && rollChance(hasHaloSkull(state, 'catch') ? 0.55 : 0.28)) {
        const gId = rollHaloGrenadeId();
        if (addHaloGrenade(t, gId)) {
          craftedIds.add(t.id);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${t.name} recovers a live ${HALO_GRENADES[gId].name} from a shattered munitions crate.`,
            involvedIds: [t.id],
          });
          continue;
        }
      }
      continue;
    }

    // Mortal Kombat: Outworld: scavenge Outworld weapons & armor racks instead of primitive rocks & generic crafted spears/bows!
    if (state.config.arenaThemeId === 'mortal_kombat_outworld') {
      if (!bareKnuckle && curTier <= 1) {
        const prefersStr =
          t.combatStatPreference === 'strength' ||
          (t.combatStatPreference === 'either' && t.str >= t.dex);
        let pickedWep: string | null = null;
        let flavor = '';
        if (prefersStr && t.int >= 3 && rollChance(0.55)) {
          pickedWep = pickRandom(['mk_sun_macuahuitl', 'mk_spirit_tomahawk', 'mk_kori_frostblade']);
          flavor =
            pickedWep === 'mk_sun_macuahuitl'
              ? `wrenches an Osh-Tekk Sun Macuahuitl from a fallen Outworld honor-guard`
              : pickedWep === 'mk_kori_frostblade'
              ? `draws a gleaming Lin Kuei Kori Frostblade from a frost-crusted weapon rack`
              : `claims a glowing Matoka Spirit Tomahawk from an Earthrealm supply crate`;
        } else if (!prefersStr && t.int >= 4 && rollChance(0.55)) {
          pickedWep = pickRandom(['mk_sento_katana', 'mk_hook_swords', 'mk_razor_hat']);
          flavor =
            pickedWep === 'mk_sento_katana'
              ? `unsheathes Kenshi's Ancestral Sento Katana from an ancient Outworld shrine`
              : pickedWep === 'mk_hook_swords'
              ? `straps on a twin pair of Black Dragon Hook Swords from a mercenary cache`
              : `snatches a steel-rimmed Shaolin Razor-Brim Hat from a White Lotus weapon stand`;
        } else if (t.weaponId === 'fists' && t.int >= 2 && rollChance(0.65)) {
          pickedWep = pickRandom(['mk_tarkatan_sai', 'mk_spirit_tomahawk', 'mk_hook_swords']);
          flavor =
            pickedWep === 'mk_tarkatan_sai'
              ? `retrieves twin Mileena Tarkatan Sai from a bloodstained Koliseum pillar`
              : pickedWep === 'mk_hook_swords'
              ? `salvages jagged Black Dragon Hook Swords from an overturned war-cart`
              : `picks up a crackling Matoka Spirit Tomahawk near a burnt-out shrine`;
        } else if (t.weaponId === 'fists' && t.int >= 1 && rollChance(0.72)) {
          pickedWep = prefersStr ? 'mk_edenian_bo' : 'mk_cyber_knife';
          flavor =
            pickedWep === 'mk_edenian_bo'
              ? `claims an emerald-tipped Edenian Bo Staff from a broken guard rack`
              : `pockets a serrated Black Dragon Cyber-Knife from a smuggler's pack`;
        }
        if (pickedWep && WEAPONS[pickedWep]) {
          t.weaponId = pickedWep;
          t.weaponPoisoned = false;
          t.craftedWeaponToday = true;
          craftedIds.add(t.id);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${t.name} ${flavor}.`,
            involvedIds: [t.id],
          });
          continue;
        }
      }
      if (!bareKnuckle && t.armorId === 'none' && t.int >= 2 && rollChance(0.28)) {
        const armId = t.int >= 3 ? 'mk_shinobi_garb' : 'mk_earthrealm_vest';
        if (ARMORS[armId]) {
          t.armorId = armId;
          craftedIds.add(t.id);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${t.name} scavenges ${ARMORS[armId].name} from a Koliseum armory alcove and straps it on.`,
            involvedIds: [t.id],
          });
          continue;
        }
      }
      continue;
    }

    // Star Trek (U.S.S. Enterprise): salvage Starfleet armory gear instead of primitive rocks & wooden spears/bows!
    if (state.config.arenaThemeId === 'star_trek_enterprise') {
      if (!bareKnuckle && curTier <= 2 && rollChance(t.weaponId === 'fists' ? 0.72 : 0.32)) {
        const prefersStr =
          t.combatStatPreference === 'strength' ||
          (t.combatStatPreference === 'either' && t.str > t.dex);
        const stPool = prefersStr
          ? t.int >= 3
            ? ['st_batleth', 'st_lirpa', 'st_kartakin']
            : ['st_lirpa', 'st_mekleth']
          : t.int >= 3
          ? ['st_phaser_rifle', 'st_hand_phaser', 'st_klingon_disruptor', 'st_ahnwoon']
          : ['st_hand_phaser', 'st_mekleth', 'st_ahnwoon'];
        const pickedWep = pickRandom(stPool);
        if (WEAPONS[pickedWep] && (WEAPONS[pickedWep].tier > curTier || t.weaponId === 'fists')) {
          t.weaponId = pickedWep;
          t.weaponPoisoned = false;
          t.craftedWeaponToday = true;
          craftedIds.add(t.id);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${t.name} unlocks a Starfleet security locker and arms ${getPronouns(t).refl} with ${formatWeaponWithArticle(pickedWep)}.`,
            involvedIds: [t.id],
          });
          continue;
        }
      }
      if (!bareKnuckle && t.armorId === 'none' && t.int >= 2 && rollChance(0.28)) {
        t.armorId = 'st_starfleet_vest';
        craftedIds.add(t.id);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${t.name} pulls a Starfleet Tactical Field Suit from an emergency deck locker and straps it on.`,
          involvedIds: [t.id],
        });
        continue;
      }
      continue;
    }

    // Shrek's Swamp & Far Far Away: forage fairytale arms & tunics instead of primitive rocks & generic crafted spears/bows!
    if (state.config.arenaThemeId === 'shreks_swamp') {
      if (!bareKnuckle && curTier <= 1) {
        const prefersStr =
          t.combatStatPreference === 'strength' ||
          (t.combatStatPreference === 'either' && t.str >= t.dex);
        let pickedWep: string | null = null;
        let flavor = '';
        if (prefersStr && t.int >= 3 && rollChance(0.55)) {
          pickedWep = pickRandom(['shrek_ogre_club', 'shrek_muffin_pin']);
          flavor =
            pickedWep === 'shrek_ogre_club'
              ? `hefts a massive Swamp-Oak Ogre Club from fallen bog timber`
              : `salvages a Muffin Man's Blazing Rolling Pin from a wrecked Drury Lane bakery cart`;
        } else if (!prefersStr && t.int >= 4 && rollChance(0.55)) {
          pickedWep = pickRandom(['shrek_merry_longbow', 'shrek_fiona_fan']);
          flavor =
            pickedWep === 'shrek_merry_longbow'
              ? `strings a stolen Robin Hood's Merry Men Longbow from an abandoned Sherwood outlaw camp`
              : `recovers Fiona's Martial-Arts War Fan from an overturned fairytale carriage`;
        } else if (t.weaponId === 'fists' && t.int >= 2 && !prefersStr && rollChance(0.65)) {
          pickedWep = pickRandom(['shrek_rumpel_quill', 'shrek_fiona_fan']);
          flavor =
            pickedWep === 'shrek_rumpel_quill'
              ? `pockets a razor-sharp Rumpelstiltskin's Goose-Quill Dagger from a discarded scroll case`
              : `claims Fiona's Martial-Arts War Fan from a mossy fairytale trunk`;
        } else if (t.weaponId === 'fists' && t.int >= 1 && rollChance(0.70)) {
          pickedWep = 'shrek_swamp_pitchfork';
          flavor = `yanks an iron-tined Mob Villager Swamp Pitchfork out of a mud-caked haystack`;
        }
        if (pickedWep && WEAPONS[pickedWep]) {
          t.weaponId = pickedWep;
          t.weaponPoisoned = false;
          t.craftedWeaponToday = true;
          craftedIds.add(t.id);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${t.name} ${flavor}.`,
            involvedIds: [t.id],
          });
          continue;
        }
      }
      if (!bareKnuckle && t.armorId === 'none' && t.int >= 2 && rollChance(0.24)) {
        const armId = t.int >= 3 ? 'shrek_merry_jerkin' : 'shrek_ogre_tunic';
        if (ARMORS[armId]) {
          t.armorId = armId;
          craftedIds.add(t.id);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${t.name} scavenges ${ARMORS[armId].name.toLowerCase()} from a fairytale refugee pack and straps it on.`,
            involvedIds: [t.id],
          });
          continue;
        }
      }
      continue;
    }

    // Int >= 1 improvised Tier-1/2 salvage if strength-preferred (or either) and fists
    if (
      !bareKnuckle &&
      t.int >= 1 &&
      t.weaponId === 'fists' &&
      (t.combatStatPreference === 'strength' ||
        (t.combatStatPreference === 'either' && t.str >= t.dex && t.int < 2))
    ) {
      const isBio = state.config.arenaThemeId === 'biodome';
      const isShip = state.config.arenaThemeId === 'sinking_ocean_liner';
      t.weaponId = isBio ? 'titanium_dive_knife' : isShip ? 'ship_pipe_wrench' : 'rock';
      t.weaponPoisoned = false;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: isBio
          ? `${t.name} pries a serrated Titanium Dive Knife from an emergency bulkhead toolkit.`
          : isShip
          ? `${t.name} wrenches loose a Heavy Brass Pipe Wrench from a ruptured steam line.`
          : `${t.name} picks up heavy stones to use as makeshift weapons.`,
        involvedIds: [t.id],
      });
      continue;
    }

    // Crafted bow (Int >= 4, dex-preferred or either, tier <= 1)
    if (
      !bareKnuckle &&
      t.int >= 4 &&
      curTier <= 1 &&
      (t.combatStatPreference === 'dex' || t.combatStatPreference === 'either')
    ) {
      const isFo = state.config.arenaThemeId === 'fallout_wasteland';
      const isHy = state.config.arenaThemeId === 'zelda_hyrule';
      const isBio = state.config.arenaThemeId === 'biodome';
      const isShip = state.config.arenaThemeId === 'sinking_ocean_liner';
      t.weaponId = isFo
        ? 'fo_pipe_rifle'
        : isHy
        ? 'zelda_korok_bow'
        : isBio
        ? 'pressurized_harpoon'
        : isShip
        ? 'ship_flare_gun'
        : 'crafted_bow';
      t.weaponPoisoned = false;
      t.craftedWeaponToday = true;
      craftedIds.add(t.id);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: isFo
          ? `${t.name} spends the day welding scavenged vault scrap into an Improvised Wasteland Pipe Rifle.`
          : isHy
          ? `${t.name} spends the day bending Deku wood and forest sinew into a Korok Leaf-Fletched Bow.`
          : isBio
          ? `${t.name} rigs pressurized air-line tubing and steel conduit into a working Pressurized Harpoon Rifle.`
          : isShip
          ? `${t.name} salvages a Bridge Brass Flare Pistol and fresh magnesium shells from a shattered officer’s locker.`
          : `${t.name} spends the day carefully fashioning a crafted bow and arrows.`,
        involvedIds: [t.id],
      });
      continue;
    }

    // Crafted spear (Int >= 3, str-preferred or either, tier <= 1)
    if (
      !bareKnuckle &&
      t.int >= 3 &&
      curTier <= 1 &&
      (t.combatStatPreference === 'strength' || t.combatStatPreference === 'either')
    ) {
      const isFo = state.config.arenaThemeId === 'fallout_wasteland';
      const isHy = state.config.arenaThemeId === 'zelda_hyrule';
      const isBio = state.config.arenaThemeId === 'biodome';
      const isShip = state.config.arenaThemeId === 'sinking_ocean_liner';
      t.weaponId = isFo
        ? 'fo_pipe_rifle'
        : isHy
        ? 'zelda_deku_spear'
        : isBio
        ? 'taser_trident'
        : isShip
        ? 'ship_coal_shovel'
        : 'crafted_spear';
      t.weaponPoisoned = false;
      t.craftedWeaponToday = true;
      craftedIds.add(t.id);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: isFo
          ? `${t.name} spends the day hammering salvaged plumbing steel into an Improvised Wasteland Pipe Rifle.`
          : isHy
          ? `${t.name} spends the day fusing monster fangs onto a stout bough to craft a Sharpened Deku Branch Spear.`
          : isBio
          ? `${t.name} wires a stripped copper conduit onto a steel dive-pole, rigging a live Taser-Coiled Trident.`
          : isShip
          ? `${t.name} pulls a heavy Boiler-Room Coal Shovel from a listing coal chute to wield in close quarters.`
          : `${t.name} spends the day sharpening and binding a crafted spear.`,
        involvedIds: [t.id],
      });
      continue;
    }

    // Crafted Blowdart Gun (Int >= 2, dex-preferred or either, has nightlock berries, upgrading from slingshot or crafting from fists)
    if (
      !bareKnuckle &&
      t.int >= 2 &&
      t.nightlockBerries > 0 &&
      (t.weaponId === 'crafted_slingshot' || t.weaponId === 'fists') &&
      (t.combatStatPreference === 'dex' || t.combatStatPreference === 'either')
    ) {
      const upgradedFromSlingshot = t.weaponId === 'crafted_slingshot';
      t.weaponId = 'crafted_blowdart';
      t.weaponPoisoned = false;
      t.nightlockBerries = Math.max(0, t.nightlockBerries - 1);
      t.craftedWeaponToday = true;
      craftedIds.add(t.id);
      const poisonTheme = getArenaTheme(state.config.arenaThemeId).hazards;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: upgradedFromSlingshot
          ? `${t.name} sets aside ${getPronouns(t).poss} slingshot and spends the day fashioning a blowdart gun tipped with crushed ${poisonTheme.poisonBerriesName}.`
          : `${t.name} spends the day hollowing reeds and fletching darts dipped in ${poisonTheme.poisonShortName} toxin to craft a blowdart gun.`,
        involvedIds: [t.id],
      });
      continue;
    }

    // Crafted slingshot (Int >= 2, dex-preferred or either, fists)
    if (
      !bareKnuckle &&
      t.int >= 2 &&
      t.weaponId === 'fists' &&
      (t.combatStatPreference === 'dex' || t.combatStatPreference === 'either')
    ) {
      const isFo = state.config.arenaThemeId === 'fallout_wasteland';
      const isHy = state.config.arenaThemeId === 'zelda_hyrule';
      const isBio = state.config.arenaThemeId === 'biodome';
      const isShip = state.config.arenaThemeId === 'sinking_ocean_liner';
      t.weaponId = isFo
        ? 'fo_pipe_pistol'
        : isHy
        ? 'zelda_korok_bow'
        : isBio
        ? 'arc_baton'
        : isShip
        ? 'ship_pipe_wrench'
        : 'crafted_slingshot';
      t.weaponPoisoned = false;
      t.craftedWeaponToday = true;
      craftedIds.add(t.id);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: isFo
          ? `${t.name} spends the day rigging salvaged springs and scrap iron into a Scavenged Scrap Pipe Pistol.`
          : isHy
          ? `${t.name} lashes supple forest boughs into a quick Korok Leaf-Fletched Bow.`
          : isBio
          ? `${t.name} salvages a crackling High-Voltage Arc Baton from a flooded maintenance locker.`
          : isShip
          ? `${t.name} grabs a Heavy Brass Pipe Wrench from a shattered steam-valve housing.`
          : `${t.name} spends the day constructing a crafted slingshot.`,
        involvedIds: [t.id],
      });
      continue;
    }

    // Biome-specific crafting & salvage (non-classic biomes, gated by biomeTwistIntensity)
    const twistIntensity = state.config.biomeTwistIntensity ?? 'standard';
    const twistMult = twistIntensity === 'off' ? 0 : twistIntensity === 'intense' ? 1.5 : 1;
    const biomeId = state.config.arenaThemeId ?? 'classic';
    if (twistMult > 0 && t.int >= 2) {
      const curArmorTier = ARMORS[t.armorId]?.tier ?? 0;
      if (!bareKnuckle && biomeId === 'ruins' && curArmorTier < 3 && rollChance(0.28 * twistMult)) {
        const nextArmor = getBiomeArmorIdForTier(curArmorTier + 1, 'ruins');
        if (nextArmor && nextArmor !== t.armorId) {
          t.armorId = nextArmor;
          craftedIds.add(t.id);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${t.name} salvages sheet metal and reinforced strapping from the urban rubble, upgrading ${getPronouns(t).poss} protection to ${ARMORS[nextArmor].name.toLowerCase()}.`,
            involvedIds: [t.id],
          });
          continue;
        }
      } else if (
        biomeId === 'jungle' &&
        canCoatWeaponWithPoison(t.weaponId) &&
        !t.weaponPoisoned &&
        rollChance(0.24 * twistMult)
      ) {
        t.weaponPoisoned = true;
        craftedIds.add(t.id);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${t.name} carefully harvests dart-frog venom from the undergrowth and coats ${getPronouns(t).poss} ${WEAPONS[t.weaponId].name.toLowerCase()}!`,
          involvedIds: [t.id],
        });
        continue;
      } else if (biomeId === 'desert' && !t.hasWaterCatchTarp && rollChance(0.18 * twistMult)) {
        t.hasWaterCatchTarp = true;
        craftedIds.add(t.id);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${t.name} rigs a solar condensation tarp to capture morning desert dew (+0.5 gal clean water on dry days).`,
          involvedIds: [t.id],
        });
      } else if (
        biomeId === 'volcano' &&
        !t.hasObsidianHoning &&
        t.weaponId !== 'fists' &&
        WEAPONS[t.weaponId]?.style === 'melee' &&
        rollChance(0.24 * twistMult)
      ) {
        t.hasObsidianHoning = true;
        craftedIds.add(t.id);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${t.name} flakes razor-sharp volcanic glass from the basalt ridge and hones ${getPronouns(t).poss} ${WEAPONS[t.weaponId].name.toLowerCase()} with an obsidian edge (+1 melee combat score)!`,
          involvedIds: [t.id],
        });
      } else if (
        biomeId === 'archipelago' &&
        !t.hasTreeTapSpile &&
        rollChance(0.22 * twistMult)
      ) {
        t.hasTreeTapSpile = true;
        craftedIds.add(t.id);
        addWaterToTribute(t, 0.5, true);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${t.name} carves a wooden tree-tap spile to draw fresh drinking water straight from the mangrove and palm trunks (+0.5 gal clean water daily).`,
          involvedIds: [t.id],
        });
      } else if (biomeId === 'bayou' && !t.hasCypressPoultice && rollChance(0.22 * twistMult)) {
        t.hasCypressPoultice = true;
        t.medicinalHerbs += 1;
        craftedIds.add(t.id);
        logs.push({
          id: nextId('log'),
          category: 'medical',
          text: `${t.name} brews a potent cypress-bark poultice from the bog roots, warding off swamp infections and yielding medicinal dressing.`,
          involvedIds: [t.id],
        });
      } else if (biomeId === 'cavern' && !t.hasGlowLantern && rollChance(0.22 * twistMult)) {
        t.hasGlowLantern = true;
        craftedIds.add(t.id);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${t.name} packs luminous cavern fungi and quartz shards into a glowing subterranean lantern to pierce the pitch-black tunnels.`,
          involvedIds: [t.id],
        });
      } else if (biomeId === 'alpine' && !t.hasClimbingCrampons && rollChance(0.22 * twistMult)) {
        t.hasClimbingCrampons = true;
        craftedIds.add(t.id);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${t.name} lashes jagged iron spikes beneath ${getPronouns(t).poss} boots, crafting alpine climbing crampons for treacherous ridges.`,
          involvedIds: [t.id],
        });
      } else if (
        biomeId === 'biodome' &&
        !t.hasShockCoil &&
        t.weaponId !== 'fists' &&
        rollChance(0.24 * twistMult)
      ) {
        t.hasShockCoil = true;
        craftedIds.add(t.id);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${t.name} salvages a live capacitor from a cracked dome conduit and rigs a voltage shock-coil onto ${getPronouns(t).poss} ${WEAPONS[t.weaponId].name.toLowerCase()} (+1 combat vs armored foes)!`,
          involvedIds: [t.id],
        });
      } else if (biomeId === 'moor' && !t.hasWardingCharm && rollChance(0.22 * twistMult)) {
        t.hasWardingCharm = true;
        craftedIds.add(t.id);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${t.name} salvages lantern oil and cold barrow iron to fashion a warding charm, steadying ${getPronouns(t).poss} nerves against the moor's nocturnal dread.`,
          involvedIds: [t.id],
        });
      } else if (biomeId === 'savanna' && !t.hasAcaciaCloak && rollChance(0.22 * twistMult)) {
        t.hasAcaciaCloak = true;
        craftedIds.add(t.id);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${t.name} weaves dried golden tallgrass and acacia bark into a sun-shielded camo cloak for stalking across the savanna.`,
          involvedIds: [t.id],
        });
      } else {
        const activeThemeDef = getArenaTheme(biomeId);
        const craft = activeThemeDef.uniqueMechanics?.craftable;
        const craftChance = biomeId === 'jurassic_caldera' ? 0.44 : 0.24;
        if (
          craft &&
          !t.hasBiomeCraftedItem &&
          (!bareKnuckle || craft.bonusType !== 'combat_edge') &&
          rollChance(craftChance * twistMult)
        ) {
          t.hasBiomeCraftedItem = true;
          t.biomeCraftedItemName = craft.itemName;
          t.biomeCraftedPerk = craft.bonusType;
          if (craft.bonusType === 'antidote_kit') {
            t.medicinalHerbs += 1;
            t.hasCypressPoultice = true;
          } else if (craft.bonusType === 'weather_shield') {
            addWaterToTribute(t, 0.5, true);
          } else if (craft.bonusType === 'stealth_cloak') {
            t.hasAcaciaCloak = true;
          } else if (craft.bonusType === 'hazard_ward') {
            t.hasWardingCharm = true;
          }
          craftedIds.add(t.id);
          logs.push({
            id: nextId('log'),
            category: craft.bonusType === 'antidote_kit' ? 'medical' : 'supply',
            text: craft.craftLog(t.name, getPronouns(t).poss),
            involvedIds: [t.id],
          });
        }
      }
    }
  }
  return craftedIds;
}

function tryCoatPartyWeaponsWithPoison(
  state: EngineState,
  party: TributeState[],
  logs: LogEntry[]
): void {
  const living = party.filter((m) => m.alive && !isCriticallyIncapacitated(state, m));
  if (living.length === 0) return;

  // Requires at least one living member with INT >= 3
  const smartMembers = living.filter((m) => m.int >= 3);
  if (smartMembers.length === 0) return;

  const berryCarrier = living.find((m) => m.nightlockBerries > 0);
  if (!berryCarrier) return;

  const eligibleMembers = living.filter(
    (m) => canCoatWeaponWithPoison(m.weaponId) && !m.weaponPoisoned
  );
  if (eligibleMembers.length === 0) return;

  berryCarrier.nightlockBerries -= 1;
  for (const m of eligibleMembers) {
    m.weaponPoisoned = true;
  }

  const mastermind = [...smartMembers].sort((a, b) => b.int - a.int)[0];
  const mp = getPronouns(mastermind);
  const mastermindIncluded = eligibleMembers.some((m) => m.id === mastermind.id);
  const othersEligible = eligibleMembers.filter((m) => m.id !== mastermind.id);
  const coatedSummary =
    eligibleMembers.length === 1 && mastermindIncluded
      ? `${mp.poss} ${(WEAPONS[mastermind.weaponId]?.name ?? 'weapon').toLowerCase()}`
      : eligibleMembers.length === 1
      ? `${eligibleMembers[0].name}'s ${(WEAPONS[eligibleMembers[0].weaponId]?.name ?? 'weapon').toLowerCase()}`
      : mastermindIncluded
      ? othersEligible.length === 1
        ? `${mp.poss} own and ${othersEligible[0].name}'s weapons`
        : othersEligible.length === living.length - 1
        ? `${mp.poss} own and ${mp.poss} teammates' weapons`
        : `${mp.poss} own weapon along with those of ${formatTributeNames(othersEligible)}`
      : `${formatTributeNames(eligibleMembers)}'s weapons`;

  const poisonTheme = getArenaTheme(state.config.arenaThemeId).hazards;
  logs.push({
    id: nextId('log'),
    category: 'supply',
    text: pickRandom([
      `${mastermind.name} crushes ${poisonTheme.poisonBerriesName} into a deadly paste and coats ${coatedSummary} with poison.`,
      `Using ${getPronouns(mastermind).poss} sharp wits, ${mastermind.name} extracts toxin from ${poisonTheme.poisonBerriesName} to poison ${coatedSummary}.`,
      `${mastermind.name} carefully smears ${poisonTheme.poisonShortName} venom along ${coatedSummary}.`,
    ]),
    involvedIds: Array.from(
      new Set([mastermind.id, berryCarrier.id, ...eligibleMembers.map((m) => m.id)])
    ),
  });
}

function filterPartiesForPhase(
  parties: TributeState[][],
  excludedIds: Set<string>
): TributeState[][] {
  if (excludedIds.size === 0) return parties;
  return parties
    .map((p) => p.filter((m) => m.alive && !excludedIds.has(m.id)))
    .filter((p) => p.length > 0);
}

/**
 * Builds all targetable parties in a location for an acting party's encounter roll:
 * - Active teams/solos exclude any temporarily wandered-off members still belonging to their origin team.
 * - Each temporarily wandered-off tribute becomes their own solo encounter target `[w]`, so another
 *   tribute or team rolling them encounters ONLY the solo wandering tribute and not their team.
 * - Any party overlapping `actingParty` or sharing a `teamId` with `actingParty` is excluded so a team
 *   never encounters its own wandered-off member as a hostile party.
 */
function buildOtherTargetablePartiesInLoc(
  state: EngineState,
  loc: LocationId,
  actingParty: TributeState[],
  wanderedOriginTeamById: Map<string, string | null>
): TributeState[][] {
  const actingIds = new Set(actingParty.map((m) => m.id));
  const actingTeamIds = new Set(
    actingParty.map((m) => m.teamId).filter((id): id is string => Boolean(id))
  );

  const isStillWandered = (m: TributeState): boolean =>
    wanderedOriginTeamById.has(m.id) &&
    m.teamId === wanderedOriginTeamById.get(m.id);

  const result: TributeState[][] = [];
  const actingAnchor = actingParty[0];
  for (const p of getActiveParties(state)) {
    const aliveInLoc = p.filter(
      (m) =>
        m.alive &&
        m.location === loc &&
        !m.inTreeStandoffId &&
        (!actingAnchor || sameLabyrinthRing(state, actingAnchor, m))
    );
    if (aliveInLoc.length === 0) continue;

    const staying: TributeState[] = [];
    const wandered: TributeState[] = [];
    for (const m of aliveInLoc) {
      if (isStillWandered(m)) {
        wandered.push(m);
      } else {
        staying.push(m);
      }
    }

    if (
      staying.length > 0 &&
      !staying.some(
        (m) => actingIds.has(m.id) || (m.teamId !== null && actingTeamIds.has(m.teamId))
      )
    ) {
      const hasSubgroups = staying.some((m) => Boolean(m.currentSubgroupId));
      if (hasSubgroups) {
        const bySub = new Map<string, TributeState[]>();
        for (const m of staying) {
          const key = m.currentSubgroupId ?? '__main__';
          if (!bySub.has(key)) bySub.set(key, []);
          bySub.get(key)!.push(m);
        }
        for (const grp of bySub.values()) {
          if (grp.length > 0) result.push(grp);
        }
      } else {
        result.push(staying);
      }
    }

    for (const w of wandered) {
      if (
        !actingIds.has(w.id) &&
        !(w.teamId !== null && actingTeamIds.has(w.teamId))
      ) {
        result.push([w]);
      }
    }
  }
  return result;
}

function resetPhaseTransientFlags(state: EngineState): void {
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t) continue;
    t.leftCornucopiaThisPhase = false;
    t.craftedWeaponToday = false;
    t.mutteredThisPhase = false;
    t.wanderedOffThisPhase = false;
    t.separatedFromTeam = false;
    t.currentSubgroupId = undefined;
    t.temporaryLeaderId = undefined;
    t.teleportedAwayThisAction = false;
  }
}

function getMinCampGuardsForTeamSize(teamSize: number): number {
  if (teamSize >= 48) return 6;
  if (teamSize >= 35) return 5;
  if (teamSize >= 24) return 4;
  if (teamSize >= 16) return 3;
  if (teamSize >= 10) return 2;
  if (teamSize >= 4) return 1;
  return 0;
}

interface DayPartySplitResult {
  teamId: string | null;
  campMembers: TributeState[];
  huntingGroups: TributeState[][];
}

function splitPartyIntoCampAndHuntingGroups(
  state: EngineState,
  party: TributeState[],
  locLogs: LogEntry[],
  options?: {
    existingCampIds?: Set<string>;
    mergeReorgLog?: boolean;
  }
): DayPartySplitResult {
  const living = party.filter((m) => m.alive && !isCriticallyIncapacitated(state, m));
  if (living.length === 0) {
    return { teamId: null, campMembers: [], huntingGroups: [] };
  }

  const teamId = living[0].teamId && state.teams[living[0].teamId] ? living[0].teamId : null;
  if (!teamId || living.length === 1) {
    const solo = living[0];
    if (solo.craftedWeaponToday) {
      solo.currentSubgroupId = `solo_${solo.id}_camp`;
      solo.separatedFromTeam = false;
      return { teamId: null, campMembers: [solo], huntingGroups: [] };
    }
    solo.currentSubgroupId = undefined;
    solo.separatedFromTeam = false;
    return { teamId: null, campMembers: [], huntingGroups: [[solo]] };
  }

  const team = state.teams[teamId];
  const campIds = new Set<string>();
  const requiredHunters = Math.ceil(living.length / 2);

  // 1. Mandatory campers: weapon crafters (always exempt from being pulled out) & tributes with 2 critical injuries.
  // If more than half of the team would stay at camp due to 2 critical injuries, randomly pull
  // non-crafting 2-critical-injury tributes out to hunt until at least half the team (ceil(N/2)) is hunting.
  const injuredNonCrafters: TributeState[] = [];
  for (const m of living) {
    if (m.craftedWeaponToday) {
      campIds.add(m.id);
    } else if (m.criticalInjuries.length >= 2) {
      campIds.add(m.id);
      injuredNonCrafters.push(m);
    }
  }

  let pulledInjuredToHunt = false;
  if (living.length - campIds.size < requiredHunters && injuredNonCrafters.length > 0) {
    for (const injured of shuffle(injuredNonCrafters)) {
      if (living.length - campIds.size >= requiredHunters) break;
      campIds.delete(injured.id);
      pulledInjuredToHunt = true;
    }
  }

  // 2. Minimum camp guards based on team size (preferring existing camp guards on merge reorg; leader only stays if crafting or 2 injuries)
  const minGuards = getMinCampGuardsForTeamSize(living.length);
  if (campIds.size < minGuards) {
    const existingCandidates = options?.existingCampIds
      ? shuffle(
          living.filter(
            (m) =>
              m.id !== team.leaderId &&
              !campIds.has(m.id) &&
              options.existingCampIds!.has(m.id)
          )
        )
      : [];
    const freshCandidates = shuffle(
      living.filter(
        (m) =>
          m.id !== team.leaderId &&
          !campIds.has(m.id) &&
          !(options?.existingCampIds && options.existingCampIds.has(m.id))
      )
    );
    for (const cand of [...existingCandidates, ...freshCandidates]) {
      if (campIds.size >= minGuards) break;
      if (living.length - campIds.size <= (pulledInjuredToHunt ? requiredHunters : 1)) break;
      campIds.add(cand.id);
    }
  }

  // 3. Romantic partner of someone staying at camp: 50% chance to stay too (0% if evil, counts as good deed, never leaves 0 hunters)
  const initialCamperIds = Array.from(campIds);
  for (const cId of initialCamperIds) {
    if (living.length - campIds.size <= (pulledInjuredToHunt ? requiredHunters : 1)) break;
    const camper = state.tributes[cId];
    if (!camper || !camper.loverId) continue;
    const partner = living.find((m) => m.id === camper.loverId && !campIds.has(m.id));
    if (!partner) continue;
    if (getEffectiveMorality(partner) === 'evil') continue;
    if (rollChance(0.5)) {
      campIds.add(partner.id);
      recordGoodDeed(partner, camper, state, 'staying back at camp with them');
    }
  }

  const campMembers = living.filter((m) => campIds.has(m.id));
  const hunters = living.filter((m) => !campIds.has(m.id));

  // 4. Split large hunting forces into subgroups (keeping romantic partners together)
  // In Arctic Outpost 31, teams of 5+ operate in smaller 2–4 person squads so Things aren't overwhelmed
  const isArcticSmallSquads = state.config.arenaThemeId === 'arctic_station';
  const splitThreshold = isArcticSmallSquads ? 5 : 8;
  const huntingGroups: TributeState[][] = [];
  if (hunters.length > 0) {
    const minGroupSize = isArcticSmallSquads
      ? hunters.length >= 16 ? 4 : 3
      : hunters.length >= 24 ? 6 : hunters.length >= 15 ? 5 : hunters.length >= 8 ? 4 : hunters.length;
    if (hunters.length < splitThreshold) {
      huntingGroups.push(hunters);
    } else {
      const numGroups = Math.max(2, Math.floor(hunters.length / minGroupSize));
      const buckets: TributeState[][] = Array.from({ length: numGroups }, () => []);

      // Group romantic pairs together as indivisible units
      const pairedIds = new Set<string>();
      const units: TributeState[][] = [];
      for (const h of hunters) {
        if (pairedIds.has(h.id)) continue;
        const partner = h.loverId
          ? hunters.find((other) => other.id === h.loverId && !pairedIds.has(other.id))
          : undefined;
        if (partner) {
          pairedIds.add(h.id);
          pairedIds.add(partner.id);
          units.push([h, partner]);
        } else {
          pairedIds.add(h.id);
          units.push([h]);
        }
      }

      // Place pairs first, then singles into the smallest bucket so remainder spreads evenly
      const pairUnits = shuffle(units.filter((u) => u.length === 2));
      const singleUnits = shuffle(units.filter((u) => u.length === 1));
      for (const unit of [...pairUnits, ...singleUnits]) {
        buckets.sort((a, b) => a.length - b.length);
        buckets[0].push(...unit);
      }

      for (const b of buckets) {
        if (b.length > 0) huntingGroups.push(b);
      }
    }
  }

  const totalSubgroups = (campMembers.length > 0 ? 1 : 0) + huntingGroups.length;
  const isSplit = totalSubgroups >= 2;

  if (campMembers.length > 0) {
    const campSubId = `${teamId}_camp`;
    const campLeader =
      campMembers.find((m) => m.id === team.leaderId) ?? electTemporaryLeader(campMembers);
    for (const m of campMembers) {
      m.currentSubgroupId = campSubId;
      m.separatedFromTeam = isSplit;
      m.temporaryLeaderId = campLeader.id;
    }
  }

  for (let i = 0; i < huntingGroups.length; i++) {
    const grp = huntingGroups[i];
    const huntSubId = `${teamId}_hunt_${i}`;
    const huntLeader =
      grp.find((m) => m.id === team.leaderId) ?? electTemporaryLeader(grp);
    for (const m of grp) {
      m.currentSubgroupId = huntSubId;
      m.separatedFromTeam = isSplit;
      m.temporaryLeaderId = huntLeader.id;
    }
  }

  if (isSplit) {
    const leaderName = state.tributes[team.leaderId]?.name ?? living[0].name;
    const parts: string[] = [];
    if (campMembers.length > 0) {
      parts.push(`${formatTributeNames(campMembers)} ${pv(campMembers, 'stays', 'stay')} to guard camp`);
    }
    if (huntingGroups.length === 1) {
      parts.push(`${formatTributeNames(huntingGroups[0])} ${pv(huntingGroups[0], 'heads', 'head')} out to hunt`);
    } else if (huntingGroups.length > 1) {
      const huntDesc = huntingGroups
        .map((g) => `(${formatTributeNames(g)})`)
        .join(' and ');
      parts.push(`the rest split into ${huntingGroups.length} hunting groups: ${huntDesc}`);
    }
    locLogs.push({
      id: nextId('log'),
      category: 'movement',
      text: options?.mergeReorgLog
        ? `Reorganizing after merging, ${leaderName}'s team divides up: ${parts.join(', while ')}.`
        : `${leaderName}'s team divides up for the day: ${parts.join(', while ')}.`,
      involvedIds: living.map((m) => m.id),
    });
  }

  return { teamId, campMembers, huntingGroups };
}

function snapshotTeamMembershipsInLoc(
  state: EngineState,
  loc: LocationId
): Map<string, string | null> {
  const snap = new Map<string, string | null>();
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (t && t.alive && t.location === loc) {
      snap.set(t.id, t.teamId);
    }
  }
  return snap;
}

function findChangedTeamIdsInLoc(
  state: EngineState,
  loc: LocationId,
  beforeSnap: Map<string, string | null>
): Set<string> {
  const changed = new Set<string>();
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t || !t.alive || t.location !== loc) continue;
    const prevTeam = beforeSnap.get(t.id) ?? null;
    if (t.teamId && state.teams[t.teamId] && t.teamId !== prevTeam) {
      changed.add(t.teamId);
    }
    if (prevTeam && state.teams[prevTeam] && prevTeam !== t.teamId) {
      changed.add(prevTeam);
    }
  }
  return changed;
}

function splitTeamIntoNightSubgroups(
  state: EngineState,
  teamId: string,
  active: TributeState[]
): TributeState[][] {
  const team = state.teams[teamId];
  const isArcticSmallSquads = state.config.arenaThemeId === 'arctic_station';
  const nightSplitThreshold = isArcticSmallSquads ? 5 : 8;
  if (!team || state.finalEventOccurred || active.length < nightSplitThreshold) {
    for (const m of active) {
      m.currentSubgroupId = undefined;
      m.separatedFromTeam = false;
      m.temporaryLeaderId = undefined;
    }
    return active.length > 0 ? [active] : [];
  }

  const minGroupSize = isArcticSmallSquads
    ? active.length >= 16 ? 4 : 3
    : active.length >= 24 ? 6 : active.length >= 15 ? 5 : 4;
  const numGroups = Math.max(2, Math.floor(active.length / minGroupSize));
  const buckets: TributeState[][] = Array.from({ length: numGroups }, () => []);
  const pairedIds = new Set<string>();
  const units: TributeState[][] = [];
  for (const m of active) {
    if (pairedIds.has(m.id)) continue;
    const partner = m.loverId
      ? active.find((o) => o.id === m.loverId && !pairedIds.has(o.id))
      : undefined;
    if (partner) {
      pairedIds.add(m.id);
      pairedIds.add(partner.id);
      units.push([m, partner]);
    } else {
      pairedIds.add(m.id);
      units.push([m]);
    }
  }
  const pairUnits = shuffle(units.filter((u) => u.length === 2));
  const singleUnits = shuffle(units.filter((u) => u.length === 1));
  for (const unit of [...pairUnits, ...singleUnits]) {
    buckets.sort((a, b) => a.length - b.length);
    buckets[0].push(...unit);
  }
  const result: TributeState[][] = [];
  for (let gIdx = 0; gIdx < buckets.length; gIdx++) {
    const grp = buckets[gIdx];
    if (grp.length === 0) continue;
    const subId = `${teamId}_night_${gIdx}`;
    const subLeader =
      grp.find((m) => m.id === team.leaderId) ?? electTemporaryLeader(grp);
    for (const m of grp) {
      m.currentSubgroupId = subId;
      m.separatedFromTeam = true;
      m.temporaryLeaderId = subLeader.id;
    }
    result.push(grp);
  }
  return result;
}

function buildCampTargetsInLoc(
  state: EngineState,
  loc: LocationId,
  actingParty: TributeState[],
  campDefendersByOwnerKey: Map<string, TributeState[]>
): RandomEncounterCampTarget[] {
  const actingIds = new Set(actingParty.map((m) => m.id));
  const actingTeamIds = new Set(
    actingParty.map((m) => m.teamId).filter((id): id is string => Boolean(id))
  );
  const targets: RandomEncounterCampTarget[] = [];
  const seenOwnerKeys = new Set<string>();

  const actingAnchor = actingParty[0];
  for (const p of getActiveParties(state)) {
    const aliveInLoc = p.filter(
      (m) =>
        m.alive &&
        m.location === loc &&
        (!actingAnchor || sameLabyrinthRing(state, actingAnchor, m))
    );
    if (aliveInLoc.length === 0) continue;
    const teamId = aliveInLoc[0].teamId && state.teams[aliveInLoc[0].teamId] ? aliveInLoc[0].teamId : null;
    const ownerKey = teamId ?? `solo_${aliveInLoc[0].id}`;
    if (seenOwnerKeys.has(ownerKey)) continue;
    seenOwnerKeys.add(ownerKey);

    if (
      aliveInLoc.some(
        (m) => actingIds.has(m.id) || (m.teamId !== null && actingTeamIds.has(m.teamId))
      )
    ) {
      continue;
    }

    const defenders = (campDefendersByOwnerKey.get(ownerKey) ?? []).filter(
      (d) => d.alive && d.location === loc
    );
    targets.push({
      campTeamId: teamId,
      allOwners: aliveInLoc,
      defenders,
      isOccupied: defenders.length > 0,
    });
  }

  return targets;
}

function getLightningStrikeChance(karmaLuck: number): number {
  const clamped = Math.max(-2, Math.min(4, karmaLuck));
  // -2 -> 0.3%, -1 -> 0.25%, 0 -> 0.2%, 1 -> 0.15%, 2 -> 0.1%, 3 -> 0.05%, 4 -> 0%
  return (4 - clamped) * 0.0005;
}

function handleDayFoodHunting(
  state: EngineState,
  party: TributeState[],
  craftedIds: Set<string>,
  skipFoodHuntingIds: Set<string>,
  logs: LogEntry[],
  isFoggy = false,
  isTundraSnow = false
): void {
  const allLiving = party.filter(
    (p) =>
      p.alive &&
      !p.inTreeStandoffId &&
      !p.watchingTreeStandoffId &&
      (p.arcticQuarantinedPhases ?? 0) <= 0 &&
      !isTributeInZion(p)
  );
  if (allLiving.length === 0) return;
  if (allLiving.length === 1 && isSoloUnexposedThing(allLiving[0])) return;

  // Choose not to hunt if the team is already at full food carry capacity
  if (isPartyAtFoodCapacity(allLiving)) return;

  const ableMembers = allLiving.filter((p) => !isCriticallyIncapacitated(state, p));
  if (ableMembers.length === 0) return;

  const allHaveTwoCrit = ableMembers.every((p) => p.criticalInjuries.length >= 2);
  const hunters = ableMembers.filter(
    (p) =>
      !craftedIds.has(p.id) &&
      !p.craftedWeaponToday &&
      !skipFoodHuntingIds.has(p.id) &&
      (allHaveTwoCrit || p.criticalInjuries.length < 2)
  );
  if (hunters.length === 0) return;

  const huntTheme = getArenaTheme(state.config.arenaThemeId);
  const needsMode = huntTheme.scarcity.needsMode ?? 'standard';
  if (needsMode === 'abundant_automated') return;
  const runIndividualHunt = (
    hunter: TributeState
  ): { meatLbs: number; deer: number; rabbits: number; grooslings: number } => {
    const baseChance = Math.max(0, 0.16 + hunter.int * 0.08);
    const w = WEAPONS[hunter.weaponId] || WEAPONS.fists;
    const hasTier2Plus = w.tier >= 2;
    let weaponBonus = 0;
    if (hasTier2Plus) {
      if (w.style === 'ranged') weaponBonus = 0.32;
      else if (w.style === 'thrown') weaponBonus = 0.24;
      else if (w.style === 'melee') weaponBonus = 0.16;
    }

    let huntChance = Math.min(1, (baseChance + weaponBonus) * huntTheme.scarcity.foodHuntMultiplier);
    if (hasActiveCompanion(hunter)) {
      huntChance = Math.min(1, huntChance + getCompanionHuntingBonus(hunter));
    }
    if (state.config.arenaThemeId === 'halo_ring') {
      huntChance = Math.min(1, huntChance + getHaloVehicleHuntingBonus(state, [hunter]));
    }
    if (isFoggy) {
      huntChance *= 0.5;
    }
    if (isTundraSnow) {
      huntChance *= 0.85;
    }

    if (!rollChance(huntChance)) {
      return { meatLbs: 0, deer: 0, rabbits: 0, grooslings: 0 };
    }

    const r = Math.random();
    if (hasTier2Plus) {
      if (r < 0.45) return { meatLbs: 4, deer: 0, rabbits: 1, grooslings: 0 };
      if (r < 0.75) return { meatLbs: 5, deer: 0, rabbits: 0, grooslings: 1 };
      if (r < 0.95) return { meatLbs: 8, deer: 0, rabbits: 2, grooslings: 0 };
      return { meatLbs: 60, deer: 1, rabbits: 0, grooslings: 0 };
    } else {
      if (r < 0.5) return { meatLbs: 4, deer: 0, rabbits: 1, grooslings: 0 };
      if (r < 0.8) return { meatLbs: 5, deer: 0, rabbits: 0, grooslings: 1 };
      return { meatLbs: 8, deer: 0, rabbits: 2, grooslings: 0 };
    }
  };

  let totalDeer = 0;
  let totalRegMeat = 0;
  let totalGrooslingMeat = 0;
  let totalRabbits = 0;
  let totalGrooslings = 0;

  // Roll individually for every eligible tribute on the team and sum their total caught lbs
  for (const h of hunters) {
    const res = runIndividualHunt(h);
    if (res.meatLbs > 0) {
      totalDeer += res.deer;
      totalRabbits += res.rabbits;
      totalGrooslings += res.grooslings;
      if (res.grooslings > 0) totalGrooslingMeat += res.meatLbs;
      else totalRegMeat += res.meatLbs;
    }
  }

  const countWord = (n: number): string => {
    const words: Record<number, string> = {
      2: 'two',
      3: 'three',
      4: 'four',
      5: 'five',
      6: 'six',
      7: 'seven',
      8: 'eight',
      9: 'nine',
      10: 'ten',
    };
    return words[n] ?? String(n);
  };

  const atCornucopia = hunters[0].location === 'cornucopia';
  const atLake = hunters[0].location === 'lake';
  const hNames = formatTributeNames(hunters);
  const pickLocationAppropriateGame = <T extends { singular: string }>(
    variants: T[] | undefined,
    fallback: T
  ): T => {
    if (!variants || variants.length === 0) return fallback;
    if (atLake) {
      const nonForest = variants.filter((v) => !/\bforest\b/i.test(v.singular));
      if (nonForest.length > 0) return pickRandom(nonForest);
    }
    return pickRandom(variants);
  };
  const largeGame = pickLocationAppropriateGame(
    huntTheme.huntingGame.largeVariants,
    huntTheme.huntingGame.large
  );
  const smallGame = pickLocationAppropriateGame(
    huntTheme.huntingGame.smallVariants,
    huntTheme.huntingGame.small
  );
  const birdGame = pickLocationAppropriateGame(
    huntTheme.huntingGame.birdVariants,
    huntTheme.huntingGame.bird
  );
  if (totalRegMeat + totalGrooslingMeat > 0) {
    // Distribute total caught lbs evenly in whole pounds across ALL living members of the team
    const regDist = distributeMeatLbsToParty(allLiving, Math.round(totalRegMeat), false);
    const groosDist = distributeMeatLbsToParty(allLiving, Math.round(totalGrooslingMeat), true);
    const totalDiscarded = regDist.discarded + groosDist.discarded;
    const allFullNow = isPartyAtFoodCapacity(allLiving);

    const catchDescs: string[] = [];
    if (totalDeer === 1) {
      catchDescs.push(`${largeGame.article} ${largeGame.singular} (60 lbs)`);
    } else if (totalDeer > 1) {
      catchDescs.push(`${countWord(totalDeer)} ${largeGame.plural} (${totalDeer * 60} lbs)`);
    }
    if (totalRabbits === 1) {
      catchDescs.push(`${smallGame.article} ${smallGame.singular} (4 lbs)`);
    } else if (totalRabbits > 1) {
      catchDescs.push(`${countWord(totalRabbits)} ${smallGame.plural} (${totalRabbits * 4} lbs)`);
    }
    if (totalGrooslings === 1) {
      catchDescs.push(`${birdGame.article} ${birdGame.singular} (5 lbs)`);
    } else if (totalGrooslings > 1) {
      catchDescs.push(`${countWord(totalGrooslings)} ${birdGame.plural} (${totalGrooslings * 5} lbs)`);
    }
    const catchList = formatNameList(catchDescs);
    const discUnit = totalDiscarded === 1 ? 'lb' : 'lbs';
    const excessNote =
      totalDiscarded > 0
        ? `, filling ${
            allLiving.length === 1
              ? `${getPronouns(allLiving[0]).poss} pack`
              : hunters.length === 1
              ? "the team's packs"
              : 'their packs'
          } and leaving ${totalDiscarded} ${discUnit} of excess meat behind`
        : allFullNow && totalDeer > 0
        ? `, filling food capacity for ${allLiving.length > 1 ? 'the group' : getPronouns(allLiving[0]).refl}`
        : '';

    const isScavengeMode = needsMode === 'scavenge';
    if (isScavengeMode) {
      const totalLbsFound = Math.round(totalRegMeat + totalGrooslingMeat);
      // In scavenging biomes (pizzerias, ships, vaults, cities), salvaged rations are packaged/ready-to-eat!
      for (const m of allLiving) {
        if (m.untreatedFood > 0) {
          m.treatedFood += m.untreatedFood;
          m.untreatedFood = 0;
          m.untreatedGrooslingFood = 0;
        }
      }
      const scavengeFinds =
        huntTheme.id === 'labyrinth_maze'
          ? [
              `sealed clay amphorae of dried figs, olives, and barley cakes (${totalLbsFound} lbs)`,
              `edible bioluminescent catacomb fungi and preserved Cretan travel rations (${totalLbsFound} lbs)`,
              `dusty temple offering jars packed with honeyed grain and salted meats (${totalLbsFound} lbs)`,
            ]
          : huntTheme.id === 'willy_wonka_factory'
          ? [
              `edible peppermint meadow tufts, gummy blossoms, and Snozzberry Rations (${totalLbsFound} lbs)`,
              `foil-wrapped Wonka Whipple-Scrumptious bars and Lickable Wallpaper strips (${totalLbsFound} lbs)`,
              `freshly pressed buttercup nectar cups and warm nougat rations (${totalLbsFound} lbs)`,
            ]
          : huntTheme.id === 'nutcracker_kingdom'
          ? [
              `tin-packed gingerbread rations, sugared plums, and frosted marzipan loaves (${totalLbsFound} lbs)`,
              `roasted candied chestnuts, shortbread tins, and Land of Sweets pantry cakes (${totalLbsFound} lbs)`,
              `wrapped yuletide spice-cakes, almond nougat bars, and peppermint wafer rations (${totalLbsFound} lbs)`,
            ]
          : huntTheme.id === 'orbital_station'
          ? [
              `vacuum-sealed Weyland-Yutani mess-hall synthetic rations (${totalLbsFound} lbs)`,
              `unopened Nostromo galley meal trays and coffee canisters (${totalLbsFound} lbs)`,
              `sealed deep-space emergency crew protein bricks (${totalLbsFound} lbs)`,
            ]
          : huntTheme.id === 'hadleys_hope'
          ? [
              `USCM Colonial Marine field MRE crates (${totalLbsFound} lbs)`,
              `salvaged Hadley’s Hope commissary tins and cornbread packs (${totalLbsFound} lbs)`,
              `sealed Cheyenne Dropship survival ration packs (${totalLbsFound} lbs)`,
            ]
          : huntTheme.id === 'avp_pyramid'
          ? [
              `Weyland Industries Antarctic expedition high-calorie ration crates (${totalLbsFound} lbs)`,
              `thermal-sealed whaling-station survey tins and pemmican bars (${totalLbsFound} lbs)`,
              `ice-drill crew MRE packs salvaged from the tunnel sleds (${totalLbsFound} lbs)`,
            ]
          : huntTheme.id === 'fnaf_pizzeria'
          ? [
              `sealed pizza-kitchen ingredients and dry pantry boxes (${totalLbsFound} lbs)`,
              `unopened Fazbear concession-counter snacks and canned sauces (${totalLbsFound} lbs)`,
              `cold-storage dough packs, cheese blocks, and party-room rations (${totalLbsFound} lbs)`,
            ]
          : huntTheme.id === 'sinking_ocean_liner'
          ? [
              `watertight First-Class galley tins and biscuits (${totalLbsFound} lbs)`,
              `salvaged steward-pantry preserves and dried meats (${totalLbsFound} lbs)`,
            ]
          : huntTheme.id === 'fallout_wasteland'
          ? [
              `pre-war Cram tins, Salisbury Steak, and Vault-Tec rations (${totalLbsFound} lbs)`,
              `salvaged Nuka-Cola snacks and sealed military MRE packs (${totalLbsFound} lbs)`,
            ]
          : [
              `sealed emergency ration packs and canned goods (${totalLbsFound} lbs)`,
              `salvaged pantry supplies and dry foodstuffs (${totalLbsFound} lbs)`,
              `unopened ration crates and packaged provisions (${totalLbsFound} lbs)`,
            ];
      const foundDesc = pickRandom(scavengeFinds);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${hNames} ${pv(hunters, 'scavenges', 'scavenge')} through ${locText(state, hunters[0].location)} and ${pv(hunters, 'uncovers', 'uncover')} ${foundDesc}${excessNote}.`,
          `Rummaging through locked cabinets and supply shelves in ${locText(state, hunters[0].location)}, ${hNames} ${pv(hunters, 'salvages', 'salvage')} ${foundDesc}${excessNote}.`,
          `${hNames} ${pv(hunters, 'raids', 'raid')} an overlooked stash in ${locText(state, hunters[0].location)}, coming away with ${foundDesc}${excessNote}.`,
        ]),
        involvedIds: allLiving.map((m) => m.id),
        isRoutineSustenance: true,
      });
    } else if (totalDeer > 0 && totalRabbits === 0 && totalGrooslings === 0) {
      logs.push({
        id: nextId('log'),
        category: 'wildlife',
        text: atCornucopia
          ? pickRandom([
              `${hNames} ${pv(hunters, 'spots', 'spot')} ${totalDeer === 1 ? `a stray ${largeGame.singular}` : `${countWord(totalDeer)} stray ${largeGame.plural}`} near the outer edge of ${locText(state, 'cornucopia')} and ${pv(hunters, 'brings', 'bring')} ${totalDeer === 1 ? 'it' : 'them'} down for ${totalDeer * 60} lbs of meat${excessNote}.`,
              `${hNames} ${pv(hunters, 'takes', 'take')} down ${catchList} wandering along the perimeter of ${locText(state, 'cornucopia')}${excessNote}.`,
            ])
          : pickRandom([
              `${hNames} ${pv(hunters, 'brings', 'bring')} down ${catchList}${excessNote}.`,
              `${hNames} ${pv(hunters, 'tracks', 'track')} and ${pv(hunters, 'kills', 'kill')} ${catchList}${excessNote}.`,
              `A patient stalk pays off as ${hNames} ${pv(hunters, 'takes', 'take')} down ${catchList}${excessNote}.`,
            ]),
        involvedIds: allLiving.map((m) => m.id),
        isRoutineSustenance: true,
      });
    } else {
      logs.push({
        id: nextId('log'),
        category: 'wildlife',
        text: atCornucopia
          ? pickRandom([
              `${hNames} ${pv(hunters, 'ventures', 'venture')} to the perimeter around ${locText(state, 'cornucopia')} and ${pv(hunters, 'catches', 'catch')} ${catchList}${excessNote}.`,
              `${hNames} ${pv(hunters, 'forages', 'forage')} along the outskirts of ${locText(state, 'cornucopia')}, bagging ${catchList}${excessNote}.`,
              `${hNames} ${pv(hunters, 'flushes', 'flush')} game along the perimeter of ${locText(state, 'cornucopia')} and ${pv(hunters, 'returns', 'return')} with ${catchList}${excessNote}.`,
            ])
          : pickRandom([
              `${hNames} ${pv(hunters, 'hunts', 'hunt')} successfully and ${pv(hunters, 'catches', 'catch')} ${catchList}${excessNote}.`,
              `${hNames} ${pv(hunters, 'forages', 'forage')} and ${pv(hunters, 'hunts', 'hunt')} through ${locText(state, hunters[0].location)}, bagging ${catchList}${excessNote}.`,
              `${hNames} ${pv(hunters, 'returns', 'return')} from a successful hunt with ${catchList}${excessNote}.`,
              `Tracking game, ${hNames} ${pv(hunters, 'manages', 'manage')} to catch ${catchList}${excessNote}.`,
            ]),
        involvedIds: allLiving.map((m) => m.id),
        isRoutineSustenance: true,
      });
    }

    // Tundra biome crafting: heavy fur cloak stitched from hunted large-game pelts (halves hypothermia risk)
    if (
      huntTheme.id === 'tundra' &&
      totalDeer > 0 &&
      (state.config.biomeTwistIntensity ?? 'standard') !== 'off'
    ) {
      const cloakRecipients = allLiving.filter((m) => m.alive && !m.hasFurCloak);
      if (cloakRecipients.length > 0) {
        const craftedFor = cloakRecipients.slice(0, totalDeer);
        for (const r of craftedFor) r.hasFurCloak = true;
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${formatTributeNames(craftedFor)} ${pv(craftedFor, 'skins', 'skin')} the thick ${largeGame.singular} pelt and ${pv(craftedFor, 'fashions', 'fashion')} an insulated fur cloak (halving freezing-night hypothermia risk).`,
          involvedIds: craftedFor.map((m) => m.id),
        });
      }
    }
  } else {
    const isMatrixArena = state.config.arenaThemeId === 'matrix_construct';
    const isScavengeMode = needsMode === 'scavenge';
    logs.push({
      id: nextId('log'),
      category: isMatrixArena || isScavengeMode ? 'supply' : 'wildlife',
      text: isMatrixArena
        ? pickRandom([
            `${hNames} ${pv(hunters, 'scours', 'scour')} abandoned neon-lit bodegas and coded drop-boxes in ${locText(state, hunters[0].location)} for rations, but ${pv(hunters, 'comes', 'come')} up empty-handed.`,
            `${hNames} ${pv(hunters, 'checks', 'check')} flickering vending kiosks and shuttered diner counters in ${locText(state, hunters[0].location)}, finding only glitched empty wrappers.`,
            `Supply nodes in ${locText(state, hunters[0].location)} have already been stripped clean—${hNames} ${pv(hunters, 'returns', 'return')} from scavenging empty-handed.`,
          ])
        : isScavengeMode
        ? pickRandom([
            `${hNames} ${pv(hunters, 'scavenges', 'scavenge')} cabinets and storage lockers in ${locText(state, hunters[0].location)} for food, but ${pv(hunters, 'comes', 'come')} up empty-handed.`,
            `${hNames} ${pv(hunters, 'searches', 'search')} supply crates and shelves in ${locText(state, hunters[0].location)}, finding everything already picked clean.`,
            `Rations are scarce in ${locText(state, hunters[0].location)} today—${hNames} ${pv(hunters, 'returns', 'return')} from scavenging empty-handed.`,
          ])
        : atCornucopia
        ? pickRandom([
            `${hNames} ${pv(hunters, 'searches', 'search')} the outskirts of ${locText(state, 'cornucopia')} for food, but ${pv(hunters, 'returns', 'return')} empty-handed.`,
            `${hNames} ${pv(hunters, 'combs', 'comb')} the perimeter around ${locText(state, 'cornucopia')} without catching any game.`,
            `Little game ventures near ${locText(state, 'cornucopia')} today—${hNames} ${pv(hunters, 'comes', 'come')} back empty-handed.`,
          ])
        : pickRandom([
            `${hNames} ${pv(hunters, 'searches', 'search')} ${locText(state, hunters[0].location)} for game, but ${pv(hunters, 'returns', 'return')} empty-handed.`,
            `${hNames} ${pv(hunters, 'spends', 'spend')} hours stalking ${locText(state, hunters[0].location)} without catching any food.`,
            `Game is scarce today—${hNames} ${pv(hunters, 'comes', 'come')} back from hunting with nothing.`,
            `${hNames} ${pv(hunters, 'tracks', 'track')} signs of wildlife for miles, only to come up empty-handed.`,
          ]),
      involvedIds: hunters.map((h) => h.id),
      isRoutineSustenance: true,
    });
  }
}

function handleDayWaterHunting(
  state: EngineState,
  party: TributeState[],
  logs: LogEntry[]
): void {
  const allLiving = party.filter(
    (p) =>
      p.alive &&
      !p.inTreeStandoffId &&
      !p.watchingTreeStandoffId &&
      (p.arcticQuarantinedPhases ?? 0) <= 0 &&
      !isTributeInZion(p)
  );
  if (allLiving.length === 1 && isSoloUnexposedThing(allLiving[0])) return;
  const searchers = allLiving.filter((p) => !isCriticallyIncapacitated(state, p));
  if (searchers.length === 0) return;

  const loc = searchers[0].location;
  if (loc === 'cornucopia') {
    if (!state.finalEventOccurred) return; // Unlimited clean water before final event
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(searchers)} ${pv(searchers, 'searches', 'search')} ${locText(state, 'cornucopia')} for water, but the supply barrels have been drained for the finale.`,
      involvedIds: searchers.map((m) => m.id),
      isRoutineSustenance: true,
    });
    return;
  }

  const waterTheme = getArenaTheme(state.config.arenaThemeId);
  const waterNeedsMode = waterTheme.scarcity.needsMode ?? 'standard';
  if (waterNeedsMode === 'abundant_automated') return;
  // Every eligible tribute on the team rolls to find water; if at least 1 succeeds, the whole team gets water
  let foundWater = false;
  for (const m of searchers) {
    const chance =
      loc === 'lake'
        ? 1.0
        : Math.min(
            0.95,
            Math.max(0.05, (0.65 + m.int * 0.075) * waterTheme.scarcity.waterSearchMultiplier)
          );
    if (rollChance(chance)) {
      foundWater = true;
      break;
    }
  }

  const lNames = formatTributeNames(allLiving);
  const waterSource =
    loc === 'lake'
      ? waterTheme.scarcity.lakeWaterSource
      : waterTheme.scarcity.otherWaterSource;
  const hasFilter = partyHasWaterFilter(allLiving);
  const isScavengeWater = waterNeedsMode === 'scavenge';
  if (foundWater) {
    const autoCleanBottle =
      isScavengeWater &&
      (waterTheme.id === 'fnaf_pizzeria' ||
        waterTheme.id === 'willy_wonka_factory' ||
        waterTheme.id === 'orbital_station' ||
        waterTheme.id === 'hadleys_hope' ||
        waterTheme.id === 'avp_pyramid' ||
        hasFilter);
    for (const m of allLiving) {
      addWaterToTribute(m, 2, hasFilter || autoCleanBottle);
    }
    if (hasFilter) {
      purifyPartyWaterIfFiltered(allLiving);
    }
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: autoCleanBottle && !hasFilter
        ? pickRandom([
            `${lNames} ${pv(allLiving, 'scavenges', 'scavenge')} sealed drinks and bottled water from ${waterSource}.`,
            `${lNames} ${pv(allLiving, 'raids', 'raid')} ${waterSource}, salvaging clean bottled beverages.`,
          ])
        : hasFilter
        ? pickRandom([
            `${lNames} ${pv(allLiving, 'collects', 'collect')} water from ${waterSource} and immediately ${pv(allLiving, 'purifies', 'purify')} it with a water filter.`,
            `${lNames} ${pv(allLiving, 'draws', 'draw')} water from ${waterSource}, running it cleanly through a water filter.`,
          ])
        : isScavengeWater
        ? pickRandom([
            `${lNames} ${pv(allLiving, 'salvages', 'salvage')} questionable water containers from ${waterSource} (needs purifying before drinking safely).`,
            `${lNames} ${pv(allLiving, 'collects', 'collect')} untreated water from ${waterSource} to boil or filter later.`,
          ])
        : pickRandom([
            `${lNames} ${pv(allLiving, 'collects', 'collect')} fresh water from ${waterSource} (needs purifying before drinking safely).`,
            `${lNames} ${pv(allLiving, 'fills', 'fill')} up on untreated water from ${waterSource} to boil later.`,
            `${lNames} ${pv(allLiving, 'scoops', 'scoop')} water out of ${waterSource}, though it will need purifying first.`,
          ]),
      involvedIds: allLiving.map((m) => m.id),
      isRoutineSustenance: true,
    });
    // 50th Hunger Games: "Everything Beautiful Is Poisonous" check when sampling untreated water
    if (
      state.config.arenaThemeId === 'fiftieth_hunger_games' &&
      !hasFilter &&
      allLiving.length > 0 &&
      rollChance(0.28)
    ) {
      const tester = pickRandom(allLiving);
      checkQuell50PoisonedForage(
        state,
        tester,
        'water',
        logs,
        () => nextId('log'),
        Math.random,
        (v, cause, targetLogs) => killTribute(state, v, cause, `Day ${state.dayNumber}`, targetLogs)
      );
    }
  } else {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: isScavengeWater
        ? pickRandom([
            `${lNames} ${pv(allLiving, 'scavenges', 'scavenge')} ${locText(state, loc)} for bottled water or working taps, but ${pv(allLiving, 'comes', 'come')} up dry.`,
            `${lNames} ${pv(allLiving, 'searches', 'search')} supply rooms across ${locText(state, loc)} without finding any drinkable water.`,
          ])
        : pickRandom([
            `${lNames} ${pv(allLiving, 'searches', 'search')} ${locText(state, loc)} for water, but ${pv(allLiving, 'comes', 'come')} up dry.`,
            `${lNames} ${pv(allLiving, 'scours', 'scour')} ${locText(state, loc)} for a water source without finding a drop.`,
            `Despite searching ${locText(state, loc)}, ${lNames} ${pv(allLiving, 'fails', 'fail')} to locate any water.`,
          ]),
      involvedIds: allLiving.map((m) => m.id),
      isRoutineSustenance: true,
    });
  }
}

export function advanceSimulation(prevState: EngineState): {
  engineState: EngineState;
  page: SimulationPage;
} {
  const state = deepCloneState(prevState);
  state.isBloodMoon = false;
  setBloodMoonActive(false);
  setActiveArenaStealthBonus(getArenaTheme(state.config.arenaThemeId).terrain.stealthBonus);
  setActiveBiomeWeaponsOnly(Boolean(state.config.biomeWeaponsOnly));
  setActiveCombatStateRef(state);
  setActiveHaloStateRef(state.config.arenaThemeId === 'halo_ring' ? state : null);

  try {
  if (
    state.config.arenaThemeId === 'star_wars_tatooine' &&
    state.pendingPhase.type !== 'results' &&
    state.pendingPhase.type !== 'fallen'
  ) {
    setDeedRecordedListener((t, kind) => {
      const ev = evaluateStarWarsForceDeedTrigger(state, t, kind, () => nextId('log'));
      if (ev) {
        if (!state.biomeSystemState) state.biomeSystemState = {};
        if (!state.biomeSystemState.swPendingDeedLogs) state.biomeSystemState.swPendingDeedLogs = [];
        refreshTributeBiomeTags(t);
        state.biomeSystemState.swPendingDeedLogs.push(ev);
      }
    });
  }

  if (state.pendingPhase.type === 'bloodbath') {
    const page = runBloodbathPhase(state);
    if (state.biomeSystemState?.swPendingDeedLogs?.length) {
      const pending = state.biomeSystemState.swPendingDeedLogs.splice(0);
      const enriched = createTrackedLogs(state, pending);
      page.entries.push(...enriched);
      page.rosterSnapshot = buildRosterSnapshot(state);
    }
    return { engineState: state, page };
  }

  if (state.pendingPhase.type === 'results') {
    refreshAllTributePeaks(state);
    state.achievementFlags.completedBiomeId = state.config.arenaThemeId ?? 'classic';
    if (state.dayNumber >= 20) {
      state.achievementFlags.longHaul = true;
    }
    if (state.dayNumber < 2) {
      state.achievementFlags.quickie = true;
    }
    if (state.victorIds.length >= 2 && state.twoSameDistrictVictorsRuleActive) {
      const vSet = new Set(state.victorIds);
      const hasTrainingVictorCouple = state.romanceHistory.some((r) => {
        if (!r.formedInTraining) return false;
        const mIds = r.memberIds && r.memberIds.length > 0 ? r.memberIds : [r.tributeAId, r.tributeBId];
        return mIds.filter((id) => vSet.has(id)).length >= 2;
      });
      if (hasTrainingVictorCouple) {
        state.achievementFlags.hotTogether = true;
      }
    }
    if (
      state.victorIds.some((vid) => {
        const vt = state.tributes[vid];
        return Boolean(vt && (vt.pastWins ?? 0) > 0 && vt.survivedGamemakerThreat);
      })
    ) {
      state.achievementFlags.theMockingjay = true;
    }
    const finalizedTeams = state.teamHistory.map((t) => ({
      ...t,
      isActiveAtEnd: t.endedPhaseLabel === null && Boolean(state.teams[t.id]),
      events: t.events.map((ev) => ({ ...ev })),
    }));
    const allTrophies = computeSimulationTrophies(state);
    const rosterSnapshot = buildRosterSnapshot(state);
    const totalTributesCount = rosterSnapshot.length;
    const deathOrderMap = new Map<string, number>();
    for (const d of state.deathLog) {
      deathOrderMap.set(d.tributeId, d.order);
    }
    const romanceCountMap = new Map<string, number>();
    for (const r of state.romanceHistory) {
      const mIds = r.memberIds && r.memberIds.length > 0 ? r.memberIds : [r.tributeAId, r.tributeBId];
      for (const id of new Set(mIds)) {
        romanceCountMap.set(id, (romanceCountMap.get(id) ?? 0) + 1);
      }
    }
    const trophyCountMap = new Map<string, number>();
    const darwinWinnerIds = new Set<string>();
    for (const award of allTrophies) {
      for (const w of award.winners ?? []) {
        trophyCountMap.set(w.tributeId, (trophyCountMap.get(w.tributeId) ?? 0) + 1);
        if (award.id === 'darwin_award') {
          darwinWinnerIds.add(w.tributeId);
        }
      }
    }
    for (const snap of rosterSnapshot) {
      const isWin = state.victorIds.includes(snap.id);
      const deathOrder = deathOrderMap.get(snap.id);
      const placement = isWin
        ? 1
        : deathOrder !== undefined
        ? Math.max(1, totalTributesCount - deathOrder + 1)
        : totalTributesCount;
      snap.earnedBadgesThisGame = evaluateSingleGameBadgesForTribute({
        snapshot: snap,
        isWin,
        placement,
        gameRomances: romanceCountMap.get(snap.id) ?? 0,
        gameSex: snap.sexCount ?? 0,
        gameTrophies: trophyCountMap.get(snap.id) ?? 0,
        wonDarwinAward: darwinWinnerIds.has(snap.id),
        isFullVictorQuell: Boolean(state.isFullVictorQuell),
      });
    }
    syncStorylinesAfterPhase(state, [], 'Final Results', {
      awardPhaseBuzz: false,
      allowBroadcasts: false,
    });
    ensureGodzillaResultsEpilogue(state);
    const endTeamsSnapshot = buildTeamsSnapshot(state);
    const endRomancesSnapshot = buildCurrentRomancesSnapshot(state);
    const page: SimulationPage = {
      id: nextId('page'),
      kind: 'results',
      title: 'Final Arena Results',
      subtitle: state.victoryMessage,
      dayNumber: state.dayNumber,
      arenaThemeId: state.config.arenaThemeId ?? 'classic',
      entries: [],
      rosterSnapshot,
      teamsSnapshot: endTeamsSnapshot,
      romancesSnapshot: endRomancesSnapshot,
      startRosterSnapshot: rosterSnapshot,
      startTeamsSnapshot: endTeamsSnapshot,
      startRomancesSnapshot: endRomancesSnapshot,
      startOrangeEventTributeIds: [],
      storylinesSnapshot: buildStorylinesSnapshot(state),
      victors: {
        ids: state.victorIds,
        names: state.victorIds.map((id) => state.tributes[id].name),
        resolutionText: state.victoryMessage,
      },
      allDeathsOrdered: [...state.deathLog],
      allRomances: state.romanceHistory.map((r) => ({ ...r })),
      allArenaEvents: state.arenaEventHistory.map((e) => ({
        ...e,
        deadTributeNames: [...e.deadTributeNames],
      })),
      allTeams: finalizedTeams,
      allBetrayals: state.betrayalHistory.map((b) => ({
        ...b,
        cheatingTargets: b.cheatingTargets.map((ct) => ({ ...ct })),
        splitFactions: b.splitFactions?.map((f) => ({
          ...f,
          memberNames: [...f.memberNames],
        })),
        deaths: b.deaths?.map((d) => ({ ...d })),
      })),
      allRevenges: (state.revengeHistory ?? []).map((r) => ({ ...r })),
      allHatePairs: (() => {
        const seen = new Set<string>();
        const pairs: Array<{ aName: string; bName: string }> = [];
        const addPair = (nA?: string, nB?: string) => {
          const a = nA?.trim();
          const b = nB?.trim();
          if (!a || !b || a.toLowerCase() === b.toLowerCase()) return;
          const kA = a.toLowerCase();
          const kB = b.toLowerCase();
          const key = kA < kB ? `${kA}|${kB}` : `${kB}|${kA}`;
          if (seen.has(key)) return;
          seen.add(key);
          pairs.push({ aName: a, bName: b });
        };
        for (const id of state.tributeOrder) {
          const t = state.tributes[id];
          if (!t) continue;
          for (const h of t.hatedTributes ?? []) {
            const target = state.tributes[h.targetId];
            if (target) addPair(t.name, target.name);
          }
        }
        for (const rel of state.config.preGameRelations ?? []) {
          if (rel.type === 'rival') {
            addPair(state.tributes[rel.tributeAId]?.name, state.tributes[rel.tributeBId]?.name);
          }
        }
        for (const bet of state.betrayalHistory ?? []) {
          for (const tn of bet.targetNames ?? []) addPair(bet.betrayerName, tn);
        }
        for (const rev of state.revengeHistory ?? []) {
          addPair(rev.avengerName, rev.killerName);
        }
        return pairs;
      })(),
      allTrophies,
      finalEventType: state.finalEventType,
      finalEventDisplayName: state.finalEventDisplayName ?? null,
      orgyCount: state.orgyCount ?? 0,
      gameAchievementFlags: { ...state.achievementFlags },
      gamemakerActionsLog: state.gamemakerActionsUsed?.log
        ? [...state.gamemakerActionsUsed.log]
        : [],
      bloodMoonCount: state.bloodMoonCount ?? 0,
      bloodMoonTotalKills: state.bloodMoonTotalKills ?? 0,
      direWolvesSlain: state.direWolvesSlain ?? 0,
      isFullVictorQuell: Boolean(state.isFullVictorQuell),
      godzillaFinalEventId: state.godzillaFinalEventId ?? null,
      godzillaEpilogueText: state.godzillaEpilogueText,
      godzillaResultBannerKey: state.godzillaResultBannerKey,
      kaijuLedgerSnapshot: buildKaijuLedgerSnapshot(state),
      avpClashReport: buildAvpClashReport(state),
      comicCrisisBossReport: buildComicCrisisBossReport(state),
      blackLanternCorpsVictory: Boolean(state.comicWorldState?.blackestNightVictory),
      blackestNightSummary: buildBlackestNightSummary(state),
      lanternCorpsDirectory: buildLanternCorpsDirectory(state),
      arcticStationOutcome: state.arcticStationOutcome,
      matrixArenaOutcome:
        state.config.arenaThemeId === 'matrix_construct'
          ? state.victorIds.length === 0
            ? 'no_victor'
            : state.victorIds.some(
                (id) =>
                  state.tributes[id]?.biomeState?.possessedByAgent ||
                  state.tributes[id]?.biomeState?.matrixSmithInRealWorld
              )
            ? 'smith_victory'
            : state.victorIds.some((id) => state.tributes[id]?.biomeState?.matrixIsTheOne)
            ? 'the_one_victory'
            : state.victorIds.length === 2
            ? 'two_victors'
            : 'one_victor'
          : undefined,
      duneArenaOutcome:
        state.config.arenaThemeId === 'dune_arrakis'
          ? state.victorIds.length === 0
            ? 'no_victor'
            : state.victorIds.some((id) => state.tributes[id]?.biomeState?.duneIsLisanAlGaib)
            ? 'lisan_al_gaib'
            : state.victorIds.length === 2
            ? 'two_victors'
            : 'one_victor'
          : undefined,
      ...(() => {
        const themeId = state.config.arenaThemeId;
        const vIds = state.victorIds;
        const vNames = vIds.map((id) => state.tributes[id]?.name ?? id);
        const vTribs = vIds.map((id) => state.tributes[id]).filter(Boolean);
        const vCount = vIds.length;
        const formatMulti = (names: string[]): string =>
          names.length <= 2
            ? names.join(' & ')
            : `${names.slice(0, 2).join(', ')} & ${names.length - 2} More (${names.length} Survivors)`;
        const multiNames = formatMulti(vNames);

        if (themeId === 'fallout_wasteland') {
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'fallout_res_no_victor',
              themeResultHeadline: 'No Victor — War Never Changes',
            };
          }
          if (vCount >= 2) {
            return {
              themeResultBannerKey: 'fallout_res_co_victors',
              themeResultHeadline:
                vCount > 2
                  ? `Capital Wasteland Survivors: ${multiNames}`
                  : `Capital Wasteland Co-Survivors: ${vNames.join(' & ')}`,
            };
          }
          const soloVictor = vTribs[0];
          if (soloVictor?.biomeState?.foIsFeral) {
            return {
              themeResultBannerKey: 'fallout_res_ghoul_victor',
              themeResultHeadline: `Feral Wasteland Apex: ${vNames[0]}`,
            };
          }
          if (soloVictor?.biomeState?.isGhoulified) {
            return {
              themeResultBannerKey: 'fallout_res_ghoul_victor',
              themeResultHeadline: `Glowing Wasteland Legend: ${vNames[0]}`,
            };
          }
          return {
            themeResultBannerKey: 'fallout_res_vault_victor',
            themeResultHeadline: `Vault 101 Legend: ${vNames[0]}`,
          };
        }

        if (themeId === 'lotr_mordor') {
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'mordor_res_no_victor',
              themeResultHeadline: 'No Victor — The Eye of Sauron Claims Middle-earth',
            };
          }
          const mOut = state.biomeSystemState?.mordorEndingOutcome;
          if (
            mOut === 'destroyed_solo' ||
            mOut === 'destroyed_duo' ||
            mOut === 'destroyed_struggle' ||
            mOut === 'destroyed_push'
          ) {
            return {
              themeResultBannerKey: 'mordor_res_ring_destroyed',
              themeResultHeadline: `The One Ring Destroyed: ${multiNames}`,
            };
          }
          if (
            mOut === 'ringwraith_solo' ||
            mOut === 'ringwraith_betrayal' ||
            mOut === 'ringwraith_duo' ||
            vTribs.some((t) => Boolean(t.biomeState?.hasOneRing))
          ) {
            return {
              themeResultBannerKey: 'mordor_res_ringwraith',
              themeResultHeadline: `Shadow Claims the Ring-Lord: ${multiNames}`,
            };
          }
          if (vCount >= 2) {
            return {
              themeResultBannerKey: 'mordor_res_two_victors',
              themeResultHeadline:
                vCount > 2
                  ? `Fellowship Survivors: ${multiNames}`
                  : `Fellowship Co-Victors: ${vNames.join(' & ')}`,
            };
          }
          return {
            themeResultBannerKey: 'mordor_res_ring_destroyed',
            themeResultHeadline: `Victor of Mordor: ${vNames[0]}`,
          };
        }

        if (themeId === 'mortal_kombat_outworld') {
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'mk_res_no_victor',
              themeResultHeadline: 'No Victor — Shao Kahn Claims Earthrealm',
            };
          }
          if (vCount >= 2) {
            return {
              themeResultBannerKey: 'mk_res_co_champions',
              themeResultHeadline:
                vCount > 2
                  ? `Outworld Kombat Survivors: ${multiNames}`
                  : `Outworld Kombat Co-Champions: ${vNames.join(' & ')}`,
            };
          }
          return {
            themeResultBannerKey: 'mk_res_champion',
            themeResultHeadline: `Outworld Grand Champion: ${vNames[0]}`,
          };
        }

        if (themeId === 'halo_ring') {
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'halo_res_no_victor',
              themeResultHeadline: 'No Victor — Halo Fired · The Ring Claims All',
            };
          }
          if (vCount >= 2) {
            return {
              themeResultBannerKey: 'halo_res_fireteam_victors',
              themeResultHeadline: `Fireteam Pelican Extraction: ${multiNames}`,
            };
          }
          return {
            themeResultBannerKey: 'halo_res_spartan_victor',
            themeResultHeadline: `Spartan Pelican Extraction: ${vNames[0]}`,
          };
        }

        if (themeId === 'star_trek_enterprise') {
          if (
            state.biomeSystemState?.stBorgCollectiveVictory ||
            vTribs.some((t) => Boolean(t.biomeState?.isBorgAssimilated))
          ) {
            return {
              themeResultBannerKey: 'trek_res_borg_victory',
              themeResultHeadline:
                vCount > 0
                  ? `Borg Collective Victory — Resistance Was Futile: ${multiNames}`
                  : 'Borg Collective Victory — Resistance Was Futile',
            };
          }
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'trek_res_no_victor',
              themeResultHeadline: 'No Victor — Enterprise Adrift in the Void',
            };
          }
          if (vCount >= 2) {
            return {
              themeResultBannerKey: 'trek_res_starfleet_duo',
              themeResultHeadline:
                vCount > 2
                  ? `Starfleet Crew Survivors: ${multiNames}`
                  : `Starfleet Commendation Co-Victors: ${vNames.join(' & ')}`,
            };
          }
          return {
            themeResultBannerKey: 'trek_res_starfleet_solo',
            themeResultHeadline: `Starfleet Commendation Victor: ${vNames[0]}`,
          };
        }

        if (themeId === 'star_wars_tatooine') {
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'sw_res_no_victor',
              themeResultHeadline: 'No Victor — The Sarlacc & Twin Suns Claim All',
            };
          }
          if (vTribs.some((t) => t.biomeState?.forceAlignment === 'dark')) {
            return {
              themeResultBannerKey: 'sw_res_sith',
              themeResultHeadline: `Sith Dark Side Dominion: ${multiNames}`,
            };
          }
          if (vTribs.some((t) => t.biomeState?.forceAlignment === 'dark_jedi')) {
            return {
              themeResultBannerKey: 'sw_res_sith',
              themeResultHeadline: `Dark Jedi Triumph: ${multiNames}`,
            };
          }
          if (vTribs.some((t) => t.biomeState?.forceAlignment === 'light')) {
            return {
              themeResultBannerKey: 'sw_res_jedi',
              themeResultHeadline: `Jedi Light Side Triumph: ${multiNames}`,
            };
          }
          return {
            themeResultBannerKey: 'sw_res_outlaw',
            themeResultHeadline:
              vCount > 2
                ? `Tatooine Outlaw Survivors: ${multiNames}`
                : vCount === 2
                ? `Tatooine Outlaw Co-Victors: ${vNames.join(' & ')}`
                : `Bounty Hunter Victor: ${vNames[0]}`,
          };
        }

        if (themeId === 'springfield') {
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'simpsons_res_no_victor',
              themeResultHeadline: 'No Victor — Sector 7-G Meltdown & Alien Takeover!',
            };
          }
          return {
            themeResultBannerKey: 'simpsons_res_champion',
            themeResultHeadline:
              vCount > 2
                ? `Springfield Survivors: ${multiNames}`
                : vCount === 2
                ? `Springfield Co-Champions: ${vNames.join(' & ')}`
                : `Springfield Champion: ${vNames[0]}`,
          };
        }

        if (themeId === 'mad_max') {
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'madmax_res_no_victor',
              themeResultHeadline: 'No Victor — The Fury Road Claims All',
            };
          }
          return {
            themeResultBannerKey: 'madmax_res_road_warrior',
            themeResultHeadline:
              vCount > 2
                ? `Fury Road Convoy Survivors: ${multiNames}`
                : vCount === 2
                ? `Shiny & Chrome Road Warriors: ${vNames.join(' & ')}`
                : `Chrome Road Warrior Victor: ${vNames[0]}`,
          };
        }

        if (themeId === 'monster_tamer') {
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'tamer_res_no_victor',
              themeResultHeadline: 'No Victor — Wild Monsters Reclaim the Region',
            };
          }
          const hasLegendary = vTribs.some((t) => (t.biomeState?.legendariesCaught ?? 0) > 0);
          if (vCount >= 2) {
            return {
              themeResultBannerKey: 'tamer_res_co_champions',
              themeResultHeadline:
                vCount > 2
                  ? `Hall of Fame Survivors: ${multiNames}`
                  : `Hall of Fame Co-Champions: ${vNames.join(' & ')}`,
            };
          }
          if (hasLegendary) {
            return {
              themeResultBannerKey: 'tamer_res_legendary_master',
              themeResultHeadline: `Legendary Monster Master: ${vNames[0]}`,
            };
          }
          return {
            themeResultBannerKey: 'tamer_res_hall_of_fame',
            themeResultHeadline: `Hall of Fame Champion: ${vNames[0]}`,
          };
        }

        if (themeId === 'shreks_swamp') {
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'shrek_res_duloc_takeover',
              themeResultHeadline: 'No Victor — Duloc Claims the Swamp',
            };
          }
          return {
            themeResultBannerKey: 'shrek_res_swamp_reclaimed',
            themeResultHeadline:
              vCount > 2
                ? `Swamp Reclaimed Survivors: ${multiNames}`
                : vCount === 2
                ? `Swamp Reclaimed Co-Victors: ${vNames.join(' & ')}`
                : `Swamp Reclaimed: ${vNames[0]}`,
          };
        }

        if (themeId === 'zelda_hyrule') {
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'hyrule_res_calamity',
              themeResultHeadline: 'No Victor — Calamity Gloom & the Blood Moon Claim Hyrule',
            };
          }
          if (vCount >= 2) {
            return {
              themeResultBannerKey: 'hyrule_res_co_champions',
              themeResultHeadline:
                vCount > 2
                  ? `Champions of Hyrule: ${multiNames}`
                  : `Twinned Champions of Hyrule: ${vNames.join(' & ')}`,
            };
          }
          const isHero = vTribs.some(
            (t) =>
              t.weaponId === 'zelda_master_sword' ||
              (Boolean(t.biomeState?.championBlessing) &&
                ((t.biomeState?.heartContainers ?? 0) >= 2 || t.kills >= 3))
          );
          if (isHero) {
            return {
              themeResultBannerKey: 'hyrule_res_hero',
              themeResultHeadline: `Hero of Hyrule: ${vNames[0]}`,
            };
          }
          return {
            themeResultBannerKey: 'hyrule_res_wild_victor',
            themeResultHeadline: `Champion of the Wild: ${vNames[0]}`,
          };
        }

        // Superhero Biomes
        if (themeId === 'xmen_mansion') {
          return vCount === 0
            ? { themeResultBannerKey: 'xmen_res_sentinels_win', themeResultHeadline: 'No Victor — Sentinels Overrun Xavier’s Mansion' }
            : { themeResultBannerKey: 'xmen_res_mutants_triumph', themeResultHeadline: vCount > 2 ? `X-Men Survivors: ${multiNames}` : vCount === 2 ? `Mutant Co-Champions: ${vNames.join(' & ')}` : `Mutant Victor: ${vNames[0]}` };
        }
        if (themeId === 'spiderman_nyc') {
          return vCount === 0
            ? { themeResultBannerKey: 'spidey_res_sinister_fall', themeResultHeadline: 'No Victor — Sinister Shadows Claim Manhattan' }
            : { themeResultBannerKey: 'spidey_res_hero_nyc', themeResultHeadline: vCount >= 2 ? `Defenders of New York: ${multiNames}` : `Champion of New York: ${vNames[0]}` };
        }
        if (themeId === 'marvel_universe') {
          return vCount === 0
            ? { themeResultBannerKey: 'marvel_res_snap_ashes', themeResultHeadline: 'No Victor — The Universe Turns to Dust' }
            : { themeResultBannerKey: 'marvel_res_avengers_triumph', themeResultHeadline: vCount > 2 ? `Earth’s Mightiest Survivors: ${multiNames}` : vCount === 2 ? `Earth’s Mightiest Co-Victors: ${vNames.join(' & ')}` : `Earth’s Mightiest Survivor: ${vNames[0]}` };
        }
        if (themeId === 'batman_gotham') {
          return vCount === 0
            ? { themeResultBannerKey: 'batman_res_arkham_chaos', themeResultHeadline: 'No Victor — Arkham Chaos Claims Gotham' }
            : { themeResultBannerKey: 'batman_res_dark_knight', themeResultHeadline: vCount >= 2 ? `Knights of Gotham: ${multiNames}` : `Dark Knight of Gotham: ${vNames[0]}` };
        }
        if (themeId === 'green_lantern_oa') {
          const isBlackLanternWin = Boolean(state.comicWorldState?.blackestNightVictory);
          if (vCount === 0 || isBlackLanternWin) {
            return {
              themeResultBannerKey: 'gl_res_blackest_night',
              themeResultHeadline: isBlackLanternWin
                ? 'Black Lantern Corps Victory — The Blackest Night'
                : 'No Victor — The Blackest Night Claims Oa',
            };
          }
          const victorCorps = Array.from(
            new Set(vTribs.map((t) => (t.lanternColor ?? '').trim()).filter(Boolean))
          );
          const allSameCorps =
            vTribs.length > 0 &&
            vTribs.every((t) => Boolean(t.lanternColor)) &&
            victorCorps.length === 1;
          if (allSameCorps) {
            const corps = victorCorps[0];
            const corpsMap: Record<string, { banner: string; singular: string; plural: string }> = {
              Green: { banner: 'gl_res_corps_triumph', singular: 'Green Lantern Corps Victor', plural: 'Green Lantern Co-Victors' },
              Yellow: { banner: 'gl_res_yellow_victory', singular: 'Sinestro Corps Victor', plural: 'Sinestro Corps Co-Victors' },
              Red: { banner: 'gl_res_red_victory', singular: 'Red Lantern Corps Victor', plural: 'Red Lantern Co-Victors' },
              Blue: { banner: 'gl_res_blue_victory', singular: 'Blue Lantern Corps Victor', plural: 'Blue Lantern Co-Victors' },
              Indigo: { banner: 'gl_res_indigo_victory', singular: 'Indigo Tribe Victor', plural: 'Indigo Tribe Co-Victors' },
              Violet: { banner: 'gl_res_violet_victory', singular: 'Star Sapphire Victor', plural: 'Star Sapphire Co-Victors' },
              Orange: { banner: 'gl_res_orange_victory', singular: 'Agent Orange Victor', plural: 'Orange Lantern Co-Victors' },
              White: { banner: 'gl_res_white_victory', singular: 'White Lantern Victor', plural: 'White Lantern Co-Victors' },
              Black: { banner: 'gl_res_blackest_night', singular: 'Black Lantern Victor', plural: 'Black Lantern Co-Victors' },
            };
            const matched = corpsMap[corps];
            if (matched) {
              return {
                themeResultBannerKey: matched.banner,
                themeResultHeadline:
                  vCount > 1
                    ? `${matched.plural}: ${multiNames}`
                    : `${matched.singular}: ${vNames[0]}`,
              };
            }
          }
          return {
            themeResultBannerKey: 'gl_res_spectrum_generic',
            themeResultHeadline:
              vCount > 2
                ? `Coalition of Light Survivors: ${multiNames}`
                : vCount === 2
                ? `Coalition of Light Co-Victors: ${vNames.join(' & ')}`
                : `Lantern Victor of Oa: ${vNames[0]}`,
          };
        }
        if (themeId === 'dc_universe') {
          return vCount === 0
            ? { themeResultBannerKey: 'dc_res_apokolips_fall', themeResultHeadline: 'No Victor — The Omega Skies of Apokolips Prevail' }
            : { themeResultBannerKey: 'dc_res_justice_dawn', themeResultHeadline: vCount > 2 ? `Justice League Survivors: ${multiNames}` : vCount === 2 ? `Justice League Co-Champions: ${vNames.join(' & ')}` : `Champion of Justice: ${vNames[0]}` };
        }

        // Other Middle-earth Biomes
        if (themeId === 'lotr_shire') {
          return vCount === 0
            ? { themeResultBannerKey: 'lotr_res_shire_scoured', themeResultHeadline: 'No Victor — The Scouring of the Shire' }
            : { themeResultBannerKey: 'lotr_res_shire_peace', themeResultHeadline: vCount >= 2 ? `Heroes of the Shire: ${multiNames}` : `Defender of the Shire: ${vNames[0]}` };
        }
        if (themeId === 'lotr_rivendell' || themeId === 'lotr_lothlorien' || themeId === 'lotr_mirkwood') {
          return vCount === 0
            ? { themeResultBannerKey: 'lotr_res_elven_fading', themeResultHeadline: 'No Victor — The Starlight Woods Fade Into Shadow' }
            : { themeResultBannerKey: 'lotr_res_elven_haven', themeResultHeadline: vCount >= 2 ? `Wardens of the Elven Realm: ${multiNames}` : `Starlight Champion: ${vNames[0]}` };
        }
        if (themeId === 'lotr_minas_tirith' || themeId === 'lotr_helms_deep' || themeId === 'lotr_edoras') {
          return vCount === 0
            ? { themeResultBannerKey: 'lotr_res_kingdoms_fallen', themeResultHeadline: 'No Victor — The Free Kingdoms Fall Under Siege' }
            : { themeResultBannerKey: 'lotr_res_gondor_rohan', themeResultHeadline: vCount >= 2 ? `Saviors of Gondor & Rohan: ${multiNames}` : `Champion of the White Citadel: ${vNames[0]}` };
        }
        if (themeId === 'lotr_moria' || themeId === 'lotr_erebor' || themeId === 'lotr_laketown') {
          return vCount === 0
            ? { themeResultBannerKey: 'lotr_res_shadow_flame', themeResultHeadline: 'No Victor — Shadow and Flame Claim the Mountain' }
            : { themeResultBannerKey: 'lotr_res_mountain_king', themeResultHeadline: vCount >= 2 ? `Lords Under the Mountain: ${multiNames}` : `King Under the Mountain: ${vNames[0]}` };
        }
        if (themeId === 'lotr_isengard') {
          return vCount === 0
            ? { themeResultBannerKey: 'lotr_res_orthanc_dominion', themeResultHeadline: 'No Victor — The White Hand Claims Isengard' }
            : { themeResultBannerKey: 'lotr_res_isengard_broken', themeResultHeadline: vCount >= 2 ? `Breakers of Orthanc: ${multiNames}` : `Victor of Isengard: ${vNames[0]}` };
        }
        if (themeId === 'fnaf_pizzeria') {
          return vCount === 0
            ? {
                themeResultBannerKey: 'fnaf_res_stuffed_blackout',
                themeResultHeadline: '0% Power Blackout — Freddy & the Animatronics Claim the Pizzeria',
              }
            : {
                themeResultBannerKey: 'fnaf_res_6am_survivor',
                themeResultHeadline:
                  vCount > 2
                    ? `6:00 AM Night-Shift Survivors: ${multiNames}`
                    : vCount === 2
                    ? `6:00 AM Dawn Co-Survivors: ${vNames.join(' & ')}`
                    : `6:00 AM Dawn Survivor: ${vNames[0]}`,
              };
        }
        if (themeId === 'willy_wonka_factory') {
          return resolveWonkaResultsOutcome(state, vTribs);
        }

        // Hunger Games Sequel Biomes: Clockwork Archipelago (Catching Fire) & The Capitol (Mockingjay)
        if (themeId === 'archipelago') {
          if (state.biomeSystemState?.archBreakoutSucceeded) {
            return {
              themeResultBannerKey: 'archipelago_res_breakout',
              themeResultHeadline:
                vCount === 1
                  ? `Rebel Breakout Extraction: ${vNames[0]} Escapes!`
                  : `Rebel Breakout Extraction: ${multiNames}`,
            };
          }
          if (vCount === 0) {
            return {
              themeResultBannerKey: 'archipelago_res_collapse',
              themeResultHeadline: 'No Victor — Clockwork Forcefield Collapse',
            };
          }
          return {
            themeResultBannerKey: 'archipelago_res_victor',
            themeResultHeadline:
              vCount > 2
                ? `Quarter Quell Survivors: ${multiNames}`
                : vCount === 2
                ? `Quarter Quell Co-Victors: ${vNames.join(' & ')}`
                : `Quarter Quell Victor: ${vNames[0]}`,
          };
        }

        if (themeId === 'capitol_city') {
          if (
            state.biomeSystemState?.capitolSiegeOutcome === 'capitol_victory' ||
            vCount === 0
          ) {
            return {
              themeResultBannerKey: 'capitol_res_capitol_victory',
              themeResultHeadline: 'Capitol Victory — President Snow’s Regime Endures',
            };
          }
          if (
            state.biomeSystemState?.capitolSiegeOutcome === 'rebellion_victory' ||
            isCapitolSiegeMode(state)
          ) {
            return {
              themeResultBannerKey: 'capitol_res_rebellion_victory',
              themeResultHeadline:
                vCount === 1
                  ? `Rebellion Victory — ${vNames[0]} Storms President Snow’s Mansion!`
                  : vCount === 2
                  ? `Rebellion Victory — ${vNames[0]} & ${vNames[1]} Storm President Snow’s Mansion!`
                  : `Rebellion Victory — ${vCount} Rebel Survivors Storm President Snow’s Mansion!`,
            };
          }
          return {
            themeResultBannerKey: 'capitol_res_pvp_victor',
            themeResultHeadline:
              vCount > 2
                ? `76th Hunger Games Survivors: ${multiNames}`
                : vCount === 2
                ? `76th Hunger Games Co-Victors: ${vNames.join(' & ')}`
                : `76th Hunger Games Victor: ${vNames[0]}`,
          };
        }

        return {};
      })(),
      arcticStationSummary: buildArcticStationSummary(state),
    };
    return { engineState: state, page };
  }

  if (state.pendingPhase.type === 'fallen') {
    const dayNum = state.pendingPhase.dayNumber;
    const deaths = [...state.deathsThisCycle];
    state.deathsThisCycle = [];

    const startRosterSnapshot = buildRosterSnapshot(state);
    const startTeamsSnapshot = buildTeamsSnapshot(state);
    const startRomancesSnapshot = buildCurrentRomancesSnapshot(state);
    const logs: LogEntry[] = createTrackedLogs(state);
    runFallenTributeBroadcastReactions(state, deaths, dayNum, logs);
    const ended = checkSameTeamOrEndgame(state, logs, `End of Night ${dayNum}`);
    if (ended || state.gameOver) {
      state.pendingPhase = { type: 'results' };
    } else {
      state.dayNumber = dayNum + 1;
      state.pendingPhase = { type: 'day', dayNumber: dayNum + 1 };
    }

    syncStorylinesAfterPhase(state, [], `End of Night ${dayNum}`, {
      awardPhaseBuzz: false,
      allowBroadcasts: false,
    });
    ensureVictorAnnouncementLogged(state, logs);

    const page: SimulationPage = {
      id: nextId('page'),
      kind: 'fallen',
      title: `Fallen Tributes — Night ${dayNum}`,
      subtitle: `${deaths.length} cannon ${deaths.length === 1 ? 'shot echoes' : 'shots echo'} across the arena.`,
      dayNumber: dayNum,
      arenaThemeId: state.config.arenaThemeId ?? 'classic',
      entries: [...logs],
      fallenThisCycle: deaths,
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
      startRosterSnapshot,
      startTeamsSnapshot,
      startRomancesSnapshot,
      startOrangeEventTributeIds: [],
      storylinesSnapshot: buildStorylinesSnapshot(state),
      victorIds: state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined,
      kaijuLedgerSnapshot: buildKaijuLedgerSnapshot(state),
    };
    return { engineState: state, page };
  }

  if (state.pendingPhase.type === 'day') {
    const dayNum = state.pendingPhase.dayNumber;

    // Dedicated Event Page when the Blackest Night meter hits 100%!
    if (state.comicWorldState?.blackestNightPendingEvent && !state.gameOver) {
      const startRosterSnapshot = buildRosterSnapshot(state);
      const startTeamsSnapshot = buildTeamsSnapshot(state);
      const startRomancesSnapshot = buildCurrentRomancesSnapshot(state);
      const startBiomeMapOverlay = buildBiomeMapOverlay(state);
      const bnLogs = startBlackestNightEvent(state, () => nextId('log'), `Day ${dayNum}`);
      const bnPage: SimulationPage = {
        id: nextId('page'),
        kind: 'event',
        title: 'The Blackest Night Rising',
        subtitle: `Day ${dayNum} · Nekron & the Black Lantern Corps descend upon Oa — All Living Tributes Form the Coalition of Light`,
        dayNumber: dayNum,
        arenaThemeId: state.config.arenaThemeId ?? 'green_lantern_oa',
        bannerLocation: 'cornucopia',
        activeWeather: {
          hazardName: 'The Blackest Night Rising',
          hazardEventId: 'blackest_night_rising',
          hazardLocation: 'cornucopia',
          hazardLocations: ['cornucopia', 'forest', 'field', 'lake'],
        },
        entries: bnLogs,
        rosterSnapshot: buildRosterSnapshot(state),
        teamsSnapshot: buildTeamsSnapshot(state),
        romancesSnapshot: buildCurrentRomancesSnapshot(state),
        startRosterSnapshot,
        startTeamsSnapshot,
        startRomancesSnapshot,
        startOrangeEventTributeIds: [],
        storylinesSnapshot: buildStorylinesSnapshot(state),
        biomeMapOverlay: buildBiomeMapOverlay(state),
        startBiomeMapOverlay,
      };
      state.pendingPhase = { type: 'day', dayNumber: dayNum, skipRandomEvent: true };
      return { engineState: state, page: bnPage };
    }

    // Gamemaker Forced Final Event override
    if (!state.finalEventOccurred && !state.comicWorldState?.blackestNightActive && !isCapitolSiegeMode(state) && state.gamemakerOverrides?.forceFinalEvent) {
      const forcedFinal = state.gamemakerOverrides.forceFinalEvent;
      state.gamemakerOverrides.forceFinalEvent = null;
      const finalPage = runFinalEventAndBattle(state, dayNum, forcedFinal);
      return { engineState: state, page: finalPage };
    }

    // Godzilla Biome: Rare EARLY Burning Godzilla Final Event when Godzilla's nuclear meltdown meter hits 100%!
    if (
      state.config.arenaThemeId === 'godzilla_tokyo' &&
      state.config.godzillaMeltdownEnabled !== false &&
      !state.finalEventOccurred &&
      state.godzillaMeltdownTriggered &&
      state.godzillaAlive !== false
    ) {
      const finalPage = runFinalEventAndBattle(state, dayNum, 'blizzard');
      return { engineState: state, page: finalPage };
    }

    // Check Arena Event before regular Day (Gamemaker override can trigger anytime before Final Event; disabled in Original Capitol Arena)
    const forcedDayEvent =
      !state.finalEventOccurred && !isOriginalCapitolArena(state)
        ? state.gamemakerOverrides?.forceArenaEvent ?? null
        : null;
    if (
      forcedDayEvent ||
      (!isOriginalCapitolArena(state) &&
        !state.pendingPhase.skipRandomEvent &&
        !state.finalEventOccurred &&
        !isCapitolSiegeMode(state) &&
        dayNum >= 2)
    ) {
      if (forcedDayEvent && state.gamemakerOverrides) {
        state.gamemakerOverrides.forceArenaEvent = null;
      }
      beginDeferredRespects(state);
      let eventPage: SimulationPage | null = null;
      try {
        eventPage = runArenaDisasterOrRestock(state, dayNum, false, forcedDayEvent);
        if (eventPage) {
          if (checkSameTeamOrEndgame(state, eventPage.entries, eventPage.title)) {
            state.pendingPhase =
              state.deathsThisCycle.length > 0
                ? { type: 'fallen', dayNumber: dayNum }
                : { type: 'results' };
          } else {
            state.pendingPhase = {
              type: 'day',
              dayNumber: dayNum,
              skipRandomEvent: true,
            };
          }
        }
      } finally {
        endDeferredRespectsAndFlush(state, eventPage?.entries ?? []);
      }
      if (eventPage) {
        syncStorylinesAfterPhase(state, eventPage.entries, eventPage.title, {
          awardPhaseBuzz: false,
          allowBroadcasts: false,
        });
        ensureVictorAnnouncementLogged(state, eventPage.entries);
        eventPage.entries = [...eventPage.entries];
        eventPage.rosterSnapshot = buildRosterSnapshot(state);
        eventPage.teamsSnapshot = buildTeamsSnapshot(state);
        eventPage.romancesSnapshot = buildCurrentRomancesSnapshot(state);
        eventPage.storylinesSnapshot = buildStorylinesSnapshot(state);
        eventPage.victorIds =
          state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined;
        return { engineState: state, page: eventPage };
      }
    }

    // Godzilla Biome: Roll Godzilla & Guest Kaiju movement (tribute-like odds).
    // If Godzilla and the active Guest Kaiju end up in the SAME location, automatically trigger their matchup Fight Event!
    let dayKaijuMoveLogs: LogEntry[] = [];
    if (
      state.config.arenaThemeId === 'godzilla_tokyo' &&
      !state.finalEventOccurred &&
      state.pendingPhase.type === 'day' &&
      !state.pendingPhase.skipKaijuMove
    ) {
      const moveRes = moveGodzillaAndGuestKaiju(state, Math.random, () => nextId('log'));
      if (moveRes.clashKaiju && moveRes.clashLocation) {
        beginDeferredRespects(state);
        let clashPage: SimulationPage | null = null;
        try {
          clashPage = runGodzillaVsKaijuEvent(
            state,
            dayNum,
            false,
            moveRes.clashKaiju,
            moveRes.clashLocation,
            moveRes.logs
          );
          if (checkSameTeamOrEndgame(state, clashPage.entries, clashPage.title)) {
            state.pendingPhase =
              state.deathsThisCycle.length > 0
                ? { type: 'fallen', dayNumber: dayNum }
                : { type: 'results' };
          } else {
            state.pendingPhase = {
              type: 'day',
              dayNumber: dayNum,
              skipRandomEvent: true,
              skipKaijuMove: true,
            };
          }
        } finally {
          endDeferredRespectsAndFlush(state, clashPage?.entries ?? []);
        }
        if (clashPage) {
          syncStorylinesAfterPhase(state, clashPage.entries, clashPage.title, {
            awardPhaseBuzz: false,
            allowBroadcasts: false,
          });
          ensureVictorAnnouncementLogged(state, clashPage.entries);
          clashPage.entries = [...clashPage.entries];
          clashPage.rosterSnapshot = buildRosterSnapshot(state);
          clashPage.teamsSnapshot = buildTeamsSnapshot(state);
          clashPage.romancesSnapshot = buildCurrentRomancesSnapshot(state);
          clashPage.storylinesSnapshot = buildStorylinesSnapshot(state);
          clashPage.victorIds =
            state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined;
          clashPage.kaijuMapState = buildKaijuMapStateSnapshot(state);
          clashPage.kaijuLedgerSnapshot = buildKaijuLedgerSnapshot(state);
          clashPage.biomeMapOverlay = buildBiomeMapOverlay(state);
          return { engineState: state, page: clashPage };
        }
      } else {
        dayKaijuMoveLogs = moveRes.logs;
      }
    }

    const phaseLabel = `Day ${dayNum}`;
    setCurrentHateClock(dayNum, phaseLabel);
    resetPhaseTransientFlags(state);
    state.isNightPhase = false;
    setActiveCombatNightPhase(false);
    resetFnafForDayStart(state, dayNum);
    const startRosterSnapshot = buildRosterSnapshot(state);
    const startTeamsSnapshot = buildTeamsSnapshot(state);
    const startRomancesSnapshot = buildCurrentRomancesSnapshot(state);
    const startBiomeMapOverlay = buildBiomeMapOverlay(state);
    state.nightGoodDeedsThisPhase = [];
    const startBannerLocation = pickPhaseBannerLocation(state);
    const introLogs: LogEntry[] = createTrackedLogs(state);
    const outroLogs: LogEntry[] = createTrackedLogs(state);
    const locationSections: LocationLogSection[] = [];
    beginDeferredRespects(state);
    if (dayKaijuMoveLogs.length > 0) {
      introLogs.push(...dayKaijuMoveLogs);
    }

    // Weather check (uses weatherEventChance & Arena Theme weather multipliers; respects 0%)
    // Fully enclosed / climate-controlled / spacefaring arenas skip natural outdoor weather.
    const theme = getArenaTheme(state.config.arenaThemeId);
    const isEnclosedNoOutdoorWeather =
      theme.id === 'star_trek_enterprise' ||
      theme.id === 'fnaf_pizzeria' ||
      theme.id === 'alcatraz_prison' ||
      theme.id === 'abandoned_subway' ||
      theme.id === 'matrix_construct' ||
      theme.id === 'green_lantern_oa' ||
      theme.id === 'willy_wonka_factory' ||
      theme.id === 'labyrinth_maze' ||
      theme.id === 'the_backrooms' ||
      theme.id === 'living_leviathan' ||
      theme.id === 'orbital_station';
    const weatherEventBase = isEnclosedNoOutdoorWeather
      ? 0
      : (state.config.weatherEventChance ?? 10) / 100;
    const rainProb =
      isEnclosedNoOutdoorWeather || state.config.rainChance <= 0
        ? 0
        : Math.min(1, (state.config.rainChance / 100) * theme.weatherMultipliers.rain);
    const heatwaveProb =
      weatherEventBase <= 0
        ? 0
        : Math.min(1, weatherEventBase * theme.weatherMultipliers.heatwave);
    const fogProb =
      weatherEventBase <= 0
        ? 0
        : Math.min(1, weatherEventBase * 0.5 * theme.weatherMultipliers.fog);

    const forcedDayWeathers: GamemakerForcedWeather[] =
      state.gamemakerOverrides?.forceWeathers && state.gamemakerOverrides.forceWeathers.length > 0
        ? [...state.gamemakerOverrides.forceWeathers]
        : state.gamemakerOverrides?.forceWeather
        ? [state.gamemakerOverrides.forceWeather]
        : [];
    const applicableDayWeathers = forcedDayWeathers.filter(
      (w) => w !== 'blood_moon' && w !== 'freezing'
    );
    let isRaining = isOriginalCapitolArena(state) ? false : rollChance(rainProb);
    let isThunderstorm =
      !isOriginalCapitolArena(state) &&
      isRaining &&
      rollChance(state.config.thunderstormChance / 100);
    let isHeatwave = !isOriginalCapitolArena(state) && !isRaining && rollChance(heatwaveProb);
    let isFoggy = isOriginalCapitolArena(state) ? false : rollChance(fogProb);

    if (!isOriginalCapitolArena(state) && applicableDayWeathers.length > 0) {
      const hasClear = applicableDayWeathers.includes('clear');
      isRaining =
        !hasClear &&
        (applicableDayWeathers.includes('rain') || applicableDayWeathers.includes('thunderstorm'));
      isThunderstorm = !hasClear && applicableDayWeathers.includes('thunderstorm');
      isHeatwave = !hasClear && applicableDayWeathers.includes('heatwave');
      isFoggy = !hasClear && applicableDayWeathers.includes('fog');
      if (state.gamemakerOverrides) {
        state.gamemakerOverrides.forceWeather = null;
        // Preserve any night-only weather selections (freezing / blood_moon) for tonight!
        const remainingNightOnly = forcedDayWeathers.filter(
          (w) => w === 'blood_moon' || w === 'freezing'
        );
        state.gamemakerOverrides.forceWeathers =
          remainingNightOnly.length > 0 ? remainingNightOnly : [];
      }
    }

    state.isHeatwaveDay = isHeatwave;
    state.isFoggy = isFoggy;
    state.isThunderstormPhase = isThunderstorm;
    state.isBloodMoon = false;
    setBloodMoonActive(false);

    // Subtle daytime weather gameplay modifiers (Rain stealth bonus; Tundra/Alpine Snowfall; Volcano Ashfall; Cavern Drafts)
    const isColdSnowBiome = theme.id === 'tundra' || theme.id === 'alpine';
    const isTundraDaySnow = isColdSnowBiome && isRaining;
    let dayStealthAdjust = theme.terrain.stealthBonus;
    if (isTundraDaySnow) {
      dayStealthAdjust += 0.08;
    } else if (isRaining) {
      dayStealthAdjust += 0.05;
    }
    setActiveArenaStealthBonus(dayStealthAdjust);
    setActiveDragonCombatEnv({
      isNight: false,
      isRain: isRaining,
      isThunderstorm,
      isHeatwave: state.isHeatwaveDay,
      isFreezing: false,
      isFog: state.isFoggy,
    });
    setActiveComicCombatContext(
      state.config.arenaThemeId,
      Boolean(state.comicWorldState?.hudsonStormGaleActive),
      state.comicWorldState?.lanternDecree?.id ?? null
    );

    if (isThunderstorm) {
      introLogs.push({
        id: nextId('log'),
        category: 'weather',
        text:
          theme.id === 'tundra'
            ? pickRandom([
                `A violent hailstorm rolls across the frozen arena, lashing every region with driving ice stones.`,
                `Dark winter clouds swallow the tundra sky as jagged hailstones hammer every sector of the arena.`,
                `A fierce daytime hailstorm tears across the tundra, battering exposed tributes with punishing ice.`,
              ])
            : theme.id === 'alpine'
            ? pickRandom([
                `A ferocious ridge lightning squall hammers the alpine peaks with blinding sleet and cracking thunder.`,
                `Storm clouds slam directly into the mountain summit as sleet and ridge lightning lash every crag.`,
              ])
            : theme.id === 'volcano'
            ? pickRandom([
                `A dirty volcanic ash-lightning storm erupts overhead, crackling with static through choking plumes of hot soot.`,
                `Static-charged volcanic ash clouds explode with dry lightning across the scorching caldera.`,
              ])
            : theme.id === 'cavern'
            ? pickRandom([
                `Subterranean tremors shake the cavern vault while booming echoes and falling grit rattle every tunnel.`,
                `Deep tectonic rumbles roll through the crystal cavern, sending dust showers and disorienting echoes down every chamber.`,
              ])
            : theme.id === 'biodome'
            ? pickRandom([
                `An ocean hurricane rattles the outer glass dome, triggering power-grid surges and flashing emergency strobes inside.`,
                `High-pressure sea swells groan against the sunken biodome as sparking conduits crackle through the corridors.`,
              ])
            : pickRandom([
                `A violent thunderstorm rolls across the arena, lashing every region with rain and lightning.`,
                `Dark storm clouds swallow the sky as cracking lightning and sheets of rain pound the arena.`,
                `A fierce daytime tempest tears through the arena, soaking the ground and lighting up the horizon.`,
              ]),
      });
    } else if (isRaining) {
      introLogs.push({
        id: nextId('log'),
        category: 'weather',
        text:
          isColdSnowBiome
            ? pickRandom([
                `Steady snow falls across the frozen peaks, allowing clever tributes to melt clean drinking water.`,
                `A crisp snowfall blankets the arena all day, giving observant tributes a chance to gather and melt fresh snow.`,
                `Heavy winter clouds open up into steady snow, letting resourceful tributes replenish some clean water.`,
              ])
            : theme.id === 'volcano'
            ? pickRandom([
                `Hot volcanic ashfall drifts down over the caldera like gray snow, stinging eyes and coating every flat surface in grit.`,
                `A steady drizzle of warm cinder and ash falls across the volcanic arena, clouding visibility.`,
              ])
            : theme.id === 'cavern'
            ? pickRandom([
                `A cold subterranean draft sweeps through the crystal cavern, dripping mineral condensation from the stalactites above.`,
                `Chilly underground mist curls out of deep fissures, letting alert tributes gather fresh mineral drips.`,
              ])
            : theme.id === 'biodome'
            ? pickRandom([
                `Overhead condensation sprinklers mist the sunken biodome corridors, letting resourceful tributes refill clean drinking water.`,
                `Cool freshwater mist drips from the pressurized dome ceiling, easing thirst across the walkways.`,
              ])
            : pickRandom([
                `Steady rain falls across the arena, allowing clever tributes to collect clean water.`,
                `A cool downpour blankets the arena all day, giving observant tributes a chance to catch rainwater.`,
                `Gray clouds open up into a gentle rain, letting resourceful tributes replenish some clean water.`,
              ]),
      });
    }
    if (isHeatwave) {
      introLogs.push({
        id: nextId('log'),
        category: 'weather',
        text:
          theme.id === 'biodome'
            ? pickRandom([
                `Deep-sea geothermal vents surge beneath the sunken biodome, overheating the glass walkways—tributes must drink an extra gallon of water during the day.`,
                `Overloaded thermal regulators bake the sunken biodome corridors in humid heat, forcing tributes to drink an extra gallon of water today.`,
              ])
            : theme.id === 'giant_house'
            ? pickRandom([
                `INDOOR CLIMATE — RADIANT OVEN HEATWAVE! The colossal kitchen oven kicks on to 425°F, baking every countertop and carpet lane in dry heat—tributes must drink an extra gallon of water today.`,
                `INDOOR CLIMATE — RADIANT OVEN HEATWAVE! Blistering waves of heat roll out from the giant kitchen range across the house, forcing inch-tall tributes to drink an extra gallon of water today.`,
              ])
            : state.finalEventOccurred
            ? `A blistering heatwave bakes ${theme.locationNarrativeLabels.cornucopia} under a merciless glare—tributes must drink an extra gallon of water during the day.`
            : pickRandom([
                `A blistering heatwave bakes the arena under a merciless sun—tributes must drink an extra gallon of water during the day before searching for food or water.`,
                `Scorching heat settles over every region of the arena, draining tributes' stamina and forcing them to drink an extra gallon of water during the day.`,
                `The Gamemakers crank up the temperature into a punishing heatwave, forcing tributes to consume extra water during the day to stave off severe dehydration.`,
              ]),
      });
    }
    if (isFoggy) {
      introLogs.push({
        id: nextId('log'),
        category: 'weather',
        text:
          theme.id === 'biodome'
            ? pickRandom([
                `Pressurized ballast steam vents across the sunken biodome corridors, cutting visibility and halving encounter and hunting odds.`,
                `Thick condensation vapor clouds the glass walkways and kelp chambers, making tributes half as likely to cross paths or catch game.`,
              ])
            : theme.id === 'giant_house'
            ? pickRandom([
                `INDOOR CLIMATE — KITCHEN BOILING STEAM FOG! Dense white vapor billows from a simmering stockpot across the kitchen and dining room, cutting visibility and halving encounter odds.`,
                `INDOOR CLIMATE — KITCHEN BOILING STEAM FOG! Thick kettle steam blankets the tabletops and carpet fibers, making inch-tall tributes half as likely to cross paths.`,
              ])
            : theme.id === 'mirror_citadel'
            ? pickRandom([
                `PRISMATIC VERTIGO MIST — Swirling violet reflection-haze fills the Mirror Citadel’s corridors, scrambling sightlines and halving encounter odds.`,
                `OPTICAL MIRAGE HAZE — Shimmering silver mist drifts across the inverted staircases, distorting every reflection and halving encounter odds.`,
              ])
            : theme.id === 'mushroom_forest'
            ? pickRandom([
                `BIOLUMINESCENT SPORE-HAZE — Dense neon-magenta spore mist hangs beneath the skyscraper toadstools, cloaking tracks and halving encounter odds.`,
                `LUMINOUS MYCELIUM FOG — Thick glowing spore-clouds roll through the gill-bridges, cutting visibility and halving encounter and hunting odds.`,
              ])
            : pickRandom([
                `A dense, ghostly fog blankets the arena, reducing visibility and cutting tribute encounter and hunting odds in half.`,
                `Thick mist rolls across every region of the arena, cloaking tributes and wildlife alike and halving encounter and hunting odds.`,
                `Heavy fog settles over the arena floor—visibility drops sharply, making tributes half as likely to cross paths or catch game.`,
              ]),
      });
    }

    // Passive daytime biome survival & environmental mechanics
    const dayTwistIntensity = state.config.biomeTwistIntensity ?? 'standard';
    const dayTwistMult =
      dayTwistIntensity === 'off' ? 0 : dayTwistIntensity === 'intense' ? 1.5 : 1;

    if (!isRaining && theme.id === 'desert') {
      for (const id of state.tributeOrder) {
        const t = state.tributes[id];
        if (t && t.alive && t.hasWaterCatchTarp) {
          addWaterToTribute(t, 0.5, true);
        }
      }
    } else if (theme.id === 'archipelago') {
      // Tree-tap spiles yield pure freshwater each day
      for (const id of state.tributeOrder) {
        const t = state.tributes[id];
        if (t && t.alive && t.hasTreeTapSpile) {
          addWaterToTribute(t, 0.5, true);
        }
      }
      // Periodic Clockwork Sector Pulse twist in a random outer sector
      if (!state.finalEventOccurred && dayTwistMult > 0 && rollChance(0.22 * dayTwistMult)) {
        const pulseLoc = pickRandom(['forest', 'field', 'lake'] as const);
        const pulseText =
          pulseLoc === 'forest'
            ? `Twelve bronze chimes echo overhead—a brief Clockwork Sector Pulse ripples through ${theme.locationNarrativeLabels.forest} with stinging salt-mist and erratic lightning!`
            : pulseLoc === 'lake'
            ? `The arena's hidden gears groan—a Clockwork Sector Pulse churns ${theme.locationNarrativeLabels.lake} with boiling tidal eddies!`
            : `A Clockwork Sector Pulse rattles ${theme.locationNarrativeLabels.field}, shifting the tide-pools and soaking exposed camps!`;
        introLogs.push({
          id: nextId('log'),
          category: 'hazard',
          text: pulseText,
        });
      }
    } else if (theme.id === 'biodome' && dayTwistMult > 0) {
      // Biodome Emergency Ration Lockers offset scarce natural wildlife
      for (const id of state.tributeOrder) {
        const t = state.tributes[id];
        if (t && t.alive && t.int >= 2 && rollChance(0.14 * dayTwistMult)) {
          addFoodToTribute(t, 2, true);
          addWaterToTribute(t, 0.5, true);
          introLogs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${t.name} pries open a sealed Capitol emergency ration locker along the biodome bulkhead, recovering 2 lbs of clean rations and 0.5 gal of purified water.`,
            involvedIds: [t.id],
          });
          break; // Keep chronicle crisp: at most 1 highlight locker find per morning
        }
      }
    } else if (theme.id === 'bayou' && dayTwistMult > 0) {
      // Stagnant bayou mire accelerates unbandaged wound infection unless protected by a Cypress Poultice
      for (const id of state.tributeOrder) {
        const t = state.tributes[id];
        if (t && t.alive && !t.hasCypressPoultice) {
          for (const inj of t.criticalInjuries) {
            if (inj.kind === 'wound' && !inj.isBandaged) {
              inj.halfDaysUnbandaged = (inj.halfDaysUnbandaged ?? 0) + 1;
            }
          }
        }
      }
    } else if (theme.uniqueMechanics?.passiveTwist && dayTwistMult > 0) {
      const twist = theme.uniqueMechanics.passiveTwist;
      const twistId = twist.id;
      if (twistId === 'salt_dehydration' || twistId === 'heat_drain') {
        for (const id of state.tributeOrder) {
          const t = state.tributes[id];
          if (t && t.alive && t.biomeCraftedPerk === 'weather_shield') {
            addWaterToTribute(t, 0.5, true);
          }
        }
      } else if (twistId === 'toxic_infection') {
        for (const id of state.tributeOrder) {
          const t = state.tributes[id];
          if (t && t.alive && t.biomeCraftedPerk !== 'antidote_kit' && !t.hasCypressPoultice) {
            for (const inj of t.criticalInjuries) {
              if (inj.kind === 'wound' && !inj.isBandaged) {
                inj.halfDaysUnbandaged = (inj.halfDaysUnbandaged ?? 0) + 1;
              }
            }
          }
        }
      } else if (twistId === 'bounty_sponsors' && rollChance(0.22 * dayTwistMult)) {
        const livingDay = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter((t) => t && t.alive);
        if (livingDay.length > 0) {
          const favored = pickRandom(livingDay);
          favored.donationFund += 1;
          introLogs.push({
            id: nextId('log'),
            category: 'sponsor',
            text: `${twist.label}: High-society spectators in ${theme.name} rally behind ${favored.name}, boosting ${getPronouns(favored).poss} sponsor fund!`,
            involvedIds: [favored.id],
          });
        }
      } else if (
        twistId === 'electric_armor_shock' &&
        (isThunderstorm || isRaining) &&
        rollChance(0.25 * dayTwistMult)
      ) {
        const armored = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter(
            (t) =>
              t &&
              t.alive &&
              (ARMORS[t.armorId]?.tier ?? 0) >= 3 &&
              t.biomeCraftedPerk !== 'hazard_ward'
          );
        if (armored.length > 0) {
          const shocked = pickRandom(armored);
          shocked.insanityPoints += 1;
          introLogs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${twist.label}: Static discharge crackles across ${shocked.name}'s heavy armor in the storm, rattling ${getPronouns(shocked).poss} nerves!`,
            involvedIds: [shocked.id],
          });
        }
      }
    }

    // Capitol Bounty & Tracker Drone Sweep (Gamemaker-triggered or rare mid-game Capitol twists; disabled in Original Capitol Arena)
    if (!state.finalEventOccurred && !isOriginalCapitolArena(state) && dayNum >= 2) {
      const livingForTwists = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t.alive);
      const queuedBountyId = state.gamemakerOverrides?.queueBountyTributeId ?? null;
      const hasExistingBounty = livingForTwists.some((t) => t.hasCapitolBounty);
      const bountyOddsSetting = state.config.capitolBountyOdds ?? 'normal';
      const bountyTriggerChance =
        bountyOddsSetting === 'off'
          ? 0
          : bountyOddsSetting === 'low'
          ? 0.01
          : bountyOddsSetting === 'high'
          ? 0.05
          : bountyOddsSetting === 'frequent'
          ? 0.1
          : 0.02;
      const baseBountyFunds =
        typeof state.config.donationThreshold === 'number' && state.config.donationThreshold > 0
          ? state.config.donationThreshold
          : 0;
      const bountyFundRewardNote =
        baseBountyFunds > 0
          ? ` (+5 popularity & +${baseBountyFunds} sponsor funds)`
          : ' (+5 popularity)';

      // Bounty Escalation: if an active bounty target survives 2+ full days, raise payout by +50%
      for (const bt of livingForTwists) {
        if (bt.hasCapitolBounty) {
          bt.capitolBountyDaysActive = (bt.capitolBountyDaysActive ?? 0) + 1;
          if (!bt.capitolBountyEscalated && bt.capitolBountyDaysActive >= 2) {
            bt.capitolBountyEscalated = true;
            const escalatedFunds = Math.round(baseBountyFunds * 1.5);
            const escNote =
              escalatedFunds > 0
                ? ` (+5 popularity & +${escalatedFunds} sponsor funds — +50% escalated!)`
                : ' (+5 popularity — escalated priority!)';
            introLogs.push({
              id: nextId('log'),
              category: 'gamemaker',
              text: `Capitol Bounty Escalated! Having defied capture for ${bt.capitolBountyDaysActive} days, ${bt.name} draws the fury of the Gamemakers—the bounty payout surges by +50%${escNote}!`,
              involvedIds: [bt.id],
            });
          }
        }
      }

      if (queuedBountyId && state.tributes[queuedBountyId]?.alive) {
        const bt = state.tributes[queuedBountyId];
        const reason =
          state.gamemakerOverrides?.queueBountyReason?.trim() || 'Capitol Gamemaker Mark';
        bt.hasCapitolBounty = true;
        bt.capitolBountyReason = reason;
        bt.capitolBountyDaysActive = 0;
        bt.capitolBountyEscalated = false;
        if (state.gamemakerOverrides) {
          state.gamemakerOverrides.queueBountyTributeId = null;
          state.gamemakerOverrides.queueBountyReason = null;
        }
        introLogs.push({
          id: nextId('log'),
          category: 'gamemaker',
          text: `Capitol Bounty Declared! Hovercraft loudspeakers broadcast a bounty on ${bt.name} (${reason})—anyone who eliminates ${getPronouns(bt).obj} will receive a massive surge in sponsor favor${bountyFundRewardNote}!`,
          involvedIds: [bt.id],
        });
      } else if (
        !hasExistingBounty &&
        livingForTwists.length >= 4 &&
        bountyTriggerChance > 0 &&
        rollChance(bountyTriggerChance)
      ) {
        const maxKills = Math.max(...livingForTwists.map((t) => t.kills));
        const bountyPools: {
          category: string;
          categoryWeight: number;
          entries: { tribute: TributeState; reason: string; weight: number }[];
        }[] = [];

        // 1. Arena Kill Leader (2+ kills)
        if (maxKills >= 2) {
          const killLeaderEntries = livingForTwists
            .filter((x) => x.kills === maxKills)
            .map((t) => ({
              tribute: t,
              reason: `Arena Kill Leader (${t.kills} kills)`,
              weight: 1,
            }));
          if (killLeaderEntries.length > 0) {
            bountyPools.push({
              category: 'kill_leader',
              categoryWeight: 3,
              entries: killLeaderEntries,
            });
          }
        }

        // 2. Despised Capitol Outcast (low popularity or bad karma)
        const outcastEntries: { tribute: TributeState; reason: string; weight: number }[] = [];
        for (const t of livingForTwists) {
          const pop = computePopularityValue(state, t);
          const karma =
            (t.stats.goodDeedsPerformed ?? 0) - (t.stats.badDeedsCommitted ?? 0);
          if (pop <= 1 || karma <= -2) {
            outcastEntries.push({
              tribute: t,
              reason: 'Despised Capitol Outcast',
              weight: 1,
            });
          }
        }
        if (outcastEntries.length > 0) {
          bountyPools.push({
            category: 'outcast',
            categoryWeight: 2,
            entries: outcastEntries,
          });
        }

        // 3. Capitol Defiance / Mockery (prioritize tributes who were openly defiant against the Capitol in interviews)
        const defianceEntries: { tribute: TributeState; reason: string; weight: number }[] = [];
        for (const t of livingForTwists) {
          const bombedTraining = typeof t.trainingScore === 'number' && t.trainingScore <= 2;
          if (t.wasDefiantInInterview) {
            defianceEntries.push({
              tribute: t,
              reason: bombedTraining
                ? 'Open Capitol Defiance & Training Disgrace'
                : 'Open Capitol Defiance During Interviews',
              weight: 4,
            });
          } else if (dayNum >= 3 && (bombedTraining || t.hadNegativeInterviewSpotlight)) {
            defianceEntries.push({
              tribute: t,
              reason: 'Capitol Defiance & Interview Disgrace',
              weight: 1,
            });
          }
        }
        if (defianceEntries.length > 0) {
          bountyPools.push({
            category: 'capitol_defiance',
            categoryWeight: 3,
            entries: defianceEntries,
          });
        }

        // 4. Slayer of a Capitol Darling (killed high-popularity tribute >=7 or broke a romance)
        const darlingSlayerEntries: { tribute: TributeState; reason: string; weight: number }[] = [];
        for (const t of livingForTwists) {
          if (t.killedCapitolDarling) {
            darlingSlayerEntries.push({
              tribute: t,
              reason: t.killedCapitolDarlingName
                ? `Slayer of Capitol Darling ${t.killedCapitolDarlingName}`
                : 'Slayer of a Capitol Darling',
              weight: 1,
            });
          }
        }
        if (darlingSlayerEntries.length > 0) {
          bountyPools.push({
            category: 'darling_slayer',
            categoryWeight: 4,
            entries: darlingSlayerEntries,
          });
        }

        // 5. Passive / Camping Tribute (healthy, 0 kills, survived 3+ days or camouflaged — Capitol forces action)
        if (dayNum >= 4) {
          const passiveEntries: { tribute: TributeState; reason: string; weight: number }[] = [];
          for (const t of livingForTwists) {
            if (t.kills === 0 && (t.criticalInjuries.length === 0 || t.isCamouflaged)) {
              passiveEntries.push({
                tribute: t,
                reason: t.isCamouflaged
                  ? 'Refusing Combat & Hiding in Camouflage'
                  : `Passive Arena Avoidance (0 Kills by Day ${dayNum})`,
                weight: 1,
              });
            }
          }
          if (passiveEntries.length > 0) {
            bountyPools.push({
              category: 'passive',
              categoryWeight: 2,
              entries: passiveEntries,
            });
          }
        }

        // 6. Rule-Breaker / Gamemaker Spite (survived 2+ Arena Events unscathed or stole a rival's sponsor parachute)
        const ruleBreakerEntries: { tribute: TributeState; reason: string; weight: number }[] = [];
        for (const t of livingForTwists) {
          if (t.stoleSponsorParachute) {
            ruleBreakerEntries.push({
              tribute: t,
              reason: 'Brazen Sponsor Parachute Heist',
              weight: 4,
            });
          } else if ((t.arenaEventsSurvivedCount ?? 0) >= 2 && t.criticalInjuries.length === 0) {
            ruleBreakerEntries.push({
              tribute: t,
              reason: `Gamemaker Spite (Survived ${t.arenaEventsSurvivedCount} Arena Events Unscathed)`,
              weight: 3,
            });
          }
        }
        if (ruleBreakerEntries.length > 0) {
          bountyPools.push({
            category: 'rule_breaker',
            categoryWeight: 3.5,
            entries: ruleBreakerEntries,
          });
        }

        if (bountyPools.length > 0) {
          const totalPoolW = bountyPools.reduce((acc, p) => acc + p.categoryWeight, 0);
          let pr = Math.random() * totalPoolW;
          let pickedPool = bountyPools[0];
          for (const pool of bountyPools) {
            pr -= pool.categoryWeight;
            if (pr <= 0) {
              pickedPool = pool;
              break;
            }
          }
          const totalW = pickedPool.entries.reduce((acc, c) => acc + c.weight, 0);
          let r = Math.random() * totalW;
          let picked = pickedPool.entries[0];
          for (const c of pickedPool.entries) {
            r -= c.weight;
            if (r <= 0) {
              picked = c;
              break;
            }
          }
          const target = picked.tribute;
          const reason = picked.reason;
          target.hasCapitolBounty = true;
          target.capitolBountyReason = reason;
          target.capitolBountyDaysActive = 0;
          target.capitolBountyEscalated = false;
          const livingAlliesCount = target.teamId
            ? getTeamMembers(state, target.teamId).filter((m) => m.alive && m.id !== target.id)
                .length
            : 0;
          const alliesNervousClause =
            livingAlliesCount >= 2
              ? `, and allies eye ${getPronouns(target).obj} nervously`
              : '';
          introLogs.push({
            id: nextId('log'),
            category: 'gamemaker',
            text: `Capitol Bounty Declared! Looking to stir the arena, the Gamemakers place a public bounty on ${target.name} (${reason})—eliminating ${getPronouns(target).obj} promises huge sponsor rewards${bountyFundRewardNote}${alliesNervousClause}!`,
            involvedIds: [target.id],
          });
        }
      }

      const queuedSweep = Boolean(state.gamemakerOverrides?.queueTrackerSweep);
      const anyCamouflaged = livingForTwists.some((t) => t.isCamouflaged);
      if (queuedSweep || ((anyCamouflaged || livingForTwists.length >= 6) && rollChance(0.035))) {
        if (queuedSweep && state.gamemakerOverrides) {
          state.gamemakerOverrides.queueTrackerSweep = false;
        }
        const sweptLocs: LocationId[] = queuedSweep
          ? ['cornucopia', 'forest', 'field', 'lake']
          : [pickRandom(['forest', 'field', 'lake'] as LocationId[])];
        const exposedNames: string[] = [];
        for (const t of livingForTwists) {
          if (sweptLocs.includes(t.location) && t.isCamouflaged) {
            t.isCamouflaged = false;
            exposedNames.push(t.name);
          }
        }
        dayStealthAdjust -= 0.12;
        setActiveArenaStealthBonus(dayStealthAdjust);
        const scopeLabel = queuedSweep
          ? 'the entire arena'
          : locText(state, sweptLocs[0]);
        introLogs.push({
          id: nextId('log'),
          category: 'gamemaker',
          text:
            exposedNames.length > 0
              ? `Capitol Tracker Sweep! Thermal recon drones roar over ${scopeLabel}, stripping camouflage from ${formatNameList(exposedNames)} and driving tributes into the open!`
              : `Capitol Tracker Sweep! Low-flying recon drones sweep ${scopeLabel} with blinding spotlights and sonic pings, flushing tributes from cover and spiking encounter odds today!`,
          involvedIds: livingForTwists
            .filter((t) => sweptLocs.includes(t.location))
            .map((t) => t.id),
        });
      }
    }

    // Check for Gamemaker-queued or organic "Two Victors from the Same District" rule change at start of Day
    if (!state.twoSameDistrictVictorsRuleActive && state.gamemakerOverrides?.queueTwoVictorRule) {
      state.twoSameDistrictVictorsRuleActive = true;
      state.gamemakerTwoVictorOutcome = state.gamemakerOverrides.queueTwoVictorRule;
      state.gamemakerOverrides.queueTwoVictorRule = null;
      introLogs.push({
        id: nextId('log'),
        category: 'gamemaker',
        text: `A stunning Gamemaker broadcast echoes across the arena: the rules have been changed! Two tributes from the same district may now win the Hunger Games together.`,
      });
    } else if (!state.twoSameDistrictVictorsRuleActive) {
      const livingDayStart = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t.alive);
      if (livingDayStart.length <= state.tributeOrder.length * 0.25) {
        const hasSameDistrictRomance = livingDayStart.some((t) => {
          const partnerIds =
            t.loverIds && t.loverIds.length > 0
              ? t.loverIds
              : t.loverId
                ? [t.loverId]
                : [];
          return partnerIds.some((pid) => {
            const lover = state.tributes[pid];
            return Boolean(lover && lover.alive && lover.district === t.district);
          });
        });
        if (hasSameDistrictRomance && rollChance(0.5)) {
          state.twoSameDistrictVictorsRuleActive = true;
          introLogs.push({
            id: nextId('log'),
            category: 'social',
            text: `A stunning announcement echoes across the arena: the Gamemakers have changed the rules! Two tributes from the same district may now win the Hunger Games together.`,
          });
        }
      }
    }

    // Beginning of Day: reset same-cycle Capitol highlight buffer and sync team nightlock awareness
    state.currentCycleHighlights = [];
    syncAllTeamsNightlockAwareness(state);

    // Beginning of Day: determine location changes for all parties first (skipped in single-location Original Capitol Arena)
    const arrivalLogsByLoc = createLocationLogBuckets(state);
    const barrierLogsByLoc = createLocationLogBuckets(state);
    if (!isOriginalCapitolArena(state)) {
      for (const movingParty of shuffle(getActiveParties(state))) {
        if (state.gameOver) break;
        handlePartyMovement(
          state,
          movingParty,
          arrivalLogsByLoc,
          barrierLogsByLoc,
          phaseLabel
        );
      }
    }

    const camoLogsByLoc = createLocationLogBuckets(state);
    if (!isOriginalCapitolArena(state)) {
      syncSleepingSyrupAndCamouflage(state, camoLogsByLoc);
    }
    syncAllTeamsNightlockAwareness(state);
    syncXavierTeamworkFlags(state);
    syncGreenLanternPhaseState(state);
    syncBatmanGothamPhaseState(state);

    const actedTributeIds = new Set<string>();
    const dayMainProcessedIds = new Set<string>();
    const heatwaveDrankIds = new Set<string>();

    const dayLocLogsByLoc = createLocationLogBuckets(state);

    if (isOriginalCapitolArena(state)) {
      // Original Capitol Arena (1st–9th Games): Pure 1-day single-location brawl until 2, 1, or 0 remain!
      const amphLogs = dayLocLogsByLoc.cornucopia;
      amphLogs.push({
        id: nextId('log'),
        category: 'arena',
        locationId: 'cornucopia',
        text: `THE CAPITOL AMPHITHEATER — NO ESCAPE! Under unforgiving daylight on the unbombed stone floor, the surviving tributes collide in relentless open-sand combat until the Games are decided!`,
        involvedIds: [],
      });
      let stallRounds = 0;
      for (let brawlRound = 0; brawlRound < 200; brawlRound++) {
        const aliveNow = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter((t) => t && t.alive);
        for (const t of aliveNow) {
          t.location = 'cornucopia';
        }
        for (const tm of Object.values(state.teams)) {
          tm.location = 'cornucopia';
        }
        if (state.gameOver || aliveNow.length <= 1) break;
        if (checkSameTeamOrEndgame(state, amphLogs, phaseLabel)) break;

        if (aliveNow.length === 2) {
          const [tA, tB] = aliveNow;
          const sameTeam = Boolean(tA.teamId && tA.teamId === tB.teamId);
          if (sameTeam) {
            if (checkSameTeamOrEndgame(state, amphLogs, phaseLabel)) break;
            const tmId = tA.teamId;
            tA.teamId = null;
            tB.teamId = null;
            if (tmId && state.teams[tmId]) delete state.teams[tmId];
          }
          resolveTeamVsTeamCombat(state, [tA], [tB], amphLogs, phaseLabel, {
            skipDefection: true,
            skipRivalDuel: true,
          });
          finalizePendingCriticalDeaths(state, amphLogs, phaseLabel);
          checkSameTeamOrEndgame(state, amphLogs, phaseLabel);
          if (!state.gameOver && tA.alive && tB.alive) {
            const aScore = tA.str + tA.dex + (WEAPONS[tA.weaponId]?.tier ?? 0) + Math.random() * 2;
            const bScore = tB.str + tB.dex + (WEAPONS[tB.weaponId]?.tier ?? 0) + Math.random() * 2;
            const winner = aScore >= bScore ? tA : tB;
            const loser = winner === tA ? tB : tA;
            amphLogs.push({
              id: nextId('log'),
              category: 'combat',
              locationId: 'cornucopia',
              text: `FINAL AMPHITHEATER CLASH! Exhausted and cornered on the open marble floor, ${winner.name} lands the decisive finishing blow against ${loser.name}!`,
              involvedIds: [winner.id, loser.id],
            });
            killTribute(
              state,
              loser,
              `slain by ${winner.name} in the final Capitol Amphitheater showdown`,
              phaseLabel,
              amphLogs,
              winner.id
            );
            checkSameTeamOrEndgame(state, amphLogs, phaseLabel);
          }
          break;
        }

        const activePartiesNow = shuffle(getActiveParties(state));
        if (activePartiesNow.length <= 1 && aliveNow.length > 2) {
          const loneTeamId = aliveNow[0].teamId;
          amphLogs.push({
            id: nextId('log'),
            category: 'social',
            locationId: 'cornucopia',
            text: `With no other rivals left standing in the Capitol Amphitheater, the last alliance shatters on the sand as former allies turn their weapons on one another!`,
            involvedIds: aliveNow.map((t) => t.id),
          });
          for (const t of aliveNow) t.teamId = null;
          if (loneTeamId && state.teams[loneTeamId]) delete state.teams[loneTeamId];
          continue;
        }

        const aliveBeforeRound = aliveNow.length;
        for (let i = 0; i + 1 < activePartiesNow.length; i += 2) {
          if (state.gameOver) break;
          const pA = activePartiesNow[i].filter((m) => m.alive);
          const pB = activePartiesNow[i + 1].filter((m) => m.alive);
          if (pA.length === 0 || pB.length === 0) continue;
          resolveTeamVsTeamCombat(state, pA, pB, amphLogs, phaseLabel, {
            skipDefection: false,
          });
          finalizePendingCriticalDeaths(state, amphLogs, phaseLabel);
          const remainingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
          if (remainingCount <= 2 || state.gameOver) break;
        }

        const aliveAfterRound = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter((t) => t && t.alive);
        if (aliveAfterRound.length >= aliveBeforeRound) {
          stallRounds += 1;
          if (stallRounds >= 3 && aliveAfterRound.length >= 2) {
            const pair = shuffle([...aliveAfterRound]).slice(0, 2);
            const [cA, cB] = pair;
            const aScore = cA.str + cA.dex + (WEAPONS[cA.weaponId]?.tier ?? 0) + Math.random() * 2;
            const bScore = cB.str + cB.dex + (WEAPONS[cB.weaponId]?.tier ?? 0) + Math.random() * 2;
            const winner = aScore >= bScore ? cA : cB;
            const loser = winner === cA ? cB : cA;
            amphLogs.push({
              id: nextId('log'),
              category: 'combat',
              locationId: 'cornucopia',
              text: `NO QUARTER ON THE SAND! With nowhere left to hide in the open amphitheater, ${winner.name} overtakes ${loser.name} and ends the stalemate with a lethal strike!`,
              involvedIds: [winner.id, loser.id],
            });
            killTribute(
              state,
              loser,
              `cut down by ${winner.name} in the relentless Capitol Amphitheater melee`,
              phaseLabel,
              amphLogs,
              winner.id
            );
            stallRounds = 0;
          }
        } else {
          stallRounds = 0;
        }
      }
    } else {
    // Pass 1: Process main daylight activities per location without letting tributes who relocate mid-Day act twice
    for (const loc of PHASE_LOCATION_ORDER) {
      const locLogs = dayLocLogsByLoc[loc];
      locLogs.push(...arrivalLogsByLoc[loc], ...barrierLogsByLoc[loc], ...camoLogsByLoc[loc]);

      // Day 1 Bloodbath mines check in the mine holder's current location
      if (dayNum === 1 && state.pendingMineHolderId) {
        const holder = state.tributes[state.pendingMineHolderId];
        if (!holder || !holder.alive) {
          state.pendingMineHolderId = null;
        } else if (holder.location === loc) {
          state.pendingMineHolderId = null;
          if (holder.int <= 1) {
            recordHazardEncounter(holder);
            locLogs.push({
              id: nextId('log'),
              category: 'hazard',
              text: `While attempting to arm the ${hubShortName(state)} mines at dawn, ${holder.name} mishandles the detonator and blows ${getPronouns(holder).refl} up!`,
              involvedIds: [holder.id],
            });
            destroyHalfItemsFromMineBlast(holder);
            killTribute(
              state,
              holder,
              'blew up trying to set up mines',
              phaseLabel,
              locLogs
            );
          } else {
            assignTrapToOwner(state, holder, 'mines');
            locLogs.push({
              id: nextId('log'),
              category: 'supply',
              text: `${holder.name} safely arms and conceals a perimeter of proximity mines around camp.`,
              involvedIds: [holder.id],
            });
          }
        }
      }

      // Resolve any pending inherited-mine explosions scheduled for this location
      if (!state.gameOver) {
        resolvePendingMineExplosionsForLoc(state, loc, locLogs, phaseLabel);
      }

      if (!state.gameOver) {
        // Snapshot tributes starting Day activities in this location (excluding anyone who already acted in an earlier location today)
        const tributesInLoc = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter((t) => t.alive && t.location === loc && !dayMainProcessedIds.has(t.id));
        const dayLocEligibleIds = new Set(tributesInLoc.map((t) => t.id));
        for (const t of tributesInLoc) dayMainProcessedIds.add(t.id);

        // Immediate medical treatments (bandages, ointment, antibiotics, antipsychotics) BEFORE insanity events
        const partiesBeforeInsanity = getActiveParties(state)
          .filter((p) => p[0].location === loc)
          .map((p) => p.filter((m) => dayLocEligibleIds.has(m.id)))
          .filter((p) => p.length > 0);
        for (const grp of partiesBeforeInsanity) {
          tryTreatAllCriticalInjuriesImmediate(state, grp, locLogs, phaseLabel);
        }

        const { mutteringIds, tempWanderedOffIds } = processPhaseInsanityEvents(
          state,
          tributesInLoc,
          phaseLabel,
          false,
          locLogs
        );
        const wanderedOriginTeamById = new Map<string, string | null>();
        for (const wId of tempWanderedOffIds) {
          wanderedOriginTeamById.set(wId, state.tributes[wId]?.teamId ?? null);
        }

        const partiesInLoc = shuffle(
          filterPartiesForPhase(
            getActiveParties(state)
              .filter((p) => p[0].location === loc)
              .map((p) => p.filter((m) => dayLocEligibleIds.has(m.id)))
              .filter((p) => p.length > 0),
            tempWanderedOffIds
          )
        );

        // STEP 1 (Lockstep): Rain water, weapon crafting, poison coating, camp/hunting splits, & day camp supply theft
        const isPostFinalShowdown = state.finalEventOccurred;
        const craftedIdsAll = new Set<string>();
        const campDefendersByOwnerKey = new Map<string, TributeState[]>();
        interface ActiveHuntingEntry {
          id: string;
          members: TributeState[];
          randResult?: RandomEncounterStepResult;
        }
        const huntingEntries: ActiveHuntingEntry[] = [];

        for (const party of partiesInLoc) {
          const aliveParty = party.filter(
            (p) =>
              p.alive &&
              !isCriticallyIncapacitated(state, p) &&
              !p.inTreeStandoffId &&
              !p.watchingTreeStandoffId &&
              (p.arcticQuarantinedPhases ?? 0) <= 0 &&
              !isTributeInZion(p)
          );
          if (aliveParty.length === 0) continue;

          if (isRaining && aliveParty.some((m) => m.int >= 1)) {
            for (const m of aliveParty) addWaterToTribute(m, 0.5, true);
          }

          if (isPostFinalShowdown) {
            tryCoatPartyWeaponsWithPoison(state, aliveParty, locLogs);
            huntingEntries.push({
              id: nextId('hunt'),
              members: aliveParty,
            });
            continue;
          }

          const craftedIds = handleDayCrafting(state, aliveParty, locLogs);
          for (const cid of craftedIds) craftedIdsAll.add(cid);
          if (craftedIds.size > 0) refreshAllTributePeaks(state);

          tryCoatPartyWeaponsWithPoison(state, aliveParty, locLogs);

          const split = splitPartyIntoCampAndHuntingGroups(state, aliveParty, locLogs);

          // Check Day Camp Supply Theft betrayal if a team left campers behind while hunters are out
          let finalCampMembers = split.campMembers;
          const allHuntersFlat = split.huntingGroups.flat();
          if (
            split.teamId &&
            state.teams[split.teamId] &&
            finalCampMembers.length > 0 &&
            allHuntersFlat.length > 0 &&
            !state.gameOver
          ) {
            const dayTheftLogStart = locLogs.length;
            const prevDayBetrayalLen = state.betrayalHistory.length;
            const theftRes = attemptDayCampSupplyTheftBetrayal(
              state,
              state.teams[split.teamId],
              finalCampMembers,
              allHuntersFlat,
              dayNum,
              locLogs,
              phaseLabel,
              (partyA, partyB) => {
                resolveTeamVsTeamCombat(state, partyA, partyB, locLogs, phaseLabel, {
                  fromTeammates: true,
                });
              },
              (thieves, chasers) => {
                resolveChaseWithOptionalTrapLure(state, thieves, chasers, locLogs, phaseLabel);
              }
            );
            const dayBetrayerIdSet = new Set<string>(theftRes.thiefIds);
            for (let bi = prevDayBetrayalLen; bi < state.betrayalHistory.length; bi++) {
              dayBetrayerIdSet.add(state.betrayalHistory[bi].betrayerId);
            }
            for (let li = dayTheftLogStart; li < locLogs.length; li++) {
              if (locLogs[li].category === 'social') {
                locLogs[li].category = 'betrayal';
              }
              if (locLogs[li].category === 'betrayal' && dayBetrayerIdSet.size > 0) {
                const matched = Array.from(dayBetrayerIdSet).filter(
                  (id) =>
                    locLogs[li].involvedIds?.includes(id) ||
                    (state.tributes[id] && locLogs[li].text.includes(state.tributes[id].name))
                );
                if (matched.length > 0) {
                  locLogs[li].betrayerIds = Array.from(
                    new Set([...(locLogs[li].betrayerIds ?? []), ...matched])
                  );
                }
              }
            }
            if (theftRes.betrayed) {
              const thiefSet = new Set(theftRes.thiefIds);
              finalCampMembers = finalCampMembers.filter(
                (m) => m.alive && !thiefSet.has(m.id)
              );
              // Surviving thieves who stayed in this location become their own hunting group
              const aliveThievesInLoc = theftRes.thiefIds
                .map((id) => state.tributes[id])
                .filter(
                  (t): t is TributeState =>
                    Boolean(t && t.alive && t.location === loc && !isCriticallyIncapacitated(state, t))
                );
              if (aliveThievesInLoc.length > 0) {
                huntingEntries.push({
                  id: nextId('hunt'),
                  members: aliveThievesInLoc,
                });
              }
            }
          }

          const ownerKey = split.teamId ?? `solo_${aliveParty[0].id}`;
          if (finalCampMembers.length > 0) {
            campDefendersByOwnerKey.set(ownerKey, finalCampMembers);
          }
          for (const hg of split.huntingGroups) {
            const aliveHg = hg.filter(
              (m) => m.alive && m.location === loc && !isCriticallyIncapacitated(state, m)
            );
            if (aliveHg.length > 0) {
              huntingEntries.push({
                id: nextId('hunt'),
                members: aliveHg,
              });
            }
          }
        }

        // Helper to build targetable roaming parties (other hunting subgroups + wandered-off solos; NOT camp groups)
        const buildOtherHuntingPartiesFor = (actingEntry: ActiveHuntingEntry): TributeState[][] => {
          const actingAlive = actingEntry.members.filter((m) => m.alive && m.location === loc);
          const actingAnchor = actingAlive[0];
          const actingIds = new Set(actingAlive.map((m) => m.id));
          const actingTeamIds = new Set(
            actingAlive.map((m) => m.teamId).filter((id): id is string => Boolean(id))
          );
          const others: TributeState[][] = [];
          for (const otherEntry of huntingEntries) {
            if (otherEntry.id === actingEntry.id) continue;
            const otherAlive = otherEntry.members.filter(
              (m) =>
                m.alive &&
                m.location === loc &&
                !actingIds.has(m.id) &&
                !(m.teamId !== null && actingTeamIds.has(m.teamId)) &&
                (!actingAnchor || sameLabyrinthRing(state, actingAnchor, m))
            );
            if (otherAlive.length > 0) others.push(otherAlive);
          }
          // Add temporarily wandered-off tributes as solo encounter targets
          for (const [wId, origTeamId] of wanderedOriginTeamById.entries()) {
            const w = state.tributes[wId];
            if (!w || !w.alive || w.location !== loc) continue;
            if (w.teamId !== origTeamId) continue;
            if (actingIds.has(w.id)) continue;
            if (w.teamId !== null && actingTeamIds.has(w.teamId)) continue;
            if (actingAnchor && !sameLabyrinthRing(state, actingAnchor, w)) continue;
            others.push([w]);
          }
          return others;
        };

        // Reorganize any teams in this location whose membership changed (e.g., via merging or joining)
        // so camp guards & hunting parties stay accurate for all subsequent encounters today.
        const reorganizeChangedTeamsForDay = (changedTeamIds: Set<string>) => {
          if (changedTeamIds.size === 0 || state.gameOver) return;
          for (const teamId of changedTeamIds) {
            if (!state.teams[teamId]) continue;
            const teamMembersInLoc = getTeamMembers(state, teamId).filter(
              (m) =>
                m.alive &&
                m.location === loc &&
                !isCriticallyIncapacitated(state, m) &&
                !tempWanderedOffIds.has(m.id) &&
                !m.inTreeStandoffId &&
                !m.watchingTreeStandoffId &&
                (m.arcticQuarantinedPhases ?? 0) <= 0 &&
                !isTributeInZion(m)
            );
            const teamMemberIds = new Set(teamMembersInLoc.map((m) => m.id));

            // Collect any members who were already guarding camp before the merge
            const existingCampIds = new Set<string>();
            for (const [key, defenders] of Array.from(campDefendersByOwnerKey.entries())) {
              const kept: TributeState[] = [];
              for (const d of defenders) {
                if (teamMemberIds.has(d.id)) {
                  existingCampIds.add(d.id);
                } else if (d.alive && d.location === loc) {
                  kept.push(d);
                }
              }
              if (kept.length === 0 || key === teamId) {
                campDefendersByOwnerKey.delete(key);
              } else {
                campDefendersByOwnerKey.set(key, kept);
              }
            }

            // Remove members of this merged team from stale pre-merge hunting entries
            for (let i = huntingEntries.length - 1; i >= 0; i--) {
              huntingEntries[i].members = huntingEntries[i].members.filter(
                (m) => m.alive && m.location === loc && !teamMemberIds.has(m.id)
              );
              if (huntingEntries[i].members.length === 0) {
                huntingEntries.splice(i, 1);
              }
            }

            if (teamMembersInLoc.length === 0) continue;

            if (isPostFinalShowdown || teamMembersInLoc.length === 1) {
              for (const m of teamMembersInLoc) {
                m.currentSubgroupId = undefined;
                m.separatedFromTeam = false;
                m.temporaryLeaderId = undefined;
              }
              huntingEntries.push({
                id: nextId('hunt'),
                members: teamMembersInLoc,
              });
              continue;
            }

            const split = splitPartyIntoCampAndHuntingGroups(
              state,
              teamMembersInLoc,
              locLogs,
              { existingCampIds, mergeReorgLog: true }
            );
            if (split.campMembers.length > 0) {
              campDefendersByOwnerKey.set(teamId, split.campMembers);
            }
            for (const hg of split.huntingGroups) {
              const aliveHg = hg.filter(
                (m) => m.alive && m.location === loc && !isCriticallyIncapacitated(state, m)
              );
              if (aliveHg.length > 0) {
                huntingEntries.push({
                  id: nextId('hunt'),
                  members: aliveHg,
                });
              }
            }
          }
        };

        // STEP 2 (Lockstep): All hunting groups & solos take turns rolling random encounters (skipped in post-Final-Event showdown)
        if (!isPostFinalShowdown) {
          const processedStep2Ids = new Set<string>();
          const step2Queue = shuffle([...huntingEntries]);
          for (const entry of step2Queue) {
            if (state.gameOver) break;
            if (processedStep2Ids.has(entry.id)) continue;
            processedStep2Ids.add(entry.id);
            const aliveParty = entry.members.filter(
              (p) => p.alive && p.location === loc && !isCriticallyIncapacitated(state, p)
            );
            if (aliveParty.length === 0) continue;

            const beforeSnap = snapshotTeamMembershipsInLoc(state, loc);
            // Regular biomes use 1 random encounter roll per Day; Clockwork Archipelago Breakout mode keeps 2-3 passes to pace its compressed Night 6-10 window.
            const isArchBreakoutDayRand =
              state.config.arenaThemeId === 'archipelago' &&
              (state.config.archipelagoMode ?? 'breakout') === 'breakout';
            const maxDayRandPasses = isArchBreakoutDayRand
              ? state.isBloodMoon || state.config.randomEncounterChance >= 35
                ? 3
                : 2
              : state.isBloodMoon || state.config.randomEncounterChance >= 35
              ? 2
              : 1;
            const seenDayRandKinds: NonNullable<RandomEncounterPreRoll['kind']>[] = [];
            let mergedRand: RandomEncounterStepResult = {
              skipFoodHunting: false,
              forcedMutualSpot: false,
              hasTrackerJackers: false,
              avoidTargetIds: [],
            };
            let firstPassWasGood = false;

            for (let pass = 0; pass < maxDayRandPasses; pass++) {
              if (state.gameOver) break;
              const currentAliveParty = entry.members.filter(
                (p) => p.alive && p.location === loc && !isCriticallyIncapacitated(state, p)
              );
              if (currentAliveParty.length === 0) break;
              const otherHunting = buildOtherHuntingPartiesFor(entry);
              const campTargets = buildCampTargetsInLoc(
                state,
                loc,
                currentAliveParty,
                campDefendersByOwnerKey
              );
              const preRoll = preRollRandomEncounter(
                state,
                currentAliveParty,
                otherHunting,
                campTargets,
                pass === 0
                  ? undefined
                  : {
                      probMultiplier: pass === 1 ? 0.65 : 0.45,
                      excludeKinds: seenDayRandKinds,
                      hazardBias: firstPassWasGood,
                    }
              );
              if (!preRoll.occurred) {
                if (pass === 0) {
                  mergedRand = resolveRandomEncounterForParty(
                    state,
                    currentAliveParty,
                    preRoll,
                    locLogs,
                    phaseLabel
                  );
                }
                continue;
              }
              if (preRoll.kind) seenDayRandKinds.push(preRoll.kind);
              if (pass === 0) firstPassWasGood = preRoll.isGood;
              const stepRes = resolveRandomEncounterForParty(
                state,
                currentAliveParty,
                preRoll,
                locLogs,
                phaseLabel
              );
              mergedRand = {
                skipFoodHunting: mergedRand.skipFoodHunting || stepRes.skipFoodHunting,
                forcedMutualSpot: mergedRand.forcedMutualSpot || stepRes.forcedMutualSpot,
                hasTrackerJackers: mergedRand.hasTrackerJackers || stepRes.hasTrackerJackers,
                queuedCampEncounter: mergedRand.queuedCampEncounter ?? stepRes.queuedCampEncounter,
                avoidTargetIds: Array.from(
                  new Set([...(mergedRand.avoidTargetIds ?? []), ...(stepRes.avoidTargetIds ?? [])])
                ),
              };
            }
            entry.randResult = mergedRand;
            const changedTeams = findChangedTeamIdsInLoc(state, loc, beforeSnap);
            if (changedTeams.size > 0) {
              reorganizeChangedTeamsForDay(changedTeams);
            }
          }

          // Also resolve any remaining Gamemaker-queued encounters targeting daytime camp guards or crafters in this location!
          if (!state.gameOver && (state.gamemakerOverrides?.queuedEncounters?.length ?? 0) > 0) {
            const remainingQueued = [...(state.gamemakerOverrides?.queuedEncounters ?? [])];
            for (const q of remainingQueued) {
              if (state.gameOver) break;
              const qt = state.tributes[q.tributeId];
              if (!qt || !qt.alive || qt.location !== loc || isCriticallyIncapacitated(state, qt)) {
                continue;
              }
              // Check if still present in queue (wasn't already consumed by a hunting entry above)
              if (!(state.gamemakerOverrides?.queuedEncounters ?? []).some((e) => e.id === q.id)) {
                continue;
              }
              const ownerKey = qt.teamId ?? `solo_${qt.id}`;
              const defenders = (campDefendersByOwnerKey.get(ownerKey) ?? [qt]).filter(
                (m) => m.alive && m.location === loc && !isCriticallyIncapacitated(state, m)
              );
              const targetParty = defenders.length > 0 ? defenders : [qt];
              const otherTargets = buildOtherTargetablePartiesInLoc(
                state,
                loc,
                targetParty,
                wanderedOriginTeamById
              );
              const preRoll = preRollRandomEncounter(state, targetParty, otherTargets);
              resolveRandomEncounterForParty(state, targetParty, preRoll, locLogs, phaseLabel);
            }
          }

          // Non-combat rivalry action: a cunning rival sneaks in and sabotages a hated rival's camp trap
          if (!state.gameOver) {
            const trappedOwners = state.tributeOrder
              .map((id) => state.tributes[id])
              .filter(
                (t) =>
                  t.alive &&
                  t.location === loc &&
                  t.trap !== null &&
                  t.trap !== 'mines'
              );
            for (const owner of trappedOwners) {
              const rivalSaboteurs = state.tributeOrder
                .map((id) => state.tributes[id])
                .filter(
                  (r) =>
                    r.alive &&
                    r.location === loc &&
                    r.id !== owner.id &&
                    !(r.teamId && r.teamId === owner.teamId) &&
                    !isCriticallyIncapacitated(state, r) &&
                    sameLabyrinthRing(state, r, owner) &&
                    r.int >= 2 &&
                    r.hatedTributes.some((h) => h.targetId === owner.id)
                );
              if (rivalSaboteurs.length > 0 && rollChance(0.14)) {
                const saboteur = pickRandom(rivalSaboteurs);
                const oldTrap = owner.trap;
                owner.trap = null;
                locLogs.push({
                  id: nextId('log'),
                  category: 'social',
                  text: `Spotting ${owner.name}'s concealed ${oldTrap} trap in ${locText(state, loc)}, bitter rival ${saboteur.name} quietly jams the trigger and ruins the snare without being seen.`,
                  involvedIds: [saboteur.id, owner.id],
                });
              }
            }
          }
        }

        // STEP 3 (Lockstep): Heatwave drinking, plus per-team food & water hunting (hunting skipped in post-Final-Event showdown)
        if (!state.gameOver) {
          const skipFoodHuntingIds = new Set<string>();
          for (const entry of huntingEntries) {
            if (entry.randResult?.skipFoodHunting) {
              for (const m of entry.members) skipFoodHuntingIds.add(m.id);
            }
          }

          const fullPartiesForGathering = shuffle(
            filterPartiesForPhase(
              getActiveParties(state)
                .filter((p) => p[0].location === loc)
                .map((p) => p.filter((m) => dayLocEligibleIds.has(m.id)))
                .filter((p) => p.length > 0),
              tempWanderedOffIds
            )
          );

          for (const fullParty of fullPartiesForGathering) {
            if (state.gameOver) break;
            const aliveInLoc = fullParty.filter(
              (m) =>
                m.alive &&
                m.location === loc &&
                !m.inTreeStandoffId &&
                !m.watchingTreeStandoffId &&
                (m.arcticQuarantinedPhases ?? 0) <= 0 &&
                !isTributeInZion(m)
            );
            if (aliveInLoc.length === 0) continue;

            if (isHeatwave) {
              const needDrink = aliveInLoc.filter(
                (m) =>
                  m.alive &&
                  !isCriticallyIncapacitated(state, m) &&
                  !heatwaveDrankIds.has(m.id)
              );
              if (needDrink.length > 0) {
                processHeatwaveDayDrinking(state, needDrink, locLogs, phaseLabel);
                for (const m of needDrink) heatwaveDrankIds.add(m.id);
              }
            }

            if (isPostFinalShowdown) continue;

            const stillAliveInLoc = aliveInLoc.filter((m) => m.alive && m.location === loc);
            if (stillAliveInLoc.length === 0) continue;

            handleDayFoodHunting(
              state,
              stillAliveInLoc,
              craftedIdsAll,
              skipFoodHuntingIds,
              locLogs,
              isFoggy,
              isTundraDaySnow
            );
            handleDayWaterHunting(state, stillAliveInLoc, locLogs);
          }
        }

        // STEP 4 (Lockstep): All hunting groups & solos hunt for tributes (including queued occupied-camp encounters)
        if (!state.gameOver) {
          const processedStep4EntryIds = new Set<string>();
          const step4Order = shuffle([...huntingEntries]);
          let step4Cursor = 0;
          while (step4Cursor < step4Order.length && !state.gameOver) {
            const entry = step4Order[step4Cursor++];
            if (processedStep4EntryIds.has(entry.id)) continue;
            processedStep4EntryIds.add(entry.id);

            const currentMembers = entry.members.filter(
              (p) => p.alive && p.location === loc && !isCriticallyIncapacitated(state, p)
            );
            if (currentMembers.length === 0) continue;
            // If this subgroup already had members act (e.g. merged with an acting party), do not run a fragmented half-team turn
            if (currentMembers.some((p) => actedTributeIds.has(p.id))) {
              for (const m of currentMembers) actedTributeIds.add(m.id);
              continue;
            }
            const aliveParty = currentMembers;
            for (const m of aliveParty) actedTributeIds.add(m.id);

            // Refresh queued camp encounter defenders in case the target camp team reorganized after a merge
            let forcedCamp = entry.randResult?.queuedCampEncounter;
            if (forcedCamp) {
              const refreshedCampDefenders =
                forcedCamp.campTeamId && campDefendersByOwnerKey.has(forcedCamp.campTeamId)
                  ? campDefendersByOwnerKey.get(forcedCamp.campTeamId)!
                  : forcedCamp.defenders;
              const actingTeamSet = new Set(
                aliveParty.map((m) => m.teamId).filter((id): id is string => Boolean(id))
              );
              const validDefenders = refreshedCampDefenders.filter(
                (d) =>
                  d.alive &&
                  d.location === loc &&
                  !(d.teamId !== null && actingTeamSet.has(d.teamId))
              );
              forcedCamp =
                validDefenders.length > 0
                  ? { ...forcedCamp, defenders: validDefenders }
                  : undefined;
            }

            const beforeSnap = snapshotTeamMembershipsInLoc(state, loc);
            if (!isCapitolSiegeMode(state)) {
              // Regular biomes use 1 tribute encounter roll per Day; Clockwork Archipelago Breakout mode keeps 2-3 passes for its Night 6-10 pacing.
              const isArchBreakoutDayEnc =
                state.config.arenaThemeId === 'archipelago' &&
                (state.config.archipelagoMode ?? 'breakout') === 'breakout';
              const maxDayEncPasses = isArchBreakoutDayEnc
                ? isPostFinalShowdown || state.isBloodMoon || state.config.tributeEncounterChance >= 35
                  ? 3
                  : 2
                : isPostFinalShowdown || state.isBloodMoon || state.config.tributeEncounterChance >= 35
                ? 2
                : 1;
              const metInDayIds = new Set<string>();
              for (let encPass = 0; encPass < maxDayEncPasses; encPass++) {
                if (state.gameOver) break;
                const liveActing = aliveParty.filter(
                  (m) => m.alive && m.location === loc && !isCriticallyIncapacitated(state, m)
                );
                if (liveActing.length === 0) break;
                const otherHunting = buildOtherHuntingPartiesFor(entry).filter(
                  (op) => !op.some((m) => metInDayIds.has(m.id))
                );
                if (otherHunting.length === 0 && !(encPass === 0 && forcedCamp)) break;
                const encRes = resolveTributeEncounterForParty(
                  state,
                  liveActing,
                  otherHunting,
                  locLogs,
                  phaseLabel,
                  {
                    forcedMutualSpot: encPass === 0 ? entry.randResult?.forcedMutualSpot : false,
                    hasTrackerJackers: encPass === 0 ? entry.randResult?.hasTrackerJackers : false,
                    forcedCampEncounter: encPass === 0 ? forcedCamp : undefined,
                    nightFireOptions: {
                      isNight: false,
                      fireLitTributeIds: new Set<string>(),
                      mutteringTributeIds: mutteringIds,
                    },
                  }
                );
                for (const oid of encRes.encounteredIds) metInDayIds.add(oid);
                if (!encRes.ranIntoAnotherParty && !rollChance(0.25)) break;
              }
            }
            const changedTeams = findChangedTeamIdsInLoc(state, loc, beforeSnap);
            if (changedTeams.size > 0) {
              const prevEntryIds = new Set(huntingEntries.map((e) => e.id));
              reorganizeChangedTeamsForDay(changedTeams);
              // Enqueue any brand-new unacted hunting subgroups formed by a large merge
              for (const ne of huntingEntries) {
                if (!prevEntryIds.has(ne.id) && !ne.members.some((m) => actedTributeIds.has(m.id))) {
                  step4Order.push(ne);
                }
              }
            }
          }
        }

        // Resolve any Forest tree-climbing standoffs after location combat finishes
        if (!state.gameOver) {
          resolvePendingTreeStandoffsPostCombat(state, loc, locLogs, phaseLabel);
        }
      }
    }

    // Pass 2 (End of Day): Thunderstorm lightning, regrouping, remaining heatwave drinking, and half-day healing
    // Run after all locations finish Pass 1 so tributes who relocated mid-Day are processed exactly once in their final location
    if (!state.gameOver) {
      for (const loc of PHASE_LOCATION_ORDER) {
        if (state.gameOver) break;
        const locLogs = dayLocLogsByLoc[loc];

        // Thunderstorm lightning (or Tundra hailstorm strike) check across everyone still in this location
        if (isThunderstorm && !state.gameOver) {
          const stormTributes = state.tributeOrder
            .map((id) => state.tributes[id])
            .filter((t) => t.alive && t.location === loc && !isTributeInZion(t));
          for (const m of stormTributes) {
            if (m.alive && rollChance(getLightningStrikeChance(getKarmaLuckScore(m)))) {
              recordHazardEncounter(m);
              if (theme.id === 'tundra') {
                locLogs.push({
                  id: nextId('log'),
                  category: 'weather',
                  text: `A massive, jagged hailstone rockets down from the hailstorm and strikes ${m.name} dead!`,
                  involvedIds: [m.id],
                });
                killTribute(
                  state,
                  m,
                  'struck dead by giant hailstones during a hailstorm',
                  phaseLabel,
                  locLogs
                );
              } else {
                recordLightningStrike(m, phaseLabel);
                locLogs.push({
                  id: nextId('log'),
                  category: 'weather',
                  text: `A sudden bolt of lightning arcs down from the storm and strikes ${m.name} dead!`,
                  involvedIds: [m.id],
                });
                killTribute(
                  state,
                  m,
                  'struck by lightning during a thunderstorm',
                  phaseLabel,
                  locLogs
                );
              }
            }
          }
        }

        // STEP 5 (Regroup): Reunite split teams & wandered-off members, flush deferred psych damage, & treat urgent wounds
        if (!state.gameOver) {
          const regroupingInLoc = state.tributeOrder
            .map((id) => state.tributes[id])
            .filter((t) => t.alive && t.location === loc);
          for (const t of regroupingInLoc) {
            t.lastHuntingSubgroupId = t.currentSubgroupId ?? null;
            t.separatedFromTeam = false;
            t.currentSubgroupId = undefined;
            t.temporaryLeaderId = undefined;
          }
          flushDeferredRegroupPsych(state, regroupingInLoc, locLogs, phaseLabel);
          const regroupedParties = getActiveParties(state).filter(
            (p) => p[0].location === loc
          );
          for (const grp of regroupedParties) {
            tryTreatAllCriticalInjuriesImmediate(state, grp, locLogs, phaseLabel);
          }
        }

        // Ensure any remaining living non-incapacitated tributes in this location (e.g. campers) still drink during a heatwave
        if (isHeatwave && !state.gameOver) {
          const remainingForHeatwave = getActiveParties(state)
            .filter((p) => p[0].location === loc)
            .map((p) =>
              p.filter(
                (m) =>
                  m.alive &&
                  !isCriticallyIncapacitated(state, m) &&
                  !heatwaveDrankIds.has(m.id)
              )
            )
            .filter((p) => p.length > 0);
          for (const grp of remainingForHeatwave) {
            processHeatwaveDayDrinking(state, grp, locLogs, phaseLabel);
            for (const m of grp) heatwaveDrankIds.add(m.id);
          }
        }

        if (!state.gameOver) {
          // Daytime Tundra snowfall chill check for weakened, uncloaked tributes
          if (isTundraDaySnow) {
            const snowExposed = state.tributeOrder
              .map((id) => state.tributes[id])
              .filter(
                (t) =>
                  t.alive &&
                  t.location === loc &&
                  !t.hasFurCloak &&
                  (ARMORS[t.armorId]?.tier ?? 0) < 2 &&
                  t.criticalInjuries.length >= 1 &&
                  !t.criticalInjuries.some(
                    (c) => c.kind === 'illness' && c.illnessSubtype === 'hypothermia'
                  )
              );
            for (const m of snowExposed) {
              if (rollChance(0.1)) {
                locLogs.push({
                  id: nextId('log'),
                  category: 'weather',
                  text: `Already weakened and lacking insulated gear, ${m.name} succumbs to the biting daytime snowfall and develops hypothermia.`,
                  involvedIds: [m.id],
                });
                applyCriticalInjury(
                  state,
                  m,
                  {
                    id: nextId('inj'),
                    kind: 'illness',
                    illnessSubtype: 'hypothermia',
                    daysRemaining: getIllnessDuration(m.initialStr),
                  },
                  locLogs,
                  phaseLabel,
                  undefined,
                  true
                );
              }
            }
            tryTreatAllCriticalInjuriesImmediate(
              state,
              snowExposed.filter((m) => m.alive),
              locLogs,
              phaseLabel
            );
          }
          processHealingHalfDay(state, locLogs, phaseLabel, loc);
        }
      }
    }
    } // end else (!isOriginalCapitolArena)

    if (!state.gameOver) {
      finalizePendingCriticalDeaths(
        state,
        outroLogs,
        phaseLabel,
        undefined,
        (allies, fallen, targetLogs) =>
          lootDefeatedLosers(state, allies, fallen, targetLogs ?? outroLogs, phaseLabel),
        dayLocLogsByLoc
      );
    }

    // Deep biome special systems for Day phase: Godzilla sector hazards, Arctic Thing, & Superpower Evolutions (disabled in Original Capitol Arena)
    const dayKaijuBannerKey: string | undefined = undefined;
    const dayKaijuTitle: string | undefined = undefined;
    if (!state.gameOver && !isOriginalCapitolArena(state)) {
      // Field Medic passive: small chance during daytime foraging to craft an improvised bandage
      for (const tid of state.tributeOrder) {
        const med = state.tributes[tid];
        if (!med || !med.alive || !med.evolvingTraits?.includes('field_medic')) continue;
        if (rollChance(0.10)) {
          med.bandages += 1;
          (dayLocLogsByLoc[med.location] ?? outroLogs).push({
            id: nextId('log'),
            category: 'medical',
            text: `Field Medic: While foraging in ${locText(state, med.location)}, ${med.name} gathers clean cloth and antiseptic leaves to craft an improvised bandage.`,
            involvedIds: [med.id],
          });
        }
      }

      // Run location-scoped dynamic drama events first so all dayLocLogsByLoc entries
      // conclude before any outroLogs hazards (Kaiju, Arctic Thing, biome effects) execute.
      runDynamicDramaPhaseEvents(
        state,
        false,
        dayNum,
        phaseLabel,
        dayLocLogsByLoc,
        introLogs,
        outroLogs,
        {
          kill: (v, cause, killerId) =>
            killTribute(state, v, cause, phaseLabel, dayLocLogsByLoc[v.location] ?? outroLogs, killerId),
          injure: (v, kind, textFn) =>
            applyKaijuCriticalInjury(
              state,
              v,
              kind,
              textFn,
              dayLocLogsByLoc[v.location] ?? outroLogs,
              phaseLabel
            ),
          resolveHostageAmbushCombat: (captorParty, allyParty, _hostage, locLogs) => {
            resolveTeamVsTeamCombat(state, captorParty, allyParty, locLogs, phaseLabel, {
              skipDefection: true,
              skipRivalDuel: true,
            });
          },
        }
      );
      if (!state.gameOver) {
        finalizePendingCriticalDeaths(state, outroLogs, phaseLabel);
      }
    }

    if (!state.gameOver) {
      const gzHazardLogs: LogEntry[] = [];
      state.deferImmediateMedicalTreatment = true;
      runGodzillaSectorHazards(
        state,
        Math.random,
        () => nextId('log'),
        gzHazardLogs,
        {
          kill: (v, cause) => {
            const startIdx = gzHazardLogs.length;
            killTribute(state, v, cause, phaseLabel, gzHazardLogs);
            for (let i = startIdx; i < gzHazardLogs.length; i++) {
              if (!gzHazardLogs[i].locationId) gzHazardLogs[i].locationId = v.location;
            }
          },
          injure: (v, kind, textFn) => {
            const startIdx = gzHazardLogs.length;
            applyKaijuCriticalInjury(state, v, kind, textFn, gzHazardLogs, phaseLabel);
            for (let i = startIdx; i < gzHazardLogs.length; i++) {
              if (!gzHazardLogs[i].locationId) gzHazardLogs[i].locationId = v.location;
            }
          },
        },
        phaseLabel
      );
      state.deferImmediateMedicalTreatment = false;
      if (gzHazardLogs.length > 0) {
        routeLogsToLocationBuckets(state, gzHazardLogs, dayLocLogsByLoc, outroLogs);
        finalizePendingCriticalDeaths(state, outroLogs, phaseLabel);
        tryTreatAllCriticalInjuriesImmediate(
          state,
          state.tributeOrder.map((id) => state.tributes[id]).filter((t) => t && t.alive),
          outroLogs,
          phaseLabel
        );
      }
      if (state.config.arenaThemeId === 'godzilla_tokyo') {
        for (const id of state.tributeOrder) {
          const t = state.tributes[id];
          if (t) refreshTributeBiomeTags(t);
        }
      }

      if (!state.gameOver) {
        const thingLogs = processArcticThingPhase(
          state,
          phaseLabel,
          false,
          Math.random,
          () => nextId('log'),
          buildArcticThingCallbacks(state)
        );
        routeLogsToLocationBuckets(state, thingLogs, dayLocLogsByLoc, outroLogs);
      }

      if (!state.gameOver) {
        const pwMechLogs = processSuperpowerPhaseMechanics(
          state,
          false,
          Math.random,
          () => nextId('log')
        );
        routeLogsToLocationBuckets(state, pwMechLogs, dayLocLogsByLoc, outroLogs);
        const comicLogs = processComicUniversePhase(
          state,
          false,
          Math.random,
          () => nextId('log'),
          (v, cause, targetLogs) =>
            killTribute(
              state,
              v,
              cause,
              phaseLabel,
              targetLogs ?? dayLocLogsByLoc[v.location] ?? outroLogs
            )
        );
        routeLogsToLocationBuckets(state, comicLogs, dayLocLogsByLoc, outroLogs);
        const evoLogs = tryEvolveSuperpowersForPhase(state, Math.random, () => nextId('log'));
        routeLogsToLocationBuckets(state, evoLogs, dayLocLogsByLoc, outroLogs);
      }

      if (!state.gameOver && !isOriginalCapitolArena(state)) {
        const biomePhaseLogs = processBiomePhaseEffects(
          state,
          'day',
          dayNum,
          Math.random,
          () => nextId('log'),
          (v, cause, killerId, targetLogs) =>
            killTribute(state, v, cause, phaseLabel, targetLogs, killerId ?? undefined),
          false,
          (v, inj, targetLogs) => applyCriticalInjury(state, v, inj, targetLogs, phaseLabel)
        );
        if (biomePhaseLogs.length > 0) {
          routeLogsToLocationBuckets(state, biomePhaseLogs, dayLocLogsByLoc, outroLogs);
        }
      }
      // Enforce critical injury incapacitation/death threshold across ALL biome hazards & special events
      {
        const critLimit = Math.max(1, state.config.criticalInjuryLimit ?? 3);
        let flaggedAny = false;
        for (const id of state.tributeOrder) {
          const t = state.tributes[id];
          if (t && t.alive && t.criticalInjuries.length >= critLimit && !t.pendingCriticalDeath) {
            t.pendingCriticalDeath = true;
            flaggedAny = true;
          }
        }
        if (flaggedAny) {
          const sweepLogs: LogEntry[] = [];
          finalizePendingCriticalDeaths(state, sweepLogs, phaseLabel);
          if (sweepLogs.length > 0) {
            routeLogsToLocationBuckets(state, sweepLogs, dayLocLogsByLoc, outroLogs);
          }
        }
      }
    }

    if (state.biomeSystemState?.swPendingDeedLogs?.length) {
      const pending = state.biomeSystemState.swPendingDeedLogs.splice(0);
      routeLogsToLocationBuckets(state, pending, dayLocLogsByLoc, outroLogs);
    }
    if (state.pendingCharacterLogs?.length) {
      const pendingChar = state.pendingCharacterLogs.splice(0);
      routeLogsToLocationBuckets(state, pendingChar, dayLocLogsByLoc, outroLogs);
    }

    const dayEnded = checkSameTeamOrEndgame(state, outroLogs, phaseLabel);
    endDeferredRespectsAndFlush(
      state,
      outroLogs,
      undefined,
      outroLogs.length > 0 ? undefined : dayLocLogsByLoc
    );

    annotateCrossLocationTransitions(state, dayLocLogsByLoc);
    for (const loc of PHASE_LOCATION_ORDER) {
      if (dayLocLogsByLoc[loc].length > 0) {
        consolidateFallenLootLogs(dayLocLogsByLoc[loc]);
        locationSections.push({ location: loc, entries: dayLocLogsByLoc[loc] });
      }
    }

    syncStorylinesAfterPhase(state, outroLogs, phaseLabel, {
      awardPhaseBuzz: true,
      allowBroadcasts: !state.gameOver,
    });
    ensureVictorAnnouncementLogged(state, outroLogs, locationSections);
    refreshAllTributePeaks(state);

    if (dayEnded) {
      state.pendingPhase =
        state.deathsThisCycle.length > 0
          ? { type: 'fallen', dayNumber: dayNum }
          : { type: 'results' };
    } else {
      state.pendingPhase = { type: 'night', dayNumber: dayNum };
    }

    const entries = [
      ...introLogs,
      ...locationSections.flatMap((s) => s.entries),
      ...outroLogs,
    ];

    const activeHolodeckDay =
      state.config.arenaThemeId === 'star_trek_enterprise'
        ? getActiveHolodeckProgram(state)
        : null;

    syncGreenLanternPhaseState(state);
    syncAllLabyrinthLocations(state);
    enforceFinalEventLocationInvariant(state);
    const page: SimulationPage = {
      id: nextId('page'),
      kind: 'day',
      title: `Day ${dayNum}`,
      subtitle: state.finalEventOccurred
        ? `Final showdown at ${locText(state, 'cornucopia')}`
        : dayKaijuTitle ?? `Daylight activities across the arena`,
      dayNumber: dayNum,
      arenaThemeId: state.config.arenaThemeId ?? 'classic',
      bannerLocation: startBannerLocation,
      ...(activeHolodeckDay && startBannerLocation === 'forest' && !state.finalEventOccurred
        ? { customBannerKey: activeHolodeckDay.bannerKey }
        : {}),
      ...(state.config.arenaThemeId === 'matrix_construct' &&
      !state.finalEventOccurred &&
      !dayKaijuBannerKey &&
      Boolean(state.biomeSystemState?.matrixZionMajorEventThisPhase) &&
      state.tributeOrder.some((id) => isTributeInZion(state.tributes[id]))
        ? { bannerOverrideKey: 'mb_matrix_construct_zion_real_world' }
        : {}),
      activeWeather: {
        isRaining,
        isThunderstorm,
        isHeatwave,
        isFoggy,
        ...(dayKaijuBannerKey && !state.finalEventOccurred
          ? {
              hazardEventId: dayKaijuBannerKey,
              hazardName: dayKaijuTitle ?? 'Kaiju Clash',
            }
          : {}),
        ...(state.finalEventOccurred
          ? {
              isFinalEvent: true,
              hazardName: state.finalEventDisplayName ?? 'Final Event',
              hazardLocations: ['forest', 'field', 'lake'] as LocationId[],
            }
          : {}),
      },
      entries,
      introEntries: [...introLogs],
      locationSections: locationSections.map((sec) => ({
        location: sec.location,
        entries: [...sec.entries],
        ...(activeHolodeckDay && sec.location === 'forest'
          ? {
              customLabel: `Deck 11 Holodeck · ${activeHolodeckDay.name} (${activeHolodeckDay.series})`,
              customSubtitle: activeHolodeckDay.subtitle,
              customBannerKey: activeHolodeckDay.bannerKey,
            }
          : {}),
      })),
      outroEntries: [...outroLogs],
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
      startRosterSnapshot,
      startTeamsSnapshot,
      startRomancesSnapshot,
      startOrangeEventTributeIds: [],
      storylinesSnapshot: buildStorylinesSnapshot(state),
      victorIds: state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined,
      kaijuMapState: buildKaijuMapStateSnapshot(state),
      kaijuLedgerSnapshot: buildKaijuLedgerSnapshot(state),
      biomeMapOverlay: buildBiomeMapOverlay(state),
      startBiomeMapOverlay,
    };
    state.isFoggy = false;
    state.isThunderstormPhase = false;
    return { engineState: state, page };
  }

  // NIGHT PHASE
  const dayNum = state.pendingPhase.dayNumber;

  // Check Final Event starting in configured window OR remaining-tribute threshold (or forced via Gamemaker Mode).
  // Biome/mode defaults (e.g. Night 6-10 for Clockwork Archipelago Breakout & FNAF Pizzeria, Night 16-20 for standard biomes)
  // are applied directly to state.config.finalEventWindowStart so user overrides are always respected.
  const finalWindowStart = state.config.finalEventWindowStart ?? 16;
  const finalWindowEnd = finalWindowStart + 4;
  const finalTriggerMode = state.config.finalEventTriggerMode ?? 'day';
  const livingCountForFinal = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
  const tributeThresholdMap: Record<string, number> = {
    tributes_6: 6,
    tributes_5: 5,
    tributes_4: 4,
    tributes_3: 3,
  };
  const tributeCountTriggered =
    finalTriggerMode !== 'day' &&
    dayNum >= 2 &&
    livingCountForFinal > 1 &&
    livingCountForFinal <= (tributeThresholdMap[finalTriggerMode] ?? 4);
  const dayWindowTriggered =
    finalTriggerMode === 'day' &&
    ((dayNum >= finalWindowStart && rollChance(0.25)) || dayNum >= finalWindowEnd);
  const forcedNightFinal = !state.finalEventOccurred
    ? state.gamemakerOverrides?.forceFinalEvent ?? null
    : null;
  // Dedicated Event Page when the Blackest Night meter hits 100% before Night!
  if (state.comicWorldState?.blackestNightPendingEvent && !state.gameOver) {
    const startRosterSnapshot = buildRosterSnapshot(state);
    const startTeamsSnapshot = buildTeamsSnapshot(state);
    const startRomancesSnapshot = buildCurrentRomancesSnapshot(state);
    const startBiomeMapOverlay = buildBiomeMapOverlay(state);
    const bnLogs = startBlackestNightEvent(state, () => nextId('log'), `Night ${dayNum}`);
    const bnPage: SimulationPage = {
      id: nextId('page'),
      kind: 'event',
      title: 'The Blackest Night Rising',
      subtitle: `Night ${dayNum} · Nekron & the Black Lantern Corps descend upon Oa — All Living Tributes Form the Coalition of Light`,
      dayNumber: dayNum,
      arenaThemeId: state.config.arenaThemeId ?? 'green_lantern_oa',
      bannerLocation: 'cornucopia',
      activeWeather: {
        hazardName: 'The Blackest Night Rising',
        hazardEventId: 'blackest_night_rising',
        hazardLocation: 'cornucopia',
        hazardLocations: ['cornucopia', 'forest', 'field', 'lake'],
      },
      entries: bnLogs,
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
      startRosterSnapshot,
      startTeamsSnapshot,
      startRomancesSnapshot,
      startOrangeEventTributeIds: [],
      storylinesSnapshot: buildStorylinesSnapshot(state),
      biomeMapOverlay: buildBiomeMapOverlay(state),
      startBiomeMapOverlay,
    };
    state.pendingPhase = { type: 'night', dayNumber: dayNum, skipRandomEvent: true };
    return { engineState: state, page: bnPage };
  }

  const earlyGodzillaMeltdown =
    state.config.arenaThemeId === 'godzilla_tokyo' &&
    !state.finalEventOccurred &&
    Boolean(state.godzillaMeltdownTriggered) &&
    state.godzillaAlive !== false;

  const livingForArcticCheck =
    state.config.arenaThemeId === 'arctic_station'
      ? state.tributeOrder.map((id) => state.tributes[id]).filter((t) => t?.alive)
      : [];
  const arcticAllOnOneTeam =
    livingForArcticCheck.length >= 2 &&
    livingForArcticCheck[0].teamId !== null &&
    livingForArcticCheck.every((t) => t.teamId === livingForArcticCheck[0].teamId);
  const arcticGeneratorEmpty =
    state.config.arenaThemeId === 'arctic_station' &&
    !state.finalEventOccurred &&
    (state.arcticStationSystems?.generatorFuel ?? 100) <= 0;
  const arcticStalemateFinalTrigger =
    state.config.arenaThemeId === 'arctic_station' &&
    !state.finalEventOccurred &&
    dayNum >= 3 &&
    (arcticGeneratorEmpty ||
      livingCountForFinal === 2 ||
      (arcticAllOnOneTeam &&
        ((dayNum >= Math.min(finalWindowStart, 5) && rollChance(0.32)) ||
          dayNum >= Math.min(finalWindowStart, 8))));

  if (
    !state.finalEventOccurred &&
    !state.comicWorldState?.blackestNightActive &&
    !isCapitolSiegeMode(state) &&
    (forcedNightFinal ||
      earlyGodzillaMeltdown ||
      arcticStalemateFinalTrigger ||
      tributeCountTriggered ||
      dayWindowTriggered)
  ) {
    if (forcedNightFinal && state.gamemakerOverrides) {
      state.gamemakerOverrides.forceFinalEvent = null;
    }
    const finalPage = runFinalEventAndBattle(
      state,
      dayNum,
      forcedNightFinal ?? (earlyGodzillaMeltdown ? 'blizzard' : undefined)
    );
    return { engineState: state, page: finalPage };
  }

  // Check Arena Event before regular Night (skipped in post-Final-Event showdown)
  const forcedNightEvent =
    !state.finalEventOccurred && !isOriginalCapitolArena(state)
      ? state.gamemakerOverrides?.forceArenaEvent ?? null
      : null;
  if (
    forcedNightEvent ||
    (!isOriginalCapitolArena(state) &&
      !state.pendingPhase.skipRandomEvent &&
      !state.finalEventOccurred &&
      !isCapitolSiegeMode(state))
  ) {
    if (forcedNightEvent && state.gamemakerOverrides) {
      state.gamemakerOverrides.forceArenaEvent = null;
    }
    beginDeferredRespects(state);
    let eventPage: SimulationPage | null = null;
    try {
      eventPage = runArenaDisasterOrRestock(state, dayNum, true, forcedNightEvent);
      if (eventPage) {
        if (checkSameTeamOrEndgame(state, eventPage.entries, eventPage.title)) {
          state.pendingPhase = { type: 'fallen', dayNumber: dayNum };
        } else {
          state.pendingPhase = {
            type: 'night',
            dayNumber: dayNum,
            skipRandomEvent: true,
          };
        }
      }
    } finally {
      endDeferredRespectsAndFlush(state, eventPage?.entries ?? []);
    }
    if (eventPage) {
      syncStorylinesAfterPhase(state, eventPage.entries, eventPage.title, {
        awardPhaseBuzz: false,
        allowBroadcasts: false,
      });
      ensureVictorAnnouncementLogged(state, eventPage.entries);
      eventPage.entries = [...eventPage.entries];
      eventPage.rosterSnapshot = buildRosterSnapshot(state);
      eventPage.teamsSnapshot = buildTeamsSnapshot(state);
      eventPage.romancesSnapshot = buildCurrentRomancesSnapshot(state);
      eventPage.storylinesSnapshot = buildStorylinesSnapshot(state);
      eventPage.victorIds =
        state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined;
      return { engineState: state, page: eventPage };
    }
  }

  // Godzilla Biome: Roll Godzilla & Guest Kaiju movement (tribute-like odds).
  // If Godzilla and the active Guest Kaiju end up in the SAME location, automatically trigger their matchup Fight Event!
  let nightKaijuMoveLogs: LogEntry[] = [];
  if (
    state.config.arenaThemeId === 'godzilla_tokyo' &&
    !state.finalEventOccurred &&
    state.pendingPhase.type === 'night' &&
    !state.pendingPhase.skipKaijuMove
  ) {
    const moveRes = moveGodzillaAndGuestKaiju(state, Math.random, () => nextId('log'));
    if (moveRes.clashKaiju && moveRes.clashLocation) {
      beginDeferredRespects(state);
      let clashPage: SimulationPage | null = null;
      try {
        clashPage = runGodzillaVsKaijuEvent(
          state,
          dayNum,
          true,
          moveRes.clashKaiju,
          moveRes.clashLocation,
          moveRes.logs
        );
        if (checkSameTeamOrEndgame(state, clashPage.entries, clashPage.title)) {
          state.pendingPhase = { type: 'fallen', dayNumber: dayNum };
        } else {
          state.pendingPhase = {
            type: 'night',
            dayNumber: dayNum,
            skipRandomEvent: true,
            skipKaijuMove: true,
          };
        }
      } finally {
        endDeferredRespectsAndFlush(state, clashPage?.entries ?? []);
      }
      if (clashPage) {
        syncStorylinesAfterPhase(state, clashPage.entries, clashPage.title, {
          awardPhaseBuzz: false,
          allowBroadcasts: false,
        });
        ensureVictorAnnouncementLogged(state, clashPage.entries);
        clashPage.entries = [...clashPage.entries];
        clashPage.rosterSnapshot = buildRosterSnapshot(state);
        clashPage.teamsSnapshot = buildTeamsSnapshot(state);
        clashPage.romancesSnapshot = buildCurrentRomancesSnapshot(state);
        clashPage.storylinesSnapshot = buildStorylinesSnapshot(state);
        clashPage.victorIds =
          state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined;
        clashPage.kaijuMapState = buildKaijuMapStateSnapshot(state);
        clashPage.kaijuLedgerSnapshot = buildKaijuLedgerSnapshot(state);
        clashPage.biomeMapOverlay = buildBiomeMapOverlay(state);
        return { engineState: state, page: clashPage };
      }
    } else {
      nightKaijuMoveLogs = moveRes.logs;
    }
  }

  const phaseLabel = `Night ${dayNum}`;
  setCurrentHateClock(dayNum, phaseLabel);
  resetPhaseTransientFlags(state);
  state.isNightPhase = true;
  setActiveCombatNightPhase(true);
  const startRosterSnapshot = buildRosterSnapshot(state);
  const startTeamsSnapshot = buildTeamsSnapshot(state);
  const startRomancesSnapshot = buildCurrentRomancesSnapshot(state);
  const startBiomeMapOverlay = buildBiomeMapOverlay(state);
  state.nightGoodDeedsThisPhase = [];
  const startBannerLocation = pickPhaseBannerLocation(state);
  const introLogs: LogEntry[] = createTrackedLogs(state);
  const outroLogs: LogEntry[] = createTrackedLogs(state);
  const locationSections: LocationLogSection[] = [];
  beginDeferredRespects(state);
  if (nightKaijuMoveLogs.length > 0) {
    introLogs.push(...nightKaijuMoveLogs);
  }

  const nightTheme = getArenaTheme(state.config.arenaThemeId);
  const isEnclosedNightNoWeather =
    nightTheme.id === 'star_trek_enterprise' ||
    nightTheme.id === 'fnaf_pizzeria' ||
    nightTheme.id === 'alcatraz_prison' ||
    nightTheme.id === 'abandoned_subway' ||
    nightTheme.id === 'matrix_construct' ||
    nightTheme.id === 'green_lantern_oa' ||
    nightTheme.id === 'willy_wonka_factory' ||
    nightTheme.id === 'labyrinth_maze' ||
    nightTheme.id === 'the_backrooms' ||
    nightTheme.id === 'living_leviathan' ||
    nightTheme.id === 'orbital_station';
  const nightWeatherEventBase = isEnclosedNightNoWeather
    ? 0
    : (state.config.weatherEventChance ?? 10) / 100;
  const nightRainProb =
    isEnclosedNightNoWeather || state.config.rainChance <= 0
      ? 0
      : Math.min(1, (state.config.rainChance / 100) * nightTheme.weatherMultipliers.rain);
  const nightFreezingProb =
    nightWeatherEventBase <= 0
      ? 0
      : Math.min(1, nightWeatherEventBase * nightTheme.weatherMultipliers.freezing);
  const nightFogProb =
    nightWeatherEventBase <= 0
      ? 0
      : Math.min(1, nightWeatherEventBase * 0.5 * nightTheme.weatherMultipliers.fog);
  const bmOverride = state.config.bloodMoonOverride ?? 'very_rare';
  const legacyDefaultProb = Math.max(0, Math.min(1, (state.config.bloodMoonChance ?? 1) / 100));
  const isNoNaturalBloodMoonArena =
    isEnclosedNightNoWeather ||
    nightTheme.id === 'giant_house' ||
    nightTheme.id === 'mirror_citadel';
  const baseBloodMoonProb =
    bmOverride === 'off'
      ? 0
      : bmOverride === 'eternal'
      ? 1
      : bmOverride === 'frequent'
      ? 0.25
      : bmOverride === 'rare'
      ? 0.04
      : isNoNaturalBloodMoonArena
      ? 0
      : bmOverride === 'very_rare'
      ? 0.01
      : legacyDefaultProb;
  const bloodMoonProb =
    (bmOverride === 'default' || bmOverride === 'very_rare') &&
    nightTheme.id === 'zelda_hyrule' &&
    baseBloodMoonProb > 0
      ? Math.max(baseBloodMoonProb, 0.24)
      : baseBloodMoonProb;

  const forcedNightWeathers: GamemakerForcedWeather[] =
    state.gamemakerOverrides?.forceWeathers && state.gamemakerOverrides.forceWeathers.length > 0
      ? [...state.gamemakerOverrides.forceWeathers]
      : state.gamemakerOverrides?.forceWeather
      ? [state.gamemakerOverrides.forceWeather]
      : [];
  const applicableNightWeathers = forcedNightWeathers.filter((w) => w !== 'heatwave');
  let isRaining = rollChance(nightRainProb);
  let isThunderstorm =
    isRaining && rollChance(state.config.thunderstormChance / 100);
  // In Tundra & Alpine Peaks, a Freezing Night can naturally overlap with snowfall/hailstorm!
  let isFreezingNight =
    (nightTheme.id === 'tundra' || nightTheme.id === 'alpine' || !isRaining) &&
    rollChance(nightFreezingProb);
  let isFoggy = rollChance(nightFogProb);
  let isBloodMoon = rollChance(bloodMoonProb);

  if (applicableNightWeathers.length > 0) {
    const hasClear = applicableNightWeathers.includes('clear');
    isRaining =
      !hasClear &&
      (applicableNightWeathers.includes('rain') ||
        applicableNightWeathers.includes('thunderstorm'));
    isThunderstorm = !hasClear && applicableNightWeathers.includes('thunderstorm');
    isFreezingNight = !hasClear && applicableNightWeathers.includes('freezing');
    isFoggy = !hasClear && applicableNightWeathers.includes('fog');
    isBloodMoon = !hasClear && applicableNightWeathers.includes('blood_moon');
    if (state.gamemakerOverrides) {
      state.gamemakerOverrides.forceWeather = null;
      const remainingDayOnly = forcedNightWeathers.filter((w) => w === 'heatwave');
      state.gamemakerOverrides.forceWeathers =
        remainingDayOnly.length > 0 ? remainingDayOnly : [];
    }
  }

  state.isFoggy = isFoggy;
  state.isThunderstormPhase = isThunderstorm;
  state.isBloodMoon = isBloodMoon;
  setBloodMoonActive(isBloodMoon);
  setActiveDragonCombatEnv({
    isNight: true,
    isRain: isRaining,
    isThunderstorm,
    isHeatwave: false,
    isFreezing: isFreezingNight,
    isFog: isFoggy,
  });
  setActiveComicCombatContext(
    state.config.arenaThemeId,
    Boolean(state.comicWorldState?.hudsonStormGaleActive),
    state.comicWorldState?.lanternDecree?.id ?? null
  );

  if (isBloodMoon) {
    state.achievementFlags.bloodMoonOccurred = true;
    state.bloodMoonCount = (state.bloodMoonCount ?? 0) + 1;
    const apexPlural = nightTheme.hostileWildlife.bloodMoonApex.plural;
    const isInsectHive = nightTheme.id === 'giant_insect_hive';
    const isBackrooms = nightTheme.id === 'the_backrooms';
    const isLivingLeviathan = nightTheme.id === 'living_leviathan';
    if (!isBackrooms && !isLivingLeviathan) {
      introLogs.push({
        id: nextId('log'),
        category: 'weather',
        text: isInsectHive
          ? pickRandom([
              `SWARM FEEDING FRENZY! Deep inside the subterranean hive, the colony's subsonic hum surges to a deafening shriek—Colony Alert spikes, madness doubles, ${apexPlural} erupt from every brood shaft, and dark impulses overtake every tribute!`,
              `SWARM FEEDING FRENZY! Boiling alarm pheromones flood every honeycomb corridor—Vespa and ${apexPlural} launch a nocturnal hunting surge, encounters and insanity double, and ruthless instincts overtake every survivor!`,
            ])
          : pickRandom([
              `A crimson Blood Moon rises over the arena! Madness doubles, wildlife turns feral and relentless (with ${apexPlural} prowling the dark), passions and betrayals surge, and every tribute's morality darkens under its eerie light.`,
              `The moon bleeds crimson above the arena—a rare Blood Moon! Encounters and insanity double, all random encounters turn perilous with ${apexPlural} on the hunt, passions and betrayals flare, and dark impulses overtake every tribute.`,
            ]),
      });
    }
  }

  if (isThunderstorm) {
    introLogs.push({
      id: nextId('log'),
      category: 'weather',
      text:
        nightTheme.id === 'tundra' || nightTheme.id === 'alpine'
          ? pickRandom([
              `Pelting hail and sleet hammer across the dark peaks as a fierce winter squall batters the arena.`,
              `Sharp hailstones rain down through the blackness while a raging ice storm lashes every corner of the arena.`,
              `Howling arctic gusts and punishing hail sweep across the frozen slopes under a pitch-black sky.`,
            ])
          : nightTheme.id === 'volcano'
          ? pickRandom([
              `Glowing cinder-lightning forks through thick black ash clouds across the caldera night.`,
              `Crackling volcanic thunder booms across the dark obsidian ridges as hot ash swirls overhead.`,
            ])
          : nightTheme.id === 'cavern'
          ? pickRandom([
              `Deep subterranean tremors echo through the pitch-black crystal tunnels all night long.`,
              `Hollow stone rumbles shake loose mineral dust across every shadowed chamber of the cavern.`,
            ])
          : pickRandom([
              `Thunder rumbles across the night sky as a fierce storm batters the arena.`,
              `Forks of lightning split the darkness while a raging thunderstorm drenches every corner of the arena.`,
              `Howling winds and crashing thunder sweep through the arena under a pitch-black sky.`,
            ]),
    });
  } else if (isRaining) {
    introLogs.push({
      id: nextId('log'),
      category: 'weather',
      text:
        nightTheme.id === 'tundra' || nightTheme.id === 'alpine'
          ? pickRandom([
              `A quiet night snowfall drifts over the frozen peaks.`,
              `Soft snow blankets the arena through the dark hours, dampening kindling and trails alike.`,
              `A steady midnight flurry settles across the frozen slopes, making campfires harder to kindle.`,
            ])
          : nightTheme.id === 'volcano'
          ? pickRandom([
              `A quiet veil of warm gray volcanic ash drifts across the dark caldera.`,
              `Fine soot and embers sift through the night air over the Obsidian Spire.`,
            ])
          : nightTheme.id === 'cavern'
          ? pickRandom([
              `Cold subterranean mist drifts silently through the glowing quartz galleries.`,
              `Mineral condensation drips steadily from the cavern ceiling through the dark hours.`,
            ])
          : pickRandom([
              `A cool night rain washes over the arena.`,
              `Soft rain patters across the arena through the dark hours.`,
              `A steady midnight drizzle settles over the arena, dampening leaves and soil alike.`,
            ]),
    });
  }
  if (nightTheme.id === 'moor' && (state.config.biomeTwistIntensity ?? 'standard') !== 'off') {
    const moorDreadChance = (state.config.biomeTwistIntensity ?? 'standard') === 'intense' ? 0.35 : 0.22;
    let rattledCount = 0;
    for (const id of state.tributeOrder) {
      const t = state.tributes[id];
      if (t && t.alive && !t.hasWardingCharm && rollChance(moorDreadChance)) {
        t.insanityPoints += 1;
        rattledCount += 1;
      }
    }
    if (rattledCount > 0) {
      introLogs.push({
        id: nextId('log'),
        category: 'weather',
        text: `An eerie graveyard chill and phantom whispers drift across the Haunted Autumn Moor, fraying the nerves of unwarded tributes in the dark.`,
      });
    }
  } else if (
    (nightTheme.uniqueMechanics?.passiveTwist?.id === 'sanctity_madness' ||
      nightTheme.uniqueMechanics?.passiveTwist?.id === 'undead_dread') &&
    (state.config.biomeTwistIntensity ?? 'standard') !== 'off'
  ) {
    const dreadChance = (state.config.biomeTwistIntensity ?? 'standard') === 'intense' ? 0.32 : 0.2;
    let rattled = 0;
    for (const id of state.tributeOrder) {
      const t = state.tributes[id];
      if (
        t &&
        t.alive &&
        !t.hasWardingCharm &&
        t.biomeCraftedPerk !== 'hazard_ward' &&
        rollChance(dreadChance)
      ) {
        t.insanityPoints += 1;
        rattled += 1;
      }
    }
    if (rattled > 0) {
      introLogs.push({
        id: nextId('log'),
        category: 'weather',
        text: `${nightTheme.uniqueMechanics.passiveTwist.label}: Nightfall in ${nightTheme.name} wears down unwarded tributes, testing their sanity in the shadows.`,
      });
    }
  }
  if (isFreezingNight) {
    introLogs.push({
      id: nextId('log'),
      category: 'weather',
      text:
        nightTheme.id === 'giant_house'
          ? pickRandom([
              `INDOOR CLIMATE — A/C VENT DEEP CHILL! The central air-conditioning blasts frigid air across the floorboards all night—inch-tall tributes must strike a match or find shelter to ward off hypothermia.`,
              `INDOOR CLIMATE — A/C VENT DEEP CHILL! Freezing central-air drafts pour from the floor registers through the dark house, forcing tributes to huddle near warm matchstick flames.`,
            ])
          : pickRandom([
              `Temperatures plummet into a bitterly freezing night—every tribute struggles to kindle a fire to ward off hypothermia.`,
              `A razor-sharp frost creeps across the arena floor as the night turns dangerously cold, forcing tributes to attempt campfires for warmth.`,
              `An icy chill grips the arena after dusk; anyone unable to get a fire burning risks falling victim to hypothermia.`,
            ]),
    });
  }
  if (isFoggy) {
    introLogs.push({
      id: nextId('log'),
      category: 'weather',
      text:
        nightTheme.id === 'giant_house'
          ? pickRandom([
              `INDOOR CLIMATE — HUMIDIFIER & STEAM MIST! Thick indoor vapor curls over the countertops and shag carpet through the dark house, cutting nocturnal encounter odds in half.`,
              `INDOOR CLIMATE — KITCHEN STEAM FOG! Lingering dishwater mist blankets the darkened rooms, hiding inch-tall tributes and halving encounter odds.`,
            ])
          : pickRandom([
              `A dense night fog shrouds the arena, slashing visibility and cutting tribute encounter odds in half.`,
              `Heavy mist creeps through the dark arena, hiding tributes from one another and halving nocturnal encounter odds.`,
              `Thick nocturnal fog blankets every region, cutting the chances of tributes crossing paths in half.`,
            ]),
    });
  }

  // Check for Gamemaker-queued "Two Victors from the Same District" rule change at start of Night
  if (!state.twoSameDistrictVictorsRuleActive && state.gamemakerOverrides?.queueTwoVictorRule) {
    state.twoSameDistrictVictorsRuleActive = true;
    state.gamemakerTwoVictorOutcome = state.gamemakerOverrides.queueTwoVictorRule;
    state.gamemakerOverrides.queueTwoVictorRule = null;
    introLogs.push({
      id: nextId('log'),
      category: 'gamemaker',
      text: `A stunning Gamemaker broadcast echoes across the night sky: the rules have been changed! Two tributes from the same district may now win the Hunger Games together.`,
    });
  }
  // Beginning of Night: determine location changes for all parties first
  const arrivalLogsByLoc = createLocationLogBuckets(state);
  const barrierLogsByLoc = createLocationLogBuckets(state);
  for (const movingParty of shuffle(getActiveParties(state))) {
    if (state.gameOver) break;
    handlePartyMovement(
      state,
      movingParty,
      arrivalLogsByLoc,
      barrierLogsByLoc,
      phaseLabel
    );
  }

  const camoLogsByLoc = createLocationLogBuckets(state);
  syncSleepingSyrupAndCamouflage(state, camoLogsByLoc);
  syncAllTeamsNightlockAwareness(state);

  const actedTributeIds = new Set<string>();
  const nightMainProcessedIds = new Set<string>();
  const nightStep3ProcessedIds = new Set<string>();
  const donationsProcessedTonight = new Set<string>();

  const planPendingDonationsForParty = (
    partyToCheck: TributeState[]
  ): { packages: DonationPackage[]; recipientNames: string[] } => {
    const packages: DonationPackage[] = [];
    const recipientNames: string[] = [];
    for (const m of partyToCheck) {
      if (!m.alive || donationsProcessedTonight.has(m.id)) continue;
      donationsProcessedTonight.add(m.id);
      const pkg = planNightDonation(state, m);
      if (pkg) {
        packages.push(pkg);
        recipientNames.push(m.name);
      }
    }
    return { packages, recipientNames };
  };

  syncXavierTeamworkFlags(state);
  syncGreenLanternPhaseState(state);
  syncBatmanGothamPhaseState(state);
  const nightLocLogsByLoc = createLocationLogBuckets(state);
  // Pass 1: Process nocturnal campfires, hypothermia, random encounters, & tribute encounters without double-acting on relocation
  for (const loc of PHASE_LOCATION_ORDER) {
    const locLogs = nightLocLogsByLoc[loc];
    locLogs.push(...arrivalLogsByLoc[loc], ...barrierLogsByLoc[loc], ...camoLogsByLoc[loc]);

    // Resolve any pending inherited-mine explosions scheduled for this location
    if (!state.gameOver) {
      resolvePendingMineExplosionsForLoc(state, loc, locLogs, phaseLabel);
    }

    if (!state.gameOver) {
      const tributesInLoc = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t.alive && t.location === loc && !nightMainProcessedIds.has(t.id));
      const nightLocEligibleIds = new Set(tributesInLoc.map((t) => t.id));
      for (const t of tributesInLoc) nightMainProcessedIds.add(t.id);

      // Immediate medical treatments BEFORE insanity events
      const partiesBeforeInsanity = getActiveParties(state)
        .filter((p) => p[0].location === loc)
        .map((p) => p.filter((m) => nightLocEligibleIds.has(m.id)))
        .filter((p) => p.length > 0);
      for (const grp of partiesBeforeInsanity) {
        tryTreatAllCriticalInjuriesImmediate(state, grp, locLogs, phaseLabel);
      }

      const { mutteringIds, tempWanderedOffIds } = processPhaseInsanityEvents(
        state,
        tributesInLoc,
        phaseLabel,
        true,
        locLogs
      );
      const wanderedOriginTeamById = new Map<string, string | null>();
      for (const wId of tempWanderedOffIds) {
        wanderedOriginTeamById.set(wId, state.tributes[wId]?.teamId ?? null);
      }

      const allPartiesInLoc = shuffle(
        getActiveParties(state)
          .filter((p) => p[0].location === loc)
          .map((p) => p.filter((m) => nightLocEligibleIds.has(m.id)))
          .filter((p) => p.length > 0)
      );

      // Step 1: Rain water, poison coating, & campfires / food-water purification before nocturnal encounters
      // so tributes who successfully lit a fire tonight are 2x as likely (and unlit 0.5x) to be encountered
      const fireLitTributeIds = new Set<string>();
      for (const party of allPartiesInLoc) {
        const living = party.filter(
          (p) =>
            p.alive &&
            !isCriticallyIncapacitated(state, p) &&
            !tempWanderedOffIds.has(p.id)
        );
        if (living.length === 0) continue;

        if (isRaining && living.some((m) => m.int >= 1)) {
          for (const m of living) addWaterToTribute(m, 0.5, true);
        }

        tryCoatPartyWeaponsWithPoison(state, living, locLogs);

        const startedFire = treatFoodAndWaterForGroup(
          living,
          locLogs,
          isFreezingNight,
          isRaining,
          isRaining && nightTheme.id === 'tundra',
          state.config.arenaThemeId
        );
        if (startedFire) {
          for (const m of living) {
            fireLitTributeIds.add(m.id);
          }
        }
      }

      // Freezing night hypothermia check for anyone in this location without a fire
      if (isFreezingNight && !state.gameOver) {
        for (const party of allPartiesInLoc) {
          for (const m of party) {
            if (!m.alive || isCriticallyIncapacitated(state, m) || fireLitTributeIds.has(m.id)) {
              continue;
            }
            const alreadyHypothermic = m.criticalInjuries.some(
              (c) => c.kind === 'illness' && c.illnessSubtype === 'hypothermia'
            );
            const hasColdGear =
              m.hasFurCloak ||
              Boolean(m.biomeState?.hasLifejacket) ||
              m.armorId === 'ship_cork_lifevest' ||
              m.armorId === 'ship_officer_greatcoat';
            const hypoChance = hasColdGear ? 0.25 : 0.5;
            if (!alreadyHypothermic && rollChance(hypoChance)) {
              locLogs.push({
                id: nextId('log'),
                category: 'weather',
                text: pickRandom([
                  `Shivering without a fire through the freezing night, ${m.name} develops severe hypothermia!`,
                  `The bitter overnight frost overwhelms ${m.name} without a campfire, leaving ${getPronouns(m).obj} stricken with hypothermia.`,
                  `Unable to stay warm in the subzero air, ${m.name} contracts hypothermia.`,
                ]),
                involvedIds: [m.id],
              });
              applyCriticalInjury(
                state,
                m,
                {
                  id: nextId('inj'),
                  kind: 'illness',
                  illnessSubtype: 'hypothermia',
                  daysRemaining: getIllnessDuration(m.initialStr),
                },
                locLogs,
                phaseLabel,
                undefined,
                true
              );
            }
          }
        }
        tryTreatAllCriticalInjuriesImmediate(
          state,
          allPartiesInLoc.flatMap((party) => party.filter((m) => m.alive)),
          locLogs,
          phaseLabel
        );
      }

      // Step 2 (Lockstep): All nocturnal random encounters first, then all nocturnal tribute encounters (with Parachute Contest loot transfer)
      // Large teams (8+) split into hunting subgroups so random and nocturnal encounters use hunting groups
      const rawEncounterPartiesInLoc = filterPartiesForPhase(
        allPartiesInLoc,
        tempWanderedOffIds
      );
      const encounterPartiesInLoc: TributeState[][] = [];
      for (const rawParty of rawEncounterPartiesInLoc) {
        const active = rawParty.filter(
          (p) =>
            p.alive &&
            p.location === loc &&
            !isCriticallyIncapacitated(state, p) &&
            !p.inTreeStandoffId &&
            !p.watchingTreeStandoffId &&
            (p.arcticQuarantinedPhases ?? 0) <= 0 &&
            !isTributeInZion(p)
        );
        const partyTeamId = active[0]?.teamId ?? null;
        const nightSplitMin = state.config.arenaThemeId === 'arctic_station' ? 5 : 8;
        if (!state.finalEventOccurred && partyTeamId && state.teams[partyTeamId] && active.length >= nightSplitMin) {
          const subgroups = splitTeamIntoNightSubgroups(state, partyTeamId, active);
          for (const grp of subgroups) encounterPartiesInLoc.push(grp);
        } else if (active.length > 0) {
          encounterPartiesInLoc.push(active);
        }
      }

      const reorganizeChangedTeamsForNight = (changedTeamIds: Set<string>) => {
        if (changedTeamIds.size === 0 || state.gameOver) return;
        for (const teamId of changedTeamIds) {
          if (!state.teams[teamId]) continue;
          const teamMembersInLoc = getTeamMembers(state, teamId).filter(
            (m) =>
              m.alive &&
              m.location === loc &&
              !isCriticallyIncapacitated(state, m) &&
              !tempWanderedOffIds.has(m.id) &&
              !m.inTreeStandoffId &&
              !m.watchingTreeStandoffId &&
              (m.arcticQuarantinedPhases ?? 0) <= 0 &&
              !isTributeInZion(m)
          );
          if (teamMembersInLoc.length === 0) continue;
          const newSubgroups = splitTeamIntoNightSubgroups(state, teamId, teamMembersInLoc);
          for (const grp of newSubgroups) {
            if (!grp.some((m) => actedTributeIds.has(m.id))) {
              encounterPartiesInLoc.push(grp);
            }
          }
        }
      };

      const nightRandResults = new Map<number, RandomEncounterStepResult>();
      if (!state.finalEventOccurred && !isCapitolSiegeMode(state)) {
        const initialNightPartyCount = encounterPartiesInLoc.length;
        for (let idx = 0; idx < initialNightPartyCount; idx++) {
          if (state.gameOver) break;
          const partySnapshot = encounterPartiesInLoc[idx];
          const party = partySnapshot.filter(
            (p) =>
              p.alive &&
              p.location === loc &&
              !isCriticallyIncapacitated(state, p) &&
              !p.inTreeStandoffId &&
              !p.watchingTreeStandoffId &&
              (p.arcticQuarantinedPhases ?? 0) <= 0 &&
              !isTributeInZion(p)
          );
          if (party.length === 0) continue;
          const beforeSnap = snapshotTeamMembershipsInLoc(state, loc);
          // Regular biomes use 1 random encounter roll per Night; Clockwork Archipelago Breakout mode keeps 2-3 passes.
          const isArchBreakoutNightRand =
            state.config.arenaThemeId === 'archipelago' &&
            (state.config.archipelagoMode ?? 'breakout') === 'breakout';
          const maxNightRandPasses = isArchBreakoutNightRand
            ? state.isBloodMoon || state.config.randomEncounterChance >= 35
              ? 3
              : 2
            : state.isBloodMoon || state.config.randomEncounterChance >= 35
            ? 2
            : 1;
          const seenNightRandKinds: NonNullable<RandomEncounterPreRoll['kind']>[] = [];
          let mergedNightRand: RandomEncounterStepResult = {
            skipFoodHunting: false,
            forcedMutualSpot: false,
            hasTrackerJackers: false,
            avoidTargetIds: [],
          };
          let firstNightPassWasGood = false;

          for (let pass = 0; pass < maxNightRandPasses; pass++) {
            if (state.gameOver) break;
            const currentNightParty = party.filter(
              (p) =>
                p.alive &&
                p.location === loc &&
                !isCriticallyIncapacitated(state, p) &&
                !p.inTreeStandoffId &&
                !p.watchingTreeStandoffId &&
                (p.arcticQuarantinedPhases ?? 0) <= 0 &&
                !isTributeInZion(p)
            );
            if (currentNightParty.length === 0) break;
            const otherPartiesInArea = buildOtherTargetablePartiesInLoc(
              state,
              loc,
              currentNightParty,
              wanderedOriginTeamById
            );
            const preRoll = preRollRandomEncounter(
              state,
              currentNightParty,
              otherPartiesInArea,
              undefined,
              pass === 0
                ? undefined
                : {
                    probMultiplier: pass === 1 ? 0.65 : 0.45,
                    excludeKinds: seenNightRandKinds,
                    hazardBias: firstNightPassWasGood,
                  }
            );
            if (!preRoll.occurred) {
              if (pass === 0) {
                mergedNightRand = resolveRandomEncounterForParty(
                  state,
                  currentNightParty,
                  preRoll,
                  locLogs,
                  phaseLabel
                );
              }
              continue;
            }
            if (preRoll.kind) seenNightRandKinds.push(preRoll.kind);
            if (pass === 0) firstNightPassWasGood = preRoll.isGood;
            const stepRes = resolveRandomEncounterForParty(
              state,
              currentNightParty,
              preRoll,
              locLogs,
              phaseLabel
            );
            mergedNightRand = {
              skipFoodHunting: mergedNightRand.skipFoodHunting || stepRes.skipFoodHunting,
              forcedMutualSpot: mergedNightRand.forcedMutualSpot || stepRes.forcedMutualSpot,
              hasTrackerJackers: mergedNightRand.hasTrackerJackers || stepRes.hasTrackerJackers,
              queuedCampEncounter: mergedNightRand.queuedCampEncounter ?? stepRes.queuedCampEncounter,
              avoidTargetIds: Array.from(
                new Set([...(mergedNightRand.avoidTargetIds ?? []), ...(stepRes.avoidTargetIds ?? [])])
              ),
            };
          }
          nightRandResults.set(idx, mergedNightRand);
          const changedTeams = findChangedTeamIdsInLoc(state, loc, beforeSnap);
          if (changedTeams.size > 0) {
            reorganizeChangedTeamsForNight(changedTeams);
          }
        }
      }

      for (let idx = 0; idx < encounterPartiesInLoc.length; idx++) {
        if (state.gameOver) break;
        const partySnapshot = encounterPartiesInLoc[idx];
        const seedMember = partySnapshot.find(
          (p) => p.alive && p.location === loc && !tempWanderedOffIds.has(p.id)
        );
        const seedTeamId = seedMember?.teamId ?? null;
        const seedSubgroupId = seedMember?.currentSubgroupId ?? null;
        const refreshedSource =
          seedTeamId && state.teams[seedTeamId]
            ? getTeamMembers(state, seedTeamId).filter(
                (m) =>
                  m.location === loc &&
                  !tempWanderedOffIds.has(m.id) &&
                  (!seedSubgroupId || m.currentSubgroupId === seedSubgroupId)
              )
            : partySnapshot;
        const activeRefreshed = refreshedSource.filter(
          (p) =>
            p.alive &&
            p.location === loc &&
            !isCriticallyIncapacitated(state, p) &&
            !p.inTreeStandoffId &&
            !p.watchingTreeStandoffId &&
            (p.arcticQuarantinedPhases ?? 0) <= 0 &&
            !isTributeInZion(p)
        );
        if (activeRefreshed.length === 0) continue;
        // If any member of this unified subgroup already acted tonight (e.g. merged with an acting party),
        // mark the rest of the subgroup acted and skip running a fragmented half-team encounter.
        if (activeRefreshed.some((p) => actedTributeIds.has(p.id))) {
          for (const m of activeRefreshed) actedTributeIds.add(m.id);
          continue;
        }
        const party = activeRefreshed;
        for (const m of party) actedTributeIds.add(m.id);

        const randRes = nightRandResults.get(idx);
        const avoidIds = new Set<string>(randRes?.avoidTargetIds ?? []);
        // Also avoid crossing paths with a raider who already slipped away from this party's camp tonight
        for (const [otherIdx, otherRand] of nightRandResults.entries()) {
          if (otherIdx === idx || !otherRand.avoidTargetIds) continue;
          if (party.some((m) => otherRand.avoidTargetIds!.includes(m.id))) {
            for (const om of encounterPartiesInLoc[otherIdx] ?? []) {
              avoidIds.add(om.id);
            }
          }
        }
        const otherPartiesInArea = buildOtherTargetablePartiesInLoc(
          state,
          loc,
          party,
          wanderedOriginTeamById
        ).filter((cand) => !cand.some((m) => avoidIds.has(m.id)));

        let pendingContests: {
          packages: DonationPackage[];
          recipientIds: string[];
          rivalIds: string[];
          fledBefore: Map<string, number>;
          sparedBefore: Map<string, number>;
        }[] = [];

        const nightBeforeSnap = snapshotTeamMembershipsInLoc(state, loc);
        if (!isCapitolSiegeMode(state)) {
          // Regular biomes use 1 tribute encounter roll per Night; Clockwork Archipelago Breakout mode keeps 2-3 passes.
          const isArchBreakoutNightEnc =
            state.config.arenaThemeId === 'archipelago' &&
            (state.config.archipelagoMode ?? 'breakout') === 'breakout';
          const maxNightEncPasses = isArchBreakoutNightEnc
            ? state.finalEventOccurred || state.isBloodMoon || state.config.tributeEncounterChance >= 35
              ? 3
              : 2
            : state.finalEventOccurred || state.isBloodMoon || state.config.tributeEncounterChance >= 35
            ? 2
            : 1;
          const metInNightIds = new Set<string>();
          for (let encPass = 0; encPass < maxNightEncPasses; encPass++) {
            if (state.gameOver) break;
            const liveNightActing = party.filter(
              (p) =>
                p.alive &&
                p.location === loc &&
                !isCriticallyIncapacitated(state, p) &&
                !p.inTreeStandoffId &&
                !p.watchingTreeStandoffId &&
                (p.arcticQuarantinedPhases ?? 0) <= 0 &&
                !isTributeInZion(p)
            );
            if (liveNightActing.length === 0) break;
            const passOtherParties =
              encPass === 0
                ? otherPartiesInArea
                : buildOtherTargetablePartiesInLoc(
                    state,
                    loc,
                    liveNightActing,
                    wanderedOriginTeamById
                  ).filter(
                    (cand) => !cand.some((m) => avoidIds.has(m.id) || metInNightIds.has(m.id))
                  );
            if (passOtherParties.length === 0 && !(encPass === 0 && randRes?.queuedCampEncounter)) {
              break;
            }
            const nightEncRes = resolveTributeEncounterForParty(
              state,
              liveNightActing,
              passOtherParties,
              locLogs,
              phaseLabel,
              {
                forcedMutualSpot: encPass === 0 ? randRes?.forcedMutualSpot : false,
                hasTrackerJackers: encPass === 0 ? randRes?.hasTrackerJackers : false,
                forcedCampEncounter: encPass === 0 ? randRes?.queuedCampEncounter : undefined,
                nightFireOptions: {
                  isNight: true,
                  fireLitTributeIds,
                  mutteringTributeIds: mutteringIds,
                  onEncounterStarted: (actorParty, foundParty, encLogs) => {
                    const snapshotCounts = (grpA: TributeState[], grpB: TributeState[]) => {
                      const fledBefore = new Map<string, number>();
                      const sparedBefore = new Map<string, number>();
                      for (const t of [...grpA, ...grpB]) {
                        fledBefore.set(t.id, t.stats.combatFlees);
                        sparedBefore.set(t.id, t.sparedByIds.length);
                      }
                      return { fledBefore, sparedBefore };
                    };

                    const foundPlan = planPendingDonationsForParty(foundParty);
                    if (foundPlan.packages.length > 0) {
                      const { fledBefore, sparedBefore } = snapshotCounts(foundParty, actorParty);
                      pendingContests.push({
                        packages: foundPlan.packages,
                        recipientIds: foundParty.map((f) => f.id),
                        rivalIds: actorParty.map((a) => a.id),
                        fledBefore,
                        sparedBefore,
                      });
                      encLogs.push({
                        id: nextId('log'),
                        category: 'combat',
                        text: pickRandom([
                          `Spotting a silver sponsor parachute drifting down to ${formatNameList(foundPlan.recipientNames)}, ${formatTributeNames(actorParty)} ${pv(actorParty, 'closes', 'close')} in right as the delivery lands!`,
                          `The telltale chime and descent of a sponsor parachute for ${formatNameList(foundPlan.recipientNames)} gives away ${foundParty.length === 1 ? getPronouns(foundParty[0]).poss : 'their'} position, drawing ${formatTributeNames(actorParty)} straight to the drop!`,
                        ]),
                        involvedIds: [...actorParty.map((a) => a.id), ...foundParty.map((f) => f.id)],
                      });
                      return;
                    }
                    const actorPlan = planPendingDonationsForParty(actorParty);
                    if (actorPlan.packages.length > 0) {
                      const { fledBefore, sparedBefore } = snapshotCounts(actorParty, foundParty);
                      pendingContests.push({
                        packages: actorPlan.packages,
                        recipientIds: actorParty.map((a) => a.id),
                        rivalIds: foundParty.map((f) => f.id),
                        fledBefore,
                        sparedBefore,
                      });
                      encLogs.push({
                        id: nextId('log'),
                        category: 'combat',
                        text: pickRandom([
                          `Just as a silver sponsor parachute drops in for ${formatNameList(actorPlan.recipientNames)}, ${formatTributeNames(foundParty)} ${pv(foundParty, 'spots', 'spot')} the delivery in the dark and ${pv(foundParty, 'moves', 'move')} in!`,
                          `Catching sight of a sponsor parachute descending toward ${formatNameList(actorPlan.recipientNames)}, ${formatTributeNames(foundParty)} ${pv(foundParty, 'converges', 'converge')} on ${actorParty.length === 1 ? getPronouns(actorParty[0]).obj : 'them'} right as the capsule touches down!`,
                        ]),
                        involvedIds: [...actorParty.map((a) => a.id), ...foundParty.map((f) => f.id)],
                      });
                    }
                  },
                  onEncounterFinished: (_actorParty, _foundParty, encLogs) => {
                    for (const contest of pendingContests) {
                      const recipients = contest.recipientIds
                        .map((id) => state.tributes[id])
                        .filter((t): t is TributeState => Boolean(t));
                      const rivals = contest.rivalIds
                        .map((id) => state.tributes[id])
                        .filter((t): t is TributeState => Boolean(t));

                      const allied = recipients.some(
                        (r) =>
                          r.alive &&
                          rivals.some((o) => o.alive && o.teamId && o.teamId === r.teamId)
                      );
                      const rivalHolders = rivals.filter(
                        (o) =>
                          o.alive &&
                          o.stats.combatFlees === (contest.fledBefore.get(o.id) ?? 0) &&
                          o.sparedByIds.length === (contest.sparedBefore.get(o.id) ?? 0)
                      );
                      const recipientsDefeatedOrFled = recipients.every(
                        (r) =>
                          !r.alive ||
                          r.stats.combatFlees > (contest.fledBefore.get(r.id) ?? 0) ||
                          r.sparedByIds.length > (contest.sparedBefore.get(r.id) ?? 0)
                      );

                      if (!allied && rivalHolders.length > 0 && recipientsDefeatedOrFled) {
                        for (const pkg of contest.packages) {
                          deliverDonationPackage(state, pkg, rivalHolders, encLogs, phaseLabel, true);
                        }
                      } else {
                        const aliveRecipients = recipients.filter((r) => r.alive);
                        const fallbackWinners =
                          aliveRecipients.length > 0
                            ? aliveRecipients
                            : rivals.filter((o) => o.alive);
                        const stolen = aliveRecipients.length === 0;
                        for (const pkg of contest.packages) {
                          deliverDonationPackage(
                            state,
                            pkg,
                            fallbackWinners,
                            encLogs,
                            phaseLabel,
                            stolen
                          );
                        }
                      }
                    }
                    pendingContests = [];
                  },
                },
              }
            );
            for (const oid of nightEncRes.encounteredIds) metInNightIds.add(oid);
            if (!nightEncRes.ranIntoAnotherParty && !rollChance(0.25)) break;
          }
        }

        const nightChangedTeams = findChangedTeamIdsInLoc(state, loc, nightBeforeSnap);
        if (nightChangedTeams.size > 0) {
          reorganizeChangedTeamsForNight(nightChangedTeams);
        }

        if (state.gameOver) break;
      }

      if (!state.gameOver) {
        resolvePendingTreeStandoffsPostCombat(state, loc, locLogs, phaseLabel);
      }
    }
  }

  // Pass 2: Regrouping & Step 3 (remaining donations, eating/drinking, thunderstorm, social/romance/betrayal)
  // Guarded by nightStep3ProcessedIds so mid-night relocations never skip or double-run camp activities
  if (!state.gameOver) {
    const processedNightTeamIds = new Set<string>();
    for (const loc of PHASE_LOCATION_ORDER) {
      if (state.gameOver) break;
      const locLogs = nightLocLogsByLoc[loc];

      // Regroup temporarily wandered-off tributes & flush deferred psych damage before camp night activities
      const regroupingNightInLoc = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t.alive && t.location === loc && !nightStep3ProcessedIds.has(t.id));
      for (const t of regroupingNightInLoc) {
        t.lastHuntingSubgroupId = t.currentSubgroupId ?? null;
        t.separatedFromTeam = false;
        t.currentSubgroupId = undefined;
        t.temporaryLeaderId = undefined;
      }
      flushDeferredRegroupPsych(state, regroupingNightInLoc, locLogs, phaseLabel);

      // Step 3: Remaining sponsor donations, eating & drinking, thunderstorm strikes, comforting, romance & betrayal
      if (!state.gameOver) {
        const postEncounterParties = shuffle(
          getActiveParties(state)
            .filter((p) => p[0].location === loc)
            .map((p) => p.filter((m) => !nightStep3ProcessedIds.has(m.id)))
            .filter((p) => p.length > 0)
        );
        const justBrokeUpPairs = new Set<string>();
        const checkedBreakupIds = new Set<string>();
        const checkedAffairBreakupIds = new Set<string>();
        for (const grp of postEncounterParties) {
          if (state.gameOver) break;
          const aliveGrp = grp.filter((m) => m.alive && !nightStep3ProcessedIds.has(m.id));
          if (aliveGrp.length === 0) continue;
          for (const m of aliveGrp) nightStep3ProcessedIds.add(m.id);

          for (const m of aliveGrp) {
            if (m.alive && !donationsProcessedTonight.has(m.id)) {
              donationsProcessedTonight.add(m.id);
              processNightDonations(state, m, locLogs, phaseLabel);
            }
          }
          purifyPartyWaterIfFiltered(aliveGrp);
          shareNightFoodAndWaterForTeam(state, aliveGrp, locLogs, phaseLabel);

          for (const m of aliveGrp) {
            if (m.alive) {
              eatAndDrinkForTribute(state, m, locLogs, phaseLabel, false);
            }
          }

          if (isThunderstorm) {
            for (const m of aliveGrp) {
              if (m.alive && !isTributeInZion(m) && rollChance(getLightningStrikeChance(getKarmaLuckScore(m)))) {
                recordHazardEncounter(m);
                if (nightTheme.id === 'tundra') {
                  locLogs.push({
                    id: nextId('log'),
                    category: 'weather',
                    text: `A massive hailstone plunges through the night squall and strikes ${m.name} dead!`,
                    involvedIds: [m.id],
                  });
                  killTribute(
                    state,
                    m,
                    'struck dead by giant hailstones during a night hailstorm',
                    phaseLabel,
                    locLogs
                  );
                } else {
                  recordLightningStrike(m, phaseLabel);
                  locLogs.push({
                    id: nextId('log'),
                    category: 'weather',
                    text: `Lightning splits the night sky and strikes ${m.name} dead!`,
                    involvedIds: [m.id],
                  });
                  killTribute(
                    state,
                    m,
                    'struck by lightning during a night thunderstorm',
                    phaseLabel,
                    locLogs
                  );
                }
              }
            }
          }

          if (!state.gameOver && !isCapitolSiegeMode(state)) {
            const breakupStart = locLogs.length;
            processNightBreakupsForTributes(
              state,
              aliveGrp.filter((m) => m.alive),
              locLogs,
              phaseLabel,
              justBrokeUpPairs,
              checkedBreakupIds,
              checkedAffairBreakupIds,
              (partyA, partyB) => {
                if (
                  state.config.arenaThemeId === 'labyrinth_maze' &&
                  partyA[0] &&
                  partyB[0] &&
                  !sameLabyrinthRing(state, partyA[0], partyB[0])
                ) {
                  return;
                }
                resolveTeamVsTeamCombat(state, partyA, partyB, locLogs, phaseLabel);
              }
            );
            for (let li = breakupStart; li < locLogs.length; li++) {
              if (locLogs[li].category === 'social') {
                locLogs[li].category = 'romance';
              }
            }
          }

          const aliveInGrpNow = aliveGrp.filter((m) => m.alive);
          const teamId = aliveInGrpNow[0]?.teamId;
          if (teamId && state.teams[teamId] && !state.gameOver) {
            const team = state.teams[teamId];
            const fullTeamMembers = getTeamMembers(state, teamId);
            const isLabyrinthSplitTeam =
              state.config.arenaThemeId === 'labyrinth_maze' &&
              fullTeamMembers.some((m) => !sameLabyrinthRing(state, m, aliveInGrpNow[0]));
            processNightComfortingForTeam(
              state,
              isLabyrinthSplitTeam ? aliveInGrpNow : fullTeamMembers,
              locLogs
            );
            if (!processedNightTeamIds.has(teamId) && !isLabyrinthSplitTeam) {
              processedNightTeamIds.add(teamId);
              processNightApologiesForTeam(state, team, locLogs, phaseLabel);
              const romanceStart = locLogs.length;
              processNightRomanceForTeam(
                state,
                team,
                locLogs,
                phaseLabel,
                (partyA, partyB) => {
                  resolveTeamVsTeamCombat(state, partyA, partyB, locLogs, phaseLabel, {
                    fromTeammates: true,
                  });
                },
                justBrokeUpPairs
              );
              for (let li = romanceStart; li < locLogs.length; li++) {
                if (locLogs[li].category === 'social') {
                  locLogs[li].category = 'romance';
                }
              }
              if (state.teams[teamId] && !state.gameOver && !isCapitolSiegeMode(state)) {
                const betrayalStart = locLogs.length;
                const prevNightBetrayalLen = state.betrayalHistory.length;
              processNightBetrayalForTeam(
                state,
                state.teams[teamId],
                dayNum,
                locLogs,
                phaseLabel,
                (a, b, _isMutiny, opts) => {
                  resolveTeamVsTeamCombat(state, a, b, locLogs, phaseLabel, {
                    fromTeammates: true,
                    interruptBeforeFinish: opts?.interruptBeforeFinish,
                  });
                },
                (winners, losers) => {
                  lootDefeatedLosers(state, winners, losers, locLogs, phaseLabel, {
                    fromTeammates: true,
                  });
                },
                (runners, fighters) => {
                  resolveChaseWithOptionalTrapLure(
                    state,
                    runners,
                    fighters,
                    locLogs,
                    phaseLabel
                  );
                }
              );
              for (let li = betrayalStart; li < locLogs.length; li++) {
                if (
                  locLogs[li].category === 'social' &&
                  locLogs[li].betrayerIds &&
                  locLogs[li].betrayerIds!.length > 0
                ) {
                  locLogs[li].category = 'betrayal';
                }
              }
                dissolveTeamIfSingle(state, teamId, phaseLabel);
              }
            }
          }
        }
      }
    }
  }

  // Pass 3: Half-day healing & end-of-night tree standoffs across each tribute's final Night location
  if (!state.gameOver) {
    for (const loc of PHASE_LOCATION_ORDER) {
      if (state.gameOver) break;
      const locLogs = nightLocLogsByLoc[loc];
      processHealingHalfDay(state, locLogs, phaseLabel, loc);
      if (!state.gameOver) {
        resolveNightEndTreeStandoffs(state, loc, locLogs, phaseLabel);
      }
    }
  }

  // End-of-night pending critical deaths resolved arena-wide after all healing completes
  if (!state.gameOver) {
    finalizePendingCriticalDeaths(
      state,
      outroLogs,
      phaseLabel,
      undefined,
      (allies, fallen, targetLogs) =>
        lootDefeatedLosers(state, allies, fallen, targetLogs ?? outroLogs, phaseLabel),
      nightLocLogsByLoc
    );
  }

  // Deep biome special systems for Night phase: Godzilla sector hazards, Arctic Thing, & Superpower Evolutions
  const nightKaijuBannerKey: string | undefined = undefined;
  const nightKaijuTitle: string | undefined = undefined;
  if (!state.gameOver) {
    // Run location-scoped dynamic drama events first so all nightLocLogsByLoc entries
    // conclude before any outroLogs hazards (Kaiju, Arctic Thing, biome effects) execute.
    runDynamicDramaPhaseEvents(
      state,
      true,
      dayNum,
      phaseLabel,
      nightLocLogsByLoc,
      introLogs,
      outroLogs,
      {
        kill: (v, cause, killerId) =>
          killTribute(state, v, cause, phaseLabel, nightLocLogsByLoc[v.location] ?? outroLogs, killerId),
        injure: (v, kind, textFn) =>
          applyKaijuCriticalInjury(
            state,
            v,
            kind,
            textFn,
            nightLocLogsByLoc[v.location] ?? outroLogs,
            phaseLabel
          ),
        resolveHostageAmbushCombat: (captorParty, allyParty, _hostage, locLogs) => {
          resolveTeamVsTeamCombat(state, captorParty, allyParty, locLogs, phaseLabel, {
            skipDefection: true,
            skipRivalDuel: true,
          });
        },
      }
    );
    if (!state.gameOver) {
      finalizePendingCriticalDeaths(state, outroLogs, phaseLabel);
    }
  }

  if (!state.gameOver) {
    const gzHazardLogs: LogEntry[] = [];
    state.deferImmediateMedicalTreatment = true;
    runGodzillaSectorHazards(
      state,
      Math.random,
      () => nextId('log'),
      gzHazardLogs,
      {
        kill: (v, cause) => {
          const startIdx = gzHazardLogs.length;
          killTribute(state, v, cause, phaseLabel, gzHazardLogs);
          for (let i = startIdx; i < gzHazardLogs.length; i++) {
            if (!gzHazardLogs[i].locationId) gzHazardLogs[i].locationId = v.location;
          }
        },
        injure: (v, kind, textFn) => {
          const startIdx = gzHazardLogs.length;
          applyKaijuCriticalInjury(state, v, kind, textFn, gzHazardLogs, phaseLabel);
          for (let i = startIdx; i < gzHazardLogs.length; i++) {
            if (!gzHazardLogs[i].locationId) gzHazardLogs[i].locationId = v.location;
          }
        },
      },
      phaseLabel
    );
    state.deferImmediateMedicalTreatment = false;
    if (gzHazardLogs.length > 0) {
      routeLogsToLocationBuckets(state, gzHazardLogs, nightLocLogsByLoc, outroLogs);
      finalizePendingCriticalDeaths(state, outroLogs, phaseLabel);
      tryTreatAllCriticalInjuriesImmediate(
        state,
        state.tributeOrder.map((id) => state.tributes[id]).filter((t) => t && t.alive),
        outroLogs,
        phaseLabel
      );
    }
    if (state.config.arenaThemeId === 'godzilla_tokyo') {
      for (const id of state.tributeOrder) {
        const t = state.tributes[id];
        if (t) refreshTributeBiomeTags(t);
      }
    }

    if (!state.gameOver) {
      const thingLogs = processArcticThingPhase(
        state,
        phaseLabel,
        true,
        Math.random,
        () => nextId('log'),
        buildArcticThingCallbacks(state)
      );
      routeLogsToLocationBuckets(state, thingLogs, nightLocLogsByLoc, outroLogs);
    }

    if (!state.gameOver) {
      const pwMechLogs = processSuperpowerPhaseMechanics(
        state,
        true,
        Math.random,
        () => nextId('log')
      );
      routeLogsToLocationBuckets(state, pwMechLogs, nightLocLogsByLoc, outroLogs);
      const comicLogs = processComicUniversePhase(
        state,
        true,
        Math.random,
        () => nextId('log'),
        (v, cause, targetLogs) =>
          killTribute(
            state,
            v,
            cause,
            phaseLabel,
            targetLogs ?? nightLocLogsByLoc[v.location] ?? outroLogs
          )
      );
      routeLogsToLocationBuckets(state, comicLogs, nightLocLogsByLoc, outroLogs);
      const evoLogs = tryEvolveSuperpowersForPhase(state, Math.random, () => nextId('log'));
      routeLogsToLocationBuckets(state, evoLogs, nightLocLogsByLoc, outroLogs);
    }

    if (!state.gameOver) {
      const biomePhaseLogs = processBiomePhaseEffects(
        state,
        'night',
        dayNum,
        Math.random,
        () => nextId('log'),
        (v, cause, killerId, targetLogs) =>
          killTribute(state, v, cause, phaseLabel, targetLogs, killerId ?? undefined),
        Boolean(state.isBloodMoon),
        (v, inj, targetLogs) => applyCriticalInjury(state, v, inj, targetLogs, phaseLabel)
      );
      if (biomePhaseLogs.length > 0) {
        routeLogsToLocationBuckets(state, biomePhaseLogs, nightLocLogsByLoc, outroLogs);
      }
    }
    // Enforce critical injury incapacitation/death threshold across ALL biome hazards & special events
    {
      const critLimit = Math.max(1, state.config.criticalInjuryLimit ?? 3);
      let flaggedAny = false;
      for (const id of state.tributeOrder) {
        const t = state.tributes[id];
        if (t && t.alive && t.criticalInjuries.length >= critLimit && !t.pendingCriticalDeath) {
          t.pendingCriticalDeath = true;
          flaggedAny = true;
        }
      }
      if (flaggedAny) {
        const sweepLogs: LogEntry[] = [];
        finalizePendingCriticalDeaths(state, sweepLogs, phaseLabel);
        if (sweepLogs.length > 0) {
          routeLogsToLocationBuckets(state, sweepLogs, nightLocLogsByLoc, outroLogs);
        }
      }
    }
  }

  if (state.biomeSystemState?.swPendingDeedLogs?.length) {
    const pending = state.biomeSystemState.swPendingDeedLogs.splice(0);
    routeLogsToLocationBuckets(state, pending, nightLocLogsByLoc, outroLogs);
  }
  if (state.pendingCharacterLogs?.length) {
    const pendingChar = state.pendingCharacterLogs.splice(0);
    routeLogsToLocationBuckets(state, pendingChar, nightLocLogsByLoc, outroLogs);
  }

  checkSameTeamOrEndgame(state, outroLogs, phaseLabel);
  endDeferredRespectsAndFlush(
    state,
    outroLogs,
    undefined,
    outroLogs.length > 0 ? undefined : nightLocLogsByLoc
  );

  // Cold-Blooded Survivor achievement: at least 1 tribute survives a night that is both a Freezing Night and a Hailstorm (Tundra)
  if (
    isFreezingNight &&
    isThunderstorm &&
    nightTheme.id === 'tundra' &&
    state.tributeOrder.some((id) => state.tributes[id]?.alive)
  ) {
    state.achievementFlags.coldBloodedSurvivor = true;
  }

  annotateCrossLocationTransitions(state, nightLocLogsByLoc);
  for (const loc of PHASE_LOCATION_ORDER) {
    if (nightLocLogsByLoc[loc].length > 0) {
      consolidateFallenLootLogs(nightLocLogsByLoc[loc]);
      locationSections.push({ location: loc, entries: nightLocLogsByLoc[loc] });
    }
  }

  state.isHeatwaveDay = false;
  syncStorylinesAfterPhase(state, outroLogs, phaseLabel, {
    awardPhaseBuzz: true,
    allowBroadcasts: !state.gameOver,
  });
  ensureVictorAnnouncementLogged(state, outroLogs, locationSections);
  refreshAllTributePeaks(state);

  // Night transitions to Fallen Tributes page (or directly to Results if game over with no deaths)
  state.pendingPhase =
    state.gameOver && state.deathsThisCycle.length === 0
      ? { type: 'results' }
      : { type: 'fallen', dayNumber: dayNum };

  const entries = [
    ...introLogs,
    ...locationSections.flatMap((s) => s.entries),
    ...outroLogs,
  ];

  syncAllLabyrinthLocations(state);
  enforceFinalEventLocationInvariant(state);
  const activeHolodeckNight =
    state.config.arenaThemeId === 'star_trek_enterprise'
      ? getActiveHolodeckProgram(state)
      : null;

  syncGreenLanternPhaseState(state);
  const page: SimulationPage = {
    id: nextId('page'),
    kind: 'night',
    title: `Night ${dayNum}`,
    subtitle: state.finalEventOccurred
      ? `Nocturnal showdown at ${locText(state, 'cornucopia')}`
      : nightKaijuTitle ?? `Campfires, sponsors, and nocturnal survival`,
    dayNumber: dayNum,
    arenaThemeId: state.config.arenaThemeId ?? 'classic',
    bannerLocation: startBannerLocation,
    ...(activeHolodeckNight && startBannerLocation === 'forest' && !state.finalEventOccurred
      ? { customBannerKey: activeHolodeckNight.bannerKey }
      : {}),
    ...(state.config.arenaThemeId === 'matrix_construct' &&
    !state.finalEventOccurred &&
    !nightKaijuBannerKey &&
    Boolean(state.biomeSystemState?.matrixZionMajorEventThisPhase) &&
    state.tributeOrder.some((id) => isTributeInZion(state.tributes[id]))
      ? { bannerOverrideKey: 'mb_matrix_construct_zion_real_world' }
      : {}),
    activeWeather: {
      isRaining,
      isThunderstorm,
      isFreezingNight,
      isFoggy,
      isBloodMoon,
      ...(nightKaijuBannerKey && !state.finalEventOccurred
        ? {
            hazardEventId: nightKaijuBannerKey,
            hazardName: nightKaijuTitle ?? 'Kaiju Clash',
          }
        : {}),
      ...(state.finalEventOccurred
        ? {
            isFinalEvent: true,
            hazardName: state.finalEventDisplayName ?? 'Final Event',
            hazardLocations: ['forest', 'field', 'lake'] as LocationId[],
          }
        : {}),
    },
    entries,
    introEntries: [...introLogs],
    locationSections: locationSections.map((sec) => ({
      location: sec.location,
      entries: [...sec.entries],
      ...(activeHolodeckNight && sec.location === 'forest'
        ? {
            customLabel: `Deck 11 Holodeck · ${activeHolodeckNight.name} (${activeHolodeckNight.series})`,
            customSubtitle: activeHolodeckNight.subtitle,
            customBannerKey: activeHolodeckNight.bannerKey,
          }
        : {}),
    })),
    outroEntries: [...outroLogs],
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
    startRosterSnapshot,
    startTeamsSnapshot,
    startRomancesSnapshot,
    startOrangeEventTributeIds: [],
    storylinesSnapshot: buildStorylinesSnapshot(state),
    victorIds: state.gameOver && state.victorIds.length > 0 ? [...state.victorIds] : undefined,
    kaijuMapState: buildKaijuMapStateSnapshot(state),
    kaijuLedgerSnapshot: buildKaijuLedgerSnapshot(state),
    biomeMapOverlay: buildBiomeMapOverlay(state),
    startBiomeMapOverlay,
  };
  state.isFoggy = false;
  state.isThunderstormPhase = false;
  state.isBloodMoon = false;
  setBloodMoonActive(false);
  return { engineState: state, page };
  } finally {
    setDeedRecordedListener(null);
    setBloodMoonActive(false);
    setActiveArenaStealthBonus(0);
    setActiveBiomeWeaponsOnly(false);
  }
}

export type GamemakerAction =
  | { type: 'queue_overrides'; overrides: Partial<GamemakerOverrides> }
  | {
      type: 'queue_encounter';
      tributeId: string;
      kind: GamemakerQueuedEncounterKind;
      label?: string;
    }
  | { type: 'remove_queued_encounter'; encounterId: string }
  | {
      type: 'sponsor_gift';
      tributeId: string;
      gift:
        | 'food_water'
        | 'medicine'
        | 'weapon'
        | 'weapon_t2'
        | 'weapon_t3'
        | 'weapon_t4'
        | 'weapon_t5'
        | 'armor'
        | 'armor_t2'
        | 'armor_t3'
        | 'armor_t4'
        | 'antipsychotics'
        | 'nightlock';
    }
  | { type: 'spotlight'; tributeId: string }
  | { type: 'heal_injury'; tributeId: string }
  | { type: 'place_bounty'; tributeId: string; reason?: string }
  | { type: 'clear_bounty'; tributeId: string }
  | { type: 'trigger_tracker_sweep' };

export function applyGamemakerAction(
  prevState: EngineState,
  action: GamemakerAction
): {
  engineState: EngineState;
  logEntry?: LogEntry;
  rosterSnapshot: TributeSnapshot[];
} {
  const state = deepCloneState(prevState);
  if (!state.gamemakerOverrides) state.gamemakerOverrides = {};
  if (!state.gamemakerActionsUsed) {
    state.gamemakerActionsUsed = {
      weather: false,
      arenaEvent: false,
      supplyDrop: false,
      twoVictorRule: false,
      log: [],
    };
  }
  const checkPuppetMaster = () => {
    const used = state.gamemakerActionsUsed!;
    if (used.weather && used.arenaEvent && used.supplyDrop && used.twoVictorRule) {
      state.achievementFlags.puppetMaster = true;
    }
  };
  const phaseTag = `Day ${state.dayNumber}`;

  if (action.type === 'queue_overrides') {
    state.gamemakerOverrides = {
      ...state.gamemakerOverrides,
      ...action.overrides,
    };
    const weatherList =
      action.overrides.forceWeathers && action.overrides.forceWeathers.length > 0
        ? action.overrides.forceWeathers
        : action.overrides.forceWeather
        ? [action.overrides.forceWeather]
        : [];
    if (weatherList.length > 0) {
      state.gamemakerActionsUsed.weather = true;
      const formatW = (w: GamemakerForcedWeather) =>
        state.config.arenaThemeId === 'tundra' && w === 'rain'
          ? 'snow'
          : state.config.arenaThemeId === 'tundra' && w === 'thunderstorm'
          ? 'hailstorm'
          : w;
      state.gamemakerActionsUsed.log.push(
        `${phaseTag}: Forced weather (${weatherList.map(formatW).join(' + ')})`
      );
    }
    if (action.overrides.forceArenaEvent || action.overrides.forceFinalEvent) {
      state.gamemakerActionsUsed.arenaEvent = true;
      state.gamemakerActionsUsed.log.push(
        `${phaseTag}: Triggered arena event (${action.overrides.forceArenaEvent ?? action.overrides.forceFinalEvent})`
      );
    }
    if (action.overrides.queueTwoVictorRule) {
      state.gamemakerActionsUsed.twoVictorRule = true;
      state.gamemakerActionsUsed.log.push(
        `${phaseTag}: Two-Victor Decree (${action.overrides.queueTwoVictorRule})`
      );
    }
    if (
      state.twoSameDistrictVictorsRuleActive &&
      action.overrides.queueTwoVictorRule !== undefined
    ) {
      state.gamemakerTwoVictorOutcome = action.overrides.queueTwoVictorRule;
      state.gamemakerOverrides.queueTwoVictorRule = null;
    }
    checkPuppetMaster();
    return {
      engineState: state,
      rosterSnapshot: buildRosterSnapshot(state),
    };
  }

  if (action.type === 'trigger_tracker_sweep') {
    const nextVal = !state.gamemakerOverrides.queueTrackerSweep;
    state.gamemakerOverrides.queueTrackerSweep = nextVal;
    if (nextVal) {
      state.gamemakerActionsUsed.log.push(`${phaseTag}: Queued Capitol Tracker Drone Sweep`);
    }
    return {
      engineState: state,
      rosterSnapshot: buildRosterSnapshot(state),
    };
  }

  if (action.type === 'remove_queued_encounter') {
    const existing = state.gamemakerOverrides.queuedEncounters ?? [];
    state.gamemakerOverrides.queuedEncounters = existing.filter(
      (q) => q.id !== action.encounterId
    );
    return {
      engineState: state,
      rosterSnapshot: buildRosterSnapshot(state),
    };
  }

  if (action.type === 'queue_encounter') {
    const targetTribute = state.tributes[action.tributeId];
    if (!targetTribute || !targetTribute.alive) {
      return {
        engineState: state,
        rosterSnapshot: buildRosterSnapshot(state),
      };
    }
    const existing = state.gamemakerOverrides.queuedEncounters ?? [];
    // Replace any prior queued encounter for the same tribute so queue stays crisp and predictable
    const filtered = existing.filter((q) => q.tributeId !== targetTribute.id);
    filtered.push({
      id: nextId('gm_enc'),
      tributeId: targetTribute.id,
      tributeName: targetTribute.name,
      kind: action.kind,
    });
    state.gamemakerOverrides.queuedEncounters = filtered;
    state.gamemakerActionsUsed.log.push(
      `${phaseTag}: Queued encounter (${action.label ?? action.kind}) → ${targetTribute.name}`
    );
    return {
      engineState: state,
      rosterSnapshot: buildRosterSnapshot(state),
    };
  }

  const target = state.tributes[action.tributeId];
  if (!target || !target.alive) {
    return {
      engineState: state,
      rosterSnapshot: buildRosterSnapshot(state),
    };
  }

  let logEntry: LogEntry | undefined;

  if (action.type === 'place_bounty') {
    const reason = action.reason?.trim() || 'Capitol Priority Target';
    target.hasCapitolBounty = true;
    target.capitolBountyReason = reason;
    state.gamemakerActionsUsed.log.push(`${phaseTag}: Placed Capitol Bounty → ${target.name} (${reason})`);
    const fundNote =
      typeof state.config.donationThreshold === 'number' && state.config.donationThreshold > 0
        ? ` and +${state.config.donationThreshold} sponsor funds`
        : '';
    const livingAlliesCount = target.teamId
      ? getTeamMembers(state, target.teamId).filter((m) => m.alive && m.id !== target.id).length
      : 0;
    const alliesRecoilClause = livingAlliesCount >= 2 ? 'allies recoil, and ' : '';
    logEntry = {
      id: nextId('log'),
      category: 'gamemaker',
      text: `Capitol Bounty Declared! The Gamemakers place a live bounty on ${target.name} (${reason})—betrayal odds double, ${alliesRecoilClause}whoever kills ${getPronouns(target).obj} wins massive sponsor favor (+5 popularity${fundNote})!`,
      involvedIds: [target.id],
    };
  } else if (action.type === 'clear_bounty') {
    target.hasCapitolBounty = false;
    target.capitolBountyReason = null;
    state.gamemakerActionsUsed.log.push(`${phaseTag}: Lifted Capitol Bounty → ${target.name}`);
    logEntry = {
      id: nextId('log'),
      category: 'gamemaker',
      text: `Capitol Decree: The Gamemakers rescind the active bounty on ${target.name}.`,
      involvedIds: [target.id],
    };
  } else if (action.type === 'sponsor_gift') {
    state.gamemakerActionsUsed.supplyDrop = true;
    state.gamemakerActionsUsed.log.push(`${phaseTag}: Supply Drop (${action.gift}) → ${target.name}`);
    const biomeId = state.config.arenaThemeId ?? 'classic';
    if (action.gift === 'food_water') {
      addFoodToTribute(target, 6, true);
      addWaterToTribute(target, 1.5, true);
      logEntry = {
        id: nextId('log'),
        category: 'gamemaker',
        text: `Gamemaker Drop: A silver parachute descends to ${target.name} with hot Capitol rations and purified water.`,
        involvedIds: [target.id],
        donationRecipientIds: [target.id],
      };
    } else if (action.gift === 'medicine') {
      target.bandages += 2;
      target.antibiotics += 1;
      target.ointment += 1;
      logEntry = {
        id: nextId('log'),
        category: 'gamemaker',
        text: `Gamemaker Drop: A silver parachute delivers bandages, antibiotics, and soothing ointment directly to ${target.name}.`,
        involvedIds: [target.id],
        donationRecipientIds: [target.id],
      };
    } else if (action.gift === 'antipsychotics') {
      target.antipsychotics += 1;
      logEntry = {
        id: nextId('log'),
        category: 'gamemaker',
        text: `Gamemaker Drop: A silver parachute delivers a vial of Capitol antipsychotics to ${target.name}.`,
        involvedIds: [target.id],
        donationRecipientIds: [target.id],
      };
    } else if (action.gift === 'nightlock') {
      const poisonBerriesName = getArenaTheme(state.config.arenaThemeId).hazards.poisonBerriesName;
      target.nightlockBerries += 2;
      target.knowsNightlock = true;
      logEntry = {
        id: nextId('log'),
        category: 'gamemaker',
        text: `Gamemaker Drop: A covert Capitol package slips poisonous ${poisonBerriesName} into ${target.name}'s pack.`,
        involvedIds: [target.id],
        donationRecipientIds: [target.id],
      };
    } else if (
      action.gift === 'weapon' ||
      action.gift === 'weapon_t2' ||
      action.gift === 'weapon_t3' ||
      action.gift === 'weapon_t4' ||
      action.gift === 'weapon_t5'
    ) {
      if (state.config.noWeaponsOrArmor) {
        addFoodToTribute(target, 6, true);
        addWaterToTribute(target, 1.5, true);
        logEntry = {
          id: nextId('log'),
          category: 'gamemaker',
          text: `Gamemaker Drop (Hand-to-Hand Rules): Weapons are banned this game—a silver parachute delivers emergency rations and clean water to ${target.name} instead!`,
          involvedIds: [target.id],
          donationRecipientIds: [target.id],
        };
      } else {
        let basePreferred: string;
        if (action.gift === 'weapon_t5') {
          basePreferred = 'trident';
        } else if (action.gift === 'weapon_t2') {
          basePreferred =
            target.combatStatPreference === 'strength'
              ? pickRandom(['mace', 'sickle', 'throwing_axes'])
              : target.combatStatPreference === 'dex'
              ? pickRandom(['daggers', 'javelin', 'rapier'])
              : pickRandom(['mace', 'sickle', 'daggers', 'javelin', 'rapier']);
        } else if (action.gift === 'weapon_t3') {
          basePreferred =
            target.combatStatPreference === 'strength'
              ? 'spear'
              : target.combatStatPreference === 'dex'
              ? 'bow'
              : 'shortsword';
        } else {
          // Tier 4 ('weapon_t4' or legacy 'weapon')
          basePreferred =
            target.combatStatPreference === 'strength'
              ? pickRandom(['battleaxe', 'longsword'])
              : target.combatStatPreference === 'dex'
              ? 'crossbow'
              : pickRandom(['longsword', 'battleaxe', 'crossbow']);
        }
        const preferred = resolveBiomeWeaponId(basePreferred, biomeId);
        const tierNum = WEAPONS[preferred]?.tier ?? 4;
        target.weaponId = preferred;
        target.weaponPoisoned = false;
        logEntry = {
          id: nextId('log'),
          category: 'gamemaker',
          text: `Gamemaker Drop: A gleaming silver parachute delivers ${formatWeaponWithArticle(preferred)} (Tier ${tierNum}) into ${target.name}'s hands!`,
          involvedIds: [target.id],
          donationRecipientIds: [target.id],
        };
      }
    } else if (
      action.gift === 'armor' ||
      action.gift === 'armor_t2' ||
      action.gift === 'armor_t3' ||
      action.gift === 'armor_t4'
    ) {
      if (state.config.noWeaponsOrArmor) {
        target.bandages += 2;
        addWaterToTribute(target, 1, true);
        logEntry = {
          id: nextId('log'),
          category: 'gamemaker',
          text: `Gamemaker Drop (Hand-to-Hand Rules): Armor is banned this game—a silver parachute delivers bandages and fresh water to ${target.name} instead!`,
          involvedIds: [target.id],
          donationRecipientIds: [target.id],
        };
      } else {
        const baseArmor =
          action.gift === 'armor_t2'
            ? 'leather'
            : action.gift === 'armor_t4'
            ? 'kevlar'
            : 'chainmail';
        const dropArmorId = resolveBiomeArmorId(baseArmor, biomeId);
        const armorTier = ARMORS[dropArmorId]?.tier ?? 3;
        target.armorId = dropArmorId;
        logEntry = {
          id: nextId('log'),
          category: 'gamemaker',
          text: isCapitolSiegeMode(state)
            ? `Rebellion Supply Drop: A District 13 crate delivers ${ARMORS[dropArmorId]?.name ?? 'Armor'} (Tier ${armorTier}) to ${target.name}!`
            : `Gamemaker Drop: A silver parachute delivers ${ARMORS[dropArmorId]?.name ?? 'Armor'} (Tier ${armorTier}) to ${target.name}!`,
          involvedIds: [target.id],
          donationRecipientIds: [target.id],
        };
      }
    }
  } else if (action.type === 'spotlight') {
    target.spotlightPopularityBonus = (target.spotlightPopularityBonus ?? 0) + 3;
    const isSiege = isCapitolSiegeMode(state);
    state.gamemakerActionsUsed.log.push(`${phaseTag}: ${isSiege ? 'Rebellion Spotlight' : 'Capitol Spotlight'} → ${target.name} (+3)`);
    logEntry = {
      id: nextId('log'),
      category: 'gamemaker',
      text: isSiege
        ? `Rebellion Propo Spotlight: District 13 cameras lock onto ${target.name}, surging ${getPronouns(target).poss} Rebellion support (+3)!`
        : `Capitol Gamemaker Spotlight: Broadcast cameras lock onto ${target.name}, surging ${getPronouns(target).poss} sponsor popularity (+3)!`,
      involvedIds: [target.id],
    };
  } else if (action.type === 'heal_injury') {
    state.gamemakerActionsUsed.log.push(`${phaseTag}: Emergency Drone Heal → ${target.name}`);
    if (target.criticalInjuries.length > 0) {
      const removed = target.criticalInjuries.shift()!;
      target.pendingCriticalDeath = false;
      target.pendingCriticalDeathIsSuicide = false;
      const label = formatCriticalInjuryLabel(removed);
      logEntry = {
        id: nextId('log'),
        category: 'gamemaker',
        text: isCapitolSiegeMode(state)
          ? `District 13 Med-Drop: A Rebellion medical drone treats ${target.name}, completely curing ${getPronouns(target).poss} ${label}.`
          : `Gamemaker Intervention: An emergency Capitol medical drone treats ${target.name}, completely curing ${getPronouns(target).poss} ${label}.`,
        involvedIds: [target.id],
      };
    } else {
      target.hunger = Math.max(0, target.hunger - 3);
      target.thirst = Math.max(0, target.thirst - 2);
      logEntry = {
        id: nextId('log'),
        category: 'gamemaker',
        text: `Gamemaker Intervention: A Capitol tonic restores ${target.name}'s strength and vitality.`,
        involvedIds: [target.id],
      };
    }
  }

  checkPuppetMaster();
  refreshAllTributePeaks(state);
  return {
    engineState: state,
    logEntry,
    rosterSnapshot: buildRosterSnapshot(state),
  };
}

export function applyGamemakerTrainingScoreOverride(
  prevState: EngineState,
  page: SimulationPage,
  tributeId: string,
  newScore: number
): {
  engineState: EngineState;
  page: SimulationPage;
} {
  const state = deepCloneState(prevState);
  if (!state.gamemakerActionsUsed) {
    state.gamemakerActionsUsed = {
      weather: false,
      arenaEvent: false,
      supplyDrop: false,
      twoVictorRule: false,
      log: [],
    };
  }
  const updatedPage = overrideTributeTrainingScore(
    state,
    page,
    tributeId,
    newScore,
    buildRosterSnapshot
  );
  refreshAllTributePeaks(state);
  return {
    engineState: state,
    page: updatedPage,
  };
}
