import { getArenaTheme } from './arenaThemes';
import {
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  BiomeTributeState,
  BossEntitySnapshot,
  EngineState,
  LocationId,
  LogEntry,
  RomanceRecord,
  TributeState,
  WEAPONS,
} from './types';

export interface HolidayPhaseCallbacks {
  kill: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void;
  injureSimple: (victim: TributeState, desc: string) => void;
  addPopularity: (t: TributeState, delta: number) => void;
  refreshTags: (t: TributeState) => string[];
  makeEntryId: () => string;
  rng: () => number;
}

export interface HolidayHazardCallbacks {
  injure: (
    victim: TributeState,
    kind: 'blunt' | 'claw_gash' | 'burn' | 'poison' | 'hypothermia',
    makeText: (part: string) => string
  ) => void;
  kill: (victim: TributeState, cause: string, killerId: string | null) => void;
  makeEntryId: () => string;
  rng: () => number;
}

const ALL_LOCS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCS: LocationId[] = ['forest', 'field', 'lake'];

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function getPronouns(t: TributeState): { subj: string; obj: string; poss: string; refl: string } {
  if (t.pronouns === 'he/him') return { subj: 'he', obj: 'him', poss: 'his', refl: 'himself' };
  if (t.pronouns === 'she/her') return { subj: 'she', obj: 'her', poss: 'her', refl: 'herself' };
  return { subj: 'they', obj: 'them', poss: 'their', refl: 'themselves' };
}

function ensureTributeBiome(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function ensureSys(state: EngineState) {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  return state.biomeSystemState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId ?? 'classic');
  return theme.locationLabels[loc] ?? loc;
}

function phaseLabelOf(state: EngineState, isNight: boolean, dayNumber: number): string {
  if (dayNumber <= 0) return 'Bloodbath';
  return `${isNight ? 'Night' : 'Day'} ${dayNumber}`;
}

function upgradeWeaponIfBetter(t: TributeState, weaponId: string): boolean {
  const nextW = WEAPONS[weaponId];
  if (!nextW) return false;
  const curW = t.weaponId ? WEAPONS[t.weaponId] : null;
  if (!curW || nextW.tier >= curW.tier) {
    t.weaponId = weaponId;
    return true;
  }
  return false;
}

export function isHolidayBiome(biomeId: string | undefined): boolean {
  return biomeId === 'north_pole' || biomeId === 'cursed_fairground' || biomeId === 'rose_chateau';
}

// ============================================================================
// INITIALIZATION
// ============================================================================

export function initHolidayBiome(
  state: EngineState,
  living: TributeState[],
  rng: () => number
): void {
  const biomeId = state.config.arenaThemeId;
  const sys = ensureSys(state);

  if (biomeId === 'north_pole') {
    for (const t of living) {
      const bs = ensureTributeBiome(t);
      bs.naughtyScore = t.morality === 'good' ? 2 : t.morality === 'evil' ? -2 : 0;
      bs.hasClockworkToySoldier = false;
      bs.clockworkToySoldierUses = 0;
      bs.hasCursedCoal = false;
      bs.krampusMarked = false;
      bs.northPoleNiceDeeds = 0;
      bs.northPoleNaughtyDeeds = 0;
    }
    sys.krampusLocation = pick(OUTER_LOCS, rng);
    sys.krampusAlive = true;
    sys.krampusHp = 110;
    sys.krampusEnraged = false;
    sys.krampusKills = 0;
    sys.krampusKilledNames = [];
    sys.krampusSlayerName = null;
    sys.northPoleSleighDropDone = false;
    sys.northPoleAuroraActive = false;
    return;
  }

  if (biomeId === 'cursed_fairground') {
    for (const t of living) {
      const bs = ensureTributeBiome(t);
      bs.carnivalTickets = rng() < 0.35 ? 1 : 0;
      bs.cursedMask = false;
      bs.zoltarTokens = 0;
      bs.trickOrTreatCount = 0;
      bs.carnivalRiggedWeapon = false;
      bs.fairgroundIllusionDazed = false;
    }
    sys.pumpkinKingLocation = pick(['forest', 'field'] as LocationId[], rng);
    sys.pumpkinKingAlive = true;
    sys.pumpkinKingHp = 105;
    sys.pumpkinKingEnraged = false;
    sys.pumpkinKingKills = 0;
    sys.pumpkinKingKilledNames = [];
    sys.pumpkinKingSlayerName = null;
    sys.fairgroundTicketsRedeemed = 0;
    return;
  }

  if (biomeId === 'rose_chateau') {
    for (const t of living) {
      const bs = ensureTributeBiome(t);
      bs.hasMasqueradeMask = true;
      bs.masqueradeUnmasked = false;
      bs.roseScornedFury = false;
      bs.roseBriarBleeding = false;
      bs.roseBallroomDuelsWon = 0;
      bs.roseCupidTruceTurns = 0;
    }
    sys.roseMasqueradeNight = false;
    sys.roseDuelsHeld = 0;
    sys.roseCupidBowClaimedById = null;
  }
}

// ============================================================================
// TAGS, COMBAT BONUS & FATAL SAVE
// ============================================================================

export function getHolidayTributeTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs || !t.alive) return [];
  const tags: string[] = [];

  // North Pole
  if (typeof bs.naughtyScore === 'number') {
    if (bs.naughtyScore >= 2) tags.push('Nice List');
    else if (bs.naughtyScore <= -2) tags.push('Naughty List');
  }
  if (bs.hasClockworkToySoldier && (bs.clockworkToySoldierUses ?? 0) > 0) {
    tags.push('Clockwork Toy-Soldier');
  }
  if (bs.hasCursedCoal) tags.push('Cursed Coal');

  // Cursed Fairground
  if ((bs.carnivalTickets ?? 0) > 0) tags.push(`Tickets: ${bs.carnivalTickets}`);
  if (bs.cursedMask) tags.push('Cursed Mask');
  if ((bs.zoltarTokens ?? 0) > 0) tags.push(`Zoltar Token x${bs.zoltarTokens}`);
  if (bs.fairgroundIllusionDazed) tags.push('Mirror-Dazed');

  // Rose-Thorn Château
  if (bs.hasMasqueradeMask && !bs.masqueradeUnmasked) tags.push('Masquerade Mask');
  if (bs.roseScornedFury) tags.push('Scorned Fury');
  if (bs.roseBriarBleeding) tags.push('Briar Bleed');
  if ((bs.roseCupidTruceTurns ?? 0) > 0) tags.push('Cupid Truce');

  return tags;
}

export function getHolidayCombatBonus(t: TributeState, isNight: boolean): number {
  const bs = t.biomeState;
  if (!bs || !t.alive) return 0;
  let bonus = 0;

  // North Pole
  if (bs.hasClockworkToySoldier && (bs.clockworkToySoldierUses ?? 0) > 0) {
    bonus += 1.8;
  }
  if (bs.hasCursedCoal) {
    bonus -= 0.5;
  }

  // Cursed Harvest Fairground
  if (bs.cursedMask) {
    bonus += isNight ? 1.6 : 1.0;
  }
  if (bs.fairgroundIllusionDazed) {
    bonus -= 1.2;
  }

  // Rose-Thorn Château
  if (bs.hasMasqueradeMask && !bs.masqueradeUnmasked) {
    bonus += 0.9;
  }
  if (bs.roseScornedFury) {
    bonus += 2.3;
  }
  if (bs.roseBriarBleeding) {
    bonus -= 0.9;
  }
  if ((bs.roseBallroomDuelsWon ?? 0) > 0) {
    bonus += Math.min(1.5, (bs.roseBallroomDuelsWon ?? 0) * 0.6);
  }

  return bonus;
}

