import { getThemeLocationNarrative } from './arenaThemes';
import { hasActiveCompanion } from './dynamicDramaEngine';
import {
  awardCombinedSponsorSpotlight,
  awardSponsorSpotlight,
  updateTributePeaks,
} from './trophies';
import {
  EngineState,
  LocationId,
  LogEntry,
  StorylineArc,
  StorylineBeat,
  StorylineHeatTier,
  StorylineStatus,
  TributeState,
} from './types';
import {
  deduplicateHateReasons,
  formatNameList,
  formatTributeNames,
  getPronouns,
  pickRandom,
  pv,
} from './weaponsAndText';

let storylineSeq = 0;

function nextStoryId(prefix: string): string {
  storylineSeq += 1;
  return `${prefix}_${storylineSeq}`;
}

function pairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function getStorylineHeatTier(heat: number): StorylineHeatTier {
  if (heat >= 85) return 'capitol_obsession';
  if (heat >= 60) return 'prime_time';
  if (heat >= 35) return 'heating_up';
  return 'spark';
}

export function getStorylineHeatTierLabel(tier: StorylineHeatTier): string {
  switch (tier) {
    case 'capitol_obsession':
      return 'Capitol Obsession';
    case 'prime_time':
      return 'Prime Time';
    case 'heating_up':
      return 'Heating Up';
    default:
      return 'Spark';
  }
}

function clampHeat(v: number): number {
  return Math.max(10, Math.min(100, Math.round(v)));
}

function ensureStore(state: EngineState): StorylineArc[] {
  if (!state.storylines) {
    state.storylines = [];
  }
  return state.storylines;
}

function addBeatIfNew(
  arc: StorylineArc,
  phaseLabel: string,
  dayNumber: number,
  text: string,
  kind: StorylineBeat['kind']
): void {
  const last = arc.beats[arc.beats.length - 1];
  if (last && last.text === text) return;
  if (arc.beats.some((b) => b.phaseLabel === phaseLabel && b.text === text)) return;
  arc.beats.push({
    id: nextStoryId('sbeat'),
    phaseLabel,
    dayNumber,
    text,
    kind,
  });
  // Keep timeline crisp and focused (most recent 14 beats, preserving the ignition beat)
  if (arc.beats.length > 14) {
    arc.beats = [arc.beats[0], ...arc.beats.slice(-13)];
  }
  arc.lastUpdatedPhaseLabel = phaseLabel;
  arc.lastUpdatedDay = dayNumber;
}

function getArcByKey(state: EngineState, key: string): StorylineArc | undefined {
  return ensureStore(state).find((s) => s.key === key);
}

function createArc(
  state: EngineState,
  params: {
    key: string;
    category: StorylineArc['category'];
    title: string;
    subtitle: string;
    heat: number;
    tributeIds: string[];
    hunterIds?: string[];
    targetIds?: string[];
    phaseLabel: string;
    ignitionText: string;
  }
): StorylineArc {
  const uniqueIds = Array.from(new Set(params.tributeIds));
  const names = uniqueIds
    .map((id) => state.tributes[id]?.name)
    .filter((n): n is string => Boolean(n));
  const heat = clampHeat(params.heat);
  const arc: StorylineArc = {
    id: nextStoryId('arc'),
    key: params.key,
    category: params.category,
    title: params.title,
    subtitle: params.subtitle,
    status: heat >= 65 ? 'escalating' : 'active',
    heat,
    heatTier: getStorylineHeatTier(heat),
    tributeIds: uniqueIds,
    tributeNames: names,
    hunterIds: params.hunterIds ? Array.from(new Set(params.hunterIds)) : undefined,
    targetIds: params.targetIds ? Array.from(new Set(params.targetIds)) : undefined,
    clashCount: 0,
    startedPhaseLabel: params.phaseLabel,
    startedDay: state.dayNumber,
    lastUpdatedPhaseLabel: params.phaseLabel,
    lastUpdatedDay: state.dayNumber,
    broadcastedMilestones: [],
    totalSponsorBuzzAwarded: 0,
    activeEffects: [],
    beats: [
      {
        id: nextStoryId('sbeat'),
        phaseLabel: params.phaseLabel,
        dayNumber: state.dayNumber,
        text: params.ignitionText,
        kind: 'ignition',
      },
    ],
  };
  ensureStore(state).push(arc);
  return arc;
}

function refreshArcNamesAndEffects(state: EngineState, arc: StorylineArc): void {
  arc.tributeNames = arc.tributeIds
    .map((id) => state.tributes[id]?.name)
    .filter((n): n is string => Boolean(n));
  arc.heat = clampHeat(arc.heat);
  arc.heatTier = getStorylineHeatTier(arc.heat);

  if (arc.status === 'resolved' || arc.status === 'tragic') {
    arc.activeEffects = [];
    return;
  }

  const effects: string[] = [];
  const isHostile =
    arc.category === 'revenge' ||
    arc.category === 'rivalry' ||
    arc.category === 'betrayal';

  if (isHostile) {
    const aliveHunters = (arc.hunterIds ?? []).filter((id) => state.tributes[id]?.alive);
    const aliveTargets = (arc.targetIds ?? []).filter((id) => state.tributes[id]?.alive);
    if (aliveHunters.length > 0 && aliveTargets.length > 0) {
      if (arc.heat >= 40) {
        effects.push(
          arc.heat >= 75
            ? 'Relentless rival tracking across regions'
            : 'Active rival tracking across regions'
        );
      }
      effects.push(
        arc.clashCount >= 1
          ? `Vendetta rematch stakes (${arc.clashCount + 1}x clash)`
          : 'Vendetta showdown stakes'
      );
    }
  }

  if (arc.heatTier === 'capitol_obsession') {
    effects.push('Capitol sponsor buzz (+1.5 fund/turn)');
  } else if (arc.heatTier === 'prime_time') {
    effects.push('Capitol sponsor buzz (+0.5 fund/turn)');
  }

  arc.activeEffects = effects;
}

function findDirectHateReasons(hater: TributeState, targetId: string): string[] {
  const entries = hater.hatedTributes.filter((h) => h.targetId === targetId);
  return deduplicateHateReasons(entries);
}

function getDirectHatePriority(hater: TributeState, target: TributeState): number {
  let best = 0;
  if (
    target.killedLoverOfIds?.includes(hater.id) &&
    !hater.forgivenLoverKillerIds?.includes(target.id)
  ) {
    return 4;
  }
  for (const h of hater.hatedTributes) {
    if (h.targetId !== target.id) continue;
    let p = 1;
    if (h.kind === 'killed_lover') p = 4;
    else if (h.kind === 'pre_game_rival') p = 3;
    else if (
      h.kind === 'betrayed_team' ||
      h.kind === 'partner_abandoned_team' ||
      h.kind === 'believed_cheating_ex' ||
      h.kind === 'believed_affair_partner' ||
      h.kind === 'attempted_cheating'
    ) {
      p = 2;
    }
    if (p > best) best = p;
  }
  return best;
}

/**
 * Finds active hostile storylines (revenge, rivalry, betrayal) where a living member of `party`
 * is actively hunting a living rival located in ANOTHER region.
 */
export interface RivalTrackingTarget {
  dest: LocationId;
  hunter: TributeState;
  target: TributeState;
  arc: StorylineArc;
  proactiveLeaveChance: number;
  steerChance: number;
}

