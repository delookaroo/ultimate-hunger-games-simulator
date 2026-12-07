import {
  BodyPart,
  CriticalInjury,
  DeathRecord,
  EngineState,
  IllnessSubtype,
  LocationId,
  LogEntry,
  TeamState,
  TributeState,
} from './types';
import {
  cap,
  formatTributeNames,
  formatWeaponWithArticle,
  getEffectiveMorality,
  getPronouns,
  pickRandom,
  rollChance,
  v,
} from './weaponsAndText';
import {
  computePopularityValue,
  recordFireStarted,
  updateTributePeaks,
} from './trophies';

let uidCounter = 1;
export function nextId(prefix = 'id'): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

export function getTeamMembers(state: EngineState, teamId: string | null): TributeState[] {
  if (!teamId) return [];
  const team = state.teams[teamId];
  if (!team) return [];
  return team.memberIds
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
}

export function electNewTeamLeader(
  state: EngineState,
  team: TeamState,
  excludeIds: string[] = []
): TributeState | null {
  const candidates = team.memberIds
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive && !excludeIds.includes(t.id)));
  if (candidates.length === 0) return null;

  const eligible = candidates.filter((t) => t.cha >= 0);
  if (eligible.length > 0) {
    const raffle: TributeState[] = [];
    for (const c of eligible) {
      const entries = c.cha + 1;
      for (let i = 0; i < entries; i++) raffle.push(c);
    }
    const chosen = pickRandom(raffle);
    team.leaderId = chosen.id;
    updateTributePeaks(state, chosen);
    return chosen;
  }

  // All candidates have -1 or -2 cha: prioritize -1 cha
  const minusOne = candidates.filter((t) => t.cha === -1);
  const pool = minusOne.length > 0 ? minusOne : candidates;
  const chosen = pickRandom(pool);
  team.leaderId = chosen.id;
  updateTributePeaks(state, chosen);
  return chosen;
}

export function recordTeamFormed(
  state: EngineState,
  team: TeamState,
  phaseLabel: string,
  formedNote?: string
): void {
  const leaderName = state.tributes[team.leaderId]?.name ?? 'Unknown';
  const memberNames = team.memberIds.map(
    (id) => state.tributes[id]?.name ?? 'Unknown'
  );
  state.teamHistory.push({
    id: team.id,
    teamNumber: state.teamHistory.length + 1,
    initialLeaderName: leaderName,
    initialMemberIds: [...team.memberIds],
    initialMemberNames: memberNames,
    formedPhaseLabel: phaseLabel,
    formedNote,
    endedPhaseLabel: null,
    endedReason: null,
    isActiveAtEnd: false,
    events: [],
  });
}

export function recordTeamMembershipEvent(
  state: EngineState,
  teamId: string | null | undefined,
  kind: 'joined' | 'left',
  tributes: TributeState[],
  phaseLabel: string,
  reason: string
): void {
  if (!teamId || tributes.length === 0) return;
  const rec = state.teamHistory.find((r) => r.id === teamId);
  if (!rec) return;
  rec.events.push({
    id: nextId('tevt'),
    phaseLabel,
    kind,
    tributeIds: tributes.map((t) => t.id),
    tributeNames: tributes.map((t) => t.name),
    reason,
  });
}

export function recordTeamLeaderChange(
  state: EngineState,
  teamId: string | null | undefined,
  previousLeaderName: string,
  newLeaderName: string,
  phaseLabel: string,
  reason: string
): void {
  if (!teamId || previousLeaderName === newLeaderName) return;
  const rec = state.teamHistory.find((r) => r.id === teamId);
  if (!rec) return;
  rec.events.push({
    id: nextId('tevt'),
    phaseLabel: phaseLabel || 'Unknown',
    kind: 'leadership',
    tributeIds: [],
    tributeNames: [previousLeaderName, newLeaderName],
    reason,
    previousLeaderName,
    newLeaderName,
  });
}

export function endTeamRecord(
  state: EngineState,
  teamId: string | null | undefined,
  phaseLabel: string,
  endedReason: string
): void {
  if (!teamId) return;
  const rec = state.teamHistory.find((r) => r.id === teamId);
  if (!rec || rec.endedPhaseLabel !== null) return;
  rec.endedPhaseLabel = phaseLabel || 'Unknown';
  rec.endedReason = endedReason;
  rec.isActiveAtEnd = false;
}

export function dissolveTeamIfSingle(
  state: EngineState,
  teamId: string | null,
  phaseLabel = '',
  dissolveReason?: string
): void {
  if (!teamId) return;
  const team = state.teams[teamId];
  if (!team) return;
  team.memberIds = team.memberIds.filter((id) => state.tributes[id]?.alive);
  if (team.memberIds.length === 1) {
    const sole = state.tributes[team.memberIds[0]];
    if (sole) {
      sole.teamId = null;
      if (team.trap && !sole.trap) {
        sole.trap = team.trap;
      }
    }
    delete state.teams[teamId];
    endTeamRecord(
      state,
      teamId,
      phaseLabel,
      dissolveReason ?? 'only one surviving member remained'
    );
  } else if (team.memberIds.length === 0) {
    delete state.teams[teamId];
    endTeamRecord(state, teamId, phaseLabel, dissolveReason ?? 'all members perished');
  } else if (!team.memberIds.includes(team.leaderId)) {
    const prevLeaderId = team.leaderId;
    const newLeader = electNewTeamLeader(state, team);
    if (newLeader && newLeader.id !== prevLeaderId) {
      const prevName = state.tributes[prevLeaderId]?.name ?? 'Unknown';
      const reason =
        state.tributes[prevLeaderId]?.alive === false
          ? 'previous leader died'
          : 'previous leader left the team';
      recordTeamLeaderChange(state, teamId, prevName, newLeader.name, phaseLabel, reason);
    }
  }
}

export function recalculateStats(state: EngineState, t: TributeState): void {
  if (!state.config.criticalInjuryStatDecreases) {
    t.str = t.initialStr;
    t.dex = t.initialDex;
    t.int = t.initialInt;
    t.cha = t.initialCha;
    return;
  }

  let strPenalty = 0;
  let dexPenalty = 0;
  let intPenalty = 0;
  let chaPenalty = 0;

  for (const inj of t.criticalInjuries) {
    if (inj.kind === 'illness') {
      dexPenalty += 1;
      chaPenalty += 1;
    } else if (inj.kind === 'infection') {
      strPenalty += 1;
      intPenalty += 1;
    } else if (inj.kind === 'wound') {
      if (inj.bodyPart === 'left arm' || inj.bodyPart === 'right arm') {
        strPenalty += 2;
      } else if (inj.bodyPart === 'left leg' || inj.bodyPart === 'right leg') {
        dexPenalty += 2;
      } else {
        dexPenalty += 1;
        strPenalty += 1;
      }
    } else if (inj.kind === 'starvation') {
      strPenalty += 1;
      chaPenalty += 1;
    } else if (inj.kind === 'dehydration') {
      dexPenalty += 1;
      intPenalty += 1;
    } else if (inj.kind === 'insanity') {
      intPenalty += 1;
      chaPenalty += 1;
    }
  }

  t.str = Math.max(-4, t.initialStr - strPenalty);
  t.dex = Math.max(-4, t.initialDex - dexPenalty);
  t.int = Math.max(-2, t.initialInt - intPenalty);
  t.cha = Math.max(-2, t.initialCha - chaPenalty);
  updateTributePeaks(state, t);
}

