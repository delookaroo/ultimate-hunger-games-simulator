import {
  ARMORS,
  BodyPart,
  CriticalInjury,
  DeathRecord,
  EngineState,
  IllnessSubtype,
  LocationId,
  LogEntry,
  PendingRespectsEntry,
  StatKey,
  TeamState,
  TrapType,
  TributeState,
  WEAPONS,
} from './types';
import {
  getArenaTheme,
  getBiomeArmorIdForTier,
  resolveBiomeArmorId,
  resolveBiomeWeaponId,
} from './arenaThemes';
import { getSuperpowerModeForBiome } from './biomes/biomeCatalog';
import {
  addStationSuspicion,
  clearArcticSuspicionOnExposer,
  isThingCausedDeath,
  recordPowerEvolutionTrigger,
  tryArcticThingCombatEruption,
  trySuperpowerPreventDeath,
} from './specialBiomeSystems';
import {
  handleBiomeDeathHook,
  tryBiomePreventDeath,
} from './biomeMechanicsEngine';
import {
  getMonsterById,
  getMonsterStageName,
  MONSTER_MECHANICS,
} from './monsterTamerCatalog';
import {
  applyPvPMonsterBattleOutcomes,
  getTotalOrbs,
  isHybridMonsterTamerMode,
  lootMonstersFromDefeated,
} from './monsterTamerSystem';
import {
  ensureHaloTributeState,
  handleHaloPvpPostKillLoot,
  isTributeFightingInHaloVehicle,
} from './haloSystem';
import { tryStarTrekForcefieldInjuryPrevent } from './starTrekSystem';
import { isCapitolSiegeMode } from './capitolSiegeSystem';
import { isArchipelagoBreakoutMode } from './archipelagoSystem';
import {
  handleComicDeathHook,
  syncBlackLanternMinionTeams,
  tryComicArtifactPreventDeath,
  tryGothamNoKillArkhamCapture,
} from './comicSystems';
import {
  cap,
  formatHateReasonsList,
  formatNameList,
  formatTributeNames,
  formatWeaponWithArticle,
  getEffectiveMorality,
  getEffectiveStealthProbability,
  getPersuasionProbability,
  getPronouns,
  pickRandom,
  pv,
  rollChance,
  v,
} from './weaponsAndText';
import {
  awardCombinedSponsorSpotlight,
  awardSponsorSpotlight,
  computePopularityValue,
  recordBadDeedCommitted,
  recordFireStarted,
  recordGoodDeedPerformed,
  recordHazardEncounter,
  recordSuccessfulPersuasion,
  updateTributePeaks,
} from './trophies';
import { refreshLogEntrySnapshot, refreshRecentLogSnapshots } from './snapshotHelpers';
import {
  addVengefulTarget,
  formatBloodOathLabel,
  freezeVengefulTargetAlliesOnDeath,
  getActiveCompanions,
  handleOrphanedCompanionsAfterOwnerDeath,
  hasEvolvingTrait,
  recordBandageApplied,
  recordSponsorParachuteReceived,
  triggerHeartbrokenFromWhirlwindRomance,
} from './dynamicDramaEngine';

export function getAccidentalInjuryHateChance(t: TributeState): number {
  const eff = getEffectiveMorality(t);
  if (eff === 'good') return 1 / 3;
  if (eff === 'neutral') return 2 / 3;
  return 1;
}

export interface DonationTheftHandlers {
  wantsToFight: (
    state: EngineState,
    selfParty: TributeState[],
    enemyParty: TributeState[]
  ) => boolean;
  resolveFight: (
    state: EngineState,
    origParty: TributeState[],
    thiefParty: TributeState[],
    logs: LogEntry[],
    phaseLabel: string
  ) => void;
  resolveChase: (
    state: EngineState,
    runners: TributeState[],
    chasers: TributeState[],
    logs: LogEntry[],
    phaseLabel: string
  ) => void;
}

let registeredDonationTheftHandlers: DonationTheftHandlers | null = null;

export function registerDonationTheftHandlers(handlers: DonationTheftHandlers): void {
  registeredDonationTheftHandlers = handlers;
}

function applyFriendlyFireDeathGrudges(
  state: EngineState,
  victim: TributeState,
  killerId?: string
): void {
  if (!killerId || killerId === victim.id) return;
  const attacker = state.tributes[killerId];
  if (!attacker) return;
  const teammateIds = new Set<string>([
    ...(victim.teammateIdsAtDeath ?? []),
    ...(victim.teamId && state.teams[victim.teamId] ? state.teams[victim.teamId].memberIds : []),
  ]);
  const victimLoverIds = new Set<string>([
    ...(victim.loverIds ?? []),
    ...(victim.loverId ? [victim.loverId] : []),
  ]);
  for (const tid of teammateIds) {
    if (tid === victim.id || tid === killerId) continue;
    const tm = state.tributes[tid];
    if (!tm || !tm.alive) continue;
    if (victimLoverIds.has(tm.id)) continue;
    if (rollChance(getAccidentalInjuryHateChance(tm))) {
      if (!tm.hatedTributes) tm.hatedTributes = [];
      const reason = `accidentally inflicting the wound that killed teammate ${victim.name}`;
      if (!tm.hatedTributes.some((h) => h.targetId === killerId && h.reason === reason)) {
        tm.hatedTributes.push({
          targetId: killerId,
          kind: 'friendly_fire_kill',
          reason,
        });
      }
    }
  }
  for (const lid of victimLoverIds) {
    if (lid === victim.id || lid === killerId) continue;
    const lover = state.tributes[lid];
    if (!lover || !lover.alive) continue;
    if (rollChance(getAccidentalInjuryHateChance(lover))) {
      if (!lover.hatedTributes) lover.hatedTributes = [];
      const reason = `accidentally inflicting the wound that killed ${getPronouns(lover).poss} partner ${victim.name}`;
      if (!lover.hatedTributes.some((h) => h.targetId === killerId && h.reason === reason)) {
        lover.hatedTributes.push({
          targetId: killerId,
          kind: 'friendly_fire_kill',
          reason,
        });
      }
    }
  }
}

interface PendingOrphanedCompanionEntry {
  victimId: string;
  killerId?: string | null;
  allyIds: string[];
  location: LocationId;
}

const pendingOrphanedCompanionDeaths = new WeakMap<
  EngineState,
  PendingOrphanedCompanionEntry[]
>();

interface DeferredRespectsFrame {
  startIndex: number;
  excluded: Set<string>;
}

const deferredRespectsFrames = new WeakMap<EngineState, DeferredRespectsFrame[]>();

export function beginDeferredRespects(state: EngineState): void {
  state.respectsDeferralDepth = (state.respectsDeferralDepth ?? 0) + 1;
  if (!state.pendingRespects) state.pendingRespects = [];
  let stack = deferredRespectsFrames.get(state);
  if (!stack) {
    stack = [];
    deferredRespectsFrames.set(state, stack);
  }
  stack.push({
    startIndex: state.pendingRespects.length,
    excluded: new Set<string>(),
  });
}

export function markFledFromEncounterRespects(
  state: EngineState,
  tributes: TributeState[]
): void {
  if ((state.respectsDeferralDepth ?? 0) <= 0) return;
  const stack = deferredRespectsFrames.get(state);
  if (!stack || stack.length === 0) return;
  const top = stack[stack.length - 1];
  for (const t of tributes) {
    top.excluded.add(t.id);
  }
}

export function isBodyInaccessibleFromCause(causeOfDeath: string): boolean {
  const lower = causeOfDeath.toLowerCase();
  return (
    lower.includes('cliff') ||
    lower.includes('ravine') ||
    lower.includes('acidic fog') ||
    lower.includes('dissolved') ||
    lower.includes('fire storm') ||
    lower.includes('burning forest') ||
    lower.includes('burned to death') ||
    lower.includes('engulfed in flames') ||
    lower.includes('disintegrated') ||
    lower.includes('shrinking arena dome') ||
    lower.includes('perimeter dome') ||
    lower.includes('dome barrier') ||
    lower.includes('perimeter barrier') ||
    lower.includes('quicksand') ||
    lower.includes('tidal wave') ||
    lower.includes('tornado') ||
    lower.includes('drowning in the lake') ||
    lower.includes('capitol mutts') ||
    lower.includes('lizard mutts') ||
    lower.includes('fell into the mutts') ||
    lower.includes('pack of mutts') ||
    lower.includes('monkey mutt') ||
    lower.includes('carnivorous fish') ||
    lower.includes('flooded arena') ||
    lower.includes('flooded water') ||
    lower.includes('carnivorous birds') ||
    lower.includes('bird swarm') ||
    lower.includes('final blizzard') ||
    lower.includes('freezing blizzard') ||
    lower.includes('dust storm') ||
    lower.includes('launch podium') ||
    lower.includes('mauled to death by a bear while trying to flee')
  );
}

function emitPayingRespectsGroup(
  state: EngineState,
  victim: TributeState,
  group: { tribute: TributeState; isLover: boolean }[],
  hasBodyAccess: boolean,
  logs: LogEntry[]
): void {
  if (group.length === 0) return;

  const mourners = group.map((h) => h.tribute);
  const calmedMourners: TributeState[] = [];
  for (const m of mourners) {
    if (rollChance(0.5)) {
      if (m.insanityPoints > 0) {
        m.insanityPoints = Math.max(0, m.insanityPoints - 1);
      }
      calmedMourners.push(m);
    }
  }

  const vp = getPronouns(victim);
  const mNames = formatTributeNames(mourners);
  const hasLover = group.some((h) => h.isLover);
  const calmNote =
    calmedMourners.length === 0
      ? ''
      : mourners.length === 1
      ? ` The quiet farewell steadies ${getPronouns(mourners[0]).poss} nerves.`
      : calmedMourners.length === mourners.length
      ? ' The quiet farewell steadies their nerves.'
      : ` The quiet farewell helps steady ${formatTributeNames(calmedMourners)}.`;

  const theme = getArenaTheme(state.config.arenaThemeId);
  const mem = theme.hazards.memorialOfferings;
  const carveTarget =
    theme.id === 'desert'
      ? 'a sandstone slab'
      : theme.id === 'ruins'
      ? 'a cracked marble pillar'
      : theme.id === 'tundra'
      ? 'a frost-scarred pine'
      : theme.id === 'volcano'
      ? 'a black basalt column'
      : theme.id === 'archipelago'
      ? 'a driftwood beam'
      : theme.id === 'bayou'
      ? 'a gnarled cypress trunk'
      : theme.id === 'cavern'
      ? 'a glowing quartz spire'
      : theme.id === 'alpine'
      ? 'a weathered granite boulder'
      : theme.id === 'biodome'
      ? 'a titanium bulkhead panel'
      : theme.id === 'moor'
      ? 'a weathered moor stone'
      : theme.id === 'savanna'
      ? 'a gnarled baobab trunk'
      : 'a nearby tree';

  let honorMsg: string;
  if (hasBodyAccess) {
    if (mourners.length === 1) {
      const m = mourners[0];
      const mp = getPronouns(m);
      if (hasLover) {
        honorMsg = pickRandom([
          `${m.name} kneels beside ${victim.name}, gently closes ${vp.poss} eyes, and covers ${vp.obj} with ${mem.cover}.${calmNote}`,
          `Fighting back tears, ${m.name} gathers smooth stones and builds a quiet rock cairn over ${victim.name} to give ${vp.obj} a proper burial.${calmNote}`,
          `${m.name} sings softly beside ${victim.name} and places ${mem.wreath} over ${vp.poss} chest before moving on.${calmNote}`,
          `${m.name} drapes ${mp.poss} jacket gently over ${victim.name}, stacks stones around ${vp.obj} in a makeshift grave, and whispers a final goodbye.${calmNote}`,
          `Unable to leave ${victim.name} in the open, ${m.name} covers ${vp.obj} with ${mem.cover} and carves a small memorial mark into the ground nearby.${calmNote}`,
        ]);
      } else {
        honorMsg = pickRandom([
          `${m.name} pauses beside ${victim.name}, gathering ${mem.scatter} and arranging them gently around ${vp.poss} body.${calmNote}`,
          `${m.name} gathers heavy stones and piles them into a respectful rock burial cairn over ${victim.name}.${calmNote}`,
          `${m.name} closes ${victim.name}'s eyes, lays ${mem.cover} over ${vp.obj}, and offers a quiet goodbye.${calmNote}`,
          `Refusing to leave ${victim.name} unhonored, ${m.name} stacks a small ring of stones beside ${vp.obj} and offers a silent salute.${calmNote}`,
          `${m.name} kneels by fallen ally ${victim.name}, lays ${vp.poss} hands across ${vp.poss} chest, and marks the spot with a small memorial cairn before moving on.${calmNote}`,
        ]);
      }
    } else {
      const loverEntry = group.find((h) => h.isLover);
      const relationPrefix = loverEntry
        ? `Together beside fallen ${victim.name}, `
        : `Pausing together beside fallen ally ${victim.name}, `;
      honorMsg = pickRandom([
        `${mNames} kneel beside ${victim.name}, close ${vp.poss} eyes, and cover ${vp.obj} with ${mem.cover}.${calmNote}`,
        `${mNames} gather stones together and build a quiet rock burial cairn over ${victim.name} before moving on.${calmNote}`,
        `${relationPrefix}${mNames} lay ${mem.cover} around ${vp.poss} body and share a silent farewell.${calmNote}`,
        `Refusing to leave ${victim.name} unhonored, ${mNames} pile stones into a makeshift grave and offer a solemn salute together.${calmNote}`,
        `${mNames} place ${mem.wreath} over ${victim.name}'s chest and stand together in quiet remembrance before pressing on.${calmNote}`,
      ]);
    }
  } else {
    if (mourners.length === 1) {
      const m = mourners[0];
      const mp = getPronouns(m);
      if (hasLover) {
        honorMsg = pickRandom([
          `Without ${victim.name}'s body to bury, ${m.name} carves ${victim.name}'s name into ${carveTarget} and whispers a tearful farewell.${calmNote}`,
          `Fighting back tears, ${m.name} gathers ${mem.scatter} and releases them to the wind in memory of ${mp.poss} fallen partner ${victim.name}.${calmNote}`,
          `Unable to reach ${victim.name}'s body, ${m.name} stacks a small memorial cairn of smooth stones and sings softly in ${vp.poss} honor.${calmNote}`,
          `${m.name} pauses in grief, lays ${mem.wreath} on the ground as a quiet memorial for ${victim.name}, and raises a trembling three-fingered salute to the sky.${calmNote}`,
          `With no grave to mark for ${victim.name}, ${m.name} scratches a small memorial symbol into the ground and speaks a final goodbye to ${mp.poss} lost love.${calmNote}`,
        ]);
      } else {
        honorMsg = pickRandom([
          `Without ${victim.name}'s body to bury, ${m.name} stacks a small memorial cairn of stones in ${vp.poss} honor and offers a quiet salute.${calmNote}`,
          `Unable to reach fallen ally ${victim.name}'s body, ${m.name} gathers ${mem.scatter} and scatters them on the breeze in silent tribute.${calmNote}`,
          `${m.name} carves ${victim.name}'s name into a nearby stone and bows ${mp.poss} head in a brief moment of remembrance before moving on.${calmNote}`,
          `Refusing to let fallen ally ${victim.name} go unhonored, ${m.name} arranges ${mem.wreath} as a makeshift memorial and whispers a farewell.${calmNote}`,
          `${m.name} pauses to look up at the sky, raises a quiet salute in memory of fallen ally ${victim.name}, and marks a small memorial symbol into the ground before pressing on.${calmNote}`,
        ]);
      }
    } else {
      honorMsg = pickRandom([
        `Without ${victim.name}'s body to bury, ${mNames} stack a small memorial cairn of stones together in ${vp.poss} honor before moving on.${calmNote}`,
        `Unable to reach ${victim.name}'s body, ${mNames} gather ${mem.scatter} and scatter them on the wind in a quiet shared tribute.${calmNote}`,
        `${mNames} carve ${victim.name}'s name into ${carveTarget}, lay ${mem.wreath} beneath it, and share a silent farewell.${calmNote}`,
        `Refusing to let ${victim.name} go unhonored, ${mNames} build a small ring of stones as a memorial and raise a solemn salute together.${calmNote}`,
        `With no grave to mark for ${victim.name}, ${mNames} pause together in quiet remembrance and speak a final goodbye before pressing on.${calmNote}`,
      ]);
    }
  }

  for (const h of group) {
    const role = h.isLover ? 'partner' : 'ally';
    recordGoodDeedPerformed(h.tribute, `Honored fallen ${role} ${victim.name}`);
  }
  logs.push({
    id: nextId('log'),
    category: 'social',
    text: honorMsg,
    involvedIds: [...mourners.map((m) => m.id), victim.id],
  });

  if (mourners.length === 1) {
    const m = mourners[0];
    const mp = getPronouns(m);
    const spotlightText = hasLover
      ? `${m.name}'s tender tribute to ${mp.poss} fallen partner ${victim.name} moves viewers across the Capitol.`
      : `${m.name}'s heartfelt tribute to fallen ally ${victim.name} resonates deeply with Capitol viewers.`;
    awardSponsorSpotlight(state, m, spotlightText, logs, [victim.id], 1);
  } else {
    const spotlightText = hasLover
      ? `${mNames}'s shared tribute to fallen ${victim.name} moves viewers across the Capitol.`
      : `${mNames}'s shared farewell to fallen ally ${victim.name} resonates deeply with Capitol viewers.`;
    awardCombinedSponsorSpotlight(state, mourners, spotlightText, logs, [victim.id], 1);
  }
}

function resolvePayingRespectsForEntry(
  state: EngineState,
  entry: PendingRespectsEntry,
  logs: LogEntry[],
  excludedSet?: Set<string>,
  logsByLocation?: Partial<Record<LocationId, LogEntry[]>>,
  honoredPairs?: Set<string>
): void {
  const victim = state.tributes[entry.victimId];
  if (!victim) return;

  const bodyMourners: { tribute: TributeState; isLover: boolean }[] = [];
  const noBodyMournersByLoc = new Map<LocationId, { tribute: TributeState; isLover: boolean }[]>();
  const seenIds = new Set<string>();

  const tryAddMourner = (id: string, isLover: boolean) => {
    if (seenIds.has(id)) return;
    seenIds.add(id);
    const pairKey = `${id}:${entry.victimId}`;
    if (honoredPairs?.has(pairKey)) return;
    const m = state.tributes[id];
    if (!m || !m.alive) return;
    if (entry.blockedMournerIds?.includes(m.id)) return;
    if (entry.killerId === m.id && !entry.allowKillerToHonor) return;
    if (m.hatedTributes?.some((h) => h.targetId === entry.victimId)) return;

    const eff = getEffectiveMorality(m);
    const isRomanceBond =
      isLover ||
      m.loverId === victim.id ||
      Boolean(m.loverIds?.includes(victim.id));
    const hasPactBond =
      m.bloodOathPartnerId === victim.id || victim.bloodOathPartnerId === m.id;
    const likesVictim =
      (m.goodDeedsToward?.[victim.id] ?? 0) > 0 ||
      (m.permanentGoodDeedsToward?.[victim.id] ?? 0) > 0 ||
      (victim.goodDeedsToward?.[m.id] ?? 0) > 0 ||
      (victim.permanentGoodDeedsToward?.[m.id] ?? 0) > 0 ||
      m.sparedByIds.includes(victim.id) ||
      victim.sparedByIds.includes(m.id);
    const isTempCrisisTeam =
      Boolean(state.comicWorldState?.blackestNightActive) ||
      m.teamId === 'coalition_of_light' ||
      m.teamId === 'star_squad_rebellion' ||
      victim.teamId === 'coalition_of_light' ||
      victim.teamId === 'star_squad_rebellion';

    let honorChance = 0;
    if (isRomanceBond) {
      honorChance = eff === 'good' ? 0.98 : eff === 'neutral' ? 0.68 : 0.18;
    } else if (hasPactBond) {
      honorChance = eff === 'good' ? 0.92 : eff === 'neutral' ? 0.62 : 0.15;
    } else if (likesVictim) {
      honorChance = eff === 'good' ? 0.72 : eff === 'neutral' ? 0.42 : 0.08;
    } else {
      // Unbonded teammate (merely on the same team without romance, pact, or kindness)
      honorChance = eff === 'good' ? 0.28 : eff === 'neutral' ? 0.12 : 0;
    }

    if (isTempCrisisTeam) {
      if (isRomanceBond || hasPactBond) {
        honorChance *= 0.85;
      } else if (likesVictim) {
        honorChance *= 0.35;
      } else {
        // Much rarer for unbonded strangers temporarily thrown onto the same crisis team
        honorChance *= 0.12;
      }
    }

    if (honorChance > 0 && rollChance(honorChance)) {
      honoredPairs?.add(pairKey);
      const hasBodyAccess =
        !victim.bodyInaccessible &&
        !entry.bodyInaccessible &&
        !excludedSet?.has(id) &&
        m.location === entry.victimLocation;
      if (hasBodyAccess) {
        bodyMourners.push({ tribute: m, isLover: isRomanceBond });
      } else {
        const list = noBodyMournersByLoc.get(m.location) ?? [];
        list.push({ tribute: m, isLover: isRomanceBond });
        noBodyMournersByLoc.set(m.location, list);
      }
    }
  };

  if (entry.loverId) {
    tryAddMourner(entry.loverId, true);
  }
  for (const allyId of entry.allyIds) {
    tryAddMourner(allyId, false);
  }

  if (bodyMourners.length > 0) {
    const bodyLogs = logsByLocation?.[entry.victimLocation] ?? logs;
    emitPayingRespectsGroup(state, victim, bodyMourners, true, bodyLogs);
  }
  for (const [loc, group] of noBodyMournersByLoc.entries()) {
    const locLogs = logsByLocation?.[loc] ?? logs;
    emitPayingRespectsGroup(state, victim, group, false, locLogs);
  }
}

export function endDeferredRespectsAndFlush(
  state: EngineState,
  logs: LogEntry[],
  excludedMournerIds?: Iterable<string>,
  logsByLocation?: Partial<Record<LocationId, LogEntry[]>>
): void {
  const stack = deferredRespectsFrames.get(state);
  const frame = stack && stack.length > 0 ? stack.pop() : undefined;
  const frameExcluded = new Set<string>(frame?.excluded ?? []);
  if (excludedMournerIds) {
    for (const id of excludedMournerIds) {
      frameExcluded.add(id);
    }
  }
  if (frameExcluded.size > 0 && state.pendingRespects) {
    const startIdx = frame?.startIndex ?? 0;
    for (let i = startIdx; i < state.pendingRespects.length; i++) {
      const entry = state.pendingRespects[i];
      const merged = new Set<string>(entry.excludedMournerIds ?? []);
      for (const id of frameExcluded) merged.add(id);
      entry.excludedMournerIds = Array.from(merged);
    }
  }

  state.respectsDeferralDepth = Math.max(0, (state.respectsDeferralDepth ?? 1) - 1);
  if (state.respectsDeferralDepth > 0) return;

  const sacrificeSpotlights = state.pendingLoverSacrificeSpotlights ?? [];
  state.pendingLoverSacrificeSpotlights = [];
  const seenSacrificeKeys = new Set<string>();
  for (const s of sacrificeSpotlights) {
    const key = `${s.survivorId}:${s.heroId}`;
    if (seenSacrificeKeys.has(key)) continue;
    seenSacrificeKeys.add(key);
    const survivor = state.tributes[s.survivorId];
    if (!survivor || !survivor.alive) continue;
    const hero = state.tributes[s.heroId];
    const sp = getPronouns(survivor);
    const hp = hero ? getPronouns(hero) : { poss: 'their' };
    const targetLogs =
      logsByLocation?.[survivor.location] ?? logsByLocation?.[s.location] ?? logs;
    const momentText = pickRandom([
      `Capitol viewers are deeply moved as ${survivor.name} survives after ${sp.poss} lover ${s.heroName} sacrificed everything to save ${sp.obj}!`,
      `The Capitol rallies behind the grieving ${survivor.name} after ${s.heroName}'s heartbreaking self-sacrifice to keep ${sp.obj} alive!`,
      `After ${s.heroName} gave ${hp.poss} life to save ${survivor.name}, ${survivor.name}'s survival captivates viewers across the Capitol!`,
    ]);
    awardSponsorSpotlight(state, survivor, momentText, targetLogs, [s.heroId], 3);
  }

  const queue = state.pendingRespects ?? [];
  state.pendingRespects = [];
  deferredRespectsFrames.delete(state);

  const honoredPairs = new Set<string>();
  for (const entry of queue) {
    const targetLogs = logsByLocation?.[entry.victimLocation] ?? logs;
    const entryExcluded =
      entry.excludedMournerIds && entry.excludedMournerIds.length > 0
        ? new Set(entry.excludedMournerIds)
        : undefined;
    resolvePayingRespectsForEntry(
      state,
      entry,
      targetLogs,
      entryExcluded,
      logsByLocation,
      honoredPairs
    );
  }

  const orphanedEntries = pendingOrphanedCompanionDeaths.get(state) ?? [];
  pendingOrphanedCompanionDeaths.delete(state);
  const flushedOrphanVictimIds = new Set<string>();
  for (const oe of orphanedEntries) {
    if (flushedOrphanVictimIds.has(oe.victimId)) continue;
    flushedOrphanVictimIds.add(oe.victimId);
    const victim = state.tributes[oe.victimId];
    if (!victim) continue;
    const targetLogs = logsByLocation?.[oe.location] ?? logs;
    const allies = oe.allyIds
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive));
    handleOrphanedCompanionsAfterOwnerDeath(
      state,
      victim,
      oe.killerId ?? undefined,
      targetLogs,
      allies
    );
  }
}

export type SupplyMutinyRunner = (
  state: EngineState,
  team: TeamState,
  instigator: TributeState,
  evilLeader: TributeState,
  itemLabel: string,
  logs: LogEntry[],
  phaseLabel: string
) => void;

let registeredSupplyMutinyRunner: SupplyMutinyRunner | null = null;

export function registerSupplyMutinyRunner(runner: SupplyMutinyRunner): void {
  registeredSupplyMutinyRunner = runner;
}

export function isCriticallyIncapacitated(
  state: EngineState,
  t: TributeState | undefined
): boolean {
  if (!t || !t.alive) return false;
  if (
    state.config.arenaThemeId === 'star_wars_tatooine' &&
    (t.biomeState?.swCarboniteFrozenTurns ?? 0) > 0
  ) {
    return true;
  }
  const lim = state.config.criticalInjuryLimit;
  if (lim === null) return false;
  return Boolean(t.pendingCriticalDeath && t.criticalInjuries.length >= lim);
}

/**
 * When the two-victors-from-the-same-district rule is active (and not revoked),
 * if a team has exactly 2 living tributes from the same district, those two
 * tributes will not betray each other. (If > 2 tributes from their district are
 * on the team, they can still betray each other.)
 */
export function getProtectedSameDistrictPartner(
  state: EngineState,
  actor: TributeState,
  teamMembers: TributeState[]
): TributeState | null {
  if (!state.twoSameDistrictVictorsRuleActive || state.sameDistrictRuleRevoked) {
    return null;
  }
  const sameDistrictLiving = teamMembers.filter(
    (m) => m.alive && m.district === actor.district
  );
  if (sameDistrictLiving.length !== 2) return null;
  return sameDistrictLiving.find((m) => m.id !== actor.id) ?? null;
}

export function isSameDistrictCoVictorProtected(
  state: EngineState,
  actor: TributeState,
  target: TributeState,
  teamMembers: TributeState[]
): boolean {
  const partner = getProtectedSameDistrictPartner(state, actor, teamMembers);
  return Boolean(partner && partner.id === target.id);
}

function buildKilledPartnerOrAllyInsanityReason(
  killer: TributeState,
  victim: TributeState,
  wasLover: boolean,
  causeOfDeath: string,
  teamDeathReason: string
): string {
  const kp = getPronouns(killer);
  const vp = getPronouns(victim);
  const lowerCause = causeOfDeath.toLowerCase();
  const isAccidental = lowerCause.includes('accidentally');
  const isMercyRequest = lowerCause.includes('own request');
  const isBetrayal =
    teamDeathReason === 'betrayed' ||
    lowerCause.includes('betrayed') ||
    lowerCause.includes('murdered in') ||
    lowerCause.includes('poisoned with ') ||
    lowerCause.includes('fake suicide pact');

  if (wasLover) {
    if (isAccidental) {
      return pickRandom([
        `Horrified by having accidentally killed ${kp.poss} own romantic partner ${victim.name}, ${killer.name} is consumed by unbearable guilt`,
        `The realization that ${kp.poss} own stray blow killed ${kp.poss} lover ${victim.name} shatters ${killer.name}'s mind`,
        `${killer.name} breaks down in anguish over accidentally killing ${kp.poss} romantic partner ${victim.name}`,
      ]);
    }
    if (isMercyRequest) {
      return pickRandom([
        `Having ended ${kp.poss} own romantic partner ${victim.name}'s life at ${vp.poss} request tears ${killer.name} apart inside`,
        `The weight of mercy-killing ${kp.poss} lover ${victim.name} overwhelms ${killer.name} with crushing grief`,
        `${killer.name} is haunted by the blood of ${kp.poss} own romantic partner ${victim.name} on ${kp.poss} hands, even though ${victim.name} begged for it`,
      ]);
    }
    if (isBetrayal) {
      return pickRandom([
        `The cold reality of betraying and killing ${kp.poss} own romantic partner ${victim.name} begins to eat away at ${killer.name}'s sanity`,
        `Even after turning on ${kp.poss} lover ${victim.name}, ${killer.name} cannot shake the haunting guilt of killing ${vp.obj}`,
        `Having betrayed and slain ${kp.poss} romantic partner ${victim.name} fractures something deep inside ${killer.name}`,
      ]);
    }
    return pickRandom([
      `Having killed ${kp.poss} own romantic partner ${victim.name} shatters ${killer.name} with overwhelming guilt and grief`,
      `${killer.name} is consumed by torment after taking the life of ${kp.poss} lover ${victim.name}`,
      `The blood of ${kp.poss} own romantic partner ${victim.name} on ${kp.poss} hands drives ${killer.name} over the edge`,
      `Unable to bear the reality of killing the person ${kp.subj} loved, ${killer.name} fractures under the weight of ${victim.name}'s death`,
    ]);
  }

  if (isAccidental) {
    return pickRandom([
      `Horrified by having accidentally killed ${kp.poss} own ally ${victim.name}, ${killer.name} is overwhelmed with crushing guilt`,
      `The shock of accidentally slaying teammate ${victim.name} in the heat of battle rattles ${killer.name}'s mind`,
      `${killer.name} is consumed by remorse after ${kp.poss} own blow accidentally killed ally ${victim.name}`,
    ]);
  }
  if (isMercyRequest) {
    return pickRandom([
      `The grim weight of mercy-killing ${kp.poss} own ally ${victim.name} at ${vp.poss} request weighs heavily on ${killer.name}`,
      `Even though ${victim.name} asked for it, ending ${kp.poss} ally's life haunts ${killer.name}`,
      `${killer.name} struggles to cope after granting fallen ally ${victim.name}'s final wish for death`,
    ]);
  }
  if (isBetrayal) {
    return pickRandom([
      `The guilt of betraying and killing ${kp.poss} own ally ${victim.name} begins to unravel ${killer.name}'s sanity`,
      `Having stabbed teammate ${victim.name} in the back leaves ${killer.name} haunted by paranoia and remorse`,
      `The blood of betrayed ally ${victim.name} weighs darkly on ${killer.name}'s conscience`,
    ]);
  }
  return pickRandom([
    `Having killed ${kp.poss} own ally ${victim.name} weighs heavily on ${killer.name}'s conscience`,
    `The guilt of taking teammate ${victim.name}'s life begins to fracture ${killer.name}'s mind`,
    `${killer.name} is deeply haunted by the blood of ${kp.poss} own ally ${victim.name} on ${kp.poss} hands`,
    `Being forced to kill ${kp.poss} own teammate ${victim.name} pushes ${killer.name}'s psyche toward the edge`,
  ]);
}

export function getTrapIntRequirement(trap: TrapType): number {
  if (trap === 'rope') return 4;
  if (trap === 'net') return 3;
  return 2; // mines
}

export function getSkipMinesChance(intVal: number): number {
  if (intVal <= -2) return 0.6;
  if (intVal === -1) return 0.7;
  if (intVal === 0) return 0.8;
  if (intVal === 1) return 0.9;
  return 0;
}

export function assignTrapToOwner(
  state: EngineState,
  owner: TributeState,
  trap: TrapType
): void {
  if (owner.teamId && state.teams[owner.teamId]) {
    const team = state.teams[owner.teamId];
    team.trap = trap;
    team.trapOwnerId = owner.id;
    team.trapDormant = false;
  } else {
    owner.trap = trap;
    owner.trapDormant = false;
  }
}

export function syncTrapOnStatChange(
  state: EngineState,
  t: TributeState,
  logs?: LogEntry[],
  phaseLabel?: string
): void {
  if (!t.alive) return;
  const team = t.teamId ? state.teams[t.teamId] : undefined;
  const isTeamOwner = Boolean(
    team &&
      team.trap &&
      (team.trapOwnerId === t.id || (!team.trapOwnerId && team.leaderId === t.id))
  );
  const trap: TrapType | null = isTeamOwner
    ? team!.trap
    : t.trap;
  if (!trap) return;

  const req = getTrapIntRequirement(trap);
  const isDormant = isTeamOwner ? Boolean(team!.trapDormant) : Boolean(t.trapDormant);
  const tp = getPronouns(t);

  // If trap was dormant and owner's INT recovered to >= req, resume using it!
  if (isDormant) {
    if (t.int >= req) {
      if (isTeamOwner && team) {
        team.trapDormant = false;
      } else {
        t.trapDormant = false;
      }
      logs?.push({
        id: nextId('log'),
        category: 'supply',
        text: `With ${tp.poss} clarity restored, ${t.name} resumes operating ${tp.poss} ${trap === 'mines' ? 'proximity mines' : `${trap} trap`}.`,
        involvedIds: [t.id],
      });
    }
    return;
  }

  // Trap is currently active — check if INT dropped below requirement
  if (t.int >= req) return;

  // Check if a teammate meets the INT requirement and can take over the trap
  if (team) {
    const eligibleAllies = getTeamMembers(state, team.id).filter(
      (m) => m.id !== t.id && m.alive && !isCriticallyIncapacitated(state, m) && m.int >= req
    );
    if (eligibleAllies.length > 0) {
      eligibleAllies.sort((a, b) => b.int - a.int);
      const heir = eligibleAllies[0];
      team.trapOwnerId = heir.id;
      team.trapDormant = false;
      logs?.push({
        id: nextId('log'),
        category: 'supply',
        text: `No longer sharp enough to safely handle the ${trap === 'mines' ? 'proximity mines' : `${trap} trap`}, ${t.name} hands ${trap === 'mines' ? 'them' : 'it'} over to ${heir.name} to operate instead.`,
        involvedIds: [t.id, heir.id],
      });
      return;
    }
  }

  // No teammate can take over
  if (trap === 'mines') {
    const stopChance = getSkipMinesChance(t.int);
    if (rollChance(stopChance)) {
      if (isTeamOwner && team) {
        team.trapDormant = true;
      } else {
        t.trapDormant = true;
      }
      logs?.push({
        id: nextId('log'),
        category: 'hazard',
        text: `Clouded by ${tp.poss} injuries, ${t.name} realizes ${tp.subj} ${v(t, 'cannot', 'cannot')} safely handle the proximity mines and stops using them for now.`,
        involvedIds: [t.id],
      });
    } else {
      // Keeps using mines despite INT < 2 -> blows self up!
      if (isTeamOwner && team) {
        team.trap = null;
        team.trapOwnerId = null;
        team.trapDormant = false;
      }
      t.trap = null;
      t.trapDormant = false;
      recordHazardEncounter(t);
      const effLogs = logs ?? [];
      effLogs.push({
        id: nextId('log'),
        category: 'hazard',
        text: `Despite losing ${tp.poss} sharpness, ${t.name} keeps trying to handle ${tp.poss} proximity mines—and accidentally detonates one, blowing ${tp.refl} up!`,
        involvedIds: [t.id],
      });
      killTribute(
        state,
        t,
        'blew up mishandling proximity mines after losing clarity',
        phaseLabel ?? `Day ${state.dayNumber}`,
        effLogs
      );
    }
  } else {
    // Net (req 3) or rope snare (req 4): stop using until INT returns to required level
    if (isTeamOwner && team) {
      team.trapDormant = true;
    } else {
      t.trapDormant = true;
    }
    logs?.push({
      id: nextId('log'),
      category: 'supply',
      text: `Unable to focus well enough to rig ${tp.poss} ${trap} trap anymore, ${t.name} sets it aside until ${tp.poss} mind clears.`,
      involvedIds: [t.id],
    });
  }
}

