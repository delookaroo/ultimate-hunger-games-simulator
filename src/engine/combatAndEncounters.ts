import {
  ARMORS,
  Courage,
  CriticalInjury,
  EngineState,
  LOCATION_LABELS,
  LocationId,
  LogEntry,
  TrapType,
  TributeState,
  WEAPONS,
} from './types';
import {
  addFoodToTribute,
  addInsanityPoints,
  addWaterToTribute,
  applyCriticalInjury,
  assignTrapToOwner,
  chooseWoundBodyPart,
  dissolveTeamIfSingle,
  eatAndDrinkForTribute,
  electNewTeamLeader,
  endTeamRecord,
  finalizePendingCriticalDeaths,
  getTeamMembers,
  getTotalFood,
  getTotalWater,
  getWoundDuration,
  isCriticallyIncapacitated,
  killTribute,
  nextId,
  processHealingHalfDay,
  purifyPartyWaterIfFiltered,
  recalculateStats,
  recordBadDeed,
  recordGoodDeed,
  recordTeamLeaderChange,
  recordTeamMembershipEvent,
  tryApplyPoisonFromWeaponWound,
  tryBandageWound,
  tryTreatAllCriticalInjuriesImmediate,
} from './injuriesAndNeeds';
import {
  buildBetrayalContextNote,
  buildBetrayalTeamAftermath,
  canAttemptAllianceOffer,
  canFormAlliance,
  findTeamHaterAgainst,
  findTeamWidowAgainst,
  formatHateReasonSuffix,
  getAllianceHateConflict,
  getKilledAllyGrudgeInfo,
  hasHate,
  isInvolvedInAffairAgainst,
  mergePartiesIntoTeam,
  recordBetrayal,
  recordLifeDebt,
  registerSupplyMutinyCombatHandlers,
} from './teamsAndSocial';
import {
  canUseWeapon,
  chooseBestArmorFromPool,
  chooseBestWeaponFromPool,
  formatNameList,
  formatTributeNames,
  formatWeaponWithArticle,
  generateKillBlowMessage,
  generateWoundMessage,
  getChaseEscapeProbability,
  getCombatScore,
  getEffectiveMorality,
  getPerceptionProbability,
  getPersuasionProbability,
  getPronouns,
  getSpareProbability,
  getStealthProbability,
  getWinProbability,
  getWoundProbability,
  pickRandom,
  pv,
  randInt,
  rollChance,
  shuffle,
  v,
} from './weaponsAndText';
import {
  awardSponsorSpotlight,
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
  weaponId: string;
}

export interface EncounterDecisionOdds {
  run: number;
  persuade: number;
  fight: number;
}

export type EncounterDecision = 'run' | 'persuade' | 'fight';

export function getEncounterDecisionOdds(
  diffMembers: number,
  courage: TributeState['courage']
): EncounterDecisionOdds {
  if (diffMembers >= 5) {
    return { run: 0, persuade: 0, fight: 1 };
  }
  if (diffMembers === 4) {
    if (courage === 'cowardly') return { run: 0, persuade: 0.25, fight: 0.75 };
    return { run: 0, persuade: 0.05, fight: 0.95 };
  }
  if (diffMembers === 3) {
    if (courage === 'cowardly') return { run: 0.1, persuade: 0.45, fight: 0.45 };
    return { run: 0, persuade: 0.1, fight: 0.9 };
  }
  if (diffMembers === 2) {
    if (courage === 'cowardly') return { run: 0.3, persuade: 0.4, fight: 0.3 };
    return { run: 0, persuade: 0.2, fight: 0.8 };
  }
  if (diffMembers === 1) {
    if (courage === 'cowardly') return { run: 0.5, persuade: 0.35, fight: 0.15 };
    if (courage === 'neutral') return { run: 0.15, persuade: 0.25, fight: 0.6 };
    return { run: 0, persuade: 0.3, fight: 0.7 };
  }
  if (diffMembers === 0) {
    if (courage === 'cowardly') return { run: 0.7, persuade: 0.3, fight: 0 };
    if (courage === 'neutral') return { run: 0.3, persuade: 0.3, fight: 0.4 };
    return { run: 0, persuade: 0.4, fight: 0.6 };
  }
  if (diffMembers === -1) {
    if (courage === 'cowardly') return { run: 0.8, persuade: 0.2, fight: 0 };
    if (courage === 'neutral') return { run: 0.4, persuade: 0.3, fight: 0.3 };
    return { run: 0.1, persuade: 0.4, fight: 0.5 };
  }
  if (diffMembers === -2) {
    if (courage === 'cowardly') return { run: 0.9, persuade: 0.1, fight: 0 };
    if (courage === 'neutral') return { run: 0.55, persuade: 0.25, fight: 0.2 };
    return { run: 0.3, persuade: 0.3, fight: 0.4 };
  }
  if (diffMembers === -3) {
    if (courage === 'cowardly') return { run: 1, persuade: 0, fight: 0 };
    if (courage === 'neutral') return { run: 0.7, persuade: 0.2, fight: 0.1 };
    return { run: 0.5, persuade: 0.2, fight: 0.3 };
  }
  if (diffMembers === -4) {
    if (courage === 'cowardly') return { run: 1, persuade: 0, fight: 0 };
    if (courage === 'neutral') return { run: 0.8, persuade: 0.15, fight: 0.05 };
    return { run: 0.7, persuade: 0.1, fight: 0.2 };
  }
  // diffMembers <= -5
  if (courage === 'cowardly') return { run: 1, persuade: 0, fight: 0 };
  if (courage === 'neutral') return { run: 0.95, persuade: 0, fight: 0.05 };
  return { run: 0.9, persuade: 0, fight: 0.1 };
}

export function getEffectiveEncounterDecisionOdds(
  diffMembers: number,
  courage: TributeState['courage'],
  allowRun: boolean,
  allowPersuade: boolean,
  persuadeScale = 1
): EncounterDecisionOdds {
  const base = getEncounterDecisionOdds(diffMembers, courage);
  const run = allowRun ? base.run : 0;
  const persuade = allowPersuade ? base.persuade * persuadeScale : 0;
  const fight = base.fight;
  const total = run + persuade + fight;
  if (total <= 0) {
    if (allowPersuade && base.fight === 0) {
      return { run: 0, persuade: 1, fight: 0 };
    }
    return { run: 0, persuade: 0, fight: 1 };
  }
  return {
    run: run / total,
    persuade: persuade / total,
    fight: fight / total,
  };
}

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
): boolean {
  if (!target.alive) return false;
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
      !isInvolvedInAffairAgainst(a, target.id) &&
      !a.hatedTributes.some((h) => h.targetId === target.id) &&
      !target.killedLoverOfIds.includes(a.id)
  );
  if (candidates.length === 0) return false;

  // Priority 1: living romantic partner on the same team (30% chance)
  let hero: TributeState | null = null;
  const partner = target.loverId
    ? candidates.find((c) => c.id === target.loverId)
    : undefined;
  if (partner && rollChance(0.3)) {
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
    }
  }

  if (!hero) return false;

  const hp = getPronouns(hero);
  const tp = getPronouns(target);
  const relationLabel =
    hero.id === target.loverId ? `${hp.poss} lover ${target.name}` : target.name;
  const sacrificeText =
    context === 'chase'
      ? pickRandom([
          `As ${attacker.name} closes in to strike down ${target.name}, ${hero.name} throws ${hp.refl} into the path of the blow, sacrificing ${hp.refl} so ${relationLabel} can escape!`,
          `${hero.name} shoves ${target.name} out of harm's way and absorbs ${attacker.name}'s lethal strike instead, giving ${hp.poss} life to save ${tp.obj}!`,
        ])
      : pickRandom([
          `Seeing ${attacker.name}'s killing blow aimed straight at ${target.name}, ${hero.name} leaps in front of ${relationLabel} and takes the fatal strike instead!`,
          `${hero.name} throws ${hp.refl} between ${attacker.name} and ${target.name}, sacrificing ${hp.refl} to save ${relationLabel}'s life!`,
          `In a desperate act of devotion, ${hero.name} intercepts ${attacker.name}'s lethal attack meant for ${target.name} and falls dead in ${tp.poss} place!`,
        ]);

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
  return true;
}

