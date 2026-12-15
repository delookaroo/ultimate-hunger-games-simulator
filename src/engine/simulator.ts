import {
  ARMORS,
  EngineState,
  GamemakerForcedEvent,
  GamemakerForcedFinalEvent,
  GamemakerOverrides,
  LOCATION_LABELS,
  LocationId,
  LocationLogSection,
  LogEntry,
  RomanceRecord,
  SimulationConfig,
  SimulationPage,
  TeamSnapshot,
  TeamState,
  TrainingScoreEntry,
  TributeSetup,
  TributeSnapshot,
  TributeState,
  TributesPerDistrict,
  WEAPONS,
  getDefaultSimulationConfig,
} from './types';
import { getArenaTheme } from './arenaThemes';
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
  endDeferredRespectsAndFlush,
  endTeamRecord,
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
  resolvePendingMineExplosionsForLoc,
  resolveSoleSurvivorCriticalInjury,
  shareNightFoodAndWaterForTeam,
  treatFoodAndWaterForGroup,
  tryTreatAllCriticalInjuriesImmediate,
} from './injuriesAndNeeds';
import {
  applyPreGameRelationships,
  attemptDayCampSupplyTheftBetrayal,
  buildBetrayalContextNote,
  buildBetrayalTeamAftermath,
  finalizeBetrayalAllyKillBadDeeds,
  formInitialTeams,
  isInRomanceWith,
  processNightApologiesForTeam,
  processNightBetrayalForTeam,
  processNightBreakupsForTributes,
  processNightComfortingForTeam,
  processNightRomanceForTeam,
  processPhaseInsanityEvents,
  recordBetrayal,
} from './teamsAndSocial';
import { evaluateSingleGameBadgesForTribute } from './badgesAndAchievements';
import {
  RandomEncounterCampTarget,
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
  setBloodMoonActive,
  shuffle,
  v,
} from './weaponsAndText';

function deepCloneState(state: EngineState): EngineState {
  return JSON.parse(JSON.stringify(state)) as EngineState;
}

function buildRosterSnapshot(state: EngineState): TributeSnapshot[] {
  const sexCounts = computeTributeSexCounts(state);
  return state.tributeOrder.map((id) => {
    const t = state.tributes[id];
    const team = t.teamId ? state.teams[t.teamId] : null;
    const leaderName =
      team && state.tributes[team.leaderId] ? state.tributes[team.leaderId].name : null;
    const partnerIds =
      t.loverIds && t.loverIds.length > 0
        ? t.loverIds
        : t.loverId
        ? [t.loverId]
        : [];
    const partnerNames = partnerIds
      .map((pid) => state.tributes[pid]?.name)
      .filter((n): n is string => Boolean(n));
    const loverName =
      partnerNames.length > 0 ? formatNameList(partnerNames) : null;
    const secretAffairNames = Array.from(
      new Set(
        state.secretAffairs
          .flatMap((sa) => {
            const mIds =
              sa.memberIds && sa.memberIds.length > 0
                ? sa.memberIds
                : [sa.partnerAId, sa.partnerBId];
            if (!mIds.includes(t.id)) return [];
            return mIds
              .filter((oid) => oid !== t.id)
              .map((oid) => state.tributes[oid]?.name ?? null);
          })
          .filter((n): n is string => Boolean(n))
      )
    );
    const hatedByTarget = new Map<string, typeof t.hatedTributes>();
    for (const h of t.hatedTributes ?? []) {
      const arr = hatedByTarget.get(h.targetId) ?? [];
      arr.push(h);
      hatedByTarget.set(h.targetId, arr);
    }
    const hatedEntries: { targetName: string; reason: string }[] = [];
    for (const [targetId, entries] of hatedByTarget.entries()) {
      const targetName = state.tributes[targetId]?.name ?? 'Unknown';
      for (const reason of deduplicateHateReasons(entries)) {
        hatedEntries.push({ targetName, reason });
      }
    }
    const badDeedsCommitted = t.stats.badDeedsCommitted ?? 0;
    const totalTributes = state.tributeOrder.length;
    const livingNow = state.tributeOrder.filter((tid) => state.tributes[tid]?.alive).length;
    const reachedTop3 =
      (t.alive && livingNow <= 3) ||
      (t.deathOrder !== null && totalTributes - t.deathOrder < 3);
    const romancesInGame = state.romanceHistory.filter(
      (r) =>
        r.tributeAId === t.id ||
        r.tributeBId === t.id ||
        Boolean(r.memberIds?.includes(t.id))
    ).length;
    const hasActiveSecretAffair = state.secretAffairs.some((sa) => {
      const mIds =
        sa.memberIds && sa.memberIds.length > 0
          ? sa.memberIds
          : [sa.partnerAId, sa.partnerBId];
      return mIds.includes(t.id);
    });
    const hasUncaughtHistoricalAffair = state.romanceHistory.some(
      (r) =>
        r.startedAsSecretAffair &&
        (r.tributeAId === t.id ||
          r.tributeBId === t.id ||
          Boolean(r.memberIds?.includes(t.id))) &&
        r.endedReason !== 'cheated' &&
        !(r.revealedReason && /caught|exposed|discovered/i.test(r.revealedReason))
    );
    const hadAnySecretAffair =
      hasActiveSecretAffair ||
      hasUncaughtHistoricalAffair ||
      (t.stats.affairs?.length ?? 0) > 0;
    const uncaughtAffair =
      hasActiveSecretAffair ||
      hasUncaughtHistoricalAffair ||
      (hadAnySecretAffair && !t.stats.caughtInAffair);

    return {
      id: t.id,
      name: t.name,
      district: t.district,
      pronouns: t.pronouns,
      avatarUrl: t.avatarUrl,
      initialStr: t.initialStr,
      initialDex: t.initialDex,
      initialInt: t.initialInt,
      initialCha: t.initialCha,
      str: t.str,
      dex: t.dex,
      int: t.int,
      cha: t.cha,
      morality: t.morality,
      courage: t.courage,
      alive: t.alive,
      kills: t.kills,
      killedNames: [...(t.killedNames ?? [])],
      location: t.location,
      weaponName: WEAPONS[t.weaponId]?.name ?? 'Fists',
      weaponPoisoned: t.weaponPoisoned,
      armorName: ARMORS[t.armorId]?.name ?? 'None',
      hasWaterFilter: t.hasWaterFilter,
      treatedFood: t.treatedFood,
      untreatedFood: t.untreatedFood,
      treatedWater: t.treatedWater,
      untreatedWater: t.untreatedWater,
      bandages: t.bandages,
      medicinalHerbs: t.medicinalHerbs,
      ointment: t.ointment,
      antibiotics: t.antibiotics,
      antipsychotics: t.antipsychotics,
      nightlockBerries: t.nightlockBerries,
      knowsNightlock: t.knowsNightlock,
      trap: t.trap,
      hunger: t.hunger,
      hungerThreshold: t.hungerThreshold,
      thirst: t.thirst,
      thirstThreshold: t.thirstThreshold,
      insanityPoints: t.insanityPoints,
      insanityThreshold: t.insanityThreshold,
      injuryCount: t.criticalInjuries.length,
      injuryLabels: t.criticalInjuries.map(formatCriticalInjuryLabel),
      injuryDetails: t.criticalInjuries.map((inj) => ({
        label: formatCriticalInjuryLabel(inj),
        kind: inj.kind,
        daysRemaining: inj.daysRemaining,
        isBandaged: inj.isBandaged,
        causedByName: inj.causedByName,
      })),
      teamLeaderName: leaderName,
      loverName,
      secretAffairNames,
      hatedEntries,
      goodDeedsGiven: t.stats.goodDeedsPerformed ?? 0,
      badDeedsCommitted,
      popularity: computePopularityValue(state, t),
      donationFund: Math.round(t.donationFund * 10) / 10,
      totalDonationFunds: Math.round((t.stats.totalDonationFunds ?? 0) * 10) / 10,
      affairsCount: t.stats.affairs?.length ?? 0,
      sexCount: sexCounts.get(t.id) ?? 0,
      spotlightPopularityBonus: t.spotlightPopularityBonus ?? 0,
      trainingScore: t.trainingScore,
      causeOfDeath: t.causeOfDeath,
      gameBadgeStats: {
        criticalInjuriesReceived: t.stats.receivedCriticalInjuries?.length ?? 0,
        timesSpared: t.stats.sparedByNames?.length ?? 0,
        highestPopularity: t.stats.highestPopularity ?? 0,
        highestCombatScore: t.stats.highestCombatScore ?? 0,
        struckByLightning:
          !t.alive &&
          (Boolean(t.stats.lightningPhaseLabel) ||
            Boolean(t.causeOfDeath?.toLowerCase().includes('struck by lightning'))),
        orgyCount: t.stats.orgyCount ?? 0,
        bloodbathKills: t.stats.bloodbathKills ?? 0,
        wonBloodbathFullLoot: Boolean(t.stats.wonBloodbathFullLoot),
        foughtBeforeFinale: Boolean(t.stats.foughtBeforeFinale),
        wonOutnumbered1v3Plus: Boolean(t.stats.wonOutnumbered1v3Plus),
        tributesTrapped: t.stats.tributesTrapped ?? 0,
        poisonedWithNightlock: Boolean(t.stats.poisonedWithNightlock),
        joinedHatedTeam: Boolean(t.stats.joinedHatedTeam),
        fullMutinyTakeover: Boolean(t.stats.fullMutinyTakeover),
        selfSacrificed: Boolean(t.stats.selfSacrificed),
        starCrossedFinale: Boolean(t.stats.starCrossedFinale),
        inPolycule3Plus: Boolean(t.stats.inPolycule3Plus),
        inLoverKillerRomance: Boolean(t.stats.inLoverKillerRomance),
        caughtInAffair: Boolean(t.stats.caughtInAffair),
        uncaughtAffair,
        maxSimultaneousHaters: t.stats.maxSimultaneousHaters ?? 0,
        mercyKilledInFinalEvent: Boolean(t.stats.mercyKilledInFinalEvent),
        killedBear: Boolean(t.stats.killedBear),
        recoveredFrom3Insanity: Boolean(t.stats.recoveredFrom3Insanity),
        acquiredTrident: Boolean(t.stats.acquiredTrident || t.weaponId === 'trident'),
        avengedLover: Boolean(t.stats.avengedLover),
      },
    };
  });
}

function buildTeamsSnapshot(state: EngineState): TeamSnapshot[] {
  const result: TeamSnapshot[] = [];
  for (const team of Object.values(state.teams)) {
    const livingMembers = team.memberIds
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive));
    if (livingMembers.length < 2) continue;
    const leader =
      livingMembers.find((m) => m.id === team.leaderId) ?? livingMembers[0];
    const ordered = [
      leader,
      ...livingMembers.filter((m) => m.id !== leader.id),
    ];
    result.push({
      id: team.id,
      leaderId: leader.id,
      leaderName: leader.name,
      memberNames: ordered.map((m) => m.name),
      location: leader.location,
    });
  }
  return result;
}

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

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

function buildCurrentRomancesSnapshot(state: EngineState): RomanceRecord[] {
  return state.romanceHistory
    .filter((r) => {
      if (!r.isCurrent) return false;
      const memberIds =
        r.memberIds && r.memberIds.length > 0
          ? r.memberIds
          : [r.tributeAId, r.tributeBId];
      const livingMembers = memberIds.filter((id) => state.tributes[id]?.alive);
      if (livingMembers.length < 2) {
        return false;
      }
      if (r.isSecretAffair) {
        return state.secretAffairs.some(
          (sa) =>
            sa.romanceRecordId === r.id ||
            (sa.partnerAId === r.tributeAId && sa.partnerBId === r.tributeBId) ||
            (sa.partnerAId === r.tributeBId && sa.partnerBId === r.tributeAId)
        );
      }
      return true;
    })
    .map((r) => ({ ...r }));
}