export function tryHolidayPreventDeath(
  victim: TributeState,
  cause: string,
  state: EngineState,
  logs: LogEntry[],
  makeEntryId: () => string,
  refreshTags: (t: TributeState) => string[]
): boolean {
  const bs = victim.biomeState;
  if (!bs || !victim.alive) return false;
  const biomeId = state.config.arenaThemeId;
  const lowerCause = cause.toLowerCase();
  const isExecution = /execut|finish|no mercy|downed|suicide/i.test(lowerCause);

  // Cursed Harvest Fairground: Zoltar Fortune-Teller Token miraculously dodges one lethal Arena Event or ambush!
  if (biomeId === 'cursed_fairground' && (bs.zoltarTokens ?? 0) > 0 && !isExecution) {
    bs.zoltarTokens = Math.max(0, (bs.zoltarTokens ?? 1) - 1);
    if (state.finalEventOccurred) {
      victim.location = 'cornucopia';
    }
    refreshTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'sponsor',
      text: `ZOLTAR’S FORTUNE! ${victim.name}’s brass Zoltar Fortune-Teller Token flares violet and cracks in half—rewinding fate by a heartbeat so ${victim.name} narrowly cheats death (${cause})${
        state.finalEventOccurred ? ` and scrambles safely into ${locLabel(state, 'cornucopia')} for the final showdown!` : ' and dives clear!'
      }`,
      involvedIds: [victim.id],
    });
    // Mild recovery boost so they don't immediately keel over from hunger/bleed
    victim.hunger = Math.max(0, victim.hunger - 1);
    if (victim.criticalInjuries.length >= 2) {
      victim.criticalInjuries = victim.criticalInjuries.slice(0, 1);
    }
    return true;
  }

  // North Pole: Clockwork Toy-Soldier Ally sacrifices itself to block a lethal ambush/hazard!
  if (
    biomeId === 'north_pole' &&
    bs.hasClockworkToySoldier &&
    (bs.clockworkToySoldierUses ?? 0) > 0 &&
    !isExecution &&
    !/starv|dehydrat|infection|illness/i.test(lowerCause)
  ) {
    bs.hasClockworkToySoldier = false;
    bs.clockworkToySoldierUses = 0;
    if (state.finalEventOccurred) {
      victim.location = 'cornucopia';
    }
    refreshTags(victim);
    const p = getPronouns(victim);
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      text: `TOY-SOLDIER SACRIFICE! ${victim.name}’s wound-up Clockwork Toy-Soldier lunges between ${victim.name} and the killing blow (${cause}), shattering into brass gears and springs so ${p.subj} survives${
        state.finalEventOccurred ? ` and reaches ${locLabel(state, 'cornucopia')}!` : '!'
      }`,
      involvedIds: [victim.id],
    });
    return true;
  }

  return false;
}

// ============================================================================
// KILL / DEATH HOOKS
// ============================================================================

export function handleHolidayDeathHook(
  state: EngineState,
  killer: TributeState | null,
  victim: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string,
  refreshTags: (t: TributeState) => string[]
): void {
  const biomeId = state.config.arenaThemeId;
  if (!isHolidayBiome(biomeId)) return;

  if (biomeId === 'north_pole' && killer && killer.alive) {
    const kbs = ensureTributeBiome(killer);
    kbs.naughtyScore = Math.max(-8, (kbs.naughtyScore ?? 0) - 2);
    kbs.northPoleNaughtyDeeds = (kbs.northPoleNaughtyDeeds ?? 0) + 1;
    // Toy soldier loses 1 charge after combat kill assist
    if (kbs.hasClockworkToySoldier && (kbs.clockworkToySoldierUses ?? 0) > 0) {
      kbs.clockworkToySoldierUses = Math.max(0, (kbs.clockworkToySoldierUses ?? 1) - 1);
      if (kbs.clockworkToySoldierUses === 0) {
        kbs.hasClockworkToySoldier = false;
      }
    }
    refreshTags(killer);
  }

  if (biomeId === 'rose_chateau') {
    // Killing unmasks the killer if still masked
    if (killer && killer.alive) {
      const kbs = ensureTributeBiome(killer);
      if (kbs.hasMasqueradeMask && !kbs.masqueradeUnmasked) {
        kbs.masqueradeUnmasked = true;
        kbs.hasMasqueradeMask = false;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `UNMASKED AT THE CHÂTEAU! Blood splatters across ${killer.name}’s Venetian masquerade mask, shattering ${getPronouns(killer).poss} disguise before the Capitol cameras!`,
          involvedIds: [killer.id],
        });
        refreshTags(killer);
      }
    }

    // Any surviving lover of the fallen tribute ignites Scorned Fury!
    const partnerIds = new Set<string>(victim.loverIds ?? []);
    if (victim.loverId) partnerIds.add(victim.loverId);
    for (const pid of partnerIds) {
      const lover = state.tributes[pid];
      if (!lover || !lover.alive || (killer && lover.id === killer.id)) continue;
      const lbs = ensureTributeBiome(lover);
      if (!lbs.roseScornedFury) {
        lbs.roseScornedFury = true;
        lbs.masqueradeUnmasked = true;
        lbs.hasMasqueradeMask = false;
        logs.push({
          id: makeEntryId(),
          category: 'romance',
          text: `SCORNED FURY! Hearing of ${victim.name}’s death across the moonlit gardens, ${lover.name} tears off ${getPronouns(lover).poss} velvet mask in a storm of grief and vengeance (+2.3 Combat Fury)!`,
          involvedIds: killer ? [lover.id, victim.id, killer.id] : [lover.id, victim.id],
        });
        refreshTags(lover);
      }
    }
  }
}

// ============================================================================
// MAIN PHASE TICK — ALL 3 HOLIDAY BIOMES
// ============================================================================

export function runHolidayBiomePhaseTick(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: HolidayPhaseCallbacks
): void {
  const biomeId = state.config.arenaThemeId;
  if (living.length < 2) return;

  if (biomeId === 'north_pole') {
    runNorthPolePhase(state, living, isNight, dayNumber, logs, cb);
  } else if (biomeId === 'cursed_fairground') {
    runCursedFairgroundPhase(state, living, isNight, dayNumber, logs, cb);
  } else if (biomeId === 'rose_chateau') {
    runRoseChateauPhase(state, living, isNight, dayNumber, logs, cb);
  }
}

// ----------------------------------------------------------------------------
// 1. NORTH POLE & SANTA'S WORKSHOP
// ----------------------------------------------------------------------------

function runNorthPolePhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: HolidayPhaseCallbacks
): void {
  const sys = ensureSys(state);
  const { rng, makeEntryId, addPopularity, refreshTags, injureSimple, kill } = cb;
  const krampusAlive = sys.krampusAlive !== false;

  // A. Polar Twilight / Aurora Visibility Surge (Night toggle)
  if (isNight && dayNumber >= 1 && rng() < 0.28) {
    sys.northPoleAuroraActive = true;
    const beneficiary = pick(living, rng);
    addPopularity(beneficiary, 0.5);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `POLAR AURORA SURGE: Emerald and violet northern lights blaze overhead, illuminating footprints across the snowdrifts and letting ${beneficiary.name} spot approaching rivals from afar!`,
      involvedIds: [beneficiary.id],
    });
  } else {
    sys.northPoleAuroraActive = false;
  }

  // B. Organic Naughty / Nice Deeds (sharing, tending, or sabotaging)
  if (dayNumber >= 1 && rng() < 0.52) {
    const actor = pick(living, rng);
    const abs = ensureTributeBiome(actor);
    const teammates = living.filter((o) => o.id !== actor.id && o.teamId && o.teamId === actor.teamId);
    const canBeNice =
      actor.morality === 'good' ||
      (actor.morality === 'neutral' && rng() < 0.55) ||
      (teammates.length > 0 && rng() < 0.45);
    if (canBeNice) {
      abs.naughtyScore = Math.min(8, (abs.naughtyScore ?? 0) + 1);
      abs.northPoleNiceDeeds = (abs.northPoleNiceDeeds ?? 0) + 1;
      if (abs.hasCursedCoal && (abs.naughtyScore ?? 0) >= 1) {
        abs.hasCursedCoal = false;
      }
      if (teammates.length > 0) {
        const ally = pick(teammates, rng);
        ally.hunger = Math.max(0, ally.hunger - 1);
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `NICE LIST DEED: ${actor.name} shares warm hearth rations and dry mittens with ${ally.name} in ${locLabel(state, actor.location)} — climbing higher on Santa’s Nice List!`,
          involvedIds: [actor.id, ally.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `NICE LIST DEED: ${actor.name} leaves spare firewood and a lit lantern at a shelter marker in ${locLabel(state, actor.location)}, earning favor on Santa’s Nice List.`,
          involvedIds: [actor.id],
        });
      }
      refreshTags(actor);
    } else if (actor.morality === 'evil' || rng() < 0.35) {
      abs.naughtyScore = Math.max(-8, (abs.naughtyScore ?? 0) - 1);
      abs.northPoleNaughtyDeeds = (abs.northPoleNaughtyDeeds ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `NAUGHTY LIST DEED: ${actor.name} smashes a trail lantern and rigs tripwire bells along ${locLabel(state, actor.location)} — sliding further onto Santa’s Naughty List!`,
        involvedIds: [actor.id],
      });
      refreshTags(actor);
    }
  }

  // C. Santa's Workshop Assembly & Misfit Toys (Workshop holders + rare crashed-sleigh salvage)
  const workshopHolders = living.filter((t) => t.location === 'cornucopia');
  const eligibleSalvagers = living.filter(
    (t) => !t.biomeState?.hasClockworkToySoldier && (t.int >= 2 || t.location === 'cornucopia')
  );
  if (workshopHolders.length > 0 && rng() < 0.65) {
    const crafter = pick(workshopHolders, rng);
    const cbs = ensureTributeBiome(crafter);
    if (!cbs.hasClockworkToySoldier && (crafter.int >= 2 || rng() < 0.65)) {
      cbs.hasClockworkToySoldier = true;
      cbs.clockworkToySoldierUses = 2;
      addPopularity(crafter, 1);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `WORKSHOP ASSEMBLY: Inside Santa’s Workshop, ${crafter.name} winds up a brass-armored Clockwork Toy-Soldier ally—capable of flanking rivals in combat and absorbing a lethal ambush!`,
        involvedIds: [crafter.id],
      });
      refreshTags(crafter);
    } else {
      const target = living.find(
        (o) =>
          o.id !== crafter.id &&
          o.location === 'cornucopia' &&
          (!o.teamId || o.teamId !== crafter.teamId)
      );
      if (target) {
        cbs.naughtyScore = Math.max(-8, (cbs.naughtyScore ?? 0) - 1);
        injureSimple(target, 'sabotaged workshop conveyor laceration');
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `WORKSHOP SABOTAGE: ${crafter.name} reverses a heavy toy-assembly conveyor in Santa’s Workshop, hurling jagged gears into ${target.name}!`,
          involvedIds: [crafter.id, target.id],
        });
        refreshTags(crafter);
      }
    }
  } else if (dayNumber >= 1 && eligibleSalvagers.length > 0 && rng() < 0.22) {
    const crafter = pick(eligibleSalvagers, rng);
    const cbs = ensureTributeBiome(crafter);
    cbs.hasClockworkToySoldier = true;
    cbs.clockworkToySoldierUses = 2;
    addPopularity(crafter, 0.8);
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      text: `WORKSHOP ASSEMBLY: From an overturned cargo crate in ${locLabel(state, crafter.location)}, ${crafter.name} repairs and winds up a Misfit Clockwork Toy-Soldier ally—ready to flank rivals or absorb an ambush!`,
      involvedIds: [crafter.id],
    });
    refreshTags(crafter);
  }

  // D. Steaming Geothermal Hot-Cocoa Pond Flavor (lake visitors)
  const pondVisitors = living.filter((t) => t.location === 'lake');
  if (pondVisitors.length > 0 && rng() < 0.28) {
    const visitor = pick(pondVisitors, rng);
    if (rng() < 0.72) {
      visitor.hunger = Math.max(0, visitor.hunger - 1);
      visitor.thirst = Math.max(0, visitor.thirst - 2);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `GEOTHERMAL COCOA VENTS: ${visitor.name} warms ${getPronouns(visitor).poss} frostbitten hands beside steaming mineral vents at the Frozen Hot-Cocoa Pond, thawing rations and restoring warmth.`,
        involvedIds: [visitor.id],
      });
    } else {
      const p = getPronouns(visitor);
      injureSimple(visitor, 'thin-ice hypothermia plunge');
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `THIN ICE CRACK! The warm thermal current weakens the crust beneath ${visitor.name} at the Frozen Hot-Cocoa Pond—${p.subj} plunges waist-deep before clawing back onto solid ice, shivering violently!`,
        involvedIds: [visitor.id],
      });
    }
  }

  // E. Christmas Eve Midnight Sleigh Drop (Mid-Game Event, Day 2–4 Night)
  if (isNight && !sys.northPoleSleighDropDone && dayNumber >= 2 && (dayNumber >= 3 || rng() < 0.5)) {
    sys.northPoleSleighDropDone = true;
    const nicePool = living.filter((t) => (t.biomeState?.naughtyScore ?? 0) >= 1);
    const naughtyPool = living.filter((t) => (t.biomeState?.naughtyScore ?? 0) <= -1);
    const nicePick = nicePool.length > 0 ? pick(nicePool, rng) : null;
    const naughtyPick = naughtyPool.length > 0 ? pick(naughtyPool, rng) : null;

    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `CHRISTMAS EVE MIDNIGHT SLEIGH DROP! Sleigh bells echo across the polar sky as crimson parachutes drop wrapped gift boxes into every sector of the North Pole!`,
      involvedIds: living.slice(0, 6).map((t) => t.id),
    });

    if (nicePick) {
      nicePick.hunger = 0;
      nicePick.thirst = 0;
      if (nicePick.criticalInjuries.length > 0) {
        nicePick.criticalInjuries = nicePick.criticalInjuries.slice(0, -1);
      }
      addPopularity(nicePick, 1.5);
      upgradeWeaponIfBetter(nicePick, 'reindeer_bow');
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `NICE LIST GIFT BOX: ${nicePick.name} unwraps a gold-ribboned crate in ${locLabel(state, nicePick.location)} packed with steaming cocoa, thermal med-wraps, and Arctic gear!`,
        involvedIds: [nicePick.id],
      });
    }

    if (naughtyPick) {
      const nbs = ensureTributeBiome(naughtyPick);
      if (rng() < 0.55) {
        nbs.hasCursedCoal = true;
        nbs.krampusMarked = true;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `CURSED COAL TRAP: ${naughtyPick.name} rips open a black-ribboned parcel only to find a smoking Lump of Cursed Coal—its brimstone scent beacons straight to Krampus!`,
          involvedIds: [naughtyPick.id],
        });
      } else {
        injureSimple(naughtyPick, 'jack-in-the-box shrapnel blast');
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `NAUGHTY LIST JACK-IN-THE-BOX! A grinning spring-loaded toy erupts from ${naughtyPick.name}’s wrapped crate in a burst of sparks and shrapnel, wounding ${naughtyPick.name}!`,
          involvedIds: [naughtyPick.id],
        });
      }
      refreshTags(naughtyPick);
    }
  } else if (isNight) {
    // Regular nightly Nice List small care package
    const nice = living.filter((t) => (t.biomeState?.naughtyScore ?? 0) >= 2);
    if (nice.length > 0 && rng() < 0.55) {
      const gifted = pick(nice, rng);
      gifted.hunger = Math.max(0, gifted.hunger - 2);
      gifted.thirst = Math.max(0, gifted.thirst - 2);
      addPopularity(gifted, 0.8);
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `NICE LIST STOCKING: A silver parachute drifts down to ${gifted.name} in ${locLabel(state, gifted.location)}, delivering spiced cider and hot hearth rations.`,
        involvedIds: [gifted.id],
      });
    }
  }

  // F. Clickable Roaming Krampus Boss (HP-based combat, chase, rescue & slayable Tier 4 Flail drop!)
  if (krampusAlive && dayNumber >= 1) {
    const markedOrNaughty = living.filter(
      (t) => t.biomeState?.hasCursedCoal || (t.biomeState?.naughtyScore ?? 0) <= -1
    );
    // Krampus prioritizes Cursed Coal bearers, then Naughty-List tributes, otherwise patrols outer sectors
    const coalBearers = living.filter((t) => t.biomeState?.hasCursedCoal);
    const preferredTarget =
      coalBearers.length > 0
        ? pick(coalBearers, rng)
        : markedOrNaughty.length > 0
        ? pick(markedOrNaughty, rng)
        : null;

    if (preferredTarget && (isNight || rng() < 0.48)) {
      sys.krampusLocation = preferredTarget.location;
    } else {
      sys.krampusLocation = pick(OUTER_LOCS, rng);
    }

    const encounterChance = isNight ? 0.68 : 0.32;
    const candidatesAtLoc = living.filter((t) => t.location === sys.krampusLocation);
    const target =
      candidatesAtLoc.find((t) => t.biomeState?.hasCursedCoal) ??
      candidatesAtLoc.find((t) => (t.biomeState?.naughtyScore ?? 0) <= -1) ??
      (isNight && candidatesAtLoc.length > 0 ? pick(candidatesAtLoc, rng) : null);

    if (target && rng() < encounterChance) {
      const tbs = ensureTributeBiome(target);
      const isNaughty = (tbs.naughtyScore ?? 0) <= -1 || Boolean(tbs.hasCursedCoal);
      const alliesHere = living.filter(
        (o) => o.id !== target.id && o.location === target.location && o.teamId && o.teamId === target.teamId
      );
      const weaponTier = target.weaponId ? WEAPONS[target.weaponId]?.tier ?? 1 : 0;
      const fighterPower =
        target.str +
        target.dex +
        weaponTier +
        (tbs.hasClockworkToySoldier ? 2 : 0) +
        alliesHere.length * 2.5 -
        target.criticalInjuries.length * 2;
      const krampusHp = sys.krampusHp ?? 110;

      // 1) Strong fighter / squad strikes back against Krampus!
      if (fighterPower >= 8.5 && rng() < 0.52) {
        const dmg = Math.round(28 + fighterPower * 3.2 + rng() * 18);
        const nextHp = Math.max(0, krampusHp - dmg);
        sys.krampusHp = nextHp;
        sys.krampusEnraged = nextHp > 0 && nextHp <= 55;

        if (nextHp <= 0) {
          sys.krampusAlive = false;
          sys.krampusLocation = null;
          sys.krampusSlayerName = target.name;
          tbs.hasCursedCoal = false;
          tbs.krampusMarked = false;
          upgradeWeaponIfBetter(target, 'krampus_birch_flail');
          addPopularity(target, 4);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `KRAMPUS SLAIN! ${
              alliesHere.length > 0 ? `${target.name} and ${alliesHere[0].name} rally` : `${target.name} stands firm`
            } in ${locLabel(state, target.location)} and topple Krampus into the snowdrifts—${target.name} claims Krampus’s Birch-Iron Flail (Tier 4)!`,
            involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
          });
          refreshTags(target);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `KRAMPUS CLASH! Chains whip through ${locLabel(state, target.location)} as ${target.name}${
              alliesHere.length > 0 ? ` and ${alliesHere[0].name}` : ''
            } drive Krampus back, carving ${dmg} damage (Krampus HP: ${nextHp}/110)!`,
            involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
          });
        }
      }
      // 2) Ally rescue!
      else if (alliesHere.length > 0 && rng() < 0.55) {
        const rescuer = alliesHere[0];
        const rbs = ensureTributeBiome(rescuer);
        rbs.naughtyScore = Math.min(8, (rbs.naughtyScore ?? 0) + 1);
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `KRAMPUS RESCUE! As Krampus hooks ${target.name}’s pack in ${locLabel(state, target.location)}, ${rescuer.name} hurls a blazing pine branch at the horned fiend, dragging ${target.name} free into the drifts!`,
          involvedIds: [target.id, rescuer.id],
        });
        refreshTags(rescuer);
      }
      // 3) Lethal mauling — mainly wounded or isolated Naughty-List / Cursed Coal tributes
      else if (
        isNaughty &&
        (target.criticalInjuries.length >= 1 || tbs.hasCursedCoal || fighterPower < 5.5) &&
        rng() < (target.criticalInjuries.length >= 1 ? 0.62 : 0.38)
      ) {
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `NAUGHTY LIST RECKONING: Iron chains snap around ${target.name} in ${locLabel(state, target.location)}—Krampus drags the cornered tribute screaming into the howling snow!`,
          involvedIds: [target.id],
        });
        kill(target, 'dragged away and mauled by Krampus', null, logs);
        if (!target.alive) {
          sys.krampusKills = (sys.krampusKills ?? 0) + 1;
          sys.krampusKilledNames = [...(sys.krampusKilledNames ?? []), target.name];
        }
      }
      // 4) Non-lethal lash / chase (wounds + marks with Cursed Coal rather than harsh binary insta-kill)
      else {
        injureSimple(target, 'Krampus birch-chain laceration');
        if (isNaughty) {
          tbs.hasCursedCoal = true;
          tbs.krampusMarked = true;
        }
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `KRAMPUS AMBUSH: Bells clang through ${locLabel(state, target.location)} as Krampus lashes ${target.name} across the shoulder with iron-wrapped birch switches before ${target.name} scrambles away bleeding${isNaughty ? '—dropping a smoking Lump of Cursed Coal in the snow!' : '!'}`,
          involvedIds: [target.id],
        });
        refreshTags(target);
      }
    }
  }
}