export function getRivalTrackingMoveTarget(
  state: EngineState,
  party: TributeState[]
): RivalTrackingTarget | null {
  if (state.finalEventOccurred) return null;
  const living = party.filter((p) => p.alive);
  if (living.length === 0) return null;
  const currentLoc = living[0].location;
  const partyIdSet = new Set(living.map((p) => p.id));

  const arcs = ensureStore(state).filter(
    (arc) =>
      (arc.status === 'active' || arc.status === 'escalating') &&
      (arc.category === 'revenge' ||
        arc.category === 'rivalry' ||
        arc.category === 'betrayal') &&
      arc.heat >= 40
  );

  let best: RivalTrackingTarget | null = null;
  let bestScore = -1;

  for (const arc of arcs) {
    const hunters = (arc.hunterIds ?? []).filter(
      (id) => partyIdSet.has(id) && state.tributes[id]?.alive
    );
    if (hunters.length === 0) continue;

    const targets = (arc.targetIds ?? [])
      .map((id) => state.tributes[id])
      .filter(
        (t): t is TributeState =>
          Boolean(
            t &&
              t.alive &&
              !partyIdSet.has(t.id) &&
              t.location !== currentLoc &&
              (!living[0].teamId || t.teamId !== living[0].teamId)
          )
      );
    if (targets.length === 0) continue;

    const hunter = state.tributes[hunters[0]];
    const target = targets[0];
    if (!hunter || !target) continue;

    // Cowardly solo hunters avoid charging after non-lover-revenge rivals
    if (
      living.length === 1 &&
      hunter.courage === 'cowardly' &&
      arc.category !== 'revenge'
    ) {
      continue;
    }

    const score =
      arc.heat +
      (arc.category === 'revenge' ? 25 : 0) +
      (hunter.courage === 'brave' ? 10 : 0);

    if (score > bestScore) {
      bestScore = score;
      const isObsession = arc.category === 'revenge' || arc.heat >= 75;
      const hasCompanionTracker = living.some((m) => hasActiveCompanion(m));
      best = {
        dest: target.location,
        hunter,
        target,
        arc,
        proactiveLeaveChance: Math.min(
          0.75,
          (isObsession ? 0.34 : 0.18) + (hasCompanionTracker ? 0.16 : 0)
        ),
        steerChance: Math.min(
          0.9,
          (isObsession ? 0.58 : 0.36) + (hasCompanionTracker ? 0.18 : 0)
        ),
      };
    }
  }

  // Star Wars: Bounty Guild Tracking Fobs actively pull hunters toward their bounty's location!
  if (state.config.arenaThemeId === 'star_wars_tatooine') {
    for (const m of living) {
      const bountyId = m.biomeState?.swTrackingFobTargetId;
      if (!bountyId) continue;
      const bountyTarget = state.tributes[bountyId];
      if (
        !bountyTarget ||
        !bountyTarget.alive ||
        bountyTarget.location === currentLoc ||
        (living[0].teamId && bountyTarget.teamId === living[0].teamId)
      ) {
        continue;
      }
      const fobScore = 125;
      if (fobScore > bestScore) {
        bestScore = fobScore;
        best = {
          dest: bountyTarget.location,
          hunter: m,
          target: bountyTarget,
          arc: {
            id: `sw_bounty_${m.id}_${bountyTarget.id}`,
            key: `sw_bounty:${m.id}:${bountyTarget.id}`,
            category: 'rivalry',
            title: `Bounty Hunt: ${bountyTarget.name}`,
            subtitle: `Tracking Fob locked onto ${bountyTarget.name}`,
            status: 'active',
            heat: 90,
            heatTier: 'capitol_obsession',
            tributeIds: [m.id, bountyTarget.id],
            tributeNames: [m.name, bountyTarget.name],
            hunterIds: [m.id],
            targetIds: [bountyTarget.id],
            clashCount: 0,
            startedPhaseLabel: `Day ${state.dayNumber}`,
            startedDay: state.dayNumber,
            lastUpdatedPhaseLabel: `Day ${state.dayNumber}`,
            lastUpdatedDay: state.dayNumber,
            broadcastedMilestones: [],
            totalSponsorBuzzAwarded: 0,
            activeEffects: [],
            beats: [],
          },
          proactiveLeaveChance: 0.72,
          steerChance: 0.9,
        };
      }
    }
  }

  return best;
}

export function recordRivalTrackingMove(
  state: EngineState,
  tracking: RivalTrackingTarget,
  party: TributeState[],
  destLogs: LogEntry[],
  currentLoc: LocationId,
  phaseLabel: string
): void {
  const mNames = formatTributeNames(party);
  const destName = getThemeLocationNarrative(state.config.arenaThemeId, tracking.dest);
  const fromName = getThemeLocationNarrative(state.config.arenaThemeId, currentLoc);
  const isStarWarsBountyTrack = tracking.arc.id.startsWith('sw_bounty_');
  const motive =
    tracking.arc.category === 'revenge'
      ? 'Driven by vengeance'
      : tracking.arc.category === 'betrayal'
      ? 'Hunting down a traitor'
      : 'Fueling a bitter rivalry';

  destLogs.push({
    id: nextStoryId('log'),
    category: 'movement',
    text: isStarWarsBountyTrack
      ? pickRandom([
          `Following the pulsing signal of ${tracking.hunter.name}'s Tracking Fob, ${mNames} ${pv(party, 'leaves', 'leave')} ${fromName} and ${pv(party, 'closes', 'close')} in on bounty target ${tracking.target.name} in ${destName}.`,
          `Locked onto ${tracking.target.name}'s chain-code ping, ${mNames} ${pv(party, 'tracks', 'track')} the bounty out of ${fromName} straight into ${destName}.`,
        ])
      : pickRandom([
          `${motive}, ${mNames} ${pv(party, 'picks', 'pick')} up ${tracking.target.name}'s trail from ${fromName} and ${pv(party, 'heads', 'head')} straight into ${destName}.`,
          `${mNames} ${pv(party, 'tracks', 'track')} rival ${tracking.target.name} out of ${fromName} and ${pv(party, 'closes', 'close')} in on ${destName}.`,
          `Refusing to let ${tracking.target.name} slip away, ${mNames} ${pv(party, 'leaves', 'leave')} ${fromName} behind to stalk ${getPronouns(tracking.target).obj} into ${destName}.`,
        ]),
    involvedIds: Array.from(new Set([...party.map((p) => p.id), tracking.target.id])),
  });

  if (isStarWarsBountyTrack) return;

  tracking.arc.heat = clampHeat(tracking.arc.heat + 4);
  if (tracking.arc.beats.length < 4 || !tracking.arc.beats.some((b) => b.phaseLabel === phaseLabel)) {
    addBeatIfNew(
      tracking.arc,
      phaseLabel,
      state.dayNumber,
      `${tracking.hunter.name} tracked ${tracking.target.name} into ${destName}.`,
      'escalation'
    );
  }
  refreshArcNamesAndEffects(state, tracking.arc);
}

/**
 * Checks if any opposing party in the same region contains an active storyline rival.
 * Boosts encounter probability and strongly favors crossing paths with the rival's group.
 */
export function getRivalEncounterBoost(
  state: EngineState,
  actingParty: TributeState[],
  otherPartiesInArea: TributeState[][]
): {
  bonusEncounterChance: number;
  rivalPartyIndices: Set<number>;
} {
  const rivalPartyIndices = new Set<number>();
  if (otherPartiesInArea.length === 0) {
    return { bonusEncounterChance: 0, rivalPartyIndices };
  }

  const actingIds = new Set(actingParty.filter((p) => p.alive).map((p) => p.id));
  const activeHostileArcs = ensureStore(state).filter(
    (arc) =>
      (arc.status === 'active' || arc.status === 'escalating') &&
      (arc.category === 'revenge' ||
        arc.category === 'rivalry' ||
        arc.category === 'betrayal') &&
      arc.heat >= 35
  );

  let maxHeat = 0;
  for (let i = 0; i < otherPartiesInArea.length; i++) {
    const otherIds = new Set(
      otherPartiesInArea[i].filter((o) => o.alive).map((o) => o.id)
    );
    for (const arc of activeHostileArcs) {
      const aHasHunter = (arc.hunterIds ?? []).some((id) => actingIds.has(id));
      const bHasTarget = (arc.targetIds ?? []).some((id) => otherIds.has(id));
      const bHasHunter = (arc.hunterIds ?? []).some((id) => otherIds.has(id));
      const aHasTarget = (arc.targetIds ?? []).some((id) => actingIds.has(id));
      if ((aHasHunter && bHasTarget) || (bHasHunter && aHasTarget)) {
        rivalPartyIndices.add(i);
        if (arc.heat > maxHeat) maxHeat = arc.heat;
      }
    }
  }

  let hasStarWarsFobMatch = false;
  if (state.config.arenaThemeId === 'star_wars_tatooine') {
    const trackedIds = new Set(
      actingParty
        .filter((p) => p.alive && p.biomeState?.swTrackingFobTargetId)
        .map((p) => p.biomeState!.swTrackingFobTargetId!)
    );
    if (trackedIds.size > 0) {
      for (let i = 0; i < otherPartiesInArea.length; i++) {
        if (otherPartiesInArea[i].some((o) => o.alive && trackedIds.has(o.id))) {
          rivalPartyIndices.add(i);
          hasStarWarsFobMatch = true;
        }
      }
    }
  }

  if (rivalPartyIndices.size === 0) {
    return { bonusEncounterChance: 0, rivalPartyIndices };
  }

  const hasCompanionTracker = actingParty.some((p) => p.alive && hasActiveCompanion(p));
  const baseBonus = hasStarWarsFobMatch
    ? Math.max(0.38, maxHeat >= 75 ? 0.24 : maxHeat >= 55 ? 0.18 : 0.12)
    : maxHeat >= 75
    ? 0.24
    : maxHeat >= 55
    ? 0.18
    : 0.12;
  const bonusEncounterChance = Math.min(0.55, baseBonus + (hasCompanionTracker ? 0.14 : 0));
  return { bonusEncounterChance, rivalPartyIndices };
}