function rollCornucopiaWeapon(): string {
  const r = Math.random() * 100;
  if (r < 20) return 'mace';
  if (r < 30) return 'throwing_axes';
  if (r < 40) return 'spear';
  if (r < 45) return 'longsword';
  if (r < 69) return 'daggers';
  if (r < 74) return 'rapier';
  if (r < 84) return 'bow';
  if (r < 89) return 'crossbow';
  if (r < 99) return 'shortsword';
  return 'trident';
}

function rollCornucopiaArmor(): string {
  const r = Math.random() * 100;
  if (r < 50) return 'padded';
  if (r < 80) return 'leather';
  if (r < 95) return 'chainmail';
  return 'kevlar';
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
  const weaponCount = overrides?.weapons ?? state.config.weaponSpawns;
  const armorCount = overrides?.armors ?? state.config.armorSpawns;
  for (let i = 0; i < weaponCount; i++) {
    state.cornucopiaWeapons.push(rollCornucopiaWeapon());
  }
  for (let i = 0; i < armorCount; i++) {
    state.cornucopiaArmors.push(rollCornucopiaArmor());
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

function getActiveParties(state: EngineState): TributeState[][] {
  const seenTeams = new Set<string>();
  const parties: TributeState[][] = [];
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t.alive) continue;
    if (t.teamId && state.teams[t.teamId]) {
      if (!seenTeams.has(t.teamId)) {
        seenTeams.add(t.teamId);
        const members = getTeamMembers(state, t.teamId);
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
  loc: LocationId
): void {
  const targetLoc: LocationId = state.finalEventOccurred ? 'cornucopia' : loc;
  const teamIds = new Set<string>();
  for (const m of party) {
    if (m.alive) setTributeLocation(m, targetLoc);
    if (m.teamId) teamIds.add(m.teamId);
  }
  for (const teamId of teamIds) {
    const team = state.teams[teamId];
    if (team) {
      team.location = targetLoc;
      for (const memberId of team.memberIds) {
        const mem = state.tributes[memberId];
        if (mem && mem.alive) setTributeLocation(mem, targetLoc);
      }
    }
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
  const resolvedConfig: SimulationConfig = {
    ...getDefaultSimulationConfig(tributesPerDistrict),
    ...configOverrides,
  };

  const sortedSetups = [...setups].sort((a, b) =>
    a.district !== b.district ? a.district - b.district : a.slot - b.slot
  );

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
      initialStr: s.str,
      initialDex: s.dex,
      initialInt: s.int,
      initialCha: s.cha,
      str: s.str,
      dex: s.dex,
      int: s.int,
      cha: s.cha,
      combatStatPreference,
      alive: true,
      kills: 0,
      killedNames: [],
      deathOrder: null,
      causeOfDeath: null,
      deathPhaseLabel: null,
      killedById: null,
      location: 'cornucopia',
      teamId: null,
      formerBetrayedIds: [],
      weaponId: 'fists',
      weaponPoisoned: false,
      armorId: 'none',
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
      stats: createInitialCareerStats(Math.max(s.str, s.dex), s.cha + 1),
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
    nightGoodDeedsThisPhase: [],
    isNightPhase: false,
    isHeatwaveDay: false,
    isFoggy: false,
    isThunderstormPhase: false,
    isBloodMoon: false,
    gamemakerOverrides: {},
    finalEventOccurred: false,
    finalEventType: null,
    finalEventDisplayName: null,
    twoSameDistrictVictorsRuleActive: false,
    sameDistrictRuleRevoked: false,
    treeStandoffs: [],
    lastFallenIntoMuttsOrFish: null,
    gameOver: false,
    victorIds: [],
    victoryMessage: '',
    achievementFlags: {
      startingTributeCount: tributeOrder.length,
      bloodbathDeaths: 0,
    },
    inBloodbathPhase: !resolvedConfig.preGameTrainingEnabled,
    inFinalePhase: false,
  };

  if (resolvedConfig.preGameTrainingEnabled) {
    const trainingPage = runPreGameTrainingPhase(state);
    return { engineState: state, initialPage: trainingPage };
  }

  const bloodbathPage = runBloodbathPhase(state);
  return { engineState: state, initialPage: bloodbathPage };
}

function runPreGameTrainingPhase(state: EngineState): SimulationPage {
  const logs: LogEntry[] = [];
  const trainingScores: TrainingScoreEntry[] = [];
  const theme = getArenaTheme(state.config.arenaThemeId);

  logs.push({
    id: nextId('log'),
    category: 'system',
    text: `Before entering ${theme.name}, the tributes complete private Gamemaker evaluations and live Capitol interviews with Caesar Flickerman.`,
  });

  const interviewLinesHigh = [
    'electrifies the Capitol audience with effortless poise and razor-sharp wit',
    'wins over the crowd with a fearless declaration of victory',
    'charms every sponsor in the auditorium with magnetic confidence',
    'leaves the Capitol audience roaring with a stunning, heartfelt plea',
  ];
  const interviewLinesMid = [
    'delivers a poised, memorable interview that catches several sponsors’ attention',
    'shows quiet grit on stage, earning polite applause from the Capitol crowd',
    'holds steady under the bright studio lights with a composed performance',
  ];
  const interviewLinesLow = [
    'stumbles nervously through the interview, drawing restless murmurs from the crowd',
    'brushes off the host with icy hostility, sparking divided whispers among sponsors',
    'freezes beneath the spotlights, struggling to win over Capitol donors',
  ];

  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (!t || !t.alive) continue;
    const rawAbility =
      3.5 +
      (t.initialStr + t.initialDex + t.initialInt) * 0.65 +
      (t.courage === 'brave' ? 0.6 : t.courage === 'cowardly' ? -0.4 : 0) +
      (Math.random() * 2.4 - 1.2);
    const score = Math.max(1, Math.min(12, Math.round(rawAbility)));
    t.trainingScore = score;

    let popularityDelta = 0;
    let startingFundBonus = 0;
    if (score >= 11) {
      popularityDelta += 3;
      startingFundBonus += 15;
    } else if (score >= 9) {
      popularityDelta += 2;
      startingFundBonus += 10;
    } else if (score >= 7) {
      popularityDelta += 1;
      startingFundBonus += 5;
    } else if (score <= 3 && t.initialCha >= 3) {
      // Charismatic underdog boost
      popularityDelta += 1;
      startingFundBonus += 5;
    }

    if (t.initialCha >= 3) {
      popularityDelta += 1;
      startingFundBonus += 5;
    }

    let highlight: string;
    if (t.initialCha >= 3 || score >= 10) {
      highlight = pickRandom(interviewLinesHigh);
    } else if (t.initialCha >= 1 || score >= 6) {
      highlight = pickRandom(interviewLinesMid);
    } else {
      highlight = pickRandom(interviewLinesLow);
    }

    if (popularityDelta > 0) {
      t.spotlightPopularityBonus += popularityDelta;
    }
    if (startingFundBonus > 0) {
      t.donationFund += startingFundBonus;
      t.stats.totalDonationFunds = (t.stats.totalDonationFunds ?? 0) + startingFundBonus;
    }

    trainingScores.push({
      tributeId: t.id,
      name: t.name,
      district: t.district,
      score,
      interviewHighlight: highlight,
      popularityDelta,
      avatarUrl: t.avatarUrl,
    });
  }

  trainingScores.sort((a, b) => b.score - a.score || a.district - b.district);

  const topScore = trainingScores[0]?.score ?? 0;
  const topScorers = trainingScores.filter((e) => e.score === topScore);
  if (topScorers.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'sponsor',
      text:
        topScorers.length === 1
          ? `Training Score Spotlight: ${topScorers[0].name} (District ${topScorers[0].district}) stuns the Gamemakers with a top score of ${topScore}/12, surging ahead as an early Capitol favorite!`
          : `Training Score Spotlight: ${formatNameList(topScorers.map((s) => s.name))} tie for the highest Gamemaker evaluation at ${topScore}/12!`,
      involvedIds: topScorers.map((s) => s.tributeId),
    });
  }

  // Highlight notable interviews (top 6 most notable by popularity delta / charisma)
  const featuredInterviews = [...trainingScores]
    .sort((a, b) => b.popularityDelta - a.popularityDelta || b.score - a.score)
    .slice(0, Math.min(8, trainingScores.length));

  for (const entry of featuredInterviews) {
    logs.push({
      id: nextId('log'),
      category: entry.popularityDelta > 0 ? 'sponsor' : 'social',
      text: `${entry.name} (D${entry.district}, Score ${entry.score}) ${entry.interviewHighlight}${entry.popularityDelta > 0 ? ` (+${entry.popularityDelta} starting popularity)` : ''}.`,
      involvedIds: [entry.tributeId],
    });
  }

  const lowestScore = trainingScores[trainingScores.length - 1]?.score ?? 0;
  if (lowestScore <= 4 && trainingScores.length >= 4) {
    const lowScorers = trainingScores.filter((e) => e.score === lowestScore).slice(0, 3);
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `At the bottom of the Gamemaker rankings, ${formatNameList(lowScorers.map((s) => s.name))} ${lowScorers.length === 1 ? 'receives' : 'receive'} a sobering score of ${lowestScore}/12—dismissed by Capitol oddsmakers as long shots.`,
      involvedIds: lowScorers.map((s) => s.tributeId),
    });
  }

  refreshAllTributePeaks(state);
  state.pendingPhase = { type: 'bloodbath', dayNumber: 1 };
  state.inBloodbathPhase = false;

  return {
    id: nextId('page'),
    kind: 'training',
    title: 'Pre-Game Training & Capitol Interviews',
    subtitle: `Gamemaker evaluations and live studio interviews ahead of ${theme.name}.`,
    dayNumber: 0,
    arenaThemeId: state.config.arenaThemeId ?? 'classic',
    entries: logs,
    trainingScores,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
  };
}

