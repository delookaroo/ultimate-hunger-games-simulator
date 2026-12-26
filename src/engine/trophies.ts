import {
  ARMORS,
  CriticalInjury,
  EngineState,
  LocationId,
  LogEntry,
  TributeCareerStats,
  TributeState,
  TrophyAward,
  TrophyWinner,
  WEAPONS,
} from './types';
import { getCombatScore } from './weaponsAndText';
import { isCapitolSiegeMode } from './capitolSiegeSystem';

let spotlightLogSeq = 0;

function formatSiegeSpotlightMoment(momentText: string): string {
  return momentText
    .replace(/\bThe Capitol audience\b/g, 'District 13 Propo viewers')
    .replace(/\bCapitol viewers\b/g, 'Rebellion broadcast viewers')
    .replace(/\bThe Capitol erupts\b/g, 'The Rebellion broadcasts erupt')
    .replace(/\bRatings surge in the Capitol\b/g, 'Morale surges across the rebel districts')
    .replace(/\bCapitol drama\b/g, 'Rebel broadcast drama')
    .replace(/\bin the Capitol\b/g, 'across the rebel districts');
}

export function createInitialCareerStats(
  initialCombatScore: number,
  initialPopularity: number
): TributeCareerStats {
  return {
    locationChanges: 0,
    highestCombatScore: initialCombatScore,
    highestCombatWeapon: 'Fists',
    highestCombatArmor: 'None',
    lowestCombatScore: initialCombatScore,
    lowestCombatWeapon: 'Fists',
    lowestCombatArmor: 'None',
    lowestCombatInjuries: [],
    highestPopularity: initialPopularity,
    totalDonationFunds: 0,
    hazardsEncountered: 0,
    combatFlees: 0,
    sparedByNames: [],
    foodConsumedLbs: 0,
    waterConsumedGallons: 0,
    maxHunger: 0,
    maxThirst: 0,
    receivedCriticalInjuries: [],
    receivedWounds: [],
    receivedIllnessesAndInfections: [],
    receivedInsanityCount: 0,
    firesStarted: 0,
    lightningPhaseLabel: null,
    affairs: [],
    successfulPersuasions: 0,
    successfulPersuasionDetails: [],
    breakupsInitiated: 0,
    goodDeedsPerformed: 0,
    goodDeedDetails: [],
    badDeedsCommitted: 0,
    badDeedDetails: [],
  };
}

export function setTributeLocation(t: TributeState, dest: LocationId): void {
  if (t.location !== dest) {
    if (t.location === 'cornucopia') {
      t.leftCornucopiaThisPhase = true;
    }
    t.location = dest;
    t.stats.locationChanges += 1;
  }
}

export function recordHazardEncounter(t: TributeState): void {
  t.stats.hazardsEncountered += 1;
}

export function recordCombatFlee(t: TributeState): void {
  t.stats.combatFlees += 1;
}

export function recordSparedBy(victim: TributeState, sparerName: string): void {
  victim.stats.sparedByNames.push(sparerName);
}

export function recordAffairStat(
  cheater: TributeState,
  withName: string,
  cheatedOnName: string,
  phaseLabel: string
): void {
  cheater.stats.affairs.push({
    phaseLabel,
    withName,
    cheatedOnName,
  });
  recordBadDeedCommitted(cheater, `Cheated on ${cheatedOnName} with ${withName}`);
}

export function recordFireStarted(t: TributeState): void {
  t.stats.firesStarted += 1;
}

export function recordLightningStrike(t: TributeState, phaseLabel: string): void {
  t.stats.lightningPhaseLabel = phaseLabel;
}

export function recordSuccessfulPersuasion(t: TributeState, detail?: string): void {
  t.stats.successfulPersuasions = (t.stats.successfulPersuasions ?? 0) + 1;
  if (detail) {
    if (!t.stats.successfulPersuasionDetails) t.stats.successfulPersuasionDetails = [];
    t.stats.successfulPersuasionDetails.push(detail);
  }
}

export function recordBreakupInitiated(t: TributeState): void {
  t.stats.breakupsInitiated = (t.stats.breakupsInitiated ?? 0) + 1;
}

type DeedRecordedListener = (t: TributeState, kind: 'good' | 'bad') => void;
let activeDeedRecordedListener: DeedRecordedListener | null = null;

export function setDeedRecordedListener(listener: DeedRecordedListener | null): void {
  activeDeedRecordedListener = listener;
}

export function recordGoodDeedPerformed(t: TributeState, detail?: string): void {
  t.stats.goodDeedsPerformed = (t.stats.goodDeedsPerformed ?? 0) + 1;
  if (detail) {
    if (!t.stats.goodDeedDetails) t.stats.goodDeedDetails = [];
    t.stats.goodDeedDetails.push(detail);
  }
  activeDeedRecordedListener?.(t, 'good');
}