export interface VendettaClashContext {
  arc: StorylineArc;
  rivalA: TributeState;
  rivalB: TributeState;
  highStakesVendetta: boolean;
}

/**
 * Called right before team-vs-team combat exchanges begin.
 * If an active revenge/rivalry/betrayal arc links living combatants on opposite sides,
 * escalates the fight into a high-stakes Vendetta Showdown with a Capitol Broadcast alert.
 */
export function detectAndAnnounceVendettaClash(
  state: EngineState,
  sideA: TributeState[],
  sideB: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  options?: { fromTeammates?: boolean }
): VendettaClashContext | null {
  const aliveA = sideA.filter((t) => t.alive);
  const aliveB = sideB.filter((t) => t.alive);
  if (aliveA.length === 0 || aliveB.length === 0) return null;

  const idsA = new Set(aliveA.map((t) => t.id));
  const idsB = new Set(aliveB.map((t) => t.id));

  let matchedArc: StorylineArc | null = null;
  let rivalA: TributeState | null = null;
  let rivalB: TributeState | null = null;

  const hostileArcs = ensureStore(state)
    .filter(
      (arc) =>
        (arc.status === 'active' || arc.status === 'escalating') &&
        (arc.category === 'revenge' ||
          arc.category === 'rivalry' ||
          arc.category === 'betrayal')
    )
    .sort((x, y) => y.heat - x.heat);

  for (const arc of hostileArcs) {
    const aMembers = aliveA.filter((t) => arc.tributeIds.includes(t.id));
    const bMembers = aliveB.filter((t) => arc.tributeIds.includes(t.id));
    if (aMembers.length > 0 && bMembers.length > 0) {
      matchedArc = arc;
      rivalA = aMembers[0];
      rivalB = bMembers[0];
      break;
    }
  }

  // Fallback: ignite an immediate rivalry showdown if high-priority hatred (>= 2) collides directly
  if (!matchedArc) {
    let bestPrio = 0;
    for (const a of aliveA) {
      for (const b of aliveB) {
        const pAB = getDirectHatePriority(a, b);
        const pBA = getDirectHatePriority(b, a);
        const bestPairPrio = Math.max(pAB, pBA);
        if (bestPairPrio >= 2 && bestPairPrio > bestPrio) {
          bestPrio = bestPairPrio;
          rivalA = a;
          rivalB = b;
        }
      }
    }
    if (rivalA && rivalB && bestPrio >= 2) {
      const isRevenge = bestPrio >= 4;
      const key = isRevenge
        ? `revenge:${pairKey(rivalA.id, rivalB.id)}`
        : `rivalry:${pairKey(rivalA.id, rivalB.id)}`;
      const existing = getArcByKey(state, key);
      if (existing && (existing.status === 'active' || existing.status === 'escalating')) {
        matchedArc = existing;
      } else if (!existing) {
        const aHatesB = getDirectHatePriority(rivalA, rivalB) > 0;
        const bHatesA = getDirectHatePriority(rivalB, rivalA) > 0;
        const hunters: string[] = [];
        const targets: string[] = [];
        if (aHatesB) {
          hunters.push(rivalA.id);
          targets.push(rivalB.id);
        }
        if (bHatesA) {
          hunters.push(rivalB.id);
          targets.push(rivalA.id);
        }
        const reason =
          (aHatesB ? findDirectHateReasons(rivalA, rivalB.id)[0] : '') ||
          (bHatesA ? findDirectHateReasons(rivalB, rivalA.id)[0] : '') ||
          'a bitter grudge';
        matchedArc = createArc(state, {
          key,
          category: isRevenge ? 'revenge' : 'rivalry',
          title: isRevenge
            ? `Vengeance Hunt: ${rivalA.name} vs. ${rivalB.name}`
            : `Blood Feud: ${rivalA.name} vs. ${rivalB.name}`,
          subtitle: isRevenge
            ? `Avenging a fallen partner (${reason})`
            : `Fueled by ${reason}`,
          heat: isRevenge ? 70 : 52,
          tributeIds: [rivalA.id, rivalB.id],
          hunterIds: hunters,
          targetIds: targets,
          phaseLabel,
          ignitionText: `${rivalA.name} and ${rivalB.name}'s grudge erupted into open hostility (${reason}).`,
        });
      }
    }
  }

  if (!matchedArc || !rivalA || !rivalB) return null;
  if (!idsA.has(rivalA.id) || !idsB.has(rivalB.id)) return null;

  matchedArc.clashCount += 1;
  matchedArc.heat = clampHeat(matchedArc.heat + 16);
  matchedArc.status = 'escalating';

  const locName = getThemeLocationNarrative(state.config.arenaThemeId, rivalA.location);
  const clashNum = matchedArc.clashCount;
  const isRematch = clashNum >= 2;
  const broadcastTitle =
    matchedArc.category === 'revenge'
      ? isRematch
        ? `Vengeance Rematch #${clashNum}`
        : 'Vengeance Showdown'
      : isRematch
      ? `Nemesis Rematch #${clashNum}`
      : 'Vendetta Showdown';

  const pairHateEntries = [
    ...rivalA.hatedTributes.filter((h) => h.targetId === rivalB!.id),
    ...rivalB.hatedTributes.filter((h) => h.targetId === rivalA!.id),
  ];
  const earliestHateDay = pairHateEntries.reduce<number | null>((min, h) => {
    if (typeof h.createdDay !== 'number') return min;
    return min === null ? h.createdDay : Math.min(min, h.createdDay);
  }, null);
  const hateStartedSamePhase =
    pairHateEntries.length > 0 &&
    pairHateEntries.every(
      (h) =>
        h.createdPhaseLabel === phaseLabel ||
        (typeof h.createdDay === 'number' && h.createdDay >= state.dayNumber)
    );
  const isFreshRivalry =
    matchedArc.startedPhaseLabel === phaseLabel ||
    matchedArc.startedDay >= state.dayNumber ||
    hateStartedSamePhase ||
    (earliestHateDay !== null && earliestHateDay >= state.dayNumber);
  const wasJustOnSameTeam =
    Boolean(options?.fromTeammates) ||
    state.betrayalHistory.some(
      (b) =>
        b.phaseLabel === phaseLabel &&
        ((b.betrayerId === rivalA!.id && b.targetIds.includes(rivalB!.id)) ||
          (b.betrayerId === rivalB!.id && b.targetIds.includes(rivalA!.id)))
    );

  let clashBroadcastText: string;
  if (isRematch) {
    clashBroadcastText = wasJustOnSameTeam
      ? `Capitol Broadcast — ${broadcastTitle}: Former allies turned sworn rivals ${rivalA.name} and ${rivalB.name} collide once again in ${locName} as Capitol cameras zoom in!`
      : `Capitol Broadcast — ${broadcastTitle}: Sworn rivals ${rivalA.name} and ${rivalB.name} collide once again in ${locName} as Capitol cameras zoom in!`;
  } else if (wasJustOnSameTeam) {
    clashBroadcastText = isFreshRivalry
      ? `Capitol Broadcast — ${broadcastTitle}: Newly-minted rivals ${rivalA.name} and ${rivalB.name} turn on each other in ${locName}—the Capitol audience erupts!`
      : `Capitol Broadcast — ${broadcastTitle}: Bitter rivals ${rivalA.name} and ${rivalB.name} turn their weapons on each other in ${locName}—the Capitol audience erupts!`;
  } else if (isFreshRivalry) {
    clashBroadcastText = `Capitol Broadcast — ${broadcastTitle}: Bitter rivals ${rivalA.name} and ${rivalB.name} clash head-on in ${locName}—the Capitol audience erupts!`;
  } else {
    clashBroadcastText = `Capitol Broadcast — ${broadcastTitle}: Long-simmering rivals ${rivalA.name} and ${rivalB.name} finally lock eyes in ${locName}—the Capitol audience erupts!`;
  }

  logs.push({
    id: nextStoryId('log'),
    category: 'gamemaker',
    text: clashBroadcastText,
    involvedIds: [rivalA.id, rivalB.id],
  });

  addBeatIfNew(
    matchedArc,
    phaseLabel,
    state.dayNumber,
    isRematch
      ? `Rematch #${clashNum}: ${rivalA.name} and ${rivalB.name} clashed again in ${locName}.`
      : `Vendetta Showdown: ${rivalA.name} and ${rivalB.name} collided in ${locName}.`,
    'clash'
  );

  if (isRematch && matchedArc.category === 'rivalry') {
    matchedArc.title = `Sworn Nemeses: ${rivalA.name} vs. ${rivalB.name}`;
  }

  refreshArcNamesAndEffects(state, matchedArc);

  return {
    arc: matchedArc,
    rivalA,
    rivalB,
    highStakesVendetta: matchedArc.heat >= 50 || matchedArc.category === 'revenge',
  };
}