export function chooseEncounterDecision(
  diffMembers: number,
  courage: TributeState['courage'],
  allowRun: boolean,
  allowPersuade: boolean,
  persuadeScale = 1
): EncounterDecision {
  const odds = getEffectiveEncounterDecisionOdds(
    diffMembers,
    courage,
    allowRun,
    allowPersuade,
    persuadeScale
  );
  const r = Math.random();
  if (r < odds.run) return 'run';
  if (r < odds.run + odds.persuade) return 'persuade';
  return 'fight';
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
    if (other.killedLoverOfIds.includes(holder.id)) {
      reasons.push(`${other.name} killed ${holder.name}'s romantic partner`);
    }
    const hate = holder.hatedTributes.find((h) => h.targetId === other.id);
    if (hate) {
      reasons.push(`${holder.name} holds a grudge against ${other.name} (${hate.reason})`);
    }
    const allyGrudges = (holder.killedAllyGrudges ?? []).filter(
      (g) => g.killerId === other.id
    );
    if (allyGrudges.length > 0) {
      const names = Array.from(new Set(allyGrudges.map((g) => g.allyName)));
      reasons.push(`${other.name} murdered ${holder.name}'s former ally ${formatNameList(names)}`);
    }
    if (isInvolvedInAffairAgainst(holder, other.id)) {
      reasons.push(`${other.name} was involved in cheating on ${holder.name}`);
    }
    if (holder.dumpedByIds.includes(other.id)) {
      reasons.push(`${other.name} broke up with ${holder.name}`);
    }
    if (other.formerBetrayedIds.includes(holder.id)) {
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
  return getEffectiveMorality(a) === 'good' && getEffectiveMorality(b) === 'good';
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

  if (rollChance(0.25)) {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text:
        flavor === 'romance'
          ? `${tA.name} and ${tB.name} hold out poisonous nightlock berries and threaten double suicide rather than kill each other—but the Gamemakers fail to halt the Games in time! Both swallow the lethal berries together and die within seconds.`
          : `Refusing to turn on each other, ${tA.name} and ${tB.name} raise poisonous nightlock berries in a double suicide threat—but the Gamemakers fail to stop the Games in time! Both swallow the berries together and perish.`,
      involvedIds: [tA.id, tB.id],
    });
    killTribute(
      state,
      tA,
      'died after swallowing nightlock berries in a double suicide pact',
      phaseLabel,
      logs,
      undefined,
      true
    );
    killTribute(
      state,
      tB,
      'died after swallowing nightlock berries in a double suicide pact',
      phaseLabel,
      logs,
      undefined,
      true
    );
    state.gameOver = true;
    state.victorIds = [];
    state.victoryMessage = `The double suicide threat backfired—both ${tA.name} and ${tB.name} swallowed nightlock berries before the Games were stopped. There is no victor.`;
    return true;
  }

  logs.push({
    id: nextId('log'),
    category: 'social',
    text:
      flavor === 'romance'
        ? `${tA.name} and ${tB.name} hold out poisonous nightlock berries and threaten double suicide rather than kill each other. The Gamemakers frantically halt the Games and crown both as co-victors!`
        : `Refusing to turn on each other, ${tA.name} and ${tB.name} threaten to swallow nightlock berries together so there will be no victor. Both are declared co-victors!`,
    involvedIds: [tA.id, tB.id],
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
  logs.push({
    id: nextId('log'),
    category: 'social',
    text: `${tA.name} and ${tB.name} refuse to fight each other and sit together at the Cornucopia, waiting for hunger, thirst, and natural causes to decide the victor.`,
    involvedIds: [tA.id, tB.id],
  });

  // Simulate nights sitting at Cornucopia (NO unlimited water during the final event/battle!)
  let safety = 0;
  let calledOffForDualDeath = false;
  let backfiredDualDeath = false;
  let staleRounds = 0;

  while (
    state.tributes[tA.id].alive &&
    state.tributes[tB.id].alive &&
    safety < 200
  ) {
    safety += 1;
    const prevInjA = state.tributes[tA.id].criticalInjuries.length;
    const prevInjB = state.tributes[tB.id].criticalInjuries.length;

    const preview = cloneEngineState(state);
    const pA = preview.tributes[tA.id];
    const pB = preview.tributes[tB.id];
    const stepLogs: LogEntry[] = [];
    const standoffLabel = `${phaseLabel} (Standoff)`;

    eatAndDrinkForTribute(preview, pA, stepLogs, standoffLabel);
    eatAndDrinkForTribute(preview, pB, stepLogs, standoffLabel);
    processHealingHalfDay(preview, stepLogs, standoffLabel);
    finalizePendingCriticalDeaths(preview, stepLogs, standoffLabel);

    if (!pA.alive && !pB.alive) {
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
    logs.push(...stepLogs);

    const curAState = state.tributes[tA.id];
    const curBState = state.tributes[tB.id];
    const curInjA = curAState.criticalInjuries.length;
    const curInjB = curBState.criticalInjuries.length;
    if (
      getTotalFood(curAState) <= 0 &&
      getTotalFood(curBState) <= 0 &&
      getTotalWater(curAState) <= 0 &&
      getTotalWater(curBState) <= 0 &&
      curInjA === prevInjA &&
      curInjB === prevInjB
    ) {
      staleRounds += 1;
    } else {
      staleRounds = 0;
    }

    if (
      curAState.alive &&
      curBState.alive &&
      ((!state.config.starvationDeathEnabled && !state.config.dehydrationDeathEnabled) ||
        state.config.criticalInjuryLimit === null) &&
      staleRounds >= 8
    ) {
      break;
    }
  }

  const curA = state.tributes[tA.id];
  const curB = state.tributes[tB.id];

  if (calledOffForDualDeath) {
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
    while (curA.alive && curB.alive) {
      resolveTeamVsTeamCombat(state, [curA], [curB], logs, phaseLabel);
    }
  }

  const survivors = [curA, curB].filter((t) => t.alive);
  state.gameOver = true;
  state.victorIds = survivors.map((s) => s.id);
  if (survivors.length === 1) {
    state.victoryMessage = `${survivors[0].name} of District ${survivors[0].district} outlasts ${survivors[0].id === curA.id ? curB.name : curA.name} and becomes the Victor!`;
  } else if (backfiredDualDeath) {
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

  const fakeoutNote = buildBetrayalContextNote(state, evil, [victim], {
    mentionPartnerInline: relationship === 'romance',
  });
  const text =
    (relationship === 'romance'
      ? `${evil.name} persuades ${getPronouns(evil).poss} romantic partner ${victim.name} to swallow poisonous nightlock berries together in a double-suicide pact—then drops ${getPronouns(evil).poss} own berries untouched as ${victim.name} collapses and dies!`
      : relationship === 'allies'
      ? `${evil.name} persuades ${getPronouns(evil).poss} ally ${victim.name} to swallow poisonous nightlock berries together in a double-suicide pact—then fakes eating ${getPronouns(evil).poss} own as ${victim.name} swallows the poison and dies!`
      : `${evil.name} convinces ${victim.name} to lay down weapons and swallow poisonous nightlock berries together in a suicide pact—then withholds ${getPronouns(evil).poss} own berries while ${victim.name} eats the poison and dies!`) +
    fakeoutNote;

  logs.push({
    id: nextId('log'),
    category: 'combat',
    text,
    involvedIds: [evil.id, victim.id],
  });

  const summary =
    relationship === 'romance'
      ? `${evil.name} tricked ${getPronouns(evil).poss} lover ${victim.name} into swallowing nightlock berries in a fake double-suicide pact.`
      : relationship === 'allies'
      ? `${evil.name} tricked ${getPronouns(evil).poss} ally ${victim.name} into swallowing nightlock berries in a fake double-suicide pact.`
      : `${evil.name} persuaded ${victim.name} into a fake nightlock double-suicide pact and withheld ${getPronouns(evil).poss} own berries.`;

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
    `tricked into swallowing nightlock berries by ${evil.name} in a fake suicide pact`,
    phaseLabel,
    logs,
    evil.id,
    false,
    relationship === 'rival' ? 'died' : 'betrayed'
  );

  if (state.betrayalHistory[betrayalIdx]) {
    state.betrayalHistory[betrayalIdx].teamAftermath = hadSharedTeam
      ? buildBetrayalTeamAftermath(state, [evil.id, victim.id])
      : `No team involved; ${evil.name} stood alone as the sole survivor.`;
    state.betrayalHistory[betrayalIdx].deaths = state.deathLog
      .slice(deathsBefore)
      .map((d) => ({
        tributeId: d.tributeId,
        tributeName: d.name,
        district: d.district,
        causeOfDeath: d.causeOfDeath,
        killerName: d.killerName,
      }));
  }

  state.gameOver = true;
  state.victorIds = [evil.id];
  state.victoryMessage = `${evil.name} of District ${evil.district} wins the Hunger Games by tricking ${victim.name} with nightlock berries!`;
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

  // Romantic partners roll INT vs evil partner's CHA to realize they are about to be betrayed
  if (relationship === 'romance') {
    const detectChance = getFinalTwoRomanceBetrayalDetectChance(victim, evil);
    if (rollChance(detectChance)) {
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${evil.name} proposes a nightlock double-suicide pact to ${getPronouns(evil).poss} romantic partner ${victim.name}, but ${victim.name} realizes ${evil.name} plans to betray and kill ${getPronouns(victim).obj} and opts to fight instead!`,
        involvedIds: [evil.id, victim.id],
      });
      return false;
    }
    executeEvilFakeNightlockSuccess(state, evil, victim, logs, phaseLabel, 'romance');
    return true;
  }

  const baseProb = getSpareProbability(victimMorality, evil.cha, 1);
  const spareProb = relationship === 'rival' ? baseProb * 0.5 : baseProb;
  if (rollChance(spareProb)) {
    executeEvilFakeNightlockSuccess(state, evil, victim, logs, phaseLabel, relationship);
    return true;
  }

  logs.push({
    id: nextId('log'),
    category: 'combat',
    text: `${evil.name} proposes a nightlock double-suicide pact to ${victim.name}, but ${victim.name} sees through the deception and attacks!`,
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
  const pickNoRunAction = (t: TributeState): 'persuade' | 'fight' => {
    const decision = chooseEncounterDecision(
      0,
      getEffectiveEncounterCourage(t),
      false,
      true
    );
    return decision === 'persuade' ? 'persuade' : 'fight';
  };

  if (isFinalTwoGoodPair(state, [tA], [tB])) {
    const actA = pickNoRunAction(tA);
    const actB = pickNoRunAction(tB);

    if (actA !== 'persuade' && actB !== 'persuade') {
      return false;
    }

    const pLeader = actA === 'persuade' ? tA : tB;
    const tLeader = actA === 'persuade' ? tB : tA;

    const spareProb = getSpareProbability(
      getEffectiveMorality(tLeader),
      pLeader.cha,
      1
    );
    if (rollChance(spareProb)) {
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${pLeader.name} appeals to ${tLeader.name}, persuading ${getPronouns(tLeader).obj} to lay down weapons and defy the Capitol together.`,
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

  if (!evilFake.isRomance && pickNoRunAction(evilFake.evil) !== 'persuade') {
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

export function getAlliancePersuasionProbability(
  state: EngineState,
  persuaderParty: TributeState[],
  targetParty: TributeState[],
  persuaderLeader: TributeState
): number {
  if (!canFormAlliance(state, persuaderParty, targetParty)) {
    return 0;
  }
  const livingPersuaders = persuaderParty.filter((t) => t.alive).length;
  const livingTargets = targetParty.filter((t) => t.alive).length;
  if (livingPersuaders + livingTargets > state.config.teamSizeCap) {
    return 0;
  }
  const grudgeInfo = getKilledAllyGrudgeInfo(state, persuaderParty, targetParty);
  if (grudgeInfo.blockedByGoodDeed) {
    return 0;
  }
  const sizeAdvantage = livingPersuaders - livingTargets;
  // Life debt: if either party owes mercy to the other, alliance persuasion gains +3 CHA
  const hasLifeDebt =
    findLifeDebtBetweenParties(targetParty, persuaderParty) !== null ||
    findLifeDebtBetweenParties(persuaderParty, targetParty) !== null;
  const effectiveCha = persuaderLeader.cha + sizeAdvantage + (hasLifeDebt ? 3 : 0);
  const baseProb = getPersuasionProbability(effectiveCha);
  return grudgeInfo.halvedOdds ? baseProb * 0.5 : baseProb;
}

export function resolveCaughtRunnersBackstab(
  state: EngineState,
  chasers: TributeState[],
  caught: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  pendingSpares: PendingSpareDecision[],
  deadLosersCollector: TributeState[]
): void {
  const aliveChasers = shuffle(chasers.filter((c) => c.alive));
  if (aliveChasers.length === 0) return;
  const isBloodbath = phaseLabel === 'The Bloodbath';

  for (let i = 0; i < caught.length; i++) {
    const runner = caught[i];
    if (!runner.alive) continue;
    const attacker = aliveChasers[i % aliveChasers.length];
    const attackerWeapon = WEAPONS[attacker.weaponId] || WEAPONS.fists;
    const rp = getPronouns(runner);

    if (rollChance(0.5)) {
      // 50% lethal hit in the back (check teammate self-sacrifice first)
      if (
        trySelfSacrificeIntercept(
          state,
          attacker,
          runner,
          caught,
          logs,
          phaseLabel,
          deadLosersCollector,
          'chase'
        )
      ) {
        continue;
      }
      const wepArt = formatWeaponWithArticle(attacker.weaponId);
      const lethalText =
        attacker.weaponId === 'fists'
          ? pickRandom([
              `Caught trying to flee, ${runner.name} is tackled from behind by ${attacker.name}, who delivers a fatal blow!`,
              `${attacker.name} overtakes the fleeing ${runner.name} and slams ${rp.obj} down from behind with lethal force!`,
              `Before ${runner.name} can get away, ${attacker.name} drags ${rp.obj} down from behind and snaps ${rp.poss} neck!`,
              `${runner.name} stumbles while fleeing, and ${attacker.name} catches up to finish ${rp.obj} from behind!`,
            ])
          : pickRandom([
              `Caught trying to flee, ${runner.name} is struck in the back by ${attacker.name} with ${wepArt}, killing ${rp.obj} instantly!`,
              `${attacker.name} catches the fleeing ${runner.name} and drives ${wepArt} into ${rp.poss} back, dropping ${rp.obj} dead!`,
              `As ${runner.name} tries to bolt, ${attacker.name} lands a fatal blow to ${rp.poss} back with ${wepArt}!`,
              `${runner.name} never makes it out of reach—${attacker.name} cuts ${rp.obj} down from behind with ${wepArt}!`,
            ]);
      const causeOfDeath =
        attacker.weaponId === 'fists'
          ? `killed from behind by ${attacker.name} while trying to flee`
          : `struck fatally in the back by ${attacker.name} with ${wepArt} while trying to flee`;
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: lethalText,
        involvedIds: [attacker.id, runner.id],
      });
      killTribute(state, runner, causeOfDeath, phaseLabel, logs, attacker.id);
      deadLosersCollector.push(runner);
    } else {
      // 50% non-lethal wound in the back -> downed (no begging/pleading during Bloodbath)
      const bodyPart = chooseWoundBodyPart(runner);
      const wInfo = generateWoundMessage(attacker, runner, attackerWeapon, bodyPart);
      const wepArt = formatWeaponWithArticle(attacker.weaponId);
      const hitIntro =
        attacker.weaponId === 'fists'
          ? pickRandom([
              `Caught trying to flee, ${runner.name} is slammed from behind by ${attacker.name}.`,
              `${attacker.name} runs down ${runner.name} and tackles ${rp.obj} hard from behind.`,
              `As ${runner.name} tries to escape, ${attacker.name} catches ${rp.obj} from behind and drags ${rp.obj} to the dirt.`,
            ])
          : pickRandom([
              `Caught trying to flee, ${runner.name} is hit in the back by ${attacker.name} with ${wepArt}.`,
              `${attacker.name} catches up to the fleeing ${runner.name} and strikes ${rp.poss} back with ${wepArt}.`,
              `Before ${runner.name} can escape, ${attacker.name} clips ${rp.obj} from behind with ${wepArt}.`,
            ]);
      const downedTail = isBloodbath
        ? pickRandom([
            `${runner.name} collapses wounded to the dirt, unable to run any farther.`,
            `Bleeding heavily, ${runner.name} goes down hard amid the Bloodbath chaos.`,
            `${runner.name} hits the ground injured and out of the fight.`,
          ])
        : pickRandom([
            `${runner.name} collapses wounded and pleads for ${rp.poss} life.`,
            `Bleeding and cornered, ${runner.name} begs ${attacker.name} for mercy.`,
            `${runner.name} hits the ground injured and frantically pleads to be spared.`,
            `Unable to run any farther, ${runner.name} raises ${rp.poss} hands and pleads for ${rp.poss} life.`,
          ]);
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${hitIntro} ${wInfo.message} ${downedTail}`,
        involvedIds: [attacker.id, runner.id],
      });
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
      const stillAlive = applyCriticalInjury(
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
      }
      if (runner.alive) {
        pendingSpares.push({
          loser: runner,
          winner: attacker,
          winnerTeamIdAtFight: attacker.teamId,
          weaponId: attacker.weaponId,
        });
      } else {
        deadLosersCollector.push(runner);
      }
    }
  }
}

export function getPartyLeader(state: EngineState, party: TributeState[]): TributeState {
  if (party.length === 1) return party[0];
  const teamId = party[0].teamId;
  if (teamId && state.teams[teamId]) {
    const l = state.tributes[state.teams[teamId].leaderId];
    if (l && l.alive && party.some((p) => p.id === l.id)) return l;
  }
  return party[0];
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

export function getPartyTrap(state: EngineState, party: TributeState[]): TrapType | null {
  if (party.length === 0) return null;
  if (!isLoneSeparatedTeamMember(state, party)) {
    const tId = party[0].teamId;
    const team = tId ? state.teams[tId] : undefined;
    if (team?.trap && !team.trapDormant) return team.trap;
  }
  return party.find((p) => p.trap !== null && !p.trapDormant)?.trap ?? null;
}

export function clearPartyTrap(state: EngineState, party: TributeState[]): void {
  const loneSeparated = isLoneSeparatedTeamMember(state, party);
  for (const p of party) {
    p.trap = null;
    p.trapDormant = false;
    if (!loneSeparated && p.teamId && state.teams[p.teamId]) {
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

  if (recognized) {
    for (const l of livingLooters) l.knowsNightlock = true;
    livingLooters[0].nightlockBerries += berryCount;
    const sourceText =
      source === 'camp' ? 'among the stolen supplies' : 'among the fallen supplies';
    const text =
      options?.knownFromTeammate &&
      options.teammateOwnerNames &&
      options.teammateOwnerNames.length > 0
        ? `Recognizing the deadly nightlock berries ${formatNameList(options.teammateOwnerNames)} had been carrying, ${formatTributeNames(livingLooters)} ${pv(livingLooters, 'avoids', 'avoid')} eating them and ${pv(livingLooters, 'pockets', 'pocket')} them instead.`
        : `Spotting deadly nightlock berries ${sourceText}, ${formatTributeNames(livingLooters)} ${pv(livingLooters, 'avoids', 'avoid')} eating them and ${pv(livingLooters, 'pockets', 'pocket')} them instead.`;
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
      text: `${formatTributeNames(livingLooters)} ${pv(livingLooters, 'finds', 'find')} unfamiliar berries among the fallen supplies, but knowing the Games are nearly over, ${leavePhrase} rather than risking eating them.`,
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
      ? 'died after eating stolen nightlock berries'
      : 'died after eating looted nightlock berries';

  if (livingLooters.length === 1) {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text:
        source === 'camp'
          ? `Assuming the berries stolen from the camp are safe to eat, ${victim.name} eats the nightlock berries and dies instantly!`
          : `Failing to recognize the berries looted from the fallen, ${victim.name} eats the nightlock berries and dies instantly!`,
      involvedIds: [victim.id],
    });
  } else {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text:
        source === 'camp'
          ? `None of ${formatTributeNames(livingLooters)} recognizes the berries stolen from the camp. ${victim.name} eats one first—it is lethal nightlock, killing ${victim.name} instantly!`
          : `None of ${formatTributeNames(livingLooters)} recognizes the berries looted from the fallen. ${victim.name} eats one first—it is lethal nightlock, killing ${victim.name} instantly!`,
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
      text: `Now knowing what the deadly nightlock berries are after ${victim.name}'s death, ${formatTributeNames(remaining)} ${pv(remaining, 'keeps', 'keep')} the remaining berries.`,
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

export function lootDefeatedLosers(
  state: EngineState,
  winners: TributeState[],
  losers: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  options?: { skipEatingUnrecognizedNightlock?: boolean; fromTeammates?: boolean }
): void {
  const livingWinners = winners.filter((w) => w.alive);
  if (livingWinners.length === 0 || losers.length === 0) return;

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

  // Check nightlock berries first so if a solo looter dies (or 1 team member dies),
  // dead tributes don't claim the remaining looted weapons/supplies.
  // Tributes looting nightlock berries from a deceased or betrayed teammate always know what they are and won't eat them.
  let teammateNightlock = 0;
  const teammateBerryOwners: string[] = [];
  let enemyNightlock = 0;
  for (const l of losers) {
    if (l.nightlockBerries <= 0) continue;
    const wasTeammateOfLooter =
      Boolean(options?.fromTeammates) ||
      (l.teamId !== null && livingWinners.some((w) => w.teamId === l.teamId)) ||
      Boolean(
        l.teammateIdsAtDeath &&
          livingWinners.some((w) => l.teammateIdsAtDeath!.includes(w.id))
      );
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

  // Deduplicate losers by ID in case an ally and enemy list overlap
  const uniqueLosers: TributeState[] = [];
  const seenLoserIds = new Set<string>();
  for (const l of losers) {
    if (!seenLoserIds.has(l.id)) {
      seenLoserIds.add(l.id);
      uniqueLosers.push(l);
    }
  }

  // Loot everything EXCEPT traps (l.trap is intentionally never looted)
  for (const l of uniqueLosers) {
    if (l.weaponId !== 'fists') {
      weaponPool.push(l.weaponId);
      if (l.weaponPoisoned) {
        poisonedWeaponCounts.set(
          l.weaponId,
          (poisonedWeaponCounts.get(l.weaponId) ?? 0) + 1
        );
      }
    }
    if (l.armorId !== 'none') armorPool.push(l.armorId);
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
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `${w.name} claims ${w.weaponPoisoned ? 'a poison-coated ' + WEAPONS[w.weaponId].name.toLowerCase() : formatWeaponWithArticle(w.weaponId)} from the fallen.`,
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
      (m) => m.criticalInjuries.some((c) => c.kind === 'illness' || c.kind === 'infection'),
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

  // Immediately use newly looted bandages, ointment, antibiotics, or antipsychotics if needed
  tryTreatAllCriticalInjuriesImmediate(state, survivingWinners, logs, phaseLabel);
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
  options?: { skipEatingUnrecognizedNightlock?: boolean; fromTeammates?: boolean }
): void {
  const executedForLooting: { decider: TributeState; loser: TributeState }[] = [];
  for (const item of pendingSpares) {
    const loser = item.loser;
    if (!loser.alive) continue;

    let winnerHoldsField = false;
    let decider: TributeState | null = null;
    let winnerTeamSize = 1;

    let winningSurvivors: TributeState[] = [];
    if (survivingWinningPartyIds !== null) {
      winnerHoldsField =
        survivingWinningPartyIds.has(item.winner.id) ||
        (item.winnerTeamIdAtFight !== null &&
          Array.from(survivingWinningPartyIds).some(
            (id) => state.tributes[id]?.teamId === item.winnerTeamIdAtFight
          ));
      if (winnerHoldsField) {
        const survivors = Array.from(survivingWinningPartyIds)
          .map((id) => state.tributes[id])
          .filter((t) => t?.alive);
        if (survivors.length > 0) {
          winningSurvivors = survivors;
          decider = getPartyLeader(state, survivors);
          winnerTeamSize = survivors.length;
        } else {
          winnerHoldsField = false;
        }
      }
    } else {
      if (item.winner.alive) {
        winnerHoldsField = true;
        if (item.winner.teamId && state.teams[item.winner.teamId]) {
          const teamMembers = getTeamMembers(state, item.winner.teamId);
          winningSurvivors = teamMembers;
          decider = getPartyLeader(state, teamMembers);
          winnerTeamSize = teamMembers.length;
        } else {
          winningSurvivors = [item.winner];
          decider = item.winner;
          winnerTeamSize = 1;
        }
      } else if (item.winnerTeamIdAtFight && state.teams[item.winnerTeamIdAtFight]) {
        const teamMembers = getTeamMembers(state, item.winnerTeamIdAtFight);
        if (teamMembers.length > 0) {
          winnerHoldsField = true;
          winningSurvivors = teamMembers;
          decider = getPartyLeader(state, teamMembers);
          winnerTeamSize = teamMembers.length;
        }
      }
    }

    if (!winnerHoldsField || !decider) {
      if (!state.finalEventOccurred && escapeLocations && escapeLocations.length > 0) {
        const dest = pickRandom(escapeLocations);
        setTributeLocation(loser, dest);
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `${loser.name} manages to crawl away wounded into ${LOCATION_LABELS[dest]} amid the chaos.`,
          involvedIds: [loser.id],
        });
      } else {
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `${loser.name} survives wounded after ${getPronouns(loser).poss} opponent falls.`,
          involvedIds: [loser.id],
        });
      }
      continue;
    }

    // If the downed tribute previously killed the romantic partner of the tribute who downed them
    // or ANY surviving member on the winning team (even if not leader or temporarily separated),
    // guarantee they are NOT spared. If the widowed tribute is present, let them deliver the killing blow.
    const avengingWidow =
      item.winner.alive && loser.killedLoverOfIds.includes(item.winner.id)
        ? item.winner
        : winningSurvivors.find((s) => s.alive && loser.killedLoverOfIds.includes(s.id)) ??
          null;
    const teamWidow =
      avengingWidow ?? findTeamWidowAgainst(state, winningSurvivors, [loser]);

    // If the downed tribute is hated by the tribute who downed them or ANY surviving member
    // on the winning team, guarantee they are NOT spared. If a hating teammate is present
    // (and no avenging widow overrides), they step in to be the one who finishes them off.
    const presentHater =
      item.winner.alive && hasHate(item.winner, loser.id)
        ? item.winner
        : winningSurvivors.find((s) => s.alive && hasHate(s, loser.id)) ?? null;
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

    const livingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
    const isLifeDebtRepayment = livingCount > 2 && lifeDebtRepayer !== null;
    const spareProb =
      livingCount <= 2 || teamWidow !== null || teamHaterInfo !== null
        ? 0
        : isLifeDebtRepayment
        ? 1
        : getSpareProbability(
            getEffectiveMorality(decider),
            loser.cha,
            winnerTeamSize
          );

    const isBeggingForDeath = Boolean(
      loser.pendingCriticalDeath && loser.pendingCriticalDeathIsSuicide
    );

    if (rollChance(spareProb)) {
      recordLifeDebt(loser, decider);
      const winnerGroup =
        decider.teamId && state.teams[decider.teamId]
          ? getTeamMembers(state, decider.teamId)
          : [decider];
      const canAlly =
        winnerGroup.length < state.config.teamSizeCap &&
        canFormAlliance(state, winnerGroup, [loser], { detachSingleB: true });

      if (canAlly && rollChance(isLifeDebtRepayment ? 0.75 : 0.5)) {
        const loserGroup = [loser];
        // Detach loser from any old team if any
        if (loser.teamId && state.teams[loser.teamId]) {
          const oldLoserTeamId = loser.teamId;
          state.teams[oldLoserTeamId].memberIds = state.teams[
            oldLoserTeamId
          ].memberIds.filter((id) => id !== loser.id);
          recordTeamMembershipEvent(
            state,
            oldLoserTeamId,
            'left',
            [loser],
            phaseLabel,
            'spared and recruited by another alliance'
          );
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
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: isBeggingForDeath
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
            ? pickRandom([
                `${decider.name} spares the wounded ${loser.name}, and the two agree to form a team.`,
                `${decider.name} lowers ${getPronouns(decider).poss} weapon to spare ${loser.name}, and they decide to band together.`,
                `Moved by ${loser.name}'s plea, ${decider.name} spares ${getPronouns(loser).obj} and offers an alliance.`,
                `${decider.name} helps the injured ${loser.name} back up, turning a bloody fight into a new partnership.`,
              ])
            : pickRandom([
                `${decider.name} spares the wounded ${loser.name}, and ${loser.name} agrees to join ${decider.name}'s team (${winnerTeamNames}).`,
                `${decider.name} grants ${loser.name} mercy on the condition that ${getPronouns(loser).subj} ${v(loser, 'joins', 'join')} ${decider.name}'s alliance (${winnerTeamNames}).`,
                `Instead of finishing ${loser.name} off, ${decider.name} pulls ${getPronouns(loser).obj} into ${decider.name}'s team (${winnerTeamNames}).`,
                `${decider.name} spares ${loser.name}'s life, and the injured tribute pledges allegiance to ${decider.name}'s group (${winnerTeamNames}).`,
              ]),
          involvedIds: [...winnerGroup.map((w) => w.id), loser.id],
        });
      } else {
        const spareHateConflict =
          !canAlly &&
          winnerGroup.length < state.config.teamSizeCap &&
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
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text:
            spareHateRefusal && rollChance(isLifeDebtRepayment ? 0.75 : 0.5)
              ? `${decider.name} spares the wounded ${loser.name} and offers to let ${getPronouns(loser).obj} join the team, but ${spareHateRefusal.hater.name} refuses because ${getPronouns(spareHateRefusal.hater).subj} ${v(spareHateRefusal.hater, 'hates', 'hate')} ${spareHateRefusal.hated.name}${spareHateRefusal.reasonSuffix}.`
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
                  `Remembering the mercy ${loser.name} once showed ${getPronouns(decider).obj}, ${decider.name} repays ${getPronouns(decider).poss} life debt and spares the wounded ${loser.name}.`,
                  `${decider.name} lowers ${getPronouns(decider).poss} weapon to repay the life debt ${getPronouns(decider).subj} ${v(decider, 'owes', 'owe')} ${loser.name}, sparing ${getPronouns(loser).obj}.`,
                ])
              : pickRandom([
                  `${decider.name} chooses to spare the wounded ${loser.name}.`,
                  `${decider.name} lowers ${getPronouns(decider).poss} weapon and lets the injured ${loser.name} limp away.`,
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
      const blow = generateKillBlowMessage(executioner, loser, wep);
      const executionerHateReason = hasHate(executioner, loser.id)
        ? formatHateReasonSuffix(executioner, loser.id)
        : null;
      const teammateDownedForHater =
        presentHater !== null &&
        executioner.id === presentHater.id &&
        item.winner.id !== executioner.id;

      const mercilessIntro =
        executionerHateReason !== null
          ? isBeggingForDeath
            ? teammateDownedForHater
              ? `Curled on the ground in despair after ${item.winner.name} downs ${getPronouns(loser).obj}, ${loser.name} begs for death—and ${executioner.name}, who hates ${loser.name}${executionerHateReason}, steps forward to fulfill ${getPronouns(loser).poss} request ${getPronouns(executioner).refl}.`
              : `Curled on the ground in despair, ${loser.name} begs for death, and ${executioner.name}—who hates ${loser.name}${executionerHateReason}—gladly fulfills ${getPronouns(loser).poss} request.`
            : teammateDownedForHater
            ? `After ${item.winner.name} downs ${loser.name}, ${executioner.name} steps forward and refuses to spare ${getPronouns(loser).obj}—hating ${loser.name}${executionerHateReason}, ${executioner.name} insists on finishing ${getPronouns(loser).obj} off ${getPronouns(executioner).refl}.`
            : `${executioner.name} refuses to spare the wounded ${loser.name}, hating ${getPronouns(loser).obj}${executionerHateReason}, and moves in for the kill.`
          : teamHaterInfo !== null && avengingWidow === null
          ? isBeggingForDeath
            ? `Curled on the ground, ${loser.name} begs for death; knowing ${teamHaterInfo.hater.name} hates ${loser.name}${teamHaterInfo.reasonSuffix}, ${decider.name} refuses to spare ${getPronouns(loser).obj}${decider.id !== executioner.id ? ` and signals ${executioner.name} to grant ${getPronouns(loser).poss} wish` : ' and grants ' + getPronouns(loser).poss + ' wish'}.`
            : `Knowing ${teamHaterInfo.hater.name} hates ${loser.name}${teamHaterInfo.reasonSuffix}, ${decider.name} refuses to spare the wounded ${loser.name}${decider.id !== executioner.id ? `, signaling ${executioner.name} to finish the job` : ''}.`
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
              `${decider.name} refuses to spare the wounded ${loser.name}, signaling ${executioner.name} to finish the job.`,
              `${decider.name} shows no mercy and nods to ${executioner.name} to finish ${loser.name} off.`,
            ])
          : pickRandom([
              `${executioner.name} shows no mercy to the wounded ${loser.name}.`,
              `${executioner.name} ignores ${loser.name}'s pleas and moves in for the kill.`,
              `Unmoved by ${loser.name}'s injuries, ${executioner.name} finishes ${getPronouns(loser).obj} off.`,
              `${executioner.name} refuses to let the wounded ${loser.name} walk away alive.`,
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
            ...(teamHaterInfo ? [teamHaterInfo.hater.id] : []),
          ])
        ),
      });
      killTribute(state, loser, blow.causeOfDeath, phaseLabel, logs, executioner.id);
      executedForLooting.push({ decider: executioner, loser });
    }
  }

  // Defer looting until all pending executions finish so a sole remaining survivor skips looting all of them.
  for (const { decider, loser } of executedForLooting) {
    const looterParty = decider.teamId
      ? getTeamMembers(state, decider.teamId)
      : decider.alive
      ? [decider]
      : [];
    lootDefeatedLosers(state, looterParty, [loser], logs, phaseLabel, options);
  }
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
  const scoreA = getCombatScore(tA);
  const scoreB = getCombatScore(tB);
  const diff = scoreA - scoreB;
  const aWins = rollChance(getWinProbability(diff));

  const winner = aWins ? tA : tB;
  const loser = aWins ? tB : tA;
  const loserAllyPool = aWins ? allyPoolB : allyPoolA;
  const winnerDiff = aWins ? diff : -diff;
  const woundProb = getWoundProbability(winnerDiff);

  const winnerWeapon = WEAPONS[winner.weaponId] || WEAPONS.fists;
  const loserWeapon = WEAPONS[loser.weaponId] || WEAPONS.fists;

  const loserSurvivesWounded = woundProb > 0 && rollChance(woundProb);
  const winnerWounded = woundProb > 0 && rollChance(woundProb);

  if (!loserSurvivesWounded) {
    if (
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
      const blow = generateKillBlowMessage(winner, loser, winnerWeapon);
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: blow.message,
        involvedIds: [winner.id, loser.id],
      });
      killTribute(state, loser, blow.causeOfDeath, phaseLabel, logs, winner.id);
      deadLosersCollector.push(loser);
    }
  } else {
    const isBloodbath = phaseLabel === 'The Bloodbath';
    const bodyPart = chooseWoundBodyPart(loser);
    const wInfo = generateWoundMessage(winner, loser, winnerWeapon, bodyPart);
    const downedTail = isBloodbath
      ? pickRandom([
          `${loser.name} drops to the ground, incapacitated but still breathing.`,
          `${loser.name} collapses in agony, unable to keep fighting.`,
          `${loser.name} hits the dirt, bleeding heavily and out of the fight.`,
        ])
      : pickRandom([
          `${loser.name} drops to the ground, incapacitated but still breathing.`,
          `${loser.name} collapses in agony, unable to keep fighting.`,
          `Badly hurt, ${loser.name} falls to ${getPronouns(loser).poss} knees at ${winner.name}'s mercy.`,
          `${loser.name} hits the dirt, bleeding heavily and out of the fight.`,
        ]);
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `${wInfo.message} ${downedTail}`,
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
    const stillAlive = applyCriticalInjury(state, loser, inj, logs, phaseLabel, undefined, true);
    if (stillAlive) {
      tryApplyPoisonFromWeaponWound(state, winner, loser, logs, phaseLabel);
    }
    if (loser.alive) {
      pendingSpares.push({
        loser,
        winner,
        winnerTeamIdAtFight: winner.teamId,
        weaponId: winner.weaponId,
      });
    } else {
      deadLosersCollector.push(loser);
    }
  }

  if (winnerWounded) {
    const bodyPart = chooseWoundBodyPart(winner);
    const wInfo = generateWoundMessage(loser, winner, loserWeapon, bodyPart);
    const counterPrefix = pickRandom([
      'Despite losing,',
      'Before going down,',
      'In a desperate counterstrike,',
      'Even in defeat,',
    ]);
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: `${counterPrefix} ${wInfo.message}`,
      involvedIds: [loser.id, winner.id],
    });
    const inj: CriticalInjury = {
      id: nextId('inj'),
      kind: 'wound',
      bodyPart,
      woundType: wInfo.woundType,
      isBlunt: wInfo.isBlunt,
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
    }
    if (!winner.alive) {
      deadLosersCollector.push(winner);
    }
  }

  return { winner, loser, loserSurvivedWounded: loserSurvivesWounded };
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

  const defenderWeapon = WEAPONS[defender.weaponId] || WEAPONS.fists;

  while (remainingMajority.length > 0 && defender.alive) {
    const curN = remainingMajority.length;
    const attackerIdx = randInt(0, curN - 1);
    const attacker = remainingMajority[attackerIdx];
    const attackerWeapon = WEAPONS[attacker.weaponId] || WEAPONS.fists;

    const baseScores = remainingMajority.map((m) => getCombatScore(m));
    const totalSum = baseScores.reduce((a, b) => a + b, 0);
    const allyBonus = curN > 1 ? (totalSum - baseScores[attackerIdx]) / curN : 0;
    const attackerScore = baseScores[attackerIdx] + allyBonus;
    const defenderScore = getCombatScore(defender);

    const diff = attackerScore - defenderScore;
    const attackerWins = rollChance(getWinProbability(diff));

    const winner = attackerWins ? attacker : defender;
    const loser = attackerWins ? defender : attacker;
    const winnerDiff = attackerWins ? diff : -diff;
    const woundProb = getWoundProbability(winnerDiff);

    const winnerWeapon = attackerWins ? attackerWeapon : defenderWeapon;
    const loserWeapon = attackerWins ? defenderWeapon : attackerWeapon;

    const loserSurvivesWounded = woundProb > 0 && rollChance(woundProb);
    const winnerWounded = woundProb > 0 && rollChance(woundProb);

    if (!loserSurvivesWounded) {
      const loserAllies = attackerWins ? undefined : remainingMajority;
      if (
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
        const blow = generateKillBlowMessage(winner, loser, winnerWeapon);
        const majNames = formatTributeNames(remainingMajority);
        const text =
          curN > 1
            ? attackerWins
              ? pickRandom([
                  `${majNames} overpower ${defender.name} (${curN}v1). ${blow.message}`,
                  `${majNames} swarm ${defender.name} from all sides (${curN}v1). ${blow.message}`,
                  `Cornered ${curN}v1 by ${majNames}, ${defender.name} cannot hold them off. ${blow.message}`,
                ])
              : pickRandom([
                  `Outnumbered ${curN} to 1 by ${majNames}, ${blow.message}`,
                  `Despite being ganged up on ${curN}v1 by ${majNames}, ${blow.message}`,
                  `Fighting off ${majNames} against ${curN}-to-1 odds, ${blow.message}`,
                ])
            : blow.message;
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text,
          involvedIds:
            curN > 1
              ? [...remainingMajority.map((m) => m.id), defender.id]
              : [winner.id, loser.id],
        });
        killTribute(state, loser, blow.causeOfDeath, phaseLabel, logs, winner.id);
        deadLosersCollector.push(loser);
      }
    } else {
      const bodyPart = chooseWoundBodyPart(loser);
      const wInfo = generateWoundMessage(winner, loser, winnerWeapon, bodyPart);
      const text =
        curN > 1
          ? attackerWins
            ? `${formatTributeNames(remainingMajority)} corner ${defender.name} (${curN}v1). ${wInfo.message} ${defender.name} collapses wounded.`
            : `Outnumbered ${curN} to 1 by ${formatTributeNames(remainingMajority)}, ${wInfo.message} ${loser.name} drops to the ground, incapacitated but still breathing.`
          : `${wInfo.message} ${loser.name} drops to the ground, incapacitated but still breathing.`;
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text,
        involvedIds:
          curN > 1
            ? [...remainingMajority.map((m) => m.id), defender.id]
            : [winner.id, loser.id],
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
      }
      if (loser.alive) {
        // Defer spare/kill decision until all fighting concludes
        pendingSpares.push({
          loser,
          winner,
          winnerTeamIdAtFight: winner.teamId,
          weaponId: winner.weaponId,
        });
      } else {
        deadLosersCollector.push(loser);
      }
    }

    const aliveMajority = remainingMajority.filter((m) => m.alive);
    const woundedTarget = attackerWins
      ? aliveMajority.length > 0
        ? pickRandom(aliveMajority)
        : null
      : winner.alive
      ? winner
      : null;

    if (winnerWounded && woundedTarget) {
      const bodyPart = chooseWoundBodyPart(woundedTarget);
      const wInfo = generateWoundMessage(loser, woundedTarget, loserWeapon, bodyPart);
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: attackerWins
          ? `Before going down, ${wInfo.message}`
          : `Despite losing, ${wInfo.message}`,
        involvedIds: [loser.id, woundedTarget.id],
      });
      const inj: CriticalInjury = {
        id: nextId('inj'),
        kind: 'wound',
        bodyPart,
        woundType: wInfo.woundType,
        isBlunt: wInfo.isBlunt,
        isBandaged: false,
        halfDaysUnbandaged: 0,
        daysRemaining: getWoundDuration(woundedTarget.initialStr),
        causedById: loser.id,
      };
      const targetStillAlive = applyCriticalInjury(
        state,
        woundedTarget,
        inj,
        logs,
        phaseLabel,
        undefined,
        true
      );
      if (targetStillAlive) {
        tryApplyPoisonFromWeaponWound(state, loser, woundedTarget, logs, phaseLabel);
      }
      if (!woundedTarget.alive) {
        deadLosersCollector.push(woundedTarget);
      }
    }

    if (attackerWins) {
      // Outnumbered defender was killed or downed wounded — fight against defender concludes
      break;
    }

    // Remove dead/downed attackers (including any ally who sacrificed themselves)
    for (let k = remainingMajority.length - 1; k >= 0; k--) {
      if (
        !remainingMajority[k].alive ||
        remainingMajority[k].id === attacker.id
      ) {
        remainingMajority.splice(k, 1);
      }
    }
  }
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
  }
): void {
  const pendingSpares: PendingSpareDecision[] = [];
  const aliveAtStartIds = new Set<string>(
    [...partyA, ...partyB].filter((t) => t.alive).map((t) => t.id)
  );

  const isWoundedDown = (t: TributeState) =>
    pendingSpares.some((s) => s.loser.id === t.id) || isCriticallyIncapacitated(state, t);

  let activeA = partyA.filter((t) => t.alive && !isWoundedDown(t));
  let activeB = partyB.filter((t) => t.alive && !isWoundedDown(t));
  const initialCountA = activeA.length;
  const initialCountB = activeB.length;

  while (activeA.length > 0 && activeB.length > 0) {
    const aShuffled = shuffle(activeA);
    const bShuffled = shuffle(activeB);
    const pairsCount = Math.min(aShuffled.length, bShuffled.length);

    if (aShuffled.length === bShuffled.length) {
      for (let i = 0; i < pairsCount; i++) {
        const a = aShuffled[i];
        const b = bShuffled[i];
        if (!a.alive || !b.alive) continue;
        resolveOneOnOneExchange(
          state,
          a,
          b,
          logs,
          phaseLabel,
          pendingSpares,
          [],
          activeA,
          activeB
        );
      }
    } else if (aShuffled.length > bShuffled.length) {
      const buckets: TributeState[][] = bShuffled.map((_, idx) => [aShuffled[idx]]);
      for (let j = pairsCount; j < aShuffled.length; j++) {
        const targetBucket = randInt(0, pairsCount - 1);
        buckets[targetBucket].push(aShuffled[j]);
      }
      for (let i = 0; i < pairsCount; i++) {
        const sideA = buckets[i].filter((t) => t.alive);
        const defB = bShuffled[i];
        if (sideA.length === 0 || !defB.alive) continue;
        resolveOutnumberedExchange(
          state,
          sideA,
          defB,
          logs,
          phaseLabel,
          pendingSpares,
          []
        );
      }
    } else {
      const buckets: TributeState[][] = aShuffled.map((_, idx) => [bShuffled[idx]]);
      for (let j = pairsCount; j < bShuffled.length; j++) {
        const targetBucket = randInt(0, pairsCount - 1);
        buckets[targetBucket].push(bShuffled[j]);
      }
      for (let i = 0; i < pairsCount; i++) {
        const sideB = buckets[i].filter((t) => t.alive);
        const defA = aShuffled[i];
        if (sideB.length === 0 || !defA.alive) continue;
        resolveOutnumberedExchange(
          state,
          sideB,
          defA,
          logs,
          phaseLabel,
          pendingSpares,
          []
        );
      }
    }

    activeA = partyA.filter((t) => t.alive && !isWoundedDown(t));
    activeB = partyB.filter((t) => t.alive && !isWoundedDown(t));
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
    enqueueHelplessLosers(partyB, activeA);
  } else if (activeB.length > 0 && activeA.length === 0) {
    enqueueHelplessLosers(partyA, activeB);
  }

  // Resolve spares now that all fighting concluded
  const survivingSet = new Set<string>([...activeA.map((t) => t.id), ...activeB.map((t) => t.id)]);
  const lootOpts =
    options?.skipEatingUnrecognizedNightlock || options?.fromTeammates
      ? {
          skipEatingUnrecognizedNightlock: options.skipEatingUnrecognizedNightlock,
          fromTeammates: options.fromTeammates,
        }
      : undefined;
  resolvePendingSpares(state, pendingSpares, survivingSet, logs, phaseLabel, undefined, lootOpts);

  // Loot defeated enemies AND any fallen allies from the winning team!
  const deadFromA = partyA.filter((t) => !t.alive && aliveAtStartIds.has(t.id));
  const deadFromB = partyB.filter((t) => !t.alive && aliveAtStartIds.has(t.id));
  const allDeadInBattle = [...deadFromA, ...deadFromB];

  if (activeA.length > 0 && activeB.length === 0 && allDeadInBattle.length > 0) {
    lootDefeatedLosers(
      state,
      partyA.filter((t) => t.alive),
      allDeadInBattle,
      logs,
      phaseLabel,
      lootOpts
    );
  } else if (activeB.length > 0 && activeA.length === 0 && allDeadInBattle.length > 0) {
    lootDefeatedLosers(
      state,
      partyB.filter((t) => t.alive),
      allDeadInBattle,
      logs,
      phaseLabel,
      lootOpts
    );
  }

  if (!options?.deferPostCombatBandage) {
    treatUnbandagedWoundsForSurvivors(state, [...partyA, ...partyB], logs, phaseLabel);
  }
  if (activeA.length > 0 && activeB.length === 0 && initialCountA > 0 && initialCountA < initialCountB) {
    for (const hero of activeA) {
      if (hero.alive) {
        awardSponsorSpotlight(
          state,
          hero,
          `${hero.name} overcomes outnumbered odds (${initialCountA} vs ${initialCountB}) and emerges victorious!`,
          logs
        );
      }
    }
  } else if (activeB.length > 0 && activeA.length === 0 && initialCountB > 0 && initialCountB < initialCountA) {
    for (const hero of activeB) {
      if (hero.alive) {
        awardSponsorSpotlight(
          state,
          hero,
          `${hero.name} overcomes outnumbered odds (${initialCountB} vs ${initialCountA}) and emerges victorious!`,
          logs
        );
      }
    }
  }
  refreshAllTributePeaks(state);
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
  } = {}
): {
  winningParty: TributeState[];
  escapedSwipers: TributeState[];
} {
  const pendingSpares: PendingSpareDecision[] = [];
  const deadLosers: TributeState[] = [];
  const escapedSwipers: TributeState[] = [];
  const aliveAtStartIds = new Set<string>(
    [...fighters, ...swipers].filter((t) => t.alive).map((t) => t.id)
  );
  const skipUnrecognizedBerries =
    state.finalEventOccurred || phaseLabel === 'The Final Battle';

  const isWoundedDown = (t: TributeState) =>
    pendingSpares.some((s) => s.loser.id === t.id);

  // Round 1 includes fighters + swipers
  let roundParticipants = shuffle([...fighters, ...swipers]).filter((t) => t.alive);
  let roundNum = 1;

  const getGroupKey = (t: TributeState): string => t.teamId ?? `solo_${t.id}`;

  const hasMultipleParties = (list: TributeState[]): boolean => {
    const keys = new Set(list.map(getGroupKey));
    return keys.size > 1;
  };

  while (hasMultipleParties(roundParticipants)) {
    const remaining = shuffle(roundParticipants);
    const pairedIds = new Set<string>();
    const activeFights: {
      sideA: TributeState[];
      sideB: TributeState[];
      groupA: string;
      groupB: string;
    }[] = [];

    // Pair opponents from different groups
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
    const unpaired = remaining.filter((t) => !pairedIds.has(t.id));
    for (const extra of unpaired) {
      const gE = getGroupKey(extra);
      const allyFights = activeFights.filter(
        (f) =>
          (f.groupA === gE && f.sideA.length < 6 * f.sideB.length) ||
          (f.groupB === gE && f.sideB.length < 6 * f.sideA.length)
      );
      if (allyFights.length > 0) {
        const chosenFight = pickRandom(allyFights);
        if (chosenFight.groupA === gE) chosenFight.sideA.push(extra);
        else chosenFight.sideB.push(extra);
      } else if (options.allowCornucopiaMidLoot) {
        // Sit round out and take best available weapon & armor from Cornucopia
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
        }
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${extra.name} has no available opponent this round and grabs the best gear left at the Cornucopia.`,
          involvedIds: [extra.id],
        });
      }
    }

    // Resolve all fights this round
    for (const f of activeFights) {
      const sideA = f.sideA.filter((t) => t.alive && !isWoundedDown(t));
      const sideB = f.sideB.filter((t) => t.alive && !isWoundedDown(t));
      if (sideA.length === 0 || sideB.length === 0) continue;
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
    }

    // After round 1, swipers who survived and aren't wounded-down escape!
    if (roundNum === 1 && swipers.length > 0) {
      for (const sw of swipers) {
        if (sw.alive && !isWoundedDown(sw)) {
          escapedSwipers.push(sw);
        }
      }
    }

    roundNum += 1;
    roundParticipants = fighters.filter((t) => t.alive && !isWoundedDown(t));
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

  const winningSet = new Set(roundParticipants.map((t) => t.id));
  const chaoticLootOpts = skipUnrecognizedBerries
    ? { skipEatingUnrecognizedNightlock: true }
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
  if (finalWinners.length > 0 && allFallenInChaotic.length > 0) {
    lootDefeatedLosers(
      state,
      finalWinners,
      allFallenInChaotic,
      logs,
      phaseLabel,
      chaoticLootOpts
    );
  }

  treatUnbandagedWoundsForSurvivors(state, [...fighters, ...swipers], logs, phaseLabel);

  return {
    winningParty: finalWinners,
    escapedSwipers,
  };
}

function claimCornucopiaMidLoot(
  state: EngineState,
  unopposedGroup: TributeState[],
  logs: LogEntry[]
): void {
  const living = unopposedGroup.filter((t) => t.alive);
  if (living.length === 0) return;

  const leader = getPartyLeader(state, living);
  const ordered = [
    leader,
    ...shuffle(living.filter((t) => t.id !== leader.id)),
  ];

  for (const t of ordered) {
    const wPick = chooseBestWeaponFromPool(t, state.cornucopiaWeapons, true);
    if (wPick.chosenId !== t.weaponId) {
      t.weaponId = wPick.chosenId;
      t.weaponPoisoned = false;
      state.cornucopiaWeapons = wPick.remainingPool;
    }
    const aPick = chooseBestArmorFromPool(t, state.cornucopiaArmors);
    if (aPick.chosenId !== t.armorId) {
      t.armorId = aPick.chosenId;
      state.cornucopiaArmors = aPick.remainingPool;
    }
  }

  logs.push({
    id: nextId('log'),
    category: 'supply',
    text: `${formatTributeNames(ordered)} ${pv(ordered, 'has', 'have')} no opponent this round and ${pv(ordered, 'claims', 'claim')} the best available weapon and armor from the Cornucopia.`,
    involvedIds: ordered.map((t) => t.id),
  });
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
  const aliveA = shuffle(sideA.filter((t) => t.alive && !isWoundedDown(t)));
  const aliveB = shuffle(sideB.filter((t) => t.alive && !isWoundedDown(t)));
  if (aliveA.length === 0 || aliveB.length === 0) return;

  const pairsCount = Math.min(aliveA.length, aliveB.length);

  if (aliveA.length === aliveB.length) {
    for (let i = 0; i < pairsCount; i++) {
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
    if (maj.length === 0 || !def.alive || isWoundedDown(def)) continue;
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

function matchCornucopiaPoolGroups(
  poolGroups: CornucopiaPoolGroup[],
  priorityKeys?: Set<string>
): {
  engagements: CornucopiaMatchedEngagement[];
  leftoverFighters: Map<string, TributeState[]>;
  leftoverSwipers: TributeState[];
} {
  const engagements: CornucopiaMatchedEngagement[] = [];
  const allFighters = poolGroups.filter((g) => g.role === 'fighter');
  const fighterGroups =
    priorityKeys && priorityKeys.size > 0
      ? [
          ...shuffle(allFighters.filter((g) => priorityKeys.has(g.key))),
          ...shuffle(allFighters.filter((g) => !priorityKeys.has(g.key))),
        ]
      : shuffle(allFighters);

  for (const g of fighterGroups) {
    while (g.free.length > 0) {
      const candidates = poolGroups.filter(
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
  } = {}
): {
  winningParty: TributeState[];
  escapedSwipers: TributeState[];
} {
  const pendingSpares: PendingSpareDecision[] = [];
  const deadLosers: TributeState[] = [];
  const escapedSwipers: TributeState[] = [];
  const escapedSwiperIds = new Set<string>();
  const teamEscapeMap = options.teamEscapeMap ?? new Map<string, LocationId>();

  const isWoundedDown = (t: TributeState) =>
    pendingSpares.some((s) => s.loser.id === t.id);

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

    const incomingDexLevels = Array.from(
      new Set([...incomingFighters, ...aliveSwipersInit].map((t) => t.dex))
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

    const round1CombatEngagements: { sideA: TributeState[]; sideB: TributeState[] }[] =
      [];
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
          if (f.dex !== dex) continue;
          const key = getGroupKey(f);
          if (!fighterGroupsMap.has(key)) fighterGroupsMap.set(key, []);
          fighterGroupsMap.get(key)!.push(f);
        }
      }

      const swiperGroupsMap = new Map<string, TributeState[]>();
      if (dex !== null) {
        for (const sw of aliveSwipersInit) {
          if (sw.dex !== dex) continue;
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
          waveIdx === 0 && stationedPriorityKeys.size > 0 ? stationedPriorityKeys : undefined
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
            text: `${formatTributeNames(group)} ${pv(group, 'slips', 'slip')} away from the Cornucopia unchallenged into ${LOCATION_LABELS[dest]}.`,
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
            let gotAway = true;
            for (const atk of assigned) {
              if (!rollChance(getChaseEscapeProbability(sw.dex, atk.dex))) {
                gotAway = false;
                break;
              }
            }
            if (gotAway) escaped.push(sw);
            else caught.push(sw);
          }

          for (const sw of escaped) {
            recordEscapedSwiper(sw);
          }

          if (caught.length === 0) {
            const destLabel =
              escaped.length > 0 ? LOCATION_LABELS[escaped[0].location] : 'the arena';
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
            if (escaped.length > 0) {
              logs.push({
                id: nextId('log'),
                category: 'combat',
                text: `${formatTributeNames(escaped)} ${pv(escaped, 'outruns', 'outrun')} ${formatTributeNames(eng.fighters)} and ${pv(escaped, 'escapes', 'escape')}, while ${formatTributeNames(caught)} ${pv(caught, 'is', 'are')} caught from behind by ${formatTributeNames(eng.fighters)}!`,
                involvedIds: [
                  ...eng.enemies.map((sw) => sw.id),
                  ...eng.fighters.map((f) => f.id),
                ],
              });
            }
            const engagedFighters = eng.fighters.slice(
              0,
              Math.min(eng.fighters.length, 6 * caught.length)
            );
            for (let idx = engagedFighters.length; idx < eng.fighters.length; idx++) {
              satOutSwiperChaserIds.add(eng.fighters[idx].id);
            }
            round1CaughtRunnerStrikes.push({
              chasers: engagedFighters,
              caught,
            });
          }
        } else {
          round1CombatEngagements.push({
            sideA: eng.fighters,
            sideB: eng.enemies,
          });
        }
      }
    }

    // Any fighters still without an opponent after all dex tiers pick Cornucopia loot this round
    if (options.allowCornucopiaMidLoot) {
      for (const unopposedGroup of carryOverFighters.values()) {
        claimCornucopiaMidLoot(state, unopposedGroup, logs);
      }
    }

    // Resolve all Round 1 caught-swiper backstabs (instant hit in the back: 50% lethal / 50% wound + spare plea)
    for (const strike of round1CaughtRunnerStrikes) {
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

    // Any caught swipers who survived Round 1 unwounded break away now
    for (const sw of aliveSwipersInit) {
      if (sw.alive && !isWoundedDown(sw) && !escapedSwiperIds.has(sw.id)) {
        const dest = recordEscapedSwiper(sw);
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${sw.name} breaks away after the first clash and flees into ${LOCATION_LABELS[dest]}.`,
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
        text: `${sw.name} slips away from the Cornucopia unchallenged into ${LOCATION_LABELS[dest]}.`,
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

  let roundParticipants = fighters.filter(
    (t) => t.alive && !isWoundedDown(t) && !fledFighterIds.has(t.id)
  );
  let roundNum = 2;
  while (!state.gameOver && hasMultipleParties(roundParticipants)) {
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

    const { engagements, leftoverFighters } = matchCornucopiaPoolGroups(poolGroups);

    if (options.allowCornucopiaMidLoot) {
      for (const unopposedGroup of leftoverFighters.values()) {
        claimCornucopiaMidLoot(state, unopposedGroup, logs);
      }
    }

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
        const grudgeScale = getKilledAllyGrudgeInfo(state, selfFull, oppFull).halvedOdds
          ? 0.5
          : 1;
        let decision = chooseEncounterDecision(
          diff,
          getEffectiveEncounterCourage(selfLeader),
          canRun,
          partyCanPersuade,
          grudgeScale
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
        const persuaderFull = actionA === 'persuade' ? fullA : fullB;
        const targetFull = actionA === 'persuade' ? fullB : fullA;
        const pLeader = actionA === 'persuade' ? leaderA : leaderB;
        const tLeader = actionA === 'persuade' ? leaderB : leaderA;
        const finalTwoGood = isFinalTwoGoodPair(state, persuaderFull, targetFull);
        const evilFake = getFinalTwoEvilFakeTarget(state, persuaderFull, targetFull);

        const persuadeProb = evilFake
          ? evilFake.isRomance
            ? 1 - getFinalTwoRomanceBetrayalDetectChance(evilFake.target, evilFake.evil)
            : getSpareProbability(
                getEffectiveMorality(tLeader),
                pLeader.cha,
                targetFull.length
              ) * 0.5
          : finalTwoGood
          ? getSpareProbability(
              getEffectiveMorality(tLeader),
              pLeader.cha,
              targetFull.length
            )
          : getAlliancePersuasionProbability(
              state,
              persuaderFull,
              targetFull,
              pLeader
            );

        if (rollChance(persuadeProb)) {
          recordSuccessfulPersuasion(pLeader, `Persuaded ${tLeader.name} at the Cornucopia`);
          if (finalTwoGood) {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${pLeader.name} appeals to ${tLeader.name} amid the Cornucopia clash, persuading ${getPronouns(tLeader).obj} to lay down weapons and defy the Capitol together.`,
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
          mergePartiesIntoTeam(
            state,
            targetFull,
            persuaderFull,
            undefined,
            phaseLabel,
            'joined via truce at the Cornucopia'
          );
          const pMembers = formatTributeNames(persuaderFull);
          const tMembers = formatTributeNames(targetFull);
          const truceText =
            persuaderFull.length === 1 && targetFull.length === 1
              ? pickRandom([
                  `${pLeader.name} and ${tLeader.name} call a truce amid the Cornucopia chaos, forming a new team together.`,
                  `Amid the frenzy at the Cornucopia, ${pLeader.name} convinces ${tLeader.name} to call a truce and team up.`,
                  `Rather than fighting over Cornucopia supplies, ${pLeader.name} and ${tLeader.name} decide to band together.`,
                ])
              : persuaderFull.length > 1 && targetFull.length > 1
              ? pickRandom([
                  `${pLeader.name}'s team (${pMembers}) and ${tLeader.name}'s team (${tMembers}) call a truce amid the Cornucopia chaos, merging into a single alliance.`,
                  `Amid the Cornucopia chaos, ${pLeader.name}'s group (${pMembers}) and ${tLeader.name}'s group (${tMembers}) call a truce and merge their two teams.`,
                  `${pLeader.name} and ${tLeader.name} broker a sudden Cornucopia truce, merging ${pMembers} with ${tMembers} into one alliance.`,
                ])
              : (() => {
                  const solo = persuaderFull.length === 1 ? pLeader : tLeader;
                  const teamLead = persuaderFull.length === 1 ? tLeader : pLeader;
                  const teamMembers =
                    persuaderFull.length === 1 ? tMembers : pMembers;
                  return pickRandom([
                    `${pLeader.name} and ${tLeader.name} call a truce at the Cornucopia, bringing ${solo.name} into ${teamLead.name}'s team (${teamMembers}).`,
                    `Amid the Cornucopia chaos, ${solo.name} strikes a truce with ${teamLead.name}'s group (${teamMembers}) and joins their alliance.`,
                  ]);
                })();
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: truceText,
            involvedIds: [...persuaderFull.map((p) => p.id), ...targetFull.map((f) => f.id)],
          });
        } else {
          const grudgeInfo = getKilledAllyGrudgeInfo(state, persuaderFull, targetFull);
          const grudgeTail =
            grudgeInfo.murderedAllyNames.length > 0
              ? ` because they murdered ${formatNameList(grudgeInfo.murderedAllyNames)}`
              : '';
          const hateConflict = getAllianceHateConflict(state, persuaderFull, targetFull);
          const hateRefusal = hateConflict.bHatesA ?? hateConflict.aHatesB;
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: finalTwoGood
              ? `${pLeader.name} tries to persuade ${tLeader.name} to stand down at the Cornucopia, but ${tLeader.name} refuses to yield and attacks!`
              : evilFake
              ? evilFake.isRomance
                ? `${pLeader.name} proposes a nightlock double-suicide pact to ${getPronouns(pLeader).poss} romantic partner ${tLeader.name}, but ${tLeader.name} realizes ${pLeader.name} plans to betray and kill ${getPronouns(tLeader).obj} and opts to fight!`
                : `${pLeader.name} proposes a nightlock double-suicide pact to ${tLeader.name}, but ${tLeader.name} sees through the deception and attacks!`
              : hateRefusal
              ? hateRefusal.hater.id === tLeader.id
                ? `${pLeader.name} tries to talk ${tLeader.name} into an alliance amid the Cornucopia clash, but ${tLeader.name} refuses to let ${hateRefusal.hated.name} join the team because ${getPronouns(tLeader).subj} ${v(tLeader, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and attacks!`
                : `${pLeader.name} tries to talk ${tLeader.name} into an alliance amid the Cornucopia clash, but ${hateRefusal.hater.name} refuses to let ${hateRefusal.hated.name} join the team because ${getPronouns(hateRefusal.hater).subj} ${v(hateRefusal.hater, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and combat breaks out!`
              : `${pLeader.name} tries to talk ${tLeader.name} into an alliance amid the Cornucopia clash, but ${tLeader.name} rejects the offer${grudgeTail} and attacks!`,
            involvedIds: Array.from(
              new Set([
                pLeader.id,
                tLeader.id,
                ...(hateRefusal ? [hateRefusal.hater.id, hateRefusal.hated.id] : []),
              ])
            ),
          });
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
      } else if (actionA === 'run' && actionB === 'run') {
        const destA = fleeFightersFromCornucopia(sideA);
        const destB = fleeFightersFromCornucopia(sideB);
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text: `${formatTributeNames(sideA)} and ${formatTributeNames(sideB)} both disengage from the Cornucopia—${formatTributeNames(sideA)} ${pv(sideA, 'retreats', 'retreat')} into ${LOCATION_LABELS[destA]} and ${formatTributeNames(sideB)} ${pv(sideB, 'flees', 'flee')} into ${LOCATION_LABELS[destB]}.`,
          involvedIds: [...sideA.map((p) => p.id), ...sideB.map((p) => p.id)],
        });
      } else if (actionA === 'fight' && actionB === 'fight') {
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
          let gotAway = true;
          for (const c of assigned) {
            if (!rollChance(getChaseEscapeProbability(r.dex, c.dex))) {
              gotAway = false;
              break;
            }
          }
          if (gotAway) escaped.push(r);
          else caught.push(r);
        }

        if (escaped.length > 0 && caught.length === 0) {
          const dest = fleeFightersFromCornucopia(escaped);
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `${formatTributeNames(escaped)} ${pv(escaped, 'outruns', 'outrun')} ${formatTributeNames(chasers)} and ${pv(escaped, 'flees', 'flee')} the Cornucopia into ${LOCATION_LABELS[dest]}.`,
            involvedIds: [...escaped.map((r) => r.id), ...chasers.map((c) => c.id)],
          });
        } else if (escaped.length > 0 && caught.length > 0) {
          const dest = fleeFightersFromCornucopia(escaped);
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `${formatTributeNames(escaped)} ${pv(escaped, 'outruns', 'outrun')} ${formatTributeNames(chasers)} and ${pv(escaped, 'flees', 'flee')} the Cornucopia into ${LOCATION_LABELS[dest]}, while ${formatTributeNames(caught)} ${pv(caught, 'is', 'are')} caught from behind!`,
            involvedIds: [...runners.map((r) => r.id), ...chasers.map((c) => c.id)],
          });
          const engagedChasers = chasers.slice(
            0,
            Math.min(chasers.length, 6 * caught.length)
          );
          resolveCaughtRunnersBackstab(
            state,
            engagedChasers,
            caught,
            logs,
            phaseLabel,
            pendingSpares,
            deadLosers
          );
        } else {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `${formatTributeNames(chasers)} ${pv(chasers, 'runs', 'run')} down ${formatTributeNames(caught)} as ${caught.length === 1 ? `${getPronouns(caught[0]).subj} ${v(caught[0], 'tries', 'try')}` : 'they try'} to flee the Cornucopia!`,
            involvedIds: [...caught.map((c) => c.id), ...chasers.map((c) => c.id)],
          });
          resolveCaughtRunnersBackstab(
            state,
            chasers,
            caught,
            logs,
            phaseLabel,
            pendingSpares,
            deadLosers
          );
        }
      }
    }

    roundNum += 1;
    roundParticipants = fighters.filter(
      (t) => t.alive && !isWoundedDown(t) && !fledFighterIds.has(t.id)
    );
  }

  const winningSet = new Set(roundParticipants.map((t) => t.id));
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
    (t) => t.alive && !isWoundedDown(t) && !fledFighterIds.has(t.id)
  );
  if (!state.gameOver && finalWinners.length > 0 && deadLosers.length > 0) {
    lootDefeatedLosers(state, finalWinners, deadLosers, logs, phaseLabel);
  }

  // Keep team locations synchronized across any partially fled, truce-merged, or spared teams
  const finalWinnerIds = new Set(finalWinners.map((w) => w.id));
  for (const team of Object.values(state.teams)) {
    const aliveMembers = team.memberIds
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive));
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

  return {
    winningParty: finalWinners,
    escapedSwipers,
  };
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
    | 'enemy_trap';
  targetEnemyParty?: TributeState[];
}