export function recordBadDeedCommitted(t: TributeState, detail?: string): number {
  t.stats.badDeedsCommitted = (t.stats.badDeedsCommitted ?? 0) + 1;
  if (!t.stats.badDeedDetails) t.stats.badDeedDetails = [];
  let idx = -1;
  if (detail) {
    t.stats.badDeedDetails.push(detail);
    idx = t.stats.badDeedDetails.length - 1;
  }
  activeDeedRecordedListener?.(t, 'bad');
  return idx;
}

/**
 * Computes a tribute's Karma-based luck score on the legacy CHA luck scale (-2 to 4).
 * - Neutral karma (equal good and bad deeds) = 2 (equivalent to 2 CHA previously)
 * - Every +2 net good deeds = +1 luck (up to 4)
 * - Every -2 net bad deeds = -1 luck (down to -2)
 */
export function getKarmaLuckScore(t: TributeState): number {
  const good = t.stats.goodDeedsPerformed ?? 0;
  const bad = t.stats.badDeedsCommitted ?? 0;
  const raw = 2 + Math.trunc((good - bad) / 2);
  return Math.max(-2, Math.min(4, raw));
}

export function computeTributeSexCounts(state: EngineState): Map<string, number> {
  const sexTotal = new Map<string, number>();
  const addSingle = (id: string, count: number) => {
    if (count <= 0) return;
    sexTotal.set(id, (sexTotal.get(id) ?? 0) + count);
  };
  const addCount = (idA: string, idB: string, count: number) => {
    if (count <= 0) return;
    addSingle(idA, count);
    addSingle(idB, count);
  };
  for (const rom of state.romanceHistory) {
    if (rom.memberIntimateCounts && Object.keys(rom.memberIntimateCounts).length > 0) {
      for (const [mId, count] of Object.entries(rom.memberIntimateCounts)) {
        addSingle(mId, count);
      }
    } else {
      addCount(rom.tributeAId, rom.tributeBId, rom.intimateCount);
    }
  }
  for (const sa of state.secretAffairs ?? []) {
    if (sa.romanceRecordId) continue;
    const count = sa.intimateCount ?? 0;
    if (count <= 0) continue;
    addCount(sa.partnerAId, sa.partnerBId, count);
  }
  for (const ended of state.endedSecretAffairIntimacy ?? []) {
    addCount(ended.tributeAId, ended.tributeBId, ended.count);
  }
  for (const t of Object.values(state.tributes)) {
    if (t.stats.orgyCount && t.stats.orgyCount > 0) {
      addSingle(t.id, t.stats.orgyCount);
    }
  }
  return sexTotal;
}

function summarizeDeedDetails(details?: string[]): string[] | undefined {
  if (!details || details.length === 0) return undefined;
  const counts = new Map<string, number>();
  const order: string[] = [];
  for (const raw of details) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (!counts.has(trimmed)) {
      order.push(trimmed);
      counts.set(trimmed, 1);
    } else {
      counts.set(trimmed, (counts.get(trimmed) ?? 0) + 1);
    }
  }
  if (order.length === 0) return undefined;
  return order.map((item) => {
    const c = counts.get(item) ?? 1;
    return c > 1 ? `${item} (×${c})` : item;
  });
}

export function awardSponsorSpotlight(
  state: EngineState,
  tribute: TributeState,
  momentText: string,
  logs: LogEntry[],
  extraInvolvedIds: string[] = [],
  popularityBonus = 3
): void {
  if (!tribute.alive) return;
  const isColdBlooded = Boolean(tribute.evolvingTraits?.includes('cold_blooded'));
  const popGain = isColdBlooded
    ? Math.max(1, Math.floor(popularityBonus / 2))
    : Math.max(1, Math.round(popularityBonus));
  tribute.spotlightPopularityBonus = (tribute.spotlightPopularityBonus ?? 0) + popGain;
  tribute.donationFund = (tribute.donationFund ?? 0) + 3;
  tribute.stats.totalDonationFunds = (tribute.stats.totalDonationFunds ?? 0) + 3;
  updateTributePeaks(state, tribute);
  const involved = Array.from(new Set([tribute.id, ...extraInvolvedIds]));
  const isSiege = isCapitolSiegeMode(state);
  const displayMoment = isSiege ? formatSiegeSpotlightMoment(momentText) : momentText;
  logs.push({
    id: `spot_log_${++spotlightLogSeq}`,
    category: 'sponsor',
    text: isSiege
      ? `Rebellion Spotlight: ${displayMoment} (${tribute.name} gains +${popGain} Rebellion support and +3 District 13 supply credit!)`
      : `Capitol Spotlight: ${momentText} (${tribute.name} gains +${popGain} popularity and +3 sponsor fund!)`,
    involvedIds: involved,
  });
}