// ----------------------------------------------------------------------------
// 2. CURSED HARVEST FAIRGROUND
// ----------------------------------------------------------------------------

function runCursedFairgroundPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: HolidayPhaseCallbacks
): void {
  const sys = ensureSys(state);
  const { rng, makeEntryId, addPopularity, refreshTags, injureSimple, kill } = cb;

  // Clear stale Mirror-Daze from previous phase
  for (const t of living) {
    if (t.biomeState?.fairgroundIllusionDazed) {
      t.biomeState.fairgroundIllusionDazed = false;
      refreshTags(t);
    }
  }

  // A. Carnival Midway Games & Tiered Prize Booth Economy (balanced branching across Tiers 1, 2, 3)
  const earnersCount = living.length >= 16 ? 2 : 1;
  const usedIds = new Set<string>();
  for (let i = 0; i < earnersCount; i++) {
    const pool = living.filter((t) => !usedIds.has(t.id));
    if (pool.length === 0) break;
    const t = pick(pool, rng);
    usedIds.add(t.id);
    const bs = ensureTributeBiome(t);
    const earned = 1 + (t.dex >= 3 || t.int >= 3 ? (rng() < 0.72 ? 2 : 1) : rng() < 0.55 ? 1 : 0);
    bs.carnivalTickets = (bs.carnivalTickets ?? 0) + earned;

    const tickets = bs.carnivalTickets;
    const zoltarsHeld = living.reduce((acc, x) => acc + (x.biomeState?.zoltarTokens ?? 0), 0);
    const zoltarAvailable = zoltarsHeld < 2 && (sys.fairgroundTicketsRedeemed ?? 0) < 28;
    const wantsWeaponFirst = !bs.carnivalRiggedWeapon && (t.str >= 3 || !t.weaponId || (WEAPONS[t.weaponId]?.tier ?? 0) < 3);
    const wantsSaveForZoltar =
      zoltarAvailable && (bs.zoltarTokens ?? 0) === 0 && (bs.cursedMask || bs.carnivalRiggedWeapon || (t.int >= 3 && tickets >= 4));

    if (tickets >= 7 && (bs.zoltarTokens ?? 0) === 0 && zoltarAvailable) {
      bs.carnivalTickets -= 7;
      bs.zoltarTokens = (bs.zoltarTokens ?? 0) + 1;
      sys.fairgroundTicketsRedeemed = (sys.fairgroundTicketsRedeemed ?? 0) + 7;
      addPopularity(t, 2);
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `PRIZE BOOTH JACKPOT (7 TICKETS): ${t.name} feeds 7 Carnival Tickets into the glowing Zoltar cabinet and receives a brass Zoltar Fortune-Teller Token—capable of dodging the next fatal blow or Arena Event!`,
        involvedIds: [t.id],
      });
    } else if (tickets >= 5 && !bs.carnivalRiggedWeapon) {
      bs.carnivalTickets -= 5;
      bs.carnivalRiggedWeapon = true;
      sys.fairgroundTicketsRedeemed = (sys.fairgroundTicketsRedeemed ?? 0) + 5;
      const prizeWep = t.str >= t.dex ? 'high_striker_sledge' : 'juggler_razor_pins';
      upgradeWeaponIfBetter(t, prizeWep);
      addPopularity(t, 1.5);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `PRIZE BOOTH TIER 2 (5 TICKETS): ${t.name} cashes in 5 Carnival Tickets at the creaking midway counter for a ${WEAPONS[prizeWep].name}!`,
        involvedIds: [t.id],
      });
    } else if (tickets >= 3 && !bs.cursedMask && !wantsWeaponFirst && !wantsSaveForZoltar) {
      bs.carnivalTickets -= 3;
      bs.cursedMask = true;
      sys.fairgroundTicketsRedeemed = (sys.fairgroundTicketsRedeemed ?? 0) + 3;
      addPopularity(t, 1);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `PRIZE BOOTH TIER 1 (3 TICKETS): ${t.name} trades 3 Carnival Tickets for a grinning Cursed Harlequin Mask—hiding ${getPronouns(t).poss} tracks and sharpening night ambushes!`,
        involvedIds: [t.id],
      });
    } else if (i === 0) {
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `MIDWAY ATTRACTION: ${t.name} beats a rigged ring-toss stall in ${locLabel(state, t.location)} and pockets +${earned} Carnival Ticket${earned === 1 ? '' : 's'} (Total: ${bs.carnivalTickets}).`,
        involvedIds: [t.id],
      });
    }
    refreshTags(t);
  }

  // B. Trick-or-Treat Mystery Booths (Day or Night)
  if (dayNumber >= 1 && rng() < 0.42) {
    const t = pick(living, rng);
    const bs = ensureTributeBiome(t);
    bs.trickOrTreatCount = (bs.trickOrTreatCount ?? 0) + 1;
    const roll = rng();
    if (roll < 0.58) {
      t.hunger = Math.max(0, t.hunger - 2);
      t.thirst = Math.max(0, t.thirst - 1);
      const bonusTix = rng() < 0.65 ? 2 : 1;
      bs.carnivalTickets = (bs.carnivalTickets ?? 0) + bonusTix;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `TRICK-OR-TREAT BOOTH (TREAT!): ${t.name} pries open a glowing pumpkin stall in ${locLabel(state, t.location)} and scores hot funnel cakes, spiced cider, and +${bonusTix} bonus Carnival Tickets!`,
        involvedIds: [t.id],
      });
    } else if (roll < 0.84) {
      injureSimple(t, 'jack-in-the-box spring trap');
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `TRICK-OR-TREAT BOOTH (TRICK!): A razor-toothed jack-in-the-box springs out of a candy counter in ${locLabel(state, t.location)}, slashing ${t.name} before ${getPronouns(t).subj} slams the lid shut!`,
        involvedIds: [t.id],
      });
    } else {
      if (t.str + t.dex >= 6) {
        bs.carnivalTickets = (bs.carnivalTickets ?? 0) + 2;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `TRICK-OR-TREAT AMBUSH: A Living Burlap Scarecrow leaps off its post at ${t.name}, but ${t.name} smashes its gourd head apart and loots +2 Carnival Tickets!`,
          involvedIds: [t.id],
        });
      } else {
        injureSimple(t, 'living scarecrow sickle slash');
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `TRICK-OR-TREAT AMBUSH: A Living Burlap Scarecrow bursts from a rigged booth and rakes rusted shears across ${t.name}’s ribs before ${t.name} flees into the fog!`,
          involvedIds: [t.id],
        });
      }
    }
    refreshTags(t);
  }

  // C. House of Mirrors Illusion & Haunted Corn Maze Night Ambush (never relocates tributes post-final!)
  if (dayNumber >= 1 && rng() < 0.34) {
    const cornTributes = living.filter((t) => t.location === 'forest');
    if (isNight && cornTributes.length > 0) {
      const wanderer = pick(cornTributes, rng);
      const hasWard = Boolean(wanderer.hasBiomeCraftedItem);
      if (hasWard) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `WARDING LANTERN: ${wanderer.name}’s glowing Warding Jack-o-Lantern cuts straight through the Haunted Corn Maze mist, exposing a hidden stalker trail before an ambush can spring!`,
          involvedIds: [wanderer.id],
        });
      } else {
        const wbs = ensureTributeBiome(wanderer);
        wbs.fairgroundIllusionDazed = true;
        if (!state.finalEventOccurred) {
          wanderer.location = pick(['field', 'lake'] as LocationId[], rng);
        }
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `LOST IN THE CORN MAZE! Without a Warding Jack-o-Lantern, ${wanderer.name} is disoriented by whispering scarecrows and stumbles out into ${locLabel(state, wanderer.location)} rattled (−1.2 Combat)!`,
          involvedIds: [wanderer.id],
        });
        refreshTags(wanderer);
      }
    } else {
      const visitor = pick(living, rng);
      const vbs = ensureTributeBiome(visitor);
      if (visitor.int >= 3) {
        vbs.carnivalTickets = (vbs.carnivalTickets ?? 0) + 2;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `HOUSE OF MIRRORS: ${visitor.name} reads the warped glass angles cleanly, dodging false reflections to claim a hidden stash of +2 Carnival Tickets!`,
          involvedIds: [visitor.id],
        });
      } else {
        vbs.fairgroundIllusionDazed = true;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `HOUSE OF MIRRORS ILLUSION: ${visitor.name} swings wildly at ${getPronouns(visitor).poss} own distorted reflections inside the funhouse corridor, emerging shaken and disoriented (−1.2 Combat)!`,
          involvedIds: [visitor.id],
        });
      }
      refreshTags(visitor);
    }
  }

  // D. Clickable Night Boss — Hollow-Crown Pumpkin King (90 HP)
  if (sys.pumpkinKingAlive !== false && dayNumber >= 1) {
    // At night, stalks populated Haunted Corn Maze / Pumpkin Patch (or Midway after Final Event)
    if (isNight) {
      const nocturnalPrey = living.filter(
        (t) =>
          (state.finalEventOccurred && t.location === 'cornucopia') ||
          t.location === 'forest' ||
          t.location === 'field'
      );
      const unwardedPrey = nocturnalPrey.filter((t) => !t.hasBiomeCraftedItem);
      const chosenPrey =
        unwardedPrey.length > 0
          ? pick(unwardedPrey, rng)
          : nocturnalPrey.length > 0
          ? pick(nocturnalPrey, rng)
          : pick(living, rng);
      sys.pumpkinKingLocation = chosenPrey.location;

      if (chosenPrey && rng() < 0.78) {
        const target = chosenPrey;
        const hasWard = Boolean(target.hasBiomeCraftedItem);
        const alliesHere = living.filter(
          (o) => o.id !== target.id && o.location === target.location && o.teamId && o.teamId === target.teamId
        );
        const weaponTier = target.weaponId ? WEAPONS[target.weaponId]?.tier ?? 1 : 0;
        const power =
          target.str +
          target.dex +
          weaponTier +
          (hasWard ? 2.2 : 0) +
          (target.biomeState?.cursedMask ? 1.2 : 0) +
          (target.biomeState?.carnivalRiggedWeapon ? 1.0 : 0) +
          alliesHere.length * 2.5 -
          target.criticalInjuries.length * 1.6;
        const pkHp = sys.pumpkinKingHp ?? 105;

        if (power >= 8.0 && rng() < 0.48) {
          const dmg = Math.round(25 + power * 2.8 + rng() * 16);
          const nextHp = Math.max(0, pkHp - dmg);
          sys.pumpkinKingHp = nextHp;
          sys.pumpkinKingEnraged = nextHp > 0 && nextHp <= 50;

          if (nextHp <= 0) {
            sys.pumpkinKingAlive = false;
            sys.pumpkinKingLocation = null;
            sys.pumpkinKingSlayerName = target.name;
            upgradeWeaponIfBetter(target, 'carnival_scythe');
            const tbs = ensureTributeBiome(target);
            tbs.carnivalTickets = (tbs.carnivalTickets ?? 0) + 4;
            addPopularity(target, 4);
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              text: `PUMPKIN KING SLAIN! ${
                alliesHere.length > 0 ? `${target.name} and ${alliesHere[0].name}` : target.name
              } shatter the Hollow-Crown Pumpkin King’s blazing gourd head in ${locLabel(state, target.location)}—claiming its Rusted Harvest Scythe and +4 Carnival Tickets!`,
              involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
            });
            refreshTags(target);
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              text: `PUMPKIN KING CLASH! ${target.name}${
                alliesHere.length > 0 ? ` and ${alliesHere[0].name}` : ''
              } parry the Hollow-Crown Pumpkin King’s flaming scythe in ${locLabel(state, target.location)}, dealing ${dmg} damage (HP: ${nextHp}/105)!`,
              involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
            });
          }
        } else if (hasWard && rng() < 0.62) {
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            text: `PUMPKIN KING WARDED OFF! The Hollow-Crown Pumpkin King recoils from ${target.name}’s glowing Warding Jack-o-Lantern in ${locLabel(state, target.location)}, letting ${target.name} slip back into the shadows unharmed!`,
            involvedIds: [target.id],
          });
        } else if (
          !hasWard &&
          (target.criticalInjuries.length >= 1 || power < 6.0) &&
          rng() < (target.criticalInjuries.length >= 1 ? 0.66 : 0.44)
        ) {
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            text: `REAPED BY THE PUMPKIN KING! Violet harvest flames roar across ${locLabel(state, target.location)} as the Hollow-Crown Pumpkin King cuts down ${target.name} with a sweeping blazing scythe!`,
            involvedIds: [target.id],
          });
          kill(target, 'reaped by the Hollow-Crown Pumpkin King', null, logs);
          if (!target.alive) {
            sys.pumpkinKingKills = (sys.pumpkinKingKills ?? 0) + 1;
            sys.pumpkinKingKilledNames = [...(sys.pumpkinKingKilledNames ?? []), target.name];
          }
        } else {
          injureSimple(target, 'Pumpkin King flaming scythe gash');
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            text: `PUMPKIN KING STALK! The Hollow-Crown Pumpkin King lunges out of ${locLabel(state, target.location)} and scorches ${target.name} with its blazing harvest blade before ${target.name} dives clear!`,
            involvedIds: [target.id],
          });
        }
      }
    } else {
      sys.pumpkinKingLocation = state.finalEventOccurred ? 'cornucopia' : 'forest';
    }
  }
}