export function formatCriticalInjuryLabel(inj: CriticalInjury): string {
  switch (inj.kind) {
    case 'wound': {
      const part = inj.bodyPart === 'stomach' ? 'stomach' : inj.bodyPart;
      if (inj.woundType === 'broken ribs') return 'broken ribs';
      if (inj.woundType === 'broken bone') {
        return part ? `broken ${part}` : 'broken bone';
      }
      if (inj.woundType === 'burn') {
        const burnPart = inj.bodyPart === 'stomach' ? 'torso' : inj.bodyPart;
        return burnPart ? `burn on ${burnPart}` : 'burn';
      }
      const wType = inj.woundType ?? 'wound';
      return part ? `${wType} on ${part}` : wType;
    }
    case 'illness':
      return inj.illnessSubtype ?? 'illness';
    case 'infection':
      return 'infection';
    case 'starvation':
      return 'starvation';
    case 'dehydration':
      return 'dehydration';
    case 'insanity':
      return 'insanity';
  }
}

export function formatCriticalInjuryDetail(
  state: EngineState,
  inj: CriticalInjury
): string {
  const base = formatCriticalInjuryLabel(inj);
  const details: string[] = [];
  if (inj.phaseLabel) {
    details.push(inj.phaseLabel);
  }
  const attackerName =
    inj.causedByName ??
    (inj.causedById ? state.tributes[inj.causedById]?.name : undefined);
  if (inj.kind === 'wound' && attackerName) {
    details.push(`inflicted by ${attackerName}`);
  } else if (inj.kind === 'infection' && attackerName) {
    details.push(`from ${attackerName}'s wound`);
  }
  return details.length > 0 ? `${base} (${details.join(', ')})` : base;
}

export function chooseWoundBodyPart(t: TributeState): BodyPart {
  const existingWounds = t.criticalInjuries.filter((c) => c.kind === 'wound');
  const roll = Math.random();
  if (roll < 1 / 3) {
    const hasLeft = existingWounds.some((w) => w.bodyPart === 'left arm');
    const hasRight = existingWounds.some((w) => w.bodyPart === 'right arm');
    if (hasLeft && !hasRight) return 'right arm';
    if (hasRight && !hasLeft) return 'left arm';
    return Math.random() < 0.5 ? 'left arm' : 'right arm';
  }
  if (roll < 2 / 3) {
    const hasLeft = existingWounds.some((w) => w.bodyPart === 'left leg');
    const hasRight = existingWounds.some((w) => w.bodyPart === 'right leg');
    if (hasLeft && !hasRight) return 'right leg';
    if (hasRight && !hasLeft) return 'left leg';
    return Math.random() < 0.5 ? 'left leg' : 'right leg';
  }
  return 'stomach';
}

export function getIllnessDuration(initialStr: number): number {
  return 4 - initialStr * 0.5;
}

export function getWoundDuration(initialStr: number): number {
  return 12 - initialStr * 1.5;
}

export function getInfectionDurationAfterHeal(initialStr: number): number {
  return 4 - initialStr * 0.5;
}

export function getTotalFood(t: TributeState): number {
  return t.treatedFood + t.untreatedFood;
}

export function getTotalWater(t: TributeState): number {
  return t.treatedWater + t.untreatedWater;
}

export function addFoodToTribute(
  t: TributeState,
  amount: number,
  treated: boolean,
  isGroosling = false
): number {
  const room = Math.max(0, 15 - getTotalFood(t));
  const added = Math.min(room, amount);
  if (added <= 0) return 0;
  if (treated) {
    t.treatedFood += added;
  } else {
    t.untreatedFood += added;
    if (isGroosling) {
      t.untreatedGrooslingFood += added;
    }
  }
  return added;
}

export function addWaterToTribute(
  t: TributeState,
  amount: number,
  treated: boolean
): number {
  const room = Math.max(0, 2 - getTotalWater(t));
  const added = Math.min(room, amount);
  if (added <= 0) return 0;
  if (treated) {
    t.treatedWater += added;
  } else {
    t.untreatedWater += added;
  }
  return added;
}

export function killTribute(
  state: EngineState,
  victim: TributeState,
  causeOfDeath: string,
  phaseLabel: string,
  logs: LogEntry[],
  killerId?: string,
  skipKillerInsanity = false,
  teamDeathReason = 'died'
): void {
  if (!victim.alive) return;

  const formattedCause = cap(causeOfDeath);
  victim.alive = false;
  const order = state.deathLog.length + 1;
  victim.deathOrder = order;
  victim.causeOfDeath = formattedCause;
  victim.deathPhaseLabel = phaseLabel;
  victim.killedById = killerId ?? null;

  const killerName = killerId ? (state.tributes[killerId]?.name ?? null) : null;
  const record: DeathRecord = {
    tributeId: victim.id,
    name: victim.name,
    district: victim.district,
    causeOfDeath: formattedCause,
    phaseLabel,
    order,
    location: victim.location,
    criticalInjuries: victim.criticalInjuries.map((inj) =>
      formatCriticalInjuryDetail(state, inj)
    ),
    killerId: killerId ?? null,
    killerName,
  };
  state.deathLog.push(record);
  state.deathsThisCycle.push(record);

  const victimTeamId = victim.teamId;
  const victimAllies = getTeamMembers(state, victimTeamId).filter((a) => a.id !== victim.id);
  const victimLover = victim.loverId ? state.tributes[victim.loverId] : undefined;

  // Handle team removal & leadership succession
  if (victimTeamId && state.teams[victimTeamId]) {
    const team = state.teams[victimTeamId];
    team.memberIds = team.memberIds.filter((id) => id !== victim.id);
    recordTeamMembershipEvent(
      state,
      victimTeamId,
      'left',
      [victim],
      phaseLabel,
      teamDeathReason
    );
    if (team.leaderId === victim.id && team.memberIds.length > 1) {
      const newLeader = electNewTeamLeader(state, team);
      if (newLeader) {
        recordTeamLeaderChange(
          state,
          victimTeamId,
          victim.name,
          newLeader.name,
          phaseLabel,
          teamDeathReason === 'betrayed'
            ? 'previous leader was betrayed'
            : 'previous leader died'
        );
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${newLeader.name} takes over as the leader of ${victim.name}'s former team.`,
          involvedIds: [newLeader.id],
        });
      }
    }
    dissolveTeamIfSingle(
      state,
      victimTeamId,
      phaseLabel,
      teamDeathReason === 'betrayed'
        ? 'only one surviving member remained after betrayal'
        : undefined
    );
  }
  victim.teamId = null;

  // Close any active romance record involving victim
  for (const r of state.romanceHistory) {
    if (r.isCurrent && (r.tributeAId === victim.id || r.tributeBId === victim.id)) {
      r.isCurrent = false;
      r.endedReason = 'death';
      r.endedPhaseLabel = phaseLabel;
    }
  }

  // Handle lover grief
  if (victimLover && victimLover.alive) {
    victimLover.loverId = null;
    victimLover.wasEverInRomance = true;
    if (killerId) {
      const killer = state.tributes[killerId];
      if (killer && !killer.killedLoverOfIds.includes(victimLover.id)) {
        killer.killedLoverOfIds.push(victimLover.id);
      }
    }
    addInsanityPoints(
      state,
      victimLover,
      2,
      `${victimLover.name} is devastated by the death of ${victim.name}`,
      logs,
      phaseLabel
    );
  }
  victim.loverId = null;

  // Allies of victim sanity check
  for (const ally of victimAllies) {
    if (!ally.alive || (victimLover && ally.id === victimLover.id)) continue;
    const eff = getEffectiveMorality(ally);
    const chance = eff === 'good' ? 0.75 : eff === 'neutral' ? 0.5 : 0.25;
    if (rollChance(chance)) {
      addInsanityPoints(
        state,
        ally,
        1,
        `${ally.name} is shaken by the loss of ally ${victim.name}`,
        logs,
        phaseLabel
      );
    }
  }

  // Killer credit & sanity
  if (killerId) {
    const killer = state.tributes[killerId];
    if (killer) {
      killer.kills += 1;
      killer.killedNames.push(victim.name);
      updateTributePeaks(state, killer);
      if (!skipKillerInsanity && killer.alive) {
        const eff = getEffectiveMorality(killer);
        const chance = eff === 'good' ? 0.75 : eff === 'neutral' ? 0.5 : 0.25;
        if (rollChance(chance)) {
          addInsanityPoints(
            state,
            killer,
            1,
            `${killer.name} struggles with the psychological weight of killing ${victim.name}`,
            logs,
            phaseLabel
          );
        }

        const killerAllies = getTeamMembers(state, killer.teamId).filter(
          (a) => a.id !== killer.id && a.alive
        );
        for (const kAlly of killerAllies) {
          const aEff = getEffectiveMorality(kAlly);
          const aChance = aEff === 'good' ? 0.375 : aEff === 'neutral' ? 0.25 : 0.125;
          if (rollChance(aChance)) {
            addInsanityPoints(
              state,
              kAlly,
              1,
              `${kAlly.name} is disturbed after watching ${killer.name} kill ${victim.name}`,
              logs,
              phaseLabel
            );
          }
        }
      }
    }
  }
}