export function resolvePendingMineExplosionsForLoc(
  state: EngineState,
  loc: LocationId,
  logs: LogEntry[],
  phaseLabel: string
): void {
  const victims = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive && t.location === loc && t.pendingMineExplosion);
  for (const holder of victims) {
    holder.pendingMineExplosion = false;
    if (holder.teamId && state.teams[holder.teamId]?.trap === 'mines') {
      state.teams[holder.teamId].trap = null;
      state.teams[holder.teamId].trapOwnerId = null;
      state.teams[holder.teamId].trapDormant = false;
    }
    if (holder.trap === 'mines') {
      holder.trap = null;
      holder.trapDormant = false;
    }
    if (holder.int >= 2) {
      // Recovered INT in time!
      assignTrapToOwner(state, holder, 'mines');
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text: `Having regained ${getPronouns(holder).poss} composure, ${holder.name} safely arms the team's inherited proximity mines.`,
        involvedIds: [holder.id],
      });
      continue;
    }
    recordHazardEncounter(holder);
    logs.push({
      id: nextId('log'),
      category: 'hazard',
      text: `Trying to operate the proximity mines ${getPronouns(holder).subj} took over without the skill to handle them, ${holder.name} triggers a mine and blows ${getPronouns(holder).refl} up!`,
      involvedIds: [holder.id],
    });
    destroyHalfItemsFromMineBlast(holder);
    killTribute(
      state,
      holder,
      'blew up trying to use inherited proximity mines',
      phaseLabel,
      logs
    );
  }
}

export function destroyHalfItemsFromMineBlast(t: TributeState): void {
  const surviveHalf = (count: number): number => {
    let remaining = 0;
    for (let i = 0; i < count; i++) {
      if (!rollChance(0.5)) remaining += 1;
    }
    return remaining;
  };

  if (t.weaponId !== 'fists' && t.weaponId !== 'sw_darksaber' && rollChance(0.5)) {
    t.weaponId = 'fists';
    t.weaponPoisoned = false;
  }
  if (t.armorId !== 'none' && rollChance(0.5)) {
    t.armorId = 'none';
  }
  if (t.hasWaterFilter && rollChance(0.5)) {
    t.hasWaterFilter = false;
  }
  if (t.hasSleepingSyrup && rollChance(0.5)) {
    t.hasSleepingSyrup = false;
  }
  if (t.trap && rollChance(0.5)) {
    t.trap = null;
    t.trapDormant = false;
  }
  if (t.bandages > 0) t.bandages = surviveHalf(t.bandages);
  if (t.medicinalHerbs > 0) t.medicinalHerbs = surviveHalf(t.medicinalHerbs);
  if (t.ointment > 0) t.ointment = surviveHalf(t.ointment);
  if (t.antibiotics > 0) t.antibiotics = surviveHalf(t.antibiotics);
  if (t.antipsychotics > 0) t.antipsychotics = surviveHalf(t.antipsychotics);
  if (t.nightlockBerries > 0) t.nightlockBerries = surviveHalf(t.nightlockBerries);

  if (t.treatedFood > 0) {
    const whole = Math.floor(t.treatedFood);
    const frac = t.treatedFood - whole;
    t.treatedFood = surviveHalf(whole) + (frac > 0 && !rollChance(0.5) ? frac : 0);
  }
  if (t.untreatedFood > 0) {
    const grooslingWhole = Math.min(Math.floor(t.untreatedFood), Math.floor(t.untreatedGrooslingFood));
    const otherWhole = Math.max(0, Math.floor(t.untreatedFood) - grooslingWhole);
    const frac = t.untreatedFood - Math.floor(t.untreatedFood);
    const keptGroosling = surviveHalf(grooslingWhole);
    const keptOther = surviveHalf(otherWhole);
    t.untreatedGrooslingFood = keptGroosling;
    t.untreatedFood = keptGroosling + keptOther + (frac > 0 && !rollChance(0.5) ? frac : 0);
  }
  if (t.treatedWater > 0) {
    const halfGals = Math.round(t.treatedWater / 0.5);
    t.treatedWater = surviveHalf(halfGals) * 0.5;
  }
  if (t.untreatedWater > 0) {
    const halfGals = Math.round(t.untreatedWater / 0.5);
    t.untreatedWater = surviveHalf(halfGals) * 0.5;
  }
}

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

export function areTeammatesTogether(a: TributeState, b: TributeState): boolean {
  if (!a.alive || !b.alive) return false;
  if (a.id === b.id) return true;
  if (!a.teamId || a.teamId !== b.teamId) return false;
  if (!a.separatedFromTeam && !b.separatedFromTeam) return true;
  if (a.currentSubgroupId && b.currentSubgroupId) {
    return a.currentSubgroupId === b.currentSubgroupId;
  }
  return false;
}

export function isAntibioticTreatableInjury(c: CriticalInjury): boolean {
  if (c.kind === 'infection') return true;
  if (c.kind === 'illness') {
    return c.illnessSubtype !== 'hypothermia';
  }
  return false;
}

export function getAllyDeathInsanityChance(state: EngineState, ally: TributeState): number {
  const eff = getEffectiveMorality(ally);
  const baseChance = eff === 'good' ? 0.75 : eff === 'neutral' ? 0.5 : 0.25;
  const squadSize =
    ally.teamId && state.teams[ally.teamId]
      ? Math.max(1, state.teams[ally.teamId].memberIds.length)
      : 1;

  if (isCapitolSiegeMode(state)) {
    return baseChance * 0.14 * Math.min(1, 5 / Math.max(5, squadSize));
  }

  // The bigger the team a tribute is on, the less likely they are to gain insanity from an ally dying.
  // Size 1–2: 1.0x | Size 3: ~0.73x | Size 4: ~0.58x | Size 6: ~0.42x | Size 10: ~0.29x | Size 20: ~0.17x
  const teamSizeScale =
    squadSize <= 2 ? 1 : Math.max(0.12, Math.min(1, Math.pow(2 / squadSize, 0.78)));
  let chance = baseChance * teamSizeScale;

  // Green Lantern Blackest Night: significantly reduce insanity odds from Coalition ally deaths
  if (
    state.config.arenaThemeId === 'green_lantern_oa' &&
    state.comicWorldState?.blackestNightActive
  ) {
    chance *= 0.16;
  }

  return chance;
}