/**
 * Called at the conclusion of team-vs-team combat when a Vendetta Showdown occurred.
 * Handles dramatic Vendetta Payoffs (arc resolution + spotlight) OR Nemesis Rematch Escalation.
 */
export function resolveVendettaClashAftermath(
  state: EngineState,
  ctx: VendettaClashContext | null,
  sideA: TributeState[],
  sideB: TributeState[],
  aliveAtStartIds: Set<string>,
  logs: LogEntry[],
  phaseLabel: string
): void {
  if (!ctx) return;
  const { arc, rivalA, rivalB } = ctx;
  const aAlive = rivalA.alive;
  const bAlive = rivalB.alive;

  if (!aAlive && !bAlive) {
    arc.status = 'tragic';
    arc.resolvedPhaseLabel = phaseLabel;
    arc.resolutionSummary = `Both ${rivalA.name} and ${rivalB.name} perished in their final collision.`;
    addBeatIfNew(
      arc,
      phaseLabel,
      state.dayNumber,
      `Mutual destruction: both ${rivalA.name} and ${rivalB.name} died in the showdown.`,
      'tragedy'
    );
    refreshArcNamesAndEffects(state, arc);
    return;
  }

  if (aAlive !== bAlive) {
    const winner = aAlive ? rivalA : rivalB;
    const loser = aAlive ? rivalB : rivalA;
    const winnerWasHunter = Boolean(arc.hunterIds?.includes(winner.id));
    const loserWasTarget = Boolean(arc.targetIds?.includes(loser.id));
    const isSweetPayoff = winnerWasHunter && loserWasTarget;

    // Only resolve if no other living hunters/targets keep this multi-person arc alive
    const remainingHunters = (arc.hunterIds ?? []).filter(
      (id) => state.tributes[id]?.alive && id !== loser.id
    );
    const remainingTargets = (arc.targetIds ?? []).filter(
      (id) => state.tributes[id]?.alive && id !== loser.id
    );

    if (remainingHunters.length === 0 || remainingTargets.length === 0) {
      arc.status = isSweetPayoff ? 'resolved' : 'tragic';
      arc.heat = clampHeat(Math.max(arc.heat, 88));
      arc.resolvedPhaseLabel = phaseLabel;
      arc.resolutionSummary = isSweetPayoff
        ? `${winner.name} settled the score by eliminating ${loser.name}.`
        : `${winner.name} outlasted rival ${loser.name}, ending the feud in blood.`;

      addBeatIfNew(
        arc,
        phaseLabel,
        state.dayNumber,
        isSweetPayoff
          ? `Vendetta Payoff: ${winner.name} ended the feud by defeating ${loser.name}!`
          : `${winner.name} survived the showdown as ${loser.name} fell, closing the feud.`,
        isSweetPayoff ? 'payoff' : 'tragedy'
      );

      // Avoid double-spotlighting if lover-revenge spotlight already fired for this exact pair in logs
      const alreadyHasRevengeSpotlight = logs.some(
        (l) =>
          l.category === 'sponsor' &&
          l.text.includes(winner.name) &&
          l.text.includes(loser.name)
      );

      if (!alreadyHasRevengeSpotlight && aliveAtStartIds.has(winner.id)) {
        const wp = getPronouns(winner);
        const feudHateEntries = [
          ...winner.hatedTributes.filter((h) => h.targetId === loser.id),
          ...loser.hatedTributes.filter((h) => h.targetId === winner.id),
        ];
        const earliestFeudDay = feudHateEntries.reduce<number | null>((min, h) => {
          if (typeof h.createdDay !== 'number') return min;
          return min === null ? h.createdDay : Math.min(min, h.createdDay);
        }, null);
        const isFreshFeud =
          arc.startedPhaseLabel === phaseLabel ||
          arc.startedDay >= state.dayNumber ||
          (earliestFeudDay !== null && earliestFeudDay >= state.dayNumber);
        awardSponsorSpotlight(
          state,
          winner,
          isSweetPayoff
            ? isFreshFeud
              ? `Vendetta Settled! ${winner.name} settles ${wp.poss} fresh score with ${loser.name} on live Capitol television`
              : `Vendetta Settled! ${winner.name} finally ends ${wp.poss} blood feud with ${loser.name} on live Capitol television`
            : isFreshFeud
            ? `Rivalry Ended! ${winner.name} cuts down new rival ${loser.name} in their explosive clash`
            : `Rivalry Ended! ${winner.name} survives the bitter feud with ${loser.name} as ${loser.name} falls`,
          logs,
          [loser.id],
          2
        );
        arc.totalSponsorBuzzAwarded = Math.round((arc.totalSponsorBuzzAwarded + 3) * 10) / 10;
      }
    }
    refreshArcNamesAndEffects(state, arc);
    return;
  }

  // Both survived the clash! Check whether they called a truce (merged) or escaped to fight another day
  const sameTeamNow =
    Boolean(rivalA.teamId) && rivalA.teamId === rivalB.teamId;
  if (sameTeamNow) {
    arc.status = 'resolved';
    arc.resolvedPhaseLabel = phaseLabel;
    arc.resolutionSummary = `${rivalA.name} and ${rivalB.name} buried the hatchet with a shocking mid-fight truce.`;
    addBeatIfNew(
      arc,
      phaseLabel,
      state.dayNumber,
      `Shocking Truce: ${rivalA.name} and ${rivalB.name} called off their feud and joined forces!`,
      'payoff'
    );
    awardCombinedSponsorSpotlight(
      state,
      [rivalA, rivalB],
      `Bitter rivals ${rivalA.name} and ${rivalB.name} shock the Capitol by calling a mid-battle truce!`,
      logs,
      [],
      2
    );
    arc.totalSponsorBuzzAwarded = Math.round((arc.totalSponsorBuzzAwarded + 6) * 10) / 10;
    refreshArcNamesAndEffects(state, arc);
    return;
  }

  // Both survived on opposite sides -> escalate into Sworn Nemeses!
  arc.heat = clampHeat(arc.heat + 14);
  arc.status = 'escalating';
  if (arc.category === 'rivalry') {
    arc.title = `Sworn Nemeses: ${rivalA.name} vs. ${rivalB.name}`;
  }
  addBeatIfNew(
    arc,
    phaseLabel,
    state.dayNumber,
    `Unfinished Business: both ${rivalA.name} and ${rivalB.name} survived the clash—the rivalry intensifies.`,
    'escalation'
  );
  // Check if they both fought bravely for a brief broadcast line
  const involved = Array.from(
    new Set([...sideA.map((t) => t.id), ...sideB.map((t) => t.id)])
  );
  if (!arc.broadcastedMilestones.includes(`rematch_${arc.clashCount}`)) {
    arc.broadcastedMilestones.push(`rematch_${arc.clashCount}`);
    logs.push({
      id: nextStoryId('log'),
      category: 'gamemaker',
      text: `Capitol Broadcast — Unfinished Business: Both ${rivalA.name} and ${rivalB.name} walk away alive from their clash, sending Capitol odds on a rematch soaring!`,
      involvedIds: involved.slice(0, 4),
    });
  }
  refreshArcNamesAndEffects(state, arc);
}