export function addInsanityPoints(
  state: EngineState,
  t: TributeState,
  delta: number,
  reasonText: string,
  logs: LogEntry[],
  phaseLabel: string
): void {
  if (!t.alive || delta <= 0) return;
  t.insanityPoints += delta;

  const existingInsanityCount = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;
  const targetInsanityCount = Math.floor(t.insanityPoints / t.insanityThreshold);

  if (targetInsanityCount <= existingInsanityCount) return;

  const gainedLevels = targetInsanityCount - existingInsanityCount;
  const injLimit = state.config.criticalInjuryLimit;
  for (let i = 0; i < gainedLevels; i++) {
    if (!t.alive) break;
    if (state.config.healingCriticalInjuriesEnabled && t.antipsychotics > 0) {
      t.antipsychotics -= 1;
      t.insanityPoints = Math.max(0, t.insanityPoints - t.insanityThreshold);
      const vp = getPronouns(t);
      logs.push({
        id: nextId('log'),
        category: 'medical',
        text: `${reasonText}, pushing ${t.name} to the brink—${vp.subj} immediately ${v(t, 'takes', 'take')} antipsychotic pills to stabilize ${vp.poss} sanity.`,
        involvedIds: [t.id],
      });
    } else {
      const currentTotal = t.criticalInjuries.length;
      if (injLimit !== null && currentTotal + 1 >= injLimit) {
        const fatalInsanity: CriticalInjury = {
          id: nextId('inj'),
          kind: 'insanity',
          phaseLabel,
        };
        t.stats.receivedInsanityCount += 1;
        t.stats.receivedCriticalInjuries.push(
          formatCriticalInjuryDetail(state, fatalInsanity)
        );
        const deathReason = resolveThirdInjuryDeath(state, t, fatalInsanity);
        t.criticalInjuries.push(fatalInsanity);
        logs.push({
          id: nextId('log'),
          category: 'medical',
          text: `${reasonText}, overwhelming ${t.name}'s mind and body; ${t.name} ${deathReason.sentenceSuffix}.`,
          involvedIds: [t.id],
        });
        killTribute(
          state,
          t,
          deathReason.causeOfDeath,
          phaseLabel,
          logs,
          deathReason.killerId,
          true
        );
      } else {
        const newInsanity: CriticalInjury = {
          id: nextId('inj'),
          kind: 'insanity',
          phaseLabel,
        };
        t.stats.receivedInsanityCount += 1;
        t.stats.receivedCriticalInjuries.push(
          formatCriticalInjuryDetail(state, newInsanity)
        );
        t.criticalInjuries.push(newInsanity);
        recalculateStats(state, t);
        const level = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;
        logs.push({
          id: nextId('log'),
          category: 'medical',
          text: `${reasonText}. ${t.name} suffers a critical psychological break (Insanity Level ${level}).`,
          involvedIds: [t.id],
        });
      }
    }
  }
}

function findMostRecentInjury(
  list: CriticalInjury[],
  predicate: (c: CriticalInjury) => boolean
): CriticalInjury | undefined {
  for (let i = list.length - 1; i >= 0; i--) {
    if (predicate(list[i])) return list[i];
  }
  return undefined;
}

function resolveAttackerName(
  state: EngineState,
  inj: CriticalInjury | undefined
): string | undefined {
  if (!inj) return undefined;
  return inj.causedByName ?? (inj.causedById ? state.tributes[inj.causedById]?.name : undefined);
}