export function flushDeferredRegroupPsych(
  state: EngineState,
  tributes: TributeState[],
  logs: LogEntry[],
  phaseLabel: string
): void {
  for (const t of tributes) {
    if (!t.alive) continue;
    t.separatedFromTeam = false;
    t.currentSubgroupId = null;
  }
  const regroupRespectsByVictim = new Map<
    string,
    {
      victimName: string;
      killerId: string | null;
      location: LocationId;
      loverId: string | null;
      allyIds: string[];
    }
  >();
  for (const t of tributes) {
    if (!t.alive) continue;
    const pending = t.pendingPsychDeaths;
    if (!pending || pending.length === 0) continue;
    t.pendingPsychDeaths = [];
    const hasLivingAlliesRegrouping =
      Boolean(t.teamId && state.teams[t.teamId]) &&
      getTeamMembers(state, t.teamId).some(
        (m) => m.alive && m.id !== t.id && m.location === t.location
      );
    for (const ev of pending) {
      if (!t.alive) break;
      if (ev.wasLover) {
        addInsanityPoints(
          state,
          t,
          2,
          hasLivingAlliesRegrouping
            ? `When the team regroups and ${ev.allyName} never returns, ${t.name} realizes ${getPronouns(t).poss} partner is dead and is devastated`
            : `After waiting in vain for ${ev.allyName} to return, ${t.name} realizes ${getPronouns(t).poss} partner is dead and is devastated`,
          logs,
          phaseLabel
        );
      } else {
        const chance = getAllyDeathInsanityChance(state, t);
        if (rollChance(chance)) {
          addInsanityPoints(
            state,
            t,
            1,
            hasLivingAlliesRegrouping
              ? `When the team regroups and realizes ally ${ev.allyName} never made it back, ${t.name} is deeply shaken`
              : `After waiting in vain and realizing ally ${ev.allyName} never made it back, ${t.name} is deeply shaken`,
            logs,
            phaseLabel
          );
        }
      }
      if (
        t.alive &&
        ev.killerId !== t.id &&
        !t.hatedTributes.some((h) => h.targetId === ev.allyId)
      ) {
        let bucket = regroupRespectsByVictim.get(ev.allyId);
        if (!bucket) {
          bucket = {
            victimName: ev.allyName,
            killerId: ev.killerId,
            location: t.location,
            loverId: null,
            allyIds: [],
          };
          regroupRespectsByVictim.set(ev.allyId, bucket);
        }
        if (ev.wasLover) {
          bucket.loverId = t.id;
        } else if (!bucket.allyIds.includes(t.id)) {
          bucket.allyIds.push(t.id);
        }
      }
    }
  }

  for (const [victimId, bucket] of regroupRespectsByVictim.entries()) {
    const respectsEntry: PendingRespectsEntry = {
      victimId,
      victimName: bucket.victimName,
      victimLocation: bucket.location,
      killerId: bucket.killerId,
      loverId: bucket.loverId,
      allyIds: bucket.allyIds,
      bodyInaccessible: true,
    };
    if ((state.respectsDeferralDepth ?? 0) > 0) {
      if (!state.pendingRespects) state.pendingRespects = [];
      state.pendingRespects.push(respectsEntry);
    } else {
      resolvePayingRespectsForEntry(state, respectsEntry, logs);
    }
  }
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
        sole.trapDormant = Boolean(team.trapDormant);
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
  const heartbrokenChaPenalty = hasEvolvingTrait(t, 'heartbroken') ? 1 : 0;
  if (!state.config.criticalInjuryStatDecreases) {
    t.str = t.initialStr;
    t.dex = t.initialDex;
    t.int = t.initialInt;
    t.cha = Math.max(-2, t.initialCha - heartbrokenChaPenalty);
    return;
  }

  let strPenalty = 0;
  let dexPenalty = 0;
  let intPenalty = 0;
  let chaPenalty = heartbrokenChaPenalty;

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
    } else if (inj.kind === 'poison') {
      for (const stat of inj.poisonStatPenalties ?? []) {
        if (stat === 'str') strPenalty += 1;
        else if (stat === 'dex') dexPenalty += 1;
        else if (stat === 'int') intPenalty += 1;
        else if (stat === 'cha') chaPenalty += 1;
      }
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
  } else if (inj.kind === 'poison') {
    if (attackerName) {
      details.push(`from ${attackerName}'s poisoned weapon`);
    }
    if (inj.poisonStatPenalties && inj.poisonStatPenalties.length === 2) {
      details.push(
        `-1 ${inj.poisonStatPenalties[0].toUpperCase()}, -1 ${inj.poisonStatPenalties[1].toUpperCase()}`
      );
    }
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

export function getPoisonDuration(initialStr: number): number {
  if (initialStr >= 4) return 1;
  if (initialStr === 3) return 2;
  if (initialStr === 2) return 3;
  if (initialStr === 1) return 4;
  return 5;
}

export function rollPoisonStatPenalties(): [StatKey, StatKey] {
  const stats: StatKey[] = ['str', 'dex', 'int', 'cha'];
  const firstIdx = Math.floor(Math.random() * stats.length);
  const first = stats[firstIdx];
  stats.splice(firstIdx, 1);
  const second = pickRandom(stats);
  return [first, second];
}

export function canCoatWeaponWithPoison(weaponId: string): boolean {
  if (!weaponId || weaponId === 'fists') return false;
  const def = WEAPONS[weaponId];
  if (!def) return false;
  // Blunt weapons (hammers, maces, clubs, staves, etc.) cannot hold a poisoned edge
  if (def.damageType === 'blunt') return false;

  const idAndName = `${weaponId} ${def.name}`.toLowerCase();

  // Energy blades / lightsabers / plasma blades / beams cannot be coated with poison
  if (
    /\b(energy\s*sword|lightsaber|light\s*saber|darksaber|plasma\s*(sword|blade|cutter)|beam\s*saber|laser\s*(sword|blade)|photon|proton|phaser|pulse|plasma|laser|beam|ion|tesla|sonic|cryo|flame|flamethrower|incinerator|emp|taser|stun|wand|staff|orb|grimoire|spell|magic|relic|ring|gauntlet)\b/i.test(
      idAndName
    )
  ) {
    return false;
  }

  // Guns, firearms, launchers, turrets, and mechanical ballistic weapons cannot be poisoned
  if (
    /\b(gun|rifle|pistol|revolver|magnum|shotgun|smg|submachine|carbine|dmr|sniper|cannon|launcher|mortar|turret|minigun|gatling|machine\s*gun|assault|blaster|needler|spiker|mauler|brute\s*shot|fuel\s*rod|missile|rocket|grenade|bomb|musket|flintlock|blunderbuss|derringer|glock|ak|m4|m16|m6[cdg]|m7|ma5b|mp5|uzi|bazooka|rpg|railgun|gauss|scattergun|sidearm|firearm|socom|hand\s*cannon|repeater|concussion)\b/i.test(
      idAndName
    )
  ) {
    return false;
  }

  // Additional blunt keywords in case a blunt weapon was tagged differently
  if (/\b(hammer|mace|club|bat|baton|flail|maul|cudgel|knuckles|crowbar|wrench|shovel|frying\s*pan|guitar|mallet|kanabo|tetsubo|fist)\b/i.test(idAndName)) {
    return false;
  }

  // Ranged weapons are only poisonable if they fire physical arrows/bolts/darts/harpoons (not firearms/energy)
  if (def.style === 'ranged') {
    const isPoisonableRanged =
      /\b(bow|longbow|shortbow|recurve|compound|crossbow|blowgun|dart|harpoon|spear\s*gun|sling\s*dart|needle\s*gun)\b/i.test(
        idAndName
      ) && !/\b(needler|needle\s*rifle)\b/i.test(idAndName);
    return isPoisonableRanged;
  }

  return true;
}

export function recordRandomEnemyKill(
  t: TributeState | null | undefined,
  enemyName: string,
  count = 1
): void {
  if (!t || !enemyName || count <= 0) return;
  const cleanName = enemyName.trim();
  if (!cleanName) return;
  t.randomEnemyKills = (t.randomEnemyKills ?? 0) + count;
  if (!t.randomEnemyKillsByType) t.randomEnemyKillsByType = {};
  t.randomEnemyKillsByType[cleanName] = (t.randomEnemyKillsByType[cleanName] ?? 0) + count;
}

export function partyHasWaterFilter(party: TributeState[]): boolean {
  return party.some((m) => m.alive && m.hasWaterFilter);
}

export function purifyPartyWaterIfFiltered(party: TributeState[]): boolean {
  if (!partyHasWaterFilter(party)) return false;
  let purifiedAny = false;
  for (const m of party) {
    if (m.alive && m.untreatedWater > 0) {
      m.treatedWater += m.untreatedWater;
      m.untreatedWater = 0;
      purifiedAny = true;
    }
  }
  return purifiedAny;
}

export function getTotalFood(t: TributeState): number {
  return t.treatedFood + t.untreatedFood;
}

export function getTotalWater(t: TributeState): number {
  return t.treatedWater + t.untreatedWater;
}

export const MAX_FOOD_CAPACITY = 15;

export function getRemainingFoodCapacity(t: TributeState): number {
  return Math.max(0, MAX_FOOD_CAPACITY - getTotalFood(t));
}

export function isPartyAtFoodCapacity(members: TributeState[]): boolean {
  const living = members.filter((m) => m.alive);
  return living.length > 0 && living.every((m) => getRemainingFoodCapacity(m) <= 0);
}

export function addFoodToTribute(
  t: TributeState,
  amount: number,
  treated: boolean,
  isGroosling = false
): number {
  const room = Math.max(0, MAX_FOOD_CAPACITY - getTotalFood(t));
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

export function distributeMeatLbsToParty(
  members: TributeState[],
  totalLbs: number,
  isGroosling = false
): { distributed: number; discarded: number; allFull: boolean } {
  const living = members.filter((m) => m.alive);
  let remaining = Math.max(0, Math.round(totalLbs));
  if (living.length === 0 || remaining <= 0) {
    return {
      distributed: 0,
      discarded: remaining,
      allFull: isPartyAtFoodCapacity(living),
    };
  }

  let distributed = 0;
  while (remaining > 0) {
    const needers = living.filter((m) => getRemainingFoodCapacity(m) > 0);
    if (needers.length === 0) break;

    if (remaining >= needers.length) {
      const share = Math.floor(remaining / needers.length);
      let addedThisPass = 0;
      for (const m of needers) {
        const added = addFoodToTribute(m, share, false, isGroosling);
        addedThisPass += added;
        remaining -= added;
        distributed += added;
      }
      if (addedThisPass === 0) break;
    } else {
      // Distribute remaining < needers.length 1 lb at a time to those with the most room
      const ordered = [...needers].sort(
        (a, b) => getRemainingFoodCapacity(b) - getRemainingFoodCapacity(a)
      );
      let addedThisPass = 0;
      for (const m of ordered) {
        if (remaining <= 0) break;
        const added = addFoodToTribute(m, 1, false, isGroosling);
        addedThisPass += added;
        remaining -= added;
        distributed += added;
      }
      if (addedThisPass === 0) break;
    }
  }

  return {
    distributed,
    discarded: remaining,
    allFull: isPartyAtFoodCapacity(living),
  };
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

export interface CampFoodWaterTheftResult {
  stolenFood: number;
  stolenWater: number;
  replacedUntreatedFood: number;
  replacedUntreatedWater: number;
  hadCampFoodOrWater: boolean;
  tookAllFoodAndWater: boolean;
}

/**
 * Steals food and water from camp owners into thieves, strictly respecting each
 * thief's carry capacity (15 lbs food, 2 gal water). Treated food/water is taken
 * first and will replace any untreated food/water the thief is currently carrying;
 * discarded untreated supplies are dropped and NEVER added to the victim camp.
 */
export function stealFoodAndWaterFromCamp(
  thieves: TributeState[],
  victims: TributeState[],
  options?: {
    maxFoodPerThief?: number;
    maxWaterPerThief?: number;
  }
): CampFoodWaterTheftResult {
  const livingThieves = thieves.filter((t) => t.alive);
  const thiefIds = new Set(livingThieves.map((t) => t.id));
  const campHolders = victims.filter(
    (v): v is TributeState => Boolean(v) && !thiefIds.has(v.id)
  );

  const hadCampFoodOrWater = campHolders.some(
    (v) => getTotalFood(v) > 0 || getTotalWater(v) > 0
  );
  if (livingThieves.length === 0 || campHolders.length === 0 || !hadCampFoodOrWater) {
    return {
      stolenFood: 0,
      stolenWater: 0,
      replacedUntreatedFood: 0,
      replacedUntreatedWater: 0,
      hadCampFoodOrWater,
      tookAllFoodAndWater: !hadCampFoodOrWater,
    };
  }

  const MAX_WATER_HALF_UNITS = 4; // 2.0 gallons in 0.5-gal increments
  const toHalfUnits = (gal: number) => Math.max(0, Math.round(gal * 2));

  const maxFoodCap = options?.maxFoodPerThief;
  const maxWaterHalfCap =
    options?.maxWaterPerThief !== undefined
      ? toHalfUnits(options.maxWaterPerThief)
      : undefined;

  const takenFoodByThief = new Map<string, number>();
  const takenWaterHalfByThief = new Map<string, number>();
  for (const t of livingThieves) {
    takenFoodByThief.set(t.id, 0);
    takenWaterHalfByThief.set(t.id, 0);
  }

  let stolenFood = 0;
  let replacedUntreatedFood = 0;
  let stolenWaterHalfUnits = 0;
  let replacedUntreatedWaterHalfUnits = 0;

  const canTakeMoreFood = (t: TributeState): boolean =>
    maxFoodCap === undefined || (takenFoodByThief.get(t.id) ?? 0) < maxFoodCap;
  const canTakeMoreWater = (t: TributeState): boolean =>
    maxWaterHalfCap === undefined ||
    (takenWaterHalfByThief.get(t.id) ?? 0) < maxWaterHalfCap;

  const MAX_STEAL_STEPS = 5000;

  // 1. Steal TREATED FOOD (fills empty capacity first, then replaces thief's untreated food)
  for (let iter = 0; iter < MAX_STEAL_STEPS; iter++) {
    const donor = campHolders
      .filter((v) => Math.floor(v.treatedFood) > 0)
      .sort((a, b) => b.treatedFood - a.treatedFood)[0];
    if (!donor) break;

    const candidates = livingThieves.filter(
      (t) => canTakeMoreFood(t) && Math.floor(t.treatedFood) < MAX_FOOD_CAPACITY
    );
    if (candidates.length === 0) break;

    // Prioritize empty carry capacity first, then replacing untreated food
    candidates.sort((a, b) => {
      const roomDiff = getRemainingFoodCapacity(b) - getRemainingFoodCapacity(a);
      if (roomDiff !== 0) return roomDiff;
      return b.untreatedFood - a.untreatedFood;
    });
    const thief = candidates[0];

    donor.treatedFood = Math.max(0, donor.treatedFood - 1);
    if (getRemainingFoodCapacity(thief) > 0) {
      thief.treatedFood += 1;
    } else if (thief.untreatedFood > 0) {
      // Replace 1 lb of thief's untreated food (discarded; NOT added to victim camp)
      if (thief.untreatedGrooslingFood > 0) {
        thief.untreatedGrooslingFood = Math.max(0, thief.untreatedGrooslingFood - 1);
      }
      thief.untreatedFood = Math.max(0, thief.untreatedFood - 1);
      thief.treatedFood += 1;
      replacedUntreatedFood += 1;
    } else {
      // Defensive restore if capacity was somehow already full of treated food
      donor.treatedFood += 1;
      break;
    }

    stolenFood += 1;
    takenFoodByThief.set(thief.id, (takenFoodByThief.get(thief.id) ?? 0) + 1);
  }

  // 2. Steal UNTREATED REGULAR FOOD (strictly up to remaining empty food capacity)
  for (let iter = 0; iter < MAX_STEAL_STEPS; iter++) {
    const donor = campHolders
      .filter((v) => Math.floor(Math.max(0, v.untreatedFood - v.untreatedGrooslingFood)) > 0)
      .sort(
        (a, b) =>
          Math.max(0, b.untreatedFood - b.untreatedGrooslingFood) -
          Math.max(0, a.untreatedFood - a.untreatedGrooslingFood)
      )[0];
    if (!donor) break;

    const candidates = livingThieves.filter(
      (t) => canTakeMoreFood(t) && getRemainingFoodCapacity(t) > 0
    );
    if (candidates.length === 0) break;

    candidates.sort((a, b) => getRemainingFoodCapacity(b) - getRemainingFoodCapacity(a));
    const thief = candidates[0];

    donor.untreatedFood = Math.max(0, donor.untreatedFood - 1);
    donor.untreatedGrooslingFood = Math.min(donor.untreatedGrooslingFood, donor.untreatedFood);
    addFoodToTribute(thief, 1, false, false);
    stolenFood += 1;
    takenFoodByThief.set(thief.id, (takenFoodByThief.get(thief.id) ?? 0) + 1);
  }

  // 3. Steal UNTREATED GROOSLING FOOD (strictly up to remaining empty food capacity)
  for (let iter = 0; iter < MAX_STEAL_STEPS; iter++) {
    const donor = campHolders
      .filter((v) => Math.floor(Math.min(v.untreatedGrooslingFood, v.untreatedFood)) > 0)
      .sort(
        (a, b) =>
          Math.min(b.untreatedGrooslingFood, b.untreatedFood) -
          Math.min(a.untreatedGrooslingFood, a.untreatedFood)
      )[0];
    if (!donor) break;

    const candidates = livingThieves.filter(
      (t) => canTakeMoreFood(t) && getRemainingFoodCapacity(t) > 0
    );
    if (candidates.length === 0) break;

    candidates.sort((a, b) => getRemainingFoodCapacity(b) - getRemainingFoodCapacity(a));
    const thief = candidates[0];

    donor.untreatedGrooslingFood = Math.max(0, donor.untreatedGrooslingFood - 1);
    donor.untreatedFood = Math.max(0, donor.untreatedFood - 1);
    addFoodToTribute(thief, 1, false, true);
    stolenFood += 1;
    takenFoodByThief.set(thief.id, (takenFoodByThief.get(thief.id) ?? 0) + 1);
  }

  // 4. Steal TREATED WATER (fills empty capacity first, then replaces thief's untreated water)
  for (let iter = 0; iter < MAX_STEAL_STEPS; iter++) {
    const donor = campHolders
      .filter((v) => toHalfUnits(v.treatedWater) > 0)
      .sort((a, b) => b.treatedWater - a.treatedWater)[0];
    if (!donor) break;

    const candidates = livingThieves.filter(
      (t) => canTakeMoreWater(t) && toHalfUnits(t.treatedWater) < MAX_WATER_HALF_UNITS
    );
    if (candidates.length === 0) break;

    candidates.sort((a, b) => {
      const roomA = Math.max(0, MAX_WATER_HALF_UNITS - toHalfUnits(getTotalWater(a)));
      const roomB = Math.max(0, MAX_WATER_HALF_UNITS - toHalfUnits(getTotalWater(b)));
      if (roomB !== roomA) return roomB - roomA;
      return toHalfUnits(b.untreatedWater) - toHalfUnits(a.untreatedWater);
    });
    const thief = candidates[0];

    donor.treatedWater = Math.max(0, (toHalfUnits(donor.treatedWater) - 1) * 0.5);
    if (toHalfUnits(getTotalWater(thief)) < MAX_WATER_HALF_UNITS) {
      thief.treatedWater = Math.min(2, (toHalfUnits(thief.treatedWater) + 1) * 0.5);
    } else if (toHalfUnits(thief.untreatedWater) > 0) {
      // Replace 0.5 gal of thief's untreated water (discarded; NOT added to victim camp)
      thief.untreatedWater = Math.max(0, (toHalfUnits(thief.untreatedWater) - 1) * 0.5);
      thief.treatedWater = Math.min(2, (toHalfUnits(thief.treatedWater) + 1) * 0.5);
      replacedUntreatedWaterHalfUnits += 1;
    } else {
      donor.treatedWater = Math.min(2, (toHalfUnits(donor.treatedWater) + 1) * 0.5);
      break;
    }

    stolenWaterHalfUnits += 1;
    takenWaterHalfByThief.set(thief.id, (takenWaterHalfByThief.get(thief.id) ?? 0) + 1);
  }

  // 5. Steal UNTREATED WATER (strictly up to remaining empty water capacity)
  for (let iter = 0; iter < MAX_STEAL_STEPS; iter++) {
    const donor = campHolders
      .filter((v) => toHalfUnits(v.untreatedWater) > 0)
      .sort((a, b) => b.untreatedWater - a.untreatedWater)[0];
    if (!donor) break;

    const candidates = livingThieves.filter(
      (t) => canTakeMoreWater(t) && toHalfUnits(getTotalWater(t)) < MAX_WATER_HALF_UNITS
    );
    if (candidates.length === 0) break;

    candidates.sort((a, b) => {
      const roomA = Math.max(0, MAX_WATER_HALF_UNITS - toHalfUnits(getTotalWater(a)));
      const roomB = Math.max(0, MAX_WATER_HALF_UNITS - toHalfUnits(getTotalWater(b)));
      return roomB - roomA;
    });
    const thief = candidates[0];

    donor.untreatedWater = Math.max(0, (toHalfUnits(donor.untreatedWater) - 1) * 0.5);
    thief.untreatedWater = Math.min(2, (toHalfUnits(thief.untreatedWater) + 1) * 0.5);
    stolenWaterHalfUnits += 1;
    takenWaterHalfByThief.set(thief.id, (takenWaterHalfByThief.get(thief.id) ?? 0) + 1);
  }

  purifyPartyWaterIfFiltered(livingThieves);

  const remainingCampFood = campHolders.reduce((sum, v) => sum + getTotalFood(v), 0);
  const remainingCampWater = campHolders.reduce((sum, v) => sum + getTotalWater(v), 0);

  return {
    stolenFood,
    stolenWater: stolenWaterHalfUnits * 0.5,
    replacedUntreatedFood,
    replacedUntreatedWater: replacedUntreatedWaterHalfUnits * 0.5,
    hadCampFoodOrWater,
    tookAllFoodAndWater: remainingCampFood <= 0 && remainingCampWater <= 0,
  };
}

function isSameDayOrNightPhase(phaseA?: string | null, phaseB?: string | null): boolean {
  if (!phaseA || !phaseB) return false;
  const a = phaseA.trim().toLowerCase();
  const b = phaseB.trim().toLowerCase();
  if (a === b) return true;
  const normalize = (label: string): string | null => {
    if (label.includes('bloodbath')) return 'day:1';
    const m = label.match(/\b(day|night)\s+(\d+)\b/);
    if (m) return `${m[1]}:${m[2]}`;
    return null;
  };
  const na = normalize(a);
  const nb = normalize(b);
  return Boolean(na && nb && na === nb);
}

export function killTribute(
  state: EngineState,
  victim: TributeState,
  causeOfDeath: string,
  phaseLabel: string,
  logs: LogEntry[],
  killerId?: string,
  skipKillerInsanity = false,
  teamDeathReason = 'died',
  excludeLeaderIds?: string[],
  blockedMournerIds?: string[]
): void {
  if (!victim.alive) return;

  const makeBioLogId = () => `blog_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const logsLenBeforePrevent = logs.length;

  const suppressPrematureDeathLog = () => {
    if (logsLenBeforePrevent <= 0) return;
    const prevIdx = logsLenBeforePrevent - 1;
    const prev = logs[prevIdx];
    if (!prev || prev.diedIds?.length) return;
    const involved = prev.involvedIds ?? [];
    if (!involved.includes(victim.id)) return;
    const looksLikeDeathBlow =
      /\b(killing|kills|slays|slaying|ending the fight|dropping .+ dead|drops .+ dead|fatal|lethal|caving in|breaks? .+? neck|snaps? .+? neck|severs? .+? throat|carv(?:es|ing) across .+? throat|pierces? .+? heart|dies?|dead|slain|crushed|vaporiz|incinerat|bleeds? out|succumbs?|drowns?|falls? dead|takes? .+? life|cuts? down|puts? a fatal|delivers? a fatal|sends? .+? crashing|splits? .+? skull)\b/i.test(
        prev.text
      );
    if (looksLikeDeathBlow && (prev.category === 'combat' || prev.category === 'hazard' || prev.category === 'wildlife' || prev.category === 'arena')) {
      logs.splice(prevIdx, 1);
    }
  };

  if (
    tryBiomePreventDeath(
      victim,
      causeOfDeath,
      state,
      logs,
      Math.random,
      makeBioLogId,
      Boolean(state.isNightPhase)
    )
  ) {
    suppressPrematureDeathLog();
    return;
  }

  if (
    trySuperpowerPreventDeath(
      victim,
      causeOfDeath,
      state,
      logs,
      Math.random,
      makeBioLogId
    )
  ) {
    suppressPrematureDeathLog();
    return;
  }

  if (
    tryComicArtifactPreventDeath(
      victim,
      causeOfDeath,
      state,
      logs,
      makeBioLogId
    )
  ) {
    suppressPrematureDeathLog();
    return;
  }

  const eruptionKiller = killerId ? state.tributes[killerId] ?? null : null;

  // Arctic Horror: Things NEVER kill each other (even on separate teams)
  if (
    state.config.arenaThemeId === 'arctic_station' &&
    victim.isAssimilatedThing &&
    eruptionKiller?.isAssimilatedThing
  ) {
    return;
  }

  // Arctic Horror: Dying to a pre-final-event Thing random encounter or Kennel Breakout assimilates the tribute
  // (NEVER convert tributes who die during a Final Event!)
  if (
    state.config.arenaThemeId === 'arctic_station' &&
    !state.finalEventOccurred &&
    phaseLabel !== 'The Final Battle' &&
    !victim.isAssimilatedThing &&
    !eruptionKiller &&
    /spider-head|hound-thing|assimilated polar beast|apex shapeshifter|kennel breakout/i.test(
      causeOfDeath
    ) &&
    !/exposed as a thing|incinerated|restraints|heated-wire|polar things|assimilated things|final battle/i.test(
      causeOfDeath
    )
  ) {
    victim.isAssimilatedThing = true;
    victim.isInfiltratorThing = true;
    victim.thingRevealed = true;
    victim.thingExposed = false;
    victim.thingUntracked = false;
    victim.thingIsPatientZero = false;
    victim.thingAssimilatedWhen = phaseLabel;
    victim.thingAssimilatedHow = `Assimilated during ${causeOfDeath}`;
    victim.thingAssimilatedByName = null;
    victim.thingAssimilationCount = 0;
    victim.thingKillsCount = 0;
    victim.arcticSuspicion = 1;
    victim.pendingCriticalDeath = false;
    victim.pendingCriticalDeathIsSuicide = false;
    victim.criticalInjuries = [];
    if (state.arcticStats) {
      state.arcticStats.totalAssimilated = (state.arcticStats.totalAssimilated ?? 0) + 1;
    }
    const locWitnesses = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter(
        (o) =>
          o &&
          o.alive &&
          o.id !== victim.id &&
          !o.isAssimilatedThing &&
          o.location === victim.location &&
          (o.arcticQuarantinedPhases ?? 0) <= 0
      );
    const witnessed = locWitnesses.length > 0 && Math.random() < Math.min(0.28, 0.10 + locWitnesses.length * 0.05);
    if (witnessed) {
      victim.thingExposed = true;
      victim.isInfiltratorThing = false;
      victim.thingExposedWhen = phaseLabel;
      victim.thingExposedHow = `Witnessed being assimilated (${causeOfDeath})`;
      // Permanently strip an exposed Thing out of any human alliance
      if (victim.teamId && state.teams[victim.teamId]) {
        const tm = state.teams[victim.teamId];
        tm.memberIds = tm.memberIds.filter((id) => id !== victim.id);
        if (tm.memberIds.length === 0) {
          delete state.teams[victim.teamId];
        } else if (tm.leaderId === victim.id) {
          tm.leaderId = tm.memberIds[0];
        }
        victim.teamId = null;
      }
      for (const w of locWitnesses.slice(0, 2)) {
        clearArcticSuspicionOnExposer(state, w);
      }
      logs.push({
        id: makeBioLogId(),
        category: 'hazard',
        locationId: victim.location,
        text: `ASSIMILATION WITNESSED! ${victim.name} is overwhelmed (${causeOfDeath})—and right before ${locWitnesses.slice(0, 2).map((w) => w.name).join(' and ')}'s horrified eyes, ${victim.name}'s body twists permanently into an exposed Thing!`,
        involvedIds: [victim.id, ...locWitnesses.slice(0, 2).map((w) => w.id)],
        assimilatedIds: [victim.id],
      });
    } else {
      addStationSuspicion(state, victim, 2, { sameSectorOnly: true });
      logs.push({
        id: makeBioLogId(),
        category: 'hazard',
        locationId: victim.location,
        text: `SECRET ASSIMILATION! What looked like a fatal encounter (${causeOfDeath}) instead leaves ${victim.name} silently assimilated—a newly imitated ${victim.name}-Thing now walks back into the outpost, leaving survivors uneasy over ${getPronouns(victim).poss} sudden return!`,
        involvedIds: [victim.id],
        assimilatedIds: [victim.id],
      });
    }
    return;
  }

  if (
    tryArcticThingCombatEruption(
      state,
      victim,
      causeOfDeath,
      eruptionKiller,
      phaseLabel,
      logs,
      Math.random,
      makeBioLogId,
      {
        killAndRecord: (v, c, k, pl, targetLogs) => {
          killTribute(state, v, c, pl, targetLogs, k?.id);
        },
        untrackExposedThing: (thing) => {
          if (thing.teamId && state.teams[thing.teamId]) {
            const tm = state.teams[thing.teamId];
            tm.memberIds = tm.memberIds.filter((id) => id !== thing.id);
            if (tm.memberIds.length === 0) {
              delete state.teams[thing.teamId];
            } else if (tm.leaderId === thing.id) {
              tm.leaderId = tm.memberIds[0];
            }
          }
          thing.teamId = null;
          thing.inTreeStandoffId = null;
          thing.watchingTreeStandoffId = null;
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
        },
        joinTeam: () => false,
        removeFromTeam: (tribute) => {
          if (tribute.teamId && state.teams[tribute.teamId]) {
            const tm = state.teams[tribute.teamId];
            tm.memberIds = tm.memberIds.filter((id) => id !== tribute.id);
            if (tm.memberIds.length === 0) {
              delete state.teams[tribute.teamId];
            } else if (tm.leaderId === tribute.id) {
              tm.leaderId = tm.memberIds[0];
            }
          }
          tribute.teamId = null;
        },
      }
    )
  ) {
    return;
  }

  const arkhamCapture = tryGothamNoKillArkhamCapture(state, victim, killerId);
  if (arkhamCapture) {
    skipKillerInsanity = true;
  }

  const effectiveCauseOfDeath = arkhamCapture ? arkhamCapture.causeOfDeath : causeOfDeath;
  const formattedCause = cap(effectiveCauseOfDeath);
  // Capture victim's living teammates BEFORE team removal so Vengeful tributes keep +2 against them
  const victimAliveTeammateIdsBeforeDeath =
    victim.teamId && state.teams[victim.teamId]
      ? state.teams[victim.teamId].memberIds.filter(
          (id) => id !== victim.id && Boolean(state.tributes[id]?.alive)
        )
      : [];
  freezeVengefulTargetAlliesOnDeath(state, victim, victimAliveTeammateIdsBeforeDeath);

  victim.alive = false;
  if (state.config.arenaThemeId === 'savanna' && state.biomeSystemState) {
    state.biomeSystemState.savannaVultureLoc = victim.location;
  }
  victim.pendingCriticalDeath = false;
  victim.pendingCriticalDeathIsSuicide = false;
  victim.pendingMineExplosion = false;
  const order = state.deathLog.length + 1;
  victim.deathOrder = order;
  victim.causeOfDeath = formattedCause;
  victim.deathPhaseLabel = phaseLabel;
  victim.killedById = killerId ?? null;
  victim.bodyInaccessible = arkhamCapture ? true : isBodyInaccessibleFromCause(effectiveCauseOfDeath);

  // If victim had a living Blood Oath / Protective Pact / Whirlwind Romance partner:
  // - If a romantic partner accidentally kills a tribute's protective pact or blood oath partner:
  //   * Non-whirlwind romantic partner -> immediately end relationship + turn Vengeful.
  //   * Whirlwind romance partner -> do NOT turn vengeful or immediately end relationship, but add a deep grudge (increased breakup, cheating, & betrayal odds).
  // - If an ally kills a protective pact or blood oath partner and the survivor turns Vengeful -> track pactVengefulTargetIds and roll a chance to attack & try to kill them on the spot!
  // - If it was a Whirlwind Romance with victim, losing their partner (to ANY cause) leaves them Heartbroken!
  if (victim.bloodOathPartnerId) {
    const oathPartner = state.tributes[victim.bloodOathPartnerId];
    if (oathPartner && oathPartner.alive) {
      const wasWhirlwind =
        victim.bloodOathKind === 'whirlwind_romance' ||
        oathPartner.bloodOathKind === 'whirlwind_romance';
      const bondLabel = formatBloodOathLabel(
        victim.bloodOathKind ?? oathPartner.bloodOathKind
      ).toLowerCase();
      oathPartner.bloodOathPartnerId = null;
      oathPartner.bloodOathKind = undefined;
      victim.bloodOathPartnerId = null;

      if (killerId && killerId !== victim.id) {
        const killerObj = state.tributes[killerId];
        if (killerObj && oathPartner.id !== killerObj.id) {
          const isExplicitBetrayalKill =
            /betray|backstab|poison|murder|ambush|mutiny|executed|slit|treacher/i.test(
              effectiveCauseOfDeath
            );
          const killerWasAlly = Boolean(
            (oathPartner.teamId && killerObj.teamId === oathPartner.teamId) ||
              victimAliveTeammateIdsBeforeDeath.includes(killerObj.id)
          );
          const killerIsRomanticPartner = Boolean(
            oathPartner.loverIds?.includes(killerObj.id) ||
              oathPartner.loverId === killerObj.id ||
              killerObj.loverIds?.includes(oathPartner.id) ||
              killerObj.loverId === oathPartner.id
          );
          const isAccidentalKill =
            /accident|friendly fire|stray|misfire|ricochet|errant|unintentionally|by mistake|crossfire/i.test(
              effectiveCauseOfDeath
            ) ||
            (!isExplicitBetrayalKill &&
              (killerWasAlly || killerIsRomanticPartner));

          const activeRomanceWithKiller = killerIsRomanticPartner
            ? state.romanceHistory.find(
                (r) =>
                  r.isCurrent &&
                  ((r.tributeAId === oathPartner.id && r.tributeBId === killerObj.id) ||
                    (r.tributeAId === killerObj.id && r.tributeBId === oathPartner.id) ||
                    (r.memberIds?.includes(oathPartner.id) && r.memberIds?.includes(killerObj.id)))
              )
            : undefined;
          const killerIsWhirlwindPartner = Boolean(
            activeRomanceWithKiller?.isWhirlwind ||
              (oathPartner.bloodOathPartnerId === killerObj.id &&
                oathPartner.bloodOathKind === 'whirlwind_romance')
          );

          if (!wasWhirlwind && killerIsRomanticPartner && isAccidentalKill && killerIsWhirlwindPartner) {
            // Whirlwind romance partner accidentally killed oathPartner's protective pact / blood oath partner:
            // Do NOT turn vengeful or immediately end the relationship, but plant a lasting grudge that raises breakup, cheating, & betrayal odds!
            if (!oathPartner.whirlwindPactGrudgeTargetIds) {
              oathPartner.whirlwindPactGrudgeTargetIds = [];
            }
            if (!oathPartner.whirlwindPactGrudgeTargetIds.includes(killerObj.id)) {
              oathPartner.whirlwindPactGrudgeTargetIds.push(killerObj.id);
            }
            if (!oathPartner.hatedTributes.some((h) => h.targetId === killerObj.id)) {
              oathPartner.hatedTributes.push({
                targetId: killerObj.id,
                kind: 'friendly_fire_kill',
                reason: `accidentally killing ${getPronouns(oathPartner).poss} ${bondLabel} partner ${victim.name}`,
                createdDay: state.dayNumber,
                createdPhaseLabel: phaseLabel,
              });
            }
            logs.push({
              id: nextId('log'),
              category: 'romance',
              locationId: oathPartner.location,
              text: `${oathPartner.name} is devastated that whirlwind romance partner ${killerObj.name} accidentally killed ${getPronouns(oathPartner).poss} ${bondLabel} partner ${victim.name}. Their intense bond stops ${oathPartner.name} from ending the romance or turning vengeful on the spot, but a bitter grudge takes root between them.`,
              involvedIds: [oathPartner.id, killerObj.id, victim.id],
            });
          } else {
            // If a non-whirlwind romantic partner accidentally killed a protective pact / blood oath partner -> immediately end the relationship!
            if (!wasWhirlwind && killerIsRomanticPartner && isAccidentalKill) {
              oathPartner.loverIds = (oathPartner.loverIds ?? []).filter((id) => id !== killerObj.id);
              if (oathPartner.loverId === killerObj.id) {
                oathPartner.loverId = oathPartner.loverIds[0] ?? null;
              }
              killerObj.loverIds = (killerObj.loverIds ?? []).filter((id) => id !== oathPartner.id);
              if (killerObj.loverId === oathPartner.id) {
                killerObj.loverId = killerObj.loverIds[0] ?? null;
              }
              if (!oathPartner.brokeUpWithIds.includes(killerObj.id)) {
                oathPartner.brokeUpWithIds.push(killerObj.id);
              }
              if (!killerObj.dumpedByIds.includes(oathPartner.id)) {
                killerObj.dumpedByIds.push(oathPartner.id);
              }
              if (activeRomanceWithKiller) {
                const remainingMembers = (activeRomanceWithKiller.memberIds ?? []).filter(
                  (id) => id !== oathPartner.id && id !== killerObj.id
                );
                if (remainingMembers.length < 2) {
                  activeRomanceWithKiller.isCurrent = false;
                  activeRomanceWithKiller.endedPhaseLabel = phaseLabel;
                  activeRomanceWithKiller.endedReason = 'breakup';
                  activeRomanceWithKiller.endedDetail = `${oathPartner.name} immediately ended the relationship after ${killerObj.name} accidentally killed ${getPronouns(oathPartner).poss} ${bondLabel} partner ${victim.name}`;
                } else {
                  activeRomanceWithKiller.memberIds = (activeRomanceWithKiller.memberIds ?? []).filter(
                    (id) => id !== oathPartner.id
                  );
                }
              }
              logs.push({
                id: nextId('log'),
                category: 'romance',
                locationId: oathPartner.location,
                text: `Unable to forgive ${killerObj.name} for accidentally killing ${getPronouns(oathPartner).poss} ${bondLabel} partner ${victim.name}, ${oathPartner.name} immediately ends ${getPronouns(oathPartner).poss} romantic relationship with ${killerObj.name}!`,
                involvedIds: [oathPartner.id, killerObj.id, victim.id],
                orangeEventIds: [oathPartner.id],
              });
            }

            const gainedVengeful = addVengefulTarget(state, oathPartner, killerObj);
            if (!wasWhirlwind) {
              if (!oathPartner.pactVengefulTargetIds) oathPartner.pactVengefulTargetIds = [];
              if (!oathPartner.pactVengefulTargetIds.includes(killerObj.id)) {
                oathPartner.pactVengefulTargetIds.push(killerObj.id);
              }
            }
          if (state.config.moralityShiftsEnabled !== false) {
            if (oathPartner.morality === 'good') {
              oathPartner.morality = 'neutral';
            } else if (oathPartner.morality === 'neutral') {
              oathPartner.morality = 'evil';
            }
          }
            if (!oathPartner.hatedTributes.some((h) => h.targetId === killerObj.id)) {
              oathPartner.hatedTributes.push({
                targetId: killerObj.id,
                kind: isAccidentalKill ? 'friendly_fire_kill' : 'killed_ally',
                reason: `${isAccidentalKill ? 'accidentally ' : ''}killing ${getPronouns(oathPartner).poss} ${bondLabel} partner ${victim.name}`,
                createdDay: state.dayNumber,
                createdPhaseLabel: phaseLabel,
              });
            }
            if (gainedVengeful) {
              const witnessedFirsthand = oathPartner.location === victim.location;
              logs.push({
                id: nextId('log'),
                category: 'character',
                locationId: oathPartner.location,
                text: witnessedFirsthand
                  ? `Witnessing ${victim.name}'s death firsthand shatters ${oathPartner.name}'s restraint—bound by their broken ${bondLabel}, ${oathPartner.name} turns Vengeful and swears to hunt down ${killerObj.name}!`
                  : `Word of ${victim.name}'s death shatters ${oathPartner.name}'s restraint—bound by their broken ${bondLabel}, ${oathPartner.name} turns Vengeful and swears to hunt down ${killerObj.name}!`,
                involvedIds: [oathPartner.id, victim.id, killerObj.id],
                orangeEventIds: [oathPartner.id],
              });
            }

            // When a tribute is vengeful against an ally for killing a protective pact / blood oath partner,
            // give them a chance to snap and attack the killer on the spot!
            const critLim = Math.max(1, state.config.criticalInjuryLimit ?? 3);
            if (
              !wasWhirlwind &&
              killerWasAlly &&
              oathPartner.alive &&
              killerObj.alive &&
              oathPartner.location === killerObj.location &&
              oathPartner.criticalInjuries.length < critLim &&
              rollChance(0.42)
            ) {
              // Break away from shared team immediately when attacking on the spot
              if (oathPartner.teamId && oathPartner.teamId === killerObj.teamId && state.teams[oathPartner.teamId]) {
                const sharedTeam = state.teams[oathPartner.teamId];
                sharedTeam.memberIds = sharedTeam.memberIds.filter((id) => id !== oathPartner.id);
                if (sharedTeam.memberIds.length === 0) {
                  delete state.teams[oathPartner.teamId];
                } else if (sharedTeam.leaderId === oathPartner.id) {
                  sharedTeam.leaderId = sharedTeam.memberIds[0];
                }
                oathPartner.teamId = null;
              }
              const oathPower =
                oathPartner.str +
                oathPartner.dex * 0.5 +
                (WEAPONS[oathPartner.weaponId]?.tier ?? 0) +
                (oathPartner.powerLevel ?? 0) * 0.6 +
                1.5;
              const killerPower =
                killerObj.str +
                killerObj.dex * 0.5 +
                (WEAPONS[killerObj.weaponId]?.tier ?? 0) +
                (killerObj.powerLevel ?? 0) * 0.6;
              const winChance = Math.max(0.22, Math.min(0.82, 0.5 + (oathPower - killerPower) * 0.08));
              const clashRoll = Math.random();
              if (clashRoll < winChance * 0.55) {
                logs.push({
                  id: nextId('log'),
                  category: 'combat',
                  locationId: oathPartner.location,
                  text: `VENGEFUL SNAP!! Blinded by fury over ${victim.name}'s death, ${oathPartner.name} lunges straight at ${killerObj.name} on the spot and strikes a fatal blow!`,
                  involvedIds: [oathPartner.id, killerObj.id, victim.id],
                  orangeEventIds: [oathPartner.id],
                });
                killTribute(
                  state,
                  killerObj,
                  `slain on the spot by a vengeful ${oathPartner.name} after killing ${victim.name}`,
                  phaseLabel,
                  logs,
                  oathPartner.id
                );
              } else if (clashRoll < winChance) {
                killerObj.criticalInjuries.push({
                  id: nextId('inj'),
                  kind: 'wound',
                  bodyPart: 'stomach',
                  woundType: 'vengeful slash',
                  isBlunt: false,
                  isBandaged: false,
                  halfDaysUnbandaged: 0,
                  daysRemaining: 2,
                  causedById: oathPartner.id,
                  causedByName: oathPartner.name,
                });
                logs.push({
                  id: nextId('log'),
                  category: 'combat',
                  locationId: oathPartner.location,
                  text: `VENGEFUL SNAP! Snapping over ${victim.name}'s death, ${oathPartner.name} attacks ${killerObj.name} on the spot—tearing a critical wound into ${killerObj.name} before ${killerObj.name} scrambles back and they break apart!`,
                  involvedIds: [oathPartner.id, killerObj.id, victim.id],
                  orangeEventIds: [oathPartner.id],
                });
                enforceAllCriticalInjuryIncapacitations(state, logs, phaseLabel, [killerObj.id]);
              } else {
                logs.push({
                  id: nextId('log'),
                  category: 'combat',
                  locationId: oathPartner.location,
                  text: `VENGEFUL SNAP! Consumed by grief over ${victim.name}, ${oathPartner.name} lunges at ${killerObj.name} to kill ${getPronouns(killerObj).obj} on the spot, but ${killerObj.name} parries the desperate assault and escapes as ${oathPartner.name} storms off alone!`,
                  involvedIds: [oathPartner.id, killerObj.id, victim.id],
                  orangeEventIds: [oathPartner.id],
                });
              }
            }
          }
        }
      }

      if (wasWhirlwind && oathPartner.id !== killerId) {
        triggerHeartbrokenFromWhirlwindRomance(
          state,
          oathPartner,
          victim,
          'died',
          logs,
          phaseLabel,
          true
        );
      }
    }
  }

  const killerName = killerId ? (state.tributes[killerId]?.name ?? null) : null;
  const witnessSet = new Set<string>();
  if (killerId && killerId !== victim.id) witnessSet.add(killerId);
  // Capture anyone directly involved in the recent log entries depicting this tribute's death
  for (let li = Math.max(0, logs.length - 6); li < logs.length; li++) {
    const entry = logs[li];
    if (entry?.involvedIds && entry.involvedIds.includes(victim.id)) {
      for (const invId of entry.involvedIds) {
        if (invId !== victim.id && state.tributes[invId]?.alive) {
          witnessSet.add(invId);
        }
      }
    }
  }
  // Capture living teammates of the victim or killer at the same location (plus everyone at the same location during the Final Event)
  const victimTeamIds = new Set<string>([
    ...(victim.teammateIdsAtDeath ?? []),
    ...(victim.teamId && state.teams[victim.teamId] ? state.teams[victim.teamId].memberIds : []),
  ]);
  const killerObjForWitness = killerId ? state.tributes[killerId] : null;
  const killerTeamIds = new Set<string>(
    killerObjForWitness?.teamId && state.teams[killerObjForWitness.teamId]
      ? state.teams[killerObjForWitness.teamId].memberIds
      : []
  );
  for (const tid of state.tributeOrder) {
    const other = state.tributes[tid];
    if (!other || !other.alive || other.id === victim.id) continue;
    if (other.location !== victim.location) continue;
    if (
      state.finalEventOccurred ||
      victimTeamIds.has(other.id) ||
      killerTeamIds.has(other.id)
    ) {
      witnessSet.add(other.id);
    }
  }
  const record: DeathRecord = {
    tributeId: victim.id,
    name: victim.name,
    district: victim.district,
    avatarUrl: victim.avatarUrl,
    causeOfDeath: formattedCause,
    phaseLabel,
    order,
    location: victim.location,
    criticalInjuries: victim.criticalInjuries.map((inj) =>
      formatCriticalInjuryDetail(state, inj)
    ),
    killerId: killerId ?? null,
    killerName,
    witnessIds: Array.from(witnessSet),
  };
  state.deathLog.push(record);
  state.deathsThisCycle.push(record);

  // Arctic Horror Station: if an unexposed Thing is killed, it is no longer an active infiltrator!
  // Do NOT retroactively mark human victims killed/torn apart by a Thing as assimilated Things.
  const killerTribute = killerId ? state.tributes[killerId] ?? null : null;
  if (victim.isAssimilatedThing) {
    if (
      killerTribute &&
      killerTribute.id !== victim.id &&
      !killerTribute.isAssimilatedThing &&
      victim.thingFinalStatus !== 'slain'
    ) {
      killerTribute.arcticThingsKilledCount = (killerTribute.arcticThingsKilledCount ?? 0) + 1;
      recordRandomEnemyKill(killerTribute, 'The Thing', 1);
    }
    victim.isInfiltratorThing = false;
  }
  if (
    victim.biomeState?.isBorgAssimilated &&
    killerTribute &&
    killerTribute.id !== victim.id &&
    !killerTribute.biomeState?.isBorgAssimilated
  ) {
    recordRandomEnemyKill(killerTribute, 'Borg Drone', 1);
  }
  if (victim.biomeState?.haloOffhandWeaponId) {
    victim.biomeState.haloOffhandWeaponId = null;
  }

  const victimPreDeathTeamId = victim.teamId;

  // Deep Biome Death Hooks (One Ring drop, Borg/Flood/Walker conversion, Bounties, Killstreaks, Hades Bargain)
  handleBiomeDeathHook(
    victim,
    killerTribute,
    formattedCause,
    state,
    logs,
    Math.random,
    makeBioLogId
  );

  // Marvel & DC Relic Transfer/Drop + Arch-Nemesis closure
  handleComicDeathHook(
    victim,
    killerTribute,
    state,
    logs,
    makeBioLogId
  );

  const reanimatedAsBlackLanternMinion = Boolean(
    victim.alive && victim.isBlackLanternMinion && victim.blackLanternMasterId
  );

  // Event-driven Superpower Evolution triggers: kills, underdog upsets, and grief over fallen allies
  if (killerTribute && killerTribute.alive && killerTribute.id !== victim.id) {
    const isUnderdogUpset =
      (killerTribute.powerLevel ?? 0) <= 3 && (victim.powerLevel ?? 0) >= 6;
    recordPowerEvolutionTrigger(
      state,
      killerTribute,
      isUnderdogUpset ? 'underdog_clash' : 'kill',
      `defeating ${victim.name}`
    );

    // Monster-Tamer Wilderness (or Cross-Biome Monster Tamer Hybrid): Sequential PvP Battle Outcomes, XP/Evolutions, Post-Kill Passives & Corpse Monster Looting
    const monsterTamerLootingActive =
      state.config.arenaThemeId === 'monster_tamer' || isHybridMonsterTamerMode(state);
    if (monsterTamerLootingActive && killerTribute.alive) {
      if (killerTribute.biomeState?.partnerMonsterId) {
        const kbs = killerTribute.biomeState;
        const sp = getMonsterById(kbs.partnerMonsterId);
        if (sp) {
          const curStage = kbs.partnerStage ?? 1;
          const curName = getMonsterStageName(sp, curStage);

          // Post-kill monster unique passives
          if (sp.mechanicId === 'blood_siphon' && killerTribute.criticalInjuries.length > 0) {
            const healed = killerTribute.criticalInjuries.shift();
            logs.push({
              id: makeBioLogId(),
              category: 'medical',
              text: `[${MONSTER_MECHANICS.blood_siphon.name}] Feasting on the aftermath, ${killerTribute.name}’s ${curName} siphons vitality back into ${killerTribute.name}, healing ${killerTribute.name}’s ${healed?.kind ?? 'injury'}!`,
              involvedIds: [killerTribute.id],
            });
          } else if (sp.mechanicId === 'trophy_reaper') {
            killerTribute.treatedFood += 1;
            killerTribute.treatedWater += 1;
            killerTribute.bandages += 1;
            logs.push({
              id: makeBioLogId(),
              category: 'wildlife',
              text: `[${MONSTER_MECHANICS.trophy_reaper.name}] ${killerTribute.name}’s ${curName} rips the fallen tamer’s pack apart and drops bonus food, clean water, and bandages at ${killerTribute.name}’s feet.`,
              involvedIds: [killerTribute.id],
            });
          }
        }

        // Sequential multi-monster attrition, XP gain, level-ups, new moves & maxStage-respecting evolutions!
        applyPvPMonsterBattleOutcomes(killerTribute, victim, logs, makeBioLogId);
      }

      // Loot slain rival's monsters (without needing capture orbs!) + remaining orbs — even if the killer had 0 monsters before!
      const victimParty = victim.biomeState?.monsterParty ?? [];
      if (victimParty.length > 0 || getTotalOrbs(victim.biomeState?.captureOrbs) > 0) {
        lootMonstersFromDefeated(
          killerTribute,
          victimParty,
          victim.biomeState?.captureOrbs,
          victim.name,
          logs,
          makeBioLogId,
          `Day ${state.dayNumber}${state.isNightPhase ? ' (Night)' : ''}`,
          victim,
          state
        );
      }
    }

    // Halo Ring: Loot dual-wield / superior Halo weapons, grenades & intact vehicles on PvP kills!
    if (state.config.arenaThemeId === 'halo_ring' && killerTribute.alive) {
      handleHaloPvpPostKillLoot(state, killerTribute, victim, logs, makeBioLogId);
    }
  }
  const grievingIds = new Set<string>();
  if (victimPreDeathTeamId && state.teams[victimPreDeathTeamId]) {
    for (const mid of state.teams[victimPreDeathTeamId].memberIds) {
      if (mid !== victim.id) grievingIds.add(mid);
    }
  }
  if (victim.loverId) grievingIds.add(victim.loverId);
  if (victim.bloodOathPartnerId) grievingIds.add(victim.bloodOathPartnerId);
  // Also allow same-district partners (who don't hate the fallen) to trigger grief/rage power awakenings
  for (const tid of state.tributeOrder) {
    const other = state.tributes[tid];
    if (
      other &&
      other.alive &&
      other.id !== victim.id &&
      other.district === victim.district &&
      !other.hatedTributes.some((h) => h.targetId === victim.id)
    ) {
      grievingIds.add(other.id);
    }
  }
  for (const gid of grievingIds) {
    const ally = state.tributes[gid];
    if (ally && ally.alive && ally.id !== killerTribute?.id) {
      recordPowerEvolutionTrigger(state, ally, 'ally_loss', `losing ${victim.name}`);
    }
  }

  // Tag the exact fatal log entry that just occurred so the UI reveals death status and black glow at the exact death message
  for (let li = logs.length - 1; li >= Math.max(0, logs.length - 6); li--) {
    const entry = logs[li];
    if (!entry) continue;
    const mentionsVictim =
      entry.involvedIds?.includes(victim.id) ||
      entry.text.includes(victim.name);
    if (!mentionsVictim) continue;
    if (arkhamCapture) {
      const locLabel = getArenaTheme(state.config.arenaThemeId).locationLabels[victim.location];
      const vp = getPronouns(victim);
      entry.text = `NO-KILL CODE — ARKHAM CONTAINMENT! Mid-clash in ${locLabel}, ${arkhamCapture.captorName} pulls the lethal strike at the last second, subdues ${victim.name} non-lethally, and locks ${vp.obj} inside a reinforced cell at Arkham Asylum! (Arkham Breakout Meter: ${arkhamCapture.breakoutMeter}%)`;
      entry.locationId = victim.location;
    }
    if (!entry.diedIds) entry.diedIds = [];
    if (!entry.diedIds.includes(victim.id)) {
      entry.diedIds.push(victim.id);
    }
    if (victim.isAssimilatedThing) {
      if (!entry.assimilatedIds) entry.assimilatedIds = [];
      if (!entry.assimilatedIds.includes(victim.id)) {
        entry.assimilatedIds.push(victim.id);
      }
    }
    if (!entry.involvedIds) entry.involvedIds = [];
    if (!entry.involvedIds.includes(victim.id)) {
      entry.involvedIds.push(victim.id);
    }
    refreshLogEntrySnapshot(state, entry, victim.id);
    if (killerId && state.tributes[killerId]) {
      refreshLogEntrySnapshot(state, entry, killerId);
    }
    break;
  }

  const lowerDeathCause = formattedCause.toLowerCase();
  const themePoisonBerriesLower = getArenaTheme(state.config.arenaThemeId).hazards.poisonBerriesName.toLowerCase();
  if (
    lowerDeathCause.includes('eating poisonous ') ||
    lowerDeathCause.includes(`eating ${themePoisonBerriesLower}`) ||
    lowerDeathCause.includes(`eating stolen ${themePoisonBerriesLower}`) ||
    lowerDeathCause.includes(`eating looted ${themePoisonBerriesLower}`) ||
    lowerDeathCause.includes('eating nightlock berries')
  ) {
    state.achievementFlags.nightlockEatingDeath = true;
  }
  if (lowerDeathCause.includes('struck by lightning')) {
    state.achievementFlags.smiteMe = true;
  }

  // Karma's Wrath achievement: tribute with deeply negative karma killed by a random hazard, trap, or storm strike
  const victimKarma =
    (victim.stats.goodDeedsPerformed ?? 0) - (victim.stats.badDeedsCommitted ?? 0);
  if (victimKarma <= -4) {
    const isHazardOrTrapCause =
      lowerDeathCause.includes('lightning') ||
      lowerDeathCause.includes('hailstone') ||
      lowerDeathCause.includes('trap') ||
      lowerDeathCause.includes('mine') ||
      lowerDeathCause.includes('quicksand') ||
      lowerDeathCause.includes('barrier') ||
      lowerDeathCause.includes('cliff') ||
      lowerDeathCause.includes('fell') ||
      lowerDeathCause.includes('tracker jacker') ||
      lowerDeathCause.includes('venom') ||
      lowerDeathCause.includes('bitten by') ||
      lowerDeathCause.includes('storm') ||
      lowerDeathCause.includes('fire') ||
      lowerDeathCause.includes('lava') ||
      lowerDeathCause.includes('avalanche') ||
      lowerDeathCause.includes('acid') ||
      lowerDeathCause.includes('geyser') ||
      lowerDeathCause.includes('blizzard') ||
      lowerDeathCause.includes('flood') ||
      lowerDeathCause.includes('collapse') ||
      lowerDeathCause.includes('electroc') ||
      (!killerId &&
        !lowerDeathCause.includes('starved') &&
        !lowerDeathCause.includes('dehydration') &&
        !lowerDeathCause.includes('suicide') &&
        !lowerDeathCause.includes('infection') &&
        !lowerDeathCause.includes('illness') &&
        !lowerDeathCause.includes('hypothermia') &&
        !lowerDeathCause.includes('bleed') &&
        !lowerDeathCause.includes('blood loss'));
    if (isHazardOrTrapCause) {
      state.achievementFlags.karmasWrath = true;
    }
  }

  // Track Capitol Darling slayings (high popularity >= 7 or breaking a live arena romance)
  if (killerId && killerId !== victim.id) {
    const killerRef = state.tributes[killerId];
    if (killerRef && killerRef.alive) {
      const victimPop = computePopularityValue(state, victim);
      const victimLoverList =
        victim.loverIds && victim.loverIds.length > 0
          ? victim.loverIds
          : victim.loverId
          ? [victim.loverId]
          : [];
      const victimHadLivingLover = victimLoverList.some(
        (pid) => Boolean(state.tributes[pid]?.alive)
      );
      if (victimPop >= 7 || victimHadLivingLover) {
        killerRef.killedCapitolDarling = true;
        killerRef.killedCapitolDarlingName = victim.name;
      }
    }
  }

  // Capitol Bounty payout when a bountied tribute is eliminated by another tribute
  if (victim.hasCapitolBounty) {
    const wasEscalated = Boolean(victim.capitolBountyEscalated);
    victim.hasCapitolBounty = false;
    victim.capitolBountyReason = null;
    victim.capitolBountyDaysActive = 0;
    victim.capitolBountyEscalated = false;
    const bountyKiller = killerId && killerId !== victim.id ? state.tributes[killerId] : null;
    if (bountyKiller && bountyKiller.alive) {
      bountyKiller.spotlightPopularityBonus = (bountyKiller.spotlightPopularityBonus ?? 0) + 5;
      const baseFunds =
        typeof state.config.donationThreshold === 'number' && state.config.donationThreshold > 0
          ? state.config.donationThreshold
          : 0;
      const bountyFunds = wasEscalated ? Math.round(baseFunds * 1.5) : baseFunds;
      if (bountyFunds > 0) {
        bountyKiller.donationFund += bountyFunds;
        bountyKiller.stats.totalDonationFunds =
          (bountyKiller.stats.totalDonationFunds ?? 0) + bountyFunds;
      }
      logs.push({
        id: nextId('log'),
        category: 'gamemaker',
        text: `Capitol Bounty Claimed! ${bountyKiller.name} collects the${
          wasEscalated ? ' escalated' : ''
        } Capitol bounty on ${victim.name}, earning a massive wave of sponsor favor (+5 popularity${
          bountyFunds > 0 ? ` and +${bountyFunds} sponsor funds` : ''
        })!`,
        involvedIds: [bountyKiller.id, victim.id],
      });
    }
  }

  if (
    state.finalEventType === 'mutts' ||
    state.finalEventType === 'lizard_mutts' ||
    state.finalEventType === 'flood'
  ) {
    const activeFinalDef = getArenaTheme(state.config.arenaThemeId).finalEvents.find(
      (fe) => fe.id === state.finalEventType
    );
    const lowerCause = formattedCause.toLowerCase();
    const isMercyEligible = activeFinalDef
      ? Boolean(activeFinalDef.mercyKillEnabled)
      : true;
    const isEdgeFallCause =
      lowerCause.includes('knocked into') ||
      lowerCause.includes('fell into');
    if (isMercyEligible && isEdgeFallCause) {
      state.lastFallenIntoMuttsOrFish = {
        tributeId: victim.id,
        tributeName: victim.name,
        kind: state.finalEventType,
        hazardLabel: activeFinalDef?.mercyKillHazardLabel,
        killerId,
      };
    }
  }

  const victimTeamId = victimPreDeathTeamId;
  const victimAllies = getTeamMembers(state, victimTeamId).filter((a) => a.id !== victim.id);
  if (victimTeamId && state.teams[victimTeamId]) {
    victim.teammateIdsAtDeath = state.teams[victimTeamId].memberIds.filter(
      (id) => id !== victim.id
    );
    // Nightlock team awareness: if a teammate dies carrying nightlock berries, living teammates
    // automatically know those berries are poisonous nightlock!
    if (victim.nightlockBerries > 0) {
      for (const ally of victimAllies) {
        if (!ally.alive) continue;
        ally.knowsNightlock = true;
        if (!ally.knownNightlockOwnerIds) ally.knownNightlockOwnerIds = [];
        if (!ally.knownNightlockOwnerIds.includes(victim.id)) {
          ally.knownNightlockOwnerIds.push(victim.id);
        }
      }
    }
  }
  // Animal companions: during active combat (deferred respects), keep companions fighting until
  // combat finishes; outside active combat, resolve rebonding/leaving right away.
  if (getActiveCompanions(victim).length > 0) {
    if ((state.respectsDeferralDepth ?? 0) > 0) {
      const list = pendingOrphanedCompanionDeaths.get(state) ?? [];
      if (!list.some((item) => item.victimId === victim.id)) {
        list.push({
          victimId: victim.id,
          killerId: killerId ?? null,
          allyIds: victimAllies.filter((a) => a.alive).map((a) => a.id),
          location: victim.location,
        });
        pendingOrphanedCompanionDeaths.set(state, list);
      }
    } else {
      handleOrphanedCompanionsAfterOwnerDeath(
        state,
        victim,
        killerId ?? undefined,
        logs,
        victimAllies
      );
    }
  }
  const victimLoverIds =
    victim.loverIds && victim.loverIds.length > 0
      ? [...victim.loverIds]
      : victim.loverId
      ? [victim.loverId]
      : [];
  const victimLovers = victimLoverIds
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
  const victimLoverIdSet = new Set(victimLovers.map((l) => l.id));

  // Record killed-ally grudges for surviving teammates who were on victim's team at time of death
  // (excluding betrayals/executions by own team or if the ally hated victim)
  const isInternalTeamExecution =
    teamDeathReason === 'betrayed' ||
    teamDeathReason.includes('executed') ||
    Boolean(killerId && victimAllies.some((a) => a.id === killerId));
  if (killerId && killerId !== victim.id && !isInternalTeamExecution) {
    for (const ally of victimAllies) {
      if (!ally.alive || ally.id === killerId) continue;
      const allyHatedVictim = ally.hatedTributes?.some((h) => h.targetId === victim.id);
      if (allyHatedVictim) continue;
      if (!ally.killedAllyGrudges) ally.killedAllyGrudges = [];
      const allyDidGoodDeed = (victim.permanentGoodDeedsToward?.[ally.id] ?? 0) > 0;
      if (!ally.killedAllyGrudges.some((g) => g.killerId === killerId && g.allyId === victim.id)) {
        ally.killedAllyGrudges.push({
          killerId,
          allyId: victim.id,
          allyName: victim.name,
          allyDidGoodDeed,
        });
      }
      if (!victimLoverIdSet.has(ally.id)) {
        if (!ally.hatedTributes) ally.hatedTributes = [];
        const allyReason = `killing ${getPronouns(ally).poss} ally ${victim.name}`;
        if (
          !ally.hatedTributes.some(
            (h) => h.targetId === killerId && h.kind === 'killed_ally' && h.reason === allyReason
          )
        ) {
          ally.hatedTributes.push({
            targetId: killerId,
            kind: 'killed_ally',
            reason: allyReason,
          });
        }
      }
    }
  }

  // Handle team removal, trap ownership transfer & leadership succession
  // (If victim was immediately reanimated as a Black Lantern Minion onto the SAME team, do NOT remove them from it!)
  if (
    victimTeamId &&
    state.teams[victimTeamId] &&
    !(reanimatedAsBlackLanternMinion && victimTeamId === victim.teamId)
  ) {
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

    // Transfer team trap if victim owned it (or team trap had no explicit owner)
    if (team.trap && (!team.trapOwnerId || team.trapOwnerId === victim.id)) {
      const trap = team.trap;
      const req = getTrapIntRequirement(trap);
      const livingTeammates = team.memberIds
        .map((id) => state.tributes[id])
        .filter((m): m is TributeState => Boolean(m && m.alive));
      const qualified = livingTeammates
        .filter((m) => m.int >= req)
        .sort((a, b) => b.int - a.int);
      if (qualified.length > 0) {
        const heir = qualified[0];
        team.trapOwnerId = heir.id;
        team.trapDormant = false;
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `After ${victim.name}'s death, ${heir.name} takes over the team's ${trap === 'mines' ? 'proximity mines' : `${trap} trap`}.`,
          involvedIds: [heir.id],
        });
      } else if (trap === 'mines' && livingTeammates.length > 0) {
        const sorted = [...livingTeammates].sort((a, b) => b.int - a.int);
        const candidate = sorted[0];
        const skipChance = getSkipMinesChance(candidate.int);
        if (rollChance(skipChance)) {
          team.trap = null;
          team.trapOwnerId = null;
          team.trapDormant = false;
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `With ${victim.name} dead and no one on the team skilled enough to handle the mines, ${candidate.name} wisely leaves them behind.`,
            involvedIds: [candidate.id],
          });
        } else {
          team.trapOwnerId = candidate.id;
          team.trapDormant = true;
          candidate.pendingMineExplosion = true;
          logs.push({
            id: nextId('log'),
            category: 'hazard',
            text: `After ${victim.name}'s death, ${candidate.name} decides to take over the team's proximity mines despite lacking the expertise to handle them safely.`,
            involvedIds: [candidate.id],
          });
        }
      } else if (livingTeammates.length > 0) {
        team.trap = null;
        team.trapOwnerId = null;
        team.trapDormant = false;
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `With ${victim.name} dead and no remaining teammate skilled enough to use the ${trap} trap, the team loses access to it.`,
          involvedIds: livingTeammates.map((m) => m.id),
        });
      } else {
        team.trap = null;
        team.trapOwnerId = null;
        team.trapDormant = false;
      }
    }

    if (team.leaderId === victim.id && team.memberIds.length > 1) {
      const leaderExcludeIds = Array.from(
        new Set([
          ...(excludeLeaderIds ?? []),
          ...(teamDeathReason === 'betrayed' && killerId ? [killerId] : []),
        ])
      );
      const eligibleSuccessors = team.memberIds.filter((id) => {
        const m = state.tributes[id];
        return Boolean(m && m.alive && !leaderExcludeIds.includes(id));
      });
      if (eligibleSuccessors.length >= (leaderExcludeIds.length > 0 ? 2 : 1)) {
        const newLeader = electNewTeamLeader(state, team, leaderExcludeIds);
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
  if (!reanimatedAsBlackLanternMinion) {
    victim.teamId = null;
  } else {
    syncBlackLanternMinionTeams(state);
  }

  // Close any active romance record (official or secret affair) involving victim,
  // and also record victim's death if their partner already died in the same phase!
  const deathDetailEntry = {
    tributeId: victim.id,
    tributeName: victim.name,
    causeOfDeath: formattedCause,
    killerName,
  };
  for (const r of state.romanceHistory) {
    const memberIds =
      r.memberIds && r.memberIds.length > 0
        ? r.memberIds
        : [r.tributeAId, r.tributeBId];
    const involvesVictim =
      memberIds.includes(victim.id) ||
      r.tributeAId === victim.id ||
      r.tributeBId === victim.id;
    if (!involvesVictim) continue;
    if (r.isCurrent) {
      const remainingLivingIds = memberIds.filter(
        (id) => id !== victim.id && state.tributes[id]?.alive
      );
      if (!r.isSecretAffair && remainingLivingIds.length >= 2) {
        r.memberIds = remainingLivingIds;
        if (!r.membershipEvents) r.membershipEvents = [];
        r.membershipEvents.push({
          phaseLabel,
          kind: 'died',
          tributeId: victim.id,
          tributeName: victim.name,
          district: victim.district,
          detail: killerName ? `${formattedCause} (killed by ${killerName})` : formattedCause,
        });
      } else {
        if ((r.maxMemberCount ?? 2) > 2) {
          r.memberIds = remainingLivingIds;
          if (!r.membershipEvents) r.membershipEvents = [];
          r.membershipEvents.push({
            phaseLabel,
            kind: 'died',
            tributeId: victim.id,
            tributeName: victim.name,
            district: victim.district,
            detail: killerName ? `${formattedCause} (killed by ${killerName})` : formattedCause,
          });
        }
        r.isCurrent = false;
        r.endedReason = 'death';
        r.endedPhaseLabel = phaseLabel;
        r.endedDeathDetails = [deathDetailEntry];
      }
    } else if (
      r.endedReason === 'death' &&
      r.endedPhaseLabel === phaseLabel &&
      (!r.endedDeathDetails || !r.endedDeathDetails.some((d) => d.tributeId === victim.id))
    ) {
      if (!r.endedDeathDetails) r.endedDeathDetails = [];
      r.endedDeathDetails.push(deathDetailEntry);
    }
  }

  // Remove any active secret affairs involving the deceased tribute
  state.secretAffairs = state.secretAffairs.filter(
    (sa) => sa.partnerAId !== victim.id && sa.partnerBId !== victim.id
  );

  const blockedMournerSet = new Set<string>([
    ...(blockedMournerIds ?? []),
    ...(state.activeBetrayalAccompliceIds ?? []),
  ]);
  if (
    killerId &&
    (teamDeathReason === 'betrayed' || teamDeathReason.includes('executed'))
  ) {
    blockedMournerSet.add(killerId);
  }
  const isFinalFightAllyTurnOn = Boolean(
    killerId &&
      killerId !== victim.id &&
      teamDeathReason !== 'betrayed' &&
      !teamDeathReason.includes('executed') &&
      state.finalFightFormerAllyIds?.includes(victim.id) &&
      state.finalFightFormerAllyIds?.includes(killerId)
  );

  // Handle lover grief for all romantic partners
  let eligibleRespectLoverId: string | null = null;
  const eligibleRespectAllyIds: string[] = [];
  for (const victimLover of victimLovers) {
    if (!victimLover.alive) continue;
    if (!victimLover.loverIds) {
      victimLover.loverIds = victimLover.loverId ? [victimLover.loverId] : [];
    }
    victimLover.loverIds = victimLover.loverIds.filter((id) => id !== victim.id);
    victimLover.loverId = victimLover.loverIds[0] ?? null;
    victimLover.wasEverInRomance = true;
    victimLover.hadLoverDie = true;
    // If the surviving lover now has no living official partner, note why any secret affair can come forward
    if (victimLover.loverIds.every((id) => !state.tributes[id]?.alive)) {
      for (const sa of state.secretAffairs) {
        if (sa.partnerAId === victimLover.id || sa.partnerBId === victimLover.id) {
          const otherId = sa.partnerAId === victimLover.id ? sa.partnerBId : sa.partnerAId;
          const otherTribute = state.tributes[otherId];
          const otherPartnerIds =
            otherTribute?.loverIds && otherTribute.loverIds.length > 0
              ? otherTribute.loverIds
              : otherTribute?.loverId
              ? [otherTribute.loverId]
              : [];
          const otherHasLivingLover = otherPartnerIds.some(
            (pid) => pid !== victimLover.id && state.tributes[pid]?.alive
          );
          if (!otherHasLivingLover) {
            sa.goPublicTrigger = `after ${victim.name}'s death`;
          }
        }
      }
    }
    if (killerId && killerId !== victimLover.id && teamDeathReason !== 'mercy_kill') {
      const killer = state.tributes[killerId];
      if (killer) {
        if (!killer.killedLoverOfIds.includes(victimLover.id)) {
          killer.killedLoverOfIds.push(victimLover.id);
        }
        killer.killedLoverDetails.push({
          widowId: victimLover.id,
          partnerId: victim.id,
          partnerName: victim.name,
          partnerDistrict: victim.district,
          murderPhaseLabel: phaseLabel,
        });
        if (!victimLover.hatedTributes) victimLover.hatedTributes = [];
        const loverReason = `killing ${getPronouns(victimLover).poss} romantic partner ${victim.name}`;
        if (
          !victimLover.hatedTributes.some(
            (h) =>
              h.targetId === killer.id &&
              h.kind === 'killed_lover' &&
              h.reason === loverReason
          )
        ) {
          victimLover.hatedTributes.push({
            targetId: killer.id,
            kind: 'killed_lover',
            reason: loverReason,
          });
        }
      }
    }
    const loverWasSeparated =
      Boolean(victimLover.separatedFromTeam || victim.separatedFromTeam) &&
      !(
        victimLover.currentSubgroupId &&
        victim.currentSubgroupId &&
        victimLover.currentSubgroupId === victim.currentSubgroupId
      );
    if (loverWasSeparated) {
      if (!victimLover.pendingPsychDeaths) victimLover.pendingPsychDeaths = [];
      victimLover.pendingPsychDeaths.push({
        allyId: victim.id,
        allyName: victim.name,
        allyDidGoodDeed: true,
        wasLover: true,
        killerId: killerId ?? null,
      });
    } else {
      addInsanityPoints(
        state,
        victimLover,
        2,
        killerId === victimLover.id
          ? buildKilledPartnerOrAllyInsanityReason(
              victimLover,
              victim,
              true,
              causeOfDeath,
              teamDeathReason
            )
          : `${victimLover.name} is devastated by the death of ${victim.name}`,
        logs,
        phaseLabel
      );
      if (
        victimLover.alive &&
        !blockedMournerSet.has(victimLover.id) &&
        (killerId !== victimLover.id || isFinalFightAllyTurnOn) &&
        !victimLover.hatedTributes.some((h) => h.targetId === victim.id)
      ) {
        if (!eligibleRespectLoverId) {
          eligibleRespectLoverId = victimLover.id;
        } else {
          eligibleRespectAllyIds.push(victimLover.id);
        }
      }
    }
  }
  victim.loverId = null;
  victim.loverIds = [];

  // Allies of victim sanity check (deferred if ally is currently separated in another subgroup)
  for (const ally of victimAllies) {
    if (!ally.alive || victimLoverIdSet.has(ally.id)) continue;
    if (reanimatedAsBlackLanternMinion && ally.teamId !== null && ally.teamId === victim.teamId) {
      continue;
    }
    const allyWasSeparated =
      Boolean(ally.separatedFromTeam || victim.separatedFromTeam) &&
      !(
        ally.currentSubgroupId &&
        victim.currentSubgroupId &&
        ally.currentSubgroupId === victim.currentSubgroupId
      );
    if (allyWasSeparated) {
      if (!ally.pendingPsychDeaths) ally.pendingPsychDeaths = [];
      ally.pendingPsychDeaths.push({
        allyId: victim.id,
        allyName: victim.name,
        allyDidGoodDeed: (victim.permanentGoodDeedsToward?.[ally.id] ?? 0) > 0,
        wasLover: false,
        killerId: killerId ?? null,
      });
      continue;
    }
    const chance = getAllyDeathInsanityChance(state, ally);
    if (rollChance(chance)) {
      addInsanityPoints(
        state,
        ally,
        1,
        killerId === ally.id
          ? buildKilledPartnerOrAllyInsanityReason(
              ally,
              victim,
              false,
              causeOfDeath,
              teamDeathReason
            )
          : `${ally.name} is shaken by the loss of ally ${victim.name}`,
        logs,
        phaseLabel
      );
    }
    if (
      ally.alive &&
      !blockedMournerSet.has(ally.id) &&
      (killerId !== ally.id || isFinalFightAllyTurnOn) &&
      !ally.hatedTributes.some((h) => h.targetId === victim.id)
    ) {
      eligibleRespectAllyIds.push(ally.id);
    }
  }

  // During the final fight at the end when former allies turn on one another,
  // surviving former allies (including the killer) may honor the fallen ally after combat concludes.
  if (isFinalFightAllyTurnOn && state.finalFightFormerAllyIds) {
    for (const formerAllyId of state.finalFightFormerAllyIds) {
      if (
        formerAllyId === victim.id ||
        victimLoverIdSet.has(formerAllyId) ||
        blockedMournerSet.has(formerAllyId) ||
        eligibleRespectAllyIds.includes(formerAllyId)
      ) {
        continue;
      }
      const formerAlly = state.tributes[formerAllyId];
      if (
        formerAlly &&
        formerAlly.alive &&
        !formerAlly.hatedTributes.some((h) => h.targetId === victim.id)
      ) {
        eligibleRespectAllyIds.push(formerAlly.id);
      }
    }
  }

  // Paying respects: defer until combat concludes if currently in combat, otherwise resolve immediately
  if (eligibleRespectLoverId || eligibleRespectAllyIds.length > 0) {
    const respectsEntry: PendingRespectsEntry = {
      victimId: victim.id,
      victimName: victim.name,
      victimLocation: victim.location,
      killerId: killerId ?? null,
      loverId: eligibleRespectLoverId,
      allyIds: eligibleRespectAllyIds,
      blockedMournerIds: blockedMournerSet.size > 0 ? Array.from(blockedMournerSet) : undefined,
      allowKillerToHonor: isFinalFightAllyTurnOn || undefined,
      bodyInaccessible: victim.bodyInaccessible,
    };
    if ((state.respectsDeferralDepth ?? 0) > 0) {
      if (!state.pendingRespects) state.pendingRespects = [];
      state.pendingRespects.push(respectsEntry);
    } else {
      resolvePayingRespectsForEntry(state, respectsEntry, logs);
    }
  }

  // Killer credit & sanity
  if (killerId) {
    const killer = state.tributes[killerId];
    if (killer) {
      killer.kills += 1;
      if (state.config.arenaThemeId === 'arctic_station' && killer.isAssimilatedThing) {
        killer.thingKillsCount = (killer.thingKillsCount ?? 0) + 1;
      }
      killer.killedNames.push(victim.name);
      if (state.inBloodbathPhase) {
        killer.stats.bloodbathKills = (killer.stats.bloodbathKills ?? 0) + 1;
      }
      if (state.isBloodMoon) {
        killer.stats.bloodMoonKills = (killer.stats.bloodMoonKills ?? 0) + 1;
        state.bloodMoonTotalKills = (state.bloodMoonTotalKills ?? 0) + 1;
        if (killer.stats.bloodMoonKills >= 3) {
          state.achievementFlags.bloodMoonButcher = true;
        }
      }
      if ((victim.pastWins ?? 0) > 0) {
        killer.stats.championsEliminated = (killer.stats.championsEliminated ?? 0) + 1;
      }
      if (lowerDeathCause.includes('poisoned with ')) {
        killer.stats.poisonedWithNightlock = true;
      }
      updateTributePeaks(state, killer);

      // Check if killer just got revenge on the killer of their previous romantic partner(s)
      const avengedEntries = victim.killedLoverDetails.filter(
        (d) => d.widowId === killer.id
      );
      const avengedPartners = avengedEntries.map((d) => d.partnerName);
      if (avengedEntries.length > 0 || victim.killedLoverOfIds.includes(killer.id)) {
        killer.stats.avengedLover = true;
        killer.vendettaPopularityBonus = (killer.vendettaPopularityBonus ?? 0) + 5;
        updateTributePeaks(state, killer);
        if (!state.revengeHistory) state.revengeHistory = [];
        for (const entry of avengedEntries) {
          state.revengeHistory.push({
            id: nextId('rev'),
            avengerId: killer.id,
            avengerName: killer.name,
            avengerDistrict: killer.district,
            partnerId: entry.partnerId,
            partnerName: entry.partnerName,
            partnerDistrict: entry.partnerDistrict,
            killerId: victim.id,
            killerName: victim.name,
            killerDistrict: victim.district,
            murderPhaseLabel: entry.murderPhaseLabel,
            revengePhaseLabel: phaseLabel,
          });
        }
        const kp = getPronouns(killer);
        const uniquePartners = Array.from(new Set(avengedPartners));
        const partnerPhrase =
          uniquePartners.length > 1
            ? `previous romantic partners ${formatNameList(uniquePartners)}`
            : uniquePartners.length === 1
            ? `previous romantic partner ${uniquePartners[0]}`
            : 'previous romantic partner';
        const isImmediateRevenge =
          avengedEntries.length > 0 &&
          avengedEntries.every((entry) =>
            isSameDayOrNightPhase(entry.murderPhaseLabel, phaseLabel)
          );
        const revengeLines = isImmediateRevenge
          ? [
              `With ${victim.name} dead, ${killer.name} gets revenge for the murder of ${kp.poss} ${partnerPhrase}.`,
              `${killer.name} avenges the murder of ${kp.poss} ${partnerPhrase} by killing ${victim.name}.`,
              `${killer.name} gets ${kp.poss} revenge on ${victim.name} for the murder of ${kp.poss} ${partnerPhrase}.`,
              `Having slain ${victim.name}, ${killer.name} avenges the murder of ${kp.poss} ${partnerPhrase}.`,
            ]
          : [
              `With ${victim.name} dead, ${killer.name} finally gets revenge for the murder of ${kp.poss} ${partnerPhrase}.`,
              `${killer.name} avenges the murder of ${kp.poss} ${partnerPhrase} by killing ${victim.name}.`,
              `At last, ${killer.name} gets ${kp.poss} revenge on ${victim.name} for the murder of ${kp.poss} ${partnerPhrase}.`,
              `Having slain ${victim.name}, ${killer.name} finally avenges the murder of ${kp.poss} ${partnerPhrase}.`,
            ];
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: pickRandom(revengeLines),
          involvedIds: [killer.id, victim.id],
        });
        awardSponsorSpotlight(
          state,
          killer,
          `${killer.name}'s dramatic act of vengeance against ${victim.name} for ${kp.poss} ${partnerPhrase} captivates the Capitol audience.`,
          logs,
          [victim.id]
        );
      }

      // Good deed: killing someone who wounded a living teammate or romantic/affair partner
      if (killer.alive) {
        const allyMap = new Map<string, TributeState>();
        for (const tm of getTeamMembers(state, killer.teamId)) {
          if (tm.alive && tm.id !== killer.id && tm.id !== victim.id) {
            allyMap.set(tm.id, tm);
          }
        }
        if (killer.loverId && killer.loverId !== victim.id) {
          const lover = state.tributes[killer.loverId];
          if (lover && lover.alive) allyMap.set(lover.id, lover);
        }
        for (const sa of state.secretAffairs ?? []) {
          const otherId =
            sa.partnerAId === killer.id
              ? sa.partnerBId
              : sa.partnerBId === killer.id
              ? sa.partnerAId
              : null;
          if (otherId && otherId !== victim.id) {
            const other = state.tributes[otherId];
            if (other && other.alive) allyMap.set(other.id, other);
          }
        }

        const gratefulAllies: TributeState[] = [];
        for (const ally of allyMap.values()) {
          const wasWoundedByVictim =
            ally.woundedByIds?.includes(victim.id) ||
            ally.criticalInjuries.some(
              (c) =>
                (c.kind === 'wound' || c.kind === 'poison') &&
                c.causedById === victim.id
            );
          if (wasWoundedByVictim) {
            recordGoodDeed(
              killer,
              ally,
              state,
              `killing ${victim.name}, who had wounded ${getPronouns(ally).obj}`
            );
            gratefulAllies.push(ally);
          }
        }
        if (gratefulAllies.length > 0) {
          const names = formatTributeNames(gratefulAllies);
          logs.push({
            id: nextId('log'),
            category: 'social',
            text:
              gratefulAllies.length === 1
                ? `${names} is deeply grateful to ${killer.name} for killing ${victim.name}, who had wounded ${getPronouns(gratefulAllies[0]).obj}.`
                : `${names} are deeply grateful to ${killer.name} for killing ${victim.name}, who had previously wounded them.`,
            involvedIds: [killer.id, ...gratefulAllies.map((a) => a.id)],
          });
        }
      }

      // If killer slew someone who previously broke up with them or was involved in cheating on them
      // (and this isn't already covered by a betrayal log message), include that fact in the murder message.
      const alreadyCoveredByBetrayalMsg =
        teamDeathReason === 'betrayed' ||
        causeOfDeath.includes('fake suicide pact');
      if (!alreadyCoveredByBetrayalMsg) {
        const dumpedKiller = killer.dumpedByIds.includes(victim.id);
        const cheatedOnKiller =
          killer.cheatedOnById === victim.id ||
          killer.cheatedOnByHistoryIds.includes(victim.id);
        const affairHist = killer.cheatedWithHistory.find(
          (h) => h.affairPartnerId === victim.id
        );
        const affairPartnerAgainstKiller =
          !cheatedOnKiller &&
          (killer.cheatedWithId === victim.id ||
            Boolean(affairHist) ||
            killer.cheatedByAffairIds.includes(victim.id));
        const hateEntries = killer.hatedTributes.filter(
          (h) => h.targetId === victim.id
        );

        if (
          dumpedKiller ||
          cheatedOnKiller ||
          affairPartnerAgainstKiller ||
          hateEntries.length > 0
        ) {
          const kp = getPronouns(killer);
          const exId =
            killer.cheatedWithId === victim.id
              ? killer.cheatedOnById
              : affairHist?.exPartnerId ?? null;
          const exName = exId ? state.tributes[exId]?.name : undefined;

          let relationClause = '';
          if (cheatedOnKiller && dumpedKiller) {
            relationClause = `had previously cheated on and broken up with ${killer.name}`;
          } else if (cheatedOnKiller) {
            relationClause = `had previously cheated on ${killer.name}`;
          } else if (affairPartnerAgainstKiller && dumpedKiller) {
            relationClause = `had previously broken up with ${killer.name} and been involved in cheating on ${kp.obj}${exName ? ` with ${exName}` : ''}`;
          } else if (affairPartnerAgainstKiller) {
            relationClause = `had previously been involved in cheating on ${killer.name}${exName ? ` (having an affair with ${exName})` : ''}`;
          } else if (dumpedKiller) {
            relationClause = `had previously broken up with ${killer.name}`;
          }

          // Attach directly to the preceding murder log entry for this victim if present
          const murderLog = [...logs]
            .reverse()
            .find(
              (entry) =>
                Boolean(entry.involvedIds?.includes(victim.id)) &&
                (entry.category === 'combat' ||
                  entry.category === 'hazard' ||
                  entry.category === 'social') &&
                !entry.text.includes('gets revenge for the murder of') &&
                !entry.text.includes('avenges the murder of') &&
                !entry.text.includes('gets ' + kp.poss + ' revenge on')
            );
          const murderLogAlreadyMentionsHatred =
            Boolean(murderLog) &&
            (murderLog!.text.includes(`hates ${victim.name}`) ||
              murderLog!.text.includes(`hate ${victim.name}`) ||
              murderLog!.text.includes(`hating ${victim.name}`) ||
              murderLog!.text.includes(`hating ${getPronouns(victim).obj}`));

          if (hateEntries.length > 0 && !murderLogAlreadyMentionsHatred) {
            const formattedReasons = formatHateReasonsList(hateEntries);
            const hateClause =
              formattedReasons.length > 0
                ? `was hated by ${killer.name} for ${formattedReasons}`
                : `was hated by ${killer.name}`;
            relationClause = relationClause
              ? `${relationClause} and ${hateClause}`
              : hateClause;
          }

          if (relationClause) {
            if (murderLog && !murderLog.text.includes(relationClause)) {
              murderLog.text = `${murderLog.text} ${victim.name} ${relationClause}.`;
            } else if (!murderLog) {
              logs.push({
                id: nextId('log'),
                category: 'combat',
                text: `${killer.name} kills ${victim.name}, who ${relationClause}.`,
                involvedIds: [killer.id, victim.id],
              });
            }
          }
        }
      }
      if (!skipKillerInsanity && killer.alive) {
        const eff = getEffectiveMorality(killer);
        const chance = eff === 'good' ? 0.75 : eff === 'neutral' ? 0.5 : 0.25;
        if (rollChance(chance)) {
          const killerWasLover = victimLovers.some((l) => l.id === killer.id);
          const killerWasAlly =
            !killerWasLover && victimAllies.some((a) => a.id === killer.id);
          const killerInsanityReason =
            killerWasLover || killerWasAlly
              ? buildKilledPartnerOrAllyInsanityReason(
                  killer,
                  victim,
                  killerWasLover,
                  causeOfDeath,
                  teamDeathReason
                )
              : `${killer.name} struggles with the psychological weight of killing ${victim.name}`;
          if (!hasEvolvingTrait(killer, 'cold_blooded')) {
            addInsanityPoints(
              state,
              killer,
              1,
              killerInsanityReason,
              logs,
              phaseLabel
            );
          }
        }

        const isMineOrTrapCause =
          /\b(?:mine|mines|trap|traps|snare|tripwire|booby[\s-]?trap)\b/i.test(causeOfDeath);
        const isMineCause = /\b(?:mine|mines)\b/i.test(causeOfDeath);
        const killerAllies = getTeamMembers(state, killer.teamId).filter(
          (a) =>
            a.id !== killer.id &&
            a.alive &&
            areTeammatesTogether(killer, a) &&
            (!isMineOrTrapCause || a.location === victim.location)
        );
        for (const kAlly of killerAllies) {
          const aEff = getEffectiveMorality(kAlly);
          const aChance = aEff === 'good' ? 0.375 : aEff === 'neutral' ? 0.25 : 0.125;
          if (rollChance(aChance)) {
            const witnessReason = isMineOrTrapCause
              ? `${kAlly.name} is disturbed after watching ${victim.name} get killed by ${
                  isMineCause ? `${killer.name}'s buried mine` : `${killer.name}'s hidden trap`
                }`
              : `${kAlly.name} is disturbed after watching ${killer.name} kill ${victim.name}`;
            addInsanityPoints(
              state,
              kAlly,
              1,
              witnessReason,
              logs,
              phaseLabel
            );
          }
        }
      }
    }
  }
}