function runBloodbathPhase(state: EngineState): SimulationPage {
  state.inBloodbathPhase = true;
  state.pendingPhase = { type: 'day', dayNumber: 1, skipRandomEvent: true };

  // Run Bloodbath (Day 1)
  const logs: LogEntry[] = [];
  const phaseLabel = 'The Bloodbath';

  applyPreGameRelationships(state, logs);
  formInitialTeams(state);
  spawnCornucopiaLoot(state);

  // Announce initial alliances
  const teamList = Object.values(state.teams);
  if (teamList.length > 0) {
    for (const tm of teamList) {
      const leader = state.tributes[tm.leaderId];
      const members = tm.memberIds.map((id) => state.tributes[id].name);
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `Before the gong sounds, an alliance forms led by ${leader.name} (${formatNameList(members)}).`,
        involvedIds: tm.memberIds,
      });
    }
  }

  // Launch platforms rise & countdown begins (each tribute has 0.5% chance to step off early before or after "1...")
  logs.push({
    id: nextId('log'),
    category: 'system',
    text: `One by one, the tributes are raised up through the launch tubes onto their metal platforms surrounding the golden Cornucopia.`,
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
    if (t && t.alive && rollChance(0.005)) {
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
    if (count === 1) {
      for (const earlyT of earlyPodiumBeforeOne) {
        triggerPodiumMineDeath(earlyT);
      }
    }
    logs.push({
      id: nextId('log'),
      category: 'system',
      text: `${count}...`,
    });
    if (count === 1) {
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
    const initialPage: SimulationPage = {
      id: nextId('page'),
      kind: 'bloodbath',
      title: 'The Bloodbath — Day 1',
      subtitle: 'Tributes launch off their pedestals around the Cornucopia.',
      dayNumber: 1,
      arenaThemeId: state.config.arenaThemeId ?? 'classic',
      entries: logs,
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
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
    const dec = getBloodbathDecision(party.length, leader.courage);
    if (dec === 'run') {
      runners.push(party);
    } else if (dec === 'swipe') {
      swipersAll.push(...party);
    } else {
      fightersAll.push(...party);
      fighterParties.push(party);
    }
  }

  if (swipersAll.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'movement',
      text: `${formatTributeNames(swipersAll)} ${pv(swipersAll, 'dashes', 'dash')} toward the Cornucopia to swipe a weapon and flee.`,
      involvedIds: swipersAll.map((p) => p.id),
    });
  }

  for (const fParty of fighterParties) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `${formatTributeNames(fParty)} ${pv(fParty, 'charges', 'charge')} straight into the Cornucopia to fight for control!`,
      involvedIds: fParty.map((p) => p.id),
    });
  }

  const outerRegions: LocationId[] = ['forest', 'field', 'lake'];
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
        text: `${formatTributeNames(group)} ${pv(group, 'retreats', 'retreat')} immediately from the Cornucopia into ${LOCATION_LABELS[dest]}.`,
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
      hasMed: boolean;
      tributes: TributeState[];
    }
  >();
  const medOnlySwipers: TributeState[] = [];
  const emptyHandedSwipers: TributeState[] = [];

  for (const sw of orderedSwipers) {
    let grabbedWeaponText = '';
    if (rollChance(0.75)) {
      const usable = state.cornucopiaWeapons.filter((wId) => canUseWeapon(sw, wId));
      if (usable.length > 0) {
        const picked = pickRandom(usable);
        const idx = state.cornucopiaWeapons.indexOf(picked);
        if (idx >= 0) state.cornucopiaWeapons.splice(idx, 1);
        sw.weaponId = picked;
        grabbedWeaponText = formatWeaponWithArticle(picked);
      }
    }

    const grabbedMed = rollChance(0.25);
    if (grabbedMed) {
      sw.bandages += 1;
    }

    if (grabbedWeaponText) {
      const key = `${grabbedWeaponText}|${grabbedMed ? 'med' : 'nomed'}`;
      const existing = grabGroups.get(key);
      if (existing) {
        existing.tributes.push(sw);
      } else {
        grabGroups.set(key, {
          weaponText: grabbedWeaponText,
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
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: grp.hasMed
        ? `${names} ${eachStr}${verb} ${grp.weaponText} and bandages from the Cornucopia.`
        : `${names} ${eachStr}${verb} ${grp.weaponText} from the Cornucopia cache.`,
      involvedIds: grp.tributes.map((t) => t.id),
    });
  }
  if (medOnlySwipers.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(medOnlySwipers)} ${pv(medOnlySwipers, 'fails', 'fail')} to grab a weapon in the scramble, but ${pv(medOnlySwipers, 'manages', 'manage')} to swipe bandages from the Cornucopia.`,
      involvedIds: medOnlySwipers.map((t) => t.id),
    });
  }
  if (emptyHandedSwipers.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'movement',
      text: `${formatTributeNames(emptyHandedSwipers)} ${pv(emptyHandedSwipers, 'darts', 'dart')} into the Cornucopia, but ${pv(emptyHandedSwipers, 'fails', 'fail')} to grab a weapon in the chaos.`,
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
        text: `With superior speed, ${formatTributeNames(group)} ${pv(group, 'escapes', 'escape')} the Cornucopia into ${LOCATION_LABELS[dest]} before fighting erupts.`,
        involvedIds: group.map((t) => t.id),
      });
    }
  }

  // Check if engaged swipers still fight if there are fighters
  const deathsBeforeBloodbathClash = state.deathLog.length;
  let bloodbathWinners: TributeState[] = [];
  let hadBloodbathFighting = false;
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

  // Winner stocks up on everything at the Cornucopia (including wounded teammates whose team secured the Cornucopia)
  const finalBloodbathWinners: TributeState[] = [];
  const seenBbWinnerIds = new Set<string>();
  for (const w of bloodbathWinners) {
    if (!w.alive) continue;
    if (!seenBbWinnerIds.has(w.id)) {
      seenBbWinnerIds.add(w.id);
      finalBloodbathWinners.push(w);
    }
    if (w.teamId && state.teams[w.teamId]) {
      for (const tm of getTeamMembers(state, w.teamId)) {
        if (tm.alive && tm.location === 'cornucopia' && !seenBbWinnerIds.has(tm.id)) {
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

      w.bandages += 2;
      addFoodToTribute(w, 15, true);
      w.treatedWater = 2;
      w.untreatedWater = 0;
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
    const skipsMines = skipMinesChance > 0 && rollChance(skipMinesChance);
    if (skipsMines) {
      state.pendingMineHolderId = null;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${formatTributeNames(ordered)} ${pv(ordered, 'claims', 'claim')} victory at the Cornucopia, stocking up on the best weapons and armor, 5 days of rations, and bandages (${mineHolder.name} thinks better of it and leaves the mines behind).`,
        involvedIds: ordered.map((w) => w.id),
      });
    } else {
      state.pendingMineHolderId = mineHolder.id;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${formatTributeNames(ordered)} ${pv(ordered, 'claims', 'claim')} victory at the Cornucopia, stocking up on the best weapons and armor, 5 days of rations, bandages, and mines (${mineHolder.name} takes the mines).`,
        involvedIds: ordered.map((w) => w.id),
      });
    }

    if (hadBloodbathFighting) {
      const winnerNames = formatTributeNames(ordered);
      const spotlightMoment =
        ordered.length === 1
          ? `${winnerNames} dominates the Bloodbath clash and seizes the Cornucopia spoils, captivating Capitol sponsors.`
          : `${winnerNames} dominate the Bloodbath clash and seize the Cornucopia spoils, captivating Capitol sponsors.`;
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
      // 50% chance of staying at Cornucopia or leaving
      if (rollChance(0.5)) {
        const dest = pickRandom(outerRegions);
        setPartyLocation(state, livingWinners, dest);
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${formatTributeNames(livingWinners)} ${pv(livingWinners, 'packs', 'pack')} ${livingWinners.length === 1 ? getPronouns(livingWinners[0]).poss : 'their'} spoils and ${pv(livingWinners, 'heads', 'head')} into ${LOCATION_LABELS[dest]}.`,
          involvedIds: livingWinners.map((w) => w.id),
        });
      } else {
        setPartyLocation(state, livingWinners, 'cornucopia');
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${formatTributeNames(livingWinners)} ${pv(livingWinners, 'decides', 'decide')} to hold the Cornucopia as ${livingWinners.length === 1 ? getPronouns(livingWinners[0]).poss : 'their'} base.`,
          involvedIds: livingWinners.map((w) => w.id),
        });
      }
    }
  }

  syncSleepingSyrupAndCamouflage(state, logs);
  refreshAllTributePeaks(state);

  const initialPage: SimulationPage = {
    id: nextId('page'),
    kind: 'bloodbath',
    title: 'The Bloodbath — Day 1',
    subtitle: 'Tributes launch off their pedestals around the Cornucopia.',
    dayNumber: 1,
    arenaThemeId: state.config.arenaThemeId ?? 'classic',
    entries: logs,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
  };

  return initialPage;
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

  if (living.length === 0) {
    state.gameOver = true;
    state.victorIds = [];
    state.victoryMessage = 'Every tribute in the arena has perished. There is no victor.';
    return true;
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
  state.inFinalePhase = true;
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
        ? `With no enemies left in the arena, the final ${living.length} allies (${formatTributeNames(living)}) turn on one another—with romantic partners sticking together against the rest!`
        : `With no enemies left in the arena, the final ${living.length} allies (${formatTributeNames(living)}) turn on one another in a desperate free-for-all!`,
      involvedIds: living.map((l) => l.id),
    });

    // Break the old shared team so factions can fight cleanly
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

    // Re-evaluate the final 2 survivors (if they came from an all-romance finale, apply 2-tribute romance logic)
    return resolveFinalTwoTributes(state, remaining[0], remaining[1], logs, phaseLabel, true, {
      useRomanceFinalTwoAfterForcedTurn:
        turnedOnOwnRomanceInFinale && isInRomanceWith(remaining[0], remaining[1]),
    });
  }

  // Exactly 2 living tributes on the same team (or in the same romance)
  return resolveFinalTwoTributes(state, living[0], living[1], logs, phaseLabel, true);
  } finally {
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
              ? `Badly wounded and alone, ${t.name} conceals ${p.refl} among overturned crates and the shadow of the golden Cornucopia.`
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
  if (
    !state.twoSameDistrictVictorsRuleActive ||
    state.sameDistrictRuleRevoked ||
    tA.district !== tB.district
  ) {
    return false;
  }
  if (rollChance(0.5)) {
    tA.stats.starCrossedFinale = true;
    tB.stats.starCrossedFinale = true;
    state.achievementFlags.starCrossedVictors = true;
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `Trumpets ring out across the arena! The Gamemakers honor their rule change, crowning ${tA.name} and ${tB.name} of District ${tA.district} as joint Victors of the Hunger Games!`,
      involvedIds: [tA.id, tB.id],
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
        category: 'combat',
        text: surpriseMsg,
        involvedIds: [evil.id, victim.id],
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

function runArenaDisasterOrRestock(
  state: EngineState,
  dayNumber: number,
  isNight: boolean,
  forcedEvent?: GamemakerForcedEvent | null
): SimulationPage | null {
  const eventChance = state.config.eventChance / 100;
  if (!forcedEvent && !rollChance(eventChance)) return null;

  const phaseLabel = `Arena Event (${isNight ? 'Night' : 'Day'} ${dayNumber})`;
  const deathsBefore = state.deathLog.length;
  const logs: LogEntry[] = [];
  const healingEnabled = state.config.healingCriticalInjuriesEnabled;

  if (forcedEvent === 'feast' || (!forcedEvent && rollChance(0.25))) {
    // THE FEAST (Cornucopia Restock)
    resetPhaseTransientFlags(state);
    state.isFoggy = false;
    state.isThunderstormPhase = false;
    const remainingTributeCount = state.tributeOrder.filter(
      (id) => state.tributes[id]?.alive
    ).length;
    spawnCornucopiaLoot(state, getRestockLootCounts(remainingTributeCount));
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `A massive Feast announcement echoes across the arena! Fresh weapons, armor, rations, ${healingEnabled ? 'bandages, ointment, antibiotics, and antipsychotic pills' : 'and bandages'} appear at the Cornucopia.`,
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
          text: `Already camped at the Cornucopia, ${formatTributeNames(ordered)} immediately ${pv(ordered, 'stocks', 'stock')} up on the Feast supplies.`,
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
            text: `Having grabbed what ${ordered.length === 1 ? `${getPronouns(ordered[0]).subj} ${v(ordered[0], 'needs', 'need')}` : 'they need'}, ${formatTributeNames(ordered)} ${pv(ordered, 'slips', 'slip')} out into ${LOCATION_LABELS[dest]} before rivals arrive.`,
            involvedIds: ordered.map((h) => h.id),
          });
        } else {
          travelersFighting.push(...ordered);
          for (const h of ordered) alreadyAtCornucopiaFighterIds.add(h.id);
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: state.finalEventOccurred
              ? `${formatTributeNames(ordered)} ${pv(ordered, 'cannot', 'cannot')} leave the Cornucopia and ${pv(ordered, 'stays', 'stay')} to fight any challengers!`
              : `${formatTributeNames(ordered)} ${pv(ordered, 'stays', 'stay')} at the Cornucopia to fight any challengers!`,
            involvedIds: ordered.map((h) => h.id),
          });
        }
        continue;
      }

      syncSleepingSyrupAndCamouflage(state);
      const healthy = ableMembers.filter((m) =>
        injuryCap === null ? true : m.criticalInjuries.length < Math.max(1, injuryCap - 1)
      );
      let isDesperateSwipe = false;
      let going: TributeState[] = healthy;
      let dec: 'run' | 'swipe' | 'fight';

      if (healthy.length === 0) {
        // A solo tribute or full team where everyone is at the critical-injury threshold (e.g. 2 critical injuries)
        // has a chance to go to the Feast out of desperation, strictly to swipe (never with the goal to fight).
        const leader = getPartyLeader(state, ableMembers);
        const desperationSwipeChance =
          (leader.courage === 'brave' ? 0.5 : leader.courage === 'neutral' ? 0.35 : 0.2) +
          (ableMembers.length >= 2 ? 0.1 : 0);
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
            text: `${formatTributeNames(going)} ${pv(going, 'marches', 'march')} on the Cornucopia to contest the Feast!`,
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
    if (feastNormalSwipers.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${formatTributeNames(feastNormalSwipers)} ${pv(feastNormalSwipers, 'rushes', 'rush')} the Cornucopia to swipe food, water, medicine, and spare gear.`,
        involvedIds: feastNormalSwipers.map((h) => h.id),
      });
    }
    if (feastDesperateSwipers.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `Out of desperation despite ${feastDesperateSwipers.length === 1 ? getPronouns(feastDesperateSwipers[0]).poss : 'their'} critical injuries, ${formatTributeNames(feastDesperateSwipers)} ${pv(feastDesperateSwipers, 'rushes', 'rush')} the Cornucopia to swipe food, water, medicine, and spare gear.`,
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
          text: `${formatTributeNames(group)} ${pv(group, 'escapes', 'escape')} the Feast swiftly into ${LOCATION_LABELS[dest]} without being intercepted.`,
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
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: hadFeastFighting
          ? `${formatTributeNames(ordered)} ${pv(ordered, 'wins', 'win')} the Feast clash and ${pv(ordered, 'claims', 'claim')} the remaining Cornucopia gear and rations.`
          : `${formatTributeNames(ordered)} ${pv(ordered, 'goes', 'go')} unchallenged at the Feast and ${pv(ordered, 'claims', 'claim')} the remaining Cornucopia gear and rations.`,
        involvedIds: ordered.map((w) => w.id),
      });
      tryTreatAllCriticalInjuriesImmediate(state, ordered, logs, phaseLabel);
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
              ? `${formatTributeNames(waitingAtCamp)} ${pv(waitingAtCamp, 'rejoins', 'rejoin')} ${formatTributeNames(returningMembers)} at the Cornucopia.`
              : `After the Feast, ${formatTributeNames(returningMembers)} ${pv(returningMembers, 'returns', 'return')} to ${LOCATION_LABELS[regroupLoc]} to regroup with ${formatTributeNames(waitingAtCamp)}.`,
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
      locationLabel: 'Cornucopia',
      deathsCount: restockDeaths.length,
      deadTributeNames: restockDeaths.map((d) => d.name),
    });

    return {
      id: nextId('page'),
      kind: 'event',
      title: `Arena Event — The Feast`,
      subtitle: `${isNight ? 'Night' : 'Day'} ${dayNumber} Event`,
      dayNumber,
      arenaThemeId: state.config.arenaThemeId ?? 'classic',
      activeWeather: {
        hazardLocation: 'cornucopia',
        hazardName: 'The Feast',
      },
      entries: logs,
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
    };
  }

  // DISASTER EVENT (2 options per outer region: Forest = Fire Storm / Monkey Mutt Attack,
  // Lake = Acidic Fog / Tidal Wave, Field = Dust Storm / Tornado)
  type AreaEventDef = {
    id: 'fire_storm' | 'monkey_mutts' | 'acidic_fog' | 'tidal_wave' | 'dust_storm' | 'tornado';
    loc: LocationId;
    eventName: string;
    verbDeath: string;
    introText: string;
  };
  const regionEvents: Record<'forest' | 'lake' | 'field', AreaEventDef[]> = {
    forest: [
      {
        id: 'fire_storm',
        loc: 'forest',
        eventName: 'Fire Storm',
        verbDeath: 'burned to death in a fire storm',
        introText: `Gamemakers unleash a sudden Fire Storm across ${LOCATION_LABELS.forest}!`,
      },
      {
        id: 'monkey_mutts',
        loc: 'forest',
        eventName: 'Monkey Mutt Attack',
        verbDeath: 'torn apart by monkey mutts',
        introText: `Gamemakers unleash a vicious Monkey Mutt Attack across ${LOCATION_LABELS.forest}!`,
      },
    ],
    lake: [
      {
        id: 'acidic_fog',
        loc: 'lake',
        eventName: 'Acidic Fog',
        verbDeath: 'dissolved in corrosive acidic fog',
        introText: `Gamemakers unleash a sudden Acidic Fog across ${LOCATION_LABELS.lake}!`,
      },
      {
        id: 'tidal_wave',
        loc: 'lake',
        eventName: 'Tidal Wave',
        verbDeath: 'swept under and drowned by a tidal wave',
        introText: `Gamemakers trigger a massive Tidal Wave crashing across ${LOCATION_LABELS.lake}!`,
      },
    ],
    field: [
      {
        id: 'dust_storm',
        loc: 'field',
        eventName: 'Dust Storm',
        verbDeath: 'suffocated in a choking dust storm',
        introText: `Gamemakers unleash a sudden Dust Storm across ${LOCATION_LABELS.field}!`,
      },
      {
        id: 'tornado',
        loc: 'field',
        eventName: 'Tornado',
        verbDeath: 'swept away and killed by a tornado',
        introText: `Gamemakers unleash a monstrous Tornado tearing across ${LOCATION_LABELS.field}!`,
      },
    ],
  };

  const regionRaffle: ('forest' | 'lake' | 'field')[] = [];
  for (const loc of ['forest', 'lake', 'field'] as const) {
    const inRegion = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t.alive && t.location === loc);
    if (inRegion.length === 0) continue;
    const avgKarmaLuck = Math.round(
      inRegion.reduce((sum, t) => sum + getKarmaLuckScore(t), 0) / inRegion.length
    );
    const entries = Math.max(1, 5 - avgKarmaLuck); // -2->7, -1->6, 0->5, ..., 4->1
    for (let i = 0; i < entries; i++) regionRaffle.push(loc);
  }

  let chosenEvent: AreaEventDef | undefined;
  if (forcedEvent) {
    const allDisasters = [
      ...regionEvents.forest,
      ...regionEvents.lake,
      ...regionEvents.field,
    ];
    chosenEvent = allDisasters.find((ev) => ev.id === forcedEvent);
  }
  if (!chosenEvent) {
    if (regionRaffle.length === 0) return null;
    const chosenLoc = pickRandom(regionRaffle);
    chosenEvent = pickRandom(regionEvents[chosenLoc]);
  }
  const victims = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive && t.location === chosenEvent.loc);

  state.activeArenaEventSuicideContext = chosenEvent.id;

  try {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: chosenEvent.introText,
      involvedIds: victims.map((v) => v.id),
    });

    const otherOuter: LocationId[] = (['forest', 'field', 'lake'] as LocationId[]).filter(
      (l) => l !== chosenEvent.loc
    );

    const partyDestMap = new Map<string, LocationId>();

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

      if (r < deathChance) {
        const failDetail =
          chosenEvent.id === 'fire_storm'
            ? `${vic.name} fails to outrun the fire storm and is consumed by the flames.`
            : chosenEvent.id === 'monkey_mutts'
            ? `${vic.name} fails to outrun the snarling monkey mutts and is torn apart in the forest.`
            : chosenEvent.id === 'acidic_fog'
            ? `${vic.name} fails to outrun the acidic fog and is dissolved by the toxic fog.`
            : chosenEvent.id === 'tidal_wave'
            ? `${vic.name} fails to outrun the towering tidal wave and is swept under and drowned.`
            : chosenEvent.id === 'dust_storm'
            ? `${vic.name} fails to outrun the dust storm and suffocates in the blinding storm.`
            : `${vic.name} fails to outrun the howling tornado and is violently swept into the funnel to ${vp.poss} death.`;
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: failDetail,
          involvedIds: [vic.id],
        });
        killTribute(state, vic, chosenEvent.verbDeath, phaseLabel, logs);
      } else if (r < deathChance + secondChance) {
        if (chosenEvent.id === 'tidal_wave' || chosenEvent.id === 'tornado') {
          // STR check in place of injury: -2 or lower -> 0%, -1 -> 12.5%, 0 -> 25%, 1 -> 37.5%, 2 -> 50%, 3 -> 62.5%, 4 -> 75%
          const clampedStr = Math.max(-2, Math.min(4, vic.str));
          const strPassChance = (clampedStr + 2) * 0.125;
          if (rollChance(strPassChance)) {
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text:
                chosenEvent.id === 'tidal_wave'
                  ? `${vic.name} is hit by the tail end of the tidal wave, but fights the surge without being pulled under and scrambles out of ${LOCATION_LABELS.lake} unharmed.`
                  : `Caught at the edge of the vortex, ${vic.name} braces hard, resists the pull of the tornado, and escapes ${LOCATION_LABELS.field} unharmed.`,
              involvedIds: [vic.id],
            });
          } else {
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text:
                chosenEvent.id === 'tidal_wave'
                  ? `${vic.name} is slammed by the surging tidal wave and cannot resist the undertow, getting pulled under and drowned.`
                  : `Caught by the tornado's suction, ${vic.name} cannot resist the pull of the winds and is hurled to ${vp.poss} death.`,
              involvedIds: [vic.id],
            });
            killTribute(
              state,
              vic,
              chosenEvent.id === 'tidal_wave'
                ? 'pulled under and drowned by a tidal wave'
                : 'pulled into a tornado and killed',
              phaseLabel,
              logs
            );
          }
        } else if (chosenEvent.id === 'dust_storm') {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${vic.name} escapes the dust storm, but inhales toxic particulate and contracts valley fever.`,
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
            phaseLabel
          );
        } else if (chosenEvent.id === 'monkey_mutts') {
          const part = chooseWoundBodyPart(vic);
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${vic.name} fights past the monkey mutts and escapes ${LOCATION_LABELS.forest}, but suffers a vicious bite and claw wound across ${vp.poss} ${part === 'stomach' ? 'torso' : part}.`,
            involvedIds: [vic.id],
          });
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'wound',
              bodyPart: part,
              woundType: 'gash',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: getWoundDuration(vic.initialStr),
            },
            logs,
            phaseLabel
          );
        } else {
          const part = chooseWoundBodyPart(vic);
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${vic.name} escapes ${LOCATION_LABELS[chosenEvent.loc]} with severe ${chosenEvent.loc === 'forest' ? 'fire' : 'chemical'} burns across ${vp.poss} ${part === 'stomach' ? 'torso' : part}.`,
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
            phaseLabel
          );
        }
      } else {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text:
            chosenEvent.id === 'monkey_mutts'
              ? `${vic.name} outruns the surging monkey mutts and escapes ${LOCATION_LABELS.forest} completely unharmed.`
              : chosenEvent.id === 'tidal_wave'
              ? `${vic.name} outruns the crashing tidal wave and sprints clear of ${LOCATION_LABELS.lake} completely unharmed.`
              : chosenEvent.id === 'tornado'
              ? `${vic.name} outruns the howling tornado and sprints out of ${LOCATION_LABELS.field} completely unharmed.`
              : `${vic.name} sprints out of ${LOCATION_LABELS[chosenEvent.loc]} completely unharmed.`,
          involvedIds: [vic.id],
        });
      }

      if (vic.alive) {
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

        if (rollChance(0.5)) {
          addInsanityPoints(
            state,
            vic,
            1,
            `Surviving the ${chosenEvent.eventName.toLowerCase()} leaves ${vic.name} deeply rattled`,
            logs,
            phaseLabel
          );
        }
      }
    }

    finalizePendingCriticalDeaths(state, logs, phaseLabel, undefined, (allies, fallen) =>
      lootDefeatedLosers(state, allies, fallen, logs, phaseLabel)
    );
  } finally {
    state.activeArenaEventSuicideContext = null;
  }
  const disasterDeaths = state.deathLog.slice(deathsBefore);
  state.arenaEventHistory.push({
    id: nextId('evt'),
    name: chosenEvent.eventName,
    phaseLabel: `${isNight ? 'Night' : 'Day'} ${dayNumber}`,
    locationLabel: LOCATION_LABELS[chosenEvent.loc],
    deathsCount: disasterDeaths.length,
    deadTributeNames: disasterDeaths.map((d) => d.name),
  });

  return {
    id: nextId('page'),
    kind: 'event',
    title: `Arena Event — ${chosenEvent.eventName}`,
    subtitle: `${isNight ? 'Night' : 'Day'} ${dayNumber} Hazard in ${LOCATION_LABELS[chosenEvent.loc]}`,
    dayNumber,
    arenaThemeId: state.config.arenaThemeId ?? 'classic',
    activeWeather: {
      hazardLocation: chosenEvent.loc,
      hazardName: chosenEvent.eventName,
    },
    entries: logs,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
  };
}

function runFinalEventAndBattle(
  state: EngineState,
  dayNumber: number,
  forcedFinalEvent?: GamemakerForcedFinalEvent | null
): SimulationPage {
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
  const logs: LogEntry[] = [];

  const finalTypes = [
    {
      id: 'mutts',
      title: 'Mutts Unleashed',
      intro: 'Packs of vicious Capitol muttations storm out of the treeline, forcing every surviving tribute onto the Cornucopia!',
      failText: 'is mauled to death by the mutts',
      cause: 'mauled to death by Capitol mutts',
      useStr: false,
    },
    {
      id: 'lizard_mutts',
      title: 'Lizard Mutts',
      intro: 'A hissing pack of pale, razor-clawed lizard mutts surges out of the shadows, forcing every surviving tribute onto the Cornucopia!',
      failText: 'is torn apart by the lizard mutts',
      cause: 'torn apart by Capitol lizard mutts',
      useStr: false,
    },
    {
      id: 'dome',
      title: 'Shrinking Barrier Dome',
      intro: 'The arena forcefield begins collapsing inward at lethal speed, driving all remaining tributes toward the Cornucopia!',
      failText: 'is caught by the shrinking dome and disintegrated',
      cause: 'disintegrated by the shrinking arena dome',
      useStr: false,
    },
    {
      id: 'flood',
      title: 'Flooded Arena',
      intro: 'Torrential floodwaters surge across the arena lowlands, swarming with carnivorous piranha-like fish as tributes scramble to the top of the Cornucopia!',
      failText: 'is dragged under and devoured by carnivorous fish',
      cause: 'eaten by carnivorous fish in the flooded arena',
      useStr: false,
    },
    {
      id: 'birds',
      title: 'Carnivorous Bird Swarm',
      intro: 'A darkening cloud of flesh-eating birds blankets the arena, avoiding only the Cornucopia clearing!',
      failText: 'is torn apart by the swarm of carnivorous birds',
      cause: 'devoured by a swarm of carnivorous birds',
      useStr: false,
    },
    {
      id: 'blizzard',
      title: 'Sudden Blizzard',
      intro: 'An Arctic whiteout freezes the outer regions while a radiant heat field warms only the Cornucopia center!',
      failText: 'collapses in the snow and freezes to death',
      cause: 'froze to death in the final blizzard',
      useStr: true,
    },
  ] as const;

  const chosen =
    (forcedFinalEvent ? finalTypes.find((ft) => ft.id === forcedFinalEvent) : undefined) ??
    pickRandom([...finalTypes]);
  state.finalEventType = chosen.id;
  state.finalEventDisplayName = chosen.title;
  state.activeArenaEventSuicideContext = chosen.id;
  beginDeferredRespects(state);
  let gameEnded = false;
  try {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: chosen.intro,
    });

    const livingBefore = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t) => t.alive);

    for (const t of livingBefore) {
      if (t.location === 'cornucopia') {
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `Already positioned at the Cornucopia, ${t.name} climbs safely onto the summit.`,
          involvedIds: [t.id],
        });
      } else {
        recordHazardEncounter(t);
        const stat = Math.max(-4, Math.min(4, chosen.useStr ? t.str : t.dex));
        const deathChance = 0.3 - stat * 0.05; // -4->50%, ..., 4->10%
        if (rollChance(deathChance)) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${t.name} ${chosen.failText} before reaching the Cornucopia.`,
            involvedIds: [t.id],
          });
          killTribute(state, t, chosen.cause, phaseLabel, logs);
        } else {
          setTributeLocation(t, 'cornucopia');
          if (t.teamId && state.teams[t.teamId]) state.teams[t.teamId].location = 'cornucopia';
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `${t.name} fights through the chaos and climbs onto the Cornucopia.`,
            involvedIds: [t.id],
          });
        }
      }

      if (t.alive && rollChance(0.5)) {
        addInsanityPoints(
          state,
          t,
          1,
          `The terror of the final event pushes ${t.name}'s nerves to the edge`,
          logs,
          phaseLabel
        );
      }
    }

    const tryFinalEventMercyKill = () => {
      if (
        !state.lastFallenIntoMuttsOrFish ||
        (state.finalEventType !== 'mutts' &&
          state.finalEventType !== 'lizard_mutts' &&
          state.finalEventType !== 'flood')
      ) {
        return;
      }
      const fallenInfo = state.lastFallenIntoMuttsOrFish;
      const fallenTribute = state.tributes[fallenInfo.tributeId];
      const livingSurvivors = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t.alive);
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
            fallenInfo.kind === 'lizard_mutts'
              ? 'the pack of lizard mutts'
              : fallenInfo.kind === 'mutts'
              ? 'the pack of mutts'
              : 'the swarm of carnivorous fish';
          const fp = getPronouns(fallenTribute);
          mercyKiller.stats.mercyKilledInFinalEvent = true;
          state.achievementFlags.mercyInTheMadness = true;
          recordGoodDeedPerformed(mercyKiller, `Mercy-killed ${fallenInfo.tributeName}`);
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `Hearing ${fallenInfo.tributeName} still crying out in agony among ${hazardText} below the Cornucopia, ${mercyKiller.name} puts ${fallenInfo.tributeName} out of ${fp.poss} misery with a swift mercy kill.`,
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

    while (!state.gameOver && showdownSafety < 40) {
      showdownSafety += 1;
      const living = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t.alive);

      if (living.length <= 1) {
        tryFinalEventMercyKill();
        checkSameTeamOrEndgame(state, logs, 'The Final Battle');
        break;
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
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text:
              battleWave === 0
                ? `Atop the golden Cornucopia, the final 2 tributes (${tA.name} and ${tB.name}) engage in the decisive battle!`
                : `Only ${tA.name} and ${tB.name} remain atop the Cornucopia—they square off for the decisive showdown!`,
            involvedIds: [tA.id, tB.id],
          });
        }
        battleWave += 1;
        resolveChaoticFight(state, [tA, tB], [], logs, 'The Final Battle', {
          disableSpares: staleRounds >= 5,
        });
      } else {
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text:
            battleWave === 0
              ? `Atop the golden Cornucopia, the final ${living.length} tributes engage in the decisive battle!`
              : `With ${living.length} rivals still standing atop the Cornucopia, the surviving tributes clash again!`,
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

    tryFinalEventMercyKill();
    gameEnded = checkSameTeamOrEndgame(state, logs, 'The Final Battle');
  } finally {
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

  return {
    id: nextId('page'),
    kind: 'final_event',
    title: `Final Event — ${chosen.title}`,
    subtitle: `Night ${dayNumber} Finale at the Cornucopia`,
    dayNumber,
    arenaThemeId: state.config.arenaThemeId ?? 'classic',
    activeWeather: {
      isFinalEvent: true,
      hazardName: chosen.title,
      hazardLocations: ['forest', 'field', 'lake'],
    },
    entries: logs,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
  };
}