function resolveThirdInjuryDeath(
  state: EngineState,
  t: TributeState,
  incoming: CriticalInjury
): {
  causeOfDeath: string;
  sentenceSuffix: string;
  killerId?: string;
  skipKillerInsanity: boolean;
} {
  // 1. Incoming wound kills the tribute -> credit the giver of that wound
  if (incoming.kind === 'wound') {
    if (incoming.causedById) {
      const attackerName = resolveAttackerName(state, incoming);
      const causeOfDeath = incoming.isBlunt
        ? attackerName
          ? `died of internal bleeding after a strike from ${attackerName}`
          : 'died of internal bleeding'
        : attackerName
        ? `bled out from wounds inflicted by ${attackerName}`
        : 'bled out from wounds';
      return {
        causeOfDeath,
        sentenceSuffix: incoming.isBlunt
          ? 'collapses from fatal internal bleeding'
          : 'bleeds out fatally',
        killerId: incoming.causedById,
        skipKillerInsanity: false,
      };
    }

    // Environmental wound with no tribute giver: fall back to most recent tribute wound if any
    const priorWound = findMostRecentInjury(
      t.criticalInjuries,
      (c) => c.kind === 'wound' && Boolean(c.causedById)
    );
    if (priorWound?.causedById) {
      const attackerName = resolveAttackerName(state, priorWound);
      const causeOfDeath = incoming.isBlunt
        ? attackerName
          ? `died of internal bleeding from wounds inflicted by ${attackerName}`
          : 'died of internal bleeding'
        : attackerName
        ? `bled out from wounds inflicted by ${attackerName}`
        : 'bled out from wounds';
      return {
        causeOfDeath,
        sentenceSuffix: incoming.isBlunt
          ? 'collapses from fatal internal bleeding'
          : 'bleeds out fatally',
        killerId: priorWound.causedById,
        skipKillerInsanity: true,
      };
    }

    return {
      causeOfDeath: incoming.isBlunt ? 'died of internal bleeding' : 'bled out from wounds',
      sentenceSuffix: incoming.isBlunt
        ? 'collapses from fatal internal bleeding'
        : 'bleeds out fatally',
      skipKillerInsanity: true,
    };
  }

  // 2. Incoming infection kills the tribute -> credit the giver of the wound that got infected
  if (incoming.kind === 'infection') {
    const attackerName = resolveAttackerName(state, incoming);
    return {
      causeOfDeath: attackerName
        ? `died from an infected wound inflicted by ${attackerName}`
        : 'died from an infected wound',
      sentenceSuffix: 'succumbs to a severe wound infection',
      killerId: incoming.causedById,
      skipKillerInsanity: true,
    };
  }

  // 3. Has an existing infection at fatal critical injury -> credit the giver of that infected wound
  const infection =
    findMostRecentInjury(
      t.criticalInjuries,
      (c) => c.kind === 'infection' && Boolean(c.causedById)
    ) ?? findMostRecentInjury(t.criticalInjuries, (c) => c.kind === 'infection');
  if (infection) {
    const attackerName = resolveAttackerName(state, infection);
    return {
      causeOfDeath: attackerName
        ? `died from an infected wound inflicted by ${attackerName}`
        : 'died from an infected wound',
      sentenceSuffix: 'succumbs to a severe wound infection',
      killerId: infection.causedById,
      skipKillerInsanity: true,
    };
  }

  // 4. Dies from another critical injury while holding one or more wounds -> credit the giver of the most recent wound
  const mostRecentWound =
    findMostRecentInjury(
      t.criticalInjuries,
      (c) => c.kind === 'wound' && Boolean(c.causedById)
    ) ?? findMostRecentInjury(t.criticalInjuries, (c) => c.kind === 'wound');
  if (mostRecentWound) {
    const attackerName = resolveAttackerName(state, mostRecentWound);
    const causeOfDeath = mostRecentWound.isBlunt
      ? attackerName
        ? `died of internal bleeding from lingering wounds inflicted by ${attackerName}`
        : 'died of internal bleeding'
      : attackerName
      ? `bled out from lingering wounds inflicted by ${attackerName}`
      : 'bled out from untreated wounds';
    return {
      causeOfDeath,
      sentenceSuffix: mostRecentWound.isBlunt
        ? 'succumbs to internal bleeding'
        : 'bleeds out from lingering wounds',
      killerId: mostRecentWound.causedById,
      skipKillerInsanity: true,
    };
  }

  const all = [...t.criticalInjuries, incoming];

  // 5. Has an illness
  const illness = all.find((c) => c.kind === 'illness');
  if (illness) {
    return {
      causeOfDeath: `died from ${illness.illnessSubtype ?? 'illness'}`,
      sentenceSuffix: `succumbs to ${illness.illnessSubtype ?? 'illness'}`,
      skipKillerInsanity: true,
    };
  }

  // 6. Only insanity, hunger (starvation), and/or thirst (dehydration):
  // - All insanity (e.g., 3 insanity injuries) -> suicide
  // - Majority insanity with hunger/thirst (e.g., 2 insanity + 1 hunger or thirst) -> 50% stroke, 50% suicide
  // - Otherwise (e.g., 1 insanity + hunger + thirst) -> stroke
  const insanityCount = all.filter((c) => c.kind === 'insanity').length;
  const deprivationCount = all.filter(
    (c) => c.kind === 'starvation' || c.kind === 'dehydration'
  ).length;

  if (insanityCount > 0 && deprivationCount === 0) {
    return {
      causeOfDeath: 'committed suicide after succumbing to insanity',
      sentenceSuffix: 'succumbs to total madness and commits suicide',
      skipKillerInsanity: true,
    };
  }

  if (insanityCount > deprivationCount && deprivationCount > 0 && rollChance(0.5)) {
    return {
      causeOfDeath: 'committed suicide after succumbing to insanity',
      sentenceSuffix: 'succumbs to madness and commits suicide',
      skipKillerInsanity: true,
    };
  }

  return {
    causeOfDeath: 'died of a fatal stroke brought on by extreme stress and deprivation',
    sentenceSuffix: 'suffers a fatal stroke',
    skipKillerInsanity: true,
  };
}

export function tryBandageWound(
  state: EngineState,
  t: TributeState,
  wound: CriticalInjury,
  logs: LogEntry[]
): boolean {
  if (wound.isBandaged) return true;
  const partName = wound.bodyPart === 'stomach' ? 'torso' : wound.bodyPart;
  if (t.bandages > 0) {
    t.bandages -= 1;
    wound.isBandaged = true;
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: `${t.name} wraps ${getPronouns(t).poss} ${partName} wound with bandages.`,
      involvedIds: [t.id],
    });
    return true;
  }
  if (t.medicinalHerbs > 0) {
    t.medicinalHerbs -= 1;
    wound.isBandaged = true;
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: `${t.name} applies medicinal herbs to dress ${getPronouns(t).poss} ${partName} wound.`,
      involvedIds: [t.id],
    });
    return true;
  }
  const bandageTeammates = getTeamMembers(state, t.teamId).filter(
    (m) => m.id !== t.id && m.bandages > 0
  );
  if (bandageTeammates.length > 0) {
    const helper = bandageTeammates[0];
    helper.bandages -= 1;
    wound.isBandaged = true;
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: `${helper.name} uses bandages to dress ${t.name}'s ${partName} wound.`,
      involvedIds: [helper.id, t.id],
    });
    return true;
  }
  const herbTeammates = getTeamMembers(state, t.teamId).filter(
    (m) => m.id !== t.id && m.medicinalHerbs > 0
  );
  if (herbTeammates.length > 0) {
    const helper = herbTeammates[0];
    helper.medicinalHerbs -= 1;
    wound.isBandaged = true;
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: `${helper.name} applies medicinal herbs to dress ${t.name}'s ${partName} wound.`,
      involvedIds: [helper.id, t.id],
    });
    return true;
  }
  return false;
}

