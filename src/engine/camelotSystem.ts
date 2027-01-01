import {
  ARMORS,
  WEAPONS,
  type BiomeMapEntity,
  type BiomeTributeState,
  type EngineState,
  type LocationId,
  type LogEntry,
  type TributeState,
} from './types';

export interface CamelotPhaseCallbacks {
  makeEntryId: () => string;
  killTribute: (
    victim: TributeState,
    cause: string,
    killer: TributeState | null,
    phaseLogs: LogEntry[]
  ) => void;
  addInsanity: (t: TributeState, amount: number, logs: LogEntry[], reason?: string) => void;
  addSanity: (t: TributeState, amount: number) => void;
  giveFood: (t: TributeState, lbs: number) => void;
  giveWater: (t: TributeState, gal: number) => void;
  inflictWound: (v: TributeState, causeDesc: string) => void;
  refreshTags: (t: TributeState) => void;
}

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];

const LOC_LABELS: Record<LocationId, string> = {
  cornucopia: 'the Round Table Courtyard',
  forest: 'Enchanted Sherwood',
  field: 'the Grand Jousting Lists',
  lake: 'the Misty Lake of Avalon',
};

function ensureBs(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function getLiving(state: EngineState): TributeState[] {
  return state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function getPronouns(t: TributeState): { subj: string; obj: string; poss: string; verbS: string } {
  if (t.pronouns === 'he/him') return { subj: 'he', obj: 'him', poss: 'his', verbS: 's' };
  if (t.pronouns === 'she/her') return { subj: 'she', obj: 'her', poss: 'her', verbS: 's' };
  return { subj: 'they', obj: 'them', poss: 'their', verbS: '' };
}

function isHonorableMorality(t: TributeState): boolean {
  return t.morality === 'good';
}

function isRuthlessMorality(t: TributeState): boolean {
  return t.morality === 'evil';
}

function hasRealWeapon(t: TributeState): boolean {
  return Boolean(t.weaponId && t.weaponId !== 'fists');
}

function getWeaponTier(t: TributeState): number {
  if (!hasRealWeapon(t)) return 0;
  return WEAPONS[t.weaponId]?.tier ?? 1;
}

function getArmorTier(t: TributeState): number {
  if (!t.armorId || t.armorId === 'none') return 0;
  return ARMORS[t.armorId]?.tier ?? 0;
}

export function syncCamelotRank(t: TributeState, chivalryEnabled: boolean): 'squire' | 'knight' | 'oathbreaker' {
  const bs = ensureBs(t);
  if (!chivalryEnabled) {
    bs.camelotRank = 'squire';
    return 'squire';
  }
  const honor = Math.max(-6, Math.min(10, bs.camelotHonor ?? 0));
  bs.camelotHonor = honor;
  if (honor <= -2) {
    bs.camelotRank = 'oathbreaker';
  } else if (honor >= 3) {
    bs.camelotRank = 'knight';
  } else {
    bs.camelotRank = 'squire';
  }
  return bs.camelotRank;
}

export function adjustCamelotHonor(
  state: EngineState,
  t: TributeState,
  delta: number,
  logs: LogEntry[],
  makeEntryId: () => string,
  reasonLabel?: string
): void {
  if (state.config.camelotChivalryEnabled === false || !t.alive) return;
  const bs = ensureBs(t);
  const prevRank = syncCamelotRank(t, true);
  bs.camelotHonor = Math.max(-6, Math.min(10, (bs.camelotHonor ?? 0) + delta));
  const nextRank = syncCamelotRank(t, true);

  if (prevRank !== 'knight' && nextRank === 'knight') {
    t.donationFund = (t.donationFund ?? 0) + 18;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: t.location,
      text: `KNIGHT OF THE ROUND TABLE! ${reasonLabel ? `${reasonLabel} — ` : ''}Golden trumpets echo across ${LOC_LABELS[t.location]} as ${t.name} earns Knighthood of the Round Table (+0.65 Chivalric Combat, +18 Royal Favor & Grail/Excalibur worthiness)!`,
      involvedIds: [t.id],
    });
  } else if (prevRank !== 'oathbreaker' && nextRank === 'oathbreaker') {
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: t.location,
      text: `OATHBREAKER BRANDED! ${reasonLabel ? `${reasonLabel} — ` : ''}Dark mist clings to ${t.name}’s heraldry as ${t.name} is branded an Oathbreaker of Camelot—barred from the Holy Grail, hunted by knights, yet open to Morgana’s dark sorcery!`,
      involvedIds: [t.id],
    });
  }
}

/**
 * Ensures Excalibur stays strictly unique (at most 1 living wielder) and updates system state.
 */
function claimExcalibur(
  state: EngineState,
  t: TributeState,
  refreshTags: (x: TributeState) => void
): void {
  const sys = state.biomeSystemState ?? {};
  // Strip any stale holder flag
  for (const tid of state.tributeOrder) {
    const other = state.tributes[tid];
    if (other && other.id !== t.id && (other.biomeState?.camelotHasExcalibur || other.weaponId === 'excalibur_blade')) {
      if (other.biomeState) other.biomeState.camelotHasExcalibur = false;
      if (other.weaponId === 'excalibur_blade') {
        other.weaponId = 'fists';
      }
      refreshTags(other);
    }
  }
  const bs = ensureBs(t);
  bs.camelotHasExcalibur = true;
  t.weaponId = 'excalibur_blade';
  sys.camelotExcaliburState = 'wielded';
  sys.camelotExcaliburHolderId = t.id;
  refreshTags(t);
}

export function initCamelot(state: EngineState, rng: () => number): void {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const chivalryOn = state.config.camelotChivalryEnabled !== false;
  const excaliburOn = state.config.camelotExcaliburEnabled !== false;
  const bossesOn = state.config.camelotRoamingBossesEnabled !== false;
  const morganaOn = state.config.camelotMorganaSorceryEnabled !== false;

  sys.camelotExcaliburState = excaliburOn ? 'in_stone' : undefined;
  sys.camelotExcaliburHolderId = null;
  sys.camelotExcaliburScabbardClaimed = false;
  sys.camelotGrailFoundById = null;
  sys.camelotGrailAscendedIds = [];

  sys.camelotGreenKnightAlive = bossesOn;
  sys.camelotGreenKnightLocation = bossesOn ? pick(OUTER_LOCATIONS, rng) : null;
  sys.camelotGreenKnightHp = 130;
  sys.camelotGreenKnightMaxHp = 130;
  sys.camelotGreenKnightChallengedIds = [];

  sys.camelotQuestingBeastAlive = bossesOn;
  sys.camelotQuestingBeastLocation = bossesOn ? (rng() < 0.6 ? 'forest' : 'field') : null;
  sys.camelotQuestingBeastHp = 100;
  sys.camelotQuestingBeastMaxHp = 100;
  sys.camelotQuestingBeastSlayer = null;

  sys.camelotBlackKnightAlive = morganaOn;
  sys.camelotBlackKnightLocation = morganaOn ? pick(OUTER_LOCATIONS, rng) : null;
  sys.camelotBlackKnightHp = 125;
  sys.camelotBlackKnightMaxHp = 125;
  sys.camelotBlackKnightKills = 0;

  sys.camelotMorganaLocation = morganaOn ? (rng() < 0.55 ? 'forest' : 'lake') : null;
  sys.camelotMerlinLocation = rng() < 0.65 ? 'forest' : 'cornucopia';

  sys.camelotLastJoustDay = 0;
  sys.camelotTotalJousts = 0;
  sys.camelotTotalGreenKnightTrials = 0;
  sys.camelotTotalDarkBargains = 0;

  for (const t of getLiving(state)) {
    const bs = ensureBs(t);
    const startHonor = isHonorableMorality(t) ? 1 : isRuthlessMorality(t) ? -1 : 0;
    bs.camelotHonor = startHonor;
    bs.camelotRank = syncCamelotRank(t, chivalryOn);
    bs.camelotHasExcalibur = false;
    bs.camelotHasScabbard = false;
    bs.camelotScabbardUsed = false;
    bs.camelotHasGreenGirdle = false;
    bs.camelotGreenGirdleUsed = false;
    bs.camelotGrailClues = 0;
    bs.camelotHasGrail = false;
    bs.camelotGrailSaveUsed = false;
    bs.camelotGrailAscended = false;
    bs.camelotWarhorse = false;
    bs.camelotTournamentCrowns = 0;
    bs.camelotProphecyTurns = 0;
    bs.camelotMorganaHexTurns = 0;
    bs.camelotDarkPact = false;
    bs.camelotHuntChampion = false;
  }
}