function formatGoodDeedDetail(deedLabel: string | undefined, recipientName: string): string {
  if (!deedLabel) return `Helped ${recipientName}`;
  const raw = deedLabel.trim();
  const lower = raw.toLowerCase();
  if (lower === 'sparing their life') return `Spared ${recipientName}'s life`;
  if (lower === 'sacrificing themselves to save them') return `Sacrificed self to save ${recipientName}`;
  if (lower === 'proposing a two-victor pact') return `Proposed a two-victor pact with ${recipientName}`;
  if (lower === 'accepting their defection') return `Accepted ${recipientName}'s defection`;
  if (lower === 'turning back to help them fight') return `Turned back to help ${recipientName} fight`;
  if (lower === 'inviting them into the team') return `Invited ${recipientName} into the team`;
  if (lower === 'staying back at camp with them') return `Stayed back at camp with ${recipientName}`;
  if (lower === 'keeping them safely back at camp during the feast') {
    return `Kept ${recipientName} safely back at camp during the Feast`;
  }
  if (lower === 'exposing a secret affair') return `Exposed a secret affair to ${recipientName}`;
  if (lower === 'comforting them through the night') return `Comforted ${recipientName} through the night`;
  if (lower === 'rescuing them from quicksand') return `Rescued ${recipientName} from quicksand`;
  if (lower.startsWith('giving them ')) {
    return `Gave ${recipientName} ${raw.slice('giving them '.length)}`;
  }
  if (lower.startsWith('sharing ')) {
    return `Shared ${raw.slice('sharing '.length)} with ${recipientName}`;
  }
  if (lower.startsWith('bandaging ')) {
    const rest = raw.slice('bandaging '.length).replace(/^(his|her|their)\s+/i, '');
    return `Bandaged ${recipientName}'s ${rest}`;
  }
  if (lower.startsWith('killing ')) {
    const m = /^killing\s+([^,]+),\s*who had wounded/i.exec(raw);
    if (m) return `Avenged ${recipientName} by killing ${m[1]}`;
  }
  const capitalized = raw.charAt(0).toUpperCase() + raw.slice(1);
  return raw.includes(recipientName) ? capitalized : `${capitalized} (${recipientName})`;
}

export function recordGoodDeed(
  helper: TributeState,
  recipient: TributeState,
  state?: EngineState,
  deedLabel?: string
): void {
  if (!helper.alive || !recipient.alive || helper.id === recipient.id) return;

  recordGoodDeedPerformed(helper, formatGoodDeedDetail(deedLabel, recipient.name));

  // Permanently reduces recipient's breakup odds toward helper by 0.5% per deed,
  // including deeds performed before a relationship/affair started.
  if (!helper.permanentGoodDeedsToward) helper.permanentGoodDeedsToward = {};
  helper.permanentGoodDeedsToward[recipient.id] =
    (helper.permanentGoodDeedsToward[recipient.id] ?? 0) + 1;

  if (state?.isNightPhase && deedLabel) {
    if (!state.nightGoodDeedsThisPhase) state.nightGoodDeedsThisPhase = [];
    state.nightGoodDeedsThisPhase.push({
      helperId: helper.id,
      recipientId: recipient.id,
      deedLabel,
    });
  }

  // Seduction boost (+1x per deed) applies while not already in a romance or secret affair together
  const alreadyInSecretAffair = Boolean(
    state?.secretAffairs.some(
      (sa) =>
        (sa.partnerAId === helper.id && sa.partnerBId === recipient.id) ||
        (sa.partnerAId === recipient.id && sa.partnerBId === helper.id)
    )
  );
  if (helper.loverId === recipient.id || alreadyInSecretAffair) return;
  if (!helper.goodDeedsToward) helper.goodDeedsToward = {};
  helper.goodDeedsToward[recipient.id] =
    (helper.goodDeedsToward[recipient.id] ?? 0) + 1;
}

export function recordBadDeed(
  offender: TributeState,
  target?: TributeState | TributeState[] | null,
  detail?: string
): number {
  if (!offender.alive) return -1;
  const targets = !target ? [] : Array.isArray(target) ? target : [target];
  const fallbackDetail =
    detail ??
    (targets.length > 0
      ? `Wronged ${formatTributeNames(targets)}`
      : 'Committed a ruthless act');
  const detailIdx = recordBadDeedCommitted(offender, fallbackDetail);
  if (targets.length === 0) return detailIdx;
  if (!offender.badDeedsToward) offender.badDeedsToward = {};
  const seen = new Set<string>();
  for (const partner of targets) {
    if (!partner || !partner.alive || partner.id === offender.id || seen.has(partner.id)) {
      continue;
    }
    seen.add(partner.id);
    offender.badDeedsToward[partner.id] =
      (offender.badDeedsToward[partner.id] ?? 0) + 1;
  }
  return detailIdx;
}

interface SupplyRequestResult {
  helper: TributeState;
  wasVoluntary: boolean;
  wasBadDeed: boolean;
  handoverNote: string;
}

function requestSupplyFromTeammates(
  state: EngineState,
  needy: TributeState,
  candidates: TributeState[],
  itemLabel: string,
  logs: LogEntry[],
  phaseLabel?: string
): SupplyRequestResult | null {
  const living = candidates.filter(
    (m) =>
      m.alive &&
      m.id !== needy.id &&
      !isCriticallyIncapacitated(state, m) &&
      areTeammatesTogether(needy, m)
  );
  if (living.length === 0) return null;

  const isSecretAffairPartner = (a: TributeState, b: TributeState): boolean =>
    Boolean(
      state.secretAffairs?.some(
        (sa) =>
          (sa.partnerAId === a.id && sa.partnerBId === b.id) ||
          (sa.partnerAId === b.id && sa.partnerBId === a.id)
      )
    );

  const sortPreferred = (arr: TributeState[]): TributeState[] =>
    [...arr].sort((a, b) => {
      const aLover = a.loverId === needy.id ? 2 : isSecretAffairPartner(a, needy) ? 1 : 0;
      const bLover = b.loverId === needy.id ? 2 : isSecretAffairPartner(b, needy) ? 1 : 0;
      return bLover - aLover;
    });

  // 1. Non-evil teammates voluntarily offer needed items
  // Star Wars Force bias: Jedi always share voluntarily; Sith behave selfishly like evil hoarders
  const isSelfishHoarder = (m: TributeState): boolean => {
    if (state.config.arenaThemeId === 'star_wars_tatooine') {
      if (m.biomeState?.forceAlignment === 'light') return false;
      if (m.biomeState?.forceAlignment === 'dark') return true;
    }
    return getEffectiveMorality(m) === 'evil';
  };
  const nonEvil = sortPreferred(living.filter((m) => !isSelfishHoarder(m)));
  if (nonEvil.length > 0) {
    return {
      helper: nonEvil[0],
      wasVoluntary: true,
      wasBadDeed: false,
      handoverNote: '',
    };
  }

  // 2. No non-evil ally has it: each evil/Sith ally with it must pass a stealth check to hide it
  const evilAllies = sortPreferred(living.filter((m) => isSelfishHoarder(m)));
  const team = needy.teamId ? state.teams[needy.teamId] : undefined;
  const leader = team ? state.tributes[team.leaderId] : undefined;

  for (const evil of evilAllies) {
    if (!evil.alive || !needy.alive) continue;
    // Stealth check by evil ally to conceal having the item from needy
    if (rollChance(getEffectiveStealthProbability(evil, needy))) {
      continue;
    }

    // Needy noticed evil ally has the item!
    const inRomance = evil.loverId === needy.id && needy.loverId === evil.id;
    const ep = getPronouns(evil);
    const np = getPronouns(needy);
    const isPluralItem =
      /\b(?:bandages|pills|antibiotics|herbs|berries|rations|supplies|antipsychotics)\b/i.test(
        itemLabel
      );
    const itemPron = isPluralItem ? 'them' : 'it';

    if (inRomance) {
      recordBadDeed(evil, needy, `Hoarded ${itemLabel} from partner ${needy.name}`);
      return {
        helper: evil,
        wasVoluntary: false,
        wasBadDeed: true,
        handoverNote: `${needy.name} notices ${np.poss} partner ${evil.name} is hoarding ${itemLabel} and asks for ${itemPron}; ${evil.name} reluctantly hands ${itemPron} over, leaving ${needy.name} resentful that ${ep.subj} didn't offer ${itemPron} on ${ep.poss} own.`,
      };
    }

    const evilIsLeader = Boolean(leader && leader.id === evil.id);
    if (!evilIsLeader && leader && leader.alive) {
      recordBadDeed(evil, needy, `Hoarded ${itemLabel} from ${needy.name}`);
      return {
        helper: evil,
        wasVoluntary: false,
        wasBadDeed: true,
        handoverNote:
          needy.id === leader.id
            ? `${leader.name} catches ${evil.name} hiding ${itemLabel} and forces ${evil.name} to hand ${itemPron} over.`
            : `${needy.name} catches ${evil.name} hiding ${itemLabel} and alerts ${leader.name}, who forces ${evil.name} to hand ${itemPron} over.`,
      };
    }

    if (evilIsLeader && team) {
      const refusalText = `${needy.name} notices team leader ${evil.name} is hoarding ${itemLabel} and asks for ${itemPron}, but ${evil.name} selfishly refuses to share!`;
      if (logs.some((l) => l.text === refusalText)) {
        return null;
      }
      recordBadDeed(evil, needy, `Hoarded ${itemLabel} from ${needy.name}`);
      if (rollChance(0.5)) {
        return {
          helper: evil,
          wasVoluntary: false,
          wasBadDeed: true,
          handoverNote: `${needy.name} spots team leader ${evil.name} hoarding ${itemLabel} and asks for ${itemPron}; ${evil.name} begrudgingly hands ${itemPron} over.`,
        };
      }
      logs.push({
        id: nextId('log'),
        category: 'social',
        text: refusalText,
        involvedIds: [needy.id, evil.id],
      });
      const mutinyChance = getEffectiveMorality(needy) === 'evil' ? 1.0 : 0.5;
      if (
        team.memberIds.length >= 3 &&
        registeredSupplyMutinyRunner &&
        rollChance(mutinyChance)
      ) {
        registeredSupplyMutinyRunner(
          state,
          team,
          needy,
          evil,
          itemLabel,
          logs,
          phaseLabel ?? `Day ${state.dayNumber}`
        );
      }
      return null;
    }
  }

  return null;
}