export function applyCriticalInjury(
  state: EngineState,
  victim: TributeState,
  injury: CriticalInjury,
  logs: LogEntry[],
  phaseLabel: string,
  customInsanityReason?: string,
  skipImmediateBandage = false
): boolean {
  if (!victim.alive) return false;

  if (!injury.phaseLabel) {
    injury.phaseLabel = phaseLabel;
  }
  if (injury.causedById && !injury.causedByName) {
    injury.causedByName = state.tributes[injury.causedById]?.name;
  }

  const injuryDetail = formatCriticalInjuryDetail(state, injury);
  victim.stats.receivedCriticalInjuries.push(injuryDetail);
  if (injury.kind === 'wound') {
    const inflictedBy =
      injury.causedByName ??
      (injury.causedById ? state.tributes[injury.causedById]?.name : undefined) ??
      'Arena hazard';
    victim.stats.receivedWounds.push({
      label: formatCriticalInjuryLabel(injury),
      inflictedBy,
    });
  } else if (injury.kind === 'illness' || injury.kind === 'infection') {
    victim.stats.receivedIllnessesAndInfections.push(injuryDetail);
  }

  const injLimit = state.config.criticalInjuryLimit;
  if (injLimit !== null && victim.criticalInjuries.length + 1 >= injLimit) {
    const resolved = resolveThirdInjuryDeath(state, victim, injury);
    victim.criticalInjuries.push(injury);

    const limitLabel =
      injLimit === 1
        ? 'a fatal critical injury'
        : injLimit === 3
        ? 'a third critical injury'
        : `critical injury #${injLimit}`;

    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: `Overwhelmed by ${limitLabel}, ${victim.name} ${resolved.sentenceSuffix}.`,
      involvedIds: [victim.id],
    });
    killTribute(
      state,
      victim,
      resolved.causeOfDeath,
      phaseLabel,
      logs,
      resolved.killerId,
      resolved.skipKillerInsanity
    );
    return false;
  }

  victim.criticalInjuries.push(injury);
  recalculateStats(state, victim);

  if (injury.kind === 'wound' && !skipImmediateBandage) {
    tryBandageWound(state, victim, injury, logs);
  }

  // 50% chance of +1 insanity for illness, infection, wound, starvation, dehydration
  if (
    injury.kind === 'illness' ||
    injury.kind === 'infection' ||
    injury.kind === 'wound' ||
    injury.kind === 'starvation' ||
    injury.kind === 'dehydration'
  ) {
    if (rollChance(0.5)) {
      const defaultReason =
        injury.kind === 'illness'
          ? `${victim.name} grows delirious from ${injury.illnessSubtype ?? 'illness'}`
          : injury.kind === 'infection'
          ? `${victim.name} panics as ${getPronouns(victim).poss} wound turns septic`
          : injury.kind === 'wound'
          ? `The agony of ${victim.name}'s ${injury.woundType ?? 'injury'} rattles ${getPronouns(victim).poss} mind`
          : injury.kind === 'starvation'
          ? `Severe starvation begins to fracture ${victim.name}'s composure`
          : `Severe dehydration clouds ${victim.name}'s mind`;
      addInsanityPoints(
        state,
        victim,
        1,
        customInsanityReason ?? defaultReason,
        logs,
        phaseLabel
      );
    }
  }

  return victim.alive;
}

export function processHealingHalfDay(
  state: EngineState,
  logs: LogEntry[],
  phaseLabel: string,
  locationFilter?: LocationId
): void {
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive && (!locationFilter || t.location === locationFilter));

  for (const t of living) {
    if (!t.alive) continue;

    // First try bandaging any unbandaged wounds if bandages are available
    for (const inj of t.criticalInjuries) {
      if (inj.kind === 'wound' && !inj.isBandaged) {
        tryBandageWound(state, t, inj, logs);
      }
    }

    const healedIds: string[] = [];
    const newInfections: CriticalInjury[] = [];
    const healingEnabled = state.config.healingCriticalInjuriesEnabled;

    for (const inj of t.criticalInjuries) {
      if (inj.kind === 'wound') {
        if (healingEnabled) {
          const healStep = inj.isBandaged ? 1.0 : 0.5;
          const remaining = (inj.daysRemaining ?? getWoundDuration(t.initialStr)) - healStep;
          if (remaining <= 0) {
            // Wound heals on this half-day -> NO infection roll on the half-day it finishes healing
            healedIds.push(inj.id);
            const woundDesc = inj.woundType ?? 'wound';
            const partDesc = inj.bodyPart === 'stomach' ? 'torso' : inj.bodyPart;
            logs.push({
              id: nextId('log'),
              category: 'medical',
              text: pickRandom([
                `${t.name}'s ${woundDesc} on ${getPronouns(t).poss} ${partDesc} has fully healed.`,
                `The ${woundDesc} on ${t.name}'s ${partDesc} finally closes up and heals cleanly.`,
                `${t.name} regains full strength as the ${woundDesc} on ${getPronouns(t).poss} ${partDesc} finishes healing.`,
              ]),
              involvedIds: [t.id],
            });
          } else {
            inj.daysRemaining = remaining;
            if (!inj.isBandaged) {
              const halfDays = inj.halfDaysUnbandaged ?? 0;
              const infectionChance = halfDays * 0.01;
              const alreadyInfected = t.criticalInjuries.some(
                (c) => c.kind === 'infection' && c.sourceWoundId === inj.id
              );
              if (!alreadyInfected && infectionChance > 0 && rollChance(infectionChance)) {
                newInfections.push({
                  id: nextId('inj'),
                  kind: 'infection',
                  sourceWoundId: inj.id,
                  causedById: inj.causedById,
                  causedByName:
                    inj.causedByName ??
                    (inj.causedById ? state.tributes[inj.causedById]?.name : undefined),
                  phaseLabel,
                  daysRemaining: getInfectionDurationAfterHeal(t.initialStr),
                });
              }
              inj.halfDaysUnbandaged = halfDays + 1;
            }
          }
        } else if (!inj.isBandaged) {
          // Healing disabled: wounds never heal, but unbandaged wounds still risk infection
          const halfDays = inj.halfDaysUnbandaged ?? 0;
          const infectionChance = halfDays * 0.01;
          const alreadyInfected = t.criticalInjuries.some(
            (c) => c.kind === 'infection' && c.sourceWoundId === inj.id
          );
          if (!alreadyInfected && infectionChance > 0 && rollChance(infectionChance)) {
            newInfections.push({
              id: nextId('inj'),
              kind: 'infection',
              sourceWoundId: inj.id,
              causedById: inj.causedById,
              causedByName:
                inj.causedByName ??
                (inj.causedById ? state.tributes[inj.causedById]?.name : undefined),
              phaseLabel,
              daysRemaining: getInfectionDurationAfterHeal(t.initialStr),
            });
          }
          inj.halfDaysUnbandaged = halfDays + 1;
        }
      } else if (healingEnabled && inj.kind === 'illness') {
        const remaining = (inj.daysRemaining ?? getIllnessDuration(t.initialStr)) - 0.5;
        if (remaining <= 0) {
          healedIds.push(inj.id);
          const illName = inj.illnessSubtype ?? 'illness';
          logs.push({
            id: nextId('log'),
            category: 'medical',
            text: pickRandom([
              `${t.name} recovers from ${illName}.`,
              `${t.name}'s fever breaks, and ${getPronouns(t).subj} finally ${v(t, 'shakes', 'shake')} off the ${illName}.`,
              `After enduring the worst of it, ${t.name} bounces back from ${illName}.`,
            ]),
            involvedIds: [t.id],
          });
        } else {
          inj.daysRemaining = remaining;
        }
      } else if (healingEnabled && inj.kind === 'infection') {
        // Infection only counts down AFTER the source wound has healed
        const sourceStillOpen =
          inj.sourceWoundId &&
          t.criticalInjuries.some((c) => c.id === inj.sourceWoundId && !healedIds.includes(c.id));
        if (!sourceStillOpen) {
          const remaining =
            (inj.daysRemaining ?? getInfectionDurationAfterHeal(t.initialStr)) - 0.5;
          if (remaining <= 0) {
            healedIds.push(inj.id);
            logs.push({
              id: nextId('log'),
              category: 'medical',
              text: pickRandom([
                `${t.name}'s wound infection finally clears up.`,
                `${t.name}'s body fights off the infection at last.`,
                `The swelling subsides as ${t.name}'s infection completely clears.`,
              ]),
              involvedIds: [t.id],
            });
          } else {
            inj.daysRemaining = remaining;
          }
        }
      }
    }

    if (healedIds.length > 0) {
      t.criticalInjuries = t.criticalInjuries.filter((c) => !healedIds.includes(c.id));
      recalculateStats(state, t);
    }

    for (const inf of newInfections) {
      if (!t.alive) break;
      logs.push({
        id: nextId('log'),
        category: 'medical',
        text: pickRandom([
          `${t.name}'s unbandaged wound becomes dangerously infected.`,
          `Left exposed to dirt and sweat, ${t.name}'s open wound turns feverish and infected.`,
          `Red streaks spread around ${t.name}'s untreated wound as a dangerous infection sets in.`,
        ]),
        involvedIds: [t.id],
      });
      applyCriticalInjury(state, t, inf, logs, phaseLabel);
    }
  }
}