// ----------------------------------------------------------------------------
// 3. ROSE-THORN CHÂTEAU & MASQUERADE
// ----------------------------------------------------------------------------

function runRoseChateauPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: HolidayPhaseCallbacks
): void {
  const sys = ensureSys(state);
  const { rng, makeEntryId, addPopularity, refreshTags, injureSimple, kill } = cb;
  sys.roseMasqueradeNight = isNight;

  // Tick down Cupid truce timers & check for infidelity-triggered Scorned Fury!
  for (const t of living) {
    const bs = ensureTributeBiome(t);
    if ((bs.roseCupidTruceTurns ?? 0) > 0) {
      bs.roseCupidTruceTurns = Math.max(0, (bs.roseCupidTruceTurns ?? 0) - 1);
      refreshTags(t);
    }
    if (t.cheatedOnById && !bs.roseScornedFury) {
      bs.roseScornedFury = true;
      bs.hasMasqueradeMask = false;
      bs.masqueradeUnmasked = true;
      logs.push({
        id: makeEntryId(),
        category: 'betrayal',
        text: `SCORNED FURY! Stung by heartless masquerade betrayal, ${t.name} casts aside ${getPronouns(t).poss} velvet mask in blazing fury (+2.3 Combat Fury)!`,
        involvedIds: [t.id, t.cheatedOnById],
      });
      refreshTags(t);
    }
    // Rose-Attar Antidote cures briar bleed cleanly
    if (bs.roseBriarBleeding && t.hasBiomeCraftedItem && rng() < 0.75) {
      bs.roseBriarBleeding = false;
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        text: `ROSE-ATTAR ANTIDOTE: ${t.name} dabs distilled Rose-Attar Antidote onto ${getPronouns(t).poss} barbed-briar scratches, sealing the bleeding scent trail!`,
        involvedIds: [t.id],
      });
      refreshTags(t);
    }
  }

  // A. Accelerated Moonlit Courtship & Secret Romance (respecting config.romanceRateMultiplier > 0, never post-final!)
  const romanceEnabled = (state.config.romanceRateMultiplier ?? 2) > 0;
  if (romanceEnabled && !state.finalEventOccurred && dayNumber >= 1 && rng() < (isNight ? 0.38 : 0.2)) {
    const eligibleSingles = living.filter(
      (t) => !t.loverId && (t.loverIds?.length ?? 0) === 0 && !t.biomeState?.roseScornedFury
    );
    let pair: [TributeState, TributeState] | null = null;
    for (const loc of ALL_LOCS) {
      const atLoc = eligibleSingles.filter((t) => t.location === loc);
      if (atLoc.length >= 2) {
        pair = [atLoc[0], atLoc[1]];
        break;
      }
    }
    if (!pair && eligibleSingles.length >= 2 && isNight) {
      const a = pick(eligibleSingles, rng);
      const b = pick(eligibleSingles.filter((x) => x.id !== a.id), rng);
      pair = [a, b];
    }
    if (pair) {
      const [a, b] = pair;
      a.loverId = b.id;
      b.loverId = a.id;
      if (!a.loverIds.includes(b.id)) a.loverIds.push(b.id);
      if (!b.loverIds.includes(a.id)) b.loverIds.push(a.id);
      const phaseLbl = phaseLabelOf(state, isNight, dayNumber);
      const rec: RomanceRecord = {
        id: makeEntryId(),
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
        startedPhaseLabel: phaseLbl,
        endedPhaseLabel: null,
        isCurrent: true,
        endedReason: null,
        intimateCount: 1,
        isWhirlwind: true,
      };
      state.romanceHistory.push(rec);
      addPopularity(a, 1.5);
      addPopularity(b, 1.5);
      logs.push({
        id: makeEntryId(),
        category: 'romance',
        text: `MOONLIT MASQUERADE COURTSHIP: Beneath the rose trellises of ${locLabel(state, a.location)}, ${a.name} and ${b.name} slip beneath their gilded masks and pledge a whirlwind château romance—sending Capitol sponsor ratings soaring!`,
        involvedIds: [a.id, b.id],
      });
    }
  }

  // B. Cupid's Golden Arrow Relic (Rare Ballroom / Orangerie Claim + Truce/Crit Spark)
  if (!sys.roseCupidBowClaimedById && dayNumber >= 1 && rng() < 0.34) {
    const seekers = living.filter((t) => t.location === 'cornucopia' || t.location === 'field');
    if (seekers.length > 0) {
      const finder = pick(seekers, rng);
      sys.roseCupidBowClaimedById = finder.id;
      upgradeWeaponIfBetter(finder, 'cupid_golden_bow');
      addPopularity(finder, 2.5);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `CUPID’S GOLDEN ARROW! Behind a shattered marble cherub in ${locLabel(state, finder.location)}, ${finder.name} uncovers Cupid’s Golden Arrow & Bow (Tier 4)—a mythic Capitol relic gleaming with rose-gold!`,
        involvedIds: [finder.id],
      });
    }
  } else if (sys.roseCupidBowClaimedById) {
    const bearer = state.tributes[sys.roseCupidBowClaimedById];
    if (bearer && bearer.alive && rng() < 0.35) {
      const target = living.find(
        (o) =>
          o.id !== bearer.id &&
          o.location === bearer.location &&
          (!o.teamId || o.teamId !== bearer.teamId) &&
          o.loverId !== bearer.id
      );
      if (target) {
        if (rng() < 0.45) {
          const bbs = ensureTributeBiome(bearer);
          const tbs = ensureTributeBiome(target);
          bbs.roseCupidTruceTurns = 2;
          tbs.roseCupidTruceTurns = 2;
          addPopularity(bearer, 1);
          logs.push({
            id: makeEntryId(),
            category: 'romance',
            text: `CUPID’S TRUCE: ${bearer.name} draws Cupid’s Golden Arrow across the moonlit courtyard—instead of firing for blood, ${bearer.name} and ${target.name} exchange a stunned masquerade bow and agree to a temporary truce!`,
            involvedIds: [bearer.id, target.id],
          });
          refreshTags(bearer);
          refreshTags(target);
        } else {
          injureSimple(target, 'Cupid Golden Arrow puncture');
          addPopularity(bearer, 1.2);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `HEARTSEEKER SHOT! ${bearer.name} looses a gleaming shaft from Cupid’s Golden Bow across ${locLabel(state, bearer.location)}, piercing ${target.name}’s shoulder before ${target.name} dives behind a marble plinth!`,
            involvedIds: [bearer.id, target.id],
          });
        }
      }
    }
  }

  // C. Living Briar-Thorn Bleed & Clockwork Marble Hound Tracking (Thorn-Hedge Labyrinth)
  const hedgeRunners = living.filter((t) => t.location === 'forest');
  if (hedgeRunners.length > 0 && rng() < 0.45) {
    const runner = pick(hedgeRunners, rng);
    const rbs = ensureTributeBiome(runner);
    const hasHeavyArmor = Boolean(runner.armorId && /plate|mail|gilded|kevlar/i.test(runner.armorId));
    if (rbs.roseBriarBleeding) {
      if (runner.str + runner.dex >= 6 && rng() < 0.6) {
        rbs.roseBriarBleeding = false;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `MARBLE HOUND HUNT: Drawn by ${runner.name}’s briar-thorn scent trail, a Clockwork Marble Hound bounds out of the rose walls—${runner.name} shatters its silver jaws and wraps ${getPronouns(runner).poss} bleeding scrapes!`,
          involvedIds: [runner.id],
        });
      } else {
        injureSimple(runner, 'Clockwork Marble Hound bite');
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `BRIAR SCENT TRAIL! Following drops of blood through the Thorn-Hedge Labyrinth, a Clockwork Marble Hound lunges from its plinth and tears into ${runner.name} before ${runner.name} vaults a trellis!`,
          involvedIds: [runner.id],
        });
      }
      refreshTags(runner);
    } else if (!runner.hasBiomeCraftedItem && !hasHeavyArmor) {
      rbs.roseBriarBleeding = true;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `LIVING BRIAR SCRATCH: Razor-barbed rose vines whip across the Thorn-Hedge Labyrinth, slicing ${runner.name}’s sleeves and leaving a crimson scent trail for Marble Hounds (−0.9 Combat until treated)!`,
        involvedIds: [runner.id],
      });
      refreshTags(runner);
    }
  }

  // D. Aristocratic Gilded Ballroom & Courtyard Honor Duels (1v1 Fencing Showdowns!)
  if (living.length >= 2 && dayNumber >= 1 && rng() < 0.22) {
    // Prefer two non-allied rivals in the Gilded Ballroom, then Orangerie Courtyard / Swan Canal
    const duelLocOrder: LocationId[] = ['cornucopia', 'field', 'lake', 'forest'];
    let duelistA: TributeState | null = null;
    let duelistB: TributeState | null = null;
    let duelLoc: LocationId = 'cornucopia';

    for (const loc of duelLocOrder) {
      const guests = living.filter((t) => t.location === loc);
      for (let i = 0; i < guests.length && !duelistA; i++) {
        for (let j = i + 1; j < guests.length; j++) {
          const a = guests[i];
          const b = guests[j];
          if (a.teamId && a.teamId === b.teamId) continue;
          if (a.loverId === b.id) continue;
          if ((a.biomeState?.roseCupidTruceTurns ?? 0) > 0 && (b.biomeState?.roseCupidTruceTurns ?? 0) > 0) continue;
          duelistA = a;
          duelistB = b;
          duelLoc = loc;
          break;
        }
      }
      if (duelistA) break;
    }

    if (duelistA && duelistB) {
      sys.roseDuelsHeld = (sys.roseDuelsHeld ?? 0) + 1;
      const scoreA =
        duelistA.dex * 1.4 +
        duelistA.str * 0.8 +
        (duelistA.weaponId ? (WEAPONS[duelistA.weaponId]?.tier ?? 1) : 0) +
        (duelistA.biomeState?.roseScornedFury ? 2.5 : 0) +
        rng() * 3.5;
      const scoreB =
        duelistB.dex * 1.4 +
        duelistB.str * 0.8 +
        (duelistB.weaponId ? (WEAPONS[duelistB.weaponId]?.tier ?? 1) : 0) +
        (duelistB.biomeState?.roseScornedFury ? 2.5 : 0) +
        rng() * 3.5;
      const winner = scoreA >= scoreB ? duelistA : duelistB;
      const loser = winner === duelistA ? duelistB : duelistA;
      const wbs = ensureTributeBiome(winner);
      const lbs = ensureTributeBiome(loser);
      wbs.roseBallroomDuelsWon = (wbs.roseBallroomDuelsWon ?? 0) + 1;
      addPopularity(winner, 2.5);
      addPopularity(loser, 1.0);

      if (lbs.hasMasqueradeMask) {
        lbs.hasMasqueradeMask = false;
        lbs.masqueradeUnmasked = true;
      }

      const venuePhrase =
        duelLoc === 'cornucopia'
          ? 'beneath the glittering crystal chandeliers of the Gilded Ballroom'
          : `across the moonlit marble of ${locLabel(state, duelLoc)}`;
      const lethalDuel = (loser.criticalInjuries.length >= 1 || wbs.roseScornedFury) && rng() < 0.36;
      if (lethalDuel) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `GILDED BALLROOM HONOR DUEL! Crossing steel ${venuePhrase}, ${winner.name} and ${loser.name} clash in a formal 1v1 fencing duel—${winner.name} lunges past ${loser.name}’s guard and runs ${getPronouns(loser).obj} through to thunderous Capitol applause!`,
          involvedIds: [winner.id, loser.id],
        });
        kill(loser, `slain by ${winner.name} in a Château Honor Duel`, winner.id, logs);
      } else {
        injureSimple(loser, 'ballroom fencing rapier slash');
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `GILDED BALLROOM HONOR DUEL! ${winner.name} and ${loser.name} trade formal bows and dazzling bladework ${venuePhrase}—${winner.name} slices ${loser.name}’s velvet mask clean in two and draws first blood, earning a Capitol Sponsor windfall!`,
          involvedIds: [winner.id, loser.id],
        });
      }
      refreshTags(winner);
      refreshTags(loser);
    }
  }
}