export function isInjuryDeathSuicide(inj: CriticalInjury | undefined): boolean {
  if (!inj) return false;
  return inj.kind === 'insanity' && !inj.triggeredByInjury;
}

export function syncPendingCriticalDeath(state: EngineState, t: TributeState): void {
  const lim = state.config.criticalInjuryLimit;
  if (!t.alive || lim === null || t.criticalInjuries.length < lim) {
    t.pendingCriticalDeath = false;
    t.pendingCriticalDeathIsSuicide = false;
    return;
  }
  t.pendingCriticalDeath = true;
  const lastInj = t.criticalInjuries[t.criticalInjuries.length - 1];
  t.pendingCriticalDeathIsSuicide = isInjuryDeathSuicide(lastInj);
}

/**
 * Universal safeguard: ensures ANY tribute whose criticalInjuries reached or exceeded
 * the configured criticalInjuryLimit (including via direct biome-specific critical injuries)
 * is immediately critically incapacitated (or killed if pushed past the limit on a 4th+ injury).
 */
export function enforceAllCriticalInjuryIncapacitations(
  state: EngineState,
  logs: LogEntry[],
  phaseLabel: string,
  onlyIds?: string[]
): void {
  const injLimit = state.config.criticalInjuryLimit;
  if (injLimit === null) return;
  const ids = onlyIds ?? state.tributeOrder;
  for (const id of ids) {
    const t = state.tributes[id];
    if (!t || !t.alive) continue;
    if (t.criticalInjuries.length < injLimit) continue;

    // 4th+ critical injury (already past the limit while incapacitated): instant death!
    if (t.criticalInjuries.length > injLimit) {
      const lastInj = t.criticalInjuries[t.criticalInjuries.length - 1];
      const resolved = resolveLastInjuryDeath(state, t, lastInj);
      if (resolved.returnLocation) {
        t.location = resolved.returnLocation;
      }
      logs.push({
        id: nextId('log'),
        category: 'medical',
        text:
          lastInj?.kind === 'insanity' && resolved.returnedToArenaEvent
            ? cap(resolved.fullLogSentence)
            : `Already critically incapacitated, ${t.name} cannot survive another blow—${resolved.fullLogSentence}`,
        involvedIds: [t.id],
      });
      killTribute(
        state,
        t,
        resolved.causeOfDeath,
        phaseLabel,
        logs,
        resolved.killerId,
        resolved.skipKillerInsanity
      );
      if (resolved.isFriendlyFire && resolved.killerId) {
        applyFriendlyFireDeathGrudges(state, t, resolved.killerId);
      }
      continue;
    }

    // Reached exact limit (e.g. 3rd critical injury): immediately critically incapacitate!
    const wasPending = Boolean(t.pendingCriticalDeath);
    recalculateStats(state, t);
    syncPendingCriticalDeath(state, t);
    if (!wasPending && t.pendingCriticalDeath) {
      const limitLabel =
        injLimit === 1
          ? 'a fatal critical injury'
          : injLimit === 3
          ? 'a third critical injury'
          : `critical injury #${injLimit}`;
      if (t.pendingCriticalDeathIsSuicide) {
        const vp = getPronouns(t);
        logs.push({
          id: nextId('log'),
          category: 'medical',
          text: pickRandom([
            `Overwhelmed by ${limitLabel}, ${t.name} suffers a complete mental break, curling into a ball on the ground and shutting down completely, unable to fight any further.`,
            `Pushed past ${vp.poss} breaking point by ${limitLabel}, ${t.name} has a total mental breakdown, dropping to the dirt in a tight ball and refusing to participate in the fight any longer.`,
            `Shattered by ${limitLabel}, ${t.name} breaks down completely, curling up on the ground in despair and shutting out everything around ${vp.obj}.`,
          ]),
          involvedIds: [t.id],
        });
      } else {
        const baseCollapseText = `Stricken with ${limitLabel}, ${t.name} collapses, critically incapacitated and clinging to life.`;
        const alreadyCollapsed = logs.some((l) => l.text === baseCollapseText);
        logs.push({
          id: nextId('log'),
          category: 'medical',
          text: alreadyCollapsed
            ? `Stricken again with ${limitLabel}, ${t.name} collapses once more, critically incapacitated and clinging to life.`
            : baseCollapseText,
          involvedIds: [t.id],
        });
      }
    }
  }
}

export function tryTreatInsanityWithAntipsychotics(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  preventingBreakReason?: string,
  phaseLabel?: string
): boolean {
  if (!t.alive || !state.config.healingCriticalInjuriesEnabled) return false;
  const vp = getPronouns(t);

  const applyPillEffect = (): void => {
    const currentInsanityInjuries = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;
    if (
      currentInsanityInjuries >= 3 ||
      (Boolean(preventingBreakReason) && currentInsanityInjuries >= 2)
    ) {
      t.stats.recoveredFrom3Insanity = true;
    }
    t.insanityPoints = Math.max(0, t.insanityPoints - t.insanityThreshold);
    if (!preventingBreakReason) {
      const idx = t.criticalInjuries.findIndex((c) => c.kind === 'insanity');
      if (idx >= 0) {
        t.criticalInjuries.splice(idx, 1);
        recalculateStats(state, t);
        syncPendingCriticalDeath(state, t);
        syncTrapOnStatChange(state, t, logs, phaseLabel);
      }
    }
  };

  if (t.antipsychotics > 0) {
    t.antipsychotics -= 1;
    applyPillEffect();
    const targetObj = preventingBreakReason?.includes(t.name) ? vp.obj : t.name;
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: preventingBreakReason
        ? `${preventingBreakReason}, pushing ${targetObj} to the brink—${vp.subj} immediately ${v(t, 'takes', 'take')} antipsychotic pills to stabilize ${vp.poss} sanity.`
        : `${t.name} takes antipsychotic pills, steadying ${vp.poss} mind and clearing a level of insanity.`,
      involvedIds: [t.id],
    });
    return true;
  }

  const pillTeammates = getTeamMembers(state, t.teamId).filter(
    (m) =>
      m.id !== t.id &&
      m.antipsychotics > 0 &&
      !m.criticalInjuries.some((c) => c.kind === 'insanity')
  );
  const req = requestSupplyFromTeammates(
    state,
    t,
    pillTeammates,
    'antipsychotic pills',
    logs,
    phaseLabel
  );
  if (req) {
    req.helper.antipsychotics -= 1;
    applyPillEffect();
    if (req.wasVoluntary) {
      recordGoodDeed(req.helper, t, state, 'giving them antipsychotic pills');
    }
    const targetObj = preventingBreakReason?.includes(t.name) ? vp.obj : t.name;
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: req.handoverNote
        ? `${req.handoverNote} ${t.name} takes the pills to steady ${vp.poss} sanity.`
        : preventingBreakReason
        ? `${preventingBreakReason}, pushing ${targetObj} to the brink—${req.helper.name} quickly gives ${t.name} ${getPronouns(req.helper).poss} spare antipsychotic pills to stabilize ${vp.poss} sanity.`
        : `${req.helper.name} gives ${getPronouns(req.helper).poss} spare antipsychotic pills to ${t.name}, calming ${vp.obj} and clearing a level of insanity.`,
      involvedIds: [req.helper.id, t.id],
    });
    return true;
  }

  return false;
}

export function tryTreatPoisonWithOintment(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  phaseLabel?: string
): boolean {
  if (!t.alive || !state.config.healingCriticalInjuriesEnabled) return false;
  const poisonIdx = t.criticalInjuries.findIndex((c) => c.kind === 'poison');
  if (poisonIdx < 0) return false;
  const vp = getPronouns(t);

  const applyOintment = (): void => {
    const idx = t.criticalInjuries.findIndex((c) => c.kind === 'poison');
    if (idx >= 0) t.criticalInjuries.splice(idx, 1);
    recalculateStats(state, t);
    syncPendingCriticalDeath(state, t);
    syncTrapOnStatChange(state, t, logs, phaseLabel);
  };

  if (t.ointment > 0) {
    t.ointment -= 1;
    applyOintment();
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: `${t.name} immediately applies medicinal ointment, neutralizing and curing ${vp.poss} poison injury.`,
      involvedIds: [t.id],
    });
    return true;
  }

  const ointmentAllies = getTeamMembers(state, t.teamId).filter(
    (m) =>
      m.id !== t.id &&
      m.ointment > 0 &&
      !m.criticalInjuries.some((c) => c.kind === 'poison')
  );
  const req = requestSupplyFromTeammates(
    state,
    t,
    ointmentAllies,
    'medicinal ointment',
    logs,
    phaseLabel
  );
  if (req) {
    req.helper.ointment -= 1;
    applyOintment();
    if (req.wasVoluntary) {
      recordGoodDeed(req.helper, t, state, 'giving them ointment for a poison wound');
    }
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: req.handoverNote
        ? `${req.handoverNote} ${t.name} applies the ointment, curing ${vp.poss} poison injury.`
        : `${req.helper.name} gives ${getPronouns(req.helper).poss} medicinal ointment to ${t.name}, curing ${vp.poss} poison injury.`,
      involvedIds: [req.helper.id, t.id],
    });
    return true;
  }

  return false;
}

export function tryTreatIllnessOrInfectionWithAntibiotics(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  phaseLabel?: string
): boolean {
  if (!t.alive || !state.config.healingCriticalInjuriesEnabled) return false;
  const targetInjs = t.criticalInjuries.filter(isAntibioticTreatableInjury);
  if (targetInjs.length === 0) return false;
  const vp = getPronouns(t);

  const curedPhrase =
    targetInjs.length > 1
      ? `all of ${vp.poss} illnesses and infections`
      : targetInjs[0].kind === 'infection'
      ? `${vp.poss} infection`
      : `${vp.poss} illness`;

  const applyAntibiotics = (): void => {
    t.criticalInjuries = t.criticalInjuries.filter((c) => !isAntibioticTreatableInjury(c));
    recalculateStats(state, t);
    syncPendingCriticalDeath(state, t);
    syncTrapOnStatChange(state, t, logs, phaseLabel);
  };

  if (t.antibiotics > 0) {
    t.antibiotics -= 1;
    applyAntibiotics();
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: `${t.name} immediately injects an antibiotic shot, curing ${curedPhrase}.`,
      involvedIds: [t.id],
    });
    return true;
  }

  const antibioticAllies = getTeamMembers(state, t.teamId).filter(
    (m) =>
      m.id !== t.id &&
      m.antibiotics > 0 &&
      !m.criticalInjuries.some(isAntibioticTreatableInjury)
  );
  const req = requestSupplyFromTeammates(
    state,
    t,
    antibioticAllies,
    'an antibiotic shot',
    logs,
    phaseLabel
  );
  if (req) {
    req.helper.antibiotics -= 1;
    applyAntibiotics();
    if (req.wasVoluntary) {
      recordGoodDeed(req.helper, t, state, 'giving them an antibiotic shot');
    }
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: req.handoverNote
        ? `${req.handoverNote} ${t.name} injects the antibiotics, curing ${curedPhrase}.`
        : `${req.helper.name} gives ${getPronouns(req.helper).poss} antibiotic shot to ${t.name}, curing ${curedPhrase}.`,
      involvedIds: [req.helper.id, t.id],
    });
    return true;
  }

  return false;
}

export function tryTreatAllCriticalInjuriesImmediate(
  state: EngineState,
  tributes: TributeState[],
  logs: LogEntry[],
  phaseLabel?: string
): void {
  const seen = new Set<string>();
  for (const t of tributes) {
    if (!t || !t.alive || seen.has(t.id)) continue;
    seen.add(t.id);

    // 1. Bandage any unbandaged wounds
    for (const inj of t.criticalInjuries) {
      if (inj.kind === 'wound' && !inj.isBandaged) {
        tryBandageWound(state, t, inj, logs, phaseLabel);
      }
    }

    if (!state.config.healingCriticalInjuriesEnabled) continue;

    // 2. Ointment for poison
    while (t.alive && t.criticalInjuries.some((c) => c.kind === 'poison')) {
      if (!tryTreatPoisonWithOintment(state, t, logs, phaseLabel)) break;
    }

    // 3. Antibiotics for illness / infection (not hypothermia)
    if (
      t.alive &&
      t.criticalInjuries.some(isAntibioticTreatableInjury)
    ) {
      tryTreatIllnessOrInfectionWithAntibiotics(state, t, logs, phaseLabel);
    }

    // 4. Antipsychotics for insanity
    while (t.alive && t.criticalInjuries.some((c) => c.kind === 'insanity')) {
      if (!tryTreatInsanityWithAntipsychotics(state, t, logs, undefined, phaseLabel)) break;
    }
  }
}

export function addInsanityPoints(
  state: EngineState,
  t: TributeState,
  delta: number,
  reasonText: string,
  logs: LogEntry[],
  phaseLabel: string,
  triggeredByInjury?: CriticalInjury['triggeredByInjury'],
  skipImmediateTreatment = false
): void {
  if (!t.alive || delta <= 0) return;
  const insanityRateSetting = state.config.insanityRate ?? 'normal';
  if (insanityRateSetting === 'off') return;
  const rateMult =
    insanityRateSetting === 'low' ? 0.5 : insanityRateSetting === 'high' ? 1.8 : 1;
  const effectiveDelta = (state.isBloodMoon ? delta * 2 : delta) * rateMult;
  t.insanityPoints += effectiveDelta;

  const existingInsanityCount = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;
  const targetInsanityCount = Math.floor(t.insanityPoints / t.insanityThreshold);

  if (targetInsanityCount <= existingInsanityCount) return;

  const gainedLevels = targetInsanityCount - existingInsanityCount;
  const injLimit = state.config.criticalInjuryLimit;
  const deferImmediate =
    skipImmediateTreatment || Boolean(state.deferImmediateMedicalTreatment);
  for (let i = 0; i < gainedLevels; i++) {
    if (!t.alive) break;
    if (!deferImmediate && tryTreatInsanityWithAntipsychotics(state, t, logs, reasonText, phaseLabel)) {
      continue;
    }

    const newInsanity: CriticalInjury = {
      id: nextId('inj'),
      kind: 'insanity',
      phaseLabel,
      triggeredByInjury,
    };
    t.stats.receivedInsanityCount += 1;
    t.stats.receivedCriticalInjuries.push(
      formatCriticalInjuryDetail(state, newInsanity)
    );

    const tp = getPronouns(t);
    const capWord = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    const reasonMentionsName = reasonText.includes(t.name);
    const currentTotal = t.criticalInjuries.length;
    if (injLimit !== null && currentTotal >= injLimit) {
      // 4th critical injury (already at limit): INSTANT death!
      t.criticalInjuries.push(newInsanity);
      const deathReason = resolveLastInjuryDeath(state, t, newInsanity);
      logs.push({
        id: nextId('log'),
        category: 'medical',
        text: `${reasonText}, pushing ${reasonMentionsName ? tp.obj : t.name} past the breaking point—${deathReason.fullLogSentence}`,
        involvedIds: [t.id],
      });
      killTribute(
        state,
        t,
        deathReason.causeOfDeath,
        phaseLabel,
        logs,
        deathReason.killerId,
        deathReason.skipKillerInsanity
      );
      if (deathReason.isFriendlyFire && deathReason.killerId) {
        applyFriendlyFireDeathGrudges(state, t, deathReason.killerId);
      }
      return;
    }

    t.criticalInjuries.push(newInsanity);
    t.survivedEventOrInjuryThisPhase = true;
    recalculateStats(state, t);
    const level = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;

    if (injLimit !== null && t.criticalInjuries.length >= injLimit) {
      // Reached 3rd critical injury -> try immediate cures if allowed; if still at limit, enter deferred dying state!
      if (!deferImmediate) {
        tryTreatAllCriticalInjuriesImmediate(state, [t], logs, phaseLabel);
      }
      if (t.alive && t.criticalInjuries.length >= injLimit) {
        syncPendingCriticalDeath(state, t);
        logs.push({
          id: nextId('log'),
          category: 'medical',
          text: triggeredByInjury
            ? `${reasonText}. ${reasonMentionsName ? capWord(tp.poss) : `${t.name}'s`} mind fractures (Insanity Level ${level}), compounding ${tp.poss} grave injuries—${tp.subj} ${v(t, 'is', 'are')} now critically incapacitated and clinging to life.`
            : `${reasonText}. ${reasonMentionsName ? capWord(tp.subj) : t.name} ${reasonMentionsName ? v(t, 'suffers', 'suffer') : 'suffers'} a devastating psychological break (Insanity Level ${level}), leaving ${tp.obj} completely broken and on the brink of ending ${tp.poss} own life.`,
          involvedIds: [t.id],
        });
        return;
      }
    } else {
      logs.push({
        id: nextId('log'),
        category: 'medical',
        text: `${reasonText}. ${reasonMentionsName ? capWord(tp.subj) : t.name} ${reasonMentionsName ? v(t, 'suffers', 'suffer') : 'suffers'} a critical psychological break (Insanity Level ${level}).`,
        involvedIds: [t.id],
      });
      syncTrapOnStatChange(state, t, logs, phaseLabel);
    }
  }
}

function resolveAttackerName(
  state: EngineState,
  inj: { causedById?: string; causedByName?: string } | undefined
): string | undefined {
  if (!inj) return undefined;
  return inj.causedByName ?? (inj.causedById ? state.tributes[inj.causedById]?.name : undefined);
}

function pickSuicideReasonIntro(t: TributeState): string {
  const tp = getPronouns(t);
  const insanityCount = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;
  if (insanityCount >= 3) {
    return pickRandom([
      `having completely lost ${tp.poss} mind`,
      `driven totally mad`,
      `unable to think straight anymore from madness`,
    ]);
  }

  const reasons: string[] = [];
  if (t.hadLoverDie) {
    reasons.push(
      `heartbroken and depressed after losing ${tp.poss} partner`,
      `unable to go on after ${tp.poss} partner died`
    );
  }
  const hasPainfulInjury = t.criticalInjuries.some(
    (c) =>
      c.kind === 'wound' ||
      c.kind === 'illness' ||
      c.kind === 'infection' ||
      c.kind === 'poison'
  );
  if (hasPainfulInjury) {
    reasons.push(
      `trying to end the misery from ${tp.poss} injuries`,
      `unable to bear the pain any longer`
    );
  }
  const hasHungerOrThirst = t.criticalInjuries.some(
    (c) => c.kind === 'starvation' || c.kind === 'dehydration'
  );
  if (hasHungerOrThirst) {
    reasons.push(
      `too weak and miserable from hunger and thirst to keep going`
    );
  }
  if (t.courage === 'cowardly') {
    reasons.push(
      `unable to take the fear and stress of the Games any longer`,
      `broken by the terror and pressure of the arena`
    );
  }
  if (t.kills > 0 && t.morality === 'good') {
    reasons.push(`crushed by guilt over the people ${tp.subj} had to kill`);
  }
  if (reasons.length === 0) {
    reasons.push(
      `feeling trapped with no hope of making it out alive`,
      `worn down and ready to give up on surviving the arena`,
      `unable to take another day in the Games`
    );
  }
  return pickRandom(reasons);
}

function buildSuicideDeath(
  state: EngineState,
  t: TributeState
): {
  causeOfDeath: string;
  fullLogSentence: string;
  returnLocation?: LocationId;
  returnedToArenaEvent?: boolean;
} {
  const tp = getPronouns(t);
  const theme = getArenaTheme(state.config.arenaThemeId);
  const evtCtx = state.activeArenaEventSuicideContext;
  const reason = pickSuicideReasonIntro(t);

  const areaEventDef = evtCtx
    ? [
        ...theme.arenaEvents.forest,
        ...theme.arenaEvents.lake,
        ...theme.arenaEvents.field,
      ].find((ev) => ev.id === evtCtx)
    : undefined;
  if (areaEventDef) {
    const evtLower = areaEventDef.eventName.toLowerCase();
    return {
      causeOfDeath: `committed suicide by walking back into the ${evtLower}`,
      fullLogSentence: `${reason}, ${t.name} walks straight back into the ${evtLower} and lets it claim ${tp.poss} life.`,
      returnLocation: areaEventDef.loc,
      returnedToArenaEvent: true,
    };
  }
  const finalEventDef = evtCtx
    ? theme.finalEvents.find((ev) => ev.id === evtCtx)
    : undefined;
  if (finalEventDef) {
    const cornLabel = theme.locationNarrativeLabels.cornucopia;
    const fTitleLower = finalEventDef.title.toLowerCase();
    return {
      causeOfDeath: `committed suicide by walking out into the ${fTitleLower}`,
      fullLogSentence: `${reason}, ${t.name} leaves ${cornLabel} and walks straight into the ${fTitleLower}, ending ${tp.poss} own life.`,
      returnedToArenaEvent: true,
    };
  }

  const options: { causeOfDeath: string; fullLogSentence: string }[] = [];

  if (t.weaponId && t.weaponId !== 'fists') {
    const wep = WEAPONS[t.weaponId];
    const wepName = wep ? wep.name.toLowerCase() : 'weapon';
    options.push({
      causeOfDeath: `committed suicide with ${tp.poss} ${wepName}`,
      fullLogSentence: `${reason}, ${t.name} turns ${tp.poss} ${wepName} on ${tp.refl} and ends ${tp.poss} own life.`,
    });
  }
  if (t.nightlockBerries > 0) {
    const poisonName = theme.hazards.poisonBerriesName;
    options.push({
      causeOfDeath: `committed suicide by eating ${poisonName} on purpose`,
      fullLogSentence: `${reason}, ${t.name} swallows a handful of deadly ${poisonName} on purpose.`,
    });
  }
  const teamHasMines =
    t.trap === 'mines' ||
    Boolean(t.teamId && state.teams[t.teamId]?.trap === 'mines');
  if (teamHasMines) {
    options.push({
      causeOfDeath: 'committed suicide by setting off a mine on purpose',
      fullLogSentence: `${reason}, ${t.name} steps onto a mine on purpose and ends ${tp.poss} own life in the blast.`,
    });
  }
  if (t.location === 'forest' && (theme.id === 'classic' || theme.id === 'jungle' || theme.id === 'tundra')) {
    const locLabel = theme.locationNarrativeLabels.forest;
    options.push({
      causeOfDeath: `committed suicide by hanging in ${locLabel}`,
      fullLogSentence: `${reason}, ${t.name} fashions a rope in ${locLabel} and hangs ${tp.refl}.`,
    });
  }
  if (t.location === 'lake') {
    const lakeLabel = theme.locationNarrativeLabels.lake;
    options.push({
      causeOfDeath: `committed suicide by drowning in ${lakeLabel}`,
      fullLogSentence: `${reason}, ${t.name} ties a heavy rock to ${tp.refl} and wades deep into ${lakeLabel} to drown.`,
    });
  }
  // Walking into the perimeter dome is NOT an option if in the Cornucopia or just left the Cornucopia this phase
  // (only allowed at the Cornucopia during the shrinking dome final event, handled above).
  if (t.location !== 'cornucopia' && !t.leftCornucopiaThisPhase) {
    options.push({
      causeOfDeath: 'committed suicide by walking into the perimeter dome',
      fullLogSentence: `${reason}, ${t.name} walks straight into the arena's outer dome wall and dies on the spot.`,
    });
  }
  options.push({
    causeOfDeath: 'committed suicide by jumping off a cliff',
    fullLogSentence: `${reason}, ${t.name} climbs a steep cliff and jumps to ${tp.poss} death.`,
  });
  options.push({
    causeOfDeath: 'committed suicide with a sharp rock',
    fullLogSentence: `${reason}, ${t.name} uses a sharp rock to end ${tp.poss} own life.`,
  });

  return pickRandom(options);
}

function describeWoundFatality(
  t: TributeState,
  woundTypeRaw: string | undefined,
  isBlunt: boolean | undefined,
  attackerName: string | null,
  intensifiedByInsanity: boolean
): { causeOfDeath: string; fullLogSentence: string } {
  const tp = getPronouns(t);
  const wLabel = woundTypeRaw ?? 'wound';
  const lower = wLabel.toLowerCase();
  const byAttr = attackerName ? ` inflicted by ${attackerName}` : '';
  const shockTag = intensifiedByInsanity ? ' intensified by shock' : '';

  // 1. Frostbite / cryo / hypothermia burns
  if (/(frostbite|hypotherm|cryo|freezer|frozen|ice burn)/.test(lower)) {
    return {
      causeOfDeath: `died from severe frostbite and circulatory shock${shockTag}${byAttr}`,
      fullLogSentence: intensifiedByInsanity
        ? `mental anguish worsens ${t.name}'s ${wLabel}, sending ${tp.obj} into fatal hypothermic shock.`
        : `${t.name} succumbs to fatal circulatory shock from ${tp.poss} ${wLabel}.`,
    };
  }
  // 2. Electrical / lightning / shock burns
  if (/(electric|electrocut|lightning|arc-shock|arc shock|voltage|shock burn|taser|conduit|plasma arc|static)/.test(lower)) {
    return {
      causeOfDeath: `died from fatal electrical trauma${shockTag}${byAttr}`,
      fullLogSentence: intensifiedByInsanity
        ? `panic and shock compound ${t.name}'s ${wLabel}, triggering fatal cardiac arrest.`
        : `${t.name} collapses in fatal cardiac arrest from ${tp.poss} ${wLabel}.`,
    };
  }
  // 3. Acid / chemical / corrosive / radiation burns
  if (/(acid|corros|chemical|caustic|coolant|radiation|rad burn|venom burn|blister)/.test(lower)) {
    return {
      causeOfDeath: `died from severe chemical burns and organ failure${shockTag}${byAttr}`,
      fullLogSentence: intensifiedByInsanity
        ? `delirium and shock overwhelm ${t.name}'s body as ${tp.poss} ${wLabel} leads to fatal organ failure.`
        : `${t.name} succumbs to catastrophic shock and organ failure from ${tp.poss} ${wLabel}.`,
    };
  }
  // 4. Fire / thermal / laser / plasma / scald / scorch burns
  if (/(burn|scorch|scald|seared|char|thermal|plasma|laser|flame|fire|ember|magma|lava|cinder|heat|sunburn)/.test(lower)) {
    return {
      causeOfDeath: `died from severe burn shock${shockTag}${byAttr}`,
      fullLogSentence: intensifiedByInsanity
        ? `mental anguish intensifies ${t.name}'s ${wLabel}, sending ${tp.obj} into fatal burn shock.`
        : `${t.name} succumbs to fatal burn shock from ${tp.poss} ${wLabel}.`,
    };
  }
  // 5. Concussion / head / skull / brain / acoustic shockwave trauma
  if (/(concuss|skull|head trauma|brain|cranial|acoustic|shockwave|vertigo)/.test(lower)) {
    return {
      causeOfDeath: `died from severe head trauma${shockTag}${byAttr}`,
      fullLogSentence: intensifiedByInsanity
        ? `panic and delirium worsen ${t.name}'s ${wLabel} until ${tp.subj} ${v(t, 'collapses', 'collapse')} from fatal cranial swelling.`
        : `${t.name} collapses and dies from fatal cranial swelling caused by ${tp.poss} ${wLabel}.`,
    };
  }
  // 6. Toxic / venom / gas / smoke / spore / suffocation / respiratory wounds
  if (/(venom|toxin|poison|gas|smoke|spore|fume|inhal|suffocat|asphyx|sting|mist)/.test(lower)) {
    return {
      causeOfDeath: `died from systemic toxic shock${shockTag}${byAttr}`,
      fullLogSentence: intensifiedByInsanity
        ? `terror and shock accelerate ${t.name}'s ${wLabel}, causing fatal systemic failure.`
        : `${t.name} succumbs to fatal systemic shock from ${tp.poss} ${wLabel}.`,
    };
  }
  // 7. Blunt / fracture / broken / crushed / bruised / blast / impact trauma
  if (isBlunt || /(blunt|fractur|broken|crush|bruis|internal|blast|impact|slam|stomp|kick|trampl|sprain|dislocat)/.test(lower)) {
    return {
      causeOfDeath: attackerName
        ? `died of internal trauma${shockTag} after a strike from ${attackerName}`
        : `died of internal trauma${shockTag}`,
      fullLogSentence: intensifiedByInsanity
        ? `mental anguish compounds ${t.name}'s ${wLabel}, sending ${tp.obj} into fatal internal shock.`
        : `${t.name} collapses and dies from fatal internal trauma caused by ${tp.poss} ${wLabel}.`,
    };
  }
  // 8. Default: actual bleeding cuts / stabs / slashes / punctures / gunshots / bites
  return {
    causeOfDeath: attackerName
      ? `bled out${intensifiedByInsanity ? ' in shock' : ''} from wounds inflicted by ${attackerName}`
      : `bled out${intensifiedByInsanity ? ' in shock' : ''} from${intensifiedByInsanity ? ' severe' : ''} wounds`,
    fullLogSentence: intensifiedByInsanity
      ? `mental anguish intensifies ${t.name}'s ${wLabel}, sending ${tp.obj} into fatal shock as ${tp.subj} ${v(t, 'bleeds', 'bleed')} out.`
      : `${t.name} bleeds out fatally from ${tp.poss} ${wLabel}.`,
  };
}

export function resolveLastInjuryDeath(
  state: EngineState,
  t: TributeState,
  lastInjury: CriticalInjury
): {
  causeOfDeath: string;
  fullLogSentence: string;
  killerId?: string;
  skipKillerInsanity: boolean;
  returnLocation?: LocationId;
  returnedToArenaEvent?: boolean;
  isFriendlyFire?: boolean;
} {
  const tp = getPronouns(t);

  // Special case: insanity triggered directly by receiving their 2nd critical injury ->
  // mental anguish intensifies that triggering injury rather than suicide!
  if (lastInjury.kind === 'insanity' && lastInjury.triggeredByInjury) {
    const trig = lastInjury.triggeredByInjury;
    const attackerName = resolveAttackerName(state, trig);
    if (trig.kind === 'wound') {
      const phrased = describeWoundFatality(t, trig.woundType, trig.isBlunt, attackerName ?? null, true);
      return {
        causeOfDeath: phrased.causeOfDeath,
        fullLogSentence: phrased.fullLogSentence,
        killerId: trig.causedById,
        skipKillerInsanity: true,
        isFriendlyFire: Boolean(trig.isFriendlyFire),
      };
    }
    if (trig.kind === 'poison') {
      const poisonShort = getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName;
      return {
        causeOfDeath: attackerName
          ? `died from ${poisonShort} poison intensified by panic (inflicted by ${attackerName})`
          : `died from ${poisonShort} poison intensified by panic`,
        fullLogSentence: `terror and delirium accelerate the ${poisonShort} poison in ${t.name}'s veins until ${tp.poss} heart gives out.`,
        killerId: trig.causedById,
        skipKillerInsanity: true,
      };
    }
    if (trig.kind === 'infection') {
      return {
        causeOfDeath: attackerName
          ? `died from a septic wound infection intensified by delirium (inflicted by ${attackerName})`
          : 'died from a severe wound infection intensified by delirium',
        fullLogSentence: `delirium and shock overwhelm ${t.name} as ${tp.poss} wound infection turns fatal.`,
        killerId: trig.causedById,
        skipKillerInsanity: true,
        isFriendlyFire: Boolean(trig.isFriendlyFire),
      };
    }
    if (trig.kind === 'illness') {
      const ill = trig.illnessSubtype ?? 'illness';
      return {
        causeOfDeath: `died from ${ill} worsened by severe delirium`,
        fullLogSentence: `panicked delirium drains the last of ${t.name}'s strength as ${tp.subj} ${v(t, 'succumbs', 'succumb')} to ${ill}.`,
        skipKillerInsanity: true,
      };
    }
    if (trig.kind === 'starvation') {
      return {
        causeOfDeath: 'died of cardiac arrest from starvation worsened by panic',
        fullLogSentence: `mental anguish pushes ${t.name}'s starving body over the edge, triggering fatal cardiac arrest.`,
        skipKillerInsanity: true,
      };
    }
    if (trig.kind === 'dehydration') {
      return {
        causeOfDeath: 'died of a stroke from dehydration worsened by delirium',
        fullLogSentence: `delirium compounds ${t.name}'s severe dehydration, causing a fatal stroke.`,
        skipKillerInsanity: true,
      };
    }
  }

  // Standard rules: death is based solely on the LAST (3rd / fatal) critical injury
  if (lastInjury.kind === 'wound') {
    const attackerName = resolveAttackerName(state, lastInjury);
    const phrased = describeWoundFatality(t, lastInjury.woundType, lastInjury.isBlunt, attackerName ?? null, false);
    return {
      causeOfDeath: phrased.causeOfDeath,
      fullLogSentence: phrased.fullLogSentence,
      killerId: lastInjury.causedById,
      skipKillerInsanity: false,
      isFriendlyFire: Boolean(lastInjury.isFriendlyFire),
    };
  }

  if (lastInjury.kind === 'poison') {
    const attackerName = resolveAttackerName(state, lastInjury);
    const poisonShort = getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName;
    return {
      causeOfDeath: attackerName
        ? `died from ${poisonShort} poison inflicted by ${attackerName}`
        : `died from ${poisonShort} poison`,
      fullLogSentence: `${t.name} succumbs to the ${poisonShort} poison coursing through ${tp.poss} veins.`,
      killerId: lastInjury.causedById,
      skipKillerInsanity: true,
    };
  }

  if (lastInjury.kind === 'infection') {
    const attackerName = resolveAttackerName(state, lastInjury);
    return {
      causeOfDeath: attackerName
        ? `died from an infected wound inflicted by ${attackerName}`
        : 'died from an infected wound',
      fullLogSentence: `${t.name} succumbs to a fatal wound infection.`,
      killerId: lastInjury.causedById,
      skipKillerInsanity: true,
      isFriendlyFire: Boolean(lastInjury.isFriendlyFire),
    };
  }

  if (lastInjury.kind === 'illness') {
    const ill = lastInjury.illnessSubtype ?? 'illness';
    return {
      causeOfDeath: `died from ${ill}`,
      fullLogSentence: `${t.name} gives in to ${ill} and passes away.`,
      skipKillerInsanity: true,
    };
  }

  if (lastInjury.kind === 'starvation') {
    return {
      causeOfDeath: 'died from cardiac arrest due to starvation',
      fullLogSentence: `weakened by severe starvation, ${t.name} suffers fatal cardiac arrest.`,
      skipKillerInsanity: true,
    };
  }

  if (lastInjury.kind === 'dehydration') {
    return {
      causeOfDeath: 'died from a stroke due to dehydration',
      fullLogSentence: `parched from severe dehydration, ${t.name} suffers a fatal stroke.`,
      skipKillerInsanity: true,
    };
  }

  // Insanity -> suicide with varied methods!
  const suicide = buildSuicideDeath(state, t);
  // Consume poison supply if suicide used biome poisonous berries/toxin
  const poisonBerriesName = getArenaTheme(state.config.arenaThemeId).hazards.poisonBerriesName;
  if (
    (suicide.causeOfDeath.includes(poisonBerriesName) || suicide.causeOfDeath.includes('nightlock')) &&
    t.nightlockBerries > 0
  ) {
    t.nightlockBerries -= 1;
  }
  if (suicide.causeOfDeath.includes('mine')) {
    if (t.teamId && state.teams[t.teamId]?.trap === 'mines') {
      state.teams[t.teamId].trap = null;
      state.teams[t.teamId].trapOwnerId = null;
      state.teams[t.teamId].trapDormant = false;
    }
    if (t.trap === 'mines') {
      t.trap = null;
      t.trapDormant = false;
    }
    destroyHalfItemsFromMineBlast(t);
  }
  return {
    causeOfDeath: suicide.causeOfDeath,
    fullLogSentence: suicide.fullLogSentence,
    skipKillerInsanity: true,
    returnLocation: suicide.returnLocation,
    returnedToArenaEvent: suicide.returnedToArenaEvent,
  };
}