export function treatFoodAndWaterForGroup(
  members: TributeState[],
  logs: LogEntry[]
): boolean {
  const living = members.filter((m) => m.alive);
  if (living.length === 0) return false;

  const needsTreatment = living.some((m) => m.untreatedFood > 0 || m.untreatedWater > 0);
  if (!needsTreatment) return false;

  const bestInt = Math.max(...living.map((m) => m.int));
  const fireChance = bestInt <= -1 ? 0 : Math.min(1, 0.2 + bestInt * 0.2);

  if (rollChance(fireChance)) {
    const bestIntMembers = living.filter((m) => m.int === bestInt);
    recordFireStarted(pickRandom(bestIntMembers));
    for (const m of living) {
      m.treatedFood += m.untreatedFood;
      m.untreatedFood = 0;
      m.untreatedGrooslingFood = 0;
      m.treatedWater += m.untreatedWater;
      m.untreatedWater = 0;
    }
    const actorText =
      living.length === 1
        ? (() => {
            const p = getPronouns(living[0]);
            return pickRandom([
              `${living[0].name} builds a fire and purifies ${p.poss} food and water.`,
              `${living[0].name} sparks a small campfire, cooking ${p.poss} rations and boiling water clean.`,
              `Coaxing flames from dry kindling, ${living[0].name} safely treats ${p.poss} food and water.`,
              `${living[0].name} gets a fire burning and spends time cooking meat and sterilizing water.`,
            ]);
          })()
        : (() => {
            const names = formatTributeNames(living);
            return pickRandom([
              `${names} build a campfire and treat their food and water.`,
              `${names} get a fire crackling, cooking their catch and boiling water safe to drink.`,
              `Huddled around a fresh blaze, ${names} purify their food and water supplies.`,
              `${names} strike up a campfire and carefully prepare their rations for the night.`,
            ]);
          })();
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: actorText,
      involvedIds: living.map((m) => m.id),
      isRoutineSustenance: true,
    });
    return true;
  } else {
    const actorText =
      living.length === 1
        ? (() => {
            const p = getPronouns(living[0]);
            return pickRandom([
              `${living[0].name} tries to start a fire to purify supplies, but fails.`,
              `${living[0].name} struggles with damp kindling and cannot get a fire lit.`,
              `No matter how hard ${living[0].name} tries, ${p.subj} cannot spark a fire to treat ${p.poss} supplies.`,
              `${living[0].name} gives up on starting a campfire after the sparks refuse to catch.`,
            ]);
          })()
        : (() => {
            const names = formatTributeNames(living);
            return pickRandom([
              `${names} fail to get a fire going to treat their supplies.`,
              `${names} try in vain to spark a campfire, leaving their food and water untreated.`,
              `Damp wood foils ${names}, and they are forced to go without a fire tonight.`,
              `${names} cannot coax a flame from their tinder and abandon the effort to light a fire.`,
            ]);
          })();
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: actorText,
      involvedIds: living.map((m) => m.id),
      isRoutineSustenance: true,
    });
    return false;
  }
}

