import {
  ARMORS,
  BondedCompanionState,
  Courage,
  CriticalInjury,
  EngineState,
  LocationId,
  LogEntry,
  StatKey,
  TrapType,
  TreeStandoffState,
  TributeState,
  WEAPONS,
} from './types';
import {
  getArenaTheme,
  getThemeLocationNarrative,
  resolveBiomeArmorId,
  resolveBiomeWeaponId,
} from './arenaThemes';
import {
  detectAndAnnounceVendettaClash,
  getRivalEncounterBoost,
  resolveVendettaClashAftermath,
} from './storylines';
import {
  applyCompanionCombatHit,
  evaluateEvolvingTraitsAfterCombat,
  getActiveCompanions,
  getCompanionAttackFlavor,
  getCompanionCombatScore,
  hasActiveCompanion,
  isMechanicalCompanion,
  hasEvolvingTrait,
  maybeTriggerSurrenderOrHostageCapture,
  maybeTriggerWeaponDisarmOrBreak,
  recordBeggingExecution,
  recordCleanEscape,
  recordCycleHighlight,
  recordPersuasionSuccess,
  recordShieldbearerMoment,
  recordStealthOrTrapKill,
  resolveDownedCompanionSpareDecision,
  tryDynamicLethalSave,
} from './dynamicDramaEngine';
import { isArcticFinalTwoHumans, recordPowerEvolutionTrigger } from './specialBiomeSystems';
import {
  consumeComicWeaknessExploit,
  evaluateComicTeamCombo,
  getTruthDetectionRelic,
  recordComicClashAndNemesis,
} from './comicSystems';
import {
  DarkMonsterSpecies,
  generateMonsterChaseKillMessage,
  generateMonsterElementWoundMessage,
  generateMonsterExecutionMessage,
  getTributeMonsterContext,
  MonsterElement,
} from './monsterTamerCatalog';
import { isCapitolSiegeMode } from './capitolSiegeSystem';
import { hasUniqueBiomeHazards, runUniqueBiomeHazard } from './biomeUniqueHazards';
import { checkSpringlockFailure, tryFnafVentCombatEscape } from './fnafSystem';
import { tryWonkaFizzyLiftingEscape } from './wonkaSystem';
import {
  isOriginalCapitolArena,
  tryQuell50ForcefieldRebound,
} from './hungerGamesClassicBiomes';
import { isAirborneOnDragon } from './dragonRiderSystem';

function locText(state: EngineState, loc: LocationId): string {
  return getThemeLocationNarrative(state.config.arenaThemeId, loc);
}

function hubShortName(state: EngineState): string {
  return getArenaTheme(state.config.arenaThemeId).locationLabels.cornucopia.replace(
    /^the\s+/i,
    ''
  );
}
import {
  addFoodToTribute,
  addInsanityPoints,
  addWaterToTribute,
  applyCriticalInjury,
  areTeammatesTogether,
  assignTrapToOwner,
  beginDeferredRespects,
  canCoatWeaponWithPoison,
  chooseWoundBodyPart,
  destroyHalfItemsFromMineBlast,
  dissolveTeamIfSingle,
  distributeMeatLbsToParty,
  eatAndDrinkForTribute,
  electNewTeamLeader,
  endDeferredRespectsAndFlush,
  endTeamRecord,
  finalizePendingCriticalDeaths,
  flushDeferredRegroupPsych,
  getAccidentalInjuryHateChance,
  getProtectedSameDistrictPartner,
  getRemainingFoodCapacity,
  getTeamMembers,
  getTotalFood,
  getTotalWater,
  getWoundDuration,
  inflictBlowdartPoisonInjury,
  isAntibioticTreatableInjury,
  isCriticallyIncapacitated,
  killTribute,
  markFledFromEncounterRespects,
  nextId,
  processHealingHalfDay,
  purifyPartyWaterIfFiltered,
  recalculateStats,
  recordBadDeed,
  recordGoodDeed,
  recordRandomEnemyKill,
  recordTeamLeaderChange,
  recordTeamMembershipEvent,
  registerDonationTheftHandlers,
  stealFoodAndWaterFromCamp,
  syncPendingCriticalDeath,
  syncTrapOnStatChange,
  tryApplyPoisonFromWeaponWound,
  tryBandageWound,
  tryTreatAllCriticalInjuriesImmediate,
} from './injuriesAndNeeds';
import {
  addHate,
  applyHatedJoinLeaderConsequences,
  assessPersuasionHateStatus,
  buildBetrayalContextNote,
  buildBetrayalTeamAftermath,
  buildHatedJoinSuccessText,
  canAttemptAllianceOffer,
  canFormAlliance,
  finalizeBetrayalAllyKillBadDeeds,
  findTeamHaterAgainst,
  findTeamWidowAgainst,
  formatHateReasonSuffix,
  getAllianceHateConflict,
  getHatePriority,
  getKilledAllyGrudgeInfo,
  getLivingPartners,
  getPersuadeAttemptHateMultiplier,
  getTeamHateSpareMultiplier,
  hasHate,
  hasPastBestFriendBetweenParties,
  isInRomanceWith,
  isInvolvedInAffairAgainst,
  markBetrayalBlacklist,
  mergePartiesIntoTeam,
  pickPriorityHater,
  recordBetrayal,
  recordLifeDebt,
  registerSupplyMutinyCombatHandlers,
  removeTributeFromActiveRomance,
} from './teamsAndSocial';
import {
  getDirectedArcticSuspicion,
  getEffectiveTeamSizeCap,
  isSoloUnexposedThing,
} from './specialBiomeSystems';
import {
  getTotalOrbs,
  hasStandingMonsters,
  isHybridMonsterTamerMode,
  lootMonstersFromDefeated,
  resolveHybridMonsterVanguard1v1,
  resolveHybridMonsterVanguardOutnumbered,
  resolveMonsterTamerPvP1v1Battle,
  resolveMonsterTamerPvPOutnumberedBattle,
  runGymLeaderEncounter,
  runRocketeerEncounter,
  runWildMonsterEncounter,
  stealStrongestMonsterOnSpare,
} from './monsterTamerSystem';
import {
  applyHaloVehicleDamage,
  collapsePartyHaloVehicleUnits,
  ensureHaloTributeState,
  formatHaloCombatEntityName,
  getActiveCombatHaloVehicle,
  getTributeHaloVehicle,
  getVehicleCrewTributes,
  isTributeFightingInHaloVehicle,
  logHaloVehicleFootOptOuts,
  runHaloEnemyEncounterForParty,
  runHaloPrePvpSpecialExchange,
  tryClaimCornucopiaHaloVehicle,
} from './haloSystem';
import {
  applyMadMaxVehicleDamage,
  collapsePartyMadMaxVehicleUnits,
  expandMadMaxVehicleInvolvedIds,
  formatMadMaxCombatEntityName,
  getActiveCombatMadMaxVehicle,
  getMadMaxVehicleCrewRoles,
  getTributeMadMaxVehicle,
  logMadMaxVehicleFootOptOuts,
  runMadMaxPrePvpExchange,
} from './madMaxSystem';
import {
  applyStarWarsVehicleDamage,
  collapseStarWarsVehicleUnits,
  expandStarWarsVehicleInvolvedIds,
  formatStarWarsCombatEntityName,
  getActiveCombatStarWarsVehicle,
  getStarWarsPersuadeBonus,
  getStarWarsVehicleCrewRoles,
  getTributeStarWarsVehicle,
  logStarWarsVehicleFootOptOuts,
  runStarWarsPrePvpExchange,
} from './starWarsSystem';
import {
  getStarTrekPersuadeBonus,
  lootStarTrekGearFromFallen,
  runStarTrekPrePvpExchange,
  tryStarTrekForcefieldCombatSave,
  tryStarTrekPhaserStun,
} from './starTrekSystem';
import { runShrekPrePvpExchange } from './shrekSystem';
import {
  getMortalKombatCombatBonus,
  runMortalKombatPrePvpExchange,
} from './mortalKombatSystem';
import {
  getSpringfieldMatchupBonus,
  trySpringfieldToxicMelee,
} from './springfieldSystem';
import {
  isMatrixZionArmorId,
  isMatrixZionWeaponId,
  tryMatrixBulletTimeDodge,
  tryMatrixLethalSave,
} from './matrixSystem';
import {
  getDuneMatchupBonus,
  onDuneCombatKill,
  runDunePreCombatCheck,
  tryDuneCombatSave,
} from './duneSystem';
import {
  getFalloutMatchupBonus,
  getFalloutTributeTags,
  onFalloutCombatKill,
  runFalloutPreCombatCheck,
  tryFalloutCombatSave,
} from './falloutSystem';
import {
  getHyruleMatchupBonus,
  getHyruleTributeTags,
  onHyruleCombatKill,
  runHyrulePreCombatCheck,
  tryHyruleDeathSave,
} from './hyruleSystem';
import { onArchipelagoCombatKill } from './archipelagoSystem';
import {
  EncounterDecision,
  EncounterDecisionOdds,
  canUseWeapon,
  chooseBestArmorFromPool,
  chooseBestWeaponFromPool,
  chooseEncounterDecision,
  formatNameList,
  formatTributeNames,
  formatWeaponWithArticle,
  generateKillBlowMessage,
  generateWoundMessage,
  getAnimalOrPerceptionCheckProbability,
  getChaseEscapeProbability,
  getCombatScore,
  getMatchupWeaponTraitBonus,
  getEffectiveEncounterDecisionOdds,
  getEffectiveMorality,
  lowercaseClauseLead,
  getEffectiveStealthProbability,
  getEncounterDecisionOdds,
  getPerceptionProbability,
  getPersuasionProbability,
  getPronouns,
  getQuicksandStrengthCheckProbability,
  getSpareProbability,
  getTributePersuasionProbability,
  getWinProbability,
  getWoundProbability,
  isSuperEvil,
  pickRandom,
  pv,
  randInt,
  resolveActivePowerProfile,
  rollChance,
  shuffle,
  v,
  withIndefArticle,
} from './weaponsAndText';
import {
  awardCombinedSponsorSpotlight,
  awardSponsorSpotlight,
  getKarmaLuckScore,
  recordCombatFlee,
  recordHazardEncounter,
  recordSuccessfulPersuasion,
  refreshAllTributePeaks,
  setTributeLocation,
  updateTributePeaks,
} from './trophies';

export interface PendingSpareDecision {
  loser: TributeState;
  winner: TributeState;
  winnerTeamIdAtFight: string | null;
  winnerPartyMemberIdsAtFight?: string[];
  weaponId: string;
  monsterFinishContext?: {
    attackerMonName: string;
    attackerSpecies: DarkMonsterSpecies | null;
    defenderMonName: string;
    moveName: string;
    attackElement: MonsterElement;
  };
  isMonsterTamerUnwounded?: boolean;
  isStarTrekStunned?: boolean;
  alreadyResolved?: boolean;
}

export {
  chooseEncounterDecision,
  getEffectiveEncounterDecisionOdds,
  getEncounterDecisionOdds,
};
export type { EncounterDecision, EncounterDecisionOdds };

export function hasZeroEscapeChanceAgainst(
  selfParty: TributeState[],
  oppParty: TributeState[],
  selfLeader: TributeState
): boolean {
  const livingOpp = oppParty.filter((o) => o.alive);
  if (livingOpp.length === 0) return false;
  const cannotEscapeAnyChaser = (r: TributeState): boolean =>
    livingOpp.some((c) => getChaseEscapeProbability(r.dex, c.dex) <= 0);
  if (cannotEscapeAnyChaser(selfLeader)) return true;
  const livingSelf = selfParty.filter((m) => m.alive);
  return livingSelf.length > 0 && livingSelf.every(cannotEscapeAnyChaser);
}

export function getEffectiveEncounterCourage(t: TributeState): Courage {
  const insanityLevel = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;
  if (insanityLevel <= 0) return t.courage;
  const randomChance = insanityLevel >= 2 ? 0.5 : 0.25;
  if (rollChance(randomChance)) {
    return pickRandom<Courage>(['cowardly', 'neutral', 'brave']);
  }
  return t.courage;
}

export function partyHasVendettaAgainst(
  selfParty: TributeState[],
  oppParty: TributeState[]
): boolean {
  return selfParty.some(
    (m) =>
      m.alive &&
      oppParty.some((o) => o.alive && o.killedLoverOfIds.includes(m.id))
  );
}

export function findLifeDebtBetweenParties(
  debtorParty: TributeState[],
  saviorParty: TributeState[]
): { debtor: TributeState; savior: TributeState } | null {
  for (const d of debtorParty) {
    if (!d.alive) continue;
    for (const s of saviorParty) {
      if (!s.alive) continue;
      if (d.sparedByIds.includes(s.id) && !s.killedLoverOfIds.includes(d.id)) {
        return { debtor: d, savior: s };
      }
    }
  }
  return null;
}

export function trySelfSacrificeIntercept(
  state: EngineState,
  attacker: TributeState,
  target: TributeState,
  allyPool: TributeState[] | undefined,
  logs: LogEntry[],
  phaseLabel: string,
  deadLosersCollector: TributeState[],
  context: 'combat' | 'chase' = 'combat'
): TributeState | null {
  if (!target.alive || state.config.lifeDebtsAndSacrificesEnabled === false) return null;
  const candidates = (
    allyPool ??
    (target.teamId ? getTeamMembers(state, target.teamId) : [])
  ).filter(
    (a) =>
      a.alive &&
      !isCriticallyIncapacitated(state, a) &&
      a.id !== target.id &&
      a.id !== attacker.id &&
      a.teamId !== null &&
      a.teamId === target.teamId &&
      areTeammatesTogether(target, a) &&
      !isInvolvedInAffairAgainst(a, target.id) &&
      !a.hatedTributes.some((h) => h.targetId === target.id) &&
      !target.killedLoverOfIds.includes(a.id)
  );
  if (candidates.length === 0) return null;

  // Priority 1: living romantic partner on the same team (Good: 30%, Neutral: 15%, Evil: 0%)
  let hero: TributeState | null = null;
  const partner = target.loverId
    ? candidates.find((c) => c.id === target.loverId)
    : undefined;
  const partnerMorality = partner ? getEffectiveMorality(partner) : null;
  const partnerChance =
    partnerMorality === 'good' ? 0.3 : partnerMorality === 'neutral' ? 0.15 : 0;

  if (partner && partnerChance > 0 && rollChance(partnerChance)) {
    hero = partner;
  } else {
    // Priority 2: brave "good" teammate (15% chance)
    const braveGoodAllies = candidates.filter(
      (c) =>
        c.id !== partner?.id &&
        c.courage === 'brave' &&
        getEffectiveMorality(c) === 'good'
    );
    if (braveGoodAllies.length > 0 && rollChance(0.15)) {
      hero = pickRandom(braveGoodAllies);
    } else {
      // Priority 3: brave "neutral" teammate (7.5% chance); evil tributes never self-sacrifice
      const braveNeutralAllies = candidates.filter(
        (c) =>
          c.id !== partner?.id &&
          c.courage === 'brave' &&
          getEffectiveMorality(c) === 'neutral'
      );
      if (braveNeutralAllies.length > 0 && rollChance(0.075)) {
        hero = pickRandom(braveNeutralAllies);
      }
    }
  }

  if (!hero) return null;

  const hp = getPronouns(hero);
  const tp = getPronouns(target);
  const isLoverSacrifice = hero.id === target.loverId;
  const relationLabel =
    isLoverSacrifice ? `${hp.poss} lover ${target.name}` : target.name;
  const sacrificeText =
    context === 'chase'
      ? pickRandom([
          `As ${attacker.name} closes in to strike down ${target.name}, ${hero.name} throws ${hp.refl} into the path of the blow, sacrificing ${hp.refl} to save ${relationLabel}!`,
          `${hero.name} shoves ${target.name} out of harm's way and absorbs ${attacker.name}'s lethal strike instead, giving ${hp.poss} life to save ${tp.obj}!`,
        ])
      : pickRandom([
          `Seeing ${attacker.name}'s killing blow aimed straight at ${target.name}, ${hero.name} leaps in front of ${relationLabel} and takes the fatal strike instead!`,
          `${hero.name} throws ${hp.refl} between ${attacker.name} and ${target.name}, sacrificing ${hp.refl} to save ${relationLabel}'s life!`,
          `In a desperate act of devotion, ${hero.name} intercepts ${attacker.name}'s lethal attack meant for ${target.name} and falls dead in ${tp.poss} place!`,
        ]);

  hero.stats.selfSacrificed = true;
  state.achievementFlags.ultimateSacrifice = true;

  if (isLoverSacrifice) {
    if (!state.pendingLoverSacrificeSpotlights) {
      state.pendingLoverSacrificeSpotlights = [];
    }
    state.pendingLoverSacrificeSpotlights.push({
      survivorId: target.id,
      heroId: hero.id,
      heroName: hero.name,
      location: target.location,
    });
  }

  recordGoodDeed(hero, target, state, 'sacrificing themselves to save them');
  logs.push({
    id: nextId('log'),
    category: 'combat',
    text: sacrificeText,
    involvedIds: [hero.id, target.id, attacker.id],
  });
  killTribute(
    state,
    hero,
    `sacrificed ${hp.refl} to save ${target.name} from ${attacker.name}`,
    phaseLabel,
    logs,
    attacker.id
  );
  deadLosersCollector.push(hero);
  return hero;
}



function cloneEngineState(state: EngineState): EngineState {
  return JSON.parse(JSON.stringify(state)) as EngineState;
}

export function getFinalTwoBadBloodReasons(
  _state: EngineState,
  a: TributeState,
  b: TributeState
): string[] {
  const reasons: string[] = [];
  const checkOneWay = (holder: TributeState, other: TributeState) => {
    const hatesAgainstOther = holder.hatedTributes.filter((h) => h.targetId === other.id);
    const combinedHateText = hatesAgainstOther.map((h) => h.reason.toLowerCase()).join(' | ');
    const hasHateKind = (kinds: string[]) =>
      hatesAgainstOther.some((h) => h.kind && kinds.includes(h.kind));

    const firstHate = hatesAgainstOther[0];
    if (firstHate) {
      reasons.push(`${holder.name} holds a grudge against ${other.name} (${firstHate.reason})`);
    }

    if (
      other.killedLoverOfIds.includes(holder.id) &&
      !hasHateKind(['killed_lover']) &&
      !combinedHateText.includes('partner') &&
      !combinedHateText.includes('lover')
    ) {
      reasons.push(`${other.name} killed ${holder.name}'s romantic partner`);
    }

    const allyGrudges = (holder.killedAllyGrudges ?? []).filter(
      (g) => g.killerId === other.id
    );
    if (allyGrudges.length > 0) {
      // Only mention murdered allies that are NOT already named in the grudge reason above!
      const unmentionedNames = Array.from(new Set(allyGrudges.map((g) => g.allyName))).filter(
        (allyName) => !combinedHateText.includes(allyName.toLowerCase())
      );
      if (unmentionedNames.length > 0) {
        reasons.push(
          `${other.name} murdered ${holder.name}'s former ally ${formatNameList(unmentionedNames)}`
        );
      }
    }

    if (
      isInvolvedInAffairAgainst(holder, other.id) &&
      !hasHateKind(['affair']) &&
      !combinedHateText.includes('cheat') &&
      !combinedHateText.includes('affair')
    ) {
      reasons.push(`${other.name} was involved in cheating on ${holder.name}`);
    }

    if (
      holder.dumpedByIds.includes(other.id) &&
      !hasHateKind(['dumped']) &&
      !combinedHateText.includes('broke up') &&
      !combinedHateText.includes('dumped')
    ) {
      reasons.push(`${other.name} broke up with ${holder.name}`);
    }

    if (
      other.formerBetrayedIds.includes(holder.id) &&
      !hasHateKind(['betrayal']) &&
      !combinedHateText.includes('betray')
    ) {
      reasons.push(`${other.name} previously betrayed ${holder.name}`);
    }
  };
  checkOneWay(a, b);
  checkOneWay(b, a);
  return Array.from(new Set(reasons));
}

export function isFinalTwoGoodPair(
  state: EngineState,
  partyA: TributeState[],
  partyB: TributeState[]
): boolean {
  const livingIds = state.tributeOrder.filter((id) => state.tributes[id]?.alive);
  if (livingIds.length !== 2) return false;
  if (partyA.length !== 1 || partyB.length !== 1) return false;
  const a = partyA[0];
  const b = partyB[0];
  if (!a.alive || !b.alive || a.id === b.id) return false;
  if (getFinalTwoBadBloodReasons(state, a, b).length > 0) {
    return false;
  }
  const effA = getEffectiveMorality(a);
  const effB = getEffectiveMorality(b);
  if (effA === 'good' && effB === 'good') return true;
  if (
    state.sameDistrictRuleRevoked &&
    a.district === b.district &&
    effA !== 'evil' &&
    effB !== 'evil'
  ) {
    return true;
  }
  return false;
}

export function resolveNightlockDoubleSuicide(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  phaseLabel: string,
  flavor: 'romance' | 'allies' = 'allies'
): boolean {
  if (tA.nightlockBerries > 0) tA.nightlockBerries -= 1;
  if (tB.nightlockBerries > 0) tB.nightlockBerries -= 1;

  tA.stats.starCrossedFinale = true;
  tB.stats.starCrossedFinale = true;
  state.achievementFlags.theStandoff = true;

  const pactTheme = getArenaTheme(state.config.arenaThemeId);
  const poisonName = pactTheme.hazards.poisonBerriesName;
  const poisonShort = pactTheme.hazards.poisonShortName;

  if (rollChance(0.25)) {
    state.achievementFlags.doubleTragedy = true;
    state.achievementFlags.nightlockEatingDeath = true;
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text:
        flavor === 'romance'
          ? `${tA.name} and ${tB.name} hold out poisonous ${poisonName} and threaten double suicide rather than kill each other—but the Gamemakers fail to halt the Games in time! Both ingest the lethal ${poisonShort} together and die within seconds.`
          : `Refusing to turn on each other, ${tA.name} and ${tB.name} raise poisonous ${poisonName} in a double suicide threat—but the Gamemakers fail to stop the Games in time! Both consume the ${poisonShort} together and perish.`,
      involvedIds: [tA.id, tB.id],
    });
    killTribute(
      state,
      tA,
      `died after swallowing ${poisonName} in a double suicide pact`,
      phaseLabel,
      logs,
      undefined,
      true
    );
    killTribute(
      state,
      tB,
      `died after swallowing ${poisonName} in a double suicide pact`,
      phaseLabel,
      logs,
      undefined,
      true
    );
    state.gameOver = true;
    state.victorIds = [];
    state.victoryMessage = `The double suicide threat backfired—both ${tA.name} and ${tB.name} swallowed ${poisonName} before the Games were stopped. There is no victor.`;
    return true;
  }

  state.achievementFlags.starCrossedVictors = true;
  logs.push({
    id: nextId('log'),
    category: 'social',
    text:
      flavor === 'romance'
        ? `${tA.name} and ${tB.name} hold out poisonous ${poisonName} and threaten double suicide rather than kill each other. The Gamemakers frantically halt the Games and crown both as co-victors!`
        : `Refusing to turn on each other, ${tA.name} and ${tB.name} threaten to swallow ${poisonName} together so there will be no victor. Both are declared co-victors!`,
    involvedIds: [tA.id, tB.id],
    victorIds: [tA.id, tB.id],
  });
  state.gameOver = true;
  state.victorIds = [tA.id, tB.id];
  state.victoryMessage = `${tA.name} (District ${tA.district}) and ${tB.name} (District ${tB.district}) are crowned joint Victors of the Hunger Games!`;
  return true;
}

export function resolveStandoffByStarvation(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  const isAutomatedBiome =
    getArenaTheme(state.config.arenaThemeId).scarcity.needsMode === 'abundant_automated';
  logs.push({
    id: nextId('log'),
    category: 'social',
    text: isAutomatedBiome
      ? `${tA.name} and ${tB.name} refuse to fight each other and sit together at ${locText(state, 'cornucopia')}. The Gamemakers cut off automated food and water systems—leaving only their carried rations, hunger, and thirst to decide the victor.`
      : `${tA.name} and ${tB.name} refuse to fight each other and sit together at ${locText(state, 'cornucopia')}, waiting for hunger, thirst, and natural causes to decide the victor.`,
    involvedIds: [tA.id, tB.id],
  });

  // Simulate days & nights sitting at the hub: tributes ALWAYS consume all carried food & water,
  // then starve & dehydrate until one dies or both are about to perish on the same night!
  let safety = 0;
  let calledOffForDualDeath = false;
  let backfiredDualDeath = false;
  let staleRounds = 0;
  let quietDays = 0;
  let quietHadSupplies = false;

  const flushQuietDays = (curAName: string, curBName: string) => {
    if (quietDays <= 0) return;
    const dayWord = quietDays === 1 ? 'day and night pass' : `${quietDays} days and nights pass`;
    logs.push({
      id: nextId('log'),
      category: 'system',
      text: quietHadSupplies
        ? `${quietDays === 1 ? 'A quiet ' : ''}${dayWord} at the standoff as ${curAName} and ${curBName} ration and consume their remaining food and water.`
        : `${quietDays === 1 ? 'Another ' : ''}${dayWord} at the standoff as hunger and thirst steadily wear down ${curAName} and ${curBName}.`,
      involvedIds: [tA.id, tB.id],
    });
    quietDays = 0;
    quietHadSupplies = false;
  };

  while (
    state.tributes[tA.id].alive &&
    state.tributes[tB.id].alive &&
    safety < 120
  ) {
    safety += 1;
    const preA = state.tributes[tA.id];
    const preB = state.tributes[tB.id];
    const prevInjA = preA.criticalInjuries.length;
    const prevInjB = preB.criticalInjuries.length;
    const prevHungerA = preA.hunger;
    const prevHungerB = preB.hunger;
    const prevThirstA = preA.thirst;
    const prevThirstB = preB.thirst;
    const hadSuppliesBefore =
      getTotalFood(preA) > 0 ||
      getTotalFood(preB) > 0 ||
      getTotalWater(preA) > 0 ||
      getTotalWater(preB) > 0;

    const preview = cloneEngineState(state);
    const pA = preview.tributes[tA.id];
    const pB = preview.tributes[tB.id];
    const stepLogs: LogEntry[] = [];
    const standoffLabel = `${phaseLabel} (Standoff)`;

    eatAndDrinkForTribute(preview, pA, stepLogs, standoffLabel, false, true);
    eatAndDrinkForTribute(preview, pB, stepLogs, standoffLabel, false, true);
    processHealingHalfDay(preview, stepLogs, standoffLabel);
    finalizePendingCriticalDeaths(preview, stepLogs, standoffLabel);

    if (!pA.alive && !pB.alive) {
      flushQuietDays(pA.name, pB.name);
      if (rollChance(0.25)) {
        Object.assign(state, preview);
        logs.push(...stepLogs);
        backfiredDualDeath = true;
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `As both ${pA.name} and ${pB.name} succumb on the same night, the Gamemakers fail to halt the Games in time—both perish, leaving no victor!`,
          involvedIds: [tA.id, tB.id],
        });
        break;
      }
      calledOffForDualDeath = true;
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `On the brink of both ${pA.name} and ${pB.name} perishing on the same night, the Gamemakers frantically call off the Games and crown both survivors as co-victors!`,
        involvedIds: [tA.id, tB.id],
      });
      break;
    }

    Object.assign(state, preview);

    const curAState = state.tributes[tA.id];
    const curBState = state.tributes[tB.id];
    const suppliesExhaustedNow =
      hadSuppliesBefore &&
      getTotalFood(curAState) <= 0 &&
      getTotalFood(curBState) <= 0 &&
      getTotalWater(curAState) <= 0 &&
      getTotalWater(curBState) <= 0;

    if (stepLogs.length > 0 || !curAState.alive || !curBState.alive) {
      flushQuietDays(curAState.name, curBState.name);
      if (safety === 1) {
        logs.push({
          id: nextId('log'),
          category: 'system',
          text: `Nightfall settles over the standoff at ${locText(state, 'cornucopia')}.`,
          involvedIds: [tA.id, tB.id],
        });
      }
      logs.push(...stepLogs);
    } else {
      quietDays += 1;
      if (hadSuppliesBefore) quietHadSupplies = true;
      if (suppliesExhaustedNow) {
        flushQuietDays(curAState.name, curBState.name);
      }
    }

    const curInjA = curAState.criticalInjuries.length;
    const curInjB = curBState.criticalInjuries.length;
    const noProgress =
      getTotalFood(curAState) <= 0 &&
      getTotalFood(curBState) <= 0 &&
      getTotalWater(curAState) <= 0 &&
      getTotalWater(curBState) <= 0 &&
      curInjA === prevInjA &&
      curInjB === prevInjB &&
      curAState.hunger === prevHungerA &&
      curBState.hunger === prevHungerB &&
      curAState.thirst === prevThirstA &&
      curBState.thirst === prevThirstB;
    if (noProgress) {
      staleRounds += 1;
    } else {
      staleRounds = 0;
    }

    if (curAState.alive && curBState.alive && staleRounds >= 8) {
      flushQuietDays(curAState.name, curBState.name);
      break;
    }
  }
  flushQuietDays(state.tributes[tA.id].name, state.tributes[tB.id].name);

  const curA = state.tributes[tA.id];
  const curB = state.tributes[tB.id];
  curA.stats.starCrossedFinale = true;
  curB.stats.starCrossedFinale = true;
  state.achievementFlags.theStandoff = true;

  if (calledOffForDualDeath) {
    state.achievementFlags.starCrossedVictors = true;
    state.gameOver = true;
    state.victorIds = [curA.id, curB.id];
    state.victoryMessage = `${curA.name} (District ${curA.district}) and ${curB.name} (District ${curB.district}) are crowned joint Victors of the Hunger Games!`;
    return true;
  }

  if (!backfiredDualDeath && curA.alive && curB.alive) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `Seeing that neither ${curA.name} nor ${curB.name} will perish from waiting it out, the Gamemakers force them to fight to the death!`,
      involvedIds: [curA.id, curB.id],
    });
    if (curA.teamId && state.teams[curA.teamId]) {
      const tmId = curA.teamId;
      delete state.teams[tmId];
      endTeamRecord(state, tmId, phaseLabel, 'forced to fight in the finale');
    }
    curA.teamId = null;
    curB.teamId = null;
    let finalCombatSafety = 0;
    while (curA.alive && curB.alive && finalCombatSafety < 30) {
      finalCombatSafety += 1;
      if (isCriticallyIncapacitated(state, curA) && isCriticallyIncapacitated(state, curB)) {
        finalizePendingCriticalDeaths(state, logs, phaseLabel);
        break;
      }
      resolveTeamVsTeamCombat(state, [curA], [curB], logs, phaseLabel);
    }
  }

  const survivors = [curA, curB].filter((t) => t.alive);
  state.gameOver = true;
  state.victorIds = survivors.map((s) => s.id);
  if (survivors.length === 1) {
    state.victoryMessage = `${survivors[0].name} of District ${survivors[0].district} outlasts ${survivors[0].id === curA.id ? curB.name : curA.name} and becomes the Victor!`;
  } else if (backfiredDualDeath) {
    state.achievementFlags.doubleTragedy = true;
    state.victoryMessage = `Both final tributes perished simultaneously before the Games could be halted. There is no victor.`;
  } else {
    state.victoryMessage = 'Both final tributes perished simultaneously. There is no victor.';
  }
  return true;
}

export function getFinalTwoEvilFakeTarget(
  state: EngineState,
  selfParty: TributeState[],
  oppParty: TributeState[]
): { evil: TributeState; target: TributeState; isRomance: boolean } | null {
  const livingIds = state.tributeOrder.filter((id) => state.tributes[id]?.alive);
  if (livingIds.length !== 2) return null;
  if (selfParty.length !== 1 || oppParty.length !== 1) return null;
  const evil = selfParty[0];
  const target = oppParty[0];
  if (!evil.alive || !target.alive || evil.id === target.id) return null;
  if (getFinalTwoBadBloodReasons(state, evil, target).length > 0) return null;
  if (getEffectiveMorality(evil) !== 'evil' || evil.nightlockBerries <= 0) {
    return null;
  }
  const isRomance = evil.loverId === target.id && target.loverId === evil.id;
  const targetMorality = getEffectiveMorality(target);
  if (isRomance) {
    if (targetMorality === 'evil') return null;
    return { evil, target, isRomance: true };
  }
  if (targetMorality !== 'good') return null;
  return { evil, target, isRomance: false };
}

export function executeEvilFakeNightlockSuccess(
  state: EngineState,
  evil: TributeState,
  victim: TributeState,
  logs: LogEntry[],
  phaseLabel: string,
  relationship: 'romance' | 'allies' | 'rival'
): void {
  if (evil.nightlockBerries > 0) evil.nightlockBerries -= 1;
  evil.stats.poisonedWithNightlock = true;
  state.achievementFlags.nightlockEatingDeath = true;

  const fakeTheme = getArenaTheme(state.config.arenaThemeId);
  const poisonName = fakeTheme.hazards.poisonBerriesName;
  const poisonShort = fakeTheme.hazards.poisonShortName;

  const fakeoutNote = buildBetrayalContextNote(state, evil, [victim], {
    mentionPartnerInline: relationship === 'romance',
  });
  const text =
    (relationship === 'romance'
      ? `${evil.name} persuades ${getPronouns(evil).poss} romantic partner ${victim.name} to swallow poisonous ${poisonName} together in a double-suicide pact—then drops ${getPronouns(evil).poss} own share untouched as ${victim.name} collapses and dies!`
      : relationship === 'allies'
      ? `${evil.name} persuades ${getPronouns(evil).poss} ally ${victim.name} to swallow poisonous ${poisonName} together in a double-suicide pact—then fakes taking ${getPronouns(evil).poss} own as ${victim.name} swallows the poison and dies!`
      : `${evil.name} convinces ${victim.name} to ${state.config.noWeaponsOrArmor ? 'stand down' : 'lay down weapons'} and swallow poisonous ${poisonName} together in a suicide pact—then withholds ${getPronouns(evil).poss} own dose while ${victim.name} ingests the poison and dies!`) +
    fakeoutNote;

  logs.push({
    id: nextId('log'),
    category: 'betrayal',
    text,
    involvedIds: [evil.id, victim.id],
    betrayerIds: [evil.id],
  });

  const summary =
    relationship === 'romance'
      ? `${evil.name} tricked ${getPronouns(evil).poss} lover ${victim.name} into swallowing ${poisonName} in a fake double-suicide pact.`
      : relationship === 'allies'
      ? `${evil.name} tricked ${getPronouns(evil).poss} ally ${victim.name} into swallowing ${poisonName} in a fake double-suicide pact.`
      : `${evil.name} persuaded ${victim.name} into a fake ${poisonShort} double-suicide pact and withheld ${getPronouns(evil).poss} own dose.`;

  const hadSharedTeam = Boolean(evil.teamId && evil.teamId === victim.teamId);
  const betrayalIdx = state.betrayalHistory.length;
  const deathsBefore = state.deathLog.length;
  recordBetrayal(state, {
    phaseLabel,
    betrayer: evil,
    kind: 'fake_nightlock_suicide',
    summary,
    targets: [victim],
  });

  killTribute(
    state,
    victim,
    `tricked into swallowing ${poisonName} by ${evil.name} in a fake suicide pact`,
    phaseLabel,
    logs,
    evil.id,
    false,
    relationship === 'rival' ? 'died' : 'betrayed'
  );

  if (state.betrayalHistory[betrayalIdx]) {
    const rawNewDeaths = state.deathLog.slice(deathsBefore);
    state.betrayalHistory[betrayalIdx].teamAftermath = hadSharedTeam
      ? buildBetrayalTeamAftermath(state, [evil.id, victim.id])
      : `No team involved; ${evil.name} stood alone as the sole survivor.`;
    state.betrayalHistory[betrayalIdx].deaths = rawNewDeaths.map((d) => ({
      tributeId: d.tributeId,
      tributeName: d.name,
      district: d.district,
      causeOfDeath: d.causeOfDeath,
      killerName: d.killerName,
    }));
    finalizeBetrayalAllyKillBadDeeds(
      state,
      state.betrayalHistory[betrayalIdx],
      rawNewDeaths
    );
  }

  state.gameOver = true;
  state.victorIds = [evil.id];
  state.victoryMessage = `${evil.name} of District ${evil.district} wins the Hunger Games by tricking ${victim.name} with ${poisonName}!`;
}

export function getFinalTwoRomanceBetrayalDetectChance(
  victim: TributeState,
  evil: TributeState
): number {
  const diff = Math.max(-6, Math.min(6, victim.int - evil.cha));
  return Math.max(0, Math.min(0.6, Number((0.3 + diff * 0.05).toFixed(4))));
}

export function tryEvilFakeNightlockFinalTwoPersuasion(
  state: EngineState,
  evil: TributeState,
  victim: TributeState,
  logs: LogEntry[],
  phaseLabel: string,
  relationship: 'romance' | 'allies' | 'rival'
): boolean {
  if (evil.nightlockBerries <= 0) return false;
  if (getEffectiveMorality(evil) !== 'evil') return false;
  const victimMorality = getEffectiveMorality(victim);
  if (victimMorality === 'evil') return false;
  if (relationship === 'rival' && victimMorality !== 'good') return false;

  const poisonShort = getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName;
  const poisonArticle = /^[aeiou]/i.test(poisonShort) ? 'an' : 'a';

  const victimTruthRelic = getTruthDetectionRelic(victim);
  if (victimTruthRelic) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `${evil.name} proposes ${poisonArticle} ${poisonShort} double-suicide pact to ${victim.name}, but ${victim.name}'s ${victimTruthRelic} instantly exposes ${evil.name}'s lie—${victim.name} refuses to be tricked and attacks!`,
      involvedIds: [evil.id, victim.id],
    });
    return false;
  }

  // Romantic partners roll INT vs evil partner's CHA to realize they are about to be betrayed
  if (relationship === 'romance') {
    const detectChance = getFinalTwoRomanceBetrayalDetectChance(victim, evil);
    if (rollChance(detectChance)) {
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${evil.name} proposes ${poisonArticle} ${poisonShort} double-suicide pact to ${getPronouns(evil).poss} romantic partner ${victim.name}, but ${victim.name} realizes ${evil.name} plans to betray and kill ${getPronouns(victim).obj} and opts to fight instead!`,
        involvedIds: [evil.id, victim.id],
      });
      return false;
    }
    executeEvilFakeNightlockSuccess(state, evil, victim, logs, phaseLabel, 'romance');
    return true;
  }

  const baseProb = getSpareProbability(victimMorality, evil.cha, 1, isSuperEvil(victim));
  const bountySpareMult = evil.hasCapitolBounty ? 0.45 : 1;
  const spareProb = (relationship === 'rival' ? baseProb * 0.5 : baseProb) * bountySpareMult;
  if (rollChance(spareProb)) {
    executeEvilFakeNightlockSuccess(state, evil, victim, logs, phaseLabel, relationship);
    return true;
  }

  logs.push({
    id: nextId('log'),
    category: 'combat',
    text: `${evil.name} proposes ${poisonArticle} ${poisonShort} double-suicide pact to ${victim.name}, but ${victim.name} sees through the deception and attacks!`,
    involvedIds: [evil.id, victim.id],
  });
  return false;
}

export function resolveNightlockOrStandoff(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  phaseLabel: string,
  flavor: 'romance' | 'allies' = 'allies'
): boolean {
  // Never allow a Final Two standoff/suicide pact while active Borg drones or Blackest Night threats remain!
  const hasActiveBorg =
    state.config.arenaThemeId === 'star_trek_enterprise' &&
    state.tributeOrder.some((id) => {
      const tr = state.tributes[id];
      return Boolean(
        tr &&
          !tr.alive &&
          tr.biomeState?.isBorgAssimilated &&
          tr.biomeState?.stBorgDroneActive !== false
      );
    });
  if (hasActiveBorg || state.comicWorldState?.blackestNightActive) {
    return false;
  }
  recordGoodDeed(tA, tB, state, 'proposing a two-victor pact');
  recordGoodDeed(tB, tA, state, 'proposing a two-victor pact');
  const hasNightlock = tA.nightlockBerries > 0 || tB.nightlockBerries > 0;
  if (hasNightlock) {
    return resolveNightlockDoubleSuicide(state, tA, tB, logs, phaseLabel, flavor);
  }
  return resolveStandoffByStarvation(state, tA, tB, logs, phaseLabel);
}

export function tryFinalTwoSpottedEncounter(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  const hasActiveBorg =
    state.config.arenaThemeId === 'star_trek_enterprise' &&
    state.tributeOrder.some((id) => {
      const tr = state.tributes[id];
      return Boolean(
        tr &&
          !tr.alive &&
          tr.biomeState?.isBorgAssimilated &&
          tr.biomeState?.stBorgDroneActive !== false
      );
    });
  if (hasActiveBorg || state.comicWorldState?.blackestNightActive) {
    return false;
  }
  const revokedMultiplier = state.sameDistrictRuleRevoked ? 2 : 1;
  const hasLifeDebt =
    findLifeDebtBetweenParties([tA], [tB]) !== null ||
    findLifeDebtBetweenParties([tB], [tA]) !== null;
  const pickNoRunAction = (t: TributeState, opp: TributeState): 'persuade' | 'fight' => {
    let decision = chooseEncounterDecision(
      0,
      getEffectiveEncounterCourage(t),
      false,
      true,
      revokedMultiplier
    );
    if (
      decision === 'fight' &&
      hasLifeDebt &&
      !partyHasVendettaAgainst([t], [opp]) &&
      rollChance(0.65)
    ) {
      decision = 'persuade';
    }
    return decision === 'persuade' ? 'persuade' : 'fight';
  };

  if (isFinalTwoGoodPair(state, [tA], [tB])) {
    const actA = pickNoRunAction(tA, tB);
    const actB = pickNoRunAction(tB, tA);

    if (actA !== 'persuade' && actB !== 'persuade') {
      return false;
    }

    const aLeads =
      actA === 'persuade' && actB === 'persuade'
        ? rollChance(0.5)
        : actA === 'persuade';
    const pLeader = aLeads ? tA : tB;
    const tLeader = aLeads ? tB : tA;

    const spareProb =
      getSpareProbability(
        getEffectiveMorality(tLeader),
        pLeader.cha,
        1,
        isSuperEvil(tLeader)
      ) * (pLeader.hasCapitolBounty ? 0.45 : 1);
    if (rollChance(spareProb)) {
      recordSuccessfulPersuasion(pLeader, `Persuaded ${tLeader.name} to defy the Capitol`);
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${pLeader.name} appeals to ${tLeader.name}, persuading ${getPronouns(tLeader).obj} to ${state.config.noWeaponsOrArmor ? 'stand down' : 'lay down weapons'} and defy the Capitol together.`,
        involvedIds: [pLeader.id, tLeader.id],
      });
      resolveNightlockOrStandoff(state, pLeader, tLeader, logs, phaseLabel, 'allies');
      return true;
    }

    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `${pLeader.name} tries to persuade ${tLeader.name} to stand down, but ${tLeader.name} refuses to yield and attacks!`,
      involvedIds: [pLeader.id, tLeader.id],
    });
    return false;
  }

  const evilFake =
    getFinalTwoEvilFakeTarget(state, [tA], [tB]) ??
    getFinalTwoEvilFakeTarget(state, [tB], [tA]);
  if (!evilFake) return false;

  if (!evilFake.isRomance && pickNoRunAction(evilFake.evil, evilFake.target) !== 'persuade') {
    return false;
  }

  return tryEvilFakeNightlockFinalTwoPersuasion(
    state,
    evilFake.evil,
    evilFake.target,
    logs,
    phaseLabel,
    evilFake.isRomance ? 'romance' : 'rival'
  );
}

interface CriticalItemAllianceOffer {
  donor: TributeState;
  recipient: TributeState;
  kind:
    | 'food'
    | 'water'
    | 'bandage'
    | 'herbs'
    | 'ointment'
    | 'antibiotics'
    | 'antipsychotics';
  itemLabel: string;
  conditionLabel: string;
}

function findOfferableCriticalItemForAlliance(
  state: EngineState,
  persuaderParty: TributeState[],
  targetParty: TributeState[]
): CriticalItemAllianceOffer | null {
  const livingPersuaders = persuaderParty.filter((p) => p.alive);
  const livingTargets = targetParty.filter((t) => t.alive);
  if (livingPersuaders.length === 0 || livingTargets.length === 0) return null;

  const healingEnabled = state.config.healingCriticalInjuriesEnabled;

  for (const recipient of livingTargets) {
    for (const inj of recipient.criticalInjuries) {
      if (inj.kind === 'starvation' && getTotalFood(recipient) <= 0) {
        const donor = livingPersuaders.find((p) => getTotalFood(p) > 0);
        if (donor) {
          return {
            donor,
            recipient,
            kind: 'food',
            itemLabel: 'food',
            conditionLabel: 'starvation',
          };
        }
      } else if (inj.kind === 'dehydration' && getTotalWater(recipient) <= 0) {
        const donor = livingPersuaders.find((p) => getTotalWater(p) > 0);
        if (donor) {
          return {
            donor,
            recipient,
            kind: 'water',
            itemLabel: 'water',
            conditionLabel: 'dehydration',
          };
        }
      } else if (
        inj.kind === 'wound' &&
        !inj.isBandaged &&
        recipient.bandages <= 0 &&
        recipient.medicinalHerbs <= 0
      ) {
        const bandageDonor = livingPersuaders.find((p) => p.bandages > 0);
        if (bandageDonor) {
          return {
            donor: bandageDonor,
            recipient,
            kind: 'bandage',
            itemLabel: 'a bandage',
            conditionLabel: `${getPronouns(recipient).poss} wound`,
          };
        }
        const herbsDonor = livingPersuaders.find((p) => p.medicinalHerbs > 0);
        if (herbsDonor) {
          return {
            donor: herbsDonor,
            recipient,
            kind: 'herbs',
            itemLabel: 'medicinal herbs',
            conditionLabel: `${getPronouns(recipient).poss} wound`,
          };
        }
      } else if (inj.kind === 'poison' && healingEnabled && recipient.ointment <= 0) {
        const donor = livingPersuaders.find((p) => p.ointment > 0);
        if (donor) {
          return {
            donor,
            recipient,
            kind: 'ointment',
            itemLabel: 'ointment',
            conditionLabel: 'poisoning',
          };
        }
      } else if (
        isAntibioticTreatableInjury(inj) &&
        healingEnabled &&
        recipient.antibiotics <= 0
      ) {
        const donor = livingPersuaders.find((p) => p.antibiotics > 0);
        if (donor) {
          return {
            donor,
            recipient,
            kind: 'antibiotics',
            itemLabel: 'antibiotics',
            conditionLabel: inj.kind === 'infection' ? 'an infection' : 'illness',
          };
        }
      } else if (inj.kind === 'insanity' && healingEnabled && recipient.antipsychotics <= 0) {
        const donor = livingPersuaders.find((p) => p.antipsychotics > 0);
        if (donor) {
          return {
            donor,
            recipient,
            kind: 'antipsychotics',
            itemLabel: 'antipsychotics',
            conditionLabel: 'insanity',
          };
        }
      }
    }
  }
  return null;
}

function transferOfferedCriticalItemForAlliance(
  state: EngineState,
  offer: CriticalItemAllianceOffer,
  phaseLabel: string
): { note: string; followUpLogs: LogEntry[] } {
  const { donor, recipient, kind } = offer;
  if (!donor.alive || !recipient.alive) return { note: '', followUpLogs: [] };

  const followUpLogs: LogEntry[] = [];
  let transferred = false;
  if (kind === 'food') {
    if (donor.treatedFood > 0) {
      const amount = Math.min(1, donor.treatedFood);
      donor.treatedFood = Math.max(0, donor.treatedFood - amount);
      recipient.stats.foodConsumedLbs += amount;
      transferred = true;
    } else if (donor.untreatedFood > 0) {
      const amount = Math.min(1, donor.untreatedFood);
      donor.untreatedFood = Math.max(0, donor.untreatedFood - amount);
      recipient.stats.foodConsumedLbs += amount;
      transferred = true;
    }
    if (transferred) {
      recipient.hunger = Math.max(0, recipient.hunger - 1);
      const hadStarvation = recipient.criticalInjuries.some((c) => c.kind === 'starvation');
      if (
        state.config.healingCriticalInjuriesEnabled &&
        hadStarvation &&
        recipient.hunger <= recipient.hungerThreshold / 2
      ) {
        recipient.criticalInjuries = recipient.criticalInjuries.filter((c) => c.kind !== 'starvation');
        recalculateStats(state, recipient);
        syncPendingCriticalDeath(state, recipient);
        syncTrapOnStatChange(state, recipient, followUpLogs, phaseLabel);
        followUpLogs.push({
          id: nextId('log'),
          category: 'medical',
          text: `${recipient.name} eats the shared food right away, recovering from starvation.`,
          involvedIds: [recipient.id],
        });
      } else {
        followUpLogs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${recipient.name} eats the shared food right away to stave off starvation.`,
          involvedIds: [recipient.id],
        });
      }
    }
  } else if (kind === 'water') {
    if (donor.treatedWater > 0) {
      const amount = Math.min(0.5, donor.treatedWater);
      donor.treatedWater = Math.max(0, donor.treatedWater - amount);
      recipient.stats.waterConsumedGallons += amount;
      transferred = true;
    } else if (donor.untreatedWater > 0) {
      const amount = Math.min(0.5, donor.untreatedWater);
      donor.untreatedWater = Math.max(0, donor.untreatedWater - amount);
      recipient.stats.waterConsumedGallons += amount;
      transferred = true;
    }
    if (transferred) {
      recipient.thirst = Math.max(0, recipient.thirst - 1);
      const hadDehydration = recipient.criticalInjuries.some((c) => c.kind === 'dehydration');
      if (
        state.config.healingCriticalInjuriesEnabled &&
        hadDehydration &&
        recipient.thirst <= recipient.thirstThreshold / 2
      ) {
        recipient.criticalInjuries = recipient.criticalInjuries.filter((c) => c.kind !== 'dehydration');
        recalculateStats(state, recipient);
        syncPendingCriticalDeath(state, recipient);
        syncTrapOnStatChange(state, recipient, followUpLogs, phaseLabel);
        followUpLogs.push({
          id: nextId('log'),
          category: 'medical',
          text: `${recipient.name} drinks the shared water right away, recovering from dehydration.`,
          involvedIds: [recipient.id],
        });
      } else {
        followUpLogs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${recipient.name} drinks the shared water right away to ease ${getPronouns(recipient).poss} severe thirst.`,
          involvedIds: [recipient.id],
        });
      }
    }
  } else if (kind === 'bandage' && donor.bandages > 0) {
    donor.bandages -= 1;
    recipient.bandages += 1;
    transferred = true;
    tryTreatAllCriticalInjuriesImmediate(state, [recipient], followUpLogs, phaseLabel);
  } else if (kind === 'herbs' && donor.medicinalHerbs > 0) {
    donor.medicinalHerbs -= 1;
    recipient.medicinalHerbs += 1;
    transferred = true;
    tryTreatAllCriticalInjuriesImmediate(state, [recipient], followUpLogs, phaseLabel);
  } else if (kind === 'ointment' && donor.ointment > 0) {
    donor.ointment -= 1;
    recipient.ointment += 1;
    transferred = true;
    tryTreatAllCriticalInjuriesImmediate(state, [recipient], followUpLogs, phaseLabel);
  } else if (kind === 'antibiotics' && donor.antibiotics > 0) {
    donor.antibiotics -= 1;
    recipient.antibiotics += 1;
    transferred = true;
    tryTreatAllCriticalInjuriesImmediate(state, [recipient], followUpLogs, phaseLabel);
  } else if (kind === 'antipsychotics' && donor.antipsychotics > 0) {
    donor.antipsychotics -= 1;
    recipient.antipsychotics += 1;
    transferred = true;
    tryTreatAllCriticalInjuriesImmediate(state, [recipient], followUpLogs, phaseLabel);
  }

  if (!transferred) return { note: '', followUpLogs: [] };

  recordGoodDeed(
    donor,
    recipient,
    state,
    `giving ${getPronouns(recipient).obj} ${offer.itemLabel} for ${offer.conditionLabel}`
  );
  return {
    note: ` ${donor.name} hands over ${offer.itemLabel} to help ${recipient.name} with ${offer.conditionLabel}.`,
    followUpLogs,
  };
}

export function getAlliancePersuasionProbability(
  state: EngineState,
  persuaderParty: TributeState[],
  targetParty: TributeState[],
  persuaderLeader: TributeState,
  targetPresentLeader?: TributeState,
  options?: { usePresentPersuaderSizeOnly?: boolean }
): number {
  const presentOnly = Boolean(options?.usePresentPersuaderSizeOnly);
  const getFullTeamSize = (party: TributeState[], presentOnlyFlag: boolean): number => {
    const alive = party.filter((t) => t.alive);
    if (alive.length === 0) return 0;
    if (presentOnlyFlag) return alive.length;
    const tId = alive[0].teamId;
    if (
      tId &&
      state.teams[tId] &&
      alive.every((p) => p.teamId === tId) &&
      !alive[0].wanderedOffThisPhase
    ) {
      return getTeamMembers(state, tId).length;
    }
    return alive.length;
  };
  const livingPersuaders = getFullTeamSize(persuaderParty, presentOnly);
  const livingTargets = getFullTeamSize(targetParty, false);
  const totalLiving = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
  const effectiveCap = getEffectiveTeamSizeCap(state);
  const allowAllSameTeamArctic =
    state.config.arenaThemeId === 'arctic_station' && !state.finalEventOccurred;
  if (
    livingPersuaders === 0 ||
    livingTargets === 0 ||
    (totalLiving <= 2 && !allowAllSameTeamArctic) ||
    livingPersuaders + livingTargets > effectiveCap ||
    (!allowAllSameTeamArctic && livingPersuaders + livingTargets >= totalLiving)
  ) {
    return 0;
  }
  const resolvedTargetLeader =
    targetPresentLeader ?? getPartyLeader(state, targetParty);
  const hateStatus = assessPersuasionHateStatus(
    state,
    persuaderParty,
    targetParty,
    resolvedTargetLeader,
    presentOnly ? { detachSinglePersuader: persuaderParty.length === 1 } : undefined
  );
  if (hateStatus.persuasionMultiplier <= 0) {
    return 0;
  }
  const grudgeInfo = getKilledAllyGrudgeInfo(state, persuaderParty, targetParty);
  const sizeAdvantage = livingPersuaders - livingTargets;
  // Life debt: if either party owes mercy to the other, alliance persuasion gains +3 CHA
  const hasLifeDebt =
    findLifeDebtBetweenParties(targetParty, persuaderParty) !== null ||
    findLifeDebtBetweenParties(persuaderParty, targetParty) !== null;
  const swMindTrickCha =
    state.config.arenaThemeId === 'star_wars_tatooine'
      ? getStarWarsPersuadeBonus(persuaderParty)
      : state.config.arenaThemeId === 'star_trek_enterprise'
      ? getStarTrekPersuadeBonus(persuaderParty)
      : 0;
  const hasPastBestFriend = hasPastBestFriendBetweenParties(state, persuaderParty, targetParty);
  const effectiveCha =
    persuaderLeader.cha +
    sizeAdvantage +
    (hasLifeDebt ? 3 : 0) +
    swMindTrickCha +
    (hasPastBestFriend ? 3 : 0);
  let baseProb = getTributePersuasionProbability(
    { cha: effectiveCha, evolvingTraits: persuaderLeader.evolvingTraits },
    state.config.persuasionRateMultiplier
  );
  if (allowAllSameTeamArctic) {
    // Arctic Horror Station: survivors are much more likely to accept alliances against the cold & Things
    baseProb = Math.min(0.95, Math.max(0.68, baseProb * 2.2));
  }
  const itemOffer = findOfferableCriticalItemForAlliance(
    state,
    persuaderParty,
    targetParty
  );
  const itemOfferMult = itemOffer ? 2 : 1;
  const finalMultiplier =
    hateStatus.persuasionMultiplier < 1
      ? hateStatus.persuasionMultiplier
      : grudgeInfo.halvedOdds
      ? 0.5
      : 1;
  const superEvilMult = isSuperEvil(resolvedTargetLeader) ? 0.5 : 1;
  const bountyPersuadeMult =
    persuaderParty.some((p) => p.alive && p.hasCapitolBounty) ||
    targetParty.some((p) => p.alive && p.hasCapitolBounty)
      ? 0.5
      : 1;
  return Math.min(1, baseProb * finalMultiplier * itemOfferMult * superEvilMult * bountyPersuadeMult);
}

/**
 * When teammates flee and abandon standing/tree-stranded romantic partner(s), the left-behind
 * partner(s) hold a grudge against the abandoning partner(s). Returns IDs of abandoning partners.
 */
function applyAbandonedPartnerGrudges(
  standingOrStranded: TributeState[],
  stayEscaped: TributeState[]
): Set<string> {
  const abandonedByPartnerIds = new Set<string>();
  for (const s of standingOrStranded) {
    if (!s.alive) continue;
    for (const esc of stayEscaped) {
      if (!esc.alive || esc.id === s.id) continue;
      if (isInRomanceWith(s, esc)) {
        addHate(
          s,
          esc,
          'partner_abandoned_team',
          'running away and abandoning them during a chase'
        );
        abandonedByPartnerIds.add(esc.id);
      }
    }
  }
  return abandonedByPartnerIds;
}

/**
 * Detaches only the specified subset of tributes (e.g. stand-and-fight survivors or a tree climber)
 * from their former team and merges them into targetParty.
 * - Former non-romantic teammates do NOT hold a grudge.
 * - Separated romantic relationships end; separated romantic partners hold a grudge UNLESS they
 *   were in abandonedByPartnerIds (meaning they abandoned the joiner by running away).
 */
function detachSubsetAndJoinTeam(
  state: EngineState,
  joiners: TributeState[],
  targetParty: TributeState[],
  phaseLabel: string,
  joinReason: string,
  abandonedByPartnerIds: Set<string>
): {
  separatedPartnerNames: string[];
  grudgePartnerNames: string[];
} {
  const aliveJoiners = joiners.filter((j) => j.alive);
  const aliveTargets = targetParty.filter((t) => t.alive);
  if (aliveJoiners.length === 0 || aliveTargets.length === 0) {
    return { separatedPartnerNames: [], grudgePartnerNames: [] };
  }
  const joinerIds = new Set(aliveJoiners.map((j) => j.id));
  const targetTeamId = aliveTargets.find((t) => t.teamId && state.teams[t.teamId])?.teamId ?? null;
  const targetFull =
    targetTeamId && state.teams[targetTeamId]
      ? getTeamMembers(state, targetTeamId)
      : aliveTargets;
  const targetIds = new Set(targetFull.map((t) => t.id));

  const affectedOldTeamIds = new Set<string>();
  const separatedPartnerNames: string[] = [];
  const grudgePartnerNames: string[] = [];

  for (const j of aliveJoiners) {
    if (j.teamId && state.teams[j.teamId] && j.teamId !== targetTeamId) {
      const oldTid = j.teamId;
      affectedOldTeamIds.add(oldTid);
      state.teams[oldTid].memberIds = state.teams[oldTid].memberIds.filter(
        (id) => id !== j.id
      );
      recordTeamMembershipEvent(
        state,
        oldTid,
        'left',
        [j],
        phaseLabel,
        joinReason
      );
      j.teamId = null;
      j.separatedFromTeam = false;
      j.currentSubgroupId = null;
      j.temporaryLeaderId = null;
    }

    // Check if joining separates any living romantic partner(s)
    const livingPartners = getLivingPartners(state, j);
    const separatedPartners = livingPartners.filter(
      (p) => !joinerIds.has(p.id) && !targetIds.has(p.id)
    );
    if (separatedPartners.length > 0) {
      removeTributeFromActiveRomance(
        state,
        j,
        phaseLabel,
        'left',
        `${j.name} joined another team after being separated`,
        'breakup'
      );
      for (const sp of separatedPartners) {
        if (!separatedPartnerNames.includes(sp.name)) {
          separatedPartnerNames.push(sp.name);
        }
        if (!abandonedByPartnerIds.has(sp.id)) {
          addHate(
            sp,
            j,
            'partner_abandoned_team',
            'joining another team and leaving them behind'
          );
          if (!grudgePartnerNames.includes(sp.name)) {
            grudgePartnerNames.push(sp.name);
          }
        }
      }
    }
  }

  for (const oldTid of affectedOldTeamIds) {
    if (state.teams[oldTid]) {
      const rem = getTeamMembers(state, oldTid);
      if (rem.length <= 1) {
        dissolveTeamIfSingle(state, oldTid, phaseLabel);
      } else if (!rem.some((m) => m.id === state.teams[oldTid].leaderId)) {
        const nextLeader = getPartyLeader(state, rem);
        state.teams[oldTid].leaderId = nextLeader.id;
      }
    }
  }

  mergePartiesIntoTeam(state, targetFull, aliveJoiners, undefined, phaseLabel, joinReason);
  return { separatedPartnerNames, grudgePartnerNames };
}

/**
 * Awards an outnumbered encounter victory spotlight (and 1v3+ badge/achievement flags) when the
 * initially outnumbered side ultimately wins (via combat, driving enemies off, or letting them flee).
 */
function awardOutnumberedWinSpotlight(
  state: EngineState,
  winners: TributeState[],
  winnerInitialCount: number,
  loserInitialCount: number,
  logs: LogEntry[],
  outcomeVerbSingular: string,
  outcomeVerbPlural: string
): void {
  const livingHeroes = winners.filter((h) => h.alive);
  if (
    livingHeroes.length === 0 ||
    winnerInitialCount <= 0 ||
    winnerInitialCount >= loserInitialCount ||
    livingHeroes.length > winnerInitialCount
  ) {
    return;
  }
  if (winnerInitialCount === 1 && loserInitialCount >= 3) {
    livingHeroes[0].stats.wonOutnumbered1v3Plus = true;
    state.achievementFlags.davidVsGoliath = true;
  }
  const outnumberedBonus = Math.max(2, loserInitialCount - winnerInitialCount + 1);
  const heroNames = formatTributeNames(livingHeroes);
  const momentText =
    livingHeroes.length === 1
      ? `${heroNames} beats outnumbered odds (${winnerInitialCount} vs ${loserInitialCount}) and ${outcomeVerbSingular}!`
      : `${heroNames} beat outnumbered odds (${winnerInitialCount} vs ${loserInitialCount}) together and ${outcomeVerbPlural}!`;
  awardCombinedSponsorSpotlight(state, livingHeroes, momentText, logs, [], outnumberedBonus);
  for (const hero of livingHeroes) {
    recordCycleHighlight(state, {
      key: `outnumbered_win:${state.dayNumber}:${hero.id}:${winnerInitialCount}v${loserInitialCount}`,
      tributeId: hero.id,
      tributeName: hero.name,
      kind: 'outnumbered_win',
      summary: `defying ${winnerInitialCount}-on-${loserInitialCount} odds`,
      rewardFunds: winnerInitialCount === 1 && loserInitialCount >= 3 ? 25 : 20,
      dayNumber: state.dayNumber,
    });
  }
}

export interface ChaseSacrificeSave {
  runner: TributeState;
  hero: TributeState;
  attacker: TributeState;
}

function expandHaloVehicleInvolvedIds(
  state: EngineState,
  tributes: TributeState[]
): string[] {
  const ids = new Set<string>();
  for (const t of tributes) {
    ids.add(t.id);
    if (state.config.arenaThemeId === 'halo_ring' && isTributeFightingInHaloVehicle(state, t)) {
      const vh = getTributeHaloVehicle(state, t);
      if (vh) {
        for (const cm of getVehicleCrewTributes(state, vh.instance)) {
          ids.add(cm.id);
        }
      }
    }
  }
  if (state.config.arenaThemeId === 'mad_max') {
    for (const mid of expandMadMaxVehicleInvolvedIds(state, Array.from(ids))) {
      ids.add(mid);
    }
  }
  if (state.config.arenaThemeId === 'star_wars_tatooine') {
    for (const mid of expandStarWarsVehicleInvolvedIds(state, Array.from(ids))) {
      ids.add(mid);
    }
  }
  return Array.from(ids);
}

function isTributeFightingInAnyVehicle(state: EngineState, t: TributeState): boolean {
  if (state.config.arenaThemeId === 'halo_ring') {
    return isTributeFightingInHaloVehicle(state, t);
  }
  if (state.config.arenaThemeId === 'mad_max') {
    return getActiveCombatMadMaxVehicle(state, t) !== null;
  }
  if (state.config.arenaThemeId === 'star_wars_tatooine') {
    return getActiveCombatStarWarsVehicle(state, t) !== null;
  }
  return false;
}

function collapsePartyVehicleUnits(state: EngineState, party: TributeState[]): TributeState[] {
  if (state.config.arenaThemeId === 'halo_ring') {
    return collapsePartyHaloVehicleUnits(state, party);
  }
  if (state.config.arenaThemeId === 'mad_max') {
    return collapsePartyMadMaxVehicleUnits(state, party);
  }
  if (state.config.arenaThemeId === 'star_wars_tatooine') {
    return collapseStarWarsVehicleUnits(state, party);
  }
  return party;
}

function logActiveVehicleFootOptOuts(
  state: EngineState,
  tributes: TributeState[],
  logs: LogEntry[]
): void {
  if (state.config.arenaThemeId === 'halo_ring') {
    logHaloVehicleFootOptOuts(state, tributes, logs, () => nextId('log'));
  } else if (state.config.arenaThemeId === 'mad_max') {
    logMadMaxVehicleFootOptOuts(state, tributes, logs, () => nextId('log'));
  } else if (state.config.arenaThemeId === 'star_wars_tatooine') {
    logStarWarsVehicleFootOptOuts(state, tributes, logs, () => nextId('log'));
  }
}

function formatActiveCombatEntityName(state: EngineState, t: TributeState): string {
  if (state.config.arenaThemeId === 'halo_ring') {
    return formatHaloCombatEntityName(state, t);
  }
  if (state.config.arenaThemeId === 'mad_max') {
    return formatMadMaxCombatEntityName(state, t);
  }
  if (state.config.arenaThemeId === 'star_wars_tatooine') {
    return formatStarWarsCombatEntityName(state, t);
  }
  return t.name;
}

export function resolveCaughtRunnersBackstab(
  state: EngineState,
  chasers: TributeState[],
  caught: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  pendingSpares: PendingSpareDecision[],
  deadLosersCollector: TributeState[],
  allyPool?: TributeState[]
): ChaseSacrificeSave[] {
  const savedBySacrifice: ChaseSacrificeSave[] = [];
  const rawAliveChasers = chasers.filter((c) => c.alive);
  if (rawAliveChasers.length === 0) return savedBySacrifice;
  logActiveVehicleFootOptOuts(state, rawAliveChasers, logs);
  const aliveChasers = shuffle(collapsePartyVehicleUnits(state, rawAliveChasers));
  if (aliveChasers.length === 0) return savedBySacrifice;
  const isBloodbath = phaseLabel === 'The Bloodbath';
  const sacrificePool = allyPool ?? caught;

  for (let i = 0; i < caught.length; i++) {
    const runner = caught[i];
    if (!runner.alive) continue;
    const attacker = aliveChasers[i % aliveChasers.length];
    const attackerWeapon = WEAPONS[attacker.weaponId] || WEAPONS.fists;
    const rp = getPronouns(runner);
    const attackerInActiveVeh = isTributeFightingInAnyVehicle(state, attacker);
    const attackerLabel = attackerInActiveVeh
      ? formatActiveCombatEntityName(state, attacker)
      : attacker.name;
    const pairInvolvedIds = expandHaloVehicleInvolvedIds(state, [attacker, runner]);

    if (rollChance(0.5)) {
      // 50% lethal hit in the back (check teammate self-sacrifice first)
      const hero = trySelfSacrificeIntercept(
        state,
        attacker,
        runner,
        sacrificePool,
        logs,
        phaseLabel,
        deadLosersCollector,
        'chase'
      );
      if (hero) {
        savedBySacrifice.push({ runner, hero, attacker });
        continue;
      }
      if (attackerInActiveVeh) {
        const vehBlow = generateKillBlowMessage(attacker, runner, attackerWeapon, {
          finalEventType: state.finalEventType,
          arenaThemeId: state.config.arenaThemeId,
        });
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `Caught trying to flee, ${lowercaseClauseLead(vehBlow.message)}`,
          involvedIds: pairInvolvedIds,
        });
        killTribute(state, runner, `${vehBlow.causeOfDeath} while trying to flee`, phaseLabel, logs, attacker.id);
        deadLosersCollector.push(runner);
        continue;
      }
      const powerProfile = resolveActivePowerProfile(
        attacker,
        attackerWeapon,
        state.config.arenaThemeId
      );
      const ap = getPronouns(attacker);
      const wepArt = formatWeaponWithArticle(attacker.weaponId);
      const isRangedWeapon = powerProfile ? powerProfile.isRanged : attackerWeapon.style === 'ranged';
      const isMonsterTamer =
        (state.config.arenaThemeId === 'monster_tamer' && !isHybridMonsterTamerMode(state)) ||
        hasStandingMonsters(attacker);
      const aMonCtx = isMonsterTamer ? getTributeMonsterContext(attacker) : null;
      const lethalText = isMonsterTamer
        ? generateMonsterChaseKillMessage(attacker, runner)
        : powerProfile
        ? pickRandom([
            `Caught trying to flee, ${runner.name} is struck down from behind as ${attacker.name} ${powerProfile.flavorVerb} ${runner.name}, killing ${rp.obj} instantly!`,
            `${attacker.name} overtakes the fleeing ${runner.name} and finishes ${rp.obj} with ${ap.poss} ${powerProfile.attackNoun}!`,
            `Before ${runner.name} can escape, ${attacker.name} unleashes ${ap.poss} ${powerProfile.attackNoun} and drops ${rp.obj} dead on the spot!`,
            `${runner.name} never makes it out of reach—${attacker.name} ${powerProfile.flavorVerb} ${runner.name} for a fatal blow!`,
          ])
        : attacker.weaponId === 'fists'
        ? pickRandom([
            `Caught trying to flee, ${runner.name} is tackled from behind by ${attacker.name}, who delivers a fatal blow!`,
            `${attacker.name} overtakes the fleeing ${runner.name} and slams ${rp.obj} down from behind with lethal force!`,
            `Before ${runner.name} can get away, ${attacker.name} drags ${rp.obj} down from behind and snaps ${rp.poss} neck!`,
            `${runner.name} stumbles while fleeing, and ${attacker.name} catches up to finish ${rp.obj} from behind!`,
          ])
        : isRangedWeapon
        ? pickRandom([
            `Caught trying to flee, ${runner.name} is shot down by ${attacker.name} with ${wepArt}, killing ${rp.obj} instantly!`,
            `${attacker.name} brings down the fleeing ${runner.name} with a fatal shot from ${wepArt}!`,
            `Before ${runner.name} can escape, ${attacker.name} fires ${wepArt} and drops ${rp.obj} dead on the spot!`,
            `${runner.name} never makes it out of range—${attacker.name} strikes ${rp.obj} down with ${wepArt}!`,
          ])
        : pickRandom([
            `Caught trying to flee, ${runner.name} is struck down by ${attacker.name} with ${wepArt}, killing ${rp.obj} instantly!`,
            `${attacker.name} catches the fleeing ${runner.name} and delivers a fatal blow with ${wepArt}, dropping ${rp.obj} dead!`,
            `As ${runner.name} tries to bolt, ${attacker.name} cuts ${rp.obj} down with ${wepArt}!`,
            `${runner.name} never makes it out of reach—${attacker.name} strikes ${rp.obj} down fatally with ${wepArt}!`,
          ]);
      const causeOfDeath = isMonsterTamer
        ? `hunted down and killed by ${attacker.name}'s ${aMonCtx?.displayName ?? 'monster'} while trying to flee`
        : powerProfile
        ? `struck down by ${attacker.name}'s ${powerProfile.attackNoun} while trying to flee`
        : attacker.weaponId === 'fists'
        ? `killed by ${attacker.name} while trying to flee`
        : isRangedWeapon
        ? `shot down by ${attacker.name} with ${wepArt} while trying to flee`
        : `struck down by ${attacker.name} with ${wepArt} while trying to flee`;
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: lethalText,
        involvedIds: pairInvolvedIds,
      });
      killTribute(state, runner, causeOfDeath, phaseLabel, logs, attacker.id);
      deadLosersCollector.push(runner);
    } else {
      // 50% non-lethal wound -> downed (no begging/pleading during Bloodbath)
      const bodyPart = chooseWoundBodyPart(runner);
      const wInfo = generateWoundMessage(attacker, runner, attackerWeapon, bodyPart, state.config.arenaThemeId);
      const hitIntro = pickRandom([
        `Caught trying to flee, ${runner.name} cannot get clear of ${attackerLabel}.`,
        `${attackerLabel} overtakes the fleeing ${runner.name} before ${rp.subj} can escape.`,
        `Before ${runner.name} can get away, ${attackerLabel} catches up to ${rp.obj}.`,
      ]);
      const downedTail = isBloodbath
        ? pickRandom([
            `${runner.name} collapses wounded to the dirt, unable to run any farther.`,
            `Bleeding heavily, ${runner.name} goes down hard amid the Bloodbath chaos.`,
            `${runner.name} hits the ground injured and out of the fight.`,
          ])
        : pickRandom([
            `${runner.name} collapses wounded and pleads for ${rp.poss} life.`,
            `Bleeding and cornered, ${runner.name} begs ${attackerLabel} for mercy.`,
            `${runner.name} hits the ground injured and frantically pleads to be spared.`,
            `Unable to run any farther, ${runner.name} raises ${rp.poss} hands and pleads for ${rp.poss} life.`,
          ]);
      if (
        state.config.arenaThemeId === 'matrix_construct' &&
        tryMatrixBulletTimeDodge(state, attacker, runner, attackerWeapon, logs, () => Math.random(), () => nextId('log'))
      ) {
        continue;
      }
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${hitIntro} ${wInfo.message} ${downedTail}`,
        involvedIds: pairInvolvedIds,
      });
      let stillAlive: boolean;
      if (attackerWeapon.inflictsPoisonOnly) {
        stillAlive = inflictBlowdartPoisonInjury(
          state,
          attacker,
          runner,
          logs,
          phaseLabel,
          true
        );
      } else {
        const inj: CriticalInjury = {
          id: nextId('inj'),
          kind: 'wound',
          bodyPart,
          woundType: wInfo.woundType,
          isBlunt: wInfo.isBlunt,
          isBandaged: false,
          halfDaysUnbandaged: 0,
          daysRemaining: getWoundDuration(runner.initialStr),
          causedById: attacker.id,
        };
        stillAlive = applyCriticalInjury(
          state,
          runner,
          inj,
          logs,
          phaseLabel,
          undefined,
          true
        );
        if (stillAlive) {
          tryApplyPoisonFromWeaponWound(state, attacker, runner, logs, phaseLabel);
          trySpringfieldToxicMelee(state, attacker, runner, logs, () => Math.random(), () => nextId('log'), (v, causeDesc) => {
            applyCriticalInjury(
              state,
              v,
              {
                id: nextId('inj'),
                kind: 'poison',
                daysRemaining: 2,
                causedById: v.id === attacker.id ? runner.id : attacker.id,
                causedByName: causeDesc,
                poisonStatPenalties: ['str', 'dex'],
              },
              logs,
              phaseLabel,
              undefined,
              true
            );
          });
        }
      }
      if (runner.alive) {
        pendingSpares.push({
          loser: runner,
          winner: attacker,
          winnerTeamIdAtFight: attacker.teamId,
          winnerPartyMemberIdsAtFight:
            attacker.teamId && state.teams[attacker.teamId]
              ? [...state.teams[attacker.teamId].memberIds]
              : aliveChasers.map((c) => c.id),
          weaponId: attacker.weaponId,
        });
      } else {
        deadLosersCollector.push(runner);
      }
    }
  }
  return savedBySacrifice;
}

function maybeRecordGruesomeKillBadDeed(
  killer: TributeState,
  victim: TributeState,
  blow: { isGruesomeEvil?: boolean }
): void {
  if (blow.isGruesomeEvil) {
    recordBadDeed(killer, null, `Killed ${victim.name} in an intentionally gruesome way`);
  }
}

export function electTemporaryLeader(party: TributeState[]): TributeState {
  const candidates = party.filter((t) => t.alive);
  if (candidates.length === 0) return party[0];
  if (candidates.length === 1) return candidates[0];
  const eligible = candidates.filter((t) => t.cha >= 0);
  if (eligible.length > 0) {
    const raffle: TributeState[] = [];
    for (const c of eligible) {
      const entries = c.cha + 1;
      for (let i = 0; i < entries; i++) raffle.push(c);
    }
    return pickRandom(raffle);
  }
  const minusOne = candidates.filter((t) => t.cha === -1);
  return pickRandom(minusOne.length > 0 ? minusOne : candidates);
}

export function getPartyLeader(state: EngineState, party: TributeState[]): TributeState {
  const alive = party.filter((p) => p.alive);
  const pool = alive.length > 0 ? alive : party;
  if (pool.length === 1) return pool[0];
  const teamId = pool[0].teamId;
  if (teamId && state.teams[teamId]) {
    const l = state.tributes[state.teams[teamId].leaderId];
    if (l && l.alive && pool.some((p) => p.id === l.id)) return l;
  }
  // Check cached temporary subgroup leader
  const tempId = pool.find((p) => p.temporaryLeaderId)?.temporaryLeaderId;
  if (tempId) {
    const tl = pool.find((p) => p.id === tempId && p.alive);
    if (tl) return tl;
  }
  const elected = electTemporaryLeader(pool);
  for (const p of pool) {
    p.temporaryLeaderId = elected.id;
  }
  return elected;
}

function isLoneSeparatedTeamMember(
  state: EngineState,
  party: TributeState[]
): boolean {
  if (party.length !== 1) return false;
  const tId = party[0].teamId;
  if (!tId || !state.teams[tId]) return false;
  return getTeamMembers(state, tId).length > 1;
}

function isHuntingSubgroupOfSplitTeam(party: TributeState[]): boolean {
  return party.length > 0 && party.every((p) => Boolean(p.currentSubgroupId?.includes('_hunt_')));
}

export function getPartyTrap(state: EngineState, party: TributeState[]): TrapType | null {
  if (party.length === 0) return null;
  // Hunting subgroups of a split team leave the team's traps back at camp
  if (isHuntingSubgroupOfSplitTeam(party)) return null;
  if (!isLoneSeparatedTeamMember(state, party)) {
    const tId = party[0].teamId;
    const team = tId ? state.teams[tId] : undefined;
    if (team?.trap && !team.trapDormant) return team.trap;
  }
  return party.find((p) => p.trap !== null && !p.trapDormant)?.trap ?? null;
}

export function getPartyTrapOwner(
  state: EngineState,
  party: TributeState[]
): TributeState {
  const alive = party.filter((m) => m.alive);
  const tId = alive[0]?.teamId ?? party[0]?.teamId ?? null;
  if (tId && state.teams[tId]) {
    const ownerId = state.teams[tId].trapOwnerId;
    if (ownerId && state.tributes[ownerId]) {
      return state.tributes[ownerId];
    }
  }
  const soloOwner =
    alive.find((m) => m.trap !== null) ?? party.find((m) => m.trap !== null);
  return soloOwner ?? getPartyLeader(state, party);
}

export function clearPartyTrap(state: EngineState, party: TributeState[]): void {
  const loneSeparated = isLoneSeparatedTeamMember(state, party);
  const huntingSplit = isHuntingSubgroupOfSplitTeam(party);
  for (const p of party) {
    p.trap = null;
    p.trapDormant = false;
    if (!loneSeparated && !huntingSplit && p.teamId && state.teams[p.teamId]) {
      state.teams[p.teamId].trap = null;
      state.teams[p.teamId].trapOwnerId = null;
      state.teams[p.teamId].trapDormant = false;
    }
  }
}

function distributeFoodAndWater(
  recipients: TributeState[],
  treatedFood: number,
  untreatedFood: number,
  grooslingFood: number,
  treatedWater: number,
  untreatedWater: number
): void {
  const living = recipients.filter((r) => r.alive);
  const n = living.length;
  if (n === 0) return;

  const distributeIntegerFood = (total: number, treated: boolean, isGroosling = false) => {
    const intTotal = Math.max(0, Math.round(total));
    if (intTotal <= 0) return;
    const base = Math.floor(intTotal / n);
    const rem = intTotal % n;
    const order = shuffle(living);
    for (let i = 0; i < n; i++) {
      const amount = base + (i < rem ? 1 : 0);
      if (amount > 0) addFoodToTribute(order[i], amount, treated, isGroosling);
    }
  };

  const distributeHalfGallonWater = (total: number, treated: boolean) => {
    const halfUnits = Math.max(0, Math.round(total * 2));
    if (halfUnits <= 0) return;
    const baseUnits = Math.floor(halfUnits / n);
    const remUnits = halfUnits % n;
    const order = shuffle(living);
    for (let i = 0; i < n; i++) {
      const units = baseUnits + (i < remUnits ? 1 : 0);
      if (units > 0) addWaterToTribute(order[i], units * 0.5, treated);
    }
  };

  const clampedGroosling = Math.min(grooslingFood, untreatedFood);
  const untreatedRegular = Math.max(0, untreatedFood - clampedGroosling);

  distributeIntegerFood(treatedFood, true, false);
  distributeIntegerFood(untreatedRegular, false, false);
  distributeIntegerFood(clampedGroosling, false, true);
  distributeHalfGallonWater(treatedWater, true);
  distributeHalfGallonWater(untreatedWater, false);
}

/**
 * Synchronizes team nightlock awareness: whenever a tribute carries nightlock berries
 * while on a team, every living teammate learns that tribute's berries are poisonous nightlock
 * (remembered even if the team later splits or the berry holder dies).
 */
export function syncAllTeamsNightlockAwareness(state: EngineState): void {
  for (const team of Object.values(state.teams)) {
    const livingMembers = team.memberIds
      .map((id) => state.tributes[id])
      .filter((m): m is TributeState => Boolean(m && m.alive));
    if (livingMembers.length < 2) continue;
    const holders = livingMembers.filter((m) => m.nightlockBerries > 0);
    if (holders.length === 0) continue;
    for (const member of livingMembers) {
      for (const holder of holders) {
        if (holder.id === member.id) continue;
        if (!member.knownNightlockOwnerIds) member.knownNightlockOwnerIds = [];
        if (!member.knownNightlockOwnerIds.includes(holder.id)) {
          member.knownNightlockOwnerIds.push(holder.id);
        }
      }
    }
  }
}

export function handleLootedNightlockBerries(
  state: EngineState,
  looters: TributeState[],
  berryCount: number,
  source: 'body' | 'camp',
  logs: LogEntry[],
  phaseLabel: string,
  options?: {
    skipEatingUnrecognized?: boolean;
    knownFromTeammate?: boolean;
    teammateOwnerNames?: string[];
  }
): void {
  if (berryCount <= 0) return;
  const livingLooters = looters.filter((t) => t.alive);
  if (livingLooters.length === 0) return;

  const alreadyKnows =
    state.config.nightlockForAll ||
    Boolean(options?.knownFromTeammate) ||
    livingLooters.some((t) => t.knowsNightlock || t.nightlockBerries > 0);
  const recognized =
    alreadyKnows ||
    livingLooters.some((t) => rollChance(getPerceptionProbability(t.int)));

  const lootTheme = getArenaTheme(state.config.arenaThemeId);
  const poisonName = lootTheme.hazards.poisonBerriesName;
  const suspiciousName = lootTheme.hazards.suspiciousForageName;

  if (recognized) {
    for (const l of livingLooters) l.knowsNightlock = true;
    livingLooters[0].nightlockBerries += berryCount;
    const sourceText =
      source === 'camp' ? 'among the stolen supplies' : 'among the fallen supplies';
    const text =
      options?.knownFromTeammate &&
      options.teammateOwnerNames &&
      options.teammateOwnerNames.length > 0
        ? `Recognizing the deadly ${poisonName} ${formatNameList(options.teammateOwnerNames)} had been carrying, ${formatTributeNames(livingLooters)} ${pv(livingLooters, 'avoids', 'avoid')} eating them and ${pv(livingLooters, 'pockets', 'pocket')} them instead.`
        : `Spotting deadly ${poisonName} ${sourceText}, ${formatTributeNames(livingLooters)} ${pv(livingLooters, 'avoids', 'avoid')} eating them and ${pv(livingLooters, 'pockets', 'pocket')} them instead.`;
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text,
      involvedIds: livingLooters.map((t) => t.id),
    });
    return;
  }

  // After the final battle (or when the last 2 tributes decide not to kill each other),
  // tributes are not desperate for food knowing the Games are over and won't eat unrecognized berries.
  if (options?.skipEatingUnrecognized) {
    const leavePhrase =
      livingLooters.length > 1
        ? 'they leave them untouched'
        : `${getPronouns(livingLooters[0]).subj} ${v(livingLooters[0], 'leaves', 'leave')} them untouched`;
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(livingLooters)} ${pv(livingLooters, 'finds', 'find')} unfamiliar ${suspiciousName} among the fallen supplies, but knowing the Games are nearly over, ${leavePhrase} rather than risking eating them.`,
      involvedIds: livingLooters.map((t) => t.id),
    });
    return;
  }

  // Unrecognized: if solo, they eat them and die.
  // If a team, randomly choose ONLY ONE member to eat a berry and die;
  // the rest of the team now knows what they are and still keeps them.
  const victim = pickRandom(livingLooters);
  recordHazardEncounter(victim);

  const cause =
    source === 'camp'
      ? `died after eating stolen ${poisonName}`
      : `died after eating looted ${poisonName}`;

  if (livingLooters.length === 1) {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text:
        source === 'camp'
          ? `Assuming the ${suspiciousName} stolen from the camp are safe to eat, ${victim.name} eats the ${poisonName} and dies instantly!`
          : `Failing to recognize the ${suspiciousName} looted from the fallen, ${victim.name} eats the ${poisonName} and dies instantly!`,
      involvedIds: [victim.id],
    });
  } else {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text:
        source === 'camp'
          ? `None of ${formatTributeNames(livingLooters)} recognizes the ${suspiciousName} stolen from the camp. ${victim.name} tastes some first—it is lethal ${poisonName}, killing ${victim.name} instantly!`
          : `None of ${formatTributeNames(livingLooters)} recognizes the ${suspiciousName} looted from the fallen. ${victim.name} tastes some first—it is lethal ${poisonName}, killing ${victim.name} instantly!`,
      involvedIds: livingLooters.map((t) => t.id),
    });
  }

  killTribute(state, victim, cause, phaseLabel, logs);

  const remaining = livingLooters.filter((t) => t.alive);
  if (remaining.length > 0) {
    for (const r of remaining) r.knowsNightlock = true;
    remaining[0].nightlockBerries += berryCount;
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `Now knowing how deadly the ${poisonName} are after ${victim.name}'s death, ${formatTributeNames(remaining)} ${pv(remaining, 'keeps', 'keep')} the remaining poison.`,
      involvedIds: remaining.map((r) => r.id),
    });
  }
}

function distributeMedicalLootItem(
  survivingWinners: TributeState[],
  leader: TributeState,
  count: number,
  needsItem: (m: TributeState) => boolean,
  getCount: (m: TributeState) => number,
  addOne: (m: TributeState) => void
): void {
  if (count <= 0 || survivingWinners.length === 0) return;
  const nonLeaders = () => shuffle(survivingWinners.filter((w) => w.id !== leader.id));
  const orderedWithLeaderFirst = () => [leader, ...nonLeaders()];

  for (let i = 0; i < count; i++) {
    // 1. Prioritize any team member who currently needs the item (leader first if needy, else random needy)
    const needy = orderedWithLeaderFirst().filter(needsItem);
    if (needy.length > 0) {
      addOne(needy[0]);
      continue;
    }
    // 2. Leader first if they have 0, else random member who has 0
    if (getCount(leader) === 0) {
      addOne(leader);
      continue;
    }
    const haveZero = nonLeaders().filter((w) => getCount(w) === 0);
    if (haveZero.length > 0) {
      addOne(haveZero[0]);
      continue;
    }
    // 3. Leader first if they have 1, else random member who has 1 (up to 2)
    if (getCount(leader) === 1) {
      addOne(leader);
      continue;
    }
    const haveOne = nonLeaders().filter((w) => getCount(w) === 1);
    if (haveOne.length > 0) {
      addOne(haveOne[0]);
      continue;
    }
    // 4. Overflow: random surviving member
    addOne(pickRandom(survivingWinners));
  }
}

export function lootFullTeamCampSupplies(
  state: EngineState,
  raiders: TributeState[],
  campTeamId: string | null | undefined,
  campDefenders: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  options?: { skipEatingUnrecognizedNightlock?: boolean }
): void {
  const livingRaiders = raiders.filter((r) => r.alive);
  if (livingRaiders.length === 0) return;
  const raiderIds = new Set(livingRaiders.map((r) => r.id));

  const targetMap = new Map<string, TributeState>();
  for (const d of campDefenders) {
    if (!raiderIds.has(d.id)) targetMap.set(d.id, d);
  }
  if (campTeamId && state.teams[campTeamId]) {
    for (const m of getTeamMembers(state, campTeamId)) {
      if (!raiderIds.has(m.id)) targetMap.set(m.id, m);
    }
  }
  const campOwners = Array.from(targetMap.values());
  if (campOwners.length === 0) return;

  const leader = getPartyLeader(state, livingRaiders);
  const healingEnabled = state.config.healingCriticalInjuriesEnabled;

  const hadCampFoodOrWater = campOwners.some(
    (o) => getTotalFood(o) > 0 || getTotalWater(o) > 0
  );
  let totalBandages = 0;
  let totalMedicinalHerbs = 0;
  let totalOintment = 0;
  let totalAntibiotics = 0;
  let totalPills = 0;
  let totalBerries = 0;
  let totalWaterFilters = 0;
  const knownBerryOwnerNames: string[] = [];

  for (const o of campOwners) {
    totalBandages += o.bandages;
    totalMedicinalHerbs += o.medicinalHerbs;
    totalOintment += o.ointment ?? 0;
    totalAntibiotics += o.antibiotics ?? 0;
    totalPills += o.antipsychotics;
    if (
      o.nightlockBerries > 0 &&
      livingRaiders.some((r) => r.knownNightlockOwnerIds?.includes(o.id))
    ) {
      knownBerryOwnerNames.push(o.name);
    }
    totalBerries += o.nightlockBerries;
    if (o.hasWaterFilter) {
      totalWaterFilters += 1;
      o.hasWaterFilter = false;
    }

    o.bandages = 0;
    o.medicinalHerbs = 0;
    o.ointment = 0;
    o.antibiotics = 0;
    o.antipsychotics = 0;
    o.nightlockBerries = 0;
  }

  const lootedNonFoodWater =
    totalBandages +
      totalMedicinalHerbs +
      totalOintment +
      totalAntibiotics +
      totalPills +
      totalBerries +
      totalWaterFilters >
    0;
  if (!hadCampFoodOrWater && !lootedNonFoodWater) return;

  if (totalBerries > 0) {
    handleLootedNightlockBerries(
      state,
      livingRaiders,
      totalBerries,
      'camp',
      logs,
      phaseLabel,
      {
        skipEatingUnrecognized: options?.skipEatingUnrecognizedNightlock,
        knownFromTeammate: knownBerryOwnerNames.length > 0,
        teammateOwnerNames: knownBerryOwnerNames.length > 0 ? knownBerryOwnerNames : undefined,
      }
    );
  }

  const survivingRaiders = livingRaiders.filter((r) => r.alive);
  if (survivingRaiders.length === 0) return;

  for (let i = 0; i < totalWaterFilters; i++) {
    const recipient = survivingRaiders.find((r) => !r.hasWaterFilter);
    if (recipient) {
      recipient.hasWaterFilter = true;
    }
  }

  const foodWaterRes = stealFoodAndWaterFromCamp(survivingRaiders, campOwners);
  if (
    foodWaterRes.stolenFood === 0 &&
    foodWaterRes.stolenWater === 0 &&
    !lootedNonFoodWater
  ) {
    return;
  }
  distributeMedicalLootItem(
    survivingRaiders,
    leader,
    totalBandages,
    (m) => m.criticalInjuries.some((c) => c.kind === 'wound' && !c.isBandaged),
    (m) => m.bandages,
    (m) => {
      m.bandages += 1;
    }
  );
  if (healingEnabled) {
    distributeMedicalLootItem(
      survivingRaiders,
      leader,
      totalOintment,
      (m) => m.criticalInjuries.some((c) => c.kind === 'poison'),
      (m) => m.ointment,
      (m) => {
        m.ointment += 1;
      }
    );
    distributeMedicalLootItem(
      survivingRaiders,
      leader,
      totalAntibiotics,
      (m) => m.criticalInjuries.some(isAntibioticTreatableInjury),
      (m) => m.antibiotics,
      (m) => {
        m.antibiotics += 1;
      }
    );
    distributeMedicalLootItem(
      survivingRaiders,
      leader,
      totalPills,
      (m) => m.criticalInjuries.some((c) => c.kind === 'insanity'),
      (m) => m.antipsychotics,
      (m) => {
        m.antipsychotics += 1;
      }
    );
  }
  if (
    totalMedicinalHerbs > 0 &&
    survivingRaiders.some(
      (w) => w.medicinalHerbs > 0 || rollChance(getPerceptionProbability(w.int))
    )
  ) {
    distributeMedicalLootItem(
      survivingRaiders,
      leader,
      totalMedicinalHerbs,
      (m) => m.criticalInjuries.some((c) => c.kind === 'wound' && !c.isBandaged),
      (m) => m.medicinalHerbs,
      (m) => {
        m.medicinalHerbs += 1;
      }
    );
  }

  const rNames = formatTributeNames(survivingRaiders);
  const rSubj =
    survivingRaiders.length === 1 ? getPronouns(survivingRaiders[0]).subj : 'they';
  const lootText = foodWaterRes.tookAllFoodAndWater
    ? `${rNames} ${pv(survivingRaiders, 'ransacks', 'ransack')} the enemy camp and ${pv(survivingRaiders, 'takes', 'take')} the team's entire stash of food, water, and medical supplies.`
    : `${rNames} ${pv(survivingRaiders, 'ransacks', 'ransack')} the enemy camp and ${pv(survivingRaiders, 'takes', 'take')} as much food and water as ${rSubj} can carry along with any medical supplies.`;
  logs.push({
    id: nextId('log'),
    category: 'supply',
    text: lootText,
    involvedIds: survivingRaiders.map((r) => r.id),
  });
  tryTreatAllCriticalInjuriesImmediate(state, survivingRaiders, logs, phaseLabel);
}

export function lootDefeatedLosers(
  state: EngineState,
  winners: TributeState[],
  losers: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  options?: {
    skipEatingUnrecognizedNightlock?: boolean;
    fromTeammates?: boolean;
    lootMode?: 'full' | 'camp_full_team' | 'hunting_party_weapons_only';
    campTeamId?: string | null;
  }
): void {
  const loserLocs = new Set(losers.map((l) => l.location));
  const livingWinners = winners.filter(
    (w) =>
      w.alive &&
      !w.teleportedAwayThisAction &&
      (loserLocs.size === 0 || loserLocs.has(w.location))
  );
  const disarmedWeapons = state.pendingDisarmedWeapons?.length
    ? [...state.pendingDisarmedWeapons]
    : [];
  if (livingWinners.length === 0 || (losers.length === 0 && disarmedWeapons.length === 0)) {
    state.pendingDisarmedWeapons = [];
    return;
  }
  state.pendingDisarmedWeapons = [];

  // Record all living looters as witnesses of each looted fallen tribute's death so they aren't shocked on the Fallen page
  if (losers.length > 0 && state.deathsThisCycle.length > 0) {
    const loserIds = new Set(losers.map((l) => l.id));
    for (const rec of state.deathsThisCycle) {
      if (!loserIds.has(rec.tributeId)) continue;
      const wSet = new Set(rec.witnessIds ?? []);
      for (const lw of livingWinners) wSet.add(lw.id);
      rec.witnessIds = Array.from(wSet);
    }
  }

  // When only 1 tribute remains alive in the entire arena, the Games are over—
  // the lone victor won't bother looting downed enemies or allies.
  const allLiving = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive);
  if (allLiving.length <= 1) return;

  const isPostFinalBattle =
    state.finalEventOccurred || phaseLabel === 'The Final Battle';
  const isFinalTwoNonLethalOrTrickPair = (() => {
    if (allLiving.length !== 2) return false;
    const [tA, tB] = allLiving;
    if (getFinalTwoBadBloodReasons(state, tA, tB).length > 0) return false;
    const sameTeam = tA.teamId !== null && tA.teamId === tB.teamId;
    const inRomance = tA.loverId === tB.id && tB.loverId === tA.id;
    const effA = getEffectiveMorality(tA);
    const effB = getEffectiveMorality(tB);
    if (inRomance && !(effA === 'evil' && effB === 'evil')) return true;
    if (sameTeam) {
      if (effA === 'good' && effB === 'good') return true;
      if (
        (effA === 'evil' && effB !== 'evil') ||
        (effB === 'evil' && effA !== 'evil')
      ) {
        return true;
      }
    }
    return false;
  })();

  const skipEatingUnrecognized =
    Boolean(options?.skipEatingUnrecognizedNightlock) ||
    isPostFinalBattle ||
    isFinalTwoNonLethalOrTrickPair;

  // Deduplicate dead losers by ID (never loot tributes who survived via a death-save like Beskar Deflection or Force Precognition!)
  let uniqueLosers: TributeState[] = [];
  const seenLoserIds = new Set<string>();
  for (const l of losers) {
    if (l.alive) continue;
    if (!seenLoserIds.has(l.id)) {
      seenLoserIds.add(l.id);
      uniqueLosers.push(l);
    }
  }

  // Hunting-party weapons-only mode: if a dead enemy hunting-party member has surviving
  // teammates back at camp/elsewhere, enemies only loot their weapons & armor while their
  // camp supplies (food, water, medical, nightlock) remain with their surviving allies!
  const isHuntingWeaponsOnlyFor = (l: TributeState): TributeState[] | null => {
    if (options?.lootMode !== 'hunting_party_weapons_only') return null;
    const wasTeammateOfLooter =
      Boolean(options?.fromTeammates) ||
      (l.teamId !== null && livingWinners.some((w) => w.teamId === l.teamId)) ||
      Boolean(
        l.teammateIdsAtDeath &&
          livingWinners.some((w) => l.teammateIdsAtDeath!.includes(w.id))
      );
    if (wasTeammateOfLooter) return null;
    const survivingAllies = (l.teammateIdsAtDeath ?? [])
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive));
    return survivingAllies.length > 0 ? survivingAllies : null;
  };

  // Return camp-stored supplies from dead hunting-party members to their surviving teammates
  for (const l of uniqueLosers) {
    const survivingAllies = isHuntingWeaponsOnlyFor(l);
    if (!survivingAllies) continue;
    distributeFoodAndWater(
      survivingAllies,
      l.treatedFood,
      l.untreatedFood,
      l.untreatedGrooslingFood,
      l.treatedWater,
      l.untreatedWater
    );
    const allyLeader = getPartyLeader(state, survivingAllies);
    distributeMedicalLootItem(
      survivingAllies,
      allyLeader,
      l.bandages,
      (m) => m.criticalInjuries.some((c) => c.kind === 'wound' && !c.isBandaged),
      (m) => m.bandages,
      (m) => {
        m.bandages += 1;
      }
    );
    distributeMedicalLootItem(
      survivingAllies,
      allyLeader,
      l.medicinalHerbs,
      (m) => m.criticalInjuries.some((c) => c.kind === 'wound' && !c.isBandaged),
      (m) => m.medicinalHerbs,
      (m) => {
        m.medicinalHerbs += 1;
      }
    );
    distributeMedicalLootItem(
      survivingAllies,
      allyLeader,
      l.ointment ?? 0,
      (m) => m.criticalInjuries.some((c) => c.kind === 'poison'),
      (m) => m.ointment,
      (m) => {
        m.ointment += 1;
      }
    );
    distributeMedicalLootItem(
      survivingAllies,
      allyLeader,
      l.antibiotics ?? 0,
      (m) => m.criticalInjuries.some(isAntibioticTreatableInjury),
      (m) => m.antibiotics,
      (m) => {
        m.antibiotics += 1;
      }
    );
    distributeMedicalLootItem(
      survivingAllies,
      allyLeader,
      l.antipsychotics,
      (m) => m.criticalInjuries.some((c) => c.kind === 'insanity'),
      (m) => m.antipsychotics,
      (m) => {
        m.antipsychotics += 1;
      }
    );
    if (l.hasWaterFilter) {
      const target = survivingAllies.find((m) => !m.hasWaterFilter) ?? survivingAllies[0];
      target.hasWaterFilter = true;
      l.hasWaterFilter = false;
    }
    if (l.nightlockBerries > 0) {
      allyLeader.nightlockBerries += l.nightlockBerries;
      if (l.knowsNightlock) allyLeader.knowsNightlock = true;
      l.nightlockBerries = 0;
    }
    l.treatedFood = 0;
    l.untreatedFood = 0;
    l.untreatedGrooslingFood = 0;
    l.treatedWater = 0;
    l.untreatedWater = 0;
    l.bandages = 0;
    l.medicinalHerbs = 0;
    l.ointment = 0;
    l.antibiotics = 0;
    l.antipsychotics = 0;
  }

  // Bodies destroyed or unreachable (e.g. cliff, ravine, acidic fog, flames, barrier dome, quicksand, mutts/fish) cannot be looted
  uniqueLosers = uniqueLosers.filter((l) => !l.bodyInaccessible);
  if (uniqueLosers.length === 0 && disarmedWeapons.length === 0) return;

  // Check nightlock berries first so if a solo looter dies (or 1 team member dies),
  // dead tributes don't claim the remaining looted weapons/supplies.
  let teammateNightlock = 0;
  const teammateBerryOwners: string[] = [];
  let enemyNightlock = 0;
  for (const l of uniqueLosers) {
    if (l.nightlockBerries <= 0) continue;
    const wasTeammateOfLooter =
      Boolean(options?.fromTeammates) ||
      (l.teamId !== null && livingWinners.some((w) => w.teamId === l.teamId)) ||
      Boolean(
        l.teammateIdsAtDeath &&
          livingWinners.some((w) => l.teammateIdsAtDeath!.includes(w.id))
      ) ||
      livingWinners.some((w) => w.knownNightlockOwnerIds?.includes(l.id));
    if (wasTeammateOfLooter) {
      teammateNightlock += l.nightlockBerries;
      teammateBerryOwners.push(l.name);
    } else {
      enemyNightlock += l.nightlockBerries;
    }
    l.nightlockBerries = 0;
  }
  if (teammateNightlock > 0) {
    handleLootedNightlockBerries(
      state,
      livingWinners,
      teammateNightlock,
      'body',
      logs,
      phaseLabel,
      {
        skipEatingUnrecognized,
        knownFromTeammate: true,
        teammateOwnerNames: teammateBerryOwners,
      }
    );
  }
  if (enemyNightlock > 0) {
    handleLootedNightlockBerries(
      state,
      livingWinners,
      enemyNightlock,
      'body',
      logs,
      phaseLabel,
      { skipEatingUnrecognized }
    );
  }

  const survivingWinners = livingWinners.filter((w) => w.alive);
  if (survivingWinners.length === 0) return;

  const leader = getPartyLeader(state, survivingWinners);
  const rest = shuffle(survivingWinners.filter((w) => w.id !== leader.id));
  const orderedWinners = [leader, ...rest];
  const healingEnabled = state.config.healingCriticalInjuriesEnabled;

  // Monster-Tamer Wilderness (or Hybrid Cross-Biome Monster Tamer): Recover monsters & capture orbs from dead enemies AND dead allies
  // (guarded by biomeState.monstersLooted so enemies already looted in killTribute are never double-looted).
  if (state.config.arenaThemeId === 'monster_tamer' || isHybridMonsterTamerMode(state)) {
    for (const l of uniqueLosers) {
      if (l.alive || l.biomeState?.monstersLooted) continue;
      const deadMonsters = l.biomeState?.monsterParty ?? [];
      const deadOrbs = l.biomeState?.captureOrbs;
      if (deadMonsters.length === 0 && getTotalOrbs(deadOrbs) <= 0) continue;

      const isFallenAlly =
        Boolean(options?.fromTeammates) ||
        Boolean(
          l.teammateIdsAtDeath &&
            survivingWinners.some((w) => l.teammateIdsAtDeath!.includes(w.id))
        );
      // Prefer a living teammate/winner with open squad slots (< 6), otherwise leader
      const primaryLooter =
        orderedWinners.find((w) => (w.biomeState?.monsterParty?.length ?? 0) < 6) ??
        orderedWinners[0];
      if (!primaryLooter) continue;
      lootMonstersFromDefeated(
        primaryLooter,
        deadMonsters,
        deadOrbs,
        l.name,
        logs,
        () => nextId('log'),
        phaseLabel,
        l,
        state,
        isFallenAlly
      );
    }
  }

  const weaponPool: string[] = [];
  const poisonedWeaponCounts = new Map<string, number>();
  const armorPool: string[] = [];
  let totalTreatedFood = 0;
  let totalUntreatedFood = 0;
  let totalGroosling = 0;
  let totalTreatedWater = 0;
  let totalUntreatedWater = 0;
  let totalBandages = 0;
  let totalMedicinalHerbs = 0;
  let totalOintment = 0;
  let totalAntibiotics = 0;
  let totalPills = 0;
  let totalWaterFilters = 0;

  const disarmedWeaponIds = new Set<string>();
  const reclaimedWinnerIds = new Set<string>();
  for (const dw of disarmedWeapons) {
    if (dw.weaponId === 'fists') continue;
    const ownerWinner = orderedWinners.find(
      (w) => w.id === dw.ownerId && w.alive && w.weaponId === 'fists' && !reclaimedWinnerIds.has(w.id)
    );
    if (ownerWinner) {
      ownerWinner.weaponId = dw.weaponId;
      ownerWinner.weaponPoisoned = Boolean(dw.poisoned);
      reclaimedWinnerIds.add(ownerWinner.id);
      updateTributePeaks(state, ownerWinner);
      const wp = getPronouns(ownerWinner);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${ownerWinner.name} retrieves ${wp.poss} dropped ${ownerWinner.weaponPoisoned ? 'poison-coated ' : ''}${WEAPONS[ownerWinner.weaponId].name.toLowerCase()} from the ground.`,
        involvedIds: [ownerWinner.id],
      });
      continue;
    }
    weaponPool.push(dw.weaponId);
    disarmedWeaponIds.add(dw.weaponId);
    if (dw.poisoned) {
      poisonedWeaponCounts.set(
        dw.weaponId,
        (poisonedWeaponCounts.get(dw.weaponId) ?? 0) + 1
      );
    }
  }

  // Loot everything EXCEPT traps (l.trap is intentionally never looted)
  const winnersInZion =
    state.config.arenaThemeId === 'matrix_construct' &&
    orderedWinners.some((w) => Boolean(w.biomeState?.matrixInZion));
  for (const l of uniqueLosers) {
    if (l.weaponId !== 'fists') {
      const wepAllowed =
        state.config.arenaThemeId !== 'matrix_construct' ||
        (winnersInZion ? isMatrixZionWeaponId(l.weaponId) : !isMatrixZionWeaponId(l.weaponId));
      if (wepAllowed) {
        weaponPool.push(l.weaponId);
        if (l.weaponPoisoned) {
          poisonedWeaponCounts.set(
            l.weaponId,
            (poisonedWeaponCounts.get(l.weaponId) ?? 0) + 1
          );
        }
      }
    }
    if (l.armorId !== 'none') {
      const armAllowed =
        state.config.arenaThemeId !== 'matrix_construct' ||
        (winnersInZion ? isMatrixZionArmorId(l.armorId) : !isMatrixZionArmorId(l.armorId));
      if (armAllowed) armorPool.push(l.armorId);
    }
    if (l.hasWaterFilter) {
      totalWaterFilters += 1;
      l.hasWaterFilter = false;
    }
    totalTreatedFood += l.treatedFood;
    totalUntreatedFood += l.untreatedFood;
    totalGroosling += l.untreatedGrooslingFood;
    totalTreatedWater += l.treatedWater;
    totalUntreatedWater += l.untreatedWater;
    totalBandages += l.bandages;
    totalMedicinalHerbs += l.medicinalHerbs;
    totalOintment += l.ointment ?? 0;
    totalAntibiotics += l.antibiotics ?? 0;
    totalPills += l.antipsychotics;

    l.weaponId = 'fists';
    l.weaponPoisoned = false;
    l.armorId = 'none';
    l.treatedFood = 0;
    l.untreatedFood = 0;
    l.untreatedGrooslingFood = 0;
    l.treatedWater = 0;
    l.untreatedWater = 0;
    l.bandages = 0;
    l.medicinalHerbs = 0;
    l.ointment = 0;
    l.antibiotics = 0;
    l.antipsychotics = 0;
  }

  let curWeapons = weaponPool;
  let curArmors = armorPool;

  for (const w of orderedWinners) {
    const wChoice = chooseBestWeaponFromPool(w, curWeapons, true);
    if (wChoice.chosenId !== w.weaponId) {
      const oldWepId = w.weaponId;
      const oldWepPoisoned = w.weaponPoisoned;
      w.weaponId = wChoice.chosenId;
      const availPoisoned = poisonedWeaponCounts.get(w.weaponId) ?? 0;
      if (availPoisoned > 0) {
        w.weaponPoisoned = true;
        poisonedWeaponCounts.set(w.weaponId, availPoisoned - 1);
      } else {
        w.weaponPoisoned = false;
      }
      if (oldWepId !== 'fists' && oldWepPoisoned) {
        poisonedWeaponCounts.set(
          oldWepId,
          (poisonedWeaponCounts.get(oldWepId) ?? 0) + 1
        );
      }
      curWeapons = wChoice.remainingPool;
      updateTributePeaks(state, w);
      const lootSource =
        uniqueLosers.length === 0 || disarmedWeaponIds.has(w.weaponId)
          ? 'from the battlefield'
          : 'from the fallen';
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${w.name} claims ${w.weaponPoisoned ? 'a poison-coated ' + WEAPONS[w.weaponId].name.toLowerCase() : formatWeaponWithArticle(w.weaponId)} ${lootSource}.`,
        involvedIds: [w.id],
      });
    }
    const aChoice = chooseBestArmorFromPool(w, curArmors);
    if (aChoice.chosenId !== w.armorId) {
      w.armorId = aChoice.chosenId;
      curArmors = aChoice.remainingPool;
      updateTributePeaks(state, w);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${w.name} equips ${ARMORS[w.armorId].name.toLowerCase()} from the fallen.`,
        involvedIds: [w.id],
      });
    }
  }

  let claimedWaterFilter = false;
  for (let i = 0; i < totalWaterFilters; i++) {
    const recipient = orderedWinners.find((w) => !w.hasWaterFilter);
    if (recipient) {
      recipient.hasWaterFilter = true;
      claimedWaterFilter = true;
      purifyPartyWaterIfFiltered(survivingWinners);
    }
  }

  // Team medical supply looting priority:
  // (1) member who needs it, (2) leader then random member with 0, (3) leader then random member with 1
  distributeMedicalLootItem(
    survivingWinners,
    leader,
    totalBandages,
    (m) => m.criticalInjuries.some((c) => c.kind === 'wound' && !c.isBandaged),
    (m) => m.bandages,
    (m) => {
      m.bandages += 1;
    }
  );
  if (healingEnabled) {
    distributeMedicalLootItem(
      survivingWinners,
      leader,
      totalOintment,
      (m) => m.criticalInjuries.some((c) => c.kind === 'poison'),
      (m) => m.ointment,
      (m) => {
        m.ointment += 1;
      }
    );
    distributeMedicalLootItem(
      survivingWinners,
      leader,
      totalAntibiotics,
      (m) => m.criticalInjuries.some(isAntibioticTreatableInjury),
      (m) => m.antibiotics,
      (m) => {
        m.antibiotics += 1;
      }
    );
    distributeMedicalLootItem(
      survivingWinners,
      leader,
      totalPills,
      (m) => m.criticalInjuries.some((c) => c.kind === 'insanity'),
      (m) => m.antipsychotics,
      (m) => {
        m.antipsychotics += 1;
      }
    );
  }

  // Medicinal herbs are only looted if at least one looter recognizes them
  let lootedHerbs = false;
  if (totalMedicinalHerbs > 0) {
    const herbsRecognized = survivingWinners.some(
      (w) => w.medicinalHerbs > 0 || rollChance(getPerceptionProbability(w.int))
    );
    if (herbsRecognized) {
      lootedHerbs = true;
      for (const l of uniqueLosers) l.medicinalHerbs = 0;
      distributeMedicalLootItem(
        survivingWinners,
        leader,
        totalMedicinalHerbs,
        (m) => m.criticalInjuries.some((c) => c.kind === 'wound' && !c.isBandaged),
        (m) => m.medicinalHerbs,
        (m) => {
          m.medicinalHerbs += 1;
        }
      );
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${formatTributeNames(survivingWinners)} ${pv(survivingWinners, 'recognizes', 'recognize')} healing medicinal herbs on the fallen and ${pv(survivingWinners, 'takes', 'take')} them.`,
        involvedIds: survivingWinners.map((w) => w.id),
      });
    }
  }

  const totalFood = totalTreatedFood + totalUntreatedFood;
  const totalWater = totalTreatedWater + totalUntreatedWater;
  if (totalFood > 0 || totalWater > 0) {
    distributeFoodAndWater(
      survivingWinners,
      totalTreatedFood,
      totalUntreatedFood,
      totalGroosling,
      totalTreatedWater,
      totalUntreatedWater
    );
    purifyPartyWaterIfFiltered(survivingWinners);
  }

  const lootedSummary: string[] = [];
  if (totalFood > 0) lootedSummary.push('food');
  if (totalWater > 0) lootedSummary.push('water');
  if (claimedWaterFilter) lootedSummary.push('a water filter');
  if (totalBandages > 0) lootedSummary.push('bandages');
  if (healingEnabled && totalOintment > 0) lootedSummary.push('ointment');
  if (healingEnabled && totalAntibiotics > 0) lootedSummary.push('antibiotics');
  if (healingEnabled && totalPills > 0) lootedSummary.push('antipsychotics');
  if (lootedSummary.length > 0 && !lootedHerbs) {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(survivingWinners)} ${pv(survivingWinners, 'loots', 'loot')} ${formatNameList(lootedSummary)} from the fallen.`,
      involvedIds: survivingWinners.map((w) => w.id),
    });
  } else if (lootedSummary.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(survivingWinners)} also ${pv(survivingWinners, 'loots', 'loot')} ${formatNameList(lootedSummary)} from the fallen.`,
      involvedIds: survivingWinners.map((w) => w.id),
    });
  }

  // Star Trek: Salvage Starfleet tactical gear (Cloaking Device, Tricorder, Hypospray, Forcefield, Remodulator, Transporter Beacon) from dead enemies & allies
  if (state.config.arenaThemeId === 'star_trek_enterprise') {
    lootStarTrekGearFromFallen(survivingWinners, uniqueLosers, logs, () => nextId('log'));
  }

  // Immediately use newly looted bandages, ointment, antibiotics, or antipsychotics if needed
  tryTreatAllCriticalInjuriesImmediate(state, survivingWinners, logs, phaseLabel);
}

const LOOT_ITEM_ORDER = [
  'food',
  'water',
  'a water filter',
  'bandages',
  'ointment',
  'antibiotics',
  'antipsychotics',
];

function parseLootItemList(raw: string): string[] {
  return raw
    .replace(/,\s+and\s+/g, ', ')
    .replace(/\s+and\s+/g, ', ')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Combines duplicate or repeated "<Looters> (also) loot(s) <items> from the fallen."
 * lines for the same looter(s) within a phase log (e.g., Bloodbath or Feast) into a single summary line.
 */
export function consolidateFallenLootLogs(logs: LogEntry[]): void {
  const lootRegex = /^(.+?)\s+(also\s+)?(loots|loot)\s+(.+?)\s+from the fallen\.$/;
  const herbsRegex = /^(.+?)\s+(recognizes|recognize)\s+healing medicinal herbs on the fallen and\s+(takes|take)\s+them\.$/;

  const getActorKey = (entry: LogEntry, parsedActors: string[]): string => {
    const ids = entry.involvedIds ?? [];
    if (ids.length > 0) {
      return `id:${Array.from(new Set(ids)).sort().join('|')}`;
    }
    return `name:${Array.from(new Set(parsedActors)).sort().join('|')}`;
  };

  const hasDisruptiveEventBetween = (
    startIdx: number,
    endIdx: number,
    actorIds: Set<string>,
    actorNames: string[]
  ): boolean => {
    for (let k = startIdx + 1; k < endIdx; k++) {
      const mid = logs[k];
      if (!mid) continue;
      if (
        mid.category !== 'combat' &&
        mid.category !== 'betrayal' &&
        mid.category !== 'social' &&
        mid.category !== 'medical' &&
        mid.category !== 'hazard' &&
        mid.category !== 'arena' &&
        mid.category !== 'wildlife'
      ) {
        continue;
      }
      const isBetrayalOrDeath =
        mid.category === 'betrayal' ||
        /\b(betrays|betrayal|murders|kills|slays|executes|eliminates|breaks up|kicks out|abandons|exiles|mutiny|turns on|plot to turn on|dies|succumbs|perishes|bleeds out|falls dead)\b/i.test(
          mid.text
        );
      if (!isBetrayalOrDeath) continue;
      const midIds = mid.involvedIds ?? [];
      if (actorIds.size > 0 && midIds.some((id) => actorIds.has(id))) {
        return true;
      }
      if (actorNames.some((nm) => mid.text.includes(nm))) {
        return true;
      }
    }
    return false;
  };

  interface LootGroup {
    actorKey: string;
    indices: number[];
    actorNames: string[];
    hasAlso: boolean;
    items: string[];
    involvedIds: Set<string>;
  }
  const groups: LootGroup[] = [];
  const lastHerbsIdxByKey = new Map<string, { idx: number; ids: Set<string>; names: string[] }>();
  const indicesToRemove = new Set<number>();

  for (let i = 0; i < logs.length; i++) {
    const entry = logs[i];
    if (entry.category !== 'supply') continue;

    // Deduplicate repeated medicinal-herb recognition lines for the exact same actor set
    const herbsMatch = herbsRegex.exec(entry.text);
    if (herbsMatch) {
      const parsedActors = parseLootItemList(herbsMatch[1]);
      const key = getActorKey(entry, parsedActors);
      const prev = lastHerbsIdxByKey.get(key);
      if (
        prev &&
        !hasDisruptiveEventBetween(prev.idx, i, prev.ids, prev.names)
      ) {
        indicesToRemove.add(i);
      } else {
        lastHerbsIdxByKey.set(key, {
          idx: i,
          ids: new Set(entry.involvedIds ?? []),
          names: parsedActors,
        });
      }
      continue;
    }

    const match = lootRegex.exec(entry.text);
    if (!match) continue;
    const parsedActors = parseLootItemList(match[1]);
    const hasAlso = Boolean(match[2]);
    const parsedItems = parseLootItemList(match[4]);
    const entryIds = entry.involvedIds ?? [];
    const actorKey = getActorKey(entry, parsedActors);

    // Only merge into the most recent group with the EXACT same looter set
    // and no intervening death/betrayal involving any of those looters
    let matchedGroup: LootGroup | null = null;
    for (let gIdx = groups.length - 1; gIdx >= 0; gIdx--) {
      const g = groups[gIdx];
      if (g.actorKey !== actorKey) continue;
      const lastIdx = g.indices[g.indices.length - 1];
      if (!hasDisruptiveEventBetween(lastIdx, i, g.involvedIds, g.actorNames)) {
        matchedGroup = g;
      }
      break;
    }

    if (!matchedGroup) {
      groups.push({
        actorKey,
        indices: [i],
        actorNames: [...parsedActors],
        hasAlso,
        items: [...parsedItems],
        involvedIds: new Set(entryIds),
      });
    } else {
      matchedGroup.indices.push(i);
      if (hasAlso) matchedGroup.hasAlso = true;
      for (const it of parsedItems) {
        if (!matchedGroup.items.includes(it)) matchedGroup.items.push(it);
      }
    }
  }

  for (const group of groups) {
    if (group.indices.length < 2) continue;
    group.indices.sort((a, b) => a - b);
    const keepIndex = group.indices[group.indices.length - 1];
    for (const idx of group.indices) {
      if (idx !== keepIndex) indicesToRemove.add(idx);
    }
    const orderedItems = [...group.items].sort((a, b) => {
      const ia = LOOT_ITEM_ORDER.indexOf(a);
      const ib = LOOT_ITEM_ORDER.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    const verb = group.actorNames.length === 1 ? 'loots' : 'loot';
    logs[keepIndex] = {
      ...logs[keepIndex],
      text: `${formatNameList(group.actorNames)} ${group.hasAlso ? 'also ' : ''}${verb} ${formatNameList(orderedItems)} from the fallen.`,
      involvedIds: Array.from(group.involvedIds),
    };
  }

  if (indicesToRemove.size > 0) {
    for (let i = logs.length - 1; i >= 0; i--) {
      if (indicesToRemove.has(i)) {
        logs.splice(i, 1);
      }
    }
  }
}

function treatUnbandagedWoundsForSurvivors(
  state: EngineState,
  participants: TributeState[],
  logs: LogEntry[],
  phaseLabel?: string
): void {
  tryTreatAllCriticalInjuriesImmediate(state, participants, logs, phaseLabel);
}

function pickWeightedExecutioner(candidates: TributeState[]): TributeState {
  const weights = candidates.map((c) => {
    const m = getEffectiveMorality(c);
    return m === 'evil' ? 4 : m === 'neutral' ? 2 : 1;
  });
  const total = weights.reduce((s, w) => s + w, 0);
  let r = Math.random() * total;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

export function resolvePendingSpares(
  state: EngineState,
  pendingSpares: PendingSpareDecision[],
  survivingWinningPartyIds: Set<string> | null, // null means check individual/team holding field
  logs: LogEntry[],
  phaseLabel: string,
  escapeLocations?: LocationId[],
  options?: {
    skipEatingUnrecognizedNightlock?: boolean;
    fromTeammates?: boolean;
    unreturnedRunnerIds?: Set<string>;
    lootMode?: 'full' | 'camp_full_team' | 'hunting_party_weapons_only';
    campTeamId?: string | null;
    disableSpares?: boolean;
  }
): void {
  const isCornucopiaEvent =
    Boolean(escapeLocations && escapeLocations.length > 0) ||
    phaseLabel === 'The Bloodbath' ||
    /Feast|Restock/i.test(phaseLabel);
  const executedForLooting: { decider: TributeState; loser: TributeState }[] = [];
  for (const item of pendingSpares) {
    const loser = item.loser;
    if (!loser.alive || item.alreadyResolved) continue;
    if (areCombatantsAllied(item.winner, loser, state) && loser.isBlackLanternMinion) {
      continue;
    }

    let winnerHoldsField = false;
    let decider: TributeState | null = null;
    let winnerTeamSize = 1;

    let winningSurvivors: TributeState[] = [];
    if (survivingWinningPartyIds !== null) {
      const allFieldHolders = Array.from(survivingWinningPartyIds)
        .map((id) => state.tributes[id])
        .filter((t): t is TributeState => Boolean(t && t.alive));

      const loserIncap = isCriticallyIncapacitated(state, loser);

      // If the downed tribute is now on the SAME team as the tributes holding the field
      // (e.g., after a Bloodbath truce merge or Black Lantern minion binding), their allies never finish them off!
      if (allFieldHolders.some((w) => areCombatantsAllied(w, loser, state))) {
        if (!loser.isBlackLanternMinion) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: loserIncap
              ? `${loser.name} remains critically incapacitated as ${getPronouns(loser).poss} allies secure the field.`
              : `${loser.name} survives wounded as ${getPronouns(loser).poss} allies secure the field.`,
            involvedIds: [loser.id],
          });
        }
        continue;
      }

      const downerStillPresent =
        item.winner.alive && survivingWinningPartyIds.has(item.winner.id);
      const downerPartyStillPresent = allFieldHolders.filter(
        (t) =>
          (item.winnerTeamIdAtFight !== null && t.teamId === item.winnerTeamIdAtFight) ||
          Boolean(item.winnerPartyMemberIdsAtFight?.includes(t.id))
      );

      if (downerStillPresent) {
        winnerHoldsField = true;
        winningSurvivors = allFieldHolders;
        decider = getPartyLeader(state, allFieldHolders);
        winnerTeamSize =
          decider.teamId && state.teams[decider.teamId]
            ? getTeamMembers(state, decider.teamId).length
            : allFieldHolders.length;
      } else if (downerPartyStillPresent.length > 0) {
        if (!isCornucopiaEvent && !loserIncap && rollChance(0.25)) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `${loser.name} manages to slip away wounded in the confusion after ${item.winner.name} ${item.winner.alive ? 'fled' : 'fell'}.`,
            involvedIds: [loser.id],
          });
          continue;
        }
        const fieldHoldersHere = (isCornucopiaEvent ? allFieldHolders : downerPartyStillPresent).filter(
          (w) => w.location === loser.location
        );
        if (fieldHoldersHere.length === 0) {
          continue;
        }
        winnerHoldsField = true;
        winningSurvivors = fieldHoldersHere;
        decider = getPartyLeader(state, winningSurvivors);
        winnerTeamSize =
          decider.teamId && state.teams[decider.teamId]
            ? getTeamMembers(state, decider.teamId).length
            : winningSurvivors.length;
      } else {
        winnerHoldsField = false;
      }
    } else {
      const loserIncap = isCriticallyIncapacitated(state, loser);
      if (item.winner.alive && item.winner.location === loser.location) {
        if (areCombatantsAllied(item.winner, loser, state)) {
          if (!loser.isBlackLanternMinion) {
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: loserIncap
                ? `${loser.name} remains critically incapacitated alongside ${getPronouns(loser).poss} ally ${item.winner.name}.`
                : `${loser.name} survives wounded alongside ${getPronouns(loser).poss} ally ${item.winner.name}.`,
              involvedIds: [loser.id, item.winner.id],
            });
          }
          continue;
        }
        winnerHoldsField = true;
        if (item.winner.teamId && state.teams[item.winner.teamId]) {
          const teamMembers = getTeamMembers(state, item.winner.teamId);
          const presentMembers = teamMembers.filter(
            (m) => m.alive && m.location === item.winner.location
          );
          winningSurvivors = presentMembers.length > 0 ? presentMembers : [item.winner];
          decider = getPartyLeader(state, winningSurvivors);
          winnerTeamSize = teamMembers.length;
        } else {
          winningSurvivors = [item.winner];
          decider = item.winner;
          winnerTeamSize = 1;
        }
      } else {
        const teamMembers =
          item.winnerTeamIdAtFight && state.teams[item.winnerTeamIdAtFight]
            ? getTeamMembers(state, item.winnerTeamIdAtFight)
            : (item.winnerPartyMemberIdsAtFight ?? [])
                .map((id) => state.tributes[id])
                .filter((m): m is TributeState => Boolean(m && m.alive));
        const presentMembers = teamMembers.filter(
          (m) => m.alive && m.location === loser.location
        );
        if (presentMembers.length > 0) {
          if (presentMembers.some((m) => areCombatantsAllied(m, loser, state))) {
            if (!loser.isBlackLanternMinion) {
              logs.push({
                id: nextId('log'),
                category: 'combat',
                text: loserIncap
                  ? `${loser.name} remains critically incapacitated as ${getPronouns(loser).poss} allies secure the field.`
                  : `${loser.name} survives wounded as ${getPronouns(loser).poss} allies secure the field.`,
                involvedIds: [loser.id],
              });
            }
            continue;
          }
          if (!isCornucopiaEvent && !loserIncap && rollChance(0.25)) {
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `${loser.name} manages to slip away wounded in the confusion after ${item.winner.name} fell.`,
              involvedIds: [loser.id],
            });
            continue;
          }
          winnerHoldsField = true;
          winningSurvivors = presentMembers;
          decider = getPartyLeader(state, presentMembers);
          winnerTeamSize =
            decider.teamId && state.teams[decider.teamId]
              ? getTeamMembers(state, decider.teamId).length
              : presentMembers.length;
        }
      }
    }

    const loserIsCritIncap = isCriticallyIncapacitated(state, loser);

    if (
      winnerHoldsField &&
      decider &&
      (areCombatantsAllied(decider, loser, state) ||
        winningSurvivors.some((w) => areCombatantsAllied(w, loser, state)))
    ) {
      if (!loser.isBlackLanternMinion) {
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: loserIsCritIncap
            ? `${loser.name} remains critically incapacitated as ${getPronouns(loser).poss} allies secure the field.`
            : `${loser.name} survives wounded as ${getPronouns(loser).poss} allies secure the field.`,
          involvedIds: [loser.id],
        });
      }
      continue;
    }

    if (!winnerHoldsField || !decider) {
      const loserTeamWonField = Boolean(
        loser.teamId &&
          survivingWinningPartyIds &&
          Array.from(survivingWinningPartyIds).some(
            (wId) => state.tributes[wId]?.alive && state.tributes[wId]?.teamId === loser.teamId
          )
      );
      if (loserTeamWonField) {
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: loserIsCritIncap
            ? `${loser.name} remains critically incapacitated as ${getPronouns(loser).poss} teammates secure the field.`
            : `${loser.name} survives wounded as ${getPronouns(loser).poss} teammates secure the field.`,
          involvedIds: [loser.id],
        });
      } else if (loserIsCritIncap) {
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: item.winner.alive
            ? `${loser.name} lies critically incapacitated on the field after ${item.winner.name}'s side retreats.`
            : `${loser.name} lies critically incapacitated on the field after ${getPronouns(loser).poss} opponent falls.`,
          involvedIds: [loser.id],
        });
      } else if (!state.finalEventOccurred && escapeLocations && escapeLocations.length > 0) {
        const dest = pickRandom(escapeLocations);
        setTributeLocation(loser, dest);
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `${loser.name} manages to crawl away wounded into ${locText(state, dest)} amid the chaos.`,
          involvedIds: [loser.id],
        });
      } else {
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: item.winner.alive
            ? `${loser.name} slips away wounded after ${item.winner.name}'s side retreats from the field.`
            : `${loser.name} slips away wounded after ${getPronouns(loser).poss} opponent falls.`,
          involvedIds: [loser.id],
        });
      }
      continue;
    }

    // If the downed tribute previously killed the romantic partner of ANY surviving member
    // on the winning team, or is hated by ANY surviving member on the winning team, guarantee
    // they are NOT spared. When multiple present teammates hate the downed enemy, randomly pick
    // among those tied for the highest hatred priority (killed lover > pre-game rivalry > betrayal > other).
    const presentWidows = winningSurvivors.filter(
      (s) => s.alive && loser.killedLoverOfIds.includes(s.id)
    );
    const avengingWidow =
      presentWidows.length > 0 ? pickRandom(presentWidows) : null;
    const teamWidow =
      avengingWidow ?? findTeamWidowAgainst(state, winningSurvivors, [loser]);

    const presentHater = avengingWidow
      ? null
      : pickPriorityHater(winningSurvivors, loser);
    const teamHaterInfo = presentHater
      ? {
          hater: presentHater,
          hated: loser,
          reasonSuffix: formatHateReasonSuffix(presentHater, loser.id),
        }
      : findTeamHaterAgainst(state, winningSurvivors, loser);

    if (avengingWidow) {
      decider = avengingWidow;
    } else if (presentHater) {
      decider = presentHater;
    }

    // Life debt: if the decider (or any surviving member on the winning side) was previously
    // spared by the downed tribute (and no team vendetta or hatred overrides), they GUARANTEE sparing them!
    const lifeDebtRepayer =
      teamWidow === null && teamHaterInfo === null
        ? decider.sparedByIds.includes(loser.id)
          ? decider
          : winningSurvivors.find((s) => s.alive && s.sparedByIds.includes(loser.id)) ??
            null
        : null;
    if (lifeDebtRepayer) {
      decider = lifeDebtRepayer;
    }

    const hateSpare = getTeamHateSpareMultiplier(state, winningSurvivors, [loser]);
    const livingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
    const isLifeDebtRepayment =
      state.config.lifeDebtsAndSacrificesEnabled !== false &&
      livingCount > 2 &&
      lifeDebtRepayer !== null;
    const swDeciderAlign =
      state.config.arenaThemeId === 'star_wars_tatooine'
        ? decider.biomeState?.forceAlignment ?? null
        : null;
    const spareRateSetting = state.config.spareRate ?? 'normal';
    const spareRateMult =
      spareRateSetting === 'off'
        ? 0
        : spareRateSetting === 'low'
        ? 0.4
        : spareRateSetting === 'high'
        ? 2.0
        : 1;
    const rawBaseSpareProb =
      options?.disableSpares || livingCount <= 2 || spareRateMult === 0
        ? 0
        : isLifeDebtRepayment
        ? 1
        : Math.min(
            0.95,
            getSpareProbability(
              getEffectiveMorality(decider),
              loser.cha,
              winnerTeamSize,
              isSuperEvil(decider)
            ) *
              hateSpare.multiplier *
              (loser.hasCapitolBounty ? 0.4 : 1) *
              spareRateMult
          );
    const forceAdjustedSpareProb =
      options?.disableSpares || livingCount <= 2 || isLifeDebtRepayment || spareRateMult === 0
        ? rawBaseSpareProb
        : swDeciderAlign === 'light'
        ? Math.min(0.95, rawBaseSpareProb + 0.35)
        : swDeciderAlign === 'dark'
        ? Math.max(0.02, rawBaseSpareProb * 0.25)
        : rawBaseSpareProb;
    const baseSpareProb = forceAdjustedSpareProb;
    const spareProb =
      spareRateMult === 0
        ? 0
        : item.isStarTrekStunned &&
          !options?.disableSpares &&
          livingCount > 2 &&
          avengingWidow === null &&
          presentHater === null &&
          hateSpare.multiplier >= 1
        ? Math.min(0.95, Math.max(baseSpareProb, 0.9))
        : baseSpareProb;

    const isBeggingForDeath = Boolean(
      !item.isStarTrekStunned &&
        loser.pendingCriticalDeath &&
        loser.pendingCriticalDeathIsSuicide
    );

    if (rollChance(spareProb)) {
      recordLifeDebt(loser, decider);
      const winnerGroup =
        decider.teamId && state.teams[decider.teamId]
          ? getTeamMembers(state, decider.teamId)
          : [decider];
      const canAlly =
        winnerGroup.length < getEffectiveTeamSizeCap(state) &&
        canFormAlliance(state, winnerGroup, [loser], {
          detachSingleB: true,
          allowFinalTwoSpareAlly: winnerGroup.length === 1,
        });

      const oldTeamIdBeforeJoin = loser.teamId;
      const oldTeamOtherLiving =
        oldTeamIdBeforeJoin && state.teams[oldTeamIdBeforeJoin]
          ? getTeamMembers(state, oldTeamIdBeforeJoin).filter((m) => m.id !== loser.id)
          : [];
      const leavingLivingAllies = oldTeamOtherLiving.length > 0;
      const abandonedPartners = leavingLivingAllies
        ? oldTeamOtherLiving.filter((m) => isInRomanceWith(loser, m))
        : [];
      const abandonedPartner = abandonedPartners[0] ?? null;

      const oldTeamMembersForRule =
        oldTeamIdBeforeJoin && state.teams[oldTeamIdBeforeJoin]
          ? getTeamMembers(state, oldTeamIdBeforeJoin)
          : [];
      const wouldBetraySameDistrictCoVictor = Boolean(
        leavingLivingAllies &&
          getProtectedSameDistrictPartner(state, loser, oldTeamMembersForRule)
      );

      let joinChance = isLifeDebtRepayment ? 0.75 : 0.5;
      if (wouldBetraySameDistrictCoVictor) {
        joinChance = 0;
      } else if (leavingLivingAllies) {
        const loserEff = getEffectiveMorality(loser);
        if (loserEff === 'good') {
          joinChance = abandonedPartners.length > 0 ? 0 : joinChance * 0.5;
        } else if (loserEff === 'neutral' && abandonedPartners.length > 0) {
          joinChance *= 0.5;
        }
      }

      if (canAlly && rollChance(joinChance)) {
        const loserGroup = [loser];
        let breakupSuffix = '';
        let sparedBreakupLeftIds: string[] = [];
        let sparedBreakupStayedIds: string[] = [];

        // Detach loser from any old team & record betrayal if leaving surviving allies behind
        if (oldTeamIdBeforeJoin && state.teams[oldTeamIdBeforeJoin]) {
          const oldLoserTeamId = oldTeamIdBeforeJoin;
          state.teams[oldLoserTeamId].memberIds = state.teams[
            oldLoserTeamId
          ].memberIds.filter((id) => id !== loser.id);
          recordTeamMembershipEvent(
            state,
            oldLoserTeamId,
            'left',
            [loser],
            phaseLabel,
            'spared and joined another team'
          );

          if (oldTeamOtherLiving.length > 0) {
            // Unreturned chase runners who fled and abandoned the caught tribute do not hold a grudge
            const grudgeHolders = oldTeamOtherLiving.filter(
              (m) => !options?.unreturnedRunnerIds?.has(m.id)
            );
            if (grudgeHolders.length > 0) {
              markBetrayalBlacklist(
                [loser.id],
                grudgeHolders.map((m) => m.id),
                state,
                {
                  reasonBToA: 'betraying the team to join enemies after being spared',
                }
              );
              recordBetrayal(state, {
                phaseLabel,
                betrayer: loser,
                kind: 'spared_defection',
                summary: `${loser.name} abandoned ${getPronouns(loser).poss} old team to join ${decider.name}'s side after being spared.`,
                targets: grudgeHolders,
              });
            }
          }

          if (abandonedPartners.length > 0) {
            const sparedRomRes = removeTributeFromActiveRomance(
              state,
              loser,
              phaseLabel,
              'left',
              `${loser.name} left the team to join enemies after being spared`,
              'breakup'
            );
            sparedBreakupLeftIds = sparedRomRes.romanceContinued
              ? [loser.id]
              : [loser.id, ...abandonedPartners.map((p) => p.id)];
            sparedBreakupStayedIds = sparedRomRes.romanceContinued
              ? abandonedPartners.map((p) => p.id)
              : [];
            for (const ap of abandonedPartners) {
              addHate(
                ap,
                loser,
                'partner_abandoned_team',
                'abandoning the team to join enemies after being spared'
              );
            }
            const apNames = formatTributeNames(abandonedPartners);
            breakupSuffix = ` This betrayal ends ${loser.name}'s relationship with ${apNames}, leaving ${apNames} hating ${loser.name}.`;
          }

          dissolveTeamIfSingle(
            state,
            oldLoserTeamId,
            phaseLabel,
            'reduced to one member after ally defected'
          );
          if (
            state.teams[oldLoserTeamId] &&
            !state.teams[oldLoserTeamId].memberIds.includes(
              state.teams[oldLoserTeamId].leaderId
            )
          ) {
            const oldTeam = state.teams[oldLoserTeamId];
            const prevLeaderId = oldTeam.leaderId;
            const newLeader = electNewTeamLeader(state, oldTeam);
            if (newLeader && newLeader.id !== prevLeaderId) {
              recordTeamLeaderChange(
                state,
                oldLoserTeamId,
                state.tributes[prevLeaderId]?.name ?? 'Unknown',
                newLeader.name,
                phaseLabel,
                'previous leader defected'
              );
            }
          }
          loser.teamId = null;
          loser.separatedFromTeam = false;
          loser.currentSubgroupId = null;
          loser.temporaryLeaderId = null;
        }
        mergePartiesIntoTeam(
          state,
          winnerGroup,
          loserGroup,
          undefined,
          phaseLabel,
          'spared and recruited'
        );
        setTributeLocation(loser, decider.location);
        const winnerTeamNames = formatTributeNames(winnerGroup);
        const betrayalTag =
          leavingLivingAllies && !breakupSuffix
            ? ` ${loser.name}'s old teammates see it as a betrayal.`
            : '';
        recordGoodDeed(decider, loser, state, 'sparing their life');
        logs.push({
          id: nextId('log'),
          category: 'social',
          text:
            (isBeggingForDeath
              ? isLifeDebtRepayment
                ? winnerGroup.length === 1
                  ? `Though ${loser.name} begs for death, ${decider.name} remembers when ${loser.name} once spared ${getPronouns(decider).poss} life—refusing to kill ${getPronouns(loser).obj}, ${decider.name} spares ${loser.name} and forms a team with ${getPronouns(loser).obj}.`
                  : `Though ${loser.name} begs for death, ${decider.name} remembers when ${loser.name} once spared ${getPronouns(decider).poss} life—refusing to kill ${getPronouns(loser).obj}, ${decider.name} spares ${loser.name} and brings ${getPronouns(loser).obj} into ${decider.name}'s team (${winnerTeamNames}).`
                : winnerGroup.length === 1
                ? pickRandom([
                    `Curled on the ground in despair, ${loser.name} begs ${decider.name} for death—but ${decider.name} refuses, sparing ${getPronouns(loser).obj} and taking ${getPronouns(loser).obj} in as an ally.`,
                    `${loser.name} pleads with ${decider.name} to end ${getPronouns(loser).poss} life, yet ${decider.name} spares ${getPronouns(loser).obj} instead and forms a team with ${getPronouns(loser).obj}.`,
                  ])
                : pickRandom([
                    `Curled on the ground in despair, ${loser.name} begs ${decider.name} for death—but ${decider.name} refuses, sparing ${getPronouns(loser).obj} and bringing ${getPronouns(loser).obj} into ${decider.name}'s team (${winnerTeamNames}).`,
                    `${loser.name} pleads with ${decider.name} to kill ${getPronouns(loser).obj}, yet ${decider.name} spares ${getPronouns(loser).obj} instead and pulls ${getPronouns(loser).obj} into ${decider.name}'s alliance (${winnerTeamNames}).`,
                  ])
              : isLifeDebtRepayment
              ? winnerGroup.length === 1
                ? `Remembering when ${loser.name} once spared ${getPronouns(decider).poss} life, ${decider.name} repays the life debt, spares ${loser.name}, and the two form a team.`
                : `Remembering when ${loser.name} once spared ${getPronouns(decider).poss} life, ${decider.name} repays the life debt, spares ${loser.name}, and brings ${getPronouns(loser).obj} into ${decider.name}'s team (${winnerTeamNames}).`
              : winnerGroup.length === 1
              ? item.isStarTrekStunned
                ? pickRandom([
                    `${decider.name} spares the stunned ${loser.name}, waiting for ${getPronouns(loser).obj} to come around before the two agree to form a team.`,
                    `${decider.name} holsters ${getPronouns(decider).poss} weapon and revives the unconscious ${loser.name}, turning the non-lethal takedown into a new partnership.`,
                  ])
                : pickRandom([
                    `${decider.name} spares the ${item.isMonsterTamerUnwounded ? 'defenseless' : 'wounded'} ${loser.name}, and the two agree to form a team.`,
                    `${decider.name} lowers ${getPronouns(decider).poss} weapon to spare ${loser.name}, and they decide to band together.`,
                    `Moved by ${loser.name}'s plea, ${decider.name} spares ${getPronouns(loser).obj} and offers an alliance.`,
                    `${decider.name} helps the ${item.isMonsterTamerUnwounded ? 'defeated' : 'injured'} ${loser.name} back up, turning a bloody fight into a new partnership.`,
                  ])
              : item.isStarTrekStunned
              ? pickRandom([
                  `${decider.name} spares the stunned ${loser.name}, and once ${getPronouns(loser).subj} ${v(loser, 'regains', 'regain')} consciousness, ${loser.name} agrees to join ${decider.name}'s team (${winnerTeamNames}).`,
                  `Instead of finishing the unconscious ${loser.name} off, ${decider.name} revives ${getPronouns(loser).obj} and recruits ${getPronouns(loser).obj} into ${decider.name}'s alliance (${winnerTeamNames}).`,
                ])
              : pickRandom([
                  `${decider.name} spares the ${item.isMonsterTamerUnwounded ? 'defenseless' : 'wounded'} ${loser.name}, and ${loser.name} agrees to join ${decider.name}'s team (${winnerTeamNames}).`,
                  `${decider.name} grants ${loser.name} mercy on the condition that ${getPronouns(loser).subj} ${v(loser, 'joins', 'join')} ${decider.name}'s alliance (${winnerTeamNames}).`,
                  `Instead of finishing ${loser.name} off, ${decider.name} pulls ${getPronouns(loser).obj} into ${decider.name}'s team (${winnerTeamNames}).`,
                  `${decider.name} spares ${loser.name}'s life, and the ${item.isMonsterTamerUnwounded ? 'defeated' : 'injured'} tribute pledges allegiance to ${decider.name}'s group (${winnerTeamNames}).`,
                ])) +
            betrayalTag +
            breakupSuffix,
          involvedIds: [
            ...winnerGroup.map((w) => w.id),
            loser.id,
            ...(abandonedPartner ? [abandonedPartner.id] : []),
          ],
          ...(betrayalTag ? { betrayerIds: [loser.id] } : {}),
          ...(sparedBreakupLeftIds.length > 0 ? { breakupLeftIds: sparedBreakupLeftIds } : {}),
          ...(sparedBreakupStayedIds.length > 0 ? { breakupStayedIds: sparedBreakupStayedIds } : {}),
        });
      } else {
        const spareHateConflict =
          !canAlly &&
          winnerGroup.length < getEffectiveTeamSizeCap(state) &&
          canFormAlliance(state, winnerGroup, [loser], {
            detachSingleB: true,
            ignoreHate: true,
          })
            ? getAllianceHateConflict(state, winnerGroup, [loser], {
                detachSingleB: true,
              })
            : null;
        const spareHateRefusal =
          spareHateConflict?.bHatesA ?? spareHateConflict?.aHatesB ?? null;

        if (!state.finalEventOccurred && escapeLocations && escapeLocations.length > 0) {
          const dest = pickRandom(escapeLocations);
          setTributeLocation(loser, dest);
        }
        recordGoodDeed(decider, loser, state, 'sparing their life');
        const loserAdj = item.isStarTrekStunned ? 'stunned' : item.isMonsterTamerUnwounded ? 'defenseless' : 'wounded';
        const loserAdj2 = item.isStarTrekStunned ? 'unconscious' : item.isMonsterTamerUnwounded ? 'defeated' : 'injured';
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text:
            spareHateRefusal && rollChance(isLifeDebtRepayment ? 0.75 : 0.5)
              ? `${decider.name} spares the ${loserAdj} ${loser.name} and offers to let ${getPronouns(loser).obj} join the team, but ${spareHateRefusal.hater.name} refuses because ${getPronouns(spareHateRefusal.hater).subj} ${v(spareHateRefusal.hater, 'hates', 'hate')} ${spareHateRefusal.hated.name}${spareHateRefusal.reasonSuffix}.`
              : isBeggingForDeath
              ? isLifeDebtRepayment
                ? `Though ${loser.name} begs for death, ${decider.name} remembers the mercy ${loser.name} once showed ${getPronouns(decider).obj}, refuses to kill ${getPronouns(loser).obj}, and spares ${loser.name}.`
                : pickRandom([
                    `Curled up in despair, ${loser.name} begs ${decider.name} for death—but ${decider.name} refuses to fulfill ${getPronouns(loser).poss} request and spares ${getPronouns(loser).obj}.`,
                    `${loser.name} pleads with ${decider.name} to end ${getPronouns(loser).poss} life, yet ${decider.name} lowers ${getPronouns(decider).poss} weapon and spares ${getPronouns(loser).obj} anyway.`,
                    `Broken beyond measure, ${loser.name} begs ${decider.name} to kill ${getPronouns(loser).obj}, but ${decider.name} chooses to spare ${loser.name} and walks away.`,
                  ])
              : isLifeDebtRepayment
              ? pickRandom([
                  `Remembering the mercy ${loser.name} once showed ${getPronouns(decider).obj}, ${decider.name} repays ${getPronouns(decider).poss} life debt and spares the ${loserAdj} ${loser.name}.`,
                  `${decider.name} lowers ${getPronouns(decider).poss} weapon to repay the life debt ${getPronouns(decider).subj} ${v(decider, 'owes', 'owe')} ${loser.name}, sparing ${getPronouns(loser).obj}.`,
                ])
              : state.finalEventOccurred
              ? pickRandom([
                  `Showing mercy amid the final showdown, ${decider.name} spares the ${loserAdj} ${loser.name} and steps back.`,
                  `${decider.name} lowers ${getPronouns(decider).poss} weapon and refuses to finish off the ${loserAdj2} ${loser.name}.`,
                  `${decider.name} chooses to spare the downed ${loser.name}, letting ${getPronouns(loser).obj} live for now.`,
                ])
              : item.isStarTrekStunned
              ? pickRandom([
                  `${decider.name} spares the unconscious ${loser.name} and moves on without shedding blood.`,
                  `${decider.name} leaves the stunned ${loser.name} alive on the deck plates and withdraws.`,
                  `Honoring Starfleet restraint, ${decider.name} refuses to strike the unconscious ${loser.name} and lets ${getPronouns(loser).obj} live.`,
                ])
              : pickRandom([
                  `${decider.name} chooses to spare the ${loserAdj} ${loser.name}.`,
                  `${decider.name} lowers ${getPronouns(decider).poss} weapon and lets the ${loserAdj2} ${loser.name} ${item.isMonsterTamerUnwounded ? 'slip' : 'limp'} away.`,
                  `Showing mercy, ${decider.name} spares ${loser.name} and tells ${getPronouns(loser).obj} to run.`,
                  `${decider.name} refuses to strike a downed opponent and lets ${loser.name} live.`,
                ]),
          involvedIds: Array.from(
            new Set([
              decider.id,
              loser.id,
              ...(spareHateRefusal
                ? [spareHateRefusal.hater.id, spareHateRefusal.hated.id]
                : []),
            ])
          ),
        });
        // Monster-Tamer Wilderness (or Hybrid Cross-Biome Monster Tamer): sparing a defeated rival lets the victor confiscate their strongest monster!
        if (
          (state.config.arenaThemeId === 'monster_tamer' || isHybridMonsterTamerMode(state)) &&
          decider.alive &&
          loser.alive &&
          (loser.biomeState?.monsterParty?.length ?? 0) > 0 &&
          rollChance(decider.morality === 'good' ? 0.25 : 0.6)
        ) {
          stealStrongestMonsterOnSpare(decider, loser, logs, () => nextId('log'), phaseLabel, state);
        }
      }
    } else {
      // Leader decides spare vs kill, but the teammate who downed the enemy executes them
      // (unless an avenging widow or a hating teammate is present, or the original downer is no longer on the team -> weighted random evil > neutral > good)
      const eligibleExecutioners = winningSurvivors.filter((s) => s.alive);
      const executioner = avengingWidow
        ? avengingWidow
        : presentHater
        ? presentHater
        : item.winner.alive && eligibleExecutioners.some((s) => s.id === item.winner.id)
        ? item.winner
        : eligibleExecutioners.length > 0
        ? pickWeightedExecutioner(eligibleExecutioners)
        : decider;

      const wep = WEAPONS[executioner.weaponId] || WEAPONS.fists;
      const monCtx =
        executioner.id === item.winner.id ? item.monsterFinishContext : undefined;
      const useMonsterExecution =
        Boolean(monCtx) ||
        (state.config.arenaThemeId === 'monster_tamer' && !isHybridMonsterTamerMode(state)) ||
        hasStandingMonsters(executioner);
      const blow = useMonsterExecution
        ? {
            message: generateMonsterExecutionMessage(executioner, loser, monCtx),
            causeOfDeath: monCtx
              ? `executed by ${executioner.name}'s ${monCtx.attackerMonName} (${monCtx.moveName}) after ${monCtx.defenderMonName} fell`
              : `executed by ${executioner.name}'s ${getTributeMonsterContext(executioner).displayName} after ${getTributeMonsterContext(loser).displayName} fell`,
          }
        : generateKillBlowMessage(executioner, loser, wep, {
            finalEventType: state.finalEventType,
            arenaThemeId: state.config.arenaThemeId,
          });
      maybeRecordGruesomeKillBadDeed(executioner, loser, blow);
      const executionerHatesLoser =
        avengingWidow?.id === executioner.id ||
        presentHater?.id === executioner.id ||
        hasHate(executioner, loser.id) ||
        loser.killedLoverOfIds.includes(executioner.id);
      const executionerHateReason = executionerHatesLoser
        ? hasHate(executioner, loser.id)
          ? formatHateReasonSuffix(executioner, loser.id)
          : loser.killedLoverOfIds.includes(executioner.id)
          ? ` for killing ${getPronouns(executioner).poss} lover`
          : ''
        : null;
      const teammateDownedForHater =
        executionerHatesLoser && item.winner.id !== executioner.id;
      const absentAllyHater =
        !executionerHatesLoser &&
        teamHaterInfo !== null &&
        avengingWidow === null &&
        teamHaterInfo.hater.id !== decider.id &&
        teamHaterInfo.hater.id !== executioner.id
          ? teamHaterInfo
          : null;

      const execAdj = item.isStarTrekStunned ? 'stunned' : item.isMonsterTamerUnwounded ? 'defenseless' : 'wounded';
      const mercilessIntro =
        executionerHateReason !== null
          ? isBeggingForDeath
            ? teammateDownedForHater
              ? `Curled on the ground in despair after ${item.winner.name} downs ${getPronouns(loser).obj}, ${loser.name} begs for death—and ${executioner.name}, who hates ${loser.name}${executionerHateReason}, steps forward to fulfill ${getPronouns(loser).poss} request ${getPronouns(executioner).refl}.`
              : `Curled on the ground in despair, ${loser.name} begs for death, and ${executioner.name}—who hates ${loser.name}${executionerHateReason}—gladly fulfills ${getPronouns(loser).poss} request.`
            : teammateDownedForHater
            ? `After ${item.winner.name} downs ${loser.name}, ${executioner.name} steps forward and refuses to spare ${getPronouns(loser).obj}—hating ${loser.name}${executionerHateReason}, ${executioner.name} insists on finishing ${getPronouns(loser).obj} off ${getPronouns(executioner).refl}.`
            : `${executioner.name} refuses to spare the ${execAdj} ${loser.name}, hating ${getPronouns(loser).obj}${executionerHateReason}, and moves in for the kill.`
          : absentAllyHater !== null
          ? isBeggingForDeath
            ? `Curled on the ground, ${loser.name} begs for death; knowing ${absentAllyHater.hater.name} hates ${loser.name}${absentAllyHater.reasonSuffix}, ${decider.name} refuses to spare ${getPronouns(loser).obj}${decider.id !== executioner.id ? ` and signals ${executioner.name} to grant ${getPronouns(loser).poss} wish` : ' and grants ' + getPronouns(loser).poss + ' wish'}.`
            : `Knowing ${absentAllyHater.hater.name} hates ${loser.name}${absentAllyHater.reasonSuffix}, ${decider.name} refuses to spare the ${execAdj} ${loser.name}${decider.id !== executioner.id ? `, signaling ${executioner.name} to finish the job` : ''}.`
          : isBeggingForDeath
          ? decider.id !== executioner.id
            ? pickRandom([
                `Curled on the ground, ${loser.name} begs ${decider.name} for death; ${decider.name} obliges, nodding to ${executioner.name} to fulfill ${getPronouns(loser).poss} request.`,
                `${loser.name} pleads for someone to end ${getPronouns(loser).poss} life, and ${decider.name} signals ${executioner.name} to grant ${getPronouns(loser).poss} wish.`,
              ])
            : pickRandom([
                `Curled on the ground in despair, ${loser.name} begs ${executioner.name} for death, and ${executioner.name} fulfills ${getPronouns(loser).poss} request.`,
                `${loser.name} pleads with ${executioner.name} to end ${getPronouns(loser).poss} life, and ${executioner.name} obliges.`,
                `Broken completely, ${loser.name} begs ${executioner.name} to kill ${getPronouns(loser).obj}; ${executioner.name} grants ${getPronouns(loser).poss} wish.`,
              ])
          : decider.id !== executioner.id
          ? pickRandom([
              `${decider.name} refuses to spare the ${execAdj} ${loser.name}, signaling ${executioner.name} to finish the job.`,
              `${decider.name} shows no mercy and nods to ${executioner.name} to finish ${loser.name} off.`,
            ])
          : item.isStarTrekStunned
          ? pickRandom([
              `${executioner.name} shows no mercy to the unconscious ${loser.name}.`,
              `Refusing to let the stunned ${loser.name} wake up as a future threat, ${executioner.name} moves in for the kill.`,
              `${executioner.name} refuses to let the stunned ${loser.name} live and finishes ${getPronouns(loser).obj} off.`,
            ])
          : pickRandom([
              `${executioner.name} shows no mercy to the ${execAdj} ${loser.name}.`,
              `${executioner.name} ignores ${loser.name}'s pleas and moves in for the kill.`,
              item.isMonsterTamerUnwounded
                ? `Unmoved by ${loser.name}'s helplessness, ${executioner.name} orders the kill.`
                : `Unmoved by ${loser.name}'s injuries, ${executioner.name} finishes ${getPronouns(loser).obj} off.`,
              `${executioner.name} refuses to let the ${execAdj} ${loser.name} walk away alive.`,
            ]);
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${mercilessIntro} ${blow.message}`,
        involvedIds: Array.from(
          new Set([
            decider.id,
            executioner.id,
            loser.id,
            ...(teammateDownedForHater ? [item.winner.id] : []),
            ...(absentAllyHater ? [absentAllyHater.hater.id] : []),
          ])
        ),
      });
      if (
        !isBeggingForDeath &&
        !avengingWidow &&
        (loser.weaponId === 'fists' ||
          isCriticallyIncapacitated(state, loser) ||
          loser.criticalInjuries.length >= 2)
      ) {
        recordBadDeed(executioner, loser, `Executed helpless ${loser.name}`);
      }
      killTribute(state, loser, blow.causeOfDeath, phaseLabel, logs, executioner.id);
      if (
        isBeggingForDeath ||
        loser.criticalInjuries.length >= 2 ||
        isCriticallyIncapacitated(state, loser)
      ) {
        recordBeggingExecution(state, executioner, loser, logs);
      }
      executedForLooting.push({ decider: executioner, loser });
    }
  }

  // Defer looting until all pending executions finish so a sole remaining survivor skips looting all of them,
  // and batch executed losers by looter party to avoid repetitive single-body loot lines.
  const lootBatches = new Map<string, { looterParty: TributeState[]; losers: TributeState[] }>();
  for (const { decider, loser } of executedForLooting) {
    const looterParty = decider.teamId
      ? getTeamMembers(state, decider.teamId).filter(
          (m) => m.location === decider.location
        )
      : decider.alive
      ? [decider]
      : [];
    if (looterParty.length === 0) continue;
    const batchKey = looterParty
      .map((m) => m.id)
      .sort()
      .join('|');
    const existing = lootBatches.get(batchKey);
    if (existing) {
      existing.losers.push(loser);
    } else {
      lootBatches.set(batchKey, { looterParty, losers: [loser] });
    }
  }
  for (const batch of lootBatches.values()) {
    lootDefeatedLosers(state, batch.looterParty, batch.losers, logs, phaseLabel, options);
  }
}

function tryConsumeCombatEnergyShield(
  state: EngineState,
  winner: TributeState,
  loser: TributeState,
  winnerWeapon: { id: string; name: string },
  logs: LogEntry[],
  isInjuryPrevent = false
): boolean {
  // Halo Ring rule: Energy shields NEVER flare while a tribute is actively fighting inside a vehicle!
  // (They only flare on foot, or during a catastrophic vehicle explosion to prevent injury / downgrade death.)
  if (
    state.config.arenaThemeId === 'halo_ring' &&
    isTributeFightingInHaloVehicle(state, loser)
  ) {
    return false;
  }
  // Star Trek: Personal Forcefield Emitter shatters to prevent both wounding AND lethal combat strikes!
  if (state.config.arenaThemeId === 'star_trek_enterprise') {
    const wepLabel =
      winnerWeapon.id === 'fists'
        ? isInjuryPrevent
          ? 'a fierce blow'
          : 'a lethal strike'
        : formatWeaponWithArticle(winnerWeapon.id);
    if (
      tryStarTrekForcefieldCombatSave(
        winner,
        loser,
        wepLabel,
        logs,
        () => nextId('log'),
        isInjuryPrevent
      )
    ) {
      return true;
    }
  }
  const hasMjolnir = loser.armorId === 'halo_mjolnir_plate';
  const bs = loser.biomeState ?? (hasMjolnir ? ensureHaloTributeState(loser) : undefined);
  if (!bs) return false;
  let shieldLabel: string | null = null;
  if (bs.haloOvershield) {
    bs.haloOvershield = false;
    shieldLabel = 'Halo Overshield';
  } else if (bs.energyShieldUp || (hasMjolnir && bs.energyShieldUp !== false)) {
    bs.energyShieldUp = false;
    shieldLabel = hasMjolnir ? 'MJOLNIR Energy Shield' : 'Energy Shield';
  }
  if (!shieldLabel) return false;
  const winnerVeh =
    state.config.arenaThemeId === 'halo_ring'
      ? getActiveCombatHaloVehicle(state, winner)
      : null;
  const winnerLabel = winnerVeh ? formatHaloCombatEntityName(state, winner) : winner.name;
  const atkDesc = winnerVeh
    ? `the ${winnerVeh.name}`
    : winnerWeapon.id === 'fists'
    ? isInjuryPrevent
      ? 'a fierce blow'
      : 'a devastating blow'
    : formatWeaponWithArticle(winnerWeapon.id);
  logs.push({
    id: nextId('log'),
    category: 'combat',
    text: isInjuryPrevent
      ? winnerVeh
        ? `ENERGY SHIELD FLARES! ${winnerLabel} clips ${loser.name} with fire from ${atkDesc}, but ${loser.name}'s ${shieldLabel} flares brilliantly and shatters to prevent any injury—the fight rages on!`
        : `ENERGY SHIELD FLARES! ${winnerLabel} lands a wounding strike with ${atkDesc}, but ${loser.name}'s ${shieldLabel} flares brilliantly and shatters to prevent any injury—the fight rages on!`
      : winnerVeh
      ? `ENERGY SHIELD FLARES! ${winnerLabel} lands a devastating blast from ${atkDesc}, but ${loser.name}'s ${shieldLabel} flares brilliantly and absorbs the hit, shattering into recharge—the fight rages on!`
      : `ENERGY SHIELD FLARES! ${winnerLabel} lands a lethal strike with ${atkDesc}, but ${loser.name}'s ${shieldLabel} flares brilliantly and absorbs the hit, shattering into recharge—the fight rages on!`,
    involvedIds: expandHaloVehicleInvolvedIds(state, [winner, loser]),
  });
  return true;
}

function areCombatantsAllied(
  a: TributeState,
  b: TributeState,
  state?: EngineState
): boolean {
  if (a.id === b.id) return true;
  if (a.teamId !== null && b.teamId !== null && a.teamId === b.teamId) return true;
  if (a.isBlackLanternMinion && a.blackLanternMasterId === b.id) return true;
  if (b.isBlackLanternMinion && b.blackLanternMasterId === a.id) return true;
  if (
    a.isBlackLanternMinion &&
    b.isBlackLanternMinion &&
    a.blackLanternMasterId &&
    a.blackLanternMasterId === b.blackLanternMasterId
  ) {
    return true;
  }
  if (state) {
    if (a.isBlackLanternMinion && a.blackLanternMasterId) {
      const mTeam = state.tributes[a.blackLanternMasterId]?.teamId;
      if (mTeam !== null && mTeam !== undefined && mTeam === b.teamId) return true;
    }
    if (b.isBlackLanternMinion && b.blackLanternMasterId) {
      const mTeam = state.tributes[b.blackLanternMasterId]?.teamId;
      if (mTeam !== null && mTeam !== undefined && mTeam === a.teamId) return true;
    }
  }
  return false;
}

export function resolveOneOnOneExchange(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  phaseLabel: string,
  pendingSpares: PendingSpareDecision[],
  deadLosersCollector: TributeState[],
  allyPoolA?: TributeState[],
  allyPoolB?: TributeState[]
): { winner: TributeState; loser: TributeState; loserSurvivedWounded: boolean } {
  if (
    state.config.arenaThemeId === 'arctic_station' &&
    tA.isAssimilatedThing &&
    tB.isAssimilatedThing
  ) {
    const anyStandingHuman = state.tributeOrder.some((id) => {
      const t = state.tributes[id];
      return Boolean(t && t.alive && !t.isAssimilatedThing && !isCriticallyIncapacitated(state, t));
    });
    if (anyStandingHuman) {
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${tA.name} and ${tB.name} lock eyes in the freezing gloom—an unnatural instant of recognition passes between the two Things, and they quietly break away without harming one another.`,
        involvedIds: [tA.id, tB.id],
      });
    }
    return { winner: tA, loser: tB, loserSurvivedWounded: true };
  }
  if (!state.inFinalePhase) {
    tA.stats.foughtBeforeFinale = true;
    tB.stats.foughtBeforeFinale = true;
  }
  const hasShieldbearerTarget = (t: TributeState, allies?: TributeState[]): boolean =>
    Boolean(
      hasEvolvingTrait(t, 'shieldbearer') &&
        allies &&
        allies.some(
          (a) =>
            a.alive &&
            a.id !== t.id &&
            (a.criticalInjuries.length >= 1 ||
              a.id === t.bloodOathPartnerId ||
              isInRomanceWith(t, a))
        )
    );
  const oathBonusA =
    (tA.bloodOathPartnerId && allyPoolA?.some((a) => a.alive && a.id === tA.bloodOathPartnerId)
      ? 2
      : 0) + (hasShieldbearerTarget(tA, allyPoolA) ? 1.5 : 0);
  const oathBonusB =
    (tB.bloodOathPartnerId && allyPoolB?.some((a) => a.alive && a.id === tB.bloodOathPartnerId)
      ? 2
      : 0) + (hasShieldbearerTarget(tB, allyPoolB) ? 1.5 : 0);
  let comicComboBonusA = 0;
  let comicComboBonusB = 0;
  if (allyPoolA && allyPoolA.filter((a) => a.alive).length >= 2 && rollChance(0.5)) {
    const comboA = evaluateComicTeamCombo(state, allyPoolA, tB.name);
    if (comboA) {
      comicComboBonusA = comboA.bonus;
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: comboA.logText,
        involvedIds: [...comboA.involvedIds, tB.id],
      });
    }
  }
  if (allyPoolB && allyPoolB.filter((a) => a.alive).length >= 2 && rollChance(0.5)) {
    const comboB = evaluateComicTeamCombo(state, allyPoolB, tA.name);
    if (comboB) {
      comicComboBonusB = comboB.bonus;
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: comboB.logText,
        involvedIds: [...comboB.involvedIds, tA.id],
      });
    }
  }
  const hybridMonsterMode = isHybridMonsterTamerMode(state);
  if (hybridMonsterMode && (hasStandingMonsters(tA) || hasStandingMonsters(tB))) {
    const hybridRes = resolveHybridMonsterVanguard1v1(
      state,
      tA,
      tB,
      logs,
      () => nextId('log'),
      oathBonusA,
      oathBonusB,
      (t) => getCombatScore(t)
    );
    if (hybridRes.outcome === 'monster_defeated_tribute') {
      const seq = hybridRes.battle;
      const winner = seq.winner;
      const loser = seq.loser;
      const woundProb = getWoundProbability(seq.powerDiff);
      const takesCollateralWound = woundProb > 0 && rollChance(woundProb * 0.75);
      const finishContext = {
        attackerMonName: seq.winningMonName,
        attackerSpecies: seq.winningSpecies,
        defenderMonName: seq.losingLastMonName,
        moveName: seq.finishingMoveName,
        attackElement: seq.finishingElement,
      };

      if (takesCollateralWound) {
        const bodyPart = chooseWoundBodyPart(loser);
        const wInfo = generateMonsterElementWoundMessage({
          attackerMonName: seq.winningMonName,
          attackerSpecies: seq.winningSpecies,
          attackerOwner: winner.name,
          defenderMonName: seq.losingLastMonName,
          victim: loser,
          bodyPart,
          moveName: seq.finishingMoveName,
          attackElement: seq.finishingElement,
        });
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `${wInfo.message} Overwhelmed by ${winner.name}'s ${seq.winningMonName}, ${loser.name} collapses at ${winner.name}'s mercy!`,
          involvedIds: [winner.id, loser.id],
        });
        const inj: CriticalInjury = {
          id: nextId('inj'),
          kind: 'wound',
          bodyPart,
          woundType: wInfo.woundType,
          isBlunt: wInfo.isBlunt,
          isBandaged: false,
          halfDaysUnbandaged: 0,
          daysRemaining: getWoundDuration(loser.initialStr),
          causedById: winner.id,
        };
        applyCriticalInjury(state, loser, inj, logs, phaseLabel, undefined, true);
        if (loser.alive) {
          pendingSpares.push({
            loser,
            winner,
            winnerTeamIdAtFight: winner.teamId,
            winnerPartyMemberIdsAtFight:
              winner.teamId && state.teams[winner.teamId]
                ? [...state.teams[winner.teamId].memberIds]
                : [winner.id],
            weaponId: winner.weaponId,
            monsterFinishContext: finishContext,
          });
        } else {
          deadLosersCollector.push(loser);
        }
      } else {
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `${winner.name}'s ${seq.winningMonName} overwhelms ${loser.name} in direct combat, pinning ${loser.name} at ${winner.name}'s mercy!`,
          involvedIds: [winner.id, loser.id],
        });
        pendingSpares.push({
          loser,
          winner,
          winnerTeamIdAtFight: winner.teamId,
          winnerPartyMemberIdsAtFight:
            winner.teamId && state.teams[winner.teamId]
              ? [...state.teams[winner.teamId].memberIds]
              : [winner.id],
          weaponId: winner.weaponId,
          monsterFinishContext: finishContext,
          isMonsterTamerUnwounded: true,
        });
      }

      evaluateEvolvingTraitsAfterCombat(state, winner, loser, !loser.alive, logs);
      return { winner, loser, loserSurvivedWounded: loser.alive };
    }
    // Otherwise outcome === 'continue_to_tribute_pvp': fall seamlessly into direct tribute-vs-tribute combat below!
  } else if (state.config.arenaThemeId === 'monster_tamer' && !hybridMonsterMode) {
    const seq = resolveMonsterTamerPvP1v1Battle(
      state,
      tA,
      tB,
      logs,
      () => nextId('log'),
      oathBonusA,
      oathBonusB
    );
    const winner = seq.winner;
    const loser = seq.loser;
    const woundProb = getWoundProbability(seq.powerDiff);
    const takesCollateralWound = woundProb > 0 && rollChance(woundProb * 0.75);
    const finishContext = {
      attackerMonName: seq.winningMonName,
      attackerSpecies: seq.winningSpecies,
      defenderMonName: seq.losingLastMonName,
      moveName: seq.finishingMoveName,
      attackElement: seq.finishingElement,
    };

    if (takesCollateralWound) {
      const bodyPart = chooseWoundBodyPart(loser);
      const wInfo = generateMonsterElementWoundMessage({
        attackerMonName: seq.winningMonName,
        attackerSpecies: seq.winningSpecies,
        attackerOwner: winner.name,
        defenderMonName: seq.losingLastMonName,
        victim: loser,
        bodyPart,
        moveName: seq.finishingMoveName,
        attackElement: seq.finishingElement,
      });
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${wInfo.message} Out of standing monsters and badly injured, ${loser.name} collapses at ${winner.name}'s mercy!`,
        involvedIds: [winner.id, loser.id],
      });
      const inj: CriticalInjury = {
        id: nextId('inj'),
        kind: 'wound',
        bodyPart,
        woundType: wInfo.woundType,
        isBlunt: wInfo.isBlunt,
        isBandaged: false,
        halfDaysUnbandaged: 0,
        daysRemaining: getWoundDuration(loser.initialStr),
        causedById: winner.id,
      };
      applyCriticalInjury(state, loser, inj, logs, phaseLabel, undefined, true);
      if (loser.alive) {
        pendingSpares.push({
          loser,
          winner,
          winnerTeamIdAtFight: winner.teamId,
          winnerPartyMemberIdsAtFight:
            winner.teamId && state.teams[winner.teamId]
              ? [...state.teams[winner.teamId].memberIds]
              : [winner.id],
          weaponId: winner.weaponId,
          monsterFinishContext: finishContext,
        });
      } else {
        deadLosersCollector.push(loser);
      }
    } else {
      // All of loser's monsters are defeated — give the victor the choice to spare or execute them!
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `With ${loser.name}'s last standing monster (${seq.losingLastMonName}) knocked out by ${winner.name}'s ${seq.winningMonName}, ${loser.name} is left defenseless at ${winner.name}'s mercy!`,
        involvedIds: [winner.id, loser.id],
      });
      pendingSpares.push({
        loser,
        winner,
        winnerTeamIdAtFight: winner.teamId,
        winnerPartyMemberIdsAtFight:
          winner.teamId && state.teams[winner.teamId]
            ? [...state.teams[winner.teamId].memberIds]
            : [winner.id],
        weaponId: winner.weaponId,
        monsterFinishContext: finishContext,
        isMonsterTamerUnwounded: true,
      });
    }

    evaluateEvolvingTraitsAfterCombat(state, winner, loser, !loser.alive, logs);
    return { winner, loser, loserSurvivedWounded: loser.alive };
  }

  if (
    state.config.arenaThemeId === 'star_wars_tatooine' &&
    tA.alive &&
    tB.alive
  ) {
    runStarWarsPrePvpExchange(
      state,
      [tA],
      [tB],
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'Force-arc plasma burn',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel,
          undefined,
          true
        );
      },
      (v, causeDesc, atk) => {
        killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id);
        deadLosersCollector.push(v);
      }
    );
    if (!tA.alive || !tB.alive) {
      const preWinner = tA.alive ? tA : tB;
      const preLoser = tA.alive ? tB : tA;
      if (!preLoser.alive && !deadLosersCollector.includes(preLoser)) {
        deadLosersCollector.push(preLoser);
      }
      if (preWinner.alive) {
        evaluateEvolvingTraitsAfterCombat(state, preWinner, preLoser, !preLoser.alive, logs);
      }
      return { winner: preWinner, loser: preLoser, loserSurvivedWounded: false };
    }
  }

  if (
    state.config.arenaThemeId === 'star_trek_enterprise' &&
    tA.alive &&
    tB.alive
  ) {
    let preStunPair: { winner: TributeState; loser: TributeState } | null = null;
    runStarTrekPrePvpExchange(
      state,
      [tA],
      [tB],
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'cloaked ambush slash',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel,
          undefined,
          true
        );
      },
      (w, l) => {
        preStunPair = { winner: w, loser: l };
      }
    );
    if (preStunPair) {
      const { winner: sw, loser: sl } = preStunPair as { winner: TributeState; loser: TributeState };
      pendingSpares.push({
        loser: sl,
        winner: sw,
        winnerTeamIdAtFight: sw.teamId,
        winnerPartyMemberIdsAtFight:
          sw.teamId && state.teams[sw.teamId] ? [...state.teams[sw.teamId].memberIds] : [sw.id],
        weaponId: sw.weaponId,
        isStarTrekStunned: true,
      });
      evaluateEvolvingTraitsAfterCombat(state, sw, sl, false, logs);
      return { winner: sw, loser: sl, loserSurvivedWounded: true };
    }
    if (!tA.alive || !tB.alive) {
      const preWinner = tA.alive ? tA : tB;
      const preLoser = tA.alive ? tB : tA;
      if (!preLoser.alive && !deadLosersCollector.includes(preLoser)) {
        deadLosersCollector.push(preLoser);
      }
      if (preWinner.alive) {
        evaluateEvolvingTraitsAfterCombat(state, preWinner, preLoser, !preLoser.alive, logs);
      }
      return { winner: preWinner, loser: preLoser, loserSurvivedWounded: false };
    }
  }

  if (
    state.config.arenaThemeId === 'shreks_swamp' &&
    tA.alive &&
    tB.alive
  ) {
    const shrekRes = runShrekPrePvpExchange(
      state,
      [tA],
      [tB],
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'fairytale ambush slash',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel,
          undefined,
          true
        );
      },
      true
    );
    if (shrekRes.truceTriggered) {
      return { winner: tA, loser: tB, loserSurvivedWounded: true };
    }
    if (shrekRes.stunPair) {
      const { winner: sw, loser: sl } = shrekRes.stunPair;
      pendingSpares.push({
        loser: sl,
        winner: sw,
        winnerTeamIdAtFight: sw.teamId,
        winnerPartyMemberIdsAtFight:
          sw.teamId && state.teams[sw.teamId] ? [...state.teams[sw.teamId].memberIds] : [sw.id],
        weaponId: sw.weaponId,
        isStarTrekStunned: true,
      });
      evaluateEvolvingTraitsAfterCombat(state, sw, sl, false, logs);
      return { winner: sw, loser: sl, loserSurvivedWounded: true };
    }
    if (!tA.alive || !tB.alive) {
      const preWinner = tA.alive ? tA : tB;
      const preLoser = tA.alive ? tB : tA;
      if (!preLoser.alive && !deadLosersCollector.includes(preLoser)) {
        deadLosersCollector.push(preLoser);
      }
      if (preWinner.alive) {
        evaluateEvolvingTraitsAfterCombat(state, preWinner, preLoser, !preLoser.alive, logs);
      }
      return { winner: preWinner, loser: preLoser, loserSurvivedWounded: false };
    }
  }

  if (
    state.config.arenaThemeId === 'mortal_kombat_outworld' &&
    tA.alive &&
    tB.alive
  ) {
    runMortalKombatPrePvpExchange(
      state,
      [tA],
      [tB],
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'kombat impact wound',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel,
          undefined,
          true
        );
      }
    );
  }

  if (
    state.config.arenaThemeId === 'dune_arrakis' &&
    tA.alive &&
    tB.alive
  ) {
    const dunePre = runDunePreCombatCheck(
      state,
      tA,
      tB,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (victim, cause, killerId, targetLogs) => {
        killTribute(state, victim, cause, phaseLabel, targetLogs, killerId ?? undefined);
        if (!victim.alive) deadLosersCollector.push(victim);
      },
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: causeDesc,
            bodyPart: bp,
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: getWoundDuration(v.initialStr),
            causedById: undefined,
          },
          logs,
          phaseLabel,
          undefined,
          true
        );
      }
    );
    if (dunePre === 'detonated') {
      return { winner: tA, loser: tB, loserSurvivedWounded: false };
    }
    if (dunePre === 'fled') {
      return { winner: tA, loser: tB, loserSurvivedWounded: true };
    }
    if (!tA.alive || !tB.alive) {
      const preWinner = tA.alive ? tA : tB;
      const preLoser = tA.alive ? tB : tA;
      if (!preLoser.alive && !deadLosersCollector.includes(preLoser)) {
        deadLosersCollector.push(preLoser);
      }
      return { winner: preWinner, loser: preLoser, loserSurvivedWounded: false };
    }
  }

  if (
    state.config.arenaThemeId === 'fallout_wasteland' &&
    tA.alive &&
    tB.alive
  ) {
    const foPre = runFalloutPreCombatCheck(
      state,
      tA,
      tB,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (victim, cause, killerId, targetLogs) => {
        killTribute(state, victim, cause, phaseLabel, targetLogs, killerId ?? undefined);
        if (!victim.alive) deadLosersCollector.push(victim);
      },
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: causeDesc,
            bodyPart: bp,
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: getWoundDuration(v.initialStr),
            causedById: undefined,
          },
          logs,
          phaseLabel,
          undefined,
          true
        );
      }
    );
    if (foPre === 'fled') {
      return { winner: tA, loser: tB, loserSurvivedWounded: true };
    }
    if (!tA.alive || !tB.alive) {
      const preWinner = tA.alive ? tA : tB;
      const preLoser = tA.alive ? tB : tA;
      if (!preLoser.alive && !deadLosersCollector.includes(preLoser)) {
        deadLosersCollector.push(preLoser);
      }
      return { winner: preWinner, loser: preLoser, loserSurvivedWounded: false };
    }
  }

  if (
    state.config.arenaThemeId === 'zelda_hyrule' &&
    tA.alive &&
    tB.alive
  ) {
    const hyPre = runHyrulePreCombatCheck(
      state,
      tA,
      tB,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (victim, cause, killerId, targetLogs) => {
        killTribute(state, victim, cause, phaseLabel, targetLogs, killerId ?? undefined);
        if (!victim.alive) deadLosersCollector.push(victim);
      },
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: causeDesc,
            bodyPart: bp,
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: getWoundDuration(v.initialStr),
            causedById: undefined,
          },
          logs,
          phaseLabel,
          undefined,
          true
        );
      }
    );
    if (hyPre === 'fled') {
      return { winner: tA, loser: tB, loserSurvivedWounded: true };
    }
    if (!tA.alive || !tB.alive) {
      const preWinner = tA.alive ? tA : tB;
      const preLoser = tA.alive ? tB : tA;
      if (!preLoser.alive && !deadLosersCollector.includes(preLoser)) {
        deadLosersCollector.push(preLoser);
      }
      return { winner: preWinner, loser: preLoser, loserSurvivedWounded: false };
    }
  }

  for (let exchangeRound = 0; exchangeRound < 4; exchangeRound++) {
    if (!tA.alive || !tB.alive || areCombatantsAllied(tA, tB)) break;
    const shrekBountyBonusA =
      state.config.arenaThemeId === 'shreks_swamp' && tB.biomeState?.shrekFarquaadBounty ? 1.5 : 0;
    const shrekBountyBonusB =
      state.config.arenaThemeId === 'shreks_swamp' && tA.biomeState?.shrekFarquaadBounty ? 1.5 : 0;
    const mkLuckDeltaA =
      state.config.arenaThemeId === 'mortal_kombat_outworld'
        ? getMortalKombatCombatBonus(tA, state, false) - getMortalKombatCombatBonus(tA, null, false)
        : 0;
    const mkLuckDeltaB =
      state.config.arenaThemeId === 'mortal_kombat_outworld'
        ? getMortalKombatCombatBonus(tB, state, false) - getMortalKombatCombatBonus(tB, null, false)
        : 0;
    const springfieldMatchupA =
      state.config.arenaThemeId === 'springfield' ? getSpringfieldMatchupBonus(tA, tB) : 0;
    const springfieldMatchupB =
      state.config.arenaThemeId === 'springfield' ? getSpringfieldMatchupBonus(tB, tA) : 0;
    const duneMatchupA =
      state.config.arenaThemeId === 'dune_arrakis' ? getDuneMatchupBonus(tA, tB) : 0;
    const duneMatchupB =
      state.config.arenaThemeId === 'dune_arrakis' ? getDuneMatchupBonus(tB, tA) : 0;
    const foMatchupA =
      state.config.arenaThemeId === 'fallout_wasteland' ? getFalloutMatchupBonus(tA, tB) : 0;
    const foMatchupB =
      state.config.arenaThemeId === 'fallout_wasteland' ? getFalloutMatchupBonus(tB, tA) : 0;
    const hyMatchupA =
      state.config.arenaThemeId === 'zelda_hyrule' ? getHyruleMatchupBonus(tA, tB) : 0;
    const hyMatchupB =
      state.config.arenaThemeId === 'zelda_hyrule' ? getHyruleMatchupBonus(tB, tA) : 0;
    const scoreA =
      getCombatScore(tA) + getMatchupWeaponTraitBonus(tA, tB) + oathBonusA + comicComboBonusA + shrekBountyBonusA + mkLuckDeltaA + springfieldMatchupA + duneMatchupA + foMatchupA + hyMatchupA;
    const scoreB =
      getCombatScore(tB) + getMatchupWeaponTraitBonus(tB, tA) + oathBonusB + comicComboBonusB + shrekBountyBonusB + mkLuckDeltaB + springfieldMatchupB + duneMatchupB + foMatchupB + hyMatchupB;
    if (exchangeRound === 0) {
      consumeComicWeaknessExploit(tA, tB, logs, () => nextId('log'));
      consumeComicWeaknessExploit(tB, tA, logs, () => nextId('log'));
    }
    const diff = scoreA - scoreB;
    const aWins = rollChance(getWinProbability(diff));

    const winner = aWins ? tA : tB;
    const loser = aWins ? tB : tA;
    const loserAllyPool = aWins ? allyPoolB : allyPoolA;
    const winnerDiff = aWins ? diff : -diff;
    const rawWoundProb = getWoundProbability(winnerDiff);
    const lethalitySetting = state.config.combatLethality ?? 'normal';
    const woundProb =
      lethalitySetting === 'low'
        ? Math.min(0.85, rawWoundProb * 1.65)
        : lethalitySetting === 'brutal'
        ? rawWoundProb * 0.35
        : rawWoundProb;

    const winnerWeapon = WEAPONS[winner.weaponId] || WEAPONS.fists;
    const loserWeapon = WEAPONS[loser.weaponId] || WEAPONS.fists;

    const loserSurvivesWounded = woundProb > 0 && rollChance(woundProb);
    const winnerWounded = woundProb > 0 && rollChance(woundProb);

    // Energy shields shatter to prevent BOTH wounding/downing strikes AND lethal blows in the first place!
    if (
      exchangeRound < 3 &&
      tryConsumeCombatEnergyShield(
        state,
        winner,
        loser,
        winnerWeapon,
        logs,
        loserSurvivesWounded
      )
    ) {
      continue;
    }

  const winnerInActiveHaloVeh =
    state.config.arenaThemeId === 'halo_ring' &&
    isTributeFightingInHaloVehicle(state, winner);
  const loserInActiveHaloVeh =
    state.config.arenaThemeId === 'halo_ring' &&
    isTributeFightingInHaloVehicle(state, loser);
  const winnerInActiveMadMaxVeh =
    state.config.arenaThemeId === 'mad_max' &&
    getActiveCombatMadMaxVehicle(state, winner) !== null;
  const loserInActiveMadMaxVeh =
    state.config.arenaThemeId === 'mad_max' &&
    getActiveCombatMadMaxVehicle(state, loser) !== null;
  const winnerInActiveStarWarsVeh =
    state.config.arenaThemeId === 'star_wars_tatooine' &&
    getActiveCombatStarWarsVehicle(state, winner) !== null;
  const loserInActiveStarWarsVeh =
    state.config.arenaThemeId === 'star_wars_tatooine' &&
    getActiveCombatStarWarsVehicle(state, loser) !== null;

  // Pre-build counter-wound info so it can be combined into the SAME message in logical order
  // (Skip personal flesh counter-wounds when the winner is inside an armored Halo, Wasteland, or Star Wars vehicle,
  // or when the winner's Energy Shield shatters to prevent the counter-wound!)
  const counterWound =
    winnerWounded &&
    !winnerInActiveHaloVeh &&
    !winnerInActiveMadMaxVeh &&
    !winnerInActiveStarWarsVeh &&
    !tryConsumeCombatEnergyShield(state, loser, winner, loserWeapon, logs, true)
      ? (() => {
          const bp = chooseWoundBodyPart(winner);
          const wInfo = generateWoundMessage(loser, winner, loserWeapon, bp, state.config.arenaThemeId);
          return { bodyPart: bp, wInfo };
        })()
      : null;

  const activeTheme = getArenaTheme(state.config.arenaThemeId);
  const activeFinalDef = state.finalEventType
    ? activeTheme.finalEvents.find((fe) => fe.id === state.finalEventType) ?? null
    : null;
  const isClassicBiome = !state.config.arenaThemeId || state.config.arenaThemeId === 'classic';
  const hasFinalEdgeHazard = activeFinalDef
    ? Boolean(activeFinalDef.hasEdgeHazard)
    : isClassicBiome &&
      (state.finalEventType === 'mutts' ||
        state.finalEventType === 'lizard_mutts' ||
        state.finalEventType === 'flood');
  let loserActuallySurvivedWounded = loserSurvivesWounded;

  const winnerHaloVeh = winnerInActiveHaloVeh ? getTributeHaloVehicle(state, winner) : null;
  const loserHaloVehRaw = loserInActiveHaloVeh ? getTributeHaloVehicle(state, loser) : null;
  const loserHaloVeh =
    loserHaloVehRaw && loserHaloVehRaw.instance.uid !== winnerHaloVeh?.instance.uid
      ? loserHaloVehRaw
      : null;
  const winnerMadMaxVeh = winnerInActiveMadMaxVeh ? getTributeMadMaxVehicle(state, winner) : null;
  const loserMadMaxVehRaw = loserInActiveMadMaxVeh ? getTributeMadMaxVehicle(state, loser) : null;
  const loserMadMaxVeh =
    loserMadMaxVehRaw && loserMadMaxVehRaw.instance.uid !== winnerMadMaxVeh?.instance.uid
      ? loserMadMaxVehRaw
      : null;
  const winnerSwVeh = winnerInActiveStarWarsVeh ? getTributeStarWarsVehicle(state, winner) : null;
  const loserSwVehRaw = loserInActiveStarWarsVeh ? getTributeStarWarsVehicle(state, loser) : null;
  const loserSwVeh =
    loserSwVehRaw && loserSwVehRaw.instance.uid !== winnerSwVeh?.instance.uid
      ? loserSwVehRaw
      : null;
  if (loserHaloVeh) {
    const winnerEntityLabel = formatHaloCombatEntityName(state, winner);
    const dmgRes = applyHaloVehicleDamage(
      state,
      loserHaloVeh.instance,
      1,
      !loserSurvivesWounded,
      winnerInActiveHaloVeh ? winnerEntityLabel : `${winner.name}'s ${winnerWeapon.name}`,
      logs,
      () => nextId('log'),
      (v, c, k) => {
        killTribute(state, v, c, phaseLabel, logs, k ?? winner.id);
        deadLosersCollector.push(v);
      },
      (v, wDesc, isSev) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: isSev ? 'deep blast wound' : 'shrapnel wound',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: wDesc,
          },
          logs,
          phaseLabel,
          undefined,
          true
        );
        if (v.alive && isSev) {
          pendingSpares.push({
            loser: v,
            winner,
            winnerTeamIdAtFight: winner.teamId,
            winnerPartyMemberIdsAtFight:
              winner.teamId && state.teams[winner.teamId]
                ? [...state.teams[winner.teamId].memberIds]
                : [winner.id],
            weaponId: winner.weaponId,
          });
        } else if (!v.alive) {
          deadLosersCollector.push(v);
        }
      }
    );
    if (loser.alive) {
      loserActuallySurvivedWounded = true;
    } else if (!dmgRes.exploded) {
      deadLosersCollector.push(loser);
    }
  } else if (loserMadMaxVeh) {
    const winnerEntityLabel = formatMadMaxCombatEntityName(state, winner);
    const dmgAmt = !loserSurvivesWounded ? 1 : 1;
    const dmgRes = applyMadMaxVehicleDamage(
      state,
      loserMadMaxVeh.instance,
      dmgAmt,
      winner,
      winnerInActiveMadMaxVeh ? winnerEntityLabel : `${winner.name}'s ${winnerWeapon.name}`,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'fiery wreck shrapnel wound',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel,
          undefined,
          true
        );
        if (!v.alive) {
          deadLosersCollector.push(v);
        }
      },
      (v, causeDesc, atk) => {
        killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id ?? winner.id);
        deadLosersCollector.push(v);
      }
    );
    if (loser.alive) {
      loserActuallySurvivedWounded = true;
    } else if (!dmgRes.destroyed) {
      deadLosersCollector.push(loser);
    }
  } else if (loserSwVeh) {
    const winnerEntityLabel = formatStarWarsCombatEntityName(state, winner);
    const dmgRes = applyStarWarsVehicleDamage(
      state,
      loserSwVeh.instance,
      1,
      winner,
      winnerInActiveStarWarsVeh ? winnerEntityLabel : `${winner.name}'s ${winnerWeapon.name}`,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'plasma shrapnel burn',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel,
          undefined,
          true
        );
        if (!v.alive) {
          deadLosersCollector.push(v);
        }
      },
      (v, causeDesc, atk) => {
        killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id ?? winner.id);
        deadLosersCollector.push(v);
      }
    );
    if (loser.alive) {
      loserActuallySurvivedWounded = true;
    } else if (!dmgRes.destroyed) {
      deadLosersCollector.push(loser);
    }
  } else if (!loserSurvivesWounded) {
    if (
      state.config.arenaThemeId === 'star_trek_enterprise' &&
      tryStarTrekPhaserStun(state, winner, loser, winnerWeapon.id, logs, () => Math.random(), () => nextId('log'))
    ) {
      loserActuallySurvivedWounded = true;
      pendingSpares.push({
        loser,
        winner,
        winnerTeamIdAtFight: winner.teamId,
        winnerPartyMemberIdsAtFight:
          winner.teamId && state.teams[winner.teamId]
            ? [...state.teams[winner.teamId].memberIds]
            : [winner.id],
        weaponId: winner.weaponId,
        isStarTrekStunned: true,
      });
    } else if (
      state.config.arenaThemeId === 'matrix_construct' &&
      (tryMatrixBulletTimeDodge(state, winner, loser, winnerWeapon, logs, () => Math.random(), () => nextId('log')) ||
        tryMatrixLethalSave(state, winner, loser, winnerWeapon, logs, () => Math.random(), () => nextId('log')))
    ) {
      loserActuallySurvivedWounded = true;
    } else if (
      state.config.arenaThemeId === 'dune_arrakis' &&
      tryDuneCombatSave(state, winner, loser, winnerWeapon, logs, () => Math.random(), () => nextId('log'), true)
    ) {
      loserActuallySurvivedWounded = true;
    } else if (
      state.config.arenaThemeId === 'fallout_wasteland' &&
      tryFalloutCombatSave(state, winner, loser, winnerWeapon, logs, () => Math.random(), () => nextId('log'), (t) => {
        const nextTags = getFalloutTributeTags(t);
        t.biomeTags = nextTags.length > 0 ? nextTags : undefined;
      })
    ) {
      loserActuallySurvivedWounded = true;
    } else if (
      state.config.arenaThemeId === 'zelda_hyrule' &&
      tryHyruleDeathSave(
        state,
        loser,
        `${winner.name}’s ${winnerWeapon.name}`,
        winner,
        logs,
        () => Math.random(),
        () => nextId('log'),
        (t) => {
          const nextTags = getHyruleTributeTags(t);
          t.biomeTags = nextTags.length > 0 ? nextTags : undefined;
        }
      )
    ) {
      loserActuallySurvivedWounded = true;
    } else if (
      state.config.arenaThemeId === 'alcatraz_prison' &&
      (loser.location === 'lake' || loser.location === 'field') &&
      (loser.biomeState?.escapeRaftParts ?? 0) >= 3 &&
      !loser.biomeState?.escapeRaftUsed
    ) {
      if (loser.biomeState) loser.biomeState.escapeRaftUsed = true;
      loserActuallySurvivedWounded = true;
      const lp = getPronouns(loser);
      const fromPerimeter = loser.location === 'field';
      const escapeDest: LocationId = fromPerimeter ? 'lake' : Math.random() < 0.6 ? 'forest' : 'cornucopia';
      loser.location = escapeDest;
      if (loser.teamId && state.teams[loser.teamId] && state.teams[loser.teamId].memberIds.length === 1) {
        state.teams[loser.teamId].location = escapeDest;
      }
        logs.push({
        id: nextId('log'),
        category: 'combat',
        text: fromPerimeter
          ? `RAINCOAT RAFT ESCAPE! Cornered by ${winner.name} along the Watchtower Recreation Yard seawall, ${loser.name} drops over the razor-wire embankment and paddles into the freezing bay mist atop ${lp.poss} Raincoat Escape Raft (3/3)—slipping out of ${winner.name}’s reach alive!`
          : `RAINCOAT RAFT ESCAPE! Cornered by ${winner.name} on the Foggy Bay Cliffs & Dock, ${loser.name} kicks off into the freezing bay fog atop ${lp.poss} Raincoat Escape Raft (3/3)—slipping out of ${winner.name}’s reach and washing ashore near ${getArenaTheme(state.config.arenaThemeId).locationNarrativeLabels[escapeDest]} alive!`,
        involvedIds: [winner.id, loser.id],
      });
    } else if (
      state.config.arenaThemeId === 'abandoned_waterpark' &&
      !state.finalEventOccurred &&
      !state.inFinalePhase &&
      loser.location === 'lake' &&
      !loser.biomeState?.waterparkSlideEscapeUsed
    ) {
      if (!loser.biomeState) loser.biomeState = {};
      loser.biomeState.waterparkSlideEscapeUsed = true;
      loserActuallySurvivedWounded = true;
      const lp = getPronouns(loser);
      const escapeDest: LocationId = Math.random() < 0.5 ? 'forest' : 'field';
      loser.location = escapeDest;
      loser.teleportedAwayThisAction = true;
      if (loser.teamId && state.teams[loser.teamId] && state.teams[loser.teamId].memberIds.length === 1) {
        state.teams[loser.teamId].location = escapeDest;
      }
      logs.push({
        id: nextId('log'),
        category: 'combat',
        locationId: 'lake',
        text: `WATERSLIDE CHUTE ESCAPE! Cornered by ${winner.name} beside the Stagnant Wave-Pool & Slides, ${loser.name} hurls ${lp.refl} headfirst down a dry enclosed fiberglass tube—shooting out near ${getArenaTheme(state.config.arenaThemeId).locationNarrativeLabels[escapeDest]} battered but alive!`,
        involvedIds: [winner.id, loser.id],
      });
    } else if (
      state.config.arenaThemeId === 'fiftieth_hunger_games' &&
      tryQuell50ForcefieldRebound(
        state,
        loser,
        winner,
        logs,
        () => nextId('log'),
        Math.random,
        (v, cause, killerId) =>
          killTribute(state, v, cause, phaseLabel, logs, killerId ?? undefined)
      )
    ) {
      // Winner was eliminated by their own rebounded attack off the invisible Quarter Quell forcefield!
    } else if (
      state.config.arenaThemeId === 'fnaf_pizzeria' &&
      tryFnafVentCombatEscape(state, loser, winner, logs, {
        kill: (v, cause, killerId) => killTribute(state, v, cause, phaseLabel, logs, killerId ?? undefined),
        injure: (v, kind, makeText, loc) => {
          const bp = chooseWoundBodyPart(v);
          const msg = makeText(bp);
          logs.push({ id: nextId('log'), category: 'hazard', locationId: loc ?? v.location, text: msg, involvedIds: [v.id] });
          applyCriticalInjury(
            state,
            v,
            {
              id: nextId('inj'),
              kind: 'wound',
              bodyPart: bp,
              woundType: kind === 'blunt' ? 'blunt trauma' : kind === 'burn' ? 'burn' : 'laceration',
              isBlunt: kind === 'blunt',
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: getWoundDuration(v.initialStr),
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        },
        makeEntryId: () => nextId('log'),
      })
    ) {
      if (loser.teamId && state.teams[loser.teamId] && state.teams[loser.teamId].memberIds.length === 1) {
        state.teams[loser.teamId].location = loser.location;
      }
      loserActuallySurvivedWounded = true;
    } else if (
      state.config.arenaThemeId === 'willy_wonka_factory' &&
      tryWonkaFizzyLiftingEscape(state, loser, winner, logs, {
        kill: (v, cause, killerId) => killTribute(state, v, cause, phaseLabel, logs, killerId ?? undefined),
        injure: (v, kind, makeText) => {
          const bp = chooseWoundBodyPart(v);
          const msg = makeText(bp);
          logs.push({ id: nextId('log'), category: 'hazard', locationId: v.location, text: msg, involvedIds: [v.id] });
          applyCriticalInjury(
            state,
            v,
            {
              id: nextId('inj'),
              kind: 'wound',
              bodyPart: bp,
              woundType: kind === 'blunt' ? 'blunt trauma' : kind === 'burn' ? 'burn' : 'laceration',
              isBlunt: kind === 'blunt',
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: getWoundDuration(v.initialStr),
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        },
        makeEntryId: () => nextId('log'),
      })
    ) {
      if (loser.alive) {
        if (loser.teamId && state.teams[loser.teamId] && state.teams[loser.teamId].memberIds.length === 1) {
          state.teams[loser.teamId].location = loser.location;
        }
        loserActuallySurvivedWounded = true;
      }
    } else if (tryDynamicLethalSave(state, winner, loser, loserAllyPool, logs)) {
      loserActuallySurvivedWounded = true;
    } else if (
      !trySelfSacrificeIntercept(
        state,
        winner,
        loser,
        loserAllyPool,
        logs,
        phaseLabel,
        deadLosersCollector,
        'combat'
      )
    ) {
      const blow = generateKillBlowMessage(winner, loser, winnerWeapon, {
        finalEventType: state.finalEventType,
        arenaThemeId: state.config.arenaThemeId,
      });
      maybeRecordGruesomeKillBadDeed(winner, loser, blow);
      const blowLead = lowercaseClauseLead(blow.message);
      const cwLead = counterWound ? lowercaseClauseLead(counterWound.wInfo.message) : '';
      const combinedText = counterWound
        ? pickRandom([
            `In the middle of the fight, ${cwLead} Fighting through the pain, ${blowLead}`,
            `Before going down, ${cwLead} Right after, ${blowLead}`,
            `${counterWound.wInfo.message} Even hurt, ${blowLead}`,
          ])
        : blow.message;
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: combinedText,
        involvedIds: expandHaloVehicleInvolvedIds(state, [winner, loser]),
      });
      killTribute(state, loser, blow.causeOfDeath, phaseLabel, logs, winner.id);
      if (!loser.alive) {
        deadLosersCollector.push(loser);
        if (state.config.arenaThemeId === 'dune_arrakis') {
          onDuneCombatKill(state, winner, loser, logs, () => Math.random(), () => nextId('log'));
        } else if (state.config.arenaThemeId === 'fallout_wasteland') {
          onFalloutCombatKill(state, winner, loser, logs, () => Math.random(), () => nextId('log'));
        } else if (state.config.arenaThemeId === 'zelda_hyrule') {
          onHyruleCombatKill(state, winner, loser, logs, () => Math.random(), () => nextId('log'));
        } else if (state.config.arenaThemeId === 'archipelago') {
          onArchipelagoCombatKill(state, winner, loser, logs, () => nextId('log'));
        }
      } else if (areCombatantsAllied(winner, loser, state)) {
        // Loser was killed and immediately reanimated onto winner's side (e.g. Black Lantern Minion) — combat ends!
        return { winner, loser, loserSurvivedWounded: false };
      } else {
        loserActuallySurvivedWounded = true;
      }
    } else if (counterWound) {
      // Self-sacrifice intercepted the kill, so log the counter-wound cleanly
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `During the clash, ${lowercaseClauseLead(counterWound.wInfo.message)}`,
        involvedIds: [loser.id, winner.id],
      });
    }
  } else {
    const isBloodbath = phaseLabel === 'The Bloodbath';
    const bodyPart = chooseWoundBodyPart(loser);
    const wInfo = generateWoundMessage(winner, loser, winnerWeapon, bodyPart, state.config.arenaThemeId);
    const fellOffFinalHazard = hasFinalEdgeHazard && rollChance(0.25);

    if (fellOffFinalHazard) {
      loserActuallySurvivedWounded = false;
      const lp = getPronouns(loser);
      const cornLabel = activeTheme.locationNarrativeLabels.cornucopia;
      const hazardFallTail = !isClassicBiome && activeFinalDef?.edgeHazardSlipTail
        ? activeFinalDef.edgeHazardSlipTail(loser.name, lp.obj, cornLabel)
        : !isClassicBiome && activeFinalDef?.edgeHazardNoun
        ? `Wounded and off balance, ${loser.name} slips off the edge of ${cornLabel} and falls straight into ${activeFinalDef.edgeHazardNoun} below.`
        : state.finalEventType === 'lizard_mutts'
        ? `Wounded and off balance, ${loser.name} slips off the edge of the Cornucopia and falls straight into the pack of lizard mutts below.`
        : state.finalEventType === 'mutts'
        ? `Wounded and off balance, ${loser.name} slips off the edge of the Cornucopia and falls straight into the pack of mutts below.`
        : `Wounded and off balance, ${loser.name} slips off the edge of the Cornucopia into the rising water, where the hungry fish tear ${lp.obj} apart.`;
      const wLead = lowercaseClauseLead(wInfo.message);
      const cwLead = counterWound ? lowercaseClauseLead(counterWound.wInfo.message) : '';
      const combinedText = counterWound
        ? pickRandom([
            `Before falling, ${cwLead} Right after, ${wLead} ${hazardFallTail}`,
            `During the fight, ${cwLead} Even hurt, ${wLead} ${hazardFallTail}`,
          ])
        : `${wInfo.message} ${hazardFallTail}`;
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: combinedText,
        involvedIds: expandHaloVehicleInvolvedIds(state, [winner, loser]),
      });
      const causeOfDeath = !isClassicBiome && activeFinalDef?.edgeHazardCauseNoun
        ? `wounded by ${winner.name} and fell into ${activeFinalDef.edgeHazardCauseNoun}`
        : state.finalEventType === 'lizard_mutts'
        ? `wounded by ${winner.name} and fell into the lizard mutts`
        : state.finalEventType === 'mutts'
        ? `wounded by ${winner.name} and fell into the mutts`
        : `wounded by ${winner.name} and fell into the flooded water with the fish`;
      killTribute(state, loser, causeOfDeath, phaseLabel, logs, winner.id);
      if (!loser.alive) {
        deadLosersCollector.push(loser);
      }
    } else {
      const downedTail = isBloodbath
        ? pickRandom([
            `${loser.name} drops to the ground, hurt and unable to keep fighting.`,
            `${loser.name} falls hard to the dirt, out of the fight.`,
            `${loser.name} hits the ground, bleeding and unable to keep going.`,
          ])
        : pickRandom([
            `${loser.name} drops to the ground, hurt and unable to keep fighting.`,
            `${loser.name} falls hard to the dirt, out of the fight.`,
            `Badly hurt, ${loser.name} falls to ${getPronouns(loser).poss} knees at ${winner.name}'s mercy.`,
            `${loser.name} hits the ground, bleeding and unable to keep going.`,
          ]);
      const wLead = lowercaseClauseLead(wInfo.message);
      const cwLead = counterWound ? lowercaseClauseLead(counterWound.wInfo.message) : '';
      const combinedText = counterWound
        ? rollChance(0.5)
          ? pickRandom([
              `During the fight, ${cwLead} Right after, ${wLead} ${downedTail}`,
              `Before going down, ${cwLead} Even hurt, ${wLead} ${downedTail}`,
            ])
          : pickRandom([
              `${wInfo.message} ${downedTail} As ${getPronouns(loser).subj} ${v(loser, 'falls', 'fall')}, ${cwLead}`,
              `${wInfo.message} ${downedTail} From the ground, ${getPronouns(loser).subj} ${v(loser, 'strikes', 'strike')} back—${cwLead}`,
            ])
        : `${wInfo.message} ${downedTail}`;
      if (
        state.config.arenaThemeId === 'matrix_construct' &&
        tryMatrixBulletTimeDodge(state, winner, loser, winnerWeapon, logs, () => Math.random(), () => nextId('log'))
      ) {
        loserActuallySurvivedWounded = true;
      } else if (
        state.config.arenaThemeId === 'dune_arrakis' &&
        tryDuneCombatSave(state, winner, loser, winnerWeapon, logs, () => Math.random(), () => nextId('log'), false)
      ) {
        loserActuallySurvivedWounded = true;
      } else {
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: combinedText,
          involvedIds: expandHaloVehicleInvolvedIds(state, [winner, loser]),
        });
        if (winnerWeapon.inflictsPoisonOnly) {
          inflictBlowdartPoisonInjury(state, winner, loser, logs, phaseLabel, true);
        } else {
          const inj: CriticalInjury = {
            id: nextId('inj'),
            kind: 'wound',
            bodyPart,
            woundType: wInfo.woundType,
            isBlunt: wInfo.isBlunt,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: getWoundDuration(loser.initialStr),
            causedById: winner.id,
          };
          const stillAlive = applyCriticalInjury(state, loser, inj, logs, phaseLabel, undefined, true);
          if (stillAlive) {
            tryApplyPoisonFromWeaponWound(state, winner, loser, logs, phaseLabel);
            trySpringfieldToxicMelee(state, winner, loser, logs, () => Math.random(), () => nextId('log'), (v, causeDesc) => {
              applyCriticalInjury(
                state,
                v,
                {
                  id: nextId('inj'),
                  kind: 'poison',
                  daysRemaining: 2,
                  causedById: winner.id,
                  causedByName: causeDesc,
                  poisonStatPenalties: ['str', 'dex'],
                },
                logs,
                phaseLabel,
                undefined,
                true
              );
            });
            if (state.config.arenaThemeId === 'fnaf_pizzeria' && loser.alive && wInfo.isBlunt) {
              checkSpringlockFailure(state, loser, 'blunt_hit', logs, {
                kill: (v, cause, killerId) => killTribute(state, v, cause, phaseLabel, logs, killerId ?? undefined),
                injure: (v, kind, makeText, loc) => {
                  const bp = chooseWoundBodyPart(v);
                  const msg = makeText(bp);
                  logs.push({ id: nextId('log'), category: 'hazard', locationId: loc ?? v.location, text: msg, involvedIds: [v.id] });
                  applyCriticalInjury(
                    state,
                    v,
                    {
                      id: nextId('inj'),
                      kind: 'wound',
                      bodyPart: bp,
                      woundType: kind === 'blunt' ? 'crushed springlock wound' : 'laceration',
                      isBlunt: kind === 'blunt',
                      isBandaged: false,
                      halfDaysUnbandaged: 0,
                      daysRemaining: getWoundDuration(v.initialStr),
                    },
                    logs,
                    phaseLabel,
                    undefined,
                    true
                  );
                },
                makeEntryId: () => nextId('log'),
              });
              if (!loser.alive) deadLosersCollector.push(loser);
            }
          }
        }
      }
      if (loser.alive && !areCombatantsAllied(winner, loser, state)) {
        const isUnderdog = (loser.powerLevel ?? 0) <= 3 && (winner.powerLevel ?? 0) >= 6;
        recordPowerEvolutionTrigger(
          state,
          loser,
          isUnderdog ? 'underdog_clash' : 'survived_wound',
          `surviving a brutal clash with ${winner.name}`
        );
        pendingSpares.push({
          loser,
          winner,
          winnerTeamIdAtFight: winner.teamId,
          winnerPartyMemberIdsAtFight:
            winner.teamId && state.teams[winner.teamId]
              ? [...state.teams[winner.teamId].memberIds]
              : [winner.id],
          weaponId: winner.weaponId,
        });
      } else if (!loser.alive) {
        deadLosersCollector.push(loser);
      }
    }
  }

  if (counterWound) {
    if (loserWeapon.inflictsPoisonOnly) {
      inflictBlowdartPoisonInjury(state, loser, winner, logs, phaseLabel, true);
    } else {
      const inj: CriticalInjury = {
        id: nextId('inj'),
        kind: 'wound',
        bodyPart: counterWound.bodyPart,
        woundType: counterWound.wInfo.woundType,
        isBlunt: counterWound.wInfo.isBlunt,
        isBandaged: false,
        halfDaysUnbandaged: 0,
        daysRemaining: getWoundDuration(winner.initialStr),
        causedById: loser.id,
      };
      const winnerStillAlive = applyCriticalInjury(
        state,
        winner,
        inj,
        logs,
        phaseLabel,
        undefined,
        true
      );
      if (winnerStillAlive) {
        tryApplyPoisonFromWeaponWound(state, loser, winner, logs, phaseLabel);
        trySpringfieldToxicMelee(state, loser, winner, logs, () => Math.random(), () => nextId('log'), (v, causeDesc) => {
          applyCriticalInjury(
            state,
            v,
            {
              id: nextId('inj'),
              kind: 'poison',
              daysRemaining: 2,
              causedById: loser.id,
              causedByName: causeDesc,
              poisonStatPenalties: ['str', 'dex'],
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        });
      }
    }
    if (!winner.alive) {
      deadLosersCollector.push(winner);
    } else {
      recordPowerEvolutionTrigger(
        state,
        winner,
        'survived_wound',
        `enduring a counter-strike from ${loser.name}`
      );
    }
  }

  if (
    winnerWounded &&
    winnerInActiveStarWarsVeh &&
    winnerSwVeh &&
    winner.alive &&
    !winnerSwVeh.instance.destroyed
  ) {
    const loserEntityLabel = loserInActiveStarWarsVeh
      ? formatStarWarsCombatEntityName(state, loser)
      : `${loser.name}'s ${loserWeapon.name}`;
    applyStarWarsVehicleDamage(
      state,
      winnerSwVeh.instance,
      1,
      loser,
      loserEntityLabel,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'plasma shrapnel burn',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel,
          undefined,
          true
        );
        if (!v.alive) {
          deadLosersCollector.push(v);
        }
      },
      (v, causeDesc, atk) => {
        killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id ?? loser.id);
        deadLosersCollector.push(v);
      }
    );
  }

  // Dynamic drama combat aftermath: disarm/weapon break, surrender/hostage capture, and evolving traits
  const convertedToAlly = areCombatantsAllied(winner, loser);
  if (!convertedToAlly) {
    maybeTriggerWeaponDisarmOrBreak(state, winner, loser, loser.alive, logs);
    if (loser.alive && winner.alive && phaseLabel !== 'The Bloodbath') {
      const downedIdsInFight = new Set<string>(pendingSpares.map((ps) => ps.loser.id));
      for (const m of [...(allyPoolA ?? []), ...(allyPoolB ?? [])]) {
        if (isCriticallyIncapacitated(state, m)) downedIdsInFight.add(m.id);
      }
      const surrenderOutcome = maybeTriggerSurrenderOrHostageCapture(
        state,
        winner,
        loser,
        phaseLabel,
        logs,
        downedIdsInFight
      );
      // Never execute a tribute who was just spared via surrender or taken as a hostage!
      // Mark as alreadyResolved (instead of removing) so end-of-fight incapacitated sweepers
      // do not re-push the spared loser back into pendingSpares.
      if (surrenderOutcome === 'spared' || surrenderOutcome === 'hostage') {
        let foundEntry = false;
        for (const ps of pendingSpares) {
          if (ps.loser.id === loser.id) {
            ps.alreadyResolved = true;
            foundEntry = true;
          }
        }
        if (!foundEntry) {
          pendingSpares.push({
            loser,
            winner,
            winnerTeamIdAtFight: winner.teamId,
            weaponId: winner.weaponId,
            alreadyResolved: true,
          });
        }
      }
    }
    evaluateEvolvingTraitsAfterCombat(state, winner, loser, !loser.alive, logs);
    recordComicClashAndNemesis(state, winner, loser, logs, () => nextId('log'));
  }

    return { winner, loser, loserSurvivedWounded: convertedToAlly ? false : loserActuallySurvivedWounded };
  }
  return { winner: tA, loser: tB, loserSurvivedWounded: true };
}

export function resolveOutnumberedExchange(
  state: EngineState,
  majoritySide: TributeState[],
  defender: TributeState,
  logs: LogEntry[],
  phaseLabel: string,
  pendingSpares: PendingSpareDecision[],
  deadLosersCollector: TributeState[]
): void {
  const remainingMajority = majoritySide.filter((t) => t.alive);
  if (remainingMajority.length === 0 || !defender.alive) return;
  const initialMajorityCount = remainingMajority.length;
  if (!state.inFinalePhase) {
    defender.stats.foughtBeforeFinale = true;
    for (const m of remainingMajority) {
      m.stats.foughtBeforeFinale = true;
    }
  }

  if (remainingMajority.length === 1) {
    resolveOneOnOneExchange(
      state,
      remainingMajority[0],
      defender,
      logs,
      phaseLabel,
      pendingSpares,
      deadLosersCollector
    );
    return;
  }

  // Monster-Tamer Wilderness & Hybrid Multi-Gimmick Outnumbered Fights:
  const hybridOutnumberedMode = isHybridMonsterTamerMode(state);
  const anyOutnumberedMonsters =
    hasStandingMonsters(defender) || remainingMajority.some((m) => hasStandingMonsters(m));

  const resolveMonsterOutnumberedDefeat = (
    defeat: {
      victim: TributeState;
      killer: TributeState;
      killerMonName: string;
      killerSpecies: DarkMonsterSpecies | null;
      victimLastMonName: string;
      moveName: string;
      element: MonsterElement;
      powerDiff: number;
    }
  ) => {
    const { victim, killer, killerMonName, killerSpecies, victimLastMonName, moveName, element, powerDiff } = defeat;
    if (!victim.alive) return;
    const woundProb = getWoundProbability(powerDiff);
    const takesCollateralWound = woundProb > 0 && rollChance(woundProb * 0.65);
    const finishContext = {
      attackerMonName: killerMonName,
      attackerSpecies: killerSpecies,
      defenderMonName: victimLastMonName,
      moveName,
      attackElement: element,
    };

    if (takesCollateralWound) {
      const bodyPart = chooseWoundBodyPart(victim);
      const wInfo = generateMonsterElementWoundMessage({
        attackerMonName: killerMonName,
        attackerSpecies: killerSpecies,
        attackerOwner: killer.name,
        defenderMonName: victimLastMonName,
        victim,
        bodyPart,
        moveName,
        attackElement: element,
      });
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${wInfo.message} Badly hurt by ${killer.name}'s ${killerMonName}, ${victim.name} drops to the ground at ${killer.name}'s mercy!`,
        involvedIds: [killer.id, victim.id],
      });
      const inj: CriticalInjury = {
        id: nextId('inj'),
        kind: 'wound',
        bodyPart,
        woundType: wInfo.woundType,
        isBlunt: wInfo.isBlunt,
        isBandaged: false,
        halfDaysUnbandaged: 0,
        daysRemaining: getWoundDuration(victim.initialStr),
        causedById: killer.id,
      };
      applyCriticalInjury(state, victim, inj, logs, phaseLabel, undefined, true);
      if (victim.alive) {
        pendingSpares.push({
          loser: victim,
          winner: killer,
          winnerTeamIdAtFight: killer.teamId,
          winnerPartyMemberIdsAtFight:
            killer.teamId && state.teams[killer.teamId]
              ? [...state.teams[killer.teamId].memberIds]
              : [killer.id],
          weaponId: killer.weaponId,
          monsterFinishContext: finishContext,
        });
      } else {
        deadLosersCollector.push(victim);
      }
    } else {
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${killer.name}'s ${killerMonName} overwhelms ${victim.name}, leaving ${victim.name} at ${killer.name}'s mercy!`,
        involvedIds: [killer.id, victim.id],
      });
      pendingSpares.push({
        loser: victim,
        winner: killer,
        winnerTeamIdAtFight: killer.teamId,
        winnerPartyMemberIdsAtFight:
          killer.teamId && state.teams[killer.teamId]
            ? [...state.teams[killer.teamId].memberIds]
            : [killer.id],
        weaponId: killer.weaponId,
        monsterFinishContext: finishContext,
        isMonsterTamerUnwounded: true,
      });
    }
    evaluateEvolvingTraitsAfterCombat(state, killer, victim, !victim.alive, logs);
  };

  if (hybridOutnumberedMode && anyOutnumberedMonsters) {
    const outRes = resolveHybridMonsterVanguardOutnumbered(
      state,
      remainingMajority,
      defender,
      logs,
      () => nextId('log'),
      (t) => getCombatScore(t)
    );
    for (const majDef of outRes.defeatedMajority) {
      resolveMonsterOutnumberedDefeat(majDef);
    }
    if (outRes.defenderDefeated && outRes.defenderDefeatInfo) {
      resolveMonsterOutnumberedDefeat(outRes.defenderDefeatInfo);
      return;
    }
    if (!outRes.continueToTributePvP || outRes.survivingMajority.length === 0) {
      return;
    }
    // Update remainingMajority to those still standing and fall seamlessly into normal tribute-vs-tribute outnumbered combat!
    remainingMajority.length = 0;
    remainingMajority.push(...outRes.survivingMajority.filter((m) => m.alive));
    if (remainingMajority.length === 0 || !defender.alive) {
      return;
    }
  } else if (state.config.arenaThemeId === 'monster_tamer' && !hybridOutnumberedMode) {
    const outRes = resolveMonsterTamerPvPOutnumberedBattle(
      state,
      remainingMajority,
      defender,
      logs,
      () => nextId('log')
    );

    for (const majDef of outRes.defeatedMajority) {
      resolveMonsterOutnumberedDefeat(majDef);
    }
    if (outRes.defenderDefeated && outRes.defenderDefeatInfo) {
      resolveMonsterOutnumberedDefeat(outRes.defenderDefeatInfo);
    }
    return;
  }

  const defenderWeapon = WEAPONS[defender.weaponId] || WEAPONS.fists;
  const activeTheme = getArenaTheme(state.config.arenaThemeId);
  const activeFinalDef = state.finalEventType
    ? activeTheme.finalEvents.find((fe) => fe.id === state.finalEventType) ?? null
    : null;
  const isClassicBiome = !state.config.arenaThemeId || state.config.arenaThemeId === 'classic';
  const hasFinalEdgeHazard = activeFinalDef
    ? Boolean(activeFinalDef.hasEdgeHazard)
    : isClassicBiome &&
      (state.finalEventType === 'mutts' ||
        state.finalEventType === 'lizard_mutts' ||
        state.finalEventType === 'flood');

  const buildOutnumberedDefenderIntro = (curN: number, majNames: string): string => {
    const defLabel = formatActiveCombatEntityName(state, defender);
    return pickRandom([
      `${defLabel} is outnumbered ${curN} to 1 by ${majNames}.`,
      `${defLabel} is ganged up on ${curN} to 1 by ${majNames}.`,
      `${defLabel} faces ${curN}-to-1 odds against ${majNames}.`,
    ]);
  };

  const fightLoc = defender.location;
  let outnumberedSafety = 0;
  while (
    remainingMajority.length > 0 &&
    defender.alive &&
    defender.location === fightLoc &&
    !isCriticallyIncapacitated(state, defender) &&
    !remainingMajority.some((m) => areCombatantsAllied(m, defender)) &&
    outnumberedSafety < 60
  ) {
    outnumberedSafety += 1;
    const curN = remainingMajority.length;
    const majoritySnapshot = [...remainingMajority];
    const activeCurN = remainingMajority.length;
    if (activeCurN === 0) break;
    const attackerIdx = randInt(0, activeCurN - 1);
    const attacker = remainingMajority[attackerIdx];
    const attackerWeapon = WEAPONS[attacker.weaponId] || WEAPONS.fists;

    const baseScores = remainingMajority.map((m) => getCombatScore(m));
    const totalSum = baseScores.reduce((a, b) => a + b, 0);
    const allyBonus = activeCurN > 1 ? (totalSum - baseScores[attackerIdx]) / activeCurN : 0;
    let comboBonus = 0;
    if (outnumberedSafety === 1 && activeCurN >= 2 && rollChance(0.6)) {
      const combo = evaluateComicTeamCombo(state, remainingMajority, defender.name);
      if (combo) {
        comboBonus = combo.bonus;
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: combo.logText,
          involvedIds: [...combo.involvedIds, defender.id],
        });
      }
    }
    const coldBloodedOutnumberBonus =
      activeCurN > 1 && hasEvolvingTrait(attacker, 'cold_blooded') ? 1 : 0;
    const shieldbearerOutnumberBonus =
      hasEvolvingTrait(attacker, 'shieldbearer') &&
      remainingMajority.some(
        (a) =>
          a.alive &&
          a.id !== attacker.id &&
          (a.criticalInjuries.length >= 1 ||
            a.id === attacker.bloodOathPartnerId ||
            isInRomanceWith(attacker, a))
      )
        ? 1.5
        : 0;
    const duneAttackerMatchup =
      state.config.arenaThemeId === 'dune_arrakis' ? getDuneMatchupBonus(attacker, defender) : 0;
    const duneDefenderMatchup =
      state.config.arenaThemeId === 'dune_arrakis' ? getDuneMatchupBonus(defender, attacker) : 0;
    const foAttackerMatchup =
      state.config.arenaThemeId === 'fallout_wasteland' ? getFalloutMatchupBonus(attacker, defender) : 0;
    const foDefenderMatchup =
      state.config.arenaThemeId === 'fallout_wasteland' ? getFalloutMatchupBonus(defender, attacker) : 0;
    const hyAttackerMatchup =
      state.config.arenaThemeId === 'zelda_hyrule' ? getHyruleMatchupBonus(attacker, defender) : 0;
    const hyDefenderMatchup =
      state.config.arenaThemeId === 'zelda_hyrule' ? getHyruleMatchupBonus(defender, attacker) : 0;
    const attackerScore =
      baseScores[attackerIdx] +
      allyBonus +
      comboBonus +
      coldBloodedOutnumberBonus +
      shieldbearerOutnumberBonus +
      getMatchupWeaponTraitBonus(attacker, defender) +
      duneAttackerMatchup +
      foAttackerMatchup +
      hyAttackerMatchup;
    const defenderScore =
      getCombatScore(defender) +
      getMatchupWeaponTraitBonus(defender, attacker) +
      duneDefenderMatchup +
      foDefenderMatchup +
      hyDefenderMatchup;
    consumeComicWeaknessExploit(attacker, defender, logs, () => nextId('log'));
    consumeComicWeaknessExploit(defender, attacker, logs, () => nextId('log'));

    const diff = attackerScore - defenderScore;
    const attackerWins = rollChance(getWinProbability(diff));

    const winner = attackerWins ? attacker : defender;
    const loser = attackerWins ? defender : attacker;
    if (
      state.config.arenaThemeId === 'arctic_station' &&
      winner.isAssimilatedThing &&
      loser.isAssimilatedThing
    ) {
      if (attacker.isAssimilatedThing && defender.isAssimilatedThing) {
        const idxToDrop = remainingMajority.findIndex((m) => m.id === attacker.id);
        if (idxToDrop >= 0) remainingMajority.splice(idxToDrop, 1);
      }
      if (remainingMajority.every((m) => m.isAssimilatedThing) && defender.isAssimilatedThing) {
        break;
      }
      continue;
    }
    const winnerDiff = attackerWins ? diff : -diff;
    const woundProb = getWoundProbability(winnerDiff);

    const winnerWeapon = attackerWins ? attackerWeapon : defenderWeapon;
    const loserWeapon = attackerWins ? defenderWeapon : attackerWeapon;

    const loserSurvivesWounded = woundProb > 0 && rollChance(woundProb);
    const winnerWounded = woundProb > 0 && rollChance(woundProb);

    // Energy shields shatter to prevent BOTH wounding/downing strikes AND lethal blows in the first place!
    if (
      tryConsumeCombatEnergyShield(
        state,
        winner,
        loser,
        winnerWeapon,
        logs,
        loserSurvivesWounded
      )
    ) {
      continue;
    }

    if (
      state.config.arenaThemeId === 'dune_arrakis' &&
      tryDuneCombatSave(
        state,
        winner,
        loser,
        winnerWeapon,
        logs,
        () => Math.random(),
        () => nextId('log'),
        !loserSurvivesWounded
      )
    ) {
      continue;
    }

    if (
      state.config.arenaThemeId === 'fallout_wasteland' &&
      !loserSurvivesWounded &&
      tryFalloutCombatSave(
        state,
        winner,
        loser,
        winnerWeapon,
        logs,
        () => Math.random(),
        () => nextId('log'),
        (t) => {
          const nextTags = getFalloutTributeTags(t);
          t.biomeTags = nextTags.length > 0 ? nextTags : undefined;
        }
      )
    ) {
      continue;
    }

    if (
      state.config.arenaThemeId === 'zelda_hyrule' &&
      !loserSurvivesWounded &&
      tryHyruleDeathSave(
        state,
        loser,
        `${winner.name}’s ${winnerWeapon.name}`,
        winner,
        logs,
        () => Math.random(),
        () => nextId('log'),
        (t) => {
          const nextTags = getHyruleTributeTags(t);
          t.biomeTags = nextTags.length > 0 ? nextTags : undefined;
        }
      )
    ) {
      continue;
    }

    const winnerInActiveHaloVeh =
      state.config.arenaThemeId === 'halo_ring' &&
      isTributeFightingInHaloVehicle(state, winner);
    const loserInActiveHaloVeh =
      state.config.arenaThemeId === 'halo_ring' &&
      isTributeFightingInHaloVehicle(state, loser);
    const winnerInActiveMadMaxVeh =
      state.config.arenaThemeId === 'mad_max' &&
      getActiveCombatMadMaxVehicle(state, winner) !== null;
    const loserInActiveMadMaxVeh =
      state.config.arenaThemeId === 'mad_max' &&
      getActiveCombatMadMaxVehicle(state, loser) !== null;
    const winnerInActiveStarWarsVeh =
      state.config.arenaThemeId === 'star_wars_tatooine' &&
      getActiveCombatStarWarsVehicle(state, winner) !== null;
    const loserInActiveStarWarsVeh =
      state.config.arenaThemeId === 'star_wars_tatooine' &&
      getActiveCombatStarWarsVehicle(state, loser) !== null;

    const aliveMajorityNow = remainingMajority.filter((m) => m.alive);
    const rawWoundedTarget = winnerWounded
      ? attackerWins
        ? aliveMajorityNow.length > 0
          ? pickRandom(aliveMajorityNow)
          : null
        : winner.alive
        ? winner
        : null
      : null;
    const woundedTarget =
      rawWoundedTarget && !isTributeFightingInAnyVehicle(state, rawWoundedTarget)
        ? rawWoundedTarget
        : null;

    const counterWound =
      woundedTarget &&
      !tryConsumeCombatEnergyShield(state, loser, woundedTarget, loserWeapon, logs, true)
        ? (() => {
            const bp = chooseWoundBodyPart(woundedTarget);
            const wInfo = generateWoundMessage(loser, woundedTarget, loserWeapon, bp, state.config.arenaThemeId);
            return { target: woundedTarget, bodyPart: bp, wInfo };
          })()
        : null;

    const majNames = formatNameList(
      remainingMajority.map((m) => formatActiveCombatEntityName(state, m))
    );
    const defLabel = formatActiveCombatEntityName(state, defender);
    const involvedIds =
      curN > 1
        ? expandHaloVehicleInvolvedIds(state, [
            ...remainingMajority,
            defender,
            ...(counterWound ? [counterWound.target] : []),
          ])
        : expandHaloVehicleInvolvedIds(state, [
            winner,
            loser,
            ...(counterWound ? [counterWound.target] : []),
          ]);

    let savedBySacrifice = false;
    const winnerHaloVeh = winnerInActiveHaloVeh ? getTributeHaloVehicle(state, winner) : null;
    const loserHaloVehRaw = loserInActiveHaloVeh ? getTributeHaloVehicle(state, loser) : null;
    const loserHaloVeh =
      loserHaloVehRaw && loserHaloVehRaw.instance.uid !== winnerHaloVeh?.instance.uid
        ? loserHaloVehRaw
        : null;
    const winnerMadMaxVeh = winnerInActiveMadMaxVeh ? getTributeMadMaxVehicle(state, winner) : null;
    const loserMadMaxVehRaw = loserInActiveMadMaxVeh ? getTributeMadMaxVehicle(state, loser) : null;
    const loserMadMaxVeh =
      loserMadMaxVehRaw && loserMadMaxVehRaw.instance.uid !== winnerMadMaxVeh?.instance.uid
        ? loserMadMaxVehRaw
        : null;
    const winnerSwVeh = winnerInActiveStarWarsVeh ? getTributeStarWarsVehicle(state, winner) : null;
    const loserSwVehRaw = loserInActiveStarWarsVeh ? getTributeStarWarsVehicle(state, loser) : null;
    const loserSwVeh =
      loserSwVehRaw && loserSwVehRaw.instance.uid !== winnerSwVeh?.instance.uid
        ? loserSwVehRaw
        : null;
    if (loserHaloVeh) {
      const sourceLabel = attackerWins
        ? curN > 1
          ? `${majNames} (${curN}v1)`
          : winnerInActiveHaloVeh
          ? formatHaloCombatEntityName(state, winner)
          : `${winner.name}'s ${winnerWeapon.name}`
        : winnerInActiveHaloVeh
        ? formatHaloCombatEntityName(state, winner)
        : `${winner.name}'s ${winnerWeapon.name}`;
      const dmgRes = applyHaloVehicleDamage(
        state,
        loserHaloVeh.instance,
        1,
        !loserSurvivesWounded,
        sourceLabel,
        logs,
        () => nextId('log'),
        (v, c, k) => {
          killTribute(state, v, c, phaseLabel, logs, k ?? winner.id);
          deadLosersCollector.push(v);
        },
        (v, wDesc, isSev) => {
          const bp = chooseWoundBodyPart(v);
          applyCriticalInjury(
            state,
            v,
            {
              id: nextId('inj'),
              kind: 'wound',
              woundType: isSev ? 'deep blast wound' : 'shrapnel wound',
              bodyPart: bp,
              daysRemaining: getWoundDuration(v.initialStr),
              causedByName: wDesc,
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
          if (v.alive && isSev) {
            pendingSpares.push({
              loser: v,
              winner,
              winnerTeamIdAtFight: winner.teamId,
              winnerPartyMemberIdsAtFight:
                winner.teamId && state.teams[winner.teamId]
                  ? [...state.teams[winner.teamId].memberIds]
                  : [winner.id],
              weaponId: winner.weaponId,
            });
          } else if (!v.alive) {
            deadLosersCollector.push(v);
          }
        }
      );
      if (!dmgRes.exploded && !dmgRes.ejectedToFoot && !attackerWins) {
        // Vehicle on majority side stayed operational -> keep it in remainingMajority
        savedBySacrifice = true;
      }
    } else if (loserMadMaxVeh) {
      const sourceLabel = attackerWins
        ? curN > 1
          ? `${majNames} (${curN}v1)`
          : winnerInActiveMadMaxVeh
          ? formatMadMaxCombatEntityName(state, winner)
          : `${winner.name}'s ${winnerWeapon.name}`
        : winnerInActiveMadMaxVeh
        ? formatMadMaxCombatEntityName(state, winner)
        : `${winner.name}'s ${winnerWeapon.name}`;
      const dmgRes = applyMadMaxVehicleDamage(
        state,
        loserMadMaxVeh.instance,
        1,
        winner,
        sourceLabel,
        logs,
        () => Math.random(),
        () => nextId('log'),
        (v, causeDesc) => {
          const bp = chooseWoundBodyPart(v);
          applyCriticalInjury(
            state,
            v,
            {
              id: nextId('inj'),
              kind: 'wound',
              woundType: 'fiery wreck shrapnel wound',
              bodyPart: bp,
              daysRemaining: getWoundDuration(v.initialStr),
              causedByName: causeDesc,
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
          if (!v.alive) {
            deadLosersCollector.push(v);
          }
        },
        (v, causeDesc, atk) => {
          killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id ?? winner.id);
          deadLosersCollector.push(v);
        }
      );
      if (!dmgRes.destroyed && !attackerWins) {
        savedBySacrifice = true;
      }
    } else if (loserSwVeh) {
      const sourceLabel = attackerWins
        ? curN > 1
          ? `${majNames} (${curN}v1)`
          : winnerInActiveStarWarsVeh
          ? formatStarWarsCombatEntityName(state, winner)
          : `${winner.name}'s ${winnerWeapon.name}`
        : winnerInActiveStarWarsVeh
        ? formatStarWarsCombatEntityName(state, winner)
        : `${winner.name}'s ${winnerWeapon.name}`;
      const dmgRes = applyStarWarsVehicleDamage(
        state,
        loserSwVeh.instance,
        1,
        winner,
        sourceLabel,
        logs,
        () => Math.random(),
        () => nextId('log'),
        (v, causeDesc) => {
          const bp = chooseWoundBodyPart(v);
          applyCriticalInjury(
            state,
            v,
            {
              id: nextId('inj'),
              kind: 'wound',
              woundType: 'plasma shrapnel burn',
              bodyPart: bp,
              daysRemaining: getWoundDuration(v.initialStr),
              causedByName: causeDesc,
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
          if (!v.alive) {
            deadLosersCollector.push(v);
          }
        },
        (v, causeDesc, atk) => {
          killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id ?? winner.id);
          deadLosersCollector.push(v);
        }
      );
      if (!dmgRes.destroyed && !attackerWins) {
        savedBySacrifice = true;
      }
    } else if (!loserSurvivesWounded) {
      const loserAllies = attackerWins ? undefined : remainingMajority;
      if (
        state.config.arenaThemeId === 'star_trek_enterprise' &&
        tryStarTrekPhaserStun(state, winner, loser, winnerWeapon.id, logs, () => Math.random(), () => nextId('log'))
      ) {
        pendingSpares.push({
          loser,
          winner,
          winnerTeamIdAtFight: winner.teamId,
          winnerPartyMemberIdsAtFight:
            winner.teamId && state.teams[winner.teamId]
              ? [...state.teams[winner.teamId].memberIds]
              : [winner.id],
          weaponId: winner.weaponId,
          isStarTrekStunned: true,
        });
        savedBySacrifice = true;
      } else if (
        !trySelfSacrificeIntercept(
          state,
          winner,
          loser,
          loserAllies,
          logs,
          phaseLabel,
          deadLosersCollector,
          'combat'
        )
      ) {
        const blow = generateKillBlowMessage(winner, loser, winnerWeapon, {
          finalEventType: state.finalEventType,
          arenaThemeId: state.config.arenaThemeId,
        });
        maybeRecordGruesomeKillBadDeed(winner, loser, blow);
        const blowLead = lowercaseClauseLead(blow.message);
        const cwLead = counterWound ? lowercaseClauseLead(counterWound.wInfo.message) : '';
        const coreText = counterWound
          ? pickRandom([
              `Before going down, ${cwLead} Right after, ${blowLead}`,
              `In the middle of the clash, ${cwLead} Even so, ${blowLead}`,
            ])
          : blow.message;
        const text =
          curN > 1
            ? attackerWins
              ? pickRandom([
                  `${majNames} overpower ${defLabel} (${curN}v1). ${coreText}`,
                  `${majNames} swarm ${defLabel} from all sides (${curN}v1). ${coreText}`,
                  `Cornered ${curN}v1 by ${majNames}, ${defLabel} cannot hold them off. ${coreText}`,
                ])
              : `${buildOutnumberedDefenderIntro(curN, majNames)} ${coreText}`
            : coreText;
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text,
          involvedIds,
        });
        killTribute(state, loser, blow.causeOfDeath, phaseLabel, logs, winner.id);
        if (!loser.alive) {
          deadLosersCollector.push(loser);
          if (state.config.arenaThemeId === 'dune_arrakis') {
            onDuneCombatKill(state, winner, loser, logs, () => Math.random(), () => nextId('log'));
          } else if (state.config.arenaThemeId === 'fallout_wasteland') {
            onFalloutCombatKill(state, winner, loser, logs, () => Math.random(), () => nextId('log'));
          } else if (state.config.arenaThemeId === 'zelda_hyrule') {
            onHyruleCombatKill(state, winner, loser, logs, () => Math.random(), () => nextId('log'));
          } else if (state.config.arenaThemeId === 'archipelago') {
            onArchipelagoCombatKill(state, winner, loser, logs, () => nextId('log'));
          }
        }
      } else {
        savedBySacrifice = true;
        if (counterWound) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `During the fight, ${lowercaseClauseLead(counterWound.wInfo.message)}`,
            involvedIds: [loser.id, counterWound.target.id],
          });
        }
      }
    } else {
      const bodyPart = chooseWoundBodyPart(loser);
      const wInfo = generateWoundMessage(winner, loser, winnerWeapon, bodyPart, state.config.arenaThemeId);
      const fellOffFinalHazard = hasFinalEdgeHazard && rollChance(0.25);

      if (fellOffFinalHazard) {
        const lp = getPronouns(loser);
        const cornLabel = activeTheme.locationNarrativeLabels.cornucopia;
        const hazardFallTail = !isClassicBiome && activeFinalDef?.edgeHazardSlipTail
          ? activeFinalDef.edgeHazardSlipTail(loser.name, lp.obj, cornLabel)
          : !isClassicBiome && activeFinalDef?.edgeHazardNoun
          ? `Wounded and off balance, ${loser.name} slips off ${cornLabel} and falls straight into ${activeFinalDef.edgeHazardNoun} below.`
          : state.finalEventType === 'lizard_mutts'
          ? `Wounded and off balance, ${loser.name} slips off the Cornucopia and falls straight into the pack of lizard mutts below.`
          : state.finalEventType === 'mutts'
          ? `Wounded and off balance, ${loser.name} slips off the Cornucopia and falls straight into the pack of mutts below.`
          : `Wounded and off balance, ${loser.name} slips off the Cornucopia into the rising water, where the hungry fish tear ${lp.obj} apart.`;
        const coreText = counterWound
          ? `Before falling, ${lowercaseClauseLead(counterWound.wInfo.message)} Right after, ${lowercaseClauseLead(wInfo.message)} ${hazardFallTail}`
          : `${wInfo.message} ${hazardFallTail}`;
        const text =
          curN > 1
            ? attackerWins
              ? `${majNames} corner ${defLabel} (${curN}v1). ${coreText}`
              : `${buildOutnumberedDefenderIntro(curN, majNames)} ${coreText}`
            : coreText;
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text,
          involvedIds,
        });
        const causeOfDeath = !isClassicBiome && activeFinalDef?.edgeHazardCauseNoun
          ? `wounded by ${winner.name} and fell into ${activeFinalDef.edgeHazardCauseNoun}`
          : state.finalEventType === 'lizard_mutts'
          ? `wounded by ${winner.name} and fell into the lizard mutts`
          : state.finalEventType === 'mutts'
          ? `wounded by ${winner.name} and fell into the mutts`
          : `wounded by ${winner.name} and fell into the flooded water with the fish`;
        killTribute(state, loser, causeOfDeath, phaseLabel, logs, winner.id);
        if (!loser.alive) {
          deadLosersCollector.push(loser);
        }
      } else {
        const downedMsg = attackerWins
          ? `${defender.name} drops wounded.`
          : `${loser.name} drops to the ground, hurt and unable to keep fighting.`;
        const coreText = counterWound
          ? rollChance(0.5)
            ? `Before going down, ${lowercaseClauseLead(counterWound.wInfo.message)} Right after, ${lowercaseClauseLead(wInfo.message)} ${downedMsg}`
            : `${wInfo.message} ${downedMsg} As ${getPronouns(loser).subj} ${v(loser, 'goes', 'go')} down, ${lowercaseClauseLead(counterWound.wInfo.message)}`
          : `${wInfo.message} ${downedMsg}`;
        const text =
          curN > 1
            ? attackerWins
              ? `${majNames} corner ${defLabel} (${curN}v1). ${coreText}`
              : `${buildOutnumberedDefenderIntro(curN, majNames)} ${coreText}`
            : coreText;
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text,
          involvedIds,
        });
        if (winnerWeapon.inflictsPoisonOnly) {
          inflictBlowdartPoisonInjury(state, winner, loser, logs, phaseLabel, true);
        } else {
          const inj: CriticalInjury = {
            id: nextId('inj'),
            kind: 'wound',
            bodyPart,
            woundType: wInfo.woundType,
            isBlunt: wInfo.isBlunt,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: getWoundDuration(loser.initialStr),
            causedById: winner.id,
          };
          const stillAlive = applyCriticalInjury(
            state,
            loser,
            inj,
            logs,
            phaseLabel,
            undefined,
            true
          );
          if (stillAlive) {
            tryApplyPoisonFromWeaponWound(state, winner, loser, logs, phaseLabel);
            trySpringfieldToxicMelee(state, winner, loser, logs, () => Math.random(), () => nextId('log'), (v, causeDesc) => {
              applyCriticalInjury(
                state,
                v,
                {
                  id: nextId('inj'),
                  kind: 'poison',
                  daysRemaining: 2,
                  causedById: winner.id,
                  causedByName: causeDesc,
                  poisonStatPenalties: ['str', 'dex'],
                },
                logs,
                phaseLabel,
                undefined,
                true
              );
            });
          }
        }
        if (loser.alive && !areCombatantsAllied(winner, loser, state)) {
          const isUnderdog = (loser.powerLevel ?? 0) <= 3 && (winner.powerLevel ?? 0) >= 6;
          recordPowerEvolutionTrigger(
            state,
            loser,
            isUnderdog ? 'underdog_clash' : 'survived_wound',
            `surviving a fierce skirmish with ${winner.name}`
          );
          pendingSpares.push({
            loser,
            winner,
            winnerTeamIdAtFight: winner.teamId,
            winnerPartyMemberIdsAtFight:
              winner.teamId && state.teams[winner.teamId]
                ? [...state.teams[winner.teamId].memberIds]
                : [winner.id],
            weaponId: winner.weaponId,
          });
        } else if (!loser.alive) {
          deadLosersCollector.push(loser);
        }
      }
    }

    if (counterWound && counterWound.target.alive && !areCombatantsAllied(loser, counterWound.target, state)) {
      if (loserWeapon.inflictsPoisonOnly) {
        inflictBlowdartPoisonInjury(
          state,
          loser,
          counterWound.target,
          logs,
          phaseLabel,
          true
        );
      } else {
        const inj: CriticalInjury = {
          id: nextId('inj'),
          kind: 'wound',
          bodyPart: counterWound.bodyPart,
          woundType: counterWound.wInfo.woundType,
          isBlunt: counterWound.wInfo.isBlunt,
          isBandaged: false,
          halfDaysUnbandaged: 0,
          daysRemaining: getWoundDuration(counterWound.target.initialStr),
          causedById: loser.id,
        };
        const targetStillAlive = applyCriticalInjury(
          state,
          counterWound.target,
          inj,
          logs,
          phaseLabel,
          undefined,
          true
        );
        if (targetStillAlive) {
          tryApplyPoisonFromWeaponWound(state, loser, counterWound.target, logs, phaseLabel);
          trySpringfieldToxicMelee(state, loser, counterWound.target, logs, () => Math.random(), () => nextId('log'), (v, causeDesc) => {
            applyCriticalInjury(
              state,
              v,
              {
                id: nextId('inj'),
                kind: 'poison',
                daysRemaining: 2,
                causedById: loser.id,
                causedByName: causeDesc,
                poisonStatPenalties: ['str', 'dex'],
              },
              logs,
              phaseLabel,
              undefined,
              true
            );
          });
        }
      }
      if (!counterWound.target.alive) {
        deadLosersCollector.push(counterWound.target);
      } else {
        recordPowerEvolutionTrigger(
          state,
          counterWound.target,
          'survived_wound',
          `taking a desperate counter-blow from ${loser.name}`
        );
      }
    }
    if (!areCombatantsAllied(winner, loser)) {
      recordComicClashAndNemesis(state, winner, loser, logs, () => nextId('log'));
      evaluateEvolvingTraitsAfterCombat(state, winner, loser, !loser.alive, logs);
    }

    // Friendly fire check immediately after the combat exchange message (N vs 1, N >= 2):
    // Base (N - 1)% per tribute on the larger side, doubled for each insanity critical injury.
    if (curN >= 2) {
      for (const m of majoritySnapshot) {
        if (!m.alive) continue;
        // Active vehicle crews fight from mounted rigs/turrets and never swing personal weapons into teammates
        if (isTributeFightingInAnyVehicle(state, m)) {
          continue;
        }
        const otherAllies = remainingMajority.filter((x) => x.alive && x.id !== m.id);
        if (otherAllies.length === 0) break;
        const insanityCount = m.criticalInjuries.filter((c) => c.kind === 'insanity').length;
        const ffChance = Math.min(1, ((curN - 1) / 100) * Math.pow(2, insanityCount));
        if (!rollChance(ffChance)) continue;

        const allyVictim = pickRandom(otherAllies);
        const mp = getPronouns(m);
        const vp = getPronouns(allyVictim);
        const wep = WEAPONS[m.weaponId] || WEAPONS.fists;
        const powerProfile = resolveActivePowerProfile(m, wep, state.config.arenaThemeId);
        const wepArt = powerProfile
          ? `${mp.poss} ${powerProfile.attackNoun}`
          : m.weaponId === 'fists'
          ? `${mp.poss} wild swing`
          : formatWeaponWithArticle(wep.id);

        if (rollChance(0.75)) {
          // 75% accidental wound: Good 1/3, Neutral 2/3, Evil 100% hate odds;
          // if romantic partner, no immediate hate — 25% night breakup check instead.
          const victimLoverId = allyVictim.loverId;
          const livingTeammates = (
            allyVictim.teamId && state.teams[allyVictim.teamId]
              ? getTeamMembers(state, allyVictim.teamId)
              : remainingMajority
          ).filter((tm) => tm.alive && tm.id !== m.id && tm.id !== allyVictim.id);
          const bp = chooseWoundBodyPart(allyVictim);
          const partName = bp === 'stomach' ? 'torso' : bp;
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `In the chaotic ${curN}-on-1 fight against ${defender.name}, ${m.name} accidentally strikes ${mp.poss} own teammate ${allyVictim.name} in the ${partName} with ${wepArt}!`,
            involvedIds: [m.id, allyVictim.id, defender.id],
          });
          applyCriticalInjury(
            state,
            allyVictim,
            {
              id: nextId('inj'),
              kind: 'wound',
              bodyPart: bp,
              woundType: wep.damageType === 'blunt' ? 'blunt trauma' : 'cut',
              isBlunt: wep.damageType === 'blunt',
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: getWoundDuration(allyVictim.initialStr),
              causedById: m.id,
              causedByName: m.name,
              isFriendlyFire: true,
            },
            logs,
            phaseLabel
          );
          if (allyVictim.alive) {
            if (allyVictim.loverId === m.id && m.loverId === allyVictim.id) {
              allyVictim.pendingPartnerInjuryBreakup = {
                partnerId: m.id,
                reason: `accidentally wounding ${vp.obj} in battle`,
              };
            } else if (rollChance(getAccidentalInjuryHateChance(allyVictim))) {
              addHate(
                allyVictim,
                m,
                'friendly_fire_wound',
                `accidentally wounding ${vp.obj} in battle`
              );
            }
            if (allyVictim.loverId && allyVictim.loverId !== m.id) {
              const lover = state.tributes[allyVictim.loverId];
              if (lover && lover.alive && rollChance(getAccidentalInjuryHateChance(lover))) {
                addHate(
                  lover,
                  m,
                  'friendly_fire_wound',
                  `accidentally wounding ${getPronouns(lover).poss} romantic partner ${allyVictim.name} in battle`
                );
              }
            }
          } else {
            const vIdx = remainingMajority.findIndex((x) => x.id === allyVictim.id);
            if (vIdx >= 0) remainingMajority.splice(vIdx, 1);
            deadLosersCollector.push(allyVictim);
            state.achievementFlags.friendlyFireKill = true;
            for (const tm of livingTeammates) {
              if (!tm.alive || tm.id === victimLoverId) continue;
              if (rollChance(getAccidentalInjuryHateChance(tm))) {
                addHate(
                  tm,
                  m,
                  'friendly_fire_kill',
                  `accidentally killing teammate ${allyVictim.name} in battle`
                );
              }
            }
          }
        } else {
          // 25% kill: surviving teammates roll to hate attacker based on morality (Good 1/3, Neutral 2/3, Evil 100%)
          const victimLoverId = allyVictim.loverId;
          const livingTeammates = (
            allyVictim.teamId && state.teams[allyVictim.teamId]
              ? getTeamMembers(state, allyVictim.teamId)
              : remainingMajority
          ).filter((tm) => tm.alive && tm.id !== m.id && tm.id !== allyVictim.id);

          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `In the chaotic ${curN}-on-1 fight against ${defender.name}, ${m.name} swings wildly with ${wepArt} and accidentally kills ${mp.poss} own teammate ${allyVictim.name}!`,
            involvedIds: [m.id, allyVictim.id, defender.id],
          });
          const vIdx = remainingMajority.findIndex((x) => x.id === allyVictim.id);
          if (vIdx >= 0) remainingMajority.splice(vIdx, 1);
          killTribute(
            state,
            allyVictim,
            `accidentally killed by teammate ${m.name} during an outnumbered fight`,
            phaseLabel,
            logs,
            m.id
          );
          if (!allyVictim.alive) {
            deadLosersCollector.push(allyVictim);
          }
          state.achievementFlags.friendlyFireKill = true;
          for (const tm of livingTeammates) {
            if (!tm.alive || tm.id === victimLoverId) continue;
            if (rollChance(getAccidentalInjuryHateChance(tm))) {
              addHate(
                tm,
                m,
                'friendly_fire_kill',
                `accidentally killing teammate ${allyVictim.name} in battle`
              );
            }
          }
        }
      }
    }

    if ((attackerWins && !savedBySacrifice) || remainingMajority.some((m) => areCombatantsAllied(m, defender, state))) {
      break;
    }

    for (let k = remainingMajority.length - 1; k >= 0; k--) {
      const mem = remainingMajority[k];
      if (
        !mem.alive ||
        mem.location !== fightLoc ||
        isCriticallyIncapacitated(state, mem) ||
        areCombatantsAllied(mem, defender, state) ||
        (!attackerWins && !savedBySacrifice && mem.id === attacker.id)
      ) {
        remainingMajority.splice(k, 1);
      }
    }
  }
  if (
    initialMajorityCount >= 3 &&
    defender.alive &&
    !defender.isBlackLanternMinion &&
    remainingMajority.length === 0
  ) {
    defender.stats.wonOutnumbered1v3Plus = true;
    state.achievementFlags.davidVsGoliath = true;
  }
}

function getDefectionAttemptChance(
  diff: number,
  morality: 'good' | 'neutral' | 'evil'
): number {
  if (diff <= 0 || morality === 'good') return 0;
  if (diff === 1) return morality === 'evil' ? 0.25 : 0;
  return morality === 'evil'
    ? Math.min(1, (diff - 1) * 0.5)
    : Math.min(1, (diff - 1) * 0.25);
}

function resolveThreeWayChaoticFight(
  state: EngineState,
  side1Init: TributeState[],
  side2Init: TributeState[],
  side3Init: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  options?: {
    deferPostCombatBandage?: boolean;
    skipEatingUnrecognizedNightlock?: boolean;
    fromTeammates?: boolean;
  }
): void {
  const pendingSpares: PendingSpareDecision[] = [];
  const deadLosers: TributeState[] = [];
  const allStart = [...side1Init, ...side2Init, ...side3Init];
  const fightLoc = allStart.find((t) => t.alive)?.location ?? 'cornucopia';
  const aliveAtStartIds = new Set(allStart.filter((t) => t.alive).map((t) => t.id));
  const fledIds = new Set<string>();

  const isWoundedDown = (t: TributeState) =>
    pendingSpares.some((s) => s.loser.id === t.id) ||
    isCriticallyIncapacitated(state, t) ||
    fledIds.has(t.id);

  const sides: { id: number; members: TributeState[] }[] = [
    { id: 1, members: [...side1Init] },
    { id: 2, members: [...side2Init] },
    { id: 3, members: [...side3Init] },
  ];

  const getActiveSides = () =>
    sides
      .map((s) => ({
        id: s.id,
        active: s.members.filter((m) => m.alive && m.location === fightLoc && !isWoundedDown(m)),
      }))
      .filter((s) => s.active.length > 0);

  logActiveVehicleFootOptOuts(state, [...side1Init, ...side2Init, ...side3Init], logs);

  let activeSides = getActiveSides();
  let roundNum = 0;

  while (activeSides.length >= 2 && roundNum < 25) {
    roundNum += 1;

    // Build hatred-prioritized cross-side 1v1 pairs, then assign excess to ally fights
    // (In Halo Ring & Mad Max, multi-crew vehicles fight as 1 unified combat entity!)
    const collapsedSides = activeSides.map((s) => ({
      id: s.id,
      active: collapsePartyVehicleUnits(state, s.active),
    }));
    const allFighters = collapsedSides.flatMap((s) =>
      s.active.map((t) => ({ sideId: s.id, t }))
    );
    const usedIds = new Set<string>();
    const pairs: {
      sideAId: number;
      aGroup: TributeState[];
      sideBId: number;
      bGroup: TributeState[];
    }[] = [];

    const hateCandidates: {
      a: { sideId: number; t: TributeState };
      b: { sideId: number; t: TributeState };
      score: number;
    }[] = [];
    for (let i = 0; i < allFighters.length; i++) {
      for (let j = i + 1; j < allFighters.length; j++) {
        if (allFighters[i].sideId === allFighters[j].sideId) continue;
        if (areCombatantsAllied(allFighters[i].t, allFighters[j].t, state)) continue;
        const score = Math.max(
          getHatePriority(allFighters[i].t, allFighters[j].t),
          getHatePriority(allFighters[j].t, allFighters[i].t)
        );
        if (score > 0) {
          hateCandidates.push({ a: allFighters[i], b: allFighters[j], score });
        }
      }
    }
    for (const cand of shuffle(hateCandidates).sort((x, y) => y.score - x.score)) {
      if (usedIds.has(cand.a.t.id) || usedIds.has(cand.b.t.id)) continue;
      usedIds.add(cand.a.t.id);
      usedIds.add(cand.b.t.id);
      pairs.push({
        sideAId: cand.a.sideId,
        aGroup: [cand.a.t],
        sideBId: cand.b.sideId,
        bGroup: [cand.b.t],
      });
    }

    // Remaining cross-side 1v1 pairs
    const remBySide = collapsedSides
      .map((s) => ({
        sideId: s.id,
        free: shuffle(s.active.filter((t) => !usedIds.has(t.id))),
      }))
      .filter((s) => s.free.length > 0);

    while (remBySide.filter((s) => s.free.length > 0).length >= 2) {
      remBySide.sort((a, b) => b.free.length - a.free.length);
      const first = remBySide[0];
      const second = remBySide[1];
      const a = first.free.pop()!;
      const b = second.free.pop()!;
      usedIds.add(a.id);
      usedIds.add(b.id);
      pairs.push({
        sideAId: first.sideId,
        aGroup: [a],
        sideBId: second.sideId,
        bGroup: [b],
      });
    }

    // Any leftover excess fighters join an ally's fight, prioritizing hated opponents
    const leftovers = allFighters.filter((f) => !usedIds.has(f.t.id));
    for (const lf of leftovers) {
      let bestPrio = -1;
      let bestTargets: { idx: number; slot: 'A' | 'B' }[] = [];
      for (let idx = 0; idx < pairs.length; idx++) {
        const p = pairs[idx];
        if (p.sideAId === lf.sideId && p.bGroup.length === 1) {
          const prio = getHatePriority(lf.t, p.bGroup[0]);
          if (prio > bestPrio) {
            bestPrio = prio;
            bestTargets = [{ idx, slot: 'A' }];
          } else if (prio === bestPrio) {
            bestTargets.push({ idx, slot: 'A' });
          }
        } else if (p.sideBId === lf.sideId && p.aGroup.length === 1) {
          const prio = getHatePriority(lf.t, p.aGroup[0]);
          if (prio > bestPrio) {
            bestPrio = prio;
            bestTargets = [{ idx, slot: 'B' }];
          } else if (prio === bestPrio) {
            bestTargets.push({ idx, slot: 'B' });
          }
        }
      }
      if (bestTargets.length > 0) {
        const chosen = pickRandom(bestTargets);
        if (chosen.slot === 'A') pairs[chosen.idx].aGroup.push(lf.t);
        else pairs[chosen.idx].bGroup.push(lf.t);
        usedIds.add(lf.t.id);
      }
    }

    const pruneConvertedThreeWaySides = () => {
      for (const s of sides) {
        const moved: { member: TributeState; targetSide: (typeof sides)[number] }[] = [];
        for (const m of s.members) {
          if (!m.alive || !m.isBlackLanternMinion) continue;
          const destSide = sides.find(
            (other) =>
              other.id !== s.id &&
              other.members.some((om) => om.alive && areCombatantsAllied(om, m, state))
          );
          if (destSide) {
            moved.push({ member: m, targetSide: destSide });
          }
        }
        for (const item of moved) {
          s.members = s.members.filter((x) => x.id !== item.member.id);
          if (!item.targetSide.members.some((x) => x.id === item.member.id)) {
            item.targetSide.members.push(item.member);
          }
        }
      }
      for (let i = pendingSpares.length - 1; i >= 0; i--) {
        if (areCombatantsAllied(pendingSpares[i].winner, pendingSpares[i].loser, state)) {
          pendingSpares.splice(i, 1);
        }
      }
    };

    // Resolve all engagements this round
    for (const p of pairs) {
      const sideALive = p.aGroup.filter((t) => t.alive && t.location === fightLoc && !isWoundedDown(t));
      const sideBLive = p.bGroup.filter((t) => t.alive && t.location === fightLoc && !isWoundedDown(t));
      if (
        sideALive.length === 0 ||
        sideBLive.length === 0 ||
        sideALive.some((a) => sideBLive.some((b) => areCombatantsAllied(a, b, state)))
      ) {
        continue;
      }
      if (sideALive.length === 1 && sideBLive.length === 1) {
        resolveOneOnOneExchange(
          state,
          sideALive[0],
          sideBLive[0],
          logs,
          phaseLabel,
          pendingSpares,
          deadLosers
        );
      } else if (sideALive.length > 1 && sideBLive.length === 1) {
        resolveOutnumberedExchange(
          state,
          sideALive,
          sideBLive[0],
          logs,
          phaseLabel,
          pendingSpares,
          deadLosers
        );
      } else if (sideBLive.length > 1 && sideALive.length === 1) {
        resolveOutnumberedExchange(
          state,
          sideBLive,
          sideALive[0],
          logs,
          phaseLabel,
          pendingSpares,
          deadLosers
        );
      }
      pruneConvertedThreeWaySides();
    }

    pruneConvertedThreeWaySides();
    activeSides = getActiveSides();
    if (activeSides.length < 2) break;

    // Post-round flee chance for each side (like Bloodbath/Feast Rounds 2+)
    const livingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
    if (!state.finalEventOccurred && livingCount > 2) {
      for (const s of [...activeSides]) {
        const currentRemaining = getActiveSides();
        if (currentRemaining.length < 2) break;
        const othersCount = currentRemaining
          .filter((o) => o.id !== s.id)
          .reduce((sum, o) => sum + o.active.length, 0);
        const sLeader = getPartyLeader(state, s.active);
        const diff = s.active.length - othersCount;
        const dec = chooseEncounterDecision(
          diff,
          getEffectiveEncounterCourage(sLeader),
          true,
          false
        );
        if (dec === 'run') {
          for (const m of s.active) {
            fledIds.add(m.id);
            recordCombatFlee(m);
          }
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `${formatTributeNames(s.active)} ${pv(s.active, 'breaks', 'break')} away from the chaotic three-way fight and ${pv(s.active, 'flees', 'flee')} to safety.`,
            involvedIds: s.active.map((m) => m.id),
          });
        }
      }
      activeSides = getActiveSides();
    }
  }

  // Surviving side holding the field resolves spares & looting
  const survivingFieldIds = new Set(activeSides.flatMap((s) => s.active.map((m) => m.id)));
  if (activeSides.length === 1) {
    const winners = activeSides[0].active;
    const winLeader = getPartyLeader(state, winners);
    for (const s of sides) {
      if (s.id === activeSides[0].id) continue;
      for (const t of s.members) {
        if (
          t.alive &&
          !fledIds.has(t.id) &&
          isCriticallyIncapacitated(state, t) &&
          !pendingSpares.some((sp) => sp.loser.id === t.id)
        ) {
          pendingSpares.push({
            loser: t,
            winner: winLeader,
            winnerTeamIdAtFight: winLeader.teamId,
            weaponId: winLeader.weaponId,
          });
        }
      }
    }
  }

  const lootOpts =
    options?.skipEatingUnrecognizedNightlock || options?.fromTeammates
      ? {
          skipEatingUnrecognizedNightlock: options.skipEatingUnrecognizedNightlock,
          fromTeammates: options.fromTeammates,
        }
      : undefined;
  resolvePendingSpares(
    state,
    pendingSpares,
    activeSides.length === 1 ? survivingFieldIds : new Set<string>(),
    logs,
    phaseLabel,
    undefined,
    lootOpts
  );

  const allDead = allStart.filter((t) => !t.alive && aliveAtStartIds.has(t.id));
  const hasPendingDisarmed = Boolean(state.pendingDisarmedWeapons?.length);
  if (activeSides.length === 1 && (allDead.length > 0 || hasPendingDisarmed)) {
    lootDefeatedLosers(
      state,
      activeSides[0].active.filter((t) => t.alive),
      allDead,
      logs,
      phaseLabel,
      lootOpts
    );
  } else if (hasPendingDisarmed) {
    state.pendingDisarmedWeapons = [];
  }

  if (!options?.deferPostCombatBandage) {
    treatUnbandagedWoundsForSurvivors(state, allStart, logs, phaseLabel);
  }
  refreshAllTributePeaks(state);
}

function tryPreCombatDefection(
  state: EngineState,
  partyA: TributeState[],
  partyB: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  opts?: { deferThreeWayLog?: boolean }
): {
  newPartyA: TributeState[];
  newPartyB: TributeState[];
  failedDefectors: TributeState[];
} | null {
  const aliveA = partyA.filter((t) => t.alive && !isCriticallyIncapacitated(state, t));
  const aliveB = partyB.filter((t) => t.alive && !isCriticallyIncapacitated(state, t));
  if (aliveA.length === aliveB.length || aliveA.length === 0 || aliveB.length === 0) {
    return null;
  }

  const livingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
  if (livingCount <= 2 || state.finalEventOccurred) return null;

  const aOutnumbered = aliveA.length < aliveB.length;
  const outnumberedSide = aOutnumbered ? aliveA : aliveB;
  const biggerSide = aOutnumbered ? aliveB : aliveA;
  const diff = biggerSide.length - outnumberedSide.length;

  // Need at least 2 tributes on the outnumbered side (a team) so a non-leader can defect
  if (outnumberedSide.length < 2) return null;

  const oldTeamId = outnumberedSide[0].teamId;
  if (!oldTeamId || !state.teams[oldTeamId]) return null;
  const oldTeam = state.teams[oldTeamId];

  const oldTeamMembers = getTeamMembers(state, oldTeamId);
  const wouldBeDefectors: TributeState[] = [];
  for (const m of outnumberedSide) {
    if (m.id === oldTeam.leaderId) continue; // Team leaders never defect
    if (m.isBlackLanternMinion) continue; // Black Lantern Minions can never leave their master's team
    if (getProtectedSameDistrictPartner(state, m, oldTeamMembers) !== null) {
      continue; // Won't defect and betray a same-district co-victor teammate
    }
    const eff = getEffectiveMorality(m);
    if (eff === 'good') continue; // Good tributes never defect
    const chance = getDefectionAttemptChance(diff, eff);
    if (chance > 0 && rollChance(chance)) {
      wouldBeDefectors.push(m);
    }
  }
  if (wouldBeDefectors.length === 0) return null;

  const defectorIdSet = new Set(wouldBeDefectors.map((d) => d.id));
  const loyalTeammates = getTeamMembers(state, oldTeamId).filter(
    (m) => !defectorIdSet.has(m.id)
  );
  const biggerTeamId = biggerSide[0].teamId;
  const biggerFullTeam =
    biggerTeamId && state.teams[biggerTeamId]
      ? getTeamMembers(state, biggerTeamId)
      : [...biggerSide];

  const acceptedDefectors: TributeState[] = [];
  const failedDefectors: TributeState[] = [];

  for (const defector of wouldBeDefectors) {
    // Detach defector from old team first (betrayal regardless of acceptance!)
    if (state.teams[oldTeamId]) {
      state.teams[oldTeamId].memberIds = state.teams[oldTeamId].memberIds.filter(
        (id) => id !== defector.id
      );
      recordTeamMembershipEvent(
        state,
        oldTeamId,
        'left',
        [defector],
        phaseLabel,
        'attempted to defect to the enemy before combat'
      );
    }
    defector.teamId = null;
    defector.separatedFromTeam = false;
    defector.currentSubgroupId = null;
    defector.temporaryLeaderId = null;

    if (loyalTeammates.length > 0) {
      markBetrayalBlacklist(
        [defector.id],
        loyalTeammates.map((m) => m.id),
        state,
        {
          reasonBToA: 'trying to defect to the enemy before a fight',
        }
      );
    }

    // End romantic relationship if partner(s) remained loyal on the old team
    let breakupNote = '';
    let defectorBreakupLeftIds: string[] = [];
    let defectorBreakupStayedIds: string[] = [];
    const loyalPartners = loyalTeammates.filter((l) => l.alive && isInRomanceWith(defector, l));
    if (loyalPartners.length > 0) {
      const defRomRes = removeTributeFromActiveRomance(
        state,
        defector,
        phaseLabel,
        'left',
        `${defector.name} tried to defect to the enemy before combat`,
        'breakup'
      );
      defectorBreakupLeftIds = defRomRes.romanceContinued
        ? [defector.id]
        : [defector.id, ...loyalPartners.map((p) => p.id)];
      defectorBreakupStayedIds = defRomRes.romanceContinued
        ? loyalPartners.map((p) => p.id)
        : [];
      for (const partner of loyalPartners) {
        addHate(
          partner,
          defector,
          'partner_abandoned_team',
          'trying to defect to the enemy during a fight'
        );
      }
      const partnerNames = formatTributeNames(loyalPartners);
      breakupNote = ` ${partnerNames} ${pv(loyalPartners, 'breaks', 'break')} up with ${defector.name} on the spot and ${pv(loyalPartners, 'hates', 'hate')} ${getPronouns(defector).obj} for the betrayal.`;
    }

    // Assess hatred / murdered-lover status on enemy team:
    // Impossible ONLY if a temporary leader is deciding and defector killed the absent regular team leader's romantic partner;
    // 1/4 odds if defector killed any teammate's or present leader's romantic partner; 1/2 odds if hated for any other reason.
    const biggerLeaderBefore = getPartyLeader(state, biggerSide);
    const defectHateStatus = assessPersuasionHateStatus(
      state,
      [defector],
      biggerSide,
      biggerLeaderBefore,
      {
        detachSinglePersuader: true,
        extraTargetMembers: acceptedDefectors,
      }
    );
    const enemyHater = pickPriorityHater([...biggerFullTeam, ...acceptedDefectors], defector);
    const enemyTeamCount = biggerFullTeam.length + acceptedDefectors.length;
    const effectiveCap = getEffectiveTeamSizeCap(state);
    const allowAllSameTeamArctic =
      state.config.arenaThemeId === 'arctic_station' && !state.finalEventOccurred;
    const capAllows =
      effectiveCap > 1 &&
      enemyTeamCount + 1 <= effectiveCap &&
      (allowAllSameTeamArctic || enemyTeamCount + 1 < livingCount);

    if (defectHateStatus.blockedByAbsentLeaderLoverMurder) {
      const regularLeader = defectHateStatus.targetTeamLeader;
      const reasonSuffix = formatHateReasonSuffix(regularLeader, defector.id);
      failedDefectors.push(defector);
      recordBetrayal(state, {
        phaseLabel,
        betrayer: defector,
        kind: 'combat_defection',
        summary: `${defector.name} tried to defect to ${biggerLeaderBefore.name}'s side before combat, but ${biggerLeaderBefore.name} refused to forgive ${defector.name} on ${regularLeader.name}'s behalf.`,
        targets: loyalTeammates,
      });
      logs.push({
        id: nextId('log'),
        category: 'betrayal',
        text: `Outnumbered, ${defector.name} tries to betray ${getPronouns(defector).poss} team and switch sides to ${formatTributeNames(biggerSide)}, but temporary leader ${biggerLeaderBefore.name} refuses—${getPronouns(biggerLeaderBefore).subj} cannot forgive ${defector.name} on team leader ${regularLeader.name}'s behalf${reasonSuffix}!${breakupNote}`,
        involvedIds: Array.from(
          new Set([defector.id, biggerLeaderBefore.id, regularLeader.id, ...loyalTeammates.map((m) => m.id)])
        ),
        betrayerIds: [defector.id],
        ...(defectorBreakupLeftIds.length > 0 ? { breakupLeftIds: defectorBreakupLeftIds } : {}),
        ...(defectorBreakupStayedIds.length > 0 ? { breakupStayedIds: defectorBreakupStayedIds } : {}),
      });
    } else if (!capAllows) {
      failedDefectors.push(defector);
      recordBetrayal(state, {
        phaseLabel,
        betrayer: defector,
        kind: 'combat_defection',
        summary: `${defector.name} tried to defect to ${biggerLeaderBefore.name}'s side before combat, but was turned away.`,
        targets: loyalTeammates,
      });
      logs.push({
        id: nextId('log'),
        category: 'betrayal',
        text: `Outnumbered, ${defector.name} tries to betray ${getPronouns(defector).poss} team and join ${formatTributeNames(biggerSide)}, but they refuse to take ${getPronouns(defector).obj} in!${breakupNote}`,
        involvedIds: Array.from(
          new Set([defector.id, ...biggerSide.map((m) => m.id), ...loyalPartners.map((p) => p.id)])
        ),
        betrayerIds: [defector.id],
        ...(defectorBreakupLeftIds.length > 0 ? { breakupLeftIds: defectorBreakupLeftIds } : {}),
        ...(defectorBreakupStayedIds.length > 0 ? { breakupStayedIds: defectorBreakupStayedIds } : {}),
      });
    } else {
      // Persuasion check at 1.5x normal odds, scaled by hatred multiplier (1, 0.5, or 0.25)
      const persuadeOdds =
        Math.min(
          1,
          getTributePersuasionProbability(defector, state.config.persuasionRateMultiplier) * 1.5
        ) * defectHateStatus.persuasionMultiplier;
      if (rollChance(persuadeOdds)) {
        acceptedDefectors.push(defector);
        state.achievementFlags.cockroach = true;
        recordSuccessfulPersuasion(
          defector,
          `Defected to ${biggerLeaderBefore.name}'s team before combat`
        );
        recordPersuasionSuccess(state, defector, logs);
        const biggerSideBeforeJoin = [...biggerSide];
        mergePartiesIntoTeam(
          state,
          biggerSide,
          [defector],
          undefined,
          phaseLabel,
          'defected before combat'
        );
        biggerSide.push(defector);
        const leaderConsequences = applyHatedJoinLeaderConsequences(defectHateStatus, state);
        recordBetrayal(state, {
          phaseLabel,
          betrayer: defector,
          kind: 'combat_defection',
          summary: `${defector.name} betrayed ${getPronouns(defector).poss} outnumbered team and switched sides to join ${getPartyLeader(state, biggerSide).name}'s group before combat.`,
          targets: loyalTeammates,
        });
        const defectSuccessText =
          defectHateStatus.hatersInTarget.length > 0
            ? buildHatedJoinSuccessText(
                [defector],
                biggerSideBeforeJoin,
                defector,
                defectHateStatus,
                leaderConsequences,
                'defection'
              )
            : `Seeing ${getPronouns(defector).poss} side outnumbered, ${defector.name} betrays ${getPronouns(defector).poss} teammates and talks ${formatTributeNames(biggerFullTeam)} into letting ${getPronouns(defector).obj} switch sides!`;
        logs.push({
          id: nextId('log'),
          category: 'betrayal',
          text: `${defectSuccessText}${breakupNote}`,
          involvedIds: Array.from(
            new Set([
              defector.id,
              ...biggerFullTeam.map((m) => m.id),
              ...defectHateStatus.hatersInTarget.map((h) => h.hater.id),
              ...loyalPartners.map((p) => p.id),
            ])
          ),
          betrayerIds: [defector.id],
          ...(defectorBreakupLeftIds.length > 0 ? { breakupLeftIds: defectorBreakupLeftIds } : {}),
          ...(defectorBreakupStayedIds.length > 0 ? { breakupStayedIds: defectorBreakupStayedIds } : {}),
        });
      } else {
        failedDefectors.push(defector);
        const reasonSuffix = enemyHater ? formatHateReasonSuffix(enemyHater, defector.id) : '';
        recordBetrayal(state, {
          phaseLabel,
          betrayer: defector,
          kind: 'combat_defection',
          summary: enemyHater
            ? `${defector.name} tried to defect to ${biggerLeaderBefore.name}'s side before combat, but ${enemyHater.name} rejected ${getPronouns(defector).obj} out of hatred.`
            : `${defector.name} tried to defect to ${biggerLeaderBefore.name}'s side before combat, but failed to convince them.`,
          targets: loyalTeammates,
        });
        logs.push({
          id: nextId('log'),
          category: 'betrayal',
          text: enemyHater
            ? `Outnumbered, ${defector.name} tries to betray ${getPronouns(defector).poss} team and switch sides to ${formatTributeNames(biggerSide)}, but ${enemyHater.name} refuses because ${getPronouns(enemyHater).subj} ${v(enemyHater, 'hates', 'hate')} ${defector.name}${reasonSuffix}!${breakupNote}`
            : `Seeing ${getPronouns(defector).poss} side outnumbered, ${defector.name} tries to betray ${getPronouns(defector).poss} teammates and join ${formatTributeNames(biggerFullTeam)}, but they don't trust ${getPronouns(defector).obj} and turn ${getPronouns(defector).obj} away!${breakupNote}`,
          betrayerIds: [defector.id],
          ...(defectorBreakupLeftIds.length > 0 ? { breakupLeftIds: defectorBreakupLeftIds } : {}),
          ...(defectorBreakupStayedIds.length > 0 ? { breakupStayedIds: defectorBreakupStayedIds } : {}),
          involvedIds: Array.from(
            new Set([
              defector.id,
              ...biggerFullTeam.map((m) => m.id),
              ...(enemyHater ? [enemyHater.id] : []),
              ...loyalPartners.map((p) => p.id),
            ])
          ),
        });
      }
    }
  }

  dissolveTeamIfSingle(
    state,
    oldTeamId,
    phaseLabel,
    'only one loyal member remained after pre-combat defection'
  );

  // If 2+ failed defectors exist, they band together into a new 3rd team!
  if (failedDefectors.length >= 2) {
    let newTeam = mergePartiesIntoTeam(
      state,
      [failedDefectors[0]],
      [failedDefectors[1]],
      undefined,
      phaseLabel,
      'banded together after failed pre-combat defection'
    );
    for (let i = 2; i < failedDefectors.length; i++) {
      newTeam = mergePartiesIntoTeam(
        state,
        getTeamMembers(state, newTeam.id),
        [failedDefectors[i]],
        undefined,
        phaseLabel,
        'banded together after failed pre-combat defection'
      );
    }
    if (!opts?.deferThreeWayLog) {
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `Rejected by both sides, ${formatTributeNames(failedDefectors)} band together as a third side, turning the clash into a chaotic three-way fight!`,
        involvedIds: failedDefectors.map((d) => d.id),
      });
    }
  } else if (failedDefectors.length === 1 && !opts?.deferThreeWayLog) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `Rejected by both sides, ${failedDefectors[0].name} is forced to fight everyone alone in a chaotic three-way brawl!`,
      involvedIds: [failedDefectors[0].id],
    });
  }

  const origOutnumbered = aOutnumbered ? partyA : partyB;
  const origBigger = aOutnumbered ? partyB : partyA;
  const updatedOutnumbered = origOutnumbered.filter(
    (m) => m.alive && !defectorIdSet.has(m.id)
  );
  const updatedBigger = [
    ...origBigger.filter((m) => m.alive),
    ...acceptedDefectors.filter((m) => m.alive && !origBigger.some((b) => b.id === m.id)),
  ];
  return {
    newPartyA: aOutnumbered ? updatedOutnumbered : updatedBigger,
    newPartyB: aOutnumbered ? updatedBigger : updatedOutnumbered,
    failedDefectors,
  };
}

export function resolveTeamVsTeamCombat(
  state: EngineState,
  partyA: TributeState[],
  partyB: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  options?: {
    deferPostCombatBandage?: boolean;
    skipEatingUnrecognizedNightlock?: boolean;
    fromTeammates?: boolean;
    skipDefection?: boolean;
    campDefenseSide?: 'A' | 'B';
    campTeamId?: string | null;
    lootMode?: 'full' | 'camp_full_team' | 'hunting_party_weapons_only';
    interruptBeforeFinish?: boolean;
    extraInitialCountA?: number;
    extraInitialCountB?: number;
    initialEncounterCounts?: { a: number; b: number };
    disableMidFightReeval?: boolean;
    disableSpares?: boolean;
    skipRivalDuel?: boolean;
    skipVendettaAnnounce?: boolean;
  }
): void {
  if (isCapitolSiegeMode(state)) return;
  beginDeferredRespects(state);
  const defectionBetrayalStartIdx = state.betrayalHistory.length;
  const defectionDeathStartIdx = state.deathLog.length;
  try {
  const pendingSpares: PendingSpareDecision[] = [];
  let sideAWork = [...partyA];
  let sideBWork = [...partyB];

  // Urban Ruins: Rigged Stairwell Tripwire actively springs on ambushing enemies pre-combat!
  if (state.config.arenaThemeId === 'ruins') {
    const checkRuinsTripwire = (defenders: TributeState[], attackers: TributeState[]) => {
      const rigger = defenders.find(
        (d) =>
          d.alive &&
          d.biomeState?.ruinsTripwireSet &&
          (!d.biomeState.ruinsTripwireLoc || d.biomeState.ruinsTripwireLoc === d.location)
      );
      if (!rigger || !rigger.biomeState) return;
      const liveAttackers = attackers.filter((a) => a.alive);
      if (liveAttackers.length === 0) return;
      rigger.biomeState.ruinsTripwireSet = false;
      rigger.biomeState.ruinsTripwireLoc = null;
      const victim = pickRandom(liveAttackers);
      const bp = chooseWoundBodyPart(victim);
      const isLethal = victim.criticalInjuries.length >= 2 && rollChance(0.35);
      if (isLethal) {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `RUINS TRIPWIRE SPRUNG! Charging into ${rigger.name}'s stairwell, ${victim.name} snags a razor-tensioned salvage wire—collapsing masonry and rebar fatally impale ${victim.name} before the fight even begins!`,
          involvedIds: [rigger.id, victim.id],
        });
        killTribute(state, victim, `${rigger.name}'s rigged urban ruins stairwell tripwire`, phaseLabel, logs, rigger.id);
      } else {
        applyCriticalInjury(
          state,
          victim,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'deep laceration from a stairwell tripwire',
            bodyPart: bp,
            daysRemaining: getWoundDuration(victim.initialStr),
            causedByName: rigger.name,
          },
          logs,
          phaseLabel
        );
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `RUINS TRIPWIRE SPRUNG! ${victim.name} catches ${rigger.name}'s booby-trapped stairwell wire in the rubble, suffering a bleeding gash and staggering into combat off-balance!`,
          involvedIds: [rigger.id, victim.id],
        });
      }
    };
    checkRuinsTripwire(sideAWork, sideBWork);
    checkRuinsTripwire(sideBWork, sideAWork);
    sideAWork = sideAWork.filter((m) => m.alive);
    sideBWork = sideBWork.filter((m) => m.alive);
    if (sideAWork.length === 0 || sideBWork.length === 0 || state.gameOver) {
      return;
    }
  }

  // 6 Natural Biomes: Pre-Combat Tactical & Environmental Hooks
  const fightLoc: LocationId = sideAWork[0]?.location ?? sideBWork[0]?.location ?? 'field';
  const themeId = state.config.arenaThemeId;
  const fightLocLabel = getArenaTheme(themeId).locationLabels[fightLoc] ?? fightLoc;
  const bSys = state.biomeSystemState;

  if (themeId === 'volcano') {
    // Superheated Blade opening sear & Obsidian Edge chipping risk
    const applyVolcanoEdge = (attackers: TributeState[], defenders: TributeState[]) => {
      const superHeated = attackers.find((a) => a.alive && (a.biomeState?.volcanoSuperheatedTurns ?? 0) > 0);
      const liveDefs = defenders.filter((d) => d.alive);
      if (superHeated && liveDefs.length > 0 && rollChance(0.45)) {
        const vic = pickRandom(liveDefs);
        applyCriticalInjury(
          state,
          vic,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'searing burn from a superheated volcanic blade',
            bodyPart: chooseWoundBodyPart(vic),
            daysRemaining: getWoundDuration(vic.initialStr) + 1,
            causedByName: superHeated.name,
          },
          logs,
          phaseLabel
        );
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `SUPERHEATED BLADE! ${superHeated.name}'s vent-tempered weapon sizzles through ${vic.name}'s guard, searing a slow-healing burn wound!`,
          involvedIds: [superHeated.id, vic.id],
        });
      }
      for (const a of attackers) {
        if (a.alive && a.hasObsidianHoning && rollChance(0.18)) {
          a.hasObsidianHoning = false;
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `OBSIDIAN EDGE CHIPPED: Clashing metal shatters the volcanic glass edge on ${a.name}'s weapon—it will need to be re-knapped on the basalt ridges!`,
            involvedIds: [a.id],
          });
        }
      }
    };
    applyVolcanoEdge(sideAWork, sideBWork);
    applyVolcanoEdge(sideBWork, sideAWork);

    // Active Lava Fissure knockback peril
    if (bSys?.volcanoActiveLavaLoc === fightLoc && rollChance(0.26)) {
      const allFighters = [...sideAWork, ...sideBWork].filter((m) => m.alive);
      if (allFighters.length >= 2) {
        const victim = pickRandom(allFighters);
        const foes = (sideAWork.includes(victim) ? sideBWork : sideAWork).filter((m) => m.alive);
        const shover = foes.length > 0 ? pickRandom(foes) : null;
        if (victim.dex <= 0 && rollChance(0.45)) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `MAGMA FISSURE KNOCKBACK! ${shover ? `${shover.name} shoves` : 'A desperate scramble sends'} ${victim.name} tumbling backward over the crusted lip straight into a glowing lava channel in ${fightLocLabel}!`,
            involvedIds: shover ? [shover.id, victim.id] : [victim.id],
          });
          killTribute(state, victim, shover ? `shoved into molten lava by ${shover.name}` : 'falling into an active magma fissure', phaseLabel, logs, shover?.id);
        } else {
          applyCriticalInjury(
            state,
            victim,
            {
              id: nextId('inj'),
              kind: 'wound',
              woundType: 'blistering magma-edge scorch burns',
              bodyPart: chooseWoundBodyPart(victim),
              daysRemaining: 2,
              causedByName: shover?.name,
            },
            logs,
            phaseLabel
          );
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `LAVA EDGE SCORCH: ${victim.name} barely catches footing at the rim of a glowing magma fissure during the clash, suffering blistering radiant burns!`,
            involvedIds: shover ? [shover.id, victim.id] : [victim.id],
          });
        }
      }
    }
  } else if (themeId === 'alcatraz_prison') {
    const checkSearchlightAmbush = (attackers: TributeState[], targets: TributeState[]) => {
      const litTarget = targets.find((m) => m.alive && m.biomeState?.alcatrazIlluminated);
      const liveAttackers = attackers.filter((a) => a.alive);
      if (litTarget && litTarget.biomeState && liveAttackers.length > 0 && rollChance(0.55)) {
        litTarget.biomeState.alcatrazIlluminated = false;
        const striker = pickRandom(liveAttackers);
        applyCriticalInjury(
          state,
          litTarget,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'searchlight-exposed ambush slash',
            bodyPart: chooseWoundBodyPart(litTarget),
            daysRemaining: 2,
            causedByName: striker.name,
          },
          logs,
          phaseLabel
        );
        logs.push({
          id: nextId('log'),
          category: 'combat',
          locationId: fightLoc,
          text: `SEARCHLIGHT EXPOSURE! Silhouette lit up by a sweeping Alcatraz Watchtower beam, ${litTarget.name} is blindsided by ${striker.name} in ${fightLocLabel} before ${getPronouns(litTarget).subj} can dive into shadow!`,
          involvedIds: [striker.id, litTarget.id],
        });
      }
    };
    checkSearchlightAmbush(sideAWork, sideBWork);
    checkSearchlightAmbush(sideBWork, sideAWork);
  } else if (themeId === 'abandoned_subway') {
    // 1. Tunnel Blackout Ambush (flare / Transit Insulator Kit / high DEX advantage in pitch-black tunnels)
    if (bSys?.subwayBlackout && rollChance(0.42)) {
      const checkBlackoutAmbush = (attackers: TributeState[], targets: TributeState[]) => {
        const hunter = attackers.find(
          (a) =>
            a.alive &&
            (a.biomeState?.subwayHasFlare ||
              a.biomeCraftedPerk === 'hazard_ward' ||
              a.hasBiomeCraftedItem ||
              a.dex >= 2)
        );
        const blindTarget = targets.find(
          (t) =>
            t.alive &&
            !t.biomeState?.subwayHasFlare &&
            t.biomeCraftedPerk !== 'hazard_ward' &&
            !t.hasBiomeCraftedItem
        );
        if (hunter && blindTarget) {
          const usedFlare = Boolean(hunter.biomeState?.subwayHasFlare);
          applyCriticalInjury(
            state,
            blindTarget,
            {
              id: nextId('inj'),
              kind: 'wound',
              woundType: usedFlare ? 'flare-blinded ambush cut' : 'blackout tunnel ambush slash',
              bodyPart: chooseWoundBodyPart(blindTarget),
              daysRemaining: 2,
              causedByName: hunter.name,
            },
            logs,
            phaseLabel
          );
          logs.push({
            id: nextId('log'),
            category: 'combat',
            locationId: fightLoc,
            text: usedFlare
              ? `BLACKOUT FLARE AMBUSH! Popping a blinding red rail flare in the pitch-black ${fightLocLabel}, ${hunter.name} dazzles ${blindTarget.name} and scores a brutal opening strike!`
              : `TUNNEL BLACKOUT AMBUSH! Navigating the pitch-black ${fightLocLabel} by ear, ${hunter.name} lunges out of the shadows and slashes ${blindTarget.name} before ${getPronouns(blindTarget).subj} can react!`,
            involvedIds: [hunter.id, blindTarget.id],
          });
          return true;
        }
        return false;
      };
      if (!checkBlackoutAmbush(sideAWork, sideBWork)) {
        checkBlackoutAmbush(sideBWork, sideAWork);
      }
    }
    // 2. Live 600-Volt Third-Rail Arc on Express Tracks ('field')
    if (fightLoc === 'field' && bSys?.subwayThirdRailLive && rollChance(0.34)) {
      const vulnerable = [...sideAWork, ...sideBWork].filter(
        (m) =>
          m.alive &&
          m.biomeCraftedPerk !== 'hazard_ward' &&
          !m.hasBiomeCraftedItem &&
          m.armorId !== 'sub_hazmat_suit'
      );
      if (vulnerable.length > 0) {
        const vic = pickRandom(vulnerable);
        const oppPool = (sideAWork.includes(vic) ? sideBWork : sideAWork).filter((m) => m.alive);
        const shover = oppPool.length > 0 ? pickRandom(oppPool) : null;
        applyCriticalInjury(
          state,
          vic,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'third-rail electrical burn',
            bodyPart: chooseWoundBodyPart(vic),
            daysRemaining: 2,
            causedByName: shover?.name,
          },
          logs,
          phaseLabel
        );
        logs.push({
          id: nextId('log'),
          category: 'combat',
          locationId: fightLoc,
          text: shover
            ? `600-VOLT THIRD RAIL! ${shover.name} drives ${vic.name} backward across the energized Express Tracks—a blinding blue arc leaps off the live rail and scorches ${vic.name}!`
            : `600-VOLT THIRD RAIL! Losing footing during the clash on the Express Tracks, ${vic.name} brushes the energized rail and takes a searing electrical burn!`,
          involvedIds: shover ? [shover.id, vic.id] : [vic.id],
        });
      }
    }
    // 3. Ghost Express Rail-Shove hazard when train barrels through fight sector
    if (bSys?.subwayGhostExpressLoc === fightLoc && rollChance(0.32)) {
      const allFighters = [...sideAWork, ...sideBWork].filter((m) => m.alive);
      if (allFighters.length >= 2) {
        const vic = pickRandom(allFighters);
        const oppPool = (sideAWork.includes(vic) ? sideBWork : sideAWork).filter((m) => m.alive);
        const shover = oppPool.length > 0 ? pickRandom(oppPool) : null;
        if (shover) {
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'wound',
              woundType: 'subway rail-shove impact bruising',
              bodyPart: 'stomach',
              isBlunt: true,
              daysRemaining: 2,
              causedByName: shover.name,
            },
            logs,
            phaseLabel
          );
          logs.push({
            id: nextId('log'),
            category: 'combat',
            locationId: fightLoc,
            text: `GHOST EXPRESS SHOVE! Headlights blaze down ${fightLocLabel} as ${shover.name} body-checks ${vic.name} toward the screeching driverless train—${vic.name} barely rolls clear into the ballast, battered by the rushing steel!`,
            involvedIds: [shover.id, vic.id],
          });
        }
      }
    }
  } else if (themeId === 'moor') {
    // Tolling Mausoleum Bell or Will-o'-the-Wisp dread opening against unwarded fighters
    if ((bSys?.moorBellLoc === fightLoc || bSys?.moorWispLoc === fightLoc) && rollChance(0.36)) {
      const unwarded = [...sideAWork, ...sideBWork].filter(
        (m) => m.alive && !m.hasWardingCharm && m.biomeCraftedPerk !== 'hazard_ward'
      );
      if (unwarded.length > 0) {
        const rattled = pickRandom(unwarded);
        const oppPool = (sideAWork.includes(rattled) ? sideBWork : sideAWork).filter((m) => m.alive);
        const striker = oppPool.length > 0 ? pickRandom(oppPool) : null;
        if (striker) {
          rattled.insanityPoints = Math.min(rattled.insanityThreshold + 10, (rattled.insanityPoints ?? 0) + 1);
          applyCriticalInjury(
            state,
            rattled,
            {
              id: nextId('inj'),
              kind: 'wound',
              woundType: 'barrow mist ambush cut',
              bodyPart: chooseWoundBodyPart(rattled),
              daysRemaining: 2,
              causedByName: striker.name,
            },
            logs,
            phaseLabel
          );
          const cue =
            bSys?.moorBellLoc === fightLoc
              ? 'the booming toll of the Iron Mausoleum Bell'
              : 'flickering Will-o’-the-Wisp marsh lights';
          logs.push({
            id: nextId('log'),
            category: 'combat',
            locationId: fightLoc,
            text: `HAUNTED DISTRACTION! Rattled by ${cue} across ${fightLocLabel}, unwarded ${rattled.name} drops ${getPronouns(rattled).poss} guard—giving ${striker.name} a clean opening slash!`,
            involvedIds: [striker.id, rattled.id],
          });
        }
      }
    }
  } else if (themeId === 'bayou') {
    // Moss-Curtain Blind weighted snare-net drop
    const checkMossSnare = (ambushers: TributeState[], foes: TributeState[]) => {
      const blindHolder = ambushers.find((m) => m.alive && m.biomeState?.bayouInMossBlind);
      const liveFoes = foes.filter((f) => f.alive);
      if (blindHolder && blindHolder.biomeState && liveFoes.length > 0 && rollChance(0.45)) {
        blindHolder.biomeState.bayouInMossBlind = false;
        const vic = pickRandom(liveFoes);
        applyCriticalInjury(
          state,
          vic,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'bruised ribs from a weighted canopy snare-net drop',
            bodyPart: 'stomach',
            isBlunt: true,
            daysRemaining: 2,
            causedByName: blindHolder.name,
          },
          logs,
          phaseLabel
        );
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `MOSS-BLIND SNARE! Dropping a weighted vine net from ${blindHolder.name}'s Spanish-moss canopy blind, ${blindHolder.name} slams ${vic.name} flat into the cypress roots!`,
          involvedIds: [blindHolder.id, vic.id],
        });
      }
    };
    checkMossSnare(sideAWork, sideBWork);
    checkMossSnare(sideBWork, sideAWork);

    // Flammable Marsh-Gas Ignition mid-fight (INT >= 2)
    if (bSys?.bayouMarshGasLoc === fightLoc && rollChance(0.32)) {
      const allFighters = [...sideAWork, ...sideBWork].filter((m) => m.alive);
      const sparker = allFighters.find((m) => m.int >= 2);
      if (sparker) {
        const enemies = (sideAWork.includes(sparker) ? sideBWork : sideAWork).filter((m) => m.alive);
        if (enemies.length > 0) {
          const vic = pickRandom(enemies);
          if (vic.criticalInjuries.length >= 2 && rollChance(0.35)) {
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `MARSH-GAS IGNITION! ${sparker.name} strikes a spark into a bubbling swamp-gas pocket—an explosive blue flash engulfs ${vic.name} in ${fightLocLabel}!`,
              involvedIds: [sparker.id, vic.id],
            });
            killTribute(state, vic, `a marsh-gas flash explosion ignited by ${sparker.name}`, phaseLabel, logs, sparker.id);
          } else {
            applyCriticalInjury(
              state,
              vic,
              {
                id: nextId('inj'),
                kind: 'wound',
                woundType: 'flash-burn blisters from ignited marsh gas',
                bodyPart: chooseWoundBodyPart(vic),
                daysRemaining: 2,
                causedByName: sparker.name,
              },
              logs,
              phaseLabel
            );
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `MARSH-GAS IGNITION! ${sparker.name} ignites a pocket of swamp methane mid-clash, scorching ${vic.name} in a blinding blue fireball!`,
              involvedIds: [sparker.id, vic.id],
            });
          }
        }
      }
    }
  } else if (themeId === 'cavern') {
    // Loud combat amplifies acoustic Cavern Resonance & sets echo sector
    if (bSys) {
      bSys.cavernResonance = Math.min(100, (bSys.cavernResonance ?? 15) + 10);
      bSys.cavernEchoSector = fightLoc;
    }
    const checkCavernTricks = (users: TributeState[], foes: TributeState[]) => {
      const liveFoes = foes.filter((f) => f.alive);
      if (liveFoes.length === 0) return;
      // Quartz Caltrops
      const rigger = users.find((u) => u.alive && u.biomeState?.cavernCaltropsLoc === fightLoc);
      if (rigger && rigger.biomeState) {
        rigger.biomeState.cavernCaltropsLoc = null;
        const vic = pickRandom(liveFoes);
        applyCriticalInjury(
          state,
          vic,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'deep punctures from razor-sharp quartz caltrops',
            bodyPart: 'left leg',
            daysRemaining: 2,
            causedByName: rigger.name,
          },
          logs,
          phaseLabel
        );
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `QUARTZ CALTROPS SPRUNG! Charging through the gloom, ${vic.name} treads straight onto ${rigger.name}'s scattered crystal splinters, hobbling into the fight bleeding!`,
          involvedIds: [rigger.id, vic.id],
        });
      }
      // Prismatic Flash-Blind
      const flasher = users.find((u) => u.alive && u.biomeState?.cavernFlashBlindReady);
      if (flasher && flasher.biomeState) {
        flasher.biomeState.cavernFlashBlindReady = false;
        const vic = pickRandom(liveFoes);
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `PRISMATIC FLASH-BLIND! ${flasher.name} bounces blinding lantern rays off a towering quartz facet straight into ${vic.name}'s eyes, seizing the opening strike!`,
          involvedIds: [flasher.id, vic.id],
        });
      }
      // Hallucinogenic Spore-Bomb
      const bomber = users.find((u) => u.alive && (u.biomeState?.cavernSporeBombs ?? 0) > 0);
      if (bomber && bomber.biomeState && rollChance(0.65)) {
        bomber.biomeState.cavernSporeBombs = Math.max(0, (bomber.biomeState.cavernSporeBombs ?? 1) - 1);
        for (const f of liveFoes) {
          addInsanityPoints(
            state,
            f,
            2,
            `${f.name} hallucinates wildly from cavern spore-bomb fumes`,
            logs,
            phaseLabel,
            undefined,
            true
          );
        }
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `SPORE-BOMB DETONATED! ${bomber.name} hurls a brittle violet fungal sac that bursts in a swirling hallucinogenic cloud, disorienting ${formatTributeNames(liveFoes)}!`,
          involvedIds: [bomber.id, ...liveFoes.map((f) => f.id)],
        });
      }
    };
    checkCavernTricks(sideAWork, sideBWork);
    checkCavernTricks(sideBWork, sideAWork);
  } else if (themeId === 'alpine') {
    if (bSys) {
      bSys.alpineAvalancheRisk = Math.min(100, (bSys.alpineAvalancheRisk ?? 20) + 12);
    }
    const checkLedgeShove = (holders: TributeState[], foes: TributeState[]) => {
      const high = holders.find((h) => h.alive && h.biomeState?.alpineHighGround);
      const liveFoes = foes.filter((f) => f.alive);
      if (high && liveFoes.length > 0 && rollChance(0.28)) {
        const vic = pickRandom(liveFoes);
        const ropeAlly = liveFoes.find(
          (ally) => ally.id !== vic.id && ally.alive && ally.biomeState?.alpineHasRopeAnchor
        );
        if (vic.hasClimbingCrampons || vic.biomeState?.alpineHasRopeAnchor) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `ROPE ANCHOR SAVE! ${high.name} drives ${vic.name} backward off a snowy granite ledge, but ${vic.name}'s Climbing Crampons & Rope Anchor catch the rock face and haul ${vic.name} back up!`,
            involvedIds: [high.id, vic.id],
          });
        } else if (ropeAlly) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `ROPE ANCHOR TEAM SAVE! ${high.name} shoves ${vic.name} over a sheer precipice, but ${ropeAlly.name} catches ${vic.name} on a belayed climbing rope and hauls ${vic.name} back onto the ridge!`,
            involvedIds: [high.id, ropeAlly.id, vic.id],
          });
        } else if (rollChance(0.32)) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `RIDGE DROP-OFF! Fighting from high ground on ${fightLocLabel}, ${high.name} shoves ${vic.name} off the sheer icy precipice into the abyss below!`,
            involvedIds: [high.id, vic.id],
          });
          killTribute(state, vic, `shoved off an alpine ridge cliff by ${high.name}`, phaseLabel, logs, high.id);
        } else {
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'wound',
              woundType: 'cracked ribs from sliding down a jagged alpine cliff ledge',
              bodyPart: 'stomach',
              isBlunt: true,
              daysRemaining: 2,
              causedByName: high.name,
            },
            logs,
            phaseLabel
          );
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `CLIFF LEDGE SLIP: ${high.name} leverages ridge high-ground to knock ${vic.name} tumbling onto a lower rocky outcrop!`,
            involvedIds: [high.id, vic.id],
          });
        }
      }
    };
    checkLedgeShove(sideAWork, sideBWork);
    checkLedgeShove(sideBWork, sideAWork);
  } else if (themeId === 'savanna') {
    if (bSys?.savannaHerdLoc === fightLoc && rollChance(0.26)) {
      const allFighters = [...sideAWork, ...sideBWork].filter((m) => m.alive);
      if (allFighters.length > 0) {
        const trampled = pickRandom(allFighters);
        if (trampled.dex <= 0 && rollChance(0.30)) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `HERD STAMPEDE! The clash spooks the migrating wildebeest herd in ${fightLocLabel}, trampling ${trampled.name} beneath hundreds of thundering hooves!`,
            involvedIds: [trampled.id],
          });
          killTribute(state, trampled, 'trampled by a panicked savanna wildebeest stampede', phaseLabel, logs);
        } else {
          applyCriticalInjury(
            state,
            trampled,
            {
              id: nextId('inj'),
              kind: 'wound',
              woundType: 'hoof bruises from a startled savanna herd stampede',
              bodyPart: 'right leg',
              isBlunt: true,
              daysRemaining: 2,
            },
            logs,
            phaseLabel
          );
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `HERD STAMPEDE! Startled by the clash in ${fightLocLabel}, galloping zebra and wildebeest scatter the fighters and clip ${trampled.name}!`,
            involvedIds: [trampled.id],
          });
        }
      }
    }
  } else if (themeId === 'tropical_island') {
    // Active Signal Flare Gun Incendiary Opening Shot!
    const checkFlareShot = (shooters: TributeState[], foes: TributeState[]) => {
      const shooter = shooters.find((s) => s.alive && s.biomeState?.hasFlareGun);
      const liveFoes = foes.filter((f) => f.alive);
      if (shooter && shooter.biomeState && liveFoes.length > 0 && rollChance(0.84)) {
        shooter.biomeState.hasFlareGun = false;
        const vic = pickRandom(liveFoes);
        if (vic.criticalInjuries.length >= 1 && rollChance(0.35)) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `INCENDIARY FLARE SHOT! ${shooter.name} levels the Castaway Signal Flare Gun point-blank and fires a blazing magnesium bolt straight through ${vic.name}'s chest!`,
            involvedIds: [shooter.id, vic.id],
          });
          killTribute(state, vic, `an incendiary signal flare fired by ${shooter.name}`, phaseLabel, logs, shooter.id);
        } else {
          applyCriticalInjury(
            state,
            vic,
            {
              id: nextId('inj'),
              kind: 'wound',
              woundType: 'blistering magnesium burns from a signal flare shot',
              bodyPart: chooseWoundBodyPart(vic),
              daysRemaining: 3,
              causedByName: shooter.name,
            },
            logs,
            phaseLabel
          );
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `INCENDIARY FLARE SHOT! Opening the fight, ${shooter.name} fires a blinding crimson flare into ${vic.name}, scorching and dazzling ${vic.name} before blades even cross!`,
            involvedIds: [shooter.id, vic.id],
          });
        }
      }
    };
    checkFlareShot(sideAWork, sideBWork);
    checkFlareShot(sideBWork, sideAWork);

    // Fire-Coral Cuts peril when clashing on Sun-Bleached Atoll (field)
    if (fightLoc === 'field' && rollChance(0.34)) {
      const allFighters = [...sideAWork, ...sideBWork].filter((m) => m.alive);
      if (allFighters.length > 0) {
        const scraped = pickRandom(allFighters);
        if (!scraped.biomeState) scraped.biomeState = {};
        scraped.biomeState.islandFireCoralTurns = 2;
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `FIRE-CORAL CUTS! Rolling across the jagged reef flats during the fight, ${scraped.name} slices skin on venomous fire coral (-0.9 combat until flushed with fresh water)!`,
          involvedIds: [scraped.id],
        });
      }
    }
  }

  sideAWork = sideAWork.filter((m) => m.alive);
  sideBWork = sideBWork.filter((m) => m.alive);
  if (sideAWork.length === 0 || sideBWork.length === 0 || state.gameOver) {
    return;
  }

  // Low-INT (<= 0) camp defenders have a 5% chance to accidentally trigger their own camp trap when combat starts!
  if (options?.campDefenseSide) {
    const defSide = options.campDefenseSide === 'A' ? sideAWork : sideBWork;
    const atkSide = options.campDefenseSide === 'A' ? sideBWork : sideAWork;
    const campTrap = getPartyTrap(state, defSide);
    if (campTrap) {
      const clumsyDefender = defSide.find(
        (d) => d.alive && !isCriticallyIncapacitated(state, d) && d.int <= 0 && rollChance(0.05)
      );
      if (clumsyDefender) {
        const trapOwner = getPartyTrapOwner(state, defSide);
        clearPartyTrap(state, defSide);
        recordHazardEncounter(clumsyDefender);
        if (campTrap === 'mines') {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `In the panic as the fight starts, ${clumsyDefender.name} forgets where ${getPronouns(clumsyDefender).poss} own camp's mines are buried and steps on one, blowing ${getPronouns(clumsyDefender).refl} up!`,
            involvedIds: [clumsyDefender.id],
          });
          destroyHalfItemsFromMineBlast(clumsyDefender);
          killTribute(
            state,
            clumsyDefender,
            `stepped on ${trapOwner.id === clumsyDefender.id ? getPronouns(clumsyDefender).poss : `${trapOwner.name}'s`} own camp proximity mine`,
            phaseLabel,
            logs
          );
        } else {
          const atkLeader = getPartyLeader(state, atkSide);
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `In the rush as combat breaks out, ${clumsyDefender.name} accidentally steps right into ${getPronouns(clumsyDefender).poss} own team's ${campTrap} trap and is stuck helplessly out of the fight!`,
            involvedIds: [clumsyDefender.id],
          });
          pendingSpares.push({
            loser: clumsyDefender,
            winner: atkLeader,
            winnerTeamIdAtFight: atkLeader.teamId,
            weaponId: atkLeader.weaponId,
          });
        }
      }
    }
  }

  // Pre-combat defection check for outnumbered neutral/evil non-leaders
  let preCombatDefectionOccurred = false;
  if (!options?.skipDefection && !options?.fromTeammates) {
    const defection = tryPreCombatDefection(state, sideAWork, sideBWork, logs, phaseLabel);
    if (defection) {
      preCombatDefectionOccurred = true;
      sideAWork = defection.newPartyA;
      sideBWork = defection.newPartyB;
      if (defection.failedDefectors.length > 0) {
        resolveThreeWayChaoticFight(
          state,
          sideAWork,
          sideBWork,
          defection.failedDefectors,
          logs,
          phaseLabel,
          options
        );
        return;
      }
    }
  }

  const aliveAtStartIds = new Set<string>(
    [...sideAWork, ...sideBWork].filter((t) => t.alive).map((t) => t.id)
  );

  const isWoundedDown = (t: TributeState) =>
    pendingSpares.some((s) => s.loser.id === t.id) || isCriticallyIncapacitated(state, t);

  let activeA = sideAWork.filter((t) => t.alive && !isWoundedDown(t));
  let activeB = sideBWork.filter((t) => t.alive && !isWoundedDown(t));
  const initialCountA = activeA.length;
  const initialCountB = activeB.length;
  const vendettaCtx = options?.skipVendettaAnnounce
    ? null
    : detectAndAnnounceVendettaClash(
        state,
        activeA,
        activeB,
        logs,
        phaseLabel,
        { fromTeammates: options?.fromTeammates }
      );

  // Rival 1v1 Duel option when rivals encounter each other and at least one side has allies.
  // Brave tributes are more likely to agree to a 1v1 even with allies; cowardly tributes are much less likely.
  if (
    !options?.fromTeammates &&
    !options?.skipRivalDuel &&
    !options?.campDefenseSide &&
    activeA.length > 0 &&
    activeB.length > 0 &&
    (activeA.length > 1 || activeB.length > 1)
  ) {
    let duelRivalA: TributeState | null = null;
    let duelRivalB: TributeState | null = null;
    if (
      vendettaCtx &&
      activeA.some((t) => t.id === vendettaCtx.rivalA.id) &&
      activeB.some((t) => t.id === vendettaCtx.rivalB.id)
    ) {
      duelRivalA = vendettaCtx.rivalA;
      duelRivalB = vendettaCtx.rivalB;
    } else {
      let bestPrio = 0;
      for (const a of activeA) {
        for (const b of activeB) {
          const prio = Math.max(getHatePriority(a, b), getHatePriority(b, a));
          if (prio > bestPrio) {
            bestPrio = prio;
            duelRivalA = a;
            duelRivalB = b;
          }
        }
      }
    }

    const isInMultiCrewHaloVehicle = (t: TributeState): boolean => {
      if (state.config.arenaThemeId === 'halo_ring' && isTributeFightingInHaloVehicle(state, t)) {
        const vh = getTributeHaloVehicle(state, t);
        return Boolean(vh && getVehicleCrewTributes(state, vh.instance).length > 1);
      }
      if (state.config.arenaThemeId === 'mad_max' && getActiveCombatMadMaxVehicle(state, t) !== null) {
        const vh = getTributeMadMaxVehicle(state, t);
        return Boolean(vh && getMadMaxVehicleCrewRoles(state, vh.instance).length > 1);
      }
      if (
        state.config.arenaThemeId === 'star_wars_tatooine' &&
        getActiveCombatStarWarsVehicle(state, t) !== null
      ) {
        const vh = getTributeStarWarsVehicle(state, t);
        return Boolean(vh && getStarWarsVehicleCrewRoles(state, vh.instance).length > 1);
      }
      return false;
    };

    if (
      duelRivalA &&
      duelRivalB &&
      !isInMultiCrewHaloVehicle(duelRivalA) &&
      !isInMultiCrewHaloVehicle(duelRivalB)
    ) {
      const getDuelWillingness = (t: TributeState): number => {
        const effCourage = getEffectiveEncounterCourage(t);
        if (effCourage === 'brave') return 0.65;
        if (effCourage === 'cowardly') return 0.1;
        return 0.35;
      };
      const aHasTeam = activeA.length > 1;
      const bHasTeam = activeB.length > 1;
      const duelChance =
        aHasTeam && bHasTeam
          ? Math.min(0.65, getDuelWillingness(duelRivalA) * getDuelWillingness(duelRivalB) * 1.15)
          : aHasTeam
          ? getDuelWillingness(duelRivalA)
          : getDuelWillingness(duelRivalB);

      if (rollChance(duelChance)) {
        if (aHasTeam && bHasTeam) {
          const restA = sideAWork.filter((t) => t.id !== duelRivalA!.id);
          const restB = sideBWork.filter((t) => t.id !== duelRivalB!.id);
          const aliveRestA = restA.filter((t) => t.alive && !isWoundedDown(t));
          const aliveRestB = restB.filter((t) => t.alive && !isWoundedDown(t));
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `Breaking away from their teams, rivals ${duelRivalA.name} and ${duelRivalB.name} agree to settle their grudge in a personal 1-on-1 duel while ${formatTributeNames(aliveRestA)} and ${formatTributeNames(aliveRestB)} battle separately!`,
            involvedIds: Array.from(
              new Set([
                duelRivalA.id,
                duelRivalB.id,
                ...aliveRestA.map((t) => t.id),
                ...aliveRestB.map((t) => t.id),
              ])
            ),
          });
          resolveTeamVsTeamCombat(state, [duelRivalA], [duelRivalB], logs, phaseLabel, {
            ...options,
            initialEncounterCounts: undefined,
            extraInitialCountA: 0,
            extraInitialCountB: 0,
            skipDefection: true,
            skipRivalDuel: true,
            skipVendettaAnnounce: true,
            disableMidFightReeval: true,
          });
          resolveVendettaClashAftermath(
            state,
            vendettaCtx,
            [duelRivalA],
            [duelRivalB],
            aliveAtStartIds,
            logs,
            phaseLabel
          );
          if (aliveRestA.length > 0 && aliveRestB.length > 0) {
            resolveTeamVsTeamCombat(state, restA, restB, logs, phaseLabel, {
              ...options,
              initialEncounterCounts: undefined,
              extraInitialCountA: 0,
              extraInitialCountB: 0,
              skipDefection: true,
              skipRivalDuel: true,
              skipVendettaAnnounce: true,
            });
          }
          return;
        } else {
          const teamedRival = aHasTeam ? duelRivalA : duelRivalB;
          const soloRival = aHasTeam ? duelRivalB : duelRivalA;
          const teamedAllies = (aHasTeam ? activeA : activeB).filter(
            (t) => t.id !== teamedRival.id
          );
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `${teamedRival.name} waves ${getPronouns(teamedRival).poss} allies back and challenges rival ${soloRival.name} to a 1-on-1 duel—${formatTributeNames(teamedAllies)} ${pv(teamedAllies, 'steps', 'step')} aside to let them settle their grudge alone!`,
            involvedIds: Array.from(
              new Set([
                teamedRival.id,
                soloRival.id,
                ...teamedAllies.map((t) => t.id),
              ])
            ),
          });
          resolveTeamVsTeamCombat(state, [teamedRival], [soloRival], logs, phaseLabel, {
            ...options,
            initialEncounterCounts: undefined,
            extraInitialCountA: 0,
            extraInitialCountB: 0,
            skipDefection: true,
            skipRivalDuel: true,
            skipVendettaAnnounce: true,
            disableMidFightReeval: true,
          });
          resolveVendettaClashAftermath(
            state,
            vendettaCtx,
            [duelRivalA],
            [duelRivalB],
            aliveAtStartIds,
            logs,
            phaseLabel
          );
          if (soloRival.alive && !teamedRival.alive) {
            const livingAllies = teamedAllies.filter((t) => t.alive);
            if (livingAllies.length > 0) {
              logs.push({
                id: nextId('log'),
                category: 'movement',
                text: `Honoring the duel, ${formatTributeNames(livingAllies)} ${pv(livingAllies, 'watches', 'watch')} in stunned silence as ${soloRival.name} withdraws after defeating ${teamedRival.name}.`,
                involvedIds: [soloRival.id, teamedRival.id, ...livingAllies.map((t) => t.id)],
              });
            }
          }
          return;
        }
      }
    }
  }

  // Halo Ring: Opening Splash Grenades & EMP/Vehicle Hijacks run AFTER fight-start / vendetta / duel announcements!
  if (state.config.arenaThemeId === 'halo_ring' && activeA.length > 0 && activeB.length > 0) {
    runHaloPrePvpSpecialExchange(
      state,
      activeA,
      activeB,
      logs,
      () => nextId('log'),
      (v, c, k) => killTribute(state, v, c, phaseLabel, logs, k ?? undefined),
      (v, wDesc, isSev) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: isSev ? 'severe blast wound' : 'shrapnel wound',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: wDesc,
          },
          logs,
          phaseLabel
        );
      }
    );
    sideAWork = sideAWork.filter((m) => m.alive);
    sideBWork = sideBWork.filter((m) => m.alive);
    activeA = sideAWork.filter((t) => t.alive && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && !isWoundedDown(t));
    if (activeA.length === 0 || activeB.length === 0 || state.gameOver) {
      return;
    }
  } else if (
    state.config.arenaThemeId === 'mortal_kombat_outworld' &&
    activeA.length > 0 &&
    activeB.length > 0
  ) {
    runMortalKombatPrePvpExchange(
      state,
      activeA,
      activeB,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'kombat impact wound',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel
        );
      }
    );
    sideAWork = sideAWork.filter((m) => m.alive);
    sideBWork = sideBWork.filter((m) => m.alive);
    activeA = sideAWork.filter((t) => t.alive && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && !isWoundedDown(t));
    if (activeA.length === 0 || activeB.length === 0 || state.gameOver) {
      return;
    }
  } else if (state.config.arenaThemeId === 'mad_max' && activeA.length > 0 && activeB.length > 0) {
    runMadMaxPrePvpExchange(
      state,
      activeA,
      activeB,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'harpoon gash',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel
        );
      },
      (v, causeDesc, atk) => killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id)
    );
    sideAWork = sideAWork.filter((m) => m.alive);
    sideBWork = sideBWork.filter((m) => m.alive);
    activeA = sideAWork.filter((t) => t.alive && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && !isWoundedDown(t));
    if (activeA.length === 0 || activeB.length === 0 || state.gameOver) {
      return;
    }
  } else if (
    state.config.arenaThemeId === 'star_wars_tatooine' &&
    activeA.length > 0 &&
    activeB.length > 0
  ) {
    runStarWarsPrePvpExchange(
      state,
      activeA,
      activeB,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'Force-arc plasma burn',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel
        );
      },
      (v, causeDesc, atk) => killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id)
    );
    sideAWork = sideAWork.filter((m) => m.alive);
    sideBWork = sideBWork.filter((m) => m.alive);
    activeA = sideAWork.filter((t) => t.alive && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && !isWoundedDown(t));
    if (activeA.length === 0 || activeB.length === 0 || state.gameOver) {
      return;
    }
  } else if (
    state.config.arenaThemeId === 'star_trek_enterprise' &&
    activeA.length > 0 &&
    activeB.length > 0
  ) {
    runStarTrekPrePvpExchange(
      state,
      activeA,
      activeB,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'cloaked ambush slash',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel
        );
      }
    );
    sideAWork = sideAWork.filter((m) => m.alive);
    sideBWork = sideBWork.filter((m) => m.alive);
    activeA = sideAWork.filter((t) => t.alive && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && !isWoundedDown(t));
    if (activeA.length === 0 || activeB.length === 0 || state.gameOver) {
      return;
    }
  } else if (
    state.config.arenaThemeId === 'shreks_swamp' &&
    activeA.length > 0 &&
    activeB.length > 0
  ) {
    const shrekTeamRes = runShrekPrePvpExchange(
      state,
      activeA,
      activeB,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (v, causeDesc) => {
        const bp = chooseWoundBodyPart(v);
        applyCriticalInjury(
          state,
          v,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'fairytale ambush slash',
            bodyPart: bp,
            daysRemaining: getWoundDuration(v.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel
        );
      },
      true
    );
    if (shrekTeamRes.truceTriggered) {
      return;
    }
    sideAWork = sideAWork.filter((m) => m.alive);
    sideBWork = sideBWork.filter((m) => m.alive);
    activeA = sideAWork.filter((t) => t.alive && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && !isWoundedDown(t));
    if (activeA.length === 0 || activeB.length === 0 || state.gameOver) {
      return;
    }
  } else if (
    state.config.arenaThemeId === 'dune_arrakis' &&
    activeA.length > 0 &&
    activeB.length > 0
  ) {
    // Prioritize any Lasgun vs Holtzman Shield pair, otherwise any Voice user or lead clashers!
    let leadA = activeA[0];
    let leadB = activeB[0];
    outerDunePair: for (const a of activeA) {
      for (const b of activeB) {
        const aShield = Boolean(a.biomeState?.duneShieldActive) || a.armorId === 'dune_holtzman_shield';
        const bShield = Boolean(b.biomeState?.duneShieldActive) || b.armorId === 'dune_holtzman_shield';
        if ((a.weaponId === 'dune_lasgun' && bShield) || (b.weaponId === 'dune_lasgun' && aShield)) {
          leadA = a;
          leadB = b;
          break outerDunePair;
        }
      }
    }
    const duneTeamOutcome = runDunePreCombatCheck(
      state,
      leadA,
      leadB,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (victim, cause, killerId, logArr) =>
        killTribute(state, victim, cause, phaseLabel, logArr, killerId ?? undefined),
      (victim, causeDesc) => {
        const bp = chooseWoundBodyPart(victim);
        applyCriticalInjury(
          state,
          victim,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: 'shockwave laceration',
            bodyPart: bp,
            daysRemaining: getWoundDuration(victim.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel
        );
      }
    );
    sideAWork = sideAWork.filter((m) => m.alive && m.location === leadA.location);
    sideBWork = sideBWork.filter((m) => m.alive && m.location === leadB.location);
    activeA = sideAWork.filter((t) => t.alive && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && !isWoundedDown(t));
    if (duneTeamOutcome === 'detonated' || activeA.length === 0 || activeB.length === 0 || state.gameOver) {
      return;
    }
  } else if (
    state.config.arenaThemeId === 'fallout_wasteland' &&
    activeA.length > 0 &&
    activeB.length > 0
  ) {
    const leadA =
      activeA.find((a) => a.weaponId === 'fo_fat_man' || (a.biomeState?.foVatsAp ?? 0) >= 65) ??
      activeA[0];
    const leadB =
      activeB.find((b) => b.weaponId === 'fo_fat_man' || (b.biomeState?.foVatsAp ?? 0) >= 65) ??
      activeB[0];
    const foTeamOutcome = runFalloutPreCombatCheck(
      state,
      leadA,
      leadB,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (victim, cause, killerId, logArr) =>
        killTribute(state, victim, cause, phaseLabel, logArr, killerId ?? undefined),
      (victim, causeDesc) => {
        const bp = chooseWoundBodyPart(victim);
        applyCriticalInjury(
          state,
          victim,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: causeDesc,
            bodyPart: bp,
            daysRemaining: getWoundDuration(victim.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel
        );
      }
    );
    sideAWork = sideAWork.filter((m) => m.alive && m.location === leadA.location);
    sideBWork = sideBWork.filter((m) => m.alive && m.location === leadB.location);
    activeA = sideAWork.filter((t) => t.alive && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && !isWoundedDown(t));
    if (foTeamOutcome === 'fled' || activeA.length === 0 || activeB.length === 0 || state.gameOver) {
      return;
    }
  }

  if (
    state.config.arenaThemeId === 'zelda_hyrule' &&
    activeA.length > 0 &&
    activeB.length > 0
  ) {
    const leadA =
      activeA.find((a) => a.weaponId === 'zelda_master_sword' || (a.biomeState?.hyruleAncientArrows ?? 0) > 0) ??
      activeA[0];
    const leadB =
      activeB.find((b) => b.weaponId === 'zelda_master_sword' || (b.biomeState?.hyruleAncientArrows ?? 0) > 0) ??
      activeB[0];
    const hyTeamOutcome = runHyrulePreCombatCheck(
      state,
      leadA,
      leadB,
      logs,
      () => Math.random(),
      () => nextId('log'),
      (victim, cause, killerId, logArr) =>
        killTribute(state, victim, cause, phaseLabel, logArr, killerId ?? undefined),
      (victim, causeDesc) => {
        const bp = chooseWoundBodyPart(victim);
        applyCriticalInjury(
          state,
          victim,
          {
            id: nextId('inj'),
            kind: 'wound',
            woundType: causeDesc,
            bodyPart: bp,
            daysRemaining: getWoundDuration(victim.initialStr),
            causedByName: causeDesc,
          },
          logs,
          phaseLabel
        );
      }
    );
    sideAWork = sideAWork.filter((m) => m.alive && m.location === leadA.location);
    sideBWork = sideBWork.filter((m) => m.alive && m.location === leadB.location);
    activeA = sideAWork.filter((t) => t.alive && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && !isWoundedDown(t));
    if (hyTeamOutcome === 'fled' || activeA.length === 0 || activeB.length === 0 || state.gameOver) {
      return;
    }
  }

  const buildTeamRoundMatchups = (
    sideA: TributeState[],
    sideB: TributeState[]
  ): { aGroup: TributeState[]; bGroup: TributeState[] }[] => {
    const aPool = shuffle(collapsePartyVehicleUnits(state, sideA));
    const bPool = shuffle(collapsePartyVehicleUnits(state, sideB));
    const usedA = new Set<string>();
    const usedB = new Set<string>();
    const basePairs: { a: TributeState; b: TributeState }[] = [];

    // Greedily match highest-priority hatred pairs first (4=lover killed > 3=pregame rival > 2=betrayal > 1=other)
    const candidatePairs: { a: TributeState; b: TributeState; score: number }[] = [];
    for (const a of aPool) {
      for (const b of bPool) {
        const score = Math.max(getHatePriority(a, b), getHatePriority(b, a));
        if (score > 0) {
          candidatePairs.push({ a, b, score });
        }
      }
    }
    const shuffledCandidates = shuffle(candidatePairs).sort(
      (x, y) => y.score - x.score
    );
    for (const cand of shuffledCandidates) {
      if (usedA.has(cand.a.id) || usedB.has(cand.b.id)) continue;
      usedA.add(cand.a.id);
      usedB.add(cand.b.id);
      basePairs.push({ a: cand.a, b: cand.b });
    }

    const remA = aPool.filter((t) => !usedA.has(t.id));
    const remB = bPool.filter((t) => !usedB.has(t.id));
    const remPairs = Math.min(remA.length, remB.length);
    for (let i = 0; i < remPairs; i++) {
      basePairs.push({ a: remA[i], b: remB[i] });
      usedA.add(remA[i].id);
      usedB.add(remB[i].id);
    }

    const matchups = basePairs.map((p) => ({
      aGroup: [p.a],
      bGroup: [p.b],
    }));

    // Assign any excess attackers to join ally fights, prioritizing opponents they hate most
    const extraA = aPool.filter((t) => !usedA.has(t.id));
    for (const extra of extraA) {
      let bestPrio = -1;
      let bestIndices: number[] = [];
      for (let idx = 0; idx < matchups.length; idx++) {
        const opp = matchups[idx].bGroup[0];
        const prio = getHatePriority(extra, opp);
        if (prio > bestPrio) {
          bestPrio = prio;
          bestIndices = [idx];
        } else if (prio === bestPrio) {
          bestIndices.push(idx);
        }
      }
      const chosenIdx = pickRandom(bestIndices);
      matchups[chosenIdx].aGroup.push(extra);
    }

    const extraB = bPool.filter((t) => !usedB.has(t.id));
    for (const extra of extraB) {
      let bestPrio = -1;
      let bestIndices: number[] = [];
      for (let idx = 0; idx < matchups.length; idx++) {
        const opp = matchups[idx].aGroup[0];
        const prio = getHatePriority(extra, opp);
        if (prio > bestPrio) {
          bestPrio = prio;
          bestIndices = [idx];
        } else if (prio === bestPrio) {
          bestIndices.push(idx);
        }
      }
      const chosenIdx = pickRandom(bestIndices);
      matchups[chosenIdx].bGroup.push(extra);
    }

    return matchups;
  };

  const effectiveInitialA =
    (!preCombatDefectionOccurred ? options?.initialEncounterCounts?.a : undefined) ??
    initialCountA + (options?.extraInitialCountA ?? 0);
  const effectiveInitialB =
    (!preCombatDefectionOccurred ? options?.initialEncounterCounts?.b : undefined) ??
    initialCountB + (options?.extraInitialCountB ?? 0);

  let endedByMerge = false;
  let endedByBothRun = false;
  let endedByMidFightChase = false;
  let endedByLetGo = false;

  const canReevalMidFight =
    !options?.fromTeammates &&
    !options?.interruptBeforeFinish &&
    !options?.disableMidFightReeval &&
    !state.finalEventOccurred;

  const getFightingCompanions = (
    sideMembers: TributeState[]
  ): { owner: TributeState; comp: BondedCompanionState }[] => {
    const list: { owner: TributeState; comp: BondedCompanionState }[] = [];
    for (const m of sideMembers) {
      for (const comp of getActiveCompanions(m)) {
        if (comp.active && !comp.downed && !comp.nonCombat && getCompanionCombatScore(comp) > 0) {
          list.push({ owner: m, comp });
        }
      }
    }
    return list;
  };
  const downedCompanionsInFight: {
    side: 'A' | 'B';
    owner: TributeState;
    comp: BondedCompanionState;
  }[] = [];

  const runCompanionCombatStep = (
    ownSide: 'A' | 'B',
    ownMembers: TributeState[],
    ownHumans: TributeState[],
    oppMembers: TributeState[],
    oppHumans: TributeState[]
  ) => {
    const ownComps = getFightingCompanions(ownMembers);
    if (ownComps.length === 0) return;

    for (const { owner, comp } of ownComps) {
      if (!comp.active || comp.downed) continue;
      const liveOppHumans = collapsePartyVehicleUnits(
        state,
        oppHumans.filter((t) => t.alive && !isWoundedDown(t))
      );
      const liveOppComps = getFightingCompanions(oppMembers);
      if (liveOppHumans.length === 0 && liveOppComps.length === 0) break;

      const compScore = getCompanionCombatScore(comp);

      if (liveOppHumans.length > 0) {
        const target = pickRandom(liveOppHumans);
        const enemyScore = Math.max(1, getCombatScore(target));
        const targetActiveVeh =
          state.config.arenaThemeId === 'halo_ring'
            ? getActiveCombatHaloVehicle(state, target)
            : state.config.arenaThemeId === 'mad_max'
            ? getActiveCombatMadMaxVehicle(state, target)
            : state.config.arenaThemeId === 'star_wars_tatooine'
            ? getActiveCombatStarWarsVehicle(state, target)?.def ?? null
            : null;
        const targetHaloVehWrap =
          state.config.arenaThemeId === 'halo_ring' && targetActiveVeh
            ? getTributeHaloVehicle(state, target)
            : null;
        const targetMadMaxVehWrap =
          state.config.arenaThemeId === 'mad_max' && targetActiveVeh
            ? getTributeMadMaxVehicle(state, target)
            : null;
        const targetSwVehWrap =
          state.config.arenaThemeId === 'star_wars_tatooine' && targetActiveVeh
            ? getTributeStarWarsVehicle(state, target)
            : null;
        const targetEntityLabel = targetActiveVeh
          ? formatActiveCombatEntityName(state, target) !== target.name
            ? formatActiveCombatEntityName(state, target)
            : `${target.name}'s ${targetActiveVeh.name}`
          : target.name;
        // Enemies prioritize human combatants first while humans remain standing;
        // once a companion's human allies are all down/dead, enemies focus directly on the companion!
        const enemyFocusesCompanion =
          ownHumans.filter((h) => h.alive && !isWoundedDown(h)).length === 0 ||
          rollChance(0.22);

        if (!enemyFocusesCompanion) {
          // Flanking/harassing attack while enemy is busy with human fighters
          const flankHitChance = Math.min(0.45, Math.max(0.14, compScore / (compScore + enemyScore + 4)));
          if (rollChance(flankHitChance)) {
            if (targetHaloVehWrap) {
              applyHaloVehicleDamage(
                state,
                targetHaloVehWrap.instance,
                1,
                false,
                `${owner.name}'s ${comp.species} ${comp.name}`,
                logs,
                () => nextId('log'),
                (v, c, k) => killTribute(state, v, c, phaseLabel, logs, k ?? (owner.alive ? owner.id : undefined))
              );
              continue;
            }
            if (targetMadMaxVehWrap) {
              applyMadMaxVehicleDamage(
                state,
                targetMadMaxVehWrap.instance,
                1,
                owner.alive ? owner : null,
                `${owner.name}'s ${comp.species} ${comp.name}`,
                logs,
                () => Math.random(),
                () => nextId('log'),
                (v, causeDesc) => {
                  const bp = chooseWoundBodyPart(v);
                  applyCriticalInjury(
                    state,
                    v,
                    {
                      id: nextId('inj'),
                      kind: 'wound',
                      woundType: 'fiery wreck shrapnel wound',
                      bodyPart: bp,
                      daysRemaining: getWoundDuration(v.initialStr),
                      causedByName: causeDesc,
                    },
                    logs,
                    phaseLabel
                  );
                },
                (v, causeDesc, atk) =>
                  killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id ?? (owner.alive ? owner.id : undefined))
              );
              continue;
            }
            if (targetSwVehWrap) {
              applyStarWarsVehicleDamage(
                state,
                targetSwVehWrap.instance,
                1,
                owner.alive ? owner : null,
                `${owner.name}'s ${comp.species} ${comp.name}`,
                logs,
                () => Math.random(),
                () => nextId('log'),
                (v, causeDesc) => {
                  const bp = chooseWoundBodyPart(v);
                  applyCriticalInjury(
                    state,
                    v,
                    {
                      id: nextId('inj'),
                      kind: 'wound',
                      woundType: 'plasma shrapnel burn',
                      bodyPart: bp,
                      daysRemaining: getWoundDuration(v.initialStr),
                      causedByName: causeDesc,
                    },
                    logs,
                    phaseLabel
                  );
                },
                (v, causeDesc, atk) =>
                  killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id ?? (owner.alive ? owner.id : undefined))
              );
              continue;
            }
            const bp = chooseWoundBodyPart(target);
            const atkFlavor = getCompanionAttackFlavor(comp, false);
            const woundType = atkFlavor.flankWound;
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `${owner.name}'s ${comp.species} ${comp.name} ${atkFlavor.flankLead}, inflicting a ${woundType} on ${target.name}'s ${bp}!`,
              involvedIds: [owner.id, target.id],
            });
            applyCriticalInjury(
              state,
              target,
              {
                id: nextId('inj'),
                kind: 'wound',
                bodyPart: bp,
                woundType,
                isBandaged: false,
                halfDaysUnbandaged: 0,
                daysRemaining: getWoundDuration(target.initialStr),
                causedById: owner.alive ? owner.id : undefined,
                causedByName: `${owner.name}'s ${comp.species} ${comp.name}`,
              },
              logs,
              phaseLabel
            );
            if (!target.alive && owner.alive) {
              recordCycleHighlight(state, {
                key: `companion_heroics:${state.dayNumber}:${owner.id}:${target.id}`,
                tributeId: owner.id,
                tributeName: owner.name,
                kind: 'companion_heroics',
                summary: `watching ${comp.name} (${comp.species}) take down ${target.name}`,
                rewardFunds: 15,
                dayNumber: state.dayNumber,
              });
            }
          }
          continue;
        }

        // Direct clash between companion (score 4 or 3) and enemy tribute
        const compWinProb = compScore / (compScore + enemyScore);
        if (rollChance(compWinProb)) {
          if (targetHaloVehWrap) {
            applyHaloVehicleDamage(
              state,
              targetHaloVehWrap.instance,
              1,
              false,
              `${owner.name}'s ${comp.species} ${comp.name}`,
              logs,
              () => nextId('log'),
              (v, c, k) => killTribute(state, v, c, phaseLabel, logs, k ?? (owner.alive ? owner.id : undefined))
            );
            continue;
          }
          if (targetMadMaxVehWrap) {
            applyMadMaxVehicleDamage(
              state,
              targetMadMaxVehWrap.instance,
              1,
              owner.alive ? owner : null,
              `${owner.name}'s ${comp.species} ${comp.name}`,
              logs,
              () => Math.random(),
              () => nextId('log'),
              (v, causeDesc) => {
                const bp = chooseWoundBodyPart(v);
                applyCriticalInjury(
                  state,
                  v,
                  {
                    id: nextId('inj'),
                    kind: 'wound',
                    woundType: 'fiery wreck shrapnel wound',
                    bodyPart: bp,
                    daysRemaining: getWoundDuration(v.initialStr),
                    causedByName: causeDesc,
                  },
                  logs,
                  phaseLabel
                );
              },
              (v, causeDesc, atk) =>
                killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id ?? (owner.alive ? owner.id : undefined))
            );
            continue;
          }
          if (targetSwVehWrap) {
            applyStarWarsVehicleDamage(
              state,
              targetSwVehWrap.instance,
              1,
              owner.alive ? owner : null,
              `${owner.name}'s ${comp.species} ${comp.name}`,
              logs,
              () => Math.random(),
              () => nextId('log'),
              (v, causeDesc) => {
                const bp = chooseWoundBodyPart(v);
                applyCriticalInjury(
                  state,
                  v,
                  {
                    id: nextId('inj'),
                    kind: 'wound',
                    woundType: 'plasma shrapnel burn',
                    bodyPart: bp,
                    daysRemaining: getWoundDuration(v.initialStr),
                    causedByName: causeDesc,
                  },
                  logs,
                  phaseLabel
                );
              },
              (v, causeDesc, atk) =>
                killTribute(state, v, causeDesc, phaseLabel, logs, atk?.id ?? (owner.alive ? owner.id : undefined))
            );
            continue;
          }
          const isLethal = target.criticalInjuries.length >= 2 || rollChance(0.22);
          const atkFlavor = getCompanionAttackFlavor(comp, false);
          if (isLethal) {
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `${owner.name}'s ${comp.species} ${comp.name} ${atkFlavor.lethalPhrase} ${target.name}${!owner.alive ? ` even after ${owner.name} fell` : ''}!`,
              involvedIds: [owner.id, target.id],
            });
            killTribute(
              state,
              target,
              `killed in battle by ${owner.name}'s ${comp.species} ${comp.name}`,
              phaseLabel,
              logs,
              owner.alive ? owner.id : undefined
            );
            if (owner.alive) {
              recordCycleHighlight(state, {
                key: `companion_heroics:${state.dayNumber}:${owner.id}:${target.id}`,
                tributeId: owner.id,
                tributeName: owner.name,
                kind: 'companion_heroics',
                summary: `fighting beside ${comp.name} (${comp.species}) to defeat ${target.name}`,
                rewardFunds: 15,
                dayNumber: state.dayNumber,
              });
            }
          } else {
            const bp = chooseWoundBodyPart(target);
            const woundType = atkFlavor.clashWound;
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `${owner.name}'s ${comp.species} ${comp.name} ${atkFlavor.clashVerb} ${target.name}, inflicting a ${woundType} on ${target.name}'s ${bp}!`,
              involvedIds: [owner.id, target.id],
            });
            applyCriticalInjury(
              state,
              target,
              {
                id: nextId('inj'),
                kind: 'wound',
                bodyPart: bp,
                woundType,
                isBandaged: false,
                halfDaysUnbandaged: 0,
                daysRemaining: getWoundDuration(target.initialStr),
                causedById: owner.alive ? owner.id : undefined,
                causedByName: `${owner.name}'s ${comp.species} ${comp.name}`,
              },
              logs,
              phaseLabel
            );
          }
        } else {
          // Enemy defeats companion in clash -> instant kill/destruction or critical wound/chassis damage
          const isInstantKill = rollChance(enemyScore >= 8 ? 0.5 : 0.32);
          const hitRes = applyCompanionCombatHit(
            owner,
            comp,
            target,
            isInstantKill,
            logs,
            targetActiveVeh
              ? 'blast trauma'
              : WEAPONS[target.weaponId]?.damageType === 'blunt'
              ? 'blunt fracture'
              : 'deep gash',
            targetActiveVeh ? targetEntityLabel : undefined,
            targetActiveVeh ? expandHaloVehicleInvolvedIds(state, [target]) : undefined
          );
          if (hitRes.downed && comp.active) {
            downedCompanionsInFight.push({ side: ownSide, owner, comp });
          }
        }
      } else if (liveOppComps.length > 0) {
        // Companion vs companion clash when no humans remain on the enemy side
        const oppEntry = pickRandom(liveOppComps);
        const oppScore = getCompanionCombatScore(oppEntry.comp);
        if (rollChance(compScore / (compScore + oppScore))) {
          const ownFlavor = getCompanionAttackFlavor(comp, isMechanicalCompanion(oppEntry.comp));
          const hitRes = applyCompanionCombatHit(
            oppEntry.owner,
            oppEntry.comp,
            owner,
            rollChance(0.35),
            logs,
            ownFlavor.compVsCompWound,
            `${owner.name}'s ${comp.species} ${comp.name}`
          );
          if (hitRes.downed && oppEntry.comp.active) {
            downedCompanionsInFight.push({
              side: ownSide === 'A' ? 'B' : 'A',
              owner: oppEntry.owner,
              comp: oppEntry.comp,
            });
          }
        } else {
          const oppFlavor = getCompanionAttackFlavor(oppEntry.comp, isMechanicalCompanion(comp));
          const hitRes = applyCompanionCombatHit(
            owner,
            comp,
            oppEntry.owner,
            rollChance(0.35),
            logs,
            oppFlavor.compVsCompWound,
            `${oppEntry.owner.name}'s ${oppEntry.comp.species} ${oppEntry.comp.name}`
          );
          if (hitRes.downed && comp.active) {
            downedCompanionsInFight.push({ side: ownSide, owner, comp });
          }
        }
      }
    }
  };

  const pruneConvertedCombatants = () => {
    const liveA = sideAWork.filter((t) => t.alive);
    const liveB = sideBWork.filter((t) => t.alive);
    const convertedBToA = sideBWork.filter(
      (b) => b.alive && liveA.some((a) => areCombatantsAllied(a, b))
    );
    if (convertedBToA.length > 0) {
      const convertedIds = new Set(convertedBToA.map((t) => t.id));
      sideBWork = sideBWork.filter((t) => !convertedIds.has(t.id));
      for (const c of convertedBToA) {
        if (!sideAWork.some((a) => a.id === c.id)) sideAWork.push(c);
      }
    }
    const convertedIdsB = new Set(convertedBToA.map((t) => t.id));
    const convertedAToB = sideAWork.filter(
      (a) =>
        a.alive &&
        liveB.some((b) => !convertedIdsB.has(b.id) && areCombatantsAllied(a, b))
    );
    if (convertedAToB.length > 0) {
      const convertedIds = new Set(convertedAToB.map((t) => t.id));
      sideAWork = sideAWork.filter((t) => !convertedIds.has(t.id));
      for (const c of convertedAToB) {
        if (!sideBWork.some((b) => b.id === c.id)) sideBWork.push(c);
      }
    }
    for (let i = pendingSpares.length - 1; i >= 0; i--) {
      if (areCombatantsAllied(pendingSpares[i].winner, pendingSpares[i].loser)) {
        pendingSpares.splice(i, 1);
      }
    }
  };

  let teamCombatSafety = 0;
  while (
    (activeA.length > 0 || getFightingCompanions(sideAWork).length > 0) &&
    (activeB.length > 0 || getFightingCompanions(sideBWork).length > 0) &&
    teamCombatSafety < 60
  ) {
    teamCombatSafety += 1;
    if (activeA.length > 0 && activeB.length > 0) {
      const matchups = buildTeamRoundMatchups(activeA, activeB);

      for (const m of matchups) {
        const sideALive = m.aGroup.filter((t) => t.alive && t.location === fightLoc && !isWoundedDown(t));
        const sideBLive = m.bGroup.filter((t) => t.alive && t.location === fightLoc && !isWoundedDown(t));
        if (
          sideALive.length === 0 ||
          sideBLive.length === 0 ||
          sideALive.some((a) => sideBLive.some((b) => areCombatantsAllied(a, b, state)))
        ) {
          continue;
        }
        if (sideALive.length === 1 && sideBLive.length === 1) {
          resolveOneOnOneExchange(
            state,
            sideALive[0],
            sideBLive[0],
            logs,
            phaseLabel,
            pendingSpares,
            [],
            activeA,
            activeB
          );
        } else if (sideALive.length > 1 && sideBLive.length === 1) {
          resolveOutnumberedExchange(
            state,
            sideALive,
            sideBLive[0],
            logs,
            phaseLabel,
            pendingSpares,
            []
          );
        } else if (sideBLive.length > 1 && sideALive.length === 1) {
          resolveOutnumberedExchange(
            state,
            sideBLive,
            sideALive[0],
            logs,
            phaseLabel,
            pendingSpares,
            []
          );
        }
        pruneConvertedCombatants();
      }
    }

    pruneConvertedCombatants();
    activeA = sideAWork.filter((t) => t.alive && t.location === fightLoc && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && t.location === fightLoc && !isWoundedDown(t));

    // Animal companions fight as allies (and keep fighting even if their owner falls!)
    runCompanionCombatStep('A', sideAWork, activeA, sideBWork, activeB);
    pruneConvertedCombatants();
    activeA = sideAWork.filter((t) => t.alive && t.location === fightLoc && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && t.location === fightLoc && !isWoundedDown(t));
    runCompanionCombatStep('B', sideBWork, activeB, sideAWork, activeA);
    pruneConvertedCombatants();
    activeA = sideAWork.filter((t) => t.alive && t.location === fightLoc && !isWoundedDown(t));
    activeB = sideBWork.filter((t) => t.alive && t.location === fightLoc && !isWoundedDown(t));

    // After each round of fighting, both sides re-evaluate between run, persuade, and fight!
    // Because a round of fighting just occurred, both run and persuade are freshly available.
    const livingNow = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
    if (
      canReevalMidFight &&
      activeA.length > 0 &&
      activeB.length > 0 &&
      livingNow > 2
    ) {
      const leadA = getPartyLeader(state, activeA);
      const leadB = getPartyLeader(state, activeB);
      const pickMidRoundAction = (
        selfSide: TributeState[],
        oppSide: TributeState[],
        selfLead: TributeState,
        allowRunFlag: boolean,
        allowPersuadeFlag: boolean
      ): 'run' | 'fight' | 'persuade' => {
        const diff = selfSide.length - oppSide.length;
        const hasVendetta = partyHasVendettaAgainst(selfSide, oppSide);
        const canRun =
          allowRunFlag &&
          !hasVendetta &&
          !hasZeroEscapeChanceAgainst(selfSide, oppSide, selfLead);
        const canPersuade =
          allowPersuadeFlag &&
          !vendettaCtx?.highStakesVendetta &&
          canAttemptAllianceOffer(state, selfSide, oppSide);
        const hateAttemptMult = getPersuadeAttemptHateMultiplier(
          state,
          selfSide,
          oppSide
        );
        const decision = chooseEncounterDecision(
          diff,
          getEffectiveEncounterCourage(selfLead),
          canRun,
          canPersuade,
          hateAttemptMult,
          {
            arcticCoop: state.config.arenaThemeId === 'arctic_station' && !state.finalEventOccurred,
            godzillaCoop: state.config.arenaThemeId === 'godzilla_tokyo' && !state.finalEventOccurred,
            isSoloThing: selfSide.length === 1 && isSoloUnexposedThing(selfSide[0]),
          }
        );
        if (decision === 'run' && vendettaCtx?.highStakesVendetta && rollChance(0.6)) {
          return 'fight';
        }
        return decision;
      };

      const actA = pickMidRoundAction(activeA, activeB, leadA, true, true);
      const actB = pickMidRoundAction(activeB, activeA, leadB, true, true);

      const performMidFightMerge = (
        persuaderSide: TributeState[],
        targetSide: TributeState[],
        pLead: TributeState,
        tLead: TributeState,
        mutualAgreement: boolean
      ) => {
        const fullP =
          persuaderSide[0]?.teamId && state.teams[persuaderSide[0].teamId]
            ? getTeamMembers(state, persuaderSide[0].teamId)
            : persuaderSide;
        const fullT =
          targetSide[0]?.teamId && state.teams[targetSide[0].teamId]
            ? getTeamMembers(state, targetSide[0].teamId)
            : targetSide;
        if (fullP.length > fullT.length) {
          mergePartiesIntoTeam(
            state,
            fullP,
            fullT,
            undefined,
            phaseLabel,
            'called a mid-fight truce'
          );
        } else {
          mergePartiesIntoTeam(
            state,
            fullT,
            fullP,
            undefined,
            phaseLabel,
            'called a mid-fight truce'
          );
        }
        recordGoodDeed(tLead, pLead, state, 'accepting their alliance offer');
        if (mutualAgreement) {
          recordGoodDeed(pLead, tLead, state, 'accepting their alliance offer');
        }
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: mutualAgreement
            ? `Pausing between clashes, both ${formatTributeNames(persuaderSide)} and ${formatTributeNames(targetSide)} decide to call a truce and merge into a single alliance without further bloodshed.`
            : `Between exchanges, ${pLead.name} talks ${tLead.name} into calling off the fight and joining forces!`,
          involvedIds: [
            ...persuaderSide.map((p) => p.id),
            ...targetSide.map((t) => t.id),
          ],
        });
        // No downed fighters are finished off by their new teammates
        pendingSpares.length = 0;
        endedByMerge = true;
      };

      const triggerMidFightChase = (
        runnerSide: TributeState[],
        fighterSide: TributeState[]
      ) => {
        const rInit = runnerSide === activeA ? effectiveInitialA : effectiveInitialB;
        const fInit = fighterSide === activeA ? effectiveInitialA : effectiveInitialB;
        resolveChaseWithOptionalTrapLure(
          state,
          runnerSide,
          fighterSide,
          logs,
          phaseLabel,
          {
            initialCounts: { runners: rInit, fighters: fInit },
          }
        );
        endedByMidFightChase = true;
      };

      const relocatePartyOffCornucopia = (group: TributeState[]): LocationId | null => {
        if (isOriginalCapitolArena(state) || state.config.arenaThemeId === 'labyrinth_maze') return null;
        const aliveGrp = group.filter((m) => m.alive);
        if (state.finalEventOccurred || aliveGrp.length === 0) return null;
        if (aliveGrp[0].location !== 'cornucopia') return null;
        const dest = pickRandom<LocationId>(['forest', 'field', 'lake']);
        for (const m of aliveGrp) setTributeLocation(m, dest);
        const tId = aliveGrp[0].teamId;
        if (tId && state.teams[tId]) {
          const teamAlive = getTeamMembers(state, tId);
          if (teamAlive.every((m) => m.location !== 'cornucopia')) {
            state.teams[tId].location = dest;
          }
        }
        return dest;
      };

      if (actA === 'persuade' && actB === 'persuade') {
        performMidFightMerge(activeA, activeB, leadA, leadB, true);
        break;
      } else if (actA === 'run' && actB === 'run') {
        for (const t of [...activeA, ...activeB]) recordCombatFlee(t);
        const destA = relocatePartyOffCornucopia(activeA);
        const destB = relocatePartyOffCornucopia(activeB);
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text:
            destA && destB
              ? `After the brutal exchange, both sides break off—${formatTributeNames(activeA)} ${pv(activeA, 'retreats', 'retreat')} into ${locText(state, destA)} while ${formatTributeNames(activeB)} ${pv(activeB, 'flees', 'flee')} into ${locText(state, destB)}.`
              : `After the fierce exchange, both ${formatTributeNames(activeA)} and ${formatTributeNames(activeB)} break off and retreat in opposite directions.`,
          involvedIds: [...activeA.map((p) => p.id), ...activeB.map((t) => t.id)],
        });
        endedByBothRun = true;
        break;
      } else if (actA === 'persuade' || actB === 'persuade') {
        const pSide = actA === 'persuade' ? activeA : activeB;
        const tSide = actA === 'persuade' ? activeB : activeA;
        const pLead = actA === 'persuade' ? leadA : leadB;
        const tLead = actA === 'persuade' ? leadB : leadA;
        const tAct = actA === 'persuade' ? actB : actA;
        const pProb = getAlliancePersuasionProbability(
          state,
          pSide,
          tSide,
          pLead,
          tLead
        );
        if (rollChance(pProb)) {
          recordSuccessfulPersuasion(pLead, `Negotiated a mid-fight truce with ${tLead.name}`);
          performMidFightMerge(pSide, tSide, pLead, tLead, false);
          break;
        } else {
          if (tAct === 'run') {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${pLead.name} calls out for a truce mid-fight, but ${tLead.name} rejects the offer and ${formatTributeNames(tSide)} ${pv(tSide, 'turns', 'turn')} to flee!`,
              involvedIds: [...pSide.map((p) => p.id), ...tSide.map((t) => t.id)],
            });
            const pFollow = pickMidRoundAction(pSide, tSide, pLead, true, false);
            if (pFollow === 'run') {
              // Let them go (good deed for team leader)
              for (const t of tSide) recordCombatFlee(t);
              const dest = relocatePartyOffCornucopia(tSide);
              const destSuffix = dest ? ` into ${locText(state, dest)}` : '';
              recordGoodDeed(pLead, tLead, state, 'letting them run away');
              logs.push({
                id: nextId('log'),
                category: 'movement',
                text: `${pLead.name} chooses not to pursue, letting ${formatTributeNames(tSide)} escape${destSuffix}.`,
                involvedIds: [...pSide.map((p) => p.id), ...tSide.map((t) => t.id)],
              });
              const pInit = pSide === activeA ? effectiveInitialA : effectiveInitialB;
              const tInit = tSide === activeA ? effectiveInitialA : effectiveInitialB;
              awardOutnumberedWinSpotlight(
                state,
                pSide,
                pInit,
                tInit,
                logs,
                'forces them to retreat',
                'force them to retreat'
              );
              endedByLetGo = true;
              break;
            } else {
              triggerMidFightChase(tSide, pSide);
              break;
            }
          } else {
            // Target picked fight; persuader now chooses between run and fight (cannot persuade twice in a row)
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `${pLead.name} tries to call a truce between rounds, but ${tLead.name} refuses!`,
              involvedIds: [pLead.id, tLead.id],
            });
            const pFollow = pickMidRoundAction(pSide, tSide, pLead, true, false);
            if (pFollow === 'run') {
              triggerMidFightChase(pSide, tSide);
              break;
            }
            // Otherwise persuader chooses fight -> continue to next round
          }
        }
      } else if (actA !== actB) {
        // One runs, one fights -> chase!
        const rSide = actA === 'run' ? activeA : activeB;
        const fSide = actA === 'fight' ? activeA : activeB;
        triggerMidFightChase(rSide, fSide);
        break;
      }
    }
  }

  // If the defeated side has any critically incapacitated members (at 3 critical injuries)
  // who were left behind helpless, let the winners decide whether to spare or kill them!
  const enqueueHelplessLosers = (losingSide: TributeState[], winningSide: TributeState[]) => {
    if (winningSide.length === 0) return;
    const winLeader = getPartyLeader(state, winningSide);
    for (const t of losingSide) {
      if (
        t.alive &&
        isCriticallyIncapacitated(state, t) &&
        !winningSide.some((w) => areCombatantsAllied(w, t, state)) &&
        !pendingSpares.some((s) => s.loser.id === t.id)
      ) {
        pendingSpares.push({
          loser: t,
          winner: winLeader,
          winnerTeamIdAtFight: winLeader.teamId,
          weaponId: winLeader.weaponId,
        });
      }
    }
  };
  if (activeA.length > 0 && activeB.length === 0) {
    enqueueHelplessLosers(sideBWork, activeA);
  } else if (activeB.length > 0 && activeA.length === 0) {
    enqueueHelplessLosers(sideAWork, activeB);
  }

  // Determine lootMode automatically for camp raids vs hunting-party clashes
  const aWon = activeA.length > 0 && activeB.length === 0;
  const bWon = activeB.length > 0 && activeA.length === 0;
  const losingSideRef = aWon ? sideBWork : bWon ? sideAWork : [];
  const defeatedCampSide =
    (aWon && options?.campDefenseSide === 'B') ||
    (bWon && options?.campDefenseSide === 'A');
  const resolvedLootMode =
    options?.lootMode ??
    (defeatedCampSide
      ? 'camp_full_team'
      : isHuntingSubgroupOfSplitTeam(losingSideRef)
      ? 'hunting_party_weapons_only'
      : 'full');

  // Resolve spares now that all fighting concluded (unless interrupted by arriving allies)
  if (!options?.interruptBeforeFinish) {
    const survivingSet = new Set<string>([...activeA.map((t) => t.id), ...activeB.map((t) => t.id)]);
    const lootOpts = {
      skipEatingUnrecognizedNightlock: options?.skipEatingUnrecognizedNightlock,
      fromTeammates: options?.fromTeammates,
      lootMode: resolvedLootMode,
      campTeamId: options?.campTeamId,
      disableSpares: options?.disableSpares,
    };
    resolvePendingSpares(state, pendingSpares, survivingSet, logs, phaseLabel, undefined, lootOpts);

    // Resolve downed animal companions after combat (winning leader decides whether to spare or kill losing side's downed companions)
    const winningHumanLeader = aWon
      ? getPartyLeader(state, activeA)
      : bWon
      ? getPartyLeader(state, activeB)
      : null;
    for (const dc of downedCompanionsInFight) {
      if (!dc.comp.active || !dc.comp.downed) continue;
      const onLosingSide = (aWon && dc.side === 'B') || (bWon && dc.side === 'A');
      if (onLosingSide && winningHumanLeader && winningHumanLeader.alive) {
        resolveDownedCompanionSpareDecision(winningHumanLeader, dc.owner, dc.comp, logs);
      } else {
        dc.comp.downed = false;
      }
    }
    for (const m of [...sideAWork, ...sideBWork]) {
      for (const comp of getActiveCompanions(m)) {
        if (comp.downed) comp.downed = false;
      }
    }

    // Shieldbearer trait unlock check: surviving teammates who stood beside a critically injured ally
    for (const side of [sideAWork, sideBWork]) {
      const aliveSide = side.filter((m) => m.alive);
      if (aliveSide.length >= 2) {
        const woundedAlly = aliveSide.find((m) => m.criticalInjuries.length >= 1);
        if (woundedAlly) {
          for (const protector of aliveSide) {
            if (protector.id !== woundedAlly.id && protector.criticalInjuries.length === 0) {
              recordShieldbearerMoment(state, protector, woundedAlly, logs, false);
            }
          }
        }
      }
    }

    // Loot defeated enemies AND any fallen allies from the winning team!
    const deadFromA = sideAWork.filter((t) => !t.alive && aliveAtStartIds.has(t.id));
    const deadFromB = sideBWork.filter((t) => !t.alive && aliveAtStartIds.has(t.id));
    const allDeadInBattle = [...deadFromA, ...deadFromB];

    if (aWon) {
      const aliveWinners = sideAWork.filter((t) => t.alive);
      if (allDeadInBattle.length > 0) {
        lootDefeatedLosers(
          state,
          aliveWinners,
          allDeadInBattle,
          logs,
          phaseLabel,
          lootOpts
        );
      }
      if (defeatedCampSide) {
        lootFullTeamCampSupplies(
          state,
          aliveWinners,
          options?.campTeamId ?? sideBWork[0]?.teamId,
          sideBWork,
          logs,
          phaseLabel,
          { skipEatingUnrecognizedNightlock: options?.skipEatingUnrecognizedNightlock }
        );
      }
    } else if (bWon) {
      const aliveWinners = sideBWork.filter((t) => t.alive);
      if (allDeadInBattle.length > 0) {
        lootDefeatedLosers(
          state,
          aliveWinners,
          allDeadInBattle,
          logs,
          phaseLabel,
          lootOpts
        );
      }
      if (defeatedCampSide) {
        lootFullTeamCampSupplies(
          state,
          aliveWinners,
          options?.campTeamId ?? sideAWork[0]?.teamId,
          sideAWork,
          logs,
          phaseLabel,
          { skipEatingUnrecognizedNightlock: options?.skipEatingUnrecognizedNightlock }
        );
      }
    }
  }

  if (!options?.deferPostCombatBandage) {
    treatUnbandagedWoundsForSurvivors(state, [...sideAWork, ...sideBWork], logs, phaseLabel);
  }

  if (!endedByMerge && !endedByBothRun && !endedByLetGo && !endedByMidFightChase) {
    if (activeA.length > 0 && activeB.length === 0 && effectiveInitialA > 0 && effectiveInitialA < effectiveInitialB) {
      awardOutnumberedWinSpotlight(
        state,
        activeA,
        effectiveInitialA,
        effectiveInitialB,
        logs,
        'wins the fight',
        'win the fight'
      );
    } else if (activeB.length > 0 && activeA.length === 0 && effectiveInitialB > 0 && effectiveInitialB < effectiveInitialA) {
      awardOutnumberedWinSpotlight(
        state,
        activeB,
        effectiveInitialB,
        effectiveInitialA,
        logs,
        'wins the fight',
        'win the fight'
      );
    }
  }
  resolveVendettaClashAftermath(
    state,
    vendettaCtx,
    sideAWork,
    sideBWork,
    aliveAtStartIds,
    logs,
    phaseLabel
  );
  // Record same-cycle Capitol highlights for vendetta kills & clutch wounded survivals
  if (vendettaCtx) {
    const rA = vendettaCtx.rivalA;
    const rB = vendettaCtx.rivalB;
    if (rA.alive && !rB.alive && rB.killedById === rA.id) {
      recordCycleHighlight(state, {
        key: `vendetta_kill:${state.dayNumber}:${rA.id}:${rB.id}`,
        tributeId: rA.id,
        tributeName: rA.name,
        kind: 'vendetta_kill',
        summary: `settling a bitter vendetta by eliminating ${rB.name}`,
        rewardFunds: 15,
        dayNumber: state.dayNumber,
        phaseLabel,
      });
    } else if (rB.alive && !rA.alive && rA.killedById === rB.id) {
      recordCycleHighlight(state, {
        key: `vendetta_kill:${state.dayNumber}:${rB.id}:${rA.id}`,
        tributeId: rB.id,
        tributeName: rB.name,
        kind: 'vendetta_kill',
        summary: `settling a bitter vendetta by eliminating ${rA.name}`,
        rewardFunds: 15,
        dayNumber: state.dayNumber,
        phaseLabel,
      });
    }
  }
  const victoriousSideForHighlight = aWon ? activeA : bWon ? activeB : [];
  for (const w of victoriousSideForHighlight) {
    if (w.alive && w.criticalInjuries.length >= 2) {
      recordCycleHighlight(state, {
        key: `clutch_survival:${state.dayNumber}:${w.id}`,
        tributeId: w.id,
        tributeName: w.name,
        kind: 'clutch_survival',
        summary: `fighting through ${w.criticalInjuries.length} critical injuries to emerge victorious`,
        rewardFunds: 10,
        dayNumber: state.dayNumber,
        phaseLabel,
      });
    }
  }
  // Romantic Couple Spotlight: +2 popularity for both partners when they fight on the same side and both survive,
  // only when their side had equal or fewer numbers than their opponents.
  const spottedCoupleKeys = new Set<string>();
  const sidesWithCounts: { side: TributeState[]; ourCount: number; enemyCount: number }[] = [
    { side: sideAWork, ourCount: effectiveInitialA, enemyCount: effectiveInitialB },
    { side: sideBWork, ourCount: effectiveInitialB, enemyCount: effectiveInitialA },
  ];
  for (const { side, ourCount, enemyCount } of sidesWithCounts) {
    if (ourCount > enemyCount) continue;
    const aliveSide = side.filter((t) => t.alive && aliveAtStartIds.has(t.id));
    for (const pA of aliveSide) {
      if (!pA.loverId) continue;
      const pB = aliveSide.find((x) => x.id === pA.loverId && x.loverId === pA.id);
      if (!pB) continue;
      const pairKey = [pA.id, pB.id].sort().join('|');
      if (spottedCoupleKeys.has(pairKey)) continue;
      spottedCoupleKeys.add(pairKey);
      awardCombinedSponsorSpotlight(
        state,
        [pA, pB],
        `${pA.name} and ${pB.name} fight side by side and survive the battle together!`,
        logs,
        [],
        2
      );
    }
  }

  refreshAllTributePeaks(state);
  } finally {
    if (state.betrayalHistory.length > defectionBetrayalStartIdx) {
      const defectionDeaths = state.deathLog.slice(defectionDeathStartIdx);
      if (defectionDeaths.length > 0) {
        for (let i = defectionBetrayalStartIdx; i < state.betrayalHistory.length; i++) {
          const bRec = state.betrayalHistory[i];
          if (bRec.kind !== 'combat_defection') continue;
          const targetSet = new Set(bRec.targetIds);
          const relevantDeaths = defectionDeaths.filter(
            (d) => targetSet.has(d.tributeId) && d.killerId === bRec.betrayerId
          );
          if (relevantDeaths.length > 0) {
            bRec.deaths = relevantDeaths.map((d) => ({
              tributeId: d.tributeId,
              tributeName: d.name,
              district: d.district,
              causeOfDeath: d.causeOfDeath,
              killerName: d.killerName,
            }));
            finalizeBetrayalAllyKillBadDeeds(state, bRec, relevantDeaths);
          }
        }
      }
    }
    endDeferredRespectsAndFlush(state, logs);
  }
}

export function resolveChaoticFight(
  state: EngineState,
  fighters: TributeState[],
  swipers: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  options: {
    allowCornucopiaMidLoot?: boolean;
    escapeLocations?: LocationId[];
    isFinalFreeForAllEligible?: boolean;
    disableSpares?: boolean;
  } = {}
): {
  winningParty: TributeState[];
  escapedSwipers: TributeState[];
} {
  beginDeferredRespects(state);
  const pendingSpares: PendingSpareDecision[] = [];
  const deadLosers: TributeState[] = [];
  const escapedSwipers: TributeState[] = [];
  try {
  const aliveAtStartIds = new Set<string>(
    [...fighters, ...swipers].filter((t) => t.alive).map((t) => t.id)
  );
  const skipUnrecognizedBerries =
    state.finalEventOccurred || phaseLabel === 'The Final Battle';

  const isWoundedDown = (t: TributeState) =>
    pendingSpares.some((s) => s.loser.id === t.id) || isCriticallyIncapacitated(state, t);

  // Round 1 includes fighters + swipers
  const chaoticFightLoc =
    [...fighters, ...swipers].find((t) => t.alive)?.location ?? 'cornucopia';
  let roundParticipants = shuffle([...fighters, ...swipers]).filter(
    (t) => t.alive && t.location === chaoticFightLoc && !isCriticallyIncapacitated(state, t)
  );
  let roundNum = 1;

  const getGroupKey = (t: TributeState): string => t.teamId ?? `solo_${t.id}`;

  const hasMultipleParties = (list: TributeState[]): boolean => {
    const keys = new Set(list.map(getGroupKey));
    return keys.size > 1;
  };

  if (hasMultipleParties(roundParticipants)) {
    logActiveVehicleFootOptOuts(state, roundParticipants, logs);
  }

  while (hasMultipleParties(roundParticipants) && roundNum <= 60) {
    // In Arctic Outpost 31, if only Things remain standing in this chaotic fight, never pit Things against each other—
    // exit immediately so they finish off any downed humans instead of endlessly acknowledging one another!
    if (
      state.config.arenaThemeId === 'arctic_station' &&
      roundParticipants.length > 0 &&
      roundParticipants.every((t) => t.isAssimilatedThing)
    ) {
      break;
    }
    const remaining = shuffle(collapsePartyVehicleUnits(state, roundParticipants));
    const pairedIds = new Set<string>();
    const activeFights: {
      sideA: TributeState[];
      sideB: TributeState[];
      groupA: string;
      groupB: string;
    }[] = [];

    // Pair opponents from different groups, prioritizing Arctic Horror suspicion first during Final Battle, then hatreds
    const isArcticFinalSuspicionMode =
      state.config.arenaThemeId === 'arctic_station' && Boolean(state.finalEventOccurred);
    const getArcticSuspicionPriority = (actor: TributeState, target: TributeState): number => {
      if (!isArcticFinalSuspicionMode || actor.isAssimilatedThing) return 0;
      const susp = getDirectedArcticSuspicion(actor, target);
      return susp > 0 ? 100 + susp * 12 : 0;
    };

    const hateCrossPairs: { a: TributeState; b: TributeState; score: number }[] = [];
    for (let i = 0; i < remaining.length; i++) {
      const a = remaining[i];
      const gA = getGroupKey(a);
      for (let j = i + 1; j < remaining.length; j++) {
        const b = remaining[j];
        if (getGroupKey(b) === gA) continue;
        const suspScore = Math.max(
          getArcticSuspicionPriority(a, b),
          getArcticSuspicionPriority(b, a)
        );
        const hateScore = Math.max(getHatePriority(a, b), getHatePriority(b, a));
        const score = Math.max(suspScore, hateScore);
        if (score > 0) {
          hateCrossPairs.push({ a, b, score });
        }
      }
    }
    const orderedHatePairs = shuffle(hateCrossPairs).sort((x, y) => y.score - x.score);
    for (const hp of orderedHatePairs) {
      if (pairedIds.has(hp.a.id) || pairedIds.has(hp.b.id)) continue;
      pairedIds.add(hp.a.id);
      pairedIds.add(hp.b.id);
      activeFights.push({
        sideA: [hp.a],
        sideB: [hp.b],
        groupA: getGroupKey(hp.a),
        groupB: getGroupKey(hp.b),
      });
    }

    for (let i = 0; i < remaining.length; i++) {
      const a = remaining[i];
      if (pairedIds.has(a.id)) continue;
      const gA = getGroupKey(a);
      const opponentIdx = remaining.findIndex(
        (cand, idx) => idx > i && !pairedIds.has(cand.id) && getGroupKey(cand) !== gA
      );
      if (opponentIdx !== -1) {
        const b = remaining[opponentIdx];
        pairedIds.add(a.id);
        pairedIds.add(b.id);
        activeFights.push({
          sideA: [a],
          sideB: [b],
          groupA: gA,
          groupB: getGroupKey(b),
        });
      }
    }

    // Remaining unpaired belong to a single team/group (capped at 6v1 in Final Battle / chaotic fights)
    // Prioritize joining ally fights against suspects (Arctic Final Battle) or opponents they hate most
    const unpaired = remaining.filter((t) => !pairedIds.has(t.id));
    for (const extra of unpaired) {
      const gE = getGroupKey(extra);
      const allyFights = activeFights.filter(
        (f) =>
          (f.groupA === gE && f.sideA.length < 6 * f.sideB.length) ||
          (f.groupB === gE && f.sideB.length < 6 * f.sideA.length)
      );
      if (allyFights.length > 0) {
        let bestPrio = -1;
        let bestFights: typeof allyFights = [];
        for (const f of allyFights) {
          const opponents = f.groupA === gE ? f.sideB : f.sideA;
          let fightPrio = 0;
          for (const opp of opponents) {
            const p = Math.max(
              getArcticSuspicionPriority(extra, opp),
              getHatePriority(extra, opp)
            );
            if (p > fightPrio) fightPrio = p;
          }
          if (fightPrio > bestPrio) {
            bestPrio = fightPrio;
            bestFights = [f];
          } else if (fightPrio === bestPrio) {
            bestFights.push(f);
          }
        }
        const chosenFight = pickRandom(bestFights);
        if (chosenFight.groupA === gE) chosenFight.sideA.push(extra);
        else chosenFight.sideB.push(extra);
      } else if (options.allowCornucopiaMidLoot && !state.config.noWeaponsOrArmor) {
        // Sit round out and take best available weapon & armor from the hub
        const wPick = chooseBestWeaponFromPool(extra, state.cornucopiaWeapons, true);
        if (wPick.chosenId !== extra.weaponId) {
          extra.weaponId = wPick.chosenId;
          extra.weaponPoisoned = false;
          state.cornucopiaWeapons = wPick.remainingPool;
        }
        const aPick = chooseBestArmorFromPool(extra, state.cornucopiaArmors);
        if (aPick.chosenId !== extra.armorId) {
          extra.armorId = aPick.chosenId;
          state.cornucopiaArmors = aPick.remainingPool;
          if (aPick.chosenId === 'halo_mjolnir_plate') {
            ensureHaloTributeState(extra).energyShieldUp = true;
          }
        }
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${extra.name} has no available opponent this round and grabs the best gear left at ${locText(state, 'cornucopia')}.`,
          involvedIds: [extra.id],
        });
        if (state.config.arenaThemeId === 'halo_ring') {
          tryClaimCornucopiaHaloVehicle(
            state,
            [extra],
            logs,
            () => nextId('log'),
            'while sitting out the round'
          );
        }
      }
    }

    // Resolve all fights this round
    for (const f of activeFights) {
      const sideA = f.sideA.filter((t) => t.alive && t.location === chaoticFightLoc && !isWoundedDown(t));
      const sideB = f.sideB.filter((t) => t.alive && t.location === chaoticFightLoc && !isWoundedDown(t));
      if (
        sideA.length === 0 ||
        sideB.length === 0 ||
        sideA.some((a) => sideB.some((b) => areCombatantsAllied(a, b)))
      ) {
        continue;
      }
      if (sideA.length === 1 && sideB.length === 1) {
        resolveOneOnOneExchange(
          state,
          sideA[0],
          sideB[0],
          logs,
          phaseLabel,
          pendingSpares,
          deadLosers
        );
      } else if (sideA.length > 1 && sideB.length === 1) {
        resolveOutnumberedExchange(
          state,
          sideA,
          sideB[0],
          logs,
          phaseLabel,
          pendingSpares,
          deadLosers
        );
      } else if (sideB.length > 1 && sideA.length === 1) {
        resolveOutnumberedExchange(
          state,
          sideB,
          sideA[0],
          logs,
          phaseLabel,
          pendingSpares,
          deadLosers
        );
      } else {
        // Multi vs multi inside chaotic bucket
        resolveTeamVsTeamCombat(state, sideA, sideB, logs, phaseLabel, {
          deferPostCombatBandage: true,
          skipEatingUnrecognizedNightlock: skipUnrecognizedBerries,
        });
      }
      for (let pi = pendingSpares.length - 1; pi >= 0; pi--) {
        if (areCombatantsAllied(pendingSpares[pi].winner, pendingSpares[pi].loser, state)) {
          pendingSpares.splice(pi, 1);
        }
      }
    }

    // After round 1, swipers who survived and aren't wounded-down escape!
    if (roundNum === 1 && swipers.length > 0) {
      for (const sw of swipers) {
        if (sw.alive && sw.location === chaoticFightLoc && !isWoundedDown(sw)) {
          escapedSwipers.push(sw);
        }
      }
    }

    roundNum += 1;
    roundParticipants = fighters.filter(
      (t) => t.alive && t.location === chaoticFightLoc && !isWoundedDown(t)
    );
    if (activeFights.length === 0) break;
  }

  // Assign escape locations to escaped swipers (keep teammates together if possible)
  if (!state.finalEventOccurred && escapedSwipers.length > 0 && options.escapeLocations) {
    const teamEscapeMap = new Map<string, LocationId>();
    for (const sw of escapedSwipers) {
      let dest: LocationId;
      if (sw.teamId && teamEscapeMap.has(sw.teamId)) {
        dest = teamEscapeMap.get(sw.teamId)!;
      } else {
        dest = pickRandom(options.escapeLocations);
        if (sw.teamId) teamEscapeMap.set(sw.teamId, dest);
      }
      setTributeLocation(sw, dest);
      if (sw.teamId && state.teams[sw.teamId]) {
        state.teams[sw.teamId].location = dest;
      }
    }
  }

  const arcticThingsSweepingDownedHumans =
    state.config.arenaThemeId === 'arctic_station' &&
    roundParticipants.length > 0 &&
    roundParticipants.every((t) => t.isAssimilatedThing) &&
    state.tributeOrder.every((id) => {
      const t = state.tributes[id];
      return !t || !t.alive || t.isAssimilatedThing || isWoundedDown(t);
    });

  const winningSet = new Set(roundParticipants.map((t) => t.id));
  if (roundParticipants.length > 0) {
    const winnerGroupKeys = new Set(roundParticipants.map(getGroupKey));
    const victorDecider = getPartyLeader(state, roundParticipants);
    for (const f of [...fighters, ...swipers]) {
      if (
        f.alive &&
        isCriticallyIncapacitated(state, f) &&
        (!winnerGroupKeys.has(getGroupKey(f)) ||
          (arcticThingsSweepingDownedHumans && !f.isAssimilatedThing)) &&
        !pendingSpares.some((ps) => ps.loser.id === f.id)
      ) {
        pendingSpares.push({
          loser: f,
          winner: victorDecider,
          winnerTeamIdAtFight: victorDecider.teamId,
          weaponId: victorDecider.weaponId,
        });
      }
    }
  }
  const chaoticLootOpts =
    skipUnrecognizedBerries || options.disableSpares || arcticThingsSweepingDownedHumans
      ? {
          ...(skipUnrecognizedBerries ? { skipEatingUnrecognizedNightlock: true } : {}),
          ...(options.disableSpares || arcticThingsSweepingDownedHumans ? { disableSpares: true } : {}),
        }
      : undefined;
  resolvePendingSpares(
    state,
    pendingSpares,
    winningSet,
    logs,
    phaseLabel,
    options.escapeLocations,
    chaoticLootOpts
  );

  // Note: surviving team members that were spared into winner's team join winningParty
  const finalWinners = fighters.filter((t) => t.alive && !isWoundedDown(t));
  const allFallenInChaotic = [
    ...deadLosers,
    ...fighters.filter((t) => !t.alive && aliveAtStartIds.has(t.id)),
  ];
  const hasPendingDisarmedChaotic = Boolean(state.pendingDisarmedWeapons?.length);
  if (finalWinners.length > 0 && (allFallenInChaotic.length > 0 || hasPendingDisarmedChaotic)) {
    lootDefeatedLosers(
      state,
      finalWinners,
      allFallenInChaotic,
      logs,
      phaseLabel,
      chaoticLootOpts
    );
  } else if (hasPendingDisarmedChaotic) {
    state.pendingDisarmedWeapons = [];
  }

  treatUnbandagedWoundsForSurvivors(state, [...fighters, ...swipers], logs, phaseLabel);

  return {
    winningParty: finalWinners,
    escapedSwipers,
  };
  } finally {
    endDeferredRespectsAndFlush(state, logs, escapedSwipers.map((s) => s.id));
  }
}

function claimCornucopiaMidLoot(
  state: EngineState,
  unopposedGroup: TributeState[],
  logs: LogEntry[]
): void {
  if (state.config.noWeaponsOrArmor) return;
  const living = unopposedGroup.filter((t) => t.alive);
  if (living.length === 0) return;

  const leader = getPartyLeader(state, living);
  const ordered = [
    leader,
    ...shuffle(living.filter((t) => t.id !== leader.id)),
  ];

  let claimedWeapon = false;
  let claimedArmor = false;
  for (const t of ordered) {
    const wPick = chooseBestWeaponFromPool(t, state.cornucopiaWeapons, true);
    if (wPick.chosenId !== t.weaponId) {
      t.weaponId = wPick.chosenId;
      t.weaponPoisoned = false;
      state.cornucopiaWeapons = wPick.remainingPool;
      claimedWeapon = true;
    }
    const aPick = chooseBestArmorFromPool(t, state.cornucopiaArmors);
    if (aPick.chosenId !== t.armorId) {
      t.armorId = aPick.chosenId;
      state.cornucopiaArmors = aPick.remainingPool;
      if (aPick.chosenId === 'halo_mjolnir_plate') {
        ensureHaloTributeState(t).energyShieldUp = true;
      }
      claimedArmor = true;
    }
  }

  const lootDesc =
    claimedWeapon && claimedArmor
      ? 'the best available weapon and armor'
      : claimedWeapon
      ? 'the best available weapon'
      : claimedArmor
      ? 'the best available armor'
      : null;

  if (lootDesc) {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${formatTributeNames(ordered)} ${pv(ordered, 'has', 'have')} no opponent this round and ${pv(ordered, 'claims', 'claim')} ${lootDesc} from ${locText(state, 'cornucopia')}.`,
      involvedIds: ordered.map((t) => t.id),
    });
  }
  if (state.config.arenaThemeId === 'halo_ring') {
    tryClaimCornucopiaHaloVehicle(
      state,
      ordered,
      logs,
      () => nextId('log'),
      'while sitting out the round'
    );
  }
}

function resolveGroupEngagementRound(
  state: EngineState,
  sideA: TributeState[],
  sideB: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  pendingSpares: PendingSpareDecision[],
  deadLosers: TributeState[],
  isWoundedDown: (t: TributeState) => boolean
): void {
  const aliveA = shuffle(
    collapsePartyVehicleUnits(state, sideA.filter((t) => t.alive && !isWoundedDown(t)))
  );
  const aliveB = shuffle(
    collapsePartyVehicleUnits(state, sideB.filter((t) => t.alive && !isWoundedDown(t)))
  );
  if (aliveA.length === 0 || aliveB.length === 0) return;

  const pairsCount = Math.min(aliveA.length, aliveB.length);

  if (aliveA.length === aliveB.length) {
    for (let i = 0; i < pairsCount; i++) {
      if (
        !aliveA[i].alive ||
        !aliveB[i].alive ||
        isWoundedDown(aliveA[i]) ||
        isWoundedDown(aliveB[i]) ||
        areCombatantsAllied(aliveA[i], aliveB[i], state)
      ) {
        continue;
      }
      resolveOneOnOneExchange(
        state,
        aliveA[i],
        aliveB[i],
        logs,
        phaseLabel,
        pendingSpares,
        deadLosers
      );
    }
    return;
  }

  const larger = aliveA.length > aliveB.length ? aliveA : aliveB;
  const smaller = aliveA.length > aliveB.length ? aliveB : aliveA;
  const buckets: TributeState[][] = smaller.map((_, idx) => [larger[idx]]);

  for (let j = pairsCount; j < larger.length; j++) {
    const eligibleIndices: number[] = [];
    for (let b = 0; b < buckets.length; b++) {
      if (buckets[b].length < 6) eligibleIndices.push(b);
    }
    if (eligibleIndices.length === 0) break;
    const targetIdx = pickRandom(eligibleIndices);
    buckets[targetIdx].push(larger[j]);
  }

  for (let i = 0; i < pairsCount; i++) {
    const maj = buckets[i].filter((t) => t.alive && !isWoundedDown(t));
    const def = smaller[i];
    if (
      maj.length === 0 ||
      !def.alive ||
      isWoundedDown(def) ||
      maj.some((m) => areCombatantsAllied(m, def))
    ) {
      continue;
    }
    if (maj.length === 1) {
      resolveOneOnOneExchange(
        state,
        maj[0],
        def,
        logs,
        phaseLabel,
        pendingSpares,
        deadLosers
      );
    } else {
      resolveOutnumberedExchange(
        state,
        maj,
        def,
        logs,
        phaseLabel,
        pendingSpares,
        deadLosers
      );
    }
  }
}

function getChaseAllyReturnChance(ally: TributeState): number {
  const effCourage = getEffectiveEncounterCourage(ally);
  if (effCourage === 'brave') return 1;
  if (effCourage === 'neutral') {
    const effMorality = getEffectiveMorality(ally);
    return effMorality === 'good' ? 0.75 : effMorality === 'evil' ? 0.25 : 0.5;
  }
  return 0;
}

interface CornucopiaPoolGroup {
  key: string;
  role: 'fighter' | 'swiper';
  free: TributeState[];
}

interface CornucopiaMatchedEngagement {
  fighters: TributeState[];
  enemies: TributeState[];
  enemyRole: 'fighter' | 'swiper';
}

interface CornucopiaMatchOptions {
  priorityKeys?: Set<string>;
  alreadyMidLootedIds?: Set<string>;
  satOutPrevRoundIds?: Set<string>;
  allowTeamSplitIfAllLooted?: boolean;
}

function matchCornucopiaPoolGroups(
  poolGroups: CornucopiaPoolGroup[],
  opts?: CornucopiaMatchOptions
): {
  engagements: CornucopiaMatchedEngagement[];
  leftoverFighters: Map<string, TributeState[]>;
  leftoverSwipers: TributeState[];
} {
  const engagements: CornucopiaMatchedEngagement[] = [];
  const priorityKeys = opts?.priorityKeys;
  const alreadyMidLootedIds = opts?.alreadyMidLootedIds;
  const satOutPrevRoundIds = opts?.satOutPrevRoundIds;
  const allowTeamSplitIfAllLooted = Boolean(opts?.allowTeamSplitIfAllLooted);

  const allFighters = poolGroups.filter((g) => g.role === 'fighter' && g.free.length > 0);
  const allAreFighters = allFighters.length === poolGroups.length;
  let deferredByeGroup: CornucopiaPoolGroup | null = null;

  // In fighter-only rounds (Rounds 2+ of Bloodbath/Feast), when an odd number of groups (3+)
  // remain, prioritize pairing any tribute who has already sat out and looted the Cornucopia.
  // If all remaining tributes have already looted, split a team (size >= 2) to pair an extra
  // opponent; if no team can be split, pick a solo to sit out silently.
  if (
    allAreFighters &&
    alreadyMidLootedIds &&
    allFighters.length >= 3 &&
    allFighters.length % 2 === 1
  ) {
    const pickByeFrom = (list: CornucopiaPoolGroup[]): CornucopiaPoolGroup => {
      if (satOutPrevRoundIds && satOutPrevRoundIds.size > 0) {
        const fresh = list.filter((g) => !g.free.some((t) => satOutPrevRoundIds.has(t.id)));
        if (fresh.length > 0) return pickRandom(fresh);
      }
      return pickRandom(list);
    };

    const noneLootedGroups = allFighters.filter((g) =>
      g.free.every((t) => !alreadyMidLootedIds.has(t.id))
    );
    const partialLootedGroups = allFighters.filter(
      (g) =>
        g.free.some((t) => !alreadyMidLootedIds.has(t.id)) &&
        g.free.some((t) => alreadyMidLootedIds.has(t.id))
    );

    if (noneLootedGroups.length > 0) {
      deferredByeGroup = pickByeFrom(noneLootedGroups);
    } else if (partialLootedGroups.length > 0) {
      deferredByeGroup = pickByeFrom(partialLootedGroups);
    } else {
      const splittableTeams = allowTeamSplitIfAllLooted
        ? allFighters.filter((g) => g.free.length >= 2)
        : [];
      if (splittableTeams.length > 0) {
        const maxSize = Math.max(...splittableTeams.map((g) => g.free.length));
        const largestTeams = splittableTeams.filter((g) => g.free.length === maxSize);
        const teamToSplit = pickRandom(largestTeams);

        const splitIdx = Math.ceil(teamToSplit.free.length / 2);
        const halfA = teamToSplit.free.slice(0, splitIdx);
        const halfB = teamToSplit.free.slice(splitIdx);
        teamToSplit.free = [];

        const enemyGroups = shuffle(
          allFighters.filter((g) => g.key !== teamToSplit.key && g.free.length > 0)
        );
        const enemy1 = enemyGroups[0];
        const enemy2 = enemyGroups[1];

        const commitA = Math.min(halfA.length, 6 * enemy1.free.length);
        const commitE1 = Math.min(enemy1.free.length, 6 * halfA.length);
        engagements.push({
          fighters: halfA.slice(0, commitA),
          enemies: enemy1.free.splice(0, commitE1),
          enemyRole: enemy1.role,
        });
        if (commitA < halfA.length) {
          teamToSplit.free.push(...halfA.slice(commitA));
        }

        const commitB = Math.min(halfB.length, 6 * enemy2.free.length);
        const commitE2 = Math.min(enemy2.free.length, 6 * halfB.length);
        engagements.push({
          fighters: halfB.slice(0, commitB),
          enemies: enemy2.free.splice(0, commitE2),
          enemyRole: enemy2.role,
        });
        if (commitB < halfB.length) {
          teamToSplit.free.push(...halfB.slice(commitB));
        }
      } else {
        deferredByeGroup = pickByeFrom(allFighters);
      }
    }
  }

  const activePoolGroups = deferredByeGroup
    ? poolGroups.filter((g) => g !== deferredByeGroup)
    : poolGroups;
  const activeFighters = activePoolGroups.filter((g) => g.role === 'fighter');

  const isPriorityGroup = (g: CornucopiaPoolGroup): boolean =>
    Boolean(
      (priorityKeys && priorityKeys.has(g.key)) ||
        (alreadyMidLootedIds && g.free.some((t) => alreadyMidLootedIds.has(t.id))) ||
        (satOutPrevRoundIds && g.free.some((t) => satOutPrevRoundIds.has(t.id)))
    );

  const hasAnyPriority =
    Boolean(priorityKeys && priorityKeys.size > 0) ||
    Boolean(alreadyMidLootedIds && alreadyMidLootedIds.size > 0) ||
    Boolean(satOutPrevRoundIds && satOutPrevRoundIds.size > 0);

  const fighterGroups = hasAnyPriority
    ? [
        ...shuffle(activeFighters.filter(isPriorityGroup)),
        ...shuffle(activeFighters.filter((g) => !isPriorityGroup(g))),
      ]
    : shuffle(activeFighters);

  const runPairingPass = (
    order: CornucopiaPoolGroup[],
    candidatesPool: CornucopiaPoolGroup[]
  ) => {
    for (const g of order) {
      while (g.free.length > 0) {
        const candidates = candidatesPool.filter(
          (other) => other.key !== g.key && other.free.length > 0
        );
        if (candidates.length === 0) break;

        const target = pickRandom(candidates);
        const commitSelf = Math.min(g.free.length, 6 * target.free.length);
        const commitTarget = Math.min(target.free.length, 6 * g.free.length);

        const sideSelf = g.free.splice(0, commitSelf);
        const sideTarget = target.free.splice(0, commitTarget);

        engagements.push({
          fighters: sideSelf,
          enemies: sideTarget,
          enemyRole: target.role,
        });
      }
    }
  };

  runPairingPass(fighterGroups, activePoolGroups);

  // If a deferred bye group was held back, check whether any overflow fighters remain to engage
  if (deferredByeGroup && deferredByeGroup.free.length > 0) {
    runPairingPass([deferredByeGroup], poolGroups);
  }

  const leftoverFighters = new Map<string, TributeState[]>();
  const leftoverSwipers: TributeState[] = [];

  for (const g of poolGroups) {
    if (g.free.length === 0) continue;
    if (g.role === 'fighter') {
      leftoverFighters.set(g.key, g.free);
    } else {
      leftoverSwipers.push(...g.free);
    }
  }

  return { engagements, leftoverFighters, leftoverSwipers };
}

export function resolveCornucopiaFight(
  state: EngineState,
  fighters: TributeState[],
  swipers: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  options: {
    allowCornucopiaMidLoot?: boolean;
    escapeLocations?: LocationId[];
    teamEscapeMap?: Map<string, LocationId>;
    alreadyPresentFighterIds?: Set<string>;
    stayedBehindIds?: Set<string>;
    isBloodbath?: boolean;
  } = {}
): {
  winningParty: TributeState[];
  escapedSwipers: TributeState[];
  hadFighting: boolean;
  fledIds: string[];
} {
  beginDeferredRespects(state);
  const pendingSpares: PendingSpareDecision[] = [];
  const deadLosers: TributeState[] = [];
  const escapedSwipers: TributeState[] = [];
  const escapedSwiperIds = new Set<string>();
  const teamEscapeMap = options.teamEscapeMap ?? new Map<string, LocationId>();
  let hadCornucopiaFighting = false;
  let allFledIdsForRespects = new Set<string>();
  try {

  const isWoundedDown = (t: TributeState) =>
    pendingSpares.some((s) => s.loser.id === t.id) || isCriticallyIncapacitated(state, t);

  const getGroupKey = (t: TributeState): string => t.teamId ?? `solo_${t.id}`;

  const hasMultipleParties = (list: TributeState[]): boolean => {
    const keys = new Set(list.map(getGroupKey));
    return keys.size > 1;
  };

  const assignEscapeDestination = (sw: TributeState): LocationId => {
    if (
      state.finalEventOccurred ||
      !options.escapeLocations ||
      options.escapeLocations.length === 0
    ) {
      return sw.location;
    }
    let dest: LocationId;
    if (sw.teamId && teamEscapeMap.has(sw.teamId)) {
      dest = teamEscapeMap.get(sw.teamId)!;
    } else {
      dest = pickRandom(options.escapeLocations);
      if (sw.teamId) teamEscapeMap.set(sw.teamId, dest);
    }
    setTributeLocation(sw, dest);
    if (sw.teamId && state.teams[sw.teamId]) {
      state.teams[sw.teamId].location = dest;
    }
    return dest;
  };

  const recordEscapedSwiper = (sw: TributeState): LocationId => {
    const dest = assignEscapeDestination(sw);
    if (!escapedSwiperIds.has(sw.id)) {
      escapedSwiperIds.add(sw.id);
      escapedSwipers.push(sw);
    }
    return dest;
  };

  const aliveFightersInit = fighters.filter((t) => t.alive);
  const aliveSwipersInit = swipers.filter((t) => t.alive);
  const satOutSwiperChaserIds = new Set<string>();
  const midLootedTributeIds = new Set<string>();
  let satOutPrevRoundIds = new Set<string>();

  if (
    aliveFightersInit.length > 0 &&
    hasMultipleParties([...aliveFightersInit, ...aliveSwipersInit])
  ) {
    logActiveVehicleFootOptOuts(state, [...aliveFightersInit, ...aliveSwipersInit], logs);
  }

  // Round 1 (Dex-tiered matching: fighters & swipers match within same dex; unpaired fighters carry down to next dex tier).
  // Any fighters already stationed at the Cornucopia (e.g., camped there during a Restock) start in the pool
  // immediately so they engage the first arriving DEX wave regardless of their own DEX.
  if (
    aliveFightersInit.length > 0 &&
    hasMultipleParties([...aliveFightersInit, ...aliveSwipersInit])
  ) {
    const alreadyPresentIds = options.alreadyPresentFighterIds ?? new Set<string>();
    const stationedFighters = aliveFightersInit.filter((f) => alreadyPresentIds.has(f.id));
    const incomingFighters = aliveFightersInit.filter((f) => !alreadyPresentIds.has(f.id));

    // Keep all occupants of an active Halo or Mad Max vehicle in the SAME DEX wave (using the driver's DEX)
    const getWaveDex = (t: TributeState): number => {
      if (state.config.arenaThemeId === 'halo_ring' && isTributeFightingInHaloVehicle(state, t)) {
        const vh = getTributeHaloVehicle(state, t);
        if (vh) {
          const crew = getVehicleCrewTributes(state, vh.instance);
          if (crew.length > 1) {
            const driver = [...crew].sort((a, b) => b.int - a.int)[0];
            if (driver) return driver.dex;
          }
        }
      } else if (
        state.config.arenaThemeId === 'mad_max' &&
        getActiveCombatMadMaxVehicle(state, t) !== null
      ) {
        const vh = getTributeMadMaxVehicle(state, t);
        if (vh) {
          const crew = getMadMaxVehicleCrewRoles(state, vh.instance);
          if (crew.length > 1) {
            const driver = crew[0]?.tribute;
            if (driver) return driver.dex;
          }
        }
      } else if (
        state.config.arenaThemeId === 'star_wars_tatooine' &&
        getActiveCombatStarWarsVehicle(state, t) !== null
      ) {
        const vh = getTributeStarWarsVehicle(state, t);
        if (vh) {
          const crew = getStarWarsVehicleCrewRoles(state, vh.instance);
          if (crew.length > 1) {
            const driver = crew[0]?.tribute;
            if (driver) return driver.dex;
          }
        }
      }
      return t.dex;
    };

    const incomingDexLevels = Array.from(
      new Set([...incomingFighters, ...aliveSwipersInit].map((t) => getWaveDex(t)))
    ).sort((a, b) => b - a);
    const waveDexLevels: (number | null)[] =
      incomingDexLevels.length > 0 ? incomingDexLevels : [null];

    let carryOverFighters = new Map<string, TributeState[]>();
    const stationedPriorityKeys = new Set<string>();
    for (const f of stationedFighters) {
      const key = getGroupKey(f);
      if (!carryOverFighters.has(key)) carryOverFighters.set(key, []);
      carryOverFighters.get(key)!.push(f);
      stationedPriorityKeys.add(key);
    }

    const round1CombatEngagements: {
      sideA: TributeState[];
      sideB: TributeState[];
      sideBIsSwiper?: boolean;
      returningAllies?: TributeState[];
    }[] = [];
    const round1CaughtRunnerStrikes: { chasers: TributeState[]; caught: TributeState[] }[] =
      [];

    for (let waveIdx = 0; waveIdx < waveDexLevels.length; waveIdx++) {
      const dex = waveDexLevels[waveIdx];
      const fighterGroupsMap = new Map<string, TributeState[]>();
      for (const [key, members] of carryOverFighters.entries()) {
        fighterGroupsMap.set(key, [...members]);
      }
      carryOverFighters = new Map<string, TributeState[]>();

      if (dex !== null) {
        for (const f of incomingFighters) {
          if (getWaveDex(f) !== dex) continue;
          const key = getGroupKey(f);
          if (!fighterGroupsMap.has(key)) fighterGroupsMap.set(key, []);
          fighterGroupsMap.get(key)!.push(f);
        }
      }

      const swiperGroupsMap = new Map<string, TributeState[]>();
      if (dex !== null) {
        for (const sw of aliveSwipersInit) {
          if (getWaveDex(sw) !== dex) continue;
          const key = getGroupKey(sw);
          if (!swiperGroupsMap.has(key)) swiperGroupsMap.set(key, []);
          swiperGroupsMap.get(key)!.push(sw);
        }
      }

      const poolGroups: CornucopiaPoolGroup[] = [];
      for (const [key, members] of fighterGroupsMap.entries()) {
        poolGroups.push({ key, role: 'fighter', free: shuffle(members) });
      }
      for (const [key, members] of swiperGroupsMap.entries()) {
        poolGroups.push({ key, role: 'swiper', free: shuffle(members) });
      }

      const { engagements, leftoverFighters, leftoverSwipers } =
        matchCornucopiaPoolGroups(
          poolGroups,
          waveIdx === 0 && stationedPriorityKeys.size > 0
            ? { priorityKeys: stationedPriorityKeys }
            : undefined
        );

      for (const [key, members] of leftoverFighters.entries()) {
        carryOverFighters.set(key, members);
      }

      // Swipers not targeted by any fighter at their dex tier slip away unchallenged
      if (leftoverSwipers.length > 0) {
        const byLoc = new Map<LocationId, TributeState[]>();
        for (const sw of leftoverSwipers) {
          const dest = recordEscapedSwiper(sw);
          if (!byLoc.has(dest)) byLoc.set(dest, []);
          byLoc.get(dest)!.push(sw);
        }
        for (const [dest, group] of byLoc.entries()) {
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `${formatTributeNames(group)} ${pv(group, 'slips', 'slip')} away from ${locText(state, 'cornucopia')} unchallenged into ${locText(state, dest)}.`,
            involvedIds: group.map((sw) => sw.id),
          });
        }
      }

      for (const eng of engagements) {
        if (eng.enemyRole === 'swiper') {
          const escaped: TributeState[] = [];
          const caught: TributeState[] = [];
          const chasersBySwiper = new Map<string, TributeState[]>();
          for (const sw of eng.enemies) chasersBySwiper.set(sw.id, []);
          for (const atk of eng.fighters) {
            const chosenSw = pickRandom(eng.enemies);
            chasersBySwiper.get(chosenSw.id)!.push(atk);
          }

          for (const sw of eng.enemies) {
            const assigned = chasersBySwiper.get(sw.id) ?? [];
            const swInstinctBoost = hasEvolvingTrait(sw, 'survivors_instinct') ? 0.16 : 0;
            let gotAway = true;
            for (const atk of assigned) {
              if (!rollChance(Math.min(0.96, getChaseEscapeProbability(sw.dex, atk.dex) + swInstinctBoost))) {
                gotAway = false;
                break;
              }
            }
            if (gotAway) {
              escaped.push(sw);
              recordCleanEscape(state, sw, logs);
            } else {
              caught.push(sw);
            }
          }

          if (caught.length === 0) {
            for (const sw of escaped) {
              recordEscapedSwiper(sw);
            }
            const destLabel =
              escaped.length > 0 ? locText(state, escaped[0].location) : 'the arena';
            logs.push({
              id: nextId('log'),
              category: 'movement',
              text: `${formatTributeNames(escaped)} ${pv(escaped, 'outruns', 'outrun')} ${formatTributeNames(eng.fighters)} and ${pv(escaped, 'escapes', 'escape')} into ${destLabel}, leaving ${formatTributeNames(eng.fighters)} to sit out the first round of fighting.`,
              involvedIds: [
                ...escaped.map((sw) => sw.id),
                ...eng.fighters.map((f) => f.id),
              ],
            });
            // Chasing fighters sit out Round 1 (no carry-over, no mid-loot) and must pick 'fight' in Round 2
            for (const f of eng.fighters) satOutSwiperChaserIds.add(f.id);
          } else {
            // Each caught swiper has a 50/50 chance to be struck down vs stand their ground and fight
            const backstabSwipers: TributeState[] = [];
            const standFightSwipers: TributeState[] = [];
            for (const sw of caught) {
              if (rollChance(0.5)) {
                standFightSwipers.push(sw);
              } else {
                backstabSwipers.push(sw);
              }
            }

            // If any caught ally turns to stand and fight, escaped teammates roll to turn back and help
            const returningAllies: TributeState[] = [];
            const stayEscaped: TributeState[] = [];
            const initialStandingSwipers = [...standFightSwipers];
            if (initialStandingSwipers.length > 0 && escaped.length > 0) {
              for (const e of escaped) {
                if (rollChance(getChaseAllyReturnChance(e))) {
                  returningAllies.push(e);
                } else {
                  stayEscaped.push(e);
                }
              }
              for (const ret of returningAllies) {
                for (const standingAlly of initialStandingSwipers) {
                  if (ret.id !== standingAlly.id) {
                    recordGoodDeed(ret, standingAlly, state, 'turning back to help them fight');
                  }
                }
              }
              const alliesLeftBehind = [...initialStandingSwipers, ...returningAllies];
              applyAbandonedPartnerGrudges(alliesLeftBehind, stayEscaped);
              for (const esc of stayEscaped) {
                const others = alliesLeftBehind.filter((a) => a.id !== esc.id);
                if (others.length > 0) {
                  recordBadDeed(
                    esc,
                    others,
                    `Abandoned ${others.length === 1 ? 'ally' : 'allies'} (${formatTributeNames(others)}) during a chase`
                  );
                }
              }
            } else {
              stayEscaped.push(...escaped);
            }

            for (const sw of stayEscaped) {
              recordEscapedSwiper(sw);
            }

            if (stayEscaped.length > 0) {
              logs.push({
                id: nextId('log'),
                category: 'combat',
                text: `${formatTributeNames(stayEscaped)} ${pv(stayEscaped, 'outruns', 'outrun')} ${formatTributeNames(eng.fighters)} and ${pv(stayEscaped, 'escapes', 'escape')}, while ${formatTributeNames(caught)} ${pv(caught, 'is', 'are')} caught by ${formatTributeNames(eng.fighters)}!`,
                involvedIds: [
                  ...eng.enemies.map((sw) => sw.id),
                  ...eng.fighters.map((f) => f.id),
                ],
              });
            }

            const allStandingSwipers = [...standFightSwipers, ...returningAllies];
            const engagedFighters = eng.fighters.slice(
              0,
              Math.min(eng.fighters.length, 6 * (caught.length + returningAllies.length))
            );
            for (let idx = engagedFighters.length; idx < eng.fighters.length; idx++) {
              satOutSwiperChaserIds.add(eng.fighters[idx].id);
            }
            const engagedIdSet = new Set(engagedFighters.map((f) => f.id));
            const getChasersForSubset = (subset: TributeState[]): TributeState[] => {
              const assigned = Array.from(
                new Set(
                  subset
                    .flatMap((sw) => chasersBySwiper.get(sw.id) ?? [])
                    .filter((f) => engagedIdSet.has(f.id))
                )
              );
              const pool = assigned.length > 0 ? assigned : engagedFighters;
              return pool.slice(0, Math.min(pool.length, 6 * subset.length));
            };

            if (backstabSwipers.length > 0) {
              round1CaughtRunnerStrikes.push({
                chasers: getChasersForSubset(backstabSwipers),
                caught: backstabSwipers,
              });
            }
            if (allStandingSwipers.length > 0) {
              const standChasers = getChasersForSubset(allStandingSwipers);
              round1CombatEngagements.push({
                sideA: standChasers,
                sideB: allStandingSwipers,
                sideBIsSwiper: true,
                returningAllies: returningAllies.length > 0 ? returningAllies : undefined,
              });
            }
          }
        } else {
          round1CombatEngagements.push({
            sideA: eng.fighters,
            sideB: eng.enemies,
          });
        }
      }
    }

    // Bloodbath weapon grab rules for Round 1:
    // - Fighters engaging swipers or unopposed fighters grab a Cornucopia weapon before fighting.
    // - Fighters engaging fighters: if a fighter has strictly higher DEX than their opponent(s),
    //   the higher-DEX fighter is guaranteed to grab a weapon first and the lower-DEX fighter fights
    //   Round 1 unarmed (grabbing a weapon after Round 1 if still fighting). If tied in DEX, 50% chance
    //   each to grab a weapon before Round 1 vs staying unarmed until after Round 1.
    const deferredBloodbathWeaponFighters: TributeState[] = [];
    const grabWeaponForFighter = (
      f: TributeState,
      reason: 'before_clash' | 'after_clash' | 'after_chase' = 'before_clash'
    ): void => {
      if (!f.alive) return;
      const isHalo = state.config.arenaThemeId === 'halo_ring';
      const needsWeapon =
        f.weaponId === 'fists' || (isHalo && f.weaponId === 'halo_combat_knife');
      let grabbedWeaponId: string | null = null;
      if (needsWeapon) {
        const usable = state.cornucopiaWeapons.filter((wId) => canUseWeapon(f, wId));
        if (usable.length > 0) {
          const picked = pickRandom(usable);
          const idx = state.cornucopiaWeapons.indexOf(picked);
          if (idx >= 0) state.cornucopiaWeapons.splice(idx, 1);
          f.weaponId = picked;
          grabbedWeaponId = picked;
        }
      }
      let grabbedArmorId: string | null = null;
      if (isHalo && state.cornucopiaArmors.length > 0) {
        const aPick = chooseBestArmorFromPool(f, state.cornucopiaArmors);
        if (aPick.chosenId !== f.armorId) {
          f.armorId = aPick.chosenId;
          state.cornucopiaArmors = aPick.remainingPool;
          if (aPick.chosenId === 'halo_mjolnir_plate') {
            ensureHaloTributeState(f).energyShieldUp = true;
          }
          grabbedArmorId = aPick.chosenId;
        }
      }
      if (!grabbedWeaponId && !grabbedArmorId) return;
      updateTributePeaks(state, f);
      const gearText =
        grabbedWeaponId && grabbedArmorId
          ? `${formatWeaponWithArticle(grabbedWeaponId)} and ${ARMORS[grabbedArmorId]?.name ?? 'armor'}`
          : grabbedWeaponId
          ? formatWeaponWithArticle(grabbedWeaponId)
          : ARMORS[grabbedArmorId!]?.name ?? 'armor';
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text:
          reason === 'after_chase'
            ? `${f.name} returns from the failed chase and grabs ${gearText} from ${locText(state, 'cornucopia')}.`
            : reason === 'after_clash'
            ? `${f.name} breaks clear after the first clash and grabs ${gearText} from ${locText(state, 'cornucopia')}.`
            : `${f.name} grabs ${gearText} from ${locText(state, 'cornucopia')} before clashing.`,
        involvedIds: [f.id],
      });
    };

    if (options.isBloodbath) {
      for (const strike of round1CaughtRunnerStrikes) {
        for (const ch of strike.chasers) grabWeaponForFighter(ch, 'before_clash');
      }
      if (!options.allowCornucopiaMidLoot) {
        for (const unopposedGroup of carryOverFighters.values()) {
          for (const f of unopposedGroup) grabWeaponForFighter(f, 'before_clash');
        }
      }
      for (const eng of round1CombatEngagements) {
        if (eng.sideBIsSwiper) {
          // Chasing fighters engaging caught swipers who turned to fight grab a weapon before clashing
          // (swipers already attempted their swipe grab prior to Round 1)
          const orderedA = shuffle([...eng.sideA]).sort((a, b) => b.dex - a.dex);
          for (const f of orderedA) grabWeaponForFighter(f, 'before_clash');
          continue;
        }
        const maxDexA = Math.max(...eng.sideA.map((f) => f.dex));
        const maxDexB = Math.max(...eng.sideB.map((f) => f.dex));
        const handleFighterGrab = (f: TributeState, oppMaxDex: number) => {
          if (f.dex > oppMaxDex) {
            grabWeaponForFighter(f, 'before_clash');
          } else if (f.dex < oppMaxDex) {
            deferredBloodbathWeaponFighters.push(f);
          } else if (rollChance(0.5)) {
            grabWeaponForFighter(f, 'before_clash');
          } else {
            deferredBloodbathWeaponFighters.push(f);
          }
        };
        const orderedA = shuffle([...eng.sideA]).sort((a, b) => b.dex - a.dex);
        const orderedB = shuffle([...eng.sideB]).sort((a, b) => b.dex - a.dex);
        for (const f of orderedA) handleFighterGrab(f, maxDexB);
        for (const f of orderedB) handleFighterGrab(f, maxDexA);
      }
    }

    // Any fighters still without an opponent after all dex tiers pick Cornucopia loot this round
    for (const unopposedGroup of carryOverFighters.values()) {
      for (const t of unopposedGroup) {
        if (t.alive) satOutPrevRoundIds.add(t.id);
      }
      if (options.allowCornucopiaMidLoot) {
        const eligibleToLoot = unopposedGroup.filter(
          (t) => t.alive && !midLootedTributeIds.has(t.id)
        );
        if (eligibleToLoot.length > 0) {
          claimCornucopiaMidLoot(state, eligibleToLoot, logs);
          for (const t of eligibleToLoot) {
            midLootedTributeIds.add(t.id);
          }
        }
      }
    }

    // Resolve all Round 1 caught-swiper backstabs (instant hit in the back: 50% lethal / 50% wound + spare plea)
    for (const strike of round1CaughtRunnerStrikes) {
      hadCornucopiaFighting = true;
      resolveCaughtRunnersBackstab(
        state,
        strike.chasers,
        strike.caught,
        logs,
        phaseLabel,
        pendingSpares,
        deadLosers
      );
    }

    // Resolve all Round 1 combat engagements
    for (const eng of round1CombatEngagements) {
      hadCornucopiaFighting = true;
      if (eng.sideBIsSwiper) {
        const returningIds = new Set((eng.returningAllies ?? []).map((r) => r.id));
        const standingSwipers =
          returningIds.size > 0
            ? eng.sideB.filter((sw) => !returningIds.has(sw.id))
            : eng.sideB;
        const sNames = formatTributeNames(standingSwipers);
        const cNames = formatTributeNames(eng.sideA);
        const sp = standingSwipers.length === 1 ? getPronouns(standingSwipers[0]) : null;
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `Caught trying to escape ${locText(state, 'cornucopia')} by ${cNames}, ${sNames} ${pv(standingSwipers, 'turns', 'turn')} to stand ${sp ? sp.poss : 'their'} ground and fight!`,
          involvedIds: [
            ...standingSwipers.map((sw) => sw.id),
            ...eng.sideA.map((f) => f.id),
          ],
        });
        if (eng.returningAllies && eng.returningAllies.length > 0) {
          const retAllies = eng.returningAllies.filter((r) => r.alive);
          if (retAllies.length > 0) {
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `Seeing ${sNames} cornered and forced to fight, ${formatTributeNames(retAllies)} ${pv(retAllies, 'turns', 'turn')} back to help ${retAllies.length === 1 ? getPronouns(retAllies[0]).poss : 'their'} ${standingSwipers.length === 1 ? 'ally' : 'allies'}!`,
              involvedIds: [
                ...retAllies.map((r) => r.id),
                ...standingSwipers.map((sw) => sw.id),
              ],
            });
            for (const ret of retAllies) {
              awardSponsorSpotlight(
                state,
                ret,
                `${ret.name}'s heroic decision to turn back and defend ${getPronouns(ret).poss} cornered ${standingSwipers.length === 1 ? 'ally' : 'allies'} thrills Capitol sponsors.`,
                logs,
                standingSwipers.map((sw) => sw.id)
              );
            }
          }
        }
      }
      resolveGroupEngagementRound(
        state,
        eng.sideA,
        eng.sideB,
        logs,
        phaseLabel,
        pendingSpares,
        deadLosers,
        isWoundedDown
      );
    }

    // Surviving unarmed Bloodbath fighters grab weapons after Round 1
    if (options.isBloodbath) {
      const chasersWhoSatOut = Array.from(satOutSwiperChaserIds)
        .map((id) => state.tributes[id])
        .filter((f): f is TributeState => Boolean(f && f.alive && !isWoundedDown(f)));
      const chaserIdSet = new Set(chasersWhoSatOut.map((f) => f.id));
      const stillFightingUnarmed = shuffle(
        [
          ...deferredBloodbathWeaponFighters.filter((f) => f.alive && !isWoundedDown(f)),
          ...chasersWhoSatOut,
        ]
      ).sort((a, b) => b.dex - a.dex);
      for (const f of stillFightingUnarmed) {
        grabWeaponForFighter(f, chaserIdSet.has(f.id) ? 'after_chase' : 'after_clash');
      }
    }

    // Any caught swipers who survived Round 1 unwounded break away now
    for (const sw of aliveSwipersInit) {
      if (sw.alive && !isWoundedDown(sw) && !escapedSwiperIds.has(sw.id)) {
        const dest = recordEscapedSwiper(sw);
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${sw.name} breaks away after the first clash and flees into ${locText(state, dest)}.`,
          involvedIds: [sw.id],
        });
      }
    }
  } else if (aliveFightersInit.length === 0 && aliveSwipersInit.length > 0) {
    // Only swipers present: swipers never target swipers, so all slip away
    for (const sw of aliveSwipersInit) {
      const dest = recordEscapedSwiper(sw);
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `${sw.name} slips away from ${locText(state, 'cornucopia')} unchallenged into ${locText(state, dest)}.`,
        involvedIds: [sw.id],
      });
    }
  }

  // Rounds 2+: full surviving teams face off as spotted encounters (run, persuade, or fight)
  const fledFighterIds = new Set<string>();
  const fledFighterTeamMap = new Map<string, LocationId>();

  const fleeFightersFromCornucopia = (group: TributeState[]): LocationId => {
    const locs =
      options.escapeLocations && options.escapeLocations.length > 0
        ? options.escapeLocations
        : (['forest', 'field', 'lake'] as LocationId[]);
    let lastDest: LocationId = locs[0];
    for (const f of group) {
      let dest: LocationId;
      if (f.teamId && fledFighterTeamMap.has(f.teamId)) {
        dest = fledFighterTeamMap.get(f.teamId)!;
      } else {
        dest = pickRandom(locs);
        if (f.teamId) fledFighterTeamMap.set(f.teamId, dest);
      }
      setTributeLocation(f, dest);
      recordCombatFlee(f);
      fledFighterIds.add(f.id);
      lastDest = dest;
    }
    return lastDest;
  };

  const getFullPartyForSide = (side: TributeState[]): TributeState[] => {
    const tId = side[0]?.teamId;
    if (tId && state.teams[tId]) {
      const members = getTeamMembers(state, tId);
      if (members.length > 0) return members;
    }
    return side.filter((t) => t.alive);
  };

  for (const id of satOutSwiperChaserIds) {
    satOutPrevRoundIds.add(id);
  }

  let roundParticipants = fighters.filter(
    (t) => t.alive && t.location === 'cornucopia' && !isWoundedDown(t) && !fledFighterIds.has(t.id)
  );
  let roundNum = 2;
  while (!state.gameOver && hasMultipleParties(roundParticipants) && roundNum <= 60) {
    const groupsMap = new Map<string, TributeState[]>();
    for (const f of roundParticipants) {
      const key = getGroupKey(f);
      if (!groupsMap.has(key)) groupsMap.set(key, []);
      groupsMap.get(key)!.push(f);
    }

    const poolGroups: CornucopiaPoolGroup[] = Array.from(groupsMap.entries()).map(
      ([key, members]) => ({
        key,
        role: 'fighter' as const,
        free: shuffle(members),
      })
    );

    const { engagements, leftoverFighters } = matchCornucopiaPoolGroups(poolGroups, {
      alreadyMidLootedIds: midLootedTributeIds,
      satOutPrevRoundIds,
      allowTeamSplitIfAllLooted: Boolean(options.allowCornucopiaMidLoot),
    });

    const nextSatOutIds = new Set<string>();
    for (const unopposedGroup of leftoverFighters.values()) {
      for (const t of unopposedGroup) {
        if (t.alive) nextSatOutIds.add(t.id);
      }
      if (options.allowCornucopiaMidLoot) {
        const eligibleToLoot = unopposedGroup.filter(
          (t) => t.alive && !midLootedTributeIds.has(t.id)
        );
        if (eligibleToLoot.length > 0) {
          claimCornucopiaMidLoot(state, eligibleToLoot, logs);
          for (const t of eligibleToLoot) {
            midLootedTributeIds.add(t.id);
          }
        }
      }
    }
    satOutPrevRoundIds = nextSatOutIds;

    if (engagements.length === 0) break;

    for (const eng of engagements) {
      if (state.gameOver) break;
      const sideA = eng.fighters.filter(
        (t) => t.alive && !isWoundedDown(t) && !fledFighterIds.has(t.id)
      );
      const sideB = eng.enemies.filter(
        (t) => t.alive && !isWoundedDown(t) && !fledFighterIds.has(t.id)
      );
      if (sideA.length === 0 || sideB.length === 0) continue;
      if (getGroupKey(sideA[0]) === getGroupKey(sideB[0])) continue;

      const fullA = getFullPartyForSide(sideA);
      const fullB = getFullPartyForSide(sideB);
      const leaderA = getPartyLeader(state, sideA);
      const leaderB = getPartyLeader(state, sideB);

      const livingCount = state.tributeOrder.filter(
        (id) => state.tributes[id]?.alive
      ).length;
      const noRunAllowed =
        state.finalEventOccurred ||
        livingCount <= 2 ||
        !options.escapeLocations ||
        options.escapeLocations.length === 0;

      const decideSpottedAction = (
        selfSide: TributeState[],
        oppSide: TributeState[],
        selfFull: TributeState[],
        oppFull: TributeState[],
        selfLeader: TributeState
      ): 'run' | 'fight' | 'persuade' => {
        if (
          roundNum === 2 &&
          selfSide.some((t) => satOutSwiperChaserIds.has(t.id))
        ) {
          return 'fight';
        }
        const diff = selfSide.length - oppSide.length;
        const hasVendetta = partyHasVendettaAgainst(selfFull, oppFull);
        const canRun =
          !noRunAllowed &&
          !hasVendetta &&
          !hasZeroEscapeChanceAgainst(selfSide, oppSide, selfLeader);
        const partyCanPersuade =
          canAttemptAllianceOffer(state, selfFull, oppFull) ||
          isFinalTwoGoodPair(state, selfFull, oppFull) ||
          Boolean(getFinalTwoEvilFakeTarget(state, selfFull, oppFull));
        const grudgeScale = getPersuadeAttemptHateMultiplier(
          state,
          selfFull,
          oppFull
        );
        let decision = chooseEncounterDecision(
          diff,
          getEffectiveEncounterCourage(selfLeader),
          canRun,
          partyCanPersuade,
          grudgeScale,
          {
            arcticCoop: state.config.arenaThemeId === 'arctic_station' && !state.finalEventOccurred,
            godzillaCoop: state.config.arenaThemeId === 'godzilla_tokyo' && !state.finalEventOccurred,
            isSoloThing: selfSide.length === 1 && isSoloUnexposedThing(selfSide[0]),
          }
        );
        if (
          decision === 'fight' &&
          !hasVendetta &&
          findLifeDebtBetweenParties(selfFull, oppFull) !== null
        ) {
          if (partyCanPersuade && rollChance(0.65)) {
            decision = 'persuade';
          } else if (canRun && rollChance(0.5)) {
            decision = 'run';
          }
        }
        return decision;
      };

      const actionA = decideSpottedAction(sideA, sideB, fullA, fullB, leaderA);
      const actionB = decideSpottedAction(sideB, sideA, fullB, fullA, leaderB);

      if (actionA === 'persuade' || actionB === 'persuade') {
        const bothPickedPersuade = actionA === 'persuade' && actionB === 'persuade';
        const persuaderSide = actionA === 'persuade' ? sideA : sideB;
        const targetSide = actionA === 'persuade' ? sideB : sideA;
        const persuaderFull = actionA === 'persuade' ? fullA : fullB;
        const targetFull = actionA === 'persuade' ? fullB : fullA;
        const pLeader = actionA === 'persuade' ? leaderA : leaderB;
        const tLeader = actionA === 'persuade' ? leaderB : leaderA;
        const targetAction = actionA === 'persuade' ? actionB : actionA;
        const finalTwoGood = isFinalTwoGoodPair(state, persuaderFull, targetFull);
        const evilFake = getFinalTwoEvilFakeTarget(state, persuaderFull, targetFull);
        const cornucopiaHateStatus = assessPersuasionHateStatus(
          state,
          persuaderFull,
          targetFull,
          tLeader
        );

        const evilFakeTruthRelic = evilFake ? getTruthDetectionRelic(evilFake.target) : null;
        const persuadeProb = bothPickedPersuade && !evilFake
          ? 1
          : evilFake
          ? evilFakeTruthRelic
            ? 0
            : evilFake.isRomance
            ? 1 - getFinalTwoRomanceBetrayalDetectChance(evilFake.target, evilFake.evil)
            : getSpareProbability(
                getEffectiveMorality(tLeader),
                pLeader.cha,
                targetFull.length,
                isSuperEvil(tLeader)
              ) * 0.5
          : finalTwoGood
          ? getSpareProbability(
              getEffectiveMorality(tLeader),
              pLeader.cha,
              targetFull.length,
              isSuperEvil(tLeader)
            )
          : getAlliancePersuasionProbability(
              state,
              persuaderFull,
              targetFull,
              pLeader,
              tLeader
            );

        const cornucopiaItemOffer =
          !evilFake && !finalTwoGood && !bothPickedPersuade
            ? findOfferableCriticalItemForAlliance(state, persuaderFull, targetFull)
            : null;
        if (bothPickedPersuade && !evilFake || rollChance(persuadeProb)) {
          const hubLoc = locText(state, 'cornucopia');
          const hubShort = hubShortName(state);
          recordSuccessfulPersuasion(pLeader, `Persuaded ${tLeader.name} at ${hubLoc}`);
          if (finalTwoGood) {
            recordGoodDeed(tLeader, pLeader, state, 'accepting their alliance offer');
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${pLeader.name} appeals to ${tLeader.name} amid the ${hubShort} clash, persuading ${getPronouns(tLeader).obj} to ${state.config.noWeaponsOrArmor ? 'stand down' : 'lay down weapons'} and defy the Capitol together.`,
              involvedIds: [pLeader.id, tLeader.id],
            });
            resolveNightlockOrStandoff(
              state,
              pLeader,
              tLeader,
              logs,
              phaseLabel,
              'allies'
            );
            break;
          }
          if (evilFake) {
            executeEvilFakeNightlockSuccess(
              state,
              evilFake.evil,
              evilFake.target,
              logs,
              phaseLabel,
              evilFake.isRomance ? 'romance' : 'rival'
            );
            break;
          }
          recordGoodDeed(tLeader, pLeader, state, 'accepting their alliance offer');
          mergePartiesIntoTeam(
            state,
            targetFull,
            persuaderFull,
            undefined,
            phaseLabel,
            `joined via truce at ${hubLoc}`
          );
          const cornucopiaConsequences =
            applyHatedJoinLeaderConsequences(cornucopiaHateStatus, state);
          const itemTransfer = cornucopiaItemOffer
            ? transferOfferedCriticalItemForAlliance(
                state,
                cornucopiaItemOffer,
                phaseLabel
              )
            : { note: '', followUpLogs: [] };
          const pMembers = formatTributeNames(persuaderFull);
          const tMembers = formatTributeNames(targetFull);
          const truceText =
            cornucopiaHateStatus.hatersInTarget.length > 0
              ? buildHatedJoinSuccessText(
                  persuaderFull,
                  targetFull,
                  pLeader,
                  cornucopiaHateStatus,
                  cornucopiaConsequences,
                  'cornucopia',
                  state.config.arenaThemeId
                )
              : persuaderFull.length === 1 && targetFull.length === 1
              ? pickRandom([
                  `${pLeader.name} and ${tLeader.name} call a truce amid the ${hubShort} chaos, forming a new team together.`,
                  `Amid the frenzy at ${hubLoc}, ${pLeader.name} convinces ${tLeader.name} to call a truce and team up.`,
                  `Rather than fighting over ${hubShort} supplies, ${pLeader.name} and ${tLeader.name} decide to band together.`,
                ])
              : persuaderFull.length > 1 && targetFull.length > 1
              ? pickRandom([
                  `${pLeader.name}'s team (${pMembers}) and ${tLeader.name}'s team (${tMembers}) call a truce amid the ${hubShort} chaos, merging into a single alliance.`,
                  `Amid the ${hubShort} chaos, ${pLeader.name}'s group (${pMembers}) and ${tLeader.name}'s group (${tMembers}) call a truce and merge their two teams.`,
                  `${pLeader.name} and ${tLeader.name} broker a sudden ${hubShort} truce, merging ${pMembers} with ${tMembers} into one alliance.`,
                ])
              : (() => {
                  const solo = persuaderFull.length === 1 ? pLeader : tLeader;
                  const teamLead = persuaderFull.length === 1 ? tLeader : pLeader;
                  const teamMembers =
                    persuaderFull.length === 1 ? tMembers : pMembers;
                  return pickRandom([
                    `${pLeader.name} and ${tLeader.name} call a truce at ${hubLoc}, bringing ${solo.name} into ${teamLead.name}'s team (${teamMembers}).`,
                    `Amid the ${hubShort} chaos, ${solo.name} strikes a truce with ${teamLead.name}'s group (${teamMembers}) and joins their alliance.`,
                  ]);
                })();
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${truceText}${itemTransfer.note}`,
            involvedIds: Array.from(
              new Set([
                ...persuaderFull.map((p) => p.id),
                ...targetFull.map((f) => f.id),
                ...cornucopiaHateStatus.hatersInTarget.map((h) => h.hater.id),
              ])
            ),
          });
          if (itemTransfer.followUpLogs.length > 0) {
            logs.push(...itemTransfer.followUpLogs);
          }
        } else {
          const hubLoc = locText(state, 'cornucopia');
          const hubShort = hubShortName(state);
          const grudgeInfo = getKilledAllyGrudgeInfo(state, persuaderFull, targetFull);
          const grudgeTail =
            grudgeInfo.murderedAllyNames.length > 0
              ? ` because they murdered ${formatNameList(grudgeInfo.murderedAllyNames)}`
              : '';
          const hateConflict = getAllianceHateConflict(state, persuaderFull, targetFull);
          const persuaderTeammateVeto =
            !hateConflict.bHatesA &&
            hateConflict.aHatesB &&
            hateConflict.aHatesB.hater.id !== pLeader.id
              ? hateConflict.aHatesB
              : null;
          const hateRefusal = hateConflict.bHatesA ?? persuaderTeammateVeto;
          const offerRejectNote = cornucopiaItemOffer
            ? ` (even when ${cornucopiaItemOffer.donor.name} offers ${cornucopiaItemOffer.itemLabel} for ${cornucopiaItemOffer.recipient.name})`
            : '';
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: finalTwoGood
              ? `${pLeader.name} tries to persuade ${tLeader.name} to stand down at ${hubLoc}, but ${tLeader.name} refuses to yield and attacks!`
              : evilFake
              ? (() => {
                  const pShort = getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName;
                  const pArt = /^[aeiou]/i.test(pShort) ? 'an' : 'a';
                  if (evilFakeTruthRelic) {
                    return `${pLeader.name} proposes ${pArt} ${pShort} double-suicide pact to ${tLeader.name}, but ${tLeader.name}'s ${evilFakeTruthRelic} instantly exposes the lie and ${tLeader.name} attacks!`;
                  }
                  return evilFake.isRomance
                    ? `${pLeader.name} proposes ${pArt} ${pShort} double-suicide pact to ${getPronouns(pLeader).poss} romantic partner ${tLeader.name}, but ${tLeader.name} realizes ${pLeader.name} plans to betray and kill ${getPronouns(tLeader).obj} and opts to fight!`
                    : `${pLeader.name} proposes ${pArt} ${pShort} double-suicide pact to ${tLeader.name}, but ${tLeader.name} sees through the deception and attacks!`;
                })()
              : hateRefusal
              ? hateRefusal.hater.id === tLeader.id
                ? `${pLeader.name} tries to talk ${tLeader.name} into an alliance amid the ${hubShort} clash${offerRejectNote}, but ${tLeader.name} refuses to let ${hateRefusal.hated.name} join the team because ${getPronouns(tLeader).subj} ${v(tLeader, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and attacks!`
                : persuaderTeammateVeto
                ? `${pLeader.name} tries to talk ${tLeader.name} into an alliance amid the ${hubShort} clash${offerRejectNote}, but teammate ${hateRefusal.hater.name} refuses to let ${hateRefusal.hated.name} join the team because ${getPronouns(hateRefusal.hater).subj} ${v(hateRefusal.hater, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and combat breaks out!`
                : `${pLeader.name} tries to talk ${tLeader.name} into an alliance amid the ${hubShort} clash${offerRejectNote}, but ${hateRefusal.hater.name} refuses to let ${hateRefusal.hated.name} join the team because ${getPronouns(hateRefusal.hater).subj} ${v(hateRefusal.hater, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and combat breaks out!`
              : `${pLeader.name} tries to talk ${tLeader.name} into an alliance amid the ${hubShort} clash${offerRejectNote}, but ${tLeader.name} rejects the offer${grudgeTail} and attacks!`,
            involvedIds: Array.from(
              new Set([
                pLeader.id,
                tLeader.id,
                ...(hateRefusal ? [hateRefusal.hater.id, hateRefusal.hated.id] : []),
              ])
            ),
          });
          if (targetAction === 'run') {
            const pFollowRunOrChase = chooseEncounterDecision(
              persuaderSide.length - targetSide.length,
              getEffectiveEncounterCourage(pLeader),
              !noRunAllowed,
              false
            );
            if (pFollowRunOrChase === 'run') {
              const destT = fleeFightersFromCornucopia(targetSide);
              recordGoodDeed(pLeader, tLeader, state, 'letting them run away');
              logs.push({
                id: nextId('log'),
                category: 'movement',
                text: `${pLeader.name} lets ${formatTributeNames(targetSide)} go, and ${formatTributeNames(targetSide)} ${pv(targetSide, 'flees', 'flee')} ${hubLoc} into ${locText(state, destT)}.`,
                involvedIds: [...persuaderSide.map((p) => p.id), ...targetSide.map((t) => t.id)],
              });
            } else {
              hadCornucopiaFighting = true;
              resolveGroupEngagementRound(
                state,
                sideA,
                sideB,
                logs,
                phaseLabel,
                pendingSpares,
                deadLosers,
                isWoundedDown
              );
            }
          } else {
            const pCanRunNow =
              !noRunAllowed &&
              !partyHasVendettaAgainst(persuaderFull, targetFull) &&
              !hasZeroEscapeChanceAgainst(persuaderSide, targetSide, pLeader);
            const pFollow = chooseEncounterDecision(
              persuaderSide.length - targetSide.length,
              getEffectiveEncounterCourage(pLeader),
              pCanRunNow,
              false
            );
            if (pFollow === 'run') {
              const destP = fleeFightersFromCornucopia(persuaderSide);
              logs.push({
                id: nextId('log'),
                category: 'movement',
                text: `With the truce rejected, ${formatTributeNames(persuaderSide)} ${pv(persuaderSide, 'breaks', 'break')} away from ${hubLoc} into ${locText(state, destP)}!`,
                involvedIds: [...persuaderSide.map((p) => p.id), ...targetSide.map((t) => t.id)],
              });
            } else {
              hadCornucopiaFighting = true;
              resolveGroupEngagementRound(
                state,
                sideA,
                sideB,
                logs,
                phaseLabel,
                pendingSpares,
                deadLosers,
                isWoundedDown
              );
            }
          }
        }
      } else if (actionA === 'run' && actionB === 'run') {
        const destA = fleeFightersFromCornucopia(sideA);
        const destB = fleeFightersFromCornucopia(sideB);
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${formatTributeNames(sideA)} and ${formatTributeNames(sideB)} both disengage from ${locText(state, 'cornucopia')}—${formatTributeNames(sideA)} ${pv(sideA, 'retreats', 'retreat')} into ${locText(state, destA)} and ${formatTributeNames(sideB)} ${pv(sideB, 'flees', 'flee')} into ${locText(state, destB)}.`,
          involvedIds: [...sideA.map((p) => p.id), ...sideB.map((p) => p.id)],
        });
      } else if (actionA === 'fight' && actionB === 'fight') {
        hadCornucopiaFighting = true;
        resolveGroupEngagementRound(
          state,
          sideA,
          sideB,
          logs,
          phaseLabel,
          pendingSpares,
          deadLosers,
          isWoundedDown
        );
      } else {
        // One runs, one chases
        const runners = actionA === 'run' ? sideA : sideB;
        const chasers = actionA === 'fight' ? sideA : sideB;
        const escaped: TributeState[] = [];
        const caught: TributeState[] = [];
        const chasersByRunner = new Map<string, TributeState[]>();
        for (const r of runners) chasersByRunner.set(r.id, []);
        for (const c of chasers) {
          const picked = pickRandom(runners);
          chasersByRunner.get(picked.id)!.push(c);
        }

        for (const r of runners) {
          const assigned = chasersByRunner.get(r.id) ?? [];
          const rInstinctBoost = hasEvolvingTrait(r, 'survivors_instinct') ? 0.16 : 0;
          let gotAway = true;
          for (const c of assigned) {
            if (!rollChance(Math.min(0.96, getChaseEscapeProbability(r.dex, c.dex) + rInstinctBoost))) {
              gotAway = false;
              break;
            }
          }
          if (gotAway) {
            escaped.push(r);
            recordCleanEscape(state, r, logs);
          } else {
            caught.push(r);
          }
        }

        const handleMidFightSacrificeFollowUp = (
          savedEntries: ChaseSacrificeSave[]
        ): void => {
          const validEntries = savedEntries.filter(
            (e) =>
              e.runner.alive &&
              !isWoundedDown(e.runner) &&
              !isCriticallyIncapacitated(state, e.runner)
          );
          if (validEntries.length === 0) return;

          const aliveSaved = Array.from(new Set(validEntries.map((e) => e.runner)));
          const alivePursuers = Array.from(
            new Set(
              validEntries.flatMap((e) => [
                ...(chasersByRunner.get(e.runner.id) ?? []),
                ...(chasersByRunner.get(e.hero.id) ?? []),
                e.attacker,
              ])
            )
          ).filter(
            (c) => c.alive && !isWoundedDown(c) && !isCriticallyIncapacitated(state, c)
          );
          if (aliveSaved.length === 0 || alivePursuers.length === 0) return;

          const livingCountNow = state.tributeOrder.filter(
            (id) => state.tributes[id]?.alive
          ).length;
          const noRunAllowedNow = state.finalEventOccurred || livingCountNow <= 2;
          const savedLeader = getPartyLeader(state, aliveSaved);
          const followUpDec = chooseEncounterDecision(
            aliveSaved.length - alivePursuers.length,
            getEffectiveEncounterCourage(savedLeader),
            !noRunAllowedNow,
            false
          );
          if (followUpDec === 'run') {
            const fleeDest = fleeFightersFromCornucopia(aliveSaved);
            logs.push({
              id: nextId('log'),
              category: 'movement',
              text: `Using the opening bought by the sacrifice, ${formatTributeNames(aliveSaved)} ${pv(aliveSaved, 'keeps', 'keep')} running and ${pv(aliveSaved, 'escapes', 'escape')} ${locText(state, 'cornucopia')} into ${locText(state, fleeDest)}.`,
              involvedIds: [
                ...aliveSaved.map((r) => r.id),
                ...alivePursuers.map((c) => c.id),
              ],
            });
          } else {
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `Refusing to let the sacrifice be in vain, ${formatTributeNames(aliveSaved)} ${pv(aliveSaved, 'turns', 'turn')} to fight ${formatTributeNames(alivePursuers)}!`,
              involvedIds: [
                ...aliveSaved.map((r) => r.id),
                ...alivePursuers.map((c) => c.id),
              ],
            });
            resolveGroupEngagementRound(
              state,
              aliveSaved,
              alivePursuers,
              logs,
              phaseLabel,
              pendingSpares,
              deadLosers,
              isWoundedDown
            );
          }
        };

        if (escaped.length > 0 && caught.length === 0) {
          const dest = fleeFightersFromCornucopia(escaped);
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `${formatTributeNames(escaped)} ${pv(escaped, 'outruns', 'outrun')} ${formatTributeNames(chasers)} and ${pv(escaped, 'flees', 'flee')} ${locText(state, 'cornucopia')} into ${locText(state, dest)}.`,
            involvedIds: [...escaped.map((r) => r.id), ...chasers.map((c) => c.id)],
          });
        } else {
          // Each caught runner has a 50/50 chance to be struck down vs stand their ground and fight
          const backstabRunners: TributeState[] = [];
          const standFightRunners: TributeState[] = [];
          for (const r of caught) {
            if (rollChance(0.5)) {
              standFightRunners.push(r);
            } else {
              backstabRunners.push(r);
            }
          }

          // If any caught ally turns to stand and fight, escaped allies roll to turn back and help
          const returningAllies: TributeState[] = [];
          const stayEscaped: TributeState[] = [];
          const initialStandingRunners = [...standFightRunners];
          if (initialStandingRunners.length > 0 && escaped.length > 0) {
            for (const e of escaped) {
              if (rollChance(getChaseAllyReturnChance(e))) {
                returningAllies.push(e);
              } else {
                stayEscaped.push(e);
              }
            }
            for (const ret of returningAllies) {
              for (const standingAlly of initialStandingRunners) {
                if (ret.id !== standingAlly.id) {
                  recordGoodDeed(ret, standingAlly, state, 'turning back to help them fight');
                }
              }
            }
            const alliesLeftBehind = [...initialStandingRunners, ...returningAllies];
            applyAbandonedPartnerGrudges(alliesLeftBehind, stayEscaped);
            for (const esc of stayEscaped) {
              const others = alliesLeftBehind.filter((a) => a.id !== esc.id);
              if (others.length > 0) {
                recordBadDeed(
                  esc,
                  others,
                  `Abandoned ${others.length === 1 ? 'ally' : 'allies'} (${formatTributeNames(others)}) during a chase`
                );
              }
            }
          } else {
            stayEscaped.push(...escaped);
          }

          if (stayEscaped.length > 0) {
            const dest = fleeFightersFromCornucopia(stayEscaped);
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `${formatTributeNames(stayEscaped)} ${pv(stayEscaped, 'outruns', 'outrun')} ${formatTributeNames(chasers)} and ${pv(stayEscaped, 'flees', 'flee')} ${locText(state, 'cornucopia')} into ${locText(state, dest)}, while ${formatTributeNames(caught)} ${pv(caught, 'is', 'are')} caught by ${formatTributeNames(chasers)}!`,
              involvedIds: [...runners.map((r) => r.id), ...chasers.map((c) => c.id)],
            });
          } else {
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `${formatTributeNames(chasers)} ${pv(chasers, 'runs', 'run')} down ${formatTributeNames(caught)} as ${caught.length === 1 ? `${getPronouns(caught[0]).subj} ${v(caught[0], 'tries', 'try')}` : 'they try'} to flee ${locText(state, 'cornucopia')}!`,
              involvedIds: [...caught.map((c) => c.id), ...chasers.map((c) => c.id)],
            });
          }

          const getChasersForCaughtSubset = (subset: TributeState[]): TributeState[] => {
            const assigned = Array.from(
              new Set(subset.flatMap((r) => chasersByRunner.get(r.id) ?? []))
            ).filter((c) => c.alive && !isWoundedDown(c));
            const fallback = chasers.filter((c) => c.alive && !isWoundedDown(c));
            const pool = assigned.length > 0 ? assigned : fallback;
            return pool.slice(0, Math.min(pool.length, 6 * subset.length));
          };

          hadCornucopiaFighting = true;
          if (backstabRunners.length > 0) {
            const engagedChasers = getChasersForCaughtSubset(backstabRunners);
            const savedBySacrifice = resolveCaughtRunnersBackstab(
              state,
              engagedChasers,
              backstabRunners,
              logs,
              phaseLabel,
              pendingSpares,
              deadLosers,
              caught
            );
            handleMidFightSacrificeFollowUp(savedBySacrifice);
          }
          if (standFightRunners.length > 0) {
            const aliveStandRunners = standFightRunners.filter(
              (r) => r.alive && !isWoundedDown(r)
            );
            const aliveReturningAllies = returningAllies.filter(
              (r) => r.alive && !isWoundedDown(r)
            );
            const allStandingDefenders = [...aliveStandRunners, ...aliveReturningAllies];
            const standChasers = getChasersForCaughtSubset(allStandingDefenders);
            if (aliveStandRunners.length > 0 && standChasers.length > 0) {
              const sNames = formatTributeNames(aliveStandRunners);
              const cNames = formatTributeNames(standChasers);
              const sp =
                aliveStandRunners.length === 1 ? getPronouns(aliveStandRunners[0]) : null;
              logs.push({
                id: nextId('log'),
                category: 'combat',
                text: `${sNames} ${pv(aliveStandRunners, 'stands', 'stand')} ${sp ? sp.poss : 'their'} ground and ${pv(aliveStandRunners, 'fights', 'fight')} ${cNames}!`,
                involvedIds: [
                  ...aliveStandRunners.map((r) => r.id),
                  ...standChasers.map((c) => c.id),
                ],
              });
              if (aliveReturningAllies.length > 0) {
                logs.push({
                  id: nextId('log'),
                  category: 'combat',
                  text: `Seeing ${sNames} cornered and forced to fight, ${formatTributeNames(aliveReturningAllies)} ${pv(aliveReturningAllies, 'turns', 'turn')} back to help ${aliveReturningAllies.length === 1 ? getPronouns(aliveReturningAllies[0]).poss : 'their'} ${aliveStandRunners.length === 1 ? 'ally' : 'allies'}!`,
                  involvedIds: [
                    ...aliveReturningAllies.map((r) => r.id),
                    ...aliveStandRunners.map((r) => r.id),
                  ],
                });
                for (const ret of aliveReturningAllies) {
                  awardSponsorSpotlight(
                    state,
                    ret,
                    `${ret.name}'s heroic decision to turn back and defend ${getPronouns(ret).poss} cornered ${aliveStandRunners.length === 1 ? 'ally' : 'allies'} thrills Capitol sponsors.`,
                    logs,
                    aliveStandRunners.map((r) => r.id)
                  );
                }
              }
              resolveGroupEngagementRound(
                state,
                allStandingDefenders,
                standChasers,
                logs,
                phaseLabel,
                pendingSpares,
                deadLosers,
                isWoundedDown
              );
            }
          }
        }
      }
    }

    roundNum += 1;
    roundParticipants = fighters.filter(
      (t) => t.alive && t.location === 'cornucopia' && !isWoundedDown(t) && !fledFighterIds.has(t.id)
    );
  }

  const winningSet = new Set(roundParticipants.map((t) => t.id));
  if (!state.gameOver && roundParticipants.length > 0) {
    const winnerGroupKeys = new Set(roundParticipants.map(getGroupKey));
    const victorDecider = getPartyLeader(state, roundParticipants);
    for (const f of [...fighters, ...swipers]) {
      if (
        f.alive &&
        f.location === 'cornucopia' &&
        !fledFighterIds.has(f.id) &&
        !escapedSwiperIds.has(f.id) &&
        isCriticallyIncapacitated(state, f) &&
        !winnerGroupKeys.has(getGroupKey(f)) &&
        !pendingSpares.some((ps) => ps.loser.id === f.id)
      ) {
        pendingSpares.push({
          loser: f,
          winner: victorDecider,
          winnerTeamIdAtFight: victorDecider.teamId,
          weaponId: victorDecider.weaponId,
        });
      }
    }
  }
  if (!state.gameOver) {
    resolvePendingSpares(
      state,
      pendingSpares,
      winningSet,
      logs,
      phaseLabel,
      options.escapeLocations
    );
  }

  const finalWinners = fighters.filter(
    (t) => t.alive && t.location === 'cornucopia' && !isWoundedDown(t) && !fledFighterIds.has(t.id)
  );
  if (!state.gameOver && finalWinners.length > 0 && deadLosers.length > 0) {
    lootDefeatedLosers(state, finalWinners, deadLosers, logs, phaseLabel);
  }
  consolidateFallenLootLogs(logs);

  const preSyncOffCornucopiaIds = Object.values(state.tributes)
    .filter((t) => t.alive && t.location !== 'cornucopia')
    .map((t) => t.id);

  // Keep team locations synchronized across any partially fled, truce-merged, or spared teams
  // (excluding injured teammates who stayed back at camp during a partial-team Feast trip)
  const stayedBehindIds = options.stayedBehindIds;
  const finalWinnerIds = new Set(finalWinners.map((w) => w.id));
  for (const team of Object.values(state.teams)) {
    const aliveMembers = team.memberIds
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive && !stayedBehindIds?.has(t.id)));
    if (aliveMembers.length === 0) continue;

    if (aliveMembers.some((m) => finalWinnerIds.has(m.id))) {
      team.location = 'cornucopia';
      for (const m of aliveMembers) setTributeLocation(m, 'cornucopia');
      continue;
    }

    const distinctLocs = new Set(aliveMembers.map((m) => m.location));
    if (distinctLocs.size > 1 || fledFighterTeamMap.has(team.id) || teamEscapeMap.has(team.id)) {
      const syncLoc: LocationId =
        fledFighterTeamMap.get(team.id) ??
        teamEscapeMap.get(team.id) ??
        aliveMembers.find((m) => m.location !== 'cornucopia')?.location ??
        aliveMembers[0].location;
      team.location = syncLoc;
      for (const m of aliveMembers) setTributeLocation(m, syncLoc);
    }
  }

  treatUnbandagedWoundsForSurvivors(state, [...fighters, ...swipers], logs, phaseLabel);
  refreshAllTributePeaks(state);

  allFledIdsForRespects = new Set<string>([
    ...fledFighterIds,
    ...escapedSwipers.map((s) => s.id),
    ...preSyncOffCornucopiaIds,
  ]);

  return {
    winningParty: finalWinners,
    escapedSwipers,
    hadFighting: hadCornucopiaFighting,
    fledIds: Array.from(allFledIdsForRespects),
  };
  } finally {
    endDeferredRespectsAndFlush(state, logs, allFledIdsForRespects);
  }
}

export interface RandomEncounterCampTarget {
  campTeamId: string | null;
  allOwners: TributeState[];
  defenders: TributeState[];
  isOccupied: boolean;
}

export interface RandomEncounterPreRoll {
  occurred: boolean;
  isGood: boolean;
  kind?:
    | 'spring_water'
    | 'medicinal_plants'
    | 'edible_berries'
    | 'item_drop'
    | 'enemy_camp'
    | 'tracker_jackers'
    | 'jabber_jays'
    | 'poison_berries'
    | 'enemy_trap'
    | 'snake'
    | 'boar'
    | 'bear'
    | 'dire_wolf'
    | 'quicksand'
    | 'monster_wild'
    | 'monster_rocketeer'
    | 'monster_gym'
    | 'halo_enemy'
    | 'biome_unique_hazard';
  targetEnemyParty?: TributeState[];
  targetCamp?: RandomEncounterCampTarget;
  gamemakerForced?: boolean;
}

export function preRollRandomEncounter(
  state: EngineState,
  party: TributeState[],
  otherPartiesInArea: TributeState[][],
  campTargetsInArea?: RandomEncounterCampTarget[],
  rollOptions?: {
    probMultiplier?: number;
    excludeKinds?: NonNullable<RandomEncounterPreRoll['kind']>[];
    hazardBias?: boolean;
  }
): RandomEncounterPreRoll {
  // Check for Gamemaker-queued random encounters targeting any living member of this party
  const queuedList = state.gamemakerOverrides?.queuedEncounters;
  if (queuedList && queuedList.length > 0) {
    const partyIds = new Set(party.filter((m) => m.alive).map((m) => m.id));
    const matchIdx = queuedList.findIndex((q) => partyIds.has(q.tributeId));
    if (matchIdx !== -1) {
      const queued = queuedList.splice(matchIdx, 1)[0];
      const kind = queued.kind;
      const isGood =
        kind === 'spring_water' ||
        kind === 'medicinal_plants' ||
        kind === 'edible_berries' ||
        kind === 'item_drop' ||
        kind === 'enemy_camp';

      if (kind === 'enemy_camp') {
        const campCandidatesFromTargets = (campTargetsInArea ?? []).filter((ct) =>
          ct.allOwners.some((m) => m.alive && (getTotalFood(m) >= 1 || getTotalWater(m) >= 0.5))
        );
        if (campCandidatesFromTargets.length > 0) {
          const pickedCamp = pickRandom(campCandidatesFromTargets);
          return {
            occurred: true,
            isGood: true,
            kind,
            targetEnemyParty: pickedCamp.allOwners,
            targetCamp: pickedCamp,
            gamemakerForced: true,
          };
        }
        const campCandidatesFallback = otherPartiesInArea.filter((op) =>
          op.some((m) => m.alive && (getTotalFood(m) >= 1 || getTotalWater(m) >= 0.5))
        );
        if (campCandidatesFallback.length > 0) {
          return {
            occurred: true,
            isGood: true,
            kind,
            targetEnemyParty: pickRandom(campCandidatesFallback),
            gamemakerForced: true,
          };
        }
        // Fallback: any other living tribute carrying supplies
        const anyOther = state.tributeOrder
          .map((id) => state.tributes[id])
          .filter(
            (t) =>
              t &&
              t.alive &&
              !partyIds.has(t.id) &&
              (getTotalFood(t) >= 1 || getTotalWater(t) >= 0.5)
          );
        if (anyOther.length > 0) {
          return {
            occurred: true,
            isGood: true,
            kind,
            targetEnemyParty: [pickRandom(anyOther)],
            gamemakerForced: true,
          };
        }
        return {
          occurred: true,
          isGood: true,
          kind: 'item_drop',
          gamemakerForced: true,
        };
      }

      if (kind === 'enemy_trap') {
        const trapCandidates = otherPartiesInArea.filter(
          (op) => getPartyTrap(state, op) !== null
        );
        const campTrapCandidates = (campTargetsInArea ?? [])
          .map((ct) => (ct.defenders.length > 0 ? ct.defenders : ct.allOwners))
          .filter((op) => {
            const alive = op.filter((m) => m.alive);
            if (alive.length === 0) return false;
            const tId = alive[0].teamId;
            if (tId && state.teams[tId]?.trap) return true;
            return alive.some((m) => m.trap !== null);
          });
        const combined =
          trapCandidates.length > 0 ? trapCandidates : campTrapCandidates;
        return {
          occurred: true,
          isGood: false,
          kind,
          targetEnemyParty: combined.length > 0 ? pickRandom(combined) : undefined,
          gamemakerForced: true,
        };
      }

      return {
        occurred: true,
        isGood,
        kind,
        gamemakerForced: true,
      };
    }
  }

  // Solo unexposed Things do NOT do random encounters (only when on a team to keep up appearances)
  if (party.length === 1 && isSoloUnexposedThing(party[0])) {
    return { occurred: false, isGood: false };
  }

  const theme = getArenaTheme(state.config.arenaThemeId);
  // Monster-Tamer Wilderness: greatly boosted random encounter frequency dominated by Wild Monsters, Gyms & rare Rocketeers!
  if (theme.id === 'monster_tamer') {
    if (state.config.randomEncounterChance <= 0) {
      return { occurred: false, isGood: false };
    }
    const mtProb = Math.min(
      0.88,
      Math.max(
        0.48,
        (state.config.randomEncounterChance / 100) * 3.8 * (state.isBloodMoon ? 1.5 : 1)
      )
    );
    if (!rollChance(mtProb)) {
      return { occurred: false, isGood: false };
    }
    const mtRoll = Math.random();
    if (mtRoll < 0.835) {
      return { occurred: true, isGood: false, kind: 'monster_wild' };
    }
    if (mtRoll < 0.875) {
      return { occurred: true, isGood: false, kind: 'monster_rocketeer' };
    }
    if (mtRoll < 0.908) {
      return { occurred: true, isGood: false, kind: 'monster_gym' };
    }
    // Remaining ~9.2% falls through to classic supply/camp encounters so tributes still find springs/berries/drops
  } else if (theme.id === 'halo_ring') {
    if (state.config.randomEncounterChance <= 0) {
      return { occurred: false, isGood: false };
    }
    // Halo Ring: Escalating encounter frequency over days, heavily weighted toward Covenant/Flood/Sentinel squads!
    const dayScale = 2.4 + Math.min(3.5, Math.max(0, state.dayNumber - 1) * 0.38);
    const haloProb = Math.min(
      0.92,
      Math.max(
        0.46,
        (state.config.randomEncounterChance / 100) * dayScale * (state.isBloodMoon ? 1.4 : 1)
      )
    );
    if (!rollChance(haloProb)) {
      return { occurred: false, isGood: false };
    }
    if (Math.random() < 0.86) {
      return { occurred: true, isGood: false, kind: 'halo_enemy' };
    }
    // Remaining ~14% falls through to classic supply/camp encounters
  } else {
    const probMult = rollOptions?.probMultiplier ?? 1;
    // Clockwork Archipelago Breakout Mode: Gamemakers target the Breakout Crew with escalating hazards!
    const isArchBreakout =
      state.config.arenaThemeId === 'archipelago' &&
      (state.config.archipelagoMode ?? 'breakout') === 'breakout';
    const archStage =
      isArchBreakout && !state.biomeSystemState?.archBreakoutSucceeded
        ? state.biomeSystemState?.archBreakoutStage ?? 0
        : 0;
    const isBreakoutParty =
      archStage > 0 &&
      party.some(
        (p) =>
          Boolean(p.biomeState?.archInBreakoutCrew) ||
          (state.biomeSystemState?.archBreakoutCrewIds ?? []).includes(p.id)
      );
    const breakoutHazardMult = isBreakoutParty ? 1 + archStage * 0.25 : 1;
    const randomEncounterProb = Math.min(
      1,
      (state.config.randomEncounterChance / 100) *
        theme.randomEncounterMultiplier *
        (state.isBloodMoon ? 4 : 1) *
        probMult *
        breakoutHazardMult
    );
    if (!rollChance(randomEncounterProb)) {
      return { occurred: false, isGood: false };
    }
  }

  const avgKarmaLuck = Math.round(
    party.reduce((sum, p) => sum + getKarmaLuckScore(p), 0) / party.length
  );
  const companionEncounterBonus = party.some((p) => hasActiveCompanion(p)) ? 0.16 : 0;
  const archStageForBias =
    state.config.arenaThemeId === 'archipelago' &&
    (state.config.archipelagoMode ?? 'breakout') === 'breakout' &&
    !state.biomeSystemState?.archBreakoutSucceeded
      ? state.biomeSystemState?.archBreakoutStage ?? 0
      : 0;
  const isBreakoutCrewParty =
    archStageForBias > 0 &&
    party.some(
      (p) =>
        Boolean(p.biomeState?.archInBreakoutCrew) ||
        (state.biomeSystemState?.archBreakoutCrewIds ?? []).includes(p.id)
    );
  const breakoutGoodPenalty = isBreakoutCrewParty ? archStageForBias * 0.14 : 0;
  const followUpHazardPenalty = rollOptions?.hazardBias ? 0.35 : 0;
  const goodChance = Math.max(
    0,
    Math.min(
      0.9,
      0.2 + avgKarmaLuck * 0.15 + companionEncounterBonus - breakoutGoodPenalty - followUpHazardPenalty
    )
  );
  const isGood = state.isBloodMoon ? false : rollChance(goodChance);
  const excludedKindSet = new Set<NonNullable<RandomEncounterPreRoll['kind']>>([
    ...(rollOptions?.excludeKinds ?? []),
    ...(theme.hazards.disabledHazards ?? []),
  ]);
  // Ancient Egypt: Venomous Nile Lotus Bulbs grow strictly in the Sacred Nile Reed-Delta (lake)
  if (state.config.arenaThemeId === 'ancient_egypt' && party[0]?.location !== 'lake') {
    excludedKindSet.add('poison_berries');
  }

  if (isGood) {
    const campCandidatesFromTargets = (campTargetsInArea ?? []).filter((ct) =>
      ct.allOwners.some((m) => m.alive && (getTotalFood(m) >= 1 || getTotalWater(m) >= 0.5))
    );
    const campCandidatesFallback = otherPartiesInArea.filter((op) =>
      op.some((m) => getTotalFood(m) >= 1 || getTotalWater(m) >= 0.5)
    );
    const hasCampOption =
      campTargetsInArea !== undefined
        ? campCandidatesFromTargets.length > 0
        : campCandidatesFallback.length > 0;
    const options: RandomEncounterPreRoll['kind'][] = [
      'spring_water',
      'medicinal_plants',
      'edible_berries',
      'item_drop',
    ];
    if (hasCampOption) options.push('enemy_camp');
    const filteredGood = options.filter((k) => k !== undefined && !excludedKindSet.has(k));
    const kind = pickRandom(filteredGood.length > 0 ? filteredGood : options);
    if (kind === 'enemy_camp' && campTargetsInArea !== undefined) {
      const pickedCamp = pickRandom(campCandidatesFromTargets);
      return {
        occurred: true,
        isGood: true,
        kind,
        targetEnemyParty: pickedCamp.allOwners,
        targetCamp: pickedCamp,
      };
    }
    return {
      occurred: true,
      isGood: true,
      kind,
      targetEnemyParty: kind === 'enemy_camp' ? pickRandom(campCandidatesFallback) : undefined,
    };
  } else {
    const trapCandidates = otherPartiesInArea.filter(
      (op) => getPartyTrap(state, op) !== null
    );
    // Also allow stepping into an enemy camp's trap if campTargetsInArea is supplied
    const campTrapCandidates = (campTargetsInArea ?? [])
      .map((ct) => (ct.defenders.length > 0 ? ct.defenders : ct.allOwners))
      .filter((op) => {
        const alive = op.filter((m) => m.alive);
        if (alive.length === 0) return false;
        const tId = alive[0].teamId;
        if (tId && state.teams[tId]?.trap) return true;
        return alive.some((m) => m.trap !== null);
      });
    const combinedTrapCandidates =
      trapCandidates.length > 0 ? trapCandidates : campTrapCandidates;
    const specialBadRoll = Math.random();
    let kind: RandomEncounterPreRoll['kind'];
    const userPredMult = state.config.predatorMultiplier ?? 1;
    if (state.isBloodMoon) {
      // Blood Moon: every standard bad encounter has equal weight (1),
      // while Dire Wolves are 4x as likely as any single other bad encounter (unless predators are disabled).
      const bloodMoonPool: RandomEncounterPreRoll['kind'][] =
        userPredMult <= 0
          ? ['quicksand', 'tracker_jackers', 'jabber_jays', 'poison_berries']
          : [
              'snake',
              'boar',
              'bear',
              'quicksand',
              'tracker_jackers',
              'jabber_jays',
              'poison_berries',
              'dire_wolf',
              'dire_wolf',
              'dire_wolf',
              'dire_wolf',
            ];
      if (combinedTrapCandidates.length > 0) {
        bloodMoonPool.push('enemy_trap');
      }
      const filteredBloodMoonPool = bloodMoonPool.filter(
        (k) => k !== undefined && !excludedKindSet.has(k)
      );
      kind = pickRandom(
        filteredBloodMoonPool.length > 0 ? filteredBloodMoonPool : bloodMoonPool
      );
    } else {
      const predMult = theme.predatorEncounterWeightMultiplier * userPredMult;
      const snakeCutoff =
        predMult <= 0 || excludedKindSet.has('snake') ? 0 : Math.min(0.28, 0.05 * predMult);
      const boarCutoff = predMult <= 0 ? 0 : Math.min(0.56, snakeCutoff + 0.05 * predMult);
      const bearCutoff = predMult <= 0 ? 0 : Math.min(0.84, boarCutoff + 0.05 * predMult);
      const quicksandCutoff = excludedKindSet.has('quicksand')
        ? bearCutoff
        : Math.min(0.88, bearCutoff + 0.015);
      if (specialBadRoll < snakeCutoff) {
        kind = 'snake';
      } else if (specialBadRoll < boarCutoff) {
        kind = 'boar';
      } else if (specialBadRoll < bearCutoff) {
        kind = 'bear';
      } else if (specialBadRoll < quicksandCutoff) {
        kind = 'quicksand';
      } else {
        const biomeHasUnique = hasUniqueBiomeHazards(state.config.arenaThemeId);
        const rawOptions: NonNullable<RandomEncounterPreRoll['kind']>[] = [
          'tracker_jackers',
          'jabber_jays',
          'poison_berries',
        ];
        if (combinedTrapCandidates.length > 0) rawOptions.push('enemy_trap');
        const options = rawOptions.filter((k) => !excludedKindSet.has(k));
        if (biomeHasUnique && !excludedKindSet.has('biome_unique_hazard')) {
          // Give authentic biome-specific unique hazards priority (100% if all classic trio are disabled, ~55% otherwise)
          if (options.length === 0 || (options.length === 1 && options[0] === 'enemy_trap' ? Math.random() < 0.72 : Math.random() < 0.58)) {
            kind = 'biome_unique_hazard';
          } else {
            kind = pickRandom(options);
          }
        } else if (options.length > 0) {
          kind = pickRandom(options);
        } else {
          const fallbackPool: NonNullable<RandomEncounterPreRoll['kind']>[] = (
            ['tracker_jackers', 'quicksand', 'snake', 'boar', 'bear'] as const
          ).filter((k) => !excludedKindSet.has(k));
          kind = pickRandom(fallbackPool.length > 0 ? fallbackPool : rawOptions);
        }
      }
    }
    if (kind !== undefined && excludedKindSet.has(kind)) {
      const fallbackBadCandidates: NonNullable<RandomEncounterPreRoll['kind']>[] = [
        'tracker_jackers',
        'jabber_jays',
        'poison_berries',
        'quicksand',
      ];
      if (hasUniqueBiomeHazards(state.config.arenaThemeId)) {
        fallbackBadCandidates.push('biome_unique_hazard', 'biome_unique_hazard');
      }
      if (userPredMult > 0) {
        fallbackBadCandidates.push('snake', 'boar', 'bear');
      }
      if (combinedTrapCandidates.length > 0) {
        fallbackBadCandidates.push('enemy_trap');
      }
      const fallbackBad = fallbackBadCandidates.filter((k) => !excludedKindSet.has(k));
      if (fallbackBad.length > 0) {
        kind = pickRandom(fallbackBad);
      }
    }
    return {
      occurred: true,
      isGood: false,
      kind,
      targetEnemyParty:
        kind === 'enemy_trap' ? pickRandom(combinedTrapCandidates) : undefined,
    };
  }
}

function triggerTrapOnParty(
  state: EngineState,
  victims: TributeState[],
  owners: TributeState[],
  trap: TrapType,
  logs: LogEntry[],
  phaseLabel: string,
  skipCombat = false,
  campCombatOpts?: { campDefenseSide?: 'A' | 'B'; campTeamId?: string | null },
  approachLabel?: string,
  skipCombatOnAvoid = false
): boolean {
  const livingVictims = victims.filter((v) => v.alive);
  if (livingVictims.length === 0) return false;

  for (const v of livingVictims) {
    recordHazardEncounter(v);
  }

  const approachPrefix = approachLabel ? `${approachLabel}, ` : '';

  // Airborne Dragon-Riders flying on healthy (non-Grounded) dragons soar cleanly above ground-level traps!
  if (livingVictims.length > 0 && livingVictims.every((v) => isAirborneOnDragon(v))) {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: `${approachPrefix}${formatTributeNames(livingVictims)} ${pv(livingVictims, 'soars', 'soar')} on dragonback straight over ${owners[0]?.name ? `${owners[0].name}’s` : 'a'} ground-level ${trap} trap untouched!`,
      involvedIds: livingVictims.map((v) => v.id),
    });
    if (!skipCombat && !skipCombatOnAvoid) {
      resolveTeamVsTeamCombat(
        state,
        livingVictims,
        owners,
        logs,
        phaseLabel,
        campCombatOpts
      );
    }
    return true;
  }

  // Each victim rolls perception (Survivor's Instinct & Arena Stalker spot traps more reliably)
  const trapOwnerPreview = getPartyTrapOwner(state, owners);
  const ownerStalkerPenalty = hasEvolvingTrait(trapOwnerPreview, 'arena_stalker') ? 0.12 : 0;
  const noticed = livingVictims.some((v) => {
    const traitBonus =
      (hasEvolvingTrait(v, 'survivors_instinct') ? 0.22 : 0) +
      (hasEvolvingTrait(v, 'arena_stalker') ? 0.15 : 0) -
      ownerStalkerPenalty;
    const prob = Math.max(0.05, Math.min(0.96, getPerceptionProbability(v.int) + traitBonus));
    return rollChance(prob);
  });
  let clumsySpottedVictim: TributeState | null = null;
  if (noticed) {
    // Even if the trap is spotted, raiders with INT <= 0 (without Survivor's Instinct) have a 5% chance to step into it anyway
    clumsySpottedVictim =
      livingVictims.find(
        (v) => v.int <= 0 && !hasEvolvingTrait(v, 'survivors_instinct') && rollChance(0.05)
      ) ?? null;
    if (!clumsySpottedVictim) {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `${approachPrefix}${formatTributeNames(livingVictims)} ${pv(livingVictims, 'spots', 'spot')} a hidden ${trap} trap just in time and ${pv(livingVictims, 'steers', 'steer')} clear of it.`,
        involvedIds: livingVictims.map((v) => v.id),
      });
      for (const v of livingVictims) {
        recordCleanEscape(state, v, logs);
      }
      if (!skipCombat && !skipCombatOnAvoid) {
        resolveTeamVsTeamCombat(
          state,
          livingVictims,
          owners,
          logs,
          phaseLabel,
          campCombatOpts
        );
      }
      return true;
    }
  }

  const unlucky = clumsySpottedVictim ?? pickRandom(livingVictims);
  const trapOwner = getPartyTrapOwner(state, owners);
  trapOwner.stats.tributesTrapped = (trapOwner.stats.tributesTrapped ?? 0) + 1;
  clearPartyTrap(state, owners);

  if (trap === 'mines') {
    const trapOwnerScore = getCombatScore(trapOwner);
    const unluckyScore = getCombatScore(unlucky);
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: clumsySpottedVictim
        ? `${approachPrefix}even after the hidden mines are spotted, ${unlucky.name} carelessly steps onto a mine planted by ${trapOwner.name} and blows up!`
        : `${approachPrefix}${unlucky.name} steps onto a buried mine planted by ${trapOwner.name} and is blown to pieces!`,
      involvedIds: [unlucky.id, trapOwner.id],
    });
    destroyHalfItemsFromMineBlast(unlucky);
    killTribute(
      state,
      unlucky,
      `killed by a proximity mine planted by ${trapOwner.name}`,
      phaseLabel,
      logs,
      trapOwner.id
    );
    if (!unlucky.alive && trapOwner.alive) {
      recordStealthOrTrapKill(state, trapOwner, unlucky, trapOwnerScore, unluckyScore, logs);
    }
    const remaining = livingVictims.filter((v) => v.alive);
    if (!skipCombat && remaining.length > 0 && owners.some((o) => o.alive)) {
      resolveTeamVsTeamCombat(state, remaining, owners, logs, phaseLabel, campCombatOpts);
    }
    if (owners.some((o) => o.alive) && !livingVictims.some((v) => v.alive)) {
      lootDefeatedLosers(
        state,
        owners.filter((o) => o.alive),
        [unlucky],
        logs,
        phaseLabel
      );
    }
  } else {
    // Rope snare or net trap
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: clumsySpottedVictim
        ? `${approachPrefix}even after the ${trap} trap is spotted, ${unlucky.name} clumsily stumbles right into it anyway, alerting ${formatTributeNames(owners)}!`
        : `${approachPrefix}${unlucky.name} triggers a hidden ${trap} trap and is caught helplessly, alerting ${formatTributeNames(owners)}!`,
      involvedIds: [unlucky.id, ...owners.map((o) => o.id)],
    });

    const freeVictims = livingVictims.filter((v) => v.id !== unlucky.id && v.alive);
    if (freeVictims.length > 0) {
      resolveTeamVsTeamCombat(state, freeVictims, owners, logs, phaseLabel, campCombatOpts);
    }

    // Check who controls the field after combat
    const anyFreeVictimAlive = freeVictims.some((v) => v.alive);
    const anyOwnerAlive = owners.some((o) => o.alive);

    if (anyFreeVictimAlive && !anyOwnerAlive) {
      const aliveFree = freeVictims.filter((v) => v.alive);
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `${formatTributeNames(aliveFree)} ${pv(aliveFree, 'cuts', 'cut')} ${unlucky.name} free from the ${trap} trap.`,
        involvedIds: [unlucky.id],
      });
    } else if (anyOwnerAlive) {
      const aliveOwners = owners.filter((o) => o.alive);
      const avengingOwner =
        aliveOwners.find((o) => unlucky.killedLoverOfIds.includes(o.id)) ?? null;
      const teamWidowOwner =
        avengingOwner ?? findTeamWidowAgainst(state, aliveOwners, [unlucky]);
      const haterOwner =
        avengingOwner === null ? pickPriorityHater(aliveOwners, unlucky) : null;
      const teamHaterOwner = haterOwner
        ? {
            hater: haterOwner,
            hated: unlucky,
            reasonSuffix: formatHateReasonSuffix(haterOwner, unlucky.id),
          }
        : findTeamHaterAgainst(state, aliveOwners, unlucky);
      const lifeDebtOwner =
        teamWidowOwner === null && teamHaterOwner === null
          ? aliveOwners.find((o) => o.sparedByIds.includes(unlucky.id)) ?? null
          : null;
      const decider =
        avengingOwner ??
        haterOwner ??
        lifeDebtOwner ??
        getPartyLeader(state, aliveOwners);
      const livingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
      const isLifeDebtRepayment = livingCount > 2 && lifeDebtOwner !== null;
      const ownerFullSize =
        decider.teamId && state.teams[decider.teamId]
          ? getTeamMembers(state, decider.teamId).length
          : aliveOwners.length;
      const ownerHateSpare = getTeamHateSpareMultiplier(state, aliveOwners, [unlucky]);
      const spProb =
        livingCount <= 2
          ? 0
          : isLifeDebtRepayment
          ? 1
          : getSpareProbability(
              getEffectiveMorality(decider),
              unlucky.cha,
              ownerFullSize,
              isSuperEvil(decider)
            ) * ownerHateSpare.multiplier;
      if (rollChance(spProb)) {
        recordLifeDebt(unlucky, decider);
        recordGoodDeed(decider, unlucky, state, 'sparing their life');
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: isLifeDebtRepayment
            ? `Remembering when ${unlucky.name} once spared ${getPronouns(decider).poss} life, ${decider.name} repays the life debt, cuts ${unlucky.name} free from the ${trap} trap, and spares ${getPronouns(unlucky).obj}.`
            : `${decider.name} cuts the trapped ${unlucky.name} down and spares ${getPronouns(unlucky).obj}.`,
          involvedIds: [decider.id, unlucky.id],
        });
      } else {
        recordBadDeed(decider, unlucky, `Executed trapped ${unlucky.name}`);
        const blow = generateKillBlowMessage(
          decider,
          unlucky,
          WEAPONS[decider.weaponId] || WEAPONS.fists,
          { finalEventType: state.finalEventType, arenaThemeId: state.config.arenaThemeId }
        );
        maybeRecordGruesomeKillBadDeed(decider, unlucky, blow);
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `${decider.name} approaches the immobilized ${unlucky.name}. ${blow.message}`,
          involvedIds: [decider.id, unlucky.id],
        });
        killTribute(state, unlucky, blow.causeOfDeath, phaseLabel, logs, decider.id);
        lootDefeatedLosers(state, aliveOwners, [unlucky], logs, phaseLabel);
      }
    }
  }
  return false;
}

export function resolveChaseWithOptionalTrapLure(
  state: EngineState,
  runners: TributeState[],
  fighters: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  chaseOpts?: {
    campDefendersSide?: 'runners' | 'fighters';
    campTeamId?: string | null;
    initialCounts?: { runners: number; fighters: number };
  }
): void {
  const livingRunners = runners.filter((r) => r.alive);
  const livingFighters = fighters.filter((f) => f.alive);
  if (livingRunners.length === 0 || livingFighters.length === 0) return;

  beginDeferredRespects(state);
  const chaseExcludedRespectIds = new Set<string>();
  try {

  // Luring pursuers into a trap if runners possess one
  const runnerTrap =
    state.config.trapsAndAmbushes === 'off' ? null : getPartyTrap(state, livingRunners);
  if (runnerTrap) {
    const rNames = formatTributeNames(livingRunners);
    const fNames = formatTributeNames(livingFighters);
    const trapPerceptMult = state.config.trapsAndAmbushes === 'high' ? 0.55 : 1;
    const anyChaserNoticed = livingFighters.some((c) =>
      rollChance(getPerceptionProbability(c.int) * trapPerceptMult)
    );

    if (anyChaserNoticed) {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `${rNames} ${pv(livingRunners, 'tries', 'try')} to lure ${fNames} into a hidden ${runnerTrap} trap while fleeing, but ${fNames} ${pv(livingFighters, 'spots', 'spot')} the trap in time and ${pv(livingFighters, 'avoids', 'avoid')} it!`,
        involvedIds: [...livingRunners.map((r) => r.id), ...livingFighters.map((f) => f.id)],
      });
    } else {
      const trapOwner = getPartyTrapOwner(state, livingRunners);
      clearPartyTrap(state, livingRunners);
      const victim = pickRandom(livingFighters);
      recordHazardEncounter(victim);

      if (runnerTrap === 'mines') {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `Fleeing deliberately past ${livingRunners.length === 1 ? getPronouns(livingRunners[0]).poss : 'their'} hidden proximity mines, ${rNames} ${pv(livingRunners, 'lures', 'lure')} ${fNames} straight into the trap—${victim.name} steps on ${trapOwner.name}'s mine and is blown apart!`,
          involvedIds: [victim.id, trapOwner.id, ...livingRunners.map((r) => r.id)],
        });
        destroyHalfItemsFromMineBlast(victim);
        killTribute(
          state,
          victim,
          `lured onto a proximity mine planted by ${trapOwner.name}`,
          phaseLabel,
          logs,
          trapOwner.id
        );
        const remainingChasers = livingFighters.filter((f) => f.alive);
        if (remainingChasers.length > 0) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `Seizing the chaos, ${rNames} ${pv(livingRunners, 'turns', 'turn')} to fight the remaining pursuers (${formatTributeNames(remainingChasers)})!`,
            involvedIds: [
              ...livingRunners.map((r) => r.id),
              ...remainingChasers.map((f) => f.id),
            ],
          });
          resolveTeamVsTeamCombat(state, livingRunners, remainingChasers, logs, phaseLabel);
          const aliveRunners = livingRunners.filter((r) => r.alive);
          if (aliveRunners.length > 0 && !remainingChasers.some((f) => f.alive)) {
            lootDefeatedLosers(state, aliveRunners, [victim], logs, phaseLabel);
          }
        } else {
          lootDefeatedLosers(
            state,
            livingRunners.filter((r) => r.alive),
            [victim],
            logs,
            phaseLabel
          );
        }
        return;
      } else {
        // Net or rope snare immobilizes ONE chaser, then combat begins immediately with remaining chasers
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `${rNames} ${pv(livingRunners, 'lures', 'lure')} the chasing ${fNames} straight into a hidden ${runnerTrap} trap—${victim.name} is snared and immobilized on the spot!`,
          involvedIds: [victim.id, ...livingRunners.map((r) => r.id)],
        });
        const remainingChasers = livingFighters.filter(
          (f) => f.alive && f.id !== victim.id
        );
        if (remainingChasers.length > 0) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `With ${victim.name} trapped, ${rNames} ${pv(livingRunners, 'whirls', 'whirl')} around to battle ${formatTributeNames(remainingChasers)}!`,
            involvedIds: [
              ...livingRunners.map((r) => r.id),
              ...remainingChasers.map((f) => f.id),
            ],
          });
          resolveTeamVsTeamCombat(state, livingRunners, remainingChasers, logs, phaseLabel);
        }

        const aliveRunners = livingRunners.filter((r) => r.alive);
        const aliveRemainingChasers = remainingChasers.filter((f) => f.alive);

        if (aliveRemainingChasers.length > 0 && aliveRunners.length === 0) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${formatTributeNames(aliveRemainingChasers)} ${pv(aliveRemainingChasers, 'cuts', 'cut')} ${victim.name} free from the ${runnerTrap} trap.`,
            involvedIds: [victim.id, ...aliveRemainingChasers.map((c) => c.id)],
          });
        } else if (aliveRunners.length > 0 && victim.alive) {
          const avengingRunner =
            aliveRunners.find((r) => victim.killedLoverOfIds.includes(r.id)) ?? null;
          const teamWidowRunner =
            avengingRunner ?? findTeamWidowAgainst(state, aliveRunners, [victim]);
          const haterRunner =
            avengingRunner === null ? pickPriorityHater(aliveRunners, victim) : null;
          const teamHaterRunner = haterRunner
            ? {
                hater: haterRunner,
                hated: victim,
                reasonSuffix: formatHateReasonSuffix(haterRunner, victim.id),
              }
            : findTeamHaterAgainst(state, aliveRunners, victim);
          const lifeDebtRunner =
            teamWidowRunner === null && teamHaterRunner === null
              ? aliveRunners.find((r) => r.sparedByIds.includes(victim.id)) ?? null
              : null;
          const decider =
            avengingRunner ??
            haterRunner ??
            lifeDebtRunner ??
            getPartyLeader(state, aliveRunners);
          const livingCount = state.tributeOrder.filter(
            (id) => state.tributes[id]?.alive
          ).length;
          const isLifeDebtRepayment = livingCount > 2 && lifeDebtRunner !== null;
          const runnerHateSpare = getTeamHateSpareMultiplier(state, aliveRunners, [victim]);
          const spProb =
            livingCount <= 2
              ? 0
              : isLifeDebtRepayment
              ? 1
              : getSpareProbability(
                  getEffectiveMorality(decider),
                  victim.cha,
                  aliveRunners.length,
                  isSuperEvil(decider)
                ) * runnerHateSpare.multiplier;
          if (rollChance(spProb)) {
            recordLifeDebt(victim, decider);
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: isLifeDebtRepayment
                ? `Remembering when ${victim.name} once spared ${getPronouns(decider).poss} life, ${decider.name} repays the life debt and releases the trapped ${victim.name}.`
                : `${decider.name} cuts the trapped ${victim.name} loose and spares ${getPronouns(victim).obj}.`,
              involvedIds: [decider.id, victim.id],
            });
          } else {
            const blow = generateKillBlowMessage(
              decider,
              victim,
              WEAPONS[decider.weaponId] || WEAPONS.fists
            );
            maybeRecordGruesomeKillBadDeed(decider, victim, blow);
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `${decider.name} turns back to the immobilized ${victim.name}. ${blow.message}`,
              involvedIds: [decider.id, victim.id],
            });
            killTribute(state, victim, blow.causeOfDeath, phaseLabel, logs, decider.id);
            lootDefeatedLosers(state, aliveRunners, [victim], logs, phaseLabel);
          }
        }
        return;
      }
    }
  }

  const relocateIfFleeingCornucopia = (group: TributeState[]): LocationId | null => {
    if (isOriginalCapitolArena(state) || state.config.arenaThemeId === 'labyrinth_maze') return null;
    const aliveGroup = group.filter((m) => m.alive);
    if (state.finalEventOccurred || aliveGroup.length === 0) return null;
    if (aliveGroup[0].location !== 'cornucopia') return null;
    const dest = pickRandom<LocationId>(['forest', 'field', 'lake']);
    for (const m of aliveGroup) {
      setTributeLocation(m, dest);
    }
    const teamId = aliveGroup[0].teamId;
    if (teamId && state.teams[teamId]) {
      const teamAlive = getTeamMembers(state, teamId);
      if (teamAlive.every((m) => m.location !== 'cornucopia')) {
        state.teams[teamId].location = dest;
      }
    }
    return dest;
  };

  // Overhauled DEX chase resolution:
  // Each chaser randomly picks a runner to chase (unchased runners escape guaranteed!).
  const chasersByRunner = new Map<string, TributeState[]>();
  for (const r of livingRunners) chasersByRunner.set(r.id, []);
  for (const f of livingFighters) {
    const targetRunner = pickRandom(livingRunners);
    chasersByRunner.get(targetRunner.id)!.push(f);
  }

  const escaped: TributeState[] = [];
  const caughtEntries: { runner: TributeState; chasers: TributeState[] }[] = [];
  const forcedStandByHazard: { runner: TributeState; chasers: TributeState[] }[] = [];
  const deadFromFleeHazard: TributeState[] = [];

  for (const r of livingRunners) {
    if (!r.alive) continue;
    const assignedChasers = chasersByRunner.get(r.id) ?? [];

    // 1% Cliff / Ravine / Dome Barrier hazard while fleeing (never from the Cornucopia)
    if (r.location !== 'cornucopia' && rollChance(0.01)) {
      recordHazardEncounter(r);
      const canHitDome = true;
      const hazardOptions: { label: string; deathCause: string; verb: string }[] = [
        {
          label: 'a sheer cliff edge',
          deathCause: 'fell off a cliff while fleeing',
          verb: 'plunges straight over the cliff edge to',
        },
        {
          label: 'a steep, rocky ravine',
          deathCause: 'plunged into a ravine while fleeing',
          verb: 'tumbles headlong into the ravine to',
        },
      ];
      if (canHitDome) {
        hazardOptions.push({
          label: 'the electrified arena dome barrier',
          deathCause: 'ran into the arena dome barrier while fleeing',
          verb: 'slams straight into the lethal dome barrier, meeting',
        });
      }
      const haz = pickRandom(hazardOptions);
      const rp = getPronouns(r);
      if (rollChance(getAnimalOrPerceptionCheckProbability(r.int))) {
        const engagers =
          assignedChasers.length > 0 ? assignedChasers : [pickRandom(livingFighters)];
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `While fleeing, ${r.name} rushes straight toward ${haz.label}, skids to a halt just in time, and is forced to turn and fight ${formatTributeNames(engagers)}!`,
          involvedIds: [r.id, ...engagers.map((c) => c.id)],
        });
        forcedStandByHazard.push({ runner: r, chasers: engagers });
        continue;
      } else {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `Running blindly in panic, ${r.name} fails to notice ${haz.label} and ${haz.verb} ${rp.poss} death!`,
          involvedIds: [r.id],
        });
        if (haz.deathCause.includes('dome')) {
          state.achievementFlags.naturalSelection = true;
        }
        killTribute(state, r, haz.deathCause, phaseLabel, logs);
        deadFromFleeHazard.push(r);
        continue;
      }
    }

    if (assignedChasers.length === 0) {
      escaped.push(r);
      continue;
    }
    let gotAway = true;
    const isOutnumberedOrWounded =
      livingFighters.length > livingRunners.length || r.criticalInjuries.length >= 1;
    const survivorEscapeBoost = hasEvolvingTrait(r, 'survivors_instinct')
      ? isOutnumberedOrWounded
        ? 0.22
        : 0.12
      : 0;
    for (const f of assignedChasers) {
      const escProb = Math.min(0.96, getChaseEscapeProbability(r.dex, f.dex) + survivorEscapeBoost);
      if (!rollChance(escProb)) {
        gotAway = false;
        break;
      }
    }
    if (gotAway) escaped.push(r);
    else caughtEntries.push({ runner: r, chasers: assignedChasers });
  }

  for (const r of escaped) {
    recordCombatFlee(r);
    recordCleanEscape(state, r, logs);
  }

  if (caughtEntries.length === 0 && forcedStandByHazard.length === 0) {
    if (escaped.length > 0) {
      const rNames = formatTributeNames(escaped);
      const fNames = formatTributeNames(livingFighters);
      const dest = relocateIfFleeingCornucopia(escaped);
      const destSuffix = dest ? ` into ${locText(state, dest)}` : '';
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: pickRandom([
          `${rNames} ${pv(escaped, 'outruns', 'outrun')} ${fNames} and ${pv(escaped, 'escapes', 'escape')} unscathed${destSuffix}.`,
          `Chased by ${fNames}, ${rNames} ${pv(escaped, 'sprints', 'sprint')} clear and ${pv(escaped, 'vanishes', 'vanish')} into cover${destSuffix}.`,
          `${rNames} ${pv(escaped, 'breaks', 'break')} into a dead sprint${destSuffix}, leaving ${fNames} behind in the dust.`,
          `${fNames} ${pv(livingFighters, 'gives', 'give')} chase, but ${rNames} ${pv(escaped, 'proves', 'prove')} too fast to catch${destSuffix}.`,
        ]),
        involvedIds: [...escaped.map((r) => r.id), ...livingFighters.map((f) => f.id)],
      });
    }
    if (deadFromFleeHazard.length > 0 && livingFighters.some((f) => f.alive)) {
      lootDefeatedLosers(
        state,
        livingFighters.filter((f) => f.alive),
        deadFromFleeHazard,
        logs,
        phaseLabel
      );
    }
    if (chaseOpts?.campDefendersSide === 'runners') {
      lootFullTeamCampSupplies(
        state,
        livingFighters,
        chaseOpts.campTeamId ?? livingRunners[0]?.teamId,
        livingRunners,
        logs,
        phaseLabel
      );
    }
    if (
      chaseOpts?.initialCounts &&
      chaseOpts.initialCounts.fighters < chaseOpts.initialCounts.runners
    ) {
      awardOutnumberedWinSpotlight(
        state,
        livingFighters,
        chaseOpts.initialCounts.fighters,
        chaseOpts.initialCounts.runners,
        logs,
        'drives them off',
        'drive them off'
      );
    }
    return;
  }

  const oldTeamId = livingRunners[0].teamId;
  const allCaughtOrForced = [
    ...caughtEntries.map((e) => e.runner),
    ...forcedStandByHazard.map((e) => e.runner),
  ];
  const caughtRunners = allCaughtOrForced;
  const fNames = formatTributeNames(livingFighters);
  const cNames = formatTributeNames(caughtRunners);

  // Each caught runner rolls backstab vs stand & fight (or climb tree in Forest if DEX >= 3)
  const backstabEntries: { runner: TributeState; chasers: TributeState[] }[] = [];
  const standFightSkirmishes: { runners: TributeState[]; chasers: TributeState[] }[] = [];
  const treeClimbEntries: { runner: TributeState; chasers: TributeState[] }[] = [];

  for (const forced of forcedStandByHazard) {
    standFightSkirmishes.push({
      runners: [forced.runner],
      chasers: [...forced.chasers],
    });
  }

  const isClimbRichBiome =
    state.config.arenaThemeId === 'jungle' || state.config.arenaThemeId === 'ruins';
  const disableTreeClimbs =
    isOriginalCapitolArena(state) || state.config.treeStandoffsAndRaidsEnabled === false;
  for (const entry of caughtEntries) {
    if (!disableTreeClimbs && entry.runner.dex >= 2) {
      const r = Math.random();
      if (r < 0.26) {
        standFightSkirmishes.push({
          runners: [entry.runner],
          chasers: [...entry.chasers],
        });
      } else if (r < 0.52) {
        backstabEntries.push(entry);
      } else {
        treeClimbEntries.push(entry);
      }
    } else if (!disableTreeClimbs && isClimbRichBiome && entry.runner.dex === 1 && rollChance(0.22)) {
      treeClimbEntries.push(entry);
    } else if (rollChance(0.5)) {
      standFightSkirmishes.push({
        runners: [entry.runner],
        chasers: [...entry.chasers],
      });
    } else {
      backstabEntries.push(entry);
    }
  }

  // Resolve tree-climbing attempts before ally return-to-help checks,
  // buffering their logs so they always appear AFTER the catch-up message!
  const treeClimbLogs: LogEntry[] = [];
  const treeEscaped: TributeState[] = [];
  const treeFallBrokenSpares: PendingSpareDecision[] = [];
  const treeFallDeaths: TributeState[] = [...deadFromFleeHazard];
  for (const tEntry of treeClimbEntries) {
    const runner = tEntry.runner;
    const chasers = tEntry.chasers.filter((c) => c.alive);
    if (!runner.alive || chasers.length === 0) continue;
    const rp = getPronouns(runner);
    const chNames = formatTributeNames(chasers);

    // 6 outcomes:
    // 0: out of all weapon range ('all')
    // 1: out of thrown & melee range ('thrown')
    // 2: out of melee range only ('melee')
    // 3: climb high & fall to death
    // 4: climb partway, fall, broken bone -> spare or kill
    // 5: fail to climb & hit in back
    const roll = Math.random();
    let outcome: number;
    if (runner.dex >= 4) {
      if (roll < 4 / 12) outcome = 0;
      else if (roll < 7 / 12) outcome = 1;
      else if (roll < 9 / 12) outcome = 2;
      else if (roll < 10 / 12) outcome = 3;
      else if (roll < 11 / 12) outcome = 4;
      else outcome = 5;
    } else if (runner.dex === 3) {
      // dex === 3: 1/6 each
      outcome = Math.min(5, Math.floor(roll * 6));
    } else {
      // dex === 2: cannot reach 'all' (0) or fall to death (3);
      // 'thrown' (1) and 'melee' (2) are each half of dex 3's 1/6 (= 1/12 each);
      // remaining 10/12 splits equally between broken-bone fall (4) and failed climb (5) (5/12 each).
      if (roll < 1 / 12) outcome = 1;
      else if (roll < 2 / 12) outcome = 2;
      else if (roll < 7 / 12) outcome = 4;
      else outcome = 5;
    }

    const climbTheme = getArenaTheme(state.config.arenaThemeId);
    const isClassicClimb = climbTheme.id === 'classic';
    const climbFeature = climbTheme.terrain.climbFeatureNoun;
    const climbVerb = climbTheme.terrain.climbActionVerb;

    const climbPhrase =
      climbVerb.split(/\s+/).length >= 4
        ? climbVerb
        : `${climbVerb} a ${climbFeature}`;

    if (outcome === 3) {
      recordHazardEncounter(runner);
      treeClimbLogs.push({
        id: nextId('log'),
        category: 'hazard',
        text: isClassicClimb
          ? `Trying to escape ${chNames}, ${runner.name} scrambles high into a nearby tree, loses ${rp.poss} grip on a slick branch, and plummets to ${rp.poss} death!`
          : `Trying to escape ${chNames}, ${runner.name} ${climbPhrase}, loses ${rp.poss} grip, and plummets to ${rp.poss} death!`,
        involvedIds: [runner.id, ...chasers.map((c) => c.id)],
      });
      killTribute(
        state,
        runner,
        isClassicClimb
          ? 'fell to death climbing a tree during a chase'
          : `fell to death climbing a ${climbFeature} during a chase`,
        phaseLabel,
        treeClimbLogs
      );
      treeFallDeaths.push(runner);
    } else if (outcome === 4) {
      recordHazardEncounter(runner);
      const bp = chooseWoundBodyPart(runner);
      treeClimbLogs.push({
        id: nextId('log'),
        category: 'hazard',
        text: isClassicClimb
          ? `Trying to escape ${chNames}, ${runner.name} climbs partway up a tree, slips, and crashes to the ground with a fractured ${bp}!`
          : `Trying to escape ${chNames}, ${runner.name} climbs partway up a ${climbFeature}, slips, and crashes to the ground with a fractured ${bp}!`,
        involvedIds: [runner.id, ...chasers.map((c) => c.id)],
      });
      applyCriticalInjury(
        state,
        runner,
        {
          id: nextId('inj'),
          kind: 'wound',
          bodyPart: bp,
          woundType: 'fractured bone',
          isBlunt: true,
          isBandaged: false,
          halfDaysUnbandaged: 0,
          daysRemaining: getWoundDuration(runner.initialStr),
        },
        treeClimbLogs,
        phaseLabel
      );
      if (runner.alive) {
        const chosenFinisher = pickPriorityHater(chasers, runner) ?? pickRandom(chasers);
        treeFallBrokenSpares.push({
          loser: runner,
          winner: chosenFinisher,
          weaponId: chosenFinisher.weaponId,
          winnerTeamIdAtFight: chasers[0].teamId,
          winnerPartyMemberIdsAtFight: chasers.map((c) => c.id),
        });
      } else {
        treeFallDeaths.push(runner);
      }
    } else if (outcome === 5) {
      treeClimbLogs.push({
        id: nextId('log'),
        category: 'combat',
        text: isClassicClimb
          ? `${runner.name} tries to scramble up a tree to escape ${chNames}, but loses footing at the trunk and is left wide open!`
          : `${runner.name} tries to scale a ${climbFeature} to escape ${chNames}, but loses footing and is left wide open!`,
        involvedIds: [runner.id, ...chasers.map((c) => c.id)],
      });
      backstabEntries.push(tEntry);
    } else {
      // Climbed to elevated vantage (0='all', 1='thrown', 2='melee')
      const height: 'all' | 'thrown' | 'melee' =
        outcome === 0 ? 'all' : outcome === 1 ? 'thrown' : 'melee';
      const heightMult = height === 'all' ? 2.0 : height === 'thrown' ? 1.0 : 0.5;
      const heightDesc = isClassicClimb
        ? height === 'all'
          ? 'high into the canopy beyond the reach of any weapon'
          : height === 'thrown'
          ? 'high up out of melee and thrown weapon range'
          : 'up into the lower branches out of melee range'
        : height === 'all'
        ? `high atop a ${climbFeature} beyond the reach of any weapon`
        : height === 'thrown'
        ? `high onto a ${climbFeature} out of melee and thrown weapon range`
        : `onto a lower perch of a ${climbFeature} out of melee range`;

      let unspotted = true;
      for (const ch of chasers) {
        if (!rollChance(getEffectiveStealthProbability(runner, ch, heightMult))) {
          unspotted = false;
          break;
        }
      }

      if (unspotted) {
        treeClimbLogs.push({
          id: nextId('log'),
          category: 'movement',
          text: isClassicClimb
            ? `${runner.name} scrambles ${heightDesc} and stays hidden in the foliage as ${chNames} ${pv(chasers, 'rushes', 'rush')} past below!`
            : `${runner.name} scrambles ${heightDesc} and stays out of sight as ${chNames} ${pv(chasers, 'rushes', 'rush')} past below!`,
          involvedIds: [runner.id, ...chasers.map((c) => c.id)],
        });
        recordCombatFlee(runner);
        treeEscaped.push(runner);
      } else {
        const shooters = chasers.filter((c) => {
          const cw = WEAPONS[c.weaponId] || WEAPONS.fists;
          const cp = resolveActivePowerProfile(c, cw, state.config.arenaThemeId);
          return cp ? cp.isRanged : canWeaponReachTreeHeight(c.weaponId, height);
        });
        if (shooters.length > 0) {
          const shooter = pickPriorityHater(shooters, runner) ?? pickRandom(shooters);
          const wep = WEAPONS[shooter.weaponId] || WEAPONS.fists;
          const powerProfile = resolveActivePowerProfile(shooter, wep, state.config.arenaThemeId);
          const sp = getPronouns(shooter);
          const weaponLabel = powerProfile ? powerProfile.attackNoun : wep.name.toLowerCase();
          const causeWeapon = powerProfile
            ? `${sp.poss} ${powerProfile.attackNoun}`
            : formatWeaponWithArticle(wep.id);
          treeClimbLogs.push({
            id: nextId('log'),
            category: 'combat',
            text: `${runner.name} climbs ${heightDesc}, but ${chNames} ${pv(chasers, 'spots', 'spot')} ${rp.obj}! ${shooter.name} takes aim with ${sp.poss} ${weaponLabel}, striking ${runner.name} and sending ${rp.obj} crashing down to ${rp.poss} death!`,
            involvedIds: [runner.id, shooter.id],
          });
          killTribute(
            state,
            runner,
            isClassicClimb
              ? `struck down from a tree by ${shooter.name} with ${causeWeapon}`
              : `struck down from a ${climbFeature} by ${shooter.name} with ${causeWeapon}`,
            phaseLabel,
            treeClimbLogs,
            shooter.id
          );
          treeFallDeaths.push(runner);
        } else if (standFightSkirmishes.length > 0) {
          treeClimbLogs.push({
            id: nextId('log'),
            category: 'movement',
            text: `${runner.name} climbs ${heightDesc}; ${chNames} ${pv(chasers, 'spots', 'spot')} ${rp.obj} but cannot reach ${rp.obj} and breaks off to deal with the fight below.`,
            involvedIds: [runner.id, ...chasers.map((c) => c.id)],
          });
          recordCombatFlee(runner);
          treeEscaped.push(runner);
        } else {
          // No allies stood to fight & chasers can't reach: defer standoff resolution until after location encounters/combat finish
          const standoffId = nextId('tree');
          const standoff: TreeStandoffState = {
            id: standoffId,
            climberId: runner.id,
            watcherIds: chasers.map((c) => c.id),
            watcherTeamId: chasers[0].teamId,
            height,
            startedPhase: state.isNightPhase ? 'night' : 'day',
            startedDayNumber: state.dayNumber,
            location: runner.location,
            status: 'pending_regroup',
          };
          if (!state.treeStandoffs) state.treeStandoffs = [];
          state.treeStandoffs.push(standoff);
          runner.inTreeStandoffId = standoffId;
          treeClimbLogs.push({
            id: nextId('log'),
            category: 'movement',
            text: `${runner.name} scrambles ${heightDesc}; ${chNames} ${pv(chasers, 'spots', 'spot')} ${rp.obj} ${getArenaTheme(state.config.arenaThemeId).terrain.perchSpotPhrase}, out of reach of their weapons!`,
            involvedIds: [runner.id, ...chasers.map((c) => c.id)],
          });
        }
      }
    }
  }

  // If any caught runner turns to stand and fight, escaped allies roll courage to return:
  // cowardly 0%, brave 100%, neutral based on morality (good 75%, neutral 50%, evil 25%)
  const returningAllies: TributeState[] = [];
  const stayEscaped: TributeState[] = [];
  const initialStandingAllies = standFightSkirmishes.flatMap((s) => s.runners);
  if (standFightSkirmishes.length > 0 && escaped.length > 0) {
    for (const e of escaped) {
      if (rollChance(getChaseAllyReturnChance(e))) {
        returningAllies.push(e);
      } else {
        stayEscaped.push(e);
      }
    }

    // Turning back to help an ally fight is a good deed (increases romance odds & decreases breakup odds)
    for (const ret of returningAllies) {
      for (const standingAlly of initialStandingAllies) {
        if (ret.id !== standingAlly.id) {
          recordGoodDeed(ret, standingAlly, state, 'turning back to help them fight');
        }
      }
    }

    // Running away and not returning to help an ally fight or stranded in a tree standoff is a bad deed
    const treeStrandedAllies = livingRunners.filter(
      (r) => r.alive && Boolean(r.inTreeStandoffId)
    );
    const alliesLeftBehind = [
      ...initialStandingAllies,
      ...returningAllies,
      ...treeStrandedAllies,
    ];
    for (const esc of stayEscaped) {
      const others = alliesLeftBehind.filter((a) => a.id !== esc.id);
      if (others.length > 0) {
        recordBadDeed(
          esc,
          others,
          `Abandoned ${others.length === 1 ? 'ally' : 'allies'} (${formatTributeNames(others)}) during a chase`
        );
      }
    }
  } else {
    stayEscaped.push(...escaped);
    const treeStrandedAllies = livingRunners.filter(
      (r) => r.alive && Boolean(r.inTreeStandoffId)
    );
    if (treeStrandedAllies.length > 0) {
      for (const esc of stayEscaped) {
        const others = treeStrandedAllies.filter((a) => a.id !== esc.id);
        if (others.length > 0) {
          recordBadDeed(
            esc,
            others,
            `Left ${others.length === 1 ? 'ally' : 'allies'} (${formatTributeNames(others)}) stranded in a tree`
          );
        }
      }
    }
  }

  // Record romantic partner abandonment grudges for standing or tree-stranded partners left behind
  const allTreeStrandedNow = livingRunners.filter(
    (r) => r.alive && Boolean(r.inTreeStandoffId)
  );
  const abandonedByPartnerIds = applyAbandonedPartnerGrudges(
    [...initialStandingAllies, ...returningAllies, ...allTreeStrandedNow],
    stayEscaped
  );
  if (allTreeStrandedNow.length > 0 && stayEscaped.length > 0 && state.treeStandoffs) {
    for (const stranded of allTreeStrandedNow) {
      const st = state.treeStandoffs.find((s) => s.id === stranded.inTreeStandoffId);
      if (st) {
        const abandoningThisClimber = stayEscaped
          .filter((esc) => esc.alive && isInRomanceWith(stranded, esc))
          .map((esc) => esc.id);
        if (abandoningThisClimber.length > 0) {
          st.abandonedByPartnerIds = Array.from(
            new Set([...(st.abandonedByPartnerIds ?? []), ...abandoningThisClimber])
          );
        }
      }
    }
  }

  // Relocate stayEscaped if fleeing Cornucopia
  for (const esc of stayEscaped) {
    chaseExcludedRespectIds.add(esc.id);
  }
  markFledFromEncounterRespects(state, stayEscaped);
  const escapedDest = relocateIfFleeingCornucopia(stayEscaped);
  const escapedDestSuffix = escapedDest ? ` into ${locText(state, escapedDest)}` : '';

  if (stayEscaped.length > 0) {
    const eNames = formatTributeNames(stayEscaped);
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: pickRandom([
        `${eNames} ${pv(stayEscaped, 'manages', 'manage')} to outrun ${fNames}${escapedDestSuffix}, while ${cNames} ${pv(caughtRunners, 'is', 'are')} overtaken!`,
        `${eNames} ${pv(stayEscaped, 'breaks', 'break')} free of ${fNames}'s pursuit${escapedDestSuffix}, but ${cNames} ${pv(caughtRunners, 'falls', 'fall')} behind and ${pv(caughtRunners, 'is', 'are')} caught!`,
      ]),
      involvedIds: [...livingRunners.map((r) => r.id), ...livingFighters.map((f) => f.id)],
    });
  } else if (returningAllies.length === 0 || treeClimbLogs.length > 0) {
    const caughtTry =
      caughtRunners.length === 1
        ? `${getPronouns(caughtRunners[0]).subj} ${v(caughtRunners[0], 'tries', 'try')}`
        : 'they try';
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: pickRandom([
        `${fNames} ${pv(livingFighters, 'runs', 'run')} down ${cNames} as ${caughtTry} to flee!`,
        `${cNames} ${pv(caughtRunners, 'bolts', 'bolt')} in panic, but ${fNames} ${pv(livingFighters, 'closes', 'close')} the gap and ${pv(livingFighters, 'catches', 'catch')} up!`,
        `${fNames} ${pv(livingFighters, 'hunts', 'hunt')} down ${cNames} before ${caughtRunners.length === 1 ? getPronouns(caughtRunners[0]).subj : 'they'} can escape!`,
      ]),
      involvedIds: [...caughtRunners.map((c) => c.id), ...livingFighters.map((f) => f.id)],
    });
  }

  // Emit buffered tree-climbing attempt logs AFTER the catch-up message
  if (treeClimbLogs.length > 0) {
    logs.push(...treeClimbLogs);
  }

  // Assign returning allies to skirmishes:
  // If they had their own chasers, they turn and fight those chasers;
  // if unchased, they help a random fighting ally (splitting opponents if >1, else joining 2v1).
  if (returningAllies.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `Seeing ${formatTributeNames(standFightSkirmishes.flatMap((s) => s.runners))} cornered and forced to fight, ${formatTributeNames(returningAllies)} ${pv(returningAllies, 'turns', 'turn')} back to help ${returningAllies.length === 1 ? getPronouns(returningAllies[0]).poss : 'their'} ${standFightSkirmishes.length === 1 ? 'ally' : 'allies'}!`,
      involvedIds: [...returningAllies.map((r) => r.id), ...caughtRunners.map((c) => c.id)],
    });
    for (const ret of returningAllies) {
      if (ret.alive) {
        awardSponsorSpotlight(
          state,
          ret,
          `${ret.name}'s heroic decision to turn back and defend ${getPronouns(ret).poss} cornered ${standFightSkirmishes.length === 1 ? 'ally' : 'allies'} thrills Capitol sponsors.`,
          logs,
          caughtRunners.map((c) => c.id)
        );
      }
    }
    for (const ret of returningAllies) {
      const ownChasers = (chasersByRunner.get(ret.id) ?? []).filter((c) => c.alive);
      if (ownChasers.length > 0) {
        standFightSkirmishes.push({ runners: [ret], chasers: ownChasers });
      } else {
        const chosenSkirmish = pickRandom(standFightSkirmishes);
        if (chosenSkirmish.chasers.length > 1) {
          const splitCount = Math.max(1, Math.floor(chosenSkirmish.chasers.length / 2));
          const pulledChasers = chosenSkirmish.chasers.splice(0, splitCount);
          standFightSkirmishes.push({ runners: [ret], chasers: pulledChasers });
        } else {
          chosenSkirmish.runners.push(ret);
        }
      }
    }
  }

  // Identify any chasers who chased a runner that got away on foot and did not return to fight.
  // They were separated from their team during the chase and do not participate in the fight.
  const separatedChasers: TributeState[] = [];
  const chasedStayEscaped: TributeState[] = [];
  for (const esc of stayEscaped) {
    const escChasers = (chasersByRunner.get(esc.id) ?? []).filter((c) => c.alive);
    if (escChasers.length > 0) {
      chasedStayEscaped.push(esc);
      for (const ch of escChasers) {
        if (!separatedChasers.some((s) => s.id === ch.id)) {
          separatedChasers.push(ch);
        }
      }
    }
  }
  if (treeEscaped.length > 0) {
    for (const te of treeEscaped) {
      chaseExcludedRespectIds.add(te.id);
    }
    markFledFromEncounterRespects(state, treeEscaped);
    relocateIfFleeingCornucopia(treeEscaped);
    stayEscaped.push(...treeEscaped);
  }
  const separatedChaserIds = new Set(separatedChasers.map((c) => c.id));
  const participatingChasers = livingFighters.filter((f) => !separatedChaserIds.has(f.id));

  if (separatedChasers.length > 0 && participatingChasers.length > 0) {
    const sepNames = formatTributeNames(separatedChasers);
    const sepPoss =
      separatedChasers.length === 1 ? getPronouns(separatedChasers[0]).poss : 'their';
    const allyWord = participatingChasers.length === 1 ? 'ally' : 'allies';
    const chasedNames = formatTributeNames(chasedStayEscaped);
    const escPoss =
      chasedStayEscaped.length === 1 ? getPronouns(chasedStayEscaped[0]).poss : 'their';
    const fightingAlliesCount = standFightSkirmishes.reduce(
      (sum, s) => sum + s.runners.length,
      0
    );
    const escAllyWord = fightingAlliesCount === 1 ? 'ally' : 'allies';
    const msg =
      standFightSkirmishes.length > 0
        ? `${sepNames} ${pv(separatedChasers, 'does', 'do')} not join ${sepPoss} ${allyWord} in the fight, having been separated from ${sepPoss} team while chasing ${chasedNames}, who got away and did not return to help ${escPoss} ${escAllyWord} fight.`
        : `${sepNames} ${pv(separatedChasers, 'does', 'do')} not join ${sepPoss} ${allyWord} in the attack, having been separated from ${sepPoss} team while chasing ${chasedNames}, who got away.`;
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: msg,
      involvedIds: [
        ...separatedChasers.map((c) => c.id),
        ...chasedStayEscaped.map((e) => e.id),
      ],
    });
  }

  const chaseSpares: PendingSpareDecision[] = [...treeFallBrokenSpares];
  const deadLosers: TributeState[] = [...treeFallDeaths];
  const isWoundedDown = (t: TributeState) =>
    chaseSpares.some((s) => s.loser.id === t.id) || isCriticallyIncapacitated(state, t);

  // Mark unreturned runners as temporarily separated during the skirmish so they don't take
  // immediate psych damage from deaths they didn't witness or share urgent supplies from afar
  const prevSubgroupByEscaped = new Map<
    string,
    { sep: boolean | undefined; sub: string | null | undefined }
  >();
  for (const esc of stayEscaped) {
    prevSubgroupByEscaped.set(esc.id, {
      sep: esc.separatedFromTeam,
      sub: esc.currentSubgroupId,
    });
    esc.separatedFromTeam = true;
    esc.currentSubgroupId = `fled_${esc.id}`;
  }

  // 1. Resolve backstabs for caught runners who did NOT turn to fight
  const sacrificeSavedEntries: ChaseSacrificeSave[] = [];
  const sacrificeSavedRunnerIds = new Set<string>();
  const sacrificeEscapedIds = new Set<string>();
  const backstabAllyPool = backstabEntries.map((e) => e.runner);
  for (const entry of backstabEntries) {
    const saved = resolveCaughtRunnersBackstab(
      state,
      entry.chasers,
      [entry.runner],
      logs,
      phaseLabel,
      chaseSpares,
      deadLosers,
      backstabAllyPool
    );
    for (const s of saved) {
      sacrificeSavedEntries.push(s);
      sacrificeSavedRunnerIds.add(s.runner.id);
    }
  }

  // 1b. Any runner saved by an ally's sacrifice immediately decides whether to keep running
  // (guaranteed escape) or fight all chasers that were chasing either them or their sacrificed ally
  let sacrificeFoughtStartRunners = 0;
  let sacrificeFoughtStartChasers = 0;
  const validSacrificeEntries = sacrificeSavedEntries.filter(
    (e) => e.runner.alive && !isWoundedDown(e.runner)
  );
  if (validSacrificeEntries.length > 0) {
    const aliveSaved = Array.from(new Set(validSacrificeEntries.map((e) => e.runner)));
    const relevantPursuers = Array.from(
      new Set(
        validSacrificeEntries.flatMap((e) => [
          ...(chasersByRunner.get(e.runner.id) ?? []),
          ...(chasersByRunner.get(e.hero.id) ?? []),
          e.attacker,
        ])
      )
    ).filter((c) => c.alive && !isWoundedDown(c));

    if (aliveSaved.length > 0 && relevantPursuers.length > 0) {
      const livingCountNow = state.tributeOrder.filter(
        (id) => state.tributes[id]?.alive
      ).length;
      const noRunAllowedNow = state.finalEventOccurred || livingCountNow <= 2;
      const savedLeader = getPartyLeader(state, aliveSaved);
      const followUpDec = chooseEncounterDecision(
        aliveSaved.length - relevantPursuers.length,
        getEffectiveEncounterCourage(savedLeader),
        !noRunAllowedNow,
        false
      );
      if (followUpDec === 'run') {
        for (const r of aliveSaved) {
          recordCombatFlee(r);
          sacrificeEscapedIds.add(r.id);
        }
        markFledFromEncounterRespects(state, aliveSaved);
        const fleeDest = relocateIfFleeingCornucopia(aliveSaved);
        const fleeDestSuffix = fleeDest ? ` into ${locText(state, fleeDest)}` : '';
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `Using the opening bought by the sacrifice, ${formatTributeNames(aliveSaved)} ${pv(aliveSaved, 'keeps', 'keep')} running and ${pv(aliveSaved, 'escapes', 'escape')}${fleeDestSuffix} before ${formatTributeNames(relevantPursuers)} can close in.`,
          involvedIds: [
            ...aliveSaved.map((r) => r.id),
            ...relevantPursuers.map((c) => c.id),
          ],
        });
      } else {
        sacrificeFoughtStartRunners = aliveSaved.length;
        sacrificeFoughtStartChasers = relevantPursuers.length;
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `Refusing to let the sacrifice be in vain, ${formatTributeNames(aliveSaved)} ${pv(aliveSaved, 'turns', 'turn')} to fight ${formatTributeNames(relevantPursuers)}!`,
          involvedIds: [
            ...aliveSaved.map((r) => r.id),
            ...relevantPursuers.map((c) => c.id),
          ],
        });
        const sacFightLoc = aliveSaved[0]?.location ?? relevantPursuers[0]?.location ?? 'cornucopia';
        let curR = aliveSaved;
        let curC = relevantPursuers;
        let sacCombatSafety = 0;
        while (curR.length > 0 && curC.length > 0 && sacCombatSafety < 60) {
          sacCombatSafety += 1;
          resolveGroupEngagementRound(
            state,
            curR,
            curC,
            logs,
            phaseLabel,
            chaseSpares,
            deadLosers,
            isWoundedDown
          );
          curR = aliveSaved.filter((r) => r.alive && r.location === sacFightLoc && !isWoundedDown(r));
          curC = relevantPursuers.filter((c) => c.alive && c.location === sacFightLoc && !isWoundedDown(c));
        }
        // They fought and defeated their own & their ally's pursuers
        for (const r of aliveSaved) sacrificeSavedRunnerIds.delete(r.id);
      }
    }
  }

  // 2. Before stand-and-fight skirmishes start, tributes who stood their ground (plus returning allies)
  // choose between fighting and persuading the chasers (using ONLY their present group size; cannot run again).
  let standPersuadeJoined = false;
  const standAndReturnGroup = Array.from(
    new Set([...initialStandingAllies, ...returningAllies])
  ).filter((r) => r.alive && !isWoundedDown(r));
  const aliveChasersForStand = participatingChasers.filter(
    (c) => c.alive && !isWoundedDown(c)
  );
  const livingNowChase = state.tributeOrder.filter(
    (id) => state.tributes[id]?.alive
  ).length;
  if (
    standAndReturnGroup.length > 0 &&
    aliveChasersForStand.length > 0 &&
    !state.finalEventOccurred &&
    livingNowChase > 2 &&
    canAttemptAllianceOffer(state, standAndReturnGroup, aliveChasersForStand, {
      detachSingleOffering: true,
    })
  ) {
    const standLeader = getPartyLeader(state, standAndReturnGroup);
    const chaserLeader = getPartyLeader(state, aliveChasersForStand);
    const standHateMult = getPersuadeAttemptHateMultiplier(
      state,
      standAndReturnGroup,
      aliveChasersForStand,
      { detachSingleOffering: true }
    );
    const standDecision = chooseEncounterDecision(
      standAndReturnGroup.length - aliveChasersForStand.length,
      getEffectiveEncounterCourage(standLeader),
      false,
      true,
      standHateMult
    );
    if (standDecision === 'persuade') {
      const standPersuadeProb = getAlliancePersuasionProbability(
        state,
        standAndReturnGroup,
        aliveChasersForStand,
        standLeader,
        chaserLeader,
        { usePresentPersuaderSizeOnly: true }
      );
      if (rollChance(standPersuadeProb)) {
        standPersuadeJoined = true;
        recordSuccessfulPersuasion(
          standLeader,
          `Persuaded ${chaserLeader.name}'s group to let ${standAndReturnGroup.length === 1 ? 'them' : 'their group'} join after being caught`
        );
        recordGoodDeed(chaserLeader, standLeader, state, 'accepting their alliance offer');
        const joinResult = detachSubsetAndJoinTeam(
          state,
          standAndReturnGroup,
          aliveChasersForStand,
          phaseLabel,
          'joined after being cornered in a chase',
          abandonedByPartnerIds
        );
        const sepNote =
          joinResult.separatedPartnerNames.length > 0
            ? joinResult.grudgePartnerNames.length > 0
              ? ` This ends ${standAndReturnGroup.length === 1 ? getPronouns(standAndReturnGroup[0]).poss : 'their'} romance with ${formatNameList(joinResult.separatedPartnerNames)}, and ${formatNameList(joinResult.grudgePartnerNames)} holds a grudge over being left behind.`
              : ` This ends ${standAndReturnGroup.length === 1 ? getPronouns(standAndReturnGroup[0]).poss : 'their'} romance with ${formatNameList(joinResult.separatedPartnerNames)}.`
            : '';
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `Cornered by ${formatTributeNames(aliveChasersForStand)}, ${formatTributeNames(standAndReturnGroup)} ${pv(standAndReturnGroup, 'talks', 'talk')} ${chaserLeader.name} into a truce and ${pv(standAndReturnGroup, 'joins', 'join')} their team instead of fighting!${sepNote}`,
          involvedIds: [
            ...standAndReturnGroup.map((r) => r.id),
            ...aliveChasersForStand.map((c) => c.id),
          ],
        });
      } else {
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `Cornered, ${formatTributeNames(standAndReturnGroup)} ${pv(standAndReturnGroup, 'tries', 'try')} to talk ${chaserLeader.name} into letting ${standAndReturnGroup.length === 1 ? getPronouns(standAndReturnGroup[0]).obj : 'them'} join, but ${chaserLeader.name} refuses—forcing a fight!`,
          involvedIds: [
            ...standAndReturnGroup.map((r) => r.id),
            ...aliveChasersForStand.map((c) => c.id),
          ],
        });
      }
    }
  }

  // 2b. Resolve each stand-and-fight skirmish (do NOT execute spares yet if other chasers remain!)
  // Record exact combatant counts at the moment stand-and-fight combat actually begins
  // so outnumbered spotlights only reflect active fighters when combat starts.
  let standCombatStartRunners = sacrificeFoughtStartRunners;
  let standCombatStartChasers = sacrificeFoughtStartChasers;
  if (!standPersuadeJoined) {
    const activeStandRunnersSet = new Set<string>();
    for (const sk of standFightSkirmishes) {
      const aliveR = sk.runners.filter((r) => r.alive && !isWoundedDown(r));
      const aliveC = sk.chasers.filter((c) => c.alive && !isWoundedDown(c));
      if (aliveR.length > 0 && aliveC.length > 0) {
        for (const r of aliveR) activeStandRunnersSet.add(r.id);
      }
    }
    if (activeStandRunnersSet.size > 0) {
      standCombatStartRunners = activeStandRunnersSet.size + sacrificeFoughtStartRunners;
      standCombatStartChasers = participatingChasers.filter(
        (c) => c.alive && !isWoundedDown(c)
      ).length;
    }
  for (const sk of standFightSkirmishes) {
    const aliveR = sk.runners.filter((r) => r.alive && !isWoundedDown(r));
    const aliveC = sk.chasers.filter((c) => c.alive && !isWoundedDown(c));
    if (aliveR.length === 0 || aliveC.length === 0) continue;
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `${formatTributeNames(aliveR)} ${pv(aliveR, 'turns', 'turn')} to stand and fight ${formatTributeNames(aliveC)}!`,
      involvedIds: [...aliveR.map((r) => r.id), ...aliveC.map((c) => c.id)],
    });

    const standFightLoc = aliveR[0]?.location ?? aliveC[0]?.location ?? 'cornucopia';
    let curR = aliveR;
    let curC = aliveC;
    let standFightSafety = 0;
    while (curR.length > 0 && curC.length > 0 && standFightSafety < 60) {
      standFightSafety += 1;
      resolveGroupEngagementRound(
        state,
        curR,
        curC,
        logs,
        phaseLabel,
        chaseSpares,
        deadLosers,
        isWoundedDown
      );
      curR = sk.runners.filter((r) => r.alive && r.location === standFightLoc && !isWoundedDown(r));
      curC = sk.chasers.filter((c) => c.alive && c.location === standFightLoc && !isWoundedDown(c));
    }
  }
  }

  // 3. Check if any fighting runners won their skirmish while OTHER chasers are still alive!
  const allFightingRunners = Array.from(
    new Set([
      ...standFightSkirmishes.flatMap((s) => s.runners),
      ...backstabEntries
        .map((b) => b.runner)
        .filter((r) => !sacrificeEscapedIds.has(r.id)),
    ])
  );
  let activeFightingRunners = standPersuadeJoined
    ? []
    : allFightingRunners.filter((r) => r.alive && !isWoundedDown(r));
  let activeChasers = participatingChasers.filter((f) => f.alive && !isWoundedDown(f));
  let runnersChoseToFleeAfterSkirmish = false;

  if (activeFightingRunners.length > 0 && activeChasers.length > 0) {
    const livingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
    const noRunAllowed = state.finalEventOccurred || livingCount <= 2;
    const runnerLeader = getPartyLeader(state, activeFightingRunners);
    const allSavedBySacrifice = activeFightingRunners.every((r) =>
      sacrificeSavedRunnerIds.has(r.id)
    );
    const anySavedBySacrifice = activeFightingRunners.some((r) =>
      sacrificeSavedRunnerIds.has(r.id)
    );
    // Decision uses normal team-composition odds counting ONLY still-fighting allies (no persuade!)
    const nextAction = chooseEncounterDecision(
      activeFightingRunners.length - activeChasers.length,
      getEffectiveEncounterCourage(runnerLeader),
      !noRunAllowed,
      false
    );
    if (nextAction === 'run') {
      runnersChoseToFleeAfterSkirmish = true;
      for (const r of activeFightingRunners) recordCombatFlee(r);
      const fleeDest = relocateIfFleeingCornucopia(activeFightingRunners);
      const fleeDestSuffix = fleeDest ? ` into ${locText(state, fleeDest)}` : '';
      const fleeText = allSavedBySacrifice
        ? `Using the opening bought by the sacrifice, ${formatTributeNames(activeFightingRunners)} ${pv(activeFightingRunners, 'keeps', 'keep')} running and ${pv(activeFightingRunners, 'escapes', 'escape')}${fleeDestSuffix} before ${formatTributeNames(activeChasers)} can close in.`
        : anySavedBySacrifice
        ? `Seizing the opening, ${formatTributeNames(activeFightingRunners)} ${pv(activeFightingRunners, 'breaks', 'break')} away before ${formatTributeNames(activeChasers)} can close in, escaping${fleeDestSuffix} without lingering to finish off downed foes.`
        : `Having beaten off ${activeFightingRunners.length === 1 ? getPronouns(activeFightingRunners[0]).poss : 'their'} pursuers, ${formatTributeNames(activeFightingRunners)} ${pv(activeFightingRunners, 'breaks', 'break')} away before ${formatTributeNames(activeChasers)} can close in, escaping${fleeDestSuffix} without lingering to finish off downed foes.`;
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: fleeText,
        involvedIds: [...activeFightingRunners.map((r) => r.id), ...activeChasers.map((c) => c.id)],
      });
    } else {
      const fightText = allSavedBySacrifice
        ? `Refusing to let the sacrifice be in vain, ${formatTributeNames(activeFightingRunners)} ${pv(activeFightingRunners, 'turns', 'turn')} to fight ${formatTributeNames(activeChasers)}!`
        : anySavedBySacrifice
        ? `Rallying together, ${formatTributeNames(activeFightingRunners)} ${pv(activeFightingRunners, 'presses', 'press')} the attack against the remaining chasers (${formatTributeNames(activeChasers)})!`
        : `After defeating ${activeFightingRunners.length === 1 ? getPronouns(activeFightingRunners[0]).poss : 'their'} pursuers, ${formatTributeNames(activeFightingRunners)} ${pv(activeFightingRunners, 'presses', 'press')} the attack against the remaining chasers (${formatTributeNames(activeChasers)})!`;
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: fightText,
        involvedIds: [...activeFightingRunners.map((r) => r.id), ...activeChasers.map((c) => c.id)],
      });
      const pressLoc =
        activeFightingRunners[0]?.location ?? activeChasers[0]?.location ?? 'cornucopia';
      let pressSafety = 0;
      while (activeFightingRunners.length > 0 && activeChasers.length > 0 && pressSafety < 60) {
        pressSafety += 1;
        resolveGroupEngagementRound(
          state,
          activeFightingRunners,
          activeChasers,
          logs,
          phaseLabel,
          chaseSpares,
          deadLosers,
          isWoundedDown
        );
        activeFightingRunners = allFightingRunners.filter(
          (r) => r.alive && r.location === pressLoc && !isWoundedDown(r)
        );
        activeChasers = participatingChasers.filter(
          (f) => f.alive && f.location === pressLoc && !isWoundedDown(f)
        );
      }
    }
  }

  // 4. Resolve pending spares & loot ONLY for the side that actually holds the field
  const fieldHolders = runnersChoseToFleeAfterSkirmish
    ? activeChasers
    : activeChasers.length > 0 && activeFightingRunners.length === 0
    ? activeChasers
    : activeFightingRunners.length > 0 && activeChasers.length === 0
    ? activeFightingRunners
    : [];

  // Enqueue any helpless incapacitated fighters left on the losing side (e.g. mental break mid-fight)
  if (fieldHolders.length > 0) {
    const holderIds = new Set(fieldHolders.map((h) => h.id));
    const holderLeader = getPartyLeader(state, fieldHolders);
    const losingCandidates =
      fieldHolders === activeChasers ? allFightingRunners : participatingChasers;
    for (const t of losingCandidates) {
      if (
        t.alive &&
        !holderIds.has(t.id) &&
        isCriticallyIncapacitated(state, t) &&
        !chaseSpares.some((s) => s.loser.id === t.id)
      ) {
        chaseSpares.push({
          loser: t,
          winner: holderLeader,
          winnerTeamIdAtFight: holderLeader.teamId,
          weaponId: holderLeader.weaponId,
        });
      }
    }
  }

  const holdingIds = new Set(fieldHolders.map((h) => h.id));
  const unreturnedRunnerIds = new Set([
    ...stayEscaped.map((e) => e.id),
    ...sacrificeEscapedIds,
  ]);
  const fightersWonCamp =
    chaseOpts?.campDefendersSide === 'runners' &&
    fieldHolders.length > 0 &&
    fieldHolders.every((h) => participatingChasers.some((c) => c.id === h.id));
  const chaseLootMode = fightersWonCamp
    ? 'camp_full_team'
    : fieldHolders === activeChasers && isHuntingSubgroupOfSplitTeam(allFightingRunners)
    ? 'hunting_party_weapons_only'
    : 'full';
  resolvePendingSpares(state, chaseSpares, holdingIds, logs, phaseLabel, undefined, {
    unreturnedRunnerIds,
    lootMode: chaseLootMode,
    campTeamId: chaseOpts?.campTeamId,
  });

  const deadFromBattle = [...participatingChasers, ...allFightingRunners].filter(
    (t) => !t.alive
  );
  const allDead = Array.from(new Set([...deadLosers, ...deadFromBattle])).filter(
    (t) => !t.alive
  );
  const aliveHolders = fieldHolders.filter((h) => h.alive);
  if (allDead.length > 0 && aliveHolders.length > 0) {
    lootDefeatedLosers(state, aliveHolders, allDead, logs, phaseLabel, {
      lootMode: chaseLootMode,
      campTeamId: chaseOpts?.campTeamId,
    });
  }
  if (fightersWonCamp && aliveHolders.length > 0) {
    lootFullTeamCampSupplies(
      state,
      aliveHolders,
      chaseOpts?.campTeamId ?? oldTeamId,
      livingRunners,
      logs,
      phaseLabel
    );
  }

  treatUnbandagedWoundsForSurvivors(
    state,
    [...livingFighters, ...livingRunners],
    logs,
    phaseLabel
  );

  // Outnumbered victory spotlight strictly counts from when combat starts:
  // - If this chase came mid-fight (chaseOpts.initialCounts is set), preserve those combat-start counts.
  // - If this was a pre-combat chase, only count if stand-and-fight combat actually started, using
  //   the exact numbers present when stand-and-fight combat began.
  if (!standPersuadeJoined) {
    const hasCombatStartCounts =
      Boolean(chaseOpts?.initialCounts) ||
      (standCombatStartRunners > 0 && standCombatStartChasers > 0);
    if (hasCombatStartCounts) {
      const initFighters = chaseOpts?.initialCounts?.fighters ?? standCombatStartChasers;
      const initRunners = chaseOpts?.initialCounts?.runners ?? standCombatStartRunners;
      if (runnersChoseToFleeAfterSkirmish && activeChasers.length > 0) {
        awardOutnumberedWinSpotlight(
          state,
          activeChasers,
          initFighters,
          initRunners,
          logs,
          'drives them off',
          'drive them off'
        );
      } else if (activeChasers.length > 0 && activeFightingRunners.length === 0) {
        awardOutnumberedWinSpotlight(
          state,
          activeChasers,
          initFighters,
          initRunners,
          logs,
          'wins the fight',
          'win the fight'
        );
      } else if (activeFightingRunners.length > 0 && activeChasers.length === 0) {
        awardOutnumberedWinSpotlight(
          state,
          activeFightingRunners,
          initRunners,
          initFighters,
          logs,
          'wins the fight',
          'win the fight'
        );
      }
    }
  }

  refreshAllTributePeaks(state);

  if (oldTeamId && state.teams[oldTeamId]) {
    dissolveTeamIfSingle(state, oldTeamId, phaseLabel);
  }

  // Restore separation flags on stayEscaped and flush deferred psych damage on regroup!
  for (const esc of stayEscaped) {
    const prev = prevSubgroupByEscaped.get(esc.id);
    if (prev) {
      esc.separatedFromTeam = prev.sep;
      esc.currentSubgroupId = prev.sub;
    } else {
      esc.separatedFromTeam = false;
      esc.currentSubgroupId = null;
    }
  }

  const regroupedCaught = allFightingRunners.filter(
    (c) => c.alive && oldTeamId !== null && c.teamId === oldTeamId
  );
  const aliveEscaped = stayEscaped.filter(
    (e) => e.alive && oldTeamId !== null && e.teamId === oldTeamId
  );
  if (regroupedCaught.length > 0 && aliveEscaped.length > 0) {
    // Sync team location if escaped group moved off Cornucopia
    const targetLoc = aliveEscaped[0].location;
    for (const rc of regroupedCaught) setTributeLocation(rc, targetLoc);
    if (oldTeamId && state.teams[oldTeamId]) {
      state.teams[oldTeamId].location = targetLoc;
    }
    logs.push({
      id: nextId('log'),
      category: 'movement',
      text: `${formatTributeNames(regroupedCaught)} ${pv(regroupedCaught, 'survives', 'survive')} the clash and ${pv(regroupedCaught, 'regroups', 'regroup')} with ${formatTributeNames(aliveEscaped)}.`,
      involvedIds: [
        ...regroupedCaught.map((c) => c.id),
        ...aliveEscaped.map((e) => e.id),
      ],
    });
  }
  if (stayEscaped.length > 0) {
    flushDeferredRegroupPsych(state, stayEscaped, logs, phaseLabel);
  }
  } finally {
    endDeferredRespectsAndFlush(state, logs, chaseExcludedRespectIds);
  }
}

type CampTheftNeed =
  | 'food'
  | 'water'
  | 'bandages'
  | 'ointment'
  | 'antibiotics'
  | 'antipsychotics'
  | 'weapon';

function getDesperateCampTheftNeeds(
  state: EngineState,
  thief: TributeState,
  allowWeapon: boolean
): CampTheftNeed[] {
  const needs: CampTheftNeed[] = [];
  if (getTotalFood(thief) < 3) needs.push('food');
  if (getTotalWater(thief) < 1) needs.push('water');
  if (
    thief.criticalInjuries.some((c) => c.kind === 'wound' && !c.isBandaged) &&
    thief.bandages + thief.medicinalHerbs === 0
  ) {
    needs.push('bandages');
  }
  if (
    state.config.healingCriticalInjuriesEnabled &&
    thief.criticalInjuries.some((c) => c.kind === 'poison') &&
    thief.ointment === 0
  ) {
    needs.push('ointment');
  }
  if (
    state.config.healingCriticalInjuriesEnabled &&
    thief.criticalInjuries.some((c) => c.kind === 'illness' || c.kind === 'infection') &&
    thief.antibiotics === 0
  ) {
    needs.push('antibiotics');
  }
  if (
    state.config.healingCriticalInjuriesEnabled &&
    thief.criticalInjuries.some((c) => c.kind === 'insanity') &&
    thief.antipsychotics === 0
  ) {
    needs.push('antipsychotics');
  }
  if (allowWeapon && (WEAPONS[thief.weaponId]?.tier ?? 0) <= 1) {
    needs.push('weapon');
  }
  return needs;
}

function attemptSoloCampSkimming(
  state: EngineState,
  thief: TributeState,
  campDefenders: TributeState[],
  needed: CampTheftNeed[],
  logs: LogEntry[],
  phaseLabel: string,
  isNight: boolean
): void {
  const livingDefenders = campDefenders.filter((m) => m.alive);
  if (!thief.alive || livingDefenders.length === 0) return;

  // Foxface-style skimming: taking only 1 small item gives 2x stealth odds against camp stayers
  let caught = false;
  for (const obs of livingDefenders) {
    if (!rollChance(getEffectiveStealthProbability(thief, obs, 2))) {
      caught = true;
      break;
    }
  }

  const tp = getPronouns(thief);
  const teamLeader = getPartyLeader(state, livingDefenders);
  const campTeamId = livingDefenders.find((m) => m.teamId)?.teamId ?? null;
  const fullCampOwners =
    campTeamId && state.teams[campTeamId]
      ? getTeamMembers(state, campTeamId)
      : livingDefenders;

  if (caught) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: isNight
        ? pickRandom([
            `Desperate for supplies, ${thief.name} creeps into ${teamLeader.name}'s camp under cover of night to skim a single item—but gets caught and bolts as the camp gives chase!`,
            `${thief.name} tries to skim supplies from ${teamLeader.name}'s camp in the dark, wakes the camp, and sprints away with ${formatTributeNames(livingDefenders)} right on ${tp.poss} heels!`,
          ])
        : pickRandom([
            `Desperate for supplies, ${thief.name} sneaks to the edge of ${teamLeader.name}'s camp to skim a single item—but ${formatTributeNames(livingDefenders)} ${pv(livingDefenders, 'spots', 'spot')} ${tp.obj} and ${pv(livingDefenders, 'gives', 'give')} chase!`,
            `${thief.name} tries to quietly skim supplies from ${teamLeader.name}'s occupied camp, gets spotted by the guards, and bolts as ${formatTributeNames(livingDefenders)} ${pv(livingDefenders, 'pursues', 'pursue')} ${tp.obj}!`,
          ]),
      involvedIds: [thief.id, ...livingDefenders.map((m) => m.id)],
    });
    resolveChaseWithOptionalTrapLure(state, [thief], livingDefenders, logs, phaseLabel);
    if (!thief.alive) {
      state.achievementFlags.caughtRedHanded = true;
    }
    return;
  }

  // Stealth succeeded! Prioritize subtle 1-item skimming (1 lb food, 0.5 gal water, or 1 medical item)
  const thiefWepTier = WEAPONS[thief.weaponId]?.tier ?? 0;
  const hasNeedAvailable = (n: CampTheftNeed): boolean => {
    if (n === 'food') return fullCampOwners.some((m) => getTotalFood(m) > 0);
    if (n === 'water') return fullCampOwners.some((m) => getTotalWater(m) > 0);
    if (n === 'bandages') {
      return fullCampOwners.some((m) => m.bandages > 0 || m.medicinalHerbs > 0);
    }
    if (n === 'ointment') return fullCampOwners.some((m) => m.ointment > 0);
    if (n === 'antibiotics') return fullCampOwners.some((m) => m.antibiotics > 0);
    if (n === 'antipsychotics') return fullCampOwners.some((m) => m.antipsychotics > 0);
    return livingDefenders.some(
      (m) =>
        m.weaponId !== 'sw_darksaber' &&
        (WEAPONS[m.weaponId]?.tier ?? 0) > thiefWepTier &&
        canUseWeapon(thief, m.weaponId)
    );
  };

  const subtleNeeds = needed.filter((n) => n !== 'weapon' && hasNeedAvailable(n));
  const availableNeeds =
    subtleNeeds.length > 0
      ? subtleNeeds
      : needed.filter((n) => n === 'weapon' && hasNeedAvailable(n));

  if (availableNeeds.length === 0) {
    logs.push({
      id: nextId('log'),
      category: 'movement',
      text: isNight
        ? `Desperate for supplies, ${thief.name} sneaks into ${teamLeader.name}'s camp at night, finds nothing ${tp.subj} desperately ${v(thief, 'needs', 'need')}, and slips away unseen.`
        : `Desperate for supplies, ${thief.name} creeps to the edge of ${teamLeader.name}'s camp, finds nothing ${tp.subj} can skim, and slips away unnoticed.`,
      involvedIds: [thief.id, ...livingDefenders.map((m) => m.id)],
    });
    return;
  }

  const chosenNeed = pickRandom(availableNeeds);
  let stolenDesc = '';

  if (chosenNeed === 'food') {
    stealFoodAndWaterFromCamp([thief], fullCampOwners, {
      maxFoodPerThief: 1,
      maxWaterPerThief: 0,
    });
    stolenDesc = '1 lb of food';
  } else if (chosenNeed === 'water') {
    stealFoodAndWaterFromCamp([thief], fullCampOwners, {
      maxFoodPerThief: 0,
      maxWaterPerThief: 0.5,
    });
    stolenDesc = '0.5 gallons of water';
  } else if (chosenNeed === 'bandages') {
    const victim =
      fullCampOwners.find((m) => m.bandages > 0) ??
      fullCampOwners.find((m) => m.medicinalHerbs > 0)!;
    if (victim.bandages > 0) {
      victim.bandages -= 1;
      thief.bandages += 1;
      stolenDesc = 'a bandage';
    } else {
      victim.medicinalHerbs -= 1;
      thief.medicinalHerbs += 1;
      stolenDesc = 'a bundle of medicinal herbs';
    }
  } else if (chosenNeed === 'ointment') {
    const victim = fullCampOwners.find((m) => m.ointment > 0)!;
    victim.ointment -= 1;
    thief.ointment += 1;
    stolenDesc = 'a jar of ointment';
  } else if (chosenNeed === 'antibiotics') {
    const victim = fullCampOwners.find((m) => m.antibiotics > 0)!;
    victim.antibiotics -= 1;
    thief.antibiotics += 1;
    stolenDesc = 'a dose of antibiotics';
  } else if (chosenNeed === 'antipsychotics') {
    const victim = fullCampOwners.find((m) => m.antipsychotics > 0)!;
    victim.antipsychotics -= 1;
    thief.antipsychotics += 1;
    stolenDesc = 'antipsychotic pills';
  } else {
    const candidates = livingDefenders
      .filter(
        (m) =>
          m.weaponId !== 'sw_darksaber' &&
          (WEAPONS[m.weaponId]?.tier ?? 0) > thiefWepTier &&
          canUseWeapon(thief, m.weaponId)
      )
      .sort((a, b) => (WEAPONS[b.weaponId]?.tier ?? 0) - (WEAPONS[a.weaponId]?.tier ?? 0));
    const victim = candidates[0];
    if (!victim) return;
    const stolenWepId = victim.weaponId;
    const wasPoisoned = victim.weaponPoisoned;
    victim.weaponId = 'fists';
    victim.weaponPoisoned = false;
    thief.weaponId = stolenWepId;
    thief.weaponPoisoned = wasPoisoned;
    updateTributePeaks(state, victim);
    updateTributePeaks(state, thief);
    stolenDesc = `${victim.name}'s ${WEAPONS[stolenWepId].name.toLowerCase()}`;
  }

  recordBadDeed(
    thief,
    fullCampOwners,
    `Stole ${stolenDesc} from ${teamLeader.name}'s camp`
  );
  logs.push({
    id: nextId('log'),
    category: 'supply',
    text: isNight
      ? pickRandom([
          `Desperate for supplies, ${thief.name} slips unseen into ${teamLeader.name}'s camp in the dead of night, carefully skims ${stolenDesc} so no one will notice, and vanishes into the dark.`,
          `Under cover of darkness, ${thief.name} quietly skims ${stolenDesc} from ${teamLeader.name}'s sleeping camp and escapes undetected.`,
        ])
      : pickRandom([
          `Taking care not to disturb the stash, ${thief.name} sneaks past ${teamLeader.name}'s camp guards, skims ${stolenDesc}, and slips away without leaving a trace.`,
          `Moving lightly along the edge of ${teamLeader.name}'s camp, ${thief.name} quietly skims ${stolenDesc} right under the guards' noses and melts back into cover.`,
        ]),
    involvedIds: [thief.id, ...livingDefenders.map((m) => m.id)],
  });

  if (
    chosenNeed === 'bandages' ||
    chosenNeed === 'ointment' ||
    chosenNeed === 'antibiotics' ||
    chosenNeed === 'antipsychotics'
  ) {
    tryTreatAllCriticalInjuriesImmediate(state, [thief], logs, phaseLabel);
  }
}

export interface NightFireEncounterOptions {
  isNight: boolean;
  fireLitTributeIds: Set<string>;
  mutteringTributeIds?: Set<string>;
  rivalTributeIds?: Set<string>;
  isFoggy?: boolean;
  onEncounterStarted?: (
    actorParty: TributeState[],
    foundParty: TributeState[],
    logs: LogEntry[]
  ) => void;
  onEncounterFinished?: (
    actorParty: TributeState[],
    foundParty: TributeState[],
    logs: LogEntry[]
  ) => void;
}

export function canWeaponReachTreeHeight(
  weaponId: string,
  height: 'all' | 'thrown' | 'melee'
): boolean {
  if (height === 'all') return false;
  const style = WEAPONS[weaponId]?.style;
  if (height === 'thrown') {
    return style === 'ranged';
  }
  // height === 'melee': ranged and thrown weapons can reach!
  return (
    style === 'ranged' ||
    style === 'thrown' ||
    ['rock', 'crafted_spear', 'spear', 'daggers', 'trident'].includes(weaponId)
  );
}

export function clearTreeStandoff(state: EngineState, standoffId: string): void {
  if (!state.treeStandoffs) return;
  const idx = state.treeStandoffs.findIndex((s) => s.id === standoffId);
  if (idx >= 0) {
    const s = state.treeStandoffs[idx];
    const climber = state.tributes[s.climberId];
    if (climber && climber.inTreeStandoffId === standoffId) {
      climber.inTreeStandoffId = null;
    }
    for (const wId of s.watcherIds) {
      const w = state.tributes[wId];
      if (w && w.watchingTreeStandoffId === standoffId) {
        w.watchingTreeStandoffId = null;
      }
    }
    state.treeStandoffs.splice(idx, 1);
  }
}

function getTrackerJackerHiveDropSurviveChance(
  dex: number,
  isDropper: boolean
): number {
  const d = Math.min(4, dex);
  if (d <= -2) return 0;
  const baseAtZero = isDropper ? 0.3 : 0.2;
  return Math.min(isDropper ? 0.9 : 0.8, Math.max(0, baseAtZero + d * 0.15));
}

function resolveDroppedTrackerJackerHive(
  state: EngineState,
  dropper: TributeState,
  targets: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  context: 'tree_standoff' | 'ambush',
  standoffLocation?: LocationId
): { hiveKilled: TributeState[]; dropperSurvived: boolean } {
  const swarmName = getArenaTheme(state.config.arenaThemeId).hazards.trackerJackersName;
  const swarmModifier = swarmName.replace(/s$/i, '');
  recordHazardEncounter(dropper);

  const hiveKilled: TributeState[] = [];
  const prevDeferMed = state.deferImmediateMedicalTreatment;
  state.deferImmediateMedicalTreatment = true;
  try {
    for (const target of targets) {
      if (!target.alive) continue;
      recordHazardEncounter(target);
      const surviveChance = getTrackerJackerHiveDropSurviveChance(target.dex, false);
      if (rollChance(surviveChance)) {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text:
            context === 'tree_standoff'
              ? `${target.name} is stung repeatedly by the swarming ${swarmName} and flees from beneath the tree alive, reeling from the venom!`
              : `${target.name} endures vicious ${swarmModifier} stings and scrambles out of the area alive.`,
          involvedIds: [target.id],
        });
        addInsanityPoints(
          state,
          target,
          2,
          `${target.name} hallucinates wildly from ${swarmModifier} venom`,
          logs,
          phaseLabel,
          undefined,
          true
        );
      } else {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `${target.name} is overwhelmed by the swarming ${swarmName} and dies from the venom.`,
          involvedIds: [target.id],
        });
        killTribute(
          state,
          target,
          `killed by a ${swarmModifier} hive dropped by ${dropper.name}`,
          phaseLabel,
          logs,
          dropper.id
        );
        hiveKilled.push(target);
      }
    }
  } finally {
    state.deferImmediateMedicalTreatment = prevDeferMed;
  }
  tryTreatAllCriticalInjuriesImmediate(
    state,
    targets.filter((t) => t.alive),
    logs,
    phaseLabel
  );

  let dropperSurvived = dropper.alive;
  if (dropper.alive && !state.gameOver) {
    const dropperSurviveChance = getTrackerJackerHiveDropSurviveChance(dropper.dex, true);
    if (rollChance(dropperSurviveChance)) {
      const escapeDestText =
        standoffLocation !== undefined ? ` into ${locText(state, standoffLocation)}` : '';
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text:
          context === 'tree_standoff'
            ? `${dropper.name} takes painful ${swarmModifier} stings while scrambling down from the tree, but manages to escape${escapeDestText}!`
            : `${dropper.name} takes painful ${swarmModifier} stings while dropping the hive, but scrambles clear of the swarm alive.`,
        involvedIds: [dropper.id],
      });
      addInsanityPoints(
        state,
        dropper,
        2,
        `${dropper.name} hallucinates wildly from ${swarmModifier} venom`,
        logs,
        phaseLabel
      );
      if (context === 'tree_standoff') {
        recordCombatFlee(dropper);
      }
      dropperSurvived = dropper.alive;
    } else {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text:
          context === 'tree_standoff'
            ? `The enraged ${swarmName} swarm back up the branches—${dropper.name} is stung mercilessly and dies from the lethal venom!`
            : `The furious ${swarmName} turn back on ${dropper.name}, stinging ${getPronouns(dropper).obj} to death!`,
        involvedIds: [dropper.id],
      });
      killTribute(
        state,
        dropper,
        `stung to death by ${swarmName} after dropping the hive`,
        phaseLabel,
        logs
      );
      dropperSurvived = false;
    }
  }

  return { hiveKilled, dropperSurvived };
}

function tryResolveTreeTrackerJackerHive(
  state: EngineState,
  standoff: TreeStandoffState,
  climber: TributeState,
  watchers: TributeState[],
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  const biomeId = state.config.arenaThemeId;
  if (biomeId !== 'classic' && biomeId !== 'jungle') return false;
  if (standoff.checkedTrackerJackerHive) return false;
  if (!climber.alive || climber.inTreeStandoffId !== standoff.id || state.gameOver) return false;
  const aliveWatchers = watchers.filter((w) => w.alive);
  if (aliveWatchers.length === 0) return false;

  standoff.checkedTrackerJackerHive = true;
  if (!rollChance(0.1)) return false;

  const swarmName = getArenaTheme(biomeId).hazards.trackerJackersName;
  const swarmModifier = swarmName.replace(/s$/i, '');
  if (climber.int < 1) {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: `A ${swarmModifier} hive hangs in the branches near ${climber.name}, but ${climber.name} doesn't think to drop it onto ${formatTributeNames(aliveWatchers)} below.`,
      involvedIds: [climber.id, ...aliveWatchers.map((w) => w.id)],
    });
    return false;
  }

  recordBadDeed(
    climber,
    aliveWatchers,
    `Dropped a ${swarmModifier} hive from a tree onto ${formatTributeNames(aliveWatchers)}`
  );
  logs.push({
    id: nextId('log'),
    category: 'hazard',
    text: `Spotting a ${swarmModifier} hive hanging in the branches above ${formatTributeNames(aliveWatchers)}, ${climber.name} breaks the nest loose and drops it straight down onto ${aliveWatchers.length === 1 ? getPronouns(aliveWatchers[0]).obj : 'them'}!`,
    involvedIds: [climber.id, ...aliveWatchers.map((w) => w.id)],
  });

  resolveDroppedTrackerJackerHive(
    state,
    climber,
    aliveWatchers,
    logs,
    phaseLabel,
    'tree_standoff',
    standoff.location
  );
  clearTreeStandoff(state, standoff.id);
  return true;
}

export function resolvePendingTreeStandoffsPostCombat(
  state: EngineState,
  loc: LocationId,
  logs: LogEntry[],
  phaseLabel: string
): void {
  if (!state.treeStandoffs || state.treeStandoffs.length === 0) return;
  const pending = state.treeStandoffs.filter(
    (s) => s.location === loc && s.status === 'pending_regroup'
  );
  for (const standoff of pending) {
    const climber = state.tributes[standoff.climberId];
    if (!climber || !climber.alive || climber.location !== loc) {
      clearTreeStandoff(state, standoff.id);
      continue;
    }
    const fullWatchers =
      standoff.watcherTeamId && state.teams[standoff.watcherTeamId]
        ? getTeamMembers(state, standoff.watcherTeamId).filter(
            (m) => m.alive && m.location === loc && !m.inTreeStandoffId
          )
        : standoff.watcherIds
            .map((id) => state.tributes[id])
            .filter((m) => m && m.alive && m.location === loc && !m.inTreeStandoffId);

    if (fullWatchers.length === 0) {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `With no pursuers left below, ${climber.name} climbs safely back down from the tree.`,
        involvedIds: [climber.id],
      });
      clearTreeStandoff(state, standoff.id);
      continue;
    }

    const shooters = fullWatchers.filter((w) => {
      const ww = WEAPONS[w.weaponId] || WEAPONS.fists;
      const wp = resolveActivePowerProfile(w, ww, state.config.arenaThemeId);
      return wp ? wp.isRanged : canWeaponReachTreeHeight(w.weaponId, standoff.height);
    });
    if (shooters.length > 0) {
      const shooter = pickPriorityHater(shooters, climber) ?? pickRandom(shooters);
      const wep = WEAPONS[shooter.weaponId] || WEAPONS.fists;
      const powerProfile = resolveActivePowerProfile(shooter, wep, state.config.arenaThemeId);
      const sp = getPronouns(shooter);
      const cp = getPronouns(climber);
      const weaponLabel = powerProfile ? powerProfile.attackNoun : wep.name.toLowerCase();
      const causeWeapon = powerProfile
        ? `${sp.poss} ${powerProfile.attackNoun}`
        : formatWeaponWithArticle(wep.id);
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${formatTributeNames(fullWatchers)} ${pv(fullWatchers, 'regroups', 'regroup')} beneath ${climber.name}'s tree! ${shooter.name} takes aim with ${sp.poss} ${weaponLabel}, hitting ${climber.name} and knocking ${cp.obj} out of the branches to ${cp.poss} death!`,
        involvedIds: [climber.id, shooter.id],
      });
      killTribute(
        state,
        climber,
        `struck down from a tree by ${shooter.name} with ${causeWeapon}`,
        phaseLabel,
        logs,
        shooter.id
      );
      lootDefeatedLosers(state, fullWatchers, [climber], logs, phaseLabel);
      clearTreeStandoff(state, standoff.id);
      continue;
    }

    const perchTerrain = getArenaTheme(state.config.arenaThemeId).terrain;
    // No in-range weapon on full team: guaranteed to camp if any watcher hates the climber, else 50/50
    const anyWatcherHatesClimber = fullWatchers.some((w) => hasHate(w, climber.id));
    if (!anyWatcherHatesClimber && rollChance(0.5)) {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `Unable to reach ${climber.name} ${perchTerrain.perchInPhrase}, ${formatTributeNames(fullWatchers)} ${pv(fullWatchers, 'decides', 'decide')} not to waste time and ${pv(fullWatchers, 'leaves', 'leave')}, letting ${climber.name} climb down safely.`,
        involvedIds: [climber.id, ...fullWatchers.map((w) => w.id)],
      });
      clearTreeStandoff(state, standoff.id);
    } else {
      let stayingWatchers = fullWatchers;
      if (fullWatchers.length >= 8) {
        // Large enough to split into hunting parties: 1 hunting-party-sized group stays, prioritizing haters!
        const stayCount = Math.max(2, Math.floor(fullWatchers.length / Math.max(2, Math.round(fullWatchers.length / 4))));
        const sorted = [...fullWatchers].sort((a, b) => {
          const pa = getHatePriority(a, climber);
          const pb = getHatePriority(b, climber);
          if (pa !== pb) return pb - pa;
          return Math.random() - 0.5;
        });
        stayingWatchers = sorted.slice(0, stayCount);
      }
      standoff.status = 'watching';
      standoff.watcherIds = stayingWatchers.map((w) => w.id);
      for (const w of stayingWatchers) {
        w.watchingTreeStandoffId = standoff.id;
      }
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `${formatTributeNames(stayingWatchers)} ${pv(stayingWatchers, 'sets', 'set')} up camp directly ${perchTerrain.perchBelowPhrase}, trapping ${climber.name} ${perchTerrain.perchUpPhrase}.`,
        involvedIds: [climber.id, ...stayingWatchers.map((w) => w.id)],
      });

      // Trapped on the high perch, the climber can try to persuade the camping team to let just them join
      const livingTreeCount = state.tributeOrder.filter(
        (id) => state.tributes[id]?.alive
      ).length;
      if (
        !state.finalEventOccurred &&
        livingTreeCount > 2 &&
        canAttemptAllianceOffer(state, [climber], stayingWatchers, {
          detachSingleOffering: true,
        })
      ) {
        const watcherLeader = getPartyLeader(state, stayingWatchers);
        const treeHateMult = getPersuadeAttemptHateMultiplier(
          state,
          [climber],
          stayingWatchers,
          { detachSingleOffering: true }
        );
        const normalTreeOdds = getEffectiveEncounterDecisionOdds(
          1 - stayingWatchers.length,
          getEffectiveEncounterCourage(climber),
          true,
          true,
          treeHateMult
        );
        if (rollChance(normalTreeOdds.persuade)) {
          const treePersuadeProb = getAlliancePersuasionProbability(
            state,
            [climber],
            stayingWatchers,
            climber,
            watcherLeader,
            { usePresentPersuaderSizeOnly: true }
          );
          if (rollChance(treePersuadeProb)) {
            clearTreeStandoff(state, standoff.id);
            recordSuccessfulPersuasion(
              climber,
              `Talked ${watcherLeader.name}'s group into letting ${getPronouns(climber).obj} down from the ${perchTerrain.climbFeatureNoun} to join them`
            );
            recordGoodDeed(watcherLeader, climber, state, 'accepting their alliance offer');
            const joinRes = detachSubsetAndJoinTeam(
              state,
              [climber],
              stayingWatchers,
              phaseLabel,
              `joined after being trapped ${perchTerrain.perchInPhrase}`,
              new Set(standoff.abandonedByPartnerIds ?? [])
            );
            const sepNote =
              joinRes.separatedPartnerNames.length > 0
                ? joinRes.grudgePartnerNames.length > 0
                  ? ` This ends ${getPronouns(climber).poss} romance with ${formatNameList(joinRes.separatedPartnerNames)}, and ${formatNameList(joinRes.grudgePartnerNames)} holds a grudge over it.`
                  : ` This ends ${getPronouns(climber).poss} romance with ${formatNameList(joinRes.separatedPartnerNames)}.`
                : '';
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `Calling down from ${perchTerrain.perchUpPhrase}, ${climber.name} convinces ${watcherLeader.name}'s group to call a truce—${climber.name} climbs safely down and joins their team!${sepNote}`,
              involvedIds: [climber.id, ...stayingWatchers.map((w) => w.id)],
            });
          } else {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `From ${perchTerrain.perchUpPhrase}, ${climber.name} tries to persuade ${watcherLeader.name}'s group to let ${getPronouns(climber).obj} join them, but ${watcherLeader.name} refuses and keeps watching ${perchTerrain.perchWatchTarget}.`,
              involvedIds: [climber.id, watcherLeader.id],
            });
          }
        }
      }

      // If still trapped in the tree with opponents waiting below, 10% chance of a Tracker Jacker hive in the tree
      if (climber.alive && climber.inTreeStandoffId === standoff.id && !state.gameOver) {
        tryResolveTreeTrackerJackerHive(
          state,
          standoff,
          climber,
          stayingWatchers,
          logs,
          phaseLabel
        );
      }
    }
  }
}

export function handleTreeWatchersInterrupted(
  state: EngineState,
  watcherParty: TributeState[],
  attackerParty: TributeState[],
  logs: LogEntry[],
  phaseLabel: string
): void {
  if (!state.treeStandoffs || state.treeStandoffs.length === 0) return;
  const standoffIds = Array.from(
    new Set(
      watcherParty
        .map((w) => w.watchingTreeStandoffId)
        .filter((id): id is string => Boolean(id))
    )
  );
  if (standoffIds.length === 0) return;

  const aliveAttackers = attackerParty.filter((a) => a.alive);
  for (const sId of standoffIds) {
    const standoff = state.treeStandoffs.find((s) => s.id === sId);
    if (!standoff) continue;
    const climber = state.tributes[standoff.climberId];
    // Clear old watchers
    for (const wId of standoff.watcherIds) {
      const w = state.tributes[wId];
      if (w && w.watchingTreeStandoffId === sId) {
        w.watchingTreeStandoffId = null;
      }
    }
    if (!climber || !climber.alive) {
      clearTreeStandoff(state, sId);
      continue;
    }
    const intrTerrain = getArenaTheme(state.config.arenaThemeId).terrain;
    if (aliveAttackers.length === 0) {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `With the fight below over and no one left watching ${intrTerrain.perchWatchTarget}, ${climber.name} climbs down and escapes.`,
        involvedIds: [climber.id],
      });
      clearTreeStandoff(state, sId);
      continue;
    }

    const heightMult =
      standoff.height === 'all' ? 2.0 : standoff.height === 'thrown' ? 1.0 : 0.5;
    let unspotted = true;
    for (const obs of aliveAttackers) {
      if (!rollChance(getEffectiveStealthProbability(climber, obs, heightMult))) {
        unspotted = false;
        break;
      }
    }
    if (unspotted) {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `After ${formatTributeNames(aliveAttackers)} ${pv(aliveAttackers, 'drives', 'drive')} off the watchers below, ${climber.name} stays hidden ${intrTerrain.perchInPhrase} and escapes once the coast is clear.`,
        involvedIds: [climber.id, ...aliveAttackers.map((a) => a.id)],
      });
      clearTreeStandoff(state, sId);
      continue;
    }

    // Spotted by the new party! Chance to persuade them to let climber join their team
    const canOffer = canAttemptAllianceOffer(state, [climber], aliveAttackers);
    const attackerLeader = getPartyLeader(state, aliveAttackers);
    const treeHateStatus = assessPersuasionHateStatus(
      state,
      [climber],
      aliveAttackers,
      attackerLeader
    );
    const treeItemOffer = canOffer
      ? findOfferableCriticalItemForAlliance(state, [climber], aliveAttackers)
      : null;
    if (
      canOffer &&
      rollChance(
        getAlliancePersuasionProbability(
          state,
          [climber],
          aliveAttackers,
          climber,
          attackerLeader
        )
      )
    ) {
      recordSuccessfulPersuasion(
        climber,
        `Persuaded ${formatTributeNames(aliveAttackers)} from a treetop to team up`
      );
      const fullTarget =
        aliveAttackers[0].teamId && state.teams[aliveAttackers[0].teamId]
          ? getTeamMembers(state, aliveAttackers[0].teamId)
          : aliveAttackers;
      mergePartiesIntoTeam(
        state,
        fullTarget,
        [climber],
        undefined,
        phaseLabel,
        'joined after treetop parley'
      );
      const treeConsequences = applyHatedJoinLeaderConsequences(treeHateStatus, state);
      recordGoodDeed(
        attackerLeader,
        climber,
        state,
        'accepting their alliance offer'
      );
      const treeItemTransfer = treeItemOffer
        ? transferOfferedCriticalItemForAlliance(state, treeItemOffer, phaseLabel)
        : { note: '', followUpLogs: [] };
      const treeJoinText =
        treeHateStatus.hatersInTarget.length > 0
          ? buildHatedJoinSuccessText(
              [climber],
              aliveAttackers,
              climber,
              treeHateStatus,
              treeConsequences,
              'treetop',
              state.config.arenaThemeId
            )
          : `${formatTributeNames(aliveAttackers)} ${pv(aliveAttackers, 'spots', 'spot')} ${climber.name} ${intrTerrain.perchUpPhrase}—${climber.name} calls down and persuades them to form an alliance, climbing down to join their team!`;
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${treeJoinText}${treeItemTransfer.note}`,
        involvedIds: Array.from(
          new Set([
            climber.id,
            ...aliveAttackers.map((a) => a.id),
            ...treeHateStatus.hatersInTarget.map((h) => h.hater.id),
          ])
        ),
      });
      if (treeItemTransfer.followUpLogs.length > 0) {
        logs.push(...treeItemTransfer.followUpLogs);
      }
      clearTreeStandoff(state, sId);
      continue;
    }

    // Not allied: check if new party has in-range weapon or ranged superpower
    const shooters = aliveAttackers.filter((a) => {
      const aw = WEAPONS[a.weaponId] || WEAPONS.fists;
      const ap = resolveActivePowerProfile(a, aw, state.config.arenaThemeId);
      return ap ? ap.isRanged : canWeaponReachTreeHeight(a.weaponId, standoff.height);
    });
    if (shooters.length > 0) {
      const shooter = pickPriorityHater(shooters, climber) ?? pickRandom(shooters);
      const wep = WEAPONS[shooter.weaponId] || WEAPONS.fists;
      const powerProfile = resolveActivePowerProfile(shooter, wep, state.config.arenaThemeId);
      const sp = getPronouns(shooter);
      const cp = getPronouns(climber);
      const weaponLabel = powerProfile ? powerProfile.attackNoun : wep.name.toLowerCase();
      const causeWeapon = powerProfile
        ? `${sp.poss} ${powerProfile.attackNoun}`
        : formatWeaponWithArticle(wep.id);
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${formatTributeNames(aliveAttackers)} ${pv(aliveAttackers, 'spots', 'spot')} ${climber.name} hiding ${intrTerrain.perchInPhrase}! ${shooter.name} strikes ${climber.name} with ${sp.poss} ${weaponLabel}, dropping ${cp.obj} dead to the ground!`,
        involvedIds: [climber.id, shooter.id],
      });
      killTribute(
        state,
        climber,
        `struck down from the ${intrTerrain.climbFeatureNoun} by ${shooter.name} with ${causeWeapon}`,
        phaseLabel,
        logs,
        shooter.id
      );
      lootDefeatedLosers(state, aliveAttackers, [climber], logs, phaseLabel);
      clearTreeStandoff(state, sId);
    } else {
      // New party becomes the new watchers below the perch!
      standoff.watcherIds = aliveAttackers.map((a) => a.id);
      standoff.watcherTeamId = aliveAttackers[0].teamId;
      for (const a of aliveAttackers) {
        a.watchingTreeStandoffId = sId;
      }
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `${formatTributeNames(aliveAttackers)} ${pv(aliveAttackers, 'spots', 'spot')} ${climber.name} stuck ${intrTerrain.perchUpPhrase}, and without weapons that can reach, ${pv(aliveAttackers, 'takes', 'take')} over waiting ${intrTerrain.perchBelowPhrase}!`,
        involvedIds: [climber.id, ...aliveAttackers.map((a) => a.id)],
      });
      if (climber.alive && climber.inTreeStandoffId === sId && !state.gameOver) {
        tryResolveTreeTrackerJackerHive(
          state,
          standoff,
          climber,
          aliveAttackers,
          logs,
          phaseLabel
        );
      }
    }
  }
}

export function resolveNightEndTreeStandoffs(
  state: EngineState,
  loc: LocationId,
  logs: LogEntry[],
  phaseLabel: string
): void {
  if (!state.treeStandoffs || state.treeStandoffs.length === 0) return;
  const active = [...state.treeStandoffs].filter(
    (s) => s.location === loc && s.status === 'watching'
  );
  for (const standoff of active) {
    const climber = state.tributes[standoff.climberId];
    const watchers = standoff.watcherIds
      .map((id) => state.tributes[id])
      .filter((w) => w && w.alive && w.location === loc);

    if (!climber || !climber.alive) {
      clearTreeStandoff(state, standoff.id);
      continue;
    }
    const nightEndTerrain = getArenaTheme(state.config.arenaThemeId).terrain;
    if (watchers.length === 0) {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `With no one left ${nightEndTerrain.perchBelowPhrase}, ${climber.name} climbs safely down in the dark and slips away.`,
        involvedIds: [climber.id],
      });
      clearTreeStandoff(state, standoff.id);
      continue;
    }

    let escapedDown = true;
    const spotters: TributeState[] = [];
    for (const w of watchers) {
      if (!rollChance(getEffectiveStealthProbability(climber, w, 1))) {
        escapedDown = false;
        spotters.push(w);
      }
    }

    if (escapedDown) {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `Under cover of darkness, ${climber.name} silently climbs down past the waiting ${formatTributeNames(watchers)} and escapes into the night!`,
        involvedIds: [climber.id, ...watchers.map((w) => w.id)],
      });
      clearTreeStandoff(state, standoff.id);
    } else {
      const killer =
        pickPriorityHater(spotters, climber) ??
        pickPriorityHater(watchers, climber) ??
        pickRandom(spotters);
      const blow = generateKillBlowMessage(
        killer,
        climber,
        WEAPONS[killer.weaponId] || WEAPONS.fists,
        { arenaThemeId: state.config.arenaThemeId }
      );
      maybeRecordGruesomeKillBadDeed(killer, climber, blow);
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${climber.name} tries to slip down from ${nightEndTerrain.perchUpPhrase} in the dark, but ${formatTributeNames(spotters)} ${pv(spotters, 'catches', 'catch')} ${getPronouns(climber).obj}! ${blow.message}`,
        involvedIds: [climber.id, killer.id],
      });
      killTribute(state, climber, blow.causeOfDeath, phaseLabel, logs, killer.id);
      lootDefeatedLosers(state, watchers, [climber], logs, phaseLabel);
      clearTreeStandoff(state, standoff.id);
    }
  }
}

export function pickEncounteredPartyInArea(
  location: LocationId,
  otherPartiesInArea: TributeState[][],
  tributeEncounterChance = 0.1,
  nightFireOptions?: NightFireEncounterOptions,
  actorEncounterMultiplier = 1.0
): TributeState[] | null {
  const aliveOtherParties = otherPartiesInArea
    .map((cand) => cand.filter((c) => c.alive))
    .filter((cand) => cand.length > 0);
  if (aliveOtherParties.length === 0) return null;

  const allOtherTributes = aliveOtherParties.flat();
  if (allOtherTributes.length === 0) return null;

  const fogMultiplier = nightFireOptions?.isFoggy ? 0.5 : 1.0;

  const hasNightWeights = Boolean(nightFireOptions?.isNight);
  const hasMutteringWeights = Boolean(
    nightFireOptions?.mutteringTributeIds &&
      nightFireOptions.mutteringTributeIds.size > 0
  );
  const hasCamoWeights = allOtherTributes.some((t) => Boolean(t.isCamouflaged));
  const hasRivalWeights = Boolean(
    nightFireOptions?.rivalTributeIds &&
      nightFireOptions.rivalTributeIds.size > 0
  );

  if (hasNightWeights || hasMutteringWeights || hasCamoWeights || hasRivalWeights) {
    // At night: fire-lit tributes are 2x as likely, non-fire tributes 0.5x (4x ratio).
    // Muttering loudly from insanity: 2x as likely on Day or Night (stacks with night fire weights).
    // Camouflaged solo wounded tributes: 0.5x as likely to be encountered.
    // Active storyline rivals: 2.6x selection weight so bitter feuds collide more often.
    const weights = allOtherTributes.map((t) => {
      let w = 1.0;
      if (hasNightWeights) {
        w *= nightFireOptions!.fireLitTributeIds.has(t.id) ? 2.0 : 0.5;
      }
      if (nightFireOptions?.mutteringTributeIds?.has(t.id)) {
        w *= 2.0;
      }
      if (t.isCamouflaged) {
        w *= 0.5;
      }
      if (nightFireOptions?.rivalTributeIds?.has(t.id)) {
        w *= 2.6;
      }
      return w;
    });
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    const avgWeight = totalWeight / allOtherTributes.length;
    const baseFindChance =
      location === 'cornucopia'
        ? 1.0
        : Math.min(1, tributeEncounterChance * avgWeight);
    const findChance = baseFindChance * fogMultiplier * actorEncounterMultiplier;
    if (!rollChance(findChance)) return null;

    let r = Math.random() * totalWeight;
    let pickedTribute = allOtherTributes[allOtherTributes.length - 1];
    for (let i = 0; i < allOtherTributes.length; i++) {
      r -= weights[i];
      if (r <= 0) {
        pickedTribute = allOtherTributes[i];
        break;
      }
    }
    return (
      aliveOtherParties.find((cand) =>
        cand.some((c) => c.id === pickedTribute.id)
      ) ?? null
    );
  }

  const baseFindChance = location === 'cornucopia' ? 1.0 : tributeEncounterChance;
  const findChance = baseFindChance * fogMultiplier * actorEncounterMultiplier;
  if (!rollChance(findChance)) return null;

  const pickedTribute = pickRandom(allOtherTributes);
  return (
    aliveOtherParties.find((cand) =>
      cand.some((c) => c.id === pickedTribute.id)
    ) ?? null
  );
}

export interface RandomEncounterStepResult {
  skipFoodHunting: boolean;
  forcedMutualSpot: boolean;
  hasTrackerJackers: boolean;
  avoidTargetIds?: string[];
  queuedCampEncounter?: {
    defenders: TributeState[];
    campTeamId: string | null;
    allOwners: TributeState[];
  };
}

function tryDetonateCampMines(
  state: EngineState,
  attackers: TributeState[],
  allOwners: TributeState[],
  liveDefenders: TributeState[],
  campTeamId: string | null,
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  const livingAttackers = attackers.filter((a) => a.alive);
  if (livingAttackers.length === 0 || allOwners.length === 0) return false;
  const rangedCandidates = livingAttackers.filter(
    (m) =>
      WEAPONS[m.weaponId]?.style === 'ranged' ||
      WEAPONS[m.weaponId]?.style === 'thrown' ||
      m.weaponId === 'rock'
  );
  if (rangedCandidates.length === 0) return false;

  const maxInt = Math.max(...rangedCandidates.map((m) => m.int));
  const saboteur = pickRandom(rangedCandidates.filter((m) => m.int === maxInt));
  if (!rollChance(getAnimalOrPerceptionCheckProbability(saboteur.int))) {
    return false;
  }

  // Clear camp mines trap
  clearPartyTrap(state, allOwners);
  if (campTeamId && state.teams[campTeamId]) {
    state.teams[campTeamId].trap = null;
    state.teams[campTeamId].trapOwnerId = null;
    state.teams[campTeamId].trapDormant = false;
  }

  // Destroy all supplies belonging to the camp owners
  for (const owner of allOwners) {
    owner.treatedFood = 0;
    owner.untreatedFood = 0;
    owner.untreatedGrooslingFood = 0;
    owner.treatedWater = 0;
    owner.untreatedWater = 0;
    owner.bandages = 0;
    owner.medicinalHerbs = 0;
    owner.antipsychotics = 0;
    owner.ointment = 0;
    owner.antibiotics = 0;
    owner.nightlockBerries = 0;
  }

  const wepName = (WEAPONS[saboteur.weaponId]?.name ?? 'ranged weapon').toLowerCase();
  const ownerLabel =
    campTeamId && state.teams[campTeamId]
      ? `${state.tributes[state.teams[campTeamId].leaderId]?.name ?? allOwners[0].name}'s team`
      : formatTributeNames(allOwners);
  const sp = getPronouns(saboteur);

  saboteur.hasConcussionHearingLoss = true;
  recordBadDeed(
    saboteur,
    allOwners,
    `Detonated camp mines to destroy ${ownerLabel}'s supplies`
  );
  logs.push({
    id: nextId('log'),
    category: 'combat',
    text: `Spotting the ring of mines around ${ownerLabel}'s camp, ${saboteur.name} uses ${sp.poss} ${wepName} from a distance to set off the mines in a massive chain reaction—obliterating all of ${ownerLabel}'s supplies! The shockwave leaves ${saboteur.name} with a minor concussion and partial hearing loss.`,
    involvedIds: [
      saboteur.id,
      ...liveDefenders.map((d) => d.id),
      ...allOwners.map((o) => o.id),
    ],
  });

  // Resolve fate of any guards at camp: 1/3 die, 1/3 wound, 1/3 unharmed
  for (const guard of liveDefenders) {
    if (!guard.alive) continue;
    recordHazardEncounter(guard);
    const r = Math.random();
    if (r < 1 / 3) {
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `Caught inside the exploding camp, ${guard.name} is killed in the blast triggered by ${saboteur.name}!`,
        involvedIds: [saboteur.id, guard.id],
      });
      killTribute(
        state,
        guard,
        `killed when ${saboteur.name} detonated the camp mines`,
        phaseLabel,
        logs,
        saboteur.id
      );
    } else if (r < 2 / 3) {
      const bp = chooseWoundBodyPart(guard);
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `Thrown back by the camp explosion set off by ${saboteur.name}, ${guard.name} suffers a serious ${bp} wound!`,
        involvedIds: [saboteur.id, guard.id],
      });
      applyCriticalInjury(
        state,
        guard,
        {
          id: nextId('inj'),
          kind: 'wound',
          bodyPart: bp,
          woundType: 'burn',
          isBlunt: false,
          isBandaged: false,
          halfDaysUnbandaged: 0,
          daysRemaining: getWoundDuration(guard.initialStr),
          causedById: saboteur.id,
          causedByName: saboteur.name,
        },
        logs,
        phaseLabel
      );
    } else {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `${guard.name} dives clear of the camp explosion just in time and escapes unharmed.`,
        involvedIds: [guard.id],
      });
    }
  }

  return true;
}

function resolveWildlifeCombat(
  state: EngineState,
  activeParty: TributeState[],
  animalKind: 'boar' | 'bear' | 'dire_wolf',
  animalScore: number,
  logs: LogEntry[],
  phaseLabel: string,
  wildlifeDef?: {
    name: string;
    encounterVerb: string;
    deathCause: string;
    meatLbs: number;
    specialTrait?: 'constrict' | 'pounce' | 'frost_bite';
  }
): boolean {
  const remaining = activeParty.filter((m) => m.alive);
  if (remaining.length === 0) return false;
  const theme = getArenaTheme(state.config.arenaThemeId);
  const resolvedDef =
    wildlifeDef ??
    (animalKind === 'boar'
      ? theme.hostileWildlife.boar
      : animalKind === 'bear'
      ? theme.hostileWildlife.bear
      : undefined);
  const bloodMoonApex = theme.hostileWildlife.bloodMoonApex;
  const animalLabel =
    animalKind === 'dire_wolf'
      ? bloodMoonApex.bloodCrazedLabel
      : resolvedDef?.name ?? theme.hostileWildlife.bear.name;
  const specialTrait = animalKind === 'dire_wolf' ? undefined : resolvedDef?.specialTrait;
  let animalAlive = true;

  beginDeferredRespects(state);
  try {
  while (remaining.length > 0 && animalAlive) {
    const curN = remaining.length;
    const fighterIdx = randInt(0, curN - 1);
    const fighter = remaining[fighterIdx];
    const baseScores = remaining.map((m) => getCombatScore(m));
    const totalSum = baseScores.reduce((a, b) => a + b, 0);
    const allyBonus = curN > 1 ? (totalSum - baseScores[fighterIdx]) / curN : 0;
    const fighterScore = baseScores[fighterIdx] + allyBonus;

    const diff = fighterScore - animalScore;
    const tributeWins = rollChance(getWinProbability(diff));
    const winnerDiff = tributeWins ? diff : -diff;
    const woundProb = getWoundProbability(winnerDiff);

    if (tributeWins) {
      animalAlive = false;
      recordRandomEnemyKill(fighter, animalLabel, 1);
      if (animalKind === 'bear') {
        fighter.stats.killedBear = true;
      }
      if (animalKind === 'dire_wolf') {
        // Every living member on the team that slays a Dire Wolf gets credit!
        for (const m of activeParty) {
          if (m.alive) {
            m.stats.killedDireWolf = true;
          }
        }
        state.achievementFlags.direWolfSlain = true;
        state.direWolvesSlain = (state.direWolvesSlain ?? 0) + 1;
      }
      const partyNames = formatTributeNames(remaining);
      const wep = WEAPONS[fighter.weaponId] || WEAPONS.fists;
      const powerProfile = resolveActivePowerProfile(fighter, wep, state.config.arenaThemeId);
      const fp = getPronouns(fighter);
      const killLine =
        remaining.length === 1
          ? powerProfile
            ? `${fighter.name} fights off the ${animalLabel} and brings it down with ${fp.poss} ${powerProfile.attackNoun}!`
            : `${fighter.name} fights off the ${animalLabel} and brings it down with ${fighter.weaponId === 'fists' ? `${fp.poss} bare hands` : formatWeaponWithArticle(wep.id)}!`
          : powerProfile
          ? `${partyNames} team up against the ${animalLabel}, and ${fighter.name} finishes it off with ${fp.poss} ${powerProfile.attackNoun}!`
          : `${partyNames} team up against the ${animalLabel}, and ${fighter.name} lands the killing blow!`;
      const animalMeatLbs =
        animalKind === 'dire_wolf'
          ? bloodMoonApex.meatLbs
          : resolvedDef?.meatLbs ?? (animalKind === 'boar' ? 80 : 120);
      const aliveForMeat = activeParty.filter((m) => m.alive);
      let meatSentence = '';
      if (animalMeatLbs > 0) {
        const dist = distributeMeatLbsToParty(aliveForMeat, animalMeatLbs, false);
        if (dist.distributed === 0) {
          meatSentence =
            aliveForMeat.length === 1
              ? `${aliveForMeat[0].name}'s pack is already full, so the ${animalMeatLbs} lbs of meat is left behind.`
              : `Their packs are already full, so the ${animalMeatLbs} lbs of meat is left behind.`;
        } else if (dist.discarded > 0) {
          const distUnit = dist.distributed === 1 ? 'lb' : 'lbs';
          const discUnit = dist.discarded === 1 ? 'lb' : 'lbs';
          meatSentence =
            aliveForMeat.length === 1
              ? `${aliveForMeat[0].name} packs away ${dist.distributed} ${distUnit} of the ${animalMeatLbs} lbs of meat, discarding the remaining ${dist.discarded} ${discUnit}.`
              : `They harvest ${dist.distributed} ${distUnit} of the ${animalMeatLbs} lbs of meat to fill their packs, leaving ${dist.discarded} ${discUnit} behind.`;
        } else if (dist.allFull) {
          meatSentence = `The ${animalMeatLbs} lbs of fresh meat fills ${aliveForMeat.length === 1 ? `${aliveForMeat[0].name}'s pack` : 'everyone’s packs'} to capacity.`;
        } else {
          meatSentence =
            aliveForMeat.length === 1
              ? `${aliveForMeat[0].name} packs away all ${animalMeatLbs} lbs of fresh meat.`
              : `They split all ${animalMeatLbs} lbs of fresh meat among the group.`;
        }
      }
      if (animalMeatLbs === 0 && theme.id === 'nutcracker_kingdom') {
        const enemyTag =
          animalKind === 'dire_wolf'
            ? 'Mouse King Vanguard'
            : animalKind === 'boar'
            ? 'Mouse King Grenadier'
            : 'Clockwork Toy Bear';
        for (const m of remaining) {
          m.randomEnemyKills = (m.randomEnemyKills ?? 0) + 1;
          if (!m.randomEnemyKillsByType) m.randomEnemyKillsByType = {};
          m.randomEnemyKillsByType[enemyTag] = (m.randomEnemyKillsByType[enemyTag] ?? 0) + 1;
          if (m.biomeState) {
            m.biomeState.windUpTension = Math.min(100, (m.biomeState.windUpTension ?? 75) + 25);
          }
        }
        meatSentence = `From the shattered brass gears and fallen pack, ${
          remaining.length === 1 ? remaining[0].name : 'the group'
        } salvages spare clockwork springs (+25% Wind-Up Tension).`;
      }
      logs.push({
        id: nextId('log'),
        category: 'wildlife',
        text: meatSentence ? `${killLine} ${meatSentence}` : killLine,
        involvedIds: remaining.map((m) => m.id),
      });

      if (woundProb > 0 && rollChance(woundProb)) {
        const scratchVictim = pickRandom(remaining);
        const bp = chooseWoundBodyPart(scratchVictim);
        const isConstrict = specialTrait === 'constrict';
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text: isConstrict
            ? `Before dying, the ${animalLabel} whips its massive coils around ${scratchVictim.name}, fracturing ${getPronouns(scratchVictim).poss} ${bp}!`
            : `During the struggle, the ${animalLabel} gashes ${scratchVictim.name}'s ${bp} before dying.`,
          involvedIds: [scratchVictim.id],
        });
        applyCriticalInjury(
          state,
          scratchVictim,
          {
            id: nextId('inj'),
            kind: 'wound',
            bodyPart: bp,
            woundType: isConstrict ? 'broken bone' : 'cut',
            isBlunt: isConstrict,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: getWoundDuration(scratchVictim.initialStr),
          },
          logs,
          phaseLabel
        );
      }

      return true;
    } else {
      const survivesWounded = woundProb > 0 && rollChance(woundProb);
      remaining.splice(fighterIdx, 1);
      if (survivesWounded) {
        const bp = chooseWoundBodyPart(fighter);
        const fp = getPronouns(fighter);
        const isConstrict = specialTrait === 'constrict';
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text: isConstrict
            ? `The ${animalLabel} wraps crushing coils around ${fighter.name}, fracturing ${fp.poss} ${bp} before ${fp.subj} wrenches free!`
            : specialTrait === 'pounce'
            ? `Leaping with blinding speed, the ${animalLabel} rakes ${fighter.name} across the ${bp}, knocking ${fp.obj} out of the fight!`
            : animalKind === 'boar'
            ? `The ${animalLabel} ${resolvedDef?.encounterVerb ?? theme.hostileWildlife.boar.encounterVerb} ${fighter.name} in the ${bp} before ${fp.subj} can scramble away!`
            : animalKind === 'dire_wolf'
            ? `The ${animalLabel} ${bloodMoonApex.woundVerb} ${fighter.name}'s ${bp}, knocking ${fp.obj} out of the fight!`
            : `The ${animalLabel} ${resolvedDef?.encounterVerb ?? theme.hostileWildlife.bear.encounterVerb} ${fighter.name} across the ${bp}, knocking ${fp.obj} out of the fight!`,
          involvedIds: [fighter.id],
        });
        applyCriticalInjury(
          state,
          fighter,
          {
            id: nextId('inj'),
            kind: 'wound',
            bodyPart: bp,
            woundType: isConstrict ? 'broken bone' : 'cut',
            isBlunt: isConstrict,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: getWoundDuration(fighter.initialStr),
          },
          logs,
          phaseLabel
        );
      } else {
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text:
            animalKind === 'boar'
              ? `The ${animalLabel} charges and kills ${fighter.name}!`
              : animalKind === 'dire_wolf'
              ? `The ${animalLabel} lunges at ${fighter.name}'s throat and tears ${getPronouns(fighter).obj} apart!`
              : `The ${animalLabel} overpowers ${fighter.name} and kills ${getPronouns(fighter).obj}!`,
          involvedIds: [fighter.id],
        });
        killTribute(
          state,
          fighter,
          animalKind === 'dire_wolf'
            ? bloodMoonApex.deathCause
            : resolvedDef?.deathCause ??
              (animalKind === 'boar'
                ? theme.hostileWildlife.boar.deathCause
                : theme.hostileWildlife.bear.deathCause),
          phaseLabel,
          logs
        );
      }
    }
  }

  return false;
  } finally {
    endDeferredRespectsAndFlush(state, logs);
  }
}

export function resolveRandomEncounterForParty(
  state: EngineState,
  party: TributeState[],
  preRoll: RandomEncounterPreRoll,
  logs: LogEntry[],
  phaseLabel: string
): RandomEncounterStepResult {
  let skipFoodHunting = false;
  let forcedMutualSpot = false;
  let hasTrackerJackers = false;
  let avoidTargetIds: string[] | undefined;
  let queuedCampEncounter: RandomEncounterStepResult['queuedCampEncounter'];

  const activeParty = party.filter((p) => p.alive);
  if (state.gameOver || activeParty.length === 0 || !preRoll.occurred) {
    return { skipFoodHunting, forcedMutualSpot, hasTrackerJackers, avoidTargetIds };
  }

  const theme = getArenaTheme(state.config.arenaThemeId);
  const biomeId = theme.id;

  // Monster-Tamer Wilderness: Wild Monsters, Rare Syndicate Rocketeers, and Blood-Pit Gym Leaders!
  if (
    preRoll.kind === 'monster_wild' ||
    preRoll.kind === 'monster_rocketeer' ||
    preRoll.kind === 'monster_gym'
  ) {
    const actor = pickRandom(activeParty);
    const killCb = (victim: TributeState, cause: string, killerId?: string | null) => {
      killTribute(state, victim, cause, phaseLabel, logs, killerId ?? undefined);
    };
    if (preRoll.kind === 'monster_gym') {
      // Gym Wardens are strictly 1v1 solo challenges — teammates are NOT allowed to help!
      const gymTriggered = runGymLeaderEncounter(state, actor, logs, () => nextId('log'), killCb);
      if (!gymTriggered) {
        // Already beat this sector's Gym Leader -> fall back to a team-assisted wild monster encounter!
        runWildMonsterEncounter(state, actor, logs, () => nextId('log'), killCb, activeParty);
      }
    } else if (preRoll.kind === 'monster_rocketeer') {
      runRocketeerEncounter(state, actor, logs, () => nextId('log'), killCb, activeParty);
    } else {
      runWildMonsterEncounter(state, actor, logs, () => nextId('log'), killCb, activeParty);
    }
    // If any teammate fell during a Gym Warden duel or monster mutiny, let surviving teammates recover their gear, monsters & orbs!
    const fallenAllies = activeParty.filter((m) => !m.alive);
    const livingAllies = activeParty.filter((m) => m.alive);
    if (fallenAllies.length > 0 && livingAllies.length > 0) {
      lootDefeatedLosers(state, livingAllies, fallenAllies, logs, phaseLabel, {
        fromTeammates: true,
      });
    }
    return { skipFoodHunting, forcedMutualSpot, hasTrackerJackers, avoidTargetIds };
  }

  // Halo Ring: Single-Faction Covenant / Flood / Sentinel Squad Encounters (every member rolls; full group fights together!)
  if (preRoll.kind === 'halo_enemy') {
    const killCb = (victim: TributeState, cause: string, killerId?: string | null) => {
      killTribute(state, victim, cause, phaseLabel, logs, killerId ?? undefined);
    };
    const woundCb = (victim: TributeState, woundDesc: string, isSevere: boolean) => {
      const bp = chooseWoundBodyPart(victim);
      applyCriticalInjury(
        state,
        victim,
        {
          id: nextId('inj'),
          kind: 'wound',
          woundType: isSevere ? 'plasma burn' : 'battle wound',
          bodyPart: bp,
          daysRemaining: getWoundDuration(victim.initialStr),
          causedByName: woundDesc,
        },
        logs,
        phaseLabel
      );
    };
    runHaloEnemyEncounterForParty(
      state,
      activeParty,
      logs,
      () => nextId('log'),
      killCb,
      woundCb
    );
    return { skipFoodHunting, forcedMutualSpot, hasTrackerJackers, avoidTargetIds };
  }

  if (preRoll.kind === 'biome_unique_hazard') {
    const handled = runUniqueBiomeHazard(state, activeParty, logs, {
      kill: (victim, cause, killerId) =>
        killTribute(state, victim, cause, phaseLabel, logs, killerId ?? undefined),
      injure: (victim, kind, makeText) => {
        const bp = chooseWoundBodyPart(victim);
        const msg = makeText(bp);
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          locationId: victim.location,
          text: msg,
          involvedIds: [victim.id],
        });
        if (kind === 'poison') {
          applyCriticalInjury(
            state,
            victim,
            {
              id: nextId('inj'),
              kind: 'poison',
              daysRemaining: 2,
              causedByName: 'environmental toxin',
              poisonStatPenalties: ['str', 'dex'],
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        } else if (kind === 'hypothermia') {
          applyCriticalInjury(
            state,
            victim,
            {
              id: nextId('inj'),
              kind: 'illness',
              illnessSubtype: 'hypothermia',
              daysRemaining: 2,
              causedByName: 'severe cold exposure',
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        } else {
          applyCriticalInjury(
            state,
            victim,
            {
              id: nextId('inj'),
              kind: 'wound',
              bodyPart: bp,
              woundType:
                kind === 'burn' ? 'burn' : kind === 'blunt' ? 'blunt trauma' : 'laceration',
              isBlunt: kind === 'blunt',
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: getWoundDuration(victim.initialStr),
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        }
      },
      makeLogId: () => nextId('log'),
    });
    if (handled) {
      return { skipFoodHunting, forcedMutualSpot, hasTrackerJackers, avoidTargetIds };
    }
  }

  if (preRoll.kind === 'jabber_jays') {
    const pNames = formatTributeNames(activeParty);
    const prevDeferMed = state.deferImmediateMedicalTreatment;
    state.deferImmediateMedicalTreatment = true;
    try {
    if (biomeId === 'desert') {
      // Wholly new Desert Hazard: Blistering Heat Mirage
      forcedMutualSpot = true;
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `Shimmering heat distortion ripples across the desert horizon, conjuring a blinding heat mirage of turquoise water ahead of ${pNames}!`,
        involvedIds: activeParty.map((p) => p.id),
      });
      for (const p of activeParty) {
        if (!p.alive) continue;
        recordHazardEncounter(p);
        if (rollChance(getAnimalOrPerceptionCheckProbability(p.int))) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${p.name} sees through the shimmering desert mirage and keeps ${getPronouns(p).poss} bearings.`,
            involvedIds: [p.id],
          });
        } else {
          let lostWater = false;
          if (p.untreatedWater >= 0.5) {
            p.untreatedWater = Math.max(0, p.untreatedWater - 0.5);
            lostWater = true;
          } else if (p.treatedWater >= 0.5) {
            p.treatedWater = Math.max(0, p.treatedWater - 0.5);
            lostWater = true;
          }
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: lostWater
              ? `${p.name} chases the phantom oasis across the scorching flats, wasting half a gallon of water and reeling from heat delirium!`
              : `${p.name} stumbles miles off course chasing the phantom oasis across the scorching flats, reeling from heat delirium!`,
            involvedIds: [p.id],
          });
          addInsanityPoints(
            state,
            p,
            1,
            `${p.name} hallucinates wildly in a blistering desert heat mirage`,
            logs,
            phaseLabel,
            undefined,
            true
          );
        }
      }
    } else if (biomeId === 'tundra') {
      // Wholly new Tundra Hazard: Subzero Whiteout Delirium
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `A sudden subzero whiteout squall swallows ${pNames}, erasing every landmark in screaming wind and blinding snow!`,
        involvedIds: activeParty.map((p) => p.id),
      });
      for (const p of activeParty) {
        if (!p.alive) continue;
        recordHazardEncounter(p);
        const insulated =
          p.armorId === 'thermal_parka' ||
          p.armorId === 'pelt_armor' ||
          p.armorId === 'fur_brigandine';
        if (rollChance(getAnimalOrPerceptionCheckProbability(p.int))) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${p.name} crouches behind a snowbank and anchors ${getPronouns(p).poss} bearings until the whiteout clears.`,
            involvedIds: [p.id],
          });
        } else {
          addInsanityPoints(
            state,
            p,
            1,
            `${p.name} suffers sensory-deprivation panic in a subzero tundra whiteout`,
            logs,
            phaseLabel,
            undefined,
            true
          );
          if (p.alive && !insulated && rollChance(0.4)) {
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text: `Disoriented in the freezing whiteout, ${p.name} loses feeling in ${getPronouns(p).poss} extremities and develops hypothermia!`,
              involvedIds: [p.id],
            });
            applyCriticalInjury(
              state,
              p,
              {
                id: nextId('inj'),
                kind: 'illness',
                illnessSubtype: 'hypothermia',
                daysRemaining: 2,
              },
              logs,
              phaseLabel,
              undefined,
              true
            );
          } else if (p.alive && (p.treatedFood >= 2 || p.untreatedFood >= 2)) {
            if (p.untreatedFood >= 2) p.untreatedFood -= 2;
            else p.treatedFood -= 2;
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text: `Stumbling blindly through the snowdrifts, ${p.name} drops 2 lbs of rations in the whiteout!`,
              involvedIds: [p.id],
            });
          }
        }
      }
    } else if (biomeId === 'jungle') {
      // Wholly new Jungle Hazard: Hallucinogenic Canopy Spore Cloud
      forcedMutualSpot = true;
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `Swollen crimson canopy fungi rupture overhead, engulfing ${pNames} in a sweet, glowing hallucinogenic spore cloud!`,
        involvedIds: activeParty.map((p) => p.id),
      });
      for (const p of activeParty) {
        if (!p.alive) continue;
        recordHazardEncounter(p);
        if (rollChance(getAnimalOrPerceptionCheckProbability(p.int))) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${p.name} clamps a hand over ${getPronouns(p).poss} mouth and sprints upwind out of the glowing spore cloud.`,
            involvedIds: [p.id],
          });
        } else {
          addInsanityPoints(
            state,
            p,
            1,
            `${p.name} inhales hallucinogenic jungle spores`,
            logs,
            phaseLabel,
            undefined,
            true
          );
          if (p.alive && rollChance(0.35)) {
            const poisonStats = shuffle<StatKey>(['str', 'dex', 'int', 'cha']).slice(0, 2) as [
              StatKey,
              StatKey,
            ];
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text: `The psychoactive jungle spores flood ${p.name}'s lungs with neurotoxin, poisoning ${getPronouns(p).obj}!`,
              involvedIds: [p.id],
            });
            applyCriticalInjury(
              state,
              p,
              {
                id: nextId('inj'),
                kind: 'poison',
                daysRemaining: Math.max(1, 3 - p.initialStr * 0.5),
                poisonStatPenalties: poisonStats,
              },
              logs,
              phaseLabel,
              undefined,
              true
            );
          }
        }
      }
    } else if (biomeId === 'ruins') {
      // Wholly new Ruins Hazard: Corrupted Capitol Siren Broadcast
      forcedMutualSpot = true;
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `Shattered Capitol street loudspeakers suddenly shriek to life above ${pNames}, blasting ear-splitting peacekeeping sirens and distorted static across the block!`,
        involvedIds: activeParty.map((p) => p.id),
      });
      for (const p of activeParty) {
        if (!p.alive) continue;
        recordHazardEncounter(p);
        if (p.isCamouflaged) {
          p.isCamouflaged = false;
        }
        if (rollChance(getAnimalOrPerceptionCheckProbability(p.int))) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${p.name} tears out a sparking speaker relay and ducks into a side alley before the noise compromises ${getPronouns(p).poss} nerves.`,
            involvedIds: [p.id],
          });
        } else {
          addInsanityPoints(
            state,
            p,
            1,
            `${p.name} is rattled by the deafening corrupted Capitol siren broadcast`,
            logs,
            phaseLabel,
            undefined,
            true
          );
        }
      }
    } else {
      // Classic Temperate Arena: iconic Jabber Jays (untouched)
      forcedMutualSpot = true;
      const jayName = theme.hazards.jabberJaysName;
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `A flock of ${jayName} circles ${pNames}, mimicking the agonizing screams of loved ones.`,
        involvedIds: activeParty.map((p) => p.id),
      });
      for (const p of activeParty) {
        if (p.alive) {
          recordHazardEncounter(p);
          if (biomeId === 'moor' && (p.hasWardingCharm || p.biomeCraftedPerk === 'hazard_ward')) {
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text: `WARDING IRON CHARM: ${p.name} clutches ${getPronouns(p).poss} iron ward, tuning out the ${jayName} without losing composure!`,
              involvedIds: [p.id],
            });
            continue;
          }
          addInsanityPoints(
            state,
            p,
            1,
            `${p.name} is tormented by the ${jayName}' mimicry`,
            logs,
            phaseLabel,
            undefined,
            true
          );
        }
      }
    }
    } finally {
      state.deferImmediateMedicalTreatment = prevDeferMed;
    }
    tryTreatAllCriticalInjuriesImmediate(
      state,
      activeParty.filter((p) => p.alive),
      logs,
      phaseLabel
    );
    if (preRoll.gamemakerForced && !preRoll.isGood) {
      for (const m of activeParty) {
        if (m.alive) m.survivedGamemakerThreat = true;
      }
    }
    return { skipFoodHunting, forcedMutualSpot, hasTrackerJackers };
  }

  if (preRoll.kind === 'tracker_jackers') {
    if (biomeId === 'classic' || biomeId === 'jungle') {
      // Classic & Jungle retain authentic Tracker Jacker hive-drop & nest mechanics
      hasTrackerJackers = true;
      return { skipFoodHunting, forcedMutualSpot, hasTrackerJackers };
    }

    const pNames = formatTributeNames(activeParty);
    const prevDeferMed = state.deferImmediateMedicalTreatment;
    state.deferImmediateMedicalTreatment = true;
    try {
    if (biomeId === 'desert') {
      // Wholly new Desert Hazard: Blinding Alkali Dust Devil
      forcedMutualSpot = true;
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `A shrieking alkali dust devil spins violently out of nowhere, engulfing ${pNames} in razor-sharp desert grit!`,
        involvedIds: activeParty.map((p) => p.id),
      });
      for (const p of [...activeParty]) {
        if (!p.alive) continue;
        recordHazardEncounter(p);
        if (p.isCamouflaged) p.isCamouflaged = false;
        const d = Math.max(-4, Math.min(4, p.dex));
        const deathChance = Math.max(0, (3 - d) * 0.035);
        const cleanChance = d <= -2 ? 0.05 : 0.28 + d * 0.12;
        const r = Math.random();
        if (r < deathChance) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `Hurled blindly by the roaring dust devil, ${p.name} slams skull-first into jagged canyon rock and dies!`,
            involvedIds: [p.id],
          });
          killTribute(state, p, 'killed in a blinding alkali dust devil', phaseLabel, logs);
        } else if (r < deathChance + cleanChance) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${p.name} dives behind a sandstone boulder and shields ${getPronouns(p).poss} eyes until the dust devil passes unharmed.`,
            involvedIds: [p.id],
          });
        } else if (getTotalWater(p) >= 0.5 && rollChance(0.5)) {
          const drain = Math.min(1, getTotalWater(p));
          const takeUntreated = Math.min(drain, p.untreatedWater);
          p.untreatedWater = Math.max(0, p.untreatedWater - takeUntreated);
          const rem = drain - takeUntreated;
          if (rem > 0) p.treatedWater = Math.max(0, p.treatedWater - rem);
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `Battered by the scouring alkali vortex, ${p.name} escapes alive—but ${getPronouns(p).poss} canteen cracks open, spilling ${drain} gal of water into the sand!`,
            involvedIds: [p.id],
          });
        } else {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${p.name} fights clear of the blinding dust devil, choking on caustic alkali dust and contracting valley fever!`,
            involvedIds: [p.id],
          });
          applyCriticalInjury(
            state,
            p,
            {
              id: nextId('inj'),
              kind: 'illness',
              illnessSubtype: 'valley fever',
              daysRemaining: 2,
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        }
      }
    } else if (biomeId === 'tundra') {
      // Wholly new Tundra Hazard: Shattering Icicle Ambush
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `A sharp thermal crack echoes overhead as a volley of razor-tipped glacial icicles shears loose straight above ${pNames}!`,
        involvedIds: activeParty.map((p) => p.id),
      });
      for (const p of [...activeParty]) {
        if (!p.alive) continue;
        recordHazardEncounter(p);
        const d = Math.max(-4, Math.min(4, p.dex));
        const deathChance = Math.max(0, (3 - d) * 0.035);
        const cleanChance = d <= -2 ? 0.05 : 0.28 + d * 0.12;
        const r = Math.random();
        if (r < deathChance) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${p.name} cannot dive clear in time and is fatally impaled by a falling glacial ice spire!`,
            involvedIds: [p.id],
          });
          killTribute(state, p, 'impaled by a shattering glacial icicle', phaseLabel, logs);
        } else if (r < deathChance + cleanChance) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${p.name} rolls sideways through the snow just as spears of jagged ice shatter harmlessly behind ${getPronouns(p).obj}.`,
            involvedIds: [p.id],
          });
        } else {
          if (p.isCamouflaged) p.isCamouflaged = false;
          const bp = chooseWoundBodyPart(p);
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `Falling shards of glacial ice slice into ${p.name}'s ${bp}, leaving a bleeding puncture wound!`,
            involvedIds: [p.id],
          });
          applyCriticalInjury(
            state,
            p,
            {
              id: nextId('inj'),
              kind: 'wound',
              bodyPart: bp,
              woundType: 'puncture',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: getWoundDuration(p.initialStr),
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        }
      }
    } else if (biomeId === 'ruins') {
      // Wholly new Ruins Hazard: Automated Capitol Sentry Turret
      forcedMutualSpot = true;
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `A concealed Capitol sentry turret whirs awake from a shattered alley bunker, locking its laser sight onto ${pNames}!`,
        involvedIds: activeParty.map((p) => p.id),
      });
      for (const p of [...activeParty]) {
        if (!p.alive) continue;
        recordHazardEncounter(p);
        if (p.isCamouflaged) p.isCamouflaged = false;
        const bestStat = Math.max(-4, Math.min(4, Math.max(p.dex, p.int)));
        const deathChance = Math.max(0, (3 - bestStat) * 0.04);
        const cleanChance = bestStat <= -2 ? 0.05 : 0.3 + bestStat * 0.12;
        const r = Math.random();
        if (r < deathChance) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `Caught in the open street, ${p.name} is shredded by a burst of flechette fire from the automated Capitol sentry turret!`,
            involvedIds: [p.id],
          });
          killTribute(state, p, 'gunned down by an automated Capitol sentry turret', phaseLabel, logs);
        } else if (r < deathChance + cleanChance) {
          if (p.int >= 3 && rollChance(0.35)) {
            p.bandages += 1;
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text: `${p.name} blinds the sentry turret's optic sensor with concrete dust, slips past its firing arc, and salvages a field bandage from its housing!`,
              involvedIds: [p.id],
            });
          } else {
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text: `${p.name} vaults behind a reinforced concrete pillar until the sentry turret cycles down untouched.`,
              involvedIds: [p.id],
            });
          }
        } else {
          const bp = chooseWoundBodyPart(p);
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `Sprinting for concrete cover, ${p.name} is clipped in the ${bp} by shrapnel from the sentry turret!`,
            involvedIds: [p.id],
          });
          applyCriticalInjury(
            state,
            p,
            {
              id: nextId('inj'),
              kind: 'wound',
              bodyPart: bp,
              woundType: 'puncture',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: getWoundDuration(p.initialStr),
            },
            logs,
            phaseLabel,
            undefined,
            true
          );
        }
      }
    }
    } finally {
      state.deferImmediateMedicalTreatment = prevDeferMed;
    }

    tryTreatAllCriticalInjuriesImmediate(
      state,
      activeParty.filter((p) => p.alive),
      logs,
      phaseLabel
    );

    if (preRoll.gamemakerForced && !preRoll.isGood) {
      for (const m of activeParty) {
        if (m.alive) m.survivedGamemakerThreat = true;
      }
    }
    return { skipFoodHunting, forcedMutualSpot, hasTrackerJackers };
  }

  const noWildNatureSupplyBiomes = new Set([
    'star_trek_enterprise',
    'sinking_ocean_liner',
    'alcatraz_prison',
    'abandoned_waterpark',
    'fnaf_pizzeria',
    'godzilla_tokyo',
    'batman_gotham',
    'abandoned_subway',
    'green_lantern_oa',
    'matrix_construct',
    'capitol_city',
    'marvel_universe',
    'spiderman_nyc',
    'dc_universe',
    'xmen_mansion',
    'fallout_wasteland',
    'tenth_hunger_games',
    'original_capitol_arena',
    'willy_wonka_factory',
    'labyrinth_maze',
    'orbital_station',
    'hadleys_hope',
    'avp_pyramid',
  ]);
  const isUrbanOrSterileSupply = noWildNatureSupplyBiomes.has(state.config.arenaThemeId ?? '');

  if (preRoll.kind === 'spring_water') {
    for (const p of activeParty) {
      p.treatedWater = 2;
      p.untreatedWater = 0;
    }
    const pNames = formatTributeNames(activeParty);
    const tumblerRef =
      activeParty.length === 1
        ? `${getPronouns(activeParty[0]).poss} water container`
        : 'their water containers';
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: isUrbanOrSterileSupply
        ? pickRandom([
            `${pNames} ${pv(activeParty, 'locates', 'locate')} an unbroken emergency water dispenser and ${pv(activeParty, 'refills', 'refill')} ${tumblerRef} completely.`,
            `${pNames} ${pv(activeParty, 'uncovers', 'uncover')} a sealed case of clean bottled water in a supply closet and ${pv(activeParty, 'tops', 'top')} off ${tumblerRef}.`,
            `${pNames} ${pv(activeParty, 'finds', 'find')} an intact clean-water tap and ${pv(activeParty, 'fills', 'fill')} ${tumblerRef} to the brim.`,
          ])
        : pickRandom([
            `${pNames} ${pv(activeParty, 'discovers', 'discover')} a fresh spring and ${pv(activeParty, 'refills', 'refill')} ${tumblerRef} completely.`,
            `${pNames} ${pv(activeParty, 'stumbles', 'stumble')} upon a clear natural spring and ${pv(activeParty, 'tops', 'top')} off ${tumblerRef} with clean water.`,
            `Following a trickle of cold water, ${pNames} ${pv(activeParty, 'finds', 'find')} a pure spring and ${pv(activeParty, 'fills', 'fill')} ${tumblerRef} to the brim.`,
          ]),
      involvedIds: activeParty.map((p) => p.id),
    });
  } else if (preRoll.kind === 'medicinal_plants') {
    const recognized = activeParty.some(
      (p) => p.medicinalHerbs > 0 || rollChance(getPerceptionProbability(p.int))
    );
    const pNames = formatTributeNames(activeParty);
    if (isUrbanOrSterileSupply) {
      if (recognized) {
        for (const p of activeParty) {
          p.bandages += 1;
          p.ointment = (p.ointment ?? 0) + 1;
        }
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: pickRandom([
            `${pNames} ${pv(activeParty, 'pries', 'pry')} open a wall-mounted first-aid cabinet and ${pv(activeParty, 'packs', 'pack')} sterile bandages and antiseptic ointment.`,
            `${pNames} ${pv(activeParty, 'discovers', 'discover')} an untouched emergency med-locker and ${pv(activeParty, 'stashes', 'stash')} clean trauma dressings and medical salve.`,
            `${pNames} ${pv(activeParty, 'salvages', 'salvage')} a sealed first-aid kit from a maintenance bay, stocking up on bandages and antiseptic ointment.`,
          ]),
          involvedIds: activeParty.map((p) => p.id),
        });
      } else {
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: pickRandom([
            `${pNames} ${pv(activeParty, 'passes', 'pass')} a jammed emergency med-cabinet without noticing the latch hidden behind the debris.`,
            `${pNames} ${pv(activeParty, 'checks', 'check')} a dimly lit supply locker but ${pv(activeParty, 'misses', 'miss')} the sealed first-aid trauma tray tucked on the top shelf.`,
          ]),
          involvedIds: activeParty.map((p) => p.id),
        });
      }
    } else if (recognized) {
      for (const p of activeParty) p.medicinalHerbs += 1;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${pNames} ${pv(activeParty, 'identifies', 'identify')} healing medicinal herbs and ${pv(activeParty, 'packs', 'pack')} them as bandages.`,
          `${pNames} ${pv(activeParty, 'recognizes', 'recognize')} a cluster of soothing medicinal leaves and ${pv(activeParty, 'gathers', 'gather')} them to treat wounds.`,
          `${pNames} ${pv(activeParty, 'harvests', 'harvest')} wild healing herbs from the undergrowth, stashing them for first aid.`,
        ]),
        involvedIds: activeParty.map((p) => p.id),
      });
    } else {
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${pNames} ${pv(activeParty, 'passes', 'pass')} a patch of medicinal plants without recognizing their use.`,
          `${pNames} ${pv(activeParty, 'walks', 'walk')} right past useful healing herbs, mistaking them for ordinary weeds.`,
          `${pNames} ${pv(activeParty, 'inspects', 'inspect')} some unusual plants briefly before moving on, unaware of their healing properties.`,
        ]),
        involvedIds: activeParty.map((p) => p.id),
      });
    }
  } else if (preRoll.kind === 'edible_berries') {
    const recognized = activeParty.some((p) =>
      rollChance(getPerceptionProbability(p.int))
    );
    const collectEdible = (collectors: TributeState[]) => {
      let remaining = 6;
      const ordered = [...collectors].sort(
        (a, b) => getRemainingFoodCapacity(b) - getRemainingFoodCapacity(a)
      );
      while (remaining > 0) {
        const needers = ordered.filter((m) => getRemainingFoodCapacity(m) > 0);
        if (needers.length === 0) break;
        if (remaining >= needers.length) {
          const share = Math.floor(remaining / needers.length);
          let addedPass = 0;
          for (const m of needers) {
            const added = addFoodToTribute(m, share, true);
            addedPass += added;
            remaining -= added;
          }
          if (addedPass === 0) break;
        } else {
          let addedPass = 0;
          for (const m of needers) {
            if (remaining <= 0) break;
            const added = addFoodToTribute(m, 1, true);
            addedPass += added;
            remaining -= added;
          }
          if (addedPass === 0) break;
        }
      }
      if (collectors.every((c) => getTotalFood(c) >= 15)) {
        skipFoodHunting = true;
      }
    };
    const pNames = formatTributeNames(activeParty);
    const edibleForage = theme.hazards.edibleForageName;
    const suspiciousForage = theme.hazards.suspiciousForageName;

    if (recognized) {
      collectEdible(activeParty);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${pNames} ${pv(activeParty, 'recognizes', 'recognize')} a patch of ${edibleForage} and ${pv(activeParty, 'harvests', 'harvest')} 6 lbs of food.`,
          `${pNames} ${pv(activeParty, 'spots', 'spot')} a cluster heavy with ${edibleForage} and ${pv(activeParty, 'gathers', 'gather')} 6 lbs of rations.`,
          `Identifying a patch of ${edibleForage}, ${pNames} ${pv(activeParty, 'gathers', 'gather')} 6 lbs of food.`,
        ]),
        involvedIds: activeParty.map((p) => p.id),
      });
    } else {
      const desperate = activeParty.filter(
        (p) =>
          p.criticalInjuries.some((c) => c.kind === 'starvation') &&
          getTotalFood(p) <= 0
      );
      if (desperate.length > 0) {
        const tester = pickRandom(desperate);
        collectEdible(activeParty);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `Starving, ${tester.name} risks eating unidentified wild forage—it turns out to be ${edibleForage}, and ${activeParty.length > 1 ? 'the team harvests' : `${getPronouns(tester).subj} ${v(tester, 'harvests', 'harvest')}`} 6 lbs of food.`,
          involvedIds: activeParty.map((p) => p.id),
        });
      } else if (theme.hazards.disabledHazards?.includes('poison_berries')) {
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: pickRandom([
            `${pNames} ${pv(activeParty, 'finds', 'find')} unfamiliar supplies and ${pv(activeParty, 'decides', 'decide')} not to risk using them.`,
            `${pNames} ${pv(activeParty, 'inspects', 'inspect')} an unlabeled ration container warily before leaving it behind.`,
            `Unsure whether the scavenged rations are safe, ${pNames} ${pv(activeParty, 'passes', 'pass')} by untouched.`,
          ]),
          involvedIds: activeParty.map((p) => p.id),
        });
      } else {
        const effectiveSuspiciousForage =
          biomeId === 'ancient_egypt' && activeParty[0]?.location !== 'lake'
            ? 'strange pale desert roots'
            : suspiciousForage;
        const suspiciousPron = /\b(?:berries|tins|mushrooms|roots|pods|nuts|leaves)\b/i.test(
          effectiveSuspiciousForage
        )
          ? 'them'
          : 'it';
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: pickRandom([
            `${pNames} ${pv(activeParty, 'finds', 'find')} unfamiliar wild forage and ${pv(activeParty, 'decides', 'decide')} not to risk eating it.`,
            `${pNames} ${pv(activeParty, 'eyes', 'eye')} ${effectiveSuspiciousForage} warily before leaving ${suspiciousPron} behind.`,
            `Unsure whether the wild forage is poisonous, ${pNames} ${pv(activeParty, 'passes', 'pass')} by untouched.`,
          ]),
          involvedIds: activeParty.map((p) => p.id),
        });
      }
    }
  } else if (preRoll.kind === 'poison_berries') {
    const berryName = theme.hazards.poisonBerriesName;
    const suspiciousForage = theme.hazards.suspiciousForageName;
    const recognized =
      state.config.nightlockForAll ||
      activeParty.some(
        (p) =>
          p.knowsNightlock ||
          p.nightlockBerries > 0 ||
          rollChance(getPerceptionProbability(p.int))
      );
    const pNames = formatTributeNames(activeParty);
    if (biomeId === 'desert') {
      // Desert Unique Hazard: Caustic Alkali Brine Seep (tempts thirsty tributes!)
      if (recognized) {
        for (const p of activeParty) p.knowsNightlock = true;
        activeParty[0].nightlockBerries += 1;
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${pNames} ${pv(activeParty, 'spots', 'spot')} a glistening turquoise alkali brine seep, ${pv(activeParty, 'recognizes', 'recognize')} the lethal caustic crust, and carefully ${pv(activeParty, 'collects', 'collect')} a vial of toxin.`,
          involvedIds: activeParty.map((p) => p.id),
        });
      } else {
        const desperate = activeParty.filter(
          (p) =>
            p.criticalInjuries.some((c) => c.kind === 'dehydration' || c.kind === 'starvation') ||
            getTotalWater(p) <= 0.5
        );
        if (desperate.length > 0) {
          const tester = pickRandom(desperate);
          recordHazardEncounter(tester);
          if (rollChance(0.5)) {
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text: `Parched and desperate, ${tester.name} gulps from a shimmering alkali brine seep—the caustic mineral poison kills ${tester.name} within moments!`,
              involvedIds: [tester.id],
            });
            killTribute(state, tester, 'poisoned by a caustic alkali brine seep', phaseLabel, logs);
          } else {
            const poisonStats = shuffle<StatKey>(['str', 'dex', 'int', 'cha']).slice(0, 2) as [
              StatKey,
              StatKey,
            ];
            logs.push({
              id: nextId('log'),
              category: 'hazard',
              text: `Desperate for water, ${tester.name} drinks from a caustic alkali brine seep and collapses retching with severe mineral poisoning!`,
              involvedIds: [tester.id],
            });
            applyCriticalInjury(
              state,
              tester,
              {
                id: nextId('inj'),
                kind: 'poison',
                daysRemaining: Math.max(1, 4 - tester.initialStr * 0.5),
                poisonStatPenalties: poisonStats,
              },
              logs,
              phaseLabel
            );
          }
          const remaining = activeParty.filter((p) => p.alive);
          if (remaining.length > 0) {
            for (const r of remaining) r.knowsNightlock = true;
            remaining[0].nightlockBerries += 1;
          }
        } else {
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${pNames} ${pv(activeParty, 'eyes', 'eye')} a chalky-rimmed desert seep warily and ${pv(activeParty, 'leaves', 'leave')} the strange mineral water untouched.`,
            involvedIds: activeParty.map((p) => p.id),
          });
        }
      }
    } else if (biomeId === 'jungle') {
      // Jungle Unique Hazard: Poison-Dart Frog Hollow & Belladonna
      if (recognized) {
        for (const p of activeParty) p.knowsNightlock = true;
        activeParty[0].nightlockBerries += 1;
        const coater = activeParty.find(
          (p) => canCoatWeaponWithPoison(p.weaponId) && !p.weaponPoisoned
        );
        if (coater) {
          coater.weaponPoisoned = true;
          const wepName = WEAPONS[coater.weaponId]?.name.toLowerCase() ?? 'weapon';
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${pNames} ${pv(activeParty, 'discovers', 'discover')} a hollow teeming with bright poison-dart frogs and ${berryName}; ${coater.name} carefully coats ${getPronouns(coater).poss} ${wepName} in venom and pockets an extra dose!`,
            involvedIds: activeParty.map((p) => p.id),
          });
        } else {
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${pNames} ${pv(activeParty, 'spots', 'spot')} a hollow of neon poison-dart frogs and ${berryName}, carefully harvesting a lethal dose of toxin.`,
            involvedIds: activeParty.map((p) => p.id),
          });
        }
      } else {
        const desperate = activeParty.filter(
          (p) =>
            p.criticalInjuries.some((c) => c.kind === 'starvation') &&
            getTotalFood(p) <= 0
        );
        if (desperate.length > 0) {
          const tester = pickRandom(desperate);
          recordHazardEncounter(tester);
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `Starving, ${tester.name} reaches into a mossy hollow for strange fruit and is fatally poisoned by ${berryName} and dart-frog toxins!`,
            involvedIds: [tester.id],
          });
          killTribute(state, tester, `poisoned by jungle ${berryName}`, phaseLabel, logs);
        } else {
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${pNames} ${pv(activeParty, 'notices', 'notice')} brightly spotted frogs and ${suspiciousForage} in a hollow and wisely ${pv(activeParty, 'backs', 'back')} away.`,
            involvedIds: activeParty.map((p) => p.id),
          });
        }
      }
    } else if (biomeId === 'ruins') {
      // Ruins Unique Hazard: Leaking Chemical Ration Crate
      if (recognized) {
        for (const p of activeParty) p.knowsNightlock = true;
        activeParty[0].nightlockBerries += 1;
        const salvagedFood = addFoodToTribute(activeParty[0], 3, true);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text:
            salvagedFood > 0
              ? `${pNames} ${pv(activeParty, 'pries', 'pry')} open a leaking Capitol ration crate, ${pv(activeParty, 'separates', 'separate')} the corroded ${berryName} for poison, and ${pv(activeParty, 'salvages', 'salvage')} ${salvagedFood} lbs of untainted canned food!`
              : `${pNames} ${pv(activeParty, 'spots', 'spot')} a leaking chemical ration crate and safely ${pv(activeParty, 'collects', 'collect')} a vial of toxic ${berryName}.`,
          involvedIds: activeParty.map((p) => p.id),
        });
      } else {
        const desperate = activeParty.filter(
          (p) =>
            p.criticalInjuries.some((c) => c.kind === 'starvation') &&
            getTotalFood(p) <= 0
        );
        if (desperate.length > 0) {
          const tester = pickRandom(desperate);
          recordHazardEncounter(tester);
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `Desperate from starvation, ${tester.name} eats from a corroded Capitol crate—the ${berryName} are soaked in industrial solvent, killing ${tester.name} within moments!`,
            involvedIds: [tester.id],
          });
          killTribute(state, tester, `poisoned by ${berryName}`, phaseLabel, logs);
          const remaining = activeParty.filter((p) => p.alive);
          if (remaining.length > 0) {
            for (const r of remaining) r.knowsNightlock = true;
            remaining[0].nightlockBerries += 1;
          }
        } else {
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${pNames} ${pv(activeParty, 'inspects', 'inspect')} a stash of ${suspiciousForage} leaking green fluid and ${pv(activeParty, 'leaves', 'leave')} it untouched.`,
            involvedIds: activeParty.map((p) => p.id),
          });
        }
      }
    } else if (recognized) {
      for (const p of activeParty) p.knowsNightlock = true;
      activeParty[0].nightlockBerries += 1;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${pNames} ${pv(activeParty, 'spots', 'spot')} deadly ${berryName} and carefully ${pv(activeParty, 'pockets', 'pocket')} some without eating them.`,
          `${pNames} ${pv(activeParty, 'recognizes', 'recognize')} lethal ${berryName} and ${pv(activeParty, 'tucks', 'tuck')} a handful away for later use.`,
          `Careful not to crush the skins, ${pNames} ${pv(activeParty, 'collects', 'collect')} a small pouch of lethal ${berryName}.`,
        ]),
        involvedIds: activeParty.map((p) => p.id),
      });
    } else {
      const desperate = activeParty.filter(
        (p) =>
          p.criticalInjuries.some((c) => c.kind === 'starvation') &&
          getTotalFood(p) <= 0
      );
      if (desperate.length > 0) {
        const tester = pickRandom(desperate);
        recordHazardEncounter(tester);
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `Desperate from starvation, ${tester.name} eats unrecognized forage—it turns out to be lethal ${berryName}, killing ${tester.name} within seconds.`,
          involvedIds: [tester.id],
        });
        killTribute(
          state,
          tester,
          `died after eating poisonous ${berryName}`,
          phaseLabel,
          logs
        );
        const remaining = activeParty.filter((p) => p.alive);
        if (remaining.length > 0) {
          for (const r of remaining) r.knowsNightlock = true;
          remaining[0].nightlockBerries += 1;
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `Knowing now that the ${berryName} are fatal, ${formatTributeNames(remaining)} ${pv(remaining, 'gathers', 'gather')} a handful before moving on.`,
            involvedIds: remaining.map((r) => r.id),
          });
        }
      } else {
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: pickRandom([
            `${pNames} ${pv(activeParty, 'stumbles', 'stumble')} across unfamiliar wild forage and ${pv(activeParty, 'leaves', 'leave')} it untouched.`,
            `${pNames} ${pv(activeParty, 'notices', 'notice')} ${suspiciousForage} nearby and wisely ${pv(activeParty, 'walks', 'walk')} away.`,
            `Not willing to gamble on mystery plants, ${pNames} ${pv(activeParty, 'leaves', 'leave')} the patch alone.`,
          ]),
          involvedIds: activeParty.map((p) => p.id),
        });
      }
    }
  } else if (preRoll.kind === 'item_drop') {
    const maxKarmaLuck = Math.max(...activeParty.map((p) => getKarmaLuckScore(p)));
    const topLuckCandidates = activeParty.filter(
      (p) => getKarmaLuckScore(p) === maxKarmaLuck
    );
    const recipient = pickRandom(topLuckCandidates);

    const possibleItems: string[] = [];
    if (recipient.bandages + recipient.medicinalHerbs === 0) possibleItems.push('bandages');
    if (state.config.healingCriticalInjuriesEnabled) {
      if (recipient.antipsychotics === 0) possibleItems.push('antipsychotics');
      if (recipient.ointment === 0) possibleItems.push('ointment');
      if (recipient.antibiotics === 0) possibleItems.push('antibiotics');
    }

    const biomeId = state.config.arenaThemeId ?? 'classic';
    const biomeWeaponIds = Array.from(
      new Set(
        [
          rollChance(1 / 3) ? 'sickle' : 'mace',
          'throwing_axes',
          'spear',
          rollChance(0.5) ? 'battleaxe' : 'longsword',
          rollChance(1 / 3) ? 'javelin' : 'daggers',
          'rapier',
          'bow',
          'crossbow',
          'shortsword',
        ].map((id) => resolveBiomeWeaponId(id, biomeId))
      )
    );
    const curWepTier = WEAPONS[recipient.weaponId]?.tier ?? 0;
    const betterWeapons = biomeWeaponIds
      .map((id) => WEAPONS[id])
      .filter(
        (w): w is NonNullable<typeof w> =>
          Boolean(w) &&
          w.tier >= 2 &&
          w.tier > curWepTier &&
          canUseWeapon(recipient, w.id)
      );
    if (!state.config.noWeaponsOrArmor && curWepTier < 4 && betterWeapons.length > 0) {
      possibleItems.push('weapon');
    }

    const biomeArmorIds = Array.from(
      new Set(
        ['padded', 'leather', 'chainmail', 'kevlar'].map((id) =>
          resolveBiomeArmorId(id, biomeId)
        )
      )
    );
    const curArmTier = ARMORS[recipient.armorId]?.tier ?? 0;
    const betterArmors = biomeArmorIds
      .map((id) => ARMORS[id])
      .filter((a): a is NonNullable<typeof a> => Boolean(a) && a.tier > curArmTier);
    if (!state.config.noWeaponsOrArmor && curArmTier < 4 && betterArmors.length > 0) {
      possibleItems.push('armor');
    }

    const curTeamTrap =
      recipient.teamId && state.teams[recipient.teamId]
        ? state.teams[recipient.teamId].trap
        : recipient.trap;
    if (!curTeamTrap) {
      if (recipient.int >= 3) possibleItems.push('net');
      if (recipient.int >= 4) possibleItems.push('rope');
    }

    const fallbackChoice = state.config.healingCriticalInjuriesEnabled
      ? pickRandom(['bandages', 'antipsychotics', 'ointment', 'antibiotics'])
      : 'bandages';
    const chosen =
      possibleItems.length > 0 ? pickRandom(possibleItems) : fallbackChoice;

    if (chosen === 'bandages') {
      recipient.bandages += 1;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${recipient.name} scavenges a stash of clean bandages hidden in the brush.`,
          `${recipient.name} pulls a roll of sterile bandages from a forgotten supply pack.`,
          `${recipient.name} discovers a small medical kit stocked with fresh bandages.`,
        ]),
        involvedIds: [recipient.id],
      });
      tryTreatAllCriticalInjuriesImmediate(state, activeParty, logs, phaseLabel);
    } else if (chosen === 'antipsychotics') {
      recipient.antipsychotics += 1;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${recipient.name} discovers a bottle of antipsychotic pills tucked inside a supply crate.`,
          `${recipient.name} finds a sealed vial of antipsychotic medication hidden beneath some rocks.`,
          `${recipient.name} salvages a small case of antipsychotic pills from an abandoned pouch.`,
        ]),
        involvedIds: [recipient.id],
      });
      tryTreatAllCriticalInjuriesImmediate(state, activeParty, logs, phaseLabel);
    } else if (chosen === 'ointment') {
      recipient.ointment += 1;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${recipient.name} scavenges a tube of soothing medicinal ointment from a hidden supply cache.`,
          `${recipient.name} discovers a sealed tube of poison-curing ointment tucked inside an abandoned pack.`,
          `${recipient.name} uncovers a small first-aid pouch containing a tube of medicinal ointment.`,
        ]),
        involvedIds: [recipient.id],
      });
      tryTreatAllCriticalInjuriesImmediate(state, activeParty, logs, phaseLabel);
    } else if (chosen === 'antibiotics') {
      const scavTerrain = getArenaTheme(state.config.arenaThemeId).terrain;
      recipient.antibiotics += 1;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${recipient.name} finds a sealed antibiotic shot tucked inside a discarded medical pack.`,
          `${recipient.name} scavenges a sterile antibiotic syringe hidden ${scavTerrain.scavengeStashSpot}.`,
          `${recipient.name} discovers an intact antibiotic shot inside a forgotten Capitol supply case.`,
        ]),
        involvedIds: [recipient.id],
      });
      tryTreatAllCriticalInjuriesImmediate(state, activeParty, logs, phaseLabel);
    } else if (chosen === 'weapon') {
      const scavTerrain = getArenaTheme(state.config.arenaThemeId).terrain;
      const newWep = pickRandom(betterWeapons);
      const oldWepId = recipient.weaponId;
      const oldWepPoisoned = recipient.weaponPoisoned;
      recipient.weaponId = newWep.id;
      recipient.weaponPoisoned = false;
      updateTributePeaks(state, recipient);
      if (oldWepId !== 'fists') {
        let pool = [oldWepId];
        let passedPoisoned = oldWepPoisoned;
        for (const ally of activeParty) {
          if (ally.id === recipient.id) continue;
          const res = chooseBestWeaponFromPool(ally, pool, true);
          if (res.chosenId !== ally.weaponId) {
            ally.weaponId = res.chosenId;
            ally.weaponPoisoned = passedPoisoned;
            passedPoisoned = false;
            updateTributePeaks(state, ally);
            pool = res.remainingPool;
          }
        }
      }
      const wepArt = formatWeaponWithArticle(newWep.id);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${recipient.name} uncovers ${wepArt} hidden in the terrain.`,
          `${recipient.name} stumbles across ${wepArt} stashed ${scavTerrain.scavengeWeaponSpot} and claims it.`,
          `${recipient.name} finds ${wepArt} left behind in a rocky crevice and equips it immediately.`,
        ]),
        involvedIds: [recipient.id],
      });
    } else if (chosen === 'armor') {
      const newArm = pickRandom(betterArmors);
      const oldArmId = recipient.armorId;
      recipient.armorId = newArm.id;
      updateTributePeaks(state, recipient);
      if (oldArmId !== 'none') {
        let pool = [oldArmId];
        for (const ally of activeParty) {
          if (ally.id === recipient.id) continue;
          const res = chooseBestArmorFromPool(ally, pool);
          if (res.chosenId !== ally.armorId) {
            ally.armorId = res.chosenId;
            updateTributePeaks(state, ally);
            pool = res.remainingPool;
          }
        }
      }
      const armLower = newArm.name.toLowerCase();
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${recipient.name} finds ${armLower} stashed inside an abandoned pack.`,
          `${recipient.name} uncovers ${armLower} concealed in the undergrowth and straps it on.`,
          `${recipient.name} salvages ${armLower} from a hidden Capitol cache.`,
        ]),
        involvedIds: [recipient.id],
      });
    } else {
      const trapType = chosen as TrapType;
      assignTrapToOwner(state, recipient, trapType);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${recipient.name} finds materials to construct a ${trapType} trap.`,
          `${recipient.name} scavenges parts in the brush and rigs together a ${trapType} trap.`,
          `${recipient.name} salvages gear from a hidden crate to assemble a ${trapType} trap.`,
        ]),
        involvedIds: [recipient.id],
      });
    }
  } else if (preRoll.kind === 'enemy_camp' && (preRoll.targetCamp || preRoll.targetEnemyParty)) {
    const campTarget = preRoll.targetCamp;
    const allOwners = (campTarget?.allOwners ?? preRoll.targetEnemyParty ?? []).filter(
      (v) => v.alive
    );
    const liveDefenders = campTarget
      ? campTarget.defenders.filter((d) => d.alive)
      : allOwners.filter(
          (v) =>
            Boolean(v.craftedWeaponToday) ||
            Boolean(v.currentSubgroupId && v.currentSubgroupId.endsWith('_camp'))
        );

    const campTeamId =
      campTarget?.campTeamId ?? liveDefenders[0]?.teamId ?? allOwners[0]?.teamId ?? null;
    const campTrap =
      campTeamId && state.teams[campTeamId]
        ? state.teams[campTeamId].trap
        : allOwners.find((o) => o.trap !== null)?.trap ?? null;

    if (
      campTrap === 'mines' &&
      tryDetonateCampMines(
        state,
        activeParty,
        allOwners,
        liveDefenders,
        campTeamId,
        logs,
        phaseLabel
      )
    ) {
      return { skipFoodHunting, forcedMutualSpot, hasTrackerJackers, queuedCampEncounter };
    }

    if (liveDefenders.length > 0) {
      // Occupied camp! Turn this into a tribute encounter against the camp defenders
      queuedCampEncounter = {
        defenders: liveDefenders,
        campTeamId: campTarget?.campTeamId ?? liveDefenders[0].teamId ?? null,
        allOwners,
      };
    } else if (allOwners.length > 0) {
      if (state.isNightPhase) {
        // At night, the owners are asleep in their camp (not an "unguarded" daytime camp)
        let trapTriggered = false;
        if (campTrap) {
          const avoidedTrap = triggerTrapOnParty(
            state,
            activeParty,
            allOwners,
            campTrap,
            logs,
            phaseLabel,
            false,
            { campDefenseSide: 'B', campTeamId },
            'Sneaking toward the sleeping camp',
            true
          );
          trapTriggered = !avoidedTrap;
        }
        const liveRaiders = activeParty.filter((m) => m.alive);
        const liveSleepers = allOwners.filter((m) => m.alive);
        if (!trapTriggered && liveRaiders.length > 0 && liveSleepers.length > 0) {
          const rNames = formatTributeNames(liveRaiders);
          const vNames = formatTributeNames(liveSleepers);
          const vPoss = liveSleepers.length === 1 ? getPronouns(liveSleepers[0]).poss : 'their';
          const sleepVerb =
            liveSleepers.length === 1
              ? `${getPronouns(liveSleepers[0]).subj} ${v(liveSleepers[0], 'sleeps', 'sleep')}`
              : 'they sleep';

          const anyRaiderHatesSleeper = liveRaiders.some((r) =>
            liveSleepers.some((s) => hasHate(r, s.id))
          );
          const raiderLeader = getPartyLeader(state, liveRaiders);
          const leaderMorality = getEffectiveMorality(raiderLeader);
          const canSneakAttack =
            liveSleepers.length === 1 || liveRaiders.length >= liveSleepers.length;
          const sneakAttackChance = anyRaiderHatesSleeper
            ? 1.0
            : leaderMorality === 'evil'
            ? 0.7
            : leaderMorality === 'neutral'
            ? 0.4
            : 0.1;

          const runSleepingStealthCheck = (): boolean => {
            for (const atk of liveRaiders) {
              for (const obs of liveSleepers) {
                if (!rollChance(getEffectiveStealthProbability(atk, obs, 1.25))) {
                  return false;
                }
              }
            }
            return true;
          };

          const ruinsFloodlightBlocked =
            state.config.arenaThemeId === 'ruins' &&
            Boolean(state.biomeSystemState?.ruinsPowerRestored);

          if (canSneakAttack && rollChance(sneakAttackChance)) {
            for (const atk of liveRaiders) {
              recordBadDeed(atk, liveSleepers, `Attempted a sneak attack on ${vNames}`);
            }
            if (ruinsFloodlightBlocked) {
              logs.push({
                id: nextId('log'),
                category: 'combat',
                text: `RUINS FLOODLIGHTS: Restored substation floodlights sweep across the rubble, exposing ${rNames} creeping toward ${vNames}'s sleeping camp and ruining the ambush!`,
                involvedIds: [...liveRaiders.map((r) => r.id), ...liveSleepers.map((s) => s.id)],
              });
              resolveTeamVsTeamCombat(state, liveRaiders, liveSleepers, logs, phaseLabel, {
                campDefenseSide: 'B',
                campTeamId,
              });
            } else if (runSleepingStealthCheck()) {
              beginDeferredRespects(state);
              try {
                logActiveVehicleFootOptOuts(state, liveRaiders, logs);
                const ambushRaiders = collapsePartyVehicleUnits(state, liveRaiders);
                const ambushKills = Math.min(ambushRaiders.length, liveSleepers.length);
                const shuffledSleepers = shuffle(liveSleepers);
                const killedSleepers = shuffledSleepers.slice(0, ambushKills);
                const survivingSleepers = shuffledSleepers.slice(ambushKills);

                for (let i = 0; i < killedSleepers.length; i++) {
                  const atk = ambushRaiders[i];
                  const vic = killedSleepers[i];
                  const atkScore = getCombatScore(atk);
                  const vicScore = getCombatScore(vic);
                  const vp = getPronouns(vic);
                  const wep = WEAPONS[atk.weaponId] || WEAPONS.fists;
                  const blow = generateKillBlowMessage(atk, vic, wep, {
                    finalEventType: state.finalEventType,
                    arenaThemeId: state.config.arenaThemeId,
                  });
                  maybeRecordGruesomeKillBadDeed(atk, vic, blow);
                  logs.push({
                    id: nextId('log'),
                    category: 'combat',
                    text: pickRandom([
                      `Sneaking into ${vic.name}'s camp while ${vp.subj} ${v(vic, 'sleeps', 'sleep')}, ${blow.message}`,
                      `Slipping silently into ${vic.name}'s darkened camp, ${blow.message}`,
                    ]),
                    involvedIds: expandHaloVehicleInvolvedIds(state, [atk, vic]),
                  });
                  killTribute(state, vic, blow.causeOfDeath, phaseLabel, logs, atk.id);
                  if (!vic.alive) {
                    recordStealthOrTrapKill(state, atk, vic, atkScore, vicScore, logs);
                  }
                }

                if (survivingSleepers.length > 0) {
                  for (const r of liveRaiders) r.openingAmbushBonusActive = true;
                  try {
                    resolveTeamVsTeamCombat(state, liveRaiders, survivingSleepers, logs, phaseLabel, {
                      campDefenseSide: 'B',
                      campTeamId,
                      extraInitialCountB: killedSleepers.length,
                    });
                  } finally {
                    for (const r of liveRaiders) r.openingAmbushBonusActive = false;
                  }
                }
                const aliveAmbushers = liveRaiders.filter((p) => p.alive);
                if (aliveAmbushers.length > 0 && !liveSleepers.some((s) => s.alive)) {
                  lootDefeatedLosers(state, aliveAmbushers, killedSleepers, logs, phaseLabel);
                }
              } finally {
                endDeferredRespectsAndFlush(state, logs);
              }
            } else {
              logs.push({
                id: nextId('log'),
                category: 'combat',
                text: `${rNames} ${pv(liveRaiders, 'creeps', 'creep')} into ${vNames}'s camp to launch a sneak attack in the dark, but ${vNames} ${pv(liveSleepers, 'wakes', 'wake')} up just in time!`,
                involvedIds: [...liveRaiders.map((p) => p.id), ...liveSleepers.map((v) => v.id)],
              });
              resolveTeamVsTeamCombat(state, liveRaiders, liveSleepers, logs, phaseLabel, {
                campDefenseSide: 'B',
                campTeamId,
              });
            }
            avoidTargetIds = liveSleepers.map((s) => s.id);
          } else if (runSleepingStealthCheck()) {
            // Silently steal food & water from the sleeping camp up to carry capacity
            // (replacing any untreated food/water carried with treated supplies from the camp)
            let stolenBerries = 0;
            for (const v of liveSleepers) {
              stolenBerries += v.nightlockBerries;
              v.nightlockBerries = 0;
            }

            const theftRes = stealFoodAndWaterFromCamp(liveRaiders, liveSleepers);
            if (theftRes.stolenFood > 0 || theftRes.stolenWater > 0 || stolenBerries > 0) {
              for (const raider of liveRaiders) {
                recordBadDeed(raider, liveSleepers, `Stole supplies from ${vNames}'s camp`);
              }
            }
            const rSubj =
              liveRaiders.length === 1 ? getPronouns(liveRaiders[0]).subj : 'they';
            const sleepTheftText =
              theftRes.stolenFood === 0 && theftRes.stolenWater === 0
                ? theftRes.hadCampFoodOrWater
                  ? `${rNames} ${pv(liveRaiders, 'sneaks', 'sneak')} into ${vNames}'s camp while ${sleepVerb}, but already ${pv(liveRaiders, 'carries', 'carry')} as much treated food and water as ${rSubj} can hold and ${pv(liveRaiders, 'slips', 'slip')} away quietly.`
                  : `${rNames} ${pv(liveRaiders, 'sneaks', 'sneak')} into ${vNames}'s camp while ${sleepVerb}, finds no food or water to steal, and ${pv(liveRaiders, 'slips', 'slip')} away quietly.`
                : theftRes.tookAllFoodAndWater
                ? pickRandom([
                    `${rNames} ${pv(liveRaiders, 'sneaks', 'sneak')} into ${vNames}'s camp while ${sleepVerb} and quietly ${pv(liveRaiders, 'steals', 'steal')} all of ${vPoss} food and water.`,
                    `Moving silently through the dark, ${rNames} ${pv(liveRaiders, 'slips', 'slip')} into ${vNames}'s camp as ${sleepVerb} and ${pv(liveRaiders, 'makes', 'make')} off with ${vPoss} entire food and water stash.`,
                  ])
                : pickRandom([
                    `${rNames} ${pv(liveRaiders, 'sneaks', 'sneak')} into ${vNames}'s camp while ${sleepVerb} and quietly ${pv(liveRaiders, 'steals', 'steal')} as much of ${vPoss} food and water as ${rSubj} can carry.`,
                    `Moving silently through the dark, ${rNames} ${pv(liveRaiders, 'slips', 'slip')} into ${vNames}'s camp as ${sleepVerb} and ${pv(liveRaiders, 'makes', 'make')} off with as much of ${vPoss} food and water stash as ${rSubj} can hold.`,
                  ]);

            logs.push({
              id: nextId('log'),
              category: 'supply',
              text: sleepTheftText,
              involvedIds: [...liveRaiders.map((p) => p.id), ...liveSleepers.map((v) => v.id)],
            });

            if (stolenBerries > 0) {
              const knownOwners = liveSleepers
                .filter((s) => liveRaiders.some((r) => r.knownNightlockOwnerIds?.includes(s.id)))
                .map((s) => s.name);
              handleLootedNightlockBerries(
                state,
                liveRaiders,
                stolenBerries,
                'camp',
                logs,
                phaseLabel,
                knownOwners.length > 0
                  ? { knownFromTeammate: true, teammateOwnerNames: knownOwners }
                  : undefined
              );
            }
            avoidTargetIds = liveSleepers.map((s) => s.id);
          } else {
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `${rNames} ${pv(liveRaiders, 'tries', 'try')} to sneak into ${vNames}'s camp in the dark to steal supplies, but ${vNames} ${pv(liveSleepers, 'wakes', 'wake')} up and ${pv(liveSleepers, 'catches', 'catch')} ${liveRaiders.length === 1 ? getPronouns(liveRaiders[0]).obj : 'them'} red-handed!`,
              involvedIds: [...liveRaiders.map((p) => p.id), ...liveSleepers.map((v) => v.id)],
            });
            resolveTeamVsTeamCombat(state, liveRaiders, liveSleepers, logs, phaseLabel, {
              campDefenseSide: 'B',
              campTeamId,
            });
            avoidTargetIds = liveSleepers.map((s) => s.id);
          }
        }
      } else if (campTrap) {
        triggerTrapOnParty(state, activeParty, allOwners, campTrap, logs, phaseLabel, false, {
          campDefenseSide: 'B',
          campTeamId,
        });
      } else {
        // Steal food & water from unguarded daytime camp up to carry capacity
        // (replacing any untreated food/water carried with treated supplies from the camp)
        let stolenBerries = 0;
        for (const v of allOwners) {
          stolenBerries += v.nightlockBerries;
          v.nightlockBerries = 0;
        }

        const theftRes = stealFoodAndWaterFromCamp(activeParty, allOwners);

        const rNames = formatTributeNames(activeParty);
        const rSubj =
          activeParty.length === 1 ? getPronouns(activeParty[0]).subj : 'they';
        const vNames = formatTributeNames(allOwners);
        const vPoss = allOwners.length === 1 ? getPronouns(allOwners[0]).poss : 'their';
        if (theftRes.stolenFood > 0 || theftRes.stolenWater > 0 || stolenBerries > 0) {
          for (const raider of activeParty) {
            recordBadDeed(raider, allOwners, `Stole supplies from ${vNames}'s unguarded camp`);
          }
        }
        const raidText =
          theftRes.stolenFood === 0 && theftRes.stolenWater === 0
            ? theftRes.hadCampFoodOrWater
              ? `${rNames} ${pv(activeParty, 'finds', 'find')} ${vNames}'s unguarded camp, but already ${pv(activeParty, 'carries', 'carry')} as much treated food and water as ${rSubj} can hold and ${pv(activeParty, 'moves', 'move')} on.`
              : `${rNames} ${pv(activeParty, 'finds', 'find')} ${vNames}'s unguarded camp, searches it, and ${pv(activeParty, 'leaves', 'leave')} empty-handed with no food or water to steal.`
            : theftRes.tookAllFoodAndWater
            ? pickRandom([
                `${rNames} ${pv(activeParty, 'raids', 'raid')} ${vNames}'s unguarded camp and ${pv(activeParty, 'steals', 'steal')} all of ${vPoss} food and water.`,
                `Finding ${vNames}'s camp deserted, ${rNames} ${pv(activeParty, 'ransacks', 'ransack')} it and ${pv(activeParty, 'makes', 'make')} off with all of ${vPoss} food and water.`,
                `${rNames} ${pv(activeParty, 'creeps', 'creep')} into ${vNames}'s unattended camp and ${pv(activeParty, 'cleans', 'clean')} out ${vPoss} entire food and water stash.`,
              ])
            : pickRandom([
                `${rNames} ${pv(activeParty, 'raids', 'raid')} ${vNames}'s unguarded camp and ${pv(activeParty, 'steals', 'steal')} as much of ${vPoss} food and water as ${rSubj} can carry.`,
                `Finding ${vNames}'s camp deserted, ${rNames} ${pv(activeParty, 'ransacks', 'ransack')} it and ${pv(activeParty, 'makes', 'make')} off with as much of ${vPoss} food and water as ${rSubj} can carry.`,
                `${rNames} ${pv(activeParty, 'creeps', 'creep')} into ${vNames}'s unattended camp and ${pv(activeParty, 'takes', 'take')} as much of ${vPoss} food and water stash as ${rSubj} can hold.`,
              ]);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: raidText,
          involvedIds: [...activeParty.map((p) => p.id), ...allOwners.map((v) => v.id)],
        });

        if (stolenBerries > 0) {
          const knownOwners = allOwners
            .filter((o) => activeParty.some((r) => r.knownNightlockOwnerIds?.includes(o.id)))
            .map((o) => o.name);
          handleLootedNightlockBerries(
            state,
            activeParty,
            stolenBerries,
            'camp',
            logs,
            phaseLabel,
            knownOwners.length > 0
              ? { knownFromTeammate: true, teammateOwnerNames: knownOwners }
              : undefined
          );
        }
      }
    }
  } else if (preRoll.kind === 'enemy_trap' && preRoll.targetEnemyParty) {
    const owners = preRoll.targetEnemyParty.filter((o) => o.alive);
    const campTeamId = owners[0]?.teamId ?? null;
    const allOwners =
      campTeamId && state.teams[campTeamId] ? getTeamMembers(state, campTeamId) : owners;
    const trap =
      getPartyTrap(state, owners) ??
      (campTeamId && state.teams[campTeamId]
        ? state.teams[campTeamId].trap
        : owners.find((o) => o.trap !== null)?.trap ?? null);
    if (owners.length > 0 && trap) {
      if (
        trap === 'mines' &&
        tryDetonateCampMines(state, activeParty, allOwners, owners, campTeamId, logs, phaseLabel)
      ) {
        return { skipFoodHunting, forcedMutualSpot, hasTrackerJackers, queuedCampEncounter };
      }
      triggerTrapOnParty(state, activeParty, owners, trap, logs, phaseLabel, false, {
        campDefenseSide: 'B',
        campTeamId,
      });
    }
  } else if (preRoll.kind === 'snake') {
    const snakePool =
      theme.hostileWildlife.snakes && theme.hostileWildlife.snakes.length > 0
        ? theme.hostileWildlife.snakes
        : [theme.hostileWildlife.snake];
    const snakeDef = pickRandom(snakePool);
    const ambushStyle = snakeDef.ambushStyle ?? 'venom';
    const isArcticThingEncounter = state.config.arenaThemeId === 'arctic_station';
    const targetableParty = isArcticThingEncounter
      ? activeParty.filter((m) => !m.isAssimilatedThing)
      : activeParty;
    if (isArcticThingEncounter && targetableParty.length === 0) {
      logs.push({
        id: nextId('log'),
        category: 'wildlife',
        text: `${withIndefArticle(snakeDef.name, true)} skitters out of the frost toward ${formatTributeNames(activeParty)}, pauses as it senses identical cellular tissue, and slinks silently back into the vents.`,
        involvedIds: activeParty.map((m) => m.id),
      });
    } else {
    for (const m of targetableParty) recordHazardEncounter(m);
    const failedMembers = state.isBloodMoon
      ? [...targetableParty]
      : targetableParty.filter(
          (m) => !rollChance(getAnimalOrPerceptionCheckProbability(m.int))
        );
    if (failedMembers.length === 0) {
      logs.push({
        id: nextId('log'),
        category: 'wildlife',
        text: `${formatTributeNames(targetableParty)} ${pv(targetableParty, 'spots', 'spot')} ${withIndefArticle(snakeDef.name)} and ${pv(targetableParty, 'gives', 'give')} it a wide berth.`,
        involvedIds: targetableParty.map((m) => m.id),
      });
    } else {
      const victim = pickRandom(failedMembers);
      const vp = getPronouns(victim);
      const aSnake = withIndefArticle(snakeDef.name);
      const ASnake = withIndefArticle(snakeDef.name, true);
      if (!state.isBloodMoon && rollChance(getAnimalOrPerceptionCheckProbability(victim.dex))) {
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text:
            ambushStyle === 'bleed'
              ? `${ASnake} lunges out of cover at ${victim.name}, but ${victim.name} ducks sideways and evades its ambush!`
              : ambushStyle === 'disease'
              ? `${ASnake} bursts toward ${victim.name}, but ${victim.name} vaults onto high cover and escapes untouched!`
              : `${victim.name} nearly steps on ${aSnake}, but leaps back just in time to dodge its strike!`,
          involvedIds: [victim.id],
        });
      } else if (ambushStyle === 'bleed') {
        if (rollChance(0.35)) {
          logs.push({
            id: nextId('log'),
            category: 'wildlife',
            text: state.isBloodMoon
              ? `Frenzied under the Blood Moon, ${aSnake} ambushes ${victim.name} from the dark and tears open ${vp.poss} throat!`
              : `${ASnake} ambushes ${victim.name} without warning and deals a fatal tearing strike!`,
            involvedIds: [victim.id],
          });
          killTribute(state, victim, snakeDef.deathCause, phaseLabel, logs);
        } else {
          const bp = chooseWoundBodyPart(victim);
          logs.push({
            id: nextId('log'),
            category: 'wildlife',
            text: state.isBloodMoon
              ? `Frenzied under the Blood Moon, ${aSnake} slashes ${victim.name}'s ${bp} in a vicious ambush before vanishing!`
              : `${ASnake} ambushes ${victim.name}, ripping a deep bleeding gash across ${vp.poss} ${bp} before ${victim.name} drives it off!`,
            involvedIds: [victim.id],
          });
          applyCriticalInjury(
            state,
            victim,
            {
              id: nextId('inj'),
              kind: 'wound',
              bodyPart: bp,
              woundType: 'cut',
              isBlunt: false,
              isBandaged: false,
              halfDaysUnbandaged: 0,
              daysRemaining: getWoundDuration(victim.initialStr),
            },
            logs,
            phaseLabel
          );
        }
      } else if (ambushStyle === 'disease') {
        if (rollChance(0.3)) {
          logs.push({
            id: nextId('log'),
            category: 'wildlife',
            text: state.isBloodMoon
              ? `Driven berserk under the Blood Moon, ${aSnake} overwhelms ${victim.name} in the dark and kills ${vp.obj}!`
              : `${ASnake} ambushes and overwhelms ${victim.name} before ${vp.subj} can break free!`,
            involvedIds: [victim.id],
          });
          killTribute(state, victim, snakeDef.deathCause, phaseLabel, logs);
        } else {
          logs.push({
            id: nextId('log'),
            category: 'wildlife',
            text: state.isBloodMoon
              ? `Frenzied under the Blood Moon, ${aSnake} bites ${victim.name} repeatedly, transmitting a virulent infection!`
              : `${ASnake} lunges at ${victim.name}, leaving filthy bite wounds that rapidly flare with infection!`,
            involvedIds: [victim.id],
          });
          applyCriticalInjury(
            state,
            victim,
            {
              id: nextId('inj'),
              kind: 'infection',
              daysRemaining: 2,
            },
            logs,
            phaseLabel
          );
        }
      } else if (rollChance(0.5)) {
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text:
            ambushStyle === 'sting'
              ? state.isBloodMoon
                ? `Frenzied under the Blood Moon, ${aSnake} whips its venomous stinger into ${victim.name}, killing ${vp.obj} within moments!`
                : `${ASnake} darts from cover and drives its lethal stinger into ${victim.name}, killing ${vp.obj} within moments!`
              : state.isBloodMoon
              ? `Frenzied under the Blood Moon, ${aSnake} lunges aggressively from the dark and strikes ${victim.name}, killing ${vp.obj} within moments!`
              : `A deadly ${snakeDef.name} lunges from cover and strikes ${victim.name}, killing ${vp.obj} within moments!`,
          involvedIds: [victim.id],
        });
        killTribute(state, victim, snakeDef.deathCause, phaseLabel, logs);
      } else {
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text:
            ambushStyle === 'sting'
              ? state.isBloodMoon
                ? `Frenzied under the Blood Moon, ${aSnake} stings ${victim.name} without warning, pumping searing venom into ${vp.poss} bloodstream!`
                : `${ASnake} whips its tail and stings ${victim.name}, pumping searing venom into ${vp.poss} bloodstream!`
              : state.isBloodMoon
              ? `Frenzied under the Blood Moon, ${aSnake} strikes ${victim.name} without warning, injecting burning venom into ${vp.poss} bloodstream!`
              : `${ASnake} strikes ${victim.name}, injecting burning venom into ${vp.poss} bloodstream!`,
          involvedIds: [victim.id],
        });
        const poisonStats = shuffle<StatKey>(['str', 'dex', 'int', 'cha']).slice(0, 2) as [
          StatKey,
          StatKey,
        ];
        applyCriticalInjury(
          state,
          victim,
          {
            id: nextId('inj'),
            kind: 'poison',
            daysRemaining: Math.max(1, 4 - victim.initialStr * 0.5),
            poisonStatPenalties: poisonStats,
          },
          logs,
          phaseLabel
        );
      }
    }
    }
    if (state.config.arenaThemeId === 'jungle') {
      for (const m of activeParty) {
        if (m.alive) m.stats.junglePredatorsSurvived = (m.stats.junglePredatorsSurvived ?? 0) + 1;
      }
    }
  } else if (preRoll.kind === 'boar') {
    const boarPool =
      theme.hostileWildlife.boars && theme.hostileWildlife.boars.length > 0
        ? theme.hostileWildlife.boars
        : [theme.hostileWildlife.boar];
    const boarDef = pickRandom(boarPool);
    const aBoar = withIndefArticle(boarDef.name);
    const isArcticThingEncounter = state.config.arenaThemeId === 'arctic_station';
    const boarParty = isArcticThingEncounter
      ? activeParty.filter((m) => !m.isAssimilatedThing)
      : activeParty;
    if (isArcticThingEncounter && boarParty.length === 0) {
      logs.push({
        id: nextId('log'),
        category: 'wildlife',
        text: `${withIndefArticle(boarDef.name, true)} prowls out of the snowdrift near ${formatTributeNames(activeParty)}, recognizes its own kind, and vanishes into the blizzard without attacking.`,
        involvedIds: activeParty.map((m) => m.id),
      });
    } else {
      for (const m of boarParty) recordHazardEncounter(m);
      const isSoloCoward =
        boarParty.length === 1 && boarParty[0].courage === 'cowardly';
      if (
        !state.isBloodMoon &&
        isSoloCoward &&
        rollChance(getAnimalOrPerceptionCheckProbability(boarParty[0].int))
      ) {
        const c = boarParty[0];
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text: `${c.name} hears ${aBoar} prowling nearby and quietly slips away before it notices ${getPronouns(c).obj}.`,
          involvedIds: [c.id],
        });
      } else {
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text: state.isBloodMoon
            ? `Driven rabid by the Blood Moon, ${aBoar} charges straight at ${formatTributeNames(boarParty)} with no chance to slip away!`
            : `${formatTributeNames(boarParty)} ${pv(boarParty, 'crosses', 'cross')} paths with an aggressive ${boarDef.name} and ${pv(boarParty, 'moves', 'move')} in to take it down!`,
          involvedIds: boarParty.map((m) => m.id),
        });
        resolveWildlifeCombat(
          state,
          boarParty,
          'boar',
          boarDef.combatScore ?? 3,
          logs,
          phaseLabel,
          boarDef
        );
      }
    }
    if (state.config.arenaThemeId === 'jungle') {
      for (const m of activeParty) {
        if (m.alive) m.stats.junglePredatorsSurvived = (m.stats.junglePredatorsSurvived ?? 0) + 1;
      }
    }
  } else if (preRoll.kind === 'bear') {
    const bearPool =
      theme.hostileWildlife.bears && theme.hostileWildlife.bears.length > 0
        ? theme.hostileWildlife.bears
        : [theme.hostileWildlife.bear];
    const bearDef = pickRandom(bearPool);
    const aBear = withIndefArticle(bearDef.name);
    const ABear = withIndefArticle(bearDef.name, true);
    const isArcticThingEncounter = state.config.arenaThemeId === 'arctic_station';
    const bearParty = isArcticThingEncounter
      ? activeParty.filter((m) => !m.isAssimilatedThing)
      : activeParty;
    if (isArcticThingEncounter && bearParty.length === 0) {
      logs.push({
        id: nextId('log'),
        category: 'wildlife',
        text: `${ABear} looms out of the whiteout near ${formatTributeNames(activeParty)}, senses familiar cellular biomass, and lumbers past without attacking.`,
        involvedIds: activeParty.map((m) => m.id),
      });
    } else {
      for (const m of bearParty) recordHazardEncounter(m);
      const failedMembers = state.isBloodMoon
        ? [...bearParty]
        : bearParty.filter(
            (m) => !rollChance(getAnimalOrPerceptionCheckProbability(m.int))
          );
      if (failedMembers.length === 0) {
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text: `${formatTributeNames(bearParty)} ${pv(bearParty, 'spots', 'spot')} ${aBear} prowling nearby and ${pv(bearParty, 'backs', 'back')} away quietly.`,
          involvedIds: bearParty.map((m) => m.id),
        });
      } else {
        const leader = getPartyLeader(state, bearParty);
        const decision = chooseEncounterDecision(
          bearParty.length - 5,
          getEffectiveEncounterCourage(leader),
          true,
          false
        );
        if (decision === 'fight') {
          logs.push({
            id: nextId('log'),
            category: 'wildlife',
            text: state.isBloodMoon
              ? `${ABear} crazed by the Blood Moon bursts from the shadows straight at ${formatTributeNames(bearParty)}, forcing ${pv(bearParty, 'them', 'them')} to stand and fight!`
              : `${formatTributeNames(bearParty)} ${pv(bearParty, 'stumbles', 'stumble')} right into ${aBear} and ${pv(bearParty, 'decides', 'decide')} to stand and fight it!`,
            involvedIds: bearParty.map((m) => m.id),
          });
          resolveWildlifeCombat(
            state,
            bearParty,
            'bear',
            bearDef.combatScore ?? 15,
            logs,
            phaseLabel,
            bearDef
          );
        } else {
          const minDex = Math.min(...failedMembers.map((m) => m.dex));
          const slowest = pickRandom(failedMembers.filter((m) => m.dex === minDex));
          const sp = getPronouns(slowest);
          const others = bearParty.filter((m) => m.id !== slowest.id);
          logs.push({
            id: nextId('log'),
            category: 'wildlife',
            text:
              others.length > 0
                ? `${formatTributeNames(bearParty)} ${pv(bearParty, 'stumbles', 'stumble')} into ${aBear} and ${pv(bearParty, 'bolts', 'bolt')} in terror! ${slowest.name} falls behind and is killed while ${formatTributeNames(others)} ${pv(others, 'escapes', 'escape')}.`
                : `${slowest.name} stumbles straight into ${aBear} and tries to run, but it overtakes ${sp.obj} and kills ${sp.obj}!`,
            involvedIds: bearParty.map((m) => m.id),
          });
          killTribute(
            state,
            slowest,
            `${bearDef.deathCause} while trying to flee`,
            phaseLabel,
            logs
          );
        }
      }
    }
    if (state.config.arenaThemeId === 'jungle') {
      for (const m of activeParty) {
        if (m.alive) m.stats.junglePredatorsSurvived = (m.stats.junglePredatorsSurvived ?? 0) + 1;
      }
    }
  } else if (preRoll.kind === 'enemy_trap' && !preRoll.targetEnemyParty && preRoll.gamemakerForced) {
    // Gamemaker-planted hidden arena trap when no rival party in the sector has a trap laid
    const victim = pickRandom(activeParty);
    const vp = getPronouns(victim);
    recordHazardEncounter(victim);
    const isCamelot = state.config.arenaThemeId === 'camelot';
    const isAncientEgypt = state.config.arenaThemeId === 'ancient_egypt';
    if (isAirborneOnDragon(victim)) {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `Gliding aloft aboard ${victim.dragonName ?? 'a bonded dragon'}, ${victim.name} soars cleanly over a ground-level snare wire buried along the trail!`,
        involvedIds: [victim.id],
      });
    } else if (rollChance(getPerceptionProbability(victim.int))) {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: isCamelot
          ? `${victim.name} spots a cluster of concealed iron caltrops and Morgana’s briar snares buried along the mossy track and steps cleanly past them.`
          : isAncientEgypt
          ? `${victim.name} spots a hairline sandstone pressure-plate dart wall and buried scorpion pit along the temple stones and steps cleanly past them.`
          : `${victim.name} spots a concealed Capitol snare wire buried along the trail and steps safely over it.`,
        involvedIds: [victim.id],
      });
    } else if (rollChance(0.55 + victim.dex * 0.08)) {
      const bp = chooseWoundBodyPart(victim);
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: isCamelot
          ? `A hidden ring of rusted caltrops and Morgana’s briar snares snaps shut around ${victim.name}, gashing ${vp.poss} ${bp} before ${vp.subj} ${v(victim, 'wrenches', 'wrench')} free!`
          : isAncientEgypt
          ? `A recessed sandstone pressure-plate snaps beneath ${victim.name}, loosing bronze wall-darts and a buried scorpion pit that slash ${vp.poss} ${bp} before ${vp.subj} ${v(victim, 'wrenches', 'wrench')} free!`
          : `A concealed Capitol snare snaps shut around ${victim.name}, gashing ${vp.poss} ${bp} before ${vp.subj} ${v(victim, 'wrenches', 'wrench')} free!`,
        involvedIds: [victim.id],
      });
      applyCriticalInjury(
        state,
        victim,
        {
          id: nextId('inj'),
          kind: 'wound',
          bodyPart: bp,
          woundType: 'cut',
          isBlunt: false,
          isBandaged: false,
          halfDaysUnbandaged: 0,
          daysRemaining: getWoundDuration(victim.initialStr),
        },
        logs,
        phaseLabel
      );
    } else {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: isCamelot
          ? `A concealed iron portcullis deadfall crashes down across the medieval archway onto ${victim.name}, killing ${vp.obj} instantly!`
          : isAncientEgypt
          ? `A rigged granite sarcophagus deadfall collapses from the vaulted lintel onto ${victim.name}, crushing ${vp.obj} instantly!`
          : `A concealed Capitol landmine planted along the path detonates beneath ${victim.name}, killing ${vp.obj} instantly!`,
        involvedIds: [victim.id],
      });
      killTribute(
        state,
        victim,
        isCamelot
          ? 'crushed by a concealed medieval portcullis deadfall'
          : isAncientEgypt
          ? 'crushed by a concealed sandstone tomb deadfall'
          : 'killed by a concealed Capitol arena trap',
        phaseLabel,
        logs
      );
    }
  } else if (preRoll.kind === 'dire_wolf') {
    const apex = theme.hostileWildlife.bloodMoonApex;
    const isArcticThingEncounter = state.config.arenaThemeId === 'arctic_station';
    const apexParty = isArcticThingEncounter
      ? activeParty.filter((m) => !m.isAssimilatedThing)
      : activeParty;
    if (isArcticThingEncounter && apexParty.length === 0) {
      logs.push({
        id: nextId('log'),
        category: 'wildlife',
        text: `${apex.bloodCrazedLabel} erupts through the frost near ${formatTributeNames(activeParty)}, recognizes its assimilated kin, and vanishes back into the polar storm.`,
        involvedIds: activeParty.map((m) => m.id),
      });
    } else {
      for (const m of apexParty) recordHazardEncounter(m);
      const failedMembers = [...apexParty];
      const leader = getPartyLeader(state, apexParty);
      const decision = chooseEncounterDecision(
        apexParty.length - 3,
        getEffectiveEncounterCourage(leader),
        true,
        false
      );
      const introPrefix = state.isBloodMoon
        ? 'Under the crimson glow of the Blood Moon'
        : 'Released from a hidden Gamemaker pen';
      const chargePrefix = state.isBloodMoon
        ? 'Under the Blood Moon'
        : 'Bursting from a concealed Gamemaker chute';
      if (decision === 'fight') {
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text: `${introPrefix}, ${apex.leapIntro} at ${formatTributeNames(apexParty)}, who ${pv(apexParty, 'stands', 'stand')} ${apexParty.length === 1 ? getPronouns(apexParty[0]).poss : 'their'} ground to fight!`,
          involvedIds: apexParty.map((m) => m.id),
        });
        resolveWildlifeCombat(state, apexParty, 'dire_wolf', apex.combatScore, logs, phaseLabel);
      } else {
        const minDex = Math.min(...failedMembers.map((m) => m.dex));
        const slowest = pickRandom(failedMembers.filter((m) => m.dex === minDex));
        const sp = getPronouns(slowest);
        const others = apexParty.filter((m) => m.id !== slowest.id);
        logs.push({
          id: nextId('log'),
          category: 'wildlife',
          text:
            others.length > 0
              ? `${chargePrefix}, a ${apex.bloodCrazedLabel} charges ${formatTributeNames(apexParty)} and ${pv(apexParty, 'they scatter', 'they bolt')} in terror! ${slowest.name} falls behind and is torn apart while ${formatTributeNames(others)} ${pv(others, 'escapes', 'escape')}.`
              : `${chargePrefix}, a ${apex.bloodCrazedLabel} charges ${slowest.name}! ${slowest.name} tries to sprint away, but the beast runs ${sp.obj} down and tears ${sp.obj} apart!`,
          involvedIds: apexParty.map((m) => m.id),
        });
        killTribute(
          state,
          slowest,
          apex.fleeDeathCause,
          phaseLabel,
          logs
        );
      }
    }
    if (state.config.arenaThemeId === 'jungle') {
      for (const m of activeParty) {
        if (m.alive) m.stats.junglePredatorsSurvived = (m.stats.junglePredatorsSurvived ?? 0) + 1;
      }
    }
  } else if (preRoll.kind === 'quicksand') {
    const sinkName = theme.hazards.quicksandName;
    const sinkCause = theme.hazards.quicksandDeathCause;
    const victim = pickRandom(activeParty);
    const vp = getPronouns(victim);
    recordHazardEncounter(victim);
    if (isAirborneOnDragon(victim)) {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `Airborne atop ${victim.dragonName ?? 'a bonded dragon'}, ${victim.name} glides safely above ${sinkName} without touching the treacherous ground below!`,
        involvedIds: [victim.id],
      });
    } else if (biomeId === 'desert') {
      // Desert Unique Terrain Hazard: Unstable Canyon Shale Slide
      if (rollChance(getAnimalOrPerceptionCheckProbability(victim.int))) {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `${victim.name} spots hairline fractures in the canyon ledge just in time and sidesteps an ${sinkName}.`,
          involvedIds: [victim.id],
        });
      } else if (rollChance(getAnimalOrPerceptionCheckProbability(victim.dex))) {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `Loose canyon shale gives way beneath ${victim.name}, but ${vp.subj} leaps back onto solid sandstone untouched!`,
          involvedIds: [victim.id],
        });
      } else if (rollChance(0.55)) {
        const bp = chooseWoundBodyPart(victim);
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `An ${sinkName} collapses beneath ${victim.name}! ${victim.name} scrambles free of the tumbling boulders with a broken bone in ${vp.poss} ${bp}.`,
          involvedIds: [victim.id],
        });
        applyCriticalInjury(
          state,
          victim,
          {
            id: nextId('inj'),
            kind: 'wound',
            bodyPart: bp,
            woundType: 'broken bone',
            isBlunt: true,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: getWoundDuration(victim.initialStr),
          },
          logs,
          phaseLabel
        );
      } else {
        const potentialRescuers = shuffle(
          activeParty.filter((m) => m.id !== victim.id && m.alive && !hasHate(m, victim.id))
        );
        const rescuedBy =
          potentialRescuers.find((ally) =>
            rollChance(getQuicksandStrengthCheckProbability(ally.str))
          ) ?? null;
        if (rescuedBy) {
          recordGoodDeed(rescuedBy, victim, state, 'pulling them clear of a canyon rockslide');
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `An ${sinkName} pins ${victim.name} under sliding sandstone, until ${rescuedBy.name} heaves the slabs aside and drags ${vp.obj} to safety!`,
            involvedIds: [victim.id, rescuedBy.id],
          });
        } else {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `An ${sinkName} roars down the gorge, burying and crushing ${victim.name} beneath tons of fractured sandstone!`,
            involvedIds: activeParty.map((m) => m.id),
          });
          killTribute(state, victim, sinkCause, phaseLabel, logs);
        }
      }
    } else if (biomeId === 'tundra') {
      // Tundra Unique Terrain Hazard: Thin Glacial Ice Collapse
      const insulated =
        victim.armorId === 'thermal_parka' ||
        victim.armorId === 'pelt_armor' ||
        victim.armorId === 'fur_brigandine';
      if (rollChance(getAnimalOrPerceptionCheckProbability(victim.int))) {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `${victim.name} recognizes translucent blue ice over freezing meltwater and steers safely around the ${sinkName}.`,
          involvedIds: [victim.id],
        });
      } else if (rollChance(getQuicksandStrengthCheckProbability(victim.str))) {
        const getsHypothermia = rollChance(insulated ? 0.25 : 0.5);
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: getsHypothermia
            ? `The ${sinkName} cracks beneath ${victim.name}, plunging ${vp.obj} into freezing water! ${victim.name} hauls ${vp.refl} back onto solid ice shivering with hypothermia.`
            : `The ${sinkName} cracks beneath ${victim.name}, but ${vp.subj} slams ${vp.poss} elbows onto the ice rim and hauls ${vp.refl} out quickly!`,
          involvedIds: [victim.id],
        });
        if (getsHypothermia) {
          applyCriticalInjury(
            state,
            victim,
            {
              id: nextId('inj'),
              kind: 'illness',
              illnessSubtype: 'hypothermia',
              daysRemaining: 2,
            },
            logs,
            phaseLabel
          );
        }
      } else {
        const potentialRescuers = shuffle(
          activeParty.filter((m) => m.id !== victim.id && m.alive && !hasHate(m, victim.id))
        );
        const rescuedBy =
          potentialRescuers.find((ally) =>
            rollChance(getQuicksandStrengthCheckProbability(ally.str))
          ) ?? null;
        if (rescuedBy) {
          recordGoodDeed(rescuedBy, victim, state, 'hauling them out of freezing glacial water');
          const getsHypothermia = rollChance(insulated ? 0.25 : 0.5);
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${victim.name} crashes through a ${sinkName} into black glacial water, until ${rescuedBy.name} lies flat on the ice and hauls ${vp.obj} out${getsHypothermia ? '—soaked and shivering with hypothermia!' : ' to safety!'}`,
            involvedIds: [victim.id, rescuedBy.id],
          });
          if (getsHypothermia) {
            applyCriticalInjury(
              state,
              victim,
              {
                id: nextId('inj'),
                kind: 'illness',
                illnessSubtype: 'hypothermia',
                daysRemaining: 2,
              },
              logs,
              phaseLabel
            );
          }
        } else {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `The ${sinkName} shatters underfoot and ${victim.name} plunges into the freezing black water below, vanishing beneath the ice!`,
            involvedIds: activeParty.map((m) => m.id),
          });
          killTribute(state, victim, sinkCause, phaseLabel, logs);
        }
      }
    } else if (biomeId === 'jungle') {
      // Jungle Unique Terrain Hazard: Blood-Leech Mire
      if (rollChance(getAnimalOrPerceptionCheckProbability(victim.int))) {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `${victim.name} notices bubbling black silt teeming with parasites and circles around a ${sinkName}.`,
          involvedIds: [victim.id],
        });
      } else if (rollChance(getQuicksandStrengthCheckProbability(victim.str))) {
        const getsInfection = rollChance(0.45);
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: getsInfection
            ? `${victim.name} sinks knee-deep into a ${sinkName} and wrenches free, tearing away dozens of giant leeches—but the filthy bites turn infected!`
            : `${victim.name} steps into a ${sinkName}, grabs an overhanging vine, and hauls ${vp.refl} clear before the leeches latch on!`,
          involvedIds: [victim.id],
        });
        if (getsInfection) {
          applyCriticalInjury(
            state,
            victim,
            {
              id: nextId('inj'),
              kind: 'infection',
              daysRemaining: 2,
            },
            logs,
            phaseLabel
          );
        }
      } else {
        const potentialRescuers = shuffle(
          activeParty.filter((m) => m.id !== victim.id && m.alive && !hasHate(m, victim.id))
        );
        const rescuedBy =
          potentialRescuers.find((ally) =>
            rollChance(getQuicksandStrengthCheckProbability(ally.str))
          ) ?? null;
        if (rescuedBy) {
          recordGoodDeed(rescuedBy, victim, state, 'pulling them out of a blood-leech mire');
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${victim.name} gets dragged waist-deep into a ${sinkName}, until ${rescuedBy.name} locks onto ${vp.poss} wrists and hauls ${vp.obj} back onto solid roots!`,
            involvedIds: [victim.id, rescuedBy.id],
          });
        } else {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${victim.name} sinks hopelessly into a ${sinkName} and is dragged beneath the churning black mud!`,
            involvedIds: activeParty.map((m) => m.id),
          });
          killTribute(state, victim, sinkCause, phaseLabel, logs);
        }
      }
    } else if (biomeId === 'ruins') {
      // Ruins Unique Terrain Hazard: Electrified Floor Collapse
      if (rollChance(getAnimalOrPerceptionCheckProbability(victim.int))) {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `${victim.name} spots cracked concrete humming with live wires below and skirts safely around an ${sinkName}.`,
          involvedIds: [victim.id],
        });
      } else if (rollChance(getAnimalOrPerceptionCheckProbability(victim.dex))) {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `The concrete slab groans and drops out beneath ${victim.name}, but ${vp.subj} vaults onto a steel I-beam just ahead of the sparking drop!`,
          involvedIds: [victim.id],
        });
      } else if (rollChance(0.5)) {
        const bp = chooseWoundBodyPart(victim);
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `A rotten concrete floor gives way beneath ${victim.name}! ${victim.name} catches a ledge and climbs clear, but a severed high-voltage cable sears an electrical burn across ${vp.poss} ${bp}!`,
          involvedIds: [victim.id],
        });
        applyCriticalInjury(
          state,
          victim,
          {
            id: nextId('inj'),
            kind: 'wound',
            bodyPart: bp,
            woundType: 'burn',
            isBlunt: false,
            isBandaged: false,
            halfDaysUnbandaged: 0,
            daysRemaining: getWoundDuration(victim.initialStr),
          },
          logs,
          phaseLabel
        );
      } else {
        const potentialRescuers = shuffle(
          activeParty.filter((m) => m.id !== victim.id && m.alive && !hasHate(m, victim.id))
        );
        const rescuedBy =
          potentialRescuers.find((ally) =>
            rollChance(getQuicksandStrengthCheckProbability(ally.str))
          ) ?? null;
        if (rescuedBy) {
          recordGoodDeed(rescuedBy, victim, state, 'hauling them away from an electrified pit');
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `The concrete floor buckles beneath ${victim.name}, dangling ${vp.obj} above sparking basement conduits until ${rescuedBy.name} hauls ${vp.obj} back up to safety!`,
            involvedIds: [victim.id, rescuedBy.id],
          });
        } else {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `The decayed floor collapses completely, dropping ${victim.name} into a flooded sub-basement tangled with live high-voltage conduits!`,
            involvedIds: activeParty.map((m) => m.id),
          });
          killTribute(state, victim, sinkCause, phaseLabel, logs);
        }
      }
    } else {
      // Classic Temperate Arena: iconic Quicksand (untouched)
      if (rollChance(getAnimalOrPerceptionCheckProbability(victim.int))) {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `${victim.name} notices a hidden ${sinkName} just in time and pulls ${vp.poss} foot back onto solid ground.`,
          involvedIds: [victim.id],
        });
      } else if (rollChance(getQuicksandStrengthCheckProbability(victim.str))) {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `${victim.name} plunges into a ${sinkName}, but muscles ${vp.refl} free before it can drag ${vp.obj} under!`,
          involvedIds: [victim.id],
        });
      } else {
        const potentialRescuers = shuffle(
          activeParty.filter((m) => m.id !== victim.id && m.alive && !hasHate(m, victim.id))
        );
        let rescuedBy: TributeState | null = null;
        for (const ally of potentialRescuers) {
          if (rollChance(getQuicksandStrengthCheckProbability(ally.str))) {
            rescuedBy = ally;
            break;
          }
        }
        if (rescuedBy) {
          recordGoodDeed(rescuedBy, victim, state, 'rescuing them from quicksand');
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${victim.name} gets trapped in a ${sinkName} and cannot break free, until ${rescuedBy.name} grabs ${vp.poss} arms and hauls ${vp.obj} to safety!`,
            involvedIds: [victim.id, rescuedBy.id],
          });
        } else {
          const hatersPresent = activeParty.filter(
            (m) => m.id !== victim.id && m.alive && hasHate(m, victim.id)
          );
          const failText =
            activeParty.length === 1
              ? `${victim.name} falls into a ${sinkName} and cannot pull ${vp.refl} out, vanishing beneath the surface!`
              : potentialRescuers.length === 0 && hatersPresent.length > 0
              ? `${victim.name} plunges into a ${sinkName}, and ${formatTributeNames(hatersPresent)} ${pv(hatersPresent, 'refuses', 'refuse')} to help out of hatred as ${victim.name} disappears!`
              : `${victim.name} plunges into a ${sinkName}; ${formatTributeNames(potentialRescuers)} ${pv(potentialRescuers, 'strains', 'strain')} to haul ${vp.obj} free, but ${victim.name} slips under and dies!`;
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: failText,
            involvedIds: activeParty.map((m) => m.id),
          });
          killTribute(
            state,
            victim,
            sinkCause,
            phaseLabel,
            logs
          );
        }
      }
    }
  }

  if (preRoll.gamemakerForced && !preRoll.isGood) {
    for (const m of activeParty) {
      if (m.alive) {
        m.survivedGamemakerThreat = true;
      }
    }
  }

  return {
    skipFoodHunting,
    forcedMutualSpot,
    hasTrackerJackers,
    avoidTargetIds,
    queuedCampEncounter,
  };
}

export interface TributeEncounterStepOptions {
  forcedMutualSpot?: boolean;
  hasTrackerJackers?: boolean;
  forcedCampEncounter?: {
    defenders: TributeState[];
    campTeamId: string | null;
    allOwners: TributeState[];
  };
  nightFireOptions?: NightFireEncounterOptions;
}

function getFullTeamSizeForParty(
  state: EngineState,
  party: TributeState[]
): number {
  const living = party.filter((p) => p.alive);
  if (living.length === 0) return 0;
  const tId = living[0].teamId;
  if (tId && state.teams[tId]) {
    return getTeamMembers(state, tId).length;
  }
  return living.length;
}

export function resolveTributeEncounterForParty(
  state: EngineState,
  party: TributeState[],
  otherPartiesInArea: TributeState[][],
  logs: LogEntry[],
  phaseLabel: string,
  options: TributeEncounterStepOptions = {}
): {
  ranIntoAnotherParty: boolean;
  encounteredIds: string[];
} {
  let ranIntoAnotherParty = false;
  let encounteredIds: string[] = [];
  const livingParty = party.filter((p) => p.alive);
  if (state.gameOver || livingParty.length === 0) {
    return { ranIntoAnotherParty: false, encounteredIds: [] };
  }

  const nightFireOptions = options.nightFireOptions;
  const encounterOpts: NightFireEncounterOptions = nightFireOptions
    ? { ...nightFireOptions, isFoggy: state.isFoggy }
    : { isNight: false, fireLitTributeIds: new Set<string>(), isFoggy: state.isFoggy };

  let foundParty: TributeState[] | null = null;
  let isCampEncounter = false;
  let campTeamId: string | null = null;

  if (options.forcedCampEncounter) {
    const aliveDefenders = options.forcedCampEncounter.defenders.filter(
      (d) =>
        d.alive &&
        d.location === livingParty[0].location &&
        !livingParty.some((p) => p.id === d.id) &&
        !(livingParty[0].teamId && d.teamId === livingParty[0].teamId)
    );
    if (aliveDefenders.length > 0) {
      foundParty = aliveDefenders;
      isCampEncounter = true;
      campTeamId = options.forcedCampEncounter.campTeamId;
    }
  }

  const actorCamoMultiplier =
    livingParty.length === 1 && livingParty[0].isCamouflaged ? 0.5 : 1.0;

  if (!foundParty) {
    const rivalBoost = getRivalEncounterBoost(state, livingParty, otherPartiesInArea);
    // Booby-trap encounter boost: setting off a trap increases odds of crossing paths with the setter or their team!
    let trapEncounterBonus = 0;
    const livingIdSet = new Set(livingParty.map((p) => p.id));
    const livingTeamIds = new Set(
      livingParty.map((p) => p.teamId).filter((id): id is string => Boolean(id))
    );
    for (let idx = 0; idx < otherPartiesInArea.length; idx++) {
      const other = otherPartiesInArea[idx];
      const otherIds = new Set(other.map((o) => o.id));
      const otherTeamIds = new Set(
        other.map((o) => o.teamId).filter((id): id is string => Boolean(id))
      );
      const aTriggeredB = livingParty.some(
        (p) =>
          (p.triggeredTrapByOwnerIds ?? []).some((id) => otherIds.has(id)) ||
          (p.triggeredTrapByTeamIds ?? []).some((tid) => otherTeamIds.has(tid))
      );
      const bTriggeredA = other.some(
        (o) =>
          (o.triggeredTrapByOwnerIds ?? []).some((id) => livingIdSet.has(id)) ||
          (o.triggeredTrapByTeamIds ?? []).some((tid) => livingTeamIds.has(tid))
      );
      if (aTriggeredB || bTriggeredA) {
        trapEncounterBonus = 0.25;
        rivalBoost.rivalPartyIndices.add(idx);
      }
    }
    // Clockwork Archipelago Breakout Mode: Gamemaker flares & loudspeakers converge hunters toward the Breakout Crew!
    let breakoutHuntBonus = 0;
    const bStage =
      state.config.arenaThemeId === 'archipelago' &&
      (state.config.archipelagoMode ?? 'breakout') === 'breakout' &&
      !state.biomeSystemState?.archBreakoutSucceeded
        ? state.biomeSystemState?.archBreakoutStage ?? 0
        : 0;
    if (bStage >= 1) {
      const bCrewIds = new Set(state.biomeSystemState?.archBreakoutCrewIds ?? []);
      const actorIsBreakout = livingParty.some(
        (p) => Boolean(p.biomeState?.archInBreakoutCrew) || bCrewIds.has(p.id)
      );
      for (let idx = 0; idx < otherPartiesInArea.length; idx++) {
        const otherIsBreakout = otherPartiesInArea[idx].some(
          (o) => Boolean(o.biomeState?.archInBreakoutCrew) || bCrewIds.has(o.id)
        );
        if (actorIsBreakout !== otherIsBreakout) {
          breakoutHuntBonus = 0.05 * bStage;
          rivalBoost.rivalPartyIndices.add(idx);
        }
      }
    }
    const baseEncounterProb = Math.min(
      1,
      (state.config.tributeEncounterChance / 100) *
        (state.isBloodMoon ? 2 : 1)
    );
    const totalBonus = rivalBoost.bonusEncounterChance + trapEncounterBonus + breakoutHuntBonus;
    const tributeEncounterProb =
      totalBonus > 0
        ? Math.min(0.95, baseEncounterProb + totalBonus)
        : baseEncounterProb;
    let effectiveEncounterOpts = encounterOpts;
    if (rivalBoost.rivalPartyIndices.size > 0) {
      const rivalTributeIds = new Set<string>();
      for (const idx of rivalBoost.rivalPartyIndices) {
        for (const member of otherPartiesInArea[idx] ?? []) {
          if (member.alive) rivalTributeIds.add(member.id);
        }
      }
      effectiveEncounterOpts = {
        ...encounterOpts,
        rivalTributeIds,
      };
    }
    foundParty = pickEncounteredPartyInArea(
      livingParty[0].location,
      otherPartiesInArea,
      tributeEncounterProb,
      effectiveEncounterOpts,
      actorCamoMultiplier
    );
    // Clear matched trap-encounter flags once the two parties actually cross paths
    if (foundParty) {
      const fIds = new Set(foundParty.map((f) => f.id));
      const fTeams = new Set(
        foundParty.map((f) => f.teamId).filter((id): id is string => Boolean(id))
      );
      for (const p of livingParty) {
        if (p.triggeredTrapByOwnerIds) {
          p.triggeredTrapByOwnerIds = p.triggeredTrapByOwnerIds.filter((id) => !fIds.has(id));
        }
        if (p.triggeredTrapByTeamIds) {
          p.triggeredTrapByTeamIds = p.triggeredTrapByTeamIds.filter((tid) => !fTeams.has(tid));
        }
      }
      for (const f of foundParty) {
        if (f.triggeredTrapByOwnerIds) {
          f.triggeredTrapByOwnerIds = f.triggeredTrapByOwnerIds.filter((id) => !livingIdSet.has(id));
        }
        if (f.triggeredTrapByTeamIds) {
          f.triggeredTrapByTeamIds = f.triggeredTrapByTeamIds.filter((tid) => !livingTeamIds.has(tid));
        }
      }
    }
  }

  let trackerJackersUsedInAmbush = false;

  if (foundParty) {
    ranIntoAnotherParty = true;
    encounteredIds = foundParty.map((m) => m.id);
    nightFireOptions?.onEncounterStarted?.(livingParty, foundParty, logs);

    // Check solo critical-injury camouflage (INT 3-4): 4x stealth check against encountering tributes!
    let actingParty = livingParty;
    let targetParty = foundParty;
    let camoUnnoticed = false;
    const foundIsCamo = targetParty.length === 1 && Boolean(targetParty[0].isCamouflaged);
    const livingIsCamo = actingParty.length === 1 && Boolean(actingParty[0].isCamouflaged);

    if (foundIsCamo && !livingIsCamo) {
      const camo = targetParty[0];
      const passedAll = actingParty.every((obs) =>
        rollChance(getEffectiveStealthProbability(camo, obs, 4))
      );
      if (passedAll) {
        // Camouflaged tribute stays completely unnoticed and gets the unseen-actor decision!
        const tmp = actingParty;
        actingParty = targetParty;
        targetParty = tmp;
        camoUnnoticed = true;
      }
    } else if (livingIsCamo) {
      const camo = actingParty[0];
      const passedAll = targetParty.every((obs) =>
        rollChance(getEffectiveStealthProbability(camo, obs, 4))
      );
      if (passedAll) {
        camoUnnoticed = true;
      }
    }

    // Tropical Jungle: Canopy tributes can silently evade ground patrols or gain unnoticed canopy vantage!
    let jungleCanopyVantage = false;
    if (state.config.arenaThemeId === 'jungle' && !state.finalEventOccurred) {
      const aCanopy = actingParty.some((m) => m.biomeState?.jungleInCanopy);
      const bCanopy = targetParty.some((m) => m.biomeState?.jungleInCanopy);
      if (aCanopy !== bCanopy) {
        const canopyParty = aCanopy ? actingParty : targetParty;
        const groundParty = aCanopy ? targetParty : actingParty;
        const canopyLeader = getPartyLeader(state, canopyParty);
        const wantsEvade =
          canopyParty.length < groundParty.length ||
          canopyLeader.courage === 'cowardly' ||
          canopyLeader.courage === 'neutral';
        if (wantsEvade && rollChance(0.58)) {
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `CANOPY EVASION: Perched high in the tangled treetops, ${formatTributeNames(canopyParty)} silently ${pv(canopyParty, 'lets', 'let')} ${formatTributeNames(groundParty)} pass beneath on the jungle floor undetected.`,
            involvedIds: [...canopyParty.map((p) => p.id), ...groundParty.map((p) => p.id)],
          });
          return { ranIntoAnotherParty: false, encounteredIds };
        }
        if (rollChance(0.68)) {
          actingParty = canopyParty;
          targetParty = groundParty;
          jungleCanopyVantage = true;
        }
      }
    }

    // 6 Natural Biomes: Encounter Stealth, Lantern Beacon, Skiff Evasion & Ambush Vantage
    let naturalBiomeVantage = false;
    let naturalBiomeExposedMutual = false;
    const encTheme = state.config.arenaThemeId;
    if (!state.finalEventOccurred) {
      if (encTheme === 'bayou') {
        const aSkiff = actingParty.some((m) => m.biomeState?.bayouHasSkiff);
        const bSkiff = targetParty.some((m) => m.biomeState?.bayouHasSkiff);
        if (aSkiff !== bSkiff) {
          const skiffParty = aSkiff ? actingParty : targetParty;
          const wadeParty = aSkiff ? targetParty : actingParty;
          if (skiffParty.length <= wadeParty.length && rollChance(0.62)) {
            logs.push({
              id: nextId('log'),
              category: 'movement',
              text: `SKIFF EVASION: Poling silently through flooded cypress channels, ${formatTributeNames(skiffParty)} ${pv(skiffParty, 'glides', 'glide')} cleanly past wading ${formatTributeNames(wadeParty)} without raising a ripple.`,
              involvedIds: [...skiffParty.map((p) => p.id), ...wadeParty.map((p) => p.id)],
            });
            return { ranIntoAnotherParty: false, encounteredIds };
          }
        }
        const aBlind = actingParty.some((m) => m.biomeState?.bayouInMossBlind);
        const bBlind = targetParty.some((m) => m.biomeState?.bayouInMossBlind);
        if (aBlind !== bBlind && rollChance(0.72)) {
          actingParty = aBlind ? actingParty : targetParty;
          targetParty = aBlind ? targetParty : actingParty;
          naturalBiomeVantage = true;
        }
      } else if (encTheme === 'cavern') {
        const aLit = actingParty.some((m) => m.hasGlowLantern && !m.biomeState?.cavernLanternDoused);
        const bLit = targetParty.some((m) => m.hasGlowLantern && !m.biomeState?.cavernLanternDoused);
        if (aLit !== bLit && rollChance(0.72)) {
          // The party in the dark spots the glowing lantern beacon first!
          const shadowParty = aLit ? targetParty : actingParty;
          const beaconParty = aLit ? actingParty : targetParty;
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `CAVERN BEACON SPOTTED: Glowing lantern light betrays ${formatTributeNames(beaconParty)} down the dark tunnel—${formatTributeNames(shadowParty)} ${pv(shadowParty, 'spots', 'spot')} ${beaconParty.length === 1 ? getPronouns(beaconParty[0]).obj : 'them'} first from the shadows!`,
            involvedIds: [...shadowParty.map((p) => p.id), ...beaconParty.map((p) => p.id)],
          });
          actingParty = shadowParty;
          targetParty = beaconParty;
          naturalBiomeVantage = true;
        }
      } else if (encTheme === 'savanna') {
        const aStalk = actingParty.some((m) => m.biomeState?.savannaStalking);
        const bStalk = targetParty.some((m) => m.biomeState?.savannaStalking);
        if (aStalk !== bStalk && rollChance(0.72)) {
          actingParty = aStalk ? actingParty : targetParty;
          targetParty = aStalk ? targetParty : actingParty;
          naturalBiomeVantage = true;
        }
      } else if (encTheme === 'volcano') {
        const anyChoked = [...actingParty, ...targetParty].some((m) => (m.biomeState?.volcanoSulfurChokedTurns ?? 0) > 0);
        if (anyChoked) naturalBiomeExposedMutual = true;
        // Thermal Spring Steam-Cover Ambush risk at Thermal Springs (lake)
        if (actingParty[0]?.location === 'lake' && rollChance(0.45)) {
          const aWounded = actingParty.some((m) => m.criticalInjuries.length > 0);
          const bWounded = targetParty.some((m) => m.criticalInjuries.length > 0);
          const ambusher = bWounded && !aWounded ? actingParty : aWounded && !bWounded ? targetParty : actingParty;
          const prey = ambusher === actingParty ? targetParty : actingParty;
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `STEAM-VEIL AMBUSH: Creeping through billowing geothermal mist at the Thermal Springs, ${formatTributeNames(ambusher)} ${pv(ambusher, 'closes', 'close')} right up on ${formatTributeNames(prey)} before the steam parts!`,
            involvedIds: [...ambusher.map((p) => p.id), ...prey.map((p) => p.id)],
          });
          actingParty = ambusher;
          targetParty = prey;
          naturalBiomeVantage = true;
        }
      }
    }

    const activeLivingParty = actingParty;
    const activeFoundParty = targetParty;

    const relocatePartyOffCornucopia = (group: TributeState[]): LocationId | null => {
      if (isOriginalCapitolArena(state) || state.config.arenaThemeId === 'labyrinth_maze') return null;
      const aliveGrp = group.filter((m) => m.alive);
      if (state.finalEventOccurred || aliveGrp.length === 0) return null;
      if (aliveGrp[0].location !== 'cornucopia') return null;
      const candidates: LocationId[] = ['forest', 'field', 'lake'];
      let dest: LocationId = pickRandom<LocationId>(candidates);
      if (state.config.arenaThemeId === 'godzilla_tokyo') {
        const kaijuLocs = new Set<LocationId>();
        if (state.godzillaLocation) kaijuLocs.add(state.godzillaLocation);
        if (state.activeGuestKaiju) {
          kaijuLocs.add(state.activeGuestKaiju.location);
        }
        const safeLocs = candidates.filter((c) => !kaijuLocs.has(c));
        if (safeLocs.length > 0 && rollChance(0.88)) {
          dest = pickRandom<LocationId>(safeLocs);
        }
      }
      for (const m of aliveGrp) setTributeLocation(m, dest);
      const tId = aliveGrp[0].teamId;
      if (tId && state.teams[tId]) {
        const teamAlive = getTeamMembers(state, tId);
        if (teamAlive.every((m) => m.location !== 'cornucopia')) {
          state.teams[tId].location = dest;
        }
      }
      return dest;
    };

    // Urban Ruins: Restored Power Grid floodlights expose silhouettes and block unseen ambushes!
    const ruinsFloodlightActive =
      state.config.arenaThemeId === 'ruins' &&
      Boolean(state.biomeSystemState?.ruinsPowerRestored);

    // 50% unnoticed spot vs 50% mutual spot (jabber jays, sulfur coughing & restored ruins floodlights force mutual spot; camouflage/canopy/biome vantage grants unnoticed)
    const forcedMutualSpot =
      (Boolean(options.forcedMutualSpot) || ruinsFloodlightActive || naturalBiomeExposedMutual) &&
      !camoUnnoticed &&
      !jungleCanopyVantage &&
      !naturalBiomeVantage;
    const isSpotted =
      camoUnnoticed || jungleCanopyVantage || naturalBiomeVantage
        ? false
        : forcedMutualSpot
        ? true
        : rollChance(0.5);
    const canSneak = !isSpotted;

    const spotActorNames = formatTributeNames(activeLivingParty);
    const spotFoundNames = formatTributeNames(activeFoundParty);
    const mutteringInFound = activeFoundParty.filter(
      (f) => f.mutteredThisPhase || nightFireOptions?.mutteringTributeIds?.has(f.id)
    );
    const mutteringInAny = [...activeLivingParty, ...activeFoundParty].filter(
      (t) => t.mutteredThisPhase || nightFireOptions?.mutteringTributeIds?.has(t.id)
    );

    const campCombatOpts = isCampEncounter
      ? { campDefenseSide: 'B' as const, campTeamId }
      : undefined;

    const eitherMultiSpot = activeLivingParty.length > 1 || activeFoundParty.length > 1;
    let spotText: string | null = null;
    if (camoUnnoticed) {
      // Deferred until sneakDecision is known so hiding vs ambushing/parleying text matches what happens next
      spotText = null;
    } else if (jungleCanopyVantage) {
      spotText = `CANOPY VANTAGE: From high in the vine canopy, ${spotActorNames} ${pv(activeLivingParty, 'spots', 'spot')} ${spotFoundNames} moving along the jungle floor below without being noticed!`;
    } else if (isCampEncounter) {
      const campOwnerLabel =
        campTeamId && state.teams[campTeamId]
          ? `${state.tributes[state.teams[campTeamId].leaderId]?.name ?? activeFoundParty[0].name}'s team`
          : activeFoundParty[0].name;
      spotText = canSneak
        ? `${spotActorNames} ${pv(activeLivingParty, 'finds', 'find')} ${campOwnerLabel}'s camp and ${pv(activeLivingParty, 'spots', 'spot')} ${spotFoundNames} guarding it without being noticed.`
        : `${spotActorNames} ${pv(activeLivingParty, 'stumbles', 'stumble')} right into ${campOwnerLabel}'s camp, where ${spotFoundNames} ${pv(activeFoundParty, 'spots', 'spot')} ${activeLivingParty.length === 1 ? getPronouns(activeLivingParty[0]).obj : 'them'} right away!`;
    } else if (canSneak) {
      spotText =
        mutteringInFound.length > 0
          ? `${spotActorNames} ${pv(activeLivingParty, 'hears', 'hear')} ${formatTributeNames(mutteringInFound)} muttering aloud and ${pv(activeLivingParty, 'spots', 'spot')} ${spotFoundNames} without being noticed.`
          : `${spotActorNames} ${pv(activeLivingParty, 'spots', 'spot')} ${spotFoundNames} without being noticed.`;
    } else if (ruinsFloodlightActive && !options.forcedMutualSpot) {
      spotText = eitherMultiSpot
        ? `FLOODLIGHT EXPOSURE: Glaring substation floodlights sweep across the ruins, exposing ${spotActorNames} and ${spotFoundNames} to each other at the exact same moment!`
        : `FLOODLIGHT EXPOSURE: Restored substation floodlights cast stark shadows across the ruins, revealing ${spotActorNames} and ${spotFoundNames} to each other simultaneously!`;
    } else if (forcedMutualSpot) {
      if (options.forcedMutualSpot) {
        const curBiomeId = state.config.arenaThemeId;
        const commotionLead =
          curBiomeId === 'desert'
            ? 'Drawn by the commotion across the scorching flats'
            : curBiomeId === 'jungle'
            ? 'Drawn by the commotion beneath the canopy'
            : curBiomeId === 'ruins'
            ? 'Drawn by the commotion echoing through the ruins'
            : `Drawn by the commotion of the ${getArenaTheme(curBiomeId).hazards.jabberJaysName || 'jabber jays'}`;
        spotText = eitherMultiSpot
          ? `${commotionLead}, ${spotActorNames} ${pv(activeLivingParty, 'runs', 'run')} into ${spotFoundNames}—both sides spot each other at the same time!`
          : `${commotionLead}, ${spotActorNames} and ${spotFoundNames} spot each other at the same time!`;
      } else {
        spotText = eitherMultiSpot
          ? `Giving away their positions in the harsh terrain, ${spotActorNames} ${pv(activeLivingParty, 'runs', 'run')} into ${spotFoundNames}—both sides spot each other at the same time!`
          : `Giving away their positions in the harsh terrain, ${spotActorNames} and ${spotFoundNames} spot each other at the same time!`;
      }
    } else if (mutteringInAny.length > 0) {
      spotText = eitherMultiSpot
        ? `After hearing ${formatTributeNames(mutteringInAny)} muttering aloud nearby, ${spotActorNames} ${pv(activeLivingParty, 'crosses', 'cross')} paths with ${spotFoundNames}—both sides spot each other at the same time!`
        : `After hearing ${formatTributeNames(mutteringInAny)} muttering aloud nearby, ${spotActorNames} and ${spotFoundNames} spot each other at the same time!`;
    } else {
      spotText = eitherMultiSpot
        ? `${spotActorNames} ${pv(activeLivingParty, 'crosses', 'cross')} paths with ${spotFoundNames}—both sides spot each other at the same time!`
        : `${spotActorNames} and ${spotFoundNames} spot each other at the same time!`;
    }

    if (spotText) {
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: spotText,
        involvedIds: [...activeLivingParty.map((p) => p.id), ...activeFoundParty.map((f) => f.id)],
      });
    }

    // Bind swapped references if camouflage inverted actor/target
    if (activeLivingParty !== livingParty) {
      const nextLiving = [...activeLivingParty];
      const nextFound = [...activeFoundParty];
      livingParty.splice(0, livingParty.length, ...nextLiving);
      foundParty.splice(0, foundParty.length, ...nextFound);
    }

    const leaderA = getPartyLeader(state, livingParty);
    const leaderB = getPartyLeader(state, foundParty);

    const livingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
    const noRunAllowed = state.finalEventOccurred || livingCount <= 2;
    const isFinalTwoGood = isFinalTwoGoodPair(state, livingParty, foundParty);
    const evilFakeFromA = getFinalTwoEvilFakeTarget(state, livingParty, foundParty);
    const canPersuade =
      canAttemptAllianceOffer(state, livingParty, foundParty) ||
      isFinalTwoGood ||
      Boolean(evilFakeFromA);
    const aHasVendetta = partyHasVendettaAgainst(livingParty, foundParty);
    const aGrudgeScale = getKilledAllyGrudgeInfo(state, livingParty, foundParty).halvedOdds
      ? 0.5
      : 1;

    if (canSneak) {
      const diff = livingParty.length - foundParty.length;
      let sneakDecision = chooseEncounterDecision(
        diff,
        getEffectiveEncounterCourage(leaderA),
        !noRunAllowed && !aHasVendetta,
        canPersuade,
        aGrudgeScale,
        {
          arcticCoop: state.config.arenaThemeId === 'arctic_station' && !state.finalEventOccurred,
          arcticFinalTwoHumans: isArcticFinalTwoHumans(state, livingParty, foundParty),
          godzillaCoop: state.config.arenaThemeId === 'godzilla_tokyo' && !state.finalEventOccurred,
          isSoloThing: livingParty.length === 1 && isSoloUnexposedThing(livingParty[0]),
        }
      );
      if (
        sneakDecision === 'fight' &&
        !aHasVendetta &&
        findLifeDebtBetweenParties(livingParty, foundParty) !== null
      ) {
        if (canPersuade && rollChance(0.65)) {
          sneakDecision = 'persuade';
        } else if (!noRunAllowed && rollChance(0.5)) {
          sneakDecision = 'run';
        }
      }

      if (camoUnnoticed) {
        const c = livingParty[0];
        const camoTheme = getArenaTheme(state.config.arenaThemeId);
        const camoCover =
          c.location === 'cornucopia'
            ? `among overturned crates and the shadow of ${camoTheme.locationNarrativeLabels.cornucopia}`
            : camoTheme.id === 'desert'
            ? 'among sand drifts and desert scrub'
            : camoTheme.id === 'tundra'
            ? 'in snowdrifts and frost-rimmed cover'
            : camoTheme.id === 'jungle'
            ? 'amid tangled vines and dense undergrowth'
            : camoTheme.id === 'ruins'
            ? 'behind shattered rubble and shadowed masonry'
            : camoTheme.id === 'volcano'
            ? 'behind blackened basalt slabs and ash drifts'
            : camoTheme.id === 'archipelago'
            ? 'tucked among mangrove roots and palm fronds'
            : camoTheme.id === 'bayou'
            ? 'submerged behind mossy cypress knees and bog reeds'
            : camoTheme.id === 'cavern'
            ? 'in the dark shadow of towering stalagmites'
            : camoTheme.id === 'alpine'
            ? 'pressed into snow-dusted granite crags'
            : camoTheme.id === 'biodome'
            ? 'behind titanium bulkheads and drifting kelp tanks'
            : camoTheme.id === 'moor'
            ? 'shrouded behind mossy headstones and thick barrow mist'
            : camoTheme.id === 'savanna'
            ? 'crouched low inside shoulder-high golden tallgrass'
            : 'in mud and foliage';
        const camoLogText =
          sneakDecision === 'run'
            ? `Hidden ${camoCover}, ${c.name} stays completely unnoticed as ${spotFoundNames} ${pv(foundParty, 'passes', 'pass')} right by.`
            : `Hidden ${camoCover}, ${c.name} spots ${spotFoundNames} approaching completely unaware.`;
        const alreadyLoggedSameUnnoticed =
          sneakDecision === 'run' &&
          logs.some((existing) => existing.text === camoLogText);
        if (!alreadyLoggedSameUnnoticed) {
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: camoLogText,
            involvedIds: [c.id, ...foundParty.map((f) => f.id)],
          });
        }
      }

      if (sneakDecision === 'persuade' || sneakDecision === 'run') {
        if (sneakDecision === 'persuade') {
          const sneakHateStatus = assessPersuasionHateStatus(
            state,
            livingParty,
            foundParty,
            leaderB
          );
          const sneakEvilTruthRelic = evilFakeFromA
            ? getTruthDetectionRelic(evilFakeFromA.target)
            : null;
          const persuadeProb = evilFakeFromA
            ? sneakEvilTruthRelic
              ? 0
              : evilFakeFromA.isRomance
              ? 1 - getFinalTwoRomanceBetrayalDetectChance(evilFakeFromA.target, evilFakeFromA.evil)
              : getSpareProbability(
                  getEffectiveMorality(leaderB),
                  leaderA.cha,
                  getFullTeamSizeForParty(state, foundParty),
                  isSuperEvil(leaderB)
                ) * 0.5
            : isFinalTwoGood
            ? getSpareProbability(
                getEffectiveMorality(leaderB),
                leaderA.cha,
                getFullTeamSizeForParty(state, foundParty),
                isSuperEvil(leaderB)
              )
            : getAlliancePersuasionProbability(
                state,
                livingParty,
                foundParty,
                leaderA,
                leaderB
              );
          const peacefulItemOffer =
            !evilFakeFromA && !isFinalTwoGood
              ? findOfferableCriticalItemForAlliance(state, livingParty, foundParty)
              : null;
          if (rollChance(persuadeProb)) {
            recordSuccessfulPersuasion(leaderA, `Persuaded ${leaderB.name} into an alliance`);
            recordPersuasionSuccess(state, leaderA, logs);
            if (isFinalTwoGood) {
              recordGoodDeed(leaderB, leaderA, state, 'accepting their alliance offer');
              logs.push({
                id: nextId('log'),
                category: 'social',
                text: `${leaderA.name} approaches ${leaderB.name} peacefully and persuades ${getPronouns(leaderB).obj} to refuse the final fight and stand together against the Capitol.`,
                involvedIds: [leaderA.id, leaderB.id],
              });
              resolveNightlockOrStandoff(
                state,
                leaderA,
                leaderB,
                logs,
                phaseLabel,
                'allies'
              );
              return { ranIntoAnotherParty, encounteredIds };
            }
            if (evilFakeFromA) {
              executeEvilFakeNightlockSuccess(
                state,
                evilFakeFromA.evil,
                evilFakeFromA.target,
                logs,
                phaseLabel,
                evilFakeFromA.isRomance ? 'romance' : 'rival'
              );
              return { ranIntoAnotherParty, encounteredIds };
            }
            recordGoodDeed(leaderB, leaderA, state, 'accepting their alliance offer');
            // Merge into the larger overall team
            const fullSizeA = getFullTeamSizeForParty(state, livingParty);
            const fullSizeB = getFullTeamSizeForParty(state, foundParty);
            const fullPartyA =
              livingParty[0].teamId && state.teams[livingParty[0].teamId]
                ? getTeamMembers(state, livingParty[0].teamId)
                : livingParty;
            const fullPartyB =
              foundParty[0].teamId && state.teams[foundParty[0].teamId]
                ? getTeamMembers(state, foundParty[0].teamId)
                : foundParty;
            if (fullSizeA > fullSizeB) {
              mergePartiesIntoTeam(
                state,
                fullPartyA,
                fullPartyB,
                undefined,
                phaseLabel,
                'joined via peaceful alliance'
              );
            } else {
              mergePartiesIntoTeam(
                state,
                fullPartyB,
                fullPartyA,
                undefined,
                phaseLabel,
                'joined via peaceful alliance'
              );
            }
            const sneakConsequences = applyHatedJoinLeaderConsequences(sneakHateStatus, state);
            const peacefulItemTransfer = peacefulItemOffer
              ? transferOfferedCriticalItemForAlliance(
                  state,
                  peacefulItemOffer,
                  phaseLabel
                )
              : { note: '', followUpLogs: [] };
            const targetObj =
              foundParty.length === 1 ? getPronouns(foundParty[0]).obj : 'them';
            const livingNames = formatTributeNames(livingParty);
            const foundNames = formatTributeNames(foundParty);
            const peacefulAllianceText =
              sneakHateStatus.hatersInTarget.length > 0
                ? buildHatedJoinSuccessText(
                    livingParty,
                    foundParty,
                    leaderA,
                    sneakHateStatus,
                    sneakConsequences,
                    'peaceful'
                  )
                : livingParty.length > 1 && foundParty.length > 1
                ? pickRandom([
                    `${leaderA.name}'s group (${livingNames}) approaches ${leaderB.name}'s group (${foundNames}) peacefully, and the two sides agree to merge into one alliance.`,
                    `${leaderA.name} steps into view with hands raised on behalf of ${livingNames} and persuades ${leaderB.name}'s group (${foundNames}) to merge their teams.`,
                    `After a calm parley, ${leaderA.name}'s group (${livingNames}) and ${leaderB.name}'s group (${foundNames}) decide to combine forces into a single alliance.`,
                  ])
                : livingParty.length > 1 && foundParty.length === 1
                ? pickRandom([
                    `${leaderA.name} approaches ${foundNames} peacefully and persuades ${targetObj} to join ${leaderA.name}'s team (${livingNames}).`,
                    `${leaderA.name} steps into view with hands raised and talks ${foundNames} into joining ${leaderA.name}'s group (${livingNames}).`,
                    `${leaderA.name} calls out calmly to ${foundNames}, convincing ${targetObj} to team up with ${livingNames}.`,
                  ])
                : livingParty.length === 1 && foundParty.length > 1
                ? pickRandom([
                    `${leaderA.name} approaches ${leaderB.name}'s team (${foundNames}) peacefully and persuades them to form an alliance.`,
                    `${leaderA.name} steps into view with hands raised and talks ${leaderB.name}'s group (${foundNames}) into joining forces.`,
                    `${leaderA.name} initiates a cautious parley with ${leaderB.name}'s team (${foundNames}), and they agree to let ${getPronouns(leaderA).obj} join.`,
                  ])
                : pickRandom([
                    `${leaderA.name} approaches ${foundNames} peacefully and persuades ${targetObj} to form an alliance.`,
                    `${leaderA.name} steps into view with hands raised and talks ${foundNames} into joining forces.`,
                    `${leaderA.name} calls out calmly to ${foundNames}, convincing ${targetObj} that they have a better shot at surviving together.`,
                    `${leaderA.name} initiates a cautious parley with ${foundNames}, and they agree to team up.`,
                  ]);
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${peacefulAllianceText}${peacefulItemTransfer.note}`,
              involvedIds: Array.from(
                new Set([
                  ...livingParty.map((p) => p.id),
                  ...foundParty.map((f) => f.id),
                  ...sneakHateStatus.hatersInTarget.map((h) => h.hater.id),
                ])
              ),
            });
            if (peacefulItemTransfer.followUpLogs.length > 0) {
              logs.push(...peacefulItemTransfer.followUpLogs);
            }
          } else {
            const grudgeInfo = getKilledAllyGrudgeInfo(state, livingParty, foundParty);
            const grudgeTail =
              grudgeInfo.murderedAllyNames.length > 0
                ? ` because they murdered ${formatNameList(grudgeInfo.murderedAllyNames)}`
                : '';
            const hateConflict = getAllianceHateConflict(state, livingParty, foundParty);
            const proposerTeammateVeto =
              !hateConflict.bHatesA &&
              hateConflict.aHatesB &&
              hateConflict.aHatesB.hater.id !== leaderA.id
                ? hateConflict.aHatesB
                : null;
            const hateRefusal = hateConflict.bHatesA ?? proposerTeammateVeto;
            const offerRejectNote = peacefulItemOffer
              ? ` (even when ${peacefulItemOffer.donor.name} offers ${peacefulItemOffer.itemLabel} for ${peacefulItemOffer.recipient.name})`
              : '';
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: isFinalTwoGood
                ? `${leaderA.name} tries to persuade ${leaderB.name} to refuse the final duel, but ${leaderB.name} steels ${getPronouns(leaderB).refl} and attacks!`
                : evilFakeFromA
                ? sneakEvilTruthRelic
                  ? `${leaderA.name} proposes a ${getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName} double-suicide pact to ${leaderB.name}, but ${leaderB.name}'s ${sneakEvilTruthRelic} instantly exposes the lie and ${leaderB.name} attacks!`
                  : evilFakeFromA.isRomance
                  ? `${leaderA.name} proposes a ${getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName} double-suicide pact to ${getPronouns(leaderA).poss} romantic partner ${leaderB.name}, but ${leaderB.name} realizes ${leaderA.name} plans to betray and kill ${getPronouns(leaderB).obj} and opts to fight!`
                  : `${leaderA.name} proposes a ${getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName} double-suicide pact to ${leaderB.name}, but ${leaderB.name} sees through the deception and attacks!`
                : hateRefusal
                ? hateRefusal.hater.id === leaderB.id
                  ? `${leaderA.name} approaches ${leaderB.name} peacefully with an offer to team up${offerRejectNote}, but ${leaderB.name} refuses to let ${hateRefusal.hated.name} join the team because ${getPronouns(leaderB).subj} ${v(leaderB, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and attacks!`
                  : proposerTeammateVeto
                  ? `${leaderA.name} approaches ${foundParty.length > 1 ? `${leaderB.name}'s group` : leaderB.name} peacefully with an offer to team up${offerRejectNote}, but teammate ${hateRefusal.hater.name} refuses to let ${hateRefusal.hated.name} join the team because ${getPronouns(hateRefusal.hater).subj} ${v(hateRefusal.hater, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and combat breaks out!`
                  : `${leaderA.name} approaches ${foundParty.length > 1 ? `${leaderB.name}'s group` : leaderB.name} peacefully with an offer to team up${offerRejectNote}, but ${hateRefusal.hater.name} refuses to let ${hateRefusal.hated.name} join the team because ${getPronouns(hateRefusal.hater).subj} ${v(hateRefusal.hater, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and they attack!`
                : grudgeTail
                ? `${leaderA.name} tries to win ${leaderB.name} over with an offer of alliance${offerRejectNote}, but ${leaderB.name} refuses${grudgeTail} and attacks!`
                : offerRejectNote
                ? `${leaderA.name} tries to win ${leaderB.name} over with an offer of alliance${offerRejectNote}, but ${leaderB.name} refuses and strikes!`
                : pickRandom([
                    `${leaderA.name} attempts to negotiate an alliance with ${leaderB.name}, but negotiations collapse into combat!`,
                    `${leaderA.name} approaches ${leaderB.name} hoping for a truce, only to be met with cold hostility and ${state.config.noWeaponsOrArmor ? 'combat-ready stances' : 'raised weapons'}!`,
                    `${leaderA.name} tries to win ${leaderB.name} over with an offer of alliance, but ${leaderB.name} refuses and strikes!`,
                  ]),
              involvedIds: Array.from(
                new Set([
                  leaderA.id,
                  leaderB.id,
                  ...(hateRefusal ? [hateRefusal.hater.id, hateRefusal.hated.id] : []),
                ])
              ),
            });
            resolveTeamVsTeamCombat(state, livingParty, foundParty, logs, phaseLabel, campCombatOpts);
          }
        } else {
          if (
            !camoUnnoticed &&
            livingParty.length === 1 &&
            !livingParty[0].teamId &&
            ((nightFireOptions?.isNight && foundParty.length >= 1) ||
              (!nightFireOptions?.isNight && isCampEncounter && foundParty.length >= 1))
          ) {
            const isNightSkim = Boolean(nightFireOptions?.isNight);
            const neededSupplies = getDesperateCampTheftNeeds(
              state,
              livingParty[0],
              isNightSkim
            );
            if (neededSupplies.length > 0) {
              attemptSoloCampSkimming(
                state,
                livingParty[0],
                foundParty,
                neededSupplies,
                logs,
                phaseLabel,
                isNightSkim
              );
              nightFireOptions?.onEncounterFinished?.(livingParty, foundParty, logs);
              return { ranIntoAnotherParty, encounteredIds };
            }
          }

          if (camoUnnoticed) {
            // Already logged the unnoticed camouflage hide sentence above
          } else {
            for (const p of livingParty) recordCombatFlee(p);
            const partyNames = formatTributeNames(livingParty);
            const fleeDest = relocatePartyOffCornucopia(livingParty);
            const destSuffix = fleeDest ? ` into ${locText(state, fleeDest)}` : '';
            logs.push({
              id: nextId('log'),
              category: 'movement',
              text: pickRandom([
                `${partyNames} quietly ${pv(livingParty, 'slips', 'slip')} away unseen${destSuffix}.`,
                `${partyNames} ${pv(livingParty, 'melts', 'melt')} back into cover without being detected${destSuffix}.`,
                `${partyNames} ${pv(livingParty, 'keeps', 'keep')} low and silently ${pv(livingParty, 'retreats', 'retreat')}${destSuffix}.`,
              ]),
              involvedIds: livingParty.map((p) => p.id),
            });
          }
        }
      } else if (options.hasTrackerJackers) {
        trackerJackersUsedInAmbush = true;
        const dropper = [...livingParty].sort((a, b) => b.dex - a.dex)[0];
        let dropperStealthOk = true;
        for (const obs of foundParty) {
          if (!rollChance(getEffectiveStealthProbability(dropper, obs))) {
            dropperStealthOk = false;
            break;
          }
        }

        const swarmName = getArenaTheme(state.config.arenaThemeId).hazards.trackerJackersName;
        if (dropperStealthOk) {
          recordBadDeed(
            dropper,
            foundParty,
            `Dropped a ${swarmName} nest onto ${formatTributeNames(foundParty)}`
          );
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${dropper.name} creeps into cover above ${formatTributeNames(foundParty)} and unleashes a massive ${swarmName} hive right onto ${foundParty.length === 1 ? getPronouns(foundParty[0]).poss : 'their'} camp!`,
            involvedIds: [dropper.id, ...foundParty.map((f) => f.id)],
          });

          const { hiveKilled } = resolveDroppedTrackerJackerHive(
            state,
            dropper,
            foundParty,
            logs,
            phaseLabel,
            'ambush'
          );
          const survivingAmbushers = livingParty.filter((p) => p.alive);
          if (hiveKilled.length > 0 && survivingAmbushers.length > 0) {
            lootDefeatedLosers(
              state,
              survivingAmbushers,
              hiveKilled,
              logs,
              phaseLabel,
              isCampEncounter && !foundParty.some((f) => f.alive)
                ? { lootMode: 'camp_full_team', campTeamId }
                : undefined
            );
          }
        } else {
          recordBadDeed(
            dropper,
            foundParty,
            `Attempted a sneak attack with a ${swarmName} nest on ${formatTributeNames(foundParty)}`
          );
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `${dropper.name} tries to sneak up to drop a ${swarmName} hive, but is spotted by ${formatTributeNames(foundParty)}!`,
            involvedIds: [dropper.id, ...foundParty.map((f) => f.id)],
          });
          resolveTeamVsTeamCombat(state, livingParty, foundParty, logs, phaseLabel, campCombatOpts);
        }
      } else {
        // Normal sneak attack!
        for (const atk of livingParty) {
          recordBadDeed(
            atk,
            foundParty,
            `Attempted a sneak attack on ${formatTributeNames(foundParty)}`
          );
        }
        // Check target trap first: noticing and avoiding it does NOT fail the sneak attack
        // (stealth checks run separately). Falling for the trap DOES blow cover and fail the sneak attack.
        const targetTrap = getPartyTrap(state, foundParty);
        let trapTriggered = false;
        if (targetTrap) {
          const avoidedTrap = triggerTrapOnParty(
            state,
            livingParty,
            foundParty,
            targetTrap,
            logs,
            phaseLabel,
            false,
            campCombatOpts,
            'Moving in for a sneak attack',
            true
          );
          trapTriggered = !avoidedTrap;
        }
        if (!trapTriggered) {
          let sneakOk = !ruinsFloodlightActive;
          if (sneakOk) {
            for (const atk of livingParty) {
              for (const obs of foundParty) {
                if (!rollChance(getEffectiveStealthProbability(atk, obs))) {
                  sneakOk = false;
                  break;
                }
              }
              if (!sneakOk) break;
            }
          }

          const useEnvironmentalAmbush =
            !state.finalEventOccurred &&
            livingParty.some((p) => p.int >= 0 || p.dex >= 1) &&
            rollChance(0.35);

          if (useEnvironmentalAmbush) {
            const pNames = formatTributeNames(livingParty);
            const fNames = formatTributeNames(foundParty);
            const envMethod = pickRandom([
              {
                setup: 'dislodge a heavy boulder slide onto',
                strike: 'unleashes a thundering boulder slide right onto',
                cause: 'crushed in a triggered rockslide ambush',
                woundType: 'crushed ribs from falling rock',
                isBlunt: true,
              },
              {
                setup: 'ignite a dry brushfire ring around',
                strike: 'ignites a sudden wall of dry brushfire right around',
                cause: 'incinerated in a triggered brushfire ambush',
                woundType: 'severe flash burns',
                isBlunt: false,
              },
              {
                setup: 'drop a deadfall timber overhang onto',
                strike: 'cuts loose a rigged deadfall timber overhang directly onto',
                cause: 'killed in a collapsing deadfall ambush',
                woundType: 'crushing impact trauma',
                isBlunt: true,
              },
            ]);
            if (sneakOk) {
              beginDeferredRespects(state);
              try {
                const leadAmb = getPartyLeader(state, livingParty);
                const bestInt = Math.max(...livingParty.map((p) => p.int));
                const killedVictims: TributeState[] = [];
                const injuredVictims: TributeState[] = [];
                for (const vic of foundParty) {
                  const killProb = Math.min(
                    0.55,
                    Math.max(0.22, 0.34 + bestInt * 0.04 - vic.dex * 0.03)
                  );
                  if (rollChance(killProb)) {
                    killedVictims.push(vic);
                  } else {
                    injuredVictims.push(vic);
                  }
                }
                const outcomeParts: string[] = [];
                if (killedVictims.length > 0) {
                  outcomeParts.push(`killing ${formatTributeNames(killedVictims)} outright`);
                }
                if (injuredVictims.length > 0) {
                  outcomeParts.push(`critically injuring ${formatTributeNames(injuredVictims)}`);
                }
                logs.push({
                  id: nextId('log'),
                  category: 'combat',
                  text: `ENVIRONMENTAL AMBUSH! Staying unseen, ${pNames} ${pv(livingParty, envMethod.strike, envMethod.strike.replace(/s\b/, ''))} ${fNames}, ${outcomeParts.join(' and ')}!`,
                  involvedIds: [...livingParty.map((p) => p.id), ...foundParty.map((f) => f.id)],
                });
                for (const vic of killedVictims) {
                  const leadScore = getCombatScore(leadAmb);
                  const vicScore = getCombatScore(vic);
                  killTribute(
                    state,
                    vic,
                    `${envMethod.cause} set by ${pNames}`,
                    phaseLabel,
                    logs,
                    leadAmb.id
                  );
                  if (!vic.alive && leadAmb.alive) {
                    recordStealthOrTrapKill(state, leadAmb, vic, leadScore, vicScore, logs);
                  }
                }
                for (const vic of injuredVictims) {
                  if (!vic.alive) continue;
                  applyCriticalInjury(
                    state,
                    vic,
                    {
                      id: nextId('inj'),
                      kind: 'wound',
                      bodyPart: chooseWoundBodyPart(vic),
                      woundType: envMethod.woundType,
                      isBlunt: envMethod.isBlunt,
                      isBandaged: false,
                      halfDaysUnbandaged: 0,
                      daysRemaining: getWoundDuration(vic.initialStr),
                      causedById: leadAmb.id,
                      causedByName: leadAmb.name,
                    },
                    logs,
                    phaseLabel
                  );
                  if (!vic.alive && !killedVictims.includes(vic)) {
                    killedVictims.push(vic);
                  }
                }
                if (killedVictims.length > 0 && leadAmb.alive) {
                  recordCycleHighlight(state, {
                    key: `lethal_ambush:${state.dayNumber}:${leadAmb.id}:${killedVictims.map((v) => v.id).join(',')}`,
                    tributeId: leadAmb.id,
                    tributeName: leadAmb.name,
                    kind: 'lethal_ambush',
                    summary: `eliminating ${formatTributeNames(killedVictims)} with a brutal environmental ambush`,
                    rewardFunds: killedVictims.length >= 2 ? 20 : 15,
                    dayNumber: state.dayNumber,
                    phaseLabel,
                  });
                }

                const survivors = foundParty.filter((f) => f.alive);
                if (survivors.length > 0) {
                  resolveTeamVsTeamCombat(state, livingParty, survivors, logs, phaseLabel, {
                    ...campCombatOpts,
                    extraInitialCountB: killedVictims.length,
                  });
                  const aliveAmbushers = livingParty.filter((p) => p.alive);
                  if (aliveAmbushers.length > 0 && !survivors.some((s) => s.alive) && killedVictims.length > 0) {
                    lootDefeatedLosers(
                      state,
                      aliveAmbushers,
                      killedVictims,
                      logs,
                      phaseLabel,
                      isCampEncounter
                        ? { lootMode: 'camp_full_team', campTeamId }
                        : undefined
                    );
                  }
                } else if (killedVictims.length > 0) {
                  lootDefeatedLosers(
                    state,
                    livingParty,
                    killedVictims,
                    logs,
                    phaseLabel,
                    isCampEncounter
                      ? { lootMode: 'camp_full_team', campTeamId }
                      : undefined
                  );
                }
              } finally {
                endDeferredRespectsAndFlush(state, logs);
              }
            } else {
              logs.push({
                id: nextId('log'),
                category: 'combat',
                text: `${pNames} ${pv(livingParty, 'tries', 'try')} to ${envMethod.setup} ${fNames} in an environmental ambush, but ${fNames} ${pv(foundParty, 'spots', 'spot')} the setup in time and ${pv(foundParty, 'rushes', 'rush')} them!`,
                involvedIds: [...livingParty.map((p) => p.id), ...foundParty.map((f) => f.id)],
              });
              resolveTeamVsTeamCombat(state, livingParty, foundParty, logs, phaseLabel, campCombatOpts);
            }
          } else if (sneakOk) {
            beginDeferredRespects(state);
            try {
              logActiveVehicleFootOptOuts(state, livingParty, logs);
              const ambushUnits = collapsePartyVehicleUnits(state, livingParty);
              const ambushKills = Math.min(ambushUnits.length, foundParty.length);
              const shuffledTargets = shuffle(foundParty);
              const killedVictims = shuffledTargets.slice(0, ambushKills);
              const survivors = shuffledTargets.slice(ambushKills);

              for (let i = 0; i < killedVictims.length; i++) {
                const atk = ambushUnits[i];
                const vic = killedVictims[i];
                const atkScore = getCombatScore(atk);
                const vicScore = getCombatScore(vic);
                const wep = WEAPONS[atk.weaponId] || WEAPONS.fists;
                const blow = generateKillBlowMessage(atk, vic, wep, {
                  finalEventType: state.finalEventType,
                  arenaThemeId: state.config.arenaThemeId,
                });
                maybeRecordGruesomeKillBadDeed(atk, vic, blow);
                const ambushPrefix = pickRandom([
                  'Launching a silent ambush,',
                  'Striking from the shadows,',
                  'Catching the enemy completely off guard,',
                  'Bursting out of hiding without warning,',
                ]);
                logs.push({
                  id: nextId('log'),
                  category: 'combat',
                  text: `${ambushPrefix} ${lowercaseClauseLead(blow.message)}`,
                  involvedIds: expandHaloVehicleInvolvedIds(state, [atk, vic]),
                });
                killTribute(state, vic, blow.causeOfDeath, phaseLabel, logs, atk.id);
                if (!vic.alive && atk.alive) {
                  recordStealthOrTrapKill(state, atk, vic, atkScore, vicScore, logs);
                }
              }

              if (survivors.length > 0) {
                for (const p of livingParty) p.openingAmbushBonusActive = true;
                try {
                  resolveTeamVsTeamCombat(state, livingParty, survivors, logs, phaseLabel, {
                    ...campCombatOpts,
                    extraInitialCountB: killedVictims.length,
                  });
                } finally {
                  for (const p of livingParty) p.openingAmbushBonusActive = false;
                }
                const aliveAmbushers = livingParty.filter((p) => p.alive);
                if (aliveAmbushers.length > 0 && !survivors.some((s) => s.alive)) {
                  lootDefeatedLosers(
                    state,
                    aliveAmbushers,
                    killedVictims,
                    logs,
                    phaseLabel,
                    isCampEncounter
                      ? { lootMode: 'camp_full_team', campTeamId }
                      : undefined
                  );
                }
              } else {
                lootDefeatedLosers(
                  state,
                  livingParty,
                  killedVictims,
                  logs,
                  phaseLabel,
                  isCampEncounter
                    ? { lootMode: 'camp_full_team', campTeamId }
                    : undefined
                );
              }
            } finally {
              endDeferredRespectsAndFlush(state, logs);
            }
          } else {
            const pNames = formatTributeNames(livingParty);
            const fNames = formatTributeNames(foundParty);
            const fObj = foundParty.length === 1 ? getPronouns(foundParty[0]).obj : 'them';
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: pickRandom([
                `${pNames} ${pv(livingParty, 'attempts', 'attempt')} a sneak attack on ${fNames}, but ${pv(livingParty, 'snaps', 'snap')} a twig and ${pv(livingParty, 'alerts', 'alert')} ${fObj}!`,
                `${pNames} ${pv(livingParty, 'tries', 'try')} to ambush ${fNames}, but ${fNames} ${pv(foundParty, 'spots', 'spot')} the movement just in time!`,
                `${pNames} ${pv(livingParty, 'creeps', 'creep')} up on ${fNames}, only for loose gravel to give away the ambush!`,
              ]),
              involvedIds: [...livingParty.map((p) => p.id), ...foundParty.map((f) => f.id)],
            });
            resolveTeamVsTeamCombat(state, livingParty, foundParty, logs, phaseLabel, campCombatOpts);
          }
        }
      }
    } else {
      // Mutual spotted encounter: check for pre-encounter defection BEFORE deciding run / persuade / fight
      const preDefectionBetrayalStartIdx = state.betrayalHistory.length;
      const preDefectionDeathStartIdx = state.deathLog.length;
      let preEncounterFailedDefectors: TributeState[] = [];
      const preDefection = tryPreCombatDefection(
        state,
        livingParty,
        foundParty,
        logs,
        phaseLabel,
        { deferThreeWayLog: true }
      );
      if (preDefection) {
        livingParty.splice(0, livingParty.length, ...preDefection.newPartyA);
        foundParty.splice(0, foundParty.length, ...preDefection.newPartyB);
        preEncounterFailedDefectors = preDefection.failedDefectors;

        // If every member of an outnumbered subgroup defected, handle cleanly without empty parties
        if (livingParty.length === 0 || foundParty.length === 0) {
          if (preEncounterFailedDefectors.length === 0) {
            nightFireOptions?.onEncounterFinished?.(livingParty, foundParty, logs);
            return { ranIntoAnotherParty, encounteredIds };
          }
          if (livingParty.length === 0) {
            livingParty.splice(0, livingParty.length, ...preEncounterFailedDefectors);
          } else {
            foundParty.splice(0, foundParty.length, ...preEncounterFailedDefectors);
          }
          preEncounterFailedDefectors = [];
        }
      }

      const encLeaderA = getPartyLeader(state, livingParty);
      const encLeaderB = getPartyLeader(state, foundParty);
      const mutualCombatOpts = { ...campCombatOpts, skipDefection: true };

      const emitFailedDefectorsSlipAway = (reasonPrefix: string) => {
        const aliveFailed = preEncounterFailedDefectors.filter((d) => d.alive);
        if (aliveFailed.length === 0) return;
        const dest = relocatePartyOffCornucopia(aliveFailed);
        const destSuffix = dest ? ` into ${locText(state, dest)}` : '';
        const names = formatTributeNames(aliveFailed);
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text:
            aliveFailed.length >= 2
              ? `${reasonPrefix}, ${names} band together and slip away on their own${destSuffix}.`
              : `${reasonPrefix}, ${names} slips away alone${destSuffix}.`,
          involvedIds: aliveFailed.map((d) => d.id),
        });
      };

      const startMutualCombat = () => {
        const aliveFailed = preEncounterFailedDefectors.filter((d) => d.alive);
        if (aliveFailed.length > 0) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text:
              aliveFailed.length >= 2
                ? `Rejected by both sides, ${formatTributeNames(aliveFailed)} band together as a third side, turning the clash into a chaotic three-way fight!`
                : `Rejected by both sides, ${aliveFailed[0].name} is forced to fight everyone alone in a chaotic three-way brawl!`,
            involvedIds: aliveFailed.map((d) => d.id),
          });
          resolveThreeWayChaoticFight(
            state,
            livingParty,
            foundParty,
            aliveFailed,
            logs,
            phaseLabel
          );
        } else {
          resolveTeamVsTeamCombat(
            state,
            livingParty,
            foundParty,
            logs,
            phaseLabel,
            mutualCombatOpts
          );
        }
      };

      const attachPreDefectionDeaths = () => {
        if (state.betrayalHistory.length <= preDefectionBetrayalStartIdx) return;
        const defectionDeaths = state.deathLog.slice(preDefectionDeathStartIdx);
        if (defectionDeaths.length === 0) return;
        for (let i = preDefectionBetrayalStartIdx; i < state.betrayalHistory.length; i++) {
          const bRec = state.betrayalHistory[i];
          if (bRec.kind !== 'combat_defection') continue;
          const involvedSet = new Set([bRec.betrayerId, ...bRec.targetIds]);
          const relevantDeaths = defectionDeaths.filter(
            (d) =>
              involvedSet.has(d.tributeId) ||
              (d.killerId ? involvedSet.has(d.killerId) : false)
          );
          if (relevantDeaths.length > 0) {
            bRec.deaths = [
              ...(bRec.deaths ?? []),
              ...relevantDeaths.map((d) => ({
                tributeId: d.tributeId,
                tributeName: d.name,
                district: d.district,
                causeOfDeath: d.causeOfDeath,
                killerName: d.killerName ?? null,
              })),
            ];
          }
        }
      };

      // Track initial encounter combat counts so outnumbered spotlights persist across chases/persuasions
      const encounterInitA = livingParty.filter(
        (t) => t.alive && !isCriticallyIncapacitated(state, t)
      ).length;
      const encounterInitB = foundParty.filter(
        (t) => t.alive && !isCriticallyIncapacitated(state, t)
      ).length;

      const startMutualCombatWithCounts = () => {
        const aliveFailed = preEncounterFailedDefectors.filter((d) => d.alive);
        if (aliveFailed.length > 0) {
          startMutualCombat();
        } else {
          resolveTeamVsTeamCombat(
            state,
            livingParty,
            foundParty,
            logs,
            phaseLabel,
            {
              ...mutualCombatOpts,
              initialEncounterCounts: { a: encounterInitA, b: encounterInitB },
            }
          );
        }
      };

      const startMutualChase = (runners: TributeState[], fighters: TributeState[]) => {
        const campDefendersSide = isCampEncounter
          ? runners === foundParty
            ? ('runners' as const)
            : ('fighters' as const)
          : undefined;
        emitFailedDefectorsSlipAway(
          'Taking advantage of the commotion after being rejected by both sides'
        );
        resolveChaseWithOptionalTrapLure(
          state,
          runners,
          fighters,
          logs,
          phaseLabel,
          isCampEncounter ? { campDefendersSide, campTeamId } : undefined
        );
        attachPreDefectionDeaths();
        if (runners.some((r) => Boolean(r.watchingTreeStandoffId))) {
          handleTreeWatchersInterrupted(state, runners, fighters, logs, phaseLabel);
        }
      };

      // Mutual spotted encounter: choose run / fight / persuade
      const decideSpottedAction = (
        selfParty: TributeState[],
        oppParty: TributeState[],
        selfLeader: TributeState,
        opts?: { allowRun?: boolean; allowPersuade?: boolean }
      ): 'run' | 'fight' | 'persuade' => {
        const diff = selfParty.length - oppParty.length;
        const hasVendetta = partyHasVendettaAgainst(selfParty, oppParty);
        const canRun =
          (opts?.allowRun ?? true) &&
          !noRunAllowed &&
          !hasVendetta &&
          !hasZeroEscapeChanceAgainst(selfParty, oppParty, selfLeader);
        const partyCanPersuade =
          (opts?.allowPersuade ?? true) &&
          (canAttemptAllianceOffer(state, selfParty, oppParty) ||
            isFinalTwoGoodPair(state, selfParty, oppParty) ||
            Boolean(getFinalTwoEvilFakeTarget(state, selfParty, oppParty)));
        const isFinalTwoRevokedBoost =
          Boolean(state.sameDistrictRuleRevoked) &&
          (isFinalTwoGoodPair(state, selfParty, oppParty) ||
            Boolean(getFinalTwoEvilFakeTarget(state, selfParty, oppParty)));
        const grudgeScale =
          getPersuadeAttemptHateMultiplier(state, selfParty, oppParty) *
          (isFinalTwoRevokedBoost ? 2 : 1);
        let decision = chooseEncounterDecision(
          diff,
          getEffectiveEncounterCourage(selfLeader),
          canRun,
          partyCanPersuade,
          grudgeScale,
          {
            arcticCoop: state.config.arenaThemeId === 'arctic_station' && !state.finalEventOccurred,
            arcticFinalTwoHumans: isArcticFinalTwoHumans(state, selfParty, oppParty),
            godzillaCoop: state.config.arenaThemeId === 'godzilla_tokyo' && !state.finalEventOccurred,
            isSoloThing: selfParty.length === 1 && isSoloUnexposedThing(selfParty[0]),
          }
        );
        if (
          decision === 'fight' &&
          !hasVendetta &&
          findLifeDebtBetweenParties(selfParty, oppParty) !== null
        ) {
          if (partyCanPersuade && rollChance(0.65)) {
            decision = 'persuade';
          } else if (canRun && rollChance(0.5)) {
            decision = 'run';
          }
        }
        return decision;
      };

      const actionA = decideSpottedAction(livingParty, foundParty, encLeaderA);
      const actionB = decideSpottedAction(foundParty, livingParty, encLeaderB);

      if (actionA === 'persuade' || actionB === 'persuade') {
        const bothPickedPersuade = actionA === 'persuade' && actionB === 'persuade';
        const persuaderParty = actionA === 'persuade' ? livingParty : foundParty;
        const targetParty = actionA === 'persuade' ? foundParty : livingParty;
        const pLeader = actionA === 'persuade' ? encLeaderA : encLeaderB;
        const tLeader = actionA === 'persuade' ? encLeaderB : encLeaderA;
        const targetAction = actionA === 'persuade' ? actionB : actionA;
        const finalTwoGood = isFinalTwoGoodPair(state, persuaderParty, targetParty);
        const evilFake = getFinalTwoEvilFakeTarget(state, persuaderParty, targetParty);
        const mutualHateStatus = assessPersuasionHateStatus(
          state,
          persuaderParty,
          targetParty,
          tLeader
        );

        const encEvilTruthRelic = evilFake ? getTruthDetectionRelic(evilFake.target) : null;
        const persuadeProb =
          bothPickedPersuade && !evilFake
            ? 1
            : evilFake
            ? encEvilTruthRelic
              ? 0
              : evilFake.isRomance
              ? 1 - getFinalTwoRomanceBetrayalDetectChance(evilFake.target, evilFake.evil)
              : getSpareProbability(
                  getEffectiveMorality(tLeader),
                  pLeader.cha,
                  getFullTeamSizeForParty(state, targetParty),
                  isSuperEvil(tLeader)
                ) * 0.5
            : finalTwoGood
            ? getSpareProbability(
                getEffectiveMorality(tLeader),
                pLeader.cha,
                getFullTeamSizeForParty(state, targetParty),
                isSuperEvil(tLeader)
              )
            : getAlliancePersuasionProbability(
                state,
                persuaderParty,
                targetParty,
                pLeader,
                tLeader
              );
        const encounterItemOffer =
          !evilFake && !finalTwoGood && !bothPickedPersuade
            ? findOfferableCriticalItemForAlliance(state, persuaderParty, targetParty)
            : null;
        if ((bothPickedPersuade && !evilFake) || rollChance(persuadeProb)) {
          recordSuccessfulPersuasion(pLeader, `Persuaded ${tLeader.name} into an alliance`);
          if (finalTwoGood) {
            recordGoodDeed(tLeader, pLeader, state, 'accepting their alliance offer');
            if (bothPickedPersuade) {
              recordGoodDeed(pLeader, tLeader, state, 'accepting their alliance offer');
            }
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: bothPickedPersuade
                ? `${pLeader.name} and ${tLeader.name} both ${state.config.noWeaponsOrArmor ? 'stand down' : 'lower their weapons'} and agree to defy the Capitol together.`
                : `${pLeader.name} appeals to ${tLeader.name}, persuading ${getPronouns(tLeader).obj} to ${state.config.noWeaponsOrArmor ? 'stand down' : 'lay down weapons'} and defy the Capitol together.`,
              involvedIds: [pLeader.id, tLeader.id],
            });
            resolveNightlockOrStandoff(
              state,
              pLeader,
              tLeader,
              logs,
              phaseLabel,
              'allies'
            );
            return { ranIntoAnotherParty, encounteredIds };
          }
          if (evilFake) {
            executeEvilFakeNightlockSuccess(
              state,
              evilFake.evil,
              evilFake.target,
              logs,
              phaseLabel,
              evilFake.isRomance ? 'romance' : 'rival'
            );
            return { ranIntoAnotherParty, encounteredIds };
          }
          recordGoodDeed(tLeader, pLeader, state, 'accepting their alliance offer');
          if (bothPickedPersuade) {
            recordGoodDeed(pLeader, tLeader, state, 'accepting their alliance offer');
          }
          const fullSizeP = getFullTeamSizeForParty(state, persuaderParty);
          const fullSizeT = getFullTeamSizeForParty(state, targetParty);
          const fullPersuader =
            persuaderParty[0].teamId && state.teams[persuaderParty[0].teamId]
              ? getTeamMembers(state, persuaderParty[0].teamId)
              : persuaderParty;
          const fullTarget =
            targetParty[0].teamId && state.teams[targetParty[0].teamId]
              ? getTeamMembers(state, targetParty[0].teamId)
              : targetParty;
          if (fullSizeP > fullSizeT) {
            mergePartiesIntoTeam(
              state,
              fullPersuader,
              fullTarget,
              undefined,
              phaseLabel,
              'joined via truce'
            );
          } else {
            mergePartiesIntoTeam(
              state,
              fullTarget,
              fullPersuader,
              undefined,
              phaseLabel,
              'joined via truce'
            );
          }
          const mutualConsequences = applyHatedJoinLeaderConsequences(mutualHateStatus, state);
          const encounterItemTransfer = encounterItemOffer
            ? transferOfferedCriticalItemForAlliance(
                state,
                encounterItemOffer,
                phaseLabel
              )
            : { note: '', followUpLogs: [] };
          const pMembers = formatTributeNames(persuaderParty);
          const tMembers = formatTributeNames(targetParty);
          const truceText =
            !bothPickedPersuade && mutualHateStatus.hatersInTarget.length > 0
              ? buildHatedJoinSuccessText(
                  persuaderParty,
                  targetParty,
                  pLeader,
                  mutualHateStatus,
                  mutualConsequences,
                  'truce'
                )
              : bothPickedPersuade
              ? persuaderParty.length === 1 && targetParty.length === 1
                ? `${pLeader.name} and ${tLeader.name} both propose an alliance and immediately join forces.`
                : `${pLeader.name}'s group (${pMembers}) and ${tLeader.name}'s group (${tMembers}) both seek a truce and immediately merge into one alliance.`
              : persuaderParty.length === 1 && targetParty.length === 1
              ? pickRandom([
                  `${pLeader.name} and ${tLeader.name} call a truce, forming a new team together.`,
                  `After a tense standoff, ${pLeader.name} convinces ${tLeader.name} to lower ${getPronouns(tLeader).poss} weapon and team up.`,
                  `${pLeader.name} and ${tLeader.name} decide they are stronger together and forge a sudden alliance.`,
                  `Rather than spilling blood, ${pLeader.name} talks ${tLeader.name} into joining forces.`,
                ])
              : persuaderParty.length > 1 && targetParty.length > 1
              ? pickRandom([
                  `${pLeader.name}'s group (${pMembers}) and ${tLeader.name}'s group (${tMembers}) call a truce, merging their teams into a single alliance.`,
                  `Facing each other across the clearing, ${pLeader.name}'s group (${pMembers}) and ${tLeader.name}'s group (${tMembers}) strike a deal to merge.`,
                  `${pLeader.name} brokers a hasty pact with ${tLeader.name}, uniting ${pMembers} and ${tMembers} into one larger alliance.`,
                  `Rather than fighting, ${pLeader.name}'s group (${pMembers}) and ${tLeader.name}'s group (${tMembers}) decide to merge into a single team.`,
                ])
              : (() => {
                  const solo = persuaderParty.length === 1 ? pLeader : tLeader;
                  const teamLead = persuaderParty.length === 1 ? tLeader : pLeader;
                  const teamMembers =
                    persuaderParty.length === 1 ? tMembers : pMembers;
                  return pickRandom([
                    `${pLeader.name} and ${tLeader.name} call a truce, bringing ${solo.name} into ${teamLead.name}'s team (${teamMembers}).`,
                    `${solo.name} strikes a deal with ${teamLead.name}'s team (${teamMembers}) instead of fighting, folding into their alliance.`,
                    `After a wary exchange, ${teamLead.name}'s group (${teamMembers}) welcomes ${solo.name} into their ranks.`,
                  ]);
                })();
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${truceText}${encounterItemTransfer.note}`,
            involvedIds: Array.from(
              new Set([
                ...livingParty.map((p) => p.id),
                ...foundParty.map((f) => f.id),
                ...mutualHateStatus.hatersInTarget.map((h) => h.hater.id),
              ])
            ),
          });
          if (encounterItemTransfer.followUpLogs.length > 0) {
            logs.push(...encounterItemTransfer.followUpLogs);
          }
          emitFailedDefectorsSlipAway('Left out of the truce by both sides');
        } else {
          const grudgeInfo = getKilledAllyGrudgeInfo(state, persuaderParty, targetParty);
          const grudgeTail =
            grudgeInfo.murderedAllyNames.length > 0
              ? ` because they murdered ${formatNameList(grudgeInfo.murderedAllyNames)}`
              : '';
          const hateConflict = getAllianceHateConflict(state, persuaderParty, targetParty);
          const persuaderTeammateVeto =
            !hateConflict.bHatesA &&
            hateConflict.aHatesB &&
            hateConflict.aHatesB.hater.id !== pLeader.id
              ? hateConflict.aHatesB
              : null;
          const hateRefusal = hateConflict.bHatesA ?? persuaderTeammateVeto;
          const offerRejectNote = encounterItemOffer
            ? ` (even when ${encounterItemOffer.donor.name} offers ${encounterItemOffer.itemLabel} for ${encounterItemOffer.recipient.name})`
            : '';

          if (targetAction === 'run') {
            // Target wanted to run and rejected the persuasion -> target runs; persuader chooses chase vs let go!
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: hateRefusal
                ? persuaderTeammateVeto
                  ? `${pLeader.name} tries to talk ${tLeader.name} into joining teams${offerRejectNote}, but teammate ${hateRefusal.hater.name} rejects the offer out of hatred${hateRefusal.reasonSuffix}, and ${formatTributeNames(targetParty)} ${pv(targetParty, 'turns', 'turn')} to flee!`
                  : `${pLeader.name} tries to talk ${tLeader.name} into joining teams${offerRejectNote}, but ${hateRefusal.hater.name} rejects the offer out of hatred${hateRefusal.reasonSuffix}, and ${formatTributeNames(targetParty)} ${pv(targetParty, 'turns', 'turn')} to flee!`
                : `${pLeader.name} tries to talk ${tLeader.name} into an alliance${offerRejectNote}, but ${tLeader.name} rejects the offer${grudgeTail} and ${formatTributeNames(targetParty)} ${pv(targetParty, 'turns', 'turn')} to run!`,
              involvedIds: Array.from(
                new Set([
                  ...persuaderParty.map((p) => p.id),
                  ...targetParty.map((t) => t.id),
                  ...(hateRefusal ? [hateRefusal.hater.id, hateRefusal.hated.id] : []),
                ])
              ),
            });
            const chaseOrLetGo = chooseEncounterDecision(
              persuaderParty.length - targetParty.length,
              getEffectiveEncounterCourage(pLeader),
              true,
              false
            );
            if (chaseOrLetGo === 'run') {
              // Let them go! (Good deed for the persuader's team leader)
              for (const t of targetParty) recordCombatFlee(t);
              const destT = relocatePartyOffCornucopia(targetParty);
              const destSuffix = destT ? ` into ${locText(state, destT)}` : '';
              recordGoodDeed(pLeader, tLeader, state, 'letting them run away');
              logs.push({
                id: nextId('log'),
                category: 'movement',
                text: `${pLeader.name} chooses not to chase, letting ${formatTributeNames(targetParty)} run away${destSuffix}.`,
                involvedIds: [...persuaderParty.map((p) => p.id), ...targetParty.map((t) => t.id)],
              });
              emitFailedDefectorsSlipAway('Rejected by both sides');
            } else {
              startMutualChase(targetParty, persuaderParty);
            }
          } else {
            // Target picked fight; persuasion failed -> persuader chooses between run and fight (cannot persuade again!)
            const pFollow = decideSpottedAction(
              persuaderParty,
              targetParty,
              pLeader,
              { allowRun: true, allowPersuade: false }
            );
            const willRun = pFollow === 'run';
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: finalTwoGood
                ? `${pLeader.name} tries to persuade ${tLeader.name} to stand down, but ${tLeader.name} refuses to yield${willRun ? '!' : ' and attacks!'}`
                : evilFake
                ? encEvilTruthRelic
                  ? `${pLeader.name} proposes a ${getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName} double-suicide pact to ${tLeader.name}, but ${tLeader.name}'s ${encEvilTruthRelic} instantly exposes the lie and ${tLeader.name} attacks!`
                  : evilFake.isRomance
                  ? `${pLeader.name} proposes a ${getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName} double-suicide pact to ${getPronouns(pLeader).poss} romantic partner ${tLeader.name}, but ${tLeader.name} realizes ${pLeader.name} plans to betray and kill ${getPronouns(tLeader).obj} and opts to fight!`
                  : `${pLeader.name} proposes a ${getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName} double-suicide pact to ${tLeader.name}, but ${tLeader.name} sees through the deception and attacks!`
                : hateRefusal
                ? hateRefusal.hater.id === tLeader.id
                  ? `${pLeader.name} tries to talk ${tLeader.name} into joining teams${offerRejectNote}, but ${tLeader.name} refuses to let ${hateRefusal.hated.name} join because ${getPronouns(tLeader).subj} ${v(tLeader, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}${willRun ? '!' : ', and attacks!'}`
                  : persuaderTeammateVeto
                  ? `${pLeader.name} tries to talk ${targetParty.length > 1 ? `${tLeader.name}'s group` : tLeader.name} into joining teams${offerRejectNote}, but teammate ${hateRefusal.hater.name} refuses to let ${hateRefusal.hated.name} join because ${getPronouns(hateRefusal.hater).subj} ${v(hateRefusal.hater, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}${willRun ? '!' : ', and combat erupts!'}`
                  : `${pLeader.name} tries to talk ${targetParty.length > 1 ? `${tLeader.name}'s group` : tLeader.name} into joining teams${offerRejectNote}, but ${hateRefusal.hater.name} refuses to let ${hateRefusal.hated.name} join because ${getPronouns(hateRefusal.hater).subj} ${v(hateRefusal.hater, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}${willRun ? '!' : ', and combat erupts!'}`
                : grudgeTail
                ? `${pLeader.name} tries to talk ${tLeader.name} into an alliance${offerRejectNote}, but ${tLeader.name} rejects the offer${grudgeTail}${willRun ? '!' : ' and attacks!'}`
                : offerRejectNote
                ? `${pLeader.name} tries to talk ${tLeader.name} into an alliance${offerRejectNote}, but ${tLeader.name} rejects the offer${willRun ? '!' : ' and attacks!'}`
                : willRun
                ? `${pLeader.name} tries to talk ${tLeader.name} into an alliance, but ${tLeader.name} rejects the offer—so ${formatTributeNames(persuaderParty)} ${pv(persuaderParty, 'turns', 'turn')} to flee!`
                : pickRandom([
                    `${pLeader.name} tries to talk ${tLeader.name} into an alliance, but ${tLeader.name} rejects the offer and attacks!`,
                    `${pLeader.name} calls out for a truce, only for ${tLeader.name} to answer with an immediate attack!`,
                    `${pLeader.name}'s pitch for an alliance falls flat—${tLeader.name} refuses to trust ${getPronouns(pLeader).obj} and lunges in!`,
                    `Negotiations between ${pLeader.name} and ${tLeader.name} break down in seconds, erupting into a fight!`,
                  ]),
              involvedIds: Array.from(
                new Set([
                  pLeader.id,
                  tLeader.id,
                  ...(hateRefusal ? [hateRefusal.hater.id, hateRefusal.hated.id] : []),
                ])
              ),
            });
            if (willRun) {
              startMutualChase(persuaderParty, targetParty);
            } else {
              startMutualCombatWithCounts();
              attachPreDefectionDeaths();
            }
          }
        }
      } else if (actionA === 'run' && actionB === 'run') {
        for (const p of [...livingParty, ...foundParty]) recordCombatFlee(p);
        const aNames = formatTributeNames(livingParty);
        const bNames = formatTributeNames(foundParty);
        const destA = relocatePartyOffCornucopia(livingParty);
        const destB = relocatePartyOffCornucopia(foundParty);
        const bothLabel =
          livingParty.length === 1 && foundParty.length === 1 ? 'both' : 'both sides';
        const eitherMultiMutual = livingParty.length > 1 || foundParty.length > 1;
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text:
            destA && destB
              ? `Neither wanting a fight, ${aNames} ${pv(livingParty, 'flees', 'flee')} into ${locText(state, destA)} while ${bNames} ${pv(foundParty, 'retreats', 'retreat')} into ${locText(state, destB)}.`
              : pickRandom([
                  `Neither wanting a fight, ${bothLabel} back away without clashing.`,
                  `After a tense pause, ${bothLabel} quietly retreat in opposite directions.`,
                  eitherMultiMutual
                    ? `${aNames} ${pv(livingParty, 'backs', 'back')} off from ${bNames}, and both sides slip away without a fight.`
                    : `${aNames} and ${bNames} give each other a wide berth and slip away.`,
                ]),
          involvedIds: [...livingParty.map((p) => p.id), ...foundParty.map((f) => f.id)],
        });
        emitFailedDefectorsSlipAway('Rejected by both sides');
      } else if (actionA === 'fight' && actionB === 'fight') {
        const aNames = formatTributeNames(livingParty);
        const bNames = formatTributeNames(foundParty);
        const eitherMultiMutual = livingParty.length > 1 || foundParty.length > 1;
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: pickRandom([
            `${aNames} ${pv(livingParty, 'clashes', 'clash')} head-on with ${bNames}!`,
            eitherMultiMutual
              ? `${aNames} ${pv(livingParty, 'charges', 'charge')} straight into battle against ${bNames}!`
              : `${aNames} and ${bNames} immediately charge into battle!`,
            `Weapons drawn, ${aNames} ${pv(livingParty, 'collides', 'collide')} violently with ${bNames}!`,
            eitherMultiMutual
              ? `${aNames} ${pv(livingParty, 'locks', 'lock')} eyes with ${bNames}, and the standoff explodes into a fierce fight!`
              : `The encounter between ${aNames} and ${bNames} explodes into a fierce fight!`,
          ]),
          involvedIds: [...livingParty.map((p) => p.id), ...foundParty.map((f) => f.id)],
        });
        startMutualCombatWithCounts();
        attachPreDefectionDeaths();
      } else {
        const runners = actionA === 'run' ? livingParty : foundParty;
        const fighters = actionA === 'fight' ? livingParty : foundParty;
        startMutualChase(runners, fighters);
      }
    }

    // If tree watchers were killed in combat or both sides fled, resolve the tree climber's standoff!
    if (
      foundParty.some((f) => Boolean(f.watchingTreeStandoffId)) &&
      !foundParty.some((f) => f.alive)
    ) {
      handleTreeWatchersInterrupted(state, foundParty, livingParty, logs, phaseLabel);
    } else if (
      livingParty.some((p) => Boolean(p.watchingTreeStandoffId)) &&
      !livingParty.some((p) => p.alive)
    ) {
      handleTreeWatchersInterrupted(state, livingParty, foundParty, logs, phaseLabel);
    }

    nightFireOptions?.onEncounterFinished?.(livingParty, foundParty, logs);
  }

  // If tracker jackers were rolled and NOT used in an ambush, disturb the nest now
  const postEncounterParty = party.filter((p) => p.alive);
  if (
    !state.gameOver &&
    postEncounterParty.length > 0 &&
    options.hasTrackerJackers &&
    !trackerJackersUsedInAmbush
  ) {
    const pNames = formatTributeNames(postEncounterParty);
    const swarmName = getArenaTheme(state.config.arenaThemeId).hazards.trackerJackersName;
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `${pNames} accidentally ${pv(postEncounterParty, 'disturbs', 'disturb')} a hidden ${swarmName} nest!`,
        `${pNames} ${pv(postEncounterParty, 'rouses', 'rouse')} a furious ${swarmName} hive!`,
        `A frantic buzzing erupts as ${pNames} ${pv(postEncounterParty, 'stumbles', 'stumble')} right into a ${swarmName} nest!`,
      ]),
      involvedIds: postEncounterParty.map((p) => p.id),
    });
    for (const p of [...postEncounterParty]) {
      if (p.alive) recordHazardEncounter(p);
      resolveTrackerJackerSelfCheck(state, p, logs, phaseLabel);
    }
  }

  return { ranIntoAnotherParty, encounteredIds };
}

export function resolvePartyHuntAndEncounter(
  state: EngineState,
  party: TributeState[],
  otherPartiesInArea: TributeState[][],
  preRoll: RandomEncounterPreRoll,
  logs: LogEntry[],
  phaseLabel: string,
  nightFireOptions?: NightFireEncounterOptions
): {
  skipRemainingDayHunting: boolean;
  ranIntoAnotherParty: boolean;
} {
  const randRes = resolveRandomEncounterForParty(state, party, preRoll, logs, phaseLabel);
  const tribRes = resolveTributeEncounterForParty(
    state,
    party,
    otherPartiesInArea,
    logs,
    phaseLabel,
    {
      forcedMutualSpot: randRes.forcedMutualSpot,
      hasTrackerJackers: randRes.hasTrackerJackers,
      forcedCampEncounter: randRes.queuedCampEncounter,
      nightFireOptions,
    }
  );
  return {
    skipRemainingDayHunting: randRes.skipFoodHunting,
    ranIntoAnotherParty: tribRes.ranIntoAnotherParty,
  };
}

function resolveTrackerJackerSelfCheck(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  phaseLabel: string
): void {
  if (!t.alive) return;
  const swarmName = getArenaTheme(state.config.arenaThemeId).hazards.trackerJackersName;
  const d = Math.max(-4, Math.min(4, t.dex));
  const deathChance = (4 - d) * 0.05; // 4->0%, 3->5%, ..., -4->40%
  const noStingChance = d <= -2 ? 0 : 0.2 + d * 0.125; // -1->7.5%, 0->20%, 1->32.5%, ..., 4->70%

  const r = Math.random();
  if (r < deathChance) {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `${t.name} cannot escape the ${swarmName} in time and dies from massive venom shock.`,
        `Engulfed by the angry swarm, ${t.name} collapses under dozens of ${swarmName} stings and dies.`,
        `${t.name} trips while fleeing the ${swarmName} swarm and succumbs to the lethal venom.`,
      ]),
      involvedIds: [t.id],
    });
    killTribute(state, t, `stung to death by ${swarmName}`, phaseLabel, logs);
  } else if (r < deathChance + (1 - deathChance - noStingChance)) {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `${t.name} escapes the ${swarmName} swarm, but takes several painful stings.`,
        `${t.name} scrambles away from the buzzing cloud with throbbing ${swarmName} welts across ${getPronouns(t).poss} skin.`,
        `Swatting wildly, ${t.name} outruns the ${swarmName}, though not before taking a handful of venomous stings.`,
      ]),
      involvedIds: [t.id],
    });
    addInsanityPoints(
      state,
      t,
      1,
      `${t.name} suffers intense hallucinations from ${swarmName} stings`,
      logs,
      phaseLabel
    );
  } else {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `${t.name} sprints away cleanly without taking a single ${swarmName} sting.`,
        `${t.name} darts clear of the angry ${swarmName} swarm untouched.`,
        `Moving fast, ${t.name} leaves the ${swarmName} behind without a scratch.`,
      ]),
      involvedIds: [t.id],
    });
  }
}

registerSupplyMutinyCombatHandlers(
  (state, partyA, partyB, logs, phaseLabel) => {
    resolveTeamVsTeamCombat(state, partyA, partyB, logs, phaseLabel, {
      fromTeammates: true,
    });
  },
  (state, winners, losers, logs, phaseLabel) => {
    lootDefeatedLosers(state, winners, losers, logs, phaseLabel, {
      fromTeammates: true,
    });
  }
);

registerDonationTheftHandlers({
  wantsToFight: (state, selfParty, enemyParty) => {
    const aliveSelf = selfParty.filter((m) => m.alive);
    const aliveEnemy = enemyParty.filter((m) => m.alive);
    if (aliveSelf.length === 0 || aliveEnemy.length === 0) return false;
    const lead = getPartyLeader(state, aliveSelf);
    const diff = aliveSelf.length - aliveEnemy.length;
    const decision = chooseEncounterDecision(
      diff,
      getEffectiveEncounterCourage(lead),
      true,
      false,
      1
    );
    return decision === 'fight';
  },
  resolveFight: (state, origParty, thiefParty, logs, phaseLabel) => {
    resolveTeamVsTeamCombat(state, origParty, thiefParty, logs, phaseLabel);
  },
  resolveChase: (state, runners, chasers, logs, phaseLabel) => {
    resolveChaseWithOptionalTrapLure(state, runners, chasers, logs, phaseLabel);
  },
});