type TeamAssistedSuicideOutcome =
  | { outcome: 'did_not_ask' }
  | {
      outcome: 'refused';
      ally: TributeState;
      isPartner: boolean;
      refusalSentence: string;
    }
  | {
      outcome: 'killed_by_ally';
      ally: TributeState;
      isPartner: boolean;
      causeOfDeath: string;
      fullLogSentence: string;
      skipKillerInsanity: boolean;
    };

function tryTeamAssistedSuicide(
  state: EngineState,
  t: TributeState,
  eligibleAllies: TributeState[]
): TeamAssistedSuicideOutcome {
  if (eligibleAllies.length === 0) return { outcome: 'did_not_ask' };
  // 50% chance a suicidal tribute on a team asks an ally (or their romantic partner) to kill them
  if (!rollChance(0.5)) return { outcome: 'did_not_ask' };

  const tp = getPronouns(t);
  const partnerInTeam = t.loverId
    ? eligibleAllies.find((m) => m.id === t.loverId)
    : undefined;
  const askedAlly = partnerInTeam ?? pickRandom(eligibleAllies);
  const isPartner = Boolean(partnerInTeam);
  const ap = getPronouns(askedAlly);
  const allyMorality = getEffectiveMorality(askedAlly);

  // "Good" romantic partners always refuse to kill their partner
  if (isPartner && allyMorality === 'good') {
    return {
      outcome: 'refused',
      ally: askedAlly,
      isPartner: true,
      refusalSentence: `Broken by madness, ${t.name} begs ${tp.poss} partner ${askedAlly.name} to kill ${tp.obj}, but ${askedAlly.name} refuses to end ${ap.poss} partner's life.`,
    };
  }

  // Persuasion check (based on CHA): halved for neutral romantic partners and non-partner good allies
  const basePersuade = getPersuasionProbability(
    t.cha,
    state.config.persuasionRateMultiplier
  );
  const checkChance =
    (isPartner && allyMorality === 'neutral') || (!isPartner && allyMorality === 'good')
      ? basePersuade * 0.5
      : basePersuade;

  if (!rollChance(checkChance)) {
    const roleLabel = isPartner ? 'partner' : 'ally';
    return {
      outcome: 'refused',
      ally: askedAlly,
      isPartner,
      refusalSentence: `Overwhelmed by madness, ${t.name} begs ${tp.poss} ${roleLabel} ${askedAlly.name} to kill ${tp.obj}, but fails to convince ${ap.obj}.`,
    };
  }

  recordSuccessfulPersuasion(t, `Persuaded ${askedAlly.name} to grant a mercy killing`);
  recordGoodDeedPerformed(askedAlly, `Granted ${t.name}'s mercy-kill request`);

  const wepSuffix =
    askedAlly.weaponId && askedAlly.weaponId !== 'fists'
      ? ` with ${formatWeaponWithArticle(askedAlly.weaponId)}`
      : '';
  const roleLabel = isPartner ? 'partner' : 'ally';
  const killSentence = isPartner
    ? allyMorality === 'evil'
      ? `Overwhelmed by madness, ${t.name} begs ${tp.poss} partner ${askedAlly.name} to kill ${tp.obj}. Persuaded by ${t.name}'s plea, ${askedAlly.name} agrees and ends ${t.name}'s life${wepSuffix}.`
      : `Overwhelmed by madness, ${t.name} begs ${tp.poss} partner ${askedAlly.name} to end ${tp.poss} suffering. Persuaded by ${t.name}'s plea, ${askedAlly.name} reluctantly grants ${tp.poss} request and kills ${tp.obj}${wepSuffix}.`
    : `Overwhelmed by madness, ${t.name} begs ${tp.poss} ${roleLabel} ${askedAlly.name} to kill ${tp.obj}. Persuaded by ${t.name}'s plea, ${askedAlly.name} fulfills ${tp.poss} request and ends ${tp.poss} life${wepSuffix}.`;

  return {
    outcome: 'killed_by_ally',
    ally: askedAlly,
    isPartner,
    causeOfDeath: `mercy-killed by ${askedAlly.name} at ${tp.poss} own request`,
    fullLogSentence: killSentence,
    // Partner already receives +2 grief insanity in killTribute; non-partner ally receives normal killer sanity roll
    skipKillerInsanity: isPartner,
  };
}

export function resolveSoleSurvivorCriticalInjury(
  state: EngineState,
  sole: TributeState,
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  const injLimit = state.config.criticalInjuryLimit;
  if (!sole.alive || injLimit === null) return sole.alive;
  if (sole.criticalInjuries.length < injLimit) {
    sole.pendingCriticalDeath = false;
    sole.pendingCriticalDeathIsSuicide = false;
    return true;
  }

  const lastInj = sole.criticalInjuries[sole.criticalInjuries.length - 1];
  const sp = getPronouns(sole);
  const wasSuicide = isInjuryDeathSuicide(lastInj);

  // 90% chance Gamemakers intervene in time with emergency medical treatment
  if (rollChance(0.9)) {
    sole.pendingCriticalDeath = false;
    sole.pendingCriticalDeathIsSuicide = false;
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: wasSuicide
        ? `As the sole surviving tribute, ${sole.name} is on the brink of taking ${sp.poss} own life—but the Gamemakers immediately halt the Games, rush emergency hovercraft medics into the arena, and restrain and sedate ${sole.name} in time to save ${sp.obj}!`
        : `As the sole surviving tribute, ${sole.name} is moments from dying of ${sp.poss} critical injuries—but the Gamemakers immediately halt the Games and rush ${sp.obj} into emergency medical treatment in time to save ${sp.poss} life!`,
      involvedIds: [sole.id],
    });
    return true;
  }

  // 10% chance Gamemakers fail to stop the Games in time -> dies from last injury like normal
  const resolved = resolveLastInjuryDeath(state, sole, lastInj);
  if (resolved.returnLocation) {
    sole.location = resolved.returnLocation;
  }
  logs.push({
    id: nextId('log'),
    category: 'medical',
    text: `The Gamemakers scramble to halt the Games and reach the sole surviving tribute, ${sole.name}, with emergency medical treatment—but they do not arrive in time. ${cap(resolved.fullLogSentence)}`,
    involvedIds: [sole.id],
  });
  killTribute(
    state,
    sole,
    resolved.causeOfDeath,
    phaseLabel,
    logs,
    resolved.killerId,
    resolved.skipKillerInsanity
  );
  if (resolved.isFriendlyFire && resolved.killerId) {
    applyFriendlyFireDeathGrudges(state, sole, resolved.killerId);
  }
  return false;
}

export function finalizePendingCriticalDeaths(
  state: EngineState,
  logs: LogEntry[],
  phaseLabel: string,
  locationFilter?: LocationId,
  onAlliesLoot?: (allies: TributeState[], fallen: TributeState[], targetLogs?: LogEntry[]) => void,
  logsByLocation?: Partial<Record<LocationId, LogEntry[]>>
): void {
  const injLimit = state.config.criticalInjuryLimit;
  if (injLimit === null) return;

  // Clear any stale pendingCriticalDeath flags where injuries dropped below limit (e.g. healed/cured)
  const allLiving = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t.alive);
  for (const t of allLiving) {
    if (t.pendingCriticalDeath && t.criticalInjuries.length < injLimit) {
      t.pendingCriticalDeath = false;
      t.pendingCriticalDeathIsSuicide = false;
    }
  }

  const allPendingDoomed = allLiving.filter(
    (t) => t.pendingCriticalDeath && t.criticalInjuries.length >= injLimit
  );
  const candidates = allPendingDoomed.filter(
    (t) => !locationFilter || t.location === locationFilter
  );
  if (candidates.length === 0) return;

  // Case 1: Only 1 living tribute remains and they have reached the critical injury limit
  // -> 90% Gamemaker emergency intervention to save them, 10% die before Games are halted
  if (allLiving.length === 1 && allPendingDoomed.length === 1) {
    const sole = allLiving[0];
    if (!locationFilter || sole.location === locationFilter) {
      const targetLogs = logsByLocation?.[sole.location] ?? logs;
      resolveSoleSurvivorCriticalInjury(state, sole, targetLogs, phaseLabel);
    }
    return;
  }

  // Case 2: More than 1 tribute remains, and ALL remaining tributes have uncured fatal critical injuries
  // -> they all die simultaneously and there is no victor
  if (allLiving.length > 1 && allPendingDoomed.length === allLiving.length) {
    for (const t of candidates) {
      if (!t.alive) continue;
      if (t.criticalInjuries.length < injLimit) {
        t.pendingCriticalDeath = false;
        t.pendingCriticalDeathIsSuicide = false;
        continue;
      }
      const origLoc = t.location;
      const targetLogs = logsByLocation?.[origLoc] ?? logs;
      const lastInj = t.criticalInjuries[t.criticalInjuries.length - 1];
      const resolved = resolveLastInjuryDeath(state, t, lastInj);
      if (resolved.returnLocation) {
        t.location = resolved.returnLocation;
      }
      targetLogs.push({
        id: nextId('log'),
        category: 'medical',
        text: cap(resolved.fullLogSentence),
        involvedIds: [t.id],
      });
      killTribute(
        state,
        t,
        resolved.causeOfDeath,
        phaseLabel,
        targetLogs,
        resolved.killerId,
        resolved.skipKillerInsanity
      );
      if (resolved.isFriendlyFire && resolved.killerId) {
        applyFriendlyFireDeathGrudges(state, t, resolved.killerId);
      }
    }
    return;
  }

  // Case 3: Normal resolution (at least one living tribute is not fatally incapacitated)
  for (const t of candidates) {
    if (!t.alive) continue;
    // One last check: if their injuries dropped below limit (e.g. healed/cured), clear pending state
    if (t.criticalInjuries.length < injLimit) {
      t.pendingCriticalDeath = false;
      t.pendingCriticalDeathIsSuicide = false;
      continue;
    }

    const origLoc = t.location;
    const targetLogs = logsByLocation?.[origLoc] ?? logs;
    const lastInj = t.criticalInjuries[t.criticalInjuries.length - 1];
    const survivingAllies = getTeamMembers(state, t.teamId).filter(
      (m) =>
        m.id !== t.id &&
        m.alive &&
        !isCriticallyIncapacitated(state, m) &&
        areTeammatesTogether(t, m)
    );

    if (isInjuryDeathSuicide(lastInj) && survivingAllies.length > 0 && !isCapitolSiegeMode(state)) {
      const assisted = tryTeamAssistedSuicide(state, t, survivingAllies);
      if (assisted.outcome === 'killed_by_ally') {
        targetLogs.push({
          id: nextId('log'),
          category: 'medical',
          text: assisted.fullLogSentence,
          involvedIds: [t.id, assisted.ally.id],
        });
        killTribute(
          state,
          t,
          assisted.causeOfDeath,
          phaseLabel,
          targetLogs,
          assisted.ally.id,
          assisted.skipKillerInsanity,
          'mercy_kill'
        );
        const aliveAllies = survivingAllies.filter((a) => a.alive);
        if (aliveAllies.length > 0 && onAlliesLoot) {
          onAlliesLoot(aliveAllies, [t], targetLogs);
        }
        continue;
      }

      if (assisted.outcome === 'refused') {
        const resolved = resolveLastInjuryDeath(state, t, lastInj);
        if (resolved.returnLocation) {
          t.location = resolved.returnLocation;
        }
        targetLogs.push({
          id: nextId('log'),
          category: 'medical',
          text: `${assisted.refusalSentence} ${cap(resolved.fullLogSentence)}`,
          involvedIds: [t.id, assisted.ally.id],
        });
        killTribute(
          state,
          t,
          resolved.causeOfDeath,
          phaseLabel,
          targetLogs,
          resolved.killerId,
          resolved.skipKillerInsanity
        );
        if (resolved.isFriendlyFire && resolved.killerId) {
          applyFriendlyFireDeathGrudges(state, t, resolved.killerId);
        }
        const aliveAllies = survivingAllies.filter((a) => a.alive);
        if (aliveAllies.length > 0 && onAlliesLoot && !resolved.returnedToArenaEvent) {
          onAlliesLoot(aliveAllies, [t], targetLogs);
        }
        continue;
      }
    }

    const resolved = resolveLastInjuryDeath(state, t, lastInj);

    if (resolved.returnLocation) {
      t.location = resolved.returnLocation;
    }

    targetLogs.push({
      id: nextId('log'),
      category: 'medical',
      text: cap(resolved.fullLogSentence),
      involvedIds: [t.id],
    });

    killTribute(
      state,
      t,
      resolved.causeOfDeath,
      phaseLabel,
      targetLogs,
      resolved.killerId,
      resolved.skipKillerInsanity
    );
    if (resolved.isFriendlyFire && resolved.killerId) {
      applyFriendlyFireDeathGrudges(state, t, resolved.killerId);
    }

    const aliveAllies = survivingAllies.filter((a) => a.alive);
    if (aliveAllies.length > 0 && onAlliesLoot && !resolved.returnedToArenaEvent) {
      onAlliesLoot(aliveAllies, [t], targetLogs);
    }
  }
}

export function tryBandageWound(
  state: EngineState,
  t: TributeState,
  wound: CriticalInjury,
  logs: LogEntry[],
  phaseLabel?: string
): boolean {
  if (wound.isBandaged) return true;
  const partName = wound.bodyPart;
  const tpPoss = getPronouns(t).poss;
  if (t.bandages > 0) {
    t.bandages -= 1;
    wound.isBandaged = true;
    if (hasEvolvingTrait(t, 'field_medic')) wound.treatedByFieldMedic = true;
    const baseText = `${t.name} wraps ${tpPoss} ${partName} wound with bandages.`;
    const alreadyLoggedSame = logs.some((l) => l.text === baseText);
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: alreadyLoggedSame
        ? `${t.name} wraps another ${partName} wound with bandages.`
        : baseText,
      involvedIds: [t.id],
    });
    recordBandageApplied(state, t, logs);
    return true;
  }
  if (t.medicinalHerbs > 0) {
    t.medicinalHerbs -= 1;
    wound.isBandaged = true;
    if (hasEvolvingTrait(t, 'field_medic')) wound.treatedByFieldMedic = true;
    const baseHerbText = `${t.name} applies medicinal herbs to dress ${tpPoss} ${partName} wound.`;
    const alreadyLoggedSameHerb = logs.some((l) => l.text === baseHerbText);
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: alreadyLoggedSameHerb
        ? `${t.name} applies medicinal herbs to dress another ${partName} wound.`
        : baseHerbText,
      involvedIds: [t.id],
    });
    recordBandageApplied(state, t, logs);
    return true;
  }
  const teammateNeedsBandages = (m: TributeState): boolean =>
    m.criticalInjuries.some((c) => c.kind === 'wound' && !c.isBandaged);

  const bandageTeammates = getTeamMembers(state, t.teamId).filter(
    (m) => m.id !== t.id && (m.bandages > 0 || m.medicinalHerbs > 0) && !teammateNeedsBandages(m)
  );
  const req = requestSupplyFromTeammates(
    state,
    t,
    bandageTeammates,
    'bandages',
    logs,
    phaseLabel
  );
  if (req) {
    const usedBandage = req.helper.bandages > 0;
    if (usedBandage) req.helper.bandages -= 1;
    else req.helper.medicinalHerbs -= 1;
    wound.isBandaged = true;
    if (hasEvolvingTrait(req.helper, 'field_medic')) {
      wound.treatedByFieldMedic = true;
    }
    if (req.wasVoluntary) {
      recordGoodDeed(
        req.helper,
        t,
        state,
        `bandaging ${getPronouns(t).poss} ${partName} wound`
      );
      if (hasEvolvingTrait(req.helper, 'field_medic')) {
        // Field Medic builds extra ally loyalty when dressing teammates' wounds
        req.helper.goodDeedsToward[t.id] = (req.helper.goodDeedsToward[t.id] ?? 0) + 1;
        req.helper.permanentGoodDeedsToward[t.id] =
          (req.helper.permanentGoodDeedsToward[t.id] ?? 0) + 1;
      }
    }
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: req.handoverNote
        ? `${req.handoverNote} ${t.name} dresses ${getPronouns(t).poss} ${partName} wound.`
        : usedBandage
        ? `${req.helper.name} uses ${getPronouns(req.helper).poss} spare bandages to dress ${t.name}'s ${partName} wound.`
        : `${req.helper.name} applies ${getPronouns(req.helper).poss} spare medicinal herbs to dress ${t.name}'s ${partName} wound.`,
      involvedIds: [req.helper.id, t.id],
    });
    recordBandageApplied(state, req.helper, logs);
    if (req.helper.loverId === t.id && t.loverId === req.helper.id && req.helper.alive) {
      awardSponsorSpotlight(
        state,
        req.helper,
        `${req.helper.name} tenderly treats ${getPronouns(req.helper).poss} romantic partner ${t.name}'s ${partName} wound.`,
        logs,
        [t.id],
        1
      );
    }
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
  skipImmediateTreatment = false
): boolean {
  if (!victim.alive) return false;

  // Halo Ring: Energy shields & Overshields shatter to prevent physical wounds in the first place
  // (never while fighting inside a vehicle, and never double-blocking vehicle explosion downgrade wounds).
  if (
    state.config.arenaThemeId === 'halo_ring' &&
    injury.kind === 'wound' &&
    !isTributeFightingInHaloVehicle(state, victim) &&
    !/explod|explosion|wreck|vehicle/i.test(injury.causedByName ?? '')
  ) {
    const hasMjolnir = victim.armorId === 'halo_mjolnir_plate';
    const bs = victim.biomeState ?? (hasMjolnir ? ensureHaloTributeState(victim) : undefined);
    if (bs) {
      let shieldLabel: string | null = null;
      if (bs.haloOvershield) {
        bs.haloOvershield = false;
        shieldLabel = 'Halo Overshield';
      } else if (bs.energyShieldUp || (hasMjolnir && bs.energyShieldUp !== false)) {
        bs.energyShieldUp = false;
        shieldLabel = hasMjolnir ? 'MJOLNIR Energy Shield' : 'Energy Shield';
      }
      if (shieldLabel) {
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text: `ENERGY SHIELD FLARES! ${victim.name}'s ${shieldLabel} flares brilliantly and shatters into recharge, preventing ${injury.woundType ? `a ${injury.woundType}` : 'an injury'}!`,
          involvedIds: [victim.id],
        });
        return false;
      }
    }
  }

  // Star Trek: Personal Forcefield Emitter shatters to prevent physical wounds in the first place!
  if (
    state.config.arenaThemeId === 'star_trek_enterprise' &&
    tryStarTrekForcefieldInjuryPrevent(
      victim,
      injury.kind,
      injury.woundType,
      logs,
      () => nextId('log')
    )
  ) {
    return false;
  }

  if (!injury.phaseLabel) {
    injury.phaseLabel = phaseLabel;
  }
  if (injury.causedById && !injury.causedByName) {
    injury.causedByName = state.tributes[injury.causedById]?.name;
  }

  const injuryDetail = formatCriticalInjuryDetail(state, injury);
  victim.stats.receivedCriticalInjuries.push(injuryDetail);
  if (injury.kind === 'wound' || injury.kind === 'poison') {
    if (injury.causedById && injury.causedById !== victim.id) {
      if (!victim.woundedByIds) victim.woundedByIds = [];
      if (!victim.woundedByIds.includes(injury.causedById)) {
        victim.woundedByIds.push(injury.causedById);
      }
    }
  }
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

  // 4th critical injury (already at or above limit): instant death!
  if (injLimit !== null && victim.criticalInjuries.length >= injLimit) {
    victim.criticalInjuries.push(injury);
    const resolved = resolveLastInjuryDeath(state, victim, injury);
    if (resolved.returnLocation) {
      victim.location = resolved.returnLocation;
    }
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text:
        injury.kind === 'insanity' && resolved.returnedToArenaEvent
          ? cap(resolved.fullLogSentence)
          : `Already critically incapacitated, ${victim.name} cannot survive another blow—${resolved.fullLogSentence}`,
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
    if (resolved.isFriendlyFire && resolved.killerId) {
      applyFriendlyFireDeathGrudges(state, victim, resolved.killerId);
    }
    return false;
  }

  const wasAlreadyPendingCriticalDeath = Boolean(victim.pendingCriticalDeath);
  victim.criticalInjuries.push(injury);
  victim.survivedEventOrInjuryThisPhase = true;
  recalculateStats(state, victim);
  // Immediately refresh the most recent log entry announcing this injury so the Tribute Card shows it right away!
  refreshRecentLogSnapshots(state, logs, [victim.id], 4);

  const deferImmediate =
    skipImmediateTreatment || Boolean(state.deferImmediateMedicalTreatment);

  if (!deferImmediate) {
    if (injury.kind === 'wound') {
      tryBandageWound(state, victim, injury, logs, phaseLabel);
    } else if (injury.kind === 'poison') {
      tryTreatPoisonWithOintment(state, victim, logs, phaseLabel);
    } else if (injury.kind === 'illness' || injury.kind === 'infection') {
      tryTreatIllnessOrInfectionWithAntibiotics(state, victim, logs, phaseLabel);
    }
  }

  // If this brought them to the critical injury limit (e.g. 3rd injury):
  if (injLimit !== null && victim.criticalInjuries.length >= injLimit) {
    if (!deferImmediate) {
      // Try any other available cure (e.g. antipsychotics/ointment/antibiotics) to save them!
      tryTreatAllCriticalInjuriesImmediate(state, [victim], logs, phaseLabel);
    }
    if (victim.alive && victim.criticalInjuries.length >= injLimit) {
      syncPendingCriticalDeath(state, victim);
      if (!wasAlreadyPendingCriticalDeath) {
        const limitLabel =
          injLimit === 1
            ? 'a fatal critical injury'
            : injLimit === 3
            ? 'a third critical injury'
            : `critical injury #${injLimit}`;
        if (victim.pendingCriticalDeathIsSuicide) {
          const vp = getPronouns(victim);
          logs.push({
            id: nextId('log'),
            category: 'medical',
            text: pickRandom([
              `Overwhelmed by ${limitLabel}, ${victim.name} suffers a complete mental break, curling into a ball on the ground and shutting down completely, unable to fight any further.`,
              `Pushed past ${vp.poss} breaking point by ${limitLabel}, ${victim.name} has a total mental breakdown, dropping to the dirt in a tight ball and refusing to participate in the fight any longer.`,
              `Shattered by ${limitLabel}, ${victim.name} breaks down completely, curling up on the ground in despair and shutting out everything around ${vp.obj}.`,
            ]),
            involvedIds: [victim.id],
          });
        } else {
          const baseCollapseText = `Stricken with ${limitLabel}, ${victim.name} collapses, critically incapacitated and clinging to life.`;
          const alreadyCollapsed = logs.some((l) => l.text === baseCollapseText);
          logs.push({
            id: nextId('log'),
            category: 'medical',
            text: alreadyCollapsed
              ? `Stricken again with ${limitLabel}, ${victim.name} collapses once more, critically incapacitated and clinging to life.`
              : baseCollapseText,
            involvedIds: [victim.id],
          });
        }
      }
      return victim.alive;
    }
  }

  // Check if INT drop affected traps (only if still active)
  if (victim.alive && !isCriticallyIncapacitated(state, victim)) {
    syncTrapOnStatChange(state, victim, logs, phaseLabel);
    if (!victim.alive) return false;
  }

  // 50% chance of +1 insanity for illness, infection, wound, starvation, dehydration, poison
  if (
    victim.alive &&
    !isCriticallyIncapacitated(state, victim) &&
    (injury.kind === 'illness' ||
      injury.kind === 'infection' ||
      injury.kind === 'wound' ||
      injury.kind === 'starvation' ||
      injury.kind === 'dehydration' ||
      injury.kind === 'poison')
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
          : injury.kind === 'poison'
          ? `The ${getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName} poison wracking ${victim.name}'s body shakes ${getPronouns(victim).poss} sanity`
          : `Severe dehydration clouds ${victim.name}'s mind`;
      // If this was their 2nd critical injury (i.e. 1 away from limit), tag any resulting insanity
      // so a 3rd-injury death reflects this triggering injury rather than suicide!
      const isTriggeringSecondInjury =
        injLimit !== null && victim.criticalInjuries.length === injLimit - 1;
      const triggerSnapshot = isTriggeringSecondInjury
        ? {
            kind: injury.kind,
            illnessSubtype: injury.illnessSubtype,
            woundType: injury.woundType,
            bodyPart: injury.bodyPart,
            isBlunt: injury.isBlunt,
            causedById: injury.causedById,
            causedByName: injury.causedByName,
            isFriendlyFire: injury.isFriendlyFire,
          }
        : undefined;
      addInsanityPoints(
        state,
        victim,
        1,
        customInsanityReason ?? defaultReason,
        logs,
        phaseLabel,
        triggerSnapshot,
        deferImmediate
      );
    }
  }

  return victim.alive;
}

const STAT_DISPLAY_NAMES: Record<StatKey, string> = {
  str: 'Strength',
  dex: 'Dexterity',
  int: 'Intelligence',
  cha: 'Charisma',
};

export function tryApplyPoisonFromWeaponWound(
  state: EngineState,
  attacker: TributeState,
  victim: TributeState,
  logs: LogEntry[],
  phaseLabel: string
): boolean {
  if (!victim.alive) return false;

  const attWep = WEAPONS[attacker.weaponId];
  const trait = attWep?.biomeTrait;
  const vp = getPronouns(victim);

  // Non-classic biome weapon post-hit mechanical traits
  if (trait) {
    const latestWound = [...victim.criticalInjuries]
      .reverse()
      .find((c) => c.kind === 'wound' && c.causedById === attacker.id);

    if (trait === 'bleed' || trait === 'salt_sting') {
      if (latestWound && typeof latestWound.daysRemaining === 'number') {
        latestWound.daysRemaining += 1;
        if (trait === 'bleed') {
          latestWound.halfDaysUnbandaged = Math.max(latestWound.halfDaysUnbandaged ?? 0, 1);
        }
      }
    } else if (trait === 'infection_risk') {
      if (latestWound) {
        latestWound.halfDaysUnbandaged = Math.max(latestWound.halfDaysUnbandaged ?? 0, 2);
      }
    } else if (trait === 'sunder') {
      const defTier = ARMORS[victim.armorId]?.tier ?? 0;
      if (defTier >= 1 && rollChance(0.35)) {
        const prevArmorName = ARMORS[victim.armorId]?.name.toLowerCase() ?? 'armor';
        const nextArmorId =
          defTier === 1
            ? 'none'
            : getBiomeArmorIdForTier(defTier - 1, state.config.arenaThemeId);
        victim.armorId = nextArmorId;
        logs.push({
          id: nextId('log'),
          category: 'combat',
          text:
            nextArmorId === 'none'
              ? `${attacker.name}'s ${attWep.name.toLowerCase()} shatters ${victim.name}'s ${prevArmorName} completely!`
              : `${attacker.name}'s ${attWep.name.toLowerCase()} sunders ${victim.name}'s ${prevArmorName}, downgrading ${vp.obj} to ${ARMORS[nextArmorId].name.toLowerCase()}!`,
          involvedIds: [attacker.id, victim.id],
        });
      }
    } else if (trait === 'burn' && rollChance(0.26)) {
      logs.push({
        id: nextId('log'),
        category: 'combat',
        text: `The superheated edge of ${attacker.name}'s ${attWep.name.toLowerCase()} sears a blistering burn across ${victim.name}'s ${latestWound?.bodyPart ?? 'stomach'}!`,
        involvedIds: [attacker.id, victim.id],
      });
      if (latestWound) {
        latestWound.woundType = 'burn';
        if (typeof latestWound.daysRemaining === 'number') latestWound.daysRemaining += 1;
      }
    } else if (trait === 'chill' && rollChance(0.24)) {
      const alreadyHypo = victim.criticalInjuries.some(
        (c) => c.kind === 'illness' && c.illnessSubtype === 'hypothermia'
      );
      if (!alreadyHypo) {
        logs.push({
          id: nextId('log'),
          category: 'medical',
          text: `The biting cold of ${attacker.name}'s ${attWep.name.toLowerCase()} sends violent shivers through ${victim.name}, triggering hypothermia!`,
          involvedIds: [attacker.id, victim.id],
        });
        const survived = applyCriticalInjury(
          state,
          victim,
          {
            id: nextId('inj'),
            kind: 'illness',
            illnessSubtype: 'hypothermia',
            daysRemaining: 2,
            causedById: attacker.id,
            causedByName: attacker.name,
          },
          logs,
          phaseLabel
        );
        if (!survived) return false;
      }
    } else if (trait === 'echo_disorient' && rollChance(0.28)) {
      victim.insanityPoints += 2;
      logs.push({
        id: nextId('log'),
        category: 'medical',
        text:
          attWep.id === 'shrek_pied_flute'
            ? `The hypnotic fairy-tale reel from ${attacker.name}'s Pied Piper's Enchanted Flute sends ${victim.name} staggering in a dizzy, muddled trance!`
            : `The resonant shockwave from ${attacker.name}'s ${attWep.name.toLowerCase()} rings through ${victim.name}'s skull, leaving ${vp.obj} badly disoriented!`,
        involvedIds: [attacker.id, victim.id],
      });
    } else if (trait === 'venom' && !attacker.weaponPoisoned && rollChance(0.30)) {
      const penalties = rollPoisonStatPenalties();
      logs.push({
        id: nextId('log'),
        category: 'medical',
        text: `Innate toxin from ${attacker.name}'s ${attWep.name.toLowerCase()} floods ${victim.name}'s bloodstream (-1 ${STAT_DISPLAY_NAMES[penalties[0]]}, -1 ${STAT_DISPLAY_NAMES[penalties[1]]})!`,
        involvedIds: [attacker.id, victim.id],
      });
      const survived = applyCriticalInjury(
        state,
        victim,
        {
          id: nextId('inj'),
          kind: 'poison',
          causedById: attacker.id,
          causedByName: attacker.name,
          daysRemaining: getPoisonDuration(victim.initialStr),
          poisonStatPenalties: penalties,
        },
        logs,
        phaseLabel
      );
      if (!survived) return false;
    }
  }

  if (!victim.alive || !attacker.weaponPoisoned) return false;
  if (!rollChance(0.25)) return false;

  attacker.stats.poisonedWithNightlock = true;
  const penalties = rollPoisonStatPenalties();
  const poisonShort = getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName;
  logs.push({
    id: nextId('log'),
    category: 'medical',
    text: pickRandom([
      `${cap(poisonShort)} poison from ${attacker.name}'s blade seeps into ${victim.name}'s wound, poisoning ${vp.obj} (-1 ${STAT_DISPLAY_NAMES[penalties[0]]}, -1 ${STAT_DISPLAY_NAMES[penalties[1]]}).`,
      `${victim.name} convulses as the ${poisonShort} coating on ${attacker.name}'s weapon enters ${vp.poss} bloodstream (-1 ${STAT_DISPLAY_NAMES[penalties[0]]}, -1 ${STAT_DISPLAY_NAMES[penalties[1]]}).`,
      `The venom-coated strike from ${attacker.name} leaves ${victim.name} critically poisoned (-1 ${STAT_DISPLAY_NAMES[penalties[0]]}, -1 ${STAT_DISPLAY_NAMES[penalties[1]]}).`,
    ]),
    involvedIds: [attacker.id, victim.id],
  });

  return applyCriticalInjury(
    state,
    victim,
    {
      id: nextId('inj'),
      kind: 'poison',
      causedById: attacker.id,
      causedByName: attacker.name,
      daysRemaining: getPoisonDuration(victim.initialStr),
      poisonStatPenalties: penalties,
    },
    logs,
    phaseLabel
  );
}