export function eatAndDrinkForTribute(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  phaseLabel: string
): void {
  if (!t.alive) return;
  const tp = getPronouns(t);

  // Eat up to 3 lbs: treated first, then untreated regular meat, then untreated groosling
  let foodNeeded = 3;
  const ateTreated = Math.min(foodNeeded, t.treatedFood);
  t.treatedFood -= ateTreated;
  foodNeeded -= ateTreated;

  let ateRawRegular = 0;
  let ateRawGroosling = 0;
  if (foodNeeded > 0 && t.untreatedFood > 0) {
    const rawRegularAvail = Math.max(0, t.untreatedFood - t.untreatedGrooslingFood);
    ateRawRegular = Math.min(foodNeeded, rawRegularAvail);
    t.untreatedFood -= ateRawRegular;
    foodNeeded -= ateRawRegular;

    if (foodNeeded > 0 && t.untreatedGrooslingFood > 0) {
      ateRawGroosling = Math.min(foodNeeded, t.untreatedGrooslingFood);
      t.untreatedGrooslingFood -= ateRawGroosling;
      t.untreatedFood -= ateRawGroosling;
      foodNeeded -= ateRawGroosling;
    }
  }

  const totalEaten = 3 - foodNeeded;
  t.stats.foodConsumedLbs += totalEaten;
  if (totalEaten >= 3) {
    t.hunger = Math.max(0, t.hunger - 1);
  } else if (totalEaten === 2) {
    t.hunger += 1;
  } else if (totalEaten === 1) {
    t.hunger += 2;
  } else {
    t.hunger += 3;
  }
  if (t.hunger > t.stats.maxHunger) {
    t.stats.maxHunger = t.hunger;
  }

  // Drink up to 1 gallon of water (in 0.5 increments): treated first, then untreated
  let waterNeeded = 1;
  const drankTreated = Math.min(waterNeeded, t.treatedWater);
  t.treatedWater -= drankTreated;
  waterNeeded -= drankTreated;

  let drankDirty = 0;
  if (waterNeeded > 0 && t.untreatedWater > 0) {
    drankDirty = Math.min(waterNeeded, t.untreatedWater);
    t.untreatedWater -= drankDirty;
    waterNeeded -= drankDirty;
  }

  const totalDrank = 1 - waterNeeded;
  t.stats.waterConsumedGallons += totalDrank;
  if (totalDrank >= 1) {
    t.thirst = Math.max(0, t.thirst - 1);
  } else if (totalDrank >= 0.5) {
    t.thirst += 1;
  } else {
    t.thirst += 2;
  }
  if (t.thirst > t.stats.maxThirst) {
    t.stats.maxThirst = t.thirst;
  }

  // Check starvation death
  if (state.config.starvationDeathEnabled && t.hunger >= t.hungerThreshold) {
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: pickRandom([
        `${t.name} collapses from extreme starvation and does not get back up.`,
        `Wasted away from days without food, ${t.name} finally succumbs to starvation.`,
        `${t.name}'s body gives out from starvation during the night.`,
      ]),
      involvedIds: [t.id],
    });
    killTribute(state, t, 'starved to death', phaseLabel, logs);
    return;
  }

  // Check dehydration death
  if (state.config.dehydrationDeathEnabled && t.thirst >= t.thirstThreshold) {
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: pickRandom([
        `${t.name} dies of severe dehydration in the night.`,
        `Parched and delirious, ${t.name} collapses and dies from dehydration.`,
        `Without water to keep going, ${t.name}'s body shuts down from extreme dehydration.`,
      ]),
      involvedIds: [t.id],
    });
    killTribute(state, t, 'died of dehydration', phaseLabel, logs);
    return;
  }

  // Check > half threshold critical injuries
  const hasStarvationInj = t.criticalInjuries.some((c) => c.kind === 'starvation');
  if (t.hunger > t.hungerThreshold / 2 && !hasStarvationInj) {
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: pickRandom([
        `${t.name} is weakening rapidly from hunger, suffering a starvation critical injury.`,
        `Gnawing hunger drains ${t.name}'s strength, leaving ${tp.obj} with a starvation critical injury.`,
        `Gaunt and trembling from lack of food, ${t.name} suffers a starvation critical injury.`,
      ]),
      involvedIds: [t.id],
    });
    applyCriticalInjury(
      state,
      t,
      { id: nextId('inj'), kind: 'starvation' },
      logs,
      phaseLabel
    );
    if (!t.alive) return;
  } else if (
    state.config.healingCriticalInjuriesEnabled &&
    t.hunger <= t.hungerThreshold / 2 &&
    hasStarvationInj
  ) {
    t.criticalInjuries = t.criticalInjuries.filter((c) => c.kind !== 'starvation');
    recalculateStats(state, t);
  }

  const hasDehydrationInj = t.criticalInjuries.some((c) => c.kind === 'dehydration');
  if (t.thirst > t.thirstThreshold / 2 && !hasDehydrationInj) {
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: pickRandom([
        `${t.name} is severely dehydrated, suffering a dehydration critical injury.`,
        `With cracked lips and dizzying exhaustion, ${t.name} suffers a dehydration critical injury.`,
        `Severe thirst begins taking a harsh toll on ${t.name}, inflicting a dehydration critical injury.`,
      ]),
      involvedIds: [t.id],
    });
    applyCriticalInjury(
      state,
      t,
      { id: nextId('inj'), kind: 'dehydration' },
      logs,
      phaseLabel
    );
    if (!t.alive) return;
  } else if (
    state.config.healingCriticalInjuriesEnabled &&
    t.thirst <= t.thirstThreshold / 2 &&
    hasDehydrationInj
  ) {
    t.criticalInjuries = t.criticalInjuries.filter((c) => c.kind !== 'dehydration');
    recalculateStats(state, t);
  }

  // Untreated consumption illness rolls
  if (ateRawGroosling > 0 && rollChance(0.3)) {
    const subtype: IllnessSubtype = 'foodborne illness';
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: `${t.name} contracts a ${subtype} after eating raw groosling meat.`,
      involvedIds: [t.id],
    });
    applyCriticalInjury(
      state,
      t,
      {
        id: nextId('inj'),
        kind: 'illness',
        illnessSubtype: subtype,
        daysRemaining: getIllnessDuration(t.initialStr),
      },
      logs,
      phaseLabel
    );
    if (!t.alive) return;
  } else if (ateRawRegular > 0 && rollChance(0.05)) {
    const subtype: IllnessSubtype = 'foodborne illness';
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: `${t.name} falls sick with a ${subtype} after eating untreated raw meat.`,
      involvedIds: [t.id],
    });
    applyCriticalInjury(
      state,
      t,
      {
        id: nextId('inj'),
        kind: 'illness',
        illnessSubtype: subtype,
        daysRemaining: getIllnessDuration(t.initialStr),
      },
      logs,
      phaseLabel
    );
    if (!t.alive) return;
  }

  if (drankDirty > 0 && rollChance(0.1)) {
    const subtype: IllnessSubtype = 'waterborne illness';
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: `${t.name} develops a ${subtype} from drinking untreated water.`,
      involvedIds: [t.id],
    });
    applyCriticalInjury(
      state,
      t,
      {
        id: nextId('inj'),
        kind: 'illness',
        illnessSubtype: subtype,
        daysRemaining: getIllnessDuration(t.initialStr),
      },
      logs,
      phaseLabel
    );
    if (!t.alive) return;
  }

  if (totalEaten === 0 && totalDrank === 0) {
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: pickRandom([
        `${t.name} goes to sleep hungry and thirsty with no food or water left.`,
        `With completely empty packs, ${t.name} curls up for the night without food or water.`,
        `${t.name} endures a miserable night with an empty stomach and a dry throat.`,
      ]),
      involvedIds: [t.id],
      isRoutineSustenance: true,
    });
  } else if (totalEaten < 3 || totalDrank < 1) {
    const waterUnit = totalDrank === 1 ? 'gallon' : 'gallons';
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: pickRandom([
        `${t.name} rations what little supplies ${tp.subj} ${v(t, 'has', 'have')} (${totalEaten} lb food, ${totalDrank} ${waterUnit} of water).`,
        `Running low on provisions, ${t.name} scrapes by on ${totalEaten} lb food and ${totalDrank} ${waterUnit} of water.`,
        `${t.name} carefully stretches ${tp.poss} dwindling rations (${totalEaten} lb food, ${totalDrank} ${waterUnit} of water).`,
      ]),
      involvedIds: [t.id],
      isRoutineSustenance: true,
    });
  }
}

export function calculatePopularity(state: EngineState, t: TributeState): number {
  return computePopularityValue(state, t);
}

