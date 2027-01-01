import {
  ArenaThemeId,
  LocationId,
  BetrayalCheatingTargetInfo,
  BetrayalRecord,
  EngineState,
  HateEntry,
  HateReasonKind,
  LogEntry,
  RomanceRecord,
  RomanceSpecialScenario,
  SecretAffairState,
  TeamState,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme, getThemeLocationNarrative } from './arenaThemes';
import { isCapitolSiegeMode } from './capitolSiegeSystem';
import {
  addVengefulTarget,
  BLOOD_OATH_ACCOMPLICE_JOIN_CHANCE,
  BLOOD_OATH_BETRAYAL_MULTIPLIER,
  formatBloodOathLabel,
  getLivingBloodOathPartner,
  getLivingBloodOathPartnerOnTeam,
  hasEvolvingTrait,
  isBloodOathPair,
  recordBetrayalPersonalKill,
  recordPersuasionSuccess,
  triggerHeartbrokenFromWhirlwindRomance,
} from './dynamicDramaEngine';
import {
  addStationSuspicion,
  getArcticThingExposureMultiplier,
  getDirectedArcticSuspicion,
  getEffectiveTeamSizeCap,
  isArcticClearedHuman,
  isUnexposedThing,
} from './specialBiomeSystems';
import {
  ensureComicWorldState,
  getEffectiveLanternCorps,
  getLanternCorpsDisplayMeta,
  getTruthDetectionRelic,
  isGreenLanternCorpsTeamsMode,
} from './comicSystems';
import {
  addFoodToTribute,
  addWaterToTribute,
  dissolveTeamIfSingle,
  electNewTeamLeader,
  endTeamRecord,
  getAccidentalInjuryHateChance,
  getProtectedSameDistrictPartner,
  getTeamMembers,
  isCriticallyIncapacitated,
  isSameDistrictCoVictorProtected,
  killTribute,
  nextId,
  recalculateStats,
  recordBadDeed,
  recordGoodDeed,
  recordTeamFormed,
  recordTeamLeaderChange,
  recordTeamMembershipEvent,
  registerSupplyMutinyRunner,
  stealFoodAndWaterFromCamp,
} from './injuriesAndNeeds';
import {
  chooseEncounterDecision,
  deduplicateHateReasons,
  formatHateReasonsList,
  formatNameList,
  formatTributeNames,
  generateKillBlowMessage,
  getChaseEscapeProbability,
  getEffectiveMorality,
  getEffectiveStealthProbability,
  getEncounterDecisionOdds,
  getPersuasionProbability,
  getPronouns,
  getSpareProbability,
  getTributePersuasionProbability,
  isSuperEvil,
  pickRandom,
  pv,
  rollChance,
  v,
} from './weaponsAndText';
import {
  awardCombinedSponsorSpotlight,
  awardSponsorSpotlight,
  recordAffairStat,
  recordBadDeedCommitted,
  recordBreakupInitiated,
  recordSparedBy,
  recordSuccessfulPersuasion,
  updateTributePeaks,
} from './trophies';

export function canRestrainForExecution(
  remainingCount: number,
  condemnedCount: number
): boolean {
  return condemnedCount > 0 && remainingCount > 2 * condemnedCount;
}

export function recordLifeDebt(victim: TributeState, sparer: TributeState): void {
  recordSparedBy(victim, sparer.name);
  if (victim.id !== sparer.id && !victim.sparedByIds.includes(sparer.id)) {
    victim.sparedByIds.push(sparer.id);
  }
}

export function getPartnerIds(t: TributeState): string[] {
  if (t.loverIds && t.loverIds.length > 0) return t.loverIds;
  return t.loverId ? [t.loverId] : [];
}

export function syncLoverId(t: TributeState): void {
  if (!t.loverIds) {
    t.loverIds = t.loverId ? [t.loverId] : [];
  }
  const unique: string[] = [];
  for (const id of t.loverIds) {
    if (id && id !== t.id && !unique.includes(id)) {
      unique.push(id);
    }
  }
  t.loverIds = unique;
  t.loverId = unique[0] ?? null;
}

export function getLivingPartners(state: EngineState, t: TributeState): TributeState[] {
  return getPartnerIds(t)
    .map((id) => state.tributes[id])
    .filter((p): p is TributeState => Boolean(p && p.alive));
}

export function hasLivingPartner(state: EngineState, t: TributeState): boolean {
  return getLivingPartners(state, t).length > 0;
}

export function isInRomanceWith(a: TributeState, b: TributeState): boolean {
  return getPartnerIds(a).includes(b.id) && getPartnerIds(b).includes(a.id);
}

export function addRomanticLink(a: TributeState, b: TributeState): void {
  if (a.id === b.id) return;
  if (!a.loverIds) a.loverIds = a.loverId ? [a.loverId] : [];
  if (!b.loverIds) b.loverIds = b.loverId ? [b.loverId] : [];
  if (!a.loverIds.includes(b.id)) a.loverIds.push(b.id);
  if (!b.loverIds.includes(a.id)) b.loverIds.push(a.id);
  syncLoverId(a);
  syncLoverId(b);
  a.wasEverInRomance = true;
  b.wasEverInRomance = true;
  // If they already share a Blood Oath / Protective Pact, rename the romantic bond to Whirlwind Romance!
  if (a.bloodOathPartnerId === b.id && b.bloodOathPartnerId === a.id) {
    a.bloodOathKind = 'whirlwind_romance';
    b.bloodOathKind = 'whirlwind_romance';
  }
}

export function removeRomanticLink(a: TributeState, b: TributeState): void {
  if (!a.loverIds) a.loverIds = a.loverId ? [a.loverId] : [];
  if (!b.loverIds) b.loverIds = b.loverId ? [b.loverId] : [];
  a.loverIds = a.loverIds.filter((id) => id !== b.id);
  b.loverIds = b.loverIds.filter((id) => id !== a.id);
  syncLoverId(a);
  syncLoverId(b);
}

export function getRomanceMemberIds(r: RomanceRecord): string[] {
  if (r.memberIds && r.memberIds.length > 0) return r.memberIds;
  return [r.tributeAId, r.tributeBId];
}

export function findActiveRomanceForTribute(
  state: EngineState,
  tributeId: string
): RomanceRecord | undefined {
  return state.romanceHistory.find((r) => {
    if (!r.isCurrent || r.isSecretAffair) return false;
    return getRomanceMemberIds(r).includes(tributeId);
  });
}

export function incrementRomanceIntimacy(
  rom: RomanceRecord | undefined,
  participants: TributeState[]
): void {
  if (!rom) return;
  if (!rom.memberIntimateCounts) {
    rom.memberIntimateCounts = {};
    const existingIds = getRomanceMemberIds(rom);
    for (const id of existingIds) {
      rom.memberIntimateCounts[id] = rom.intimateCount;
    }
  }
  rom.intimateCount += 1;
  for (const p of participants) {
    rom.memberIntimateCounts[p.id] = (rom.memberIntimateCounts[p.id] ?? 0) + 1;
  }
}

export function createOfficialRomanceRecord(
  a: TributeState,
  b: TributeState,
  startedPhaseLabel: string,
  initialIntimateCount: number,
  extra?: Partial<RomanceRecord>
): RomanceRecord {
  const memberIntimateCounts: Record<string, number> = {
    [a.id]: initialIntimateCount,
    [b.id]: initialIntimateCount,
  };
  return {
    id: nextId('rom'),
    tributeAId: a.id,
    tributeAName: a.name,
    districtA: a.district,
    tributeBId: b.id,
    tributeBName: b.name,
    districtB: b.district,
    memberIds: [a.id, b.id],
    allMemberIds: [a.id, b.id],
    allMemberNames: [a.name, b.name],
    allMemberDistricts: [a.district, b.district],
    maxMemberCount: 2,
    memberIntimateCounts,
    startedPhaseLabel,
    endedPhaseLabel: null,
    isCurrent: true,
    endedReason: null,
    intimateCount: initialIntimateCount,
    ...extra,
  };
}

export function removeTributeFromActiveRomance(
  state: EngineState,
  leaver: TributeState,
  phaseLabel: string,
  kind: 'left' | 'kicked_out',
  detail: string,
  endedReason: RomanceRecord['endedReason'],
  logs?: LogEntry[]
): { remainingPartners: TributeState[]; romanceContinued: boolean } {
  const partners = getLivingPartners(state, leaver);

  // Trigger Heartbroken trait if a Whirlwind Romance ends via cheating or breakup
  if (
    endedReason === 'cheated' ||
    endedReason === 'attempted_cheating' ||
    endedReason === 'breakup'
  ) {
    for (const p of partners) {
      const isWhirlwindPair =
        (leaver.bloodOathPartnerId === p.id || p.bloodOathPartnerId === leaver.id) &&
        (leaver.bloodOathKind === 'whirlwind_romance' || p.bloodOathKind === 'whirlwind_romance');
      if (!isWhirlwindPair) continue;
      const targetLogs =
        logs ?? (state.pendingCharacterLogs ?? (state.pendingCharacterLogs = []));
      if (endedReason === 'cheated' || endedReason === 'attempted_cheating') {
        const victim = kind === 'left' ? leaver : p;
        const offender = victim.id === leaver.id ? p : leaver;
        triggerHeartbrokenFromWhirlwindRomance(
          state,
          victim,
          offender,
          'cheated',
          targetLogs,
          phaseLabel,
          true
        );
      } else {
        // Breakup: whoever was dumped (or remaining partner when leaver walked out) becomes Heartbroken
        const victim = kind === 'kicked_out' ? leaver : p;
        const breaker = victim.id === leaver.id ? p : leaver;
        triggerHeartbrokenFromWhirlwindRomance(
          state,
          victim,
          breaker,
          'breakup',
          targetLogs,
          phaseLabel,
          true
        );
      }
      // Clear any remaining Whirlwind Romance blood-oath link cleanly
      if (leaver.bloodOathPartnerId === p.id && leaver.bloodOathKind === 'whirlwind_romance') {
        leaver.bloodOathPartnerId = null;
        leaver.bloodOathKind = undefined;
      }
      if (p.bloodOathPartnerId === leaver.id && p.bloodOathKind === 'whirlwind_romance') {
        p.bloodOathPartnerId = null;
        p.bloodOathKind = undefined;
      }
    }
  }

  for (const pid of [...getPartnerIds(leaver)]) {
    const p = state.tributes[pid];
    if (p) {
      removeRomanticLink(leaver, p);
    }
  }
  leaver.loverIds = [];
  leaver.loverId = null;

  const rom = findActiveRomanceForTribute(state, leaver.id);
  if (!rom) {
    return { remainingPartners: partners, romanceContinued: partners.length >= 2 };
  }

  const prevIds = getRomanceMemberIds(rom);
  const remainingLivingIds = prevIds.filter(
    (id) => id !== leaver.id && state.tributes[id]?.alive
  );
  if (remainingLivingIds.length >= 2) {
    rom.memberIds = remainingLivingIds;
    if (!rom.membershipEvents) rom.membershipEvents = [];
    rom.membershipEvents.push({
      phaseLabel,
      kind,
      tributeId: leaver.id,
      tributeName: leaver.name,
      district: leaver.district,
      detail,
    });
    return {
      remainingPartners: remainingLivingIds
        .map((id) => state.tributes[id])
        .filter((t): t is TributeState => Boolean(t && t.alive)),
      romanceContinued: true,
    };
  }

  // Fewer than 2 living members remain -> end the romance cleanly
  for (const rid of remainingLivingIds) {
    const rem = state.tributes[rid];
    if (rem) {
      rem.loverIds = rem.loverIds.filter((id) => !prevIds.includes(id));
      syncLoverId(rem);
    }
  }
  if ((rom.maxMemberCount ?? 2) > 2) {
    rom.memberIds = remainingLivingIds;
    if (!rom.membershipEvents) rom.membershipEvents = [];
    rom.membershipEvents.push({
      phaseLabel,
      kind,
      tributeId: leaver.id,
      tributeName: leaver.name,
      district: leaver.district,
      detail,
    });
  }
  rom.isCurrent = false;
  rom.endedReason = endedReason;
  rom.endedPhaseLabel = phaseLabel;
  rom.endedDetail = detail;
  return {
    remainingPartners: remainingLivingIds
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive)),
    romanceContinued: false,
  };
}

export function awardLoverKillerRomanceSpotlightIfApplicable(
  state: EngineState,
  a: TributeState,
  b: TributeState,
  logs: LogEntry[],
  rom?: RomanceRecord
): boolean {
  const aKilledBLover = didKillRomanticPartnerOf(a, b);
  const bKilledALover = didKillRomanticPartnerOf(b, a);
  if (!aKilledBLover && !bKilledALover) return false;

  if (rom) {
    const detail =
      aKilledBLover && bKilledALover
        ? `${a.name} and ${b.name} had each previously killed the other's romantic partner`
        : aKilledBLover
        ? `${a.name} had previously killed ${b.name}'s romantic partner`
        : `${b.name} had previously killed ${a.name}'s romantic partner`;
    if (!rom.specialScenarios) rom.specialScenarios = [];
    if (
      rom.specialScenarios.some(
        (sc) => sc.kind === 'with_lover_killer' && sc.detail === detail
      )
    ) {
      return false;
    }
    rom.involvesLoverKiller = true;
    a.stats.inLoverKillerRomance = true;
    b.stats.inLoverKillerRomance = true;
    rom.specialScenarios.push({
      kind: 'with_lover_killer',
      label: "Lover's Killer",
      detail,
    });
  }

  const momentText =
    aKilledBLover && bKilledALover
      ? `The Capitol audience is stunned into frenzy as ${a.name} and ${b.name} fall into a shocking romance despite each having killed the other's previous romantic partner!`
      : aKilledBLover
      ? `The Capitol audience erupts in stunned fascination as ${b.name} enters a romance with ${a.name}—the very tribute who previously killed ${getPronouns(b).poss} romantic partner!`
      : `The Capitol audience erupts in stunned fascination as ${a.name} enters a romance with ${b.name}—the very tribute who previously killed ${getPronouns(a).poss} romantic partner!`;

  awardCombinedSponsorSpotlight(state, [a, b], momentText, logs, [], 3);
  return true;
}

let currentHateClockDay = 1;
let currentHateClockPhaseLabel = 'Day 1';

export function setCurrentHateClock(day: number, phaseLabel: string): void {
  currentHateClockDay = day;
  currentHateClockPhaseLabel = phaseLabel;
}

export function addHate(
  hater: TributeState,
  target: TributeState,
  kind: HateReasonKind,
  reason: string,
  extra?: { accusedCheaterId?: string; accusedAffairPartnerId?: string }
): void {
  if (hater.id === target.id) return;
  const existing = hater.hatedTributes.find(
    (h) =>
      h.targetId === target.id &&
      h.kind === kind &&
      (!extra?.accusedCheaterId ||
        (h.accusedCheaterId === extra.accusedCheaterId &&
          h.accusedAffairPartnerId === extra.accusedAffairPartnerId))
  );
  if (existing) {
    existing.reason = reason;
    if (extra?.accusedCheaterId) existing.accusedCheaterId = extra.accusedCheaterId;
    if (extra?.accusedAffairPartnerId) {
      existing.accusedAffairPartnerId = extra.accusedAffairPartnerId;
    }
  } else {
    hater.hatedTributes.push({
      targetId: target.id,
      kind,
      reason,
      createdDay: kind === 'pre_game_rival' ? 0 : currentHateClockDay,
      createdPhaseLabel: kind === 'pre_game_rival' ? 'Pre-Game' : currentHateClockPhaseLabel,
      ...(extra?.accusedCheaterId ? { accusedCheaterId: extra.accusedCheaterId } : {}),
      ...(extra?.accusedAffairPartnerId
        ? { accusedAffairPartnerId: extra.accusedAffairPartnerId }
        : {}),
    });
  }
}

export function hasHate(hater: TributeState, targetId: string): boolean {
  return hater.hatedTributes.some((h) => h.targetId === targetId);
}

/**
 * Returns hatred priority tier of `hater` toward `target`:
 * 4 = killed romantic partner (highest)
 * 3 = pre-game rivalry
 * 2 = betrayal (betrayed team / partner abandoned team / cheating betrayal)
 * 1 = any other source of hatred (killed ally, tattling, lying, etc.)
 * 0 = no hatred
 */
export function getHatePriority(hater: TributeState, target: TributeState): number {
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
    if (h.kind === 'killed_lover') {
      p = 4;
    } else if (h.kind === 'pre_game_rival') {
      p = 3;
    } else if (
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

export function pickPriorityHater(
  candidates: TributeState[],
  target: TributeState
): TributeState | null {
  let maxPriority = 0;
  const topHaters: TributeState[] = [];
  for (const c of candidates) {
    if (!c.alive || c.id === target.id) continue;
    const p = getHatePriority(c, target);
    if (p <= 0) continue;
    if (p > maxPriority) {
      maxPriority = p;
      topHaters.length = 0;
      topHaters.push(c);
    } else if (p === maxPriority) {
      topHaters.push(c);
    }
  }
  if (topHaters.length === 0) return null;
  return pickRandom(topHaters);
}

export function getHateReasons(hater: TributeState, targetId: string): string[] {
  const matching = hater.hatedTributes.filter((h) => h.targetId === targetId);
  return deduplicateHateReasons(matching);
}

export function formatHateReasonSuffix(
  hater: TributeState,
  targetId: string
): string {
  const reasons = getHateReasons(hater, targetId);
  if (reasons.length === 0) return '';
  return ` for ${formatNameList(reasons)}`;
}

export function distrustsForUnbelievedAffair(
  listener: TributeState,
  speakerId: string
): boolean {
  return listener.hatedTributes.some(
    (h) =>
      h.targetId === speakerId &&
      (h.kind === 'unbelieved_accusation' ||
        (h.kind === 'lied_about_affair' && Boolean(h.accusedCheaterId)))
  );
}

export function exonerateAffairWhistleblowers(
  state: EngineState,
  cheatedOn: TributeState | undefined,
  cheater: TributeState,
  affairPartner: TributeState | undefined,
  logs: LogEntry[]
): void {
  if (!cheatedOn || !cheatedOn.alive) return;
  const matching = cheatedOn.hatedTributes.filter(
    (h) =>
      (h.kind === 'unbelieved_accusation' ||
        (h.kind === 'lied_about_affair' && Boolean(h.accusedCheaterId))) &&
      (h.accusedCheaterId === cheater.id ||
        (!h.accusedCheaterId && h.reason.includes(cheater.name))) &&
      (!h.accusedAffairPartnerId ||
        !affairPartner ||
        h.accusedAffairPartnerId === affairPartner.id)
  );
  if (matching.length === 0) return;

  const matchingSet = new Set(matching);
  cheatedOn.hatedTributes = cheatedOn.hatedTributes.filter((h) => !matchingSet.has(h));

  const seenWhistleblowers = new Set<string>();
  const cp = getPronouns(cheatedOn);
  for (const h of matching) {
    if (seenWhistleblowers.has(h.targetId)) continue;
    seenWhistleblowers.add(h.targetId);
    const whistleblower = state.tributes[h.targetId];
    if (!whistleblower) continue;
    const partnerNote =
      affairPartner && h.accusedAffairPartnerId === affairPartner.id
        ? ` and ${affairPartner.name}`
        : '';
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `${cheatedOn.name} realizes ${whistleblower.name} was telling the truth about ${cheater.name}${partnerNote} all along and lets go of ${cp.poss} grudge against ${whistleblower.name}.`,
      involvedIds: [cheatedOn.id, whistleblower.id, cheater.id],
    });
  }
}

export function handleHerpesTransmission(
  state: EngineState,
  a: TributeState,
  b: TributeState,
  logs: LogEntry[]
): void {
  if (!state.config.herpesEnabled) return;
  if (a.hasHerpes && !b.hasHerpes) {
    b.hasHerpes = true;
    state.achievementFlags = {
      ...(state.achievementFlags ?? {}),
      herpesTransmitted: true,
    };
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `${a.name} passes herpes on to ${b.name}.`,
      involvedIds: [a.id, b.id],
    });
  } else if (b.hasHerpes && !a.hasHerpes) {
    a.hasHerpes = true;
    state.achievementFlags = {
      ...(state.achievementFlags ?? {}),
      herpesTransmitted: true,
    };
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `${b.name} passes herpes on to ${a.name}.`,
      involvedIds: [b.id, a.id],
    });
  }
}

export function handleGroupHerpesTransmission(
  state: EngineState,
  participants: TributeState[],
  logs: LogEntry[]
): void {
  if (!state.config.herpesEnabled || participants.length < 2) return;
  const unique: TributeState[] = [];
  const seen = new Set<string>();
  for (const p of participants) {
    if (p && !seen.has(p.id)) {
      seen.add(p.id);
      unique.push(p);
    }
  }
  const carriers = unique.filter((p) => p.hasHerpes);
  const uninfected = unique.filter((p) => !p.hasHerpes);
  if (carriers.length === 0 || uninfected.length === 0) return;
  for (const u of uninfected) {
    u.hasHerpes = true;
  }
  state.achievementFlags = {
    ...(state.achievementFlags ?? {}),
    herpesTransmitted: true,
  };
  logs.push({
    id: nextId('log'),
    category: 'social',
    text: `${formatTributeNames(carriers)} ${pv(carriers, 'passes', 'pass')} herpes on to ${formatTributeNames(uninfected)}.`,
    involvedIds: [...carriers.map((c) => c.id), ...uninfected.map((u) => u.id)],
  });
}

export function doesHate(hater: TributeState, targetId: string): boolean {
  return hater.hatedTributes.some((h) => h.targetId === targetId);
}

export function getHateEntriesFor(
  hater: TributeState,
  targetId: string
): HateEntry[] {
  return hater.hatedTributes.filter((h) => h.targetId === targetId);
}

export function hasAffairGrudgeAgainst(
  actor: TributeState,
  otherId: string
): boolean {
  if (isInvolvedInAffairAgainst(actor, otherId)) return true;
  return actor.hatedTributes.some(
    (h) =>
      h.targetId === otherId &&
      (h.kind === 'believed_cheating_ex' ||
        h.kind === 'believed_affair_partner' ||
        h.kind === 'attempted_cheating')
  );
}

export function getSecretAffairMemberIds(sa: SecretAffairState): string[] {
  if (sa.memberIds && sa.memberIds.length >= 2) {
    return sa.memberIds;
  }
  return [sa.partnerAId, sa.partnerBId];
}

function getGoodAffairGuiltNote(tributes: TributeState[]): string {
  const goodOnes = tributes.filter((t) => getEffectiveMorality(t) === 'good');
  if (goodOnes.length === 0) return '';
  if (goodOnes.length === 1) {
    const g = goodOnes[0];
    return ` Despite feeling deeply guilty about going against ${getPronouns(g).poss} principles, ${g.name} is overcome with lust.`;
  }
  return ` Despite feeling deeply guilty about going against their principles, ${formatTributeNames(goodOnes)} are overcome with lust.`;
}

function findRomanceRecordForSecretAffair(
  state: EngineState,
  sa: SecretAffairState | undefined
): RomanceRecord | undefined {
  if (!sa) return undefined;
  if (sa.romanceRecordId) {
    const byId = state.romanceHistory.find((r) => r.id === sa.romanceRecordId);
    if (byId) return byId;
  }
  return state.romanceHistory.find(
    (r) =>
      r.isCurrent &&
      r.isSecretAffair &&
      ((r.tributeAId === sa.partnerAId && r.tributeBId === sa.partnerBId) ||
        (r.tributeAId === sa.partnerBId && r.tributeBId === sa.partnerAId))
  );
}

function createSecretAffairRecord(
  state: EngineState,
  team: TeamState,
  partnerA: TributeState,
  partnerB: TributeState,
  phaseLabel: string,
  scenarios?: RomanceSpecialScenario[],
  logs?: LogEntry[]
): SecretAffairState {
  const romId = nextId('rom');
  const romRec: RomanceRecord = {
    id: romId,
    tributeAId: partnerA.id,
    tributeAName: partnerA.name,
    districtA: partnerA.district,
    tributeBId: partnerB.id,
    tributeBName: partnerB.name,
    districtB: partnerB.district,
    memberIds: [partnerA.id, partnerB.id],
    allMemberIds: [partnerA.id, partnerB.id],
    allMemberNames: [partnerA.name, partnerB.name],
    allMemberDistricts: [partnerA.district, partnerB.district],
    maxMemberCount: 2,
    startedPhaseLabel: phaseLabel,
    endedPhaseLabel: null,
    isCurrent: true,
    endedReason: null,
    startedAsSecretAffair: true,
    isSecretAffair: true,
    revealedPhaseLabel: null,
    revealedReason: null,
    intimateCount: 0,
    memberIntimateCounts: { [partnerA.id]: 0, [partnerB.id]: 0 },
    specialScenarios: scenarios && scenarios.length > 0 ? scenarios : undefined,
  };
  state.romanceHistory.push(romRec);
  if (logs) {
    awardLoverKillerRomanceSpotlightIfApplicable(state, partnerA, partnerB, logs, romRec);
  }
  const affairRec: SecretAffairState = {
    id: nextId('affair'),
    teamId: team.id,
    partnerAId: partnerA.id,
    partnerBId: partnerB.id,
    memberIds: [partnerA.id, partnerB.id],
    startedDay: state.dayNumber,
    startedPhaseLabel: phaseLabel,
    silencedWitnessIds: [],
    intimateCount: 0,
    romanceRecordId: romId,
  };
  state.secretAffairs.push(affairRec);
  for (const participant of [partnerA, partnerB]) {
    const partnerIdSet = new Set<string>();
    for (const pid of getPartnerIds(participant)) {
      if (pid !== participant.id && state.tributes[pid]?.alive) {
        partnerIdSet.add(pid);
      }
    }
    let activeAffairCount = 0;
    for (const sa of state.secretAffairs) {
      const mIds = getSecretAffairMemberIds(sa);
      if (!mIds.includes(participant.id)) continue;
      activeAffairCount += 1;
      for (const oid of mIds) {
        if (oid !== participant.id && state.tributes[oid]?.alive) {
          partnerIdSet.add(oid);
        }
      }
    }
    participant.maxConcurrentRomances = Math.max(
      participant.maxConcurrentRomances ?? 0,
      partnerIdSet.size
    );
    if (activeAffairCount >= 1 && partnerIdSet.size >= 3) {
      state.achievementFlags.sidePiece = true;
    }
  }
  return affairRec;
}

function scheduleGoPublicForFreedAffairs(
  state: EngineState,
  freedIds: string[],
  triggerReason?: string
): void {
  const idSet = new Set(freedIds);
  for (const sa of state.secretAffairs) {
    const memberIds = getSecretAffairMemberIds(sa);
    if (memberIds.some((id) => idSet.has(id))) {
      const memberIdSet = new Set(memberIds);
      const members = memberIds
        .map((id) => state.tributes[id])
        .filter((t): t is TributeState => Boolean(t && t.alive));
      if (members.length < 2) continue;
      const stillHasOtherLover = members.some((m) =>
        getLivingPartners(state, m).some((p) => !memberIdSet.has(p.id))
      );
      if (!stillHasOtherLover) {
        sa.goPublicOnDay = state.dayNumber + 1;
        if (triggerReason) {
          sa.goPublicTrigger = triggerReason;
        }
      }
    }
  }
}

function archiveSecretAffairIntimacy(
  state: EngineState,
  sa: SecretAffairState
): void {
  // If linked to a RomanceRecord in state.romanceHistory, intimateCount is already tracked there
  if (sa.romanceRecordId) return;
  const count = sa.intimateCount ?? 0;
  if (count <= 0) return;
  const pA = state.tributes[sa.partnerAId];
  const pB = state.tributes[sa.partnerBId];
  if (!pA || !pB) return;
  if (!state.endedSecretAffairIntimacy) {
    state.endedSecretAffairIntimacy = [];
  }
  state.endedSecretAffairIntimacy.push({
    tributeAId: pA.id,
    tributeAName: pA.name,
    tributeBId: pB.id,
    tributeBName: pB.name,
    count,
  });
}

function recordNightSex(
  hadSexTonightWith: Map<string, string[]> | undefined,
  a: TributeState,
  b: TributeState
): void {
  if (!hadSexTonightWith) return;
  const listA = hadSexTonightWith.get(a.id) ?? [];
  if (!listA.includes(b.name)) listA.push(b.name);
  hadSexTonightWith.set(a.id, listA);

  const listB = hadSexTonightWith.get(b.id) ?? [];
  if (!listB.includes(a.name)) listB.push(a.name);
  hadSexTonightWith.set(b.id, listB);
}

function maybeRollSecretAffairIntimacy(
  state: EngineState,
  affairRec: SecretAffairState,
  partnerA: TributeState,
  partnerB: TributeState,
  cheatedNames: string,
  logs: LogEntry[],
  hadSexTonightWith?: Map<string, string[]>,
  opts?: { spottedByWitness?: boolean }
): boolean {
  const intimacyChance = Math.min(
    1,
    (state.config.horninessChance / 100) * (state.isBloodMoon ? 2 : 1)
  );
  if (intimacyChance <= 0 || !rollChance(intimacyChance)) return false;

  const affairMembers = getSecretAffairMemberIds(affairRec)
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive && t.teamId === affairRec.teamId));
  const activeMembers = affairMembers.length >= 2 ? affairMembers : [partnerA, partnerB];

  affairRec.intimateCount = (affairRec.intimateCount ?? 0) + 1;
  const linkedRom = findRomanceRecordForSecretAffair(state, affairRec);
  if (linkedRom) {
    incrementRomanceIntimacy(linkedRom, activeMembers);
  }

  const spottedByWitness = Boolean(opts?.spottedByWitness);
  let text: string;
  if (activeMembers.length >= 3) {
    const names = formatTributeNames(activeMembers);
    text = spottedByWitness
      ? pickRandom([
          `${names} slip away from camp to have secret group sex together behind ${cheatedNames}'s back.`,
          `Under cover of darkness, ${names} sneak away from camp to share a secret, passionate night together behind ${cheatedNames}'s back.`,
          `${names} steal into the shadows and secretly tangle together away from camp, hiding their affair from ${cheatedNames}.`,
        ])
      : pickRandom([
          `${names} slip away from camp undetected to have secret group sex together behind ${cheatedNames}'s back.`,
          `Under cover of darkness, ${names} sneak past their sleeping allies to share a secret, passionate night together without ${cheatedNames} knowing.`,
          `${names} evade notice in the shadows and secretly tangle together away from camp, hiding their affair from ${cheatedNames}.`,
        ]);
  } else {
    const prevA = hadSexTonightWith?.get(partnerA.id) ?? [];
    const prevB = hadSexTonightWith?.get(partnerB.id) ?? [];

    if (prevA.length > 0 && prevB.length > 0) {
      const combinedPrev = Array.from(new Set([...prevA, ...prevB]));
      text = `Despite already having sex with ${formatNameList(combinedPrev)} earlier tonight, ${partnerA.name} and ${partnerB.name} sneak off in secret to have sex with each other in the same night!`;
    } else if (prevA.length > 0) {
      text = `Later that same night after already having sex with ${formatNameList(prevA)}, ${partnerA.name} slips away from camp in secret to have sex with ${partnerB.name} too!`;
    } else if (prevB.length > 0) {
      text = `Later that same night after already having sex with ${formatNameList(prevB)}, ${partnerB.name} slips away from camp in secret to have sex with ${partnerA.name} too!`;
    } else {
      text = spottedByWitness
        ? pickRandom([
            `${partnerA.name} and ${partnerB.name} slip away from camp to have sex in secret behind ${cheatedNames}'s back.`,
            `Under cover of darkness, ${partnerA.name} and ${partnerB.name} sneak away from camp to share a secret, passionate night together behind ${cheatedNames}'s back.`,
            `${partnerA.name} and ${partnerB.name} steal into the shadows and secretly make love away from camp, hiding it from ${cheatedNames}.`,
          ])
        : pickRandom([
            `${partnerA.name} and ${partnerB.name} slip away from camp undetected to have sex in secret behind ${cheatedNames}'s back.`,
            `Under cover of darkness, ${partnerA.name} and ${partnerB.name} sneak past their sleeping allies to share a secret, passionate night together without ${cheatedNames} knowing.`,
            `${partnerA.name} and ${partnerB.name} evade notice in the shadows and secretly make love away from camp, hiding it from ${cheatedNames}.`,
          ]);
    }
  }

  for (let i = 0; i < activeMembers.length; i++) {
    const m = activeMembers[i];
    const others = activeMembers.filter((o) => o.id !== m.id);
    recordBadDeedCommitted(m, `Had sex with secret affair partner${others.length > 1 ? 's' : ''} ${formatTributeNames(others)}`);
    for (let j = i + 1; j < activeMembers.length; j++) {
      recordNightSex(hadSexTonightWith, m, activeMembers[j]);
    }
  }

  logs.push({
    id: nextId('log'),
    category: 'social',
    text,
    involvedIds: activeMembers.map((m) => m.id),
  });
  handleGroupHerpesTransmission(state, activeMembers, logs);
  return true;
}

export function handleStackedSecretAffairsOnUncover(
  state: EngineState,
  uncoveredA: TributeState,
  uncoveredB: TributeState,
  logs: LogEntry[],
  excludeAffairId?: string,
  phaseLabel = `Night ${state.dayNumber}`
): void {
  const otherAffairs = state.secretAffairs.filter((sa) => {
    if (excludeAffairId && sa.id === excludeAffairId) return false;
    const mIds = getSecretAffairMemberIds(sa);
    const isSameGroup = mIds.includes(uncoveredA.id) && mIds.includes(uncoveredB.id);
    if (isSameGroup) return false;
    return mIds.includes(uncoveredA.id) || mIds.includes(uncoveredB.id);
  });

  for (const otherSa of otherAffairs) {
    if (!state.secretAffairs.some((x) => x.id === otherSa.id)) continue;
    const p1 = state.tributes[otherSa.partnerAId];
    const p2 = state.tributes[otherSa.partnerBId];
    if (!p1 || !p2 || !p1.alive || !p2.alive) {
      archiveSecretAffairIntimacy(state, otherSa);
      state.secretAffairs = state.secretAffairs.filter((x) => x.id !== otherSa.id);
      continue;
    }

    const exposedMember =
      p1.id === uncoveredA.id || p1.id === uncoveredB.id ? p1 : p2;
    const otherPartner = exposedMember.id === p1.id ? p2 : p1;
    // Only react immediately if the other secret partner is in the same location to witness/hear of the exposure
    if (otherPartner.location !== exposedMember.location) continue;
    const uncoveredWith =
      exposedMember.id === uncoveredA.id ? uncoveredB : uncoveredA;

    // Clear any pending goPublicOnDay since uncovered exposure changed relationship state
    otherSa.goPublicOnDay = undefined;
    otherSa.goPublicTrigger = undefined;

    // 50% chance the other secret affair ends with a breakup because the other secret partner
    // didn't know about the uncovered affair. No grudge is held and seduction rate is NOT halved.
    if (rollChance(0.5)) {
      const linkedRom = findRomanceRecordForSecretAffair(state, otherSa);
      if (linkedRom && linkedRom.isCurrent) {
        linkedRom.isCurrent = false;
        linkedRom.endedReason = 'breakup';
        linkedRom.endedPhaseLabel = phaseLabel;
        linkedRom.endedDetail = `${otherPartner.name} broke up with ${exposedMember.name} after ${uncoveredA.name} and ${uncoveredB.name}'s secret affair was uncovered (no hard feelings held)`;
      }
      archiveSecretAffairIntimacy(state, otherSa);
      state.secretAffairs = state.secretAffairs.filter((x) => x.id !== otherSa.id);
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `Blindsided by the uncovered affair between ${uncoveredA.name} and ${uncoveredB.name}—which ${otherPartner.name} knew nothing about—${otherPartner.name} quietly breaks off ${getPronouns(otherPartner).poss} own secret affair with ${exposedMember.name}, with no hard feelings held over the breakup.`,
        involvedIds: [otherPartner.id, exposedMember.id],
      });
    } else {
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `Even after ${exposedMember.name}'s affair with ${uncoveredWith.name} is uncovered, ${otherPartner.name} chooses to keep ${getPronouns(otherPartner).poss} own secret affair with ${exposedMember.name} going.`,
        involvedIds: [otherPartner.id, exposedMember.id],
      });
    }
  }
}

export function getDistrictGroup(district: number): number {
  if (district <= 3) return 1;
  if (district <= 6) return 2;
  if (district <= 9) return 3;
  if (district <= 12) return 4;
  return 5;
}

export function hasPastBond(
  state: EngineState,
  tributeAId: string,
  tributeBId: string,
  kind: 'bestFriends' | 'trueLoves' | 'archnemeses' | 'predators'
): boolean {
  const lookup = state.pastBondsLookup;
  if (!lookup?.active) return false;
  const listA = lookup[kind][tributeAId];
  if (listA && listA.includes(tributeBId)) return true;
  if (kind !== 'predators') {
    const listB = lookup[kind][tributeBId];
    if (listB && listB.includes(tributeAId)) return true;
  }
  return false;
}

export function hasPastBestFriendBetweenParties(
  state: EngineState,
  partyA: TributeState[],
  partyB: TributeState[]
): boolean {
  if (!state.pastBondsLookup?.active) return false;
  for (const a of partyA) {
    if (!a.alive) continue;
    for (const b of partyB) {
      if (!b.alive || a.id === b.id) continue;
      if (hasPastBond(state, a.id, b.id, 'bestFriends')) return true;
    }
  }
  return false;
}

export function applyPreGameRelationships(
  state: EngineState,
  logs: LogEntry[]
): void {
  const teamCap = getEffectiveTeamSizeCap(state);
  const customTeamsMode = Boolean(state.config.customStartingTeamsEnabled);

  const linkIntoTeam = (a: TributeState, b: TributeState, formedNote: string): void => {
    if (teamCap <= 1) return;
    const teamA = a.teamId ? state.teams[a.teamId] : null;
    const teamB = b.teamId ? state.teams[b.teamId] : null;
    if (teamA && teamB) {
      if (teamA.id === teamB.id) return;
      if (teamA.memberIds.length + teamB.memberIds.length > teamCap) return;
      for (const mA of teamA.memberIds) {
        for (const mB of teamB.memberIds) {
          if (hasHate(state.tributes[mA], mB) || hasHate(state.tributes[mB], mA)) return;
        }
      }
      for (const mId of teamB.memberIds) {
        teamA.memberIds.push(mId);
        state.tributes[mId].teamId = teamA.id;
        state.tributes[mId].joinedTeamDay = 1;
      }
      delete state.teams[teamB.id];
      return;
    }
    if (teamA && !teamB) {
      if (teamA.memberIds.length >= teamCap) return;
      if (teamA.memberIds.some((mId) => hasHate(state.tributes[mId], b.id) || hasHate(b, mId))) return;
      teamA.memberIds.push(b.id);
      b.teamId = teamA.id;
      b.joinedTeamDay = 1;
      return;
    }
    if (!teamA && teamB) {
      if (teamB.memberIds.length >= teamCap) return;
      if (teamB.memberIds.some((mId) => hasHate(state.tributes[mId], a.id) || hasHate(a, mId))) return;
      teamB.memberIds.push(a.id);
      a.teamId = teamB.id;
      a.joinedTeamDay = 1;
      return;
    }
    const leaderId = a.initialCha >= b.initialCha ? a.id : b.id;
    const teamId = nextId('team');
    const team: TeamState = {
      id: teamId,
      leaderId,
      memberIds: [a.id, b.id],
      location: 'cornucopia',
      trap: null,
    };
    state.teams[teamId] = team;
    a.teamId = teamId;
    b.teamId = teamId;
    a.joinedTeamDay = 1;
    b.joinedTeamDay = 1;
    recordTeamFormed(state, team, 'Before the Games', formedNote);
  };

  // Apply Past Game Relationships & Grudges (active in Victor Quells unless disabled, or whenever toggled ON)
  if (!state.pastGameRelationsApplied && state.pastBondsLookup?.active) {
    state.pastGameRelationsApplied = true;
    const lookup = state.pastBondsLookup;
    const pastRivalNotes: string[] = [];
    const pastLoveNotes: string[] = [];
    const pastFriendNotes: string[] = [];
    const seenRivalPairs = new Set<string>();
    const seenLovePairs = new Set<string>();
    const seenFriendPairs = new Set<string>();

    // 1. Past Archnemeses & Predators -> high odds of pre-game grudge / rivalry
    for (const aId of state.tributeOrder) {
      const a = state.tributes[aId];
      if (!a) continue;
      const nemesisIds = lookup.archnemeses[aId] ?? [];
      const predatorIds = lookup.predators[aId] ?? [];
      const hostileIds = Array.from(new Set([...nemesisIds, ...predatorIds]));
      for (const bId of hostileIds) {
        const b = state.tributes[bId];
        if (!b || a.id === b.id) continue;
        const pKey = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
        if (seenRivalPairs.has(pKey)) continue;
        seenRivalPairs.add(pKey);
        if (hasHate(a, b.id) && hasHate(b, a.id)) continue;
        if (!rollChance(0.65)) continue;
        const isPredatorForA = predatorIds.includes(bId);
        const isPredatorForB = (lookup.predators[bId] ?? []).includes(aId);
        const isNemesis = nemesisIds.includes(bId) || (lookup.archnemeses[bId] ?? []).includes(aId);
        if (isPredatorForA) {
          addHate(a, b, 'pre_game_rival', `being killed by ${b.name} in past Games`);
        } else if (isNemesis) {
          addHate(a, b, 'pre_game_rival', 'a bitter rivalry across past Games');
        }
        if (isPredatorForB) {
          addHate(b, a, 'pre_game_rival', `being killed by ${a.name} in past Games`);
        } else if (isNemesis) {
          addHate(b, a, 'pre_game_rival', 'a bitter rivalry across past Games');
        }
        if (isPredatorForA && !isPredatorForB && !isNemesis) {
          pastRivalNotes.push(`${a.name} holds a bitter grudge against past killer ${b.name}`);
        } else if (isPredatorForB && !isPredatorForA && !isNemesis) {
          pastRivalNotes.push(`${b.name} holds a bitter grudge against past killer ${a.name}`);
        } else {
          pastRivalNotes.push(`${a.name} & ${b.name} (past-game archnemeses)`);
        }
      }
    }
    if (pastRivalNotes.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `Old scars from past Games resurface before the gong: ${formatNameList(pastRivalNotes)}.`,
      });
    }

    // 2. Past True Loves -> high odds of pre-game romance
    for (const aId of state.tributeOrder) {
      const a = state.tributes[aId];
      if (!a || a.loverId) continue;
      for (const bId of lookup.trueLoves[aId] ?? []) {
        const b = state.tributes[bId];
        if (!b || a.id === b.id || b.loverId) continue;
        const pKey = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
        if (seenLovePairs.has(pKey)) continue;
        seenLovePairs.add(pKey);
        if (hasHate(a, b.id) || hasHate(b, a.id)) continue;
        if (!rollChance(0.65)) continue;
        addRomanticLink(a, b);
        const romRec = createOfficialRomanceRecord(a, b, 'Before the Games', 0);
        state.romanceHistory.push(romRec);
        if (!customTeamsMode) {
          linkIntoTeam(a, b, 'Past-game True Love reunion');
        }
        updateTributePeaks(state, a);
        updateTributePeaks(state, b);
        pastLoveNotes.push(`${a.name} & ${b.name}`);
        break;
      }
    }
    if (pastLoveNotes.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'romance',
        text: `Drawn back together from past Games, True Loves rekindle before the gong: ${formatNameList(pastLoveNotes)}.`,
      });
    }

    // 3. Past Best Friends -> high odds of pre-game alliance & starting on a team together
    for (const aId of state.tributeOrder) {
      const a = state.tributes[aId];
      if (!a) continue;
      for (const bId of lookup.bestFriends[aId] ?? []) {
        const b = state.tributes[bId];
        if (!b || a.id === b.id) continue;
        const pKey = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
        if (seenFriendPairs.has(pKey)) continue;
        seenFriendPairs.add(pKey);
        if (hasHate(a, b.id) || hasHate(b, a.id)) continue;
        if (!rollChance(0.60)) continue;
        a.goodDeedsToward[b.id] = (a.goodDeedsToward[b.id] ?? 0) + 1;
        b.goodDeedsToward[a.id] = (b.goodDeedsToward[a.id] ?? 0) + 1;
        a.permanentGoodDeedsToward[b.id] = (a.permanentGoodDeedsToward[b.id] ?? 0) + 1;
        b.permanentGoodDeedsToward[a.id] = (b.permanentGoodDeedsToward[a.id] ?? 0) + 1;
        if (!customTeamsMode) {
          linkIntoTeam(a, b, 'Past-game Best Friends reunion');
        }
        pastFriendNotes.push(`${a.name} & ${b.name}`);
      }
    }
    if (pastFriendNotes.length > 0) {
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `Trusted allies from past Games reunite before the gong: ${formatNameList(pastFriendNotes)}.`,
      });
    }
  }

  if (state.preGameRelationsApplied) return;
  if (!state.config.preGameRelationshipsEnabled) return;
  const relations = state.config.preGameRelations ?? [];
  if (relations.length === 0) return;
  state.preGameRelationsApplied = true;

  // 1. Apply rivals first so allies/couples checks can respect hatreds
  const rivalPairs: string[] = [];
  for (const rel of relations) {
    if (rel.type !== 'rival') continue;
    const a = state.tributes[rel.tributeAId];
    const b = state.tributes[rel.tributeBId];
    if (!a || !b || a.id === b.id) continue;
    const rivalReason = rel.backstory?.trim() || 'a bitter pre-existing rivalry from before the Games';
    addHate(a, b, 'pre_game_rival', rivalReason);
    addHate(b, a, 'pre_game_rival', rivalReason);
    const vengefulNotes: string[] = [];
    if (rel.vengefulA) {
      addVengefulTarget(state, a, b);
      vengefulNotes.push(`${a.name} is Vengeful`);
    }
    if (rel.vengefulB) {
      addVengefulTarget(state, b, a);
      vengefulNotes.push(`${b.name} is Vengeful`);
    }
    const detailBits: string[] = [];
    if (rel.backstory?.trim()) detailBits.push(rel.backstory.trim());
    if (vengefulNotes.length > 0) detailBits.push(vengefulNotes.join(' & '));
    rivalPairs.push(
      detailBits.length > 0
        ? `${a.name} & ${b.name} (${detailBits.join('; ')})`
        : `${a.name} & ${b.name}`
    );
  }
  if (rivalPairs.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `Pre-existing rivalries simmer before the gong sounds: ${formatNameList(rivalPairs)}.`,
    });
  }

  // 2. Apply romantic couples
  const couplePairs: string[] = [];
  for (const rel of relations) {
    if (rel.type !== 'couple') continue;
    const a = state.tributes[rel.tributeAId];
    const b = state.tributes[rel.tributeBId];
    if (!a || !b || a.id === b.id) continue;
    if (a.loverId || b.loverId) continue;
    addRomanticLink(a, b);
    const romRec = createOfficialRomanceRecord(a, b, 'Before the Games', 0, {
      isWhirlwind: Boolean(rel.assignBloodOath),
    });
    state.romanceHistory.push(romRec);
    const detailBits: string[] = [];
    if (rel.backstory?.trim()) detailBits.push(rel.backstory.trim());
    if (rel.assignBloodOath && !a.bloodOathPartnerId && !b.bloodOathPartnerId) {
      a.bloodOathPartnerId = b.id;
      b.bloodOathPartnerId = a.id;
      a.bloodOathKind = 'whirlwind_romance';
      b.bloodOathKind = 'whirlwind_romance';
      detailBits.push('Whirlwind Romance');
    }
    if (!customTeamsMode) {
      linkIntoTeam(a, b, rel.backstory?.trim() ? `Pre-game couple (${rel.backstory.trim()})` : 'Pre-game romantic couple');
    }
    updateTributePeaks(state, a);
    updateTributePeaks(state, b);
    couplePairs.push(
      detailBits.length > 0
        ? `${a.name} & ${b.name} (${detailBits.join(' · ')})`
        : `${a.name} & ${b.name}`
    );
  }
  if (couplePairs.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'romance',
      text: `Entering the arena already in love: ${formatNameList(couplePairs)}.`,
    });
  }

  // 3. Apply pre-game allies
  const allyPairs: string[] = [];
  for (const rel of relations) {
    if (rel.type !== 'ally') continue;
    const a = state.tributes[rel.tributeAId];
    const b = state.tributes[rel.tributeBId];
    if (!a || !b || a.id === b.id) continue;
    // Pre-game loyal allies start with a mutual good deed toward each other
    a.goodDeedsToward[b.id] = (a.goodDeedsToward[b.id] ?? 0) + 1;
    b.goodDeedsToward[a.id] = (b.goodDeedsToward[a.id] ?? 0) + 1;
    a.permanentGoodDeedsToward[b.id] = (a.permanentGoodDeedsToward[b.id] ?? 0) + 1;
    b.permanentGoodDeedsToward[a.id] = (b.permanentGoodDeedsToward[a.id] ?? 0) + 1;
    const detailBits: string[] = [];
    if (rel.backstory?.trim()) detailBits.push(rel.backstory.trim());
    if (rel.assignBloodOath && !a.bloodOathPartnerId && !b.bloodOathPartnerId) {
      const kind: 'blood_oath' | 'protective_pact' =
        a.morality === 'good' || b.morality === 'good' ? 'protective_pact' : 'blood_oath';
      a.bloodOathPartnerId = b.id;
      b.bloodOathPartnerId = a.id;
      a.bloodOathKind = kind;
      b.bloodOathKind = kind;
      detailBits.push(formatBloodOathLabel(kind));
    }
    if (!customTeamsMode) {
      linkIntoTeam(a, b, rel.backstory?.trim() ? `Pre-game allies (${rel.backstory.trim()})` : 'Pre-game alliance');
    }
    allyPairs.push(
      detailBits.length > 0
        ? `${a.name} & ${b.name} (${detailBits.join(' · ')})`
        : `${a.name} & ${b.name}`
    );
  }
  if (allyPairs.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `Pre-game pacts bind loyal allies before the gong: ${formatNameList(allyPairs)}.`,
    });
  }
}

export function formInitialTeams(state: EngineState): void {
  // Custom Starting Teams mode: use exact user-defined teams and disable random team creation
  if (state.config.customStartingTeamsEnabled) {
    const customTeams = state.config.customStartingTeams ?? [];
    const assigned = new Set<string>();
    for (const ct of customTeams) {
      const validIds = Array.from(new Set(ct.memberIds)).filter(
        (id) => Boolean(state.tributes[id]) && !assigned.has(id)
      );
      if (validIds.length < 2) continue;
      // Use user-chosen leader if valid; otherwise elect leader via CHA-weighted raffle
      let leaderId: string;
      if (ct.leaderId && validIds.includes(ct.leaderId)) {
        leaderId = ct.leaderId;
      } else {
        const raffle: string[] = [];
        for (const id of validIds) {
          const entries = Math.max(1, state.tributes[id].initialCha + 1);
          for (let i = 0; i < entries; i++) raffle.push(id);
        }
        leaderId = pickRandom(raffle);
      }
      const teamId = nextId('team');
      const team: TeamState = {
        id: teamId,
        leaderId,
        memberIds: validIds,
        location: 'cornucopia',
        trap: null,
      };
      state.teams[teamId] = team;
      for (const mId of validIds) {
        state.tributes[mId].teamId = teamId;
        assigned.add(mId);
      }
      recordTeamFormed(state, team, 'Before the Games', 'Custom starting team');
    }
    return;
  }

  // Green Lantern (Oa): automatic same-Corps team pairing modifier
  if (isGreenLanternCorpsTeamsMode(state)) {
    const byCorps = new Map<string, TributeState[]>();
    for (const id of state.tributeOrder) {
      const t = state.tributes[id];
      if (!t || !t.alive) continue;
      const corps = getEffectiveLanternCorps(t);
      if (!corps) continue;
      const list = byCorps.get(corps) ?? [];
      list.push(t);
      byCorps.set(corps, list);
    }
    for (const [corps, members] of byCorps.entries()) {
      if (members.length < 2) continue;
      const raffle: string[] = [];
      for (const m of members) {
        const entries = Math.max(1, m.initialCha + 1);
        for (let i = 0; i < entries; i++) raffle.push(m.id);
      }
      const leaderId = pickRandom(raffle);
      const teamId = `gl_corps_${corps.toLowerCase()}`;
      const memberIds = members.map((m) => m.id);
      const team: TeamState = {
        id: teamId,
        leaderId,
        memberIds,
        location: 'cornucopia',
        trap: null,
      };
      state.teams[teamId] = team;
      for (const m of members) {
        m.teamId = teamId;
      }
      const meta = getLanternCorpsDisplayMeta(corps);
      recordTeamFormed(state, team, 'Before the Games', `${meta.corpsName} alliance`);
    }
    ensureComicWorldState(state).corpsTeamsInitialized = true;
    return;
  }

  // Cross-Biome Lantern Corps Teams modifier (when Lantern Rings gimmick + Corps Teams enabled in another biome)
  if (
    state.config.arenaThemeId !== 'green_lantern_oa' &&
    state.config.greenLanternCorpsTeamsEnabled &&
    state.tributeOrder.some((id) => Boolean(state.tributes[id]?.lanternColor))
  ) {
    const byCorps = new Map<string, TributeState[]>();
    for (const id of state.tributeOrder) {
      const t = state.tributes[id];
      if (!t || !t.alive || !t.lanternColor) continue;
      const list = byCorps.get(t.lanternColor) ?? [];
      list.push(t);
      byCorps.set(t.lanternColor, list);
    }
    for (const [corps, members] of byCorps.entries()) {
      if (members.length < 2) continue;
      const leaderId = pickRandom(members).id;
      const teamId = `cb_corps_${corps.toLowerCase()}`;
      const team: TeamState = {
        id: teamId,
        leaderId,
        memberIds: members.map((m) => m.id),
        location: 'cornucopia',
        trap: null,
      };
      state.teams[teamId] = team;
      for (const m of members) m.teamId = teamId;
      recordTeamFormed(state, team, 'Before the Games', `${corps} Lantern Corps alliance`);
    }
  }

  // Base-Game Variable: Auto-District Teams ('start_paired' or 'permanent')
  if (
    state.config.autoDistrictTeamsMode === 'start_paired' ||
    state.config.autoDistrictTeamsMode === 'permanent'
  ) {
    const byDistrict = new Map<number, TributeState[]>();
    for (const id of state.tributeOrder) {
      const t = state.tributes[id];
      if (!t || !t.alive || t.teamId) continue;
      const list = byDistrict.get(t.district) ?? [];
      list.push(t);
      byDistrict.set(t.district, list);
    }
    for (const [dist, members] of byDistrict.entries()) {
      if (members.length < 2) continue;
      const raffle: string[] = [];
      for (const m of members) {
        const entries = Math.max(1, m.initialCha + 1);
        for (let i = 0; i < entries; i++) raffle.push(m.id);
      }
      const leaderId = pickRandom(raffle);
      const teamId = nextId('team');
      const team: TeamState = {
        id: teamId,
        leaderId,
        memberIds: members.map((m) => m.id),
        location: 'cornucopia',
        trap: null,
      };
      state.teams[teamId] = team;
      for (const m of members) m.teamId = teamId;
      recordTeamFormed(
        state,
        team,
        'Before the Games',
        state.config.autoDistrictTeamsMode === 'permanent'
          ? `Permanent District ${dist} Pact`
          : `District ${dist} Starting Alliance`
      );
    }
    return;
  }

  const teamMult = state.config.teamOddsMultiplier;
  const teamCap = getEffectiveTeamSizeCap(state);
  if (teamMult <= 0 || teamCap <= 1) return;

  const allTributes = state.tributeOrder.map((id) => state.tributes[id]);

  const totalTributes = allTributes.length;
  const rosterSizeOddsMultiplier =
    totalTributes <= 24
      ? 1
      : totalTributes <= 36
      ? 3 / 4
      : totalTributes <= 60
      ? 1 / 2
      : totalTributes <= 84
      ? 1 / 3
      : 1 / 4;

  // Odds of being on a team based on charisma: 0->20%, 1->35%, 2->50%, 3->65%, 4->80% (scaled by multiplier)
  const arcticInitialBoost = state.config.arenaThemeId === 'arctic_station' ? 1.45 : 1;
  const teamPoolIds: string[] = [];
  for (const t of allTributes) {
    if (t.teamId) continue; // Already placed in a pre-game team
    const chance = Math.min(1, (0.2 + t.initialCha * 0.15) * teamMult * arcticInitialBoost);
    if (rollChance(chance)) {
      teamPoolIds.push(t.id);
    }
  }

  const unassigned = new Set<string>(teamPoolIds);
  const conflictsWithMemberIds = (candId: string, memberIds: string[]): boolean => {
    const cand = state.tributes[candId];
    return memberIds.some(
      (mId) => hasHate(state.tributes[mId], candId) || hasHate(cand, mId)
    );
  };

  while (unassigned.size >= 2) {
    // Leader raffle: cha + 1 entries
    const raffle: string[] = [];
    for (const id of unassigned) {
      const t = state.tributes[id];
      const entries = t.initialCha + 1;
      for (let i = 0; i < entries; i++) raffle.push(id);
    }
    const leaderId =
      raffle.length > 0 ? pickRandom(raffle) : pickRandom(Array.from(unassigned));
    unassigned.delete(leaderId);

    const leader = state.tributes[leaderId];
    const memberIds: string[] = [leaderId];

    // 0. Past-game Best Friends get first priority and strongly elevated odds to team up
    if (state.pastBondsLookup?.active) {
      for (const candId of Array.from(unassigned)) {
        if (memberIds.length >= teamCap || memberIds.length >= allTributes.length - 1) break;
        if (conflictsWithMemberIds(candId, memberIds)) continue;
        const isBestFriendOfTeam = memberIds.some((mId) =>
          hasPastBond(state, mId, candId, 'bestFriends')
        );
        if (isBestFriendOfTeam && rollChance(Math.min(0.95, 0.78 * teamMult))) {
          memberIds.push(candId);
          unassigned.delete(candId);
        }
      }
    }

    // 1. District partner
    for (const candId of Array.from(unassigned)) {
      if (memberIds.length >= teamCap || memberIds.length >= allTributes.length - 1) break;
      if (conflictsWithMemberIds(candId, memberIds)) continue;
      const cand = state.tributes[candId];
      if (cand.district === leader.district) {
        const baseChance =
          cand.initialCha === 4 ? 1.0 : 0.39 + cand.initialCha * 0.195;
        const chance = Math.min(1, baseChance * teamMult * rosterSizeOddsMultiplier);
        if (rollChance(chance)) {
          memberIds.push(candId);
          unassigned.delete(candId);
        }
      }
    }

    // 2. Same district group (1-3, 4-6, 7-9, 10-12)
    const leaderGroup = getDistrictGroup(leader.district);
    for (const candId of Array.from(unassigned)) {
      if (memberIds.length >= teamCap || memberIds.length >= allTributes.length - 1) break;
      if (conflictsWithMemberIds(candId, memberIds)) continue;
      const cand = state.tributes[candId];
      if (getDistrictGroup(cand.district) === leaderGroup) {
        const chance = Math.min(
          1,
          (0.26 + cand.initialCha * 0.13) * teamMult * rosterSizeOddsMultiplier
        );
        if (rollChance(chance)) {
          memberIds.push(candId);
          unassigned.delete(candId);
        }
      }
    }

    // 3. Any other tributes
    for (const candId of Array.from(unassigned)) {
      if (memberIds.length >= teamCap || memberIds.length >= allTributes.length - 1) break;
      if (conflictsWithMemberIds(candId, memberIds)) continue;
      const cand = state.tributes[candId];
      const chance = Math.min(
        1,
        (0.13 + cand.initialCha * 0.065) * teamMult * rosterSizeOddsMultiplier
      );
      if (rollChance(chance)) {
        memberIds.push(candId);
        unassigned.delete(candId);
      }
    }

    if (memberIds.length >= 2) {
      const teamId = nextId('team');
      const team: TeamState = {
        id: teamId,
        leaderId,
        memberIds,
        location: 'cornucopia',
        trap: null,
      };
      state.teams[teamId] = team;
      for (const mId of memberIds) {
        state.tributes[mId].teamId = teamId;
        state.tributes[mId].joinedTeamDay = Math.max(1, state.dayNumber || 1);
      }
      recordTeamFormed(state, team, 'The Bloodbath');
      if (state.tributes[team.leaderId]) {
        updateTributePeaks(state, state.tributes[team.leaderId]);
      }
    }
    // If no one joined, leader becomes solo automatically (already removed from unassigned)
  }
}

export function getExpandedTeamParty(
  state: EngineState,
  party: TributeState[]
): TributeState[] {
  const seen = new Set<string>();
  const result: TributeState[] = [];
  for (const m of party) {
    if (!m.alive) continue;
    if (!seen.has(m.id)) {
      seen.add(m.id);
      result.push(m);
    }
    if (m.teamId && state.teams[m.teamId]) {
      for (const tm of getTeamMembers(state, m.teamId)) {
        if (!seen.has(tm.id)) {
          seen.add(tm.id);
          result.push(tm);
        }
      }
    }
  }
  return result;
}

export function findTeamWidowAgainst(
  state: EngineState,
  deciderParty: TributeState[],
  targets: TributeState[]
): TributeState | null {
  const livingTargets = targets.filter((t) => t.alive);
  if (livingTargets.length === 0) return null;
  for (const m of deciderParty) {
    if (m.alive && livingTargets.some((t) => t.killedLoverOfIds.includes(m.id))) {
      return m;
    }
  }
  const expanded = getExpandedTeamParty(state, deciderParty);
  for (const m of expanded) {
    if (m.alive && livingTargets.some((t) => t.killedLoverOfIds.includes(m.id))) {
      return m;
    }
  }
  return null;
}

function isHatePersuasionEnabled(state: EngineState | undefined): boolean {
  if (!state) return true;
  if (state.config.hatredMechanicsEnabled === false) return false;
  return state.config.hatePersuasionPenaltiesEnabled !== false;
}

function isHateBetrayalEnabled(state: EngineState | undefined): boolean {
  if (!state) return true;
  if (state.config.hatredMechanicsEnabled === false) return false;
  return state.config.hateBetrayalBonusEnabled !== false;
}

function getResolvedAffairsAndPolyculesMode(
  state: EngineState
): 'off' | 'affairs_only' | 'affairs_and_polycules' {
  if (state.config.affairsAndPolyculesMode) {
    return state.config.affairsAndPolyculesMode;
  }
  if (
    state.config.cheatingEnabled === false ||
    state.config.secretAffairsAndPolyculesEnabled === false
  ) {
    return 'off';
  }
  return 'affairs_and_polycules';
}

export function getKilledAllyGrudgeInfo(
  state: EngineState,
  partyA: TributeState[],
  partyB: TributeState[],
  options?: { detachSingleB?: boolean }
): {
  blockedByGoodDeed: boolean;
  halvedOdds: boolean;
  murderedAllyNames: string[];
} {
  if (!isHatePersuasionEnabled(state)) {
    return {
      blockedByGoodDeed: false,
      halvedOdds: false,
      murderedAllyNames: [],
    };
  }
  const expandedA = getExpandedTeamParty(state, partyA);
  const expandedB = options?.detachSingleB
    ? partyB.filter((t) => t.alive)
    : getExpandedTeamParty(state, partyB);

  let blockedByGoodDeed = false;
  let halvedOdds = false;
  const murderedNamesSet = new Set<string>();

  const checkDirection = (holders: TributeState[], suspects: TributeState[]) => {
    for (const m of holders) {
      if (!m.alive || !m.killedAllyGrudges || m.killedAllyGrudges.length === 0) continue;
      const eff = getEffectiveMorality(m);
      if (eff === 'evil') continue;
      for (const s of suspects) {
        if (!s.alive) continue;
        for (const g of m.killedAllyGrudges) {
          if (g.killerId !== s.id) continue;
          if (eff === 'good') {
            if (g.allyDidGoodDeed) {
              blockedByGoodDeed = true;
              murderedNamesSet.add(g.allyName);
            } else {
              halvedOdds = true;
              murderedNamesSet.add(g.allyName);
            }
          } else if (eff === 'neutral' && g.allyDidGoodDeed) {
            halvedOdds = true;
            murderedNamesSet.add(g.allyName);
          }
        }
      }
    }
  };

  checkDirection(expandedA, expandedB);
  checkDirection(expandedB, expandedA);

  return {
    blockedByGoodDeed,
    halvedOdds,
    murderedAllyNames: Array.from(murderedNamesSet),
  };
}

export interface HateConflictDetail {
  hater: TributeState;
  hated: TributeState;
  reasonSuffix: string;
}

export function findTeamHaterAgainst(
  state: EngineState,
  winningParty: TributeState[],
  target: TributeState
): HateConflictDetail | null {
  if (!target.alive) return null;
  const expanded = getExpandedTeamParty(state, winningParty);
  const chosen = pickPriorityHater(expanded, target);
  if (!chosen) return null;
  return {
    hater: chosen,
    hated: target,
    reasonSuffix: formatHateReasonSuffix(chosen, target.id),
  };
}

export function getAllianceHateConflict(
  state: EngineState,
  partyA: TributeState[],
  partyB: TributeState[],
  options?: { detachSingleB?: boolean }
): {
  aHatesB: HateConflictDetail | null;
  bHatesA: HateConflictDetail | null;
} {
  const expandIfPartialMultiTeam = (party: TributeState[]): TributeState[] => {
    const aliveParty = party.filter((p) => p.alive);
    if (aliveParty.length >= 2) {
      const tId = aliveParty[0].teamId;
      if (tId && state.teams[tId] && aliveParty.every((p) => p.teamId === tId)) {
        return getTeamMembers(state, tId);
      }
    }
    return aliveParty;
  };

  const fullA = expandIfPartialMultiTeam(partyA);
  const fullB = options?.detachSingleB
    ? partyB.filter((p) => p.alive)
    : expandIfPartialMultiTeam(partyB);

  let aHatesB: HateConflictDetail | null = null;
  let bestAPrio = 0;
  let bHatesA: HateConflictDetail | null = null;
  let bestBPrio = 0;

  for (const a of fullA) {
    for (const b of fullB) {
      const notCurrentlyTeammates = a.teamId === null || a.teamId !== b.teamId;
      if (!notCurrentlyTeammates) continue;
      const pAB = getHatePriority(a, b);
      if (pAB > bestAPrio) {
        bestAPrio = pAB;
        aHatesB = {
          hater: a,
          hated: b,
          reasonSuffix: formatHateReasonSuffix(a, b.id),
        };
      }
      const pBA = getHatePriority(b, a);
      if (pBA > bestBPrio) {
        bestBPrio = pBA;
        bHatesA = {
          hater: b,
          hated: a,
          reasonSuffix: formatHateReasonSuffix(b, a.id),
        };
      }
    }
  }

  return { aHatesB, bHatesA };
}

export function didKillRomanticPartnerOf(
  killer: TributeState,
  victimPartner: TributeState
): boolean {
  return (
    killer.killedLoverOfIds.includes(victimPartner.id) ||
    victimPartner.hatedTributes.some(
      (h) => h.targetId === killer.id && h.kind === 'killed_lover'
    )
  );
}

export function getLoverKillersOnTeam(
  actor: TributeState,
  members: TributeState[],
  options?: { includeForgiven?: boolean }
): TributeState[] {
  return members.filter(
    (m) =>
      m.alive &&
      m.id !== actor.id &&
      didKillRomanticPartnerOf(m, actor) &&
      (options?.includeForgiven ||
        !(actor.forgivenLoverKillerBetrayalIds ?? []).includes(m.id))
  );
}

export type HatedCategory = 'killed_lover' | 'killed_ally' | 'other';

export interface TargetTeamHaterEntry {
  hater: TributeState;
  hatedList: TributeState[];
  highestCategory: HatedCategory;
  primaryHated: TributeState;
}

export interface PersuasionHateStatus {
  fullPersuader: TributeState[];
  fullTarget: TributeState[];
  targetTeamLeader: TributeState;
  targetPresentLeader: TributeState;
  targetTemporaryLeader: TributeState | null;
  killedLeaderLover: boolean;
  blockedByAbsentLeaderLoverMurder: boolean;
  killedAnyMemberLover: boolean;
  hatersInTarget: TargetTeamHaterEntry[];
  uniqueHatedInPersuader: TributeState[];
  persuasionMultiplier: number;
  persuaderHasLoverVendetta: boolean;
}

export interface HatedJoinLeaderConsequence {
  hater: TributeState;
  hatedTeamLeader: boolean;
  hatedTempLeader: boolean;
  primaryHated: TributeState;
  highestCategory: HatedCategory;
  persuadedHoldOffKillers?: TributeState[];
  leaderForgaveImmediateBetrayal?: boolean;
}

export function getTeamHateSpareMultiplier(
  state: EngineState,
  sparingSide: TributeState[],
  targets: TributeState[]
): {
  multiplier: number;
  highestCategory: HatedCategory | null;
  hater: TributeState | null;
  hated: TributeState | null;
} {
  const expandedSparers = getExpandedTeamParty(state, sparingSide);
  let multiplier = 1;
  let highestRank = 0; // 3 = killed_lover (1/8), 2 = killed_ally (1/4), 1 = other (1/2)
  let topHater: TributeState | null = null;
  let topHated: TributeState | null = null;

  for (const s of expandedSparers) {
    if (!s.alive) continue;
    for (const target of targets) {
      if (!target.alive || target.id === s.id) continue;
      const killedLover = didKillRomanticPartnerOf(target, s);
      const killedAlly =
        !killedLover &&
        s.hatedTributes.some(
          (h) =>
            h.targetId === target.id &&
            (h.kind === 'killed_ally' || h.kind === 'friendly_fire_kill')
        );
      const anyHate = killedLover || killedAlly || doesHate(s, target.id);
      if (!anyHate) continue;

      const rank = killedLover ? 3 : killedAlly ? 2 : 1;
      const mult = killedLover ? 0.125 : killedAlly ? 0.25 : 0.5;
      if (mult < multiplier) {
        multiplier = mult;
      }
      if (rank > highestRank) {
        highestRank = rank;
        topHater = s;
        topHated = target;
      }
    }
  }

  return {
    multiplier,
    highestCategory:
      highestRank === 3
        ? 'killed_lover'
        : highestRank === 2
        ? 'killed_ally'
        : highestRank === 1
        ? 'other'
        : null,
    hater: topHater,
    hated: topHated,
  };
}

export function assessPersuasionHateStatus(
  state: EngineState,
  persuaderParty: TributeState[],
  targetParty: TributeState[],
  targetPresentLeader: TributeState,
  options?: {
    detachSinglePersuader?: boolean;
    extraTargetMembers?: TributeState[];
  }
): PersuasionHateStatus {
  const expandTeam = (party: TributeState[], detachSingle: boolean): TributeState[] => {
    const alive = party.filter((p) => p.alive);
    if (alive.length === 0) return alive;
    if (detachSingle && alive.length === 1) return alive;
    const tId = alive[0].teamId;
    if (tId && state.teams[tId] && alive.every((p) => p.teamId === tId)) {
      return getTeamMembers(state, tId);
    }
    return alive;
  };

  const fullPersuader = expandTeam(
    persuaderParty,
    Boolean(options?.detachSinglePersuader)
  );
  const baseFullTarget = expandTeam(targetParty, false);
  const fullTarget = [...baseFullTarget];
  if (options?.extraTargetMembers) {
    for (const extra of options.extraTargetMembers) {
      if (extra.alive && !fullTarget.some((m) => m.id === extra.id)) {
        fullTarget.push(extra);
      }
    }
  }

  const targetTeamId =
    targetParty.find((p) => p.alive && p.teamId && state.teams[p.teamId])?.teamId ?? null;
  const teamLeaderFromState =
    targetTeamId && state.teams[targetTeamId]
      ? state.tributes[state.teams[targetTeamId].leaderId]
      : null;
  const targetTeamLeader =
    teamLeaderFromState && teamLeaderFromState.alive
      ? teamLeaderFromState
      : targetPresentLeader;
  const targetTemporaryLeader =
    targetPresentLeader.id !== targetTeamLeader.id ? targetPresentLeader : null;

  const leaderIds = new Set<string>([targetTeamLeader.id]);
  if (targetTemporaryLeader) leaderIds.add(targetTemporaryLeader.id);

  let killedLeaderLover = false;
  let blockedByAbsentLeaderLoverMurder = false;
  let killedAnyMemberLover = false;
  const hatersInTarget: TargetTeamHaterEntry[] = [];
  const hatedMap = new Map<string, TributeState>();

  for (const hater of fullTarget) {
    if (!hater.alive) continue;
    const hatedList: TributeState[] = [];
    let highestRank = 0; // 3 = killed_lover, 2 = killed_ally, 1 = other
    let primaryHated: TributeState | null = null;

    for (const p of fullPersuader) {
      if (!p.alive || p.id === hater.id) continue;
      const notCurrentlyTeammates = hater.teamId === null || hater.teamId !== p.teamId;
      if (!notCurrentlyTeammates) continue;

      const killedLover = didKillRomanticPartnerOf(p, hater);
      const killedAlly = hater.hatedTributes.some(
        (h) =>
          h.targetId === p.id &&
          (h.kind === 'killed_ally' || h.kind === 'friendly_fire_kill')
      );
      const anyHate = killedLover || hasHate(hater, p.id);

      if (!anyHate) continue;

      hatedList.push(p);
      hatedMap.set(p.id, p);

      const rank = killedLover ? 3 : killedAlly ? 2 : 1;
      if (rank > highestRank) {
        highestRank = rank;
        primaryHated = p;
      }
      if (killedLover) {
        killedAnyMemberLover = true;
        if (leaderIds.has(hater.id)) {
          killedLeaderLover = true;
        }
        // A temporary leader cannot forgive the killer of the regular team leader's romantic partner
        if (targetTemporaryLeader !== null && hater.id === targetTeamLeader.id) {
          blockedByAbsentLeaderLoverMurder = true;
        }
      }
    }

    if (hatedList.length > 0 && primaryHated) {
      hatersInTarget.push({
        hater,
        hatedList,
        highestCategory:
          highestRank === 3 ? 'killed_lover' : highestRank === 2 ? 'killed_ally' : 'other',
        primaryHated,
      });
    }
  }

  let persuaderHasLoverVendetta = false;
  for (const p of fullPersuader) {
    if (!p.alive) continue;
    for (const t of fullTarget) {
      if (!t.alive || t.id === p.id) continue;
      if (didKillRomanticPartnerOf(t, p)) {
        persuaderHasLoverVendetta = true;
        break;
      }
    }
    if (persuaderHasLoverVendetta) break;
  }

  const hatePenaltyEnabled = isHatePersuasionEnabled(state);
  const effectiveBlocked = hatePenaltyEnabled ? blockedByAbsentLeaderLoverMurder : false;
  const persuasionMultiplier = !hatePenaltyEnabled
    ? 1
    : effectiveBlocked
    ? 0
    : killedAnyMemberLover
    ? 0.25
    : hatersInTarget.length > 0
    ? 0.5
    : 1;

  return {
    fullPersuader,
    fullTarget,
    targetTeamLeader,
    targetPresentLeader,
    targetTemporaryLeader,
    killedLeaderLover,
    blockedByAbsentLeaderLoverMurder: effectiveBlocked,
    killedAnyMemberLover,
    hatersInTarget,
    uniqueHatedInPersuader: Array.from(hatedMap.values()),
    persuasionMultiplier,
    persuaderHasLoverVendetta: hatePenaltyEnabled ? persuaderHasLoverVendetta : false,
  };
}

export function applyHatedJoinLeaderConsequences(
  hateStatus: PersuasionHateStatus,
  state?: EngineState
): HatedJoinLeaderConsequence[] {
  const results: HatedJoinLeaderConsequence[] = [];
  if (hateStatus.hatersInTarget.length === 0) return results;

  for (const hatedJoiner of hateStatus.uniqueHatedInPersuader) {
    hatedJoiner.stats.joinedHatedTeam = true;
  }
  if (hateStatus.killedAnyMemberLover && state) {
    state.achievementFlags = {
      ...(state.achievementFlags ?? {}),
      forgiveAndForget: true,
    };
  }

  const decisionLeader =
    hateStatus.targetTemporaryLeader ?? hateStatus.targetTeamLeader;

  for (const entry of hateStatus.hatersInTarget) {
    const { hater, primaryHated, highestCategory, hatedList } = entry;
    if (!hater.alive) continue;

    const loverKillersForHater =
      highestCategory === 'killed_lover'
        ? hatedList.filter((p) => p.alive && didKillRomanticPartnerOf(p, hater))
        : [];

    // If the leader (or temporary leader) personally allowed the killer of their own romantic partner to join,
    // they still hate them for it, but are NOT guaranteed to betray them that night.
    if (hater.id === decisionLeader.id) {
      if (loverKillersForHater.length > 0) {
        if (!hater.forgivenLoverKillerBetrayalIds) {
          hater.forgivenLoverKillerBetrayalIds = [];
        }
        for (const killer of loverKillersForHater) {
          if (!hater.forgivenLoverKillerBetrayalIds.includes(killer.id)) {
            hater.forgivenLoverKillerBetrayalIds.push(killer.id);
          }
        }
        results.push({
          hater,
          hatedTeamLeader: false,
          hatedTempLeader: false,
          primaryHated,
          highestCategory,
          leaderForgaveImmediateBetrayal: true,
        });
      }
      continue;
    }

    // For a non-decision-leader member whose romantic partner was killed by a joiner:
    // Each lover-killer makes a regular persuasion check at 1/4 odds on that member to avoid guaranteed night betrayal.
    const persuadedHoldOffKillers: TributeState[] = [];
    for (const killer of loverKillersForHater) {
      const holdOffOdds =
        getPersuasionProbability(
          killer.cha,
          state?.config.persuasionRateMultiplier ?? 1
        ) * 0.25;
      if (rollChance(holdOffOdds)) {
        if (!hater.forgivenLoverKillerBetrayalIds) {
          hater.forgivenLoverKillerBetrayalIds = [];
        }
        if (!hater.forgivenLoverKillerBetrayalIds.includes(killer.id)) {
          hater.forgivenLoverKillerBetrayalIds.push(killer.id);
        }
        recordSuccessfulPersuasion(
          killer,
          `Persuaded ${hater.name} to hold off on immediate betrayal after killing their partner`
        );
        persuadedHoldOffKillers.push(killer);
      }
    }

    const hateChance =
      highestCategory === 'killed_lover'
        ? 1
        : highestCategory === 'killed_ally'
        ? 0.5
        : 0.25;

    let hatedTeamLeader = false;
    let hatedTempLeader = false;

    if (rollChance(hateChance)) {
      const hp = getPronouns(hater);
      const php = getPronouns(primaryHated);
      const reason =
        highestCategory === 'killed_lover'
          ? `letting ${hp.poss} romantic partner's killer ${primaryHated.name} join the team`
          : highestCategory === 'killed_ally'
          ? `letting ${primaryHated.name} join the team after ${php.subj} killed ${hp.poss} former ally`
          : `letting ${primaryHated.name} join the team despite ${hp.poss} hatred of ${php.obj}`;

      if (
        hateStatus.targetTeamLeader.alive &&
        hateStatus.targetTeamLeader.id !== hater.id
      ) {
        addHate(hater, hateStatus.targetTeamLeader, 'allowed_hated_teammate', reason);
        hatedTeamLeader = true;
      }
      if (
        hateStatus.targetTemporaryLeader &&
        hateStatus.targetTemporaryLeader.alive &&
        hateStatus.targetTemporaryLeader.id !== hater.id
      ) {
        addHate(hater, hateStatus.targetTemporaryLeader, 'allowed_hated_teammate', reason);
        hatedTempLeader = true;
      }
    }

    if (hatedTeamLeader || hatedTempLeader || persuadedHoldOffKillers.length > 0) {
      results.push({
        hater,
        hatedTeamLeader,
        hatedTempLeader,
        primaryHated,
        highestCategory,
        persuadedHoldOffKillers:
          persuadedHoldOffKillers.length > 0 ? persuadedHoldOffKillers : undefined,
      });
    }
  }

  return results;
}

export function buildHatedJoinSuccessText(
  persuaderParty: TributeState[],
  targetParty: TributeState[],
  pLeader: TributeState,
  hateStatus: PersuasionHateStatus,
  consequences: HatedJoinLeaderConsequence[],
  context: 'peaceful' | 'truce' | 'cornucopia' | 'treetop' | 'defection',
  arenaThemeId?: ArenaThemeId
): string {
  const presentLeader = hateStatus.targetPresentLeader;
  const teamLeader = hateStatus.targetTeamLeader;
  const tempLeader = hateStatus.targetTemporaryLeader;
  const isTemp = tempLeader !== null;
  const isTargetTeam = hateStatus.fullTarget.length > 1;
  const fullTargetNames = formatTributeNames(hateStatus.fullTarget);
  const pNames = formatTributeNames(persuaderParty);
  const hatedNames =
    hateStatus.uniqueHatedInPersuader.length > 0
      ? formatTributeNames(hateStatus.uniqueHatedInPersuader)
      : pNames;

  const leaderLabel = isTemp
    ? `the hunting party's temporary leader ${presentLeader.name}`
    : isTargetTeam
    ? `team leader ${presentLeader.name}`
    : presentLeader.name;

  const presentLeaderHates = hateStatus.hatersInTarget.some(
    (h) => h.hater.id === presentLeader.id
  );
  const otherHaters = hateStatus.hatersInTarget
    .filter((h) => h.hater.id !== presentLeader.id)
    .map((h) => h.hater);

  const singlePersuader = persuaderParty.length === 1;
  const pp = getPronouns(pLeader);
  const plp = getPronouns(presentLeader);

  let despiteClause: string;
  if (presentLeaderHates && otherHaters.length === 0) {
    despiteClause = isTargetTeam
      ? `despite ${presentLeader.name} ${plp.refl} hating ${singlePersuader ? pp.obj : hatedNames}`
      : `despite ${presentLeader.name} hating ${singlePersuader ? pp.obj : hatedNames}`;
  } else if (presentLeaderHates && otherHaters.length > 0) {
    despiteClause = `despite ${singlePersuader ? 'being' : `${hatedNames} being`} hated by ${formatTributeNames(otherHaters)} and even ${presentLeader.name} ${plp.refl}`;
  } else {
    despiteClause = `despite ${singlePersuader ? 'being' : `${hatedNames} being`} hated by ${formatTributeNames(otherHaters)}`;
  }

  let baseText: string;
  if (context === 'treetop') {
    const perchUp = getArenaTheme(arenaThemeId).terrain.perchUpPhrase;
    baseText = `${formatTributeNames(targetParty)} ${pv(targetParty, 'spots', 'spot')} ${pLeader.name} ${perchUp}—${pLeader.name} calls down and persuades ${leaderLabel} to let ${pp.obj} join the team ${despiteClause}, climbing down to join them!`;
  } else if (context === 'defection') {
    baseText = `Seeing ${pp.poss} side outnumbered, ${pLeader.name} betrays ${pp.poss} teammates and persuades ${leaderLabel} to let ${pp.obj} switch sides and join the team ${despiteClause}!`;
  } else if (context === 'cornucopia') {
    const hubShort = getArenaTheme(arenaThemeId).locationLabels.cornucopia.replace(/^the\s+/i, '');
    baseText = singlePersuader
      ? `Amid the ${hubShort} chaos, ${pLeader.name} persuades ${leaderLabel} to call a truce and let ${pp.obj} join ${isTargetTeam ? `${teamLeader.name}'s team (${fullTargetNames})` : 'forces'} ${despiteClause}.`
      : `Amid the ${hubShort} chaos, ${pLeader.name} persuades ${leaderLabel} to call a truce and merge ${pNames} with ${isTargetTeam ? `${teamLeader.name}'s team (${fullTargetNames})` : presentLeader.name} ${despiteClause}.`;
  } else if (context === 'peaceful') {
    baseText = singlePersuader
      ? `${pLeader.name} approaches peacefully and persuades ${leaderLabel} to let ${pp.obj} join ${isTargetTeam ? `${teamLeader.name}'s team (${fullTargetNames})` : 'forces'} ${despiteClause}.`
      : `${pLeader.name} steps into view on behalf of ${pNames} and persuades ${leaderLabel} to merge with ${isTargetTeam ? `${teamLeader.name}'s team (${fullTargetNames})` : presentLeader.name} ${despiteClause}.`;
  } else {
    baseText = singlePersuader
      ? `${pLeader.name} persuades ${leaderLabel} to call a truce and let ${pp.obj} join ${isTargetTeam ? `${teamLeader.name}'s team (${fullTargetNames})` : 'forces'} ${despiteClause}.`
      : `${pLeader.name} persuades ${leaderLabel} to call a truce and merge ${pNames} with ${isTargetTeam ? `${teamLeader.name}'s team (${fullTargetNames})` : presentLeader.name} ${despiteClause}.`;
  }

  const hatedBoth = consequences
    .filter((c) => c.hatedTeamLeader && c.hatedTempLeader)
    .map((c) => c.hater);
  const hatedOnlyTeamLeader = consequences
    .filter((c) => c.hatedTeamLeader && !c.hatedTempLeader)
    .map((c) => c.hater);
  const hatedOnlyTempLeader = consequences
    .filter((c) => !c.hatedTeamLeader && c.hatedTempLeader)
    .map((c) => c.hater);

  const falloutParts: string[] = [];
  if (hatedBoth.length > 0 && tempLeader) {
    falloutParts.push(
      `Outraged by the decision, ${formatTributeNames(hatedBoth)} now ${pv(hatedBoth, 'hates', 'hate')} both ${teamLeader.name} and temporary leader ${tempLeader.name} for letting ${hatedNames} join.`
    );
  }
  if (hatedOnlyTeamLeader.length > 0) {
    falloutParts.push(
      `Outraged by the decision, ${formatTributeNames(hatedOnlyTeamLeader)} now ${pv(hatedOnlyTeamLeader, 'hates', 'hate')} ${teamLeader.name} for letting ${hatedNames} join.`
    );
  }
  if (hatedOnlyTempLeader.length > 0 && tempLeader) {
    falloutParts.push(
      `Outraged by the decision, ${formatTributeNames(hatedOnlyTempLeader)} now ${pv(hatedOnlyTempLeader, 'hates', 'hate')} temporary leader ${tempLeader.name} for letting ${hatedNames} join.`
    );
  }

  for (const c of consequences) {
    if (c.persuadedHoldOffKillers && c.persuadedHoldOffKillers.length > 0) {
      const kNames = formatTributeNames(c.persuadedHoldOffKillers);
      const hp = getPronouns(c.hater);
      falloutParts.push(
        `Even so, ${kNames} ${pv(c.persuadedHoldOffKillers, 'persuades', 'persuade')} ${c.hater.name} to hold off on immediate vengeance tonight—though ${c.hater.name} still hates ${c.persuadedHoldOffKillers.length > 1 ? 'them' : getPronouns(c.persuadedHoldOffKillers[0]).obj} for killing ${hp.poss} romantic partner.`
      );
    }
  }

  return falloutParts.length > 0 ? `${baseText} ${falloutParts.join(' ')}` : baseText;
}

export function canFormAlliance(
  state: EngineState,
  partyA: TributeState[],
  partyB: TributeState[],
  options?: {
    detachSingleB?: boolean;
    ignoreHate?: boolean;
    allowHatedPersuasion?: boolean;
    allowFinalTwoSpareAlly?: boolean;
  }
): boolean {
  const effectiveCap = getEffectiveTeamSizeCap(state);
  if (state.config.teamOddsMultiplier <= 0 || effectiveCap <= 1) {
    return false;
  }
  const allowAllSameTeamArctic =
    state.config.arenaThemeId === 'arctic_station' && !state.finalEventOccurred;
  const livingIds = new Set(
    state.tributeOrder.filter((id) => state.tributes[id]?.alive)
  );
  const allowFinalTwoSpare = Boolean(
    options?.allowFinalTwoSpareAlly && livingIds.size === 2
  );
  if (livingIds.size <= 2 && !allowFinalTwoSpare && !allowAllSameTeamArctic) return false;

  // Expand any tribute belonging to an existing team (including 1-person camp/hunting subgroups)
  // so merging won't violate teamSizeCap or accidentally put all 3+ living tributes on one team.
  const expandFullTeamIfMember = (
    party: TributeState[],
    detachSingle: boolean
  ): TributeState[] => {
    const aliveParty = party.filter((p) => p.alive);
    if (aliveParty.length === 0) return aliveParty;
    if (detachSingle && aliveParty.length === 1) return aliveParty;
    const tId = aliveParty[0].teamId;
    if (tId && state.teams[tId] && aliveParty.every((p) => p.teamId === tId)) {
      return getTeamMembers(state, tId);
    }
    return aliveParty;
  };

  const fullA = expandFullTeamIfMember(partyA, false);
  const fullB = expandFullTeamIfMember(partyB, Boolean(options?.detachSingleB));

  // Green Lantern Corps Teams mode: only same-Corps tributes may ally, and same-Corps merges ignore normal team caps
  if (isGreenLanternCorpsTeamsMode(state)) {
    const combined = [...fullA, ...fullB].filter((m) => m.alive);
    if (combined.length < 2) return false;
    const firstCorps = getEffectiveLanternCorps(combined[0]);
    if (!firstCorps || !combined.every((m) => getEffectiveLanternCorps(m) === firstCorps)) {
      return false;
    }
    return true;
  }

  if (fullA.length + fullB.length > effectiveCap) return false;

  const combinedLivingIds = new Set<string>();
  for (const a of fullA) {
    if (a.alive) combinedLivingIds.add(a.id);
  }
  for (const b of fullB) {
    if (b.alive) combinedLivingIds.add(b.id);
  }
  if (!allowFinalTwoSpare && !allowAllSameTeamArctic && combinedLivingIds.size >= livingIds.size) {
    return false;
  }

  if (options?.allowHatedPersuasion) {
    return true;
  }

  for (const a of fullA) {
    for (const b of fullB) {
      const notCurrentlyTeammates = a.teamId === null || a.teamId !== b.teamId;
      if (
        a.formerBetrayedIds.includes(b.id) ||
        b.formerBetrayedIds.includes(a.id) ||
        a.killedLoverOfIds.includes(b.id) ||
        b.killedLoverOfIds.includes(a.id) ||
        (!options?.ignoreHate &&
          notCurrentlyTeammates &&
          (hasHate(a, b.id) || hasHate(b, a.id)))
      ) {
        return false;
      }
    }
  }

  // Also check full team membership for vendetta against a romantic partner's killer,
  // even if a widowed member isn't leader or temporarily wandered off.
  const vendettaCheckA = getExpandedTeamParty(state, fullA);
  const vendettaCheckB = options?.detachSingleB
    ? fullB
    : getExpandedTeamParty(state, fullB);
  for (const a of vendettaCheckA) {
    for (const b of vendettaCheckB) {
      if (a.killedLoverOfIds.includes(b.id) || b.killedLoverOfIds.includes(a.id)) {
        return false;
      }
    }
  }

  // Good tributes refuse to ally with anyone who killed a former ally who did a good deed for them
  if (getKilledAllyGrudgeInfo(state, fullA, fullB, options).blockedByGoodDeed) {
    return false;
  }

  return true;
}

/**
 * Allows a party without a romantic-partner vendetta against the target party to attempt
 * persuading the target party to team up even when members of the target team hate them
 * (persuasion odds are then scaled to 1/2 for hate, 1/4 for a non-leader's murdered lover,
 * or 0% if they killed the party leader's and/or temporary leader's romantic partner).
 */
export function canAttemptAllianceOffer(
  state: EngineState,
  offeringParty: TributeState[],
  targetParty: TributeState[],
  options?: { detachSingleOffering?: boolean }
): boolean {
  const expandedOffering = options?.detachSingleOffering
    ? offeringParty.filter((t) => t.alive)
    : getExpandedTeamParty(state, offeringParty);
  const expandedTarget = getExpandedTeamParty(state, targetParty);
  if (expandedOffering.length === 0 || expandedTarget.length === 0) return false;
  if (
    expandedOffering.some((m) => m.biomeState?.foIsFeral) ||
    expandedTarget.some((m) => m.biomeState?.foIsFeral)
  ) {
    return false;
  }
  const effectiveCap = getEffectiveTeamSizeCap(state);
  const allowAllSameTeamArctic =
    state.config.arenaThemeId === 'arctic_station' && !state.finalEventOccurred;
  if (expandedOffering.length + expandedTarget.length > effectiveCap) {
    return false;
  }
  const livingIds = new Set(
    state.tributeOrder.filter((id) => state.tributes[id]?.alive)
  );
  if (livingIds.size <= 2 && !allowAllSameTeamArctic) return false;
  const combinedIds = new Set<string>();
  for (const m of expandedOffering) combinedIds.add(m.id);
  for (const m of expandedTarget) combinedIds.add(m.id);
  if (!allowAllSameTeamArctic && combinedIds.size >= livingIds.size) return false;

  if (!isHatePersuasionEnabled(state)) {
    return true;
  }

  // Tributes can still attempt to persuade even if someone on the target team killed their
  // former ally (1/2 attempt odds) or former romantic partner (1/4 attempt odds).
  const conflict = getAllianceHateConflict(state, expandedOffering, expandedTarget);
  if (conflict.aHatesB === null) return true;
  if (
    getPersuadeAttemptHateMultiplier(state, expandedOffering, expandedTarget, options) < 1
  ) {
    return true;
  }
  return expandedOffering.length <= expandedTarget.length;
}

/**
 * Multiplier on a party's odds of choosing the Persuade option when they hate someone on the
 * target team for killing a former romantic partner (0.25x) or killing a former ally (0.5x).
 * Respects hatePersuasionPenaltiesEnabled config flag.
 */
export function getPersuadeAttemptHateMultiplier(
  state: EngineState,
  offeringParty: TributeState[],
  targetParty: TributeState[],
  options?: { detachSingleOffering?: boolean }
): number {
  const expandedOffering = options?.detachSingleOffering
    ? offeringParty.filter((t) => t.alive)
    : getExpandedTeamParty(state, offeringParty);
  const expandedTarget = getExpandedTeamParty(state, targetParty);

  const bountyMult =
    expandedOffering.some((t) => t.alive && t.hasCapitolBounty) ||
    expandedTarget.some((t) => t.alive && t.hasCapitolBounty)
      ? 0.5
      : 1;

  if (!isHatePersuasionEnabled(state)) return bountyMult;

  let hasKilledLover = false;
  let hasKilledAlly = false;
  for (const o of expandedOffering) {
    if (!o.alive) continue;
    for (const t of expandedTarget) {
      if (!t.alive || o.id === t.id) continue;
      if (didKillRomanticPartnerOf(t, o)) {
        hasKilledLover = true;
        break;
      }
      const hatesForAlly =
        o.hatedTributes.some(
          (h) =>
            h.targetId === t.id &&
            (h.kind === 'killed_ally' || h.kind === 'friendly_fire_kill')
        ) ||
        (o.killedAllyGrudges ?? []).some((g) => g.killerId === t.id);
      if (hatesForAlly) {
        hasKilledAlly = true;
      }
    }
    if (hasKilledLover) break;
  }

  const bestFriendBoost = hasPastBestFriendBetweenParties(state, expandedOffering, expandedTarget)
    ? 2.0
    : 1;

  // Green Lantern Corps team affinity & Black Lantern Power Battery isolation
  let lanternAffinityMult = 1;
  if (state.config.arenaThemeId === 'green_lantern_oa') {
    const hasBearerOffer = expandedOffering.some((m) => m.hasBlackPowerBattery);
    const hasBearerTarget = expandedTarget.some((m) => m.hasBlackPowerBattery);
    const hasNonMinionOffer = expandedOffering.some((m) => !m.isBlackLanternMinion && !m.hasBlackPowerBattery);
    const hasNonMinionTarget = expandedTarget.some((m) => !m.isBlackLanternMinion && !m.hasBlackPowerBattery);
    if ((hasBearerOffer && hasNonMinionTarget) || (hasBearerTarget && hasNonMinionOffer)) {
      lanternAffinityMult = 0.22;
    } else {
      const GOOD_CORPS = new Set(['Green', 'Blue', 'Indigo', 'Violet', 'White']);
      const BAD_CORPS = new Set(['Yellow', 'Red', 'Orange', 'Black']);
      const repA = expandedOffering.find((m) => m.lanternColor)?.lanternColor;
      const repB = expandedTarget.find((m) => m.lanternColor)?.lanternColor;
      if (repA && repB) {
        if (repA === repB) {
          lanternAffinityMult = 2.0;
        } else if (GOOD_CORPS.has(repA) && GOOD_CORPS.has(repB)) {
          lanternAffinityMult = 1.4;
        } else if (BAD_CORPS.has(repA) && BAD_CORPS.has(repB)) {
          lanternAffinityMult = 1.35;
        } else {
          lanternAffinityMult = 0.38;
        }
      }
    }
  }

  const baseScale = hasKilledLover ? 0.25 : hasKilledAlly ? 0.5 : 1;
  return baseScale * bountyMult * bestFriendBoost * lanternAffinityMult;
}

function pickLeaderBetweenTwo(a: TributeState, b: TributeState): TributeState {
  const candidates = [a, b];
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

function getCurrentGroupLeader(
  state: EngineState,
  party: TributeState[]
): TributeState {
  const tId = party[0]?.teamId ?? null;
  if (tId && state.teams[tId]) {
    const leader = state.tributes[state.teams[tId].leaderId];
    if (leader && leader.alive && party.some((p) => p.id === leader.id)) {
      return leader;
    }
  }
  return party[0];
}

export function mergePartiesIntoTeam(
  state: EngineState,
  partyA: TributeState[],
  partyB: TributeState[],
  forcedLeaderId?: string,
  phaseLabel = 'Unknown',
  joinReason = 'joined the team'
): TeamState {
  const livingA = partyA.filter((t) => t.alive);
  const livingB = partyB.filter((t) => t.alive);

  // If a solo wandered-off tribute is merging with another party, cleanly detach them from
  // their old team first so the rest of their old team remains intact (or dissolves if 1 remains).
  const detachIfLoneSeparatedMember = (party: TributeState[]): void => {
    if (party.length !== 1) return;
    const lone = party[0];
    if (lone.isBlackLanternMinion) return;
    if (!lone.teamId || !state.teams[lone.teamId]) return;
    const oldTeamId = lone.teamId;
    const oldTeam = state.teams[oldTeamId];
    const otherLiving = getTeamMembers(state, oldTeamId).filter((m) => m.id !== lone.id);
    if (otherLiving.length === 0) return;
    oldTeam.memberIds = oldTeam.memberIds.filter((id) => id !== lone.id);
    lone.teamId = null;
    recordTeamMembershipEvent(
      state,
      oldTeamId,
      'left',
      [lone],
      phaseLabel,
      joinReason
    );
    if (oldTeam.leaderId === lone.id && otherLiving.length >= 2) {
      const newLeader = electNewTeamLeader(state, oldTeam);
      if (newLeader) {
        recordTeamLeaderChange(
          state,
          oldTeamId,
          lone.name,
          newLeader.name,
          phaseLabel,
          'previous leader joined another alliance'
        );
      }
    }
    dissolveTeamIfSingle(
      state,
      oldTeamId,
      phaseLabel,
      'only one member remained after a teammate joined another alliance'
    );
  };

  detachIfLoneSeparatedMember(livingA);
  detachIfLoneSeparatedMember(livingB);

  const findExistingTeamId = (party: TributeState[]): string | null => {
    if (party.length < 2) return null;
    const tId = party[0]?.teamId ?? null;
    if (tId && state.teams[tId] && party.every((p) => p.teamId === tId)) {
      return tId;
    }
    return null;
  };

  const teamAId = findExistingTeamId(livingA);
  const teamBId = findExistingTeamId(livingB);

  const leaderA = livingA.length > 0 ? getCurrentGroupLeader(state, livingA) : null;
  const leaderB = livingB.length > 0 ? getCurrentGroupLeader(state, livingB) : null;

  let resolvedLeaderId: string | undefined = forcedLeaderId;
  if (!resolvedLeaderId) {
    if (leaderA && leaderB) {
      if (livingA.length > livingB.length) {
        resolvedLeaderId = leaderA.id;
      } else if (livingB.length > livingA.length) {
        resolvedLeaderId = leaderB.id;
      } else {
        resolvedLeaderId = pickLeaderBetweenTwo(leaderA, leaderB).id;
      }
    } else {
      resolvedLeaderId = (leaderA ?? leaderB)?.id;
    }
  }

  // Case 1: Solo tribute(s) joining a single existing team
  if ((teamAId && !teamBId) || (!teamAId && teamBId)) {
    const hostTeamId = (teamAId ?? teamBId)!;
    const hostTeam = state.teams[hostTeamId];
    const joiners = (teamAId ? livingB : livingA).filter(
      (m) => !hostTeam.memberIds.includes(m.id)
    );
    for (const j of joiners) {
      // Detach from any stray team just in case
      if (j.teamId && j.teamId !== hostTeamId && state.teams[j.teamId]) {
        state.teams[j.teamId].memberIds = state.teams[j.teamId].memberIds.filter(
          (id) => id !== j.id
        );
        recordTeamMembershipEvent(
          state,
          j.teamId,
          'left',
          [j],
          phaseLabel,
          joinReason
        );
        dissolveTeamIfSingle(state, j.teamId, phaseLabel);
      }
      if (!hostTeam.trap && j.trap) {
        hostTeam.trap = j.trap;
        hostTeam.trapOwnerId = j.id;
        hostTeam.trapDormant = j.trapDormant;
      }
      j.teamId = hostTeamId;
      j.joinedTeamDay = Math.max(1, state.dayNumber || 1);
      j.trap = null;
      j.trapDormant = false;
      hostTeam.memberIds.push(j.id);
    }
    if (resolvedLeaderId && hostTeam.memberIds.includes(resolvedLeaderId)) {
      const prevLeaderId = hostTeam.leaderId;
      hostTeam.leaderId = resolvedLeaderId;
      if (prevLeaderId !== resolvedLeaderId) {
        const prevName = state.tributes[prevLeaderId]?.name ?? 'Unknown';
        const nextName = state.tributes[resolvedLeaderId]?.name ?? 'Unknown';
        recordTeamLeaderChange(
          state,
          hostTeamId,
          prevName,
          nextName,
          phaseLabel,
          'leadership transferred during alliance'
        );
      }
    }
    if (joiners.length > 0) {
      recordTeamMembershipEvent(
        state,
        hostTeamId,
        'joined',
        joiners,
        phaseLabel,
        joinReason
      );
    }
    if (state.tributes[hostTeam.leaderId]) {
      updateTributePeaks(state, state.tributes[hostTeam.leaderId]);
    }
    return hostTeam;
  }

  // Case 2: Two separate teams merging OR two solo parties forming a new team
  const oldTeamIds = new Set<string>();
  const allMembers: TributeState[] = [];
  for (const t of [...livingA, ...livingB]) {
    if (!allMembers.some((m) => m.id === t.id)) {
      allMembers.push(t);
      if (t.teamId && state.teams[t.teamId]) oldTeamIds.add(t.teamId);
    }
  }

  // Include any temporarily wandered-off teammates of full merging teams so no tribute is orphaned
  for (const oldId of oldTeamIds) {
    for (const m of getTeamMembers(state, oldId)) {
      if (!allMembers.some((existing) => existing.id === m.id)) {
        allMembers.push(m);
      }
    }
  }

  const trapCarrier = allMembers.find((m) => m.trap);
  let inheritedTrap = trapCarrier?.trap ?? null;
  let inheritedTrapOwnerId: string | null = trapCarrier?.id ?? null;
  let inheritedTrapDormant = trapCarrier?.trapDormant ?? false;
  for (const oldId of oldTeamIds) {
    if (!inheritedTrap && state.teams[oldId]?.trap) {
      inheritedTrap = state.teams[oldId].trap;
      inheritedTrapOwnerId = state.teams[oldId].trapOwnerId ?? null;
      inheritedTrapDormant = Boolean(state.teams[oldId].trapDormant);
    }
    delete state.teams[oldId];
  }

  const teamId = nextId('team');
  const team: TeamState = {
    id: teamId,
    leaderId: resolvedLeaderId ?? allMembers[0].id,
    memberIds: allMembers.map((m) => m.id),
    location: allMembers[0].location,
    trap: inheritedTrap,
    trapOwnerId: inheritedTrapOwnerId,
    trapDormant: inheritedTrapDormant,
  };
  state.teams[teamId] = team;
  const mergeDay = Math.max(1, state.dayNumber || 1);
  for (const m of allMembers) {
    m.teamId = teamId;
    if (!m.joinedTeamDay) m.joinedTeamDay = mergeDay;
    m.trap = null;
    m.trapDormant = false;
  }

  if (!resolvedLeaderId) {
    electNewTeamLeader(state, team);
  }

  const isMergedTeams = oldTeamIds.size >= 2;
  recordTeamFormed(
    state,
    team,
    phaseLabel,
    isMergedTeams ? 'formed by merging alliances' : undefined
  );
  const newTeamNum = state.teamHistory[state.teamHistory.length - 1]?.teamNumber;

  for (const oldId of oldTeamIds) {
    endTeamRecord(
      state,
      oldId,
      phaseLabel,
      newTeamNum ? `merged into Team #${newTeamNum}` : 'merged into another alliance'
    );
  }

  if (state.tributes[team.leaderId]) {
    updateTributePeaks(state, state.tributes[team.leaderId]);
  }
  return team;
}

function triggerAffairCombatIfRolled(
  state: EngineState,
  team: TeamState,
  cheaters: TributeState[],
  cheatedOnPartners: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  onAffairCombat?: (partyA: TributeState[], partyB: TributeState[]) => void,
  options?: {
    conflictLabel?: string;
    alwaysBackWrongedIds?: string[];
  }
): boolean {
  if (!state.teams[team.id]) return false;
  if (
    state.comicWorldState?.blackestNightActive ||
    team.id === 'coalition_of_light' ||
    team.id === 'star_squad_rebellion' ||
    isCapitolSiegeMode(state) ||
    (isGreenLanternCorpsTeamsMode(state) && team.id.startsWith('gl_corps_'))
  ) {
    return false;
  }
  const livingCheaters = cheaters.filter((t) => t.alive && t.teamId === team.id);
  const livingCheatedOn = cheatedOnPartners.filter((t) => t.alive && t.teamId === team.id);
  if (livingCheaters.length === 0 || livingCheatedOn.length === 0) return false;
  if (state.config.arenaThemeId === 'labyrinth_maze') {
    const firstRing = livingCheatedOn[0].biomeState?.labyrinthRing ?? 0;
    const allSameRing = [...livingCheatedOn, ...livingCheaters].every(
      (t) => (t.biomeState?.labyrinthRing ?? 0) === firstRing
    );
    if (!allSameRing) return false;
  }

  // 25% chance of combat when an affair / cheating accusation triggers confrontation
  if (!rollChance(0.25)) return false;

  const conflictLabel = options?.conflictLabel ?? 'over the affair';
  const alwaysBackWrongedIds = new Set(options?.alwaysBackWrongedIds ?? []);

  const currentMembers = getTeamMembers(state, team.id);
  const bystanders = currentMembers.filter(
    (m) =>
      !livingCheaters.some((c) => c.id === m.id) &&
      !livingCheatedOn.some((p) => p.id === m.id)
  );

  // Team of 3 (or no uninvolved bystanders): fight breaks out directly
  if (bystanders.length === 0) {
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: pickRandom([
        `Fury erupts in camp—${formatTributeNames(livingCheatedOn)} ${pv(livingCheatedOn, 'draws', 'draw')} ${livingCheatedOn.length > 1 ? 'weapons' : `${getPronouns(livingCheatedOn[0]).poss} weapon`} on ${formatTributeNames(livingCheaters)} ${conflictLabel}, and with no one left to intervene, a violent fight breaks out!`,
        `Blinded by fury ${conflictLabel}, ${formatTributeNames(livingCheatedOn)} ${pv(livingCheatedOn, 'lunges', 'lunge')} at ${formatTributeNames(livingCheaters)} as the confrontation explodes into combat!`,
        `Shouting gives way to steel as ${formatTributeNames(livingCheatedOn)} ${pv(livingCheatedOn, 'attacks', 'attack')} ${formatTributeNames(livingCheaters)} ${conflictLabel}!`,
      ]),
      involvedIds: [...livingCheatedOn.map((t) => t.id), ...livingCheaters.map((t) => t.id)],
    });
    splitOffSubteam(
      state,
      team,
      livingCheaters,
      livingCheatedOn,
      phaseLabel,
      `split apart when a confrontation ${conflictLabel} turned violent`
    );
    onAffairCombat?.(livingCheatedOn, livingCheaters);
    return true;
  }

  // Team of > 3 with uninvolved bystanders: 50% defuse, 20% do nothing, 30% pick a side
  const reactionRoll = Math.random();
  if (reactionRoll < 0.5) {
    // 50% Defuse
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: pickRandom([
        `${formatTributeNames(livingCheatedOn)} ${pv(livingCheatedOn, 'reaches', 'reach')} for a weapon to attack ${formatTributeNames(livingCheaters)} ${conflictLabel}, but ${formatTributeNames(bystanders)} ${pv(bystanders, 'steps', 'step')} between them and defuses the confrontation before blood is spilled.`,
        `Weapons nearly come out ${conflictLabel}, until ${formatTributeNames(bystanders)} ${pv(bystanders, 'intervenes', 'intervene')} and manages to calm everyone down before a fight starts.`,
        `Tensions threaten to explode into violence between ${formatTributeNames(livingCheatedOn)} and ${formatTributeNames(livingCheaters)} ${conflictLabel}, but ${formatTributeNames(bystanders)} ${pv(bystanders, 'talks', 'talk')} them down and stops the fight.`,
      ]),
      involvedIds: currentMembers.map((m) => m.id),
    });
    return false;
  }

  if (reactionRoll < 0.7) {
    // 20% Do nothing — bystanders stay out of it; wronged and accused fight directly
    logs.push({
      id: nextId('log'),
      category: 'combat',
      text: pickRandom([
        `A fight breaks out between ${formatTributeNames(livingCheatedOn)} and ${formatTributeNames(livingCheaters)} ${conflictLabel} while ${formatTributeNames(bystanders)} ${pv(bystanders, 'stands', 'stand')} back and refuses to get involved!`,
        `${formatTributeNames(bystanders)} ${pv(bystanders, 'steps', 'step')} aside and watches without interfering as ${formatTributeNames(livingCheatedOn)} and ${formatTributeNames(livingCheaters)} come to blows ${conflictLabel}!`,
      ]),
      involvedIds: currentMembers.map((m) => m.id),
    });

    const fighterIds = new Set([
      ...livingCheaters.map((c) => c.id),
      ...livingCheatedOn.map((p) => p.id),
    ]);
    markBetrayalBlacklist(
      livingCheaters.map((c) => c.id),
      livingCheatedOn.map((p) => p.id),
      state
    );

    // Keep bystanders in originalTeam (dissolving if only 1 bystander remains)
    if (state.teams[team.id]) {
      const fighters = [...livingCheatedOn, ...livingCheaters];
      state.teams[team.id].memberIds = bystanders.map((b) => b.id);
      recordTeamMembershipEvent(
        state,
        team.id,
        'left',
        fighters,
        phaseLabel,
        `broke away to fight ${conflictLabel}`
      );
      if (bystanders.length >= 2 && fighterIds.has(state.teams[team.id].leaderId)) {
        const prevLeaderId = state.teams[team.id].leaderId;
        const newLeader = electNewTeamLeader(state, state.teams[team.id]);
        if (newLeader && newLeader.id !== prevLeaderId) {
          recordTeamLeaderChange(
            state,
            team.id,
            state.tributes[prevLeaderId]?.name ?? 'Unknown',
            newLeader.name,
            phaseLabel,
            'previous leader broke away during a camp fight'
          );
        }
      }
      dissolveTeamIfSingle(
        state,
        team.id,
        phaseLabel,
        'only one bystander remained after an internal fight split'
      );
    }

    // Form separate combat groups for both sides
    if (livingCheaters.length >= 2) {
      const cheaterTeamId = nextId('team');
      const cheaterTeam: TeamState = {
        id: cheaterTeamId,
        leaderId: livingCheaters[0].id,
        memberIds: livingCheaters.map((c) => c.id),
        location: livingCheaters[0].location,
        trap: null,
      };
      state.teams[cheaterTeamId] = cheaterTeam;
      for (const c of livingCheaters) c.teamId = cheaterTeamId;
      recordTeamFormed(state, cheaterTeam, phaseLabel, `split off during a fight ${conflictLabel}`);
    } else {
      for (const c of livingCheaters) c.teamId = null;
    }

    if (livingCheatedOn.length >= 2) {
      const cheatedTeamId = nextId('team');
      const cheatedTeam: TeamState = {
        id: cheatedTeamId,
        leaderId: livingCheatedOn[0].id,
        memberIds: livingCheatedOn.map((p) => p.id),
        location: livingCheatedOn[0].location,
        trap: null,
      };
      state.teams[cheatedTeamId] = cheatedTeam;
      for (const p of livingCheatedOn) p.teamId = cheatedTeamId;
      recordTeamFormed(state, cheatedTeam, phaseLabel, `split off during a fight ${conflictLabel}`);
    } else {
      for (const p of livingCheatedOn) p.teamId = null;
    }

    onAffairCombat?.(livingCheatedOn, livingCheaters);
    return true;
  }

  // 30% Pick a side — each bystander is 2x as likely (2/3) to side with wronged side than cheaters (1/3)
  const cheatedSide: TributeState[] = [...livingCheatedOn];
  const cheaterSide: TributeState[] = [...livingCheaters];
  const sidedWithCheated: TributeState[] = [];
  const sidedWithCheaters: TributeState[] = [];

  for (const b of bystanders) {
    if (alwaysBackWrongedIds.has(b.id) || rollChance(2 / 3)) {
      cheatedSide.push(b);
      sidedWithCheated.push(b);
    } else {
      cheaterSide.push(b);
      sidedWithCheaters.push(b);
    }
  }

  const sideNotes: string[] = [];
  if (sidedWithCheated.length > 0) {
    sideNotes.push(
      `${formatTributeNames(sidedWithCheated)} ${pv(sidedWithCheated, 'backs', 'back')} ${formatTributeNames(livingCheatedOn)}`
    );
  }
  if (sidedWithCheaters.length > 0) {
    sideNotes.push(
      `${formatTributeNames(sidedWithCheaters)} ${pv(sidedWithCheaters, 'sides', 'side')} with ${formatTributeNames(livingCheaters)}`
    );
  }

  logs.push({
    id: nextId('log'),
    category: 'combat',
    text: `The confrontation ${conflictLabel} tears the team apart! ${sideNotes.join(', while ')} as an all-out brawl erupts (${formatTributeNames(cheatedSide)} vs ${formatTributeNames(cheaterSide)})!`,
    involvedIds: currentMembers.map((m) => m.id),
  });

  splitOffSubteam(
    state,
    team,
    cheaterSide,
    cheatedSide,
    phaseLabel,
    `split into opposing sides ${conflictLabel}`
  );
  onAffairCombat?.(cheatedSide, cheaterSide);
  return true;
}

function exposeAndFinalizeAffair(
  state: EngineState,
  team: TeamState,
  partnerA: TributeState,
  partnerB: TributeState,
  oldPartnerA: TributeState | undefined,
  oldPartnerB: TributeState | undefined,
  exposedByWitnesses: TributeState[],
  alreadyRecordedStat: boolean,
  logs: LogEntry[],
  phaseLabel: string,
  onAffairCombat?: (partyA: TributeState[], partyB: TributeState[]) => void,
  justBrokeUpPairs?: Set<string>,
  cheatedTonightIds?: Set<string>
): void {
  // Capture any prior secret intimacy count and remove the active secret affair entry for this group
  const matchingAffair = state.secretAffairs.find((sa) => {
    const ids = getSecretAffairMemberIds(sa);
    return ids.includes(partnerA.id) && ids.includes(partnerB.id);
  });
  const priorIntimateCount = matchingAffair?.intimateCount ?? 0;
  state.secretAffairs = state.secretAffairs.filter((sa) => {
    if (matchingAffair && sa.id === matchingAffair.id) return false;
    const ids = getSecretAffairMemberIds(sa);
    return !(ids.includes(partnerA.id) && ids.includes(partnerB.id));
  });

  const exposureByText =
    exposedByWitnesses.length > 0
      ? `exposed by ${formatTributeNames(exposedByWitnesses)}`
      : null;

  const oldPartnersA = getLivingPartners(state, partnerA).filter(
    (p) => p.id !== partnerB.id
  );
  if (oldPartnerA && oldPartnerA.alive && !oldPartnersA.some((p) => p.id === oldPartnerA.id)) {
    oldPartnersA.push(oldPartnerA);
  }
  const oldPartnersB = getLivingPartners(state, partnerB).filter(
    (p) => p.id !== partnerA.id
  );
  if (oldPartnerB && oldPartnerB.alive && !oldPartnersB.some((p) => p.id === oldPartnerB.id)) {
    oldPartnersB.push(oldPartnerB);
  }

  // Mark caught-in-affair badge stat and record bad deed for affair sex
  partnerA.stats.caughtInAffair = true;
  partnerB.stats.caughtInAffair = true;
  if (oldPartnersA.length > 0) cheatedTonightIds?.add(partnerA.id);
  if (oldPartnersB.length > 0) cheatedTonightIds?.add(partnerB.id);
  recordBadDeedCommitted(partnerA, `Had sex with affair partner ${partnerB.name}`);
  recordBadDeedCommitted(partnerB, `Had sex with affair partner ${partnerA.name}`);

  // Caught-cheating recovery checks (seduction into the relationship, or 1/4 persuasion + 50% cut-off affair)
  // Applied cleanly when one side has cheated-on romantic partner(s)
  const recoverySides: {
    cheater: TributeState;
    affairPartner: TributeState;
    betrayed: TributeState[];
    affairPartnerHasOtherPartners: boolean;
  }[] = [];
  if (oldPartnersA.length > 0 && oldPartnersB.length === 0) {
    recoverySides.push({
      cheater: partnerA,
      affairPartner: partnerB,
      betrayed: oldPartnersA,
      affairPartnerHasOtherPartners: false,
    });
  } else if (oldPartnersB.length > 0 && oldPartnersA.length === 0) {
    recoverySides.push({
      cheater: partnerB,
      affairPartner: partnerA,
      betrayed: oldPartnersB,
      affairPartnerHasOtherPartners: false,
    });
  }

  if (recoverySides.length === 1) {
    const { cheater, affairPartner, betrayed } = recoverySides[0];
    const betrayedNames = formatTributeNames(betrayed);
    if (!alreadyRecordedStat) {
      recordAffairStat(cheater, affairPartner.name, betrayedNames, phaseLabel);
    }

    // 1. Affair partner runs a regular seduction check on the cheated-on partner(s) (only if polycules are enabled!)
    const allowPolycules = getResolvedAffairsAndPolyculesMode(state) === 'affairs_and_polycules';
    let seducedAll = allowPolycules && betrayed.length > 0;
    if (allowPolycules) {
      for (const bp of betrayed) {
        const prob = getSeductionProbabilityForPair(state, affairPartner, bp, {
          ignoreMoralityAndMonogamy: true,
        });
        if (prob <= 0 || !rollChance(prob)) {
          seducedAll = false;
          break;
        }
      }
    }

    if (seducedAll) {
      // Forgive cheating and add affairPartner into the regular relationship (while cheated-on still hates both!)
      const activeRom = findActiveRomanceForTribute(state, cheater.id);
      const groupMembers = [cheater, ...betrayed];
      for (const gm of groupMembers) {
        addRomanticLink(affairPartner, gm);
        clearGoodDeedsBetween(affairPartner, gm);
      }
      for (const bp of betrayed) {
        const bpP = getPronouns(bp);
        addHate(
          bp,
          cheater,
          'believed_cheating_ex',
          `cheating on ${bpP.obj} with ${affairPartner.name}`
        );
        addHate(
          bp,
          affairPartner,
          'believed_affair_partner',
          `having an affair with ${bpP.poss} romantic partner ${cheater.name}`
        );
        if (!bp.cheatedOnByHistoryIds.includes(cheater.id)) {
          bp.cheatedOnByHistoryIds.push(cheater.id);
        }
        if (!bp.cheatedByAffairIds.includes(cheater.id)) {
          bp.cheatedByAffairIds.push(cheater.id);
        }
        if (!bp.cheatedByAffairIds.includes(affairPartner.id)) {
          bp.cheatedByAffairIds.push(affairPartner.id);
        }
        updateTributePeaks(state, bp);
      }
      if (activeRom) {
        const updatedIds = [...getRomanceMemberIds(activeRom)];
        if (!updatedIds.includes(affairPartner.id)) updatedIds.push(affairPartner.id);
        activeRom.memberIds = updatedIds;
        if (!activeRom.allMemberIds) {
          activeRom.allMemberIds = [activeRom.tributeAId, activeRom.tributeBId];
          activeRom.allMemberNames = [activeRom.tributeAName, activeRom.tributeBName];
          activeRom.allMemberDistricts = [activeRom.districtA, activeRom.districtB];
        }
        if (!activeRom.allMemberIds.includes(affairPartner.id)) {
          activeRom.allMemberIds.push(affairPartner.id);
          activeRom.allMemberNames?.push(affairPartner.name);
          activeRom.allMemberDistricts?.push(affairPartner.district);
        }
        activeRom.maxMemberCount = Math.max(activeRom.maxMemberCount ?? 2, updatedIds.length);
        if (!activeRom.memberIntimateCounts) activeRom.memberIntimateCounts = {};
        activeRom.memberIntimateCounts[affairPartner.id] =
          (activeRom.memberIntimateCounts[affairPartner.id] ?? 0) + priorIntimateCount + 1;
        activeRom.memberIntimateCounts[cheater.id] =
          (activeRom.memberIntimateCounts[cheater.id] ?? activeRom.intimateCount) + 1;
        if (!activeRom.membershipEvents) activeRom.membershipEvents = [];
        activeRom.membershipEvents.push({
          phaseLabel,
          kind: 'joined',
          tributeId: affairPartner.id,
          tributeName: affairPartner.name,
          district: affairPartner.district,
          detail: `seduced ${betrayedNames} after being caught cheating with ${cheater.name} and joined the relationship`,
        });
        if (updatedIds.length >= 3) {
          for (const id of updatedIds) {
            const mem = state.tributes[id];
            if (mem) mem.stats.inPolycule3Plus = true;
          }
        }
      }
      // Close any separate secret-affair romance record cleanly since it merged into the main relationship
      const linkedSecretRom = findRomanceRecordForSecretAffair(state, matchingAffair);
      if (linkedSecretRom && linkedSecretRom.id !== activeRom?.id) {
        linkedSecretRom.isCurrent = false;
        linkedSecretRom.isSecretAffair = false;
        linkedSecretRom.endedPhaseLabel = phaseLabel;
        linkedSecretRom.endedReason = 'cheated';
        linkedSecretRom.endedDetail = `merged into ${betrayedNames} and ${cheater.name}'s relationship`;
      }
      for (const gm of [...groupMembers, affairPartner]) {
        if (groupMembers.length + 1 >= 3) gm.stats.inPolycule3Plus = true;
        updateTributePeaks(state, gm);
      }
      for (const bp of betrayed) {
        exonerateAffairWhistleblowers(state, bp, cheater, affairPartner, logs);
      }
      handleHerpesTransmission(state, cheater, affairPartner, logs);
      const introCatch =
        exposedByWitnesses.length > 0
          ? `${formatTributeNames(exposedByWitnesses)} ${pv(exposedByWitnesses, 'exposes', 'expose')} ${cheater.name} and ${affairPartner.name}'s affair to ${betrayedNames}`
          : `${betrayedNames} ${pv(betrayed, 'catches', 'catch')} ${cheater.name} cheating with ${affairPartner.name}`;
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${introCatch}—but ${affairPartner.name} manages to seduce ${betrayedNames} on the spot! Though ${betrayedNames} still ${pv(betrayed, 'resents', 'resent')} them both for cheating, ${betrayedNames} ${pv(betrayed, 'forgives', 'forgive')} the affair and ${pv(betrayed, 'welcomes', 'welcome')} ${affairPartner.name} into their relationship.`,
        involvedIds: Array.from(
          new Set([
            cheater.id,
            affairPartner.id,
            ...betrayed.map((b) => b.id),
            ...exposedByWitnesses.map((w) => w.id),
          ])
        ),
      });
      return;
    }

    // 2. Seduction failed -> cheater attempts a 1/4-odds persuasion check on each cheated-on partner
    const convinced: TributeState[] = [];
    const unconvinced: TributeState[] = [];
    const persuadeOdds =
      getPersuasionProbability(
        cheater.cha,
        state.config.persuasionRateMultiplier
      ) * 0.25;
    for (const bp of betrayed) {
      if (persuadeOdds > 0 && rollChance(persuadeOdds)) {
        convinced.push(bp);
      } else {
        unconvinced.push(bp);
      }
    }

    if (convinced.length > 0 && rollChance(0.5)) {
      const convincedNames = formatTributeNames(convinced);
      recordSuccessfulPersuasion(
        cheater,
        `Convinced ${convincedNames} to stay together after being caught cheating with ${affairPartner.name}`
      );
      // Cheater cuts off the affair to stay with convinced partner(s)
      const linkedSecretRom = findRomanceRecordForSecretAffair(state, matchingAffair);
      if (linkedSecretRom) {
        linkedSecretRom.isCurrent = false;
        linkedSecretRom.isSecretAffair = false;
        linkedSecretRom.endedPhaseLabel = phaseLabel;
        linkedSecretRom.endedReason = 'breakup';
        linkedSecretRom.endedDetail = `${cheater.name} ended the affair to stay with ${convincedNames}`;
      }
      // Affair partner hates cheater AND convinced partner(s)
      addHate(
        affairPartner,
        cheater,
        'believed_cheating_ex',
        `cutting off their affair to stay with ${convincedNames}`
      );
      for (const cp of convinced) {
        addHate(
          affairPartner,
          cp,
          'believed_affair_partner',
          `getting ${cheater.name} to cut off their affair`
        );
        const cpP = getPronouns(cp);
        addHate(
          cp,
          cheater,
          'believed_cheating_ex',
          `cheating on ${cpP.obj} with ${affairPartner.name}`
        );
        addHate(
          cp,
          affairPartner,
          'believed_affair_partner',
          `having an affair with ${cpP.poss} romantic partner ${cheater.name}`
        );
        if (!cp.cheatedOnByHistoryIds.includes(cheater.id)) {
          cp.cheatedOnByHistoryIds.push(cheater.id);
        }
        if (!cp.cheatedByAffairIds.includes(cheater.id)) {
          cp.cheatedByAffairIds.push(cheater.id);
        }
        if (!cp.cheatedByAffairIds.includes(affairPartner.id)) {
          cp.cheatedByAffairIds.push(affairPartner.id);
        }
        exonerateAffairWhistleblowers(state, cp, cheater, affairPartner, logs);
        updateTributePeaks(state, cp);
      }

      // If in a poly relationship and some partners were NOT convinced, those unconvinced partners leave
      // and hate everyone who stays in the relationship (cheater + convinced) as well as affairPartner
      justBrokeUpPairs?.add(pairKey(cheater.id, affairPartner.id));
      const stayingMembers = [cheater, ...convinced];
      for (const u of unconvinced) {
        const uP = getPronouns(u);
        removeTributeFromActiveRomance(
          state,
          u,
          phaseLabel,
          'left',
          `left the relationship after ${cheater.name} was caught cheating with ${affairPartner.name}`,
          'cheated'
        );
        for (const stayer of stayingMembers) {
          justBrokeUpPairs?.add(pairKey(u.id, stayer.id));
          addHate(
            u,
            stayer,
            'believed_cheating_ex',
            stayer.id === cheater.id
              ? `cheating on ${uP.obj} with ${affairPartner.name}`
              : `staying in the relationship with ${cheater.name} after the affair`
          );
        }
        addHate(
          u,
          affairPartner,
          'believed_affair_partner',
          `having an affair with ${cheater.name}`
        );
        exonerateAffairWhistleblowers(state, u, cheater, affairPartner, logs);
        updateTributePeaks(state, u);
      }

      handleHerpesTransmission(state, cheater, affairPartner, logs);
      updateTributePeaks(state, cheater);
      updateTributePeaks(state, affairPartner);

      const introCatch =
        exposedByWitnesses.length > 0
          ? `${formatTributeNames(exposedByWitnesses)} ${pv(exposedByWitnesses, 'exposes', 'expose')} ${cheater.name} and ${affairPartner.name}'s affair to ${betrayedNames}`
          : `${betrayedNames} ${pv(betrayed, 'catches', 'catch')} ${cheater.name} cheating with ${affairPartner.name}`;
      const polyLeaveTail =
        unconvinced.length > 0
          ? ` Unconvinced, ${formatTributeNames(unconvinced)} ${pv(unconvinced, 'walks', 'walk')} out of the relationship and now ${pv(unconvinced, 'hates', 'hate')} everyone who stayed.`
          : '';
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${introCatch}! Desperate to salvage things, ${cheater.name} convinces ${convincedNames} that ${getPronouns(cheater).subj} ${v(cheater, 'cares', 'care')} about ${convinced.length > 1 ? 'them' : getPronouns(convinced[0]).obj} more and cuts off the affair with ${affairPartner.name}. Though ${convincedNames} still ${pv(convinced, 'hates', 'hate')} ${cheater.name} for cheating, they stay together—leaving ${affairPartner.name} bitter toward ${cheater.name} and ${convincedNames}.${polyLeaveTail}`,
        involvedIds: Array.from(
          new Set([
            cheater.id,
            affairPartner.id,
            ...betrayed.map((b) => b.id),
            ...exposedByWitnesses.map((w) => w.id),
          ])
        ),
        breakupLeftIds: Array.from(
          new Set([affairPartner.id, ...unconvinced.map((u) => u.id)])
        ),
        breakupStayedIds: [cheater.id, ...convinced.map((c) => c.id)],
      });
      return;
    }
  }

  let kickedOutOfMultiA = false;
  if (oldPartnersA.length > 0) {
    const oldNamesA = formatTributeNames(oldPartnersA);
    if (!alreadyRecordedStat) {
      recordAffairStat(partnerA, partnerB.name, oldNamesA, phaseLabel);
    }
    for (const op of oldPartnersA) {
      justBrokeUpPairs?.add(pairKey(partnerA.id, op.id));
      op.cheatedOnById = partnerA.id;
      op.cheatedWithId = partnerB.id;
      if (!op.cheatedOnByHistoryIds.includes(partnerA.id)) {
        op.cheatedOnByHistoryIds.push(partnerA.id);
      }
      if (
        !op.cheatedWithHistory.some(
          (h) => h.affairPartnerId === partnerB.id && h.exPartnerId === partnerA.id
        )
      ) {
        op.cheatedWithHistory.push({
          affairPartnerId: partnerB.id,
          exPartnerId: partnerA.id,
        });
      }
      if (!op.cheatedByAffairIds.includes(partnerA.id)) {
        op.cheatedByAffairIds.push(partnerA.id);
      }
      if (!op.cheatedByAffairIds.includes(partnerB.id)) {
        op.cheatedByAffairIds.push(partnerB.id);
      }
    }
    const resA = removeTributeFromActiveRomance(
      state,
      partnerA,
      phaseLabel,
      'kicked_out',
      `${partnerA.name} cheated on ${oldNamesA} with ${partnerB.name} (${exposureByText ?? `caught by ${oldNamesA}`})`,
      'cheated'
    );
    kickedOutOfMultiA = resA.romanceContinued;
  }

  let kickedOutOfMultiB = false;
  if (oldPartnersB.length > 0) {
    const oldNamesB = formatTributeNames(oldPartnersB);
    if (!alreadyRecordedStat) {
      recordAffairStat(partnerB, partnerA.name, oldNamesB, phaseLabel);
    }
    for (const op of oldPartnersB) {
      justBrokeUpPairs?.add(pairKey(partnerB.id, op.id));
      op.cheatedOnById = partnerB.id;
      op.cheatedWithId = partnerA.id;
      if (!op.cheatedOnByHistoryIds.includes(partnerB.id)) {
        op.cheatedOnByHistoryIds.push(partnerB.id);
      }
      if (
        !op.cheatedWithHistory.some(
          (h) => h.affairPartnerId === partnerA.id && h.exPartnerId === partnerB.id
        )
      ) {
        op.cheatedWithHistory.push({
          affairPartnerId: partnerA.id,
          exPartnerId: partnerB.id,
        });
      }
      if (!op.cheatedByAffairIds.includes(partnerB.id)) {
        op.cheatedByAffairIds.push(partnerB.id);
      }
      if (!op.cheatedByAffairIds.includes(partnerA.id)) {
        op.cheatedByAffairIds.push(partnerA.id);
      }
    }
    const resB = removeTributeFromActiveRomance(
      state,
      partnerB,
      phaseLabel,
      'kicked_out',
      `${partnerB.name} cheated on ${oldNamesB} with ${partnerA.name} (${exposureByText ?? `caught by ${oldNamesB}`})`,
      'cheated'
    );
    kickedOutOfMultiB = resB.romanceContinued;
  }

  const affairRomanceCtx = getRomanceHistoryContext(state, partnerA, partnerB, {
    isAffair: true,
  });

  addRomanticLink(partnerA, partnerB);
  clearGoodDeedsBetween(partnerA, partnerB);
  updateTributePeaks(state, partnerA);
  updateTributePeaks(state, partnerB);
  for (const op of [...oldPartnersA, ...oldPartnersB]) {
    if (op.alive) updateTributePeaks(state, op);
  }

  const cheatedPartnersForReveal = [...oldPartnersA, ...oldPartnersB].filter(
    (p, idx, arr) => p.alive && arr.findIndex((x) => x.id === p.id) === idx
  );
  if (exposedByWitnesses.length > 0 && cheatedPartnersForReveal.length > 0) {
    for (const w of exposedByWitnesses) {
      for (const cp of cheatedPartnersForReveal) {
        recordGoodDeed(w, cp, state, 'exposing a secret affair');
      }
    }
  }
  // If an uncommitted partner knowingly entered an affair with someone in a relationship, record bad deed too
  if (oldPartnersA.length === 0) {
    for (const opB of oldPartnersB) {
      if (opB.alive) {
        recordBadDeed(partnerA, opB, `Had a secret affair with ${partnerB.name} behind ${opB.name}'s back`);
      }
    }
  }
  if (oldPartnersB.length === 0) {
    for (const opA of oldPartnersA) {
      if (opA.alive) {
        recordBadDeed(partnerB, opA, `Had a secret affair with ${partnerA.name} behind ${opA.name}'s back`);
      }
    }
  }
  const revealedReason =
    exposedByWitnesses.length > 0
      ? `discovered and exposed by ${formatTributeNames(exposedByWitnesses)}`
      : cheatedPartnersForReveal.length > 0
      ? `discovered by ${formatTributeNames(cheatedPartnersForReveal)}`
      : 'discovered';

  let finalizedRom: RomanceRecord;
  const existingLinkedRom = findRomanceRecordForSecretAffair(state, matchingAffair);
  if (existingLinkedRom) {
    existingLinkedRom.isSecretAffair = false;
    existingLinkedRom.startedAsSecretAffair = true;
    existingLinkedRom.revealedPhaseLabel = phaseLabel;
    existingLinkedRom.revealedReason = revealedReason;
    const nextCount = Math.max(
      existingLinkedRom.intimateCount + 1,
      priorIntimateCount + 1
    );
    existingLinkedRom.intimateCount = nextCount;
    existingLinkedRom.memberIds = [partnerA.id, partnerB.id];
    existingLinkedRom.allMemberIds = [partnerA.id, partnerB.id];
    existingLinkedRom.allMemberNames = [partnerA.name, partnerB.name];
    existingLinkedRom.allMemberDistricts = [partnerA.district, partnerB.district];
    existingLinkedRom.maxMemberCount = Math.max(existingLinkedRom.maxMemberCount ?? 2, 2);
    existingLinkedRom.memberIntimateCounts = {
      [partnerA.id]: nextCount,
      [partnerB.id]: nextCount,
    };
    if (affairRomanceCtx.scenarios.length > 0) {
      const merged = [...(existingLinkedRom.specialScenarios ?? [])];
      for (const sc of affairRomanceCtx.scenarios) {
        if (!merged.some((m) => m.kind === sc.kind && m.detail === sc.detail)) {
          merged.push(sc);
        }
      }
      existingLinkedRom.specialScenarios = merged;
    }
    finalizedRom = existingLinkedRom;
  } else {
    finalizedRom = createOfficialRomanceRecord(
      partnerA,
      partnerB,
      matchingAffair?.startedPhaseLabel ?? phaseLabel,
      priorIntimateCount + 1,
      {
        startedAsSecretAffair: true,
        isSecretAffair: false,
        revealedPhaseLabel: phaseLabel,
        revealedReason,
        specialScenarios:
          affairRomanceCtx.scenarios.length > 0 ? affairRomanceCtx.scenarios : undefined,
      }
    );
    state.romanceHistory.push(finalizedRom);
  }

  const involvedIds = Array.from(
    new Set([
      partnerA.id,
      partnerB.id,
      ...cheatedPartnersForReveal.map((p) => p.id),
      ...exposedByWitnesses.map((w) => w.id),
    ])
  );

  const oldNamesA = formatTributeNames(oldPartnersA);
  const oldNamesB = formatTributeNames(oldPartnersB);
  let affairText: string;
  if (exposedByWitnesses.length > 0) {
    const witnessNames = formatTributeNames(exposedByWitnesses);
    const cheatedNames = formatTributeNames(cheatedPartnersForReveal);
    affairText = pickRandom([
      `${witnessNames} ${pv(exposedByWitnesses, 'catches', 'catch')} ${partnerA.name} and ${partnerB.name} in a secret affair! Failing to talk ${exposedByWitnesses.length > 1 ? 'them' : getPronouns(exposedByWitnesses[0]).obj} into silence, ${witnessNames} ${pv(exposedByWitnesses, 'exposes', 'expose')} the betrayal to ${cheatedNames}${kickedOutOfMultiA || kickedOutOfMultiB ? `, getting the unfaithful tribute kicked out of their relationship while the remaining partners stay together` : `, shattering the old romance`}.`,
      `${partnerA.name} and ${partnerB.name} are caught sneaking around by ${witnessNames}, who ${pv(exposedByWitnesses, 'refuses', 'refuse')} to stay quiet and immediately ${pv(exposedByWitnesses, 'tells', 'tell')} ${cheatedNames}—${kickedOutOfMultiA || kickedOutOfMultiB ? `getting them kicked out of the relationship on the spot` : `ending the prior relationship on the spot`}.`,
    ]);
  } else if (oldPartnersA.length > 0 && oldPartnersB.length > 0) {
    affairText = `${partnerA.name} and ${partnerB.name} have an affair, but ${oldNamesA} and ${oldNamesB} catch them in the act and ${kickedOutOfMultiA || kickedOutOfMultiB ? 'kick them out of their relationships' : 'break up with them'}.`;
  } else if (oldPartnersA.length > 0) {
    affairText = kickedOutOfMultiA
      ? `${partnerA.name} cheats on ${oldNamesA} with ${partnerB.name}, gets caught in the act, and is kicked out of the relationship—leaving ${oldNamesA} together without ${getPronouns(partnerA).obj}.`
      : pickRandom([
          `${partnerA.name} and ${partnerB.name} have an affair, but ${partnerA.name}'s partner ${oldNamesA} catches them in the act and breaks up with ${partnerA.name}.`,
          `${partnerA.name} cheats on ${oldNamesA} with ${partnerB.name} in the dark, only for ${oldNamesA} to catch them together and end things immediately.`,
          `${oldNamesA} catches ${partnerA.name} and ${partnerB.name} tangled together outside camp and furiously breaks up with ${partnerA.name}.`,
        ]);
  } else if (oldPartnersB.length > 0) {
    affairText = kickedOutOfMultiB
      ? `${partnerB.name} cheats on ${oldNamesB} with ${partnerA.name}, gets caught in the act, and is kicked out of the relationship—leaving ${oldNamesB} together without ${getPronouns(partnerB).obj}.`
      : pickRandom([
          `${partnerA.name} and ${partnerB.name} have an affair, but ${partnerB.name}'s partner ${oldNamesB} catches them in the act and breaks up with ${partnerB.name}.`,
          `${partnerB.name} cheats on ${oldNamesB} with ${partnerA.name} after dark, only for ${oldNamesB} to walk in on them and end their romance.`,
          `${oldNamesB} discovers ${partnerB.name} and ${partnerA.name} mid-affair in the shadows and breaks things off with ${partnerB.name} on the spot.`,
        ]);
  } else {
    affairText = `${partnerA.name} and ${partnerB.name} are caught in a heated affair after nightfall, bringing the prior romance to a bitter end.`;
  }

  const affairBreakupLeftIds: string[] = [];
  const affairBreakupStayedIds: string[] = [];
  if (oldPartnersA.length > 0) {
    if (kickedOutOfMultiA) {
      affairBreakupStayedIds.push(...oldPartnersA.map((p) => p.id));
    } else {
      affairBreakupLeftIds.push(...oldPartnersA.map((p) => p.id));
    }
  }
  if (oldPartnersB.length > 0) {
    if (kickedOutOfMultiB) {
      affairBreakupStayedIds.push(...oldPartnersB.map((p) => p.id));
    } else {
      affairBreakupLeftIds.push(...oldPartnersB.map((p) => p.id));
    }
  }

  logs.push({
    id: nextId('log'),
    category: 'social',
    text: affairText + affairRomanceCtx.messageNote,
    involvedIds,
    ...(affairBreakupLeftIds.length > 0
      ? { breakupLeftIds: Array.from(new Set(affairBreakupLeftIds)) }
      : {}),
    ...(affairBreakupStayedIds.length > 0
      ? { breakupStayedIds: Array.from(new Set(affairBreakupStayedIds)) }
      : {}),
  });

  awardLoverKillerRomanceSpotlightIfApplicable(state, partnerA, partnerB, logs, finalizedRom);

  for (const opA of oldPartnersA) {
    if (opA.alive) {
      awardSponsorSpotlight(
        state,
        opA,
        `The Capitol audience pours out sympathy for ${opA.name} after ${partnerA.name}'s shocking affair with ${partnerB.name} is exposed.`,
        logs,
        [partnerA.id, partnerB.id]
      );
    }
  }
  for (const opB of oldPartnersB) {
    if (opB.alive) {
      awardSponsorSpotlight(
        state,
        opB,
        `The Capitol audience pours out sympathy for ${opB.name} after ${partnerB.name}'s shocking affair with ${partnerA.name} is exposed.`,
        logs,
        [partnerA.id, partnerB.id]
      );
    }
  }
  awardCheatingCapitolSpotlight(
    state,
    partnerA,
    partnerB,
    oldPartnersA[0],
    oldPartnersB[0],
    logs,
    matchingAffair
  );

  handleHerpesTransmission(state, partnerA, partnerB, logs);
  for (const opA of oldPartnersA) {
    exonerateAffairWhistleblowers(state, opA, partnerA, partnerB, logs);
  }
  for (const opB of oldPartnersB) {
    exonerateAffairWhistleblowers(state, opB, partnerB, partnerA, logs);
  }

  // If either cheater had other stacked secret affairs, each has a 50% chance to break up (no grudge)
  handleStackedSecretAffairsOnUncover(state, partnerA, partnerB, logs, undefined, phaseLabel);

  triggerAffairCombatIfRolled(
    state,
    team,
    [partnerA, partnerB],
    cheatedPartnersForReveal,
    logs,
    phaseLabel,
    onAffairCombat
  );
}

function resolveSecretAffairStealthCheck(
  state: EngineState,
  team: TeamState,
  partnerA: TributeState,
  partnerB: TributeState,
  existingAffair: SecretAffairState | undefined,
  logs: LogEntry[],
  phaseLabel: string,
  onAffairCombat?: (partyA: TributeState[], partyB: TributeState[]) => void,
  hadSexTonightWith?: Map<string, string[]>,
  justBrokeUpPairs?: Set<string>,
  cheatedTonightIds?: Set<string>
): void {
  const members = getTeamMembers(state, team.id);
  const affairMembers: TributeState[] = existingAffair
    ? getSecretAffairMemberIds(existingAffair)
        .map((id) => state.tributes[id])
        .filter((t): t is TributeState => Boolean(t && t.alive && t.teamId === team.id))
    : [partnerA, partnerB];
  if (!affairMembers.some((m) => m.id === partnerA.id) && partnerA.alive) {
    affairMembers.unshift(partnerA);
  }
  if (!affairMembers.some((m) => m.id === partnerB.id) && partnerB.alive) {
    affairMembers.push(partnerB);
  }
  const affairMemberIdSet = new Set(affairMembers.map((m) => m.id));

  const oldPartnersA = getLivingPartners(state, partnerA).filter(
    (p) => !affairMemberIdSet.has(p.id)
  );
  const oldPartnersB = getLivingPartners(state, partnerB).filter(
    (p) => !affairMemberIdSet.has(p.id)
  );
  const oldPartnerA = oldPartnersA[0];
  const oldPartnerB = oldPartnersB[0];
  const allOldPartners: TributeState[] = [];
  const oldPartnerIdSet = new Set<string>();
  for (const am of affairMembers) {
    for (const lp of getLivingPartners(state, am)) {
      if (!affairMemberIdSet.has(lp.id) && !oldPartnerIdSet.has(lp.id)) {
        oldPartnerIdSet.add(lp.id);
        allOldPartners.push(lp);
      }
    }
  }

  // If no member of the secret affair actually has another living official lover anymore, promote to open romance
  const hasLivingOldPartner = allOldPartners.length > 0;
  if (!hasLivingOldPartner) {
    if (existingAffair) {
      // If an official partner breakup happened tonight, wait until the next night to come forward
      if (
        existingAffair.goPublicOnDay !== undefined &&
        state.dayNumber < existingAffair.goPublicOnDay
      ) {
        return;
      }
      state.secretAffairs = state.secretAffairs.filter((sa) => sa.id !== existingAffair.id);
      if (affairMembers.every((m) => !hasLivingPartner(state, m))) {
        const promoCtx = getRomanceHistoryContext(state, partnerA, partnerB);
        for (let i = 0; i < affairMembers.length; i++) {
          for (let j = i + 1; j < affairMembers.length; j++) {
            addRomanticLink(affairMembers[i], affairMembers[j]);
            clearGoodDeedsBetween(affairMembers[i], affairMembers[j]);
          }
        }
        // Any other stacked secret affairs involving affairMembers are no longer free to go public
        for (const otherSa of state.secretAffairs) {
          const otherIds = getSecretAffairMemberIds(otherSa);
          if (otherIds.some((id) => affairMemberIdSet.has(id))) {
            otherSa.goPublicOnDay = undefined;
            otherSa.goPublicTrigger = undefined;
          }
        }
        const cameForwardReason = existingAffair.goPublicTrigger
          ? `came forward ${existingAffair.goPublicTrigger}`
          : existingAffair.goPublicOnDay !== undefined
          ? 'came forward after a breakup'
          : 'came forward after prior relationship ended';
        const existingLinkedRom = findRomanceRecordForSecretAffair(state, existingAffair);
        const promotedIds = affairMembers.map((m) => m.id);
        const promotedNames = affairMembers.map((m) => m.name);
        const promotedDistricts = affairMembers.map((m) => m.district);
        const nextCount = Math.max(
          1,
          existingLinkedRom?.intimateCount ?? 0,
          existingAffair.intimateCount ?? 0
        );
        const nextMemberCounts: Record<string, number> = {};
        for (const m of affairMembers) {
          nextMemberCounts[m.id] = Math.max(
            1,
            existingLinkedRom?.memberIntimateCounts?.[m.id] ?? nextCount
          );
          if (affairMembers.length >= 3) {
            m.stats.inPolycule3Plus = true;
          }
        }
        let promotedRom: RomanceRecord;
        if (existingLinkedRom) {
          existingLinkedRom.isSecretAffair = false;
          existingLinkedRom.startedAsSecretAffair = true;
          existingLinkedRom.revealedPhaseLabel = phaseLabel;
          existingLinkedRom.revealedReason = cameForwardReason;
          existingLinkedRom.intimateCount = nextCount;
          existingLinkedRom.memberIds = promotedIds;
          existingLinkedRom.allMemberIds = promotedIds;
          existingLinkedRom.allMemberNames = promotedNames;
          existingLinkedRom.allMemberDistricts = promotedDistricts;
          existingLinkedRom.maxMemberCount = Math.max(
            existingLinkedRom.maxMemberCount ?? 2,
            affairMembers.length
          );
          existingLinkedRom.memberIntimateCounts = nextMemberCounts;
          if (promoCtx.scenarios.length > 0) {
            const merged = [...(existingLinkedRom.specialScenarios ?? [])];
            for (const sc of promoCtx.scenarios) {
              if (!merged.some((m) => m.kind === sc.kind && m.detail === sc.detail)) {
                merged.push(sc);
              }
            }
            existingLinkedRom.specialScenarios = merged;
          }
          promotedRom = existingLinkedRom;
        } else {
          promotedRom = createOfficialRomanceRecord(
            partnerA,
            partnerB,
            existingAffair.startedPhaseLabel ?? phaseLabel,
            Math.max(1, existingAffair.intimateCount ?? 0),
            {
              startedAsSecretAffair: true,
              isSecretAffair: false,
              revealedPhaseLabel: phaseLabel,
              revealedReason: cameForwardReason,
              specialScenarios:
                promoCtx.scenarios.length > 0 ? promoCtx.scenarios : undefined,
            }
          );
          promotedRom.memberIds = promotedIds;
          promotedRom.allMemberIds = promotedIds;
          promotedRom.allMemberNames = promotedNames;
          promotedRom.allMemberDistricts = promotedDistricts;
          promotedRom.maxMemberCount = Math.max(2, affairMembers.length);
          promotedRom.memberIntimateCounts = nextMemberCounts;
          state.romanceHistory.push(promotedRom);
        }
        const affairGroupNames = formatTributeNames(affairMembers);
        logs.push({
          id: nextId('log'),
          category: 'social',
          text:
            existingAffair.goPublicOnDay !== undefined
              ? `Now free from past ties, ${affairGroupNames} come forward with their new relationship and make it official.${promoCtx.messageNote}`
              : `With no need to hide any longer, ${affairGroupNames} bring their secret romance out into the open.${promoCtx.messageNote}`,
          involvedIds: promotedIds,
        });
        awardLoverKillerRomanceSpotlightIfApplicable(state, partnerA, partnerB, logs, promotedRom);
        for (const m of members) {
          if (affairMemberIdSet.has(m.id)) continue;
          exonerateAffairWhistleblowers(state, m, partnerA, partnerB, logs);
          exonerateAffairWhistleblowers(state, m, partnerB, partnerA, logs);
        }
      }
    }
    return;
  }

  const silencedIds = existingAffair ? existingAffair.silencedWitnessIds : [];
  const observers = members.filter(
    (m) => !affairMemberIdSet.has(m.id) && !silencedIds.includes(m.id)
  );

  const caughtByPartners: TributeState[] = [];
  const caughtByWitnesses: TributeState[] = [];

  // Stealth checks for secret affairs are 2x as likely to succeed
  for (const obs of observers) {
    const allPassedStealth = affairMembers.every((am) =>
      rollChance(getEffectiveStealthProbability(am, obs, 2))
    );
    if (!allPassedStealth) {
      if (oldPartnerIdSet.has(obs.id)) {
        caughtByPartners.push(obs);
      } else {
        caughtByWitnesses.push(obs);
      }
    }
  }

  // Case 1: Caught directly by cheated-on partner(s) -> Affair Discovered!
  if (caughtByPartners.length > 0) {
    exposeAndFinalizeAffair(
      state,
      team,
      partnerA,
      partnerB,
      oldPartnerA,
      oldPartnerB,
      [],
      Boolean(existingAffair),
      logs,
      phaseLabel,
      onAffairCombat,
      justBrokeUpPairs,
      cheatedTonightIds
    );
    return;
  }

  // Case 2: Caught ONLY by non-partner teammate(s) ->
  // First, all current secret-affair members run a seduction check on the witness; if all succeed,
  // the witness joins the secret affair (recording a bad deed). Otherwise, roll persuasion to silence!
  if (caughtByWitnesses.length > 0) {
    const joinedAffairNow: TributeState[] = [];
    const silencedNow: TributeState[] = [];
    const exposedBy: TributeState[] = [];

    for (const witness of caughtByWitnesses) {
      const canTrySeduceIntoAffair =
        !isCriticallyIncapacitated(state, witness) &&
        affairMembers.every((am) => am.cha >= 0);
      let seducedWitness = canTrySeduceIntoAffair && affairMembers.length >= 2;
      if (seducedWitness) {
        for (const am of affairMembers) {
          const prob = getSeductionProbabilityForPair(state, am, witness, {
            forSecretAffairJoin: true,
          });
          if (prob <= 0 || !rollChance(prob)) {
            seducedWitness = false;
            break;
          }
        }
      }

      if (seducedWitness) {
        joinedAffairNow.push(witness);
        continue;
      }

      const trustedPersuaders = affairMembers.filter(
        (p) => !distrustsForUnbelievedAffair(witness, p.id)
      );
      if (
        trustedPersuaders.length > 0 &&
        rollChance(
          getPersuasionProbability(
            Math.max(...trustedPersuaders.map((p) => p.cha)),
            state.config.persuasionRateMultiplier
          )
        )
      ) {
        silencedNow.push(witness);
      } else {
        exposedBy.push(witness);
      }
    }

    const dedupedOldPartnersWitness =
      allOldPartners.length > 0
        ? allOldPartners
        : [oldPartnerA, oldPartnerB].filter(
            (p, idx, arr): p is TributeState =>
              Boolean(p) && arr.findIndex((x) => x?.id === p?.id) === idx
          );
    const cheatedNamesWitness = formatTributeNames(dedupedOldPartnersWitness);

    const logNewSpottedSecretAffairStart = (
      affairRec: SecretAffairState,
      startCtx: { scenarios: RomanceSpecialScenario[]; messageNote: string },
      cheatedForText: string,
      oldA: TributeState | undefined,
      oldB: TributeState | undefined
    ): void => {
      const nightDeed = findNightGoodDeedBetween(state, partnerA, partnerB);
      const goodGuilt = getGoodAffairGuiltNote([partnerA, partnerB]);
      const startText =
        (nightDeed
          ? (() => {
              const deedActor = state.tributes[nightDeed.actorId];
              const deedTarget = state.tributes[nightDeed.targetId];
              return `After ${deedActor?.name ?? partnerA.name} helped ${deedTarget?.name ?? partnerB.name} by ${nightDeed.deedLabel} earlier tonight, ${partnerA.name} and ${partnerB.name} slip away from camp to begin a secret affair behind ${cheatedForText}'s back.`;
            })()
          : pickRandom([
              `${partnerA.name} and ${partnerB.name} slip away from camp to begin a secret affair behind ${cheatedForText}'s back.`,
              `Under cover of darkness, ${partnerA.name} and ${partnerB.name} sneak off together to start a secret affair behind ${cheatedForText}'s back.`,
              `${partnerA.name} and ${partnerB.name} steal away from camp to begin a covert affair behind ${cheatedForText}'s back.`,
            ])) + goodGuilt;
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: startText + startCtx.messageNote,
        involvedIds: [partnerA.id, partnerB.id],
      });
      const linkedRomStart = findRomanceRecordForSecretAffair(state, affairRec);
      if (linkedRomStart) {
        awardLoverKillerRomanceSpotlightIfApplicable(
          state,
          partnerA,
          partnerB,
          logs,
          linkedRomStart
        );
      }
      awardCheatingCapitolSpotlight(
        state,
        partnerA,
        partnerB,
        oldA,
        oldB,
        logs,
        affairRec
      );
    };

    // Helper to enroll any witness(es) who got seduced into joining the secret affair
    let affairRecForJoin = existingAffair;
    let startedNewAffairForJoin = false;
    if (joinedAffairNow.length > 0) {
      if (!affairRecForJoin) {
        startedNewAffairForJoin = true;
        const secretStartCtx = getRomanceHistoryContext(state, partnerA, partnerB);
        if (oldPartnerA) {
          recordAffairStat(partnerA, partnerB.name, oldPartnerA.name, phaseLabel);
          if (!oldPartnerB) {
            recordBadDeed(
              partnerB,
              oldPartnerA,
              `Had a secret affair with ${partnerA.name} behind ${oldPartnerA.name}'s back`
            );
          }
        }
        if (oldPartnerB) {
          recordAffairStat(partnerB, partnerA.name, oldPartnerB.name, phaseLabel);
          if (!oldPartnerA) {
            recordBadDeed(
              partnerA,
              oldPartnerB,
              `Had a secret affair with ${partnerB.name} behind ${oldPartnerB.name}'s back`
            );
          }
        }
        clearGoodDeedsBetween(partnerA, partnerB);
        affairRecForJoin = createSecretAffairRecord(
          state,
          team,
          partnerA,
          partnerB,
          phaseLabel,
          secretStartCtx.scenarios
        );
        logNewSpottedSecretAffairStart(
          affairRecForJoin,
          secretStartCtx,
          cheatedNamesWitness,
          oldPartnerA,
          oldPartnerB
        );
      }

      const currentMemberIds = [...getSecretAffairMemberIds(affairRecForJoin)];
      const existingNamesBeforeJoin = formatTributeNames(affairMembers);
      const linkedRom = findRomanceRecordForSecretAffair(state, affairRecForJoin);
      for (const witness of joinedAffairNow) {
        if (!currentMemberIds.includes(witness.id)) {
          currentMemberIds.push(witness.id);
        }
        affairMembers.push(witness);
        affairMemberIdSet.add(witness.id);
        for (const am of affairMembers) {
          if (am.id !== witness.id) clearGoodDeedsBetween(am, witness);
        }
        const witnessOfficialPartners = getLivingPartners(state, witness).filter(
          (p) => !affairMemberIdSet.has(p.id)
        );
        if (witnessOfficialPartners.length > 0) {
          recordAffairStat(
            witness,
            existingNamesBeforeJoin,
            formatTributeNames(witnessOfficialPartners),
            phaseLabel
          );
        }
        const cheatedTargetsForDeed = [...allOldPartners, ...witnessOfficialPartners];
        recordBadDeed(
          witness,
          cheatedTargetsForDeed.length > 0 ? cheatedTargetsForDeed : null,
          `Joined ${existingNamesBeforeJoin}'s secret affair`
        );
        if (linkedRom) {
          linkedRom.memberIds = [...currentMemberIds];
          if (!linkedRom.allMemberIds) {
            linkedRom.allMemberIds = [linkedRom.tributeAId, linkedRom.tributeBId];
            linkedRom.allMemberNames = [linkedRom.tributeAName, linkedRom.tributeBName];
            linkedRom.allMemberDistricts = [linkedRom.districtA, linkedRom.districtB];
          }
          if (!linkedRom.allMemberIds.includes(witness.id)) {
            linkedRom.allMemberIds.push(witness.id);
            linkedRom.allMemberNames?.push(witness.name);
            linkedRom.allMemberDistricts?.push(witness.district);
          }
          linkedRom.maxMemberCount = Math.max(
            linkedRom.maxMemberCount ?? 2,
            currentMemberIds.length
          );
          if (!linkedRom.memberIntimateCounts) {
            linkedRom.memberIntimateCounts = {};
          }
          if (linkedRom.memberIntimateCounts[witness.id] === undefined) {
            linkedRom.memberIntimateCounts[witness.id] = 0;
          }
          if (!linkedRom.membershipEvents) linkedRom.membershipEvents = [];
          linkedRom.membershipEvents.push({
            phaseLabel,
            kind: 'joined',
            tributeId: witness.id,
            tributeName: witness.name,
            district: witness.district,
            detail: `caught ${existingNamesBeforeJoin}'s secret affair and was seduced into joining it`,
          });
        }
      }
      affairRecForJoin.memberIds = currentMemberIds;
      if (currentMemberIds.length >= 3) {
        for (const id of currentMemberIds) {
          const mem = state.tributes[id];
          if (mem) mem.stats.inPolycule3Plus = true;
        }
      }
      const joinedNames = formatTributeNames(joinedAffairNow);
      const guiltNote = getGoodAffairGuiltNote(joinedAffairNow);
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${joinedNames} ${pv(joinedAffairNow, 'catches', 'catch')} ${existingNamesBeforeJoin} in a secret affair—but instead of exposing them, ${existingNamesBeforeJoin} ${affairMembers.length - joinedAffairNow.length === 1 ? 'seduces' : 'seduce'} ${joinedNames} into joining the secret affair!${guiltNote}`,
        involvedIds: [...affairMembers.map((m) => m.id)],
      });
      void startedNewAffairForJoin;
    }

    const activeExistingAffair = affairRecForJoin ?? existingAffair;

    if (exposedBy.length === 0 && silencedNow.length === 0 && affairRecForJoin) {
      const cheatedNamesJoined = formatTributeNames(allOldPartners);
      maybeRollSecretAffairIntimacy(
        state,
        affairRecForJoin,
        partnerA,
        partnerB,
        cheatedNamesJoined,
        logs,
        hadSexTonightWith
      );
      return;
    }

    if (exposedBy.length > 0) {
      const livingOldA = oldPartnerA && oldPartnerA.alive ? oldPartnerA : undefined;
      const livingOldB = oldPartnerB && oldPartnerB.alive ? oldPartnerB : undefined;

      // Everyone in the affair who gets tattled on now hates the witness(es) whether they convince the partner or not
      for (const w of exposedBy) {
        if (livingOldA) {
          addHate(
            partnerA,
            w,
            'tattled_on_affair',
            `tattling to ${livingOldA.name} about ${getPronouns(partnerA).poss} affair with ${partnerB.name}`
          );
          if (!livingOldB) {
            addHate(
              partnerB,
              w,
              'tattled_on_affair',
              `tattling to ${livingOldA.name} about ${getPronouns(partnerB).poss} secret affair with ${partnerA.name}`
            );
          }
        }
        if (livingOldB) {
          addHate(
            partnerB,
            w,
            'tattled_on_affair',
            `tattling to ${livingOldB.name} about ${getPronouns(partnerB).poss} affair with ${partnerA.name}`
          );
          if (!livingOldA) {
            addHate(
              partnerA,
              w,
              'tattled_on_affair',
              `tattling to ${livingOldB.name} about ${getPronouns(partnerA).poss} secret affair with ${partnerB.name}`
            );
          }
        }
      }

      // Witness(es) must pass a persuasion check (using cha) to convince each cheated-on partner
      const convincerA = livingOldA
        ? exposedBy.find(
            (w) =>
              !distrustsForUnbelievedAffair(livingOldA, w.id) &&
              rollChance(
                getPersuasionProbability(w.cha, state.config.persuasionRateMultiplier)
              )
          )
        : undefined;
      const convincedA = Boolean(convincerA);
      if (convincerA && livingOldA) {
        recordSuccessfulPersuasion(
          convincerA,
          `Exposed ${partnerA.name}'s affair to ${livingOldA.name}`
        );
      }
      const convincerB = livingOldB
        ? exposedBy.find(
            (w) =>
              !distrustsForUnbelievedAffair(livingOldB, w.id) &&
              rollChance(
                getPersuasionProbability(w.cha, state.config.persuasionRateMultiplier)
              )
          )
        : undefined;
      const convincedB = Boolean(convincerB);
      if (convincerB && livingOldB) {
        recordSuccessfulPersuasion(
          convincerB,
          `Exposed ${partnerB.name}'s affair to ${livingOldB.name}`
        );
      }
      void activeExistingAffair;

      if (livingOldA && !convincedA) {
        for (const w of exposedBy) {
          addHate(
            livingOldA,
            w,
            'unbelieved_accusation',
            `accusing ${partnerA.name} of having an affair with ${partnerB.name}`,
            { accusedCheaterId: partnerA.id, accusedAffairPartnerId: partnerB.id }
          );
        }
      }
      if (livingOldB && !convincedB) {
        for (const w of exposedBy) {
          addHate(
            livingOldB,
            w,
            'unbelieved_accusation',
            `accusing ${partnerB.name} of having an affair with ${partnerA.name}`,
            { accusedCheaterId: partnerB.id, accusedAffairPartnerId: partnerA.id }
          );
        }
      }

      const allConvinced =
        (!livingOldA || convincedA) && (!livingOldB || convincedB);
      const anyConvinced = convincedA || convincedB;

      if (allConvinced && anyConvinced) {
        exposeAndFinalizeAffair(
          state,
          team,
          partnerA,
          partnerB,
          livingOldA,
          livingOldB,
          exposedBy,
          Boolean(existingAffair),
          logs,
          phaseLabel,
          onAffairCombat,
          justBrokeUpPairs,
          cheatedTonightIds
        );
        return;
      }

      // Ensure secret affair exists since at least one partner was not convinced
      let affairRec = activeExistingAffair;
      const startedNewAffairHere = !affairRec;
      let secretStartCtxHere: { scenarios: RomanceSpecialScenario[]; messageNote: string } = {
        scenarios: [],
        messageNote: '',
      };
      if (!affairRec) {
        secretStartCtxHere = getRomanceHistoryContext(state, partnerA, partnerB);
        if (livingOldA) {
          recordAffairStat(partnerA, partnerB.name, livingOldA.name, phaseLabel);
        }
        if (livingOldB) {
          recordAffairStat(partnerB, partnerA.name, livingOldB.name, phaseLabel);
        }
        clearGoodDeedsBetween(partnerA, partnerB);
        affairRec = createSecretAffairRecord(
          state,
          team,
          partnerA,
          partnerB,
          phaseLabel,
          secretStartCtxHere.scenarios
        );
      }
      for (const w of silencedNow) {
        if (!affairRec.silencedWitnessIds.includes(w.id)) {
          affairRec.silencedWitnessIds.push(w.id);
        }
      }

      if (anyConvinced) {
        // Partial conviction: one partner believed the witness, the other did not
        const convincedPartner = convincedA ? livingOldA! : livingOldB!;
        const unconvincedPartner = convincedA ? livingOldB! : livingOldA!;
        const exposedCheater = convincedA ? partnerA : partnerB;
        const otherAffairPartner = convincedA ? partnerB : partnerA;
        for (const w of exposedBy) {
          recordGoodDeed(w, convincedPartner, state, 'exposing a secret affair');
        }
        if (startedNewAffairHere) {
          if (!livingOldA && livingOldB) {
            recordBadDeed(partnerA, livingOldB, `Had a secret affair with ${partnerB.name} behind ${livingOldB.name}'s back`);
          }
          if (!livingOldB && livingOldA) {
            recordBadDeed(partnerB, livingOldA, `Had a secret affair with ${partnerA.name} behind ${livingOldA.name}'s back`);
          }
          logNewSpottedSecretAffairStart(
            affairRec,
            secretStartCtxHere,
            cheatedNamesWitness,
            livingOldA,
            livingOldB
          );
        }

        const witnessNames = formatTributeNames(exposedBy);
        const betrayedGroup = getLivingPartners(state, exposedCheater).filter(
          (p) => p.id !== otherAffairPartner.id
        );
        if (!betrayedGroup.some((p) => p.id === convincedPartner.id)) {
          betrayedGroup.push(convincedPartner);
        }
        for (const bp of betrayedGroup) {
          bp.cheatedOnById = exposedCheater.id;
          bp.cheatedWithId = otherAffairPartner.id;
          if (!bp.cheatedOnByHistoryIds.includes(exposedCheater.id)) {
            bp.cheatedOnByHistoryIds.push(exposedCheater.id);
          }
          if (
            !bp.cheatedWithHistory.some(
              (h) =>
                h.affairPartnerId === otherAffairPartner.id &&
                h.exPartnerId === exposedCheater.id
            )
          ) {
            bp.cheatedWithHistory.push({
              affairPartnerId: otherAffairPartner.id,
              exPartnerId: exposedCheater.id,
            });
          }
          if (!bp.cheatedByAffairIds.includes(exposedCheater.id)) {
            bp.cheatedByAffairIds.push(exposedCheater.id);
          }
          if (!bp.cheatedByAffairIds.includes(otherAffairPartner.id)) {
            bp.cheatedByAffairIds.push(otherAffairPartner.id);
          }
          updateTributePeaks(state, bp);
        }
        cheatedTonightIds?.add(exposedCheater.id);
        for (const bp of betrayedGroup) {
          justBrokeUpPairs?.add(pairKey(exposedCheater.id, bp.id));
        }
        const splitRomRes = removeTributeFromActiveRomance(
          state,
          exposedCheater,
          phaseLabel,
          'kicked_out',
          `${exposedCheater.name} cheated on ${formatTributeNames(betrayedGroup)} with ${otherAffairPartner.name} (exposed by ${witnessNames})`,
          'cheated'
        );
        updateTributePeaks(state, exposedCheater);
        updateTributePeaks(state, otherAffairPartner);

        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${witnessNames} ${pv(exposedBy, 'catches', 'catch')} ${partnerA.name} and ${partnerB.name} in a secret affair and tells everyone! ${convincedPartner.name} is convinced and ends things with ${exposedCheater.name}, while ${unconvincedPartner.name} refuses to believe it and now hates ${witnessNames} for the accusation—and both cheaters despise ${witnessNames} for tattling.`,
          involvedIds: [
            partnerA.id,
            partnerB.id,
            convincedPartner.id,
            unconvincedPartner.id,
            ...exposedBy.map((w) => w.id),
          ],
          breakupLeftIds: splitRomRes.romanceContinued
            ? [exposedCheater.id]
            : [exposedCheater.id, ...betrayedGroup.map((b) => b.id)],
          breakupStayedIds: splitRomRes.romanceContinued
            ? betrayedGroup.map((b) => b.id)
            : [],
        });
        exonerateAffairWhistleblowers(
          state,
          convincedPartner,
          exposedCheater,
          otherAffairPartner,
          logs
        );
        handleStackedSecretAffairsOnUncover(
          state,
          partnerA,
          partnerB,
          logs,
          affairRec.id,
          phaseLabel
        );
        triggerAffairCombatIfRolled(
          state,
          team,
          [partnerA, partnerB],
          [convincedPartner],
          logs,
          phaseLabel,
          onAffairCombat
        );
        return;
      }

      // Neither cheated-on partner was convinced
      const witnessNames = formatTributeNames(exposedBy);
      const unconvincedPartners = [livingOldA, livingOldB].filter(
        (p, idx, arr): p is TributeState =>
          Boolean(p) && arr.findIndex((x) => x?.id === p?.id) === idx
      );
      const unconvincedNames = formatTributeNames(unconvincedPartners);
      if (startedNewAffairHere) {
        logNewSpottedSecretAffairStart(
          affairRec,
          secretStartCtxHere,
          unconvincedNames,
          livingOldA,
          livingOldB
        );
      }
      maybeRollSecretAffairIntimacy(
        state,
        affairRec,
        partnerA,
        partnerB,
        unconvincedNames,
        logs,
        hadSexTonightWith,
        { spottedByWitness: true }
      );
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${witnessNames} ${pv(exposedBy, 'catches', 'catch')} ${partnerA.name} and ${partnerB.name} in a secret affair and ${pv(exposedBy, 'tries', 'try')} to expose them to ${unconvincedNames || 'their partners'}, but ${pv(exposedBy, 'fails', 'fail')} to convince ${unconvincedPartners.length === 1 ? getPronouns(unconvincedPartners[0]).obj : 'them'}! ${unconvincedNames || 'Their partners'} now ${pv(unconvincedPartners, 'hates', 'hate')} ${witnessNames} for the accusation, while ${partnerA.name} and ${partnerB.name} despise ${witnessNames} for tattling.`,
        involvedIds: [
          partnerA.id,
          partnerB.id,
          ...unconvincedPartners.map((p) => p.id),
          ...exposedBy.map((w) => w.id),
        ],
      });
      return;
    }

    // All witnesses persuaded to stay silent!
    const silencedNames = formatTributeNames(silencedNow);
    recordSuccessfulPersuasion(partnerA, `Silenced ${silencedNames} about a secret affair`);
    recordSuccessfulPersuasion(partnerB, `Silenced ${silencedNames} about a secret affair`);
    const secretStartCtx = !activeExistingAffair
      ? getRomanceHistoryContext(state, partnerA, partnerB)
      : { scenarios: [], messageNote: '' };
    let affairRec = activeExistingAffair;
    const startedNewAffairSilent = !affairRec;
    if (!affairRec) {
      if (oldPartnerA) {
        recordAffairStat(partnerA, partnerB.name, oldPartnerA.name, phaseLabel);
      }
      if (oldPartnerB) {
        recordAffairStat(partnerB, partnerA.name, oldPartnerB.name, phaseLabel);
      }
      clearGoodDeedsBetween(partnerA, partnerB);
      affairRec = createSecretAffairRecord(
        state,
        team,
        partnerA,
        partnerB,
        phaseLabel,
        secretStartCtx.scenarios
      );
    }
    for (const w of silencedNow) {
      if (!affairRec.silencedWitnessIds.includes(w.id)) {
        affairRec.silencedWitnessIds.push(w.id);
      }
    }
    const cheatedNamesSilent = cheatedNamesWitness;
    if (startedNewAffairSilent) {
      logNewSpottedSecretAffairStart(
        affairRec,
        secretStartCtx,
        cheatedNamesSilent,
        oldPartnerA,
        oldPartnerB
      );
    }
    maybeRollSecretAffairIntimacy(
      state,
      affairRec,
      partnerA,
      partnerB,
      cheatedNamesSilent,
      logs,
      hadSexTonightWith,
      { spottedByWitness: true }
    );
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: pickRandom([
        `${formatTributeNames(silencedNow)} ${pv(silencedNow, 'catches', 'catch')} ${partnerA.name} and ${partnerB.name} in a secret affair, but ${partnerA.name} and ${partnerB.name} persuade ${silencedNow.length > 1 ? 'them' : getPronouns(silencedNow[0]).obj} to stay silent about it.`,
        `${partnerA.name} and ${partnerB.name} are spotted sneaking off together by ${formatTributeNames(silencedNow)}, but they convince ${silencedNow.length > 1 ? 'their allies' : getPronouns(silencedNow[0]).obj} to keep the affair a secret.`,
      ]),
      involvedIds: [partnerA.id, partnerB.id, ...silencedNow.map((w) => w.id)],
    });
    return;
  }

  // Case 3: Passed stealth against all non-silenced allies -> affair stays secret!
  const dedupedOldPartnersSecret =
    allOldPartners.length > 0
      ? allOldPartners
      : [oldPartnerA, oldPartnerB].filter(
          (p, idx, arr): p is TributeState =>
            Boolean(p) && arr.findIndex((x) => x?.id === p?.id) === idx
        );
  const cheatedNames = formatTributeNames(dedupedOldPartnersSecret);
  if (!existingAffair) {
    const secretStartCtx = getRomanceHistoryContext(state, partnerA, partnerB);
    if (oldPartnerA) {
      recordAffairStat(partnerA, partnerB.name, oldPartnerA.name, phaseLabel);
      if (!oldPartnerB) {
        recordBadDeed(partnerB, oldPartnerA, `Had a secret affair with ${partnerA.name} behind ${oldPartnerA.name}'s back`);
      }
    }
    if (oldPartnerB) {
      recordAffairStat(partnerB, partnerA.name, oldPartnerB.name, phaseLabel);
      if (!oldPartnerA) {
        recordBadDeed(partnerA, oldPartnerB, `Had a secret affair with ${partnerB.name} behind ${oldPartnerB.name}'s back`);
      }
    }
    clearGoodDeedsBetween(partnerA, partnerB);
    const newAffair = createSecretAffairRecord(
      state,
      team,
      partnerA,
      partnerB,
      phaseLabel,
      secretStartCtx.scenarios,
      logs
    );
    const nightDeed = findNightGoodDeedBetween(state, partnerA, partnerB);
    const goodGuiltStart = getGoodAffairGuiltNote([partnerA, partnerB]);
    const secretStartText =
      (nightDeed
        ? (() => {
            const deedActor = state.tributes[nightDeed.actorId];
            const deedTarget = state.tributes[nightDeed.targetId];
            return `After ${deedActor?.name ?? partnerA.name} helped ${deedTarget?.name ?? partnerB.name} by ${nightDeed.deedLabel} earlier tonight, ${partnerA.name} and ${partnerB.name} slip away from camp undetected to begin a secret affair behind ${cheatedNames}'s back.`;
          })()
        : pickRandom([
            `${partnerA.name} and ${partnerB.name} slip past their sleeping teammates to begin a secret affair behind ${cheatedNames}'s back without getting caught.`,
            `Under cover of darkness, ${partnerA.name} and ${partnerB.name} sneak off undetected to start a secret affair, hiding it from ${cheatedNames}.`,
            `${partnerA.name} and ${partnerB.name} steal away from camp unnoticed, beginning a covert affair behind ${cheatedNames}'s back.`,
          ])) + goodGuiltStart;
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: secretStartText + secretStartCtx.messageNote,
      involvedIds: [partnerA.id, partnerB.id],
    });
    awardCheatingCapitolSpotlight(
      state,
      partnerA,
      partnerB,
      oldPartnerA,
      oldPartnerB,
      logs,
      newAffair
    );
    maybeRollSecretAffairIntimacy(
      state,
      newAffair,
      partnerA,
      partnerB,
      cheatedNames,
      logs,
      hadSexTonightWith
    );
  } else {
    const hadSex = maybeRollSecretAffairIntimacy(
      state,
      existingAffair,
      partnerA,
      partnerB,
      cheatedNames,
      logs,
      hadSexTonightWith
    );
    if (!hadSex) {
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: pickRandom([
          `${partnerA.name} and ${partnerB.name} manage to sneak away undetected once again, keeping their secret affair hidden from ${cheatedNames}.`,
          `${partnerA.name} and ${partnerB.name} evade notice in the dark for another secret midnight tryst behind ${cheatedNames}'s back.`,
        ]),
        involvedIds: [partnerA.id, partnerB.id],
      });
    }
  }
}

export function clearGoodDeedsBetween(a: TributeState, b: TributeState): void {
  if (a.goodDeedsToward) delete a.goodDeedsToward[b.id];
  if (b.goodDeedsToward) delete b.goodDeedsToward[a.id];
}

export function getRomanceHistoryContext(
  state: EngineState,
  a: TributeState,
  b: TributeState,
  options?: { isAffair?: boolean }
): {
  scenarios: RomanceSpecialScenario[];
  messageNote: string;
} {
  const scenarios: RomanceSpecialScenario[] = [];
  const phrases: string[] = [];

  const aBrokeUpWithB = a.brokeUpWithIds.includes(b.id);
  const bBrokeUpWithA = b.brokeUpWithIds.includes(a.id);
  if (aBrokeUpWithB && bBrokeUpWithA) {
    scenarios.push({
      kind: 'reunited_after_breakup',
      label: 'Reunited After Breakup',
      detail: `${a.name} and ${b.name} had previously broken up with each other`,
    });
    phrases.push('even though they had previously broken up with each other');
  } else if (aBrokeUpWithB) {
    scenarios.push({
      kind: 'reunited_after_breakup',
      label: 'Reunited After Breakup',
      detail: `${a.name} previously broke up with ${b.name}`,
    });
    phrases.push(`even though ${a.name} had previously broken up with ${b.name}`);
  } else if (bBrokeUpWithA) {
    scenarios.push({
      kind: 'reunited_after_breakup',
      label: 'Reunited After Breakup',
      detail: `${b.name} previously broke up with ${a.name}`,
    });
    phrases.push(`even though ${b.name} had previously broken up with ${a.name}`);
  }

  const bCheatedOnA =
    a.cheatedOnById === b.id || a.cheatedOnByHistoryIds.includes(b.id);
  const aCheatedOnB =
    b.cheatedOnById === a.id || b.cheatedOnByHistoryIds.includes(a.id);
  if (bCheatedOnA && aCheatedOnB) {
    scenarios.push({
      kind: 'with_cheating_ex',
      label: 'With Cheating Ex',
      detail: `${a.name} and ${b.name} had previously cheated on each other`,
    });
    phrases.push('despite having previously cheated on each other');
  } else if (bCheatedOnA) {
    scenarios.push({
      kind: 'with_cheating_ex',
      label: 'With Cheating Ex',
      detail: `${b.name} previously cheated on ${a.name}`,
    });
    phrases.push(`despite ${b.name} having previously cheated on ${a.name}`);
  } else if (aCheatedOnB) {
    scenarios.push({
      kind: 'with_cheating_ex',
      label: 'With Cheating Ex',
      detail: `${a.name} previously cheated on ${b.name}`,
    });
    phrases.push(`despite ${a.name} having previously cheated on ${b.name}`);
  }

  const findAffairExName = (
    betrayed: TributeState,
    affairPartnerId: string
  ): string | undefined => {
    const hist = betrayed.cheatedWithHistory.find(
      (h) => h.affairPartnerId === affairPartnerId
    );
    const exId =
      betrayed.cheatedWithId === affairPartnerId
        ? betrayed.cheatedOnById
        : hist?.exPartnerId ?? null;
    return exId ? state.tributes[exId]?.name : undefined;
  };

  const bAffairAgainstA =
    !bCheatedOnA &&
    (a.cheatedWithId === b.id ||
      a.cheatedWithHistory.some((h) => h.affairPartnerId === b.id) ||
      a.cheatedByAffairIds.includes(b.id));
  const aAffairAgainstB =
    !aCheatedOnB &&
    (b.cheatedWithId === a.id ||
      b.cheatedWithHistory.some((h) => h.affairPartnerId === a.id) ||
      b.cheatedByAffairIds.includes(a.id));

  if (bAffairAgainstA) {
    const exName = findAffairExName(a, b.id);
    scenarios.push({
      kind: 'with_affair_partner',
      label: 'With Former Affair Partner',
      detail: exName
        ? `${b.name} was previously involved in cheating on ${a.name} with ${exName}`
        : `${b.name} was previously involved in cheating on ${a.name}`,
    });
    phrases.push(
      `despite ${b.name} having previously been involved in cheating on ${a.name}${
        exName ? ` with ${exName}` : ''
      }`
    );
  }
  if (aAffairAgainstB) {
    const exName = findAffairExName(b, a.id);
    scenarios.push({
      kind: 'with_affair_partner',
      label: 'With Former Affair Partner',
      detail: exName
        ? `${a.name} was previously involved in cheating on ${b.name} with ${exName}`
        : `${a.name} was previously involved in cheating on ${b.name}`,
    });
    phrases.push(
      `despite ${a.name} having previously been involved in cheating on ${b.name}${
        exName ? ` with ${exName}` : ''
      }`
    );
  }

  const aHatesB = getHateEntriesFor(a, b.id);
  const bHatesA = getHateEntriesFor(b, a.id);
  if (aHatesB.length > 0) {
    const joined = formatHateReasonsList(aHatesB);
    scenarios.push({
      kind: 'despite_hatred',
      label: 'Enemies to Lovers',
      detail: `${a.name} hated ${b.name} for ${joined}`,
    });
    phrases.push(`despite ${a.name} previously hating ${b.name} for ${joined}`);
  }
  if (bHatesA.length > 0) {
    const joined = formatHateReasonsList(bHatesA);
    scenarios.push({
      kind: 'despite_hatred',
      label: 'Enemies to Lovers',
      detail: `${b.name} hated ${a.name} for ${joined}`,
    });
    phrases.push(`despite ${b.name} previously hating ${a.name} for ${joined}`);
  }

  const verbPhrase = options?.isAffair
    ? `${a.name} and ${b.name} hook up`
    : `${a.name} and ${b.name} get together`;
  const messageNote =
    phrases.length === 0
      ? ''
      : phrases.length === 1
      ? ` Remarkably, ${verbPhrase} ${phrases[0]}.`
      : ` Remarkably, ${verbPhrase} ${phrases.slice(0, -1).join(', ')}, and ${phrases[phrases.length - 1]}.`;

  return { scenarios, messageNote };
}

function pairKey(idA: string, idB: string): string {
  return idA < idB ? `${idA}|${idB}` : `${idB}|${idA}`;
}

export function getBreakupProbability(
  breaker: TributeState,
  partner: TributeState
): number {
  const deedsByPartner = partner.permanentGoodDeedsToward?.[breaker.id] ?? 0;
  const badDeedsByPartner = partner.badDeedsToward?.[breaker.id] ?? 0;
  let prob = Math.max(0, 0.025 - deedsByPartner * 0.005 + badDeedsByPartner * 0.005);
  if (breaker.whirlwindPactGrudgeTargetIds?.includes(partner.id)) {
    prob = Math.max(prob * 4, prob + 0.14);
  }
  return Math.min(1, prob);
}

export function processNightBreakupsForTributes(
  state: EngineState,
  tributes: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  justBrokeUpPairs?: Set<string>,
  checkedIds?: Set<string>,
  checkedAffairIds?: Set<string>,
  onAffairCombat?: (partyA: TributeState[], partyB: TributeState[]) => void
): void {
  const candidates = tributes.filter(
    (t) =>
      t.alive &&
      !isCriticallyIncapacitated(state, t) &&
      t.loverId &&
      !checkedIds?.has(t.id)
  );

  const shuffled = [...candidates].sort(() => Math.random() - 0.5);
  for (const breaker of shuffled) {
    checkedIds?.add(breaker.id);
    const partners = getLivingPartners(state, breaker);
    if (!breaker.alive || partners.length === 0) {
      breaker.loverId = null;
      breaker.loverIds = [];
      breaker.pendingPartnerInjuryBreakup = null;
      continue;
    }

    // Accidental friendly-fire injury to a romantic partner: 25% breakup chance that night;
    // if they break up, roll morality-based hate (Good 1/3, Neutral 2/3, Evil 100%).
    // If they don't break up over the injury that night, they do NOT hate them over the injury.
    if (breaker.pendingPartnerInjuryBreakup) {
      const pendingInj = breaker.pendingPartnerInjuryBreakup;
      breaker.pendingPartnerInjuryBreakup = null;
      const injPartner = partners.find((p) => p.id === pendingInj.partnerId);
      if (injPartner && rollChance(0.25)) {
        recordBreakupInitiated(breaker);
        for (const p of partners) {
          if (!breaker.brokeUpWithIds.includes(p.id)) {
            breaker.brokeUpWithIds.push(p.id);
          }
          if (!p.dumpedByIds.includes(breaker.id)) {
            p.dumpedByIds.push(breaker.id);
          }
          justBrokeUpPairs?.add(pairKey(breaker.id, p.id));
        }
        const partnerNames = formatTributeNames(partners);
        const res = removeTributeFromActiveRomance(
          state,
          breaker,
          phaseLabel,
          'left',
          partners.length > 1
            ? `${breaker.name} left the relationship with ${partnerNames} after ${injPartner.name} accidentally injured ${getPronouns(breaker).obj} in battle`
            : `${breaker.name} broke up with ${injPartner.name} after being accidentally injured in battle`,
          'breakup'
        );
        scheduleGoPublicForFreedAffairs(
          state,
          res.romanceContinued ? [breaker.id] : [breaker.id, ...partners.map((p) => p.id)],
          `after ${breaker.name} broke up with ${partnerNames}`
        );
        const bp = getPronouns(breaker);
        const pp = getPronouns(injPartner);
        const hatesAfterBreakup = rollChance(getAccidentalInjuryHateChance(breaker));
        if (hatesAfterBreakup) {
          addHate(breaker, injPartner, 'friendly_fire_wound', pendingInj.reason);
        }
        logs.push({
          id: nextId('log'),
          category: 'social',
          text:
            partners.length > 1
              ? hatesAfterBreakup
                ? `Unable to forgive ${injPartner.name} for accidentally injuring ${bp.obj} in battle, ${breaker.name} breaks up with ${partnerNames} and leaves the relationship—and bitterness toward ${injPartner.name} turns into hatred.`
                : `Shaken after ${injPartner.name} accidentally injured ${bp.obj} in battle, ${breaker.name} decides to break up with ${partnerNames} and leave the relationship tonight.`
              : hatesAfterBreakup
              ? `Unable to forgive ${injPartner.name} for accidentally injuring ${bp.obj} in battle, ${breaker.name} breaks up with ${pp.obj}—and bitterness turns into hatred.`
              : `Shaken after ${injPartner.name} accidentally injured ${bp.obj} in battle, ${breaker.name} decides to break up with ${pp.obj} tonight.`,
          involvedIds: [breaker.id, ...partners.map((p) => p.id)],
          breakupLeftIds: res.romanceContinued
            ? [breaker.id]
            : [breaker.id, ...partners.map((p) => p.id)],
          breakupStayedIds: res.romanceContinued ? partners.map((p) => p.id) : [],
        });
        continue;
      }
    }

    // Each tribute in a relationship has a 2.5% base chance each night to decide to break up,
    // permanently reduced by 0.5% for every good deed and increased by 0.5% for every bad deed.
    const avgBreakupProb =
      partners.reduce((sum, p) => sum + getBreakupProbability(breaker, p), 0) /
      partners.length;
    if (!rollChance(avgBreakupProb)) continue;

    recordBreakupInitiated(breaker);
    const mutualPartners: TributeState[] = [];
    const hurtPartners: TributeState[] = [];
    // Roll separately for each other person in the romance whether it is mutual or leaves hard feelings
    for (const p of partners) {
      const isMutualWithP = getEffectiveMorality(p) !== 'evil' && rollChance(0.25);
      if (isMutualWithP) {
        mutualPartners.push(p);
      } else {
        hurtPartners.push(p);
        if (!breaker.brokeUpWithIds.includes(p.id)) {
          breaker.brokeUpWithIds.push(p.id);
        }
        if (!p.dumpedByIds.includes(breaker.id)) {
          p.dumpedByIds.push(breaker.id);
        }
      }
      justBrokeUpPairs?.add(pairKey(breaker.id, p.id));
    }

    const partnerNames = formatTributeNames(partners);
    const allMutual = hurtPartners.length === 0;
    let detailText: string;
    if (partners.length === 1) {
      detailText = allMutual
        ? `${breaker.name} and ${partners[0].name} mutually broke up`
        : `${breaker.name} broke up with ${partners[0].name}`;
    } else if (allMutual) {
      detailText = `${breaker.name} left the relationship mutually with ${partnerNames}`;
    } else if (mutualPartners.length === 0) {
      detailText = `${breaker.name} broke up with ${partnerNames} and left the relationship`;
    } else {
      detailText = `${breaker.name} left the relationship (mutual with ${formatTributeNames(mutualPartners)}, but leaving hard feelings with ${formatTributeNames(hurtPartners)})`;
    }

    const res = removeTributeFromActiveRomance(
      state,
      breaker,
      phaseLabel,
      'left',
      detailText,
      'breakup'
    );

    // If any newly single tribute had a secret affair that now has no remaining official partner,
    // schedule that secret affair to come forward on the NEXT night.
    scheduleGoPublicForFreedAffairs(
      state,
      res.romanceContinued ? [breaker.id] : [breaker.id, ...partners.map((p) => p.id)],
      detailText.startsWith(breaker.name) ? `after ${detailText}` : `after ${breaker.name} broke up with ${partnerNames}`
    );

    if (partners.length === 1) {
      const partner = partners[0];
      const pp = getPronouns(partner);
      const onSameTeam = Boolean(breaker.teamId && breaker.teamId === partner.teamId);
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: allMutual
          ? onSameTeam
            ? pickRandom([
                `${breaker.name} and ${partner.name} talk quietly under the stars and mutually agree to break up, parting ways with no hard feelings.`,
                `Recognizing the strain of the Games, ${breaker.name} and ${partner.name} mutually decide to end their romance without any lingering resentment.`,
              ])
            : pickRandom([
                `Separated in the arena, ${breaker.name} and ${partner.name} drift apart and mutually let their romance end with no hard feelings.`,
                `With distance and the strain of the Games between them, ${breaker.name} and ${partner.name} quietly move on from their romance without lingering resentment.`,
              ])
          : onSameTeam
          ? pickRandom([
              `${breaker.name} decides to break up with ${partner.name}, bringing their romance to an end.`,
              `Under the weight of the Games, ${breaker.name} breaks up with ${partner.name} and ends their relationship.`,
              `${breaker.name} tells ${partner.name} it's over, breaking up with ${pp.obj} in the quiet of the night.`,
              `Growing distant after nightfall, ${breaker.name} calls off ${getPronouns(breaker).poss} romance and breaks up with ${partner.name}.`,
            ])
          : pickRandom([
              `Separated from ${partner.name}, ${breaker.name} decides to move on and end their romance.`,
              `Alone in the dark, ${breaker.name} resolves that ${getPronouns(breaker).poss} romance with ${partner.name} is over.`,
              `Growing distant while apart from ${partner.name}, ${breaker.name} lets go of their relationship.`,
            ]),
        involvedIds: [breaker.id, partner.id],
        breakupLeftIds: [breaker.id, partner.id],
      });
    } else {
      let multiBreakupText: string;
      if (allMutual) {
        multiBreakupText = `${breaker.name} talks quietly with ${partnerNames} and steps away from their relationship—everyone agrees it is mutual with no hard feelings, while ${partnerNames} remain together.`;
      } else if (mutualPartners.length === 0) {
        multiBreakupText = `${breaker.name} breaks up with ${partnerNames} and leaves their relationship—leaving ${partnerNames} hurt, though ${partnerNames} remain together.`;
      } else {
        multiBreakupText = `${breaker.name} breaks up with ${partnerNames} and leaves their relationship; ${formatTributeNames(mutualPartners)} ${pv(mutualPartners, 'accepts', 'accept')} the split mutually with no hard feelings, while ${formatTributeNames(hurtPartners)} ${pv(hurtPartners, 'is', 'are')} left resentful, and ${partnerNames} remain together.`;
      }
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: multiBreakupText,
        involvedIds: [breaker.id, ...partners.map((p) => p.id)],
        breakupLeftIds: res.romanceContinued
          ? [breaker.id]
          : [breaker.id, ...partners.map((p) => p.id)],
        breakupStayedIds: res.romanceContinued ? partners.map((p) => p.id) : [],
      });
    }
  }

  // Secret affairs are separate relationships and can also break up each night
  // when both affair partners are in the same location.
  const groupIds = new Set(tributes.filter((t) => t.alive).map((t) => t.id));
  const relevantAffairs = state.secretAffairs.filter(
    (sa) =>
      !checkedAffairIds?.has(sa.id) &&
      groupIds.has(sa.partnerAId) &&
      groupIds.has(sa.partnerBId)
  );

  for (const sa of relevantAffairs) {
    checkedAffairIds?.add(sa.id);
    if (!state.secretAffairs.some((x) => x.id === sa.id)) continue;
    const pA = state.tributes[sa.partnerAId];
    const pB = state.tributes[sa.partnerBId];
    if (!pA || !pB || !pA.alive || !pB.alive) {
      archiveSecretAffairIntimacy(state, sa);
      state.secretAffairs = state.secretAffairs.filter((x) => x.id !== sa.id);
      continue;
    }
    if (pA.location !== pB.location) continue;

    const pairOrder = Math.random() < 0.5 ? [pA, pB] : [pB, pA];
    let breaker: TributeState | null = null;
    let dumped: TributeState | null = null;
    for (let i = 0; i < pairOrder.length; i++) {
      const candidateBreaker = pairOrder[i];
      if (isCriticallyIncapacitated(state, candidateBreaker)) continue;
      const candidatePartner = pairOrder[1 - i];
      if (rollChance(getBreakupProbability(candidateBreaker, candidatePartner))) {
        breaker = candidateBreaker;
        dumped = candidatePartner;
        break;
      }
    }
    if (!breaker || !dumped) continue;

    const isMutual =
      getEffectiveMorality(dumped) !== 'evil' && rollChance(0.25);

    // Remove the secret affair so it no longer risks ending any known romance going forward
    archiveSecretAffairIntimacy(state, sa);
    state.secretAffairs = state.secretAffairs.filter((x) => x.id !== sa.id);
    recordBreakupInitiated(breaker);
    if (!isMutual) {
      if (!breaker.brokeUpWithIds.includes(dumped.id)) {
        breaker.brokeUpWithIds.push(dumped.id);
      }
      if (!dumped.dumpedByIds.includes(breaker.id)) {
        dumped.dumpedByIds.push(breaker.id);
      }
    }
    justBrokeUpPairs?.add(pairKey(breaker.id, dumped.id));

    const livingOldBreakers = getLivingPartners(state, breaker).filter(
      (p) => p.id !== dumped.id
    );
    const livingOldDumpeds = getLivingPartners(state, dumped).filter(
      (p) => p.id !== breaker.id
    );

    const linkedSecretRom = findRomanceRecordForSecretAffair(state, sa);

    if (isMutual) {
      if (linkedSecretRom && linkedSecretRom.isCurrent) {
        linkedSecretRom.isCurrent = false;
        linkedSecretRom.endedReason = 'breakup';
        linkedSecretRom.endedPhaseLabel = phaseLabel;
        linkedSecretRom.endedDetail = `${breaker.name} and ${dumped.name} mutually ended their secret affair`;
      }
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${breaker.name} and ${dumped.name} mutually agree to end their secret affair quietly, parting with no hard feelings and keeping it hidden.`,
        involvedIds: [breaker.id, dumped.id],
        breakupLeftIds: [breaker.id, dumped.id],
      });
      continue;
    }

    if (livingOldBreakers.length === 0 && livingOldDumpeds.length === 0) {
      if (linkedSecretRom && linkedSecretRom.isCurrent) {
        linkedSecretRom.isCurrent = false;
        linkedSecretRom.endedReason = 'breakup';
        linkedSecretRom.endedPhaseLabel = phaseLabel;
        linkedSecretRom.endedDetail = `${breaker.name} broke up with ${dumped.name} before their secret relationship went public`;
      }
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${breaker.name} decides to break off ${getPronouns(breaker).poss} secret relationship with ${dumped.name} before it ever goes public.`,
        involvedIds: [breaker.id, dumped.id],
        breakupLeftIds: [breaker.id, dumped.id],
      });
      continue;
    }

    // Morality-based reveal check by the dumped affair partner:
    // evil = 100% reveals, neutral = 50% reveals, good = 0% (won't reveal)
    // Only cheated partners currently in the same location can be confronted directly.
    const dumpedMorality = getEffectiveMorality(dumped);
    const revealProb =
      dumpedMorality === 'evil' ? 1 : dumpedMorality === 'neutral' ? 0.5 : 0;
    const presentOldBreakers = livingOldBreakers.filter((p) => p.location === dumped.location);
    const presentOldDumpeds = livingOldDumpeds.filter((p) => p.location === dumped.location);
    const presentCheatedPartners = [...presentOldBreakers, ...presentOldDumpeds].filter(
      (p, idx, arr) => arr.findIndex((x) => x.id === p.id) === idx
    );
    const allCheatedPartners = [...livingOldBreakers, ...livingOldDumpeds].filter(
      (p, idx, arr) => arr.findIndex((x) => x.id === p.id) === idx
    );
    const cheatedNames = formatTributeNames(
      presentCheatedPartners.length > 0 ? presentCheatedPartners : allCheatedPartners
    );

    if (presentCheatedPartners.length === 0 || !rollChance(revealProb)) {
      if (linkedSecretRom && linkedSecretRom.isCurrent) {
        linkedSecretRom.isCurrent = false;
        linkedSecretRom.endedReason = 'breakup';
        linkedSecretRom.endedPhaseLabel = phaseLabel;
        linkedSecretRom.endedDetail = `${breaker.name} broke up with ${dumped.name} (${dumped.name} kept the affair secret)`;
      }
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: pickRandom([
          `${breaker.name} quietly breaks off ${getPronouns(breaker).poss} secret affair with ${dumped.name}. ${dumped.name} keeps the secret, leaving ${cheatedNames} none the wiser.`,
          `Ending the covert fling, ${breaker.name} breaks up ${getPronouns(breaker).poss} secret affair with ${dumped.name}; ${dumped.name} stays silent, so ${cheatedNames} never ${pv(allCheatedPartners, 'learns', 'learn')} of the betrayal.`,
        ]),
        involvedIds: [breaker.id, dumped.id],
        breakupLeftIds: [breaker.id, dumped.id],
      });
      continue;
    }

    const cheatedPartners = presentCheatedPartners;
    const revealedOldBreakers = presentOldBreakers;
    const revealedOldDumpeds = presentOldDumpeds;

    if (linkedSecretRom && linkedSecretRom.isCurrent) {
      linkedSecretRom.isSecretAffair = false;
      linkedSecretRom.revealedPhaseLabel = phaseLabel;
      linkedSecretRom.revealedReason = `revealed by ${dumped.name} after ${breaker.name} broke off the affair`;
      linkedSecretRom.isCurrent = false;
      linkedSecretRom.endedReason = 'breakup';
      linkedSecretRom.endedPhaseLabel = phaseLabel;
      linkedSecretRom.endedDetail = `${breaker.name} broke up with ${dumped.name} (${dumped.name} then exposed the affair to ${cheatedNames})`;
    }

    // Dumped affair partner reveals the affair to present cheated partners!
    const revealBreakupLeftIds: string[] = [];
    const revealBreakupStayedIds: string[] = [];
    if (revealedOldBreakers.length > 0) {
      for (const op of revealedOldBreakers) {
        justBrokeUpPairs?.add(pairKey(breaker.id, op.id));
        justBrokeUpPairs?.add(pairKey(dumped.id, op.id));
        op.cheatedOnById = breaker.id;
        op.cheatedWithId = dumped.id;
        if (!op.cheatedOnByHistoryIds.includes(breaker.id)) {
          op.cheatedOnByHistoryIds.push(breaker.id);
        }
        if (
          !op.cheatedWithHistory.some(
            (h) => h.affairPartnerId === dumped.id && h.exPartnerId === breaker.id
          )
        ) {
          op.cheatedWithHistory.push({
            affairPartnerId: dumped.id,
            exPartnerId: breaker.id,
          });
        }
        if (!op.cheatedByAffairIds.includes(breaker.id)) {
          op.cheatedByAffairIds.push(breaker.id);
        }
        if (!op.cheatedByAffairIds.includes(dumped.id)) {
          op.cheatedByAffairIds.push(dumped.id);
        }
      }
      const revealResBreaker = removeTributeFromActiveRomance(
        state,
        breaker,
        phaseLabel,
        'kicked_out',
        `${breaker.name} cheated on ${formatTributeNames(revealedOldBreakers)} with ${dumped.name} (revealed by ${dumped.name} after ${breaker.name} broke off the affair)`,
        'cheated'
      );
      revealBreakupLeftIds.push(breaker.id);
      if (revealResBreaker.romanceContinued) {
        revealBreakupStayedIds.push(...revealedOldBreakers.map((p) => p.id));
      } else {
        revealBreakupLeftIds.push(...revealedOldBreakers.map((p) => p.id));
      }
    }

    if (revealedOldDumpeds.length > 0) {
      for (const op of revealedOldDumpeds) {
        justBrokeUpPairs?.add(pairKey(dumped.id, op.id));
        justBrokeUpPairs?.add(pairKey(breaker.id, op.id));
        op.cheatedOnById = dumped.id;
        op.cheatedWithId = breaker.id;
        if (!op.cheatedOnByHistoryIds.includes(dumped.id)) {
          op.cheatedOnByHistoryIds.push(dumped.id);
        }
        if (
          !op.cheatedWithHistory.some(
            (h) => h.affairPartnerId === breaker.id && h.exPartnerId === dumped.id
          )
        ) {
          op.cheatedWithHistory.push({
            affairPartnerId: breaker.id,
            exPartnerId: dumped.id,
          });
        }
        if (!op.cheatedByAffairIds.includes(dumped.id)) {
          op.cheatedByAffairIds.push(dumped.id);
        }
        if (!op.cheatedByAffairIds.includes(breaker.id)) {
          op.cheatedByAffairIds.push(breaker.id);
        }
      }
      const revealResDumped = removeTributeFromActiveRomance(
        state,
        dumped,
        phaseLabel,
        'kicked_out',
        `${dumped.name} cheated on ${formatTributeNames(revealedOldDumpeds)} with ${breaker.name} (revealed by ${dumped.name} after ${breaker.name} broke off the affair)`,
        'cheated'
      );
      revealBreakupLeftIds.push(dumped.id);
      if (revealResDumped.romanceContinued) {
        revealBreakupStayedIds.push(...revealedOldDumpeds.map((p) => p.id));
      } else {
        revealBreakupLeftIds.push(...revealedOldDumpeds.map((p) => p.id));
      }
    }

    updateTributePeaks(state, breaker);
    updateTributePeaks(state, dumped);
    for (const op of cheatedPartners) updateTributePeaks(state, op);

    const oldBreakerNames = formatTributeNames(revealedOldBreakers);
    const oldDumpedNames = formatTributeNames(revealedOldDumpeds);
    const revealText =
      revealedOldBreakers.length > 0 && revealedOldDumpeds.length > 0
        ? `${breaker.name} breaks off ${getPronouns(breaker).poss} secret affair with ${dumped.name}, but a spiteful ${dumped.name} reveals the affair to everyone—shattering ${breaker.name}'s relationship with ${oldBreakerNames} and ${dumped.name}'s relationship with ${oldDumpedNames}!`
        : revealedOldBreakers.length > 0
        ? `${breaker.name} breaks off ${getPronouns(breaker).poss} secret affair with ${dumped.name}, but ${dumped.name} retaliates by revealing the affair to ${oldBreakerNames}, ${revealedOldBreakers.length > 1 ? `getting ${breaker.name} kicked out of the relationship` : `ending ${breaker.name} and ${oldBreakerNames}'s relationship`}!`
        : `${breaker.name} breaks off ${getPronouns(breaker).poss} secret affair with ${dumped.name}, and ${dumped.name} reveals the affair to ${oldDumpedNames}, ${revealedOldDumpeds.length > 1 ? `getting ${dumped.name} kicked out of the relationship` : 'ending their relationship'}!`;

    logs.push({
      id: nextId('log'),
      category: 'social',
      text: revealText,
      involvedIds: [
        breaker.id,
        dumped.id,
        ...cheatedPartners.map((p) => p.id),
      ],
      breakupLeftIds: Array.from(new Set([breaker.id, dumped.id, ...revealBreakupLeftIds])),
      ...(revealBreakupStayedIds.length > 0
        ? { breakupStayedIds: Array.from(new Set(revealBreakupStayedIds)) }
        : {}),
    });

    for (const op of revealedOldBreakers) {
      exonerateAffairWhistleblowers(state, op, breaker, dumped, logs);
    }
    for (const op of revealedOldDumpeds) {
      exonerateAffairWhistleblowers(state, op, dumped, breaker, logs);
    }

    // If either participant had other stacked secret affairs, each has a 50% chance to break up (no grudge)
    handleStackedSecretAffairsOnUncover(state, breaker, dumped, logs, undefined, phaseLabel);

    const sharedTeamId = breaker.teamId;
    if (
      sharedTeamId &&
      state.teams[sharedTeamId] &&
      cheatedPartners.some((p) => p.teamId === sharedTeamId)
    ) {
      triggerAffairCombatIfRolled(
        state,
        state.teams[sharedTeamId],
        [breaker, dumped],
        cheatedPartners,
        logs,
        phaseLabel,
        onAffairCombat
      );
    }
  }

  // Clear any remaining single-night accidental-injury breakup flags so they do not linger to later nights
  for (const t of tributes) {
    if (t.pendingPartnerInjuryBreakup) {
      t.pendingPartnerInjuryBreakup = null;
    }
  }
}

export function getSeductionProbabilityForPair(
  state: EngineState,
  seducer: TributeState,
  target: TributeState,
  options?: { ignoreMoralityAndMonogamy?: boolean; forSecretAffairJoin?: boolean }
): number {
  const romanceMult = state.config.romanceRateMultiplier;
  if (romanceMult <= 0 || seducer.cha < 0) return 0;

  const baseChance = (seducer.cha + 1) * 0.02; // 0->2%, 1->4%, 2->6%, 3->8%, 4->10%
  const eff = getEffectiveMorality(seducer);

  let seduceBase = baseChance;
  if (!options?.ignoreMoralityAndMonogamy) {
    const seducerHasPartner = hasLivingPartner(state, seducer);
    const targetHasPartner = hasLivingPartner(state, target);

    if (seducerHasPartner) {
      if (eff === 'neutral') seduceBase *= 0.5;
      else if (eff === 'good') seduceBase *= 0.25; // half of neutral's 0.5x
      // If seducer holds a Whirlwind Pact Grudge against a living romantic partner, cheating odds rise sharply!
      const seducerHasWhirlwindGrudgeOnPartner = (seducer.loverIds ?? []).some(
        (lid) => lid !== target.id && seducer.whirlwindPactGrudgeTargetIds?.includes(lid)
      );
      if (seducerHasWhirlwindGrudgeOnPartner) {
        seduceBase *= 2.6;
      } else {
        // Whirlwind Romance / Blood Oath / Protective Pact with a living romantic partner dramatically decreases cheating odds!
        const seducerOathPartner = getLivingBloodOathPartner(state, seducer);
        if (
          seducerOathPartner &&
          seducerOathPartner.id !== target.id &&
          isInRomanceWith(seducer, seducerOathPartner)
        ) {
          seduceBase *= 0.12;
        }
      }
    } else if (targetHasPartner || options?.forSecretAffairJoin) {
      // Good single tribute initiating/participating in an affair has half of neutral's odds
      if (eff === 'good') seduceBase *= 0.5;
    }

    // If the target has a Whirlwind Romance / Blood Oath with their romantic partner, they are also far less likely to cheat!
    if (targetHasPartner) {
      const targetHasWhirlwindGrudgeOnPartner = (target.loverIds ?? []).some(
        (lid) => lid !== seducer.id && target.whirlwindPactGrudgeTargetIds?.includes(lid)
      );
      if (targetHasWhirlwindGrudgeOnPartner) {
        seduceBase *= 2.2;
      } else {
        const targetOathPartner = getLivingBloodOathPartner(state, target);
        if (
          targetOathPartner &&
          targetOathPartner.id !== seducer.id &&
          isInRomanceWith(target, targetOathPartner)
        ) {
          seduceBase *= 0.15;
        }
      }
    }

    if (options?.forSecretAffairJoin) {
      const targetEff = getEffectiveMorality(target);
      if (targetHasPartner) {
        if (targetEff === 'neutral') seduceBase *= 0.5;
        else if (targetEff === 'good') seduceBase *= 0.25;
      } else if (targetEff === 'good') {
        seduceBase *= 0.5;
      }
    }
  }

  // Each kind act (healing/antipsychotics/reassuring/turning back to help fight) done by seducer for target adds +1x (e.g. 2x -> 3x -> 4x),
  // while each bad deed (hoarding supplies / running away instead of helping target fight) subtracts -1x (halving per additional bad deed below 1x).
  const goodDeeds = seducer.goodDeedsToward?.[target.id] ?? 0;
  const badDeeds = seducer.badDeedsToward?.[target.id] ?? 0;
  const netDeeds = goodDeeds - badDeeds;
  let effectiveMult = romanceMult;
  if (netDeeds > 0) {
    effectiveMult = romanceMult + netDeeds;
  } else if (netDeeds < 0) {
    const deficit = -netDeeds;
    if (romanceMult > 1) {
      const stepsAboveOne = Math.min(deficit, romanceMult - 1);
      effectiveMult = romanceMult - stepsAboveOne;
      const remaining = deficit - stepsAboveOne;
      if (remaining > 0) {
        effectiveMult *= Math.pow(0.5, remaining);
      }
    } else {
      effectiveMult = romanceMult * Math.pow(0.5, deficit);
    }
  }

  // If seducer was involved in cheating on target, or target hates seducer, halve the seduction rate toward target
  const hatePenaltiesOn = isHatePersuasionEnabled(state);
  const cheaterOrHateMult =
    hatePenaltiesOn &&
    (isInvolvedInAffairAgainst(target, seducer.id) || doesHate(target, seducer.id))
      ? 0.5
      : 1;

  // If either tribute previously broke up with the other, halve the odds of seducing each other again
  const hasBreakupHistory =
    seducer.brokeUpWithIds.includes(target.id) ||
    seducer.dumpedByIds.includes(target.id) ||
    target.brokeUpWithIds.includes(seducer.id) ||
    target.dumpedByIds.includes(seducer.id);
  const breakupMult = hasBreakupHistory ? 0.5 : 1;

  const pactVengefulMult =
    target.pactVengefulTargetIds?.includes(seducer.id) ||
    seducer.pactVengefulTargetIds?.includes(target.id)
      ? 0.15
      : 1;

  const trueLoveMult = hasPastBond(state, seducer.id, target.id, 'trueLoves') ? 2.5 : 1;
  const heartbrokenMult = hasEvolvingTrait(target, 'heartbroken') ? 0.22 : 1;
  const bloodMoonMult = state.isBloodMoon ? 2 : 1;
  const tempAllianceMult =
    isTemporaryCrisisAlliance(state, seducer.teamId) ||
    isTemporaryCrisisAlliance(state, target.teamId)
      ? 0.25
      : 1;
  return Math.min(
    1,
    seduceBase *
      effectiveMult *
      cheaterOrHateMult *
      breakupMult *
      pactVengefulMult *
      bloodMoonMult *
      trueLoveMult *
      heartbrokenMult *
      tempAllianceMult
  );
}

export function isTemporaryCrisisAlliance(
  state: EngineState,
  teamId?: string | null
): boolean {
  if (state.comicWorldState?.blackestNightActive) return true;
  if (!teamId) return false;
  return teamId === 'coalition_of_light' || teamId === 'star_squad_rebellion';
}

export function getTeamOrgyProbability(
  team: TeamState,
  livingMembers: TributeState[]
): number {
  if (livingMembers.length <= 2) return 0;
  if (team.id === 'coalition_of_light' || team.id === 'star_squad_rebellion') {
    return 0;
  }
  // No orgy if all living members of the team are already in the same relationship together
  const allInSameRomance = livingMembers.every((a) =>
    livingMembers.every((b) => a.id === b.id || isInRomanceWith(a, b))
  );
  if (allInSameRomance) return 0;
  // Orgies are blocked if any teammate hates another teammate outside of a shared romantic relationship
  for (const a of livingMembers) {
    for (const b of livingMembers) {
      if (a.id !== b.id && doesHate(a, b.id) && !isInRomanceWith(a, b)) return 0;
    }
  }
  const avgCha =
    livingMembers.reduce((sum, m) => sum + m.cha, 0) / livingMembers.length;
  const roundedCha = Math.round(avgCha);
  let baseProb = 0;
  if (roundedCha <= 0) baseProb = 0;
  else if (roundedCha === 1) baseProb = 0.0025;
  else if (roundedCha === 2) baseProb = 0.005;
  else if (roundedCha === 3) baseProb = 0.0075;
  else baseProb = 0.01;
  if (baseProb <= 0) return 0;
  return Math.min(1, team.orgyOccurred ? baseProb * 10 : baseProb);
}

function findNightGoodDeedBetween(
  state: EngineState,
  a: TributeState,
  b: TributeState
): { actorId: string; targetId: string; deedLabel: string } | undefined {
  const deeds = state.nightGoodDeedsThisPhase ?? [];
  for (let i = deeds.length - 1; i >= 0; i--) {
    const d = deeds[i];
    if (
      (d.helperId === a.id && d.recipientId === b.id) ||
      (d.helperId === b.id && d.recipientId === a.id)
    ) {
      return {
        actorId: d.helperId,
        targetId: d.recipientId,
        deedLabel: d.deedLabel,
      };
    }
  }
  return undefined;
}

export function processNightEvilAffairLiesForTeam(
  state: EngineState,
  team: TeamState,
  logs: LogEntry[],
  phaseLabel = `Night ${state.dayNumber}`,
  onAffairCombat?: (partyA: TributeState[], partyB: TributeState[]) => void,
  justBrokeUpPairs?: Set<string>,
  cheatedTonightIds?: Set<string>
): void {
  if (!state.teams[team.id]) return;
  if (
    state.comicWorldState?.blackestNightActive ||
    team.id === 'coalition_of_light' ||
    team.id === 'star_squad_rebellion' ||
    isCapitolSiegeMode(state) ||
    (isGreenLanternCorpsTeamsMode(state) && team.id.startsWith('gl_corps_'))
  ) {
    return;
  }
  const initialMembers = getTeamMembers(state, team.id);
  if (initialMembers.length < 3) return;

  const evilMembers = initialMembers
    .filter(
      (m) =>
        m.alive &&
        !isCriticallyIncapacitated(state, m) &&
        getEffectiveMorality(m) === 'evil'
    )
    .sort(() => Math.random() - 0.5);

  for (const liar of evilMembers) {
    if (!state.teams[team.id]) break;
    if (!liar.alive || liar.teamId !== team.id) continue;

    const liveMembers = getTeamMembers(state, team.id);
    if (liveMembers.length < 3) break;

    // Find all active official couples on this team that do NOT include the liar
    // (also skip couples involving someone the liar just broke up with tonight)
    const seenIds = new Set<string>();
    const otherCouples: [TributeState, TributeState][] = [];
    for (const m of liveMembers) {
      if (m.id === liar.id || seenIds.has(m.id) || !m.loverId) continue;
      const partner = liveMembers.find(
        (p) => p.id === m.loverId && p.id !== liar.id && p.alive
      );
      if (partner) {
        seenIds.add(m.id);
        seenIds.add(partner.id);
        if (
          justBrokeUpPairs?.has(pairKey(liar.id, m.id)) ||
          justBrokeUpPairs?.has(pairKey(liar.id, partner.id))
        ) {
          continue;
        }
        otherCouples.push([m, partner]);
      }
    }
    if (otherCouples.length === 0) continue;

    // 5% chance each night for an evil party member to lie about an affair happening
    if (!rollChance(0.05)) continue;

    const couple = pickRandom(otherCouples);
    // Avoid framing someone who already cheated earlier tonight if the other partner didn't
    const c0Cheated = Boolean(cheatedTonightIds?.has(couple[0].id));
    const c1Cheated = Boolean(cheatedTonightIds?.has(couple[1].id));
    if (c0Cheated && c1Cheated) continue;
    const [victim, accused] = c0Cheated
      ? [couple[0], couple[1]]
      : c1Cheated
        ? [couple[1], couple[0]]
        : Math.random() < 0.5
          ? [couple[0], couple[1]]
          : [couple[1], couple[0]];

    // Pick who the liar claims accused is having an affair with (must NOT already be in the same relationship!)
    const allClaimCandidates = liveMembers.filter(
      (m) =>
        m.id !== victim.id &&
        m.id !== accused.id &&
        !isInRomanceWith(victim, m) &&
        !isInRomanceWith(accused, m)
    );
    if (allClaimCandidates.length === 0) continue;
    const nonActualAffairCandidates = allClaimCandidates.filter(
      (c) =>
        !state.secretAffairs.some((sa) => {
          const mIds = getSecretAffairMemberIds(sa);
          return mIds.includes(accused.id) && mIds.includes(c.id);
        })
    );
    const claimedPartner = pickRandom(
      nonActualAffairCandidates.length > 0
        ? nonActualAffairCandidates
        : allClaimCandidates
    );

    const victimTruthRelic =
      getTruthDetectionRelic(victim) ?? getTruthDetectionRelic(accused);
    const convinced =
      !victimTruthRelic &&
      !distrustsForUnbelievedAffair(victim, liar.id) &&
      rollChance(
        getPersuasionProbability(liar.cha, state.config.persuasionRateMultiplier)
      );
    const claimedSelf = claimedPartner.id === liar.id;
    const vp = getPronouns(victim);
    const ap = getPronouns(accused);
    const lp = getPronouns(liar);

    // Block same-night instant romance/affair between the liar and either member of the targeted couple
    justBrokeUpPairs?.add(pairKey(liar.id, accused.id));
    justBrokeUpPairs?.add(pairKey(liar.id, victim.id));

    if (convinced) {
      recordSuccessfulPersuasion(
        liar,
        `Lied to ${victim.name} about ${accused.name} having an affair`
      );
      // Couple breaks up (or accused is kicked out of a multi-person romance) because victim believed the lie
      const accusedPartners = getLivingPartners(state, accused);
      const falseAffairDetail = `${liar.name} lied to ${victim.name}, falsely claiming ${accused.name} was having an affair with ${claimedPartner.name}`;
      const falseRes = removeTributeFromActiveRomance(
        state,
        accused,
        phaseLabel,
        'kicked_out',
        falseAffairDetail,
        'false_affair'
      );
      justBrokeUpPairs?.add(pairKey(victim.id, accused.id));
      for (const apPartner of accusedPartners) {
        justBrokeUpPairs?.add(pairKey(accused.id, apPartner.id));
      }
      justBrokeUpPairs?.add(pairKey(accused.id, claimedPartner.id));
      justBrokeUpPairs?.add(pairKey(victim.id, claimedPartner.id));
      scheduleGoPublicForFreedAffairs(
        state,
        falseRes.romanceContinued
          ? [accused.id]
          : [accused.id, ...accusedPartners.map((p) => p.id)],
        `after a false affair accusation ended ${victim.name} and ${accused.name}'s romance`
      );

      // Accused (framed despite doing nothing) now hates the liar
      addHate(
        accused,
        liar,
        'lied_about_affair',
        `lying to ${victim.name} that ${accused.name} had an affair with ${claimedPartner.name}`
      );
      // Convinced victim now hates their ex AND whoever the liar claimed was involved in the affair
      addHate(
        victim,
        accused,
        'believed_cheating_ex',
        `allegedly cheating on ${vp.obj} with ${claimedPartner.name}`
      );
      addHate(
        victim,
        claimedPartner,
        'believed_affair_partner',
        `allegedly having an affair with ${accused.name} behind ${vp.poss} back`
      );

      logs.push({
        id: nextId('log'),
        category: 'social',
        text: claimedSelf
          ? `${liar.name} spins a cruel lie to ${victim.name}, falsely claiming that ${accused.name} has been having an affair with ${lp.obj}! ${victim.name} falls for the lie and breaks up with ${accused.name}—now hating both ${accused.name} and ${liar.name}, while an innocent ${accused.name} hates ${liar.name} for framing ${ap.obj}.`
          : `${liar.name} spins a cruel lie to ${victim.name}, falsely claiming that ${accused.name} is having an affair with ${claimedPartner.name}! ${victim.name} buys the lie and breaks up with ${accused.name}—now hating both ${accused.name} and ${claimedPartner.name}, while an innocent ${accused.name} hates ${liar.name} for the lie.`,
        involvedIds: claimedSelf
          ? [liar.id, victim.id, accused.id]
          : [liar.id, victim.id, accused.id, claimedPartner.id],
        breakupLeftIds: falseRes.romanceContinued
          ? [accused.id]
          : [accused.id, ...accusedPartners.map((p) => p.id)],
        breakupStayedIds: falseRes.romanceContinued
          ? accusedPartners.map((p) => p.id)
          : [],
      });
      awardSponsorSpotlight(
        state,
        liar,
        `${liar.name} sparks juicy Capitol drama by fabricating an affair!`,
        logs,
        [victim.id, accused.id],
        1
      );

      // Chance for a fight to break out over the alleged cheating even though it's a lie
      const allegedCheaters = claimedSelf
        ? [accused, liar]
        : [accused, claimedPartner];
      const victimFought = triggerAffairCombatIfRolled(
        state,
        team,
        allegedCheaters,
        [victim],
        logs,
        phaseLabel,
        onAffairCombat,
        { conflictLabel: 'over the alleged affair' }
      );

      // If no fight broke out yet, the person being lied about also has a chance to start a fight with the liar
      if (
        !victimFought &&
        state.teams[team.id] &&
        accused.alive &&
        liar.alive &&
        accused.teamId === team.id &&
        liar.teamId === team.id
      ) {
        triggerAffairCombatIfRolled(
          state,
          team,
          [liar],
          [accused],
          logs,
          phaseLabel,
          onAffairCombat,
          { conflictLabel: 'over the false cheating accusation' }
        );
      }
    } else {
      // Victim didn't believe the lie -> couple stays together; both victim and accused hate liar
      addHate(
        victim,
        liar,
        'lied_about_affair',
        `lying to ${vp.obj} about ${accused.name} having an affair`,
        { accusedCheaterId: accused.id, accusedAffairPartnerId: claimedPartner.id }
      );
      addHate(
        accused,
        liar,
        'lied_about_affair',
        `falsely accusing ${ap.obj} of cheating on ${victim.name}`
      );

      logs.push({
        id: nextId('log'),
        category: 'social',
        text: victimTruthRelic
          ? `${liar.name} tries to lie to ${victim.name} that ${accused.name} is having an affair with ${claimedSelf ? lp.obj : claimedPartner.name}, but the ${victimTruthRelic} immediately exposes the lie—leaving both ${victim.name} and ${accused.name} hating ${liar.name} for the attempted sabotage!`
          : `${liar.name} tries to lie to ${victim.name} that ${accused.name} is having an affair with ${claimedSelf ? lp.obj : claimedPartner.name}, but ${victim.name} doesn't buy it—leaving both ${victim.name} and ${accused.name} hating ${liar.name} for the attempted sabotage.`,
        involvedIds: claimedSelf
          ? [liar.id, victim.id, accused.id]
          : [liar.id, victim.id, accused.id, claimedPartner.id],
      });
      awardSponsorSpotlight(
        state,
        liar,
        `${liar.name} stirs up Capitol drama by lying about an affair!`,
        logs,
        [victim.id, accused.id],
        1
      );

      // The person being lied about has a chance to start a fight with the liar
      if (
        state.teams[team.id] &&
        accused.alive &&
        liar.alive &&
        accused.teamId === team.id &&
        liar.teamId === team.id
      ) {
        triggerAffairCombatIfRolled(
          state,
          team,
          [liar],
          [accused],
          logs,
          phaseLabel,
          onAffairCombat,
          {
            conflictLabel: 'over the false cheating accusation',
            alwaysBackWrongedIds: [victim.id],
          }
        );
      }
    }
  }
}

export function processNightRomanceForTeam(
  state: EngineState,
  team: TeamState,
  logs: LogEntry[],
  phaseLabel = `Night ${state.dayNumber}`,
  onAffairCombat?: (partyA: TributeState[], partyB: TributeState[]) => void,
  justBrokeUpPairs?: Set<string>
): void {
  const members = getTeamMembers(state, team.id);
  if (members.length < 2) return;

  const hadSexTonightWith = new Map<string, string[]>();

  // 0. Team Orgy check: > 2 members and no one on the team hates anyone else on the team.
  // Odds depend on team average CHA (rounded to nearest integer), and are 10x once an orgy has occurred on this team.
  const orgyProb = getTeamOrgyProbability(team, members);
  if (orgyProb > 0 && rollChance(orgyProb)) {
    const isRepeatOrgy = Boolean(team.orgyOccurred);
    team.orgyOccurred = true;
    state.orgyCount = (state.orgyCount ?? 0) + 1;
    if (isRepeatOrgy) {
      state.achievementFlags = {
        ...(state.achievementFlags ?? {}),
        repeatOrgyOccurred: true,
      };
    }
    for (const m of members) {
      m.stats.orgyCount = (m.stats.orgyCount ?? 0) + 1;
    }
    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        recordNightSex(hadSexTonightWith, members[i], members[j]);
      }
    }
    const orgyNames = formatTributeNames(members);
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: isRepeatOrgy
        ? pickRandom([
            `Returning to familiar passions in the dark, ${orgyNames} give in to desire together in another heated team orgy at camp.`,
            `With all inhibitions long gone, ${orgyNames} share another wild, breathless orgy beneath the night sky.`,
          ])
        : pickRandom([
            `As the tension of the arena melts into uninhibited chemistry, ${orgyNames} give in to passion together in a wild team orgy at camp.`,
            `Forgetting the Games for a night, ${orgyNames} tangle together beneath the stars in an unforgettable team orgy.`,
          ]),
      involvedIds: members.map((m) => m.id),
    });
    handleGroupHerpesTransmission(state, members, logs);
  }

  const romanceMult = state.config.romanceRateMultiplier;
  if (romanceMult <= 0) return;

  // 1. Existing official romances (2+ people) in this team roll intimacy using horninessChance
  const intimacyChance = Math.min(
    1,
    (state.config.horninessChance / 100) * (state.isBloodMoon ? 2 : 1)
  );
  const handledRomanceIds = new Set<string>();
  const handledMemberIds = new Set<string>();
  const teamMemberIdSet = new Set(members.map((m) => m.id));

  for (const m of members) {
    if (isCriticallyIncapacitated(state, m) || handledMemberIds.has(m.id)) continue;
    const partnersInTeam = getLivingPartners(state, m).filter(
      (p) => teamMemberIdSet.has(p.id) && !isCriticallyIncapacitated(state, p)
    );
    if (partnersInTeam.length === 0) continue;

    const activeRom = findActiveRomanceForTribute(state, m.id);
    if (activeRom && handledRomanceIds.has(activeRom.id)) continue;
    if (activeRom) handledRomanceIds.add(activeRom.id);

    const groupMembers: TributeState[] = activeRom
      ? getRomanceMemberIds(activeRom)
          .map((id) => state.tributes[id])
          .filter(
            (t): t is TributeState =>
              Boolean(
                t &&
                  t.alive &&
                  teamMemberIdSet.has(t.id) &&
                  !isCriticallyIncapacitated(state, t)
              )
          )
      : [m, ...partnersInTeam];

    if (groupMembers.length < 2) continue;
    for (const gm of groupMembers) handledMemberIds.add(gm.id);

    if (rollChance(intimacyChance)) {
      incrementRomanceIntimacy(activeRom, groupMembers);
      for (let i = 0; i < groupMembers.length; i++) {
        for (let j = i + 1; j < groupMembers.length; j++) {
          recordNightSex(hadSexTonightWith, groupMembers[i], groupMembers[j]);
        }
      }
      const groupIdSet = new Set(groupMembers.map((gm) => gm.id));
      const entireTeamInRomance = members.every((tm) => groupIdSet.has(tm.id));
      const names = formatTributeNames(groupMembers);

      let intimacyLines: string[];
      if (entireTeamInRomance) {
        intimacyLines =
          groupMembers.length > 2
            ? [
                `${names} spend a passionate, uninhibited night making love together by the firelight.`,
                `${names} tangle together beneath the stars, sharing an intimate night as a group.`,
                `${names} forget the Games for a little while, giving in to desire together in the warmth of camp.`,
                `${names} curl up together under the night sky, sharing a feverish, intimate night.`,
              ]
            : [
                `${names} share a passionate, intimate night together by the firelight.`,
                `${names} give in to desire and make love beneath the stars.`,
                `${names} find solace in each other's arms, spending a passionate night tangled together at camp.`,
                `${names} forget the Games for a little while, sharing a tender, feverish night together.`,
                `${names} curl up together under the night sky, wrapped in each other's arms until dawn.`,
              ];
      } else {
        intimacyLines =
          groupMembers.length > 2
            ? [
                `${names} slip away from the rest of the camp to spend a passionate night together.`,
                `${names} steal away from their sleeping teammates and share an intimate night together beneath the stars.`,
                `${names} sneak past the edge of camp for a heated midnight rendezvous together.`,
                `${names} wander off under cover of darkness to spend a passionate, intimate night tangled together.`,
              ]
            : [
                `${names} share an intimate moment together away from the rest of the camp.`,
                `${names} slip away from the firelight into the shadows for a passionate night together.`,
                `${names} steal away from their sleeping teammates and make love quietly beneath the stars.`,
                `${names} sneak past the edge of camp for a heated, breathless tryst in the dark.`,
                `${names} find solace in each other's arms, spending a passionate night tangled together away from the others.`,
                `${names} forget the Games for a little while, slipping out of sight to share a feverish midnight rendezvous.`,
                `${names} wander off under cover of darkness for a tender, intimate night together.`,
                `${names} trade hushed whispers and pull each other into the brush for a passionate secret encounter.`,
                `${names} curl up together beyond the camp perimeter, giving in to desire beneath the night sky.`,
                `${names} wait until the camp falls silent before sneaking off to spend the night wrapped in each other's arms.`,
              ];
      }
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: pickRandom(intimacyLines),
        involvedIds: groupMembers.map((gm) => gm.id),
      });
      handleGroupHerpesTransmission(state, groupMembers, logs);
    }
  }

  // 2. Active secret affairs on this team must pass stealth checks again tonight (and can also have sex tonight)
  const activeSecretAffairs = state.secretAffairs.filter((sa) => {
    const aliveOnTeam = getSecretAffairMemberIds(sa)
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive && t.teamId === team.id));
    return aliveOnTeam.length >= 2;
  });
  const resolvedAffairPairsTonight = new Set<string>();
  const cheatedTonightIds = new Set<string>();
  for (const sa of activeSecretAffairs) {
    if (!state.teams[team.id]) break;
    if (!state.secretAffairs.some((x) => x.id === sa.id)) continue;
    const aliveOnTeam = getSecretAffairMemberIds(sa)
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive && t.teamId === team.id));
    if (aliveOnTeam.length < 2) continue;
    const pA = aliveOnTeam[0];
    const pB = aliveOnTeam[1];
    for (let i = 0; i < aliveOnTeam.length; i++) {
      for (let j = i + 1; j < aliveOnTeam.length; j++) {
        resolvedAffairPairsTonight.add(pairKey(aliveOnTeam[i].id, aliveOnTeam[j].id));
      }
    }
    resolveSecretAffairStealthCheck(
      state,
      team,
      pA,
      pB,
      sa,
      logs,
      phaseLabel,
      onAffairCombat,
      hadSexTonightWith,
      justBrokeUpPairs,
      cheatedTonightIds
    );
  }

  if (!state.teams[team.id]) return;

  // 2.5 Evil teammates have a 5% chance to lie about an affair to someone in another romance on the team
  processNightEvilAffairLiesForTeam(
    state,
    team,
    logs,
    phaseLabel,
    onAffairCombat,
    justBrokeUpPairs,
    cheatedTonightIds
  );

  if (!state.teams[team.id]) return;

  const isWaitingToGoPublic = (id: string): boolean =>
    state.secretAffairs.some(
      (sa) =>
        sa.goPublicOnDay !== undefined && getSecretAffairMemberIds(sa).includes(id)
    );

  // 2.75 Teammates outside an existing official relationship run a regular seduction check
  // on EVERY member of that relationship (regardless of morality of everyone involved).
  // Passing all checks adds them into the relationship (creating 3+ person romances).
  {
    const liveMembersForJoin = getTeamMembers(state, team.id);
    const liveMemberIdsForJoin = new Set(liveMembersForJoin.map((m) => m.id));
    const allowPolycules =
      getResolvedAffairsAndPolyculesMode(state) === 'affairs_and_polycules';
    const activeTeamRomances = allowPolycules
      ? state.romanceHistory.filter((r) => {
      if (!r.isCurrent || r.isSecretAffair) return false;
      const rIds = getRomanceMemberIds(r);
      const livingInRom = rIds
        .map((id) => state.tributes[id])
        .filter((t): t is TributeState => Boolean(t && t.alive));
      return (
        livingInRom.length >= 2 &&
        livingInRom.every(
          (t) =>
            liveMemberIdsForJoin.has(t.id) && !isCriticallyIncapacitated(state, t)
        )
      );
    })
      : [];

    for (const rom of activeTeamRomances) {
      if (!state.teams[team.id]) break;
      const currentLive = getTeamMembers(state, team.id);
      const outsideCandidates = currentLive.filter((c) => {
        if (!c.alive || c.teamId !== team.id || c.cha < 0) return false;
        if (isCriticallyIncapacitated(state, c)) return false;
        if (isWaitingToGoPublic(c.id)) return false;
        if (hasLivingPartner(state, c)) return false;
        const romIds = getRomanceMemberIds(rom);
        if (romIds.includes(c.id)) return false;
        if (romIds.some((rid) => justBrokeUpPairs?.has(pairKey(c.id, rid)))) {
          return false;
        }
        return true;
      });

      for (const candidate of outsideCandidates) {
        if (!candidate.alive || hasLivingPartner(state, candidate)) continue;
        const existingMembers = getRomanceMemberIds(rom)
          .map((id) => state.tributes[id])
          .filter(
            (t): t is TributeState =>
              Boolean(
                t &&
                  t.alive &&
                  t.teamId === team.id &&
                  !isCriticallyIncapacitated(state, t)
              )
          );
        if (existingMembers.length < 2) break;

        let passedAll = true;
        for (const existingMember of existingMembers) {
          const prob = getSeductionProbabilityForPair(
            state,
            candidate,
            existingMember,
            { ignoreMoralityAndMonogamy: true }
          );
          if (prob <= 0 || !rollChance(prob)) {
            passedAll = false;
            break;
          }
        }
        if (!passedAll) continue;

        // Candidate successfully seduced every member of the relationship and joins it!
        const existingNames = formatTributeNames(existingMembers);
        const combinedScenarios: RomanceSpecialScenario[] = [];
        const combinedNotes: string[] = [];
        for (const existingMember of existingMembers) {
          const ctx = getRomanceHistoryContext(state, candidate, existingMember);
          for (const sc of ctx.scenarios) {
            if (
              !combinedScenarios.some(
                (s) => s.kind === sc.kind && s.detail === sc.detail
              )
            ) {
              combinedScenarios.push(sc);
            }
          }
          if (ctx.messageNote) {
            combinedNotes.push(ctx.messageNote.trim());
          }
          addRomanticLink(candidate, existingMember);
          clearGoodDeedsBetween(candidate, existingMember);
          updateTributePeaks(state, existingMember);
        }
        updateTributePeaks(state, candidate);

        const updatedMemberIds = [...getRomanceMemberIds(rom)];
        if (!updatedMemberIds.includes(candidate.id)) {
          updatedMemberIds.push(candidate.id);
        }
        rom.memberIds = updatedMemberIds;
        if (!rom.allMemberIds) {
          rom.allMemberIds = [rom.tributeAId, rom.tributeBId];
          rom.allMemberNames = [rom.tributeAName, rom.tributeBName];
          rom.allMemberDistricts = [rom.districtA, rom.districtB];
        }
        if (!rom.allMemberIds.includes(candidate.id)) {
          rom.allMemberIds.push(candidate.id);
          rom.allMemberNames?.push(candidate.name);
          rom.allMemberDistricts?.push(candidate.district);
        }
        rom.maxMemberCount = Math.max(
          rom.maxMemberCount ?? 2,
          updatedMemberIds.length
        );
        if (updatedMemberIds.length >= 3) {
          for (const id of updatedMemberIds) {
            const mem = state.tributes[id];
            if (mem) mem.stats.inPolycule3Plus = true;
          }
        }
        if (!rom.memberIntimateCounts) {
          rom.memberIntimateCounts = {};
          for (const em of existingMembers) {
            rom.memberIntimateCounts[em.id] = rom.intimateCount;
          }
        }
        if (rom.memberIntimateCounts[candidate.id] === undefined) {
          rom.memberIntimateCounts[candidate.id] = 0;
        }
        if (!rom.membershipEvents) rom.membershipEvents = [];
        rom.membershipEvents.push({
          phaseLabel,
          kind: 'joined',
          tributeId: candidate.id,
          tributeName: candidate.name,
          district: candidate.district,
          detail: `joined ${existingNames}'s relationship`,
        });
        if (combinedScenarios.length > 0) {
          const merged = [...(rom.specialScenarios ?? [])];
          for (const sc of combinedScenarios) {
            if (!merged.some((m) => m.kind === sc.kind && m.detail === sc.detail)) {
              merged.push(sc);
            }
          }
          rom.specialScenarios = merged;
        }

        const updatedGroup = [...existingMembers, candidate];
        const hadSameNightSex = intimacyChance > 0 && rollChance(intimacyChance);
        if (hadSameNightSex) {
          incrementRomanceIntimacy(rom, updatedGroup);
          for (let i = 0; i < updatedGroup.length; i++) {
            for (let j = i + 1; j < updatedGroup.length; j++) {
              recordNightSex(hadSexTonightWith, updatedGroup[i], updatedGroup[j]);
            }
          }
        }
        const liveNow = getTeamMembers(state, team.id);
        const updatedIdSet = new Set(updatedGroup.map((t) => t.id));
        const entireTeamInRomanceNow = liveNow.every((tm) => updatedIdSet.has(tm.id));

        const sexNote = hadSameNightSex
          ? entireTeamInRomanceNow
            ? ` Drawn together immediately, ${formatTributeNames(updatedGroup)} spend a passionate night together right away.`
            : ` Drawn together immediately, ${formatTributeNames(updatedGroup)} slip away from the rest of camp to spend a passionate night together right away.`
          : '';
        const historyNote =
          combinedNotes.length > 0 ? ` ${combinedNotes.join(' ')}` : '';
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${candidate.name} charms both ${existingNames} under the night sky and joins their relationship, turning it into a ${updatedGroup.length}-person romance!${sexNote}${historyNote}`,
          involvedIds: updatedGroup.map((t) => t.id),
        });

        for (const existingMember of existingMembers) {
          awardLoverKillerRomanceSpotlightIfApplicable(
            state,
            candidate,
            existingMember,
            logs,
            rom
          );
        }
        if (hadSameNightSex) {
          handleGroupHerpesTransmission(state, updatedGroup, logs);
        }
      }
    }
  }

  if (!state.teams[team.id]) return;

  const affairsMode = getResolvedAffairsAndPolyculesMode(state);
  const allowAffairs = affairsMode !== 'off';
  const currentMembers = getTeamMembers(state, team.id);
  if (currentMembers.length < 2) return;

  // 3. Seduction rolls for every member
  const rejectedAdvancePairs = new Set<string>();

  for (const seducer of currentMembers) {
    if (!state.teams[team.id]) break;
    if (
      !seducer.alive ||
      isCriticallyIncapacitated(state, seducer) ||
      seducer.teamId !== team.id ||
      seducer.cha < 0
    ) {
      continue;
    }
    if (isWaitingToGoPublic(seducer.id)) continue;
    const seducerHasLivingLover = hasLivingPartner(state, seducer);
    if (!allowAffairs && seducerHasLivingLover) continue;

    const liveMembers = getTeamMembers(state, team.id);
    const candidates = liveMembers.filter((c) => {
      if (c.id === seducer.id || isInRomanceWith(seducer, c)) return false;
      if (isCriticallyIncapacitated(state, c)) return false;
      if (isWaitingToGoPublic(c.id)) return false;
      if (justBrokeUpPairs?.has(pairKey(seducer.id, c.id))) return false;
      if (resolvedAffairPairsTonight.has(pairKey(seducer.id, c.id))) return false;
      if (rejectedAdvancePairs.has(pairKey(seducer.id, c.id))) return false;
      const cHasLivingLover = hasLivingPartner(state, c);
      if (!allowAffairs && cHasLivingLover) return false;
      // Don't re-initiate an already active secret affair with the same partner
      const alreadySecret = state.secretAffairs.some((sa) => {
        const mIds = getSecretAffairMemberIds(sa);
        return mIds.includes(seducer.id) && mIds.includes(c.id);
      });
      return !alreadySecret;
    });
    if (candidates.length === 0) continue;

    const target = pickRandom(candidates);
    const seduceChance = getSeductionProbabilityForPair(state, seducer, target);
    if (seduceChance <= 0 || !rollChance(seduceChance)) continue;

    const targetEff = getEffectiveMorality(target);
    const seducerWasInRomance = hasLivingPartner(state, seducer);
    const targetWasInRomance = hasLivingPartner(state, target);

    // Good tributes have half the odds of neutral tributes to participate in an affair:
    // - If seducer is in a romance and target is good: accept at 0.25 (if target is also taken) or 0.5 (if single).
    // - If they refuse, they have a 50% chance to tell the seducer's partner(s) and must pass persuasion.
    if (seducerWasInRomance && targetEff === 'good') {
      const goodTargetAcceptChance = targetWasInRomance ? 0.25 : 0.5;
      if (!rollChance(goodTargetAcceptChance)) {
        rejectedAdvancePairs.add(pairKey(seducer.id, target.id));
        const oldPartnersInTeam = getLivingPartners(state, seducer).filter(
          (p) => p.teamId === team.id
        );
        const oldPartner = oldPartnersInTeam[0];
        const sp = getPronouns(seducer);
        if (oldPartner && rollChance(0.5)) {
          const toldNames = formatTributeNames(oldPartnersInTeam);
          // Seducer hates target for tattling whether target convinces oldPartner or not
          addHate(
            seducer,
            target,
            'tattled_on_affair',
            `tattling to ${toldNames} about ${sp.poss} attempt to start an affair`
          );

          const op = getPronouns(oldPartner);
          if (
            !distrustsForUnbelievedAffair(oldPartner, target.id) &&
            rollChance(
              getPersuasionProbability(
                target.cha,
                state.config.persuasionRateMultiplier
              )
            )
          ) {
            recordSuccessfulPersuasion(
              target,
              `Convinced ${toldNames} of ${seducer.name}'s affair attempt`
            );
            const attemptRes = removeTributeFromActiveRomance(
              state,
              seducer,
              phaseLabel,
              'kicked_out',
              `${seducer.name} tried to cheat on ${toldNames} with ${target.name}, who told ${toldNames}`,
              'attempted_cheating'
            );
            for (const p of oldPartnersInTeam) {
              justBrokeUpPairs?.add(pairKey(seducer.id, p.id));
              addHate(
                p,
                seducer,
                'attempted_cheating',
                `trying to cheat on ${getPronouns(p).obj} with ${target.name}`
              );
            }
            scheduleGoPublicForFreedAffairs(
              state,
              attemptRes.romanceContinued
                ? [seducer.id]
                : [seducer.id, ...oldPartnersInTeam.map((p) => p.id)],
              `after attempted infidelity ended ${seducer.name} and ${toldNames}'s romance`
            );
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: attemptRes.romanceContinued
                ? `${seducer.name} tries to seduce ${target.name} behind ${toldNames}'s back, but ${target.name} refuses to take part in an affair and tells ${toldNames}. ${target.name} convinces them it happened, getting ${seducer.name} kicked out of the relationship while ${toldNames} stay together—and ${seducer.name} now hates ${target.name} for tattling!`
                : `${seducer.name} tries to seduce ${target.name} behind ${oldPartner.name}'s back, but ${target.name} refuses to take part in an affair and tells ${oldPartner.name}. ${target.name} convinces ${oldPartner.name} it happened, ending ${seducer.name} and ${oldPartner.name}'s relationship—while ${seducer.name} now hates ${target.name} for tattling!`,
              involvedIds: [seducer.id, target.id, ...oldPartnersInTeam.map((p) => p.id)],
              breakupLeftIds: attemptRes.romanceContinued
                ? [seducer.id]
                : [seducer.id, ...oldPartnersInTeam.map((p) => p.id)],
              breakupStayedIds: attemptRes.romanceContinued
                ? oldPartnersInTeam.map((p) => p.id)
                : [],
            });
            for (const p of oldPartnersInTeam) {
              exonerateAffairWhistleblowers(state, p, seducer, target, logs);
            }
            triggerAffairCombatIfRolled(
              state,
              team,
              [seducer],
              oldPartnersInTeam,
              logs,
              phaseLabel,
              onAffairCombat,
              { conflictLabel: 'over the attempted affair' }
            );
          } else {
            // Not convinced! Relationship stays intact; oldPartner(s) now hate target
            for (const p of oldPartnersInTeam) {
              addHate(
                p,
                target,
                'unbelieved_accusation',
                `accusing ${seducer.name} of trying to cheat on ${getPronouns(p).obj}`,
                { accusedCheaterId: seducer.id, accusedAffairPartnerId: target.id }
              );
            }
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${seducer.name} tries to seduce ${target.name} behind ${toldNames}'s back. ${target.name} refuses and tells ${toldNames}, but fails to convince ${oldPartnersInTeam.length > 1 ? 'them' : op.obj}—leaving ${toldNames} hating ${target.name} for the accusation while ${seducer.name} hates ${target.name} for tattling.`,
              involvedIds: [seducer.id, target.id, ...oldPartnersInTeam.map((p) => p.id)],
            });
          }
        } else {
          const allOldPartners = getLivingPartners(state, seducer);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${seducer.name} tries to seduce ${target.name}${allOldPartners.length > 0 ? ` behind ${formatTributeNames(allOldPartners)}'s back` : ''}, but ${target.name} refuses to take part in an affair.`,
            involvedIds: [seducer.id, target.id],
          });
        }
        continue;
      }
    } else if (targetWasInRomance) {
      if (targetEff === 'good' && !rollChance(0.25)) continue;
      if (targetEff === 'neutral' && !rollChance(0.5)) continue;
    }

    const isAffair = seducerWasInRomance || targetWasInRomance;

    if (isAffair) {
      resolveSecretAffairStealthCheck(
        state,
        team,
        seducer,
        target,
        undefined,
        logs,
        phaseLabel,
        onAffairCombat,
        hadSexTonightWith,
        justBrokeUpPairs,
        cheatedTonightIds
      );
    } else {
      const romanceCtx = getRomanceHistoryContext(state, seducer, target);
      const nightDeed = findNightGoodDeedBetween(state, seducer, target);
      const hadSameNightSex = intimacyChance > 0 && rollChance(intimacyChance);
      addRomanticLink(seducer, target);
      clearGoodDeedsBetween(seducer, target);
      updateTributePeaks(state, seducer);
      updateTributePeaks(state, target);

      const isWhirlwindPairNow = Boolean(
        (seducer.bloodOathPartnerId === target.id && seducer.bloodOathKind === 'whirlwind_romance') ||
          (target.bloodOathPartnerId === seducer.id && target.bloodOathKind === 'whirlwind_romance')
      );
      const newRom = createOfficialRomanceRecord(
        seducer,
        target,
        phaseLabel,
        hadSameNightSex ? 1 : 0,
        {
          isWhirlwind: isWhirlwindPairNow || undefined,
          specialScenarios:
            romanceCtx.scenarios.length > 0 ? romanceCtx.scenarios : undefined,
        }
      );
      state.romanceHistory.push(newRom);

      if (hadSameNightSex) {
        recordNightSex(hadSexTonightWith, seducer, target);
      }

      const romanceStartLines = [
        `${seducer.name} and ${target.name} grow close under the night sky and begin a romance.`,
        `${seducer.name} and ${target.name} share a quiet conversation by the dying embers that turns into a lingering kiss and a new romance.`,
        `In the stillness of the night, ${seducer.name} and ${target.name} admit their feelings for each other and become lovers.`,
        `${seducer.name} leans in for a stolen kiss beneath the stars, sparking a passionate romance with ${target.name}.`,
        `Bonding over the constant danger of the arena, ${seducer.name} and ${target.name} fall for each other and start a romance.`,
        `${seducer.name} and ${target.name} trade soft whispers late into the night before realizing their alliance has blossomed into romance.`,
        `${seducer.name} and ${target.name} let their guard down after dark, finding unexpected comfort in each other's arms as a new couple.`,
        `Huddled together against the night chill, ${seducer.name} and ${target.name} share a tender kiss and become romantically involved.`,
        `${seducer.name} charms ${target.name} under the moonlight, and the two begin a heartfelt romance.`,
        `Watching the stars above the arena, ${seducer.name} and ${target.name} intertwine fingers and fall into a whirlwind romance.`,
      ];

      const onlyTwoOnTeam = liveMembers.length === 2;
      let romanceText: string;
      if (nightDeed) {
        const deedActor = state.tributes[nightDeed.actorId];
        const deedTarget = state.tributes[nightDeed.targetId];
        const actorName = deedActor?.name ?? seducer.name;
        const targetName = deedTarget?.name ?? target.name;
        romanceText = hadSameNightSex
          ? onlyTwoOnTeam
            ? `After ${actorName} helped ${targetName} by ${nightDeed.deedLabel} earlier tonight, the tenderness between ${seducer.name} and ${target.name} quickly blossoms into romance—and they share a passionate night together right away.`
            : `After ${actorName} helped ${targetName} by ${nightDeed.deedLabel} earlier tonight, the tenderness between ${seducer.name} and ${target.name} quickly blossoms into romance—and they slip away from the camp to spend a passionate night together right away.`
          : `After ${actorName} helped ${targetName} by ${nightDeed.deedLabel} earlier tonight, ${seducer.name} and ${target.name} grow close under the night sky and begin a romance.`;
      } else if (hadSameNightSex) {
        romanceText = onlyTwoOnTeam
          ? `${pickRandom(romanceStartLines)} Drawn together at once, they share a passionate night together right away.`
          : `${pickRandom(romanceStartLines)} Drawn together at once, they slip away from the firelight to share a passionate night together right away.`;
      } else {
        romanceText = pickRandom(romanceStartLines);
      }

      logs.push({
        id: nextId('log'),
        category: 'social',
        text: romanceText + romanceCtx.messageNote,
        involvedIds: [seducer.id, target.id],
      });
      awardLoverKillerRomanceSpotlightIfApplicable(state, seducer, target, logs, newRom);
      if (hadSameNightSex) {
        handleHerpesTransmission(state, seducer, target, logs);
      }
    }
  }
}

export function processNightComfortingForTeam(
  state: EngineState,
  members: TributeState[],
  logs: LogEntry[]
): void {
  const living = members.filter((m) => m.alive);
  if (living.length < 2) return;

  for (const t of living) {
    const insanityCount = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;
    if (insanityCount <= 0) continue;

    const teammates = living.filter(
      (m) => m.id !== t.id && !isCriticallyIncapacitated(state, m)
    );
    if (teammates.length === 0) continue;

    const partner = teammates.find((m) => isInRomanceWith(t, m));
    const goodAllies = teammates.filter((m) => getEffectiveMorality(m) === 'good');
    const neutralAllies = teammates.filter((m) => getEffectiveMorality(m) === 'neutral');

    let comforter: TributeState | null = null;
    if (partner) {
      // 100% comforted if in a romantic relationship with living partner on same team
      comforter = partner;
    } else if (goodAllies.length > 0) {
      if (rollChance(0.5)) comforter = pickRandom(goodAllies);
    } else if (neutralAllies.length > 0) {
      if (rollChance(0.25)) comforter = pickRandom(neutralAllies);
    }

    if (!comforter) continue;
    recordGoodDeed(comforter, t, state, 'comforting them through the night');

    const tp = getPronouns(t);
    if (rollChance(0.5)) {
      t.insanityPoints = Math.max(0, t.insanityPoints - 1);
      const healingEnabled = state.config.healingCriticalInjuriesEnabled;
      const targetInsanityCount = Math.floor(t.insanityPoints / t.insanityThreshold);
      if (healingEnabled && targetInsanityCount < insanityCount) {
        const idx = t.criticalInjuries.findIndex((c) => c.kind === 'insanity');
        if (idx >= 0) {
          t.criticalInjuries.splice(idx, 1);
          recalculateStats(state, t);
        }
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: pickRandom([
            `${comforter.name} stays up comforting ${t.name} through the night, calming ${tp.obj} enough to recover from a level of insanity.`,
            `With steady reassurance from ${comforter.name}, ${t.name} regains ${tp.poss} composure and shakes off a level of insanity.`,
          ]),
          involvedIds: [comforter.id, t.id],
        });
      } else {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: pickRandom([
            `${comforter.name} sits beside ${t.name} and gently comforts ${tp.obj}, easing ${tp.poss} fractured mind.`,
            `${comforter.name} talks ${t.name} through ${tp.poss} spiraling thoughts, helping steady ${tp.poss} sanity.`,
            `Spending quiet hours together by camp, ${comforter.name} comforts ${t.name} and calms ${tp.poss} rattled nerves.`,
          ]),
          involvedIds: [comforter.id, t.id],
        });
      }
    } else {
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: pickRandom([
          `${comforter.name} tries to comfort ${t.name} in the dark, though ${t.name}'s troubled mind remains restless.`,
          `${comforter.name} offers quiet words of support to ${t.name}, but ${tp.subj} still ${v(t, 'struggles', 'struggle')} to shake the arena's toll.`,
        ]),
        involvedIds: [comforter.id, t.id],
      });
    }
  }
}

export interface PhaseInsanityEventsResult {
  mutteringIds: Set<string>;
  tempWanderedOffIds: Set<string>;
}

export function processPhaseInsanityEvents(
  state: EngineState,
  tributesInArea: TributeState[],
  phaseLabel: string,
  isNight: boolean,
  logs: LogEntry[]
): PhaseInsanityEventsResult {
  const mutteringIds = new Set<string>();
  const tempWanderedOffIds = new Set<string>();
  const weatherInsanityMult =
    state.isFoggy || state.isThunderstormPhase ? 2 : 1;

  const isArctic = state.config.arenaThemeId === 'arctic_station';
  const arcticSys = state.arcticStationSystems;
  const arcticExposureHappened = Boolean(
    state.arcticStats &&
      (state.arcticStats.exposedThingsSlain > 0 || state.arcticStats.exposedThingsEscaped > 0)
  );

  for (const t of tributesInArea) {
    if (!t.alive || isCriticallyIncapacitated(state, t)) continue;
    const insanityLevel = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;
    const arcticHumanParanoia =
      isArctic && !isUnexposedThing(t) && (t.arcticQuarantinedPhases ?? 0) <= 0 && Boolean(t.teamId);
    if (insanityLevel <= 0 && !arcticHumanParanoia) continue;

    const eventChance = Math.min(
      1,
      (insanityLevel >= 2 ? 0.2 : insanityLevel === 1 ? 0.1 : 0) * weatherInsanityMult
    );
    let wanderChance = Math.min(
      1,
      (insanityLevel >= 2 ? 0.1 : insanityLevel === 1 ? 0.05 : 0) * weatherInsanityMult
    );
    if (arcticHumanParanoia) {
      let arcticLeaveBase = 0.075 + (insanityLevel >= 1 ? 0.06 : 0);
      if (arcticSys && !arcticSys.commsIntact) arcticLeaveBase += 0.05;
      if (arcticSys && arcticSys.generatorFuel < 60) arcticLeaveBase += 0.04;
      if (arcticExposureHappened) arcticLeaveBase += 0.05;
      if (isNight) arcticLeaveBase += 0.03;
      wanderChance = Math.min(0.45, Math.max(wanderChance, arcticLeaveBase));
    }
    const tp = getPronouns(t);

    // 1. Wandering off / abandoning team in paranoia (only when on a team; Black Lantern Minions never leave their master's team)
    if (t.teamId && state.teams[t.teamId] && !t.isBlackLanternMinion && rollChance(wanderChance)) {
      const teamId = t.teamId;
      const team = state.teams[teamId];
      const permanentLeaveProb = arcticHumanParanoia ? 0.62 : 0.25;
      if (rollChance(permanentLeaveProb)) {
        team.memberIds = team.memberIds.filter((id) => id !== t.id);
        t.teamId = null;
        if (isArctic) {
          t.arcticSoloActions = (t.arcticSoloActions ?? 0) + 1;
          addStationSuspicion(state, t, 3, { teamIdOnly: teamId });
          addStationSuspicion(state, t, 2, { sameSectorOnly: true });
        }
        recordTeamMembershipEvent(
          state,
          teamId,
          'left',
          [t],
          phaseLabel,
          arcticHumanParanoia
            ? 'abandoned the team in Outpost 31 paranoia'
            : 'wandered off permanently in paranoia'
        );
        dissolveTeamIfSingle(
          state,
          teamId,
          phaseLabel,
          'only one surviving member remained after a teammate wandered off'
        );
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: pickRandom(
            arcticHumanParanoia
              ? [
                  `Consumed by Outpost 31 paranoia, ${t.name} refuses to trust anyone left on the team and bolts out into the snow alone—instantly making former allies suspicious of ${tp.poss} solo departure!`,
                  `Convinced one of ${tp.poss} teammates is a Thing, ${t.name} grabs ${tp.poss} gear and permanently abandons the alliance to go solo—raising dark suspicion among everyone left behind!`,
                ]
              : [
                  `Overwhelmed by paranoia, ${t.name} convinces ${tp.refl} that ${tp.poss} allies are plotting against ${tp.obj} and leaves the team for good.`,
                  `In a spiral of paranoid delusion, ${t.name} slips away from camp and abandons ${tp.poss} alliance permanently.`,
                ]
          ),
          involvedIds: [t.id],
        });
      } else {
        tempWanderedOffIds.add(t.id);
        t.wanderedOffThisPhase = true;
        t.separatedFromTeam = true;
        t.currentSubgroupId = `wandered_${t.id}`;
        if (isArctic) {
          t.arcticSoloActions = (t.arcticSoloActions ?? 0) + 1;
          addStationSuspicion(state, t, 2, { teamIdOnly: teamId });
        }
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: pickRandom(
            isArctic
              ? [
                  `Gripped by Outpost 31 paranoia, ${t.name} slips off alone from ${tp.poss} team for the ${isNight ? 'night' : 'day'}—immediately drawing heavy suspicion from ${tp.poss} uneasy teammates!`,
                  `${t.name} drifts away from the group to check the dark corridors alone for the ${isNight ? 'night' : 'day'}, leaving ${tp.poss} allies deeply suspicious of where ${tp.subj} went.`,
                ]
              : [
                  `Gripped by paranoia, ${t.name} wanders off alone from ${tp.poss} team for the ${isNight ? 'night' : 'day'}, leaving ${tp.refl} separated from camp.`,
                  `${t.name} grows suspicious of shadows and drifts away from camp on ${tp.poss} own for the ${isNight ? 'night' : 'day'}.`,
                ]
          ),
          involvedIds: [t.id],
        });
      }
    }

    // 2. Muttering loudly (makes them 2x as likely to be encountered this phase)
    if (eventChance > 0 && !tempWanderedOffIds.has(t.id) && rollChance(eventChance)) {
      mutteringIds.add(t.id);
      t.mutteredThisPhase = true;
      logs.push({
        id: nextId('log'),
        category: 'medical',
        text: pickRandom([
          `${t.name} mutters and rambles loudly to ${tp.refl}.`,
          `${t.name} talks to ${tp.refl} in frantic whispers and loud muttering.`,
          `${t.name} argues out loud with voices only ${tp.subj} can hear.`,
        ]),
        involvedIds: [t.id],
      });
    }
  }

  return { mutteringIds, tempWanderedOffIds };
}

export interface MutinySplitEncounter {
  teamAId: string;
  teamBId: string;
}

const betrayalBaseBadDeedIndex = new WeakMap<BetrayalRecord, number>();
const betrayalKillDeedsFinalized = new WeakSet<BetrayalRecord>();

function formatBetrayalBaseBadDeed(
  kind: BetrayalRecord['kind'],
  targets: TributeState[],
  arenaThemeId?: ArenaThemeId
): string {
  const names = targets.length > 0 ? formatTributeNames(targets) : 'allies';
  const themeHazards = getArenaTheme(arenaThemeId).hazards;
  switch (kind) {
    case 'nightlock_poison':
      return `Poisoned ${names} with ${themeHazards.poisonBerriesName}`;
    case 'nightlock_caught':
      return `Attempted to poison ${names} with ${themeHazards.poisonBerriesName}`;
    case 'sleep_murder':
      return `Attempted to murder ally ${names} in their sleep`;
    case 'kill_and_run':
      return `Attempted to murder ally ${names} and flee`;
    case 'kill_all':
      return `Attempted to massacre allies (${names}) in their sleep`;
    case 'convince_kill':
      return `Tried to frame ally ${names} for execution`;
    case 'convince_kick':
      return `Turned the team against ally ${names}`;
    case 'mutiny':
      return `Led a mutiny against ${names}`;
    case 'camp_supply_theft':
      return `Stole camp supplies from ${names}`;
    case 'combat_defection':
      return `Defected mid-battle against allies (${names})`;
    case 'lover_finale_betrayal':
      return `Betrayed romantic partner ${names} in the finale`;
    case 'fake_nightlock_suicide':
      return `Tricked ${names} in a fake ${themeHazards.poisonShortName} suicide pact`;
    default:
      return `Betrayed ${names}`;
  }
}

function formatBetrayalAllyKillDetail(
  kind: BetrayalRecord['kind'],
  victimName: string,
  arenaThemeId?: ArenaThemeId
): string {
  const themeHazards = getArenaTheme(arenaThemeId).hazards;
  switch (kind) {
    case 'nightlock_poison':
      return `Poisoned ally ${victimName} with ${themeHazards.poisonBerriesName}`;
    case 'sleep_murder':
    case 'kill_and_run':
    case 'kill_all':
      return `Betrayed and murdered ally ${victimName}`;
    case 'convince_kill':
      return `Framed ally ${victimName} to be executed by the team`;
    case 'mutiny':
      return `Killed ally ${victimName} in a mutiny`;
    case 'combat_defection':
      return `Betrayed and killed former ally ${victimName} after defecting`;
    case 'lover_finale_betrayal':
      return `Betrayed and killed romantic partner ${victimName} in the finale`;
    case 'fake_nightlock_suicide':
      return `Tricked ${victimName} into a fatal fake ${themeHazards.poisonShortName} suicide pact`;
    default:
      return `Killed ally ${victimName} in a betrayal`;
  }
}

export function finalizeBetrayalAllyKillBadDeeds(
  state: EngineState,
  betrayalRec: BetrayalRecord,
  deathRecords: { tributeId: string; name: string; killerId?: string | null }[]
): void {
  if (betrayalKillDeedsFinalized.has(betrayalRec)) return;
  betrayalKillDeedsFinalized.add(betrayalRec);

  if (deathRecords.length === 0) return;

  const targetIdSet = new Set(betrayalRec.targetIds);
  const killedTargetInBetrayal = deathRecords.some(
    (d) => Boolean(d.tributeId) && d.tributeId !== betrayalRec.betrayerId && targetIdSet.has(d.tributeId)
  );
  if (betrayalRec.kind === 'mutiny' && killedTargetInBetrayal) {
    state.achievementFlags.etTuBrute = true;
  }
  if (state.isBloodMoon && betrayalRec.kind !== 'run_away' && killedTargetInBetrayal) {
    state.achievementFlags.bloodMoonBetrayal = true;
  }

  const isAntiHoardingMutiny =
    betrayalRec.kind === 'mutiny' && /hoarding|hoarded/i.test(betrayalRec.summary);
  if (betrayalRec.kind === 'run_away' || isAntiHoardingMutiny) return;

  const betrayer = state.tributes[betrayalRec.betrayerId];
  if (!betrayer) return;
  const seenVictimIds = new Set<string>();
  const betrayerAllyKills: { tributeId: string; name: string }[] = [];
  const accompliceAllyKills: { accompliceId: string; name: string }[] = [];

  for (const d of deathRecords) {
    if (!d.tributeId || d.tributeId === betrayalRec.betrayerId) continue;
    if (!targetIdSet.has(d.tributeId)) continue;
    if (seenVictimIds.has(d.tributeId)) continue;
    seenVictimIds.add(d.tributeId);

    if (
      betrayalRec.kind === 'convince_kill' ||
      !d.killerId ||
      d.killerId === betrayalRec.betrayerId ||
      (betrayalRec.kind === 'mutiny' && !targetIdSet.has(d.killerId))
    ) {
      betrayerAllyKills.push({ tributeId: d.tributeId, name: d.name });
    } else if (!targetIdSet.has(d.killerId)) {
      accompliceAllyKills.push({ accompliceId: d.killerId, name: d.name });
    }
  }

  if (betrayerAllyKills.length > 0) {
    const baseIdx = betrayalBaseBadDeedIndex.get(betrayalRec);
    const firstDetail = formatBetrayalAllyKillDetail(
      betrayalRec.kind,
      betrayerAllyKills[0].name,
      state.config.arenaThemeId
    );
    if (
      baseIdx !== undefined &&
      baseIdx >= 0 &&
      betrayer.stats.badDeedDetails &&
      baseIdx < betrayer.stats.badDeedDetails.length
    ) {
      // Replace the single placeholder betrayal bad deed with the first killed ally's entry
      betrayer.stats.badDeedDetails[baseIdx] = firstDetail;
      for (let i = 1; i < betrayerAllyKills.length; i++) {
        recordBadDeedCommitted(
          betrayer,
          formatBetrayalAllyKillDetail(betrayalRec.kind, betrayerAllyKills[i].name, state.config.arenaThemeId)
        );
      }
    } else {
      for (const k of betrayerAllyKills) {
        recordBadDeedCommitted(
          betrayer,
          formatBetrayalAllyKillDetail(betrayalRec.kind, k.name, state.config.arenaThemeId)
        );
      }
    }
  }

  for (const acc of accompliceAllyKills) {
    const accomplice = state.tributes[acc.accompliceId];
    if (accomplice) {
      recordBadDeedCommitted(
        accomplice,
        formatBetrayalAllyKillDetail(betrayalRec.kind, acc.name, state.config.arenaThemeId)
      );
    }
  }
}

export function recordBetrayal(
  state: EngineState,
  params: {
    phaseLabel: string;
    betrayer: TributeState;
    kind: BetrayalRecord['kind'];
    summary: string;
    targets: TributeState[];
    currentLoverId?: string | null;
  }
): void {
  const { phaseLabel, betrayer, kind, summary, targets } = params;
  const activeLoverId =
    params.currentLoverId !== undefined ? params.currentLoverId : betrayer.loverId;
  const cheatingTargets: BetrayalCheatingTargetInfo[] = [];
  const breakupTargets: { targetId: string; targetName: string }[] = [];
  const hatedTargets: { targetId: string; targetName: string; reason: string }[] = [];
  const romanticPartnerTargetNames: string[] = [];
  const seenTargetIds = new Set<string>();

  for (const t of targets) {
    if (seenTargetIds.has(t.id)) continue;
    seenTargetIds.add(t.id);
    if (activeLoverId && t.id === activeLoverId) {
      romanticPartnerTargetNames.push(t.name);
    }
    if (betrayer.dumpedByIds.includes(t.id)) {
      breakupTargets.push({ targetId: t.id, targetName: t.name });
    }
    const hateEntries = getHateEntriesFor(betrayer, t.id);
    if (hateEntries.length > 0) {
      hatedTargets.push({
        targetId: t.id,
        targetName: t.name,
        reason: formatHateReasonsList(hateEntries),
      });
    }
    if (
      t.id === betrayer.cheatedOnById ||
      betrayer.cheatedOnByHistoryIds.includes(t.id)
    ) {
      cheatingTargets.push({
        targetId: t.id,
        targetName: t.name,
        relation: 'cheated_on_betrayer',
      });
    } else if (
      t.id === betrayer.cheatedWithId ||
      betrayer.cheatedWithHistory.some((h) => h.affairPartnerId === t.id)
    ) {
      const hist = betrayer.cheatedWithHistory.find(
        (h) => h.affairPartnerId === t.id
      );
      const exId =
        t.id === betrayer.cheatedWithId
          ? betrayer.cheatedOnById
          : hist?.exPartnerId ?? null;
      const cheaterName = exId ? state.tributes[exId]?.name : undefined;
      cheatingTargets.push({
        targetId: t.id,
        targetName: t.name,
        relation: 'cheated_with_lover',
        cheaterName,
      });
    } else if (betrayer.cheatedByAffairIds.includes(t.id)) {
      cheatingTargets.push({
        targetId: t.id,
        targetName: t.name,
        relation: 'involved_in_affair',
      });
    }
  }

  const isAntiHoardingMutiny =
    kind === 'mutiny' && /hoarding|hoarded/i.test(summary);
  let baseDeedIdx = -1;
  if (kind !== 'run_away' && !isAntiHoardingMutiny) {
    baseDeedIdx = recordBadDeed(
      betrayer,
      targets,
      formatBetrayalBaseBadDeed(kind, targets, state.config.arenaThemeId)
    );
  }

  const record: BetrayalRecord = {
    id: nextId('betrayal'),
    phaseLabel,
    betrayerId: betrayer.id,
    betrayerName: betrayer.name,
    betrayerDistrict: betrayer.district,
    kind,
    summary,
    targetIds: targets.map((t) => t.id),
    targetNames: targets.map((t) => t.name),
    cheatingTargets,
    breakupTargets: breakupTargets.length > 0 ? breakupTargets : undefined,
    hatedTargets: hatedTargets.length > 0 ? hatedTargets : undefined,
    romanticPartnerTargetNames:
      romanticPartnerTargetNames.length > 0 ? romanticPartnerTargetNames : undefined,
    duringBloodMoon: Boolean(state.isBloodMoon),
  };
  if (baseDeedIdx >= 0) {
    betrayalBaseBadDeedIndex.set(record, baseDeedIdx);
  }
  state.betrayalHistory.push(record);
}

export function buildBetrayalTeamAftermath(
  state: EngineState,
  originalMemberIds: string[]
): string {
  const uniqueIds = Array.from(new Set(originalMemberIds));
  const livingOriginals = uniqueIds
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));

  if (livingOriginals.length === 0) {
    return 'Team dissolved (no survivors remained).';
  }

  const activeTeamIds = new Set<string>();
  const soloSurvivors: TributeState[] = [];

  for (const t of livingOriginals) {
    if (t.teamId && state.teams[t.teamId]) {
      const membersNow = getTeamMembers(state, t.teamId);
      if (membersNow.length >= 2) {
        activeTeamIds.add(t.teamId);
        continue;
      }
    }
    soloSurvivors.push(t);
  }

  const formatTeamSummary = (teamId: string): string => {
    const teamObj = state.teams[teamId];
    const teamRec = state.teamHistory.find((tr) => tr.id === teamId);
    const label = teamRec ? `Team #${teamRec.teamNumber}` : 'Team';
    const membersNow = getTeamMembers(state, teamId);
    const ordered = [...membersNow].sort((a, b) =>
      a.id === teamObj?.leaderId ? -1 : b.id === teamObj?.leaderId ? 1 : 0
    );
    const memberList = ordered
      .map((m) => (m.id === teamObj?.leaderId ? `${m.name} [leader]` : m.name))
      .join(', ');
    return `${label} (${memberList})`;
  };

  const teamDescs = Array.from(activeTeamIds).map(formatTeamSummary);
  const soloNames = soloSurvivors.map((s) => s.name).join(', ');

  if (teamDescs.length >= 2) {
    const prefix =
      teamDescs.length === 2
        ? `Two teams formed: ${teamDescs[0]} and ${teamDescs[1]}`
        : `${teamDescs.length} teams formed: ${teamDescs.join('; ')}`;
    return soloSurvivors.length > 0 ? `${prefix}; solo: ${soloNames}.` : `${prefix}.`;
  }

  if (teamDescs.length === 1) {
    return soloSurvivors.length > 0
      ? `Remaining team: ${teamDescs[0]}; now solo: ${soloNames}.`
      : `Remaining team: ${teamDescs[0]}.`;
  }

  if (soloSurvivors.length === 1) {
    return `Team dissolved; only ${soloSurvivors[0].name} survived (now solo).`;
  }
  return `Team dissolved; surviving members went solo: ${soloNames}.`;
}

export function markBetrayalBlacklist(
  aIds: string[],
  bIds: string[],
  state: EngineState,
  options?: {
    mutualHate?: boolean;
    reasonBToA?: string | ((hater: TributeState) => string);
    reasonAToB?: string | ((hater: TributeState) => string);
    skipHate?: boolean;
  }
): void {
  const resolveReason = (
    spec: string | ((hater: TributeState) => string) | undefined,
    fallback: string,
    hater: TributeState
  ): string => {
    if (typeof spec === 'function') return spec(hater);
    return spec ?? fallback;
  };
  for (const aId of aIds) {
    const a = state.tributes[aId];
    if (!a) continue;
    for (const bId of bIds) {
      if (aId === bId) continue;
      if (!a.formerBetrayedIds.includes(bId)) {
        a.formerBetrayedIds.push(bId);
      }
      if (!options?.skipHate && options?.mutualHate) {
        const b = state.tributes[bId];
        if (b) {
          addHate(a, b, 'betrayed_team', resolveReason(options?.reasonAToB, 'turning on them', a));
        }
      }
    }
  }
  for (const bId of bIds) {
    const b = state.tributes[bId];
    if (!b) continue;
    for (const aId of aIds) {
      if (aId === bId) continue;
      if (!b.formerBetrayedIds.includes(aId)) {
        b.formerBetrayedIds.push(aId);
      }
      if (!options?.skipHate) {
        const a = state.tributes[aId];
        if (a) {
          addHate(
            b,
            a,
            'betrayed_team',
            resolveReason(options?.reasonBToA, 'betraying their team', b)
          );
        }
      }
    }
  }
}

export function isInvolvedInAffairAgainst(
  actor: TributeState,
  otherId: string
): boolean {
  return (
    otherId === actor.cheatedOnById ||
    otherId === actor.cheatedWithId ||
    actor.cheatedByAffairIds.includes(otherId) ||
    actor.cheatedOnByHistoryIds.includes(otherId) ||
    actor.cheatedWithHistory.some((h) => h.affairPartnerId === otherId)
  );
}

function formatBetrayalTargetRef(
  actor: TributeState,
  target: TributeState,
  currentLoverId: string | null | undefined,
  fallbackPrefix?: string
): string {
  if (
    isInRomanceWith(actor, target) ||
    (currentLoverId && target.id === currentLoverId)
  ) {
    return `${getPronouns(actor).poss} romantic partner ${target.name}`;
  }
  return fallbackPrefix ? `${fallbackPrefix} ${target.name}` : target.name;
}

export function buildBetrayalContextNote(
  state: EngineState,
  actor: TributeState,
  targets: TributeState[],
  options?: {
    currentLoverId?: string | null;
    mentionPartnerInline?: boolean;
  }
): string {
  const activeLoverId =
    options?.currentLoverId !== undefined ? options.currentLoverId : actor.loverId;
  const mentionPartnerInline = options?.mentionPartnerInline ?? false;
  const seen = new Set<string>();
  const uniqueTargets: TributeState[] = [];
  for (const t of targets) {
    if (!seen.has(t.id)) {
      seen.add(t.id);
      uniqueTargets.push(t);
    }
  }

  const romanticTarget = activeLoverId
    ? uniqueTargets.find((t) => t.id === activeLoverId)
    : undefined;
  const cheatingTargets = uniqueTargets.filter((t) =>
    isInvolvedInAffairAgainst(actor, t.id)
  );
  const breakupTargets = uniqueTargets.filter((t) =>
    actor.dumpedByIds.includes(t.id)
  );
  const breakupOnlyTargets = breakupTargets.filter(
    (t) => !cheatingTargets.some((ct) => ct.id === t.id)
  );
  const ap = getPronouns(actor);

  const describeCheatingReason = (cTargets: TributeState[]): string => {
    if (cTargets.length === 1) {
      const ct = cTargets[0];
      const alsoBrokeUp = breakupTargets.some((b) => b.id === ct.id);
      if (
        ct.id === actor.cheatedOnById ||
        actor.cheatedOnByHistoryIds.includes(ct.id)
      ) {
        return alsoBrokeUp
          ? `in retaliation for cheating on and breaking up with ${ap.obj}`
          : `in retaliation for cheating on ${ap.obj}`;
      }
      const hist = actor.cheatedWithHistory.find(
        (h) => h.affairPartnerId === ct.id
      );
      const exId =
        ct.id === actor.cheatedWithId
          ? actor.cheatedOnById
          : hist?.exPartnerId ?? null;
      const exName = exId ? state.tributes[exId]?.name : undefined;
      const affairPart = exName
        ? `${getPronouns(ct).poss} affair with ${exName}`
        : `${getPronouns(ct).poss} part in cheating on ${ap.obj}`;
      return alsoBrokeUp
        ? `in retaliation for ${affairPart} and breaking up with ${ap.obj}`
        : `in retaliation for ${affairPart}`;
    }
    const isDirectAffairPair =
      cTargets.length === 2 &&
      cTargets.some(
        (t) =>
          t.id === actor.cheatedOnById || actor.cheatedOnByHistoryIds.includes(t.id)
      ) &&
      cTargets.some(
        (t) =>
          t.id === actor.cheatedWithId ||
          actor.cheatedWithHistory.some((h) => h.affairPartnerId === t.id)
      );
    const anyAlsoBrokeUp = cTargets.some((ct) =>
      breakupTargets.some((b) => b.id === ct.id)
    );
    const base = isDirectAffairPair
      ? `in retaliation for their affair against ${ap.obj}`
      : `in retaliation for their part in cheating on ${ap.obj}`;
    return anyAlsoBrokeUp ? `${base} and breaking up with ${ap.obj}` : base;
  };

  const hatedTargets = uniqueTargets.filter((t) => doesHate(actor, t.id));
  const hateClauseParts = hatedTargets.map((ht) => {
    const reasons = formatHateReasonsList(getHateEntriesFor(actor, ht.id));
    return `${ht.name} out of hatred for ${reasons}`;
  });

  const motiveSegments: string[] = [];
  if (cheatingTargets.length > 0 && breakupOnlyTargets.length > 0) {
    motiveSegments.push(
      `targeted ${formatTributeNames(cheatingTargets)} ${describeCheatingReason(cheatingTargets)}, as well as ${formatTributeNames(breakupOnlyTargets)} for breaking up with ${ap.obj}`
    );
  } else if (cheatingTargets.length > 0) {
    motiveSegments.push(
      `targeted ${formatTributeNames(cheatingTargets)} ${describeCheatingReason(cheatingTargets)}`
    );
  } else if (breakupTargets.length > 0) {
    motiveSegments.push(
      `targeted ${formatTributeNames(breakupTargets)} in retaliation for breaking up with ${ap.obj}`
    );
  }
  if (hateClauseParts.length > 0) {
    motiveSegments.push(`targeted ${hateClauseParts.join(', and ')}`);
  }

  const motiveClause = motiveSegments.join(', and ');

  const needsPartnerNote = Boolean(romanticTarget && !mentionPartnerInline);
  if (needsPartnerNote && romanticTarget) {
    if (!motiveClause) {
      return ` ${actor.name} even turned on ${ap.poss} romantic partner ${romanticTarget.name} in the betrayal.`;
    }
    if (
      cheatingTargets.length === 1 &&
      breakupOnlyTargets.length === 0 &&
      hatedTargets.length === 0 &&
      cheatingTargets[0].id === romanticTarget.id
    ) {
      return ` ${actor.name} even turned on ${ap.poss} romantic partner ${romanticTarget.name} ${describeCheatingReason(cheatingTargets)}.`;
    }
    if (
      cheatingTargets.length === 0 &&
      breakupTargets.length === 1 &&
      hatedTargets.length === 0 &&
      breakupTargets[0].id === romanticTarget.id
    ) {
      return ` ${actor.name} even turned on ${ap.poss} romantic partner ${romanticTarget.name} in retaliation for breaking up with ${ap.obj}.`;
    }
    if (
      cheatingTargets.length === 0 &&
      breakupTargets.length === 0 &&
      hatedTargets.length === 1 &&
      hatedTargets[0].id === romanticTarget.id
    ) {
      const reasons = formatHateReasonsList(getHateEntriesFor(actor, romanticTarget.id));
      return ` ${actor.name} even turned on ${ap.poss} romantic partner ${romanticTarget.name} out of hatred for ${reasons}.`;
    }
    return ` ${actor.name} even turned on ${ap.poss} romantic partner ${romanticTarget.name}, and ${motiveClause}.`;
  }

  if (motiveClause) {
    return ` ${actor.name} ${motiveClause}.`;
  }

  return '';
}

interface BetrayalPermissionProfile {
  eff: 'good' | 'neutral' | 'evil';
  hatesAllTeammates: boolean;
  isOnTeamWithCheater: boolean;
  goodHasEvilLeader: boolean;
  goodHatesLeader: boolean;
  goodHatesNonLeader: boolean;
  fullBetrayalAllowed: boolean;
  hatedRatio: number;
  hatredScale: number;
}

function getBetrayalProfile(
  actor: TributeState,
  teamMembers: TributeState[],
  leaderId?: string,
  state?: EngineState
): BetrayalPermissionProfile {
  const eff = getEffectiveMorality(actor);
  const hateBetrayalBonusOn = isHateBetrayalEnabled(state);
  const others = teamMembers.filter((m) => m.alive && m.id !== actor.id);
  const hatedOthers = hateBetrayalBonusOn
    ? others.filter((m) => doesHate(actor, m.id))
    : [];
  const hatesAllTeammates =
    hateBetrayalBonusOn &&
    others.length > 0 &&
    hatedOthers.length === others.length;
  const isOnTeamWithCheater = others.some((m) =>
    hasAffairGrudgeAgainst(actor, m.id)
  );
  const leader = leaderId
    ? teamMembers.find((m) => m.alive && m.id === leaderId) ?? null
    : null;
  const isLeader = leader ? leader.id === actor.id : false;
  const goodHasEvilLeader =
    eff === 'good' &&
    !isLeader &&
    leader !== null &&
    getEffectiveMorality(leader) === 'evil' &&
    !isInRomanceWith(actor, leader);
  const goodHatesLeader =
    hateBetrayalBonusOn &&
    eff === 'good' &&
    !isLeader &&
    leader !== null &&
    doesHate(actor, leader.id);
  const goodHatesNonLeader =
    hateBetrayalBonusOn &&
    eff === 'good' &&
    hatedOthers.some((m) => m.id !== leaderId);
  const fullBetrayalAllowed =
    eff !== 'good' || hatesAllTeammates || isOnTeamWithCheater;
  const hatedRatio =
    hateBetrayalBonusOn && others.length > 0 ? hatedOthers.length / others.length : 0;
  const hatredScale = hateBetrayalBonusOn ? 1 + hatedRatio : 1;

  return {
    eff,
    hatesAllTeammates,
    isOnTeamWithCheater,
    goodHasEvilLeader,
    goodHatesLeader,
    goodHatesNonLeader,
    fullBetrayalAllowed,
    hatedRatio,
    hatredScale,
  };
}

function shouldTeammateJoinMutiny(
  state: EngineState,
  member: TributeState,
  mutinyLeader: TributeState,
  currentLeader: TributeState,
  teamMembers: TributeState[]
): boolean {
  if (member.isBlackLanternMinion) {
    return Boolean(member.blackLanternMasterId && member.blackLanternMasterId === mutinyLeader.id);
  }
  if (isSameDistrictCoVictorProtected(state, member, currentLeader, teamMembers)) {
    return false;
  }
  if (isSameDistrictCoVictorProtected(state, member, mutinyLeader, teamMembers)) {
    return true;
  }
  // Romantic partner of the mutiny leader (when not also betraying their own partner) automatically sides with them
  if (
    isActiveRomanticPartner(member, mutinyLeader) &&
    !isActiveRomanticPartner(member, currentLeader) &&
    !hasAffairGrudgeAgainst(member, mutinyLeader.id)
  ) {
    return true;
  }
  // Blood Oath / Protective Pact ally of the mutiny leader is VERY likely to join them against another leader
  if (
    isBloodOathPair(member, mutinyLeader) &&
    !isBloodOathPair(member, currentLeader) &&
    rollChance(BLOOD_OATH_ACCOMPLICE_JOIN_CHANCE)
  ) {
    return true;
  }
  const hateBetrayalBonusOn = isHateBetrayalEnabled(state);
  const hatesLeader = doesHate(member, currentLeader.id);
  const hatesMutineer = doesHate(member, mutinyLeader.id);
  if (distrustsForUnbelievedAffair(member, mutinyLeader.id)) return false;
  if (hateBetrayalBonusOn && hatesLeader && !hatesMutineer) return true;
  if (hateBetrayalBonusOn && hatesMutineer && !hatesLeader) return false;

  let prob = getPersuasionProbability(
    mutinyLeader.cha,
    state.config.persuasionRateMultiplier
  );

  // Blood Oath / Protective Pact ally of the current leader is MUCH less likely to mutiny against them
  if (isBloodOathPair(member, currentLeader)) {
    prob *= BLOOD_OATH_BETRAYAL_MULTIPLIER;
  }
  // A tribute revived from death by the current leader is significantly less likely to betray them
  if (member.revivedById && member.revivedById === currentLeader.id) {
    prob *= 0.12;
  }

  // Romantic partner of the current leader
  if (
    isActiveRomanticPartner(member, currentLeader) &&
    !hasAffairGrudgeAgainst(member, currentLeader.id)
  ) {
    const eff = getEffectiveMorality(member);
    if (eff === 'good') return false;
    if (eff === 'neutral') prob *= 0.5;
  }

  // Leader's good deeds toward this member make them less likely to mutiny
  const leaderGoodDeeds = Math.max(
    currentLeader.goodDeedsToward?.[member.id] ?? 0,
    currentLeader.permanentGoodDeedsToward?.[member.id] ?? 0
  );
  if (leaderGoodDeeds > 0) {
    prob *= Math.pow(0.75, Math.min(5, leaderGoodDeeds));
  }

  return rollChance(Math.max(0, Math.min(1, prob)));
}

function isActiveRomanticPartner(a: TributeState, b: TributeState): boolean {
  return isInRomanceWith(a, b);
}

function isSecretAffairPartner(
  state: EngineState,
  a: TributeState,
  b: TributeState
): boolean {
  return state.secretAffairs.some((sa) => {
    const mIds = getSecretAffairMemberIds(sa);
    return mIds.includes(a.id) && mIds.includes(b.id);
  });
}

function getSecretAffairPartnersOnTeam(
  state: EngineState,
  target: TributeState,
  members: TributeState[],
  excludeIds?: Set<string>
): TributeState[] {
  const memberMap = new Map(members.map((m) => [m.id, m]));
  const result: TributeState[] = [];
  const seen = new Set<string>();
  for (const sa of state.secretAffairs) {
    const mIds = getSecretAffairMemberIds(sa);
    if (!mIds.includes(target.id)) continue;
    for (const otherId of mIds) {
      if (otherId === target.id || seen.has(otherId) || excludeIds?.has(otherId)) continue;
      const other = memberMap.get(otherId);
      if (other && other.alive) {
        seen.add(otherId);
        result.push(other);
      }
    }
  }
  return result;
}

function applyExecutionOrderHatreds(
  leader: TributeState | undefined,
  condemned: TributeState[],
  teamMembers: TributeState[],
  foughtBack: boolean
): void {
  if (!leader) return;
  const condemnedIds = new Set(condemned.map((c) => c.id));
  for (const c of condemned) {
    if (c.id === leader.id) continue;
    addHate(
      c,
      leader,
      'betrayed_team',
      `ordering ${getPronouns(c).poss} execution`
    );
  }
  if (foughtBack) {
    const leaderPartners = teamMembers.filter(
      (m) =>
        m.alive &&
        m.id !== leader.id &&
        !condemnedIds.has(m.id) &&
        isActiveRomanticPartner(m, leader)
    );
    const haters = [leader, ...leaderPartners];
    for (const h of haters) {
      for (const c of condemned) {
        if (h.id === c.id) continue;
        const cp = getPronouns(c);
        addHate(
          h,
          c,
          'resisted_execution',
          h.id === leader.id
            ? `fighting back after ${leader.name} ordered ${cp.poss} execution`
            : `fighting back against ${getPronouns(h).poss} romantic partner ${leader.name}'s execution order`
        );
      }
    }
  }
}

function handleLeftBehindRomanticPartnersOnDeparture(
  state: EngineState,
  leavingMembers: TributeState[],
  remainingMembers: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  departureReason = 'abandoning the team without them'
): void {
  const leavingIdSet = new Set(leavingMembers.map((m) => m.id));
  for (const leaver of leavingMembers) {
    const leftBehindPartners = remainingMembers.filter(
      (r) => r.alive && !leavingIdSet.has(r.id) && isInRomanceWith(leaver, r)
    );
    if (leftBehindPartners.length === 0) continue;

    const partnersWhoLeftWith = leavingMembers.filter(
      (l) => l.id !== leaver.id && l.alive && isInRomanceWith(leaver, l)
    );
    const lbNames = formatTributeNames(leftBehindPartners);
    if (partnersWhoLeftWith.length === 0) {
      removeTributeFromActiveRomance(
        state,
        leaver,
        phaseLabel,
        'left',
        `${leaver.name} left the team without ${lbNames}`,
        'breakup'
      );
    } else {
      for (const p of leftBehindPartners) {
        removeRomanticLink(leaver, p);
      }
      const rom = findActiveRomanceForTribute(state, leaver.id);
      if (rom) {
        rom.memberIds = getRomanceMemberIds(rom).filter(
          (id) => !leftBehindPartners.some((p) => p.id === id)
        );
        if (!rom.membershipEvents) rom.membershipEvents = [];
        for (const p of leftBehindPartners) {
          rom.membershipEvents.push({
            phaseLabel,
            kind: 'left',
            tributeId: p.id,
            tributeName: p.name,
            district: p.district,
            detail: `ended things after ${leaver.name} left the team without ${getPronouns(p).obj}`,
          });
        }
      }
    }

    for (const p of leftBehindPartners) {
      addHate(p, leaver, 'betrayed_team', departureReason);
    }
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `Left behind when ${leaver.name} departed the team, ${lbNames} ${pv(leftBehindPartners, 'ends', 'end')} ${leftBehindPartners.length === 1 ? getPronouns(leftBehindPartners[0]).poss : 'their'} romance with ${leaver.name} and now ${pv(leftBehindPartners, 'holds', 'hold')} a grudge against ${getPronouns(leaver).obj}.`,
      involvedIds: [leaver.id, ...leftBehindPartners.map((p) => p.id)],
    });
  }
}

export function getRomanticPartnerVoteLeaveChance(partner: TributeState): number {
  const eff = getEffectiveMorality(partner);
  if (eff === 'good') return 1;
  if (eff === 'neutral') return 2 / 3;
  return 1 / 3;
}

function getEffectiveBetrayalCourage(t: TributeState): 'cowardly' | 'neutral' | 'brave' {
  const insanityLevel = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;
  if (insanityLevel <= 0) return t.courage;
  const randomChance = insanityLevel >= 2 ? 0.5 : 0.25;
  if (rollChance(randomChance)) {
    return pickRandom(['cowardly', 'neutral', 'brave']);
  }
  return t.courage;
}

export function getKickedGroupFightFormerTeamChance(
  leavingGroup: TributeState[],
  remainingTeam: TributeState[]
): number {
  if (leavingGroup.length === 0 || remainingTeam.length === 0) return 0;

  // Use the leaving group's leader (highest initial CHA, or the kicked tribute if solo)
  const leader = leavingGroup.reduce(
    (best, cur) => (cur.initialCha > best.initialCha ? cur : best),
    leavingGroup[0]
  );
  const diff = leavingGroup.length - remainingTeam.length;
  const baseOdds = getEncounterDecisionOdds(diff, getEffectiveBetrayalCourage(leader));

  // Scale the standard encounter 'fight' odds by morality:
  // 1/3 for good, 2/3 for neutral, 1x (normal) for evil; picking run or persuade means leaving peacefully.
  const effMorality = getEffectiveMorality(leader);
  const moralityFightScale =
    effMorality === 'good' ? 1 / 3 : effMorality === 'neutral' ? 2 / 3 : 1;

  return Math.max(0, Math.min(1, baseOdds.fight * moralityFightScale));
}

export function getNightBetrayalChance(
  actor: TributeState,
  teamMembers: TributeState[],
  dayNumber: number,
  betrayalMult: number,
  leaderId?: string,
  state?: EngineState
): number {
  if (betrayalMult <= 0) return 0;
  // Unexposed Things infiltrate & assimilate rather than snapping out of human Thing-paranoia;
  // quarantined captives cannot initiate a night betrayal while tied up;
  // Black Lantern Minions can NEVER betray or attack their Black Power Battery master!
  if (isUnexposedThing(actor) || (actor.arcticQuarantinedPhases ?? 0) > 0) return 0;
  if (actor.isBlackLanternMinion) return 0;
  const hateBetrayalBonusOn = isHateBetrayalEnabled(state);
  // Guaranteed night betrayal if on a team with someone who killed their romantic partner
  if (hateBetrayalBonusOn && getLoverKillersOnTeam(actor, teamMembers).length > 0) {
    return 1;
  }
  if (
    state &&
    teamMembers.length === 2 &&
    getProtectedSameDistrictPartner(state, actor, teamMembers) !== null
  ) {
    return 0;
  }
  const isArcticParanoia = state?.config.arenaThemeId === 'arctic_station';
  const profile = getBetrayalProfile(actor, teamMembers, leaderId, state);
  const nonMinionWithBatteryBearer =
    !actor.isBlackLanternMinion &&
    !actor.hasBlackPowerBattery &&
    teamMembers.some((m) => m.id !== actor.id && m.alive && m.hasBlackPowerBattery);

  const hasPactVengefulTargetOnTeam = Boolean(
    actor.pactVengefulTargetIds?.some((tid) =>
      teamMembers.some((m) => m.id === tid && m.alive)
    )
  );
  const hasWhirlwindGrudgeTargetOnTeam = Boolean(
    actor.whirlwindPactGrudgeTargetIds?.some((tid) =>
      teamMembers.some((m) => m.id === tid && m.alive)
    )
  );

  if (
    !isArcticParanoia &&
    !nonMinionWithBatteryBearer &&
    !hasPactVengefulTargetOnTeam &&
    !hasWhirlwindGrudgeTargetOnTeam &&
    profile.eff === 'good' &&
    !profile.fullBetrayalAllowed &&
    !profile.goodHasEvilLeader &&
    !profile.goodHatesLeader &&
    !profile.goodHatesNonLeader
  ) {
    return 0;
  }

  const neutralNormalBase = Math.max(0, (dayNumber - 1) * 0.005) * betrayalMult;
  let baseRaw: number;
  if (profile.eff === 'good') {
    baseRaw =
      profile.goodHasEvilLeader || profile.isOnTeamWithCheater
        ? neutralNormalBase
        : neutralNormalBase * profile.hatedRatio;
    if (isArcticParanoia) {
      baseRaw = Math.max(baseRaw, Math.max(0.055, 0.04 + dayNumber * 0.018) * betrayalMult);
    }
  } else {
    const chancePerNight = profile.eff === 'neutral' ? 0.005 : 0.01;
    baseRaw =
      Math.max(0, (dayNumber - 1) * chancePerNight) *
      betrayalMult *
      profile.hatredScale;
    if (isArcticParanoia) {
      baseRaw = Math.max(baseRaw * 3.0, (profile.eff === 'evil' ? 0.14 : 0.09) * betrayalMult);
    }
  }
  if (isArcticParanoia && state) {
    const othersOnTeam = teamMembers.filter((m) => m.id !== actor.id && m.alive);
    const clearedRatio =
      othersOnTeam.length > 0
        ? othersOnTeam.filter((m) => isArcticClearedHuman(m, dayNumber)).length /
          othersOnTeam.length
        : 0;
    const hasThingOnTeam = othersOnTeam.some((m) => isUnexposedThing(m));
    const maxSuspicionOnTeam = othersOnTeam.reduce(
      (mx, m) => Math.max(mx, getDirectedArcticSuspicion(actor, m)),
      0
    );
    // Verified-Human Blood-Test Ledger calms paranoia; otherwise paranoia strikes BOTH
    // mixed teams and all-human teams almost equally so humans frequently turn on each other!
    baseRaw *= 1 - clearedRatio * 0.72;
    if (hasThingOnTeam) {
      baseRaw *= 1.05;
    } else {
      baseRaw *= 1.0;
    }
    if (maxSuspicionOnTeam >= 2) {
      baseRaw *= 1.3;
    }
    const sys = state.arcticStationSystems;
    if (sys) {
      if (!sys.commsIntact) baseRaw *= 1.35;
      if (sys.generatorFuel < 60) baseRaw *= 1.25;
      if (sys.unheatedSectors.some((u) => u.loc === actor.location)) baseRaw *= 1.2;
    }
    if (
      state.arcticStats &&
      (state.arcticStats.exposedThingsSlain > 0 || state.arcticStats.exposedThingsEscaped > 0)
    ) {
      baseRaw *= 1.25;
    }
  }
  const adjustedBase =
    profile.isOnTeamWithCheater && profile.eff !== 'good' ? baseRaw * 2 : baseRaw;
  const duoOther =
    teamMembers.length === 2 ? teamMembers.find((m) => m.id !== actor.id) ?? null : null;
  const isRomanticDuo = Boolean(
    duoOther &&
      isInRomanceWith(actor, duoOther) &&
      !hasAffairGrudgeAgainst(actor, duoOther.id)
  );
  const isBloodOathDuo = Boolean(duoOther && isBloodOathPair(actor, duoOther));
  const isRevivedByDuo = Boolean(duoOther && actor.revivedById && actor.revivedById === duoOther.id);
  let finalChance = isRomanticDuo ? adjustedBase / 6 : adjustedBase;
  if (isBloodOathDuo) {
    finalChance *= BLOOD_OATH_BETRAYAL_MULTIPLIER;
  }
  if (isRevivedByDuo) {
    finalChance *= 0.12;
  } else if (actor.revivedById && teamMembers.some((m) => m.id !== actor.id && m.id === actor.revivedById)) {
    finalChance *= 0.45;
  }
  if (actor.biomeState?.lotrFellowshipOath && teamMembers.some((m) => m.id !== actor.id && m.biomeState?.lotrFellowshipOath)) {
    finalChance *= 0.22;
  }
  if ((actor.biomeState?.lotrPipeWeedCalmTurns ?? 0) > 0) {
    finalChance *= 0.45;
  }
  if ((actor.biomeState?.dragonSickness ?? 0) >= 40) {
    finalChance = Math.max(finalChance, neutralNormalBase * 0.8) * (actor.biomeState!.dragonSickness! >= 75 ? 1.85 : 1.4);
  }
  if ((actor.biomeState?.sarumanBewitchedTurns ?? 0) > 0) {
    finalChance = Math.max(finalChance, neutralNormalBase * 0.9) * 1.65;
  }
  const otherTeammates = teamMembers.filter((m) => m.id !== actor.id && m.alive);
  if (otherTeammates.length > 0) {
    // Good allies distrust Cold-Blooded teammates and are more willing to turn on them
    if (
      profile.eff === 'good' &&
      otherTeammates.some((m) => hasEvolvingTrait(m, 'cold_blooded'))
    ) {
      finalChance = Math.max(finalChance, neutralNormalBase * 0.75) * 1.45;
    }
    // Silver-Tongued and Capitol Darling teammates are significantly less likely to be betrayed
    const silverCount = otherTeammates.filter((m) =>
      hasEvolvingTrait(m, 'silver_tongued')
    ).length;
    const darlingCount = otherTeammates.filter((m) =>
      hasEvolvingTrait(m, 'capitol_darling')
    ).length;
    if (silverCount > 0) {
      const ratio = silverCount / otherTeammates.length;
      finalChance *= 1 - ratio * 0.35;
    }
    if (darlingCount > 0) {
      const ratio = darlingCount / otherTeammates.length;
      finalChance *= 1 - ratio * 0.28;
    }
    if (nonMinionWithBatteryBearer) {
      finalChance = Math.max(finalChance * 2.5, 0.22);
    }
    if (hasPactVengefulTargetOnTeam) {
      finalChance = Math.max(finalChance * 3.5, 0.35 * betrayalMult);
    } else if (hasWhirlwindGrudgeTargetOnTeam) {
      finalChance = Math.max(finalChance * 2.8, 0.14 * betrayalMult);
    }
  }
  return Math.min(1, finalChance);
}

function relocateFleeingFromCornucopia(
  state: EngineState,
  fleeing: TributeState[]
): string | null {
  if (
    state.finalEventOccurred ||
    fleeing.length === 0 ||
    state.config.arenaThemeId === 'labyrinth_maze'
  ) {
    return null;
  }
  if (fleeing[0].location !== 'cornucopia') return null;
  const dest = pickRandom(['forest', 'field', 'lake'] as LocationId[]);
  const seenTeams = new Set<string>();
  for (const t of fleeing) {
    if (!t.alive) continue;
    t.location = dest;
    if (t.teamId && state.teams[t.teamId] && !seenTeams.has(t.teamId)) {
      seenTeams.add(t.teamId);
      state.teams[t.teamId].location = dest;
    }
  }
  return getThemeLocationNarrative(state.config.arenaThemeId, dest);
}

function awardCheatingCapitolSpotlight(
  state: EngineState,
  partnerA: TributeState,
  partnerB: TributeState,
  oldPartnerA: TributeState | null | undefined,
  oldPartnerB: TributeState | null | undefined,
  logs: LogEntry[],
  affairRec?: SecretAffairState
): void {
  if (!oldPartnerA && !oldPartnerB) return;
  const recipients = [partnerA, partnerB].filter((t) => t.alive);
  if (recipients.length === 0) return;
  if (affairRec) {
    if (!affairRec.cheaterSpotlightAwardedIds) {
      affairRec.cheaterSpotlightAwardedIds = [];
    }
    if (
      affairRec.cheaterSpotlightAwardedIds.includes(partnerA.id) ||
      affairRec.cheaterSpotlightAwardedIds.includes(partnerB.id)
    ) {
      return;
    }
    affairRec.cheaterSpotlightAwardedIds.push(partnerA.id, partnerB.id);
  }
  const momentText =
    oldPartnerA && oldPartnerB
      ? pickRandom([
          `Capitol viewers devour the juicy romantic drama as ${partnerA.name} and ${partnerB.name} cheat on ${oldPartnerA.name} and ${oldPartnerB.name} with each other!`,
          `Ratings surge in the Capitol over the scandalous affair as ${partnerA.name} and ${partnerB.name} sneak behind ${oldPartnerA.name} and ${oldPartnerB.name}'s backs!`,
          `The Capitol audience cannot look away from the betrayal drama as ${partnerA.name} and ${partnerB.name} carry on an affair behind ${oldPartnerA.name} and ${oldPartnerB.name}'s backs!`,
        ])
      : (() => {
          const cheater = oldPartnerA ? partnerA : partnerB;
          const affairPartner = oldPartnerA ? partnerB : partnerA;
          const cheatedOnPartner = (oldPartnerA ?? oldPartnerB)!;
          return pickRandom([
            `Capitol viewers devour the juicy romantic drama as ${cheater.name} cheats on ${cheatedOnPartner.name} with ${affairPartner.name}!`,
            `Ratings surge in the Capitol over the scandalous love-triangle drama sparked by ${cheater.name} cheating on ${cheatedOnPartner.name} with ${affairPartner.name}!`,
            `The Capitol audience cannot look away from the betrayal drama as ${cheater.name} sneaks behind ${cheatedOnPartner.name}'s back with ${affairPartner.name}!`,
          ]);
        })();
  const extraIds = [oldPartnerA?.id, oldPartnerB?.id].filter((id): id is string => Boolean(id));
  awardCombinedSponsorSpotlight(state, recipients, momentText, logs, extraIds, 3);
}

function resolveSleepMurderWakeUpAndTrial(
  state: EngineState,
  team: TeamState,
  actor: TributeState,
  victim: TributeState,
  attackerPartners: TributeState[],
  currentMembers: TributeState[],
  logs: LogEntry[],
  phaseLabel: string,
  onCombatTrigger: (
    partyA: TributeState[],
    partyB: TributeState[],
    isMutiny: boolean,
    opts?: { interruptBeforeFinish?: boolean }
  ) => void,
  onLootBodies?: (winners: TributeState[], losers: TributeState[]) => void,
  contextNote = ''
): { label: string; memberNames: string[] }[] | undefined {
  const validPartners = attackerPartners.filter(
    (p) => p.alive && p.id !== actor.id && p.id !== victim.id
  );
  const attackerSide = [actor, ...validPartners];
  const victimSide = [victim];
  const attackerIds = new Set(attackerSide.map((a) => a.id));
  const bystanderAllies = currentMembers.filter(
    (m) => m.alive && !attackerIds.has(m.id) && m.id !== victim.id
  );
  const victimPartnersBeforeFight = bystanderAllies.filter((b) =>
    isActiveRomanticPartner(victim, b)
  );

  const vp = getPronouns(victim);
  const victimRef = formatBetrayalTargetRef(actor, victim, actor.loverId);
  const victimSummaryLabel = formatBetrayalTargetRef(
    actor,
    victim,
    actor.loverId,
    'teammate'
  );

  const wakeText =
    validPartners.length > 0
      ? pickRandom([
          `${actor.name} creeps over to murder ${victimRef} in ${vp.poss} sleep, but ${victim.name} jolts awake just in time! ${formatTributeNames(validPartners)} ${pv(validPartners, 'leaps', 'leap')} in to fight alongside ${actor.name}!`,
          `Attempting to strike ${victimRef} down while ${vp.subj} ${v(victim, 'sleeps', 'sleep')}, ${actor.name} accidentally wakes ${victim.name}—a frantic fight breaks out as ${formatTributeNames(validPartners)} ${pv(validPartners, 'jumps', 'jump')} in to back ${actor.name} up!`,
        ])
      : pickRandom([
          `${actor.name} creeps over to murder ${victimRef} in ${vp.poss} sleep, but ${victim.name} jolts awake just in time and fights back!`,
          `Trying to kill ${victimRef} in the dark while ${vp.subj} ${v(victim, 'sleeps', 'sleep')}, ${actor.name} wakes ${victim.name} up and a desperate struggle erupts!`,
        ]);

  logs.push({
    id: nextId('log'),
    category: 'combat',
    text: wakeText + contextNote,
    involvedIds: [...attackerSide.map((a) => a.id), victim.id],
    betrayerIds: attackerSide.map((a) => a.id),
  });

  recordBetrayal(state, {
    phaseLabel,
    betrayer: actor,
    kind: 'sleep_murder',
    summary: `${actor.name} tried to murder ${victimSummaryLabel} in ${vp.poss} sleep, but ${victim.name} woke up and fought back.`,
    targets: [victim],
  });

  // No bystander allies: split/dissolve team and resolve normal combat to completion
  if (bystanderAllies.length === 0) {
    if (state.teams[team.id]) {
      if (attackerSide.length === 1) {
        delete state.teams[team.id];
        endTeamRecord(state, team.id, phaseLabel, `${actor.name} tried to murder ${victim.name} in ${vp.poss} sleep`);
        actor.teamId = null;
        victim.teamId = null;
      } else {
        state.teams[team.id].memberIds = attackerSide.map((a) => a.id);
        if (!attackerIds.has(state.teams[team.id].leaderId)) {
          state.teams[team.id].leaderId = actor.id;
        }
        victim.teamId = null;
        recordTeamMembershipEvent(
          state,
          team.id,
          'left',
          [victim],
          phaseLabel,
          'split off after sleep ambush'
        );
      }
    }
    markBetrayalBlacklist(
      attackerSide.map((a) => a.id),
      [victim.id],
      state,
      { reasonBToA: (b) => `trying to kill ${getPronouns(b).obj}` }
    );
    const prevBetrayalAccomplices = state.activeBetrayalAccompliceIds;
    state.activeBetrayalAccompliceIds = attackerSide.map((a) => a.id);
    try {
      onCombatTrigger(attackerSide, victimSide, true);
    } finally {
      state.activeBetrayalAccompliceIds = prevBetrayalAccomplices;
    }
    return [
      { label: 'Betrayer(s)', memberNames: attackerSide.map((a) => a.name) },
      { label: 'Awakened Target', memberNames: [victim.name] },
    ];
  }

  // Snapshot pre-fight hatred so that if a party is believed, no hatred from this fight lingers on bystanders
  const preHateLenByBystander = new Map<string, number>();
  const preGrudgeLenByBystander = new Map<string, number>();
  for (const b of bystanderAllies) {
    preHateLenByBystander.set(b.id, b.hatedTributes?.length ?? 0);
    preGrudgeLenByBystander.set(b.id, b.killedAllyGrudges?.length ?? 0);
  }
  const preLoverKillIdsByFighter = new Map<string, number>();
  const preLoverKillDetailsByFighter = new Map<string, number>();
  for (const f of [...attackerSide, ...victimSide]) {
    preLoverKillIdsByFighter.set(f.id, f.killedLoverOfIds?.length ?? 0);
    preLoverKillDetailsByFighter.set(f.id, f.killedLoverDetails?.length ?? 0);
  }

  for (const atk of attackerSide) {
    addHate(victim, atk, 'betrayed_team', `trying to kill ${vp.obj}`);
  }

  // Interrupt combat before spares/executions or looting so allies rush in first
  const prevBetrayalAccomplices = state.activeBetrayalAccompliceIds;
  state.activeBetrayalAccompliceIds = attackerSide.map((a) => a.id);
  try {
    onCombatTrigger(attackerSide, victimSide, true, { interruptBeforeFinish: true });
  } finally {
    state.activeBetrayalAccompliceIds = prevBetrayalAccomplices;
  }

  const aliveAttackers = attackerSide.filter((t) => t.alive);
  const aliveVictims = victimSide.filter((t) => t.alive);
  const aliveBystanders = bystanderAllies.filter((t) => t.alive);
  const deadInFight = [...attackerSide, ...victimSide].filter((t) => !t.alive);

  if (aliveAttackers.length === 0 && aliveVictims.length === 0) {
    if (deadInFight.length > 0 && aliveBystanders.length > 0) {
      onLootBodies?.(aliveBystanders, deadInFight);
    }
    return undefined;
  }

  const clearEventHatredForBelieved = (believedList: TributeState[]) => {
    const believedIdSet = new Set(believedList.map((b) => b.id));
    const bystanderIdSet = new Set(aliveBystanders.map((b) => b.id));
    for (const b of aliveBystanders) {
      const prevHateLen = preHateLenByBystander.get(b.id) ?? 0;
      if (b.hatedTributes && b.hatedTributes.length > prevHateLen) {
        const keptOld = b.hatedTributes.slice(0, prevHateLen);
        const keptNew = b.hatedTributes
          .slice(prevHateLen)
          .filter((h) => !believedIdSet.has(h.targetId));
        b.hatedTributes = [...keptOld, ...keptNew];
      }
      const prevGrudgeLen = preGrudgeLenByBystander.get(b.id) ?? 0;
      if (b.killedAllyGrudges && b.killedAllyGrudges.length > prevGrudgeLen) {
        const keptOld = b.killedAllyGrudges.slice(0, prevGrudgeLen);
        const keptNew = b.killedAllyGrudges
          .slice(prevGrudgeLen)
          .filter((g) => !believedIdSet.has(g.killerId));
        b.killedAllyGrudges = [...keptOld, ...keptNew];
      }
    }
    for (const bel of believedList) {
      const prevIdsLen = preLoverKillIdsByFighter.get(bel.id) ?? 0;
      if (bel.killedLoverOfIds && bel.killedLoverOfIds.length > prevIdsLen) {
        const keptOld = bel.killedLoverOfIds.slice(0, prevIdsLen);
        const keptNew = bel.killedLoverOfIds
          .slice(prevIdsLen)
          .filter((wid) => !bystanderIdSet.has(wid));
        bel.killedLoverOfIds = [...keptOld, ...keptNew];
      }
      const prevDetLen = preLoverKillDetailsByFighter.get(bel.id) ?? 0;
      if (bel.killedLoverDetails && bel.killedLoverDetails.length > prevDetLen) {
        const keptOld = bel.killedLoverDetails.slice(0, prevDetLen);
        const keptNew = bel.killedLoverDetails
          .slice(prevDetLen)
          .filter((d) => !bystanderIdSet.has(d.widowId));
        bel.killedLoverDetails = [...keptOld, ...keptNew];
      }
    }
  };

  const resolveUnbelievedVerdict = (
    unbelievedSide: TributeState[],
    believedSide: TributeState[],
    unbelievedIsVictim: boolean
  ): { label: string; memberNames: string[] }[] | undefined => {
    const unbelievedIdSet = new Set(unbelievedSide.map((u) => u.id));
    const vPartnersLeaving = unbelievedIsVictim
      ? victimPartnersBeforeFight.filter((p) => p.alive && !unbelievedIdSet.has(p.id))
      : [];
    const vPartnersLeavingIds = new Set(vPartnersLeaving.map((p) => p.id));

    const remainingTeamSide = [...aliveBystanders, ...believedSide].filter(
      (m) => m.alive && !unbelievedIdSet.has(m.id) && !vPartnersLeavingIds.has(m.id)
    );
    if (remainingTeamSide.length === 0) return undefined;

    // Pick deciding leader from remaining team (re-elect if current leader is unbelieved or leaving with victim)
    let decidingLeader =
      state.teams[team.id] &&
      remainingTeamSide.some((m) => m.id === state.teams[team.id].leaderId)
        ? state.tributes[state.teams[team.id].leaderId]
        : remainingTeamSide.reduce((best, cur) =>
            cur.cha * 2 + cur.int + cur.str > best.cha * 2 + best.int + best.str ? cur : best
          );
    if (!decidingLeader || !decidingLeader.alive) {
      decidingLeader = remainingTeamSide[0];
    }

    // Evaluate spare vs execute BEFORE adding new betrayal hatred (still respecting pre-existing vendettas/hatred: 1/8 lover, 1/4 ally, 1/2 other)
    const hateSpare = getTeamHateSpareMultiplier(
      state,
      remainingTeamSide,
      unbelievedSide
    );
    const maxUnbelievedCha = Math.max(...unbelievedSide.map((u) => u.cha));
    const spareProb =
      getSpareProbability(
        getEffectiveMorality(decidingLeader),
        maxUnbelievedCha,
        remainingTeamSide.length
      ) * hateSpare.multiplier;
    const leaderSpares = rollChance(spareProb);

    const uNames = formatTributeNames(unbelievedSide);
    const uObj = unbelievedSide.length > 1 ? 'them' : getPronouns(unbelievedSide[0]).obj;

    if (leaderSpares) {
      for (const u of unbelievedSide) {
        recordLifeDebt(u, decidingLeader);
      }
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${decidingLeader.name} chooses to spare ${uNames} and banishes ${uObj} from the team.`,
        involvedIds: [decidingLeader.id, ...unbelievedSide.map((u) => u.id)],
      });

      const leavingWithBanished = [...unbelievedSide, ...vPartnersLeaving];
      const leavingIdSet = new Set(leavingWithBanished.map((m) => m.id));

      if (vPartnersLeaving.length > 0) {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `Refusing to accept the verdict, ${formatTributeNames(vPartnersLeaving)} ${pv(vPartnersLeaving, 'leaves', 'leave')} the team alongside ${victim.name}.`,
          involvedIds: [...vPartnersLeaving.map((p) => p.id), victim.id],
        });
      }

      if (state.teams[team.id]) {
        const oldLeaderId = state.teams[team.id].leaderId;
        state.teams[team.id].memberIds = state.teams[team.id].memberIds.filter(
          (id) => !leavingIdSet.has(id)
        );
        recordTeamMembershipEvent(
          state,
          team.id,
          'left',
          leavingWithBanished,
          phaseLabel,
          'banished after midnight attack dispute'
        );
        if (
          state.teams[team.id].memberIds.length >= 2 &&
          leavingIdSet.has(oldLeaderId)
        ) {
          const oldLeaderName = state.tributes[oldLeaderId]?.name ?? 'Unknown';
          state.teams[team.id].leaderId = decidingLeader.id;
          recordTeamLeaderChange(
            state,
            team.id,
            oldLeaderName,
            decidingLeader.name,
            phaseLabel,
            'previous leader was banished from the team'
          );
        }
        dissolveTeamIfSingle(
          state,
          team.id,
          phaseLabel,
          'reduced to one member after banishment'
        );
      }

      if (leavingWithBanished.length >= 2) {
        const newTeamId = nextId('team');
        const newTeam: TeamState = {
          id: newTeamId,
          leaderId: leavingWithBanished[0].id,
          memberIds: leavingWithBanished.map((m) => m.id),
          location: leavingWithBanished[0].location,
          trap: null,
        };
        state.teams[newTeamId] = newTeam;
        for (const m of leavingWithBanished) m.teamId = newTeamId;
        recordTeamFormed(
          state,
          newTeam,
          phaseLabel,
          'formed after being banished from their old team'
        );
      } else {
        leavingWithBanished[0].teamId = null;
      }

      // Rest of the party hates the unbelieved side (even if innocent!)
      markBetrayalBlacklist(
        unbelievedSide.map((u) => u.id),
        remainingTeamSide.map((m) => m.id),
        state,
        { reasonBToA: 'being blamed for a midnight attack on a teammate' }
      );
      if (vPartnersLeaving.length > 0) {
        markBetrayalBlacklist(
          vPartnersLeaving.map((p) => p.id),
          remainingTeamSide.map((m) => m.id),
          state,
          {
            reasonAToB: `banishing ${victim.name} from the team`,
            reasonBToA: `siding with ${victim.name} and leaving the team`,
          }
        );
      }

      const fleeDest = relocateFleeingFromCornucopia(state, leavingWithBanished);
      if (fleeDest) {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${formatTributeNames(leavingWithBanished)} ${pv(leavingWithBanished, 'leaves', 'leave')} ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} for ${fleeDest}.`,
          involvedIds: leavingWithBanished.map((m) => m.id),
        });
      }

      if (deadInFight.length > 0) {
        onLootBodies?.(remainingTeamSide.filter((m) => m.alive), deadInFight);
      }

      return [
        { label: 'Banished', memberNames: leavingWithBanished.map((m) => m.name) },
        { label: 'Remaining Team', memberNames: remainingTeamSide.map((m) => m.name) },
      ];
    } else {
      // Leader attempts to execute the unbelieved side!
      // Need strictly more than 2x remaining tributes to restrain condemned + defending partners; otherwise it becomes a fight!
      const condemnedFighters = [
        ...unbelievedSide,
        ...vPartnersLeaving.filter((p) => p.alive),
      ];
      const executioners = remainingTeamSide.filter(
        (m) => m.alive && !condemnedFighters.some((c) => c.id === m.id)
      );
      if (!canRestrainForExecution(executioners.length, condemnedFighters.length)) {
        applyExecutionOrderHatreds(decidingLeader, condemnedFighters, executioners, true);
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${decidingLeader.name} refuses to spare ${uNames} and orders ${uObj} executed—but with too few teammates to restrain ${uObj}, ${formatTributeNames(condemnedFighters)} ${pv(condemnedFighters, 'fights', 'fight')} back!`,
          involvedIds: [decidingLeader.id, ...condemnedFighters.map((u) => u.id)],
        });
        splitOffSubteam(
          state,
          team,
          condemnedFighters,
          executioners,
          phaseLabel,
          'fought back against execution after midnight dispute',
          {
            reasonBToA: 'being blamed for a midnight attack on a teammate',
            mutualHate: true,
            reasonAToB: (a) => `trying to kill ${getPronouns(a).obj}`,
          }
        );
        onCombatTrigger(condemnedFighters, executioners, true);
        return [
          { label: 'Condemned', memberNames: condemnedFighters.map((m) => m.name) },
          { label: 'Remaining Team', memberNames: executioners.map((m) => m.name) },
        ];
      }

      // Ensure leader is updated first if old leader is being executed
      if (state.teams[team.id] && unbelievedIdSet.has(state.teams[team.id].leaderId)) {
        const oldLeaderName =
          state.tributes[state.teams[team.id].leaderId]?.name ?? 'Unknown';
        state.teams[team.id].leaderId = decidingLeader.id;
        recordTeamLeaderChange(
          state,
          team.id,
          oldLeaderName,
          decidingLeader.name,
          phaseLabel,
          'previous leader was executed after midnight dispute'
        );
      }

      applyExecutionOrderHatreds(decidingLeader, unbelievedSide, remainingTeamSide, false);
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${decidingLeader.name} refuses to spare ${uNames} and executes ${uObj} on the spot!`,
        involvedIds: [decidingLeader.id, ...unbelievedSide.map((u) => u.id)],
      });

      // Rest of the party hates the unbelieved side even if innocent
      for (const m of remainingTeamSide) {
        for (const u of unbelievedSide) {
          addHate(m, u, 'betrayed_team', 'being blamed for a midnight attack on a teammate');
        }
      }

      for (const u of unbelievedSide) {
        killTribute(
          state,
          u,
          `executed by ${decidingLeader.name} after being blamed for a midnight attack`,
          phaseLabel,
          logs,
          decidingLeader.id,
          false,
          'executed'
        );
      }

      // If victim was unbelieved & executed, their romantic partner(s) leave the team!
      const aliveVPartnersLeaving = vPartnersLeaving.filter((p) => p.alive);
      if (aliveVPartnersLeaving.length > 0) {
        const leaveIds = new Set(aliveVPartnersLeaving.map((p) => p.id));
        if (state.teams[team.id]) {
          const oldLeaderId = state.teams[team.id].leaderId;
          state.teams[team.id].memberIds = state.teams[team.id].memberIds.filter(
            (id) => !leaveIds.has(id)
          );
          recordTeamMembershipEvent(
            state,
            team.id,
            'left',
            aliveVPartnersLeaving,
            phaseLabel,
            `left after ${victim.name} was executed`
          );
          if (
            state.teams[team.id].memberIds.length >= 2 &&
            leaveIds.has(oldLeaderId)
          ) {
            const oldLeaderName = state.tributes[oldLeaderId]?.name ?? 'Unknown';
            state.teams[team.id].leaderId = decidingLeader.id;
            recordTeamLeaderChange(
              state,
              team.id,
              oldLeaderName,
              decidingLeader.name,
              phaseLabel,
              'previous leader left the team'
            );
          }
          dissolveTeamIfSingle(
            state,
            team.id,
            phaseLabel,
            'reduced to one member after teammate left'
          );
        }
        if (aliveVPartnersLeaving.length >= 2) {
          const newTeamId = nextId('team');
          const leaderPick = aliveVPartnersLeaving.reduce((best, cur) =>
            cur.initialCha > best.initialCha ? cur : best
          );
          const newTeam: TeamState = {
            id: newTeamId,
            leaderId: leaderPick.id,
            memberIds: aliveVPartnersLeaving.map((p) => p.id),
            location: aliveVPartnersLeaving[0].location,
            trap: null,
          };
          state.teams[newTeamId] = newTeam;
          for (const p of aliveVPartnersLeaving) p.teamId = newTeamId;
          recordTeamFormed(
            state,
            newTeam,
            phaseLabel,
            `left together after ${victim.name} was executed`
          );
        } else {
          aliveVPartnersLeaving[0].teamId = null;
        }
        markBetrayalBlacklist(
          aliveVPartnersLeaving.map((p) => p.id),
          remainingTeamSide.map((m) => m.id),
          state,
          { reasonAToB: `executing ${victim.name}` }
        );
        const partnerDest = relocateFleeingFromCornucopia(state, aliveVPartnersLeaving);
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `Grief-stricken and furious over ${victim.name}'s execution, ${formatTributeNames(aliveVPartnersLeaving)} ${pv(aliveVPartnersLeaving, 'leaves', 'leave')} the team${partnerDest ? ` and ${pv(aliveVPartnersLeaving, 'heads', 'head')} for ${partnerDest}` : ''}.`,
          involvedIds: [...aliveVPartnersLeaving.map((p) => p.id), victim.id],
        });
      }

      onLootBodies?.(
        remainingTeamSide.filter((m) => m.alive),
        [...deadInFight, ...unbelievedSide]
      );
      if (state.teams[team.id]) {
        dissolveTeamIfSingle(state, team.id, phaseLabel);
      }
      return undefined;
    }
  };

  // CASE A: Both sides have at least 1 living member after the fight (downed but not finished off)
  if (aliveAttackers.length > 0 && aliveVictims.length > 0) {
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `Hearing the commotion, ${formatTributeNames(aliveBystanders)} ${pv(aliveBystanders, 'rushes', 'rush')} over before anyone can finish the fight and ${pv(aliveBystanders, 'demands', 'demand')} to know what happened! Both ${formatTributeNames(aliveAttackers)} and ${victim.name} claim the other attacked first.`,
      involvedIds: [
        ...aliveBystanders.map((b) => b.id),
        ...aliveAttackers.map((a) => a.id),
        victim.id,
      ],
    });

    let victimConvinced = 0;
    let attackerConvinced = 0;

    for (const ally of aliveBystanders) {
      if (
        victimPartnersBeforeFight.some((p) => p.id === ally.id) &&
        !distrustsForUnbelievedAffair(ally, victim.id)
      ) {
        // Romantic partner of the victim is guaranteed to believe them
        victimConvinced += 1;
      } else {
        const victimProb = distrustsForUnbelievedAffair(ally, victim.id)
          ? 0
          : Math.min(
              1,
              getPersuasionProbability(
                victim.cha,
                state.config.persuasionRateMultiplier
              ) * 2
            );
        const trustedAttackers = aliveAttackers.filter(
          (a) => !distrustsForUnbelievedAffair(ally, a.id)
        );
        const attackerProb =
          trustedAttackers.length > 0
            ? getPersuasionProbability(
                Math.max(...trustedAttackers.map((a) => a.cha)),
                state.config.persuasionRateMultiplier
              ) * 0.5
            : 0;
        if (victimProb > 0 && rollChance(victimProb)) victimConvinced += 1;
        if (attackerProb > 0 && rollChance(attackerProb)) attackerConvinced += 1;
      }
    }

    // Ties go to the victim
    const victimBelieved = victimConvinced >= attackerConvinced;
    if (victimBelieved) {
      recordSuccessfulPersuasion(victim, 'Convinced teammates of innocence after a sleep ambush');
      clearEventHatredForBelieved(aliveVictims);
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `After hearing both sides, the team believes ${victim.name} and turns on ${formatTributeNames(aliveAttackers)}.`,
        involvedIds: [victim.id, ...aliveAttackers.map((a) => a.id)],
      });
      return resolveUnbelievedVerdict(aliveAttackers, aliveVictims, false);
    } else {
      recordSuccessfulPersuasion(
        aliveAttackers[0],
        'Convinced teammates to blame a sleep-ambush victim'
      );
      recordBadDeed(
        aliveAttackers[0],
        victim,
        `Blamed sleep-ambush victim ${victim.name} to the team`
      );
      clearEventHatredForBelieved(aliveAttackers);
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `After hearing both sides, the team believes ${formatTributeNames(aliveAttackers)} and blames ${victim.name} for starting the fight.`,
        involvedIds: [...aliveAttackers.map((a) => a.id), victim.id],
      });
      return resolveUnbelievedVerdict(aliveVictims, aliveAttackers, true);
    }
  }

  // CASE B: One side is completely dead after the fight -> only surviving side persuades allies
  const survivorIsVictim = aliveVictims.length > 0;
  const survivors = survivorIsVictim ? aliveVictims : aliveAttackers;

  logs.push({
    id: nextId('log'),
    category: 'social',
    text: `Hearing the struggle, ${formatTributeNames(aliveBystanders)} ${pv(aliveBystanders, 'rushes', 'rush')} over to find ${formatTributeNames(deadInFight)} dead and ${formatTributeNames(survivors)} standing over the scene, demanding to know what happened.`,
    involvedIds: [
      ...aliveBystanders.map((b) => b.id),
      ...survivors.map((s) => s.id),
      ...deadInFight.map((d) => d.id),
    ],
  });

  let convinced = 0;
  let notConvinced = 0;
  for (const ally of aliveBystanders) {
    const trustedSurvivors = survivors.filter(
      (s) => !distrustsForUnbelievedAffair(ally, s.id)
    );
    if (trustedSurvivors.length === 0) {
      notConvinced += 1;
    } else if (
      survivorIsVictim &&
      victimPartnersBeforeFight.some((p) => p.id === ally.id)
    ) {
      convinced += 1;
    } else {
      const trustedCha = Math.max(...trustedSurvivors.map((s) => s.cha));
      const prob = survivorIsVictim
        ? Math.min(
            1,
            getPersuasionProbability(
              trustedCha,
              state.config.persuasionRateMultiplier
            ) * 2
          )
        : getPersuasionProbability(
            trustedCha,
            state.config.persuasionRateMultiplier
          );
      if (rollChance(prob)) convinced += 1;
      else notConvinced += 1;
    }
  }

  // Believed if convinced >= notConvinced (ties go to believed)
  const believed = convinced >= notConvinced;
  if (believed) {
    recordSuccessfulPersuasion(
      survivors[0],
      'Convinced teammates of self-defense after a deadly midnight clash'
    );
    if (!survivorIsVictim) {
      recordBadDeed(
        survivors[0],
        aliveBystanders,
        'Deceived teammates after ambushing a sleeping ally'
      );
    }
    clearEventHatredForBelieved(survivors);
    const sNames = formatTributeNames(survivors);
    const sSubj = survivors.length > 1 ? 'they' : getPronouns(survivors[0]).subj;
    const sObj = survivors.length > 1 ? 'them' : getPronouns(survivors[0]).obj;
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `${sNames} ${pv(survivors, 'convinces', 'convince')} the team that ${sSubj} acted in self-defense, and the team allows ${sObj} to stay.`,
      involvedIds: [...survivors.map((s) => s.id), ...aliveBystanders.map((b) => b.id)],
    });
    if (deadInFight.length > 0 && state.teams[team.id]) {
      onLootBodies?.(getTeamMembers(state, team.id), deadInFight);
    }
    return undefined;
  } else {
    logs.push({
      id: nextId('log'),
      category: 'social',
      text: `The team refuses to believe ${formatTributeNames(survivors)}'s story.`,
      involvedIds: [...survivors.map((s) => s.id), ...aliveBystanders.map((b) => b.id)],
    });
    return resolveUnbelievedVerdict(survivors, [], survivorIsVictim);
  }
}

export function processNightBetrayalForTeam(
  state: EngineState,
  team: TeamState,
  dayNumber: number,
  logs: LogEntry[],
  phaseLabel: string,
  onCombatTrigger: (
    partyA: TributeState[],
    partyB: TributeState[],
    isMutiny: boolean,
    opts?: { interruptBeforeFinish?: boolean }
  ) => void,
  onLootBodies?: (winners: TributeState[], losers: TributeState[]) => void,
  onChaseTrigger?: (runners: TributeState[], fighters: TributeState[]) => void
): void {
  if (
    state.comicWorldState?.blackestNightActive ||
    team.id === 'coalition_of_light' ||
    team.id === 'star_squad_rebellion' ||
    isCapitolSiegeMode(state) ||
    (isGreenLanternCorpsTeamsMode(state) && team.id.startsWith('gl_corps_'))
  ) return;
  const betrayalMult =
    state.config.betrayalRateMultiplier * (state.isBloodMoon ? 2 : 1);
  if (betrayalMult <= 0) return;

  const members = getTeamMembers(state, team.id);
  if (members.length < 2) return;

  const initialMemberIds = members.map((m) => m.id);
  const betrayalCountBefore = state.betrayalHistory.length;
  const deathLogCountBefore = state.deathLog.length;
  const betrayalPartnerIdsByIdx = new Map<number, string[]>();
  const tagLatestBetrayalPartners = (partners: TributeState[]) => {
    if (partners.length > 0 && state.betrayalHistory.length > betrayalCountBefore) {
      betrayalPartnerIdsByIdx.set(
        state.betrayalHistory.length - 1,
        partners.map((p) => p.id)
      );
    }
  };
  let recordedSplitFactions: { label: string; memberNames: string[] }[] | undefined;

  try {
    const hateBetrayalBonusOn = isHateBetrayalEnabled(state);
    // Prioritize members sharing a team with someone who killed their romantic partner so their
    // guaranteed betrayal always runs first; otherwise only one betrayal attempt per team per night.
    const vendettaMembers = hateBetrayalBonusOn
      ? members
          .filter((m) => getLoverKillersOnTeam(m, members).length > 0)
          .sort(() => Math.random() - 0.5)
      : [];
    const nonVendettaMembers = hateBetrayalBonusOn
      ? members
          .filter((m) => getLoverKillersOnTeam(m, members).length === 0)
          .sort(() => Math.random() - 0.5)
      : [...members].sort(() => Math.random() - 0.5);
    const orderedMembers = [...vendettaMembers, ...nonVendettaMembers];

    const hasRemainingWidowVendetta = (afterIndex: number): boolean => {
      if (!hateBetrayalBonusOn) return false;
      if (!state.teams[team.id]) return false;
      const aliveNow = getTeamMembers(state, team.id);
      if (aliveNow.length < 2) return false;
      for (let idx = afterIndex + 1; idx < orderedMembers.length; idx++) {
        const candidate = orderedMembers[idx];
        if (
          candidate.alive &&
          !isCriticallyIncapacitated(state, candidate) &&
          candidate.teamId === team.id &&
          getLoverKillersOnTeam(candidate, aliveNow).length > 0
        ) {
          return true;
        }
      }
      return false;
    };

    for (let actorIdx = 0; actorIdx < orderedMembers.length; actorIdx++) {
      const actor = orderedMembers[actorIdx];
      if (!actor.alive || isCriticallyIncapacitated(state, actor) || actor.teamId !== team.id) {
        continue;
      }

      const currentMembers = getTeamMembers(state, team.id);
      if (currentMembers.length < 2) break;

      const loverKillersOnTeam = actor.isBlackLanternMinion
        ? []
        : getLoverKillersOnTeam(actor, currentMembers);
      const hasLoverKillerOnTeam = hateBetrayalBonusOn && loverKillersOnTeam.length > 0;
      const loverKillerIds = new Set(loverKillersOnTeam.map((m) => m.id));

      const hasBountiedTeammate = currentMembers.some(
        (m) => m.id !== actor.id && m.alive && m.hasCapitolBounty
      );
      const actorBetrayalMult =
        (isSuperEvil(actor) ? betrayalMult * 1.5 : betrayalMult) *
        (hasBountiedTeammate ? 2 : 1);
      const betrayalChance = hasLoverKillerOnTeam
        ? 1
        : getNightBetrayalChance(
            actor,
            currentMembers,
            dayNumber,
            actorBetrayalMult,
            team.leaderId,
            state
          );
      if (betrayalChance <= 0 || !rollChance(betrayalChance)) continue;

      if (state.config.arenaThemeId === 'arctic_station' && !isUnexposedThing(actor)) {
        const actorExposureMult = getArcticThingExposureMultiplier(state, actor);
        const thingTellWeight = 0.25 + actorExposureMult * 0.65;
        const sortedSuspects = currentMembers
          .filter((m) => m.id !== actor.id)
          .sort((a, b) => {
            const scoreA =
              getDirectedArcticSuspicion(actor, a) +
              (isUnexposedThing(a) ? thingTellWeight : 0) +
              (doesHate(actor, a.id) ? 1.5 : 0) -
              (isArcticClearedHuman(a, dayNumber) ? 4.5 : 0) +
              (Math.random() - 0.5) * 2.4;
            const scoreB =
              getDirectedArcticSuspicion(actor, b) +
              (isUnexposedThing(b) ? thingTellWeight : 0) +
              (doesHate(actor, b.id) ? 1.5 : 0) -
              (isArcticClearedHuman(b, dayNumber) ? 4.5 : 0) +
              (Math.random() - 0.5) * 2.4;
            return scoreB - scoreA;
          });
        const topSuspect = sortedSuspects[0];
        if (state.arcticStats && topSuspect) {
          if (isUnexposedThing(topSuspect)) {
            state.arcticStats.paranoiaBetrayalsOnThings =
              (state.arcticStats.paranoiaBetrayalsOnThings ?? 0) + 1;
          } else {
            state.arcticStats.paranoiaBetrayalsOnHumans =
              (state.arcticStats.paranoiaBetrayalsOnHumans ?? 0) + 1;
          }
        }
        const suspectNames = sortedSuspects
          .slice(0, 2)
          .map((m) => m.name)
          .join(' or ');
        logs.push({
          id: nextId('log'),
          category: 'betrayal',
          text: `Consumed by Outpost 31 paranoia in the dark, ${actor.name} snaps—convinced ${suspectNames || 'a teammate'} has been replaced by a Thing and deciding to strike first!`,
          involvedIds: [actor.id, ...(topSuspect ? [topSuspect.id] : [])],
          betrayerIds: [actor.id],
        });
      }

      const actorLogStartIdx = logs.length;
      const actorBetrayalStartIdx = state.betrayalHistory.length;
      let actorJoiningPartnerIds: string[] = [];
      try {
    const profile = getBetrayalProfile(actor, currentMembers, team.leaderId, state);

    const actorPartnersOnTeam = getLivingPartners(state, actor).filter((p) =>
      currentMembers.some((m) => m.id === p.id)
    );
    // In groups > 2, a tribute can only betray a current romantic partner if that partner
    // was previously part of infidelity against them (or believed to be) or killed a lover.
    const protectedPartners = actorPartnersOnTeam.filter(
      (p) => !hasAffairGrudgeAgainst(actor, p.id) && !loverKillerIds.has(p.id)
    );
    // Blood Oath / Protective Pact partner on the same team (in groups of 3+):
    // 1) Very likely (~88%) to join actor as an accomplice in betraying OTHER allies!
    // 2) Even if not joining, actor is MUCH less likely (90% less likely) to betray their Blood Oath partner.
    const bloodOathAllyOnTeam = getLivingBloodOathPartnerOnTeam(
      state,
      actor,
      currentMembers
    );
    const bloodOathAllyProtectedOrJoining = Boolean(
      bloodOathAllyOnTeam &&
        !loverKillerIds.has(bloodOathAllyOnTeam.id) &&
        currentMembers.length >= 3 &&
        (rollChance(BLOOD_OATH_ACCOMPLICE_JOIN_CHANCE) ||
          !rollChance(BLOOD_OATH_BETRAYAL_MULTIPLIER))
    );
    if (
      bloodOathAllyOnTeam &&
      bloodOathAllyProtectedOrJoining &&
      !protectedPartners.some((p) => p.id === bloodOathAllyOnTeam.id)
    ) {
      protectedPartners.push(bloodOathAllyOnTeam);
    }
    const reviverAllyOnTeam = actor.revivedById
      ? currentMembers.find((m) => m.alive && m.id === actor.revivedById && !loverKillerIds.has(m.id))
      : undefined;
    if (
      reviverAllyOnTeam &&
      !protectedPartners.some((p) => p.id === reviverAllyOnTeam.id) &&
      !rollChance(0.12)
    ) {
      protectedPartners.push(reviverAllyOnTeam);
    }
    const protectedPartnerIds = new Set(protectedPartners.map((p) => p.id));
    const getAliveProtectedPartners = (excludeId?: string) =>
      protectedPartners.filter((p) => p.alive && p.id !== excludeId);
    const protectedDistrictAlly = getProtectedSameDistrictPartner(
      state,
      actor,
      currentMembers
    );
    const isProtectedFromActor = (id: string) =>
      !loverKillerIds.has(id) &&
      (protectedPartnerIds.has(id) || id === protectedDistrictAlly?.id);
    const hasNonPartnerDistrictAlly = Boolean(
      protectedDistrictAlly &&
        !protectedPartnerIds.has(protectedDistrictAlly.id) &&
        !loverKillerIds.has(protectedDistrictAlly.id)
    );

    // Group of 2 betrayal
    if (currentMembers.length === 2) {
      const other = currentMembers.find((m) => m.id !== actor.id)!;
      if (isProtectedFromActor(other.id)) continue;
      const ap = getPronouns(actor);
      const isPartner = isInRomanceWith(actor, other);

      // Good tribute with an evil leader (who isn't hating them or cheated on): slip away and leave the team
      if (
        !hasLoverKillerOnTeam &&
        !profile.fullBetrayalAllowed &&
        (profile.goodHasEvilLeader || profile.goodHatesLeader) &&
        (!doesHate(actor, other.id) || rollChance(0.5))
      ) {
        delete state.teams[team.id];
        endTeamRecord(state, team.id, phaseLabel, `${actor.name} ran away from the team`);
        actor.teamId = null;
        other.teamId = null;
        markBetrayalBlacklist([actor.id], [other.id], state, {
          reasonBToA: 'running away from the team',
        });
        handleLeftBehindRomanticPartnersOnDeparture(
          state,
          [actor],
          [other],
          logs,
          phaseLabel,
          'running away from the team without them'
        );
        if (other.criticalInjuries.length > 0) {
          recordBadDeed(actor, other, `Abandoned wounded ally ${other.name} in the night`);
        }
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${actor.name} quietly slips away from ${other.name} in the night and leaves the team. ${other.name} holds a grudge over being abandoned.`,
          involvedIds: [actor.id, other.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'run_away',
          summary: `${actor.name} ran away from ${other.name}'s team in the night.`,
          targets: [other],
        });
        const fleeDest = relocateFleeingFromCornucopia(state, [actor]);
        if (fleeDest) {
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name} leaves ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} for ${fleeDest}.`,
            involvedIds: [actor.id],
          });
        }
        break;
      }

      const otherRef = formatBetrayalTargetRef(actor, other, actor.loverId);
      const otherSummaryLabel = formatBetrayalTargetRef(
        actor,
        other,
        actor.loverId,
        'teammate'
      );
      const duoContextNote = buildBetrayalContextNote(state, actor, [other], {
        mentionPartnerInline: true,
      });
      // Check poison betrayal if actor has biome poison doses & other has >= 1 lb food
      if (actor.nightlockBerries > 0 && other.treatedFood + other.untreatedFood >= 1) {
        const bHazards = getArenaTheme(state.config.arenaThemeId).hazards;
        const pFull = bHazards.poisonBerriesName;
        const pShort = bHazards.poisonShortName;
        actor.nightlockBerries -= 1;
        const duoPoisonLines = [
          `${actor.name} secretly slips crushed ${pFull} into ${otherRef}'s food. ${other.name} dies swiftly after taking a bite.`,
          `${actor.name} mixes lethal ${pShort} into ${otherRef}'s meal while ${getPronouns(other).subj} ${v(other, 'looks', 'look')} away; ${other.name} collapses dead moments after eating.`,
          `Feigning loyalty, ${actor.name} hands ${otherRef} rations laced with ${pFull}—${other.name} never takes a second bite.`,
          `${actor.name} spikes ${otherRef}'s evening rations with ${pFull}, watching coldly as ${other.name} falls lifeless seconds later.`,
        ];
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: pickRandom(duoPoisonLines) + duoContextNote,
          involvedIds: [actor.id, other.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'nightlock_poison',
          summary: `${actor.name} poisoned ${otherSummaryLabel} with ${pFull}.`,
          targets: [other],
        });
        killTribute(
          state,
          other,
          `poisoned with ${pFull} by ${actor.name}`,
          phaseLabel,
          logs,
          actor.id,
          false,
          'betrayed'
        );
      } else if (rollChance(0.2)) {
        // 20% chance the sleeping ally wakes up and fights back!
        recordedSplitFactions = resolveSleepMurderWakeUpAndTrial(
          state,
          team,
          actor,
          other,
          [],
          currentMembers,
          logs,
          phaseLabel,
          onCombatTrigger,
          onLootBodies,
          duoContextNote
        );
      } else {
        const op = getPronouns(other);
        const sleepMurderLines = isPartner
          ? [
              `${actor.name} turns on ${otherRef} in the dead of night, murdering ${op.obj} while ${op.subj} ${v(other, 'sleeps', 'sleep')}.`,
              `Waiting until ${other.name} drifts off, ${actor.name} betrays ${otherRef} in the darkness and kills ${op.obj} in cold blood.`,
              `${actor.name} breaks ${ap.poss} pact in the quiet hours before dawn, turning on ${otherRef} and striking ${op.obj} down in ${op.poss} sleep.`,
              `Seizing the moment while ${other.name} rests unguarded, ${actor.name} betrays and kills ${otherRef} silently in the night.`,
            ]
          : [
              `${actor.name} turns on ${other.name} in the dead of night, murdering ${op.obj} while ${op.subj} ${v(other, 'sleeps', 'sleep')}.`,
              `Waiting until ${other.name} drifts off, ${actor.name} creeps over in the darkness and kills ${op.obj} in cold blood.`,
              `${actor.name} breaks ${ap.poss} pact in the quiet hours before dawn, striking ${other.name} down in ${op.poss} sleep.`,
              `Seizing the moment while ${other.name} rests unguarded, ${actor.name} betrays and kills ${op.obj} silently in the night.`,
            ];
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: pickRandom(sleepMurderLines) + duoContextNote,
          involvedIds: [actor.id, other.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'sleep_murder',
          summary: `${actor.name} murdered ${otherSummaryLabel} while ${op.subj} slept.`,
          targets: [other],
        });
        killTribute(
          state,
          other,
          `betrayed and murdered at night by ${actor.name}`,
          phaseLabel,
          logs,
          actor.id,
          false,
          'betrayed'
        );
      }
      if (actor.alive && !other.alive) {
        onLootBodies?.([actor], [other]);
      }
      break;
    }

    // Nightlock poisoning check for teams > 2 (only when full betrayal is permitted)
    const everyoneHasFood = currentMembers.every(
      (m) => m.treatedFood + m.untreatedFood >= 1
    );
    if (
      profile.fullBetrayalAllowed &&
      !hasNonPartnerDistrictAlly &&
      actor.nightlockBerries > 0 &&
      everyoneHasFood
    ) {
      actor.nightlockBerries -= 1;
      const targets = currentMembers.filter(
        (m) => m.id !== actor.id && !isProtectedFromActor(m.id)
      );
      if (targets.length === 0) continue;

      let caught = false;
      for (const observer of targets) {
        if (!rollChance(getEffectiveStealthProbability(actor, observer))) {
          caught = true;
          break;
        }
      }

      const poisonContextNote = buildBetrayalContextNote(state, actor, targets);
      const teamPoisonHazards = getArenaTheme(state.config.arenaThemeId).hazards;
      const teamPoisonFull = teamPoisonHazards.poisonBerriesName;
      const teamPoisonShort = teamPoisonHazards.poisonShortName;

      const aliveProtectedForPoison = getAliveProtectedPartners();
      if (!caught) {
        const poisoners = [actor, ...aliveProtectedForPoison];
        const deathNote =
          targets.length === 1
            ? `${targets[0].name} dies in moments.`
            : `All ${targets.length} die in moments.`;
        logs.push({
          id: nextId('log'),
          category: 'social',
          text:
            pickRandom([
              `${formatTributeNames(poisoners)} silently ${pv(poisoners, 'laces', 'lace')} ${formatTributeNames(targets)}'s rations with ${teamPoisonFull}. ${deathNote}`,
              `Under cover of darkness, ${formatTributeNames(poisoners)} ${pv(poisoners, 'poisons', 'poison')} ${formatTributeNames(targets)}'s food supply with ${teamPoisonShort}. ${deathNote}`,
              `${formatTributeNames(poisoners)} ${pv(poisoners, 'slips', 'slip')} deadly ${teamPoisonShort} into ${formatTributeNames(targets)}'s evening meal without a trace. ${deathNote}`,
            ]) + poisonContextNote,
          involvedIds: [...poisoners.map((p) => p.id), ...targets.map((t) => t.id)],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'nightlock_poison',
          summary: `${formatTributeNames(poisoners)} poisoned ${formatTributeNames(targets)} with ${teamPoisonFull}.`,
          targets,
        });
        tagLatestBetrayalPartners(aliveProtectedForPoison);
        const poisonBlockedMournerIds = poisoners.map((p) => p.id);
        for (const victim of targets) {
          killTribute(
            state,
            victim,
            `poisoned with ${teamPoisonFull} by ${actor.name}`,
            phaseLabel,
            logs,
            actor.id,
            false,
            'betrayed',
            undefined,
            poisonBlockedMournerIds
          );
          recordBetrayalPersonalKill(state, actor, victim, logs);
        }
        const poisonLooters = poisoners.filter((t) => t.alive);
        onLootBodies?.(poisonLooters, targets);
        break;
      } else if (aliveProtectedForPoison.length > 0) {
        // Caught while having loyal romantic partner(s) -> turns into combat rather than execution
        const rebels = [actor, ...aliveProtectedForPoison];
        const rebelIds = new Set(rebels.map((r) => r.id));
        const loyalists = currentMembers.filter((m) => !rebelIds.has(m.id));
        const poisonLeader = state.tributes[team.leaderId];
        if (poisonLeader && !rebelIds.has(poisonLeader.id)) {
          applyExecutionOrderHatreds(poisonLeader, rebels, loyalists, true);
        }
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${actor.name} is caught trying to poison the camp's food with ${teamPoisonShort}! ${formatTributeNames(aliveProtectedForPoison)} ${pv(aliveProtectedForPoison, 'leaps', 'leap')} to ${actor.name}'s defense as fighting breaks out.${poisonContextNote}`,
          involvedIds: rebels.map((r) => r.id),
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'nightlock_caught',
          summary: `${actor.name} was caught trying to poison ${formatTributeNames(targets)}, and ${formatTributeNames(aliveProtectedForPoison)} defended ${getPronouns(actor).obj} in battle.`,
          targets,
        });
        tagLatestBetrayalPartners(aliveProtectedForPoison);
        recordedSplitFactions = [
          { label: 'Betrayer Faction', memberNames: rebels.map((r) => r.name) },
          { label: 'Loyalist Faction', memberNames: loyalists.map((l) => l.name) },
        ];
        splitOffSubteam(
          state,
          team,
          rebels,
          loyalists,
          phaseLabel,
          'split off after poisoning attempt',
          { reasonBToA: (b) => `trying to kill ${getPronouns(b).obj}` }
        );
        onCombatTrigger(rebels, loyalists, true);
        break;
      } else {
        const loyalists = currentMembers.filter((m) => m.id !== actor.id);
        const poisonLeader = state.tributes[team.leaderId];
        if (!canRestrainForExecution(loyalists.length, 1)) {
          if (poisonLeader && poisonLeader.id !== actor.id) {
            applyExecutionOrderHatreds(poisonLeader, [actor], loyalists, true);
          }
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name} is caught slipping ${teamPoisonFull} into the team's food! ${getPronouns(actor).poss[0].toUpperCase() + getPronouns(actor).poss.slice(1)} allies try to execute ${getPronouns(actor).obj}, but without enough members to restrain ${getPronouns(actor).obj}, a fight erupts!${poisonContextNote}`,
            involvedIds: [actor.id, ...loyalists.map((l) => l.id)],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'nightlock_caught',
            summary: `${actor.name} was caught trying to poison ${formatTributeNames(targets)} and fought back against execution.`,
            targets,
          });
          recordedSplitFactions = [
            { label: 'Betrayer', memberNames: [actor.name] },
            { label: 'Loyalist Faction', memberNames: loyalists.map((l) => l.name) },
          ];
          splitOffSubteam(
            state,
            team,
            [actor],
            loyalists,
            phaseLabel,
            'fought back after poisoning attempt',
            { reasonBToA: (b) => `trying to kill ${getPronouns(b).obj}` }
          );
          onCombatTrigger([actor], loyalists, true);
          break;
        }
        if (poisonLeader && poisonLeader.id !== actor.id) {
          applyExecutionOrderHatreds(poisonLeader, [actor], loyalists, false);
        }
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${actor.name} is caught slipping ${teamPoisonFull} into the team's food and is immediately executed by ${getPronouns(actor).poss} allies.${poisonContextNote}`,
          involvedIds: [actor.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'nightlock_caught',
          summary: `${actor.name} was caught trying to poison ${formatTributeNames(targets)} and was executed by the team.`,
          targets,
        });
        const leader = state.tributes[team.leaderId];
        killTribute(
          state,
          actor,
          `executed by ${getPronouns(actor).poss} team after a failed poisoning`,
          phaseLabel,
          logs,
          leader && leader.id !== actor.id ? leader.id : undefined,
          false,
          'executed after betrayal plot'
        );
        onLootBodies?.(getTeamMembers(state, team.id), [actor]);
        if (!hasRemainingWidowVendetta(actorIdx)) break;
        continue;
      }
    }

    // Choose betrayal action
    const isLeader = team.leaderId === actor.id;
    const teamLeaderObj = state.tributes[team.leaderId] ?? currentMembers[0];
    // Smart betrayal type restrictions:
    // 1. If a target + their romantic partners on the team outnumber everyone else on the team,
    //    do NOT attempt a mutiny or convincing the team to cast out / execute that target.
    // 2. If the team leader is in a romance with the target, do NOT attempt to convince the team
    //    to cast out or execute that target.
    const isTargetRomanticBlocMajority = (cand: TributeState): boolean => {
      const blocCount =
        1 +
        currentMembers.filter(
          (m) => m.id !== cand.id && isActiveRomanticPartner(m, cand)
        ).length;
      return blocCount > currentMembers.length - blocCount;
    };
    const isValidConvinceTarget = (m: TributeState): boolean => {
      if (m.id === actor.id || isProtectedFromActor(m.id)) return false;
      if (!isLeader && m.id === team.leaderId) return false;
      if (isTargetRomanticBlocMajority(m)) return false;
      if (!isLeader && teamLeaderObj && isActiveRomanticPartner(teamLeaderObj, m)) {
        return false;
      }
      return true;
    };

    type BetrayAction =
      | 'convince_kill'
      | 'convince_kick'
      | 'kill_and_run'
      | 'kill_all'
      | 'mutiny'
      | 'run_away';
    const hasConvinceTarget = currentMembers.some(isValidConvinceTarget);
    const hatedKillablePool = currentMembers.filter(
      (m) =>
        m.id !== actor.id &&
        !isProtectedFromActor(m.id) &&
        doesHate(actor, m.id)
    );
    const hatedKickablePool = currentMembers.filter(
      (m) => isValidConvinceTarget(m) && doesHate(actor, m.id)
    );
    const canMutiny =
      state.config.teamMutiniesEnabled !== false &&
      state.config.autoDistrictTeamsMode !== 'permanent' &&
      !isLeader &&
      !isProtectedFromActor(team.leaderId) &&
      !(teamLeaderObj && isTargetRomanticBlocMajority(teamLeaderObj));
    const canLeaveTeamWithoutAbandoningDistrictPartner = !hasNonPartnerDistrictAlly;

    const weights: { action: BetrayAction; weight: number }[] = [];
    if (hasLoverKillerOnTeam) {
      // Guaranteed betrayal MUST include the person who killed actor's romantic partner as a target;
      // any vote to remove them is always a vote to execute (never kick) regardless of morality.
      const hasLoverKillerConvinceTarget = loverKillersOnTeam.some(isValidConvinceTarget);
      const leaderIsLoverKiller = loverKillerIds.has(team.leaderId);
      if (canLeaveTeamWithoutAbandoningDistrictPartner) {
        weights.push({ action: 'kill_and_run', weight: 1 });
      }
      if (hasLoverKillerConvinceTarget) {
        weights.push({ action: 'convince_kill', weight: 1 });
      }
      if (
        profile.fullBetrayalAllowed &&
        actor.courage !== 'cowardly' &&
        !hasNonPartnerDistrictAlly &&
        currentMembers.some((m) => m.id !== actor.id && !isProtectedFromActor(m.id))
      ) {
        weights.push({
          action: 'kill_all',
          weight: actor.courage === 'neutral' ? 0.5 : 1,
        });
      }
      const mutinyWeight = teamLeaderObj?.hasCapitolBounty ? 3.2 : 2.2;
      if (canMutiny && leaderIsLoverKiller) {
        weights.push({ action: 'mutiny', weight: mutinyWeight });
      }
    } else if (!profile.fullBetrayalAllowed) {
      // Good tribute with restricted betrayal options
      const mutinyWeight = teamLeaderObj?.hasCapitolBounty ? 3.2 : 2.2;
      if (profile.goodHasEvilLeader || profile.goodHatesLeader) {
        if (canMutiny) weights.push({ action: 'mutiny', weight: mutinyWeight });
        if (
          canLeaveTeamWithoutAbandoningDistrictPartner &&
          team.leaderId !== protectedDistrictAlly?.id
        ) {
          weights.push({ action: 'run_away', weight: 1 });
        }
        if (
          canLeaveTeamWithoutAbandoningDistrictPartner &&
          hatedKillablePool.length > 0
        ) {
          weights.push({ action: 'kill_and_run', weight: 1 });
        }
      }
      if (profile.goodHatesNonLeader && hatedKickablePool.length > 0) {
        weights.push({ action: 'convince_kick', weight: 1 });
      }
    } else {
      if (
        canLeaveTeamWithoutAbandoningDistrictPartner &&
        currentMembers.some((m) => m.id !== actor.id && !isProtectedFromActor(m.id))
      ) {
        weights.push({ action: 'kill_and_run', weight: 1 });
      }
      if (hasConvinceTarget) {
        if (profile.eff === 'neutral') {
          weights.push({ action: 'convince_kick', weight: 0.5 });
          weights.push({ action: 'convince_kill', weight: 0.5 });
        } else {
          weights.push({ action: 'convince_kill', weight: 1 });
        }
      }
      if (
        actor.courage !== 'cowardly' &&
        !hasNonPartnerDistrictAlly &&
        currentMembers.some((m) => m.id !== actor.id && !isProtectedFromActor(m.id))
      ) {
        weights.push({
          action: 'kill_all',
          weight: actor.courage === 'neutral' ? 0.5 : 1,
        });
      }
      if (canMutiny) {
        weights.push({
          action: 'mutiny',
          weight: teamLeaderObj?.hasCapitolBounty ? 3.2 : 2.2,
        });
      }
    }

    if (weights.length === 0) continue;

    const totalWeight = weights.reduce((s, w) => s + w.weight, 0);
    let r = Math.random() * totalWeight;
    let chosenAction: BetrayAction = weights[0].action;
    for (const w of weights) {
      r -= w.weight;
      if (r <= 0) {
        chosenAction = w.action;
        break;
      }
    }

    // Helper for choosing target (lover's killer mandatory if present; in Arctic Horror strongly prioritize
    // suspected & actual unexposed Things over cleared humans; otherwise cheaters, exes, & hated tributes)
    const pickTarget = (pool: TributeState[]): TributeState => {
      if (hasLoverKillerOnTeam) {
        const loverKillerPool = pool.filter((m) => loverKillerIds.has(m.id));
        if (loverKillerPool.length > 0) return pickRandom(loverKillerPool);
      }
      if (state.config.arenaThemeId === 'arctic_station' && !isUnexposedThing(actor)) {
        const actorExposureMult = getArcticThingExposureMultiplier(state, actor);
        const thingTellWeight = 0.20 + actorExposureMult * 0.60;
        const weighted = pool.map((m) => {
          const base =
            1.6 +
            getDirectedArcticSuspicion(actor, m) * 0.75 +
            (isUnexposedThing(m) ? thingTellWeight : 0) +
            (doesHate(actor, m.id) ? 2.6 : 0) -
            (isArcticClearedHuman(m, dayNumber) ? 5.0 : 0);
          return { m, w: Math.max(0.4, base) };
        });
        const sumW = weighted.reduce((s, item) => s + item.w, 0);
        let roll = Math.random() * sumW;
        for (const item of weighted) {
          roll -= item.w;
          if (roll <= 0) return item.m;
        }
        return weighted[0].m;
      }
      const priorityTargets = pool.filter(
        (m) =>
          isInvolvedInAffairAgainst(actor, m.id) ||
          actor.dumpedByIds.includes(m.id) ||
          doesHate(actor, m.id)
      );
      if (priorityTargets.length > 0) return pickRandom(priorityTargets);
      return pickRandom(pool);
    };

    if (chosenAction === 'run_away') {
      const leader = state.tributes[team.leaderId] ?? currentMembers[0];
      const partnersJoining = getAliveProtectedPartners(leader.id);
      const leaving = [actor, ...partnersJoining];
      const leavingIds = leaving.map((m) => m.id);
      const remainingIds = currentMembers
        .filter((m) => !leavingIds.includes(m.id))
        .map((m) => m.id);

      const partnerTail =
        partnersJoining.length > 0 ? ` with ${formatTributeNames(partnersJoining)}` : '';
      const leaderReason = doesHate(actor, leader.id)
        ? `because ${getPronouns(actor).subj} ${v(actor, 'hates', 'hate')} ${leader.name}`
        : `refusing to keep following an evil leader like ${leader.name}`;
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${actor.name} sneaks out of camp in the night${partnerTail} and leaves the team, ${leaderReason}. Only ${leader.name} holds a grudge over the departure.`,
        involvedIds: [...leavingIds, leader.id],
      });
      const woundedLeftBehind = currentMembers.filter(
        (m) => !leavingIds.includes(m.id) && m.alive && m.criticalInjuries.length > 0
      );
      if (woundedLeftBehind.length > 0) {
        recordBadDeed(
          actor,
          woundedLeftBehind,
          `Abandoned wounded ${woundedLeftBehind.length === 1 ? 'ally' : 'allies'} (${formatTributeNames(woundedLeftBehind)})`
        );
      }
      recordBetrayal(state, {
        phaseLabel,
        betrayer: actor,
        kind: 'run_away',
        summary: `${actor.name} ran away from ${leader.name}'s team in the night${partnerTail}.`,
        targets: [leader],
      });
      tagLatestBetrayalPartners(partnersJoining);
      actorJoiningPartnerIds = partnersJoining.map((p) => p.id);

      if (state.teams[team.id]) {
        state.teams[team.id].memberIds = remainingIds;
        recordTeamMembershipEvent(
          state,
          team.id,
          'left',
          leaving,
          phaseLabel,
          'ran away from the team'
        );
        dissolveTeamIfSingle(
          state,
          team.id,
          phaseLabel,
          'reduced to one member after teammates ran away'
        );
      }

      if (leaving.length >= 2) {
        const duoId = nextId('team');
        const duoTeam: TeamState = {
          id: duoId,
          leaderId: actor.id,
          memberIds: leavingIds,
          location: actor.location,
          trap: null,
        };
        state.teams[duoId] = duoTeam;
        for (const m of leaving) m.teamId = duoId;
        recordTeamFormed(
          state,
          duoTeam,
          phaseLabel,
          'ran away together from their old team'
        );
      } else {
        actor.teamId = null;
      }

      // Only the leader holds a grudge (unless a romantic partner was left behind)
      markBetrayalBlacklist(leavingIds, [leader.id], state, {
        reasonBToA: 'abandoning the team',
      });
      handleLeftBehindRomanticPartnersOnDeparture(
        state,
        leaving,
        currentMembers.filter((m) => !leavingIds.includes(m.id)),
        logs,
        phaseLabel,
        'running away from the team without them'
      );
      const fleeDest = relocateFleeingFromCornucopia(state, leaving);
      if (fleeDest) {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${formatTributeNames(leaving)} ${pv(leaving, 'leaves', 'leave')} ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} for ${fleeDest}.`,
          involvedIds: leavingIds,
        });
      }
      if (remainingIds.length > 0) {
        recordedSplitFactions = [
          { label: 'Ran Away', memberNames: leaving.map((m) => m.name) },
          {
            label: 'Remaining Team',
            memberNames: remainingIds
              .map((id) => state.tributes[id]?.name)
              .filter((n): n is string => Boolean(n)),
          },
        ];
      }
      break;
    }

    if (chosenAction === 'kill_and_run') {
      const basePool = currentMembers.filter(
        (m) => m.id !== actor.id && !isProtectedFromActor(m.id)
      );
      const pool = hasLoverKillerOnTeam
        ? basePool.filter((m) => loverKillerIds.has(m.id))
        : !profile.fullBetrayalAllowed
        ? basePool.filter((m) => doesHate(actor, m.id))
        : basePool;
      if (pool.length === 0) continue;
      const victim = pickTarget(pool);
      // Loyal romantic partners join automatically; if actor is killing someone their romantic partner had an affair with,
      // that romantic partner has a 50/50 chance to run off with actor vs stay behind (ending the romance and holding a grudge).
      const aliveProtectedForRun: TributeState[] = [];
      for (const p of actorPartnersOnTeam) {
        if (!p.alive || p.id === victim.id) continue;
        const victimHadAffairWithPartner =
          actor.cheatedWithHistory.some(
            (h) =>
              (h.exPartnerId === p.id && h.affairPartnerId === victim.id) ||
              (h.exPartnerId === victim.id && h.affairPartnerId === p.id)
          ) ||
          isSecretAffairPartner(state, p, victim) ||
          (hasAffairGrudgeAgainst(actor, victim.id) &&
            hasAffairGrudgeAgainst(actor, p.id));
        if (victimHadAffairWithPartner) {
          if (rollChance(0.5)) {
            aliveProtectedForRun.push(p);
          }
        } else if (protectedPartnerIds.has(p.id)) {
          aliveProtectedForRun.push(p);
        }
      }
      // Blood Oath / Protective Pact partner joins actor in kill-and-run betrayals against other allies
      if (
        bloodOathAllyOnTeam &&
        bloodOathAllyOnTeam.alive &&
        bloodOathAllyOnTeam.id !== victim.id &&
        protectedPartnerIds.has(bloodOathAllyOnTeam.id) &&
        !aliveProtectedForRun.some((p) => p.id === bloodOathAllyOnTeam.id)
      ) {
        aliveProtectedForRun.push(bloodOathAllyOnTeam);
      }
      const runPartnerIds = new Set(aliveProtectedForRun.map((p) => p.id));

      const remainingIds = currentMembers
        .filter((m) => m.id !== actor.id && !runPartnerIds.has(m.id) && m.id !== victim.id)
        .map((m) => m.id);

      const partnerTail =
        aliveProtectedForRun.length > 0
          ? ` alongside ${formatTributeNames(aliveProtectedForRun)}`
          : '';
      const isPartnerVictim = isInRomanceWith(actor, victim);
      const victimLabel = formatBetrayalTargetRef(
        actor,
        victim,
        actor.loverId,
        'teammate'
      );
      const victimBareOrPartner = formatBetrayalTargetRef(
        actor,
        victim,
        actor.loverId
      );
      const killAndRunNote = buildBetrayalContextNote(state, actor, [victim], {
        mentionPartnerInline: true,
      });

      // 20% chance the sleeping ally wakes up and fights back (with ally persuasion trial if others exist)
      if (rollChance(0.2)) {
        actorJoiningPartnerIds = aliveProtectedForRun.map((p) => p.id);
        recordedSplitFactions = resolveSleepMurderWakeUpAndTrial(
          state,
          team,
          actor,
          victim,
          aliveProtectedForRun,
          currentMembers,
          logs,
          phaseLabel,
          onCombatTrigger,
          onLootBodies,
          killAndRunNote
        );
        break;
      }

      const hasRemainingTeammates = remainingIds.length > 0;
      const killAndRunLines = hasRemainingTeammates
        ? [
            `${actor.name} ambushes and kills ${victimLabel} at night, then flees the alliance${partnerTail}.`,
            `${actor.name} strikes ${victimLabel} down in the dark and bolts from camp before the rest can react${partnerTail}.`,
            `In a sudden act of treachery, ${actor.name} murders ${victimBareOrPartner} under cover of night and abandons the team${partnerTail}.`,
            `${actor.name} kills ${isPartnerVictim ? victimBareOrPartner : `an unsuspecting ${victim.name}`} after dark and vanishes into the night${partnerTail}.`,
          ]
        : [
            `${actor.name} ambushes and kills ${victimLabel} at night${partnerTail}.`,
            `${actor.name} strikes ${victimLabel} down in the dark${partnerTail}, leaving no other members of the old alliance standing.`,
            `In a sudden act of treachery, ${actor.name} murders ${victimBareOrPartner} under cover of night${partnerTail}.`,
            `${actor.name} betrays and kills ${isPartnerVictim ? victimBareOrPartner : `an unsuspecting ${victim.name}`} after dark${partnerTail}.`,
          ];
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: pickRandom(killAndRunLines) + killAndRunNote,
        involvedIds: [actor.id, victim.id, ...aliveProtectedForRun.map((p) => p.id)],
      });

      recordBetrayal(state, {
        phaseLabel,
        betrayer: actor,
        kind: 'kill_and_run',
        summary: hasRemainingTeammates
          ? `${actor.name} ambushed and killed ${victimLabel} and fled the team${aliveProtectedForRun.length > 0 ? ` with ${formatTributeNames(aliveProtectedForRun)}` : ''}.`
          : `${actor.name} ambushed and killed ${victimLabel}${aliveProtectedForRun.length > 0 ? ` alongside ${formatTributeNames(aliveProtectedForRun)}` : ''}.`,
        targets: [victim],
      });
      tagLatestBetrayalPartners(aliveProtectedForRun);

      const betrayerGroupIds = [actor.id, ...aliveProtectedForRun.map((p) => p.id)];
      killTribute(
        state,
        victim,
        `betrayed and killed by ${actor.name}`,
        phaseLabel,
        logs,
        actor.id,
        false,
        'betrayed',
        hasRemainingTeammates ? betrayerGroupIds : undefined,
        betrayerGroupIds
      );
      recordBetrayalPersonalKill(state, actor, victim, logs);

      const fleeingMembers = [
        actor,
        ...aliveProtectedForRun.filter((p) => p.alive),
      ];
      let newDuoId: string | null = null;
      if (hasRemainingTeammates) {
        // Remove actor (and loyal romantic partner(s) if any) from team
        const fleeingIdSet = new Set(fleeingMembers.map((m) => m.id));
        if (state.teams[team.id]) {
          state.teams[team.id].memberIds = state.teams[team.id].memberIds.filter(
            (id) => !fleeingIdSet.has(id)
          );
          recordTeamMembershipEvent(
            state,
            team.id,
            'left',
            fleeingMembers,
            phaseLabel,
            'fled after betrayal'
          );
          dissolveTeamIfSingle(
            state,
            team.id,
            phaseLabel,
            'reduced to one member after betrayal'
          );
        }

        if (fleeingMembers.length >= 2) {
          const duoId = nextId('team');
          newDuoId = duoId;
          const duoTeam: TeamState = {
            id: duoId,
            leaderId: actor.id,
            memberIds: fleeingMembers.map((m) => m.id),
            location: actor.location,
            trap: null,
          };
          state.teams[duoId] = duoTeam;
          for (const m of fleeingMembers) m.teamId = duoId;
          recordTeamFormed(
            state,
            duoTeam,
            phaseLabel,
            'formed after fleeing betrayal'
          );
          markBetrayalBlacklist(
            fleeingMembers.map((m) => m.id),
            remainingIds,
            state
          );
        } else {
          actor.teamId = null;
          markBetrayalBlacklist([actor.id], remainingIds, state);
        }
        handleLeftBehindRomanticPartnersOnDeparture(
          state,
          fleeingMembers,
          remainingIds
            .map((id) => state.tributes[id])
            .filter((t): t is TributeState => Boolean(t && t.alive)),
          logs,
          phaseLabel,
          'running off after betraying the team without them'
        );
        const fleeDest = relocateFleeingFromCornucopia(state, fleeingMembers);
        if (fleeDest) {
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${formatTributeNames(fleeingMembers)} ${pv(fleeingMembers, 'flees', 'flee')} ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} into ${fleeDest}.`,
            involvedIds: fleeingMembers.map((m) => m.id),
          });
        }
        if (remainingIds.length > 0 && fleeingMembers.length > 0) {
          recordedSplitFactions = [
            { label: 'Fleeing Betrayer(s)', memberNames: fleeingMembers.map((m) => m.name) },
            {
              label: 'Remaining Team',
              memberNames: remainingIds
                .map((id) => state.tributes[id]?.name)
                .filter((n): n is string => Boolean(n)),
            },
          ];
        }
      } else {
        // No other teammates remain — actor (and any joining romantic partners) do not need to flee the alliance
        if (fleeingMembers.length >= 2 && state.teams[team.id]) {
          state.teams[team.id].memberIds = fleeingMembers.map((m) => m.id);
          if (!fleeingMembers.some((m) => m.id === state.teams[team.id].leaderId)) {
            state.teams[team.id].leaderId = actor.id;
          }
        } else if (fleeingMembers.length === 1) {
          if (state.teams[team.id]) {
            dissolveTeamIfSingle(
              state,
              team.id,
              phaseLabel,
              'only one surviving member remained after betrayal'
            );
          }
          actor.teamId = null;
        }
      }
      onLootBodies?.(
        fleeingMembers.filter((m) => m.alive),
        [victim]
      );
      if (newDuoId) {
        dissolveTeamIfSingle(state, newDuoId, phaseLabel);
      }
      if (!hasRemainingWidowVendetta(actorIdx)) break;
      continue;
    }

    if (chosenAction === 'kill_all') {
      const aliveProtectedForKillAll = getAliveProtectedPartners();
      const attackers = [actor, ...aliveProtectedForKillAll];
      const victimsPool = currentMembers.filter(
        (m) => m.id !== actor.id && !isProtectedFromActor(m.id)
      );
      if (victimsPool.length === 0) continue;

      const actorLoverIdBefore = actor.loverId;
      const initialTargets = [...victimsPool];
      let caught = false;
      let wokenVictim: TributeState | null = null;
      let wokenByAttacker: TributeState | null = null;
      const killedNames: string[] = [];
      const allRoundKills: { atk: TributeState; vTarget: TributeState }[] = [];

      // For each victim about to be killed in their sleep, perform a stealth check (attacker DEX vs victim INT)
      // against that victim only. Failing wakes that victim up and alerts all remaining living allies!
      while (victimsPool.length > 0 && !caught) {
        for (const atk of attackers) {
          if (victimsPool.length === 0) break;
          let idx = Math.floor(Math.random() * victimsPool.length);
          let prioritized = false;
          if (atk.id === actor.id && hasLoverKillerOnTeam) {
            const lkIndices: number[] = [];
            for (let vi = 0; vi < victimsPool.length; vi++) {
              if (loverKillerIds.has(victimsPool[vi].id)) lkIndices.push(vi);
            }
            if (lkIndices.length > 0) {
              idx = pickRandom(lkIndices);
              prioritized = true;
            }
          }
          if (!prioritized) {
            const hatedIndices: number[] = [];
            for (let vi = 0; vi < victimsPool.length; vi++) {
              if (doesHate(atk, victimsPool[vi].id)) hatedIndices.push(vi);
            }
            if (hatedIndices.length > 0) {
              idx = pickRandom(hatedIndices);
            }
          }
          const vTarget = victimsPool.splice(idx, 1)[0];
          if (!rollChance(getEffectiveStealthProbability(atk, vTarget))) {
            victimsPool.unshift(vTarget);
            wokenVictim = vTarget;
            wokenByAttacker = atk;
            caught = true;
            break;
          }
          allRoundKills.push({ atk, vTarget });
          killedNames.push(vTarget.name);
        }
      }

      const allKilledVictims = allRoundKills.map((rk) => rk.vTarget);
      const killAllContextNote = buildBetrayalContextNote(
        state,
        actor,
        initialTargets,
        { currentLoverId: actorLoverIdBefore }
      );

      if (!caught) {
        const atkPoss = attackers.length === 1 ? getPronouns(attackers[0]).poss : 'their';
        const soleVictim = allRoundKills.length === 1 ? allRoundKills[0].vTarget : null;
        // Log death message FIRST so leadership changes and psych damage always appear AFTER!
        logs.push({
          id: nextId('log'),
          category: 'social',
          text:
            (soleVictim
              ? pickRandom([
                  `${formatTributeNames(attackers)} silently ${pv(attackers, 'eliminates', 'eliminate')} ${atkPoss} last remaining teammate, ${soleVictim.name}, in the dark.`,
                  `Moving quietly in the dark, ${formatTributeNames(attackers)} ${pv(attackers, 'murders', 'murder')} ${soleVictim.name} in ${getPronouns(soleVictim).poss} sleep.`,
                  `In a chilling midnight betrayal, ${formatTributeNames(attackers)} ${pv(attackers, 'kills', 'kill')} ${atkPoss} last remaining ally, ${soleVictim.name}, before ${getPronouns(soleVictim).subj} can wake.`,
                ])
              : pickRandom([
                  `${formatTributeNames(attackers)} silently ${pv(attackers, 'eliminates', 'eliminate')} the entire rest of the team (${formatNameList(killedNames)}) in the dark.`,
                  `Moving from bedroll to bedroll without a sound, ${formatTributeNames(attackers)} ${pv(attackers, 'murders', 'murder')} ${formatNameList(killedNames)} in their sleep.`,
                  `In a chilling midnight massacre, ${formatTributeNames(attackers)} ${pv(attackers, 'wipes', 'wipe')} out the rest of the alliance (${formatNameList(killedNames)}) before anyone wakes.`,
                ])) + killAllContextNote,
          involvedIds: attackers.map((a) => a.id),
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'kill_all',
          summary: soleVictim
            ? `${formatTributeNames(attackers)} murdered ${soleVictim.name} in ${getPronouns(soleVictim).poss} sleep.`
            : `${formatTributeNames(attackers)} murdered the rest of the team (${formatNameList(killedNames)}) in their sleep.`,
          targets: initialTargets,
          currentLoverId: actorLoverIdBefore,
        });
        tagLatestBetrayalPartners(aliveProtectedForKillAll);
        const killAllExcludeLeaderIds = attackers.map((a) => a.id);
        for (const { atk, vTarget } of allRoundKills) {
          killTribute(
            state,
            vTarget,
            `murdered in ${getPronouns(vTarget).poss} sleep by ${atk.name}`,
            phaseLabel,
            logs,
            atk.id,
            false,
            'betrayed',
            killAllExcludeLeaderIds,
            killAllExcludeLeaderIds
          );
        }
        if (allRoundKills.length >= 3) {
          state.achievementFlags.redWedding = true;
        }
        onLootBodies?.(
          attackers.filter((a) => a.alive),
          allKilledVictims
        );
      } else {
        const woker = wokenVictim ?? victimsPool[0];
        const spotterAtk = wokenByAttacker ?? actor;
        const otherAwakened = victimsPool.filter((v) => v.id !== woker?.id);
        const wakeClauseKill =
          otherAwakened.length > 0
            ? `${woker.name} wakes up, spots ${spotterAtk.name} creeping closer, and immediately alerts ${formatTributeNames(otherAwakened)}`
            : `${woker.name} wakes up and spots ${spotterAtk.name} creeping closer`;
        const wakeClauseNoKill =
          otherAwakened.length > 0
            ? `${woker.name} wakes up, notices ${getPronouns(spotterAtk).obj} approaching, and immediately alerts ${formatTributeNames(otherAwakened)}`
            : `${woker.name} wakes up and notices ${getPronouns(spotterAtk).obj} approaching`;

        if (killedNames.length > 0) {
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${formatTributeNames(attackers)} silently ${pv(attackers, 'kills', 'kill')} ${formatNameList(killedNames)} in their sleep before ${wakeClauseKill}!${killAllContextNote}`,
            involvedIds: [...attackers.map((a) => a.id), ...victimsPool.map((v) => v.id)],
          });
          const caughtExcludeLeaderIds = attackers.map((a) => a.id);
          for (const { atk, vTarget } of allRoundKills) {
            killTribute(
              state,
              vTarget,
              `murdered in ${getPronouns(vTarget).poss} sleep by ${atk.name}`,
              phaseLabel,
              logs,
              atk.id,
              false,
              'betrayed',
              caughtExcludeLeaderIds,
              caughtExcludeLeaderIds
            );
          }
          if (allRoundKills.length >= 3) {
            state.achievementFlags = {
              ...(state.achievementFlags ?? {}),
              redWedding: true,
            };
          }
        } else {
          const otherAtks = attackers.filter((a) => a.id !== spotterAtk.id);
          const atkMention =
            otherAtks.length > 0
              ? `${spotterAtk.name} (backed by ${formatTributeNames(otherAtks)})`
              : spotterAtk.name;
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `Attempting to wipe out the rest of the team in their sleep, ${atkMention} fails to stay quiet—${wakeClauseNoKill}!${killAllContextNote}`,
            involvedIds: [...attackers.map((a) => a.id), ...victimsPool.map((v) => v.id)],
          });
        }

        const aliveSurvivors = victimsPool.filter((v) => v.alive);
        const aliveAttackers = attackers.filter((a) => a.alive);
        if (aliveSurvivors.length > 0 && aliveAttackers.length > 0) {
          const anyoneKilledAlready = killedNames.length > 0;
          const allowPersuade = !anyoneKilledAlready;
          const livingTotal = state.tributeOrder.filter(
            (id) => state.tributes[id]?.alive
          ).length;
          const allowRun = !state.finalEventOccurred && livingTotal > 2;
          const atkLeader = actor.alive ? actor : aliveAttackers[0];
          const survLeader =
            aliveSurvivors.find((s) => s.id === team.leaderId) ??
            aliveSurvivors.reduce(
              (best, cur) => (cur.initialCha > best.initialCha ? cur : best),
              aliveSurvivors[0]
            );

          // Full encounter decision: both parties choose run / fight / persuade
          // (persuade disabled for both if anyone was already killed; betrayed party is 0.5x as likely to pick persuade)
          const atkAct = chooseEncounterDecision(
            aliveAttackers.length - aliveSurvivors.length,
            getEffectiveBetrayalCourage(atkLeader),
            allowRun,
            allowPersuade,
            1
          );
          const survAct = chooseEncounterDecision(
            aliveSurvivors.length - aliveAttackers.length,
            getEffectiveBetrayalCourage(survLeader),
            allowRun,
            allowPersuade,
            0.5
          );

          const commitBreakup = (summaryText: string, reasonText: string) => {
            recordBetrayal(state, {
              phaseLabel,
              betrayer: actor,
              kind: 'kill_all',
              summary: summaryText,
              targets: initialTargets,
              currentLoverId: actorLoverIdBefore,
            });
            tagLatestBetrayalPartners(aliveProtectedForKillAll);
            recordedSplitFactions = [
              { label: 'Betrayer(s)', memberNames: aliveAttackers.map((a) => a.name) },
              { label: 'Surviving Teammates', memberNames: aliveSurvivors.map((v) => v.name) },
            ];
            splitOffSubteam(
              state,
              team,
              aliveAttackers,
              aliveSurvivors,
              phaseLabel,
              reasonText,
              { reasonBToA: (b) => `trying to kill ${getPronouns(b).obj}` }
            );
          };

          const runBetrayalChase = (runners: TributeState[], fighters: TributeState[]) => {
            if (onChaseTrigger) {
              onChaseTrigger(runners, fighters);
            } else {
              onCombatTrigger(fighters, runners, true);
            }
          };

          const resolveReconciliation = (
            pSide: TributeState[],
            pLead: TributeState,
            tSide: TributeState[],
            tLead: TributeState,
            mutual: boolean
          ) => {
            if (!mutual) {
              recordSuccessfulPersuasion(
                pLead,
                `Reconciled peacefully with ${formatTributeNames(tSide)} after a tense midnight standoff`
              );
            }
            recordGoodDeed(tLead, pLead, state, 'agreeing to reconcile peacefully');
            if (mutual) {
              recordGoodDeed(pLead, tLead, state, 'agreeing to reconcile peacefully');
            }
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: mutual
                ? `With weapons drawn in the dark, neither side wants bloodshed—${formatTributeNames(aliveAttackers)} and ${formatTributeNames(aliveSurvivors)} talk things down, reconcile peacefully, and agree to stay together as a team.`
                : `${pLead.name} pleads for calm and talks ${tLead.name} down—${formatTributeNames(aliveAttackers)} and ${formatTributeNames(aliveSurvivors)} reconcile peacefully and stay together as a team.`,
              involvedIds: [
                ...aliveAttackers.map((a) => a.id),
                ...aliveSurvivors.map((v) => v.id),
              ],
            });
          };

          if (atkAct === 'persuade' && survAct === 'persuade') {
            resolveReconciliation(aliveAttackers, atkLeader, aliveSurvivors, survLeader, true);
          } else if (atkAct === 'persuade' || survAct === 'persuade') {
            const pIsAtk = atkAct === 'persuade';
            const pSide = pIsAtk ? aliveAttackers : aliveSurvivors;
            const pLead = pIsAtk ? atkLeader : survLeader;
            const tSide = pIsAtk ? aliveSurvivors : aliveAttackers;
            const tLead = pIsAtk ? survLeader : atkLeader;
            const tAct = pIsAtk ? survAct : atkAct;
            const reconcileProb = getPersuasionProbability(
              pLead.cha,
              state.config.persuasionRateMultiplier
            );
            if (rollChance(reconcileProb)) {
              resolveReconciliation(pSide, pLead, tSide, tLead, false);
            } else if (tAct === 'run') {
              logs.push({
                id: nextId('log'),
                category: 'social',
                text: `${pLead.name} tries to talk ${tLead.name} into reconciling and keeping the team together, but ${tLead.name} refuses and ${formatTributeNames(tSide)} ${pv(tSide, 'turns', 'turn')} to run!`,
                involvedIds: [...pSide.map((p) => p.id), ...tSide.map((t) => t.id)],
              });
              commitBreakup(
                `${formatTributeNames(attackers)} was caught attempting a midnight betrayal; reconciliation failed and ${formatTributeNames(tSide)} fled.`,
                'split apart after failed midnight betrayal'
              );
              const chaseOrLetGo = chooseEncounterDecision(
                pSide.length - tSide.length,
                getEffectiveBetrayalCourage(pLead),
                allowRun,
                false
              );
              if (chaseOrLetGo === 'run') {
                recordGoodDeed(pLead, tLead, state, 'letting them run away');
                const dest = relocateFleeingFromCornucopia(state, tSide);
                const destSuffix = dest ? ` into ${dest}` : '';
                logs.push({
                  id: nextId('log'),
                  category: 'movement',
                  text: `${pLead.name} decides not to pursue, letting ${formatTributeNames(tSide)} escape${destSuffix}.`,
                  involvedIds: [...pSide.map((p) => p.id), ...tSide.map((t) => t.id)],
                });
              } else {
                runBetrayalChase(tSide, pSide);
              }
            } else {
              // Target picked fight; persuader failed to reconcile -> persuader now picks run vs fight
              const pFollow = chooseEncounterDecision(
                pSide.length - tSide.length,
                getEffectiveBetrayalCourage(pLead),
                allowRun,
                false
              );
              if (pFollow === 'run') {
                logs.push({
                  id: nextId('log'),
                  category: 'social',
                  text: `${pLead.name} tries to talk ${tLead.name} into reconciling peacefully, but ${tLead.name} refuses and attacks—forcing ${formatTributeNames(pSide)} to flee!`,
                  involvedIds: [...pSide.map((p) => p.id), ...tSide.map((t) => t.id)],
                });
                commitBreakup(
                  `${formatTributeNames(attackers)} was caught attempting a midnight betrayal; reconciliation failed and ${formatTributeNames(pSide)} fled.`,
                  'split apart after failed midnight betrayal'
                );
                runBetrayalChase(pSide, tSide);
              } else {
                logs.push({
                  id: nextId('log'),
                  category: 'combat',
                  text: `${pLead.name} tries to talk ${tLead.name} into reconciling peacefully, but ${tLead.name} refuses—a fight breaks out between ${formatTributeNames(aliveAttackers)} and ${formatTributeNames(aliveSurvivors)}!`,
                  involvedIds: [...pSide.map((p) => p.id), ...tSide.map((t) => t.id)],
                });
                commitBreakup(
                  `${formatTributeNames(attackers)} was caught attempting a midnight betrayal; reconciliation failed and fighting erupted.`,
                  'split apart during betrayal'
                );
                onCombatTrigger(aliveAttackers, aliveSurvivors, true);
              }
            }
          } else if (atkAct === 'run' && survAct === 'run') {
            commitBreakup(
              `${formatTributeNames(attackers)} ${killedNames.length > 0 ? `killed ${formatNameList(killedNames)} before being spotted` : 'was spotted attempting a mass betrayal'}, and both sides fled into the night.`,
              'split apart and fled during betrayal'
            );
            const destA = relocateFleeingFromCornucopia(state, aliveAttackers);
            const destS = relocateFleeingFromCornucopia(state, aliveSurvivors);
            const destNote =
              destA && destS
                ? ` (${formatTributeNames(aliveAttackers)} heading for ${destA}, ${formatTributeNames(aliveSurvivors)} for ${destS})`
                : destA
                ? ` (${formatTributeNames(aliveAttackers)} retreating into ${destA})`
                : destS
                ? ` (${formatTributeNames(aliveSurvivors)} retreating into ${destS})`
                : '';
            logs.push({
              id: nextId('log'),
              category: 'movement',
              text: `Neither side wants to risk a fight in the dark—${formatTributeNames(aliveAttackers)} and ${formatTributeNames(aliveSurvivors)} scatter in opposite directions${destNote}, shattering the alliance.`,
              involvedIds: [
                ...aliveAttackers.map((a) => a.id),
                ...aliveSurvivors.map((v) => v.id),
              ],
            });
          } else if (atkAct !== survAct) {
            // One runs, one fights -> chase!
            const runners = atkAct === 'run' ? aliveAttackers : aliveSurvivors;
            const fighters = atkAct === 'fight' ? aliveAttackers : aliveSurvivors;
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `${formatTributeNames(runners)} ${pv(runners, 'breaks', 'break')} into a run as ${formatTributeNames(fighters)} ${pv(fighters, 'charges', 'charge')} after ${runners.length === 1 ? getPronouns(runners[0]).obj : 'them'}!`,
              involvedIds: [...runners.map((r) => r.id), ...fighters.map((f) => f.id)],
            });
            commitBreakup(
              `${formatTributeNames(attackers)} ${killedNames.length > 0 ? `killed ${formatNameList(killedNames)} before being spotted` : 'was spotted attempting a mass betrayal'}, sparking a chase.`,
              'split apart during betrayal'
            );
            runBetrayalChase(runners, fighters);
          } else {
            // Both choose fight
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `A brutal fight erupts in the dark between ${formatTributeNames(aliveAttackers)} and ${formatTributeNames(aliveSurvivors)}!`,
              involvedIds: [
                ...aliveAttackers.map((a) => a.id),
                ...aliveSurvivors.map((v) => v.id),
              ],
            });
            commitBreakup(
              `${formatTributeNames(attackers)} ${killedNames.length > 0 ? `killed ${formatNameList(killedNames)} before being spotted` : 'was spotted attempting a mass betrayal'}, sparking internal combat.`,
              'split apart during betrayal'
            );
            onCombatTrigger(aliveAttackers, aliveSurvivors, true);
          }
        } else if (killedNames.length > 0) {
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'kill_all',
            summary: `${formatTributeNames(attackers)} killed ${formatNameList(killedNames)} in their sleep before being spotted.`,
            targets: initialTargets,
            currentLoverId: actorLoverIdBefore,
          });
          tagLatestBetrayalPartners(aliveProtectedForKillAll);
        }

        if (
          allKilledVictims.length > 0 &&
          attackers.some((a) => a.alive) &&
          !victimsPool.some((v) => v.alive)
        ) {
          onLootBodies?.(
            attackers.filter((a) => a.alive),
            allKilledVictims
          );
        }
      }
      break;
    }

    if (chosenAction === 'convince_kick') {
      const leader = state.tributes[team.leaderId] ?? currentMembers[0];
      const baseVictims = currentMembers.filter(isValidConvinceTarget);
      const possibleVictims = !profile.fullBetrayalAllowed
        ? baseVictims.filter((m) => doesHate(actor, m.id))
        : baseVictims;
      if (possibleVictims.length === 0) continue;
      const target = pickTarget(possibleVictims);
      const targetRef = formatBetrayalTargetRef(actor, target, actor.loverId);
      const convinceContextNote = buildBetrayalContextNote(state, actor, [target], {
        mentionPartnerInline: true,
      });

      const leaderProtectedWithTarget =
        (!isLeader && isActiveRomanticPartner(leader, target)) ||
        isSameDistrictCoVictorProtected(state, leader, target, currentMembers);
      let leaderOnBoard =
        !leaderProtectedWithTarget &&
        (isLeader || protectedPartnerIds.has(leader.id));
      if (!leaderOnBoard && !leaderProtectedWithTarget) {
        const leaderVoteProb = Math.max(
          0.03,
          Math.min(
            0.97,
            getTributePersuasionProbability(actor, state.config.persuasionRateMultiplier) +
              (hasEvolvingTrait(actor, 'silver_tongued') ? 0.08 : 0) +
              (hasEvolvingTrait(actor, 'capitol_darling') ? 0.15 : 0) -
              (hasEvolvingTrait(target, 'silver_tongued') ? 0.2 : 0) -
              (hasEvolvingTrait(target, 'capitol_darling') ? 0.15 : 0)
          )
        );
        leaderOnBoard =
          doesHate(leader, target.id) ||
          (!distrustsForUnbelievedAffair(leader, actor.id) &&
            rollChance(leaderVoteProb));
      }

      if (!leaderOnBoard) {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${actor.name} tries to talk ${leader.name} into kicking ${targetRef} off the team, but ${leader.name} refuses.${convinceContextNote}`,
          involvedIds: [actor.id, leader.id, target.id],
        });
        break;
      }

      const voters = currentMembers.filter(
        (m) =>
          m.id !== leader.id &&
          m.id !== target.id &&
          m.id !== actor.id &&
          !protectedPartnerIds.has(m.id)
      );

      const inFavorMembers: TributeState[] = [leader];
      if (!isLeader) inFavorMembers.push(actor);
      for (const pp of protectedPartners) {
        if (pp.alive && pp.id !== leader.id && pp.id !== actor.id && pp.id !== target.id) {
          inFavorMembers.push(pp);
        }
      }
      const againstMembers: TributeState[] = [target];
      const convincedVoters: TributeState[] = [];
      const opposedVoters: TributeState[] = [];

      if (!isLeader) {
        recordSuccessfulPersuasion(actor, `Convinced leader ${leader.name} to vote on kicking ${target.name}`);
        recordPersuasionSuccess(state, actor, logs);
      }
      const kickVoterProb = Math.max(
        0.03,
        Math.min(
          0.97,
          getTributePersuasionProbability(leader, state.config.persuasionRateMultiplier) +
            (hasEvolvingTrait(leader, 'silver_tongued') ? 0.08 : 0) +
            (hasEvolvingTrait(leader, 'capitol_darling') ? 0.15 : 0) -
            (hasEvolvingTrait(target, 'silver_tongued') ? 0.2 : 0) -
            (hasEvolvingTrait(target, 'capitol_darling') ? 0.15 : 0)
        )
      );
      for (const voter of voters) {
        if (isActiveRomanticPartner(voter, target)) {
          againstMembers.push(voter);
          opposedVoters.push(voter);
          continue;
        }
        if (
          !isSameDistrictCoVictorProtected(state, voter, target, currentMembers) &&
          (doesHate(voter, target.id) ||
            (!distrustsForUnbelievedAffair(voter, leader.id) &&
              rollChance(kickVoterProb)))
        ) {
          inFavorMembers.push(voter);
          convincedVoters.push(voter);
          recordSuccessfulPersuasion(leader, `Persuaded ${voter.name} to vote to kick ${target.name}`);
          recordPersuasionSuccess(state, leader, logs);
        } else {
          againstMembers.push(voter);
          opposedVoters.push(voter);
        }
      }

      const inFavor = inFavorMembers.length;
      const against = againstMembers.length;
      const isTieVote = inFavor === against;
      const tieVoteNote = isTieVote
        ? `—because leader ${leader.name} does not recognize ${target.name}'s vote as counting`
        : '';
      const voteBreakdown = `Voted to kick (${inFavor}): ${formatTributeNames(inFavorMembers)}; voted to keep (${against}): ${formatTributeNames(againstMembers)}`;
      const plotIntro = isLeader
        ? `Leader ${leader.name} calls a vote to kick ${targetRef} off the team`
        : `${actor.name} convinces leader ${leader.name} to hold a vote to kick ${targetRef} off the team`;

      if (inFavor >= against) {
        if (isTieVote) {
          state.achievementFlags = {
            ...(state.achievementFlags ?? {}),
            courtroomDrama: true,
          };
        }
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${plotIntro}. The vote passes (${inFavor} to ${against}${tieVoteNote}; ${voteBreakdown}), and ${target.name} is kicked off the team.${convinceContextNote}`,
          involvedIds: Array.from(new Set([actor.id, leader.id, target.id])),
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'convince_kick',
          summary: `${actor.name} got the team (${inFavor}–${against}${isTieVote ? `, passing the tie as leader ${leader.name} did not recognize ${target.name}'s vote` : ''}) to kick ${target.name} off the alliance. ${voteBreakdown}.`,
          targets: [target],
        });
        tagLatestBetrayalPartners(getAliveProtectedPartners(target.id));
        const targetPartners = currentMembers.filter(
          (m) => m.alive && m.id !== target.id && isActiveRomanticPartner(m, target)
        );
        const leavingPartners: TributeState[] = [];
        const stayingPartners: TributeState[] = [];
        for (const p of targetPartners) {
          if (rollChance(getRomanticPartnerVoteLeaveChance(p))) {
            leavingPartners.push(p);
          } else {
            stayingPartners.push(p);
          }
        }

        if (leavingPartners.length > 0) {
          const leavingGroup = [target, ...leavingPartners];
          const leavingIdSet = new Set(leavingGroup.map((m) => m.id));
          const remainingMembers = currentMembers.filter(
            (m) => m.alive && !leavingIdSet.has(m.id)
          );
          const remainingIds = remainingMembers.map((m) => m.id);
          const fightChance =
            remainingMembers.length > 0
              ? getKickedGroupFightFormerTeamChance(leavingGroup, remainingMembers)
              : 0;
          const leavingDecidesToFight = fightChance > 0 && rollChance(fightChance);

          if (state.teams[team.id]) {
            const oldLeaderId = state.teams[team.id].leaderId;
            recordTeamMembershipEvent(
              state,
              team.id,
              'left',
              [target],
              phaseLabel,
              'kicked off the team by vote'
            );
            recordTeamMembershipEvent(
              state,
              team.id,
              'left',
              leavingPartners,
              phaseLabel,
              `left the team with romantic partner ${target.name}`
            );
            state.teams[team.id].memberIds = remainingIds;
            if (leavingIdSet.has(oldLeaderId) && remainingIds.length >= 2) {
              const oldLeaderName = state.tributes[oldLeaderId]?.name ?? 'Unknown';
              const newTeamLeader = electNewTeamLeader(
                state,
                state.teams[team.id],
                Array.from(leavingIdSet)
              );
              if (newTeamLeader && !leavingIdSet.has(newTeamLeader.id)) {
                recordTeamLeaderChange(
                  state,
                  team.id,
                  oldLeaderName,
                  newTeamLeader.name,
                  phaseLabel,
                  'previous leader left with kicked romantic partner'
                );
              }
            }
            if (remainingIds.length === 0) {
              delete state.teams[team.id];
              endTeamRecord(state, team.id, phaseLabel, 'all remaining members departed');
            } else {
              dissolveTeamIfSingle(
                state,
                team.id,
                phaseLabel,
                'reduced to one member after kicking out a teammate and losing their partner(s)'
              );
            }
          }

          const newTeamId = nextId('team');
          const newTeamLeader = leavingGroup.reduce((best, cur) =>
            cur.initialCha > best.initialCha ? cur : best
          );
          const newTeam: TeamState = {
            id: newTeamId,
            leaderId: newTeamLeader.id,
            memberIds: leavingGroup.map((m) => m.id),
            location: target.location,
            trap: null,
          };
          state.teams[newTeamId] = newTeam;
          for (const m of leavingGroup) m.teamId = newTeamId;
          recordTeamFormed(
            state,
            newTeam,
            phaseLabel,
            leavingDecidesToFight
              ? `split off to fight their former team after ${target.name} was voted off`
              : `left together after ${target.name} was voted off the team`
          );

          const stayingPartnerIds = new Set(stayingPartners.map((p) => p.id));
          if (stayingPartners.length > 0) {
            const tPr = getPronouns(target);
            for (const sp of stayingPartners) {
              removeTributeFromActiveRomance(
                state,
                sp,
                phaseLabel,
                'left',
                `${sp.name} stayed on the team after ${target.name} was voted off`,
                'breakup'
              );
              if (!target.brokeUpWithIds.includes(sp.id)) {
                target.brokeUpWithIds.push(sp.id);
              }
              if (!sp.dumpedByIds.includes(target.id)) {
                sp.dumpedByIds.push(target.id);
              }
              addHate(
                target,
                sp,
                'partner_abandoned_team',
                `refusing to leave the team with ${tPr.obj} after ${tPr.subj} ${v(target, 'was', 'were')} voted off`
              );
            }
            scheduleGoPublicForFreedAffairs(
              state,
              [target.id, ...stayingPartners.map((p) => p.id)],
              `after ${formatTributeNames(stayingPartners)} stayed behind when ${target.name} was voted off the team`
            );
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${formatTributeNames(stayingPartners)} ${pv(stayingPartners, 'chooses', 'choose')} to stay with the team instead of leaving with ${target.name}, ending that bond as ${target.name} turns bitter toward ${stayingPartners.length === 1 ? getPronouns(stayingPartners[0]).obj : 'them'}.`,
              involvedIds: [target.id, ...stayingPartners.map((p) => p.id)],
              breakupLeftIds: stayingPartners.map((p) => p.id),
              breakupStayedIds: [target.id],
            });
          }

          const nonStayingRemainingIds = remainingIds.filter(
            (id) => !stayingPartnerIds.has(id)
          );
          if (nonStayingRemainingIds.length > 0) {
            markBetrayalBlacklist([target.id], nonStayingRemainingIds, state, {
              mutualHate: true,
              reasonBToA: 'being voted off the team',
              reasonAToB: 'kicking them off the team',
            });
          }
          if (stayingPartners.length > 0) {
            markBetrayalBlacklist(
              [target.id],
              stayingPartners.map((p) => p.id),
              state,
              { skipHate: true }
            );
          }
          markBetrayalBlacklist(
            leavingPartners.map((p) => p.id),
            remainingIds,
            state,
            { skipHate: true }
          );
          for (const lp of leavingPartners) {
            const lpPr = getPronouns(lp);
            for (const rem of remainingMembers) {
              addHate(
                lp,
                rem,
                'betrayed_team',
                `voting ${lpPr.poss} romantic partner ${target.name} off the team`
              );
              if (leavingDecidesToFight) {
                addHate(
                  rem,
                  lp,
                  'betrayed_team',
                  `turning on the team alongside ${target.name} instead of leaving`
                );
              }
            }
          }

          const lpNames = formatTributeNames(leavingPartners);
          const lpPoss =
            leavingPartners.length === 1 ? getPronouns(leavingPartners[0]).poss : 'their';
          if (leavingDecidesToFight) {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${lpNames} ${pv(leavingPartners, 'refuses', 'refuse')} to stay without ${lpPoss} romantic partner and sides with ${target.name}—instead of walking away, ${formatTributeNames(leavingGroup)} ${pv(leavingGroup, 'decides', 'decide')} to fight ${formatTributeNames(remainingMembers)}!`,
              involvedIds: [...leavingGroup.map((m) => m.id), ...remainingIds],
            });
            recordedSplitFactions = [
              {
                label: leavingPartners.length > 1 ? 'Kicked Out & Partners' : 'Kicked Out & Partner',
                memberNames: leavingGroup.map((m) => m.name),
              },
              {
                label: 'Remaining Team',
                memberNames: remainingMembers.map((m) => m.name),
              },
            ];
            onCombatTrigger(leavingGroup, remainingMembers, true);
          } else {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${lpNames} ${pv(leavingPartners, 'refuses', 'refuse')} to stay without ${lpPoss} romantic partner and ${pv(leavingPartners, 'leaves', 'leave')} the team with ${target.name}, hating everyone still on the team.`,
              involvedIds: [...leavingGroup.map((m) => m.id), ...remainingIds],
            });
            const kickDest = relocateFleeingFromCornucopia(state, leavingGroup);
            if (kickDest) {
              logs.push({
                id: nextId('log'),
                category: 'social',
                text: `${formatTributeNames(leavingGroup)} ${pv(leavingGroup, 'leaves', 'leave')} ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} for ${kickDest}.`,
                involvedIds: leavingGroup.map((m) => m.id),
              });
            }
            recordedSplitFactions = [
              {
                label: leavingPartners.length > 1 ? 'Kicked Out & Partners' : 'Kicked Out & Partner',
                memberNames: leavingGroup.map((m) => m.name),
              },
              {
                label: 'Remaining Team',
                memberNames: remainingMembers.map((m) => m.name),
              },
            ];
          }
        } else {
          const remainingMembers = currentMembers.filter((m) => m.alive && m.id !== target.id);
          const remainingIds = remainingMembers.map((m) => m.id);
          const soloFightChance =
            remainingMembers.length > 0
              ? getKickedGroupFightFormerTeamChance([target], remainingMembers)
              : 0;
          const soloDecidesToFight = soloFightChance > 0 && rollChance(soloFightChance);

          if (state.teams[team.id]) {
            state.teams[team.id].memberIds = remainingIds;
            recordTeamMembershipEvent(
              state,
              team.id,
              'left',
              [target],
              phaseLabel,
              'kicked off the team by vote'
            );
            dissolveTeamIfSingle(
              state,
              team.id,
              phaseLabel,
              'reduced to one member after kicking out a teammate'
            );
          }
          target.teamId = null;
          if (stayingPartners.length > 0) {
            const stayingPartnerIds = new Set(stayingPartners.map((p) => p.id));
            removeTributeFromActiveRomance(
              state,
              target,
              phaseLabel,
              'left',
              `${formatTributeNames(stayingPartners)} stayed on the team after ${target.name} was voted off`,
              'breakup'
            );
            const tPr = getPronouns(target);
            for (const sp of stayingPartners) {
              if (!target.brokeUpWithIds.includes(sp.id)) {
                target.brokeUpWithIds.push(sp.id);
              }
              if (!sp.dumpedByIds.includes(target.id)) {
                sp.dumpedByIds.push(target.id);
              }
              addHate(
                target,
                sp,
                'partner_abandoned_team',
                `refusing to leave the team with ${tPr.obj} after ${tPr.subj} ${v(target, 'was', 'were')} voted off`
              );
            }
            scheduleGoPublicForFreedAffairs(
              state,
              [target.id, ...stayingPartners.map((p) => p.id)],
              `after ${target.name} and ${formatTributeNames(stayingPartners)} broke up when ${target.name} was voted off the team`
            );
            const nonPartnerRemainingIds = remainingIds.filter(
              (id) => !stayingPartnerIds.has(id)
            );
            if (nonPartnerRemainingIds.length > 0) {
              markBetrayalBlacklist([target.id], nonPartnerRemainingIds, state, {
                mutualHate: true,
                reasonBToA: 'being voted off the team',
                reasonAToB: 'kicking them off the team',
              });
            }
            markBetrayalBlacklist(
              [target.id],
              stayingPartners.map((p) => p.id),
              state,
              { skipHate: true }
            );
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${formatTributeNames(stayingPartners)} ${pv(stayingPartners, 'chooses', 'choose')} to stay with the team instead of leaving with ${target.name}; their relationship is over, and ${target.name} now hates ${formatTributeNames(stayingPartners)} for staying behind.`,
              involvedIds: [...stayingPartners.map((p) => p.id), target.id],
              breakupLeftIds:
                stayingPartners.length >= 2
                  ? [target.id]
                  : [target.id, ...stayingPartners.map((p) => p.id)],
              breakupStayedIds:
                stayingPartners.length >= 2 ? stayingPartners.map((p) => p.id) : [],
            });
          } else {
            markBetrayalBlacklist([target.id], remainingIds, state, {
              mutualHate: true,
              reasonBToA: 'being voted off the team',
              reasonAToB: 'kicking them off the team',
            });
          }
          if (soloDecidesToFight) {
            logs.push({
              id: nextId('log'),
              category: 'combat',
              text: `Refusing to walk away quietly after being voted off, ${target.name} turns and attacks ${formatTributeNames(remainingMembers)}!`,
              involvedIds: [target.id, ...remainingIds],
            });
            recordedSplitFactions = [
              { label: 'Kicked Out', memberNames: [target.name] },
              {
                label: 'Remaining Team',
                memberNames: remainingMembers.map((m) => m.name),
              },
            ];
            onCombatTrigger([target], remainingMembers, true);
          } else {
            const kickDest = relocateFleeingFromCornucopia(state, [target]);
            if (kickDest) {
              logs.push({
                id: nextId('log'),
                category: 'social',
                text: `${target.name} leaves ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} for ${kickDest}.`,
                involvedIds: [target.id],
              });
            }
            recordedSplitFactions = [
              { label: 'Kicked Out', memberNames: [target.name] },
              {
                label: 'Remaining Team',
                memberNames: remainingIds
                  .map((id) => state.tributes[id]?.name)
                  .filter((n): n is string => Boolean(n)),
              },
            ];
          }
        }
      } else {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${plotIntro}, but the vote fails (${inFavor} to ${against}; ${voteBreakdown}), so ${target.name} stays on the team.${convinceContextNote}`,
          involvedIds: Array.from(new Set([actor.id, leader.id, target.id])),
        });
      }
      break;
    }

    if (chosenAction === 'convince_kill') {
      const leader = state.tributes[team.leaderId] ?? currentMembers[0];
      const possibleVictims = currentMembers.filter(isValidConvinceTarget);
      if (possibleVictims.length === 0) continue;
      const target = pickTarget(possibleVictims);
      const targetRef = formatBetrayalTargetRef(actor, target, actor.loverId);
      const targetSummaryLabel = formatBetrayalTargetRef(
        actor,
        target,
        actor.loverId,
        'teammate'
      );
      const convinceContextNote = buildBetrayalContextNote(state, actor, [target], {
        mentionPartnerInline: true,
      });

      const leaderProtectedWithTarget =
        (!isLeader &&
          (isActiveRomanticPartner(leader, target) ||
            isSecretAffairPartner(state, leader, target))) ||
        isSameDistrictCoVictorProtected(state, leader, target, currentMembers);
      let leaderOnBoard =
        !leaderProtectedWithTarget &&
        (isLeader || protectedPartnerIds.has(leader.id));
      if (!leaderOnBoard && !leaderProtectedWithTarget) {
        const leaderKillVoteProb = Math.max(
          0.03,
          Math.min(
            0.97,
            getTributePersuasionProbability(actor, state.config.persuasionRateMultiplier) +
              (hasEvolvingTrait(actor, 'silver_tongued') ? 0.08 : 0) +
              (hasEvolvingTrait(actor, 'capitol_darling') ? 0.15 : 0) -
              (hasEvolvingTrait(target, 'silver_tongued') ? 0.2 : 0) -
              (hasEvolvingTrait(target, 'capitol_darling') ? 0.15 : 0)
          )
        );
        leaderOnBoard =
          doesHate(leader, target.id) ||
          (!distrustsForUnbelievedAffair(leader, actor.id) &&
            rollChance(leaderKillVoteProb));
      }

      if (!leaderOnBoard) {
        // Leader rejects and decides whether to spare or execute actor (and loyal partner(s) if any)
        const aliveProtectedForPlot = getAliveProtectedPartners(leader.id);
        const offenders = [actor, ...aliveProtectedForPlot];
        const loyalMembers = currentMembers.filter(
          (m) => !offenders.some((o) => o.id === m.id)
        );
        const hateSpare = getTeamHateSpareMultiplier(state, loyalMembers, offenders);
        const spareProb =
          getSpareProbability(
            getEffectiveMorality(leader),
            actor.cha,
            currentMembers.length
          ) * hateSpare.multiplier;
        if (rollChance(spareProb)) {
          for (const o of offenders) recordLifeDebt(o, leader);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name} fails to convince ${leader.name} to kill ${targetRef}. ${leader.name} spares ${formatTributeNames(offenders)}, banishing ${offenders.length > 1 ? 'them' : getPronouns(actor).obj} from the team.${convinceContextNote}`,
            involvedIds: [leader.id, ...offenders.map((o) => o.id)],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'convince_kill',
            summary: `${actor.name} failed to convince ${leader.name} to kill ${targetRef} and was banished${aliveProtectedForPlot.length > 0 ? ` with ${formatTributeNames(aliveProtectedForPlot)}` : ''}.`,
            targets: [target],
          });
          tagLatestBetrayalPartners(aliveProtectedForPlot);
          actorJoiningPartnerIds = aliveProtectedForPlot.map((p) => p.id);
          const loyalIds = currentMembers
            .filter((m) => !offenders.some((o) => o.id === m.id))
            .map((m) => m.id);
          if (state.teams[team.id]) {
            state.teams[team.id].memberIds = loyalIds;
            recordTeamMembershipEvent(
              state,
              team.id,
              'left',
              offenders,
              phaseLabel,
              'banished after betrayal plot'
            );
            dissolveTeamIfSingle(
              state,
              team.id,
              phaseLabel,
              'reduced to one member after banishing plotters'
            );
          }
          if (offenders.length >= 2) {
            const duoId = nextId('team');
            const duoTeam: TeamState = {
              id: duoId,
              leaderId: offenders[0].id,
              memberIds: offenders.map((o) => o.id),
              location: offenders[0].location,
              trap: null,
            };
            state.teams[duoId] = duoTeam;
            for (const o of offenders) o.teamId = duoId;
            recordTeamFormed(
              state,
              duoTeam,
              phaseLabel,
              'banished together after betrayal plot'
            );
          } else {
            offenders[0].teamId = null;
          }
          markBetrayalBlacklist(
            offenders.map((o) => o.id),
            loyalIds,
            state
          );
          handleLeftBehindRomanticPartnersOnDeparture(
            state,
            offenders,
            loyalMembers,
            logs,
            phaseLabel,
            'leaving the team without them after being banished'
          );
          const banishDest = relocateFleeingFromCornucopia(state, offenders);
          if (banishDest) {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${formatTributeNames(offenders)} ${pv(offenders, 'retreats', 'retreat')} from ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} into ${banishDest}.`,
              involvedIds: offenders.map((o) => o.id),
            });
          }
          if (loyalIds.length > 0 && offenders.length > 0) {
            recordedSplitFactions = [
              { label: 'Banished Plotter(s)', memberNames: offenders.map((o) => o.name) },
              {
                label: 'Remaining Team',
                memberNames: loyalIds
                  .map((id) => state.tributes[id]?.name)
                  .filter((n): n is string => Boolean(n)),
              },
            ];
          }
        } else {
          if (!canRestrainForExecution(loyalMembers.length, offenders.length)) {
            applyExecutionOrderHatreds(leader, offenders, loyalMembers, true);
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${actor.name} tries to convince ${leader.name} to kill ${targetRef}, but fails. ${leader.name} orders ${formatTributeNames(offenders)} executed, but with too few teammates to restrain ${offenders.length > 1 ? 'them' : getPronouns(actor).obj}, ${formatTributeNames(offenders)} ${pv(offenders, 'fights', 'fight')} back!${convinceContextNote}`,
              involvedIds: [leader.id, ...offenders.map((o) => o.id)],
            });
            recordBetrayal(state, {
              phaseLabel,
              betrayer: actor,
              kind: 'convince_kill',
              summary: `${actor.name} failed to convince ${leader.name} to kill ${targetRef} and fought back when ${leader.name} ordered an execution.`,
              targets: [target],
            });
            recordedSplitFactions = [
              { label: 'Plotter(s)', memberNames: offenders.map((o) => o.name) },
              { label: 'Loyalists', memberNames: loyalMembers.map((l) => l.name) },
            ];
            splitOffSubteam(
              state,
              team,
              offenders,
              loyalMembers,
              phaseLabel,
              'fought back against execution after failed betrayal plot'
            );
            onCombatTrigger(offenders, loyalMembers, true);
            break;
          }
          applyExecutionOrderHatreds(leader, offenders, loyalMembers, false);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name} tries to convince ${leader.name} to kill ${targetRef}, but fails. ${leader.name} executes ${formatTributeNames(offenders)} on the spot.${convinceContextNote}`,
            involvedIds: [leader.id, ...offenders.map((o) => o.id)],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'convince_kill',
            summary: `${actor.name} failed to convince ${leader.name} to kill ${targetRef} and was executed by ${leader.name}.`,
            targets: [target],
          });
          for (const o of offenders) {
            killTribute(
              state,
              o,
              `executed by ${leader.name} for plotting against the team`,
              phaseLabel,
              logs,
              leader.id,
              false,
              'executed after betrayal plot'
            );
          }
          onLootBodies?.(getTeamMembers(state, team.id), offenders);
        }
        if (!hasRemainingWidowVendetta(actorIdx)) break;
        continue;
      }

      // Leader IS on board: leader polls remaining members
      const voters = currentMembers.filter(
        (m) =>
          m.id !== leader.id &&
          m.id !== target.id &&
          m.id !== actor.id &&
          !protectedPartnerIds.has(m.id)
      );

      const inFavorMembers: TributeState[] = [leader];
      if (!isLeader) inFavorMembers.push(actor);
      for (const pp of protectedPartners) {
        if (pp.alive && pp.id !== leader.id && pp.id !== actor.id && pp.id !== target.id) {
          inFavorMembers.push(pp);
        }
      }
      const againstMembers: TributeState[] = [target];
      const convincedVoters: TributeState[] = [];
      const opposedVoters: TributeState[] = [];

      if (!isLeader) {
        recordSuccessfulPersuasion(actor, `Convinced leader ${leader.name} to turn on ${target.name}`);
        recordPersuasionSuccess(state, actor, logs);
      }
      const killVoterProb = Math.max(
        0.03,
        Math.min(
          0.97,
          getTributePersuasionProbability(leader, state.config.persuasionRateMultiplier) +
            (hasEvolvingTrait(leader, 'silver_tongued') ? 0.08 : 0) +
            (hasEvolvingTrait(leader, 'capitol_darling') ? 0.15 : 0) -
            (hasEvolvingTrait(target, 'silver_tongued') ? 0.2 : 0) -
            (hasEvolvingTrait(target, 'capitol_darling') ? 0.15 : 0)
        )
      );
      for (const voter of voters) {
        if (
          isActiveRomanticPartner(voter, target) ||
          isSecretAffairPartner(state, voter, target)
        ) {
          againstMembers.push(voter);
          opposedVoters.push(voter);
          continue;
        }
        if (
          !isSameDistrictCoVictorProtected(state, voter, target, currentMembers) &&
          (doesHate(voter, target.id) ||
            (!distrustsForUnbelievedAffair(voter, leader.id) &&
              rollChance(killVoterProb)))
        ) {
          inFavorMembers.push(voter);
          convincedVoters.push(voter);
          recordSuccessfulPersuasion(leader, `Persuaded ${voter.name} to vote against ${target.name}`);
          recordPersuasionSuccess(state, leader, logs);
        } else {
          againstMembers.push(voter);
          opposedVoters.push(voter);
        }
      }

      const inFavor = inFavorMembers.length;
      const against = againstMembers.length;
      const isTieVote = inFavor === against;
      const tieVoteNote = isTieVote
        ? `—because leader ${leader.name} does not recognize ${target.name}'s vote as counting`
        : '';
      const tieSummaryNote = isTieVote
        ? `, passing the tie as leader ${leader.name} did not recognize ${target.name}'s vote`
        : '';
      const voteBreakdown = `Voted in favor (${inFavor}): ${formatTributeNames(inFavorMembers)}; voted against (${against}): ${formatTributeNames(againstMembers)}`;
      const plotIntro = isLeader
        ? `Leader ${leader.name} initiates a plot to turn on ${targetRef}`
        : `${actor.name} secretly pitches a plot to kill ${targetRef} and convinces leader ${leader.name} to back it`;
      const voterSummary =
        voters.length > 0
          ? convincedVoters.length > 0 && opposedVoters.length > 0
            ? ` ${leader.name} convinces ${formatTributeNames(convincedVoters)}, while ${formatTributeNames(opposedVoters)} ${pv(opposedVoters, 'votes', 'vote')} against it.`
            : convincedVoters.length > 0
            ? ` ${leader.name} convinces ${formatTributeNames(convincedVoters)} to go along with the plot.`
            : ` ${formatTributeNames(opposedVoters)} ${pv(opposedVoters, 'refuses', 'refuse')} to go along and ${pv(opposedVoters, 'votes', 'vote')} against it.`
          : '';

      if (inFavor >= against) {
        if (isTieVote) {
          state.achievementFlags = {
            ...(state.achievementFlags ?? {}),
            courtroomDrama: true,
          };
        }
        const inFavorIdSet = new Set(inFavorMembers.map((m) => m.id));
        const officialTargetPartners = currentMembers.filter(
          (m) =>
            m.alive &&
            m.id !== target.id &&
            !inFavorIdSet.has(m.id) &&
            isActiveRomanticPartner(m, target)
        );
        const officialPartnerIdSet = new Set(officialTargetPartners.map((p) => p.id));
        const secretAffairPartners = getSecretAffairPartnersOnTeam(
          state,
          target,
          currentMembers,
          new Set([...officialPartnerIdSet, ...inFavorIdSet])
        );
        const secretPartnerIdSet = new Set(secretAffairPartners.map((p) => p.id));
        const allTargetPartners = [...officialTargetPartners, ...secretAffairPartners];
        const allTargetPartnerIdSet = new Set(allTargetPartners.map((p) => p.id));

        const leavingPartners: TributeState[] = [];
        const stayingPartners: TributeState[] = [];
        for (const p of allTargetPartners) {
          if (rollChance(getRomanticPartnerVoteLeaveChance(p))) {
            leavingPartners.push(p);
          } else {
            stayingPartners.push(p);
          }
        }
        const leavingPartnerIds = new Set(leavingPartners.map((p) => p.id));
        const defendingSide = [target, ...leavingPartners];
        const remainingTeamMembers = currentMembers.filter((m) => m.id !== target.id);
        const otherRemainingMembers = currentMembers.filter(
          (m) => m.id !== target.id && !leavingPartnerIds.has(m.id)
        );

        // If one or more romantic/secret affair partners decide to leave over the execution,
        // the remaining team needs strictly MORE than double (1 + leavingPartners.length) to guarantee an execution;
        // otherwise a fight starts between [target, ...leavingPartners] and otherRemainingMembers!
        if (
          leavingPartners.length > 0 &&
          otherRemainingMembers.length > 0 &&
          !canRestrainForExecution(otherRemainingMembers.length, defendingSide.length)
        ) {
          state.achievementFlags = {
            ...(state.achievementFlags ?? {}),
            anythingForLove: true,
          };
          const otherRemainingIdSet = new Set(otherRemainingMembers.map((m) => m.id));
          const defendingIdSet = new Set(defendingSide.map((m) => m.id));

          // Expose any secret affair partners stepping forward to defend target
          const revealedSecretDefenders = leavingPartners.filter((p) =>
            secretPartnerIdSet.has(p.id)
          );
          for (const sp of revealedSecretDefenders) {
            state.secretAffairs = state.secretAffairs.filter((sa) => {
              const mIds = getSecretAffairMemberIds(sa);
              return !(mIds.includes(target.id) && mIds.includes(sp.id));
            });
            addRomanticLink(target, sp);
          }
          // Sever cross-faction romantic links if any partner stayed on the executioners' side
          for (const def of defendingSide) {
            for (const opp of otherRemainingMembers) {
              if (isInRomanceWith(def, opp)) {
                removeRomanticLink(def, opp);
              }
            }
          }
          applyExecutionOrderHatreds(leader, defendingSide, otherRemainingMembers, true);

          const tPr = getPronouns(target);
          const lpNames = formatTributeNames(leavingPartners);
          const lpPoss =
            leavingPartners.length === 1 ? getPronouns(leavingPartners[0]).poss : 'their';
          const secretRevealNote =
            revealedSecretDefenders.length > 0
              ? ` (exposing ${formatTributeNames(revealedSecretDefenders)}'s secret romance with ${target.name})`
              : '';
          const defendText = `${plotIntro}.${voterSummary} With the vote passing (${inFavor} to ${against}${tieVoteNote}; ${voteBreakdown}), they move to execute ${target.name}—but ${lpNames} ${pv(leavingPartners, 'refuses', 'refuse')} to stand by and ${pv(leavingPartners, 'defends', 'defend')} ${lpPoss} romantic partner${secretRevealNote}! With too few teammates left to restrain all ${defendingSide.length} of them, ${formatTributeNames(defendingSide)} ${pv(defendingSide, 'fights', 'fight')} back against ${formatTributeNames(otherRemainingMembers)}!${convinceContextNote}`;
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: defendText,
            involvedIds: Array.from(
              new Set([
                ...(isLeader ? [leader.id] : [actor.id, leader.id]),
                ...defendingSide.map((m) => m.id),
              ])
            ),
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'convince_kill',
            summary: isLeader
              ? `${actor.name} rallied the team (${inFavor}–${against}${tieSummaryNote}) to execute ${targetSummaryLabel}, but ${lpNames} joined ${target.name} in fighting back. ${voteBreakdown}.`
              : `${actor.name} convinced leader ${leader.name} and the team (${inFavor}–${against}${tieSummaryNote}) to execute ${targetRef}, but ${lpNames} joined ${target.name} in fighting back. ${voteBreakdown}.`,
            targets: [target],
          });
          tagLatestBetrayalPartners(getAliveProtectedPartners(target.id));
          recordedSplitFactions = [
            {
              label: defendingSide.length > 2 ? 'Targeted Group' : 'Targeted Couple',
              memberNames: defendingSide.map((m) => m.name),
            },
            {
              label: 'Remaining Team',
              memberNames: otherRemainingMembers.map((m) => m.name),
            },
          ];
          splitOffSubteam(
            state,
            team,
            defendingSide,
            otherRemainingMembers,
            phaseLabel,
            'fought back together against execution vote',
            { skipHate: true }
          );
          for (const m of otherRemainingMembers) {
            addHate(target, m, 'betrayed_team', `trying to kill ${tPr.obj}`);
            addHate(
              m,
              target,
              'resisted_execution',
              `defending ${tPr.refl} after being sentenced to death`
            );
            for (const lp of leavingPartners) {
              const lpPr = getPronouns(lp);
              const partnerLabel = secretPartnerIdSet.has(lp.id)
                ? 'secret romantic partner'
                : 'romantic partner';
              addHate(
                lp,
                m,
                'betrayed_team',
                `trying to execute ${lpPr.poss} ${partnerLabel} ${target.name}`
              );
              addHate(
                m,
                lp,
                'resisted_execution',
                `defending ${lpPr.poss} partner ${target.name} after ${tPr.subj} ${v(target, 'was', 'were')} sentenced to death`
              );
            }
          }
          // Ensure no lingering references in unused sets
          void otherRemainingIdSet;
          void defendingIdSet;
          onCombatTrigger(defendingSide, otherRemainingMembers, true);
          break;
        }

        if (
          leavingPartners.length === 0 &&
          !canRestrainForExecution(remainingTeamMembers.length, 1)
        ) {
          applyExecutionOrderHatreds(leader, [target], remainingTeamMembers, true);
          const tPr = getPronouns(target);
          const fightText = `${plotIntro}.${voterSummary} With the vote passing (${inFavor} to ${against}${tieVoteNote}; ${voteBreakdown}), they move to execute ${target.name}—but with too few teammates to restrain ${tPr.obj}, ${target.name} fights back!${convinceContextNote}`;
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: fightText,
            involvedIds: isLeader ? [leader.id, target.id] : [actor.id, leader.id, target.id],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'convince_kill',
            summary: isLeader
              ? `${actor.name} rallied the team (${inFavor}–${against}${tieSummaryNote}) to turn on ${targetSummaryLabel}, sparking a fight. ${voteBreakdown}.`
              : `${actor.name} convinced leader ${leader.name} and the team (${inFavor}–${against}${tieSummaryNote}) to turn on ${targetRef}, sparking a fight. ${voteBreakdown}.`,
            targets: [target],
          });
          tagLatestBetrayalPartners(getAliveProtectedPartners(target.id));
          recordedSplitFactions = [
            { label: 'Targeted Member', memberNames: [target.name] },
            { label: 'Remaining Team', memberNames: remainingTeamMembers.map((m) => m.name) },
          ];
          splitOffSubteam(
            state,
            team,
            [target],
            remainingTeamMembers,
            phaseLabel,
            'fought back against execution vote',
            { skipHate: true }
          );
          for (const m of remainingTeamMembers) {
            addHate(target, m, 'betrayed_team', `trying to kill ${tPr.obj}`);
            addHate(
              m,
              target,
              'resisted_execution',
              `defending ${tPr.refl} after being sentenced to death`
            );
          }
          onCombatTrigger([target], remainingTeamMembers, true);
          break;
        }
        applyExecutionOrderHatreds(leader, [target], remainingTeamMembers, false);
        const convinceExecText = `${plotIntro}.${voterSummary} With the vote passing (${inFavor} to ${against}${tieVoteNote}; ${voteBreakdown}), they execute ${target.name}.${convinceContextNote}`;
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: convinceExecText,
          involvedIds: isLeader ? [leader.id, target.id] : [actor.id, leader.id, target.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'convince_kill',
          summary: isLeader
            ? `${actor.name} rallied the team (${inFavor}–${against}${tieSummaryNote}) to execute ${targetSummaryLabel}. ${voteBreakdown}.`
            : `${actor.name} convinced leader ${leader.name} and the team (${inFavor}–${against}${tieSummaryNote}) to execute ${targetRef}. ${voteBreakdown}.`,
          targets: [target],
        });
        tagLatestBetrayalPartners(getAliveProtectedPartners(target.id));
        const convinceBlockedMournerIds = inFavorMembers.map((m) => m.id);
        killTribute(
          state,
          target,
          `executed by ${leader.name} and ${getPronouns(target).poss} own team`,
          phaseLabel,
          logs,
          leader.id,
          false,
          'betrayed',
          undefined,
          convinceBlockedMournerIds
        );
        const aliveOtherRemaining = otherRemainingMembers.filter((m) => m.alive);
        const otherRemainingIds = aliveOtherRemaining.map((m) => m.id);
        const aliveLeavingPartners = leavingPartners.filter((p) => p.alive);
        const aliveStayingPartners = stayingPartners.filter((p) => p.alive);

        for (const p of [...aliveLeavingPartners, ...aliveStayingPartners]) {
          const pp = getPronouns(p);
          const partnerLabel = secretPartnerIdSet.has(p.id)
            ? 'secret romantic partner'
            : 'romantic partner';
          for (const m of aliveOtherRemaining) {
            if (m.id === p.id || allTargetPartnerIdSet.has(m.id)) continue;
            addHate(p, m, 'killed_lover', `killing ${pp.poss} ${partnerLabel} ${target.name}`);
            if (!m.killedLoverOfIds.includes(p.id)) {
              m.killedLoverOfIds.push(p.id);
            }
          }
        }

        if (aliveLeavingPartners.length > 0) {
          const leaveIds = new Set(aliveLeavingPartners.map((p) => p.id));
          if (state.teams[team.id]) {
            const oldLeaderId = state.teams[team.id].leaderId;
            recordTeamMembershipEvent(
              state,
              team.id,
              'left',
              aliveLeavingPartners,
              phaseLabel,
              `left the team after ${target.name} was executed`
            );
            state.teams[team.id].memberIds = otherRemainingIds;
            if (leaveIds.has(oldLeaderId) && otherRemainingIds.length >= 2) {
              const oldLeaderName = state.tributes[oldLeaderId]?.name ?? 'Unknown';
              const newTeamLeader = electNewTeamLeader(
                state,
                state.teams[team.id],
                Array.from(leaveIds)
              );
              if (newTeamLeader && !leaveIds.has(newTeamLeader.id)) {
                recordTeamLeaderChange(
                  state,
                  team.id,
                  oldLeaderName,
                  newTeamLeader.name,
                  phaseLabel,
                  'previous leader left after their romantic partner was executed'
                );
              }
            }
            if (otherRemainingIds.length === 0) {
              delete state.teams[team.id];
              endTeamRecord(state, team.id, phaseLabel, 'all remaining members departed');
            } else {
              dissolveTeamIfSingle(
                state,
                team.id,
                phaseLabel,
                'reduced to one member after grieving partner(s) left'
              );
            }
          }
          if (aliveLeavingPartners.length >= 2) {
            const newTeamId = nextId('team');
            const newLeaderPick = aliveLeavingPartners.reduce((best, cur) =>
              cur.initialCha > best.initialCha ? cur : best
            );
            const newTeam: TeamState = {
              id: newTeamId,
              leaderId: newLeaderPick.id,
              memberIds: aliveLeavingPartners.map((p) => p.id),
              location: aliveLeavingPartners[0].location,
              trap: null,
            };
            state.teams[newTeamId] = newTeam;
            for (const p of aliveLeavingPartners) p.teamId = newTeamId;
            recordTeamFormed(
              state,
              newTeam,
              phaseLabel,
              `left together after ${target.name} was executed`
            );
          } else {
            aliveLeavingPartners[0].teamId = null;
          }
          markBetrayalBlacklist(
            aliveLeavingPartners.map((p) => p.id),
            otherRemainingIds,
            state,
            { skipHate: true }
          );
          const lpNames = formatTributeNames(aliveLeavingPartners);
          const lpPoss =
            aliveLeavingPartners.length === 1
              ? getPronouns(aliveLeavingPartners[0]).poss
              : 'their';
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `Devastated by ${target.name}'s execution, ${lpNames} ${pv(aliveLeavingPartners, 'leaves', 'leave')} the team${aliveLeavingPartners.length === 1 ? ' alone' : ' together'}, hating everyone else on the team for killing ${lpPoss} romantic partner.`,
            involvedIds: [...aliveLeavingPartners.map((p) => p.id), target.id, ...otherRemainingIds],
          });
          const leaveDest = relocateFleeingFromCornucopia(state, aliveLeavingPartners);
          if (leaveDest) {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${lpNames} ${pv(aliveLeavingPartners, 'leaves', 'leave')} ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} for ${leaveDest}.`,
              involvedIds: aliveLeavingPartners.map((p) => p.id),
            });
          }
          if (otherRemainingIds.length > 0) {
            recordedSplitFactions = [
              {
                label: aliveLeavingPartners.length > 1 ? 'Left Together' : 'Left Alone',
                memberNames: aliveLeavingPartners.map((p) => p.name),
              },
              {
                label: 'Remaining Team',
                memberNames: otherRemainingIds
                  .map((id) => state.tributes[id]?.name)
                  .filter((n): n is string => Boolean(n)),
              },
            ];
          }
        }
        if (aliveStayingPartners.length > 0) {
          const spNames = formatTributeNames(aliveStayingPartners);
          const spPoss =
            aliveStayingPartners.length === 1
              ? getPronouns(aliveStayingPartners[0]).poss
              : 'their';
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${spNames} ${pv(aliveStayingPartners, 'stays', 'stay')} on the team for now after ${target.name}'s execution, but ${pv(aliveStayingPartners, 'hates', 'hate')} everyone else on the team for killing ${spPoss} romantic partner.`,
            involvedIds: [...aliveStayingPartners.map((p) => p.id), target.id, ...otherRemainingIds],
          });
        }
        onLootBodies?.(
          getTeamMembers(state, team.id).filter((m) => !allTargetPartnerIdSet.has(m.id)),
          [target]
        );
      } else {
        // Mutiny/rejection of leader! New leader chosen excluding previous leader & persuader(s)
        const excluded = isLeader ? [leader.id] : [leader.id, actor.id];
        for (const pp of protectedPartners) {
          if (pp.id !== leader.id && pp.id !== actor.id && !excluded.includes(pp.id)) {
            excluded.push(pp.id);
          }
        }
        const newLeader = electNewTeamLeader(state, team, excluded);
        if (!newLeader) continue;
        if (newLeader.id !== leader.id) {
          recordTeamLeaderChange(
            state,
            team.id,
            leader.name,
            newLeader.name,
            phaseLabel,
            'previous leader deposed after failed plot'
          );
        }

        const rejectedPlotText = `${plotIntro}.${voterSummary} The vote fails (${inFavor} to ${against}; ${voteBreakdown}), so the team rejects the plot, strips ${leader.name} of leadership, and chooses ${newLeader.name} as the new leader.${convinceContextNote}`;
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: rejectedPlotText,
          involvedIds: isLeader
            ? [leader.id, newLeader.id, target.id]
            : [actor.id, leader.id, newLeader.id, target.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'convince_kill',
          summary: `${actor.name} plotted to have the team kill ${targetRef}, but the team rejected the plot (${inFavor}–${against}) and deposed ${leader.name}. ${voteBreakdown}.`,
          targets: [target],
        });

        const plottedGroup = excluded.map((id) => state.tributes[id]).filter((t) => t?.alive);
        const sparedPlotters: TributeState[] = [];
        const condemnedPlotters: TributeState[] = [];
        const executedPlotters: TributeState[] = [];

        const remainingLoyalMembers = currentMembers.filter(
          (m) => m.alive && !excluded.includes(m.id)
        );
        for (const p of plottedGroup) {
          const hateSpare = getTeamHateSpareMultiplier(
            state,
            remainingLoyalMembers,
            [p]
          );
          const spProb =
            getSpareProbability(
              getEffectiveMorality(newLeader),
              p.cha,
              currentMembers.length - plottedGroup.length
            ) * hateSpare.multiplier;
          if (rollChance(spProb)) {
            recordLifeDebt(p, newLeader);
            sparedPlotters.push(p);
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${newLeader.name} spares ${p.name} and drives ${getPronouns(p).obj} out of the team.`,
              involvedIds: [newLeader.id, p.id],
            });
          } else {
            condemnedPlotters.push(p);
          }
        }

        const condemnedFightBack =
          condemnedPlotters.length > 0 &&
          !canRestrainForExecution(remainingLoyalMembers.length, condemnedPlotters.length);

        if (condemnedPlotters.length > 0 && !condemnedFightBack) {
          applyExecutionOrderHatreds(newLeader, condemnedPlotters, remainingLoyalMembers, false);
          for (const p of condemnedPlotters) {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${newLeader.name} executes ${p.name} for plotting against the alliance.`,
              involvedIds: [newLeader.id, p.id],
            });
            killTribute(
              state,
              p,
              `executed by ${newLeader.name} after a failed plot`,
              phaseLabel,
              logs,
              newLeader.id,
              false,
              'executed after betrayal plot'
            );
            executedPlotters.push(p);
          }
        }

        const remainingLoyal = currentMembers
          .filter((m) => m.alive && !excluded.includes(m.id))
          .map((m) => m.id);
        if (state.teams[team.id]) {
          if (sparedPlotters.length > 0) {
            recordTeamMembershipEvent(
              state,
              team.id,
              'left',
              sparedPlotters,
              phaseLabel,
              'driven out after failed betrayal plot'
            );
          }
          if (condemnedFightBack) {
            recordTeamMembershipEvent(
              state,
              team.id,
              'left',
              condemnedPlotters,
              phaseLabel,
              'fought back against execution after failed betrayal plot'
            );
          }
          state.teams[team.id].memberIds = remainingLoyal;
          dissolveTeamIfSingle(
            state,
            team.id,
            phaseLabel,
            'reduced to one member after betrayal plot'
          );
        }

        if (sparedPlotters.length >= 2) {
          const newTeamId = nextId('team');
          const newTeam: TeamState = {
            id: newTeamId,
            leaderId: sparedPlotters[0].id,
            memberIds: sparedPlotters.map((p) => p.id),
            location: sparedPlotters[0].location,
            trap: null,
          };
          state.teams[newTeamId] = newTeam;
          for (const p of sparedPlotters) p.teamId = newTeamId;
          recordTeamFormed(
            state,
            newTeam,
            phaseLabel,
            'driven out together after failed betrayal plot'
          );
          markBetrayalBlacklist(
            sparedPlotters.map((p) => p.id),
            remainingLoyal,
            state
          );
        } else if (sparedPlotters.length === 1) {
          sparedPlotters[0].teamId = null;
          markBetrayalBlacklist([sparedPlotters[0].id], remainingLoyal, state);
        }

        if (sparedPlotters.length > 0) {
          const sparedDest = relocateFleeingFromCornucopia(state, sparedPlotters);
          if (sparedDest) {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${formatTributeNames(sparedPlotters)} ${pv(sparedPlotters, 'leaves', 'leave')} ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} for ${sparedDest}.`,
              involvedIds: sparedPlotters.map((p) => p.id),
            });
          }
          if (remainingLoyal.length > 0) {
            recordedSplitFactions = [
              { label: 'Driven-Out Plotter(s)', memberNames: sparedPlotters.map((p) => p.name) },
              {
                label: 'Remaining Team',
                memberNames: remainingLoyal
                  .map((id) => state.tributes[id]?.name)
                  .filter((n): n is string => Boolean(n)),
              },
            ];
          }
        }

        if (condemnedFightBack) {
          applyExecutionOrderHatreds(newLeader, condemnedPlotters, remainingLoyalMembers, true);
          if (condemnedPlotters.length >= 2) {
            const rebelTeamId = nextId('team');
            const rebelTeam: TeamState = {
              id: rebelTeamId,
              leaderId: condemnedPlotters[0].id,
              memberIds: condemnedPlotters.map((p) => p.id),
              location: condemnedPlotters[0].location,
              trap: null,
            };
            state.teams[rebelTeamId] = rebelTeam;
            for (const p of condemnedPlotters) p.teamId = rebelTeamId;
            recordTeamFormed(
              state,
              rebelTeam,
              phaseLabel,
              'fought back against execution after failed betrayal plot'
            );
          } else if (condemnedPlotters.length === 1) {
            condemnedPlotters[0].teamId = null;
          }
          markBetrayalBlacklist(
            condemnedPlotters.map((p) => p.id),
            remainingLoyal,
            state
          );
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${newLeader.name} tries to have ${formatTributeNames(condemnedPlotters)} executed for plotting against the alliance, but with too few loyalists to restrain ${condemnedPlotters.length > 1 ? 'them' : getPronouns(condemnedPlotters[0]).obj}, a fight erupts!`,
            involvedIds: [newLeader.id, ...condemnedPlotters.map((p) => p.id)],
          });
          recordedSplitFactions = [
            { label: 'Condemned Plotter(s)', memberNames: condemnedPlotters.map((p) => p.name) },
            {
              label: 'Remaining Team',
              memberNames: remainingLoyalMembers.map((m) => m.name),
            },
          ];
          onCombatTrigger(condemnedPlotters, remainingLoyalMembers, true);
        }

        if (executedPlotters.length > 0) {
          const loyalTributes = remainingLoyal
            .map((id) => state.tributes[id])
            .filter((t): t is TributeState => Boolean(t && t.alive));
          onLootBodies?.(loyalTributes, executedPlotters);
        }
      }
      if (!hasRemainingWidowVendetta(actorIdx)) break;
      continue;
    }

    if (chosenAction === 'mutiny') {
      const oldLeader = state.tributes[team.leaderId];
      if (!oldLeader || oldLeader.id === actor.id || protectedPartnerIds.has(oldLeader.id)) {
        continue;
      }

      const oldLeaderRef = formatBetrayalTargetRef(actor, oldLeader, actor.loverId);
      const mutinyContextNote = buildBetrayalContextNote(state, actor, [oldLeader], {
        mentionPartnerInline: true,
      });

      const aliveProtectedForMutiny = getAliveProtectedPartners(oldLeader.id);
      actorJoiningPartnerIds = aliveProtectedForMutiny.map((p) => p.id);
      const mutineers: TributeState[] = [actor, ...aliveProtectedForMutiny];
      const loyalists: TributeState[] = [oldLeader];

      for (const m of currentMembers) {
        if (m.id === actor.id || m.id === oldLeader.id || protectedPartnerIds.has(m.id)) continue;
        if (shouldTeammateJoinMutiny(state, m, actor, oldLeader, currentMembers)) {
          mutineers.push(m);
        } else {
          loyalists.push(m);
        }
      }

      if (loyalists.length === 1 && mutineers.length === currentMembers.length - 1) {
        // Everyone else joined the mutiny -> old leader deposed!
        if (mutineers.length >= 2) {
          actor.stats.fullMutinyTakeover = true;
        }
        team.leaderId = actor.id;
        recordTeamLeaderChange(
          state,
          team.id,
          oldLeader.name,
          actor.name,
          phaseLabel,
          'took leadership via mutiny'
        );
        const hateSpare = getTeamHateSpareMultiplier(state, mutineers, [oldLeader]);
        const spareProb =
          getSpareProbability(
            getEffectiveMorality(actor),
            oldLeader.cha,
            mutineers.length
          ) * hateSpare.multiplier;
        const partnerBackingNote =
          aliveProtectedForMutiny.length > 0
            ? ` (backed by ${formatTributeNames(aliveProtectedForMutiny)})`
            : '';
        if (rollChance(spareProb)) {
          recordLifeDebt(oldLeader, actor);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name}${partnerBackingNote} leads a successful mutiny, turning the entire team against ${oldLeaderRef}. ${actor.name} spares ${oldLeader.name} and banishes ${getPronouns(oldLeader).obj}.${mutinyContextNote}`,
            involvedIds: [
              actor.id,
              oldLeader.id,
              ...aliveProtectedForMutiny.map((p) => p.id),
            ],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'mutiny',
            summary: `${actor.name}${partnerBackingNote} led a unanimous mutiny against ${oldLeaderRef} and banished ${getPronouns(oldLeader).obj}.`,
            targets: [oldLeader],
          });
          team.memberIds = mutineers.map((m) => m.id);
          oldLeader.teamId = null;
          recordTeamMembershipEvent(
            state,
            team.id,
            'left',
            [oldLeader],
            phaseLabel,
            'banished in mutiny'
          );
          markBetrayalBlacklist([oldLeader.id], team.memberIds, state);
          const banishedLeaderDest = relocateFleeingFromCornucopia(state, [oldLeader]);
          if (banishedLeaderDest) {
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${oldLeader.name} retreats from ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} into ${banishedLeaderDest}.`,
              involvedIds: [oldLeader.id],
            });
          }
          recordedSplitFactions = [
            { label: 'Mutineers', memberNames: mutineers.map((m) => m.name) },
            { label: 'Banished Leader', memberNames: [oldLeader.name] },
          ];
          dissolveTeamIfSingle(
            state,
            team.id,
            phaseLabel,
            'reduced to one member after mutiny'
          );
        } else {
          if (!canRestrainForExecution(mutineers.length, 1)) {
            applyExecutionOrderHatreds(actor, [oldLeader], mutineers, true);
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${actor.name}${partnerBackingNote} leads a mutiny against ${oldLeaderRef} and moves to execute ${getPronouns(oldLeader).obj}—but without enough mutineers to restrain ${getPronouns(oldLeader).obj}, ${oldLeader.name} fights back!${mutinyContextNote}`,
              involvedIds: [
                actor.id,
                oldLeader.id,
                ...aliveProtectedForMutiny.map((p) => p.id),
              ],
            });
            recordBetrayal(state, {
              phaseLabel,
              betrayer: actor,
              kind: 'mutiny',
              summary: `${actor.name}${partnerBackingNote} led a mutiny against ${oldLeaderRef}, who fought back against execution.`,
              targets: [oldLeader],
            });
            recordedSplitFactions = [
              { label: 'Mutineers', memberNames: mutineers.map((m) => m.name) },
              { label: 'Deposed Leader', memberNames: [oldLeader.name] },
            ];
            splitOffSubteam(
              state,
              team,
              [oldLeader],
              mutineers,
              phaseLabel,
              'fought back during mutiny',
              {
                mutualHate: true,
                reasonAToB: (a) => `trying to kill ${getPronouns(a).obj}`,
              }
            );
            onCombatTrigger(mutineers, [oldLeader], true);
            break;
          }
          applyExecutionOrderHatreds(actor, [oldLeader], mutineers, false);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name}${partnerBackingNote} leads a unanimous mutiny against ${oldLeaderRef} and executes ${getPronouns(oldLeader).obj}.${mutinyContextNote}`,
            involvedIds: [
              actor.id,
              oldLeader.id,
              ...aliveProtectedForMutiny.map((p) => p.id),
            ],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'mutiny',
            summary: `${actor.name}${partnerBackingNote} led a unanimous mutiny against ${oldLeaderRef} and executed ${getPronouns(oldLeader).obj}.`,
            targets: [oldLeader],
          });
          killTribute(
            state,
            oldLeader,
            `executed by ${actor.name} during a mutiny`,
            phaseLabel,
            logs,
            actor.id,
            false,
            'betrayed'
          );
          onLootBodies?.(
            mutineers.filter((m) => m.alive),
            [oldLeader]
          );
        }
      } else if (
        mutineers.every((m) => m.id === actor.id || protectedPartnerIds.has(m.id))
      ) {
        const noOtherJoined = true;
        if (noOtherJoined) {
          const hateSpare = getTeamHateSpareMultiplier(state, loyalists, mutineers);
          const spareProb =
            getSpareProbability(
              getEffectiveMorality(oldLeader),
              actor.cha,
              loyalists.length
            ) * hateSpare.multiplier;
          if (rollChance(spareProb)) {
            for (const m of mutineers) recordLifeDebt(m, oldLeader);
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${actor.name} fails to recruit anyone for a mutiny against ${oldLeaderRef}. ${oldLeader.name} spares ${formatTributeNames(mutineers)} and casts ${mutineers.length > 1 ? 'them' : getPronouns(actor).obj} out.${mutinyContextNote}`,
              involvedIds: [oldLeader.id, ...mutineers.map((m) => m.id)],
            });
            recordBetrayal(state, {
              phaseLabel,
              betrayer: actor,
              kind: 'mutiny',
              summary: `${actor.name} failed to rally a mutiny against ${oldLeaderRef} and was cast out${aliveProtectedForMutiny.length > 0 ? ` with ${formatTributeNames(aliveProtectedForMutiny)}` : ''}.`,
              targets: [oldLeader],
            });
            team.memberIds = loyalists.map((l) => l.id);
            recordTeamMembershipEvent(
              state,
              team.id,
              'left',
              mutineers,
              phaseLabel,
              'cast out after failed mutiny'
            );
            if (mutineers.length >= 2) {
              const duoId = nextId('team');
              const duoTeam: TeamState = {
                id: duoId,
                leaderId: actor.id,
                memberIds: mutineers.map((m) => m.id),
                location: actor.location,
                trap: null,
              };
              state.teams[duoId] = duoTeam;
              for (const m of mutineers) m.teamId = duoId;
              recordTeamFormed(
                state,
                duoTeam,
                phaseLabel,
                'cast out together after failed mutiny'
              );
            } else {
              actor.teamId = null;
            }
            markBetrayalBlacklist(
              mutineers.map((m) => m.id),
              loyalists.map((l) => l.id),
              state
            );
            handleLeftBehindRomanticPartnersOnDeparture(
              state,
              mutineers,
              loyalists,
              logs,
              phaseLabel,
              'leaving the team without them after a failed mutiny'
            );
            const castOutDest = relocateFleeingFromCornucopia(state, mutineers);
            if (castOutDest) {
              logs.push({
                id: nextId('log'),
                category: 'social',
                text: `${formatTributeNames(mutineers)} ${pv(mutineers, 'leaves', 'leave')} ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} for ${castOutDest}.`,
                involvedIds: mutineers.map((m) => m.id),
              });
            }
            recordedSplitFactions = [
              { label: 'Cast-Out Mutineer(s)', memberNames: mutineers.map((m) => m.name) },
              { label: 'Loyalist Team', memberNames: loyalists.map((l) => l.name) },
            ];
            dissolveTeamIfSingle(
              state,
              team.id,
              phaseLabel,
              'reduced to one member after failed mutiny'
            );
          } else {
            if (!canRestrainForExecution(loyalists.length, mutineers.length)) {
              applyExecutionOrderHatreds(oldLeader, mutineers, loyalists, true);
              logs.push({
                id: nextId('log'),
                category: 'social',
                text: `${actor.name}'s mutiny attempt against ${oldLeaderRef} fails, and ${oldLeader.name} orders ${formatTributeNames(mutineers)} executed—but with too few loyalists to restrain ${mutineers.length > 1 ? 'them' : getPronouns(actor).obj}, a fight erupts!${mutinyContextNote}`,
                involvedIds: [oldLeader.id, ...mutineers.map((m) => m.id)],
              });
              recordBetrayal(state, {
                phaseLabel,
                betrayer: actor,
                kind: 'mutiny',
                summary: `${actor.name} failed to rally a mutiny against ${oldLeaderRef} and fought back when ${oldLeader.name} ordered an execution.`,
                targets: [oldLeader],
              });
              recordedSplitFactions = [
                { label: 'Mutineer(s)', memberNames: mutineers.map((m) => m.name) },
                { label: 'Loyalists', memberNames: loyalists.map((l) => l.name) },
              ];
              splitOffSubteam(
                state,
                team,
                mutineers,
                loyalists,
                phaseLabel,
                'fought back after failed mutiny'
              );
              onCombatTrigger(mutineers, loyalists, true);
              break;
            }
            applyExecutionOrderHatreds(oldLeader, mutineers, loyalists, false);
            logs.push({
              id: nextId('log'),
              category: 'social',
              text: `${actor.name}'s mutiny attempt against ${oldLeaderRef} fails completely, and ${oldLeader.name} executes ${formatTributeNames(mutineers)}.${mutinyContextNote}`,
              involvedIds: [oldLeader.id, ...mutineers.map((m) => m.id)],
            });
            recordBetrayal(state, {
              phaseLabel,
              betrayer: actor,
              kind: 'mutiny',
              summary: `${actor.name} failed to rally a mutiny against ${oldLeaderRef} and was executed.`,
              targets: [oldLeader],
            });
            for (const m of mutineers) {
              killTribute(
                state,
                m,
                `executed by ${oldLeader.name} for a failed mutiny`,
                phaseLabel,
                logs,
                oldLeader.id,
                false,
                'executed after betrayal plot'
              );
            }
            onLootBodies?.(
              loyalists.filter((l) => l.alive),
              mutineers
            );
          }
        } else {
          // Some joined, some stayed
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${actor.name} sparks a mutiny against ${oldLeaderRef}, splitting the alliance into two opposing factions (${formatTributeNames(mutineers)} vs ${formatTributeNames(loyalists)})!${mutinyContextNote}`,
            involvedIds: currentMembers.map((m) => m.id),
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: actor,
            kind: 'mutiny',
            summary: `${actor.name} sparked a mutiny against ${oldLeaderRef}, splitting the alliance into two fighting factions.`,
            targets: [oldLeader],
          });
          recordedSplitFactions = [
            { label: 'Mutineers', memberNames: mutineers.map((m) => m.name) },
            { label: 'Loyalists', memberNames: loyalists.map((l) => l.name) },
          ];
          splitOffSubteam(
            state,
            team,
            mutineers,
            loyalists,
            phaseLabel,
            'split during mutiny'
          );
          onCombatTrigger(mutineers, loyalists, true);
        }
      } else {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${actor.name} sparks a mutiny against ${oldLeaderRef}, splitting the alliance into two opposing factions (${formatTributeNames(mutineers)} vs ${formatTributeNames(loyalists)})!${mutinyContextNote}`,
          involvedIds: currentMembers.map((m) => m.id),
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: actor,
          kind: 'mutiny',
          summary: `${actor.name} sparked a mutiny against ${oldLeaderRef}, splitting the alliance into two fighting factions.`,
          targets: [oldLeader],
        });
        recordedSplitFactions = [
          { label: 'Mutineers', memberNames: mutineers.map((m) => m.name) },
          { label: 'Loyalists', memberNames: loyalists.map((l) => l.name) },
        ];
        splitOffSubteam(
          state,
          team,
          mutineers,
          loyalists,
          phaseLabel,
          'split during mutiny'
        );
        onCombatTrigger(mutineers, loyalists, true);
      }
      if (!hasRemainingWidowVendetta(actorIdx)) break;
    }
      } finally {
        if (state.betrayalHistory.length > actorBetrayalStartIdx) {
          const iterBetrayerIds = new Set<string>([actor.id, ...actorJoiningPartnerIds]);
          for (let bi = actorBetrayalStartIdx; bi < state.betrayalHistory.length; bi++) {
            iterBetrayerIds.add(state.betrayalHistory[bi].betrayerId);
            const pIds = betrayalPartnerIdsByIdx.get(bi);
            if (pIds) {
              for (const pid of pIds) iterBetrayerIds.add(pid);
            }
          }
          for (let li = actorLogStartIdx; li < logs.length; li++) {
            const entry = logs[li];
            if (
              entry.category === 'system' ||
              entry.category === 'sponsor' ||
              entry.category === 'hazard' ||
              entry.category === 'weather'
            ) {
              continue;
            }
            if (
              /\b(?:pays respects|pay respects|closes .+? eyes|honors|takes over as leader|elected .* leader|scavenges|loots|claims the|leaves? .+? for |retreats? from .+? into |stumbles|treats|bandages)\b/i.test(
                entry.text
              )
            ) {
              continue;
            }
            const involvedSet = new Set(entry.involvedIds ?? []);
            const matched = Array.from(iterBetrayerIds).filter(
              (id) =>
                involvedSet.has(id) ||
                (state.tributes[id]?.name && entry.text.includes(state.tributes[id].name))
            );
            if (matched.length > 0 && (entry.category === 'social' || entry.category === 'betrayal')) {
              entry.category = 'betrayal';
              entry.betrayerIds = Array.from(
                new Set([...(entry.betrayerIds ?? []), ...matched])
              );
            }
          }
        }
      }
  }
  } finally {
    if (state.betrayalHistory.length > betrayalCountBefore) {
      const aftermath = buildBetrayalTeamAftermath(state, initialMemberIds);
      const rawNewDeaths = state.deathLog.slice(deathLogCountBefore);
      const newDeaths = rawNewDeaths.map((d) => ({
        tributeId: d.tributeId,
        tributeName: d.name,
        district: d.district,
        causeOfDeath: d.causeOfDeath,
        killerName: d.killerName,
      }));
      const awardedSpotlightKeys = new Set<string>();
      for (let i = betrayalCountBefore; i < state.betrayalHistory.length; i++) {
        if (!state.betrayalHistory[i].teamAftermath) {
          state.betrayalHistory[i].teamAftermath = aftermath;
        }
        if (recordedSplitFactions && recordedSplitFactions.length >= 2) {
          state.betrayalHistory[i].splitFactions = recordedSplitFactions;
        }
        if (newDeaths.length > 0) {
          state.betrayalHistory[i].deaths = newDeaths;
          const bRec = state.betrayalHistory[i];
          finalizeBetrayalAllyKillBadDeeds(state, bRec, rawNewDeaths);
          const bTribute = state.tributes[bRec.betrayerId];
          const explicitPartnerIds = betrayalPartnerIdsByIdx.get(i) ?? [];
          // Also include any living romantic partner of the betrayer who was on the same initial team,
          // NOT a target of this betrayal, and remained allied with the betrayer (e.g. mutiny or failed plot).
          const targetIdSet = new Set(bRec.targetIds);
          const inferredPartnerIds =
            bTribute
              ? getPartnerIds(bTribute).filter((pid) => {
                  if (pid === bRec.betrayerId || targetIdSet.has(pid)) return false;
                  if (!initialMemberIds.includes(pid)) return false;
                  const p = state.tributes[pid];
                  return Boolean(
                    p &&
                      p.alive &&
                      !doesHate(p, bRec.betrayerId) &&
                      (p.teamId === bTribute.teamId || explicitPartnerIds.includes(pid))
                  );
                })
              : [];
          const coPartnerIdSet = new Set([...explicitPartnerIds, ...inferredPartnerIds]);
          const spotlightRecipients: TributeState[] = [];
          if (bTribute && bTribute.alive) spotlightRecipients.push(bTribute);
          for (const pid of coPartnerIdSet) {
            if (pid === bRec.betrayerId) continue;
            const p = state.tributes[pid];
            if (p && p.alive) spotlightRecipients.push(p);
          }
          const spotlightKey = spotlightRecipients
            .map((r) => r.id)
            .sort()
            .join('|');
          if (spotlightKey && !awardedSpotlightKeys.has(spotlightKey)) {
            awardedSpotlightKeys.add(spotlightKey);
            if (spotlightRecipients.length === 1) {
              awardSponsorSpotlight(
                state,
                spotlightRecipients[0],
                `The Capitol erupts over ${spotlightRecipients[0].name}'s ruthless betrayal!`,
                logs,
                bRec.targetIds
              );
            } else if (spotlightRecipients.length >= 2) {
              awardCombinedSponsorSpotlight(
                state,
                spotlightRecipients,
                `The Capitol erupts over ${formatTributeNames(spotlightRecipients)}'s ruthless betrayal!`,
                logs,
                bRec.targetIds
              );
            }
          }
        }
      }
    }
  }
}

function splitOffSubteam(
  state: EngineState,
  originalTeam: TeamState,
  rebels: TributeState[],
  loyalists: TributeState[],
  phaseLabel = 'Unknown',
  reason = 'split apart',
  blacklistOptions?: {
    mutualHate?: boolean;
    reasonBToA?: string | ((hater: TributeState) => string);
    reasonAToB?: string | ((hater: TributeState) => string);
    skipHate?: boolean;
  }
): void {
  const rebelIds = rebels.map((r) => r.id);
  const loyalIds = loyalists.map((l) => l.id);
  markBetrayalBlacklist(rebelIds, loyalIds, state, blacklistOptions);

  if (loyalists.length >= 2) {
    originalTeam.memberIds = loyalIds;
    recordTeamMembershipEvent(
      state,
      originalTeam.id,
      'left',
      rebels,
      phaseLabel,
      reason
    );
    if (!loyalIds.includes(originalTeam.leaderId)) {
      const prevLeaderId = originalTeam.leaderId;
      const newLeader = electNewTeamLeader(state, originalTeam);
      if (newLeader && newLeader.id !== prevLeaderId) {
        recordTeamLeaderChange(
          state,
          originalTeam.id,
          state.tributes[prevLeaderId]?.name ?? 'Unknown',
          newLeader.name,
          phaseLabel,
          `previous leader ${reason}`
        );
      }
    }
  } else {
    delete state.teams[originalTeam.id];
    endTeamRecord(state, originalTeam.id, phaseLabel, reason);
    for (const l of loyalists) {
      l.teamId = null;
    }
  }

  if (rebels.length >= 2) {
    const rebelTeamId = nextId('team');
    const rebelTeam: TeamState = {
      id: rebelTeamId,
      leaderId: rebels[0].id,
      memberIds: rebelIds,
      location: rebels[0].location,
      trap: null,
    };
    state.teams[rebelTeamId] = rebelTeam;
    for (const r of rebels) r.teamId = rebelTeamId;
    recordTeamFormed(state, rebelTeam, phaseLabel, reason);
  } else if (rebels.length === 1) {
    rebels[0].teamId = null;
  }
}

type SupplyMutinyCombatCallback = (
  state: EngineState,
  partyA: TributeState[],
  partyB: TributeState[],
  logs: LogEntry[],
  phaseLabel: string
) => void;

type SupplyMutinyLootCallback = (
  state: EngineState,
  winners: TributeState[],
  losers: TributeState[],
  logs: LogEntry[],
  phaseLabel: string
) => void;

let supplyMutinyCombatCallback: SupplyMutinyCombatCallback | null = null;
let supplyMutinyLootCallback: SupplyMutinyLootCallback | null = null;

export function registerSupplyMutinyCombatHandlers(
  combatFn: SupplyMutinyCombatCallback,
  lootFn: SupplyMutinyLootCallback
): void {
  supplyMutinyCombatCallback = combatFn;
  supplyMutinyLootCallback = lootFn;
}

function runSupplyRefusalMutiny(
  state: EngineState,
  team: TeamState,
  instigator: TributeState,
  evilLeader: TributeState,
  itemLabel: string,
  logs: LogEntry[],
  phaseLabel: string
): void {
  if (!state.teams[team.id]) return;
  const currentMembers = getTeamMembers(state, team.id);
  if (currentMembers.length < 2) return;
  if (!instigator.alive || !evilLeader.alive || instigator.id === evilLeader.id) return;
  if (instigator.isBlackLanternMinion) return;
  if (isSameDistrictCoVictorProtected(state, instigator, evilLeader, currentMembers)) return;
  // Blood Oath / Protective Pact allies are much less likely to mutiny against each other
  if (
    isBloodOathPair(instigator, evilLeader) &&
    !rollChance(BLOOD_OATH_BETRAYAL_MULTIPLIER)
  ) {
    return;
  }
  // Tributes revived by this leader are significantly less likely to mutiny against them
  if (instigator.revivedById && instigator.revivedById === evilLeader.id && !rollChance(0.12)) {
    return;
  }

  const initialMemberIds = currentMembers.map((m) => m.id);
  const betrayalCountBefore = state.betrayalHistory.length;
  const deathLogCountBefore = state.deathLog.length;
  let recordedSplitFactions: { label: string; memberNames: string[] }[] | undefined;

  try {
    const protectedPartners = getLivingPartners(state, instigator).filter(
      (p) =>
        p.id !== evilLeader.id &&
        currentMembers.some((m) => m.id === p.id) &&
        !hasAffairGrudgeAgainst(instigator, p.id)
    );
    const bloodOathMutinyAlly = getLivingBloodOathPartnerOnTeam(
      state,
      instigator,
      currentMembers
    );
    if (
      bloodOathMutinyAlly &&
      bloodOathMutinyAlly.id !== evilLeader.id &&
      !protectedPartners.some((p) => p.id === bloodOathMutinyAlly.id) &&
      rollChance(BLOOD_OATH_ACCOMPLICE_JOIN_CHANCE)
    ) {
      protectedPartners.push(bloodOathMutinyAlly);
    }
    const protectedPartnerIds = new Set(protectedPartners.map((p) => p.id));

    const mutineers: TributeState[] = [instigator, ...protectedPartners];
    const loyalists: TributeState[] = [evilLeader];

    for (const m of currentMembers) {
      if (
        m.id === instigator.id ||
        m.id === evilLeader.id ||
        protectedPartnerIds.has(m.id)
      ) {
        continue;
      }
      if (shouldTeammateJoinMutiny(state, m, instigator, evilLeader, currentMembers)) {
        mutineers.push(m);
      } else {
        loyalists.push(m);
      }
    }

    if (loyalists.length === 1 && mutineers.length === currentMembers.length - 1) {
      // Unanimous mutiny against the hoarding leader
      if (mutineers.length >= 2) {
        instigator.stats.fullMutinyTakeover = true;
      }
      team.leaderId = instigator.id;
      recordTeamLeaderChange(
        state,
        team.id,
        evilLeader.name,
        instigator.name,
        phaseLabel,
        `took leadership via mutiny after ${evilLeader.name} hoarded ${itemLabel}`
      );
      const hateSpare = getTeamHateSpareMultiplier(state, mutineers, [evilLeader]);
      const spareProb =
        getSpareProbability(
          getEffectiveMorality(instigator),
          evilLeader.cha,
          mutineers.length
        ) * hateSpare.multiplier;
      if (rollChance(spareProb)) {
        recordLifeDebt(evilLeader, instigator);
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${instigator.name} rallies the entire team to mutiny against ${evilLeader.name} for hoarding ${itemLabel}! ${instigator.name} spares ${evilLeader.name} and banishes ${getPronouns(evilLeader).obj}.`,
          involvedIds: [instigator.id, evilLeader.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: instigator,
          kind: 'mutiny',
          summary: `${instigator.name} led a unanimous mutiny against ${evilLeader.name} over hoarded ${itemLabel} and banished ${getPronouns(evilLeader).obj}.`,
          targets: [evilLeader],
        });
        team.memberIds = mutineers.map((m) => m.id);
        evilLeader.teamId = null;
        recordTeamMembershipEvent(
          state,
          team.id,
          'left',
          [evilLeader],
          phaseLabel,
          'banished in supply mutiny'
        );
        markBetrayalBlacklist([evilLeader.id], team.memberIds, state);
        const dest = relocateFleeingFromCornucopia(state, [evilLeader]);
        if (dest) {
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${evilLeader.name} retreats from ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} into ${dest}.`,
            involvedIds: [evilLeader.id],
          });
        }
        recordedSplitFactions = [
          { label: 'Mutineers', memberNames: mutineers.map((m) => m.name) },
          { label: 'Banished Leader', memberNames: [evilLeader.name] },
        ];
        dissolveTeamIfSingle(
          state,
          team.id,
          phaseLabel,
          'reduced to one member after supply mutiny'
        );
      } else {
        if (!canRestrainForExecution(mutineers.length, 1)) {
          applyExecutionOrderHatreds(instigator, [evilLeader], mutineers, true);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${instigator.name} leads a mutiny against ${evilLeader.name} for hoarding ${itemLabel} and moves to execute ${getPronouns(evilLeader).obj}—but without enough mutineers to restrain ${getPronouns(evilLeader).obj}, ${evilLeader.name} fights back!`,
            involvedIds: [instigator.id, evilLeader.id],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: instigator,
            kind: 'mutiny',
            summary: `${instigator.name} led a mutiny against ${evilLeader.name} over hoarded ${itemLabel}, sparking a fight.`,
            targets: [evilLeader],
          });
          recordedSplitFactions = [
            { label: 'Mutineers', memberNames: mutineers.map((m) => m.name) },
            { label: 'Deposed Leader', memberNames: [evilLeader.name] },
          ];
          splitOffSubteam(
            state,
            team,
            [evilLeader],
            mutineers,
            phaseLabel,
            'fought back during supply mutiny',
            {
              mutualHate: true,
              reasonAToB: (a) => `trying to kill ${getPronouns(a).obj}`,
            }
          );
          supplyMutinyCombatCallback?.(state, mutineers, [evilLeader], logs, phaseLabel);
          return;
        }
        applyExecutionOrderHatreds(instigator, [evilLeader], mutineers, false);
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${instigator.name} leads a unanimous mutiny against ${evilLeader.name} for hoarding ${itemLabel} and executes ${getPronouns(evilLeader).obj}!`,
          involvedIds: [instigator.id, evilLeader.id],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: instigator,
          kind: 'mutiny',
          summary: `${instigator.name} led a unanimous mutiny against ${evilLeader.name} over hoarded ${itemLabel} and executed ${getPronouns(evilLeader).obj}.`,
          targets: [evilLeader],
        });
        killTribute(
          state,
          evilLeader,
          `executed by ${instigator.name} during a mutiny over hoarded ${itemLabel}`,
          phaseLabel,
          logs,
          instigator.id,
          false,
          'betrayed'
        );
        supplyMutinyLootCallback?.(
          state,
          mutineers.filter((m) => m.alive),
          [evilLeader],
          logs,
          phaseLabel
        );
      }
    } else if (
      mutineers.every((m) => m.id === instigator.id || protectedPartnerIds.has(m.id)) &&
      loyalists.length >= 2
    ) {
      // Failed to recruit anyone else -> leader spares/casts out or executes
      const hateSpare = getTeamHateSpareMultiplier(state, loyalists, mutineers);
      const spareProb =
        getSpareProbability(
          getEffectiveMorality(evilLeader),
          instigator.cha,
          loyalists.length
        ) * hateSpare.multiplier;
      if (rollChance(spareProb)) {
        for (const m of mutineers) recordLifeDebt(m, evilLeader);
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${instigator.name} tries to spark a mutiny against ${evilLeader.name} over hoarded ${itemLabel}, but no one joins. ${evilLeader.name} spares ${formatTributeNames(mutineers)} and casts ${mutineers.length > 1 ? 'them' : getPronouns(instigator).obj} out.`,
          involvedIds: [evilLeader.id, ...mutineers.map((m) => m.id)],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: instigator,
          kind: 'mutiny',
          summary: `${instigator.name} failed to rally a mutiny against ${evilLeader.name} over hoarded ${itemLabel} and was cast out.`,
          targets: [evilLeader],
        });
        team.memberIds = loyalists.map((l) => l.id);
        recordTeamMembershipEvent(
          state,
          team.id,
          'left',
          mutineers,
          phaseLabel,
          'cast out after failed supply mutiny'
        );
        if (mutineers.length >= 2) {
          const duoId = nextId('team');
          const duoTeam: TeamState = {
            id: duoId,
            leaderId: instigator.id,
            memberIds: mutineers.map((m) => m.id),
            location: instigator.location,
            trap: null,
          };
          state.teams[duoId] = duoTeam;
          for (const m of mutineers) m.teamId = duoId;
          recordTeamFormed(
            state,
            duoTeam,
            phaseLabel,
            'cast out together after failed supply mutiny'
          );
        } else {
          instigator.teamId = null;
        }
        markBetrayalBlacklist(
          mutineers.map((m) => m.id),
          loyalists.map((l) => l.id),
          state
        );
        handleLeftBehindRomanticPartnersOnDeparture(
          state,
          mutineers,
          loyalists,
          logs,
          phaseLabel,
          'leaving the team without them after a failed supply mutiny'
        );
        const dest = relocateFleeingFromCornucopia(state, mutineers);
        if (dest) {
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${formatTributeNames(mutineers)} ${pv(mutineers, 'leaves', 'leave')} ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} for ${dest}.`,
            involvedIds: mutineers.map((m) => m.id),
          });
        }
        recordedSplitFactions = [
          { label: 'Cast-Out Mutineer(s)', memberNames: mutineers.map((m) => m.name) },
          { label: 'Loyalist Team', memberNames: loyalists.map((l) => l.name) },
        ];
        dissolveTeamIfSingle(
          state,
          team.id,
          phaseLabel,
          'reduced to one member after failed supply mutiny'
        );
      } else {
        if (!canRestrainForExecution(loyalists.length, mutineers.length)) {
          applyExecutionOrderHatreds(evilLeader, mutineers, loyalists, true);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${instigator.name}'s mutiny against ${evilLeader.name} over hoarded ${itemLabel} fails, and ${evilLeader.name} orders ${formatTributeNames(mutineers)} executed—but with too few loyalists to restrain ${mutineers.length > 1 ? 'them' : getPronouns(instigator).obj}, a fight breaks out!`,
            involvedIds: [evilLeader.id, ...mutineers.map((m) => m.id)],
          });
          recordBetrayal(state, {
            phaseLabel,
            betrayer: instigator,
            kind: 'mutiny',
            summary: `${instigator.name} failed to rally a mutiny against ${evilLeader.name} over hoarded ${itemLabel} and fought back against execution.`,
            targets: [evilLeader],
          });
          recordedSplitFactions = [
            { label: 'Mutineer(s)', memberNames: mutineers.map((m) => m.name) },
            { label: 'Loyalists', memberNames: loyalists.map((l) => l.name) },
          ];
          splitOffSubteam(
            state,
            team,
            mutineers,
            loyalists,
            phaseLabel,
            'fought back after failed supply mutiny'
          );
          supplyMutinyCombatCallback?.(state, mutineers, loyalists, logs, phaseLabel);
          return;
        }
        applyExecutionOrderHatreds(evilLeader, mutineers, loyalists, false);
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${instigator.name}'s mutiny against ${evilLeader.name} over hoarded ${itemLabel} fails, and ${evilLeader.name} executes ${formatTributeNames(mutineers)}!`,
          involvedIds: [evilLeader.id, ...mutineers.map((m) => m.id)],
        });
        recordBetrayal(state, {
          phaseLabel,
          betrayer: instigator,
          kind: 'mutiny',
          summary: `${instigator.name} failed to rally a mutiny against ${evilLeader.name} over hoarded ${itemLabel} and was executed.`,
          targets: [evilLeader],
        });
        for (const m of mutineers) {
          killTribute(
            state,
            m,
            `executed by ${evilLeader.name} after a failed supply mutiny`,
            phaseLabel,
            logs,
            evilLeader.id,
            false,
            'executed after betrayal plot'
          );
        }
        supplyMutinyLootCallback?.(
          state,
          loyalists.filter((l) => l.alive),
          mutineers,
          logs,
          phaseLabel
        );
      }
    } else {
      // Split combat mutiny (including 1v1 on a 2-person team!)
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: `${instigator.name} sparks a mutiny against ${evilLeader.name} for hoarding ${itemLabel}, splitting the team into two opposing factions (${formatTributeNames(mutineers)} vs ${formatTributeNames(loyalists)})!`,
        involvedIds: currentMembers.map((m) => m.id),
      });
      recordBetrayal(state, {
        phaseLabel,
        betrayer: instigator,
        kind: 'mutiny',
        summary: `${instigator.name} sparked a mutiny against ${evilLeader.name} over hoarded ${itemLabel}, splitting the alliance into two fighting factions.`,
        targets: [evilLeader],
      });
      recordedSplitFactions = [
        { label: 'Mutineers', memberNames: mutineers.map((m) => m.name) },
        { label: 'Loyalists', memberNames: loyalists.map((l) => l.name) },
      ];
      splitOffSubteam(
        state,
        team,
        mutineers,
        loyalists,
        phaseLabel,
        `split during mutiny over hoarded ${itemLabel}`
      );
      supplyMutinyCombatCallback?.(state, mutineers, loyalists, logs, phaseLabel);
    }
  } finally {
    if (state.betrayalHistory.length > betrayalCountBefore) {
      const aftermath = buildBetrayalTeamAftermath(state, initialMemberIds);
      const rawNewDeaths = state.deathLog.slice(deathLogCountBefore);
      const newDeaths = rawNewDeaths.map((d) => ({
        tributeId: d.tributeId,
        tributeName: d.name,
        district: d.district,
        causeOfDeath: d.causeOfDeath,
        killerName: d.killerName,
      }));
      for (let i = betrayalCountBefore; i < state.betrayalHistory.length; i++) {
        if (!state.betrayalHistory[i].teamAftermath) {
          state.betrayalHistory[i].teamAftermath = aftermath;
        }
        if (recordedSplitFactions && recordedSplitFactions.length >= 2) {
          state.betrayalHistory[i].splitFactions = recordedSplitFactions;
        }
        if (newDeaths.length > 0) {
          state.betrayalHistory[i].deaths = newDeaths;
          finalizeBetrayalAllyKillBadDeeds(state, state.betrayalHistory[i], rawNewDeaths);
        }
      }
    }
  }
}

registerSupplyMutinyRunner(runSupplyRefusalMutiny);

/**
 * Day-phase Camp Supply Theft betrayal:
 * A non-good (or fully hating / cheated) tribute staying at camp while at least one teammate is out hunting
 * may try to steal all of the team's food, water, and medical supplies and flee the team.
 */
export function attemptDayCampSupplyTheftBetrayal(
  state: EngineState,
  team: TeamState,
  campMembers: TributeState[],
  huntingMembers: TributeState[],
  dayNumber: number,
  logs: LogEntry[],
  phaseLabel: string,
  onCombatTrigger: (partyA: TributeState[], partyB: TributeState[]) => void,
  onCaughtChase?: (thieves: TributeState[], chasers: TributeState[]) => void
): { betrayed: boolean; thiefIds: string[] } {
  if (
    state.comicWorldState?.blackestNightActive ||
    team.id === 'coalition_of_light' ||
    team.id === 'star_squad_rebellion' ||
    isCapitolSiegeMode(state) ||
    (isGreenLanternCorpsTeamsMode(state) && team.id.startsWith('gl_corps_'))
  ) {
    return { betrayed: false, thiefIds: [] };
  }
  const betrayalMult =
    state.config.betrayalRateMultiplier * (state.isBloodMoon ? 2 : 1);
  if (betrayalMult <= 0) return { betrayed: false, thiefIds: [] };
  const aliveCamp = campMembers.filter(
    (m) => m.alive && !isCriticallyIncapacitated(state, m)
  );
  const aliveHunters = huntingMembers.filter((m) => m.alive);
  if (aliveCamp.length === 0 || aliveHunters.length === 0) {
    return { betrayed: false, thiefIds: [] };
  }

  const allTeamMembers = getTeamMembers(state, team.id);
  if (allTeamMembers.length < 2) return { betrayed: false, thiefIds: [] };

  for (const actor of [...aliveCamp].sort(() => Math.random() - 0.5)) {
    if (actor.isBlackLanternMinion) continue;
    const profile = getBetrayalProfile(actor, allTeamMembers, team.leaderId);
    if (!profile.fullBetrayalAllowed) continue;

    // Don't abandon any loyal romantic partner who is out hunting
    const loyalPartners = getLivingPartners(state, actor).filter(
      (p) => !hasAffairGrudgeAgainst(actor, p.id)
    );
    const hasLoyalPartnerHunting = loyalPartners.some((p) =>
      aliveHunters.some((h) => h.id === p.id)
    );
    if (hasLoyalPartnerHunting) continue;

    // Blood Oath / Protective Pact ally: much less likely to abandon them if hunting,
    // and very likely to rob camp together if both are at camp!
    const bloodOathAlly = getLivingBloodOathPartnerOnTeam(state, actor, allTeamMembers);
    if (
      bloodOathAlly &&
      aliveHunters.some((h) => h.id === bloodOathAlly.id) &&
      !rollChance(BLOOD_OATH_BETRAYAL_MULTIPLIER)
    ) {
      continue;
    }
    if (
      actor.revivedById &&
      aliveHunters.some((h) => h.id === actor.revivedById) &&
      !rollChance(0.12)
    ) {
      continue;
    }

    const partnersAtCamp = loyalPartners.filter((p) =>
      aliveCamp.some((c) => c.id === p.id)
    );
    if (
      bloodOathAlly &&
      aliveCamp.some((c) => c.id === bloodOathAlly.id) &&
      !partnersAtCamp.some((p) => p.id === bloodOathAlly.id) &&
      rollChance(BLOOD_OATH_ACCOMPLICE_JOIN_CHANCE)
    ) {
      partnersAtCamp.push(bloodOathAlly);
    }
    const protectedDistrictAlly = getProtectedSameDistrictPartner(
      state,
      actor,
      allTeamMembers
    );
    const thieves = [actor, ...partnersAtCamp];
    const thiefIds = thieves.map((t) => t.id);
    // Don't steal camp supplies and betray a same-district co-victor teammate
    if (protectedDistrictAlly && !thiefIds.includes(protectedDistrictAlly.id)) {
      continue;
    }
    const remainingTeam = allTeamMembers.filter((m) => !thiefIds.includes(m.id));
    if (remainingTeam.length === 0) continue;

    const chance = getNightBetrayalChance(
      actor,
      allTeamMembers,
      dayNumber,
      betrayalMult,
      team.leaderId,
      state
    );
    if (chance <= 0 || !rollChance(chance)) continue;

    const otherCampers = aliveCamp.filter((c) => !thiefIds.includes(c.id));
    const remainingIds = remainingTeam.map((m) => m.id);

    // Roll stealth against every other tribute currently at camp
    let caught = false;
    for (const thief of thieves) {
      for (const obs of otherCampers) {
        if (!rollChance(getEffectiveStealthProbability(thief, obs))) {
          caught = true;
          break;
        }
      }
      if (caught) break;
    }

    // End romance (or remove thief from multi-person romance) if any thief leaves behind a partner
    for (const thief of thieves) {
      const abandonedPartners = getLivingPartners(state, thief).filter(
        (p) => !thiefIds.includes(p.id)
      );
      if (abandonedPartners.length > 0) {
        removeTributeFromActiveRomance(
          state,
          thief,
          phaseLabel,
          'left',
          `${thief.name} stole camp supplies and abandoned ${formatTributeNames(abandonedPartners)}`,
          'breakup'
        );
        for (const ex of abandonedPartners) {
          addHate(ex, thief, 'betrayed_team', 'stealing camp supplies and abandoning them');
        }
      }
    }

    // Remove thieves from original team
    if (state.teams[team.id]) {
      state.teams[team.id].memberIds = remainingIds;
      recordTeamMembershipEvent(
        state,
        team.id,
        'left',
        thieves,
        phaseLabel,
        'tried to steal camp supplies and betray the team'
      );
      if (remainingIds.length >= 2 && !remainingIds.includes(state.teams[team.id].leaderId)) {
        const oldLeaderName = state.tributes[state.teams[team.id].leaderId]?.name ?? 'Unknown';
        const newLead = electNewTeamLeader(state, state.teams[team.id]);
        if (newLead) {
          recordTeamLeaderChange(
            state,
            team.id,
            oldLeaderName,
            newLead.name,
            phaseLabel,
            'previous leader betrayed the team'
          );
        }
      }
      dissolveTeamIfSingle(
        state,
        team.id,
        phaseLabel,
        'reduced to one member after camp supply theft'
      );
    }

    if (thieves.length >= 2) {
      const thiefTeamId = nextId('team');
      const thiefTeam: TeamState = {
        id: thiefTeamId,
        leaderId: thieves[0].id,
        memberIds: thiefIds,
        location: thieves[0].location,
        trap: null,
      };
      state.teams[thiefTeamId] = thiefTeam;
      for (const t of thieves) {
        t.teamId = thiefTeamId;
        t.currentSubgroupId = undefined;
        t.separatedFromTeam = false;
      }
      recordTeamFormed(state, thiefTeam, phaseLabel, 'fled together after stealing camp supplies');
    } else {
      thieves[0].teamId = null;
      thieves[0].currentSubgroupId = undefined;
      thieves[0].separatedFromTeam = false;
    }

    markBetrayalBlacklist(thiefIds, remainingIds, state, {
      reasonBToA: 'stealing their camp supplies and abandoning the team',
    });

    if (!caught) {
      // Steal ALL food, water, medical supplies, and nightlock from the rest of the team!
      const foodWaterRes = stealFoodAndWaterFromCamp(thieves, remainingTeam);

      let bandages = 0;
      let herbs = 0;
      let ointment = 0;
      let antibiotics = 0;
      let antipsychotics = 0;
      let nightlock = 0;

      for (const m of remainingTeam) {
        bandages += m.bandages;
        herbs += m.medicinalHerbs;
        ointment += m.ointment;
        antibiotics += m.antibiotics;
        antipsychotics += m.antipsychotics;
        nightlock += m.nightlockBerries;

        m.bandages = 0;
        m.medicinalHerbs = 0;
        m.ointment = 0;
        m.antibiotics = 0;
        m.antipsychotics = 0;
        m.nightlockBerries = 0;
      }

      thieves[0].bandages += bandages;
      thieves[0].medicinalHerbs += herbs;
      thieves[0].ointment += ointment;
      thieves[0].antibiotics += antibiotics;
      thieves[0].antipsychotics += antipsychotics;
      thieves[0].nightlockBerries += nightlock;

      const tNames = formatTributeNames(thieves);
      const tSubj = thieves.length === 1 ? getPronouns(thieves[0]).subj : 'they';
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: foodWaterRes.tookAllFoodAndWater
          ? `While ${formatTributeNames(aliveHunters)} ${pv(aliveHunters, 'is', 'are')} out hunting, ${tNames} ${pv(thieves, 'steals', 'steal')} all of the team's food, water, and medical supplies from camp and ${pv(thieves, 'runs', 'run')} off!`
          : `While ${formatTributeNames(aliveHunters)} ${pv(aliveHunters, 'is', 'are')} out hunting, ${tNames} ${pv(thieves, 'steals', 'steal')} as much of the team's food and water as ${tSubj} can carry along with the camp's medical supplies and ${pv(thieves, 'runs', 'run')} off!`,
        involvedIds: [...thiefIds, ...remainingIds],
      });
      recordBetrayal(state, {
        phaseLabel,
        betrayer: actor,
        kind: 'camp_supply_theft',
        summary: foodWaterRes.tookAllFoodAndWater
          ? `${tNames} stole all of the team's camp supplies while allies were out hunting and abandoned the team.`
          : `${tNames} stole as much of the team's camp supplies as ${tSubj} could carry while allies were out hunting and abandoned the team.`,
        targets: remainingTeam,
      });
      const dest = relocateFleeingFromCornucopia(state, thieves);
      if (dest) {
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: `${tNames} ${pv(thieves, 'flees', 'flee')} ${getThemeLocationNarrative(state.config.arenaThemeId, 'cornucopia')} into ${dest}.`,
          involvedIds: thiefIds,
        });
      }
      return { betrayed: true, thiefIds };
    } else {
      // Caught by other allies at camp! Standard chase (DEX escape, tree climb, 50% hit-in-back [50% kill / 50% wound + spare/kill] or stand & fight)
      const tNames = formatTributeNames(thieves);
      const cNames = formatTributeNames(otherCampers);
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `${cNames} ${pv(otherCampers, 'catches', 'catch')} ${tNames} trying to steal the camp's supplies and leave the team! ${tNames} ${pv(thieves, 'drops', 'drop')} the stolen gear and ${pv(thieves, 'runs', 'run')} as ${cNames} ${pv(otherCampers, 'gives', 'give')} chase!`,
        involvedIds: [...thiefIds, ...otherCampers.map((c) => c.id)],
      });
      const theftBetrayalIdx = state.betrayalHistory.length;
      const theftDeathsBefore = state.deathLog.length;
      recordBetrayal(state, {
        phaseLabel,
        betrayer: actor,
        kind: 'camp_supply_theft',
        summary: `${tNames} tried to steal the team's camp supplies, got caught by ${cNames}, and fled.`,
        targets: remainingTeam,
      });

      if (onCaughtChase) {
        onCaughtChase(thieves, otherCampers);
      } else {
        // Fallback if called without onCaughtChase: DEX escape -> caught runners get hit in the back (50% kill / 50% wound + spare/kill) or stand & fight
        const maxChaserDex = Math.max(...otherCampers.map((c) => c.dex));
        const escapedThieves: TributeState[] = [];
        const caughtThieves: TributeState[] = [];
        for (const thief of thieves) {
          if (rollChance(getChaseEscapeProbability(thief.dex, maxChaserDex))) {
            escapedThieves.push(thief);
          } else {
            caughtThieves.push(thief);
          }
        }
        if (escapedThieves.length > 0) {
          const dest = relocateFleeingFromCornucopia(state, escapedThieves);
          logs.push({
            id: nextId('log'),
            category: 'movement',
            text: `${formatTributeNames(escapedThieves)} ${pv(escapedThieves, 'outruns', 'outrun')} ${cNames} and ${pv(escapedThieves, 'gets', 'get')} away${dest ? ` into ${dest}` : ''}.`,
            involvedIds: escapedThieves.map((e) => e.id),
          });
        }
        if (caughtThieves.length > 0) {
          onCombatTrigger(caughtThieves, otherCampers);
        }
      }
      const theftRawDeaths = state.deathLog.slice(theftDeathsBefore);
      if (theftRawDeaths.length > 0 && state.betrayalHistory[theftBetrayalIdx]) {
        state.betrayalHistory[theftBetrayalIdx].deaths = theftRawDeaths.map((d) => ({
          tributeId: d.tributeId,
          tributeName: d.name,
          district: d.district,
          causeOfDeath: d.causeOfDeath,
          killerName: d.killerName,
        }));
        finalizeBetrayalAllyKillBadDeeds(
          state,
          state.betrayalHistory[theftBetrayalIdx],
          theftRawDeaths
        );
      }
      if (theftRawDeaths.some((d) => thiefIds.includes(d.tributeId))) {
        state.achievementFlags.caughtRedHanded = true;
      }
      return { betrayed: true, thiefIds };
    }
  }

  return { betrayed: false, thiefIds: [] };
}

/**
 * Nightly Apologies between hated teammates:
 * - Good: 20% chance to try apologizing (always genuine -> good deed)
 * - Neutral: 10% chance to try apologizing (50% genuine -> good deed, 50% disingenuous -> bad deed)
 * - Evil: 10% chance to try apologizing (always pretending to manipulate -> bad deed)
 * - Mutual hate: 1/4 normal attempt probability for each tribute
 * - Base acceptance odds by apologizer's CHA: -2: 0%, -1: 12.5%, 0: 25%, 1: 37.5%, 2: 50%, 3: 62.5%, 4: 75%
 * - Multipliers: x2 if hater is Good, x0.5 if hater is Evil, x0.5 if hated for killing an ally, x0.25 if hated for killing a romantic partner
 * - Accepting genuine apology -> good deed for hater; rejecting genuine apology -> bad deed for hater
 * - Accepting/rejecting disingenuous apology -> neither good nor bad deed for hater
 * - If mutual hate and accepted: hater apologizes in return (using same genuineness rules) and both grudges clear
 * - Accepting an apology from someone who killed your romantic partner unlocks the Forgiveness achievement
 */
export function processNightApologiesForTeam(
  state: EngineState,
  team: TeamState,
  logs: LogEntry[],
  _phaseLabel: string
): void {
  const members = getTeamMembers(state, team.id);
  if (members.length < 2) return;

  const resolvedPairs = new Set<string>();

  for (const apologizer of members) {
    if (!apologizer.alive) continue;
    const apMorality = getEffectiveMorality(apologizer);
    const baseAttemptChance = apMorality === 'good' ? 0.2 : 0.1;

    for (const hater of members) {
      if (!hater.alive || hater.id === apologizer.id) continue;
      const pairKey = [apologizer.id, hater.id].sort().join('::');
      if (resolvedPairs.has(pairKey)) continue;

      if (!hasHate(hater, apologizer.id)) continue;

      const isMutualHate = hasHate(apologizer, hater.id);
      let attemptChance = isMutualHate ? baseAttemptChance * 0.25 : baseAttemptChance;
      if (isInRomanceWith(apologizer, hater)) {
        attemptChance = Math.min(1, attemptChance * 2);
      }
      if (!rollChance(attemptChance)) continue;

      const isGenuine =
        apMorality === 'good'
          ? true
          : apMorality === 'evil'
          ? false
          : rollChance(0.5);

      const haterPron = getPronouns(hater);
      const apPron = getPronouns(apologizer);

      if (isGenuine) {
        recordGoodDeed(apologizer, hater, state, 'genuinely apologizing');
      } else {
        recordBadDeed(
          apologizer,
          null,
          `Pretended to apologize to ${hater.name} to manipulate ${haterPron.obj}`
        );
      }

      const haterMorality = getEffectiveMorality(hater);
      const clampedCha = Math.max(-2, Math.min(4, apologizer.cha));
      let acceptChance = (clampedCha + 2) * 0.125;
      if (isSuperEvil(hater)) {
        acceptChance = 0;
      } else if (haterMorality === 'good') {
        acceptChance *= 2;
      } else if (haterMorality === 'evil') {
        acceptChance *= 0.5;
      }

      const haterEntries = hater.hatedTributes.filter((h) => h.targetId === apologizer.id);
      const hatedForKilledLover =
        haterEntries.some((h) => h.kind === 'killed_lover') ||
        (Boolean(apologizer.killedLoverOfIds?.includes(hater.id)) &&
          !hater.forgivenLoverKillerIds?.includes(apologizer.id));
      const dedupReasons = deduplicateHateReasons(haterEntries);
      const hatedForNonLoverAlly = dedupReasons.some((r) =>
        r.startsWith(`killing ${haterPron.poss} ally `)
      );

      if (hatedForKilledLover) {
        acceptChance *= 0.25;
      }
      if (hatedForNonLoverAlly) {
        acceptChance *= 0.5;
      }
      if (hater.pactVengefulTargetIds?.includes(apologizer.id)) {
        acceptChance *= 0.20;
      }
      acceptChance = Math.max(0, Math.min(1, acceptChance));

      const haterTruthRelic = !isGenuine ? getTruthDetectionRelic(hater) : null;
      const accepted = !haterTruthRelic && rollChance(acceptChance);
      const reasonSuffix = formatHateReasonSuffix(hater, apologizer.id);

      const attemptPhrase = isGenuine
        ? `${apologizer.name} sincerely apologizes to ${hater.name}${reasonSuffix ? ` (${reasonSuffix.trim()})` : ''}`
        : apMorality === 'evil'
        ? `${apologizer.name} pretends to apologize to ${hater.name} in an attempt to manipulate ${haterPron.obj}`
        : `${apologizer.name} offers a hollow, disingenuous apology to ${hater.name} to try to manipulate ${haterPron.obj}`;

      if (accepted) {
        resolvedPairs.add(pairKey);

        if (isGenuine) {
          recordGoodDeed(hater, apologizer, state, 'forgiving them');
        }

        // Clear hater's grudge against apologizer
        hater.hatedTributes = hater.hatedTributes.filter((h) => h.targetId !== apologizer.id);
        if (apologizer.killedLoverOfIds?.includes(hater.id)) {
          if (!hater.forgivenLoverKillerIds) hater.forgivenLoverKillerIds = [];
          if (!hater.forgivenLoverKillerIds.includes(apologizer.id)) {
            hater.forgivenLoverKillerIds.push(apologizer.id);
          }
        }
        if (hatedForKilledLover) {
          state.achievementFlags.loverKillerApologyAccepted = true;
        }

        if (isMutualHate) {
          const returnIsGenuine =
            haterMorality === 'good'
              ? true
              : haterMorality === 'evil'
              ? false
              : rollChance(0.5);

          if (returnIsGenuine) {
            recordGoodDeed(hater, apologizer, state, 'apologizing in return');
          } else {
            recordBadDeed(
              hater,
              null,
              `Pretended to apologize in return to ${apologizer.name} to manipulate ${apPron.obj}`
            );
          }

          const apEntries = apologizer.hatedTributes.filter((h) => h.targetId === hater.id);
          const apHatedForKilledLover =
            apEntries.some((h) => h.kind === 'killed_lover') ||
            (Boolean(hater.killedLoverOfIds?.includes(apologizer.id)) &&
              !apologizer.forgivenLoverKillerIds?.includes(hater.id));

          apologizer.hatedTributes = apologizer.hatedTributes.filter(
            (h) => h.targetId !== hater.id
          );
          if (hater.killedLoverOfIds?.includes(apologizer.id)) {
            if (!apologizer.forgivenLoverKillerIds) apologizer.forgivenLoverKillerIds = [];
            if (!apologizer.forgivenLoverKillerIds.includes(hater.id)) {
              apologizer.forgivenLoverKillerIds.push(hater.id);
            }
          }
          if (apHatedForKilledLover) {
            state.achievementFlags.loverKillerApologyAccepted = true;
          }

          const returnPhrase = returnIsGenuine
            ? `${hater.name} accepts and sincerely apologizes in return`
            : haterMorality === 'evil'
            ? `${hater.name} accepts and pretends to apologize in return to manipulate ${apPron.obj}`
            : `${hater.name} accepts and offers a disingenuous apology in return to manipulate ${apPron.obj}`;

          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${attemptPhrase}. ${returnPhrase}, and neither hates the other anymore.`,
            involvedIds: [apologizer.id, hater.id],
          });
        } else {
          logs.push({
            id: nextId('log'),
            category: 'social',
            text: `${attemptPhrase}. ${hater.name} accepts the apology and no longer hates ${apologizer.name}.`,
            involvedIds: [apologizer.id, hater.id],
          });
        }
      } else {
        if (isGenuine) {
          recordBadDeed(
            hater,
            apologizer,
            `Rejected a genuine apology from ${apologizer.name}`
          );
        }
        logs.push({
          id: nextId('log'),
          category: 'social',
          text: haterTruthRelic
            ? `${attemptPhrase}, but ${hater.name}'s ${haterTruthRelic} instantly exposes the insincere lie—${hater.name} refuses to forgive ${apPron.obj}!`
            : `${attemptPhrase}, but ${hater.name} refuses to forgive ${apPron.obj}.`,
          involvedIds: [apologizer.id, hater.id],
        });
      }
    }
  }
}