export function inflictBlowdartPoisonInjury(
  state: EngineState,
  attacker: TributeState,
  victim: TributeState,
  logs: LogEntry[],
  phaseLabel: string,
  suppressDeathLog = false
): boolean {
  if (!victim.alive) return false;
  attacker.stats.poisonedWithNightlock = true;
  const penalties = rollPoisonStatPenalties();
  const vp = getPronouns(victim);
  const poisonShort = getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName;
  logs.push({
    id: nextId('log'),
    category: 'medical',
    text: pickRandom([
      `The ${poisonShort}-laced dart from ${attacker.name}'s blowdart gun floods ${victim.name}'s veins with poison (-1 ${STAT_DISPLAY_NAMES[penalties[0]]}, -1 ${STAT_DISPLAY_NAMES[penalties[1]]}).`,
      `${victim.name} reels as ${poisonShort} toxin from ${attacker.name}'s blowdart takes hold (-1 ${STAT_DISPLAY_NAMES[penalties[0]]}, -1 ${STAT_DISPLAY_NAMES[penalties[1]]}).`,
      `Instead of a bleeding wound, ${attacker.name}'s blowdart leaves ${victim.name} critically poisoned (-1 ${STAT_DISPLAY_NAMES[penalties[0]]}, -1 ${STAT_DISPLAY_NAMES[penalties[1]]}), weakening ${vp.obj} fast.`,
    ]),
    involvedIds: [attacker.id, victim.id],
  });

  return applyCriticalInjury(
    state,
    victim,
    {
      id: nextId('inj'),
      kind: 'poison',
      causedById: attacker.id,
      causedByName: attacker.name,
      daysRemaining: getPoisonDuration(victim.initialStr),
      poisonStatPenalties: penalties,
    },
    logs,
    phaseLabel,
    undefined,
    suppressDeathLog
  );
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

    // Try treating all treatable critical injuries immediately (bandages, ointment, antibiotics, antipsychotics)
    tryTreatAllCriticalInjuriesImmediate(state, [t], logs, phaseLabel);
    if (!t.alive) continue;

    const healedIds: string[] = [];
    const newInfections: CriticalInjury[] = [];
    const healingEnabled = state.config.healingCriticalInjuriesEnabled;

    const hasFieldMedicSupport =
      hasEvolvingTrait(t, 'field_medic') ||
      getTeamMembers(state, t.teamId).some((m) => m.alive && hasEvolvingTrait(m, 'field_medic'));

    for (const inj of t.criticalInjuries) {
      if (inj.kind === 'wound') {
        if (healingEnabled) {
          const healStep = inj.isBandaged
            ? inj.treatedByFieldMedic || hasEvolvingTrait(t, 'field_medic')
              ? 1.5
              : 1.0
            : 0.5;
          const remaining = (inj.daysRemaining ?? getWoundDuration(t.initialStr)) - healStep;
          if (remaining <= 0) {
            // Wound heals on this half-day -> NO infection roll on the half-day it finishes healing
            healedIds.push(inj.id);
            const woundDesc = inj.woundType ?? 'wound';
            const partDesc = inj.bodyPart === 'stomach' ? 'torso' : inj.bodyPart;
            const isPluralWound = /\b(ribs|lacerations|cuts|burns|wounds|bruises)\b/i.test(woundDesc);
            const alreadySpecifiesBodyPart = /\bribs\b/i.test(woundDesc) && partDesc === 'torso';
            const poss = getPronouns(t).poss;
            const locSuffix = alreadySpecifiesBodyPart ? '' : ` on ${poss} ${partDesc}`;
            logs.push({
              id: nextId('log'),
              category: 'medical',
              text: pickRandom([
                `${t.name}'s ${woundDesc}${locSuffix} ${isPluralWound ? 'have' : 'has'} fully healed.`,
                alreadySpecifiesBodyPart
                  ? `${t.name}'s ${woundDesc} finally ${isPluralWound ? 'mend and heal' : 'closes up and heals'} cleanly.`
                  : `The ${woundDesc} on ${t.name}'s ${partDesc} finally ${isPluralWound ? 'mend and heal' : 'closes up and heals'} cleanly.`,
                `${t.name} regains full strength as ${alreadySpecifiesBodyPart ? `${poss} ${woundDesc}` : `the ${woundDesc} on ${poss} ${partDesc}`} ${isPluralWound ? 'finish' : 'finishes'} healing.`,
              ]),
              involvedIds: [t.id],
            });
          } else {
            inj.daysRemaining = remaining;
            if (!inj.isBandaged) {
              const halfDays = inj.halfDaysUnbandaged ?? 0;
              const infSev = state.config.infectionBleedingSeverity ?? 'normal';
              const infMult =
                infSev === 'off' ? 0 : infSev === 'mild' ? 0.5 : infSev === 'lethal' ? 2.0 : 1;
              const infectionChance = halfDays * 0.01 * (hasFieldMedicSupport ? 0.5 : 1) * infMult;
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
                  isFriendlyFire: inj.isFriendlyFire,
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
          const infSev = state.config.infectionBleedingSeverity ?? 'normal';
          const infMult =
            infSev === 'off' ? 0 : infSev === 'mild' ? 0.5 : infSev === 'lethal' ? 2.0 : 1;
          const infectionChance = halfDays * 0.01 * (hasFieldMedicSupport ? 0.5 : 1) * infMult;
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
              isFriendlyFire: inj.isFriendlyFire,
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
      } else if (healingEnabled && inj.kind === 'poison') {
        const remaining = (inj.daysRemaining ?? getPoisonDuration(t.initialStr)) - 0.5;
        if (remaining <= 0) {
          healedIds.push(inj.id);
          const poisonShort = getArenaTheme(state.config.arenaThemeId).hazards.poisonShortName;
          logs.push({
            id: nextId('log'),
            category: 'medical',
            text: pickRandom([
              `${t.name}'s body finally purges the last of the ${poisonShort} poison.`,
              `${t.name} recovers from the ${poisonShort} poison.`,
              `The lingering ${poisonShort} poison clears from ${t.name}'s system.`,
            ]),
            involvedIds: [t.id],
          });
        } else {
          inj.daysRemaining = remaining;
        }
      }
    }

    if (healedIds.length > 0) {
      t.criticalInjuries = t.criticalInjuries.filter((c) => !healedIds.includes(c.id));
      recalculateStats(state, t);
      syncPendingCriticalDeath(state, t);
      syncTrapOnStatChange(state, t, logs, phaseLabel);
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
  logs: LogEntry[],
  forceAttempt = false,
  isRainingNight = false,
  isSnowingNight = false,
  arenaThemeId: string = 'classic'
): boolean {
  const living = members.filter((m) => m.alive);
  if (living.length === 0) return false;

  // Water filter automatically purifies water for the entire party
  const filterOwner = living.find((m) => m.hasWaterFilter);
  if (filterOwner && living.some((m) => m.untreatedWater > 0)) {
    purifyPartyWaterIfFiltered(living);
    const filterText =
      living.length === 1
        ? `${filterOwner.name} runs ${getPronouns(filterOwner).poss} collected water through ${getPronouns(filterOwner).poss} water filter.`
        : `${filterOwner.name} filters the team's collected water clean using ${getPronouns(filterOwner).poss} water filter.`;
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: filterText,
      involvedIds: living.map((m) => m.id),
      isRoutineSustenance: true,
    });
  }

  const needsTreatment = living.some((m) => m.untreatedFood > 0 || m.untreatedWater > 0);
  if (!needsTreatment && !forceAttempt) return false;

  // Enclosed / climate-controlled / spacefaring arenas skip outdoor firewood campfires.
  const biomeId = arenaThemeId;
  const isEnclosedNoCampfire =
    biomeId === 'star_trek_enterprise' ||
    biomeId === 'fnaf_pizzeria' ||
    biomeId === 'alcatraz_prison' ||
    biomeId === 'abandoned_subway' ||
    biomeId === 'matrix_construct' ||
    biomeId === 'green_lantern_oa';
  if (isEnclosedNoCampfire) {
    if (needsTreatment) {
      for (const m of living) {
        m.treatedFood += m.untreatedFood;
        m.untreatedFood = 0;
        m.untreatedGrooslingFood = 0;
        m.treatedWater += m.untreatedWater;
        m.untreatedWater = 0;
      }
      if (getArenaTheme(biomeId).scarcity.needsMode !== 'abundant_automated') {
        const names = formatTributeNames(living);
        const indoorPrep =
          biomeId === 'fnaf_pizzeria'
            ? 'warm up scavenged kitchen rations and seal clean drinks from the back-room counter'
            : biomeId === 'alcatraz_prison'
            ? 'prepare scavenged mess-hall rations and boil water using a prison utility heater'
            : biomeId === 'abandoned_subway'
            ? 'heat canned rations over a scavenged pocket stove in a dry service alcove'
            : 'prepare sealed rations and clean drinking supplies in a sheltered room';
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text:
            living.length === 1
              ? `${names} uses an indoor shelter to ${indoorPrep.replace(/^warm /, 'warm ').replace(/^prepare /, 'prepare ')}.`
              : `${names} ${indoorPrep}.`,
          involvedIds: living.map((m) => m.id),
          isRoutineSustenance: true,
        });
      }
    }
    return false;
  }

  const getGuaranteedFireStarter = (t: TributeState): string | null => {
    const wep = WEAPONS[t.weaponId];
    if (wep && t.weaponId !== 'fists') {
      if (
        wep.biomeTrait === 'burn' ||
        /lightsaber|darksaber|saberstaff|crossguard|blaster|phaser|disruptor|flamethrower|flame|plasma|laser|thermal|shishkebab|pyro|incinerat|melta|volcanic|flare gun|magma|solar|torch|fire/i.test(
          wep.name
        )
      ) {
        return wep.name.toLowerCase();
      }
    }
    const firePowerRegex =
      /pyro|fire|flame|human torch|phoenix|heat vision|solar|plasma|magma|inferno|sunfire|hellfire/i;
    const matchedPower = [t.powerName, t.secondaryPowerName].find(
      (pName): pName is string => Boolean(pName && firePowerRegex.test(pName))
    );
    if (matchedPower) {
      return `${matchedPower} power`;
    }
    return null;
  };

  // Every living member rolls to start a fire using their own INT; any success starts the fire.
  // Carrying an energy/fire weapon (lightsaber, blaster, phaser, flamethrower, etc.) or fire power guarantees ignition even in rain/snow!
  const guaranteedMembers = living
    .map((m) => ({ member: m, starterTool: getGuaranteedFireStarter(m) }))
    .filter((x): x is { member: TributeState; starterTool: string } => Boolean(x.starterTool));

  const succeededMembers: TributeState[] = [];
  let guaranteedStarterUsed: { member: TributeState; starterTool: string } | null = null;
  if (guaranteedMembers.length > 0) {
    guaranteedStarterUsed = pickRandom(guaranteedMembers);
    succeededMembers.push(guaranteedStarterUsed.member);
  } else {
    for (const m of living) {
      let memberFireChance = m.int <= -1 ? 0 : Math.min(1, 0.2 + m.int * 0.2);
      if (isRainingNight) {
        memberFireChance *= 0.5;
      }
      if (rollChance(memberFireChance)) {
        succeededMembers.push(m);
      }
    }
  }

  if (succeededMembers.length > 0) {
    const starter = guaranteedStarterUsed ? guaranteedStarterUsed.member : pickRandom(succeededMembers);
    recordFireStarted(starter);
    const hadUntreatedSupplies = needsTreatment;
    for (const m of living) {
      m.treatedFood += m.untreatedFood;
      m.untreatedFood = 0;
      m.untreatedGrooslingFood = 0;
      m.treatedWater += m.untreatedWater;
      m.untreatedWater = 0;
    }
    const actorText =
      guaranteedStarterUsed
        ? (() => {
            const sp = getPronouns(starter);
            const tool = guaranteedStarterUsed.starterTool;
            if (living.length === 1) {
              if (!hadUntreatedSupplies && forceAttempt) {
                return `${starter.name} effortlessly ignites a roaring campfire with ${sp.poss} ${tool} to stave off the freezing night.`;
              }
              return `${starter.name} effortlessly lights a fire using ${sp.poss} ${tool}, cooking ${sp.poss} rations and boiling water safe to drink.`;
            }
            const names = formatTributeNames(living);
            if (!hadUntreatedSupplies && forceAttempt) {
              return `${starter.name} effortlessly ignites a warming blaze with ${sp.poss} ${tool}, shielding ${names} from the bitter freeze.`;
            }
            return `${starter.name} instantly lights a campfire using ${sp.poss} ${tool}, letting ${names} cook their rations and purify water.`;
          })()
        : living.length === 1
        ? (() => {
            const p = getPronouns(living[0]);
            if (!hadUntreatedSupplies && forceAttempt) {
              return pickRandom([
                `${living[0].name} sparks a campfire to stave off the freezing night air.`,
                `Shivering in the bitter cold, ${living[0].name} manages to build a warming fire.`,
                `${living[0].name} coaxes dry kindling into a bright campfire to survive the freeze.`,
              ]);
            }
            return pickRandom([
              `${living[0].name} builds a fire and purifies ${p.poss} food and water.`,
              `${living[0].name} sparks a small campfire, cooking ${p.poss} rations and boiling water clean.`,
              `Coaxing flames from dry kindling, ${living[0].name} safely treats ${p.poss} food and water.`,
              `${living[0].name} gets a fire burning and spends time cooking meat and sterilizing water.`,
            ]);
          })()
        : (() => {
            const names = formatTributeNames(living);
            if (!hadUntreatedSupplies && forceAttempt) {
              return pickRandom([
                `${names} huddle together as ${starter.name} gets a warming campfire blazing against the freeze.`,
                `${starter.name} manages to ignite a campfire, shielding ${names} from the bitter cold.`,
                `${names} build a fire to endure the freezing night.`,
              ]);
            }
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
      isRoutineSustenance: !forceAttempt,
    });
    return true;
  } else {
    const actorText =
      living.length === 1
        ? (() => {
            const p = getPronouns(living[0]);
            if (!needsTreatment && forceAttempt) {
              return pickRandom([
                `${living[0].name} desperately tries to start a fire against the freezing cold, but fails.`,
                `With numb fingers, ${living[0].name} cannot get a fire lit to ward off the freeze.`,
              ]);
            }
            if (isRainingNight) {
              return isSnowingNight
                ? pickRandom([
                    `With heavy night snow dampening the kindling, ${living[0].name} tries to start a fire to treat ${p.poss} supplies, but it won't catch.`,
                    `${living[0].name} struggles against the falling snow and fails to get a campfire started.`,
                  ])
                : pickRandom([
                    `Soaked by the night rain, ${living[0].name} tries to start a fire to treat ${p.poss} supplies, but the wet wood won't catch.`,
                    `${living[0].name} struggles in the rain and fails to get a campfire started.`,
                  ]);
            }
            return pickRandom([
              `${living[0].name} tries to start a fire to purify supplies, but fails.`,
              `${living[0].name} struggles with damp kindling and cannot get a fire lit.`,
              `No matter how hard ${living[0].name} tries, ${p.subj} cannot spark a fire to treat ${p.poss} supplies.`,
              `${living[0].name} gives up on starting a campfire after the sparks refuse to catch.`,
            ]);
          })()
        : (() => {
            const names = formatTributeNames(living);
            if (!needsTreatment && forceAttempt) {
              return pickRandom([
                `${names} try in turn to start a fire against the bitter cold, but none succeed.`,
                `Despite everyone's efforts, ${names} fail to light a fire on the freezing night.`,
              ]);
            }
            if (isRainingNight) {
              return isSnowingNight
                ? pickRandom([
                    `With drifting night snow smothering their tinder, ${names} fail to get a fire going to treat their supplies.`,
                    `${names} struggle against the falling snow and cannot light a campfire tonight.`,
                  ])
                : pickRandom([
                    `With the night rain soaking everything, ${names} fail to get a fire going to treat their supplies.`,
                    `${names} struggle against the rain and cannot light a campfire tonight.`,
                  ]);
            }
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
      isRoutineSustenance: !forceAttempt,
    });
    return false;
  }
}

function transferSurplusFood(donor: TributeState, needy: TributeState, maxGive: number): number {
  let toGive = maxGive;
  let actuallyGiven = 0;

  if (toGive > 0 && donor.treatedFood > 0) {
    const take = Math.min(toGive, donor.treatedFood);
    const added = addFoodToTribute(needy, take, true, false);
    donor.treatedFood -= added;
    toGive -= added;
    actuallyGiven += added;
  }
  if (toGive > 0 && donor.untreatedFood > 0) {
    const rawRegularAvail = Math.max(0, donor.untreatedFood - donor.untreatedGrooslingFood);
    if (rawRegularAvail > 0) {
      const take = Math.min(toGive, rawRegularAvail);
      const added = addFoodToTribute(needy, take, false, false);
      donor.untreatedFood -= added;
      toGive -= added;
      actuallyGiven += added;
    }
    if (toGive > 0 && donor.untreatedGrooslingFood > 0) {
      const take = Math.min(toGive, donor.untreatedGrooslingFood);
      const added = addFoodToTribute(needy, take, false, true);
      donor.untreatedGrooslingFood -= added;
      donor.untreatedFood -= added;
      toGive -= added;
      actuallyGiven += added;
    }
  }
  return actuallyGiven;
}

function transferSurplusWater(donor: TributeState, needy: TributeState, maxGive: number): number {
  let toGive = maxGive;
  let actuallyGiven = 0;

  if (toGive > 0 && donor.treatedWater > 0) {
    const take = Math.min(toGive, donor.treatedWater);
    const added = addWaterToTribute(needy, take, true);
    donor.treatedWater -= added;
    toGive -= added;
    actuallyGiven += added;
  }
  if (toGive > 0 && donor.untreatedWater > 0) {
    const take = Math.min(toGive, donor.untreatedWater);
    const added = addWaterToTribute(needy, take, false);
    donor.untreatedWater -= added;
    toGive -= added;
    actuallyGiven += added;
  }
  return actuallyGiven;
}