export function processNightDonations(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[]
): void {
  if (!t.alive) return;

  const threshold = state.config.donationThreshold;
  if (threshold === null) return;

  const pop = calculatePopularity(state, t);
  t.donationFund += pop;
  if (pop > 0) {
    t.stats.totalDonationFunds += pop;
  }
  updateTributePeaks(state, t);

  if (t.donationFund < threshold) return;

  const healingEnabled = state.config.healingCriticalInjuriesEnabled;
  const insanityInjuries = t.criticalInjuries.filter((c) => c.kind === 'insanity');
  const unbandagedWound = t.criticalInjuries.find((c) => c.kind === 'wound' && !c.isBandaged);
  const hasThirstInj = t.criticalInjuries.some((c) => c.kind === 'dehydration');
  const hasHungerInj = t.criticalInjuries.some((c) => c.kind === 'starvation');

  const tp = getPronouns(t);
  let donatedText: string | null = null;
  let itemCost = threshold;

  const currentWeaponTier =
    t.weaponId === 'fists'
      ? 0
      : t.weaponId === 'rock' || t.weaponId === 'crafted_slingshot'
      ? 1
      : t.weaponId === 'trident'
      ? 5
      : ['longsword', 'crossbow'].includes(t.weaponId)
      ? 4
      : ['spear', 'bow', 'shortsword'].includes(t.weaponId)
      ? 3
      : 2;

  const currentArmorTier =
    t.armorId === 'kevlar'
      ? 4
      : t.armorId === 'chainmail'
      ? 3
      : t.armorId === 'leather'
      ? 2
      : t.armorId === 'padded'
      ? 1
      : 0;

  const usableTierWeapons = (tier: number): string[] => {
    if (tier === 2) {
      if (t.combatStatPreference === 'strength') return ['mace', 'throwing_axes'];
      if (t.combatStatPreference === 'dex') return ['daggers', 'rapier'];
      return ['mace', 'throwing_axes', 'daggers', 'rapier'];
    }
    if (tier === 3) {
      if (t.combatStatPreference === 'strength') return ['spear', 'shortsword'];
      if (t.combatStatPreference === 'dex') return ['bow', 'shortsword'];
      return ['spear', 'bow', 'shortsword'];
    }
    if (tier === 4) {
      if (t.combatStatPreference === 'strength') return ['longsword'];
      if (t.combatStatPreference === 'dex') return ['crossbow'];
      return ['longsword', 'crossbow'];
    }
    return ['trident'];
  };

  const hasTeamTrap =
    t.trap !== null || (t.teamId && state.teams[t.teamId]?.trap !== null);

  if (healingEnabled && insanityInjuries.length >= 2) {
    // Priority 1: Level 2+ insanity -> antipsychotic pills (taken immediately)
    t.insanityPoints = Math.max(0, t.insanityPoints - t.insanityThreshold);
    const idx = t.criticalInjuries.findIndex((c) => c.kind === 'insanity');
    if (idx >= 0) t.criticalInjuries.splice(idx, 1);
    recalculateStats(state, t);
    donatedText = `a bottle of antipsychotic pills, which ${tp.subj} immediately ${v(t, 'takes', 'take')} to stabilize ${tp.poss} sanity`;
  } else if (unbandagedWound) {
    // Priority 2: Unbandaged wound -> bandages
    unbandagedWound.isBandaged = true;
    donatedText = `medical bandages, which ${tp.subj} ${v(t, 'wraps', 'wrap')} around ${tp.poss} wound`;
  } else if (getTotalWater(t) <= 0 && hasThirstInj) {
    // Priority 3: No water & thirst critical injury -> 2 gallons of water (1 drunk tonight)
    addWaterToTribute(t, 2, true);
    donatedText = `2 gallons of purified water`;
  } else if (getTotalFood(t) <= 0 && hasHungerInj) {
    // Priority 4: No food & hunger critical injury -> 3 days of food (9 lbs)
    addFoodToTribute(t, 9, true);
    donatedText = `three days' worth of sealed Capitol rations (9 lbs)`;
  } else if (healingEnabled && insanityInjuries.length === 1) {
    // Priority 5: Level 1 insanity -> antipsychotic pills
    t.insanityPoints = Math.max(0, t.insanityPoints - t.insanityThreshold);
    const idx = t.criticalInjuries.findIndex((c) => c.kind === 'insanity');
    if (idx >= 0) t.criticalInjuries.splice(idx, 1);
    recalculateStats(state, t);
    donatedText = `antipsychotic pills, which ${tp.subj} immediately ${v(t, 'takes', 'take')}, clearing ${tp.poss} mind`;
  } else if (currentWeaponTier <= 1) {
    const newWep = pickRandom(usableTierWeapons(2));
    t.weaponId = newWep;
    donatedText = formatWeaponWithArticle(newWep);
  } else if (currentArmorTier <= 1) {
    t.armorId = 'leather';
    donatedText = `a set of leather armor`;
  } else if (!hasTeamTrap && t.int >= 4) {
    if (t.teamId && state.teams[t.teamId]) state.teams[t.teamId].trap = 'rope';
    else t.trap = 'rope';
    donatedText = `coiled snare rope for setting traps`;
  } else if (!hasTeamTrap && t.int === 3) {
    if (t.teamId && state.teams[t.teamId]) state.teams[t.teamId].trap = 'net';
    else t.trap = 'net';
    donatedText = `a reinforced net trap`;
  } else if (!hasTeamTrap && t.int === 2) {
    if (t.teamId && state.teams[t.teamId]) state.teams[t.teamId].trap = 'mines';
    else t.trap = 'mines';
    donatedText = `hidden proximity mines`;
  } else if (currentWeaponTier === 2) {
    const tier3Cost = threshold * 1.5;
    if (t.donationFund >= tier3Cost) {
      const newWep = pickRandom(usableTierWeapons(3));
      t.weaponId = newWep;
      donatedText = formatWeaponWithArticle(newWep);
      itemCost = tier3Cost;
    }
  } else if (currentArmorTier === 2) {
    const tier3Cost = threshold * 1.5;
    if (t.donationFund >= tier3Cost) {
      t.armorId = 'chainmail';
      donatedText = `a suit of chainmail armor`;
      itemCost = tier3Cost;
    }
  } else if (currentWeaponTier === 3) {
    const tier4Cost = threshold * 2;
    if (t.donationFund >= tier4Cost) {
      const newWep = pickRandom(usableTierWeapons(4));
      t.weaponId = newWep;
      donatedText = formatWeaponWithArticle(newWep);
      itemCost = tier4Cost;
    }
  } else if (currentArmorTier === 3) {
    const tier4Cost = threshold * 2;
    if (t.donationFund >= tier4Cost) {
      t.armorId = 'kevlar';
      donatedText = `tactical kevlar armor`;
      itemCost = tier4Cost;
    }
  } else if (currentWeaponTier === 4) {
    const tridentCost = threshold * 4;
    if (t.donationFund >= tridentCost) {
      t.weaponId = 'trident';
      donatedText = `a gleaming trident`;
      itemCost = tridentCost;
    }
  }

  if (donatedText) {
    t.donationFund -= itemCost;
    updateTributePeaks(state, t);
    logs.push({
      id: nextId('log'),
      category: 'sponsor',
      text: `A silver sponsor parachute drifts down to ${t.name}, delivering ${donatedText}.`,
      involvedIds: [t.id],
    });
  }
}