// ============================================================================
// UNIQUE ENVIRONMENTAL HAZARDS (replaces generic berries / tracker jackers)
// ============================================================================

export function runHolidayBiomeUniqueHazard(
  state: EngineState,
  victim: TributeState,
  logs: LogEntry[],
  cb: HolidayHazardCallbacks
): boolean {
  const biomeId = state.config.arenaThemeId;
  const { rng, makeEntryId, injure, kill } = cb;
  const loc = locLabel(state, victim.location);
  const p = getPronouns(victim);
  const variant = rng() < 0.5;

  if (biomeId === 'north_pole') {
    if (variant) {
      // Rogue Clockwork Toy-Soldiers Patrol / Ornament Icicle Drop
      if (victim.dex >= 3 && rng() < 0.55) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `FALLING ICICLE CHANDELIER! Razor candy-cane icicles plummet from the frosted eaves of ${loc}, but ${victim.name} dives cleanly into a snowbank unscathed!`,
          involvedIds: [victim.id],
        });
      } else {
        injure(victim, 'claw_gash', (part) => `shattering candy-cane icicle gash to ${p.poss} ${part}`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `ICICLE SHRAPNEL! Frozen striped icicles snap loose above ${loc}, slicing ${victim.name} as ${p.subj} scrambles for cover!`,
          involvedIds: [victim.id],
        });
      }
    } else {
      // Subzero Chimney Drift / Thin-Ice Plunge
      if (victim.hasBiomeCraftedItem) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `POLAR SNAP-FREEZE: A sudden subzero downdraft sweeps ${loc}, but ${victim.name}’s Hearth-Coal Warmer keeps frostbite at bay!`,
          involvedIds: [victim.id],
        });
      } else if (victim.criticalInjuries.length >= 2 && rng() < 0.35) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `POLAR WHITE-OUT CREVASSE! Blinded by blowing snow in ${loc}, an exhausted ${victim.name} plunges into a bottomless glacial crevasse!`,
          involvedIds: [victim.id],
        });
        kill(victim, 'swallowed by a glacial crevasse in the North Pole', null);
      } else {
        injure(victim, 'hypothermia', () => `polar downdraft frostbite`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `POLAR SNAP-FREEZE: A razor-cold gust tears across ${loc}, numbing ${victim.name}’s fingers with biting frostbite!`,
          involvedIds: [victim.id],
        });
      }
    }
    return true;
  }

  if (biomeId === 'cursed_fairground') {
    if (variant) {
      // Sunken Funhouse Trapdoor
      if (victim.dex >= 3 && rng() < 0.55) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `FUNHOUSE TRAPDOOR! A painted floorboard drops away beneath ${victim.name} in ${loc}, but ${p.subj} catches the brass rail and hauls ${p.refl} clear!`,
          involvedIds: [victim.id],
        });
      } else {
        injure(victim, 'blunt', (part) => `funhouse trapdoor fall bruising ${p.poss} ${part}`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `FUNHOUSE TRAPDOOR! ${victim.name} triggers a rigged carnival hinge in ${loc} and crashes onto splintered gears below before climbing back out bruised!`,
          involvedIds: [victim.id],
        });
      }
    } else {
      // Cursed Caramel Vapor / Cider-Hornet Swarm
      if (victim.hasBiomeCraftedItem) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `MIDWAY PHANTOM MIST: Violet carnival smoke pours out of a cracked calliope in ${loc}, but ${victim.name}’s Warding Jack-o-Lantern disperses the cursed haze!`,
          involvedIds: [victim.id],
        });
      } else {
        injure(victim, 'poison', () => `cursed carnival candy-fog nausea`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `CURSED CALLIOPE HAZE: Sickly-sweet violet vapor hisses from a rusted popcorn wagon in ${loc}, leaving ${victim.name} coughing and poisoned!`,
          involvedIds: [victim.id],
        });
      }
    }
    return true;
  }

  if (biomeId === 'rose_chateau') {
    if (variant) {
      // Shattering Chandelier Crystal / Marble Gargoyle Drop
      if (victim.dex >= 3 && rng() < 0.55) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `FALLING CRYSTAL CHANDELIER! A gilded chain snaps above ${loc}, but ${victim.name} pirouettes clear of the exploding crystal shards!`,
          involvedIds: [victim.id],
        });
      } else {
        injure(victim, 'claw_gash', (part) => `shattered chandelier crystal laceration to ${p.poss} ${part}`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `SHATTERING CRYSTAL! A corroded balustrade gives way in ${loc}, showering ${victim.name} in razor-edged glasshouse shards!`,
          involvedIds: [victim.id],
        });
      }
    } else {
      // Narcotic Rose-Perfume Vent
      if (victim.hasBiomeCraftedItem) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `NARCOTIC PERFUME MIST: Crimson rose-spores burst from an ornate urn in ${loc}, but ${victim.name}’s Rose-Attar Antidote neutralizes the toxin immediately!`,
          involvedIds: [victim.id],
        });
      } else {
        injure(victim, 'poison', () => `narcotic belladonna rose-perfume poisoning`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `POISONED PERFUME URN: A decorative bronze censer sprays blinding belladonna rose-mist across ${loc}, leaving ${victim.name} dizzy and poisoned!`,
          involvedIds: [victim.id],
        });
      }
    }
    return true;
  }

  return false;
}