export function shareNightFoodAndWaterForTeam(
  state: EngineState,
  members: TributeState[],
  logs: LogEntry[],
  phaseLabel?: string
): void {
  const living = members.filter((m) => m.alive);
  if (living.length < 2) return;

  const requiredFood = 3;
  const requiredWater = 1;

  const isSecretAffairPartner = (a: TributeState, b: TributeState): boolean =>
    Boolean(
      state.secretAffairs?.some(
        (sa) =>
          (sa.partnerAId === a.id && sa.partnerBId === b.id) ||
          (sa.partnerAId === b.id && sa.partnerBId === a.id)
      )
    );

  // Track voluntary food/water shared from non-evil donor -> recipient for clean logs & 1 good deed per act
  const voluntaryTransfers = new Map<
    string,
    { donor: TributeState; recipient: TributeState; foodGiven: number; waterGiven: number }
  >();
  const getVoluntaryTransfer = (donor: TributeState, recipient: TributeState) => {
    const key = `${donor.id}->${recipient.id}`;
    let entry = voluntaryTransfers.get(key);
    if (!entry) {
      entry = { donor, recipient, foodGiven: 0, waterGiven: 0 };
      voluntaryTransfers.set(key, entry);
    }
    return entry;
  };

  // 1. Share surplus food with teammates who don't have enough for tonight (< 3 lbs)
  const foodNeedy = living
    .filter(
      (m) =>
        m.alive &&
        !(m.pendingCriticalDeath && m.pendingCriticalDeathIsSuicide) &&
        getTotalFood(m) < requiredFood
    )
    .sort((a, b) => b.hunger - a.hunger);

  for (const needy of foodNeedy) {
    if (!needy.alive) continue;
    const origTeamId = needy.teamId;
    let needed = requiredFood - getTotalFood(needy);
    if (needed <= 0) continue;

    // Non-evil allies share voluntarily first
    const nonEvilDonors = getTeamMembers(state, origTeamId)
      .filter(
        (d) =>
          d.id !== needy.id &&
          d.alive &&
          !isCriticallyIncapacitated(state, d) &&
          d.morality !== 'evil' &&
          getTotalFood(d) > requiredFood
      )
      .sort((a, b) => {
        const aLover = a.loverId === needy.id ? 2 : isSecretAffairPartner(a, needy) ? 1 : 0;
        const bLover = b.loverId === needy.id ? 2 : isSecretAffairPartner(b, needy) ? 1 : 0;
        if (bLover !== aLover) return bLover - aLover;
        return getTotalFood(b) - getTotalFood(a);
      });

    for (const donor of nonEvilDonors) {
      if (needed <= 0) break;
      const surplus = Math.floor(getTotalFood(donor) - requiredFood);
      if (surplus <= 0) continue;
      const actuallyGiven = transferSurplusFood(donor, needy, Math.min(needed, surplus));
      if (actuallyGiven > 0) {
        needed -= actuallyGiven;
        getVoluntaryTransfer(donor, needy).foodGiven += actuallyGiven;
      }
    }

    // If still short and NO non-evil ally could cover it, check evil hoarders via stealth / confrontation
    const triedEvilFood = new Set<string>();
    while (needed > 0 && needy.alive && needy.teamId === origTeamId) {
      const evilDonors = getTeamMembers(state, origTeamId).filter(
        (d) =>
          d.id !== needy.id &&
          d.alive &&
          !isCriticallyIncapacitated(state, d) &&
          d.morality === 'evil' &&
          !triedEvilFood.has(d.id) &&
          Math.floor(getTotalFood(d) - requiredFood) > 0
      );
      if (evilDonors.length === 0) break;
      // Mark all currently visible candidates as checked if request returns null; if it returns a helper, mark that helper
      const req = requestSupplyFromTeammates(state, needy, evilDonors, 'food', logs, phaseLabel);
      if (!req) {
        for (const e of evilDonors) triedEvilFood.add(e.id);
        break;
      }
      triedEvilFood.add(req.helper.id);
      const surplus = Math.floor(getTotalFood(req.helper) - requiredFood);
      if (surplus <= 0) continue;
      const actuallyGiven = transferSurplusFood(req.helper, needy, Math.min(needed, surplus));
      if (actuallyGiven > 0) {
        needed -= actuallyGiven;
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${req.handoverNote ?? `${req.helper.name} grudgingly gives food to ${needy.name}.`} (${actuallyGiven} ${actuallyGiven === 1 ? 'lb' : 'lbs'} of food)`,
          involvedIds: [req.helper.id, needy.id],
        });
      }
    }
  }

  // 2. Share surplus water with teammates who don't have enough for tonight (< 1 gal)
  const waterNeedy = living
    .filter(
      (m) =>
        m.alive &&
        !(m.pendingCriticalDeath && m.pendingCriticalDeathIsSuicide) &&
        getTotalWater(m) < requiredWater
    )
    .sort((a, b) => b.thirst - a.thirst);

  for (const needy of waterNeedy) {
    if (!needy.alive) continue;
    const origTeamId = needy.teamId;
    let needed = requiredWater - getTotalWater(needy);
    if (needed <= 0) continue;

    const nonEvilDonors = getTeamMembers(state, origTeamId)
      .filter(
        (d) =>
          d.id !== needy.id &&
          d.alive &&
          !isCriticallyIncapacitated(state, d) &&
          d.morality !== 'evil' &&
          getTotalWater(d) > requiredWater
      )
      .sort((a, b) => {
        const aLover = a.loverId === needy.id ? 2 : isSecretAffairPartner(a, needy) ? 1 : 0;
        const bLover = b.loverId === needy.id ? 2 : isSecretAffairPartner(b, needy) ? 1 : 0;
        if (bLover !== aLover) return bLover - aLover;
        return getTotalWater(b) - getTotalWater(a);
      });

    for (const donor of nonEvilDonors) {
      if (needed <= 0) break;
      const surplus = getTotalWater(donor) - requiredWater;
      if (surplus <= 0) continue;
      const actuallyGiven = transferSurplusWater(donor, needy, Math.min(needed, surplus));
      if (actuallyGiven > 0) {
        needed -= actuallyGiven;
        getVoluntaryTransfer(donor, needy).waterGiven += actuallyGiven;
      }
    }

    const triedEvilWater = new Set<string>();
    while (needed > 0 && needy.alive && needy.teamId === origTeamId) {
      const evilDonors = getTeamMembers(state, origTeamId).filter(
        (d) =>
          d.id !== needy.id &&
          d.alive &&
          !isCriticallyIncapacitated(state, d) &&
          d.morality === 'evil' &&
          !triedEvilWater.has(d.id) &&
          getTotalWater(d) - requiredWater > 0
      );
      if (evilDonors.length === 0) break;
      const req = requestSupplyFromTeammates(state, needy, evilDonors, 'water', logs, phaseLabel);
      if (!req) {
        for (const e of evilDonors) triedEvilWater.add(e.id);
        break;
      }
      triedEvilWater.add(req.helper.id);
      const surplus = getTotalWater(req.helper) - requiredWater;
      if (surplus <= 0) continue;
      const actuallyGiven = transferSurplusWater(req.helper, needy, Math.min(needed, surplus));
      if (actuallyGiven > 0) {
        needed -= actuallyGiven;
        const wStr = Number.isInteger(actuallyGiven)
          ? String(actuallyGiven)
          : actuallyGiven.toFixed(1);
        logs.push({
          id: nextId('log'),
          category: 'supply',
          text: `${req.handoverNote ?? `${req.helper.name} grudgingly gives water to ${needy.name}.`} (${wStr} ${actuallyGiven === 1 ? 'gallon' : 'gallons'} of water)`,
          involvedIds: [req.helper.id, needy.id],
        });
      }
    }
  }

  for (const { donor, recipient, foodGiven, waterGiven } of voluntaryTransfers.values()) {
    if (foodGiven <= 0 && waterGiven <= 0) continue;
    const parts: string[] = [];
    if (foodGiven > 0) {
      parts.push(`${foodGiven} ${foodGiven === 1 ? 'lb' : 'lbs'} of food`);
    }
    if (waterGiven > 0) {
      const waterStr = Number.isInteger(waterGiven)
        ? String(waterGiven)
        : waterGiven.toFixed(1);
      parts.push(`${waterStr} ${waterGiven === 1 ? 'gallon' : 'gallons'} of water`);
    }
    recordGoodDeed(donor, recipient, state, `sharing ${parts.join(' and ')}`);
    const rp = getPronouns(recipient);
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: `${donor.name} shares ${parts.join(' and ')} with ${recipient.name} so ${rp.subj} ${v(recipient, 'has', 'have')} enough for the night.`,
      involvedIds: [donor.id, recipient.id],
      isRoutineSustenance: true,
    });
  }
}

export function processHeatwaveDayDrinking(
  state: EngineState,
  tributes: TributeState[],
  logs: LogEntry[],
  phaseLabel: string
): void {
  const living = tributes.filter(
    (t) => t.alive && !(t.pendingCriticalDeath && t.pendingCriticalDeathIsSuicide)
  );
  if (living.length === 0) return;

  // Let non-evil teammates share surplus water (> 1 gal) before daytime heatwave drinking
  if (living.length >= 2) {
    const waterNeedy = living
      .filter((m) => getTotalWater(m) < 1)
      .sort((a, b) => b.thirst - a.thirst);
    for (const needy of waterNeedy) {
      if (!needy.alive) continue;
      let needed = 1 - getTotalWater(needy);
      const origTeamId = needy.teamId;
      if (!origTeamId) continue;

      const nonEvilDonors = living.filter(
        (d) =>
          d.id !== needy.id &&
          d.alive &&
          d.teamId === origTeamId &&
          !isCriticallyIncapacitated(state, d) &&
          d.morality !== 'evil' &&
          getTotalWater(d) > 1
      );
      for (const donor of nonEvilDonors) {
        if (needed <= 0) break;
        const surplus = getTotalWater(donor) - 1;
        if (surplus <= 0) continue;
        const given = transferSurplusWater(donor, needy, Math.min(needed, surplus));
        if (given > 0) {
          needed -= given;
          const wStr = Number.isInteger(given) ? String(given) : given.toFixed(1);
          recordGoodDeed(donor, needy, state, `sharing ${wStr} ${given === 1 ? 'gallon' : 'gallons'} of water in the heatwave`);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${donor.name} shares ${wStr} ${given === 1 ? 'gallon' : 'gallons'} of water with ${needy.name} to help ${getPronouns(needy).obj} endure the blistering heatwave.`,
            involvedIds: [donor.id, needy.id],
            isRoutineSustenance: true,
          });
        }
      }

      // If still short and evil allies have surplus water, check stealth / confrontation
      const triedEvil = new Set<string>();
      while (needed > 0 && needy.alive && needy.teamId === origTeamId) {
        const evilDonors = getTeamMembers(state, origTeamId).filter(
          (d) =>
            d.id !== needy.id &&
            d.alive &&
            !isCriticallyIncapacitated(state, d) &&
            d.morality === 'evil' &&
            !triedEvil.has(d.id) &&
            getTotalWater(d) > 1
        );
        if (evilDonors.length === 0) break;
        const req = requestSupplyFromTeammates(state, needy, evilDonors, 'water', logs, phaseLabel);
        if (!req) {
          for (const e of evilDonors) triedEvil.add(e.id);
          break;
        }
        triedEvil.add(req.helper.id);
        const surplus = getTotalWater(req.helper) - 1;
        if (surplus <= 0) continue;
        const given = transferSurplusWater(req.helper, needy, Math.min(needed, surplus));
        if (given > 0) {
          needed -= given;
          const wStr = Number.isInteger(given) ? String(given) : given.toFixed(1);
          logs.push({
            id: nextId('log'),
            category: 'supply',
            text: `${req.handoverNote ?? `${req.helper.name} reluctantly gives water to ${needy.name}.`} (${wStr} ${given === 1 ? 'gallon' : 'gallons'} of water)`,
            involvedIds: [req.helper.id, needy.id],
          });
        }
      }
    }
  }

  for (const t of living) {
    if (!t.alive) continue;
    const tp = getPronouns(t);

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

    if (totalDrank < 1) {
      logs.push({
        id: nextId('log'),
        category: 'supply',
        text:
          totalDrank >= 0.5
            ? `In the blistering heatwave, ${t.name} only has half a gallon of water to drink before heading out (+1 thirst).`
            : `In the scorching heatwave, ${t.name} has no water to drink before heading out (+2 thirst).`,
        involvedIds: [t.id],
      });
    }

    if (state.config.dehydrationDeathEnabled && t.thirst >= t.thirstThreshold) {
      logs.push({
        id: nextId('log'),
        category: 'medical',
        text: pickRandom([
          `The brutal heatwave proves fatal as ${t.name} collapses and dies of severe dehydration.`,
          `Parched beyond endurance in the heatwave, ${t.name} dies of dehydration.`,
        ]),
        involvedIds: [t.id],
      });
      killTribute(state, t, 'died of dehydration during the heatwave', phaseLabel, logs);
      continue;
    }

    const hasDehydrationInj = t.criticalInjuries.some((c) => c.kind === 'dehydration');
    if (t.thirst > t.thirstThreshold / 2 && !hasDehydrationInj) {
      logs.push({
        id: nextId('log'),
        category: 'medical',
        text: `The scorching heatwave leaves ${t.name} severely dehydrated, inflicting a dehydration critical injury.`,
        involvedIds: [t.id],
      });
      applyCriticalInjury(
        state,
        t,
        { id: nextId('inj'), kind: 'dehydration' },
        logs,
        phaseLabel
      );
      if (!t.alive) continue;
    } else if (
      state.config.healingCriticalInjuriesEnabled &&
      t.thirst <= t.thirstThreshold / 2 &&
      hasDehydrationInj
    ) {
      t.criticalInjuries = t.criticalInjuries.filter((c) => c.kind !== 'dehydration');
      recalculateStats(state, t);
      syncPendingCriticalDeath(state, t);
      syncTrapOnStatChange(state, t, logs, phaseLabel);
    }

    if (drankDirty > 0 && rollChance(0.1 * Math.min(1, drankDirty))) {
      const subtype: IllnessSubtype = 'waterborne illness';
      logs.push({
        id: nextId('log'),
        category: 'medical',
        text: `${t.name} develops a ${subtype} after drinking untreated water during the heatwave.`,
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
    }
    void tp;
  }
}

export function eatAndDrinkForTribute(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  phaseLabel: string,
  _isHeatwave = false,
  isStandoff = false
): void {
  if (!t.alive) return;
  // Unexposed Things mimic humans when teamed, and never starve or dehydrate when solo (since solo Things skip food/water hunting)
  if (!isStandoff && t.isAssimilatedThing && t.isInfiltratorThing) {
    t.hunger = 0;
    t.thirst = 0;
    return;
  }
  // Biomes with abundant automated sustenance (Enterprise replicators, Xavier Mansion, Avengers Tower, Oa Power Rings, Hall of Justice) keep tributes fed & hydrated automatically during normal phases,
  // EXCEPT during a Final Two starvation/dehydration standoff where automated sustenance is cut off so tributes exhaust their carried food & water!
  if (!isStandoff && getArenaTheme(state.config.arenaThemeId).scarcity.needsMode === 'abundant_automated') {
    t.hunger = 0;
    t.thirst = 0;
    return;
  }
  // Tributes on the brink of suicide at 3 critical injuries don't bother eating or drinking
  if (t.pendingCriticalDeath && t.pendingCriticalDeathIsSuicide) return;
  // Critically incapacitated tributes cannot voluntarily forage/ration unless they have a starvation/dehydration injury that food/water can save them from
  if (isCriticallyIncapacitated(state, t)) {
    const canBeSavedByFoodOrWater = t.criticalInjuries.some(
      (c) => c.kind === 'starvation' || c.kind === 'dehydration'
    );
    const hasAnySupplies =
      t.treatedFood > 0 ||
      t.untreatedFood > 0 ||
      t.treatedWater > 0 ||
      t.untreatedWater > 0;
    if (!canBeSavedByFoodOrWater || !hasAnySupplies) return;
  }
  const tp = getPronouns(t);

  let ateRawRegular = 0;
  let ateRawGroosling = 0;
  let totalEaten = 0;
  if (!isStandoff && t.biomeState?.wonkaHasGobstopper) {
    t.hunger = 0;
    totalEaten = 3;
  } else {
    // Eat up to 3 lbs: treated first, then untreated regular meat, then untreated groosling
    let foodNeeded = 3;
    const ateTreated = Math.min(foodNeeded, t.treatedFood);
    t.treatedFood -= ateTreated;
    foodNeeded -= ateTreated;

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

    totalEaten = 3 - foodNeeded;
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
  }

  // Drink up to 1 gallon of water at night (heatwave extra gallon is drunk during the day)
  const requiredWater = 1;
  let waterNeeded = requiredWater;
  const drankTreated = Math.min(waterNeeded, t.treatedWater);
  t.treatedWater -= drankTreated;
  waterNeeded -= drankTreated;

  let drankDirty = 0;
  if (waterNeeded > 0 && t.untreatedWater > 0) {
    drankDirty = Math.min(waterNeeded, t.untreatedWater);
    t.untreatedWater -= drankDirty;
    waterNeeded -= drankDirty;
  }

  const totalDrank = requiredWater - waterNeeded;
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
  if ((isStandoff || state.config.starvationDeathEnabled) && t.hunger >= t.hungerThreshold) {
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
  if ((isStandoff || state.config.dehydrationDeathEnabled) && t.thirst >= t.thirstThreshold) {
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
    syncPendingCriticalDeath(state, t);
    syncTrapOnStatChange(state, t, logs, phaseLabel);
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
    syncPendingCriticalDeath(state, t);
    syncTrapOnStatChange(state, t, logs, phaseLabel);
  }

  // Untreated consumption illness rolls (proportional to lbs of raw meat or gallons of untreated water consumed)
  if (ateRawGroosling > 0 && rollChance(0.3 * Math.min(1, ateRawGroosling / 3))) {
    const subtype: IllnessSubtype = 'foodborne illness';
    const rawBirdName = getArenaTheme(state.config.arenaThemeId).huntingGame.bird.singular.replace(
      /\s+flock$/i,
      ''
    );
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: `${t.name} contracts a ${subtype} after eating raw ${rawBirdName} meat.`,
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
  if (ateRawRegular > 0 && rollChance(0.05 * Math.min(1, ateRawRegular / 3))) {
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

  const isWaterparkAlgaePool =
    state.config.arenaThemeId === 'abandoned_waterpark' && t.location === 'lake';
  const dirtyWaterRisk = isWaterparkAlgaePool ? 0.26 : 0.1;
  if (drankDirty > 0 && rollChance(dirtyWaterRisk * Math.min(1, drankDirty))) {
    const subtype: IllnessSubtype = 'waterborne illness';
    logs.push({
      id: nextId('log'),
      category: 'medical',
      text: isWaterparkAlgaePool
        ? `${t.name} develops a ${subtype} from drinking stagnant algae-choked wave-pool water.`
        : `${t.name} develops a ${subtype} from drinking untreated water.`,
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

  if (isCriticallyIncapacitated(state, t)) {
    return;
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
  } else if (totalEaten < 3 || totalDrank < requiredWater) {
    const foodUnit = totalEaten === 1 ? 'lb' : 'lbs';
    const waterUnit = totalDrank === 1 ? 'gallon' : 'gallons';
    const rationText =
      totalEaten >= 3 && totalDrank < requiredWater
        ? totalDrank === 0
          ? pickRandom([
              `${t.name} has enough food for the night, but goes to sleep parched with no water left.`,
              `Though ${tp.subj} ${v(t, 'has', 'have')} enough to eat, ${t.name} has no water left to drink.`,
            ])
          : pickRandom([
              `${t.name} has enough food for the night, but goes thirsty with only ${totalDrank} ${waterUnit} of water.`,
              `Though ${tp.subj} ${v(t, 'has', 'have')} enough to eat, ${t.name} runs short on water (${totalDrank} ${waterUnit}).`,
              `${t.name} finishes ${tp.poss} meal still parched, scraping by on ${totalDrank} ${waterUnit} of water.`,
            ])
        : totalDrank >= requiredWater && totalEaten < 3
        ? totalEaten === 0
          ? pickRandom([
              `${t.name} has enough water for the night, but goes to sleep hungry with no food left.`,
              `Though ${tp.subj} ${v(t, 'has', 'have')} plenty of water, ${t.name} has no food left to eat.`,
            ])
          : pickRandom([
              `${t.name} has enough water for the night, but goes hungry on ${totalEaten} ${foodUnit} of food.`,
              `Though ${tp.subj} ${v(t, 'has', 'have')} plenty of water, ${t.name} goes to sleep hungry on ${totalEaten} ${foodUnit} of food.`,
              `${t.name} washes down ${tp.poss} meager rations (${totalEaten} ${foodUnit} of food) with enough water to get through the night.`,
            ])
        : totalEaten === 0
        ? pickRandom([
            `${t.name} goes to sleep with no food, scraping by on only ${totalDrank} ${waterUnit} of water.`,
            `Running low on provisions, ${t.name} has no food left and rations ${totalDrank} ${waterUnit} of water.`,
            `${t.name} carefully stretches ${tp.poss} dwindling water (${totalDrank} ${waterUnit}) with nothing to eat.`,
          ])
        : totalDrank === 0
        ? pickRandom([
            `${t.name} goes to sleep parched with no water, scraping by on only ${totalEaten} ${foodUnit} of food.`,
            `Running low on provisions, ${t.name} has no water left and rations ${totalEaten} ${foodUnit} of food.`,
            `${t.name} carefully stretches ${tp.poss} dwindling food (${totalEaten} ${foodUnit}) with nothing to drink.`,
          ])
        : pickRandom([
            `${t.name} rations what little supplies ${tp.subj} ${v(t, 'has', 'have')} (${totalEaten} ${foodUnit} of food, ${totalDrank} ${waterUnit} of water).`,
            `Running low on provisions, ${t.name} scrapes by on ${totalEaten} ${foodUnit} of food and ${totalDrank} ${waterUnit} of water.`,
            `${t.name} carefully stretches ${tp.poss} dwindling rations (${totalEaten} ${foodUnit} of food, ${totalDrank} ${waterUnit} of water).`,
          ]);
    logs.push({
      id: nextId('log'),
      category: 'supply',
      text: rationText,
      involvedIds: [t.id],
      isRoutineSustenance: true,
    });
  }
}

export function calculatePopularity(state: EngineState, t: TributeState): number {
  return computePopularityValue(state, t);
}

export interface DonationPackage {
  originalRecipientId: string;
  intendedAllyId: string | null;
  itemKind:
    | 'antipsychotics'
    | 'bandages'
    | 'ointment'
    | 'water'
    | 'food'
    | 'antibiotics'
    | 'weapon'
    | 'armor'
    | 'water_filter'
    | 'trap'
    | 'power_amp';
  weaponId?: string;
  armorId?: string;
  trapType?: TrapType;
  trapOwnerId?: string;
  itemCost: number;
  shortLabel: string;
}

export function planNightDonation(
  state: EngineState,
  t: TributeState
): DonationPackage | null {
  if (!t.alive) return null;

  const rawThreshold = state.config.donationThreshold;
  if (rawThreshold === null) return null;
  const modeScaledThreshold = isCapitolSiegeMode(state)
    ? Math.max(5, Math.round(rawThreshold * 0.25))
    : isArchipelagoBreakoutMode(state)
    ? Math.max(5, Math.round(rawThreshold * 0.5))
    : rawThreshold;
  const threshold = hasEvolvingTrait(t, 'capitol_darling')
    ? Math.max(5, Math.round(modeScaledThreshold * 0.85))
    : modeScaledThreshold;

  const pop = calculatePopularity(state, t);
  t.donationFund += pop;
  if (pop > 0) {
    t.stats.totalDonationFunds += pop;
  }
  updateTributePeaks(state, t);

  if (t.donationFund < threshold) return null;

  const healingEnabled = state.config.healingCriticalInjuriesEnabled;
  const party = t.teamId ? getTeamMembers(state, t.teamId) : [t];
  const allies = party.filter((m) => m.id !== t.id && m.alive);

  const isSecretAffairPartner = (a: TributeState, b: TributeState): boolean =>
    Boolean(
      state.secretAffairs?.some(
        (sa) =>
          (sa.partnerAId === a.id && sa.partnerBId === b.id) ||
          (sa.partnerAId === b.id && sa.partnerBId === a.id)
      )
    );

  const findBestAllyForNeed = (
    predicate: (m: TributeState) => boolean,
    rankAlly?: (m: TributeState) => number
  ): TributeState | null => {
    const matchingAllies = allies.filter(predicate);
    if (matchingAllies.length === 0) return null;
    matchingAllies.sort((a, b) => {
      const aLover = t.loverId === a.id ? 2 : isSecretAffairPartner(t, a) ? 1 : 0;
      const bLover = t.loverId === b.id ? 2 : isSecretAffairPartner(t, b) ? 1 : 0;
      if (bLover !== aLover) return bLover - aLover;
      if (rankAlly) {
        const diff = rankAlly(b) - rankAlly(a);
        if (diff !== 0) return diff;
      }
      return b.criticalInjuries.length - a.criticalInjuries.length;
    });
    return matchingAllies[0];
  };

  const needsSevereInsanity = (m: TributeState) =>
    healingEnabled &&
    m.criticalInjuries.filter((c) => c.kind === 'insanity').length >= 2;
  const needsBandages = (m: TributeState) =>
    m.criticalInjuries.some((c) => c.kind === 'wound' && !c.isBandaged);
  const needsOintment = (m: TributeState) =>
    healingEnabled && m.criticalInjuries.some((c) => c.kind === 'poison');
  const needsWater = (m: TributeState) =>
    getTotalWater(m) <= 0 &&
    m.criticalInjuries.some((c) => c.kind === 'dehydration');
  const needsFood = (m: TributeState) =>
    getTotalFood(m) <= 0 &&
    m.criticalInjuries.some((c) => c.kind === 'starvation');
  const needsMildInsanity = (m: TributeState) =>
    healingEnabled &&
    m.criticalInjuries.filter((c) => c.kind === 'insanity').length === 1;
  const needsAntibiotics = (m: TributeState) =>
    healingEnabled &&
    m.criticalInjuries.some(isAntibioticTreatableInjury);

  const makePkg = (
    itemKind: DonationPackage['itemKind'],
    shortLabel: string,
    extra: Partial<DonationPackage> = {}
  ): DonationPackage => ({
    originalRecipientId: t.id,
    intendedAllyId: null,
    itemKind,
    itemCost: threshold,
    shortLabel,
    ...extra,
  });

  let pkg: DonationPackage | null = null;

  // 1. SELF NEEDS FIRST (all 7 critical medical/food/water needs before ANY ally need!)
  if (needsSevereInsanity(t)) {
    pkg = makePkg('antipsychotics', 'a bottle of antipsychotic pills');
  } else if (needsBandages(t)) {
    pkg = makePkg('bandages', 'medical bandages');
  } else if (needsOintment(t)) {
    pkg = makePkg('ointment', 'a tube of soothing medicinal ointment');
  } else if (needsWater(t)) {
    pkg = makePkg('water', '2 gallons of purified water');
  } else if (needsFood(t)) {
    pkg = makePkg('food', "three days' worth of sealed Capitol rations (9 lbs)");
  } else if (needsMildInsanity(t)) {
    pkg = makePkg('antipsychotics', 'antipsychotic pills');
  } else if (needsAntibiotics(t)) {
    pkg = makePkg('antibiotics', 'an antibiotic shot');
  }

  // 2. ALLY NEEDS (only if tribute has none of the 7 needs above)
  if (!pkg && allies.length > 0) {
    const allySevereInsanity = findBestAllyForNeed(
      needsSevereInsanity,
      (m) => m.criticalInjuries.filter((c) => c.kind === 'insanity').length
    );
    const allyBandages = !allySevereInsanity ? findBestAllyForNeed(needsBandages) : null;
    const allyOintment = !allySevereInsanity && !allyBandages ? findBestAllyForNeed(needsOintment) : null;
    const allyWater =
      !allySevereInsanity && !allyBandages && !allyOintment
        ? findBestAllyForNeed(needsWater, (m) => m.thirst)
        : null;
    const allyFood =
      !allySevereInsanity && !allyBandages && !allyOintment && !allyWater
        ? findBestAllyForNeed(needsFood, (m) => m.hunger)
        : null;
    const allyMildInsanity =
      !allySevereInsanity && !allyBandages && !allyOintment && !allyWater && !allyFood
        ? findBestAllyForNeed(needsMildInsanity)
        : null;
    const allyAntibiotics =
      !allySevereInsanity &&
      !allyBandages &&
      !allyOintment &&
      !allyWater &&
      !allyFood &&
      !allyMildInsanity
        ? findBestAllyForNeed(
            needsAntibiotics,
            (m) => m.criticalInjuries.filter(isAntibioticTreatableInjury).length
          )
        : null;

    if (allySevereInsanity) {
      pkg = makePkg('antipsychotics', 'a bottle of antipsychotic pills', {
        intendedAllyId: allySevereInsanity.id,
      });
    } else if (allyBandages) {
      pkg = makePkg('bandages', 'medical bandages', {
        intendedAllyId: allyBandages.id,
      });
    } else if (allyOintment) {
      pkg = makePkg('ointment', 'a tube of soothing medicinal ointment', {
        intendedAllyId: allyOintment.id,
      });
    } else if (allyWater) {
      pkg = makePkg('water', '2 gallons of purified water', {
        intendedAllyId: allyWater.id,
      });
    } else if (allyFood) {
      pkg = makePkg('food', "three days' worth of sealed Capitol rations (9 lbs)", {
        intendedAllyId: allyFood.id,
      });
    } else if (allyMildInsanity) {
      pkg = makePkg('antipsychotics', 'antipsychotic pills', {
        intendedAllyId: allyMildInsanity.id,
      });
    } else if (allyAntibiotics) {
      pkg = makePkg('antibiotics', 'an antibiotic shot', {
        intendedAllyId: allyAntibiotics.id,
      });
    }
  }

  // 3. GEAR / UTILITY / SPARE MEDS / HIGH-TIER GEAR
  if (!pkg) {
    const biomeId = state.config.arenaThemeId ?? 'classic';
    const currentWeaponTier = WEAPONS[t.weaponId]?.tier ?? 0;
    const currentArmorTier = ARMORS[t.armorId]?.tier ?? 0;

    const pickBiomeMaceOrSickle = () =>
      resolveBiomeWeaponId(rollChance(1 / 3) ? 'sickle' : 'mace', biomeId);
    const pickBiomeLongswordOrAxe = () =>
      resolveBiomeWeaponId(rollChance(0.5) ? 'battleaxe' : 'longsword', biomeId);
    const pickBiomeDaggersOrJavelin = () =>
      resolveBiomeWeaponId(rollChance(1 / 3) ? 'javelin' : 'daggers', biomeId);

    const usableTierWeapons = (tier: number): string[] => {
      if (tier === 2) {
        const strTier2 = [
          pickBiomeMaceOrSickle(),
          resolveBiomeWeaponId('throwing_axes', biomeId),
        ];
        const dexTier2 = [
          pickBiomeDaggersOrJavelin(),
          resolveBiomeWeaponId('rapier', biomeId),
        ];
        if (t.combatStatPreference === 'strength') return strTier2;
        if (t.combatStatPreference === 'dex') return dexTier2;
        return [...strTier2, ...dexTier2];
      }
      if (tier === 3) {
        const spearWep = resolveBiomeWeaponId('spear', biomeId);
        const bowWep = resolveBiomeWeaponId('bow', biomeId);
        const shortWep = resolveBiomeWeaponId('shortsword', biomeId);
        if (t.combatStatPreference === 'strength') return [spearWep, shortWep];
        if (t.combatStatPreference === 'dex') return [bowWep, shortWep];
        return [spearWep, bowWep, shortWep];
      }
      if (tier === 4) {
        const heavyStrWep = pickBiomeLongswordOrAxe();
        const xbowWep = resolveBiomeWeaponId('crossbow', biomeId);
        if (t.combatStatPreference === 'strength') return [heavyStrWep];
        if (t.combatStatPreference === 'dex') return [xbowWep];
        return [heavyStrWep, xbowWep];
      }
      return [resolveBiomeWeaponId('trident', biomeId)];
    };

    const hasTeamTrap =
      t.trap !== null || (t.teamId && state.teams[t.teamId]?.trap !== null);

    const findTrapUser = (pred: (m: TributeState) => boolean): TributeState | null => {
      if (pred(t)) return t;
      return findBestAllyForNeed(pred);
    };

    const sponsorPriority = getArenaTheme(biomeId).terrain.sponsorPriority;
    const t2ArmorId = resolveBiomeArmorId('leather', biomeId);
    const t3ArmorId = resolveBiomeArmorId('chainmail', biomeId);
    const t4ArmorId = resolveBiomeArmorId('kevlar', biomeId);
    const t2ArmorLabel = `a set of ${(ARMORS[t2ArmorId]?.name ?? 'leather armor').toLowerCase()}`;
    const t3ArmorLabel = `a suit of ${(ARMORS[t3ArmorId]?.name ?? 'chainmail armor').toLowerCase()}`;
    const t4ArmorLabel = `${(ARMORS[t4ArmorId]?.name ?? 'kevlar armor').toLowerCase()}`;

    // Missing spare medical supplies (biome-weighted before Tier 3 weapons/armor)
    const missingSpareMeds: ('bandages' | 'ointment' | 'antibiotics' | 'antipsychotics')[] = [];
    if (t.bandages <= 0) missingSpareMeds.push('bandages');
    if (healingEnabled) {
      if (t.ointment <= 0) missingSpareMeds.push('ointment');
      if (t.antibiotics <= 0) missingSpareMeds.push('antibiotics');
      if (t.antipsychotics <= 0) missingSpareMeds.push('antipsychotics');
    }

    if (
      sponsorPriority === 'water' &&
      !partyHasWaterFilter(party) &&
      getTotalWater(t) < 1
    ) {
      pkg = makePkg('water_filter', 'a portable desert water filter');
    } else if (
      sponsorPriority === 'warmth' &&
      healingEnabled &&
      t.antibiotics <= 0 &&
      getTotalFood(t) < 3
    ) {
      pkg = makePkg('food', "three days' worth of high-calorie arctic rations (9 lbs)");
    } else if (
      !state.config.noWeaponsOrArmor &&
      sponsorPriority === 'armor_med' &&
      currentArmorTier <= 1 &&
      currentWeaponTier >= 1
    ) {
      pkg = makePkg('armor', t2ArmorLabel, { armorId: t2ArmorId });
    } else if (!state.config.noWeaponsOrArmor && currentWeaponTier <= 1) {
      const newWep = pickRandom(usableTierWeapons(2));
      pkg = makePkg('weapon', formatWeaponWithArticle(newWep), { weaponId: newWep });
    } else if (!state.config.noWeaponsOrArmor && currentArmorTier <= 1) {
      pkg = makePkg('armor', t2ArmorLabel, { armorId: t2ArmorId });
    } else if (!partyHasWaterFilter(party)) {
      pkg = makePkg('water_filter', 'a portable water filter');
    } else if (!hasTeamTrap && findTrapUser((m) => m.int >= 4)) {
      const trapUser = findTrapUser((m) => m.int >= 4)!;
      pkg = makePkg('trap', 'coiled snare rope', {
        trapType: 'rope',
        trapOwnerId: trapUser.id,
        intendedAllyId: trapUser.id !== t.id ? trapUser.id : null,
      });
    } else if (!hasTeamTrap && findTrapUser((m) => m.int === 3)) {
      const trapUser = findTrapUser((m) => m.int === 3)!;
      pkg = makePkg('trap', 'a reinforced net trap', {
        trapType: 'net',
        trapOwnerId: trapUser.id,
        intendedAllyId: trapUser.id !== t.id ? trapUser.id : null,
      });
    } else if (!hasTeamTrap && findTrapUser((m) => m.int === 2)) {
      const trapUser = findTrapUser((m) => m.int === 2)!;
      pkg = makePkg('trap', 'hidden proximity mines', {
        trapType: 'mines',
        trapOwnerId: trapUser.id,
        intendedAllyId: trapUser.id !== t.id ? trapUser.id : null,
      });
    } else if (missingSpareMeds.length > 0) {
      const chosenMed =
        sponsorPriority === 'antidote' && missingSpareMeds.includes('ointment')
          ? 'ointment'
          : sponsorPriority === 'warmth' && missingSpareMeds.includes('antibiotics')
          ? 'antibiotics'
          : sponsorPriority === 'armor_med' && missingSpareMeds.includes('bandages')
          ? 'bandages'
          : pickRandom(missingSpareMeds);
      const medLabels: Record<typeof chosenMed, string> = {
        bandages: 'spare medical bandages',
        ointment: 'a tube of medicinal ointment',
        antibiotics: 'an antibiotic shot',
        antipsychotics: 'a bottle of antipsychotic pills',
      };
      pkg = makePkg(chosenMed, medLabels[chosenMed]);
    } else if (!state.config.noWeaponsOrArmor && currentWeaponTier === 2) {
      const tier3Cost = threshold * 1.5;
      if (t.donationFund >= tier3Cost) {
        const newWep = pickRandom(usableTierWeapons(3));
        pkg = makePkg('weapon', formatWeaponWithArticle(newWep), {
          weaponId: newWep,
          itemCost: tier3Cost,
        });
      }
    } else if (!state.config.noWeaponsOrArmor && currentArmorTier === 2) {
      const tier3Cost = threshold * 1.5;
      if (t.donationFund >= tier3Cost) {
        pkg = makePkg('armor', t3ArmorLabel, {
          armorId: t3ArmorId,
          itemCost: tier3Cost,
        });
      }
    } else if (!state.config.noWeaponsOrArmor && currentWeaponTier === 3) {
      const tier4Cost = threshold * 2;
      if (t.donationFund >= tier4Cost) {
        const newWep = pickRandom(usableTierWeapons(4));
        pkg = makePkg('weapon', formatWeaponWithArticle(newWep), {
          weaponId: newWep,
          itemCost: tier4Cost,
        });
      }
    } else if (!state.config.noWeaponsOrArmor && currentArmorTier === 3) {
      const tier4Cost = threshold * 2;
      if (t.donationFund >= tier4Cost) {
        pkg = makePkg('armor', t4ArmorLabel, {
          armorId: t4ArmorId,
          itemCost: tier4Cost,
        });
      }
    } else if (!state.config.noWeaponsOrArmor && currentWeaponTier === 4) {
      const tridentCost = threshold * 4;
      if (t.donationFund >= tridentCost) {
        const apexWep = resolveBiomeWeaponId('trident', biomeId);
        pkg = makePkg('weapon', formatWeaponWithArticle(apexWep), {
          weaponId: apexWep,
          itemCost: tridentCost,
        });
      }
    } else if (
      state.config.noWeaponsOrArmor &&
      getSuperpowerModeForBiome(biomeId) &&
      (t.powerLevel ?? 0) < 12
    ) {
      const ampCost = threshold * 1.5;
      if (t.donationFund >= ampCost) {
        const spMode = getSuperpowerModeForBiome(biomeId);
        const ampLabel =
          spMode === 'marvel'
            ? 'a Stark Power Amplifier Serum (+1 Power Lv)'
            : spMode === 'dc'
            ? 'a WayneTech Metagene Booster (+1 Power Lv)'
            : spMode === 'xmen'
            ? 'a Mutant X-Gene Catalyst Vial (+1 Power Lv)'
            : spMode === 'spiderman'
            ? 'an Oscorp Bio-Enhancer Serum (+1 Power Lv)'
            : spMode === 'green_lantern'
            ? 'an Oa Portable Power Battery (+1 Ring Power Lv)'
            : spMode === 'dragon_rider'
            ? 'an Enchanted Draconic War-Brew (+1 Dragon Bond Lv)'
            : 'a Power Catalyst Ampoule (+1 Power Lv)';
        pkg = makePkg('power_amp', ampLabel, { itemCost: ampCost });
      }
    }
  }

  if (!pkg) return null;

  // Deduct fund now that the sponsor parachute is launched
  t.donationFund -= pkg.itemCost;
  updateTributePeaks(state, t);
  return pkg;
}

export function deliverDonationPackage(
  state: EngineState,
  pkg: DonationPackage,
  winningParty: TributeState[],
  logs: LogEntry[],
  phaseLabel?: string,
  wasStolen = false
): void {
  const aliveParty = winningParty.filter((m) => m.alive && !m.biomeState?.matrixInZion);
  if (aliveParty.length === 0) return;

  const origT = state.tributes[pkg.originalRecipientId];
  if (!wasStolen && origT?.biomeState?.matrixInZion) return;
  const healingEnabled = state.config.healingCriticalInjuriesEnabled;

  // Non-combat rivalry action: nearby bitter rival attempts to intercept & snatch the sponsor parachute!
  if (!wasStolen && origT && origT.alive) {
    const partyIdSet = new Set(aliveParty.map((m) => m.id));
    const nearbyRivals = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter(
        (other) =>
          other &&
          other.alive &&
          !other.biomeState?.matrixInZion &&
          !partyIdSet.has(other.id) &&
          other.location === origT.location &&
          !isCriticallyIncapacitated(state, other) &&
          (other.hatedTributes.some((h) => h.targetId === origT.id) ||
            origT.hatedTributes.some((h) => h.targetId === other.id))
      );
    if (nearbyRivals.length > 0 && rollChance(0.16)) {
      const rival = pickRandom(nearbyRivals);
      const stealChance = Math.min(
        0.65,
        Math.max(0.2, getEffectiveStealthProbability(rival, origT) + 0.15)
      );
      if (rollChance(stealChance)) {
        const thiefParty =
          rival.teamId && state.teams[rival.teamId]
            ? getTeamMembers(state, rival.teamId).filter(
                (m) =>
                  m.alive &&
                  m.location === rival.location &&
                  !isCriticallyIncapacitated(state, m)
              )
            : [rival];
        if (!thiefParty.some((m) => m.id === rival.id)) thiefParty.unshift(rival);

        logs.push({
          id: nextId('log'),
          category: 'sponsor',
          text: `Spotting the silver parachute drifting down for ${origT.name}, bitter rival ${rival.name} darts out of cover and snatches ${pkg.shortLabel} mid-landing!`,
          involvedIds: [rival.id, origT.id],
        });
        recordBadDeedCommitted(rival, `Stole ${origT.name}'s sponsor parachute`);
        rival.stoleSponsorParachute = true;
        if (
          !origT.hatedTributes.some(
            (h) => h.targetId === rival.id && h.reason === 'stealing a sponsor gift'
          )
        ) {
          origT.hatedTributes.push({
            targetId: rival.id,
            reason: 'stealing a sponsor gift',
            kind: 'pre_game_rival',
          });
        }
        rival.spotlightPopularityBonus = (rival.spotlightPopularityBonus ?? 0) + 1;

        const origReady = aliveParty.filter((m) => m.alive && !isCriticallyIncapacitated(state, m));
        const victimWantsChase =
          origReady.length > 0 &&
          (registeredDonationTheftHandlers
            ? registeredDonationTheftHandlers.wantsToFight(state, origReady, thiefParty)
            : rollChance(0.55));

        if (!victimWantsChase) {
          logs.push({
            id: nextId('log'),
            category: 'sponsor',
            text: `Weighing the odds against ${formatTributeNames(thiefParty)}, ${formatTributeNames(aliveParty)} ${pv(aliveParty, 'decides', 'decide')} not to risk a fight and ${pv(aliveParty, 'lets', 'let')} ${rival.name} escape with ${pkg.shortLabel}.`,
            involvedIds: [...aliveParty.map((m) => m.id), ...thiefParty.map((m) => m.id)],
          });
          deliverDonationPackage(state, pkg, thiefParty, logs, phaseLabel, true);
          return;
        }

        const effectivePhase = phaseLabel ?? `Day ${state.dayNumber}`;
        const thiefStandsAndFights = registeredDonationTheftHandlers
          ? registeredDonationTheftHandlers.wantsToFight(state, thiefParty, origReady)
          : rollChance(0.45);

        if (thiefStandsAndFights && registeredDonationTheftHandlers) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `${formatTributeNames(origReady)} ${pv(origReady, 'charges', 'charge')} after ${rival.name} to reclaim ${pkg.shortLabel}—and ${formatTributeNames(thiefParty)} ${pv(thiefParty, 'wheels', 'wheel')} around to stand and fight for the stolen drop!`,
            involvedIds: [...origReady.map((m) => m.id), ...thiefParty.map((m) => m.id)],
          });
          registeredDonationTheftHandlers.resolveFight(
            state,
            origReady,
            thiefParty,
            logs,
            effectivePhase
          );
          const aliveOrig = aliveParty.filter((m) => m.alive);
          const aliveThief = thiefParty.filter((m) => m.alive);
          if (aliveOrig.length > 0 && aliveThief.length === 0) {
            deliverDonationPackage(state, pkg, aliveOrig, logs, phaseLabel, false);
          } else if (aliveThief.length > 0) {
            deliverDonationPackage(state, pkg, aliveThief, logs, phaseLabel, true);
          }
          return;
        }

        if (registeredDonationTheftHandlers) {
          logs.push({
            id: nextId('log'),
            category: 'combat',
            text: `${formatTributeNames(origReady)} ${pv(origReady, 'sprints', 'sprint')} after ${rival.name} to take back ${pkg.shortLabel}, forcing ${formatTributeNames(thiefParty)} to bolt into a desperate chase!`,
            involvedIds: [...origReady.map((m) => m.id), ...thiefParty.map((m) => m.id)],
          });
          registeredDonationTheftHandlers.resolveChase(
            state,
            thiefParty,
            origReady,
            logs,
            effectivePhase
          );
          const aliveOrig = aliveParty.filter((m) => m.alive);
          const aliveThief = thiefParty.filter((m) => m.alive);
          if (aliveThief.length > 0) {
            deliverDonationPackage(state, pkg, aliveThief, logs, phaseLabel, true);
          } else if (aliveOrig.length > 0) {
            deliverDonationPackage(state, pkg, aliveOrig, logs, phaseLabel, false);
          }
          return;
        }

        deliverDonationPackage(state, pkg, thiefParty, logs, phaseLabel, true);
        return;
      }
    }
  }

  // Pick receiver on the winning party
  let receiver: TributeState;
  let donatedForAlly: TributeState | null = null;
  let deedLabel = '';

  if (!wasStolen && origT && origT.alive && aliveParty.some((m) => m.id === origT.id)) {
    const intendedAlly =
      pkg.intendedAllyId && state.tributes[pkg.intendedAllyId]?.alive && aliveParty.some((m) => m.id === pkg.intendedAllyId)
        ? state.tributes[pkg.intendedAllyId]
        : null;
    receiver = intendedAlly ?? origT;
    if (intendedAlly && intendedAlly.id !== origT.id) {
      donatedForAlly = intendedAlly;
    }
  } else {
    // Stolen parachute: pick best recipient on the winning party!
    const pickBest = (pred: (m: TributeState) => boolean) =>
      aliveParty.find(pred) ?? aliveParty[0];

    if (pkg.itemKind === 'antipsychotics') {
      receiver = pickBest((m) => m.criticalInjuries.some((c) => c.kind === 'insanity'));
    } else if (pkg.itemKind === 'bandages') {
      receiver = pickBest((m) => m.criticalInjuries.some((c) => c.kind === 'wound' && !c.isBandaged));
    } else if (pkg.itemKind === 'ointment') {
      receiver = pickBest((m) => m.criticalInjuries.some((c) => c.kind === 'poison'));
    } else if (pkg.itemKind === 'antibiotics') {
      receiver = pickBest((m) => m.criticalInjuries.some(isAntibioticTreatableInjury));
    } else if (pkg.itemKind === 'water') {
      receiver = [...aliveParty].sort((a, b) => getTotalWater(a) - getTotalWater(b))[0];
    } else if (pkg.itemKind === 'food') {
      receiver = [...aliveParty].sort((a, b) => getTotalFood(a) - getTotalFood(b))[0];
    } else if (pkg.itemKind === 'weapon' && pkg.weaponId) {
      const wepScore = WEAPONS[pkg.weaponId]?.tier ?? 0;
      receiver =
        aliveParty.find((m) => (WEAPONS[m.weaponId]?.tier ?? 0) < wepScore) ??
        aliveParty[0];
    } else if (pkg.itemKind === 'armor' && pkg.armorId) {
      const armScore = ARMORS[pkg.armorId]?.tier ?? 0;
      receiver =
        aliveParty.find((m) => (ARMORS[m.armorId]?.tier ?? 0) < armScore) ??
        aliveParty[0];
    } else if (pkg.itemKind === 'trap' && pkg.trapType) {
      const req = getTrapIntRequirement(pkg.trapType);
      receiver = aliveParty.find((m) => m.int >= req) ?? aliveParty[0];
    } else {
      receiver = aliveParty[0];
    }
  }

  let donatedText = pkg.shortLabel;

  switch (pkg.itemKind) {
    case 'antipsychotics':
      if (healingEnabled) {
        receiver.antipsychotics += 1;
        deedLabel = 'giving them donated antipsychotic pills';
      }
      break;
    case 'bandages':
      receiver.bandages += 1;
      deedLabel = 'giving them donated bandages';
      break;
    case 'ointment':
      if (healingEnabled) {
        receiver.ointment += 1;
        deedLabel = 'giving them donated poison ointment';
      }
      break;
    case 'antibiotics':
      if (healingEnabled) {
        receiver.antibiotics += 1;
        deedLabel = 'giving them a donated antibiotic shot';
      }
      break;
    case 'water':
      addWaterToTribute(receiver, 2, true);
      deedLabel = 'giving them donated purified water';
      break;
    case 'food':
      addFoodToTribute(receiver, 9, true);
      deedLabel = 'giving them donated rations';
      break;
    case 'weapon':
      if (!state.config.noWeaponsOrArmor && pkg.weaponId && !receiver.biomeState?.matrixInZion) {
        const newWep = WEAPONS[pkg.weaponId];
        const curWep = WEAPONS[receiver.weaponId];
        if (!wasStolen || !curWep || (newWep && newWep.tier > curWep.tier)) {
          receiver.weaponId = pkg.weaponId;
          receiver.weaponPoisoned = false;
        }
      }
      break;
    case 'armor':
      if (!state.config.noWeaponsOrArmor && pkg.armorId && !receiver.biomeState?.matrixInZion) {
        const newArm = ARMORS[pkg.armorId];
        const curArm = receiver.armorId ? ARMORS[receiver.armorId] : null;
        if (!wasStolen || !curArm || (newArm && newArm.tier > curArm.tier)) {
          receiver.armorId = pkg.armorId;
        }
      }
      break;
    case 'water_filter':
      receiver.hasWaterFilter = true;
      purifyPartyWaterIfFiltered(aliveParty);
      break;
    case 'trap':
      if (pkg.trapType) {
        const req = getTrapIntRequirement(pkg.trapType);
        if (!wasStolen || receiver.int >= req) {
          assignTrapToOwner(state, receiver, pkg.trapType);
          deedLabel = `handing them ${pkg.shortLabel}`;
        }
      }
      break;
    case 'power_amp':
      if ((receiver.powerLevel ?? 0) < 12) {
        const oldLv = receiver.powerLevel ?? 0;
        receiver.powerLevel = Math.min(12, oldLv + 1);
        receiver.powerEvolutions = [
          ...(receiver.powerEvolutions ?? []),
          `Lv ${oldLv} → Lv ${receiver.powerLevel} (sponsor ${pkg.shortLabel.replace(/\s*\([^)]*\)/, '')})`,
        ];
        deedLabel = `sharing ${pkg.shortLabel}`;
      }
      break;
  }

  const isSiege = isCapitolSiegeMode(state);
  if (wasStolen) {
    const origName = origT?.name ?? 'the original recipient';
    const claimerLabel =
      aliveParty.length === 1
        ? aliveParty[0].name
        : `${formatTributeNames(aliveParty)}`;
    logs.push({
      id: nextId('log'),
      category: 'sponsor',
      text: isSiege
        ? `${claimerLabel} ${pv(aliveParty, 'intercepts', 'intercept')} ${origName}'s District 13 supply drop, taking ${donatedText} for ${receiver.name}!`
        : `${claimerLabel} ${pv(aliveParty, 'claims', 'claim')} ${origName}'s silver sponsor parachute, taking ${donatedText} for ${receiver.name}!`,
      involvedIds: Array.from(new Set([...aliveParty.map((m) => m.id), receiver.id])),
      donationRecipientIds: [receiver.id],
    });
  } else if (origT && !origT.alive) {
    logs.push({
      id: nextId('log'),
      category: 'sponsor',
      text: isSiege
        ? `A District 13 Rebellion supply drop meant for the fallen ${origT.name} touches down, and ${receiver.name} recovers ${donatedText}.`
        : `A silver sponsor parachute meant for the fallen ${origT.name} drifts down, and ${receiver.name} claims ${donatedText}.`,
      involvedIds: Array.from(new Set([origT.id, receiver.id])),
      donationRecipientIds: [receiver.id],
    });
  } else {
    if (donatedForAlly && origT) {
      // Even evil tributes cannot hide a supply drop meant for an ally
      recordGoodDeed(origT, donatedForAlly, state, deedLabel || `giving them ${pkg.shortLabel}`);
      donatedText = `${pkg.shortLabel}, which ${origT.name} hands over to ${donatedForAlly.name}`;
    }
    const recipients = donatedForAlly ? [origT.id, donatedForAlly.id] : [origT.id];
    logs.push({
      id: nextId('log'),
      category: 'sponsor',
      text: isSiege
        ? `A District 13 Rebellion supply drop lands beside ${origT.name}, delivering ${donatedText}.`
        : `A silver sponsor parachute drifts down to ${origT.name}, delivering ${donatedText}.`,
      involvedIds: recipients,
      donationRecipientIds: recipients,
    });
    if (origT && origT.alive) {
      recordSponsorParachuteReceived(state, origT, logs);
    }
  }

  // Immediately apply any newly acquired medical supplies if needed (bandages, ointment, antibiotics, antipsychotics)
  tryTreatAllCriticalInjuriesImmediate(state, aliveParty, logs, phaseLabel);
}

export function processNightDonations(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  phaseLabel?: string
): boolean {
  const pkg = planNightDonation(state, t);
  if (!pkg) return false;
  const party = t.teamId ? getTeamMembers(state, t.teamId) : [t];
  deliverDonationPackage(state, pkg, party, logs, phaseLabel, false);
  return true;
}