export function getCamelotCombatModifier(
  state: EngineState,
  t: TributeState
): { bonus: number } {
  const bs = t.biomeState;
  if (!bs) return { bonus: 0 };
  const isNative = state.config.arenaThemeId === 'camelot';
  const hasCrossCamelot =
    (state.config.crossBiomeGimmicks ?? []).includes('camelot_chivalry') ||
    (state.config.crossBiomeEnvRules ?? []).includes('camelot_relic_quest');
  if (!isNative && !hasCrossCamelot) return { bonus: 0 };

  let bonus = 0;
  if (bs.camelotRank === 'knight') bonus += 0.65;
  if (bs.camelotRank === 'oathbreaker') bonus += 0.4;
  if (bs.camelotHasExcalibur || t.weaponId === 'excalibur_blade') {
    // True sovereign aura if not Oathbreaker; dimmed if Oathbreaker stole it
    bonus += bs.camelotRank === 'oathbreaker' ? 0.2 : 0.65;
  }
  if (bs.camelotHasGrail) bonus += 0.65;
  if (bs.camelotWarhorse) bonus += t.location === 'field' ? 1.0 : 0.65;
  if (bs.camelotHuntChampion) bonus += 0.65;
  if (bs.camelotDarkPact) bonus += 0.75;
  if ((bs.camelotProphecyTurns ?? 0) > 0) bonus += 0.6;
  if ((bs.camelotMorganaHexTurns ?? 0) > 0) bonus -= 1.0;

  return { bonus };
}

export function getCamelotStatusTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs) return [];
  const tags: string[] = [];
  if (bs.camelotGrailAscended) tags.push('Grail Ascended');
  if (bs.camelotHasExcalibur || t.weaponId === 'excalibur_blade') tags.push('Excalibur Wielder');
  if (bs.camelotHasScabbard && !bs.camelotScabbardUsed) tags.push('Excalibur Scabbard');
  if (bs.camelotHasGrail) {
    tags.push(bs.camelotGrailSaveUsed ? 'Grail-Blessed' : 'Holy Grail Ward');
  }
  if (bs.camelotRank === 'knight') tags.push('Knight of the Round Table');
  else if (bs.camelotRank === 'oathbreaker') tags.push('Oathbreaker');
  if (bs.camelotHasGreenGirdle && !bs.camelotGreenGirdleUsed) tags.push('Green Girdle');
  if (bs.camelotWarhorse) tags.push('Royal Warhorse');
  if (bs.camelotHuntChampion) tags.push('Champion of the Hunt');
  if ((bs.camelotProphecyTurns ?? 0) > 0) tags.push('Merlin’s Prophecy');
  if (bs.camelotDarkPact) tags.push('Morgana’s Dark Pact');
  if ((bs.camelotMorganaHexTurns ?? 0) > 0) tags.push('Morgana Hexed');
  return tags;
}