/**
 * Synchronizes all emergent storylines after a phase (Bloodbath, Day, Night, Event),
 * updates heat, resolves ended arcs, fires milestone Capitol broadcasts, and pays out
 * live sponsor buzz to participants in hot storylines.
 */
export function syncStorylinesAfterPhase(
  state: EngineState,
  logs: LogEntry[],
  phaseLabel: string,
  options?: {
    awardPhaseBuzz?: boolean;
    allowBroadcasts?: boolean;
  }
): void {
  const awardPhaseBuzz = options?.awardPhaseBuzz ?? true;
  const allowBroadcasts = options?.allowBroadcasts ?? true;
  const allTributes = Object.values(state.tributes);
  const coveredRevengePairs = new Set<string>();

  // 1. VENGEANCE HUNTS (killed romantic partner)
  for (const hunter of allTributes) {
    const loverHateEntries = hunter.hatedTributes.filter((h) => h.kind === 'killed_lover');
    const targetIdSet = new Set<string>(loverHateEntries.map((h) => h.targetId));
    for (const other of allTributes) {
      if (
        other.id !== hunter.id &&
        other.killedLoverOfIds?.includes(hunter.id) &&
        !hunter.forgivenLoverKillerIds?.includes(other.id)
      ) {
        targetIdSet.add(other.id);
      }
    }

    for (const targetId of targetIdSet) {
      const target = state.tributes[targetId];
      if (!target) continue;
      const pKey = pairKey(hunter.id, target.id);
      coveredRevengePairs.add(pKey);
      const key = `revenge:${pKey}`;
      let arc = getArcByKey(state, key);

      const revengeRec = state.revengeHistory.find(
        (r) => r.avengerId === hunter.id && r.killerId === target.id
      );

      if (!arc) {
        if (!hunter.alive && !target.alive && !revengeRec) continue;
        const reason =
          findDirectHateReasons(hunter, target.id)[0] ??
          'murdering a romantic partner';
        arc = createArc(state, {
          key,
          category: 'revenge',
          title: `Vengeance Hunt: ${hunter.name} vs. ${target.name}`,
          subtitle: `${hunter.name} vows revenge for ${reason}`,
          heat: 62,
          tributeIds: [hunter.id, target.id],
          hunterIds: [hunter.id],
          targetIds: [target.id],
          phaseLabel,
          ignitionText: `${hunter.name} swore vengeance on ${target.name} for ${reason}.`,
        });
      }

      if (arc.status === 'active' || arc.status === 'escalating') {
        if (revengeRec || (!target.alive && state.deathLog.some((d) => d.tributeId === target.id && d.killerId === hunter.id))) {
          arc.status = 'resolved';
          arc.heat = clampHeat(Math.max(arc.heat, 92));
          arc.resolvedPhaseLabel = phaseLabel;
          arc.resolutionSummary = `${hunter.name} avenged ${getPronouns(hunter).poss} fallen partner by killing ${target.name}.`;
          addBeatIfNew(
            arc,
            phaseLabel,
            state.dayNumber,
            `Vengeance Complete: ${hunter.name} killed ${target.name} to avenge ${getPronouns(hunter).poss} lost love.`,
            'payoff'
          );
        } else if (!hunter.alive) {
          arc.status = 'tragic';
          arc.resolvedPhaseLabel = phaseLabel;
          arc.resolutionSummary = `${hunter.name} fell before avenging ${getPronouns(hunter).poss} fallen partner against ${target.name}.`;
          addBeatIfNew(
            arc,
            phaseLabel,
            state.dayNumber,
            `${hunter.name} died before reaching ${target.name}, leaving the vengeance unfulfilled.`,
            'tragedy'
          );
        } else if (!target.alive) {
          arc.status = 'resolved';
          arc.resolvedPhaseLabel = phaseLabel;
          arc.resolutionSummary = `${target.name} perished before ${hunter.name} could deliver vengeance personally.`;
          addBeatIfNew(
            arc,
            phaseLabel,
            state.dayNumber,
            `${target.name} fell in the arena, bringing ${hunter.name}'s manhunt to an end.`,
            'milestone'
          );
        } else {
          // Both still alive: escalate heat steadily each cycle
          arc.heat = clampHeat(arc.heat + 4);
          if (arc.heat >= 65) arc.status = 'escalating';
        }
      }
      refreshArcNamesAndEffects(state, arc);
    }
  }

  // 2. BLOOD FEUDS & RIVALRIES (high-priority or mutual hatred)
  const seenRivalryPairs = new Set<string>();
  for (const a of allTributes) {
    for (const h of a.hatedTributes) {
      const b = state.tributes[h.targetId];
      if (!b || a.id === b.id) continue;
      const pKey = pairKey(a.id, b.id);
      if (coveredRevengePairs.has(pKey) || seenRivalryPairs.has(pKey)) continue;
      seenRivalryPairs.add(pKey);

      const pAB = getDirectHatePriority(a, b);
      const pBA = getDirectHatePriority(b, a);
      const mutual = pAB > 0 && pBA > 0;
      const maxPrio = Math.max(pAB, pBA);
      const reasonsA = findDirectHateReasons(a, b.id);
      const reasonsB = findDirectHateReasons(b, a.id);
      const totalReasons = reasonsA.length + reasonsB.length;

      // Track notable rivalries (priority >= 2, mutual hatred, or 2+ grievances)
      const isNotable = maxPrio >= 2 || mutual || totalReasons >= 2;
      const key = `rivalry:${pKey}`;
      let arc = getArcByKey(state, key);

      if (!arc && isNotable && a.alive && b.alive) {
        const hunters: string[] = [];
        const targets: string[] = [];
        if (pAB > 0) {
          hunters.push(a.id);
          targets.push(b.id);
        }
        if (pBA > 0) {
          hunters.push(b.id);
          targets.push(a.id);
        }
        const leadReason = reasonsA[0] || reasonsB[0] || 'bad blood';
        const baseHeat =
          32 +
          maxPrio * 10 +
          (mutual ? 16 : 0) +
          Math.min(14, (totalReasons - 1) * 7) +
          (a.hasCapitolBounty || b.hasCapitolBounty ? 10 : 0);
        arc = createArc(state, {
          key,
          category: 'rivalry',
          title: mutual
            ? `Mutual Rivalry: ${a.name} vs. ${b.name}`
            : `Blood Feud: ${a.name} vs. ${b.name}`,
          subtitle: mutual
            ? `Bitter hostility on both sides (${leadReason})`
            : `${pAB >= pBA ? a.name : b.name} targets ${pAB >= pBA ? b.name : a.name} over ${leadReason}`,
          heat: baseHeat,
          tributeIds: [a.id, b.id],
          hunterIds: hunters,
          targetIds: targets,
          phaseLabel,
          ignitionText: mutual
            ? `Bad blood ignited between ${a.name} and ${b.name} (${leadReason}).`
            : `${pAB >= pBA ? a.name : b.name} grew bitter toward ${pAB >= pBA ? b.name : a.name} for ${leadReason}.`,
        });
      }

      if (arc && (arc.status === 'active' || arc.status === 'escalating')) {
        // Keep hunters/targets up to date if hatred became mutual
        const hunters: string[] = [];
        const targets: string[] = [];
        if (pAB > 0) {
          hunters.push(a.id);
          targets.push(b.id);
        }
        if (pBA > 0) {
          hunters.push(b.id);
          targets.push(a.id);
        }
        if (hunters.length > 0) arc.hunterIds = Array.from(new Set(hunters));
        if (targets.length > 0) arc.targetIds = Array.from(new Set(targets));

        if (!a.alive || !b.alive) {
          const killerOfA = !a.alive
            ? state.deathLog.find((d) => d.tributeId === a.id)?.killerId
            : undefined;
          const killerOfB = !b.alive
            ? state.deathLog.find((d) => d.tributeId === b.id)?.killerId
            : undefined;
          if (!a.alive && !b.alive) {
            arc.status = 'tragic';
            arc.resolvedPhaseLabel = phaseLabel;
            arc.resolutionSummary = `Both ${a.name} and ${b.name} perished in the arena.`;
            addBeatIfNew(
              arc,
              phaseLabel,
              state.dayNumber,
              `Both ${a.name} and ${b.name} fell, closing their rivalry.`,
              'tragedy'
            );
          } else if (killerOfA === b.id || killerOfB === a.id) {
            const victor = killerOfA === b.id ? b : a;
            const fallen = victor.id === a.id ? b : a;
            arc.status = 'resolved';
            arc.heat = clampHeat(Math.max(arc.heat, 85));
            arc.resolvedPhaseLabel = phaseLabel;
            arc.resolutionSummary = `${victor.name} ended the rivalry by killing ${fallen.name}.`;
            addBeatIfNew(
              arc,
              phaseLabel,
              state.dayNumber,
              `${victor.name} eliminated rival ${fallen.name}, settling the feud.`,
              'payoff'
            );
          } else {
            const survivor = a.alive ? a : b;
            const fallen = a.alive ? b : a;
            arc.status = 'resolved';
            arc.resolvedPhaseLabel = phaseLabel;
            arc.resolutionSummary = `${fallen.name} died in the arena while ${survivor.name} survived.`;
            addBeatIfNew(
              arc,
              phaseLabel,
              state.dayNumber,
              `${fallen.name} perished elsewhere in the arena, leaving ${survivor.name} as the last rival standing.`,
              'milestone'
            );
          }
        } else if (a.loverId === b.id && b.loverId === a.id) {
          arc.status = 'resolved';
          arc.heat = clampHeat(Math.max(arc.heat, 82));
          arc.resolvedPhaseLabel = phaseLabel;
          arc.resolutionSummary = `Enemies turned lovers—${a.name} and ${b.name} fell in love!`;
          addBeatIfNew(
            arc,
            phaseLabel,
            state.dayNumber,
            `Plot Twist: former rivals ${a.name} and ${b.name} became romantic partners!`,
            'payoff'
          );
        } else {
          if (mutual && !arc.title.startsWith('Sworn Nemeses') && !arc.title.startsWith('Mutual')) {
            arc.title = `Mutual Rivalry: ${a.name} vs. ${b.name}`;
            arc.heat = clampHeat(arc.heat + 12);
            addBeatIfNew(
              arc,
              phaseLabel,
              state.dayNumber,
              `The hatred became mutual between ${a.name} and ${b.name}.`,
              'escalation'
            );
          } else {
            arc.heat = clampHeat(arc.heat + 2);
          }
          if (arc.heat >= 65) arc.status = 'escalating';
        }
        refreshArcNamesAndEffects(state, arc);
      }
    }
  }

  // 3. BETRAYAL FALLOUT ARCS (betrayals with living aftermath or major casualties)
  for (const bRec of state.betrayalHistory) {
    const betrayer = state.tributes[bRec.betrayerId];
    if (!betrayer) continue;
    const targetIds = bRec.targetIds.filter((id) => id !== betrayer.id);
    const aliveTargets = targetIds.filter((id) => state.tributes[id]?.alive);
    const deathCount = bRec.deaths?.length ?? 0;

    // Track if betrayer AND at least one target survived (live manhunt!), OR lethal betrayal (2+ deaths)
    const key = `betrayal:${bRec.id}`;
    let arc = getArcByKey(state, key);

    if (!arc && ((betrayer.alive && aliveTargets.length > 0) || deathCount >= 2)) {
      const involvedIds = [betrayer.id, ...targetIds.slice(0, 4)];
      const baseHeat = 48 + Math.min(28, deathCount * 14) + (aliveTargets.length > 0 ? 12 : 0);
      arc = createArc(state, {
        key,
        category: 'betrayal',
        title:
          aliveTargets.length > 0
            ? `Betrayal Fallout: ${betrayer.name}'s Turncoat Trail`
            : `Midnight Treachery: ${betrayer.name}`,
        subtitle: bRec.summary,
        heat: baseHeat,
        tributeIds: involvedIds,
        hunterIds: aliveTargets,
        targetIds: [betrayer.id],
        phaseLabel: bRec.phaseLabel || phaseLabel,
        ignitionText: bRec.summary,
      });
    }

    if (arc && (arc.status === 'active' || arc.status === 'escalating')) {
      const stillAliveTargets = targetIds.filter((id) => state.tributes[id]?.alive);
      arc.hunterIds = stillAliveTargets;
      arc.targetIds = betrayer.alive ? [betrayer.id] : [];

      if (!betrayer.alive) {
        const killerDeath = state.deathLog.find((d) => d.tributeId === betrayer.id);
        const avengedByTarget = Boolean(
          killerDeath?.killerId && targetIds.includes(killerDeath.killerId)
        );
        arc.status = avengedByTarget ? 'resolved' : 'tragic';
        arc.heat = clampHeat(Math.max(arc.heat, 80));
        arc.resolvedPhaseLabel = phaseLabel;
        arc.resolutionSummary = avengedByTarget
          ? `Justice served—betrayed ally ${killerDeath?.killerName} hunted down and killed ${betrayer.name}!`
          : `Turncoat ${betrayer.name} met ${getPronouns(betrayer).poss} end in the arena.`;
        addBeatIfNew(
          arc,
          phaseLabel,
          state.dayNumber,
          arc.resolutionSummary,
          avengedByTarget ? 'payoff' : 'milestone'
        );
      } else if (stillAliveTargets.length === 0 && targetIds.length > 0) {
        arc.status = 'resolved';
        arc.resolvedPhaseLabel = phaseLabel;
        arc.resolutionSummary = `None of ${betrayer.name}'s betrayed former allies remain alive.`;
        addBeatIfNew(
          arc,
          phaseLabel,
          state.dayNumber,
          `${betrayer.name} outlived every betrayed former ally.`,
          'milestone'
        );
      } else if (betrayer.alive && stillAliveTargets.length > 0) {
        arc.heat = clampHeat(arc.heat + 3);
        if (arc.heat >= 65) arc.status = 'escalating';
      }
      refreshArcNamesAndEffects(state, arc);
    }
  }

  // 4. STAR-CROSSED LOVERS & SECRET AFFAIRS
  for (const rom of state.romanceHistory) {
    const memberIds =
      rom.allMemberIds && rom.allMemberIds.length >= 2
        ? rom.allMemberIds
        : [rom.tributeAId, rom.tributeBId];
    const hasDrama =
      Boolean(rom.specialScenarios && rom.specialScenarios.length > 0) ||
      Boolean(rom.startedAsSecretAffair || rom.isSecretAffair) ||
      rom.districtA !== rom.districtB ||
      rom.intimateCount >= 2;

    const key = `romance:${rom.id}`;
    let arc = getArcByKey(state, key);

    if (!arc && hasDrama) {
      const names = memberIds
        .map((id) => state.tributes[id]?.name)
        .filter((n): n is string => Boolean(n));
      const label =
        rom.isSecretAffair || rom.startedAsSecretAffair
          ? `Secret Affair: ${formatNameList(names)}`
          : rom.specialScenarios && rom.specialScenarios.length > 0
          ? `${rom.specialScenarios[0].label}: ${formatNameList(names)}`
          : `Star-Crossed Lovers: ${formatNameList(names)}`;
      const subtitle =
        rom.isSecretAffair
          ? 'A hidden romance threatening to tear their team apart'
          : rom.specialScenarios && rom.specialScenarios.length > 0
          ? rom.specialScenarios[0].detail
          : `Cross-district romance spanning District ${rom.districtA} and District ${rom.districtB}`;
      const baseHeat =
        42 +
        (rom.isSecretAffair ? 18 : 0) +
        (rom.specialScenarios ? Math.min(20, rom.specialScenarios.length * 14) : 0) +
        (rom.districtA !== rom.districtB ? 8 : 0);
      arc = createArc(state, {
        key,
        category: 'romance',
        title: label,
        subtitle,
        heat: baseHeat,
        tributeIds: memberIds,
        phaseLabel: rom.startedPhaseLabel || phaseLabel,
        ignitionText: `${formatNameList(names)} began a romance (${subtitle}).`,
      });
    }

    if (arc && (arc.status === 'active' || arc.status === 'escalating')) {
      if (rom.revealedPhaseLabel && !arc.broadcastedMilestones.includes('affair_revealed')) {
        arc.broadcastedMilestones.push('affair_revealed');
        arc.heat = clampHeat(arc.heat + 16);
        addBeatIfNew(
          arc,
          rom.revealedPhaseLabel,
          state.dayNumber,
          `Exposed! Their secret affair came to light (${rom.revealedReason ?? 'discovered'}).`,
          'escalation'
        );
      }

      if (!rom.isCurrent) {
        const isTragic = rom.endedReason === 'death';
        arc.status = isTragic ? 'tragic' : 'resolved';
        arc.resolvedPhaseLabel = rom.endedPhaseLabel ?? phaseLabel;
        arc.resolutionSummary =
          rom.endedReason === 'death'
            ? `Tragedy struck—death tore the romance apart.`
            : rom.endedReason === 'cheated'
            ? `Shattered by infidelity.`
            : `The romance came to an end.`;
        addBeatIfNew(
          arc,
          arc.resolvedPhaseLabel,
          state.dayNumber,
          arc.resolutionSummary,
          isTragic ? 'tragedy' : 'milestone'
        );
      } else {
        // Still going strong!
        arc.heat = clampHeat(arc.heat + 2);
        if (arc.heat >= 65) arc.status = 'escalating';
      }
      refreshArcNamesAndEffects(state, arc);
    }
  }

  // 5. POWER ALLIANCES (large or dominant teams)
  for (const team of Object.values(state.teams)) {
    const aliveMembers = team.memberIds
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive));
    if (aliveMembers.length < 3) continue;
    const totalKills = aliveMembers.reduce((sum, m) => sum + m.kills, 0);
    const wonBloodbath = aliveMembers.some((m) => m.stats.wonBloodbathFullLoot);
    if (!wonBloodbath && totalKills < 3 && state.dayNumber < 3) continue;

    const leader = state.tributes[team.leaderId] ?? aliveMembers[0];
    const key = `alliance:${team.id}`;
    let arc = getArcByKey(state, key);
    if (!arc) {
      arc = createArc(state, {
        key,
        category: 'alliance',
        title: `Power Alliance: Team ${leader.name}`,
        subtitle: `${aliveMembers.length}-tribute faction dominating the arena (${totalKills} combined kills)`,
        heat: 42 + Math.min(28, aliveMembers.length * 4 + totalKills * 4),
        tributeIds: aliveMembers.map((m) => m.id),
        phaseLabel,
        ignitionText: `Team ${leader.name} emerged as a dominant ${aliveMembers.length}-member power bloc.`,
      });
    } else if (arc.status === 'active' || arc.status === 'escalating') {
      arc.tributeIds = Array.from(new Set([...arc.tributeIds, ...aliveMembers.map((m) => m.id)]));
      arc.title = `Power Alliance: Team ${leader.name}`;
      arc.subtitle = `${aliveMembers.length} active members · ${totalKills} combined kills`;
      arc.heat = clampHeat(Math.max(arc.heat, 40 + aliveMembers.length * 4 + totalKills * 5));
      if (arc.heat >= 65) arc.status = 'escalating';
    }
    refreshArcNamesAndEffects(state, arc);
  }

  // Resolve any alliance arcs whose team dissolved or fell below 2 living members
  for (const arc of ensureStore(state)) {
    if (arc.category !== 'alliance') continue;
    if (arc.status !== 'active' && arc.status !== 'escalating') continue;
    const teamId = arc.key.replace(/^alliance:/, '');
    const team = state.teams[teamId];
    const aliveInTeam = team
      ? team.memberIds.filter((id) => state.tributes[id]?.alive).length
      : 0;
    if (!team || aliveInTeam < 2) {
      arc.status = 'resolved';
      arc.resolvedPhaseLabel = phaseLabel;
      arc.resolutionSummary =
        aliveInTeam === 1
          ? `The alliance fractured, leaving a lone survivor standing.`
          : `The dominant alliance finally collapsed.`;
      addBeatIfNew(arc, phaseLabel, state.dayNumber, arc.resolutionSummary, 'milestone');
      refreshArcNamesAndEffects(state, arc);
    }
  }

  // 6. APEX KILL STREAKS & CAPITOL BOUNTY MANHUNTS
  for (const t of allTributes) {
    const qualifies = t.kills >= 3 || Boolean(t.hasCapitolBounty);
    const key = `streak:${t.id}`;
    let arc = getArcByKey(state, key);

    if (!arc && qualifies && t.alive) {
      const isBounty = Boolean(t.hasCapitolBounty);
      arc = createArc(state, {
        key,
        category: 'streak',
        title: isBounty
          ? `Capitol Manhunt: ${t.name}`
          : `Apex Predator: ${t.name}`,
        subtitle: isBounty
          ? `Marked with a Capitol Bounty (${t.capitolBountyReason ?? 'priority target'})`
          : `Tearing through the arena with ${t.kills} kills`,
        heat: isBounty ? 68 : 48 + Math.min(35, (t.kills - 2) * 11),
        tributeIds: [t.id],
        targetIds: isBounty ? [t.id] : undefined,
        phaseLabel,
        ignitionText: isBounty
          ? `The Capitol placed a high-stakes bounty on ${t.name}.`
          : `${t.name} ignited a terrifying arena kill streak (${t.kills} kills).`,
      });
    }

    if (arc && (arc.status === 'active' || arc.status === 'escalating')) {
      if (!t.alive) {
        const death = state.deathLog.find((d) => d.tributeId === t.id);
        arc.status = 'resolved';
        arc.heat = clampHeat(Math.max(arc.heat, 82));
        arc.resolvedPhaseLabel = phaseLabel;
        arc.resolutionSummary = death?.killerName
          ? `Giant Slain: ${death.killerName} finally brought down ${t.name} (${t.kills} kills).`
          : `${t.name}'s reign ended in the arena (${t.kills} kills).`;
        addBeatIfNew(arc, phaseLabel, state.dayNumber, arc.resolutionSummary, 'payoff');
      } else {
        const prevKillsMilestone = arc.broadcastedMilestones.includes('kills_5');
        arc.subtitle = t.hasCapitolBounty
          ? `Capitol Bounty active · ${t.kills} kills`
          : `Deadly momentum · ${t.kills} kills`;
        arc.heat = clampHeat(
          Math.max(
            arc.heat,
            (t.hasCapitolBounty ? 70 : 45) + Math.min(40, Math.max(0, t.kills - 2) * 10)
          )
        );
        if (t.kills >= 5 && !prevKillsMilestone) {
          arc.broadcastedMilestones.push('kills_5');
          arc.title = `Unstoppable Force: ${t.name}`;
          addBeatIfNew(
            arc,
            phaseLabel,
            state.dayNumber,
            `${t.name} reached ${t.kills} kills, becoming the arena's most feared contender.`,
            'milestone'
          );
        }
        if (arc.heat >= 65) arc.status = 'escalating';
      }
      refreshArcNamesAndEffects(state, arc);
    }
  }

  // 6b. UNIVERSAL CONSISTENCY SWEEP: ensure no dead or superseded arc remains active/escalating
  for (const arc of ensureStore(state)) {
    if (arc.status !== 'active' && arc.status !== 'escalating') continue;
    const livingCast = arc.tributeIds
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive));

    if (
      arc.category === 'rivalry' &&
      arc.tributeIds.length === 2 &&
      coveredRevengePairs.has(pairKey(arc.tributeIds[0], arc.tributeIds[1]))
    ) {
      arc.status = 'resolved';
      arc.resolvedPhaseLabel = phaseLabel;
      arc.resolutionSummary = `Escalated into a full Vengeance Hunt.`;
      refreshArcNamesAndEffects(state, arc);
      continue;
    }

    const minLiving = arc.category === 'streak' ? 1 : 2;
    if (livingCast.length < minLiving) {
      const deadCast = arc.tributeIds
        .map((id) => state.tributes[id])
        .filter((t): t is TributeState => Boolean(t && !t.alive));
      const killerMatched =
        livingCast.length === 1 &&
        deadCast.some((dead) => {
          const death = state.deathLog.find((d) => d.tributeId === dead.id);
          return death?.killerId === livingCast[0].id;
        });

      arc.status = killerMatched
        ? 'resolved'
        : livingCast.length === 0
        ? 'tragic'
        : arc.category === 'romance'
        ? 'tragic'
        : 'resolved';
      arc.resolvedPhaseLabel = phaseLabel;
      if (!arc.resolutionSummary) {
        if (killerMatched && livingCast[0] && deadCast[0]) {
          arc.resolutionSummary = `${livingCast[0].name} settled the score by eliminating ${deadCast[0].name}.`;
        } else if (livingCast.length === 0) {
          arc.resolutionSummary = `All participants fell in the arena, bringing this storyline to a tragic close.`;
        } else {
          arc.resolutionSummary = `Casualties in the arena brought this storyline to an end.`;
        }
      }
      addBeatIfNew(
        arc,
        phaseLabel,
        state.dayNumber,
        arc.resolutionSummary,
        arc.status === 'tragic' ? 'tragedy' : 'milestone'
      );
      refreshArcNamesAndEffects(state, arc);
    }
  }

  // 7. MILESTONE CAPITOL BROADCAST ALERTS & HOT-STORYLINE SPONSOR BUZZ PAYOUTS
  let broadcastsThisPhase = 0;
  const maxBroadcastsPerPhase = 2;

  const activeArcsSorted = ensureStore(state)
    .filter((a) => a.status === 'active' || a.status === 'escalating')
    .sort((a, b) => b.heat - a.heat);

  for (const arc of activeArcsSorted) {
    refreshArcNamesAndEffects(state, arc);
    const livingCast = arc.tributeIds
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive));
    if (livingCast.length === 0) continue;

    // Milestone Broadcast: Prime Time (heat >= 60)
    if (
      arc.heatTier === 'prime_time' &&
      !arc.broadcastedMilestones.includes('prime_time')
    ) {
      arc.broadcastedMilestones.push('prime_time');
      if (allowBroadcasts) {
        for (const m of livingCast) {
          m.spotlightPopularityBonus = (m.spotlightPopularityBonus ?? 0) + 1;
          m.donationFund = (m.donationFund ?? 0) + 1;
          m.stats.totalDonationFunds = (m.stats.totalDonationFunds ?? 0) + 1;
          updateTributePeaks(state, m);
        }
        arc.totalSponsorBuzzAwarded =
          Math.round((arc.totalSponsorBuzzAwarded + livingCast.length) * 10) / 10;
      }
      addBeatIfNew(
        arc,
        phaseLabel,
        state.dayNumber,
        allowBroadcasts
          ? `Prime-Time Storyline: Capitol viewers locked onto this arc (+1 popularity & sponsor buzz).`
          : `Prime-Time Storyline: Capitol viewers locked onto this arc.`,
        'milestone'
      );
      if (allowBroadcasts && broadcastsThisPhase < maxBroadcastsPerPhase) {
        broadcastsThisPhase += 1;
        logs.push({
          id: nextStoryId('log'),
          category: 'sponsor',
          text: `Capitol Broadcast — Prime-Time Storyline: "${arc.title}" has viewers glued to their screens! (${formatTributeNames(livingCast)} ${pv(livingCast, 'gains', 'gain')} +1 popularity and +1 sponsor fund.)`,
          involvedIds: livingCast.map((m) => m.id),
        });
      }
    }

    // Milestone Broadcast: Capitol Obsession (heat >= 85)
    if (
      arc.heatTier === 'capitol_obsession' &&
      !arc.broadcastedMilestones.includes('capitol_obsession')
    ) {
      arc.broadcastedMilestones.push('capitol_obsession');
      if (allowBroadcasts) {
        for (const m of livingCast) {
          m.spotlightPopularityBonus = (m.spotlightPopularityBonus ?? 0) + 2;
          m.donationFund = (m.donationFund ?? 0) + 2;
          m.stats.totalDonationFunds = (m.stats.totalDonationFunds ?? 0) + 2;
          updateTributePeaks(state, m);
        }
        arc.totalSponsorBuzzAwarded =
          Math.round((arc.totalSponsorBuzzAwarded + livingCast.length * 2) * 10) / 10;
      }
      addBeatIfNew(
        arc,
        phaseLabel,
        state.dayNumber,
        allowBroadcasts
          ? `Capitol Obsession: Every broadcast in Panem is tracking this storyline (+2 popularity & sponsor surge).`
          : `Capitol Obsession: Every broadcast in Panem is tracking this storyline.`,
        'milestone'
      );
      if (allowBroadcasts && broadcastsThisPhase < maxBroadcastsPerPhase) {
        broadcastsThisPhase += 1;
        logs.push({
          id: nextStoryId('log'),
          category: 'sponsor',
          text: `Capitol Broadcast — Capitol Obsession: "${arc.title}" dominates every screen in Panem as sponsor stakes surge! (${formatTributeNames(livingCast)} ${pv(livingCast, 'gains', 'gain')} +2 popularity and +2 sponsor fund.)`,
          involvedIds: livingCast.map((m) => m.id),
        });
      }
    } else if (awardPhaseBuzz) {
      // Ongoing per-turn sponsor buzz while burning hot
      const perMemberFund =
        arc.heatTier === 'capitol_obsession'
          ? 1.0
          : arc.heatTier === 'prime_time'
          ? 0.5
          : 0;
      if (perMemberFund > 0) {
        for (const m of livingCast) {
          m.donationFund = (m.donationFund ?? 0) + perMemberFund;
          m.stats.totalDonationFunds =
            (m.stats.totalDonationFunds ?? 0) + perMemberFund;
          updateTributePeaks(state, m);
        }
        arc.totalSponsorBuzzAwarded =
          Math.round(
            (arc.totalSponsorBuzzAwarded + livingCast.length * perMemberFund) * 10
          ) / 10;
      }
    }
  }
}

export function buildStorylinesSnapshot(state: EngineState): StorylineArc[] {
  const list = ensureStore(state);
  const rankStatus = (s: StorylineStatus): number => {
    if (s === 'escalating') return 0;
    if (s === 'active') return 1;
    if (s === 'resolved') return 2;
    return 3;
  };
  return [...list]
    .sort((a, b) => {
      const rs = rankStatus(a.status) - rankStatus(b.status);
      if (rs !== 0) return rs;
      if (b.heat !== a.heat) return b.heat - a.heat;
      return b.lastUpdatedDay - a.lastUpdatedDay;
    })
    .slice(0, 40)
    .map((arc) => ({
      ...arc,
      tributeIds: [...arc.tributeIds],
      tributeNames: [...arc.tributeNames],
      hunterIds: arc.hunterIds ? [...arc.hunterIds] : undefined,
      targetIds: arc.targetIds ? [...arc.targetIds] : undefined,
      broadcastedMilestones: [...arc.broadcastedMilestones],
      activeEffects: [...arc.activeEffects],
      beats: arc.beats.map((b) => ({ ...b })),
    }));
}