const PHASE_LOCATION_ORDER: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

function createLocationLogBuckets(): Record<LocationId, LogEntry[]> {
  return {
    cornucopia: [],
    forest: [],
    field: [],
    lake: [],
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
  const leaveChance = currentLoc === 'cornucopia' ? 0.5 : 0.2;
  if (!rollChance(leaveChance)) return false;

  // Check int <= 0 barrier death before moving (1% chance)
  for (const m of living) {
    if (m.int <= 0 && rollChance(0.01)) {
      recordHazardEncounter(m);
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

  const leader = getPartyLeader(state, living);
  let dest: LocationId;

  if (currentLoc === 'cornucopia') {
    dest = pickRandom(['forest', 'field', 'lake'] as LocationId[]);
  } else {
    const cornucopiaChance = getCornucopiaMoveChance(living.length, leader.courage);
    if (rollChance(cornucopiaChance)) {
      dest = 'cornucopia';
    } else {
      const otherOuter = (['forest', 'field', 'lake'] as LocationId[]).filter(
        (l) => l !== currentLoc
      );
      dest = pickRandom(otherOuter);
    }
  }

  setPartyLocation(state, living, dest);
  const destLogs = arrivalLogsByLoc[dest];
  const mNames = formatTributeNames(living);
  const mPoss = living.length === 1 ? getPronouns(living[0]).poss : 'their';
  destLogs.push({
    id: nextId('log'),
    category: 'movement',
    text: pickRandom([
      `${mNames} ${pv(living, 'arrives', 'arrive')} at ${LOCATION_LABELS[dest]} from ${LOCATION_LABELS[currentLoc]}.`,
      `${mNames} ${pv(living, 'makes', 'make')} ${mPoss} way into ${LOCATION_LABELS[dest]} from ${LOCATION_LABELS[currentLoc]}.`,
      `Leaving ${LOCATION_LABELS[currentLoc]} behind, ${mNames} ${pv(living, 'reaches', 'reach')} ${LOCATION_LABELS[dest]}.`,
      `${mNames} ${pv(living, 'travels', 'travel')} from ${LOCATION_LABELS[currentLoc]} and ${pv(living, 'enters', 'enter')} ${LOCATION_LABELS[dest]}.`,
      `Moving out of ${LOCATION_LABELS[currentLoc]}, ${mNames} ${pv(living, 'crosses', 'cross')} into ${LOCATION_LABELS[dest]}.`,
    ]),
    involvedIds: living.map((m) => m.id),
  });

  if (dest === 'cornucopia') {
    const ordered = [
      leader,
      ...shuffle(living.filter((m) => m.id !== leader.id)),
    ];
    for (const m of ordered) {
      m.treatedWater = 2;
      m.untreatedWater = 0;
      const wRes = chooseBestWeaponFromPool(m, state.cornucopiaWeapons, true);
      if (wRes.chosenId !== m.weaponId) {
        m.weaponId = wRes.chosenId;
        m.weaponPoisoned = false;
        state.cornucopiaWeapons = wRes.remainingPool;
        destLogs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${m.name} picks up ${formatWeaponWithArticle(m.weaponId)} left at the Cornucopia.`,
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
          text: `${m.name} equips ${ARMORS[m.armorId].name.toLowerCase()} found at the Cornucopia.`,
          involvedIds: [m.id],
        });
      }
    }
    destLogs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(ordered)} ${pv(ordered, 'refills', 'refill')} ${ordered.length === 1 ? `${getPronouns(ordered[0]).poss} water tumbler` : 'their water tumblers'} from the Cornucopia barrels.`,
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
  for (const t of party) {
    if (!t.alive || isCriticallyIncapacitated(state, t)) continue;
    const curTier = WEAPONS[t.weaponId]?.tier ?? 0;

    // Int >= 1 free rock if strength-preferred (or either) and fists
    if (
      t.int >= 1 &&
      t.weaponId === 'fists' &&
      (t.combatStatPreference === 'strength' ||
        (t.combatStatPreference === 'either' && t.str >= t.dex && t.int < 2))
    ) {
      t.weaponId = 'rock';
      t.weaponPoisoned = false;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${t.name} picks up heavy stones to use as makeshift weapons.`,
        involvedIds: [t.id],
      });
      continue;
    }

    // Crafted bow (Int >= 4, dex-preferred or either, tier <= 1)
    if (
      t.int >= 4 &&
      curTier <= 1 &&
      (t.combatStatPreference === 'dex' || t.combatStatPreference === 'either')
    ) {
      t.weaponId = 'crafted_bow';
      t.weaponPoisoned = false;
      t.craftedWeaponToday = true;
      craftedIds.add(t.id);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${t.name} spends the day carefully fashioning a crafted bow and arrows.`,
        involvedIds: [t.id],
      });
      continue;
    }

    // Crafted spear (Int >= 3, str-preferred or either, tier <= 1)
    if (
      t.int >= 3 &&
      curTier <= 1 &&
      (t.combatStatPreference === 'strength' || t.combatStatPreference === 'either')
    ) {
      t.weaponId = 'crafted_spear';
      t.weaponPoisoned = false;
      t.craftedWeaponToday = true;
      craftedIds.add(t.id);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${t.name} spends the day sharpening and binding a crafted spear.`,
        involvedIds: [t.id],
      });
      continue;
    }

    // Crafted slingshot (Int >= 2, dex-preferred or either, fists)
    if (
      t.int >= 2 &&
      t.weaponId === 'fists' &&
      (t.combatStatPreference === 'dex' || t.combatStatPreference === 'either')
    ) {
      t.weaponId = 'crafted_slingshot';
      t.weaponPoisoned = false;
      t.craftedWeaponToday = true;
      craftedIds.add(t.id);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${t.name} spends the day constructing a crafted slingshot.`,
        involvedIds: [t.id],
      });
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

  logs.push({
    id: nextId('log'),
    category: 'supply',
    text: pickRandom([
      `${mastermind.name} crushes nightlock berries into a deadly paste and coats ${coatedSummary} with poison.`,
      `Using ${getPronouns(mastermind).poss} sharp wits, ${mastermind.name} extracts toxin from nightlock berries to poison ${coatedSummary}.`,
      `${mastermind.name} carefully smears crushed nightlock venom along ${coatedSummary}.`,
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
  for (const p of getActiveParties(state)) {
    const aliveInLoc = p.filter(
      (m) => m.alive && m.location === loc && !m.inTreeStandoffId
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
  const huntingGroups: TributeState[][] = [];
  if (hunters.length > 0) {
    const minGroupSize =
      hunters.length >= 24 ? 6 : hunters.length >= 15 ? 5 : hunters.length >= 8 ? 4 : hunters.length;
    if (hunters.length < 8) {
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
  if (!team || state.finalEventOccurred || active.length < 8) {
    for (const m of active) {
      m.currentSubgroupId = undefined;
      m.separatedFromTeam = false;
      m.temporaryLeaderId = undefined;
    }
    return active.length > 0 ? [active] : [];
  }

  const minGroupSize = active.length >= 24 ? 6 : active.length >= 15 ? 5 : 4;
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

  for (const p of getActiveParties(state)) {
    const aliveInLoc = p.filter((m) => m.alive && m.location === loc);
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
  isFoggy = false
): void {
  const allLiving = party.filter(
    (p) => p.alive && !p.inTreeStandoffId && !p.watchingTreeStandoffId
  );
  if (allLiving.length === 0) return;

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

    let huntChance = Math.min(1, baseChance + weaponBonus);
    if (isFoggy) {
      huntChance *= 0.5;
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
  const hNames = formatTributeNames(hunters);
  if (totalRegMeat + totalGrooslingMeat > 0) {
    // Distribute total caught lbs evenly in whole pounds across ALL living members of the team
    const regDist = distributeMeatLbsToParty(allLiving, Math.round(totalRegMeat), false);
    const groosDist = distributeMeatLbsToParty(allLiving, Math.round(totalGrooslingMeat), true);
    const totalDiscarded = regDist.discarded + groosDist.discarded;
    const allFullNow = isPartyAtFoodCapacity(allLiving);

    const catchDescs: string[] = [];
    if (totalDeer === 1) {
      catchDescs.push('a deer (60 lbs)');
    } else if (totalDeer > 1) {
      catchDescs.push(`${countWord(totalDeer)} deer (${totalDeer * 60} lbs)`);
    }
    if (totalRabbits === 1) {
      catchDescs.push('a wild rabbit (4 lbs)');
    } else if (totalRabbits > 1) {
      catchDescs.push(`${countWord(totalRabbits)} rabbits (${totalRabbits * 4} lbs)`);
    }
    if (totalGrooslings === 1) {
      catchDescs.push('a groosling (5 lbs)');
    } else if (totalGrooslings > 1) {
      catchDescs.push(`${countWord(totalGrooslings)} grooslings (${totalGrooslings * 5} lbs)`);
    }
    const catchList = formatNameList(catchDescs);
    const discUnit = totalDiscarded === 1 ? 'lb' : 'lbs';
    const excessNote =
      totalDiscarded > 0
        ? `, filling ${allLiving.length > 1 ? 'their packs' : `${getPronouns(allLiving[0]).poss} pack`} and leaving ${totalDiscarded} ${discUnit} of excess meat behind`
        : allFullNow && totalDeer > 0
        ? `, filling food capacity for ${allLiving.length > 1 ? 'the group' : getPronouns(allLiving[0]).refl}`
        : '';

    if (totalDeer > 0 && totalRabbits === 0 && totalGrooslings === 0) {
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: atCornucopia
          ? pickRandom([
              `${hNames} ${pv(hunters, 'spots', 'spot')} ${totalDeer === 1 ? 'a stray deer' : `${countWord(totalDeer)} stray deer`} near the treeline edging the Cornucopia and ${pv(hunters, 'brings', 'bring')} ${totalDeer === 1 ? 'it' : 'them'} down for ${totalDeer * 60} lbs of meat${excessNote}.`,
              `${hNames} ${pv(hunters, 'takes', 'take')} down ${catchList} wandering along the Cornucopia's grassy outskirts${excessNote}.`,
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
        category: 'supply',
        text: atCornucopia
          ? pickRandom([
              `${hNames} ${pv(hunters, 'ventures', 'venture')} to the treeline edge around the Cornucopia and ${pv(hunters, 'catches', 'catch')} ${catchList}${excessNote}.`,
              `${hNames} ${pv(hunters, 'forages', 'forage')} along the grassy outskirts of the Cornucopia, bagging ${catchList}${excessNote}.`,
              `${hNames} ${pv(hunters, 'flushes', 'flush')} game along the Cornucopia's perimeter and ${pv(hunters, 'returns', 'return')} with ${catchList}${excessNote}.`,
            ])
          : pickRandom([
              `${hNames} ${pv(hunters, 'hunts', 'hunt')} successfully and ${pv(hunters, 'catches', 'catch')} ${catchList}${excessNote}.`,
              `${hNames} ${pv(hunters, 'forages', 'forage')} and ${pv(hunters, 'hunts', 'hunt')} through the brush, bagging ${catchList}${excessNote}.`,
              `${hNames} ${pv(hunters, 'returns', 'return')} from a successful hunt with ${catchList}${excessNote}.`,
              `Tracking game, ${hNames} ${pv(hunters, 'manages', 'manage')} to catch ${catchList}${excessNote}.`,
            ]),
        involvedIds: allLiving.map((m) => m.id),
        isRoutineSustenance: true,
      });
    }
  } else {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: atCornucopia
        ? pickRandom([
            `${hNames} ${pv(hunters, 'searches', 'search')} the grassy outskirts of the Cornucopia for food, but ${pv(hunters, 'returns', 'return')} empty-handed.`,
            `${hNames} ${pv(hunters, 'combs', 'comb')} the treeline edge around the Cornucopia without catching any game.`,
            `Little game ventures near the Cornucopia today—${hNames} ${pv(hunters, 'comes', 'come')} back empty-handed.`,
          ])
        : pickRandom([
            `${hNames} ${pv(hunters, 'searches', 'search')} for game, but ${pv(hunters, 'returns', 'return')} empty-handed.`,
            `${hNames} ${pv(hunters, 'spends', 'spend')} hours stalking the brush without catching any food.`,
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
    (p) => p.alive && !p.inTreeStandoffId && !p.watchingTreeStandoffId
  );
  const searchers = allLiving.filter((p) => !isCriticallyIncapacitated(state, p));
  if (searchers.length === 0) return;

  const loc = searchers[0].location;
  if (loc === 'cornucopia') {
    if (!state.finalEventOccurred) return; // Unlimited clean water before final event
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(searchers)} ${pv(searchers, 'searches', 'search')} the Cornucopia for water, but the supply barrels have been drained for the finale.`,
      involvedIds: searchers.map((m) => m.id),
      isRoutineSustenance: true,
    });
    return;
  }

  // Every eligible tribute on the team rolls to find water; if at least 1 succeeds, the whole team gets water
  let foundWater = false;
  for (const m of searchers) {
    const chance =
      loc === 'lake' ? 1.0 : Math.min(0.95, Math.max(0.05, 0.65 + m.int * 0.075));
    if (rollChance(chance)) {
      foundWater = true;
      break;
    }
  }

  const lNames = formatTributeNames(allLiving);
  const waterSource = loc === 'lake' ? 'the lake' : 'a nearby stream';
  const hasFilter = partyHasWaterFilter(allLiving);
  if (foundWater) {
    for (const m of allLiving) {
      addWaterToTribute(m, 2, hasFilter);
    }
    if (hasFilter) {
      purifyPartyWaterIfFiltered(allLiving);
    }
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: hasFilter
        ? pickRandom([
            `${lNames} ${pv(allLiving, 'collects', 'collect')} water from ${waterSource} and immediately ${pv(allLiving, 'purifies', 'purify')} it with a water filter.`,
            `${lNames} ${pv(allLiving, 'draws', 'draw')} water from ${waterSource}, running it cleanly through a water filter.`,
          ])
        : pickRandom([
            `${lNames} ${pv(allLiving, 'collects', 'collect')} fresh water from ${waterSource} (needs purifying before drinking safely).`,
            `${lNames} ${pv(allLiving, 'fills', 'fill')} up on untreated water from ${waterSource} to boil later.`,
            `${lNames} ${pv(allLiving, 'scoops', 'scoop')} water out of ${waterSource}, though it will need purifying first.`,
          ]),
      involvedIds: allLiving.map((m) => m.id),
      isRoutineSustenance: true,
    });
  } else {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: pickRandom([
        `${lNames} ${pv(allLiving, 'searches', 'search')} ${LOCATION_LABELS[loc]} for water, but ${pv(allLiving, 'comes', 'come')} up dry.`,
        `${lNames} ${pv(allLiving, 'scours', 'scour')} ${LOCATION_LABELS[loc]} for a water source without finding a drop.`,
        `Despite searching ${LOCATION_LABELS[loc]}, ${lNames} ${pv(allLiving, 'fails', 'fail')} to locate any water.`,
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

  try {
  if (state.pendingPhase.type === 'bloodbath') {
    const page = runBloodbathPhase(state);
    return { engineState: state, page };
  }

  if (state.pendingPhase.type === 'results') {
    refreshAllTributePeaks(state);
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
      });
    }
    const page: SimulationPage = {
      id: nextId('page'),
      kind: 'results',
      title: 'Final Arena Results',
      subtitle: state.victoryMessage,
      dayNumber: state.dayNumber,
      arenaThemeId: state.config.arenaThemeId ?? 'classic',
      entries: [],
      rosterSnapshot,
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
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
      allTrophies,
      finalEventType: state.finalEventType,
      orgyCount: state.orgyCount ?? 0,
      gameAchievementFlags: { ...state.achievementFlags },
    };
    return { engineState: state, page };
  }

  if (state.pendingPhase.type === 'fallen') {
    const dayNum = state.pendingPhase.dayNumber;
    const deaths = [...state.deathsThisCycle];
    state.deathsThisCycle = [];

    const logs: LogEntry[] = [];
    const ended = checkSameTeamOrEndgame(state, logs, `End of Night ${dayNum}`);
    if (ended || state.gameOver) {
      state.pendingPhase = { type: 'results' };
    } else {
      state.dayNumber = dayNum + 1;
      state.pendingPhase = { type: 'day', dayNumber: dayNum + 1 };
    }

    const page: SimulationPage = {
      id: nextId('page'),
      kind: 'fallen',
      title: `Fallen Tributes — Night ${dayNum}`,
      subtitle: `${deaths.length} cannon ${deaths.length === 1 ? 'shot echoes' : 'shots echo'} across the arena.`,
      dayNumber: dayNum,
      arenaThemeId: state.config.arenaThemeId ?? 'classic',
      entries: logs,
      fallenThisCycle: deaths,
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
    };
    return { engineState: state, page };
  }

  if (state.pendingPhase.type === 'day') {
    const dayNum = state.pendingPhase.dayNumber;

    // Gamemaker Forced Final Event override
    if (!state.finalEventOccurred && state.gamemakerOverrides?.forceFinalEvent) {
      const forcedFinal = state.gamemakerOverrides.forceFinalEvent;
      state.gamemakerOverrides.forceFinalEvent = null;
      const finalPage = runFinalEventAndBattle(state, dayNum, forcedFinal);
      return { engineState: state, page: finalPage };
    }

    // Check Arena Event before regular Day (Gamemaker override can trigger anytime before Final Event)
    const forcedDayEvent = !state.finalEventOccurred
      ? state.gamemakerOverrides?.forceArenaEvent ?? null
      : null;
    if (
      forcedDayEvent ||
      (!state.pendingPhase.skipRandomEvent && !state.finalEventOccurred && dayNum >= 2)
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
        eventPage.rosterSnapshot = buildRosterSnapshot(state);
        eventPage.teamsSnapshot = buildTeamsSnapshot(state);
        eventPage.romancesSnapshot = buildCurrentRomancesSnapshot(state);
        return { engineState: state, page: eventPage };
      }
    }

    const phaseLabel = `Day ${dayNum}`;
    resetPhaseTransientFlags(state);
    state.isNightPhase = false;
    state.nightGoodDeedsThisPhase = [];
    const startBannerLocation = pickMostPopulatedLocation(state);
    const introLogs: LogEntry[] = [];
    const outroLogs: LogEntry[] = [];
    const locationSections: LocationLogSection[] = [];
    beginDeferredRespects(state);

    // Weather check (uses weatherEventChance & Arena Theme weather multipliers; respects 0%)
    const theme = getArenaTheme(state.config.arenaThemeId);
    const weatherEventBase = (state.config.weatherEventChance ?? 10) / 100;
    const rainProb =
      state.config.rainChance <= 0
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

    const forcedDayWeather = state.gamemakerOverrides?.forceWeather ?? null;
    let isRaining = rollChance(rainProb);
    let isThunderstorm =
      isRaining && rollChance(state.config.thunderstormChance / 100);
    let isHeatwave = !isRaining && rollChance(heatwaveProb);
    let isFoggy = rollChance(fogProb);

    if (
      forcedDayWeather &&
      forcedDayWeather !== 'blood_moon' &&
      forcedDayWeather !== 'freezing'
    ) {
      isRaining = forcedDayWeather === 'rain' || forcedDayWeather === 'thunderstorm';
      isThunderstorm = forcedDayWeather === 'thunderstorm';
      isHeatwave = forcedDayWeather === 'heatwave';
      isFoggy = forcedDayWeather === 'fog';
      if (state.gamemakerOverrides) state.gamemakerOverrides.forceWeather = null;
    }

    state.isHeatwaveDay = isHeatwave;
    state.isFoggy = isFoggy;
    state.isThunderstormPhase = isThunderstorm;
    state.isBloodMoon = false;
    setBloodMoonActive(false);

    if (isThunderstorm) {
      introLogs.push({
        id: nextId('log'),
        category: 'hazard',
        text: pickRandom([
          `A violent thunderstorm rolls across the arena, lashing every region with rain and lightning.`,
          `Dark storm clouds swallow the sky as cracking lightning and sheets of rain pound the arena.`,
          `A fierce daytime tempest tears through the arena, soaking the ground and lighting up the horizon.`,
        ]),
      });
    } else if (isRaining) {
      introLogs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `Steady rain falls across the arena, allowing clever tributes to collect clean water.`,
          `A cool downpour blankets the arena all day, giving observant tributes a chance to catch rainwater.`,
          `Gray clouds open up into a gentle rain, letting resourceful tributes replenish some clean water.`,
        ]),
      });
    } else if (isHeatwave) {
      introLogs.push({
        id: nextId('log'),
        category: 'hazard',
        text: state.finalEventOccurred
          ? `A blistering heatwave bakes the Cornucopia under a merciless sun—tributes must drink an extra gallon of water during the day.`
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
        category: 'hazard',
        text: pickRandom([
          `A dense, ghostly fog blankets the arena, reducing visibility and cutting tribute encounter and hunting odds in half.`,
          `Thick mist rolls across every region of the arena, cloaking tributes and wildlife alike and halving encounter and hunting odds.`,
          `Heavy fog settles over the arena floor—visibility drops sharply, making tributes half as likely to cross paths or catch game.`,
        ]),
      });
    }

    // Check for "Two Victors from the Same District" Gamemaker rule change at start of Day (25% or fewer starting tributes left)
    if (!state.twoSameDistrictVictorsRuleActive) {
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

    // Beginning of Day: determine location changes for all parties first
    const arrivalLogsByLoc = createLocationLogBuckets();
    const barrierLogsByLoc = createLocationLogBuckets();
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

    const camoLogsByLoc = createLocationLogBuckets();
    syncSleepingSyrupAndCamouflage(state, camoLogsByLoc);

    const actedTributeIds = new Set<string>();
    const dayMainProcessedIds = new Set<string>();
    const heatwaveDrankIds = new Set<string>();

    const dayLocLogsByLoc = createLocationLogBuckets();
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
              text: `While attempting to arm the Cornucopia mines at dawn, ${holder.name} mishandles the detonator and blows ${getPronouns(holder).refl} up!`,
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
              !p.watchingTreeStandoffId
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
                !(m.teamId !== null && actingTeamIds.has(m.teamId))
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
                !m.watchingTreeStandoffId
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
            const otherHunting = buildOtherHuntingPartiesFor(entry);
            const campTargets = buildCampTargetsInLoc(
              state,
              loc,
              aliveParty,
              campDefendersByOwnerKey
            );
            const preRoll = preRollRandomEncounter(
              state,
              aliveParty,
              otherHunting,
              campTargets
            );
            entry.randResult = resolveRandomEncounterForParty(
              state,
              aliveParty,
              preRoll,
              locLogs,
              phaseLabel
            );
            const changedTeams = findChangedTeamIdsInLoc(state, loc, beforeSnap);
            if (changedTeams.size > 0) {
              reorganizeChangedTeamsForDay(changedTeams);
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
                !m.watchingTreeStandoffId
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
              isFoggy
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
            const otherHunting = buildOtherHuntingPartiesFor(entry);
            resolveTributeEncounterForParty(
              state,
              aliveParty,
              otherHunting,
              locLogs,
              phaseLabel,
              {
                forcedMutualSpot: entry.randResult?.forcedMutualSpot,
                hasTrackerJackers: entry.randResult?.hasTrackerJackers,
                forcedCampEncounter: forcedCamp,
                nightFireOptions: {
                  isNight: false,
                  fireLitTributeIds: new Set<string>(),
                  mutteringTributeIds: mutteringIds,
                },
              }
            );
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

        // Thunderstorm lightning check across everyone still in this location
        if (isThunderstorm && !state.gameOver) {
          const stormTributes = state.tributeOrder
            .map((id) => state.tributes[id])
            .filter((t) => t.alive && t.location === loc);
          for (const m of stormTributes) {
            if (m.alive && rollChance(getLightningStrikeChance(getKarmaLuckScore(m)))) {
              recordHazardEncounter(m);
              recordLightningStrike(m, phaseLabel);
              locLogs.push({
                id: nextId('log'),
                category: 'hazard',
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

        // STEP 5 (Regroup): Reunite split teams & wandered-off members, flush deferred psych damage, & treat urgent wounds
        if (!state.gameOver) {
          const regroupingInLoc = state.tributeOrder
            .map((id) => state.tributes[id])
            .filter((t) => t.alive && t.location === loc);
          for (const t of regroupingInLoc) {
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
          processHealingHalfDay(state, locLogs, phaseLabel, loc);
        }
      }
    }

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

    const dayEnded = checkSameTeamOrEndgame(state, outroLogs, phaseLabel);
    endDeferredRespectsAndFlush(
      state,
      outroLogs,
      undefined,
      outroLogs.length > 0 ? undefined : dayLocLogsByLoc
    );

    for (const loc of PHASE_LOCATION_ORDER) {
      if (dayLocLogsByLoc[loc].length > 0) {
        locationSections.push({ location: loc, entries: dayLocLogsByLoc[loc] });
      }
    }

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

    const page: SimulationPage = {
      id: nextId('page'),
      kind: 'day',
      title: `Day ${dayNum}`,
      subtitle: state.finalEventOccurred
        ? `Final showdown at the Cornucopia`
        : `Daylight activities across the arena`,
      dayNumber: dayNum,
      arenaThemeId: state.config.arenaThemeId ?? 'classic',
      bannerLocation: startBannerLocation,
      activeWeather: {
        isRaining,
        isThunderstorm,
        isHeatwave,
        isFoggy,
        ...(state.finalEventOccurred
          ? {
              isFinalEvent: true,
              hazardName: state.finalEventDisplayName ?? 'Final Event',
              hazardLocations: ['forest', 'field', 'lake'] as LocationId[],
            }
          : {}),
      },
      entries,
      introEntries: introLogs,
      locationSections,
      outroEntries: outroLogs,
      rosterSnapshot: buildRosterSnapshot(state),
      teamsSnapshot: buildTeamsSnapshot(state),
      romancesSnapshot: buildCurrentRomancesSnapshot(state),
    };
    state.isFoggy = false;
    state.isThunderstormPhase = false;
    return { engineState: state, page };
  }

  // NIGHT PHASE
  const dayNum = state.pendingPhase.dayNumber;

  // Check Final Event starting in configured window (or forced via Gamemaker Mode)
  const finalWindowStart = state.config.finalEventWindowStart ?? 16;
  const finalWindowEnd = finalWindowStart + 4;
  const forcedNightFinal = !state.finalEventOccurred
    ? state.gamemakerOverrides?.forceFinalEvent ?? null
    : null;
  if (
    !state.finalEventOccurred &&
    (forcedNightFinal ||
      (dayNum >= finalWindowStart && rollChance(0.2)) ||
      dayNum >= finalWindowEnd)
  ) {
    if (forcedNightFinal && state.gamemakerOverrides) {
      state.gamemakerOverrides.forceFinalEvent = null;
    }
    const finalPage = runFinalEventAndBattle(state, dayNum, forcedNightFinal);
    return { engineState: state, page: finalPage };
  }

  // Check Arena Event before regular Night (skipped in post-Final-Event showdown)
  const forcedNightEvent = !state.finalEventOccurred
    ? state.gamemakerOverrides?.forceArenaEvent ?? null
    : null;
  if (forcedNightEvent || (!state.pendingPhase.skipRandomEvent && !state.finalEventOccurred)) {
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
      eventPage.rosterSnapshot = buildRosterSnapshot(state);
      eventPage.teamsSnapshot = buildTeamsSnapshot(state);
      eventPage.romancesSnapshot = buildCurrentRomancesSnapshot(state);
      return { engineState: state, page: eventPage };
    }
  }

  const phaseLabel = `Night ${dayNum}`;
  resetPhaseTransientFlags(state);
  state.isNightPhase = true;
  state.nightGoodDeedsThisPhase = [];
  const startBannerLocation = pickMostPopulatedLocation(state);
  const introLogs: LogEntry[] = [];
  const outroLogs: LogEntry[] = [];
  const locationSections: LocationLogSection[] = [];
  beginDeferredRespects(state);

  const nightTheme = getArenaTheme(state.config.arenaThemeId);
  const nightWeatherEventBase = (state.config.weatherEventChance ?? 10) / 100;
  const nightRainProb =
    state.config.rainChance <= 0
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
  const bloodMoonProb = Math.max(0, Math.min(1, (state.config.bloodMoonChance ?? 1) / 100));

  const forcedNightWeather = state.gamemakerOverrides?.forceWeather ?? null;
  let isRaining = rollChance(nightRainProb);
  let isThunderstorm =
    isRaining && rollChance(state.config.thunderstormChance / 100);
  let isFreezingNight = !isRaining && rollChance(nightFreezingProb);
  let isFoggy = rollChance(nightFogProb);
  let isBloodMoon = rollChance(bloodMoonProb);

  if (forcedNightWeather && forcedNightWeather !== 'heatwave') {
    isRaining = forcedNightWeather === 'rain' || forcedNightWeather === 'thunderstorm';
    isThunderstorm = forcedNightWeather === 'thunderstorm';
    isFreezingNight = forcedNightWeather === 'freezing';
    isFoggy = forcedNightWeather === 'fog';
    isBloodMoon = forcedNightWeather === 'blood_moon';
    if (state.gamemakerOverrides) state.gamemakerOverrides.forceWeather = null;
  }

  state.isFoggy = isFoggy;
  state.isThunderstormPhase = isThunderstorm;
  state.isBloodMoon = isBloodMoon;
  setBloodMoonActive(isBloodMoon);

  if (isBloodMoon) {
    introLogs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `A crimson Blood Moon rises over the arena! Madness doubles, wildlife turns feral and relentless (with dire wolves prowling the dark), passions and betrayals surge, and every tribute's morality darkens under its eerie light.`,
        `The moon bleeds crimson above the arena—a rare Blood Moon! Encounters and insanity double, all random encounters turn perilous with dire wolves on the hunt, passions and betrayals flare, and dark impulses overtake every tribute.`,
      ]),
    });
  }

  if (isThunderstorm) {
    introLogs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `Thunder rumbles across the night sky as a fierce storm batters the arena.`,
        `Forks of lightning split the darkness while a raging thunderstorm drenches every corner of the arena.`,
        `Howling winds and crashing thunder sweep through the arena under a pitch-black sky.`,
      ]),
    });
  } else if (isRaining) {
    introLogs.push({
      id: nextId('log'),
      category: 'supply',
      text: pickRandom([
        `A cool night rain washes over the arena.`,
        `Soft rain patters across the arena through the dark hours.`,
        `A steady midnight drizzle settles over the arena, dampening leaves and soil alike.`,
      ]),
    });
  } else if (isFreezingNight) {
    introLogs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `Temperatures plummet into a bitterly freezing night—every tribute struggles to kindle a fire to ward off hypothermia.`,
        `A razor-sharp frost creeps across the arena floor as the night turns dangerously cold, forcing tributes to attempt campfires for warmth.`,
        `An icy chill grips the arena after dusk; anyone unable to get a fire burning risks falling victim to hypothermia.`,
      ]),
    });
  }
  if (isFoggy) {
    introLogs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `A dense night fog shrouds the arena, slashing visibility and cutting tribute encounter odds in half.`,
        `Heavy mist creeps through the dark arena, hiding tributes from one another and halving nocturnal encounter odds.`,
        `Thick nocturnal fog blankets every region, cutting the chances of tributes crossing paths in half.`,
      ]),
    });
  }
  // Beginning of Night: determine location changes for all parties first
  const arrivalLogsByLoc = createLocationLogBuckets();
  const barrierLogsByLoc = createLocationLogBuckets();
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

  const camoLogsByLoc = createLocationLogBuckets();
  syncSleepingSyrupAndCamouflage(state, camoLogsByLoc);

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

  const nightLocLogsByLoc = createLocationLogBuckets();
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
          isRaining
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
            if (!alreadyHypothermic && rollChance(0.5)) {
              locLogs.push({
                id: nextId('log'),
                category: 'hazard',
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
                phaseLabel
              );
            }
          }
        }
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
            !p.watchingTreeStandoffId
        );
        const partyTeamId = active[0]?.teamId ?? null;
        if (!state.finalEventOccurred && partyTeamId && state.teams[partyTeamId] && active.length >= 8) {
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
              !m.watchingTreeStandoffId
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
      if (!state.finalEventOccurred) {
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
              !p.watchingTreeStandoffId
          );
          if (party.length === 0) continue;
          const beforeSnap = snapshotTeamMembershipsInLoc(state, loc);
          const otherPartiesInArea = buildOtherTargetablePartiesInLoc(
            state,
            loc,
            party,
            wanderedOriginTeamById
          );
          const preRoll = preRollRandomEncounter(state, party, otherPartiesInArea);
          nightRandResults.set(
            idx,
            resolveRandomEncounterForParty(state, party, preRoll, locLogs, phaseLabel)
          );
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
            !p.watchingTreeStandoffId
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
        resolveTributeEncounterForParty(
          state,
          party,
          otherPartiesInArea,
          locLogs,
          phaseLabel,
          {
            forcedMutualSpot: randRes?.forcedMutualSpot,
            hasTrackerJackers: randRes?.hasTrackerJackers,
            forcedCampEncounter: randRes?.queuedCampEncounter,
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
    for (const loc of PHASE_LOCATION_ORDER) {
      if (state.gameOver) break;
      const locLogs = nightLocLogsByLoc[loc];

      // Regroup temporarily wandered-off tributes & flush deferred psych damage before camp night activities
      const regroupingNightInLoc = state.tributeOrder
        .map((id) => state.tributes[id])
        .filter((t) => t.alive && t.location === loc && !nightStep3ProcessedIds.has(t.id));
      for (const t of regroupingNightInLoc) {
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
              if (m.alive && rollChance(getLightningStrikeChance(getKarmaLuckScore(m)))) {
                recordHazardEncounter(m);
                recordLightningStrike(m, phaseLabel);
                locLogs.push({
                  id: nextId('log'),
                  category: 'hazard',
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

          if (!state.gameOver) {
            processNightBreakupsForTributes(
              state,
              aliveGrp.filter((m) => m.alive),
              locLogs,
              phaseLabel,
              justBrokeUpPairs,
              checkedBreakupIds,
              checkedAffairBreakupIds,
              (partyA, partyB) => {
                resolveTeamVsTeamCombat(state, partyA, partyB, locLogs, phaseLabel);
              }
            );
          }

          const teamId = aliveGrp.find((m) => m.alive)?.teamId;
          if (teamId && state.teams[teamId] && !state.gameOver) {
            const team = state.teams[teamId];
            processNightComfortingForTeam(
              state,
              getTeamMembers(state, teamId),
              locLogs
            );
            processNightApologiesForTeam(state, team, locLogs, phaseLabel);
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
            if (state.teams[teamId] && !state.gameOver) {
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
              dissolveTeamIfSingle(state, teamId, phaseLabel);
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

  checkSameTeamOrEndgame(state, outroLogs, phaseLabel);
  endDeferredRespectsAndFlush(
    state,
    outroLogs,
    undefined,
    outroLogs.length > 0 ? undefined : nightLocLogsByLoc
  );

  for (const loc of PHASE_LOCATION_ORDER) {
    if (nightLocLogsByLoc[loc].length > 0) {
      locationSections.push({ location: loc, entries: nightLocLogsByLoc[loc] });
    }
  }

  state.isHeatwaveDay = false;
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

  const page: SimulationPage = {
    id: nextId('page'),
    kind: 'night',
    title: `Night ${dayNum}`,
    subtitle: state.finalEventOccurred
      ? `Nocturnal showdown at the Cornucopia`
      : `Campfires, sponsors, and nocturnal survival`,
    dayNumber: dayNum,
    arenaThemeId: state.config.arenaThemeId ?? 'classic',
    bannerLocation: startBannerLocation,
    activeWeather: {
      isRaining,
      isThunderstorm,
      isFreezingNight,
      isFoggy,
      isBloodMoon,
      ...(state.finalEventOccurred
        ? {
            isFinalEvent: true,
            hazardName: state.finalEventDisplayName ?? 'Final Event',
            hazardLocations: ['forest', 'field', 'lake'] as LocationId[],
          }
        : {}),
    },
    entries,
    introEntries: introLogs,
    locationSections,
    outroEntries: outroLogs,
    rosterSnapshot: buildRosterSnapshot(state),
    teamsSnapshot: buildTeamsSnapshot(state),
    romancesSnapshot: buildCurrentRomancesSnapshot(state),
  };
  state.isFoggy = false;
  state.isThunderstormPhase = false;
  state.isBloodMoon = false;
  setBloodMoonActive(false);
  return { engineState: state, page };
  } finally {
    setBloodMoonActive(false);
  }
}

export type GamemakerAction =
  | { type: 'queue_overrides'; overrides: Partial<GamemakerOverrides> }
  | {
      type: 'sponsor_gift';
      tributeId: string;
      gift: 'food_water' | 'medicine' | 'weapon' | 'armor' | 'antipsychotics' | 'nightlock';
    }
  | { type: 'spotlight'; tributeId: string }
  | { type: 'heal_injury'; tributeId: string };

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

  if (action.type === 'queue_overrides') {
    state.gamemakerOverrides = {
      ...state.gamemakerOverrides,
      ...action.overrides,
    };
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

  if (action.type === 'sponsor_gift') {
    if (action.gift === 'food_water') {
      addFoodToTribute(target, 6, true);
      addWaterToTribute(target, 1.5, true);
      logEntry = {
        id: nextId('log'),
        category: 'sponsor',
        text: `Gamemaker Drop: A silver parachute descends to ${target.name} with hot Capitol rations and purified water.`,
        involvedIds: [target.id],
      };
    } else if (action.gift === 'medicine') {
      target.bandages += 2;
      target.antibiotics += 1;
      target.ointment += 1;
      logEntry = {
        id: nextId('log'),
        category: 'sponsor',
        text: `Gamemaker Drop: A silver parachute delivers bandages, antibiotics, and soothing ointment directly to ${target.name}.`,
        involvedIds: [target.id],
      };
    } else if (action.gift === 'antipsychotics') {
      target.antipsychotics += 1;
      logEntry = {
        id: nextId('log'),
        category: 'sponsor',
        text: `Gamemaker Drop: A silver parachute delivers a vial of Capitol antipsychotics to ${target.name}.`,
        involvedIds: [target.id],
      };
    } else if (action.gift === 'nightlock') {
      target.nightlockBerries += 2;
      target.knowsNightlock = true;
      logEntry = {
        id: nextId('log'),
        category: 'sponsor',
        text: `Gamemaker Drop: A covert Capitol package slips poisonous nightlock berries into ${target.name}'s pack.`,
        involvedIds: [target.id],
      };
    } else if (action.gift === 'weapon') {
      const preferred =
        target.combatStatPreference === 'strength'
          ? 'longsword'
          : target.combatStatPreference === 'dex'
          ? 'crossbow'
          : 'shortsword';
      target.weaponId = preferred;
      logEntry = {
        id: nextId('log'),
        category: 'sponsor',
        text: `Gamemaker Drop: A gleaming silver parachute delivers ${formatWeaponWithArticle(preferred)} into ${target.name}'s hands!`,
        involvedIds: [target.id],
      };
    } else if (action.gift === 'armor') {
      target.armorId = 'chainmail';
      logEntry = {
        id: nextId('log'),
        category: 'sponsor',
        text: `Gamemaker Drop: A silver parachute delivers Chainmail Armor to ${target.name}!`,
        involvedIds: [target.id],
      };
    }
  } else if (action.type === 'spotlight') {
    target.spotlightPopularityBonus = (target.spotlightPopularityBonus ?? 0) + 3;
    logEntry = {
      id: nextId('log'),
      category: 'sponsor',
      text: `Capitol Gamemaker Spotlight: Broadcast cameras lock onto ${target.name}, surging ${getPronouns(target).poss} sponsor popularity (+3)!`,
      involvedIds: [target.id],
    };
  } else if (action.type === 'heal_injury') {
    if (target.criticalInjuries.length > 0) {
      const removed = target.criticalInjuries.shift()!;
      target.pendingCriticalDeath = false;
      target.pendingCriticalDeathIsSuicide = false;
      const label = formatCriticalInjuryLabel(removed);
      logEntry = {
        id: nextId('log'),
        category: 'medical',
        text: `Gamemaker Intervention: An emergency Capitol medical drone treats ${target.name}, completely curing ${getPronouns(target).poss} ${label}.`,
        involvedIds: [target.id],
      };
    } else {
      target.hunger = Math.max(0, target.hunger - 3);
      target.thirst = Math.max(0, target.thirst - 2);
      logEntry = {
        id: nextId('log'),
        category: 'medical',
        text: `Gamemaker Intervention: A Capitol tonic restores ${target.name}'s strength and vitality.`,
        involvedIds: [target.id],
      };
    }
  }

  refreshAllTributePeaks(state);
  return {
    engineState: state,
    logEntry,
    rosterSnapshot: buildRosterSnapshot(state),
  };
}