export function tryCamelotPreventDeath(
  state: EngineState,
  victim: TributeState,
  cause: string,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): boolean {
  const bs = victim.biomeState;
  if (!bs) return false;
  const p = getPronouns(victim);

  // 1. Excalibur's Scabbard (Avalon lethal-blow ward)
  if (bs.camelotHasScabbard && !bs.camelotScabbardUsed) {
    bs.camelotScabbardUsed = true;
    victim.criticalInjuries = victim.criticalInjuries.slice(0, Math.max(0, victim.criticalInjuries.length - 1));
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      text: `EXCALIBUR’S SCABBARD WARD! Golden Avalon light erupts from ${victim.name}’s enchanted scabbard, staunching the mortal blow (${cause}) before a drop of fatal blood can spill!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 2. The Green Girdle (earned from the Green Knight's Beheading Game)
  if (bs.camelotHasGreenGirdle && !bs.camelotGreenGirdleUsed) {
    bs.camelotGreenGirdleUsed = true;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      text: `THE GREEN GIRDLE SAVES! The emerald silk sash gifted by the Green Knight flashes around ${victim.name}’s waist, miraculously deflecting the lethal strike (${cause})!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 3. Holy Grail Miraculous Death-Save
  if (bs.camelotHasGrail && !bs.camelotGrailSaveUsed) {
    bs.camelotGrailSaveUsed = true;
    victim.criticalInjuries = [];
    victim.insanityPoints = Math.max(0, victim.insanityPoints - 4);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      text: `HOLY GRAIL MIRACLE! Blinding golden radiance from the Holy Grail surges through ${victim.name}, pulling ${p.obj} back from death’s door (${cause}) and knitting every wound shut!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 4. Merlin's Prophetic Warning (foresees lethal traps, disasters, beasts, or fatal combat strikes)
  if (
    (bs.camelotProphecyTurns ?? 0) > 0 &&
    !/starv|dehydrat|thirst|suicide|took .* own life|ended .* own life/i.test(cause)
  ) {
    const isHazardOrBeast =
      /trap|snare|briar|lightning|fire|dragon|drake|flood|tide|bog|mire|poison|mist|avalanche|stampede|barrier|slumber|sprite|cockatrice|portcullis|caltrop|beast|griffin|tusker|wyrm|black knight|ambush|drown|fall/i.test(
        cause
      );
    const dodgeChance = isHazardOrBeast ? 0.65 : 0.35;
    if (rng() < dodgeChance) {
      bs.camelotProphecyTurns = 0;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: victim.location,
        text: `MERLIN’S PROPHECY FULFILLED! Remembering the omen whispered by Merlin’s ravens, ${victim.name} sidesteps the fatal doom (${cause}) at the exact heartbeat foretold!`,
        involvedIds: [victim.id],
      });
      return true;
    }
  }

  return false;
}

export function handleCamelotKillHook(
  state: EngineState,
  killer: TributeState | null,
  victim: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string,
  rng: () => number,
  refreshTags: (t: TributeState) => void
): void {
  const isNative = state.config.arenaThemeId === 'camelot';
  const hasCross =
    (state.config.crossBiomeGimmicks ?? []).includes('camelot_chivalry') ||
    (state.config.crossBiomeEnvRules ?? []).includes('camelot_relic_quest');
  if (!isNative && !hasCross) return;

  const vbs = ensureBs(victim);
  const sys = state.biomeSystemState ?? {};
  const chivalryOn = state.config.camelotChivalryEnabled !== false;

  // 1. Honor shifts for killer
  if (killer && killer.alive && chivalryOn) {
    const wasAlly =
      (killer.teamId && victim.teamId && killer.teamId === victim.teamId) ||
      (victim.teammateIdsAtDeath?.includes(killer.id) ?? false) ||
      (killer.loverIds?.includes(victim.id) ?? false) ||
      (killer.formerBetrayedIds?.includes(victim.id) ?? false);
    if (wasAlly) {
      adjustCamelotHonor(state, killer, -3, logs, makeEntryId, `${killer.name} broke sacred oaths by slaying ally ${victim.name}`);
    } else if (vbs.camelotRank === 'oathbreaker') {
      adjustCamelotHonor(state, killer, 2, logs, makeEntryId, `${killer.name} vanquished the Oathbreaker ${victim.name}`);
    } else if (vbs.camelotRank === 'knight' && isRuthlessMorality(killer)) {
      adjustCamelotHonor(state, killer, -1, logs, makeEntryId);
    }
    refreshTags(killer);
  }

  // 2. Excalibur inheritance or return to the Lady of the Lake
  if (vbs.camelotHasExcalibur || victim.weaponId === 'excalibur_blade' || sys.camelotExcaliburHolderId === victim.id) {
    vbs.camelotHasExcalibur = false;
    if (killer && killer.alive) {
      const kbs = ensureBs(killer);
      claimExcalibur(state, killer, refreshTags);
      if (kbs.camelotRank === 'oathbreaker') {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: killer.location,
          text: `USURPED BLADE! Oathbreaker ${killer.name} wrenches Excalibur from ${victim.name}’s fallen hand—the blade’s golden runes dim to sullen iron beneath a dishonorable grip, yet its steel remains deadly!`,
          involvedIds: [killer.id, victim.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: killer.location,
          text: `EXCALIBUR CLAIMED! ${killer.name} lifts the gleaming Blade of Avalon from fallen ${victim.name}, claiming sovereign dominion over Excalibur!`,
          involvedIds: [killer.id, victim.id],
        });
      }
    } else {
      // Returned to the Lady of the Lake in Avalon!
      sys.camelotExcaliburState = 'lady_of_lake';
      sys.camelotExcaliburHolderId = null;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'lake',
        text: `RETURNED TO AVALON! With ${victim.name} fallen without a conqueror, silver mist whisks Excalibur back beneath the Misty Lake of Avalon to await a new worthy champion from the Lady of the Lake!`,
        involvedIds: [victim.id],
      });
    }
  }

  // 3. Transfer Royal Warhorse or unused Scabbard on melee triumph
  if (killer && killer.alive) {
    const kbs = ensureBs(killer);
    if (vbs.camelotWarhorse && !kbs.camelotWarhorse && rng() < 0.65) {
      vbs.camelotWarhorse = false;
      kbs.camelotWarhorse = true;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: killer.location,
        text: `WARHORSE CAPTURED! ${killer.name} seizes the reins of ${victim.name}’s armored Royal Warhorse (+1.0 Cavalry Combat, +1.4 on the Jousting Lists)!`,
        involvedIds: [killer.id, victim.id],
      });
    }
    if (vbs.camelotHasScabbard && !vbs.camelotScabbardUsed && !kbs.camelotHasScabbard && kbs.camelotRank !== 'oathbreaker') {
      vbs.camelotHasScabbard = false;
      kbs.camelotHasScabbard = true;
      kbs.camelotScabbardUsed = false;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: killer.location,
        text: `SCABBARD RECOVERED! ${killer.name} claims Excalibur’s enchanted Scabbard from ${victim.name}, gaining a lethal-blow ward!`,
        involvedIds: [killer.id, victim.id],
      });
    }
    refreshTags(killer);
  }
  refreshTags(victim);
}

/**
 * Main per-phase Kingdom of Camelot ecosystem engine.
 */
export function runCamelotPhase(
  state: EngineState,
  isNight: boolean,
  isBloodMoon: boolean,
  logs: LogEntry[],
  cb: CamelotPhaseCallbacks,
  rng: () => number
): void {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const living = getLiving(state);
  if (living.length === 0) return;

  const chivalryOn = state.config.camelotChivalryEnabled !== false;
  const excaliburOn = state.config.camelotExcaliburEnabled !== false;
  const grailMode = state.config.camelotGrailMode ?? 'relic_boon';
  const bossesOn = state.config.camelotRoamingBossesEnabled !== false;
  const morganaOn = state.config.camelotMorganaSorceryEnabled !== false;
  const joustsOn = state.config.camelotJoustsEnabled !== false;

  // -------------------------------------------------------------------------
  // 1. STATUS DECAY, MERLIN/MORGANA/BOSS PATROLS & HONOR SYNC
  // -------------------------------------------------------------------------
  for (const t of living) {
    const bs = ensureBs(t);
    if ((bs.camelotProphecyTurns ?? 0) > 0) {
      bs.camelotProphecyTurns = Math.max(0, (bs.camelotProphecyTurns ?? 0) - 1);
    }
    if ((bs.camelotMorganaHexTurns ?? 0) > 0) {
      bs.camelotMorganaHexTurns = Math.max(0, (bs.camelotMorganaHexTurns ?? 0) - 1);
    }
    syncCamelotRank(t, chivalryOn);
  }

  // Relocate Merlin & Morgana gently
  if (rng() < 0.45) {
    sys.camelotMerlinLocation = pick(['forest', 'cornucopia', 'lake'] as const, rng);
  }
  if (morganaOn && rng() < 0.5) {
    sys.camelotMorganaLocation = pick(['forest', 'lake', 'field'] as const, rng);
  }

  // Roam Green Knight, Questing Beast & Black Knight
  if (bossesOn && sys.camelotGreenKnightAlive) {
    sys.camelotGreenKnightLocation = pick(ALL_LOCATIONS, rng);
  }
  if (bossesOn && sys.camelotQuestingBeastAlive) {
    sys.camelotQuestingBeastLocation = pick(OUTER_LOCATIONS, rng);
  }
  if (morganaOn && sys.camelotBlackKnightAlive) {
    const exHolder = sys.camelotExcaliburHolderId ? state.tributes[sys.camelotExcaliburHolderId] : null;
    if (exHolder && exHolder.alive && rng() < 0.6) {
      sys.camelotBlackKnightLocation = exHolder.location;
    } else {
      sys.camelotBlackKnightLocation = pick(ALL_LOCATIONS, rng);
    }
  }

  // -------------------------------------------------------------------------
  // 2. EXCALIBUR: SWORD IN THE STONE (`cornucopia`) & LADY OF THE LAKE (`lake`)
  // -------------------------------------------------------------------------
  if (excaliburOn) {
    // Verify current holder is still alive; if somehow missing, return to Lady of the Lake
    if (sys.camelotExcaliburState === 'wielded') {
      const holder = sys.camelotExcaliburHolderId ? state.tributes[sys.camelotExcaliburHolderId] : null;
      if (!holder || !holder.alive) {
        sys.camelotExcaliburState = 'lady_of_lake';
        sys.camelotExcaliburHolderId = null;
      }
    }

    if (sys.camelotExcaliburState === 'in_stone') {
      const courtyardTributes = living.filter((t) => t.location === 'cornucopia');
      if (courtyardTributes.length > 0 && rng() < 0.55) {
        const sorted = [...courtyardTributes].sort((a, b) => {
          const scoreA = (a.biomeState?.camelotHonor ?? 0) * 2 + a.cha + a.str;
          const scoreB = (b.biomeState?.camelotHonor ?? 0) * 2 + b.cha + b.str;
          return scoreB - scoreA;
        });
        const challenger = rng() < 0.7 ? sorted[0] : pick(courtyardTributes, rng);
        const bs = ensureBs(challenger);
        const p = getPronouns(challenger);

        if (bs.camelotRank === 'oathbreaker') {
          challenger.insanityPoints = Math.min(challenger.insanityThreshold, challenger.insanityPoints + 1);
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: 'cornucopia',
            text: `SWORD IN THE STONE REJECTION! Oathbreaker ${challenger.name} seizes the gilded hilt in the Round Table Courtyard—blinding golden runes sear ${p.poss} palms and hurl ${p.obj} backwards off the anvil!`,
            involvedIds: [challenger.id],
          });
        } else {
          const pullChance = Math.min(
            0.72,
            0.22 +
              Math.max(0, bs.camelotHonor ?? 0) * 0.1 +
              (challenger.cha >= 2 ? 0.12 : 0) +
              (challenger.str >= 2 ? 0.08 : 0) +
              (state.dayNumber >= 2 ? 0.12 : 0)
          );
          if (rng() < pullChance) {
            claimExcalibur(state, challenger, cb.refreshTags);
            adjustCamelotHonor(state, challenger, 2, logs, cb.makeEntryId);
            challenger.donationFund = (challenger.donationFund ?? 0) + 30;
            logs.push({
              id: cb.makeEntryId(),
              category: 'arena',
              locationId: 'cornucopia',
              text: `THE SWORD IN THE STONE IS DRAWN! With bells pealing across Camelot, ${challenger.name} draws Excalibur, Blade of Avalon cleanly from the ancient anvil—claiming the one-of-a-kind mythic sword (+0.65 Sovereign Aura, Tier 5 Sunder & +30 Royal Favor)!`,
              involvedIds: [challenger.id],
            });
          } else {
            logs.push({
              id: cb.makeEntryId(),
              category: 'arena',
              locationId: 'cornucopia',
              text: `SWORD IN THE STONE TRIAL: ${challenger.name} braces both boots against the carved anvil in the Round Table Courtyard and heaves on Excalibur’s hilt—the blade gleams faintly, refusing to budge just yet.`,
              involvedIds: [challenger.id],
            });
          }
        }
      }
    } else if (sys.camelotExcaliburState === 'lady_of_lake') {
      const lakeWorthy = living.filter(
        (t) => t.location === 'lake' && t.biomeState?.camelotRank !== 'oathbreaker'
      );
      if (lakeWorthy.length > 0 && rng() < 0.62) {
        const chosen = [...lakeWorthy].sort(
          (a, b) => (b.biomeState?.camelotHonor ?? 0) + b.cha - ((a.biomeState?.camelotHonor ?? 0) + a.cha)
        )[0];
        claimExcalibur(state, chosen, cb.refreshTags);
        adjustCamelotHonor(state, chosen, 2, logs, cb.makeEntryId);
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'lake',
          text: `GIFT OF THE LADY OF THE LAKE! Silver mist parts over the Misty Lake of Avalon as a pale arm rises from the water, bestowing Excalibur, Blade of Avalon into ${chosen.name}’s hands!`,
          involvedIds: [chosen.id],
        });
      }
    }

    // Excalibur's Scabbard bestowal at the Misty Lake of Avalon (or rare Lake-envoy delivery at Courtyard)
    if (!sys.camelotExcaliburScabbardClaimed && sys.camelotExcaliburHolderId) {
      const holder = state.tributes[sys.camelotExcaliburHolderId];
      if (
        holder &&
        holder.alive &&
        holder.biomeState?.camelotRank !== 'oathbreaker' &&
        ((holder.location === 'lake' && rng() < 0.75) ||
          (holder.location === 'cornucopia' && state.dayNumber >= 2 && rng() < 0.28))
      ) {
        const hbs = ensureBs(holder);
        hbs.camelotHasScabbard = true;
        hbs.camelotScabbardUsed = false;
        sys.camelotExcaliburScabbardClaimed = true;
        cb.refreshTags(holder);
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: holder.location,
          text: `EXCALIBUR’S SCABBARD BESTOWED! Shimmering mist of Avalon unveils the Lady of the Lake’s envoy before ${holder.name}, gifting ${getPronouns(holder).obj} Excalibur’s enchanted Scabbard—warding ${getPronouns(holder).obj} against one fatal wound!`,
          involvedIds: [holder.id],
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // 3. SECTOR IDENTITIES: COURTYARD HEARTH, SHERWOOD (MERLIN & OUTLAWS), AVALON SHRINE
  // -------------------------------------------------------------------------
  // 3a. Round Table Courtyard — Chivalric Oath / Healing Rally (Honor +1)
  if (chivalryOn) {
    const courtyardEligible = living.filter(
      (t) =>
        t.location === 'cornucopia' &&
        t.biomeState?.camelotRank !== 'oathbreaker' &&
        (t.biomeState?.camelotHonor ?? 0) < 4
    );
    if (courtyardEligible.length > 0 && rng() < 0.34) {
      const hero = pick(courtyardEligible, rng);
      const woundedAlly = living.find(
        (o) =>
          o.id !== hero.id &&
          o.location === 'cornucopia' &&
          (o.criticalInjuries.length > 0 || o.insanityPoints >= 2) &&
          (o.teamId === hero.teamId || isHonorableMorality(hero))
      );
      if (woundedAlly) {
        if (woundedAlly.criticalInjuries.length > 0) {
          woundedAlly.criticalInjuries[0].isBandaged = true;
        }
        cb.addSanity(woundedAlly, 2);
        cb.addSanity(hero, 1);
        adjustCamelotHonor(
          state,
          hero,
          1,
          logs,
          cb.makeEntryId,
          `${hero.name} tended ${woundedAlly.name} at the Round Table hearth`
        );
        logs.push({
          id: cb.makeEntryId(),
          category: 'social',
          locationId: 'cornucopia',
          text: `ROUND TABLE CHIVALRY: Beside the limestone hearth of the Round Table Courtyard, ${hero.name} swears a knight’s oath and tends ${woundedAlly.name}’s wounds—restoring composure and earning +1 Honor!`,
          involvedIds: [hero.id, woundedAlly.id],
        });
        cb.refreshTags(hero);
      } else if (rng() < 0.55) {
        cb.addSanity(hero, 1);
        adjustCamelotHonor(
          state,
          hero,
          1,
          logs,
          cb.makeEntryId,
          `${hero.name} swore the Round Table Oath`
        );
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'cornucopia',
          text: `OATH OF THE ROUND TABLE: Beneath the cobalt-and-gold Pendragon banners, ${hero.name} kneels at the Round Table and swears the Code of Chivalry (+1 Honor & steadied nerves)!`,
          involvedIds: [hero.id],
        });
        cb.refreshTags(hero);
      }
    }
  }

  // 3b. Enchanted Sherwood — Merlin's Hollow (Prophetic Warnings) & Outlaw Ambush Trails
  const anyCamelotSystemOn =
    chivalryOn || excaliburOn || grailMode !== 'off' || bossesOn || morganaOn || joustsOn;
  const sherwoodTributes = living.filter((t) => t.location === 'forest');
  if (anyCamelotSystemOn && sherwoodTributes.length > 0) {
    // Merlin's Hollow Prophecy / Raven Warning (toned for crisp pacing)
    const prophecyCandidate = sherwoodTributes.find(
      (t) => (t.biomeState?.camelotProphecyTurns ?? 0) === 0 && t.biomeState?.camelotRank !== 'oathbreaker'
    );
    if (prophecyCandidate && sys.camelotMerlinLocation === 'forest' && rng() < 0.24) {
      const pbs = ensureBs(prophecyCandidate);
      pbs.camelotProphecyTurns = 4;
      cb.addSanity(prophecyCandidate, 1);
      cb.refreshTags(prophecyCandidate);
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'forest',
        text: `MERLIN’S PROPHECY! In a glowing glade of Enchanted Sherwood, Prophetic Merlin Ravens deliver a vision to ${prophecyCandidate.name}—granting +0.6 foresight and a chance to sidestep a fatal disaster, trap, beast, or ambush for 4 phases!`,
        involvedIds: [prophecyCandidate.id],
      });
    }

    // Sherwood Outlaw Ambush Trail (Robin Hood steal from wealthiest tribute or stash longbow!)
    if (rng() < 0.16) {
      const archer = pick(sherwoodTributes, rng);
      const wealthiest = [...living]
        .filter((o) => o.id !== archer.id && (o.donationFund ?? 0) >= 25)
        .sort((a, b) => (b.donationFund ?? 0) - (a.donationFund ?? 0))[0];
      if (!hasRealWeapon(archer) && rng() < 0.55) {
        archer.weaponId = 'english_longbow';
        logs.push({
          id: cb.makeEntryId(),
          category: 'supply',
          locationId: 'forest',
          text: `SHERWOOD OUTLAW CACHE! Climbing a hollow druid oak in Enchanted Sherwood, ${archer.name} uncovers a hidden outlaw quiver and claims a Yew War Longbow!`,
          involvedIds: [archer.id],
        });
      } else if (wealthiest && rng() < 0.6) {
        const stolen = Math.min(20, Math.max(8, Math.floor((wealthiest.donationFund ?? 0) * 0.35)));
        wealthiest.donationFund = Math.max(0, (wealthiest.donationFund ?? 0) - stolen);
        archer.donationFund = (archer.donationFund ?? 0) + stolen;
        cb.giveFood(archer, 3);
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: 'forest',
          text: `SHERWOOD OUTLAW TAX! Intercepting a royal supply courier bound for wealthy ${wealthiest.name}, ${archer.name} spirits away ${stolen} gold in sponsor favor and 3 lbs of venison rations!`,
          involvedIds: [archer.id, wealthiest.id],
        });
      }
    }
  }

  // 3c. Misty Lake of Avalon — Healing Mist for Honorable vs. Undertow Judgment for Oathbreakers
  const avalonTributes = living.filter((t) => t.location === 'lake');
  if (anyCamelotSystemOn && avalonTributes.length > 0 && rng() < 0.18) {
    const target = pick(avalonTributes, rng);
    const tbs = ensureBs(target);
    if (tbs.camelotRank === 'oathbreaker') {
      if (rng() < 0.55) {
        cb.inflictWound(target, 'Avalon undertow drag');
        cb.addInsanity(target, 1, logs, 'the judging waters of Avalon');
        logs.push({
          id: cb.makeEntryId(),
          category: 'hazard',
          locationId: 'lake',
          text: `AVALON’S JUDGMENT! The silver lake rejects Oathbreaker ${target.name}—spectral hands drag ${getPronouns(target).obj} across jagged shrine stones before ${getPronouns(target).subj} scrambles gasping onto the shore!`,
          involvedIds: [target.id],
        });
      }
    } else if (target.criticalInjuries.length > 0) {
      const firstUnbandaged = target.criticalInjuries.find((ci) => !ci.isBandaged);
      if (firstUnbandaged) {
        firstUnbandaged.isBandaged = true;
        firstUnbandaged.daysRemaining = Math.max(1, (firstUnbandaged.daysRemaining ?? 2) - 1);
      } else {
        target.criticalInjuries.shift();
      }
      cb.giveWater(target, 2);
      cb.addSanity(target, 1);
      logs.push({
        id: cb.makeEntryId(),
        category: 'arena',
        locationId: 'lake',
        text: `HEALING MISTS OF AVALON! Kneeling beside the silver shore, ${target.name} bathes in luminous Avalon mist—soothing ${getPronouns(target).poss} wounds and refilling crystal spring water!`,
        involvedIds: [target.id],
      });
    }
  }

  // -------------------------------------------------------------------------
  // 4. QUEST FOR THE HOLY GRAIL (`forest` & `lake` — 3 Clues, Avalon Sanctum for Ascension)
  // -------------------------------------------------------------------------
  if (grailMode !== 'off' && !sys.camelotGrailFoundById) {
    const seekers = living.filter(
      (t) =>
        (t.location === 'forest' || t.location === 'lake') &&
        t.biomeState?.camelotRank !== 'oathbreaker' &&
        !t.biomeState?.camelotHasGrail
    );
    const grailChance = state.dayNumber >= 4 ? 0.34 : 0.22;
    if (seekers.length > 0 && rng() < grailChance) {
      const sortedSeekers = [...seekers].sort((a, b) => {
        const sA = (a.biomeState?.camelotGrailClues ?? 0) * 3 + (a.biomeState?.camelotHonor ?? 0) + a.int;
        const sB = (b.biomeState?.camelotGrailClues ?? 0) * 3 + (b.biomeState?.camelotHonor ?? 0) + b.int;
        return sB - sA;
      });
      const seeker = sortedSeekers[0];
      const sbs = ensureBs(seeker);
      const clues = sbs.camelotGrailClues ?? 0;

      if (clues < 3) {
        sbs.camelotGrailClues = clues + 1;
        adjustCamelotHonor(state, seeker, 1, logs, cb.makeEntryId);
        logs.push({
          id: cb.makeEntryId(),
          category: 'arena',
          locationId: seeker.location,
          text: `HOLY GRAIL TRAIL (${sbs.camelotGrailClues}/3): Guided by Prophetic Merlin Ravens through ${LOC_LABELS[seeker.location]}, ${seeker.name} deciphers an ancient Arthurian Grail inscription (+1 Honor)!`,
          involvedIds: [seeker.id],
        });
        cb.refreshTags(seeker);
      } else {
        // Ready to claim the Holy Grail!
        // Ascension Win mode requires Day 5+, Knighthood (or Chivalry off), AND standing at the Lake of Avalon!
        const ascensionGatesMet =
          grailMode !== 'ascension_win' ||
          (state.dayNumber >= 5 &&
            seeker.location === 'lake' &&
            (!chivalryOn || sbs.camelotRank === 'knight'));
        const relicGatesMet =
          grailMode === 'ascension_win' ||
          !chivalryOn ||
          (sbs.camelotHonor ?? 0) >= 2 ||
          sbs.camelotRank === 'knight';
        if (ascensionGatesMet && relicGatesMet) {
          sbs.camelotHasGrail = true;
          sbs.camelotGrailSaveUsed = false;
          sys.camelotGrailFoundById = seeker.id;
          seeker.criticalInjuries = [];
          seeker.insanityPoints = 0;
          cb.giveFood(seeker, 5);
          cb.giveWater(seeker, 5);
          adjustCamelotHonor(state, seeker, 3, logs, cb.makeEntryId);

          if (grailMode === 'ascension_win') {
            const ascendingParty = [seeker];
            if (seeker.teamId) {
              for (const ally of living) {
                if (
                  ally.id !== seeker.id &&
                  ally.teamId === seeker.teamId &&
                  ally.location === seeker.location &&
                  ally.biomeState?.camelotRank !== 'oathbreaker'
                ) {
                  ascendingParty.push(ally);
                }
              }
            }
            const ascendedIds: string[] = [];
            for (const m of ascendingParty) {
              const mbs = ensureBs(m);
              mbs.camelotHasGrail = true;
              mbs.camelotGrailAscended = true;
              ascendedIds.push(m.id);
              cb.refreshTags(m);
            }
            sys.camelotGrailAscendedIds = ascendedIds;
            state.gameOver = true;
            state.victorIds = [...ascendedIds];
            const names = ascendingParty.map((x) => x.name).join(' & ');
            state.victoryMessage = `HOLY GRAIL ASCENSION VICTORY! ${names} proved pure of heart, uncovered the Sacred Chalice at ${LOC_LABELS[seeker.location]}, and ascended in golden Avalon light as Grail-Blessed Champion${ascendingParty.length > 1 ? 's' : ''}!`;
            logs.push({
              id: cb.makeEntryId(),
              category: 'arena',
              locationId: seeker.location,
              text: `THE HOLY GRAIL IS CLAIMED! Golden dawn splits the storm clouds over ${LOC_LABELS[seeker.location]} as ${names} drinks from the Sacred Chalice—ending the bloodshed in a triumphant GRAIL ASCENSION VICTORY!`,
              involvedIds: ascendedIds,
            });
            return;
          } else {
            cb.refreshTags(seeker);
            logs.push({
              id: cb.makeEntryId(),
              category: 'arena',
              locationId: seeker.location,
              text: `THE HOLY GRAIL FOUND! In a sunlit shrine of ${LOC_LABELS[seeker.location]}, ${seeker.name} drinks from the Holy Grail—instantly curing all wounds, illness, and madness while granting +0.65 Grail Vitality and a miraculous one-time death-save!`,
              involvedIds: [seeker.id],
            });
          }
        } else {
          adjustCamelotHonor(state, seeker, 1, logs, cb.makeEntryId);
          const hint =
            grailMode === 'ascension_win' && seeker.location !== 'lake'
              ? 'the vision beckons toward the Misty Lake of Avalon'
              : 'the golden veil demands true Knighthood and deeper trial before parting';
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: seeker.location,
            text: `GRAIL SANCTUM SEALED: ${seeker.name} holds all three Grail clues in ${LOC_LABELS[seeker.location]}, yet ${hint} (+1 Honor)!`,
            involvedIds: [seeker.id],
          });
          cb.refreshTags(seeker);
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 5. GRAND TOURNAMENT JOUSTS AT THE JOUSTING LISTS (`field`, Daytime, 2-day cooldown)
  // -------------------------------------------------------------------------
  if (joustsOn && !isNight && state.dayNumber - (sys.camelotLastJoustDay ?? -1) >= 2) {
    const fieldTributes = living.filter((t) => t.location === 'field');
    if (fieldTributes.length >= 2 && rng() < 0.55) {
      const shuffled = [...fieldTributes].sort(() => rng() - 0.5);
      const tA = shuffled[0];
      const tB = shuffled.find((x) => x.id !== tA.id && (!tA.teamId || x.teamId !== tA.teamId)) ?? shuffled[1];
      if (tA && tB) {
        sys.camelotLastJoustDay = state.dayNumber;
        sys.camelotTotalJousts = (sys.camelotTotalJousts ?? 0) + 1;

        const scoreOf = (t: TributeState) =>
          t.str * 1.4 +
          t.dex * 1.1 +
          (t.weaponId === 'jousting_lance' ? 2.2 : getWeaponTier(t) * 0.45) +
          (t.biomeState?.camelotWarhorse ? 1.8 : 0) +
          getArmorTier(t) * 0.35 +
          rng() * 4.5;

        const winner = scoreOf(tA) >= scoreOf(tB) ? tA : tB;
        const loser = winner.id === tA.id ? tB : tA;
        const wbs = ensureBs(winner);
        const lbs = ensureBs(loser);

        wbs.camelotTournamentCrowns = (wbs.camelotTournamentCrowns ?? 0) + 1;
        winner.donationFund = (winner.donationFund ?? 0) + 25;
        adjustCamelotHonor(state, winner, 1, logs, cb.makeEntryId);

        let prizeDesc = '+25 Royal Sponsor Gold';
        if (!wbs.camelotWarhorse) {
          wbs.camelotWarhorse = true;
          prizeDesc = 'a Caparisoned Royal Warhorse (+1.0 Cavalry Edge, +1.4 on the Lists) & +25 Gold';
        } else if (getArmorTier(winner) < 4) {
          winner.armorId = 'knight_full_plate';
          prizeDesc = 'Round-Table Full Steel Plate (Tier 4) & +25 Gold';
        } else if (getWeaponTier(winner) < 4 && winner.weaponId !== 'excalibur_blade') {
          winner.weaponId = 'jousting_lance';
          prizeDesc = 'a gilded Tournament Jousting Lance (Tier 4) & +25 Gold';
        } else {
          cb.giveFood(winner, 4);
          prizeDesc = 'the Royal Tournament Purse (+25 Gold & 4 lbs feast rations)';
        }

        if (lbs.camelotRank === 'oathbreaker' && wbs.camelotRank === 'oathbreaker' && rng() < 0.28) {
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: 'field',
            text: `BLOOD JOUST AT THE LISTS! Fanfare blares across the Grand Jousting Lists as ${winner.name} lowers a sharpened tourney point and drives straight through ${loser.name}’s breastplate—claiming ${prizeDesc}!`,
            involvedIds: [winner.id, loser.id],
          });
          cb.killTribute(loser, `skewered by ${winner.name} in a lethal Grand Tournament Joust`, winner, logs);
        } else {
          if (rng() < 0.45) {
            cb.inflictWound(loser, `unhorsed by ${winner.name} in the Grand Tournament Joust`);
          }
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: 'field',
            text: `GRAND TOURNAMENT JOUST! Trumpets roar down the Grand Jousting Lists as ${winner.name} shatters ${getPronouns(winner).poss} lance squarely across ${loser.name}’s shield, unhorsing ${getPronouns(loser).obj} in chivalric combat to win ${prizeDesc}!`,
            involvedIds: [winner.id, loser.id],
          });
        }
        cb.refreshTags(winner);
        cb.refreshTags(loser);
      }
    }
  }

  // -------------------------------------------------------------------------
  // 6. ROAMING BOSSES: THE GREEN KNIGHT & THE GREAT QUESTING BEAST
  // -------------------------------------------------------------------------
  if (bossesOn) {
    // 6a. THE GREEN KNIGHT'S BEHEADING GAME
    if (sys.camelotGreenKnightAlive && sys.camelotGreenKnightLocation) {
      const gkLoc = sys.camelotGreenKnightLocation;
      const challengedSet = new Set(sys.camelotGreenKnightChallengedIds ?? []);
      const inSector = living.filter((t) => t.location === gkLoc);
      const freshChallenger = inSector.find((t) => !challengedSet.has(t.id));

      if (freshChallenger && rng() < 0.30) {
        if (!sys.camelotGreenKnightChallengedIds) sys.camelotGreenKnightChallengedIds = [];
        sys.camelotGreenKnightChallengedIds.push(freshChallenger.id);
        sys.camelotTotalGreenKnightTrials = (sys.camelotTotalGreenKnightTrials ?? 0) + 1;
        const cbs = ensureBs(freshChallenger);
        const cp = getPronouns(freshChallenger);

        const flees =
          freshChallenger.str <= 1 && !isHonorableMorality(freshChallenger) && rng() < 0.45;
        const attacksOutright = cbs.camelotRank === 'oathbreaker' && rng() < 0.55;

        if (flees) {
          adjustCamelotHonor(
            state,
            freshChallenger,
            -2,
            logs,
            cb.makeEntryId,
            `${freshChallenger.name} fled the Green Knight’s challenge in cowardice`
          );
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: gkLoc,
            text: `THE GREEN KNIGHT’S SCORN! An emerald-armored giant rides into ${LOC_LABELS[gkLoc]} bearing a holly bough and war-axe, issuing the Beheading Game—${freshChallenger.name} bolts in terror, forfeiting −2 Honor to mocking thunder!`,
            involvedIds: [freshChallenger.id],
          });
          cb.refreshTags(freshChallenger);
        } else if (attacksOutright) {
          const dmg = 34 + freshChallenger.str * 10 + getWeaponTier(freshChallenger) * 5;
          sys.camelotGreenKnightHp = Math.max(0, (sys.camelotGreenKnightHp ?? 130) - dmg);
          if (sys.camelotGreenKnightHp <= 0) {
            sys.camelotGreenKnightAlive = false;
            cbs.camelotHasGreenGirdle = true;
            cbs.camelotGreenGirdleUsed = false;
            if (getArmorTier(freshChallenger) < 4) {
              freshChallenger.armorId = 'knight_full_plate';
            }
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: gkLoc,
              text: `THE GREEN KNIGHT VANQUISHED! Refusing courtly ritual, ${freshChallenger.name} overwhelms the emerald giant in brutal steel combat across ${LOC_LABELS[gkLoc]}—seizing the Green Girdle (lethal-blow ward) and royal plate!`,
              involvedIds: [freshChallenger.id],
            });
          } else {
            cb.inflictWound(freshChallenger, 'The Green Knight’s emerald war-axe');
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: gkLoc,
              text: `CLASH WITH THE GREEN KNIGHT! ${freshChallenger.name} ambushes the Green Knight in ${LOC_LABELS[gkLoc]} (${sys.camelotGreenKnightHp}/${sys.camelotGreenKnightMaxHp} HP)—the emerald giant laughs as ${cp.subj} takes a stinging axe-gash in return!`,
              involvedIds: [freshChallenger.id],
            });
          }
          cb.refreshTags(freshChallenger);
        } else {
          const passRoll =
            0.38 +
            freshChallenger.str * 0.07 +
            freshChallenger.cha * 0.05 +
            (isHonorableMorality(freshChallenger) ? 0.12 : 0);
          if (rng() < passRoll) {
            const existingGirdles = Object.values(state.tributes).filter(
              (x) => x.biomeState?.camelotHasGreenGirdle
            ).length;
            const awardGirdle = existingGirdles < 2;
            if (awardGirdle) {
              cbs.camelotHasGreenGirdle = true;
              cbs.camelotGreenGirdleUsed = false;
            }
            adjustCamelotHonor(
              state,
              freshChallenger,
              2,
              logs,
              cb.makeEntryId,
              `${freshChallenger.name} stood unflinching in the Green Knight’s Beheading Game`
            );
            freshChallenger.donationFund = (freshChallenger.donationFund ?? 0) + 20;
            logs.push({
              id: cb.makeEntryId(),
              category: 'arena',
              locationId: gkLoc,
              text: awardGirdle
                ? `BEHEADING GAME PASSED! ${freshChallenger.name} accepts the Green Knight’s trial in ${LOC_LABELS[gkLoc]} and kneels unflinching before the descending emerald axe—the giant stays his blade at the neck, salutes ${freshChallenger.name}’s courage, and gifts ${cp.obj} the enchanted Green Girdle (+2 Honor & 1 lethal-blow save)!`
                : `BEHEADING GAME PASSED! ${freshChallenger.name} kneels unflinching before the Green Knight’s emerald axe in ${LOC_LABELS[gkLoc]}—the giant booms with laughter, saluting ${freshChallenger.name}’s valor (+2 Honor & +20 Royal Gold)!`,
              involvedIds: [freshChallenger.id],
            });
          } else {
            cb.inflictWound(freshChallenger, 'the Green Knight’s nicked trial-axe');
            adjustCamelotHonor(state, freshChallenger, 1, logs, cb.makeEntryId);
            logs.push({
              id: cb.makeEntryId(),
              category: 'arena',
              locationId: gkLoc,
              text: `THE GREEN KNIGHT’S NICK! ${freshChallenger.name} flinches a hair as the Green Knight’s massive axe falls in ${LOC_LABELS[gkLoc]}—taking a stinging neck-graze scar as a lesson in honor, yet earning +1 Honor for daring to kneel!`,
              involvedIds: [freshChallenger.id],
            });
          }
          cb.refreshTags(freshChallenger);
        }
      }
    }

    // 6b. THE GREAT QUESTING BEAST (Roaming Huntable Quarry)
    if (sys.camelotQuestingBeastAlive && sys.camelotQuestingBeastLocation) {
      const qbLoc = sys.camelotQuestingBeastLocation;
      const hunters = living.filter((t) => t.location === qbLoc);
      if (hunters.length > 0 && rng() < 0.38) {
        const hunter = [...hunters].sort((a, b) => b.str + b.dex - (a.str + a.dex))[0];
        const party = hunter.teamId
          ? hunters.filter((h) => h.teamId === hunter.teamId).slice(0, 3)
          : [hunter];
        const teamPower = party.reduce(
          (sum, m) =>
            sum +
            14 +
            m.str * 7 +
            m.dex * 5 +
            getWeaponTier(m) * 5 +
            (m.biomeState?.camelotWarhorse ? 12 : 0),
          0
        );
        const dmg = Math.round(teamPower * (0.7 + rng() * 0.6));
        sys.camelotQuestingBeastHp = Math.max(0, (sys.camelotQuestingBeastHp ?? 110) - dmg);
        const partyNames = party.map((m) => m.name).join(' & ');

        if (sys.camelotQuestingBeastHp <= 0) {
          sys.camelotQuestingBeastAlive = false;
          sys.camelotQuestingBeastSlayer = hunter.name;
          const hbs = ensureBs(hunter);
          hbs.camelotHuntChampion = true;
          for (const m of party) {
            cb.giveFood(m, Math.round(45 / party.length));
            m.donationFund = (m.donationFund ?? 0) + 25;
            adjustCamelotHonor(state, m, 1, logs, cb.makeEntryId);
            cb.refreshTags(m);
          }
          logs.push({
            id: cb.makeEntryId(),
            category: 'combat',
            locationId: qbLoc,
            text: `THE GREAT QUESTING BEAST SLAIN! Baying like thirty hounds, the scaled leopard-serpent falls to ${partyNames} in ${LOC_LABELS[qbLoc]}—crowning ${hunter.name} Champion of the Hunt (+1.0 Combat, 45 lbs feast meat & +25 Gold)!`,
            involvedIds: party.map((m) => m.id),
          });
        } else {
          const victim = pick(party, rng);
          const lethalRisk = (victim.criticalInjuries.length >= 2 || isBloodMoon) && rng() < 0.34;
          if (lethalRisk) {
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: qbLoc,
              text: `QUESTING BEAST RAMPAGE! Wounded by ${partyNames} (${sys.camelotQuestingBeastHp}/${sys.camelotQuestingBeastMaxHp} HP), the barking Questing Beast lunges back through ${LOC_LABELS[qbLoc]} and mauls ${victim.name} fatally!`,
              involvedIds: party.map((m) => m.id),
            });
            cb.killTribute(victim, 'mauled by the Great Questing Beast', null, logs);
          } else {
            cb.inflictWound(victim, 'the Great Questing Beast’s talons');
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: qbLoc,
              text: `HUNTING THE QUESTING BEAST! ${partyNames} drive steel into the barking Questing Beast across ${LOC_LABELS[qbLoc]} (${sys.camelotQuestingBeastHp}/${sys.camelotQuestingBeastMaxHp} HP), though its armored tail gashes ${victim.name} before it bounds into the fog!`,
              involvedIds: party.map((m) => m.id),
            });
          }
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 7. MORGANA LE FAY'S DARK SORCERY & MORDRED'S BLACK KNIGHT
  // -------------------------------------------------------------------------
  if (morganaOn) {
    // 7a. Morgana's Dark Bargains & Nightshade Hexes
    if (sys.camelotMorganaLocation) {
      const mLoc = sys.camelotMorganaLocation;
      const temptedCandidates = living.filter(
        (t) =>
          t.location === mLoc &&
          (!t.biomeState?.camelotDarkPact || (isBloodMoon && !hasRealWeapon(t))) &&
          (t.biomeState?.camelotRank === 'oathbreaker' ||
            t.criticalInjuries.length > 0 ||
            !hasRealWeapon(t) ||
            isRuthlessMorality(t))
      );
      if (temptedCandidates.length > 0 && rng() < (isNight ? 0.28 : 0.16)) {
        const target = pick(temptedCandidates, rng);
        const tbs = ensureBs(target);
        const accepts =
          tbs.camelotRank === 'oathbreaker' ||
          isRuthlessMorality(target) ||
          (target.criticalInjuries.length >= 2 && !isHonorableMorality(target)) ||
          rng() < 0.35;

        if (accepts) {
          sys.camelotTotalDarkBargains = (sys.camelotTotalDarkBargains ?? 0) + 1;
          tbs.camelotDarkPact = true;
          const hadWounds = target.criticalInjuries.length > 0;
          if (hadWounds) target.criticalInjuries = [];

          const rival = living.find(
            (o) => o.id !== target.id && (!target.teamId || o.teamId !== target.teamId)
          );
          if (getWeaponTier(target) < 4 && target.weaponId !== 'excalibur_blade') {
            target.weaponId = 'mordred_cursed_flail';
            adjustCamelotHonor(
              state,
              target,
              -3,
              logs,
              cb.makeEntryId,
              `${target.name} sealed a dark pact with Morgana le Fay`
            );
            logs.push({
              id: cb.makeEntryId(),
              category: 'arena',
              locationId: mLoc,
              text: `MORGANA’S DARK BARGAIN! Cloaked in violet mist inside ${LOC_LABELS[mLoc]}, Morgana le Fay ${hadWounds ? 'knits ' + target.name + '’s wounds with black fire and ' : ''}presses Mordred’s Cursed Iron Flail into ${target.name}’s grip (+1.1 Dark Sorcery Combat, −3 Honor)!`,
              involvedIds: [target.id],
            });
          } else if (rival) {
            const rbs = ensureBs(rival);
            rbs.camelotMorganaHexTurns = 2;
            const alreadyPoisoned = rival.criticalInjuries.some((ci) => ci.kind === 'poison');
            if (!alreadyPoisoned) {
              rival.criticalInjuries.push({
                id: cb.makeEntryId(),
                kind: 'poison',
                woundType: 'Morgana’s Nightshade Hex',
                daysRemaining: 2,
                causedById: target.id,
                causedByName: `${target.name} (Morgana’s Nightshade Hex)`,
              });
            }
            adjustCamelotHonor(
              state,
              target,
              -3,
              logs,
              cb.makeEntryId,
              `${target.name} invoked Morgana’s Nightshade Hex against ${rival.name}`
            );
            logs.push({
              id: cb.makeEntryId(),
              category: 'hazard',
              locationId: mLoc,
              text: `MORGANA’S NIGHTSHADE HEX! ${target.name} seals a dark bargain with Morgana le Fay in ${LOC_LABELS[mLoc]}—violet nightshade fumes coil around ${rival.name}’s armor (−1.2 Combat & Nightshade Hex for 2 phases, −3 Honor to ${target.name})!`,
              involvedIds: [target.id, rival.id],
            });
            cb.refreshTags(rival);
          } else {
            adjustCamelotHonor(state, target, -3, logs, cb.makeEntryId);
            logs.push({
              id: cb.makeEntryId(),
              category: 'arena',
              locationId: mLoc,
              text: `MORGANA’S DARK PACT! ${target.name} drinks from Morgana le Fay’s silver vial in ${LOC_LABELS[mLoc]}, surging with forbidden sorcery (+1.1 Dark Combat, −3 Honor)!`,
              involvedIds: [target.id],
            });
          }
          cb.refreshTags(target);
        } else {
          adjustCamelotHonor(
            state,
            target,
            1,
            logs,
            cb.makeEntryId,
            `${target.name} spurned Morgana le Fay’s dark temptation`
          );
          logs.push({
            id: cb.makeEntryId(),
            category: 'arena',
            locationId: mLoc,
            text: `TEMPTATION SPURNED! Morgana le Fay whispers promises of cursed power in ${LOC_LABELS[mLoc]}, but ${target.name} refuses her violet chalice and walks away uncorrupted (+1 Honor)!`,
            involvedIds: [target.id],
          });
          cb.refreshTags(target);
        }
      }
    }

    // 7b. Mordred's Black Knight (Hunts Excalibur Wielder & Honorable Knights)
    if (sys.camelotBlackKnightAlive && sys.camelotBlackKnightLocation) {
      const bkLoc = sys.camelotBlackKnightLocation;
      const inSector = living.filter((t) => t.location === bkLoc);
      if (inSector.length > 0 && rng() < (isNight || isBloodMoon ? 0.42 : 0.26)) {
        const target =
          inSector.find((t) => t.biomeState?.camelotHasExcalibur || t.weaponId === 'excalibur_blade') ??
          inSector.find((t) => t.biomeState?.camelotRank === 'knight') ??
          pick(inSector, rng);

        const tPower =
          target.str * 1.5 +
          target.dex * 1.1 +
          getWeaponTier(target) * 1.3 +
          getArmorTier(target) * 0.9 +
          getCamelotCombatModifier(state, target).bonus * 1.5 +
          rng() * 5.0;
        const bkPower = (isBloodMoon ? 17.5 : 14.2) + rng() * 4.5;

        if (tPower >= bkPower) {
          const dmg = Math.round(35 + target.str * 9 + (target.weaponId === 'excalibur_blade' ? 35 : 12));
          sys.camelotBlackKnightHp = Math.max(0, (sys.camelotBlackKnightHp ?? 125) - dmg);
          if (sys.camelotBlackKnightHp <= 0) {
            sys.camelotBlackKnightAlive = false;
            adjustCamelotHonor(
              state,
              target,
              2,
              logs,
              cb.makeEntryId,
              `${target.name} slew Mordred’s Black Knight`
            );
            let spoil = '+25 Royal Favor';
            target.donationFund = (target.donationFund ?? 0) + 25;
            if (getArmorTier(target) < 4) {
              target.armorId = 'knight_full_plate';
              spoil = 'Round-Table Full Steel Plate (Tier 4) & +25 Royal Favor';
            } else if (getWeaponTier(target) < 4 && target.weaponId !== 'excalibur_blade') {
              target.weaponId = 'mordred_cursed_flail';
              spoil = 'Mordred’s Cursed Iron Flail (Tier 4) & +25 Royal Favor';
            }
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: bkLoc,
              text: `MORDRED’S BLACK KNIGHT FALLS! In a clash of sparks across ${LOC_LABELS[bkLoc]}, ${target.name} shatters the Black Knight’s helm and claims ${spoil} (+2 Honor)!`,
              involvedIds: [target.id],
            });
            cb.refreshTags(target);
          } else {
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: bkLoc,
              text: `DUEL WITH THE BLACK KNIGHT! ${target.name} drives Mordred’s Black Knight back across ${LOC_LABELS[bkLoc]} with a ringing counter-strike (${sys.camelotBlackKnightHp}/${sys.camelotBlackKnightMaxHp} HP)!`,
              involvedIds: [target.id],
            });
          }
        } else {
          const lethal = (bkPower - tPower >= 3.2 || target.criticalInjuries.length >= 2) && rng() < 0.52;
          if (lethal) {
            sys.camelotBlackKnightKills = (sys.camelotBlackKnightKills ?? 0) + 1;
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: bkLoc,
              text: `BLACK KNIGHT AMBUSH! Mordred’s Black Knight emerges from the silver fog of ${LOC_LABELS[bkLoc]} and cleaves ${target.name} down with merciless dark steel!`,
              involvedIds: [target.id],
            });
            cb.killTribute(target, 'cut down by Mordred’s Black Knight', null, logs);
          } else {
            cb.inflictWound(target, 'Mordred’s Black Knight');
            logs.push({
              id: cb.makeEntryId(),
              category: 'combat',
              locationId: bkLoc,
              text: `BLACK KNIGHT STRIKE! Mordred’s Black Knight intercepts ${target.name} in ${LOC_LABELS[bkLoc]}, gouging deep past ${getPronouns(target).poss} guard before ${target.name} breaks clear!`,
              involvedIds: [target.id],
            });
          }
        }
      }
    }
  }
}

export function getCamelotMapOverlay(state: EngineState): {
  bannerTitle: string;
  bannerDetail: string;
  entities: BiomeMapEntity[];
  sectorBadges: Record<LocationId, Array<{ label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }>>;
} {
  const sys = state.biomeSystemState ?? {};
  const living = getLiving(state);
  const entities: BiomeMapEntity[] = [];
  const sectorBadges: Record<
    LocationId,
    Array<{ label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }>
  > = {
    cornucopia: [],
    forest: [],
    field: [],
    lake: [],
  };

  if (sys.camelotGreenKnightAlive && sys.camelotGreenKnightLocation) {
    entities.push({
      id: 'camelot_green_knight',
      name: 'The Green Knight',
      location: sys.camelotGreenKnightLocation,
      colorHex: '#10B981',
      icon: 'giant',
      detail: `Beheading Game · ${sys.camelotGreenKnightHp ?? 130}/${sys.camelotGreenKnightMaxHp ?? 130} HP`,
    });
  }

  if (sys.camelotQuestingBeastAlive && sys.camelotQuestingBeastLocation) {
    entities.push({
      id: 'camelot_questing_beast',
      name: 'Questing Beast',
      location: sys.camelotQuestingBeastLocation,
      colorHex: '#F59E0B',
      icon: 'beast',
      detail: `Apex Quarry · ${sys.camelotQuestingBeastHp ?? 100}/${sys.camelotQuestingBeastMaxHp ?? 100} HP`,
    });
  }

  if (sys.camelotBlackKnightAlive && sys.camelotBlackKnightLocation) {
    entities.push({
      id: 'camelot_black_knight',
      name: "Mordred's Black Knight",
      location: sys.camelotBlackKnightLocation,
      colorHex: '#9333EA',
      icon: 'army',
      detail: `Excalibur Hunter · ${sys.camelotBlackKnightHp ?? 125}/${sys.camelotBlackKnightMaxHp ?? 125} HP`,
    });
  }

  if (state.config.camelotMorganaSorceryEnabled !== false && sys.camelotMorganaLocation) {
    entities.push({
      id: 'camelot_morgana',
      name: 'Morgana le Fay',
      location: sys.camelotMorganaLocation,
      colorHex: '#C026D3',
      icon: 'ghost',
      detail: 'Dark Bargains & Hexes',
    });
  }

  if (sys.camelotMerlinLocation) {
    entities.push({
      id: 'camelot_merlin',
      name: 'Merlin',
      location: sys.camelotMerlinLocation,
      colorHex: '#38BDF8',
      icon: 'ring',
      detail: 'Prophecies & Runes',
    });
  }

  // Sector badges
  if (state.config.camelotExcaliburEnabled !== false) {
    if (sys.camelotExcaliburState === 'in_stone') {
      sectorBadges.cornucopia.push({ label: 'SWORD IN STONE', tone: 'magic' });
    } else if (sys.camelotExcaliburState === 'lady_of_lake') {
      sectorBadges.lake.push({ label: 'LADY OF LAKE · EXCALIBUR', tone: 'magic' });
    } else if (sys.camelotExcaliburHolderId) {
      const holder = state.tributes[sys.camelotExcaliburHolderId];
      if (holder && holder.alive) {
        sectorBadges[holder.location].push({ label: `EXCALIBUR (${holder.name})`, tone: 'magic' });
      }
    }
  }
  sectorBadges.cornucopia.push({ label: 'ROUND TABLE HEARTH', tone: 'info' });
  sectorBadges.forest.push({ label: 'MERLIN & OUTLAWS', tone: 'info' });
  if (state.config.camelotJoustsEnabled !== false) {
    sectorBadges.field.push({ label: 'TOURNAMENT JOUSTS', tone: 'warn' });
  }
  sectorBadges.lake.push({
    label: sys.camelotExcaliburScabbardClaimed ? 'AVALON MISTS' : 'AVALON SCABBARD',
    tone: 'info',
  });
  if ((state.config.camelotGrailMode ?? 'relic_boon') !== 'off' && !sys.camelotGrailFoundById) {
    sectorBadges.forest.push({ label: 'GRAIL TRAIL', tone: 'magic' });
    sectorBadges.lake.push({ label: 'GRAIL SHRINE', tone: 'magic' });
  }

  const knights = living.filter((t) => t.biomeState?.camelotRank === 'knight').length;
  const oathbreakers = living.filter((t) => t.biomeState?.camelotRank === 'oathbreaker').length;
  const exHolder = sys.camelotExcaliburHolderId ? state.tributes[sys.camelotExcaliburHolderId] : null;
  const exLabel =
    state.config.camelotExcaliburEnabled === false
      ? 'Excalibur Off'
      : exHolder && exHolder.alive
      ? `Excalibur: ${exHolder.name}`
      : sys.camelotExcaliburState === 'lady_of_lake'
      ? 'Excalibur: Lady of the Lake'
      : 'Excalibur: In the Stone';
  const grailHolder = sys.camelotGrailFoundById ? state.tributes[sys.camelotGrailFoundById] : null;
  const grailLabel =
    (state.config.camelotGrailMode ?? 'relic_boon') === 'off'
      ? ''
      : grailHolder
      ? ` · Grail: ${grailHolder.name}`
      : ' · Holy Grail Unclaimed';

  return {
    bannerTitle: `Camelot: ${exLabel} · ${knights} Knight${knights === 1 ? '' : 's'} / ${oathbreakers} Oathbreaker${oathbreakers === 1 ? '' : 's'}${grailLabel}`,
    bannerDetail:
      'Draw Excalibur at the Anvil or Avalon · Earn Knighthood or accept Morgana’s Dark Pact · Joust on the Lists & face the Green Knight.',
    entities,
    sectorBadges,
  };
}