export function awardCombinedSponsorSpotlight(
  state: EngineState,
  tributes: TributeState[],
  momentText: string,
  logs: LogEntry[],
  extraInvolvedIds: string[] = [],
  popularityBonus = 3
): void {
  const uniqueAlive: TributeState[] = [];
  const seen = new Set<string>();
  for (const t of tributes) {
    if (t && t.alive && !seen.has(t.id)) {
      seen.add(t.id);
      uniqueAlive.push(t);
    }
  }
  if (uniqueAlive.length === 0) return;
  if (uniqueAlive.length === 1) {
    awardSponsorSpotlight(state, uniqueAlive[0], momentText, logs, extraInvolvedIds, popularityBonus);
    return;
  }
  const popGain = Math.max(1, Math.round(popularityBonus));
  for (const t of uniqueAlive) {
    const tPopGain = t.evolvingTraits?.includes('cold_blooded')
      ? Math.max(1, Math.floor(popularityBonus / 2))
      : popGain;
    t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + tPopGain;
    t.donationFund = (t.donationFund ?? 0) + 3;
    t.stats.totalDonationFunds = (t.stats.totalDonationFunds ?? 0) + 3;
    updateTributePeaks(state, t);
  }
  const names = uniqueAlive.map((t) => t.name);
  const formattedNames =
    names.length === 2
      ? `${names[0]} and ${names[1]}`
      : `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
  const involved = Array.from(
    new Set([...uniqueAlive.map((t) => t.id), ...extraInvolvedIds])
  );
  const isSiege = isCapitolSiegeMode(state);
  const displayMoment = isSiege ? formatSiegeSpotlightMoment(momentText) : momentText;
  logs.push({
    id: `spot_log_${++spotlightLogSeq}`,
    category: 'sponsor',
    text: isSiege
      ? `Rebellion Spotlight: ${displayMoment} (${formattedNames} each gain +${popGain} Rebellion support and +3 District 13 supply credit!)`
      : `Capitol Spotlight: ${momentText} (${formattedNames} each gain +${popGain} popularity and +3 sponsor fund!)`,
    involvedIds: involved,
  });
}

function getInjurySimpleLabel(inj: CriticalInjury): string {
  switch (inj.kind) {
    case 'wound': {
      const part = inj.bodyPart === 'stomach' ? 'stomach' : inj.bodyPart;
      if (inj.woundType === 'fractured ribs' || inj.woundType === 'broken ribs') {
        return 'fractured ribs';
      }
      if (inj.woundType === 'fractured bone' || inj.woundType === 'broken bone') {
        return part ? `fractured ${part}` : 'fractured bone';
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
    case 'poison':
      return 'poison';
  }
}

function getCombatContributingInjuries(
  state: EngineState,
  t: TributeState
): string[] {
  if (!state.config.criticalInjuryStatDecreases || t.criticalInjuries.length === 0) {
    return [];
  }
  const w = WEAPONS[t.weaponId] || WEAPONS.fists;
  let usesStr = false;
  let usesDex = false;
  if (t.combatStatPreference === 'strength') {
    usesStr = true;
  } else if (t.combatStatPreference === 'dex') {
    usesDex = true;
  } else if (w.statType === 'strength') {
    usesStr = true;
  } else if (w.statType === 'dex') {
    usesDex = true;
  } else {
    usesStr = true;
    usesDex = true;
  }

  const contributing: string[] = [];
  for (const inj of t.criticalInjuries) {
    let lowersStr = false;
    let lowersDex = false;
    if (inj.kind === 'illness') {
      lowersDex = true;
    } else if (inj.kind === 'infection') {
      lowersStr = true;
    } else if (inj.kind === 'starvation') {
      lowersStr = true;
    } else if (inj.kind === 'dehydration') {
      lowersDex = true;
    } else if (inj.kind === 'poison') {
      if (inj.poisonStatPenalties?.includes('str')) lowersStr = true;
      if (inj.poisonStatPenalties?.includes('dex')) lowersDex = true;
    } else if (inj.kind === 'wound') {
      if (inj.bodyPart === 'left arm' || inj.bodyPart === 'right arm') {
        lowersStr = true;
      } else if (inj.bodyPart === 'left leg' || inj.bodyPart === 'right leg') {
        lowersDex = true;
      } else {
        lowersStr = true;
        lowersDex = true;
      }
    }
    if ((usesStr && lowersStr) || (usesDex && lowersDex)) {
      contributing.push(getInjurySimpleLabel(inj));
    }
  }
  return contributing;
}

export function computePopularityValue(state: EngineState, t: TributeState): number {
  const chaBonus = (t.cha + 1) * (state.config.preGameTrainingEnabled ? 2 : 1);
  const killBonus = t.kills * 2;
  const romanceBonus = t.loverId ? 5 : t.wasEverInRomance ? 2.5 : 0;
  const team = t.teamId ? state.teams[t.teamId] : undefined;
  const leadershipBonus =
    team && team.leaderId === t.id
      ? team.memberIds.filter((id) => id !== t.id && state.tributes[id]?.alive).length
      : 0;
  const vendettaBonus = t.vendettaPopularityBonus ?? 0;
  const spotlightBonus = t.spotlightPopularityBonus ?? 0;
  return (
    chaBonus +
    killBonus +
    romanceBonus +
    leadershipBonus +
    vendettaBonus +
    spotlightBonus
  );
}

export function updateTributePeaks(state: EngineState, t: TributeState): void {
  const score = getCombatScore(t);
  const weaponName = WEAPONS[t.weaponId]?.name ?? 'Fists';
  const armorName = ARMORS[t.armorId]?.name ?? 'None';

  if (score > t.stats.highestCombatScore) {
    t.stats.highestCombatScore = score;
    t.stats.highestCombatWeapon = weaponName;
    t.stats.highestCombatArmor = armorName;
  }

  if (score < t.stats.lowestCombatScore) {
    t.stats.lowestCombatScore = score;
    t.stats.lowestCombatWeapon = weaponName;
    t.stats.lowestCombatArmor = armorName;
    t.stats.lowestCombatInjuries = getCombatContributingInjuries(state, t);
  }

  const pop = computePopularityValue(state, t);
  if (pop > t.stats.highestPopularity) {
    t.stats.highestPopularity = pop;
  }

  if (t.weaponId === 'trident') {
    t.stats.acquiredTrident = true;
  }
}

export function refreshAllTributePeaks(state: EngineState): void {
  const livingTributes: TributeState[] = [];
  for (const id of state.tributeOrder) {
    const t = state.tributes[id];
    if (t && t.alive) {
      livingTributes.push(t);
      updateTributePeaks(state, t);
    }
  }
  for (const target of livingTributes) {
    let haterCount = 0;
    for (const other of livingTributes) {
      if (other.id === target.id) continue;
      const hatesTarget =
        other.hatedTributes.some((h) => h.targetId === target.id) ||
        (Boolean(target.killedLoverOfIds?.includes(other.id)) &&
          !other.forgivenLoverKillerIds?.includes(target.id));
      if (hatesTarget) {
        haterCount += 1;
      }
    }
    if (haterCount > (target.stats.maxSimultaneousHaters ?? 0)) {
      target.stats.maxSimultaneousHaters = haterCount;
    }
  }
}

function formatNum(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
}

function summarizeNameCounts(names: string[]): string {
  const counts = new Map<string, number>();
  const order: string[] = [];
  for (const name of names) {
    if (!counts.has(name)) order.push(name);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return order
    .map((name) => {
      const c = counts.get(name)!;
      return c > 1 ? `${name} ×${c}` : name;
    })
    .join(', ');
}

function canonicalizeDeathCause(cause: string): string {
  const norm = cause.trim().toLowerCase();
  if (norm.startsWith('struck by lightning')) {
    return 'struck by lightning';
  }
  return norm;
}

export function computeSimulationTrophies(state: EngineState): TrophyAward[] {
  const tributes = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t));

  const trophies: TrophyAward[] = [];

  const addMaxTrophy = (params: {
    id: string;
    name: string;
    subtitle: string;
    getValue: (t: TributeState) => number;
    minExclusive?: number;
    allowZero?: boolean;
    buildWinner: (t: TributeState, value: number) => TrophyWinner;
  }) => {
    if (tributes.length === 0) return;
    let bestVal = -Infinity;
    for (const t of tributes) {
      const val = params.getValue(t);
      if (val > bestVal) bestVal = val;
    }
    if (!params.allowZero && bestVal <= (params.minExclusive ?? 0)) return;
    const tied = tributes.filter((t) => params.getValue(t) === bestVal);
    if (tied.length === 0 || tied.length > 3) return;
    trophies.push({
      id: params.id,
      name: params.name,
      subtitle: params.subtitle,
      winners: tied.map((t) => params.buildWinner(t, bestVal)),
    });
  };

  // 1. Serial Killer
  addMaxTrophy({
    id: 'serial_killer',
    name: 'Serial Killer',
    subtitle: 'Most kills',
    getValue: (t) => t.kills,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${val} ${val === 1 ? 'kill' : 'kills'}`,
      details: t.killedNames.length > 0 ? [`Killed: ${t.killedNames.join(', ')}`] : undefined,
    }),
  });

  // 2. Pin Cushion
  addMaxTrophy({
    id: 'pin_cushion',
    name: 'Pin Cushion',
    subtitle: 'Most critical injuries received',
    getValue: (t) => t.stats.receivedCriticalInjuries.length,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${val} critical ${val === 1 ? 'injury' : 'injuries'}`,
      details: t.stats.receivedCriticalInjuries,
    }),
  });

  // 3. Nomad
  addMaxTrophy({
    id: 'nomad',
    name: 'Nomad',
    subtitle: 'Changed locations the most times',
    getValue: (t) => t.stats.locationChanges,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${val} location ${val === 1 ? 'change' : 'changes'}`,
    }),
  });

  // 4. War Machine
  addMaxTrophy({
    id: 'war_machine',
    name: 'War Machine',
    subtitle: 'Highest combat score achieved',
    getValue: (t) => t.stats.highestCombatScore,
    allowZero: true,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `Combat score ${val}`,
      details: [
        `Weapon: ${t.stats.highestCombatWeapon} · Armor: ${t.stats.highestCombatArmor}`,
      ],
    }),
  });

  // 5. Wimp (minimum combat score)
  if (tributes.length > 0) {
    let minVal = Infinity;
    for (const t of tributes) {
      if (t.stats.lowestCombatScore < minVal) {
        minVal = t.stats.lowestCombatScore;
      }
    }
    const tied = tributes.filter((t) => t.stats.lowestCombatScore === minVal);
    if (tied.length > 0 && tied.length <= 3) {
      trophies.push({
        id: 'wimp',
        name: 'Wimp',
        subtitle: 'Lowest combat score achieved',
        winners: tied.map((t) => {
          const weaponText =
            t.stats.lowestCombatWeapon === 'Fists'
              ? 'None (Fists)'
              : t.stats.lowestCombatWeapon;
          const details: string[] = [
            `Weapon: ${weaponText} · Armor: ${t.stats.lowestCombatArmor}`,
          ];
          if (t.stats.lowestCombatInjuries.length > 0) {
            details.push(
              `Contributing injuries: ${t.stats.lowestCombatInjuries.join(', ')}`
            );
          }
          return {
            tributeId: t.id,
            tributeName: t.name,
            district: t.district,
            headlineStat: `Combat score ${minVal}`,
            details,
          };
        }),
      });
    }
  }

  // 6. Socialite (most different teams)
  if (state.teamHistory.length > 0) {
    const teamCounts = new Map<string, number>();
    for (const t of tributes) {
      const teamIds = new Set<string>();
      for (const tm of state.teamHistory) {
        if (
          tm.initialMemberIds.includes(t.id) ||
          tm.events.some((ev) => ev.kind === 'joined' && ev.tributeIds.includes(t.id))
        ) {
          teamIds.add(tm.id);
        }
      }
      teamCounts.set(t.id, teamIds.size);
    }
    addMaxTrophy({
      id: 'socialite',
      name: 'Socialite',
      subtitle: 'Most different teams joined',
      getValue: (t) => teamCounts.get(t.id) ?? 0,
      buildWinner: (t, val) => ({
        tributeId: t.id,
        tributeName: t.name,
        district: t.district,
        headlineStat: `${val} different ${val === 1 ? 'team' : 'teams'}`,
      }),
    });
  }

  // 7. The Great Betrayer
  if (state.betrayalHistory.length > 0) {
    const betrayalsByTribute = new Map<string, string[]>();
    for (const b of state.betrayalHistory) {
      const list = betrayalsByTribute.get(b.betrayerId) ?? [];
      list.push(`${b.phaseLabel}: ${b.summary}`);
      betrayalsByTribute.set(b.betrayerId, list);
    }
    addMaxTrophy({
      id: 'the_great_betrayer',
      name: 'The Great Betrayer',
      subtitle: 'Committed the most betrayals',
      getValue: (t) => betrayalsByTribute.get(t.id)?.length ?? 0,
      buildWinner: (t, val) => ({
        tributeId: t.id,
        tributeName: t.name,
        district: t.district,
        headlineStat: `${val} ${val === 1 ? 'betrayal' : 'betrayals'}`,
        details: betrayalsByTribute.get(t.id) ?? [],
      }),
    });
  }

  // 8. Horndog (most sex)
  {
    const sexTotal = new Map<string, number>();
    const sexPartners = new Map<string, Map<string, number>>();
    const addIntimacy = (idA: string, nameA: string, idB: string, nameB: string, count: number) => {
      if (count <= 0) return;
      sexTotal.set(idA, (sexTotal.get(idA) ?? 0) + count);
      sexTotal.set(idB, (sexTotal.get(idB) ?? 0) + count);

      const mapA = sexPartners.get(idA) ?? new Map<string, number>();
      mapA.set(nameB, (mapA.get(nameB) ?? 0) + count);
      sexPartners.set(idA, mapA);

      const mapB = sexPartners.get(idB) ?? new Map<string, number>();
      mapB.set(nameA, (mapB.get(nameA) ?? 0) + count);
      sexPartners.set(idB, mapB);
    };

    for (const rom of state.romanceHistory) {
      if (rom.memberIntimateCounts && Object.keys(rom.memberIntimateCounts).length > 0) {
        const allIds =
          rom.allMemberIds && rom.allMemberIds.length >= 2
            ? rom.allMemberIds
            : [rom.tributeAId, rom.tributeBId];
        const allNames =
          rom.allMemberNames && rom.allMemberNames.length === allIds.length
            ? rom.allMemberNames
            : allIds.map((id) => state.tributes[id]?.name ?? id);
        for (let i = 0; i < allIds.length; i++) {
          const id = allIds[i];
          const c = rom.memberIntimateCounts[id] ?? 0;
          if (c <= 0) continue;
          sexTotal.set(id, (sexTotal.get(id) ?? 0) + c);
          const others = allNames.filter((_, idx) => idx !== i);
          const partnerLabel = others.length > 1 ? others.join(' & ') : others[0] ?? 'Partner';
          const map = sexPartners.get(id) ?? new Map<string, number>();
          map.set(partnerLabel, (map.get(partnerLabel) ?? 0) + c);
          sexPartners.set(id, map);
        }
      } else {
        addIntimacy(rom.tributeAId, rom.tributeAName, rom.tributeBId, rom.tributeBName, rom.intimateCount);
      }
    }
    for (const sa of state.secretAffairs ?? []) {
      if (sa.romanceRecordId) continue;
      const count = sa.intimateCount ?? 0;
      if (count <= 0) continue;
      const a = state.tributes[sa.partnerAId];
      const b = state.tributes[sa.partnerBId];
      if (!a || !b) continue;
      addIntimacy(a.id, a.name, b.id, b.name, count);
    }
    for (const ended of state.endedSecretAffairIntimacy ?? []) {
      addIntimacy(ended.tributeAId, ended.tributeAName, ended.tributeBId, ended.tributeBName, ended.count);
    }
    for (const t of tributes) {
      const orgies = t.stats.orgyCount ?? 0;
      if (orgies > 0) {
        sexTotal.set(t.id, (sexTotal.get(t.id) ?? 0) + orgies);
        const map = sexPartners.get(t.id) ?? new Map<string, number>();
        map.set('Team Orgy', (map.get('Team Orgy') ?? 0) + orgies);
        sexPartners.set(t.id, map);
      }
    }

    if (sexTotal.size > 0) {
      addMaxTrophy({
        id: 'horndog',
        name: 'Horndog',
        subtitle: 'Had the most sex',
        getValue: (t) => sexTotal.get(t.id) ?? 0,
        buildWinner: (t, val) => {
          const partnerMap = sexPartners.get(t.id);
          const partnerList = partnerMap
            ? Array.from(partnerMap.entries()).map(([name, c]) =>
                c > 1 ? `${name} (${c}×)` : name
              )
            : [];
          return {
            tributeId: t.id,
            tributeName: t.name,
            district: t.district,
            headlineStat: `${val} ${val === 1 ? 'time' : 'times'}`,
            details: partnerList.length > 0 ? [`With: ${partnerList.join(', ')}`] : undefined,
          };
        },
      });
    }
  }

  // 9. Heartthrob (most different romantic partners)
  if (state.romanceHistory.length > 0) {
    const partnerSets = new Map<string, Map<string, string>>();
    for (const rom of state.romanceHistory) {
      const ids =
        rom.allMemberIds && rom.allMemberIds.length >= 2
          ? rom.allMemberIds
          : [rom.tributeAId, rom.tributeBId];
      const names =
        rom.allMemberNames && rom.allMemberNames.length === ids.length
          ? rom.allMemberNames
          : [rom.tributeAName, rom.tributeBName];
      for (let i = 0; i < ids.length; i++) {
        for (let j = 0; j < ids.length; j++) {
          if (i === j) continue;
          const setI = partnerSets.get(ids[i]) ?? new Map<string, string>();
          setI.set(ids[j], names[j]);
          partnerSets.set(ids[i], setI);
        }
      }
    }
    addMaxTrophy({
      id: 'heartthrob',
      name: 'Heartthrob',
      subtitle: 'Had the most romantic partners',
      getValue: (t) => partnerSets.get(t.id)?.size ?? 0,
      buildWinner: (t, val) => {
        const names = Array.from(partnerSets.get(t.id)?.values() ?? []);
        return {
          tributeId: t.id,
          tributeName: t.name,
          district: t.district,
          headlineStat: `${val} romantic ${val === 1 ? 'partner' : 'partners'}`,
          details: names.length > 0 ? [`Partners: ${names.join(', ')}`] : undefined,
        };
      },
    });
  }

  // 10. Cheater (most affairs)
  addMaxTrophy({
    id: 'cheater',
    name: 'Cheater',
    subtitle: 'Had the most affairs',
    getValue: (t) => t.stats.affairs.length,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${val} ${val === 1 ? 'affair' : 'affairs'}`,
      details: t.stats.affairs.map(
        (a) => `${a.phaseLabel}: with ${a.withName} (cheating on ${a.cheatedOnName})`
      ),
    }),
  });

  // 11. Fan Favorite
  addMaxTrophy({
    id: 'fan_favorite',
    name: 'Fan Favorite',
    subtitle: 'Highest popularity achieved',
    getValue: (t) => t.stats.highestPopularity,
    allowZero: true,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `Popularity ${formatNum(val)}`,
    }),
  });

  // 12. Piggy Bank
  addMaxTrophy({
    id: 'piggy_bank',
    name: 'Piggy Bank',
    subtitle: 'Most donation funds received',
    getValue: (t) => t.stats.totalDonationFunds,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${formatNum(val)} total donation funds`,
    }),
  });

  // 13. Cursed
  addMaxTrophy({
    id: 'cursed',
    name: 'Cursed',
    subtitle: 'Most hazards encountered',
    getValue: (t) => t.stats.hazardsEncountered,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${val} ${val === 1 ? 'hazard' : 'hazards'} encountered`,
    }),
  });

  // 14. The French
  addMaxTrophy({
    id: 'the_french',
    name: 'The French',
    subtitle: 'Ran away from the most combat encounters',
    getValue: (t) => t.stats.combatFlees,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `Ran from ${val} combat ${val === 1 ? 'encounter' : 'encounters'}`,
    }),
  });

  // 15. Worm
  addMaxTrophy({
    id: 'worm',
    name: 'Worm',
    subtitle: 'Spared the most times',
    getValue: (t) => t.stats.sparedByNames.length,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `Spared ${val} ${val === 1 ? 'time' : 'times'}`,
      details: [`Convinced: ${summarizeNameCounts(t.stats.sparedByNames)}`],
    }),
  });

  // 15. Pig
  addMaxTrophy({
    id: 'pig',
    name: 'Pig',
    subtitle: 'Consumed the most food',
    getValue: (t) => t.stats.foodConsumedLbs,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${formatNum(val)} ${val === 1 ? 'lb' : 'lbs'} of food eaten`,
    }),
  });

  // 16. The Hunger Game
  addMaxTrophy({
    id: 'the_hunger_game',
    name: 'The Hunger Game',
    subtitle: 'Most hunger built up',
    getValue: (t) => t.stats.maxHunger,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `Peak hunger: ${formatNum(val)}`,
    }),
  });

  // 17. Fish
  addMaxTrophy({
    id: 'fish',
    name: 'Fish',
    subtitle: 'Consumed the most water',
    getValue: (t) => t.stats.waterConsumedGallons,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${formatNum(val)} ${val === 1 ? 'gallon' : 'gallons'} of water drunk`,
    }),
  });

  // 18. Raisin
  addMaxTrophy({
    id: 'raisin',
    name: 'Raisin',
    subtitle: 'Most thirst built up',
    getValue: (t) => t.stats.maxThirst,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `Peak thirst: ${formatNum(val)}`,
    }),
  });

  // 19. The Black Knight
  addMaxTrophy({
    id: 'the_black_knight',
    name: 'The Black Knight',
    subtitle: 'Most wounds received',
    getValue: (t) => t.stats.receivedWounds.length,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${val} ${val === 1 ? 'wound' : 'wounds'} received`,
      details: t.stats.receivedWounds.map(
        (w) => `${w.label} (from ${w.inflictedBy})`
      ),
    }),
  });

  // 20. Wendell
  addMaxTrophy({
    id: 'wendell',
    name: 'Wendell',
    subtitle: 'Most illnesses and infections',
    getValue: (t) => t.stats.receivedIllnessesAndInfections.length,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${val} ${val === 1 ? 'illness/infection' : 'illnesses/infections'}`,
      details: t.stats.receivedIllnessesAndInfections,
    }),
  });

  // 21. Psycho
  addMaxTrophy({
    id: 'psycho',
    name: 'Psycho',
    subtitle: 'Most insanity critical injuries received',
    getValue: (t) => t.stats.receivedInsanityCount,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${val} insanity critical ${val === 1 ? 'injury' : 'injuries'}`,
    }),
  });

  // 22. Arsonist
  addMaxTrophy({
    id: 'arsonist',
    name: 'Arsonist',
    subtitle: 'Most fires successfully started',
    getValue: (t) => t.stats.firesStarted,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${val} ${val === 1 ? 'fire' : 'fires'} started`,
    }),
  });

  // 23. Lightning Rod (1 to 3 tributes struck by lightning)
  const struckByLightning = tributes.filter((t) => t.stats.lightningPhaseLabel !== null);
  if (struckByLightning.length >= 1 && struckByLightning.length <= 3) {
    trophies.push({
      id: 'lightning_rod',
      name: 'Lightning Rod',
      subtitle: 'Struck by lightning',
      winners: struckByLightning.map((t) => ({
        tributeId: t.id,
        tributeName: t.name,
        district: t.district,
        headlineStat: `Struck by lightning (${t.stats.lightningPhaseLabel})`,
      })),
    });
  }

  // 24. Silver Tongue
  addMaxTrophy({
    id: 'silver_tongue',
    name: 'Silver Tongue',
    subtitle: 'Most successful persuasions and lies',
    getValue: (t) => t.stats.successfulPersuasions ?? 0,
    buildWinner: (t, val) => {
      const details = t.stats.successfulPersuasionDetails ?? [];
      return {
        tributeId: t.id,
        tributeName: t.name,
        district: t.district,
        headlineStat: `${val} successful ${val === 1 ? 'persuasion' : 'persuasions'}`,
        details: details.length > 0 ? details.slice(0, 6) : undefined,
      };
    },
  });

  // 25. Heartbreaker
  addMaxTrophy({
    id: 'heartbreaker',
    name: 'Heartbreaker',
    subtitle: 'Most breakups initiated and secret affairs',
    getValue: (t) => (t.stats.breakupsInitiated ?? 0) + (t.stats.affairs?.length ?? 0),
    buildWinner: (t, val) => {
      const breakups = t.stats.breakupsInitiated ?? 0;
      const affairs = t.stats.affairs?.length ?? 0;
      const parts: string[] = [];
      if (breakups > 0) parts.push(`${breakups} ${breakups === 1 ? 'breakup' : 'breakups'} initiated`);
      if (affairs > 0) parts.push(`${affairs} ${affairs === 1 ? 'affair' : 'affairs'}`);
      return {
        tributeId: t.id,
        tributeName: t.name,
        district: t.district,
        headlineStat: `${val} ${val === 1 ? 'broken heart' : 'broken hearts'}`,
        details: parts.length > 0 ? [parts.join(' · ')] : undefined,
      };
    },
  });

  // 26. Saint (most good deeds)
  addMaxTrophy({
    id: 'saint',
    name: 'Saint',
    subtitle: 'Most good deeds performed',
    getValue: (t) => t.stats.goodDeedsPerformed ?? 0,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${val} good ${val === 1 ? 'deed' : 'deeds'}`,
      details: summarizeDeedDetails(t.stats.goodDeedDetails),
    }),
  });

  // 27. Sinner (most bad deeds)
  addMaxTrophy({
    id: 'sinner',
    name: 'Sinner',
    subtitle: 'Most bad deeds committed',
    getValue: (t) => t.stats.badDeedsCommitted ?? 0,
    buildWinner: (t, val) => ({
      tributeId: t.id,
      tributeName: t.name,
      district: t.district,
      headlineStat: `${val} bad ${val === 1 ? 'deed' : 'deeds'}`,
      details: summarizeDeedDetails(t.stats.badDeedDetails),
    }),
  });

  // Compute Darwin Award first so it counts toward The Trophy Trophy,
  // then insert The Trophy Trophy right before Darwin Award in display order.
  let darwinAward: TrophyAward | null = null;
  if (state.deathLog.length > 0) {
    const causeCounts = new Map<string, number>();
    for (const d of state.deathLog) {
      const key = canonicalizeDeathCause(d.causeOfDeath);
      causeCounts.set(key, (causeCounts.get(key) ?? 0) + 1);
    }
    const darwinDeaths = state.deathLog.filter((d) => {
      if (d.killerId) return false;
      const key = canonicalizeDeathCause(d.causeOfDeath);
      return causeCounts.get(key) === 1;
    });
    if (darwinDeaths.length > 0) {
      darwinAward = {
        id: 'darwin_award',
        name: 'Darwin Award',
        subtitle: 'Unique non-kill cause of death',
        winners: darwinDeaths.map((d) => ({
          tributeId: d.tributeId,
          tributeName: d.name,
          district: d.district,
          headlineStat: d.causeOfDeath,
          details: [`Died: ${d.phaseLabel}`],
        })),
      };
    }
  }

  // The Trophy Trophy (most trophies won other than this one; 1-3 winners, omit if 0 or 4+ tied)
  const allOtherTrophies = darwinAward ? [...trophies, darwinAward] : trophies;
  if (allOtherTrophies.length > 0) {
    const wonTrophiesByTribute = new Map<string, string[]>();
    for (const award of allOtherTrophies) {
      for (const w of award.winners) {
        const list = wonTrophiesByTribute.get(w.tributeId) ?? [];
        list.push(award.name);
        wonTrophiesByTribute.set(w.tributeId, list);
      }
    }
    addMaxTrophy({
      id: 'the_trophy_trophy',
      name: 'The Trophy Trophy',
      subtitle: 'Won the most other trophies',
      getValue: (t) => wonTrophiesByTribute.get(t.id)?.length ?? 0,
      buildWinner: (t, val) => {
        const names = wonTrophiesByTribute.get(t.id) ?? [];
        return {
          tributeId: t.id,
          tributeName: t.name,
          district: t.district,
          headlineStat: `${val} ${val === 1 ? 'trophy' : 'trophies'}`,
          details: names.length > 0 ? [`Trophies: ${names.join(', ')}`] : undefined,
        };
      },
    });
  }

  if (darwinAward) {
    trophies.push(darwinAward);
  }

  return trophies;
}