// ============================================================================
// LIVE ARENA MAP OVERLAYS (with Clickable Krampus & Pumpkin King Boss Cards)
// ============================================================================

export function buildHolidayBiomeMapOverlay(
  state: EngineState,
  bossCardBuilder: (
    entityName: string,
    location: LocationId | null | undefined,
    fallback: { id: string; colorHex: string; detail: string; icon: string }
  ) => BossEntitySnapshot
): BiomeMapOverlayState | undefined {
  const biomeId = state.config.arenaThemeId;
  if (!isHolidayBiome(biomeId)) return undefined;
  const sys = state.biomeSystemState;
  const living = Object.values(state.tributes).filter((t) => t.alive);
  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  const pushBadge = (loc: LocationId, label: string, tone: 'danger' | 'warn' | 'info' | 'magic') => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    if (!sectorOverlays[loc]!.badges.some((b) => b.label === label)) {
      sectorOverlays[loc]!.badges.push({ label, tone });
    }
  };

  if (biomeId === 'north_pole') {
    const niceCount = living.filter((t) => (t.biomeState?.naughtyScore ?? 0) >= 1).length;
    const naughtyCount = living.filter((t) => (t.biomeState?.naughtyScore ?? 0) <= -1).length;
    const toyCount = living.filter((t) => t.biomeState?.hasClockworkToySoldier).length;
    const krampusAlive = sys?.krampusAlive !== false;

    if (krampusAlive && sys?.krampusLocation) {
      const hp = sys.krampusHp ?? 110;
      const enraged = Boolean(sys.krampusEnraged);
      const bossCard = bossCardBuilder('Krampus', sys.krampusLocation, {
        id: 'krampus',
        colorHex: enraged ? '#EF4444' : '#DC2626',
        detail: `${hp}/110 HP · Hunts Naughty List`,
        icon: 'krampus',
      });
      entities.push({
        id: 'krampus',
        name: enraged ? 'Enraged Krampus' : 'Krampus',
        location: sys.krampusLocation,
        colorHex: enraged ? '#EF4444' : '#DC2626',
        icon: 'krampus',
        detail: `${hp}/110 HP`,
        bossCard,
      });
      pushBadge(sys.krampusLocation, 'Krampus Prowling', 'danger');
    }

    pushBadge('cornucopia', 'Toy Assembly Forge', 'info');
    pushBadge('lake', 'Geothermal Cocoa Vents', 'magic');
    if (sys?.northPoleAuroraActive) {
      pushBadge('field', 'Polar Aurora Surge', 'magic');
    }

    const bannerTitle = krampusAlive
      ? `North Pole · Nice ${niceCount} · Naughty ${naughtyCount} · Krampus ${sys?.krampusHp ?? 110}/110 HP`
      : `North Pole · Krampus Slain by ${sys?.krampusSlayerName ?? 'Victor'} · Nice ${niceCount} / Naughty ${naughtyCount}`;
    const bannerDetail = [
      sys?.northPoleAuroraActive ? 'Polar Aurora Active' : 'Subzero Polar Winter',
      toyCount > 0 ? `${toyCount} Clockwork Toy-Soldier${toyCount === 1 ? '' : 's'} Active` : null,
      sys?.northPoleSleighDropDone ? 'Midnight Sleigh Drop Completed' : 'Awaiting Midnight Sleigh Drop',
    ]
      .filter(Boolean)
      .join(' · ');

    return {
      bannerTitle,
      bannerDetail,
      entities,
      sectorOverlays,
    };
  }

  if (biomeId === 'cursed_fairground') {
    const totalTickets = living.reduce((acc, t) => acc + (t.biomeState?.carnivalTickets ?? 0), 0);
    const masks = living.filter((t) => t.biomeState?.cursedMask).length;
    const zoltars = living.reduce((acc, t) => acc + (t.biomeState?.zoltarTokens ?? 0), 0);
    const pkAlive = sys?.pumpkinKingAlive !== false;

    if (pkAlive && sys?.pumpkinKingLocation) {
      const hp = sys.pumpkinKingHp ?? 105;
      const enraged = Boolean(sys.pumpkinKingEnraged);
      const bossCard = bossCardBuilder('Hollow-Crown Pumpkin King', sys.pumpkinKingLocation, {
        id: 'pumpkin_king',
        colorHex: enraged ? '#EF4444' : '#F97316',
        detail: `${hp}/105 HP · Night Harvester`,
        icon: 'beast',
      });
      entities.push({
        id: 'pumpkin_king',
        name: enraged ? 'Blazing Pumpkin King' : 'Pumpkin King',
        location: sys.pumpkinKingLocation,
        colorHex: enraged ? '#EF4444' : '#F97316',
        icon: 'beast',
        detail: `${hp}/105 HP`,
        bossCard,
      });
      pushBadge(sys.pumpkinKingLocation, 'Pumpkin King Stalking', 'danger');
    }

    pushBadge('cornucopia', 'Prize Booth (3/5/7 Tix)', 'magic');
    pushBadge('forest', 'Corn Maze Night Ambush', 'warn');
    pushBadge('field', 'Trick-or-Treat Stalls', 'info');

    const bannerTitle = pkAlive
      ? `Fairground · Tickets ${totalTickets} · Masks ${masks} · Zoltar ${zoltars} · Pumpkin King ${sys?.pumpkinKingHp ?? 105}/105 HP`
      : `Fairground · Pumpkin King Slain by ${sys?.pumpkinKingSlayerName ?? 'Victor'} · Masks ${masks} · Zoltar ${zoltars}`;
    const bannerDetail = `Tiered Prize Booth: 3 Tix Cursed Mask · 5 Tix Rigged Weapon · 7 Tix Zoltar Fatal-Dodge (${sys?.fairgroundTicketsRedeemed ?? 0} Tix Redeemed)`;

    return {
      bannerTitle,
      bannerDetail,
      entities,
      sectorOverlays,
    };
  }

  // Rose-Thorn Château & Masquerade
  const masked = living.filter((t) => t.biomeState?.hasMasqueradeMask && !t.biomeState?.masqueradeUnmasked).length;
  const scorned = living.filter((t) => t.biomeState?.roseScornedFury).length;
  const bleeding = living.filter((t) => t.biomeState?.roseBriarBleeding).length;
  const duels = sys?.roseDuelsHeld ?? 0;
  const cupidBearer = sys?.roseCupidBowClaimedById ? state.tributes[sys.roseCupidBowClaimedById] : null;

  pushBadge('cornucopia', duels > 0 ? `Ballroom Duels (${duels})` : 'Honor Duel Floor', 'magic');
  pushBadge('forest', bleeding > 0 ? `Briar Bleed (${bleeding})` : 'Living Barbed Hedges', 'danger');
  if (cupidBearer && cupidBearer.alive) {
    pushBadge(cupidBearer.location, `Cupid’s Bow: ${cupidBearer.name}`, 'info');
  } else {
    pushBadge('field', 'Cupid’s Arrow Unclaimed', 'info');
  }

  return {
    bannerTitle: `Rose-Thorn Château · Masked ${masked}/${living.length} · Scorned Fury ${scorned} · Ballroom Duels ${duels}`,
    bannerDetail: [
      sys?.roseMasqueradeNight ? 'Moonlit Masquerade Courtship Active' : 'Baroque Garden Intrigue',
      cupidBearer?.alive ? `Cupid’s Golden Bow: ${cupidBearer.name}` : 'Cupid’s Golden Arrow Hidden in Ballroom/Orangerie',
      bleeding > 0 ? `${bleeding} Briar-Bleeding (Hound Trail)` : null,
    ]
      .filter(Boolean)
      .join(' · '),
    entities,
    sectorOverlays,
  };
}