export function preRollRandomEncounter(
  state: EngineState,
  party: TributeState[],
  otherPartiesInArea: TributeState[][]
): RandomEncounterPreRoll {
  if (!rollChance(state.config.randomEncounterChance / 100)) {
    return { occurred: false, isGood: false };
  }

  const avgCha = Math.round(
    party.reduce((sum, p) => sum + p.cha, 0) / party.length
  );
  const goodChance = Math.max(0, Math.min(0.8, 0.2 + avgCha * 0.15));
  const isGood = rollChance(goodChance);

  if (isGood) {
    const campCandidates = otherPartiesInArea.filter((op) =>
      op.some((m) => getTotalFood(m) >= 1 || getTotalWater(m) >= 0.5)
    );
    const options: RandomEncounterPreRoll['kind'][] = [
      'spring_water',
      'medicinal_plants',
      'edible_berries',
      'item_drop',
    ];
    if (campCandidates.length > 0) options.push('enemy_camp');
    const kind = pickRandom(options);
    return {
      occurred: true,
      isGood: true,
      kind,
      targetEnemyParty: kind === 'enemy_camp' ? pickRandom(campCandidates) : undefined,
    };
  } else {
    const trapCandidates = otherPartiesInArea.filter(
      (op) => getPartyTrap(state, op) !== null
    );
    const options: RandomEncounterPreRoll['kind'][] = [
      'tracker_jackers',
      'jabber_jays',
      'poison_berries',
    ];
    if (trapCandidates.length > 0) options.push('enemy_trap');
    const kind = pickRandom(options);
    return {
      occurred: true,
      isGood: false,
      kind,
      targetEnemyParty: kind === 'enemy_trap' ? pickRandom(trapCandidates) : undefined,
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
  skipCombat = false
): void {
  const livingVictims = victims.filter((v) => v.alive);
  if (livingVictims.length === 0) return;

  for (const v of livingVictims) {
    recordHazardEncounter(v);
  }

  // Each victim rolls perception
  const noticed = livingVictims.some((v) => rollChance(getPerceptionProbability(v.int)));
  if (noticed) {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: `${formatTributeNames(livingVictims)} ${pv(livingVictims, 'spots', 'spot')} a hidden ${trap} trap just in time and ${pv(livingVictims, 'steers', 'steer')} clear of it.`,
      involvedIds: livingVictims.map((v) => v.id),
    });
    if (!skipCombat) {
      resolveTeamVsTeamCombat(state, livingVictims, owners, logs, phaseLabel);
    }
    return;
  }

  const unlucky = pickRandom(livingVictims);
  clearPartyTrap(state, owners);
  const ownerLeader = getPartyLeader(state, owners);

  if (trap === 'mines') {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: `${unlucky.name} steps onto a buried mine planted by ${owners.length > 1 ? `${ownerLeader.name}'s camp` : ownerLeader.name} and is blown to pieces!`,
      involvedIds: [unlucky.id, ownerLeader.id],
    });
    killTribute(
      state,
      unlucky,
      `killed by a proximity mine planted by ${ownerLeader.name}`,
      phaseLabel,
      logs,
      ownerLeader.id
    );
    const remaining = livingVictims.filter((v) => v.alive);
    if (!skipCombat && remaining.length > 0 && owners.some((o) => o.alive)) {
      resolveTeamVsTeamCombat(state, remaining, owners, logs, phaseLabel);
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
      text: `${unlucky.name} triggers a concealed ${trap} trap and is hoisted helplessly off the ground, alerting ${formatTributeNames(owners)}!`,
      involvedIds: [unlucky.id, ...owners.map((o) => o.id)],
    });

    const freeVictims = livingVictims.filter((v) => v.id !== unlucky.id && v.alive);
    if (freeVictims.length > 0) {
      resolveTeamVsTeamCombat(state, freeVictims, owners, logs, phaseLabel);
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
      const lifeDebtOwner =
        teamWidowOwner === null
          ? aliveOwners.find((o) => o.sparedByIds.includes(unlucky.id)) ?? null
          : null;
      const decider =
        avengingOwner ?? lifeDebtOwner ?? getPartyLeader(state, aliveOwners);
      const livingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
      const isLifeDebtRepayment = livingCount > 2 && lifeDebtOwner !== null;
      const spProb =
        livingCount <= 2 || teamWidowOwner !== null
          ? 0
          : isLifeDebtRepayment
          ? 1
          : getSpareProbability(
              getEffectiveMorality(decider),
              unlucky.cha,
              aliveOwners.length
            );
      if (rollChance(spProb)) {
        recordLifeDebt(unlucky, decider);
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: isLifeDebtRepayment
            ? `Remembering when ${unlucky.name} once spared ${getPronouns(decider).poss} life, ${decider.name} repays the life debt, cuts ${unlucky.name} free from the ${trap} trap, and spares ${getPronouns(unlucky).obj}.`
            : `${decider.name} cuts the trapped ${unlucky.name} down and spares ${getPronouns(unlucky).obj}.`,
          involvedIds: [decider.id, unlucky.id],
        });
      } else {
        const blow = generateKillBlowMessage(
          decider,
          unlucky,
          WEAPONS[decider.weaponId] || WEAPONS.fists
        );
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
}

function resolveChaseWithOptionalTrapLure(
  state: EngineState,
  runners: TributeState[],
  fighters: TributeState[],
  logs: LogEntry[],
  phaseLabel: string
): void {
  const livingRunners = runners.filter((r) => r.alive);
  const livingFighters = fighters.filter((f) => f.alive);
  if (livingRunners.length === 0 || livingFighters.length === 0) return;

  // Luring pursuers into a trap if runners possess one
  const runnerTrap = getPartyTrap(state, livingRunners);
  if (runnerTrap) {
    const rNames = formatTributeNames(livingRunners);
    const fNames = formatTributeNames(livingFighters);
    const anyChaserNoticed = livingFighters.some((c) =>
      rollChance(getPerceptionProbability(c.int))
    );

    if (anyChaserNoticed) {
      logs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `${rNames} ${pv(livingRunners, 'tries', 'try')} to lure ${fNames} into a concealed ${runnerTrap} trap while fleeing, but ${fNames} ${pv(livingFighters, 'spots', 'spot')} the trap in time and ${pv(livingFighters, 'avoids', 'avoid')} it!`,
        involvedIds: [...livingRunners.map((r) => r.id), ...livingFighters.map((f) => f.id)],
      });
    } else {
      clearPartyTrap(state, livingRunners);
      const victim = pickRandom(livingFighters);
      recordHazardEncounter(victim);
      const runnerLeader = getPartyLeader(state, livingRunners);

      if (runnerTrap === 'mines') {
        logs.push({
          id: nextId('log'),
          category: 'hazard',
          text: `Fleeing deliberately past ${livingRunners.length === 1 ? getPronouns(livingRunners[0]).poss : 'their'} hidden proximity mines, ${rNames} ${pv(livingRunners, 'lures', 'lure')} ${fNames} straight into the trap—${victim.name} steps on a mine and is blown apart!`,
          involvedIds: [victim.id, ...livingRunners.map((r) => r.id)],
        });
        killTribute(
          state,
          victim,
          `lured onto a proximity mine by ${runnerLeader.name}`,
          phaseLabel,
          logs,
          runnerLeader.id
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
          const lifeDebtRunner =
            teamWidowRunner === null
              ? aliveRunners.find((r) => r.sparedByIds.includes(victim.id)) ?? null
              : null;
          const decider =
            avengingRunner ?? lifeDebtRunner ?? getPartyLeader(state, aliveRunners);
          const livingCount = state.tributeOrder.filter(
            (id) => state.tributes[id]?.alive
          ).length;
          const isLifeDebtRepayment = livingCount > 2 && lifeDebtRunner !== null;
          const spProb =
            livingCount <= 2 || teamWidowRunner !== null
              ? 0
              : isLifeDebtRepayment
              ? 1
              : getSpareProbability(
                  getEffectiveMorality(decider),
                  victim.cha,
                  aliveRunners.length
                );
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

  for (const r of livingRunners) {
    const assignedChasers = chasersByRunner.get(r.id) ?? [];
    if (assignedChasers.length === 0) {
      escaped.push(r);
      continue;
    }
    let gotAway = true;
    for (const f of assignedChasers) {
      if (!rollChance(getChaseEscapeProbability(r.dex, f.dex))) {
        gotAway = false;
        break;
      }
    }
    if (gotAway) escaped.push(r);
    else caughtEntries.push({ runner: r, chasers: assignedChasers });
  }

  for (const r of escaped) recordCombatFlee(r);

  if (escaped.length > 0 && caughtEntries.length === 0) {
    const rNames = formatTributeNames(livingRunners);
    const fNames = formatTributeNames(livingFighters);
    const dest = relocateIfFleeingCornucopia(livingRunners);
    const destSuffix = dest ? ` into ${LOCATION_LABELS[dest]}` : '';
    logs.push({
      id: nextId('log'),
      category: 'movement',
      text: pickRandom([
        `${rNames} ${pv(livingRunners, 'outruns', 'outrun')} ${fNames} and ${pv(livingRunners, 'escapes', 'escape')} unscathed${destSuffix}.`,
        `Chased by ${fNames}, ${rNames} ${pv(livingRunners, 'sprints', 'sprint')} clear and ${pv(livingRunners, 'vanishes', 'vanish')} into cover${destSuffix}.`,
        `${rNames} ${pv(livingRunners, 'breaks', 'break')} into a dead sprint${destSuffix}, leaving ${fNames} behind in the dust.`,
        `${fNames} ${pv(livingFighters, 'gives', 'give')} chase, but ${rNames} ${pv(livingRunners, 'proves', 'prove')} too fast to catch${destSuffix}.`,
      ]),
      involvedIds: [...livingRunners.map((r) => r.id), ...livingFighters.map((f) => f.id)],
    });
    return;
  }

  const oldTeamId = livingRunners[0].teamId;
  const caughtRunners = caughtEntries.map((e) => e.runner);
  const fNames = formatTributeNames(livingFighters);
  const cNames = formatTributeNames(caughtRunners);

  // Each caught runner rolls 50% backstab vs 50% stand & fight their pursuers
  const backstabEntries: { runner: TributeState; chasers: TributeState[] }[] = [];
  const standFightSkirmishes: { runners: TributeState[]; chasers: TributeState[] }[] = [];

  for (const entry of caughtEntries) {
    if (rollChance(0.5)) {
      standFightSkirmishes.push({
        runners: [entry.runner],
        chasers: [...entry.chasers],
      });
    } else {
      backstabEntries.push(entry);
    }
  }

  // If any caught runner turns to stand and fight, escaped allies roll courage to return:
  // cowardly 0%, brave 100%, neutral based on morality (good 75%, neutral 50%, evil 25%)
  const returningAllies: TributeState[] = [];
  const stayEscaped: TributeState[] = [];
  const initialStandingAllies = standFightSkirmishes.flatMap((s) => s.runners);
  if (standFightSkirmishes.length > 0 && escaped.length > 0) {
    for (const e of escaped) {
      const effCourage = getEffectiveEncounterCourage(e);
      let returnChance = 0;
      if (effCourage === 'brave') {
        returnChance = 1;
      } else if (effCourage === 'neutral') {
        const effMorality = getEffectiveMorality(e);
        returnChance =
          effMorality === 'good' ? 0.75 : effMorality === 'evil' ? 0.25 : 0.5;
      } else {
        returnChance = 0;
      }
      if (rollChance(returnChance)) {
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

    // Running away and not returning to help an ally fight is a bad deed (decreases romance odds & increases breakup odds)
    const alliesLeftFighting = [...initialStandingAllies, ...returningAllies];
    for (const esc of stayEscaped) {
      for (const fightingAlly of alliesLeftFighting) {
        if (esc.id !== fightingAlly.id) {
          recordBadDeed(esc, fightingAlly);
        }
      }
    }
  } else {
    stayEscaped.push(...escaped);
  }

  // Relocate stayEscaped if fleeing Cornucopia
  const escapedDest = relocateIfFleeingCornucopia(stayEscaped);
  const escapedDestSuffix = escapedDest ? ` into ${LOCATION_LABELS[escapedDest]}` : '';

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
  } else if (returningAllies.length === 0) {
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

  // Identify any chasers who chased a runner that got away and did not return to fight.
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

  const chaseSpares: PendingSpareDecision[] = [];
  const deadLosers: TributeState[] = [];
  const isWoundedDown = (t: TributeState) =>
    chaseSpares.some((s) => s.loser.id === t.id) || isCriticallyIncapacitated(state, t);

  // 1. Resolve backstabs for caught runners who did NOT turn to fight
  for (const entry of backstabEntries) {
    resolveCaughtRunnersBackstab(
      state,
      entry.chasers,
      [entry.runner],
      logs,
      phaseLabel,
      chaseSpares,
      deadLosers
    );
  }

  // 2. Resolve each stand-and-fight skirmish (do NOT execute spares yet if other chasers remain!)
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

    let curR = aliveR;
    let curC = aliveC;
    while (curR.length > 0 && curC.length > 0) {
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
      curR = sk.runners.filter((r) => r.alive && !isWoundedDown(r));
      curC = sk.chasers.filter((c) => c.alive && !isWoundedDown(c));
    }
  }

  // 3. Check if any fighting runners won their skirmish while OTHER chasers are still alive!
  const allFightingRunners = Array.from(
    new Set([
      ...standFightSkirmishes.flatMap((s) => s.runners),
      ...backstabEntries.map((b) => b.runner),
    ])
  );
  let activeFightingRunners = allFightingRunners.filter((r) => r.alive && !isWoundedDown(r));
  let activeChasers = participatingChasers.filter((f) => f.alive && !isWoundedDown(f));
  let runnersChoseToFleeAfterSkirmish = false;

  if (activeFightingRunners.length > 0 && activeChasers.length > 0) {
    const livingCount = state.tributeOrder.filter((id) => state.tributes[id]?.alive).length;
    const noRunAllowed = state.finalEventOccurred || livingCount <= 2;
    const runnerLeader = getPartyLeader(state, activeFightingRunners);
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
      const fleeDestSuffix = fleeDest ? ` into ${LOCATION_LABELS[fleeDest]}` : '';
      logs.push({
        id: nextId('log'),
        category: 'movement',
        text: `Having beaten off ${activeFightingRunners.length === 1 ? getPronouns(activeFightingRunners[0]).poss : 'their'} pursuers, ${formatTributeNames(activeFightingRunners)} ${pv(activeFightingRunners, 'breaks', 'break')} away before ${formatTributeNames(activeChasers)} can close in, escaping${fleeDestSuffix} without lingering to finish off downed foes.`,
        involvedIds: [...activeFightingRunners.map((r) => r.id), ...activeChasers.map((c) => c.id)],
      });
    } else {
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `After defeating ${activeFightingRunners.length === 1 ? getPronouns(activeFightingRunners[0]).poss : 'their'} pursuers, ${formatTributeNames(activeFightingRunners)} ${pv(activeFightingRunners, 'presses', 'press')} the attack against the remaining chasers (${formatTributeNames(activeChasers)})!`,
        involvedIds: [...activeFightingRunners.map((r) => r.id), ...activeChasers.map((c) => c.id)],
      });
      while (activeFightingRunners.length > 0 && activeChasers.length > 0) {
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
        activeFightingRunners = allFightingRunners.filter((r) => r.alive && !isWoundedDown(r));
        activeChasers = participatingChasers.filter((f) => f.alive && !isWoundedDown(f));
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
  resolvePendingSpares(state, chaseSpares, holdingIds, logs, phaseLabel);

  const deadFromBattle = [...participatingChasers, ...allFightingRunners].filter(
    (t) => !t.alive
  );
  const allDead = Array.from(new Set([...deadLosers, ...deadFromBattle])).filter(
    (t) => !t.alive
  );
  const aliveHolders = fieldHolders.filter((h) => h.alive);
  if (allDead.length > 0 && aliveHolders.length > 0) {
    lootDefeatedLosers(state, aliveHolders, allDead, logs, phaseLabel);
  }

  treatUnbandagedWoundsForSurvivors(
    state,
    [...livingFighters, ...livingRunners],
    logs,
    phaseLabel
  );
  refreshAllTributePeaks(state);

  if (oldTeamId && state.teams[oldTeamId]) {
    dissolveTeamIfSingle(state, oldTeamId, phaseLabel);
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
}

type CampTheftNeed = 'food' | 'water' | 'weapon' | 'bandages' | 'antipsychotics';

function getDesperateCampTheftNeeds(
  state: EngineState,
  thief: TributeState
): CampTheftNeed[] {
  const needs: CampTheftNeed[] = [];
  if (getTotalFood(thief) < 3) needs.push('food');
  if (getTotalWater(thief) < 1) needs.push('water');
  if ((WEAPONS[thief.weaponId]?.tier ?? 0) <= 1) needs.push('weapon');
  if (
    thief.criticalInjuries.some((c) => c.kind === 'wound' && !c.isBandaged) &&
    thief.bandages + thief.medicinalHerbs === 0
  ) {
    needs.push('bandages');
  }
  if (
    state.config.healingCriticalInjuriesEnabled &&
    thief.criticalInjuries.some((c) => c.kind === 'insanity') &&
    thief.antipsychotics === 0
  ) {
    needs.push('antipsychotics');
  }
  return needs;
}

function attemptSoloNightCampTheft(
  state: EngineState,
  thief: TributeState,
  teamParty: TributeState[],
  needed: CampTheftNeed[],
  logs: LogEntry[],
  phaseLabel: string
): void {
  const livingTeam = teamParty.filter((m) => m.alive);
  if (!thief.alive || livingTeam.length < 2) return;

  let caught = false;
  for (const obs of livingTeam) {
    if (!rollChance(getStealthProbability(thief.dex, obs.int))) {
      caught = true;
      break;
    }
  }

  const tp = getPronouns(thief);
  const teamLeader = getPartyLeader(state, livingTeam);

  if (caught) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: pickRandom([
        `Desperate for supplies, ${thief.name} creeps into ${teamLeader.name}'s camp under cover of night to steal—but gets caught and bolts as the team gives chase!`,
        `${thief.name} tries to rob ${teamLeader.name}'s team in the dark, wakes the camp, and sprints away with ${formatTributeNames(livingTeam)} right on ${tp.poss} heels!`,
      ]),
      involvedIds: [thief.id, ...livingTeam.map((m) => m.id)],
    });
    resolveChaseWithOptionalTrapLure(state, [thief], livingTeam, logs, phaseLabel);
    return;
  }

  // Stealth succeeded! Find which needed items the team actually has
  const thiefWepTier = WEAPONS[thief.weaponId]?.tier ?? 0;
  const availableNeeds = needed.filter((n) => {
    if (n === 'food') return livingTeam.some((m) => getTotalFood(m) > 0);
    if (n === 'water') return livingTeam.some((m) => getTotalWater(m) > 0);
    if (n === 'weapon') {
      return livingTeam.some(
        (m) =>
          (WEAPONS[m.weaponId]?.tier ?? 0) > thiefWepTier &&
          canUseWeapon(thief, m.weaponId)
      );
    }
    if (n === 'bandages') {
      return livingTeam.some((m) => m.bandages > 0 || m.medicinalHerbs > 0);
    }
    return livingTeam.some((m) => m.antipsychotics > 0);
  });

  if (availableNeeds.length === 0) {
    logs.push({
      id: nextId('log'),
      category: 'movement',
      text: `Desperate for supplies, ${thief.name} sneaks into ${teamLeader.name}'s camp at night, finds nothing ${tp.subj} desperately ${v(thief, 'needs', 'need')}, and slips away unseen.`,
      involvedIds: [thief.id, ...livingTeam.map((m) => m.id)],
    });
    return;
  }

  const chosenNeed = pickRandom(availableNeeds);
  let stolenDesc = '';

  if (chosenNeed === 'food') {
    const victim = [...livingTeam].sort((a, b) => getTotalFood(b) - getTotalFood(a))[0];
    let toTake = Math.min(3, getTotalFood(victim));
    const takeTreated = Math.min(toTake, victim.treatedFood);
    victim.treatedFood -= takeTreated;
    addFoodToTribute(thief, takeTreated, true);
    toTake -= takeTreated;
    if (toTake > 0 && victim.untreatedFood > 0) {
      const regAvail = Math.max(0, victim.untreatedFood - victim.untreatedGrooslingFood);
      const takeReg = Math.min(toTake, regAvail);
      victim.untreatedFood -= takeReg;
      addFoodToTribute(thief, takeReg, false, false);
      toTake -= takeReg;
      if (toTake > 0 && victim.untreatedGrooslingFood > 0) {
        const takeGroo = Math.min(toTake, victim.untreatedGrooslingFood);
        victim.untreatedGrooslingFood -= takeGroo;
        victim.untreatedFood -= takeGroo;
        addFoodToTribute(thief, takeGroo, false, true);
      }
    }
    stolenDesc = 'food rations';
  } else if (chosenNeed === 'water') {
    const victim = [...livingTeam].sort((a, b) => getTotalWater(b) - getTotalWater(a))[0];
    let toTake = Math.min(1, getTotalWater(victim));
    const takeTreated = Math.min(toTake, victim.treatedWater);
    victim.treatedWater -= takeTreated;
    addWaterToTribute(thief, takeTreated, true);
    toTake -= takeTreated;
    if (toTake > 0 && victim.untreatedWater > 0) {
      const takeUntreated = Math.min(toTake, victim.untreatedWater);
      victim.untreatedWater -= takeUntreated;
      addWaterToTribute(thief, takeUntreated, false);
    }
    purifyPartyWaterIfFiltered([thief]);
    stolenDesc = 'water';
  } else if (chosenNeed === 'weapon') {
    const candidates = livingTeam
      .filter(
        (m) =>
          (WEAPONS[m.weaponId]?.tier ?? 0) > thiefWepTier &&
          canUseWeapon(thief, m.weaponId)
      )
      .sort((a, b) => (WEAPONS[b.weaponId]?.tier ?? 0) - (WEAPONS[a.weaponId]?.tier ?? 0));
    const victim = candidates[0];
    const stolenWepId = victim.weaponId;
    const wasPoisoned = victim.weaponPoisoned;
    victim.weaponId = 'fists';
    victim.weaponPoisoned = false;
    thief.weaponId = stolenWepId;
    thief.weaponPoisoned = wasPoisoned;
    updateTributePeaks(state, victim);
    updateTributePeaks(state, thief);
    stolenDesc = `${victim.name}'s ${WEAPONS[stolenWepId].name.toLowerCase()}`;
  } else if (chosenNeed === 'bandages') {
    const victim = livingTeam.find((m) => m.bandages > 0) ?? livingTeam.find((m) => m.medicinalHerbs > 0)!;
    if (victim.bandages > 0) {
      victim.bandages -= 1;
      thief.bandages += 1;
      stolenDesc = 'bandages';
    } else {
      victim.medicinalHerbs -= 1;
      thief.medicinalHerbs += 1;
      stolenDesc = 'medicinal herbs';
    }
    const unbandaged = thief.criticalInjuries.find((c) => c.kind === 'wound' && !c.isBandaged);
    if (unbandaged) {
      tryBandageWound(state, thief, unbandaged, logs);
    }
  } else {
    const victim = livingTeam.find((m) => m.antipsychotics > 0)!;
    victim.antipsychotics -= 1;
    const insanityIdx = thief.criticalInjuries.findIndex((c) => c.kind === 'insanity');
    if (state.config.healingCriticalInjuriesEnabled && insanityIdx >= 0) {
      thief.insanityPoints = Math.max(0, thief.insanityPoints - thief.insanityThreshold);
      thief.criticalInjuries.splice(insanityIdx, 1);
      recalculateStats(state, thief);
      stolenDesc = 'antipsychotic pills (immediately taking them to steady their mind)';
    } else {
      thief.antipsychotics += 1;
      stolenDesc = 'antipsychotic pills';
    }
  }

  logs.push({
    id: nextId('log'),
    category: 'supply',
    text: pickRandom([
      `Desperate for supplies, ${thief.name} slips unseen into ${teamLeader.name}'s camp in the dead of night and steals ${stolenDesc} before vanishing into the dark.`,
      `Under cover of darkness, ${thief.name} quietly robs ${teamLeader.name}'s sleeping team of ${stolenDesc} and escapes undetected.`,
    ]),
    involvedIds: [thief.id, ...livingTeam.map((m) => m.id)],
  });
}

export interface NightFireEncounterOptions {
  isNight: boolean;
  fireLitTributeIds: Set<string>;
  mutteringTributeIds?: Set<string>;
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

export function pickEncounteredPartyInArea(
  location: LocationId,
  otherPartiesInArea: TributeState[][],
  tributeEncounterChance = 0.1,
  nightFireOptions?: NightFireEncounterOptions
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

  if (hasNightWeights || hasMutteringWeights) {
    // At night: fire-lit tributes are 2x as likely, non-fire tributes 0.5x (4x ratio).
    // Muttering loudly from insanity: 2x as likely on Day or Night (stacks with night fire weights).
    const weights = allOtherTributes.map((t) => {
      let w = 1.0;
      if (hasNightWeights) {
        w *= nightFireOptions!.fireLitTributeIds.has(t.id) ? 2.0 : 0.5;
      }
      if (nightFireOptions?.mutteringTributeIds?.has(t.id)) {
        w *= 2.0;
      }
      return w;
    });
    const totalWeight = weights.reduce((sum, w) => sum + w, 0);
    const avgWeight = totalWeight / allOtherTributes.length;
    const baseFindChance =
      location === 'cornucopia'
        ? 1.0
        : Math.min(1, tributeEncounterChance * avgWeight);
    const findChance = baseFindChance * fogMultiplier;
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
  const findChance = baseFindChance * fogMultiplier;
  if (!rollChance(findChance)) return null;

  const pickedTribute = pickRandom(allOtherTributes);
  return (
    aliveOtherParties.find((cand) =>
      cand.some((c) => c.id === pickedTribute.id)
    ) ?? null
  );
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
  let skipRemainingDayHunting = false;
  let ranIntoAnotherParty = false;

  // Jabber Jays happen BEFORE looking for other tributes
  if (preRoll.occurred && preRoll.kind === 'jabber_jays') {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: `A flock of jabber jays circles ${formatTributeNames(party)}, mimicking the agonizing screams of loved ones.`,
      involvedIds: party.map((p) => p.id),
    });
    for (const p of party) {
      if (p.alive) {
        recordHazardEncounter(p);
        addInsanityPoints(
          state,
          p,
          1,
          `${p.name} is tormented by the jabber jays' mimicry`,
          logs,
          phaseLabel
        );
      }
    }
  }

  const livingParty = party.filter((p) => p.alive);
  if (livingParty.length === 0) {
    return { skipRemainingDayHunting: true, ranIntoAnotherParty: false };
  }

  // Hunt for other tributes in the same area (dense fog halves encounter odds)
  const encounterOpts: NightFireEncounterOptions = nightFireOptions
    ? { ...nightFireOptions, isFoggy: state.isFoggy }
    : { isNight: false, fireLitTributeIds: new Set<string>(), isFoggy: state.isFoggy };
  const foundParty = pickEncounteredPartyInArea(
    livingParty[0].location,
    otherPartiesInArea,
    state.config.tributeEncounterChance / 100,
    encounterOpts
  );

  let trackerJackersUsedInAmbush = false;

  if (foundParty) {
    ranIntoAnotherParty = true;
    nightFireOptions?.onEncounterStarted?.(livingParty, foundParty, logs);

    const relocatePartyOffCornucopia = (group: TributeState[]): LocationId | null => {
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

    // 50% unnoticed spot vs 50% mutual spot (jabber jays force mutual spot)
    const forcedMutualSpot = Boolean(preRoll.occurred && preRoll.kind === 'jabber_jays');
    const isSpotted = forcedMutualSpot ? true : rollChance(0.5);
    const canSneak = !isSpotted;

    const spotActorNames = formatTributeNames(livingParty);
    const spotFoundNames = formatTributeNames(foundParty);
    logs.push({
      id: nextId('log'),
      category: 'movement',
      text: canSneak
        ? `${spotActorNames} ${pv(livingParty, 'spots', 'spot')} ${spotFoundNames} without being noticed.`
        : forcedMutualSpot
        ? `Drawn by the commotion of the jabber jays, ${spotActorNames} and ${spotFoundNames} spot each other at the same time!`
        : `${spotActorNames} and ${spotFoundNames} spot each other at the same time!`,
      involvedIds: [...livingParty.map((p) => p.id), ...foundParty.map((f) => f.id)],
    });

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
      // Unspotted: run vs persuade vs sneak attack ("fight" in the decision table).
      // During the final battle / final 2, or when holding a vendetta, run is eliminated.
      const diff = livingParty.length - foundParty.length;
      let sneakDecision = chooseEncounterDecision(
        diff,
        getEffectiveEncounterCourage(leaderA),
        !noRunAllowed && !aHasVendetta,
        canPersuade,
        aGrudgeScale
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

      if (sneakDecision === 'persuade' || sneakDecision === 'run') {
        if (sneakDecision === 'persuade') {
          const persuadeProb = evilFakeFromA
            ? evilFakeFromA.isRomance
              ? 1 - getFinalTwoRomanceBetrayalDetectChance(evilFakeFromA.target, evilFakeFromA.evil)
              : getSpareProbability(
                  getEffectiveMorality(leaderB),
                  leaderA.cha,
                  foundParty.length
                ) * 0.5
            : isFinalTwoGood
            ? getSpareProbability(
                getEffectiveMorality(leaderB),
                leaderA.cha,
                foundParty.length
              )
            : getAlliancePersuasionProbability(
                state,
                livingParty,
                foundParty,
                leaderA
              );
          if (rollChance(persuadeProb)) {
            recordSuccessfulPersuasion(leaderA, `Persuaded ${leaderB.name} into an alliance`);
            if (isFinalTwoGood) {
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
              return { skipRemainingDayHunting: true, ranIntoAnotherParty };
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
              return { skipRemainingDayHunting: true, ranIntoAnotherParty };
            }
            mergePartiesIntoTeam(
              state,
              foundParty,
              livingParty,
              undefined,
              phaseLabel,
              'joined via peaceful alliance'
            );
            const targetObj =
              foundParty.length === 1 ? getPronouns(foundParty[0]).obj : 'them';
            const livingNames = formatTributeNames(livingParty);
            const foundNames = formatTributeNames(foundParty);
            const peacefulAllianceText =
              livingParty.length > 1 && foundParty.length > 1
                ? pickRandom([
                    `${leaderA.name}'s team (${livingNames}) approaches ${leaderB.name}'s team (${foundNames}) peacefully, and the two teams agree to merge into one alliance.`,
                    `${leaderA.name} steps into view with hands raised on behalf of ${livingNames} and persuades ${leaderB.name}'s group (${foundNames}) to merge their teams.`,
                    `After a calm parley, ${leaderA.name}'s team (${livingNames}) and ${leaderB.name}'s team (${foundNames}) decide to combine forces into a single alliance.`,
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
              text: peacefulAllianceText,
              involvedIds: [...livingParty.map((p) => p.id), ...foundParty.map((f) => f.id)],
            });
          } else {
            const grudgeInfo = getKilledAllyGrudgeInfo(state, livingParty, foundParty);
            const grudgeTail =
              grudgeInfo.murderedAllyNames.length > 0
                ? ` because they murdered ${formatNameList(grudgeInfo.murderedAllyNames)}`
                : '';
            const hateConflict = getAllianceHateConflict(state, livingParty, foundParty);
            const hateRefusal = hateConflict.bHatesA ?? hateConflict.aHatesB;
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: isFinalTwoGood
                ? `${leaderA.name} tries to persuade ${leaderB.name} to refuse the final duel, but ${leaderB.name} steels ${getPronouns(leaderB).refl} and attacks!`
                : evilFakeFromA
                ? evilFakeFromA.isRomance
                  ? `${leaderA.name} proposes a nightlock double-suicide pact to ${getPronouns(leaderA).poss} romantic partner ${leaderB.name}, but ${leaderB.name} realizes ${leaderA.name} plans to betray and kill ${getPronouns(leaderB).obj} and opts to fight!`
                  : `${leaderA.name} proposes a nightlock double-suicide pact to ${leaderB.name}, but ${leaderB.name} sees through the deception and attacks!`
                : hateRefusal
                ? hateRefusal.hater.id === leaderB.id
                  ? `${leaderA.name} approaches ${leaderB.name} peacefully with an offer to team up, but ${leaderB.name} refuses to let ${hateRefusal.hated.name} join the team because ${getPronouns(leaderB).subj} ${v(leaderB, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and attacks!`
                  : `${leaderA.name} approaches ${leaderB.name}'s group peacefully with an offer to team up, but ${hateRefusal.hater.name} refuses to let ${hateRefusal.hated.name} join the team because ${getPronouns(hateRefusal.hater).subj} ${v(hateRefusal.hater, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and they attack!`
                : grudgeTail
                ? `${leaderA.name} tries to win ${leaderB.name} over with an offer of alliance, but ${leaderB.name} refuses${grudgeTail} and attacks!`
                : pickRandom([
                    `${leaderA.name} attempts to negotiate an alliance with ${leaderB.name}, but negotiations collapse into combat!`,
                    `${leaderA.name} approaches ${leaderB.name} hoping for a truce, only to be met with cold hostility and raised weapons!`,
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
            resolveTeamVsTeamCombat(state, livingParty, foundParty, logs, phaseLabel);
          }
        } else {
          // Solo desperate tribute at night encountering a team attempts camp theft instead of running!
          if (
            nightFireOptions?.isNight &&
            livingParty.length === 1 &&
            foundParty.length >= 2
          ) {
            const neededSupplies = getDesperateCampTheftNeeds(state, livingParty[0]);
            if (neededSupplies.length > 0) {
              attemptSoloNightCampTheft(
                state,
                livingParty[0],
                foundParty,
                neededSupplies,
                logs,
                phaseLabel
              );
              nightFireOptions?.onEncounterFinished?.(livingParty, foundParty, logs);
              return { skipRemainingDayHunting, ranIntoAnotherParty };
            }
          }

          for (const p of livingParty) recordCombatFlee(p);
          const partyNames = formatTributeNames(livingParty);
          const fleeDest = relocatePartyOffCornucopia(livingParty);
          const destSuffix = fleeDest ? ` into ${LOCATION_LABELS[fleeDest]}` : '';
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
      } else if (preRoll.occurred && preRoll.kind === 'tracker_jackers') {
        // Tracker jacker hive sneak drop!
        trackerJackersUsedInAmbush = true;
        const dropper = [...livingParty].sort((a, b) => b.dex - a.dex)[0];
        let dropperStealthOk = true;
        for (const obs of foundParty) {
          if (!rollChance(getStealthProbability(dropper.dex, obs.int))) {
            dropperStealthOk = false;
            break;
          }
        }

        if (dropperStealthOk) {
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `${dropper.name} creeps into the branches above ${formatTributeNames(foundParty)} and saws down a massive tracker jacker hive right onto ${foundParty.length === 1 ? getPronouns(foundParty[0]).poss : 'their'} camp!`,
            involvedIds: [dropper.id, ...foundParty.map((f) => f.id)],
          });

          // Target survival table for dropped hive
          recordHazardEncounter(dropper);
          const hiveKilled: TributeState[] = [];
          for (const target of foundParty) {
            if (!target.alive) continue;
            recordHazardEncounter(target);
            const surviveChance =
              target.dex <= 0
                ? 0
                : target.dex === 1
                ? 0.25
                : target.dex === 2
                ? 0.5
                : target.dex === 3
                ? 0.75
                : 1.0;
            if (rollChance(surviveChance)) {
              logs.push({
                id: nextId('log'),
                category: 'hazard',
                text: `${target.name} endures vicious tracker jacker stings and scrambles out of the clearing alive.`,
                involvedIds: [target.id],
              });
              addInsanityPoints(
                state,
                target,
                1,
                `${target.name} hallucinates wildly from tracker jacker venom`,
                logs,
                phaseLabel
              );
            } else {
              logs.push({
                id: nextId('log'),
                category: 'hazard',
                text: `${target.name} is overwhelmed by the swarming tracker jackers and dies from the venom.`,
                involvedIds: [target.id],
              });
              killTribute(
                state,
                target,
                `killed by a tracker jacker hive dropped by ${dropper.name}`,
                phaseLabel,
                logs,
                dropper.id
              );
              hiveKilled.push(target);
            }
          }

          // Dropper survival table
          resolveTrackerJackerSelfCheck(state, dropper, logs, phaseLabel);
          const survivingAmbushers = livingParty.filter((p) => p.alive);
          if (hiveKilled.length > 0 && survivingAmbushers.length > 0) {
            lootDefeatedLosers(state, survivingAmbushers, hiveKilled, logs, phaseLabel);
          }
        } else {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `${dropper.name} tries to sneak up to drop a tracker jacker hive, but is spotted by ${formatTributeNames(foundParty)}!`,
            involvedIds: [dropper.id, ...foundParty.map((f) => f.id)],
          });
          resolveTeamVsTeamCombat(state, livingParty, foundParty, logs, phaseLabel);
        }
      } else {
        // Normal sneak attack! (Still uses stealth checks!)
        const targetTrap = getPartyTrap(state, foundParty);
        if (targetTrap) {
          triggerTrapOnParty(
            state,
            livingParty,
            foundParty,
            targetTrap,
            logs,
            phaseLabel
          );
        } else {
          let sneakOk = true;
          for (const atk of livingParty) {
            for (const obs of foundParty) {
              if (!rollChance(getStealthProbability(atk.dex, obs.int))) {
                sneakOk = false;
                break;
              }
            }
            if (!sneakOk) break;
          }

          if (sneakOk) {
            const ambushKills = Math.min(livingParty.length, foundParty.length);
            const shuffledTargets = shuffle(foundParty);
            const killedVictims = shuffledTargets.slice(0, ambushKills);
            const survivors = shuffledTargets.slice(ambushKills);

            for (let i = 0; i < killedVictims.length; i++) {
              const atk = livingParty[i];
              const vic = killedVictims[i];
              const wep = WEAPONS[atk.weaponId] || WEAPONS.fists;
              const blow = generateKillBlowMessage(atk, vic, wep);
              const ambushPrefix = pickRandom([
                'Launching a silent ambush,',
                'Striking from the shadows,',
                'Catching the enemy completely off guard,',
                'Bursting out of hiding without warning,',
              ]);
              logs.push({
                id: nextId('log'),
                category: 'combat',
                text: `${ambushPrefix} ${blow.message}`,
                involvedIds: [atk.id, vic.id],
              });
              killTribute(state, vic, blow.causeOfDeath, phaseLabel, logs, atk.id);
            }

            if (survivors.length > 0) {
              resolveTeamVsTeamCombat(state, livingParty, survivors, logs, phaseLabel);
              const aliveAmbushers = livingParty.filter((p) => p.alive);
              if (aliveAmbushers.length > 0 && !survivors.some((s) => s.alive)) {
                lootDefeatedLosers(state, aliveAmbushers, killedVictims, logs, phaseLabel);
              }
            } else {
              lootDefeatedLosers(state, livingParty, killedVictims, logs, phaseLabel);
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
            resolveTeamVsTeamCombat(state, livingParty, foundParty, logs, phaseLabel);
          }
        }
      }
    } else {
      // Mutual spotted encounter: choose run / fight / persuade
      const decideSpottedAction = (
        selfParty: TributeState[],
        oppParty: TributeState[],
        selfLeader: TributeState
      ): 'run' | 'fight' | 'persuade' => {
        const diff = selfParty.length - oppParty.length;
        const hasVendetta = partyHasVendettaAgainst(selfParty, oppParty);
        const canRun =
          !noRunAllowed &&
          !hasVendetta &&
          !hasZeroEscapeChanceAgainst(selfParty, oppParty, selfLeader);
        const partyCanPersuade =
          canAttemptAllianceOffer(state, selfParty, oppParty) ||
          isFinalTwoGoodPair(state, selfParty, oppParty) ||
          Boolean(getFinalTwoEvilFakeTarget(state, selfParty, oppParty));
        const grudgeScale = getKilledAllyGrudgeInfo(state, selfParty, oppParty).halvedOdds
          ? 0.5
          : 1;
        let decision = chooseEncounterDecision(
          diff,
          getEffectiveEncounterCourage(selfLeader),
          canRun,
          partyCanPersuade,
          grudgeScale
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

      const actionA = decideSpottedAction(livingParty, foundParty, leaderA);
      const actionB = decideSpottedAction(foundParty, livingParty, leaderB);

      if (actionA === 'persuade' || actionB === 'persuade') {
        const persuaderParty = actionA === 'persuade' ? livingParty : foundParty;
        const targetParty = actionA === 'persuade' ? foundParty : livingParty;
        const pLeader = actionA === 'persuade' ? leaderA : leaderB;
        const tLeader = actionA === 'persuade' ? leaderB : leaderA;
        const finalTwoGood = isFinalTwoGoodPair(state, persuaderParty, targetParty);
        const evilFake = getFinalTwoEvilFakeTarget(state, persuaderParty, targetParty);

        const persuadeProb = evilFake
          ? evilFake.isRomance
            ? 1 - getFinalTwoRomanceBetrayalDetectChance(evilFake.target, evilFake.evil)
            : getSpareProbability(
                getEffectiveMorality(tLeader),
                pLeader.cha,
                targetParty.length
              ) * 0.5
          : finalTwoGood
          ? getSpareProbability(
              getEffectiveMorality(tLeader),
              pLeader.cha,
              targetParty.length
            )
          : getAlliancePersuasionProbability(
              state,
              persuaderParty,
              targetParty,
              pLeader
            );
        if (rollChance(persuadeProb)) {
          recordSuccessfulPersuasion(pLeader, `Persuaded ${tLeader.name} into an alliance`);
          if (finalTwoGood) {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${pLeader.name} appeals to ${tLeader.name}, persuading ${getPronouns(tLeader).obj} to lay down weapons and defy the Capitol together.`,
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
            return { skipRemainingDayHunting: true, ranIntoAnotherParty };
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
            return { skipRemainingDayHunting: true, ranIntoAnotherParty };
          }
          mergePartiesIntoTeam(
            state,
            targetParty,
            persuaderParty,
            undefined,
            phaseLabel,
            'joined via truce'
          );
          const pMembers = formatTributeNames(persuaderParty);
          const tMembers = formatTributeNames(targetParty);
          const truceText =
            persuaderParty.length === 1 && targetParty.length === 1
              ? pickRandom([
                  `${pLeader.name} and ${tLeader.name} call a truce, forming a new team together.`,
                  `After a tense standoff, ${pLeader.name} convinces ${tLeader.name} to lower ${getPronouns(tLeader).poss} weapon and team up.`,
                  `${pLeader.name} and ${tLeader.name} decide they are stronger together and forge a sudden alliance.`,
                  `Rather than spilling blood, ${pLeader.name} talks ${tLeader.name} into joining forces.`,
                ])
              : persuaderParty.length > 1 && targetParty.length > 1
              ? pickRandom([
                  `${pLeader.name}'s team (${pMembers}) and ${tLeader.name}'s team (${tMembers}) call a truce, merging into a single alliance.`,
                  `Facing each other across the clearing, ${pLeader.name}'s team (${pMembers}) and ${tLeader.name}'s team (${tMembers}) strike a deal to merge.`,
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
            text: truceText,
            involvedIds: [...livingParty.map((p) => p.id), ...foundParty.map((f) => f.id)],
          });
        } else {
          const grudgeInfo = getKilledAllyGrudgeInfo(state, persuaderParty, targetParty);
          const grudgeTail =
            grudgeInfo.murderedAllyNames.length > 0
              ? ` because they murdered ${formatNameList(grudgeInfo.murderedAllyNames)}`
              : '';
          const hateConflict = getAllianceHateConflict(state, persuaderParty, targetParty);
          const hateRefusal = hateConflict.bHatesA ?? hateConflict.aHatesB;
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: finalTwoGood
              ? `${pLeader.name} tries to persuade ${tLeader.name} to stand down, but ${tLeader.name} refuses to yield and attacks!`
              : evilFake
              ? evilFake.isRomance
                ? `${pLeader.name} proposes a nightlock double-suicide pact to ${getPronouns(pLeader).poss} romantic partner ${tLeader.name}, but ${tLeader.name} realizes ${pLeader.name} plans to betray and kill ${getPronouns(tLeader).obj} and opts to fight!`
                : `${pLeader.name} proposes a nightlock double-suicide pact to ${tLeader.name}, but ${tLeader.name} sees through the deception and attacks!`
              : hateRefusal
              ? hateRefusal.hater.id === tLeader.id
                ? `${pLeader.name} tries to talk ${tLeader.name} into joining teams, but ${tLeader.name} refuses to let ${hateRefusal.hated.name} join because ${getPronouns(tLeader).subj} ${v(tLeader, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and attacks!`
                : `${pLeader.name} tries to talk ${tLeader.name}'s group into joining teams, but ${hateRefusal.hater.name} refuses to let ${hateRefusal.hated.name} join because ${getPronouns(hateRefusal.hater).subj} ${v(hateRefusal.hater, 'hates', 'hate')} ${hateRefusal.hated.name}${hateRefusal.reasonSuffix}, and combat erupts!`
              : grudgeTail
              ? `${pLeader.name} tries to talk ${tLeader.name} into an alliance, but ${tLeader.name} rejects the offer${grudgeTail} and attacks!`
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
          resolveTeamVsTeamCombat(state, livingParty, foundParty, logs, phaseLabel);
        }
      } else if (actionA === 'run' && actionB === 'run') {
        for (const p of [...livingParty, ...foundParty]) recordCombatFlee(p);
        const aNames = formatTributeNames(livingParty);
        const bNames = formatTributeNames(foundParty);
        const destA = relocatePartyOffCornucopia(livingParty);
        const destB = relocatePartyOffCornucopia(foundParty);
        const bothLabel =
          livingParty.length === 1 && foundParty.length === 1 ? 'both' : 'both sides';
        logs.push({
          id: nextId('log'),
          category: 'movement',
          text:
            destA && destB
              ? `Neither wanting a fight, ${aNames} ${pv(livingParty, 'flees', 'flee')} into ${LOCATION_LABELS[destA]} while ${bNames} ${pv(foundParty, 'retreats', 'retreat')} into ${LOCATION_LABELS[destB]}.`
              : pickRandom([
                  `Neither wanting a fight, ${bothLabel} back away without clashing.`,
                  `After a tense pause, ${bothLabel} quietly retreat in opposite directions.`,
                  `${aNames} and ${bNames} give each other a wide berth and slip away.`,
                ]),
          involvedIds: [...livingParty.map((p) => p.id), ...foundParty.map((f) => f.id)],
        });
      } else if (actionA === 'fight' && actionB === 'fight') {
        const aNames = formatTributeNames(livingParty);
        const bNames = formatTributeNames(foundParty);
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: pickRandom([
            `${aNames} ${pv(livingParty, 'clashes', 'clash')} head-on with ${bNames}!`,
            `${aNames} and ${bNames} immediately charge into battle!`,
            `Weapons drawn, ${aNames} ${pv(livingParty, 'collides', 'collide')} violently with ${bNames}!`,
            `The encounter between ${aNames} and ${bNames} explodes into a fierce fight!`,
          ]),
          involvedIds: [...livingParty.map((p) => p.id), ...foundParty.map((f) => f.id)],
        });
        resolveTeamVsTeamCombat(state, livingParty, foundParty, logs, phaseLabel);
      } else {
        // One runs, one chases (with trap lure if runners hold a trap)!
        const runners = actionA === 'run' ? livingParty : foundParty;
        const fighters = actionA === 'fight' ? livingParty : foundParty;
        resolveChaseWithOptionalTrapLure(state, runners, fighters, logs, phaseLabel);
      }
    }

    nightFireOptions?.onEncounterFinished?.(livingParty, foundParty, logs);
  }

  // Now resolve Random Encounter (except Jabber Jays already fired, and Tracker Jackers if used in ambush)
  const postCombatParty = party.filter((p) => p.alive);
  if (state.gameOver || postCombatParty.length === 0 || !preRoll.occurred) {
    return { skipRemainingDayHunting, ranIntoAnotherParty };
  }

  if (preRoll.kind === 'spring_water') {
    for (const p of postCombatParty) {
      p.treatedWater = 2;
      p.untreatedWater = 0;
    }
    const pNames = formatTributeNames(postCombatParty);
    const tumblerRef =
      postCombatParty.length === 1
        ? `${getPronouns(postCombatParty[0]).poss} water tumbler`
        : 'their water tumblers';
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: pickRandom([
        `${pNames} ${pv(postCombatParty, 'discovers', 'discover')} a fresh spring and ${pv(postCombatParty, 'refills', 'refill')} ${tumblerRef} completely.`,
        `${pNames} ${pv(postCombatParty, 'stumbles', 'stumble')} upon a clear natural spring and ${pv(postCombatParty, 'tops', 'top')} off ${tumblerRef} with clean water.`,
        `Following a trickle of cold water, ${pNames} ${pv(postCombatParty, 'finds', 'find')} a pure spring and ${pv(postCombatParty, 'fills', 'fill')} ${tumblerRef} to the brim.`,
      ]),
      involvedIds: postCombatParty.map((p) => p.id),
    });
  } else if (preRoll.kind === 'medicinal_plants') {
    const recognized = postCombatParty.some(
      (p) => p.medicinalHerbs > 0 || rollChance(getPerceptionProbability(p.int))
    );
    const pNames = formatTributeNames(postCombatParty);
    if (recognized) {
      for (const p of postCombatParty) p.medicinalHerbs += 1;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${pNames} ${pv(postCombatParty, 'identifies', 'identify')} healing medicinal herbs and ${pv(postCombatParty, 'packs', 'pack')} them as bandages.`,
          `${pNames} ${pv(postCombatParty, 'recognizes', 'recognize')} a cluster of soothing medicinal leaves and ${pv(postCombatParty, 'gathers', 'gather')} them to treat wounds.`,
          `${pNames} ${pv(postCombatParty, 'harvests', 'harvest')} wild healing herbs from the undergrowth, stashing them for first aid.`,
        ]),
        involvedIds: postCombatParty.map((p) => p.id),
      });
    } else {
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${pNames} ${pv(postCombatParty, 'passes', 'pass')} a patch of medicinal plants without recognizing their use.`,
          `${pNames} ${pv(postCombatParty, 'walks', 'walk')} right past useful healing herbs, mistaking them for ordinary weeds.`,
          `${pNames} ${pv(postCombatParty, 'inspects', 'inspect')} some unusual plants briefly before moving on, unaware of their healing properties.`,
        ]),
        involvedIds: postCombatParty.map((p) => p.id),
      });
    }
  } else if (preRoll.kind === 'edible_berries') {
    const recognized = postCombatParty.some((p) =>
      rollChance(getPerceptionProbability(p.int))
    );
    const collectEdible = (collectors: TributeState[]) => {
      const share = Math.round(15 / collectors.length);
      for (const c of collectors) addFoodToTribute(c, share, true);
      if (collectors.every((c) => getTotalFood(c) >= 15)) {
        skipRemainingDayHunting = true;
      }
    };
    const pNames = formatTributeNames(postCombatParty);

    if (recognized) {
      collectEdible(postCombatParty);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${pNames} ${pv(postCombatParty, 'recognizes', 'recognize')} a bush of safe wild berries and ${pv(postCombatParty, 'harvests', 'harvest')} 15 lbs of food.`,
          `${pNames} ${pv(postCombatParty, 'spots', 'spot')} a thicket heavy with edible berries and ${pv(postCombatParty, 'gathers', 'gather')} 15 lbs of rations.`,
          `Identifying a patch of harmless wild berries, ${pNames} ${pv(postCombatParty, 'strips', 'strip')} the branches clean for 15 lbs of food.`,
        ]),
        involvedIds: postCombatParty.map((p) => p.id),
      });
    } else {
      const desperate = postCombatParty.filter(
        (p) =>
          p.criticalInjuries.some((c) => c.kind === 'starvation') &&
          getTotalFood(p) <= 0
      );
      if (desperate.length > 0) {
        const tester = pickRandom(desperate);
        collectEdible(postCombatParty);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `Starving, ${tester.name} risks eating unidentified berries—they turn out to be safe, and ${postCombatParty.length > 1 ? 'the team harvests' : `${getPronouns(tester).subj} ${v(tester, 'harvests', 'harvest')}`} 15 lbs of food.`,
          involvedIds: postCombatParty.map((p) => p.id),
        });
      } else {
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: pickRandom([
            `${pNames} ${pv(postCombatParty, 'finds', 'find')} unfamiliar wild berries and ${pv(postCombatParty, 'decides', 'decide')} not to risk eating them.`,
            `${pNames} ${pv(postCombatParty, 'eyes', 'eye')} a bush of strange berries warily before leaving them behind.`,
            `Unsure whether the berries are poisonous, ${pNames} ${pv(postCombatParty, 'passes', 'pass')} by the thicket untouched.`,
          ]),
          involvedIds: postCombatParty.map((p) => p.id),
        });
      }
    }
  } else if (preRoll.kind === 'poison_berries') {
    const recognized =
      state.config.nightlockForAll ||
      postCombatParty.some(
        (p) =>
          p.knowsNightlock ||
          p.nightlockBerries > 0 ||
          rollChance(getPerceptionProbability(p.int))
      );
    const pNames = formatTributeNames(postCombatParty);
    if (recognized) {
      for (const p of postCombatParty) p.knowsNightlock = true;
      postCombatParty[0].nightlockBerries += 1;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${pNames} ${pv(postCombatParty, 'spots', 'spot')} deadly nightlock berries and carefully ${pv(postCombatParty, 'pockets', 'pocket')} some without eating them.`,
          `${pNames} ${pv(postCombatParty, 'recognizes', 'recognize')} the dark sheen of nightlock berries and ${pv(postCombatParty, 'tucks', 'tuck')} a handful away for later use.`,
          `Careful not to crush the skins, ${pNames} ${pv(postCombatParty, 'collects', 'collect')} a small pouch of lethal nightlock berries.`,
        ]),
        involvedIds: postCombatParty.map((p) => p.id),
      });
    } else {
      const desperate = postCombatParty.filter(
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
          text: `Desperate from starvation, ${tester.name} eats unrecognized berries—they are lethal nightlock, killing ${tester.name} within seconds.`,
          involvedIds: [tester.id],
        });
        killTribute(
          state,
          tester,
          'died after eating poisonous nightlock berries',
          phaseLabel,
          logs
        );
        const remaining = postCombatParty.filter((p) => p.alive);
        if (remaining.length > 0) {
          for (const r of remaining) r.knowsNightlock = true;
          remaining[0].nightlockBerries += 1;
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `Knowing now that the berries are fatal, ${formatTributeNames(remaining)} ${pv(remaining, 'gathers', 'gather')} a handful before moving on.`,
            involvedIds: remaining.map((r) => r.id),
          });
        }
      } else {
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: pickRandom([
            `${pNames} ${pv(postCombatParty, 'stumbles', 'stumble')} across unfamiliar berries and ${pv(postCombatParty, 'leaves', 'leave')} them untouched.`,
            `${pNames} ${pv(postCombatParty, 'notices', 'notice')} dark, unfamiliar berries on a low branch and wisely ${pv(postCombatParty, 'walks', 'walk')} away.`,
            `Not willing to gamble on mystery berries, ${pNames} ${pv(postCombatParty, 'leaves', 'leave')} the bush alone.`,
          ]),
          involvedIds: postCombatParty.map((p) => p.id),
        });
      }
    }
  } else if (preRoll.kind === 'item_drop') {
    const maxCha = Math.max(...postCombatParty.map((p) => p.cha));
    const topChaCandidates = postCombatParty.filter((p) => p.cha === maxCha);
    const recipient = pickRandom(topChaCandidates);

    const possibleItems: string[] = [];
    if (recipient.bandages + recipient.medicinalHerbs === 0) possibleItems.push('bandages');
    if (state.config.healingCriticalInjuriesEnabled) {
      if (recipient.antipsychotics === 0) possibleItems.push('antipsychotics');
      if (recipient.ointment === 0) possibleItems.push('ointment');
      if (recipient.antibiotics === 0) possibleItems.push('antibiotics');
    }

    const curWepTier = WEAPONS[recipient.weaponId]?.tier ?? 0;
    const betterWeapons = Object.values(WEAPONS).filter(
      (w) =>
        w.id !== 'trident' &&
        w.tier >= 2 &&
        w.tier > curWepTier &&
        canUseWeapon(recipient, w.id)
    );
    if (curWepTier < 4 && betterWeapons.length > 0) possibleItems.push('weapon');

    const curArmTier = ARMORS[recipient.armorId]?.tier ?? 0;
    const betterArmors = Object.values(ARMORS).filter((a) => a.tier > curArmTier);
    if (curArmTier < 4 && betterArmors.length > 0) possibleItems.push('armor');

    const curTrap = getPartyTrap(state, postCombatParty);
    if (!curTrap) {
      if (recipient.int >= 2) possibleItems.push('mines');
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
      tryTreatAllCriticalInjuriesImmediate(state, postCombatParty, logs, phaseLabel);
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
      tryTreatAllCriticalInjuriesImmediate(state, postCombatParty, logs, phaseLabel);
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
      tryTreatAllCriticalInjuriesImmediate(state, postCombatParty, logs, phaseLabel);
    } else if (chosen === 'antibiotics') {
      recipient.antibiotics += 1;
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${recipient.name} finds a sealed antibiotic shot tucked inside a discarded medical pack.`,
          `${recipient.name} scavenges a sterile antibiotic syringe hidden beneath a fallen log.`,
          `${recipient.name} discovers an intact antibiotic shot inside a forgotten Capitol supply case.`,
        ]),
        involvedIds: [recipient.id],
      });
      tryTreatAllCriticalInjuriesImmediate(state, postCombatParty, logs, phaseLabel);
    } else if (chosen === 'weapon') {
      const newWep = pickRandom(betterWeapons);
      const oldWepId = recipient.weaponId;
      const oldWepPoisoned = recipient.weaponPoisoned;
      recipient.weaponId = newWep.id;
      recipient.weaponPoisoned = false;
      updateTributePeaks(state, recipient);
      const wepArt = formatWeaponWithArticle(newWep.id);
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: pickRandom([
          `${recipient.name} uncovers ${wepArt} hidden in the terrain.`,
          `${recipient.name} stumbles across ${wepArt} stashed beneath fallen branches and claims it.`,
          `${recipient.name} finds ${wepArt} left behind in a rocky crevice and equips it immediately.`,
        ]),
        involvedIds: [recipient.id],
      });
      if (oldWepId !== 'fists') {
        let pool = [oldWepId];
        let passedPoisoned = oldWepPoisoned;
        for (const ally of postCombatParty) {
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
    } else if (chosen === 'armor') {
      const newArm = pickRandom(betterArmors);
      const oldArmId = recipient.armorId;
      recipient.armorId = newArm.id;
      updateTributePeaks(state, recipient);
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
      if (oldArmId !== 'none') {
        let pool = [oldArmId];
        for (const ally of postCombatParty) {
          if (ally.id === recipient.id) continue;
          const res = chooseBestArmorFromPool(ally, pool);
          if (res.chosenId !== ally.armorId) {
            ally.armorId = res.chosenId;
            updateTributePeaks(state, ally);
            pool = res.remainingPool;
          }
        }
      }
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
  } else if (preRoll.kind === 'enemy_camp' && preRoll.targetEnemyParty) {
    const victims = preRoll.targetEnemyParty.filter((v) => v.alive);
    if (victims.length > 0) {
      const trap = getPartyTrap(state, victims);
      if (trap) {
        triggerTrapOnParty(state, postCombatParty, victims, trap, logs, phaseLabel);
      } else {
        // Steal all food & water!
        let stolenTreatedFood = 0;
        let stolenUntreatedFood = 0;
        let stolenGroosling = 0;
        let stolenTreatedWater = 0;
        let stolenUntreatedWater = 0;
        let stolenBerries = 0;

        for (const v of victims) {
          stolenTreatedFood += v.treatedFood;
          stolenUntreatedFood += v.untreatedFood;
          stolenGroosling += v.untreatedGrooslingFood;
          stolenTreatedWater += v.treatedWater;
          stolenUntreatedWater += v.untreatedWater;
          stolenBerries += v.nightlockBerries;

          v.treatedFood = 0;
          v.untreatedFood = 0;
          v.untreatedGrooslingFood = 0;
          v.treatedWater = 0;
          v.untreatedWater = 0;
          v.nightlockBerries = 0;
        }

        distributeFoodAndWater(
          postCombatParty,
          stolenTreatedFood,
          stolenUntreatedFood,
          stolenGroosling,
          stolenTreatedWater,
          stolenUntreatedWater
        );

        const rNames = formatTributeNames(postCombatParty);
        const vNames = formatTributeNames(victims);
        const vPoss = victims.length === 1 ? getPronouns(victims[0]).poss : 'their';
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: pickRandom([
            `${rNames} ${pv(postCombatParty, 'raids', 'raid')} ${vNames}'s unguarded camp and ${pv(postCombatParty, 'steals', 'steal')} all of ${vPoss} food and water.`,
            `Finding ${vNames}'s camp deserted, ${rNames} ${pv(postCombatParty, 'ransacks', 'ransack')} it and ${pv(postCombatParty, 'makes', 'make')} off with all of ${vPoss} food and water.`,
            `${rNames} ${pv(postCombatParty, 'creeps', 'creep')} into ${vNames}'s unattended camp and ${pv(postCombatParty, 'cleans', 'clean')} out ${vPoss} entire food and water stash.`,
          ]),
          involvedIds: [...postCombatParty.map((p) => p.id), ...victims.map((v) => v.id)],
        });

        if (stolenBerries > 0) {
          handleLootedNightlockBerries(
            state,
            postCombatParty,
            stolenBerries,
            'camp',
            logs,
            phaseLabel
          );
        }
      }
    }
  } else if (preRoll.kind === 'tracker_jackers' && !trackerJackersUsedInAmbush) {
    const pNames = formatTributeNames(postCombatParty);
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `${pNames} accidentally ${pv(postCombatParty, 'disturbs', 'disturb')} a hanging tracker jacker nest!`,
        `${pNames} ${pv(postCombatParty, 'brushes', 'brush')} against a low branch and ${pv(postCombatParty, 'rouses', 'rouse')} a furious tracker jacker hive!`,
        `A buzzing erupts overhead as ${pNames} ${pv(postCombatParty, 'stumbles', 'stumble')} right beneath a tracker jacker nest!`,
      ]),
      involvedIds: postCombatParty.map((p) => p.id),
    });
    for (const p of [...postCombatParty]) {
      if (p.alive) recordHazardEncounter(p);
      resolveTrackerJackerSelfCheck(state, p, logs, phaseLabel);
    }
  } else if (preRoll.kind === 'enemy_trap' && preRoll.targetEnemyParty) {
    const owners = preRoll.targetEnemyParty.filter((o) => o.alive);
    const trap = getPartyTrap(state, owners);
    if (owners.length > 0 && trap) {
      triggerTrapOnParty(state, postCombatParty, owners, trap, logs, phaseLabel);
    }
  }

  return { skipRemainingDayHunting, ranIntoAnotherParty };
}

function resolveTrackerJackerSelfCheck(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  phaseLabel: string
): void {
  if (!t.alive) return;
  const d = Math.max(-4, Math.min(4, t.dex));
  const deathChance = (4 - d) * 0.05; // 4->0%, 3->5%, ..., -4->40%
  const noStingChance = d <= -2 ? 0 : 0.2 + d * 0.125; // -1->7.5%, 0->20%, 1->32.5%, ..., 4->70%

  const r = Math.random();
  if (r < deathChance) {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `${t.name} cannot escape the tracker jackers in time and dies from massive venom shock.`,
        `Engulfed by golden wasps, ${t.name} collapses under dozens of tracker jacker stings and dies.`,
        `${t.name} trips while fleeing the tracker jacker swarm and succumbs to the lethal venom.`,
      ]),
      involvedIds: [t.id],
    });
    killTribute(state, t, 'stung to death by tracker jackers', phaseLabel, logs);
  } else if (r < deathChance + (1 - deathChance - noStingChance)) {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `${t.name} escapes the tracker jacker swarm, but takes several painful stings.`,
        `${t.name} scrambles away from the buzzing cloud with throbbing tracker jacker welts across ${getPronouns(t).poss} skin.`,
        `Swatting wildly, ${t.name} outruns the tracker jackers, though not before taking a handful of venomous stings.`,
      ]),
      involvedIds: [t.id],
    });
    addInsanityPoints(
      state,
      t,
      1,
      `${t.name} suffers intense hallucinations from tracker jacker stings`,
      logs,
      phaseLabel
    );
  } else {
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: pickRandom([
        `${t.name} sprints away cleanly without taking a single tracker jacker sting.`,
        `${t.name} darts clear of the angry swarm untouched.`,
        `Moving fast, ${t.name} leaves the tracker jackers behind without a scratch.`,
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

