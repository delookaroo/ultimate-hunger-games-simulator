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
  return (
    biomeId === 'north_pole' ||
    biomeId === 'cursed_fairground' ||
    biomeId === 'rose_chateau' ||
    biomeId === 'leprechaun_isles' ||
    biomeId === 'candy_wonderland' ||
    biomeId === 'candyland'
  );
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
    return;
  }

  const bossMaxHp = (base: number) =>
    living.length >= 32 ? base + 55 : living.length >= 18 ? base + 20 : Math.max(90, base - 15);

  if (biomeId === 'leprechaun_isles') {
    for (const t of living) {
      const bs = ensureTributeBiome(t);
      bs.wishesRemaining = 0;
      bs.cursedLuck = false;
      bs.leprechaunGoldFever = false;
      bs.leprechaunFairyDazed = false;
      bs.leprechaunWishingWellBlessed = false;
    }
    sys.potOfGoldLocation = pick(OUTER_LOCS, rng);
    sys.potOfGoldHolderId = null;
    sys.potOfGoldClaims = 0;
    sys.leprechaunLocation = pick(OUTER_LOCS, rng);
    sys.leprechaunCaughtCount = 0;
    sys.dullahanLocation = pick(['forest', 'field'] as LocationId[], rng);
    sys.dullahanAlive = true;
    sys.dullahanHp = bossMaxHp(115);
    sys.dullahanEnraged = false;
    sys.dullahanKills = 0;
    sys.dullahanKilledNames = [];
    sys.dullahanSlayerName = null;
    return;
  }

  if (biomeId === 'candy_wonderland') {
    for (const t of living) {
      const bs = ensureTributeBiome(t);
      bs.easterEggsFound = 0;
      bs.hasGoldenEgg = false;
      bs.sugarRushTurns = 0;
      bs.sugarCrashTurns = 0;
    }
    sys.easterEggSectors = ['forest', 'field'];
    sys.goldenEggHolderId = null;
    sys.goldenEggLocation = null;
    sys.goldenEggsSpawned = 0;
    sys.easterEggsCracked = 0;
    sys.marchHareLocation = pick(['cornucopia', 'field'] as LocationId[], rng);
    sys.marchHareAlive = true;
    sys.marchHareHp = bossMaxHp(110);
    sys.marchHareEnraged = false;
    sys.marchHareKills = 0;
    sys.marchHareKilledNames = [];
    sys.marchHareSlayerName = null;
    return;
  }

  if (biomeId === 'candyland') {
    for (const t of living) {
      const bs = ensureTributeBiome(t);
      bs.candylandMolassesTrapped = false;
      bs.candylandHasKingCrown = false;
      bs.candylandFrostineBuff = 0;
      bs.candylandFrostineChilled = false;
      bs.candylandShortcutsDrawn = 0;
    }
    const bossMode = state.config.candylandBossAggression ?? 'standard';
    sys.kingKandyCrownHolderId = null;
    sys.lordLicoriceLocation = bossMode === 'off' ? null : pick(['forest', 'lake'] as LocationId[], rng);
    sys.lordLicoriceAlive = bossMode !== 'off';
    sys.lordLicoriceHp = bossMode === 'tyrant' ? Math.round(bossMaxHp(110) * 1.25) : bossMaxHp(110);
    sys.lordLicoriceEnraged = false;
    sys.lordLicoriceKills = 0;
    sys.lordLicoriceKilledNames = [];
    sys.lordLicoriceSlayerName = null;
    sys.queenFrostineActive = false;
    sys.candylandShortcutsTriggered = 0;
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

  // Emerald Leprechaun Isles
  if ((bs.wishesRemaining ?? 0) > 0) tags.push(`Wishes x${bs.wishesRemaining}`);
  if (bs.leprechaunGoldFever) tags.push('Gold Fever');
  if (bs.leprechaunWishingWellBlessed) tags.push('Well Blessed');
  if (bs.cursedLuck) tags.push('Cursed Luck');
  if (bs.leprechaunFairyDazed) tags.push('Fairy-Dazed');

  // Springtime Candy & Egg Wonderland (Easter)
  if (bs.hasGoldenEgg) tags.push('Golden Egg');
  if ((bs.sugarRushTurns ?? 0) > 0) tags.push(`Sugar Rush (${bs.sugarRushTurns}t)`);
  else if ((bs.sugarCrashTurns ?? 0) > 0) tags.push('Sugar Crash');

  // Sugar-Spire Candyland Kingdom
  if (bs.candylandHasKingCrown) tags.push('King Kandy’s Crown');
  if (bs.candylandMolassesTrapped) tags.push('Molasses Trapped');
  if ((bs.candylandFrostineBuff ?? 0) > 0) tags.push('Frostine Blessing');
  if (bs.candylandFrostineChilled) tags.push('Frostine Chilled');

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

  // Emerald Leprechaun Isles
  if (bs.leprechaunGoldFever) bonus += 1.2;
  if (bs.leprechaunWishingWellBlessed) bonus += 0.8;
  if (bs.cursedLuck) bonus -= 1.4;
  if (bs.leprechaunFairyDazed) bonus -= 1.1;

  // Springtime Candy & Egg Wonderland (Easter)
  if (bs.hasGoldenEgg) bonus += 1.5;
  if ((bs.sugarRushTurns ?? 0) > 0) bonus += 1.5;
  else if ((bs.sugarCrashTurns ?? 0) > 0) bonus -= 1.2;

  // Sugar-Spire Candyland Kingdom
  if (bs.candylandHasKingCrown) bonus += 1.4;
  if ((bs.candylandFrostineBuff ?? 0) > 0) bonus += 1.0;
  if (bs.candylandMolassesTrapped) bonus -= 1.5;
  if (bs.candylandFrostineChilled) bonus -= 1.0;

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

  // Emerald Leprechaun Isles: Trickster Wish cheats death at a classic fae price (drops weapon or bruises + teleports clear)
  if (biomeId === 'leprechaun_isles' && (bs.wishesRemaining ?? 0) > 0 && !isExecution) {
    bs.wishesRemaining = Math.max(0, (bs.wishesRemaining ?? 1) - 1);
    const p = getPronouns(victim);
    let tricksterPrice = '';
    if (victim.weaponId && victim.weaponId !== 'fists') {
      const lostWep = WEAPONS[victim.weaponId]?.name ?? 'weapon';
      victim.weaponId = 'fists';
      victim.weaponPoisoned = false;
      tricksterPrice = `—yet the Leprechaun’s trickster bargain turns ${p.poss} ${lostWep} into dry shamrock leaves!`;
    } else if (bs.leprechaunGoldFever) {
      bs.leprechaunGoldFever = false;
      const sys = ensureSys(state);
      if (sys.potOfGoldHolderId === victim.id) {
        sys.potOfGoldHolderId = null;
        sys.potOfGoldLocation = state.finalEventOccurred ? 'cornucopia' : 'field';
      }
      tricksterPrice = `—yet the Leprechaun’s trickster bargain strips away ${p.poss} stolen Pot of Gold!`;
    } else if (victim.armorId && victim.armorId !== 'none') {
      victim.armorId = 'none';
      tricksterPrice = `—yet the Leprechaun’s trickster bargain unravels ${p.poss} armor into clover petals!`;
    } else {
      bs.leprechaunFairyDazed = true;
      tricksterPrice = `—yet the fae backlash leaves ${p.obj} shaken and Fairy-Dazed (−1.1 Combat)!`;
    }
    if (state.finalEventOccurred) {
      victim.location = 'cornucopia';
    } else {
      const otherLocs = ALL_LOCS.filter((l) => l !== victim.location);
      const hash = state.dayNumber + victim.id.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
      victim.location = otherLocs[hash % otherLocs.length] ?? 'forest';
    }
    // Prevent immediate re-death on same-tick starvation/critical cascade
    victim.hunger = Math.max(0, victim.hunger - 1);
    if (victim.criticalInjuries.length >= 2) {
      victim.criticalInjuries = victim.criticalInjuries.slice(0, 1);
    }
    refreshTags(victim);
    logs.push({
      id: makeEntryId(),
      category: 'sponsor',
      text: `TRICKSTER WISH! Emerald sparks whirl around ${victim.name}, spending a Leprechaun Wish to warp clear of death (${cause}) into ${locLabel(state, victim.location)} ${tricksterPrice} (${bs.wishesRemaining} ${bs.wishesRemaining === 1 ? 'wish' : 'wishes'} left.)`,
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

  // Emerald Leprechaun Isles: Transfer stolen Pot of Gold on kill (or drop it back onto the map)
  if (biomeId === 'leprechaun_isles') {
    const sys = ensureSys(state);
    if (victim.biomeState?.leprechaunGoldFever || sys.potOfGoldHolderId === victim.id) {
      if (victim.biomeState) victim.biomeState.leprechaunGoldFever = false;
      if (killer && killer.alive) {
        const kbs = ensureTributeBiome(killer);
        kbs.leprechaunGoldFever = true;
        sys.potOfGoldHolderId = killer.id;
        sys.potOfGoldLocation = null;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `POT OF GOLD LOOTED! ${killer.name} pries the gleaming Pot of Gold from ${victim.name}’s fallen pack—inheriting Gold Fever (+1.2 Combat) and painting a glowing bounty on ${getPronouns(killer).poss} back!`,
          involvedIds: [killer.id, victim.id],
        });
        refreshTags(killer);
      } else {
        sys.potOfGoldHolderId = null;
        sys.potOfGoldLocation = state.finalEventOccurred ? 'cornucopia' : victim.location;
      }
    }
  }

  // Springtime Candy & Egg Wonderland: Transfer Golden Egg on kill (or drop it into the meadow)
  if (biomeId === 'candy_wonderland') {
    const sys = ensureSys(state);
    if (victim.biomeState?.hasGoldenEgg || sys.goldenEggHolderId === victim.id) {
      if (victim.biomeState) victim.biomeState.hasGoldenEgg = false;
      if (killer && killer.alive) {
        const kbs = ensureTributeBiome(killer);
        kbs.hasGoldenEgg = true;
        kbs.sugarRushTurns = 2;
        kbs.sugarCrashTurns = 0;
        sys.goldenEggHolderId = killer.id;
        sys.goldenEggLocation = null;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `GOLDEN EGG SEIZED! ${killer.name} snatches the gleaming Golden Egg from ${victim.name}, triggering a fresh Sugar Rush (+1.5 Combat) and drawing the Armored March Hare’s wrath!`,
          involvedIds: [killer.id, victim.id],
        });
        refreshTags(killer);
      } else {
        sys.goldenEggHolderId = null;
        sys.goldenEggLocation = state.finalEventOccurred ? 'cornucopia' : victim.location;
      }
    }
  }

  // Sugar-Spire Candyland Kingdom: Transfer King Kandy's Crown on kill (or return it to Candy Castle)
  if (biomeId === 'candyland') {
    const sys = ensureSys(state);
    if (victim.biomeState?.candylandHasKingCrown || sys.kingKandyCrownHolderId === victim.id) {
      if (victim.biomeState) victim.biomeState.candylandHasKingCrown = false;
      if (killer && killer.alive) {
        const kbs = ensureTributeBiome(killer);
        kbs.candylandHasKingCrown = true;
        sys.kingKandyCrownHolderId = killer.id;
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `KING KANDY’S CROWN CLAIMED! ${killer.name} lifts King Kandy’s jeweled Crown off ${victim.name}—commanding royal morale (+1.4 Combat) and Capitol sponsor favor!`,
          involvedIds: [killer.id, victim.id],
        });
        refreshTags(killer);
      } else {
        sys.kingKandyCrownHolderId = null;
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
  } else if (biomeId === 'leprechaun_isles') {
    runLeprechaunIslesPhase(state, living, isNight, dayNumber, logs, cb);
  } else if (biomeId === 'candy_wonderland') {
    runCandyWonderlandPhase(state, living, isNight, dayNumber, logs, cb);
  } else if (biomeId === 'candyland') {
    runCandylandPhase(state, living, isNight, dayNumber, logs, cb);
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

// ----------------------------------------------------------------------------
// 4. EMERALD LEPRECHAUN ISLES (ST. PATRICK'S DAY)
// ----------------------------------------------------------------------------

function runLeprechaunIslesPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: HolidayPhaseCallbacks
): void {
  const sys = ensureSys(state);
  const { rng, makeEntryId, addPopularity, refreshTags, injureSimple, kill } = cb;

  // Clear previous phase's temporary Fairy-Ring daze
  for (const t of living) {
    if (t.biomeState?.leprechaunFairyDazed) {
      t.biomeState.leprechaunFairyDazed = false;
      refreshTags(t);
    }
  }

  // Validate Pot of Gold holder is still alive
  let goldHolder = sys.potOfGoldHolderId ? state.tributes[sys.potOfGoldHolderId] : null;
  if (goldHolder && !goldHolder.alive) {
    sys.potOfGoldHolderId = null;
    goldHolder = null;
  }

  // A. Shifting Pot of Gold & Rainbow Bridge
  const totalRosterCount = Object.keys(state.tributes).length;
  const dullahanMaxHp = totalRosterCount >= 32 ? 170 : totalRosterCount >= 18 ? 135 : 100;

  if (!goldHolder) {
    if (!isNight || !sys.potOfGoldLocation) {
      sys.potOfGoldLocation = state.finalEventOccurred ? 'cornucopia' : pick(ALL_LOCS, rng);
    }
    const seekers = living.filter((t) => t.location === sys.potOfGoldLocation);
    if (seekers.length > 0 && rng() < 0.62) {
      const claimer = pick(seekers, rng);
      const cbs = ensureTributeBiome(claimer);
      const rivalsHere = seekers.filter((o) => o.id !== claimer.id && (!o.teamId || o.teamId !== claimer.teamId));
      // Wounded or outnumbered tribute can ride the Rainbow Bridge to escape danger (pre-final)!
      if (
        !state.finalEventOccurred &&
        (claimer.criticalInjuries.length >= 1 || rivalsHere.length >= 2) &&
        rng() < 0.56
      ) {
        const dest = pick(ALL_LOCS.filter((l) => l !== claimer.location), rng);
        claimer.location = dest;
        claimer.hunger = Math.max(0, claimer.hunger - 1);
        addPopularity(claimer, 1.2);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `RAINBOW BRIDGE ESCAPE! Cornered beside the shifting rainbow, ${claimer.name} vaults onto the shimmering Rainbow Bridge and streaks cleanly across the cliffs to ${locLabel(state, dest)}!`,
          involvedIds: [claimer.id],
        });
      } else {
        cbs.leprechaunGoldFever = true;
        sys.potOfGoldHolderId = claimer.id;
        sys.potOfGoldLocation = null;
        sys.potOfGoldClaims = (sys.potOfGoldClaims ?? 0) + 1;
        claimer.hunger = Math.max(0, claimer.hunger - 2);
        claimer.thirst = Math.max(0, claimer.thirst - 2);
        upgradeWeaponIfBetter(claimer, rng() < 0.55 ? 'claiomh_solais' : 'rainbow_lance');
        addPopularity(claimer, 2.2);
        logs.push({
          id: makeEntryId(),
          category: 'sponsor',
          text: `POT OF GOLD CLAIMED! Where the shimmering rainbow touches down in ${locLabel(state, claimer.location)}, ${claimer.name} seizes the Pot of Gold—scoring rich Celtic arms and Gold Fever (+1.2 Combat), while painting a golden target on ${getPronouns(claimer).poss} back!`,
          involvedIds: [claimer.id],
        });
        refreshTags(claimer);
        goldHolder = claimer;
      }
    }
  } else if (dayNumber >= 1 && rng() < 0.38) {
    // Rival Gold-Fever ambush attempt in the same sector—or holder rides Rainbow Bridge to flee!
    const rival = living.find(
      (o) =>
        o.id !== goldHolder!.id &&
        o.location === goldHolder!.location &&
        (!o.teamId || o.teamId !== goldHolder!.teamId)
    );
    if (rival) {
      if (!state.finalEventOccurred && goldHolder.criticalInjuries.length >= 1 && rng() < 0.42) {
        const dest = pick(ALL_LOCS.filter((l) => l !== goldHolder!.location), rng);
        goldHolder.location = dest;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `RAINBOW BRIDGE ESCAPE! Spotting ${rival.name} closing in for the Pot of Gold, ${goldHolder.name} leaps onto a shimmering rainbow arch and races across the cliffs into ${locLabel(state, dest)}!`,
          involvedIds: [goldHolder.id, rival.id],
        });
      } else {
        const rPower = rival.dex + rival.str + rng() * 3;
        const hPower = goldHolder.dex + goldHolder.str + 1.2 + rng() * 3;
        if (rPower > hPower) {
          const hbs = ensureTributeBiome(goldHolder);
          const rbs = ensureTributeBiome(rival);
          hbs.leprechaunGoldFever = false;
          rbs.leprechaunGoldFever = true;
          sys.potOfGoldHolderId = rival.id;
          addPopularity(rival, 1.5);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `GOLD-FEVER AMBUSH! Tempted by the gleaming bullion in ${locLabel(state, rival.location)}, ${rival.name} blindsides ${goldHolder.name} and snatches away the Pot of Gold!`,
            involvedIds: [rival.id, goldHolder.id],
          });
          refreshTags(goldHolder);
          refreshTags(rival);
        } else {
          injureSimple(rival, 'Pot of Gold ambush bruise');
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `GOLD-FEVER DEFENSE! ${rival.name} lunges for ${goldHolder.name}’s Pot of Gold in ${locLabel(state, goldHolder.location)}, but ${goldHolder.name} smashes ${rival.name} back into the clover!`,
            involvedIds: [goldHolder.id, rival.id],
          });
        }
      }
    }
  }

  // B. Wishing-Well Peat Bog Ritual (lake)
  const bogVisitors = living.filter((t) => t.location === 'lake');
  if (bogVisitors.length > 0 && rng() < 0.44) {
    const visitor = pick(bogVisitors, rng);
    const vbs = ensureTributeBiome(visitor);
    if (vbs.cursedLuck) {
      vbs.cursedLuck = false;
      vbs.leprechaunWishingWellBlessed = true;
      visitor.thirst = 0;
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `WISHING-WELL CLEANSING: ${visitor.name} tosses a silver coin and spare rations into the Wishing-Well Peat Bog—emerald ripples wash away ${getPronouns(visitor).poss} Cursed Leprechaun Luck and grant a Well Blessing (+0.8 Combat)!`,
        involvedIds: [visitor.id],
      });
      refreshTags(visitor);
    } else if (!vbs.leprechaunWishingWellBlessed && rng() < 0.68) {
      vbs.leprechaunWishingWellBlessed = true;
      if (visitor.criticalInjuries.length > 0 && rng() < 0.5) {
        visitor.criticalInjuries = visitor.criticalInjuries.slice(0, -1);
      }
      visitor.thirst = Math.max(0, visitor.thirst - 2);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `WISHING-WELL BLESSING: Kneeling beside the Wishing-Well Peat Bog, ${visitor.name} makes a quiet offering—the emerald spring mends ${getPronouns(visitor).poss} spirits and grants a Well Blessing (+0.8 Combat)!`,
        involvedIds: [visitor.id],
      });
      refreshTags(visitor);
    } else if (rng() < 0.32) {
      injureSimple(visitor, 'wishing-well peat spirit tug');
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `BOG SPIRIT WRATH! Reaching greedily into the Wishing-Well Peat Bog, ${visitor.name} is yanked ankle-deep into cold sucking peat before wrenching free bruised!`,
        involvedIds: [visitor.id],
      });
    }
  }

  // C. Roaming Emerald Leprechaun Trickster (capped catches per match so Wishes never drag games!)
  sys.leprechaunLocation = state.finalEventOccurred ? 'cornucopia' : pick(OUTER_LOCS, rng);
  const maxCatchesThisMatch = totalRosterCount >= 32 ? 4 : totalRosterCount >= 18 ? 3 : 2;
  const totalActiveWishes = living.reduce((acc, t) => acc + (t.biomeState?.wishesRemaining ?? 0), 0);
  const lepWatchers = living.filter(
    (t) =>
      t.location === sys.leprechaunLocation &&
      (t.biomeState?.wishesRemaining ?? 0) === 0 &&
      !t.biomeState?.cursedLuck
  );
  if (lepWatchers.length > 0 && rng() < 0.38) {
    const chaser = pick(lepWatchers, rng);
    const cbs = ensureTributeBiome(chaser);
    const catchChance = 0.4 + (chaser.dex >= 3 ? 0.18 : 0) + (chaser.hasBiomeCraftedItem ? 0.15 : 0);
    if (
      (sys.leprechaunCaughtCount ?? 0) < maxCatchesThisMatch &&
      totalActiveWishes < 3 &&
      rng() < catchChance
    ) {
      const granted = chaser.dex >= 3 && (chaser.hasBiomeCraftedItem || rng() < 0.45) ? 2 : 1;
      cbs.wishesRemaining = granted;
      sys.leprechaunCaughtCount = (sys.leprechaunCaughtCount ?? 0) + 1;
      addPopularity(chaser, 1.4);
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `LEPRECHAUN CAUGHT! In ${locLabel(state, chaser.location)}, ${chaser.name} corners the grinning Emerald Leprechaun by his buckled boots and claims ${granted} Trickster Wish${granted === 1 ? '' : 'es'}—capable of cheating death at a fae price!`,
        involvedIds: [chaser.id],
      });
      refreshTags(chaser);
    } else {
      cbs.cursedLuck = true;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `LEPRECHAUN’S CURSE! ${chaser.name} lunges at the Emerald Leprechaun in ${locLabel(state, chaser.location)}, grabbing only a puff of fool’s-gold dust—flipping ${getPronouns(chaser).poss} fortune into Cursed Leprechaun Luck (−1.4 Combat until cleansed at the Wishing-Well)!`,
        involvedIds: [chaser.id],
      });
      refreshTags(chaser);
    }
  }

  // D. Clickable Roaming Boss — Gold-Crazed Dullahan (scales with roster size: 100 / 135 / 170 HP)
  if (sys.dullahanAlive !== false && dayNumber >= 1) {
    const stormy = Boolean(state.isFoggy || state.isThunderstormPhase || isNight);
    const goldOrWishPrey = living.filter(
      (t) =>
        t.biomeState?.leprechaunGoldFever ||
        (t.biomeState?.wishesRemaining ?? 0) > 0 ||
        t.biomeState?.cursedLuck
    );
    const chosenTarget =
      goldOrWishPrey.length > 0
        ? pick(goldOrWishPrey, rng)
        : stormy
        ? pick(living, rng)
        : null;

    if (chosenTarget && (stormy || rng() < 0.45)) {
      sys.dullahanLocation = chosenTarget.location;
    } else {
      sys.dullahanLocation = state.finalEventOccurred ? 'cornucopia' : pick(OUTER_LOCS, rng);
    }

    const encounterChance = stormy ? 0.68 : 0.36;
    const atLoc = living.filter((t) => t.location === sys.dullahanLocation);
    const target =
      atLoc.find((t) => t.biomeState?.leprechaunGoldFever) ??
      atLoc.find((t) => (t.biomeState?.wishesRemaining ?? 0) > 0) ??
      atLoc.find((t) => t.biomeState?.cursedLuck) ??
      (stormy && atLoc.length > 0 ? pick(atLoc, rng) : null);

    if (target && rng() < encounterChance) {
      const tbs = ensureTributeBiome(target);
      const markedPrey = Boolean(
        tbs.leprechaunGoldFever || (tbs.wishesRemaining ?? 0) > 0 || tbs.cursedLuck
      );
      const alliesHere = living.filter(
        (o) => o.id !== target.id && o.location === target.location && o.teamId && o.teamId === target.teamId
      );
      const weaponTier = target.weaponId ? WEAPONS[target.weaponId]?.tier ?? 1 : 0;
      const fighterPower =
        target.str +
        target.dex +
        weaponTier +
        (target.hasBiomeCraftedItem ? 1.5 : 0) +
        (tbs.leprechaunWishingWellBlessed ? 1.0 : 0) +
        alliesHere.length * 2.2 -
        target.criticalInjuries.length * 1.8;
      const dullahanHp = sys.dullahanHp ?? dullahanMaxHp;

      if (fighterPower >= 8.5 && rng() < 0.46) {
        const dmg = Math.round(24 + fighterPower * 2.8 + rng() * 15);
        const nextHp = Math.max(0, dullahanHp - dmg);
        sys.dullahanHp = nextHp;
        sys.dullahanEnraged = nextHp > 0 && nextHp <= Math.round(dullahanMaxHp * 0.48);

        if (nextHp <= 0) {
          sys.dullahanAlive = false;
          sys.dullahanLocation = null;
          sys.dullahanSlayerName = target.name;
          tbs.cursedLuck = false;
          upgradeWeaponIfBetter(target, 'dullahan_spine_whip');
          addPopularity(target, 4);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `DULLAHAN SLAIN! ${
              alliesHere.length > 0 ? `${target.name} and ${alliesHere[0].name}` : target.name
            } unseat the Gold-Crazed Dullahan in ${locLabel(state, target.location)} and banish the headless rider—${target.name} claims Dullahan’s Shadow Spine-Whip (Tier 4)!`,
            involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
          });
          refreshTags(target);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `DULLAHAN CLASH! Hoofbeats thunder across ${locLabel(state, target.location)} as ${target.name}${
              alliesHere.length > 0 ? ` and ${alliesHere[0].name}` : ''
            } stagger the Gold-Crazed Dullahan for ${dmg} damage (Dullahan HP: ${nextHp}/${dullahanMaxHp})!`,
            involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
          });
        }
      } else if (alliesHere.length > 0 && rng() < 0.48) {
        const rescuer = alliesHere[0];
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `DULLAHAN RESCUE! As the Gold-Crazed Dullahan’s shadow spine-whip snaps toward ${target.name} in ${locLabel(state, target.location)}, ${rescuer.name} hurls a handful of iron coins across the steed’s path, pulling ${target.name} clear!`,
          involvedIds: [target.id, rescuer.id],
        });
      } else if (
        dayNumber >= 2 &&
        (markedPrey || target.criticalInjuries.length >= 1) &&
        (target.criticalInjuries.length >= 1 || fighterPower < 6.0) &&
        rng() < (target.criticalInjuries.length >= 1 ? 0.64 : 0.42)
      ) {
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `CLAIMED BY THE DULLAHAN! Cracking a blazing shadow spine-whip through ${locLabel(state, target.location)}, the Gold-Crazed Dullahan rides down ${target.name} in a storm of emerald sparks!`,
          involvedIds: [target.id],
        });
        kill(target, 'struck down by the Gold-Crazed Dullahan', null, logs);
        if (!target.alive) {
          sys.dullahanKills = (sys.dullahanKills ?? 0) + 1;
          sys.dullahanKilledNames = [...(sys.dullahanKilledNames ?? []), target.name];
        }
      } else {
        injureSimple(target, 'Dullahan shadow spine-whip gash');
        if (!tbs.cursedLuck && rng() < 0.45) {
          tbs.cursedLuck = true;
        }
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `DULLAHAN CHARGE! The headless Gold-Crazed Dullahan bursts from the fog of ${locLabel(state, target.location)}, slashing ${target.name} with his spine-whip before ${target.name} dives behind a standing stone!`,
          involvedIds: [target.id],
        });
        refreshTags(target);
      }
    }
  }
}

// ----------------------------------------------------------------------------
// 5. SPRINGTIME CANDY & EGG WONDERLAND (EASTER)
// ----------------------------------------------------------------------------

function runCandyWonderlandPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: HolidayPhaseCallbacks
): void {
  const sys = ensureSys(state);
  const { rng, makeEntryId, addPopularity, refreshTags, injureSimple, kill } = cb;

  // A. Sugar Rush -> Sugar Crash Cycle & Mint-Spring Clean-Water Cure
  const totalRosterCount = Object.keys(state.tributes).length;
  const marchHareMaxHp = totalRosterCount >= 32 ? 165 : totalRosterCount >= 18 ? 130 : 95;
  let crashLogged = false;
  for (const t of living) {
    const bs = ensureTributeBiome(t);
    if ((bs.sugarCrashTurns ?? 0) > 0) {
      if (t.location === 'lake') {
        bs.sugarCrashTurns = 0;
        refreshTags(t);
      } else {
        bs.sugarCrashTurns = Math.max(0, (bs.sugarCrashTurns ?? 1) - 1);
        refreshTags(t);
      }
    }
    if ((bs.sugarRushTurns ?? 0) > 0) {
      bs.sugarRushTurns = Math.max(0, (bs.sugarRushTurns ?? 1) - 1);
      if (bs.sugarRushTurns === 0) {
        // Trigger Sugar Crash unless actively rinsing at the Mint Spring or cleanly hydrated on a lucky roll
        const dodgedCrash = t.location === 'lake' || (t.thirst === 0 && rng() < 0.35);
        if (!dodgedCrash) {
          bs.sugarCrashTurns = 2;
          if (!crashLogged) {
            crashLogged = true;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              text: `SUGAR CRASH! ${t.name}’s manic candy rush wears off without clean Mint-Spring water to rinse it down—leaving ${t.name} sluggish and jittery (−1.2 Combat)!`,
              involvedIds: [t.id],
            });
          }
        }
        refreshTags(t);
      }
    }
  }

  // Mint Spring clean water relief beside the Swirling Chocolate River (lake)
  const riverVisitors = living.filter((t) => t.location === 'lake');
  if (riverVisitors.length > 0 && rng() < 0.45) {
    const crashed = riverVisitors.find((t) => (t.biomeState?.sugarCrashTurns ?? 0) > 0);
    const visitor = crashed ?? pick(riverVisitors, rng);
    const vbs = ensureTributeBiome(visitor);
    if ((vbs.sugarCrashTurns ?? 0) > 0 || rng() < 0.65) {
      const hadCrash = (vbs.sugarCrashTurns ?? 0) > 0;
      vbs.sugarCrashTurns = 0;
      visitor.thirst = 0;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `MINT-SPRING RELIEF: ${visitor.name} drinks crisp unsweetened water from the Mint Spring beside the Swirling Chocolate River${
          hadCrash ? ', instantly clearing a brutal Sugar Crash!' : ', staying sharp while rivals bog down in syrup!'
        }`,
        involvedIds: [visitor.id],
      });
      refreshTags(visitor);
    } else {
      injureSimple(visitor, 'molten caramel riverbank scald');
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `STICKY CHOCOLATE BANK! A warm taffy shelf collapses along the Swirling Chocolate River, scalding and tangling ${visitor.name} before ${getPronouns(visitor).subj} claws onto a marshmallow boulder!`,
        involvedIds: [visitor.id],
      });
    }
  }

  // Validate Golden Egg holder
  let goldenHolder = sys.goldenEggHolderId ? state.tributes[sys.goldenEggHolderId] : null;
  if (goldenHolder && !goldenHolder.alive) {
    sys.goldenEggHolderId = null;
    goldenHolder = null;
  }

  // B. Painted Easter Egg Hunt & Golden Egg Jackpot (1–2 Golden Eggs per match!)
  const poolLocs = state.finalEventOccurred ? (['cornucopia'] as LocationId[]) : ALL_LOCS;
  const eggSectors: LocationId[] = [];
  const shuffled = [...poolLocs].sort(() => rng() - 0.5);
  eggSectors.push(...shuffled.slice(0, Math.min(2, shuffled.length)));
  if (!state.finalEventOccurred && rng() < 0.45 && shuffled[2]) {
    eggSectors.push(shuffled[2]);
  }
  sys.easterEggSectors = eggSectors;

  // Spawn 1st Golden Egg early, and allow a dramatic 2nd Golden Egg mid-game (Day 3+)!
  const canSpawnFirst = !goldenHolder && !sys.goldenEggLocation && (sys.goldenEggsSpawned ?? 0) === 0 && dayNumber >= 1 && rng() < 0.48;
  const canSpawnSecond = !sys.goldenEggLocation && (sys.goldenEggsSpawned ?? 0) === 1 && dayNumber >= 3 && living.length >= 5 && rng() < 0.42;
  if (canSpawnFirst || canSpawnSecond) {
    const candidateLocs = goldenHolder && !state.finalEventOccurred
      ? ALL_LOCS.filter((l) => l !== goldenHolder!.location)
      : poolLocs;
    sys.goldenEggLocation = pick(candidateLocs.length > 0 ? candidateLocs : poolLocs, rng);
    sys.goldenEggsSpawned = (sys.goldenEggsSpawned ?? 0) + 1;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `GOLDEN EGG SPOTTED! A dazzling gilded Easter Egg gleams amid ${locLabel(state, sys.goldenEggLocation)}—every tribute on the arena map can spot its golden beacon!`,
      involvedIds: [],
    });
  }

  // Try claiming unclaimed Golden Egg
  if (sys.goldenEggLocation) {
    const goldenFinders = living.filter(
      (t) => t.location === sys.goldenEggLocation && !t.biomeState?.hasGoldenEgg
    );
    if (goldenFinders.length > 0 && rng() < 0.72) {
      const winner = pick(goldenFinders, rng);
      const wbs = ensureTributeBiome(winner);
      wbs.hasGoldenEgg = true;
      wbs.easterEggsFound = (wbs.easterEggsFound ?? 0) + 1;
      wbs.sugarRushTurns = 2;
      wbs.sugarCrashTurns = 0;
      sys.goldenEggHolderId = winner.id;
      sys.goldenEggLocation = null;
      sys.easterEggsCracked = (sys.easterEggsCracked ?? 0) + 1;
      winner.hunger = 0;
      winner.thirst = Math.max(0, winner.thirst - 2);
      upgradeWeaponIfBetter(winner, rng() < 0.55 ? 'egg_launcher' : 'rock_candy_claymore');
      addPopularity(winner, 3);
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `GOLDEN EGG JACKPOT! ${winner.name} claims the gleaming Golden Egg in ${locLabel(state, winner.location)}—earning a Capitol windfall, Tier 4 Easter arms, and Sugar Rush (+1.5 Combat), while broadcasting ${getPronouns(winner).poss} position to rivals and the Armored March Hare!`,
        involvedIds: [winner.id],
      });
      refreshTags(winner);
      goldenHolder = winner;
    }
  } else if (goldenHolder && dayNumber >= 1 && rng() < 0.34) {
    // Rival tries to snatch the Golden Egg!
    const thief = living.find(
      (o) =>
        o.id !== goldenHolder!.id &&
        o.location === goldenHolder!.location &&
        (!o.teamId || o.teamId !== goldenHolder!.teamId)
    );
    if (thief) {
      const thiefScore = thief.dex + thief.str + rng() * 3.2;
      const holderScore = goldenHolder.dex + goldenHolder.str + 1.4 + rng() * 3.2;
      if (thiefScore > holderScore) {
        const hbs = ensureTributeBiome(goldenHolder);
        const tbs = ensureTributeBiome(thief);
        hbs.hasGoldenEgg = false;
        tbs.hasGoldenEgg = true;
        tbs.sugarRushTurns = 2;
        tbs.sugarCrashTurns = 0;
        sys.goldenEggHolderId = thief.id;
        addPopularity(thief, 1.8);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `GOLDEN EGG HEIST! ${thief.name} tackles ${goldenHolder.name} in ${locLabel(state, thief.location)} and sprints off with the Golden Egg!`,
          involvedIds: [thief.id, goldenHolder.id],
        });
        refreshTags(goldenHolder);
        refreshTags(thief);
      } else {
        injureSimple(thief, 'Golden Egg scuffle bruise');
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `GOLDEN EGG DEFENSE! ${thief.name} lunges for ${goldenHolder.name}’s Golden Egg in ${locLabel(state, goldenHolder.location)}, but ${goldenHolder.name} cracks ${thief.name} across the ribs and keeps the prize!`,
          involvedIds: [goldenHolder.id, thief.id],
        });
      }
    }
  }

  // Painted Egg cracking (1–2 tributes per phase)
  const hunters = living.filter((t) => eggSectors.includes(t.location));
  const huntCount = living.length >= 16 ? 2 : 1;
  const usedIds = new Set<string>();
  for (let i = 0; i < huntCount; i++) {
    const avail = hunters.filter((t) => !usedIds.has(t.id));
    if (avail.length === 0 || rng() > 0.72) break;
    const hunter = pick(avail, rng);
    usedIds.add(hunter.id);
    const hbs = ensureTributeBiome(hunter);
    hbs.easterEggsFound = (hbs.easterEggsFound ?? 0) + 1;
    sys.easterEggsCracked = (sys.easterEggsCracked ?? 0) + 1;

    const roll = rng();
    if (roll < 0.62) {
      hunter.hunger = Math.max(0, hunter.hunger - 2);
      hbs.sugarRushTurns = 2;
      hbs.sugarCrashTurns = 0;
      if (rng() < 0.32 && hunter.criticalInjuries.length > 0) {
        hunter.criticalInjuries = hunter.criticalInjuries.slice(0, -1);
      }
      addPopularity(hunter, 0.8);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `PAINTED EGG HUNT (TREAT!): Cracking a pastel-striped egg in ${locLabel(state, hunter.location)}, ${hunter.name} scores high-energy confections and med-balm—igniting a 2-phase Sugar Rush (+1.5 Combat)!`,
        involvedIds: [hunter.id],
      });
    } else if (roll < 0.85) {
      injureSimple(hunter, 'exploding pop-rock trick egg blast');
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `TRICK POP-ROCK EGG! The painted shell ${hunter.name} pries open in ${locLabel(state, hunter.location)} detonates in a fizzing sour-acid pop-rock burst, blistering ${hunter.name}!`,
        involvedIds: [hunter.id],
      });
    } else {
      hbs.sugarCrashTurns = 1;
      injureSimple(hunter, 'sticky taffy trick-egg snare');
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `STICKY TAFFY EGG TRAP! A pressurized Easter egg bursts over ${hunter.name} in ${locLabel(state, hunter.location)}, tangling ${getPronouns(hunter).poss} boots in molten taffy and bruising ${getPronouns(hunter).obj}!`,
        involvedIds: [hunter.id],
      });
    }
    refreshTags(hunter);
  }

  // C. Clickable Roaming Boss — Armored March Hare (95 / 130 / 165 HP)
  if (sys.marchHareAlive !== false && dayNumber >= 1) {
    const hareTargetPrey =
      goldenHolder ??
      living.find((t) => t.location === 'cornucopia' || t.location === 'field') ??
      null;

    if (goldenHolder && rng() < 0.78) {
      sys.marchHareLocation = goldenHolder.location;
    } else if (state.finalEventOccurred) {
      sys.marchHareLocation = 'cornucopia';
    } else {
      sys.marchHareLocation = pick(['cornucopia', 'field', 'forest'] as LocationId[], rng);
    }

    const atLoc = living.filter((t) => t.location === sys.marchHareLocation);
    const target =
      atLoc.find((t) => t.biomeState?.hasGoldenEgg) ??
      (atLoc.length > 0 ? pick(atLoc, rng) : hareTargetPrey && hareTargetPrey.location === sys.marchHareLocation ? hareTargetPrey : null);
    const encounterChance = target?.biomeState?.hasGoldenEgg ? 0.76 : isNight ? 0.56 : 0.42;

    if (target && rng() < encounterChance) {
      const hasGold = Boolean(target.biomeState?.hasGoldenEgg);
      const alliesHere = living.filter(
        (o) => o.id !== target.id && o.location === target.location && o.teamId && o.teamId === target.teamId
      );
      const weaponTier = target.weaponId ? WEAPONS[target.weaponId]?.tier ?? 1 : 0;
      const power =
        target.str +
        target.dex +
        weaponTier +
        ((target.biomeState?.sugarRushTurns ?? 0) > 0 ? 1.5 : 0) +
        (target.hasBiomeCraftedItem ? 1.4 : 0) +
        alliesHere.length * 2.2 -
        target.criticalInjuries.length * 1.7;
      const hareHp = sys.marchHareHp ?? marchHareMaxHp;

      if (power >= 8.2 && rng() < 0.48) {
        const dmg = Math.round(25 + power * 2.9 + rng() * 15);
        const nextHp = Math.max(0, hareHp - dmg);
        sys.marchHareHp = nextHp;
        sys.marchHareEnraged = nextHp > 0 && nextHp <= Math.round(marchHareMaxHp * 0.48);

        if (nextHp <= 0) {
          sys.marchHareAlive = false;
          sys.marchHareLocation = null;
          sys.marchHareSlayerName = target.name;
          upgradeWeaponIfBetter(target, 'march_hare_shears');
          addPopularity(target, 4);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `MARCH HARE SLAIN! ${
              alliesHere.length > 0 ? `${target.name} and ${alliesHere[0].name}` : target.name
            } topple the towering Armored March Hare in ${locLabel(state, target.location)}—${target.name} claims March Hare’s Pastel Spring-Shears (Tier 4)!`,
            involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
          });
          refreshTags(target);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `MARCH HARE CLASH! ${target.name}${
              alliesHere.length > 0 ? ` and ${alliesHere[0].name}` : ''
            } deflect the Armored March Hare’s pastel shears in ${locLabel(state, target.location)}, dealing ${dmg} damage (HP: ${nextHp}/${marchHareMaxHp})!`,
            involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
          });
        }
      } else if (alliesHere.length > 0 && rng() < 0.5) {
        const rescuer = alliesHere[0];
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `MARCH HARE RESCUE! As the Armored March Hare leaps at ${target.name} in ${locLabel(state, target.location)}, ${rescuer.name} hurls a pop-rock egg beneath its armored paws, dragging ${target.name} clear!`,
          involvedIds: [target.id, rescuer.id],
        });
      } else if (
        dayNumber >= 2 &&
        (hasGold || target.criticalInjuries.length >= 1 || power < 5.5) &&
        rng() < (target.criticalInjuries.length >= 1 ? 0.6 : hasGold ? 0.4 : 0.28)
      ) {
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `MARCH HARE RECKONING! Bounding forty feet across ${locLabel(state, target.location)}, the Armored March Hare shears straight through ${target.name}’s guard${
            hasGold ? ' to reclaim the Golden Egg!' : '!'
          }`,
          involvedIds: [target.id],
        });
        kill(target, 'cut down by the Armored March Hare', null, logs);
        if (!target.alive) {
          sys.marchHareKills = (sys.marchHareKills ?? 0) + 1;
          sys.marchHareKilledNames = [...(sys.marchHareKilledNames ?? []), target.name];
        }
      } else {
        injureSimple(target, 'Armored March Hare spring-shears slash');
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `MARCH HARE AMBUSH! The Armored March Hare vaults into ${locLabel(state, target.location)} and slashes ${target.name} with jagged pastel shears before ${target.name} dives behind a giant painted egg!`,
          involvedIds: [target.id],
        });
      }
    }
  }
}

// ----------------------------------------------------------------------------
// 6. SUGAR-SPIRE CANDYLAND KINGDOM (STORYBOOK BOARD-GAME BIOME)
// ----------------------------------------------------------------------------

function runCandylandPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  cb: HolidayPhaseCallbacks
): void {
  const sys = ensureSys(state);
  const { rng, makeEntryId, addPopularity, refreshTags, injureSimple, kill } = cb;

  // Tick down Frostine buffs & clear stale chills; clear molasses trap if final event has converged everyone
  for (const t of living) {
    const bs = ensureTributeBiome(t);
    if (bs.candylandFrostineChilled) {
      bs.candylandFrostineChilled = false;
      refreshTags(t);
    }
    if ((bs.candylandFrostineBuff ?? 0) > 0) {
      bs.candylandFrostineBuff = Math.max(0, (bs.candylandFrostineBuff ?? 1) - 1);
      refreshTags(t);
    }
    if (state.finalEventOccurred && bs.candylandMolassesTrapped) {
      bs.candylandMolassesTrapped = false;
      refreshTags(t);
    }
  }

  // A. Sticky Molasses Swamp Trap Resolution (STR/DEX escape check or ally rescue)
  const trappedList = living.filter((t) => t.biomeState?.candylandMolassesTrapped);
  for (const trapped of trappedList) {
    const tbs = ensureTributeBiome(trapped);
    const allyHere = living.find(
      (o) =>
        o.id !== trapped.id &&
        o.location === trapped.location &&
        o.teamId &&
        o.teamId === trapped.teamId &&
        !o.biomeState?.candylandMolassesTrapped
    );
    if (allyHere) {
      tbs.candylandMolassesTrapped = false;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        text: `MOLASSES SWAMP RESCUE! ${allyHere.name} braces against a licorice root and hauls ${trapped.name} free from the Sticky Molasses Swamp!`,
        involvedIds: [allyHere.id, trapped.id],
      });
      refreshTags(trapped);
    } else {
      const escapeScore = trapped.str + trapped.dex + (trapped.hasBiomeCraftedItem ? 2 : 0);
      if (escapeScore >= 6 || rng() < 0.52) {
        tbs.candylandMolassesTrapped = false;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `MOLASSES ESCAPE: Using ${
            trapped.hasBiomeCraftedItem ? `${getPronouns(trapped).poss} Hardened Peanut-Brittle Shield as leverage` : 'every ounce of strength'
          }, ${trapped.name} wrenches ${getPronouns(trapped).poss} boots free of the Sticky Molasses Swamp!`,
          involvedIds: [trapped.id],
        });
        refreshTags(trapped);
      } else {
        injureSimple(trapped, 'scalding molasses suction strain');
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `STUCK IN THE MOLASSES SWAMP! Thick brown syrup clings waist-high around ${trapped.name}, bogging ${getPronouns(trapped).obj} down for another phase (−1.5 Combat)!`,
          involvedIds: [trapped.id],
        });
      }
    }
  }

  // B. Rainbow-Tile Board-Game Shortcut Cards (Pre-Final only so post-final stays in Candy Castle!)
  if (!state.finalEventOccurred && dayNumber >= 1) {
    const cardDraws = living.length >= 16 ? 2 : 1;
    const drawnIds = new Set<string>();
    for (let i = 0; i < cardDraws; i++) {
      const pool = living.filter((t) => !drawnIds.has(t.id) && !t.biomeState?.candylandMolassesTrapped);
      if (pool.length === 0 || rng() > 0.68) break;
      const drawer = pick(pool, rng);
      drawnIds.add(drawer.id);
      const dbs = ensureTributeBiome(drawer);
      dbs.candylandShortcutsDrawn = (dbs.candylandShortcutsDrawn ?? 0) + 1;
      sys.candylandShortcutsTriggered = (sys.candylandShortcutsTriggered ?? 0) + 1;

      const cardRoll = rng();
      if (cardRoll < 0.65) {
        const specialties: { loc: LocationId; card: string }[] = [
          { loc: 'forest', card: 'Peppermint Stick Card' },
          { loc: 'field', card: 'Gumdrop Pass Card' },
          { loc: 'cornucopia', card: 'Rainbow Trail Shortcut to Candy Castle' },
        ];
        const chosen = pick(
          specialties.filter((s) => s.loc !== drawer.location).length > 0
            ? specialties.filter((s) => s.loc !== drawer.location)
            : specialties,
          rng
        );
        drawer.location = chosen.loc;
        drawer.hunger = Math.max(0, drawer.hunger - 1);
        addPopularity(drawer, 0.9);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `RAINBOW-TILE SHORTCUT (${chosen.card})! Glowing colored tiles carry ${drawer.name} cleanly across the board straight into ${locLabel(state, chosen.loc)} with fresh candy rations!`,
          involvedIds: [drawer.id],
        });
      } else {
        drawer.location = 'lake';
        dbs.candylandMolassesTrapped = true;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `DREADED SWAMP CARD! The rainbow path twists backward beneath ${drawer.name}, yanking ${getPronouns(drawer).obj} straight into the Sticky Molasses Swamp—bogged down (−1.5 Combat) until ${getPronouns(drawer).subj} breaks free!`,
          involvedIds: [drawer.id],
        });
        refreshTags(drawer);
      }
    }
  }

  // C. King Kandy's Crown Relic (Candy Castle Spires)
  let crownHolder = sys.kingKandyCrownHolderId ? state.tributes[sys.kingKandyCrownHolderId] : null;
  if (crownHolder && !crownHolder.alive) {
    sys.kingKandyCrownHolderId = null;
    crownHolder = null;
  }
  if (!crownHolder) {
    const castleSeekers = living.filter((t) => t.location === 'cornucopia');
    if (castleSeekers.length > 0 && rng() < 0.56) {
      const monarch = pick(castleSeekers, rng);
      const mbs = ensureTributeBiome(monarch);
      mbs.candylandHasKingCrown = true;
      sys.kingKandyCrownHolderId = monarch.id;
      upgradeWeaponIfBetter(monarch, rng() < 0.55 ? 'gumdrop_mortar' : 'rock_candy_claymore');
      addPopularity(monarch, 2.5);
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `KING KANDY’S CROWN! Inside the sugar-frosted throne hall of Candy Castle Spires, ${monarch.name} claims King Kandy’s Crown (+1.4 Combat & Sponsor Favor)—turning ${getPronouns(monarch).refl} into the kingdom’s prime target!`,
        involvedIds: [monarch.id],
      });
      refreshTags(monarch);
      crownHolder = monarch;
    }
  } else if (dayNumber >= 1 && rng() < 0.34) {
    // Royal Sponsor Drop OR rival coup attempt
    const rival = living.find(
      (o) =>
        o.id !== crownHolder!.id &&
        o.location === crownHolder!.location &&
        (!o.teamId || o.teamId !== crownHolder!.teamId)
    );
    if (rival && rng() < 0.65) {
      const rScore = rival.str + rival.dex + rng() * 3.2;
      const cScore = crownHolder.str + crownHolder.dex + 1.4 + rng() * 3.2;
      if (rScore > cScore) {
        const hbs = ensureTributeBiome(crownHolder);
        const rbs = ensureTributeBiome(rival);
        hbs.candylandHasKingCrown = false;
        rbs.candylandHasKingCrown = true;
        sys.kingKandyCrownHolderId = rival.id;
        addPopularity(rival, 1.8);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `CANDY CASTLE COUP! ${rival.name} ambushes ${crownHolder.name} in ${locLabel(state, rival.location)} and wrests King Kandy’s Crown right off ${getPronouns(crownHolder).poss} brow!`,
          involvedIds: [rival.id, crownHolder.id],
        });
        refreshTags(crownHolder);
        refreshTags(rival);
      } else {
        injureSimple(rival, 'Candy Castle crown-guard bruise');
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `ROYAL DEFENSE! ${rival.name} tries to seize King Kandy’s Crown in ${locLabel(state, crownHolder.location)}, but ${crownHolder.name} beats ${rival.name} back across the rainbow tiles!`,
          involvedIds: [crownHolder.id, rival.id],
        });
      }
    } else {
      crownHolder.hunger = Math.max(0, crownHolder.hunger - 1);
      crownHolder.thirst = Math.max(0, crownHolder.thirst - 1);
      addPopularity(crownHolder, 0.8);
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `ROYAL TRIBUTE: Gleaming silver parachutes drift down to King Kandy’s Crown bearer ${crownHolder.name} with cool soda-spring flasks and gingerbread rations!`,
        involvedIds: [crownHolder.id],
      });
    }
  }

  // D. Queen Frostine on Gumdrop Mountain (field)
  const mountainClimbers = living.filter((t) => t.location === 'field');
  if (mountainClimbers.length > 0 && rng() < 0.44) {
    sys.queenFrostineActive = true;
    const target = pick(mountainClimbers, rng);
    const tbs = ensureTributeBiome(target);
    if (target.morality !== 'evil' && rng() < 0.62) {
      tbs.candylandFrostineBuff = 2;
      tbs.candylandFrostineChilled = false;
      target.thirst = 0;
      target.hunger = Math.max(0, target.hunger - 1);
      addPopularity(target, 1.0);
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `QUEEN FROSTINE’S BLESSING! Gliding down Gumdrop Mountain Pass, Queen Frostine grants ${target.name} a crystal chalice from the Ice-Cream Sea—restoring hydration and a 2-phase Mint-Chill Blessing (+1.0 Combat)!`,
        involvedIds: [target.id],
      });
    } else {
      tbs.candylandFrostineChilled = true;
      injureSimple(target, 'Queen Frostine subzero sherbet frostbite');
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `QUEEN FROSTINE’S FLASH-FROST! Displeased by bloodshed on Gumdrop Mountain Pass, Queen Frostine sweeps a subzero sherbet gale across ${target.name}, chilling ${getPronouns(target).obj} (−1.0 Combat)!`,
        involvedIds: [target.id],
      });
    }
    refreshTags(target);
  } else {
    sys.queenFrostineActive = false;
  }

  // E. Clickable Roaming Villain Boss — Lord Licorice (95 / 130 / 165 HP)
  const candylandBossMode = state.config.candylandBossAggression ?? 'standard';
  const totalRosterCount = Object.keys(state.tributes).length;
  const baseLicoriceMaxHp = totalRosterCount >= 32 ? 165 : totalRosterCount >= 18 ? 130 : 95;
  const licoriceMaxHp = candylandBossMode === 'tyrant' ? Math.round(baseLicoriceMaxHp * 1.25) : baseLicoriceMaxHp;

  if (candylandBossMode !== 'off' && sys.lordLicoriceAlive !== false && dayNumber >= 1) {
    const trappedPrey = living.filter((t) => t.biomeState?.candylandMolassesTrapped);
    if (trappedPrey.length > 0 && rng() < 0.72) {
      sys.lordLicoriceLocation = trappedPrey[0].location;
    } else if (crownHolder && rng() < 0.48) {
      sys.lordLicoriceLocation = crownHolder.location;
    } else if (state.finalEventOccurred) {
      sys.lordLicoriceLocation = 'cornucopia';
    } else {
      sys.lordLicoriceLocation = pick(['forest', 'lake'] as LocationId[], rng);
    }

    const atLoc = living.filter((t) => t.location === sys.lordLicoriceLocation);
    const target =
      atLoc.find((t) => t.biomeState?.candylandMolassesTrapped) ??
      atLoc.find((t) => t.biomeState?.candylandHasKingCrown) ??
      (atLoc.length > 0 ? pick(atLoc, rng) : null);
    const baseEncounterChance =
      target?.biomeState?.candylandMolassesTrapped
        ? 0.68
        : target?.biomeState?.candylandHasKingCrown
        ? 0.62
        : isNight
        ? 0.52
        : 0.38;
    const encounterChance =
      candylandBossMode === 'tyrant' ? Math.min(0.92, baseEncounterChance + 0.22) : baseEncounterChance;

    if (target && rng() < encounterChance) {
      const tbs = ensureTributeBiome(target);
      const isTrapped = Boolean(tbs.candylandMolassesTrapped);
      const alliesHere = living.filter(
        (o) => o.id !== target.id && o.location === target.location && o.teamId && o.teamId === target.teamId
      );
      const weaponTier = target.weaponId ? WEAPONS[target.weaponId]?.tier ?? 1 : 0;
      const power =
        target.str +
        target.dex +
        weaponTier +
        (target.hasBiomeCraftedItem ? 1.4 : 0) +
        (tbs.candylandHasKingCrown ? 1.4 : 0) +
        ((tbs.candylandFrostineBuff ?? 0) > 0 ? 1.0 : 0) -
        (isTrapped ? 1.2 : 0) +
        alliesHere.length * 2.2 -
        target.criticalInjuries.length * 1.6;
      const licoriceHp = sys.lordLicoriceHp ?? licoriceMaxHp;

      if (power >= 7.6 && rng() < 0.5) {
        const dmg = Math.round(26 + power * 3.0 + rng() * 15);
        const nextHp = Math.max(0, licoriceHp - dmg);
        sys.lordLicoriceHp = nextHp;
        sys.lordLicoriceEnraged = nextHp > 0 && nextHp <= Math.round(licoriceMaxHp * 0.48);

        if (nextHp <= 0) {
          sys.lordLicoriceAlive = false;
          sys.lordLicoriceLocation = null;
          sys.lordLicoriceSlayerName = target.name;
          tbs.candylandMolassesTrapped = false;
          upgradeWeaponIfBetter(target, 'licorice_greatsword');
          addPopularity(target, 4);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `LORD LICORICE DEFEATED! ${
              alliesHere.length > 0 ? `${target.name} and ${alliesHere[0].name}` : target.name
            } shatter Lord Licorice’s black-bramble guard in ${locLabel(state, target.location)}—${target.name} claims Lord Licorice’s Shadow-Bramble Greatsword (Tier 4)!`,
            involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
          });
          refreshTags(target);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            text: `LORD LICORICE CLASH! ${target.name}${
              alliesHere.length > 0 ? ` and ${alliesHere[0].name}` : ''
            } hack through Lord Licorice’s black-licorice snares in ${locLabel(state, target.location)}, dealing ${dmg} damage (HP: ${nextHp}/${licoriceMaxHp})!`,
            involvedIds: alliesHere.length > 0 ? [target.id, alliesHere[0].id] : [target.id],
          });
        }
      } else if (alliesHere.length > 0 && rng() < 0.52) {
        const rescuer = alliesHere[0];
        tbs.candylandMolassesTrapped = false;
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `LORD LICORICE RESCUE! As Lord Licorice closes in on ${target.name} in ${locLabel(state, target.location)}, ${rescuer.name} slashes the black-licorice coils apart and pulls ${target.name} to safety!`,
          involvedIds: [target.id, rescuer.id],
        });
        refreshTags(target);
      } else if (
        (candylandBossMode === 'tyrant' || dayNumber >= 2) &&
        (candylandBossMode === 'tyrant' || isTrapped || target.criticalInjuries.length >= 1 || power < 5.2) &&
        rng() <
          Math.min(
            0.85,
            (target.criticalInjuries.length >= 1 ? 0.55 : isTrapped ? 0.34 : 0.24) +
              (candylandBossMode === 'tyrant' ? 0.18 : 0)
          )
      ) {
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `SNARED BY LORD LICORICE! Thorny black-licorice vines pin ${target.name} down in ${locLabel(state, target.location)} as Lord Licorice delivers a ruthless finishing cleave!`,
          involvedIds: [target.id],
        });
        kill(target, 'slain by Lord Licorice', null, logs);
        if (!target.alive) {
          sys.lordLicoriceKills = (sys.lordLicoriceKills ?? 0) + 1;
          sys.lordLicoriceKilledNames = [...(sys.lordLicoriceKilledNames ?? []), target.name];
        }
      } else {
        injureSimple(target, 'Lord Licorice black-bramble snare slash');
        if (!state.finalEventOccurred && target.location === 'lake') {
          tbs.candylandMolassesTrapped = true;
        }
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          text: `LORD LICORICE AMBUSH! Emerging from shadows in ${locLabel(state, target.location)}, Lord Licorice lashes ${target.name} with thorny black-licorice vines before ${target.name} breaks away bleeding!`,
          involvedIds: [target.id],
        });
        refreshTags(target);
      }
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

  if (biomeId === 'leprechaun_isles') {
    const roll = rng();
    const vbs = ensureTributeBiome(victim);
    if (roll < 0.28) {
      // Fairy-Ring Time-Slip
      if (victim.hasBiomeCraftedItem || (victim.int >= 3 && rng() < 0.5)) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `FAIRY-RING TIME-SLIP: Glowing emerald toadstools flare around ${victim.name} in ${loc}, but ${
            victim.hasBiomeCraftedItem ? `${p.poss} Four-Leaf Luck Charm` : `${p.poss} sharp wits`
          } breaks the fae illusion before it can snatch ${p.obj}!`,
          involvedIds: [victim.id],
        });
      } else {
        vbs.leprechaunFairyDazed = true;
        if (!state.finalEventOccurred) {
          const other = ALL_LOCS.filter((l) => l !== victim.location);
          victim.location = pick(other, rng);
        }
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `FAIRY-RING TIME-SLIP! Stepping across a glowing mushroom ring in ${loc}, ${victim.name} loses a blink of time and stumbles out in ${locLabel(state, victim.location)} disoriented (−1.1 Combat)!`,
          involvedIds: [victim.id],
        });
      }
    } else if (roll < 0.54) {
      // Wishing-Well Peat Bog Sink
      if (victim.str >= 3 && rng() < 0.55) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `PEAT BOG SINKHOLE: Floating moss gives way beneath ${victim.name} in ${loc}, but ${p.subj} hauls ${p.refl} onto a gnarled oak root unscathed!`,
          involvedIds: [victim.id],
        });
      } else if (victim.criticalInjuries.length >= 2 && rng() < 0.28) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `SWALLOWED BY THE PEAT BOG! Exhausted and wounded in ${loc}, ${victim.name} sinks beneath the emerald moss shelf before anyone can reach ${p.obj}!`,
          involvedIds: [victim.id],
        });
        kill(victim, 'swallowed by a Wishing-Well peat sinkhole', null);
      } else {
        injure(victim, 'blunt', (part) => `peat sinkhole wrenching ${p.poss} ${part}`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `PEAT BOG SINKHOLE! Cold emerald mud pulls ${victim.name} hip-deep in ${loc}, spraining ${p.poss} limbs as ${p.subj} drags free!`,
          involvedIds: [victim.id],
        });
      }
    } else if (roll < 0.78) {
      // Fool's-Gold Leprechaun Trap
      if (victim.hasBiomeCraftedItem || victim.dex >= 3) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `FOOL’S-GOLD SNARE: ${victim.name} spots the brass tripwire around a gleaming coin-pile in ${loc} and sidesteps the Leprechaun snare cleanly!`,
          involvedIds: [victim.id],
        });
      } else {
        vbs.cursedLuck = true;
        injure(victim, 'blunt', (part) => `rigged fool’s-gold coin trap bruising ${p.poss} ${part}`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `FOOL’S-GOLD TRAP! Touching a glittering coin stash in ${loc} springs a Leprechaun snare—battering ${victim.name} and cursing ${p.obj} with Cursed Leprechaun Luck!`,
          involvedIds: [victim.id],
        });
      }
    } else {
      // Banshee Omen Wail
      vbs.leprechaunFairyDazed = true;
      injure(victim, 'poison', () => `piercing Banshee omen vertigo`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `BANSHEE OMEN WAIL! A chilling emerald shriek tears across ${loc}, leaving ${victim.name} bleeding from the ears and rattled (−1.1 Combat)!`,
        involvedIds: [victim.id],
      });
    }
    return true;
  }

  if (biomeId === 'candy_wonderland') {
    const roll = rng();
    if (roll < 0.28) {
      // Sticky Molten Taffy Trap
      if (victim.hasBiomeCraftedItem || (victim.str >= 3 && rng() < 0.55)) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `MOLTEN TAFFY TRAP: Bubbling pink taffy surges across ${loc}, but ${victim.name} braces with ${
            victim.hasBiomeCraftedItem ? `${p.poss} Tempered Sugar-Glass Buckler` : 'quick footwork'
          } and vaults free!`,
          involvedIds: [victim.id],
        });
      } else {
        injure(victim, 'burn', (part) => `scalding molten taffy burn on ${p.poss} ${part}`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `STICKY MOLTEN TAFFY! A sun-warmed crust cracks in ${loc}, coating ${victim.name}’s boots in scalding pink taffy before ${p.subj} tears clear!`,
          involvedIds: [victim.id],
        });
      }
    } else if (roll < 0.54) {
      // Exploding Pop-Rock Egg
      if (victim.dex >= 3 && rng() < 0.52) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `EXPLODING POP-ROCK EGG! A cracked pastel egg hisses beneath ${victim.name} in ${loc}, but ${p.subj} dives clear before the fizzy blast goes off!`,
          involvedIds: [victim.id],
        });
      } else {
        injure(victim, 'blunt', (part) => `exploding pop-rock egg concussion to ${p.poss} ${part}`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `EXPLODING POP-ROCK EGG! Stepping on a rigged hollow egg in ${loc} blasts ${victim.name} backward in a crackling cloud of candy shrapnel!`,
          involvedIds: [victim.id],
        });
      }
    } else if (roll < 0.78) {
      // Sour-Citric Blister Mist
      injure(victim, 'poison', () => `caustic sour-citric candy mist irritation`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `SOUR-CITRIC BLISTER MIST: Neon-green fizz bursts from crushed sour-drops in ${loc}, stinging ${victim.name}’s lungs and eyes!`,
        involvedIds: [victim.id],
      });
    } else {
      // Hollow Porcelain Shell Ambush
      injure(victim, 'claw_gash', (part) => `shattered porcelain Easter-egg shard gash to ${p.poss} ${part}`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `HOLLOW PORCELAIN AMBUSH! A giant painted egg shatters along ${loc}, showering ${victim.name} in razor-edged porcelain shards!`,
        involvedIds: [victim.id],
      });
    }
    return true;
  }

  if (biomeId === 'candyland') {
    const roll = rng();
    const vbs = ensureTributeBiome(victim);
    if (roll < 0.28) {
      // Sticky Molasses Sinkhole
      if (victim.hasBiomeCraftedItem || (victim.str >= 3 && rng() < 0.55)) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `MOLASSES SINKHOLE: Thick syrup bubbles beneath ${victim.name} in ${loc}, but ${victim.name} leaps cleanly onto a solid wafer tile!`,
          involvedIds: [victim.id],
        });
      } else {
        if (!state.finalEventOccurred) {
          victim.location = 'lake';
          vbs.candylandMolassesTrapped = true;
        }
        injure(victim, 'blunt', (part) => `molasses sinkhole wrenching ${p.poss} ${part}`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `MOLASSES SWAMP SINKHOLE! A sugar-wafer crust collapses beneath ${victim.name} in ${loc}, plunging ${p.obj} into sticky brown molasses!`,
          involvedIds: [victim.id],
        });
      }
    } else if (roll < 0.54) {
      // Lord Licorice Bramble Trap
      if (victim.dex >= 3 && rng() < 0.52) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `LICORICE BRAMBLE TRAP: Coiled black-licorice vines whip across ${loc}, but ${victim.name} slices clear without a scratch!`,
          involvedIds: [victim.id],
        });
      } else {
        injure(victim, 'claw_gash', (part) => `thorny black-licorice bramble laceration to ${p.poss} ${part}`);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text: `LORD LICORICE BRAMBLE TRAP! Hidden black-licorice thorns whip up across ${loc}, gashing ${victim.name} as ${p.subj} tears free!`,
          involvedIds: [victim.id],
        });
      }
    } else if (roll < 0.78) {
      // Shattering Peppermint Cane Shards
      injure(victim, 'claw_gash', (part) => `shattering peppermint shard cut to ${p.poss} ${part}`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `SHATTERING PEPPERMINT SHARDS! A towering striped candy-cane cracks overhead in ${loc}, raining razor-sharp mint splinters onto ${victim.name}!`,
        involvedIds: [victim.id],
      });
    } else {
      // Queen Frostine Chill
      vbs.candylandFrostineChilled = true;
      injure(victim, 'hypothermia', () => `Queen Frostine subzero sherbet chill`);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        text: `FROSTINE FLASH-CHILL! A sudden freezing blast from the Ice-Cream Sea sweeps ${loc}, numbing ${victim.name} (−1.0 Combat)!`,
        involvedIds: [victim.id],
      });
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

  if (biomeId === 'rose_chateau') {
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

  const totalRosterCount = Object.keys(state.tributes).length;

  if (biomeId === 'leprechaun_isles') {
    const totalWishes = living.reduce((acc, t) => acc + (t.biomeState?.wishesRemaining ?? 0), 0);
    const cursedCount = living.filter((t) => t.biomeState?.cursedLuck).length;
    const goldHolder = sys?.potOfGoldHolderId ? state.tributes[sys.potOfGoldHolderId] : null;
    const dullahanAlive = sys?.dullahanAlive !== false;
    const dullahanMaxHp = totalRosterCount >= 32 ? 170 : totalRosterCount >= 18 ? 135 : 100;

    if (dullahanAlive && sys?.dullahanLocation) {
      const hp = sys.dullahanHp ?? dullahanMaxHp;
      const enraged = Boolean(sys.dullahanEnraged);
      const bossCard = bossCardBuilder('Gold-Crazed Dullahan', sys.dullahanLocation, {
        id: 'dullahan',
        colorHex: enraged ? '#EF4444' : '#10B981',
        detail: `${hp}/${dullahanMaxHp} HP · Hunts Gold & Wishes`,
        icon: 'beast',
      });
      entities.push({
        id: 'dullahan',
        name: enraged ? 'Wrathful Dullahan' : 'Gold-Crazed Dullahan',
        location: sys.dullahanLocation,
        colorHex: enraged ? '#EF4444' : '#10B981',
        icon: 'beast',
        detail: `${hp}/${dullahanMaxHp} HP`,
        bossCard,
      });
      pushBadge(sys.dullahanLocation, 'Dullahan Riding', 'danger');
    }

    if (sys?.leprechaunLocation) {
      const lepCard = bossCardBuilder('Emerald Leprechaun', sys.leprechaunLocation, {
        id: 'leprechaun',
        colorHex: '#FACC15',
        detail: 'Trickster · Grants 1–2 Wishes',
        icon: 'ghost',
      });
      entities.push({
        id: 'leprechaun',
        name: 'Emerald Leprechaun',
        location: sys.leprechaunLocation,
        colorHex: '#FACC15',
        icon: 'ghost',
        detail: 'Trickster Sighting',
        bossCard: lepCard,
      });
    }

    if (goldHolder && goldHolder.alive) {
      pushBadge(goldHolder.location, `Pot of Gold: ${goldHolder.name}`, 'magic');
    } else if (sys?.potOfGoldLocation) {
      pushBadge(sys.potOfGoldLocation, 'Rainbow Pot of Gold', 'magic');
    }
    pushBadge('lake', 'Wishing-Well Rituals', 'info');

    const bannerTitle = dullahanAlive
      ? `Leprechaun Isles · Wishes ${totalWishes} · Cursed ${cursedCount} · Dullahan ${sys?.dullahanHp ?? dullahanMaxHp}/${dullahanMaxHp} HP`
      : `Leprechaun Isles · Dullahan Slain by ${sys?.dullahanSlayerName ?? 'Victor'} · Wishes ${totalWishes}`;
    const bannerDetail = [
      goldHolder?.alive
        ? `Pot of Gold Held by ${goldHolder.name} (Gold Fever)`
        : sys?.potOfGoldLocation
        ? `Rainbow Pot of Gold in ${locLabel(state, sys.potOfGoldLocation)}`
        : 'Rainbow Shifting',
      'Wishing-Well Peat Bog Cleanses Curses',
    ].join(' · ');

    return {
      bannerTitle,
      bannerDetail,
      entities,
      sectorOverlays,
    };
  }

  if (biomeId === 'candy_wonderland') {
    const rushers = living.filter((t) => (t.biomeState?.sugarRushTurns ?? 0) > 0).length;
    const crashed = living.filter((t) => (t.biomeState?.sugarCrashTurns ?? 0) > 0).length;
    const goldenHolder = sys?.goldenEggHolderId ? state.tributes[sys.goldenEggHolderId] : null;
    const hareAlive = sys?.marchHareAlive !== false;
    const marchHareMaxHp = totalRosterCount >= 32 ? 165 : totalRosterCount >= 18 ? 130 : 95;

    if (hareAlive && sys?.marchHareLocation) {
      const hp = sys.marchHareHp ?? marchHareMaxHp;
      const enraged = Boolean(sys.marchHareEnraged);
      const bossCard = bossCardBuilder('Armored March Hare', sys.marchHareLocation, {
        id: 'march_hare',
        colorHex: enraged ? '#EF4444' : '#EC4899',
        detail: `${hp}/${marchHareMaxHp} HP · Golden-Egg Guardian`,
        icon: 'beast',
      });
      entities.push({
        id: 'march_hare',
        name: enraged ? 'Frenzied March Hare' : 'Armored March Hare',
        location: sys.marchHareLocation,
        colorHex: enraged ? '#EF4444' : '#EC4899',
        icon: 'beast',
        detail: `${hp}/${marchHareMaxHp} HP`,
        bossCard,
      });
      pushBadge(sys.marchHareLocation, 'March Hare Patrol', 'danger');
    }

    for (const sec of sys?.easterEggSectors ?? []) {
      pushBadge(sec, 'Painted Egg Hunt', 'info');
    }
    if (goldenHolder && goldenHolder.alive) {
      pushBadge(goldenHolder.location, `Golden Egg: ${goldenHolder.name}`, 'magic');
    } else if (sys?.goldenEggLocation) {
      pushBadge(sys.goldenEggLocation, 'Unclaimed Golden Egg!', 'magic');
    }
    pushBadge('lake', 'Mint-Spring Crash Cure', 'info');

    const bannerTitle = hareAlive
      ? `Easter Wonderland · Sugar Rush ${rushers} · Crash ${crashed} · March Hare ${sys?.marchHareHp ?? marchHareMaxHp}/${marchHareMaxHp} HP`
      : `Easter Wonderland · March Hare Slain by ${sys?.marchHareSlayerName ?? 'Victor'} · Eggs Cracked ${sys?.easterEggsCracked ?? 0}`;
    const bannerDetail = [
      goldenHolder?.alive
        ? `Golden Egg Held by ${goldenHolder.name}`
        : sys?.goldenEggLocation
        ? `Golden Egg Gleaming in ${locLabel(state, sys.goldenEggLocation)}`
        : `Golden Eggs Spawned: ${sys?.goldenEggsSpawned ?? 0}/2`,
      `${sys?.easterEggsCracked ?? 0} Painted Eggs Cracked`,
    ].join(' · ');

    return {
      bannerTitle,
      bannerDetail,
      entities,
      sectorOverlays,
    };
  }

  // Sugar-Spire Candyland Kingdom
  const trappedCount = living.filter((t) => t.biomeState?.candylandMolassesTrapped).length;
  const crownHolder = sys?.kingKandyCrownHolderId ? state.tributes[sys.kingKandyCrownHolderId] : null;
  const licoriceAlive = sys?.lordLicoriceAlive !== false;
  const licoriceMaxHp = totalRosterCount >= 32 ? 165 : totalRosterCount >= 18 ? 130 : 95;

  if (licoriceAlive && sys?.lordLicoriceLocation) {
    const hp = sys.lordLicoriceHp ?? licoriceMaxHp;
    const enraged = Boolean(sys.lordLicoriceEnraged);
    const bossCard = bossCardBuilder('Lord Licorice', sys.lordLicoriceLocation, {
      id: 'lord_licorice',
      colorHex: enraged ? '#EF4444' : '#A855F7',
      detail: `${hp}/${licoriceMaxHp} HP · Swamp & Forest Villain`,
      icon: 'beast',
    });
    entities.push({
      id: 'lord_licorice',
      name: enraged ? 'Wrathful Lord Licorice' : 'Lord Licorice',
      location: sys.lordLicoriceLocation,
      colorHex: enraged ? '#EF4444' : '#A855F7',
      icon: 'beast',
      detail: `${hp}/${licoriceMaxHp} HP`,
      bossCard,
    });
    pushBadge(sys.lordLicoriceLocation, 'Lord Licorice Stalking', 'danger');
  }

  if (sys?.queenFrostineActive) {
    const frostCard = bossCardBuilder('Queen Frostine', 'field', {
      id: 'queen_frostine',
      colorHex: '#38BDF8',
      detail: 'Ice-Cream Blessing / Flash-Frost',
      icon: 'ghost',
    });
    entities.push({
      id: 'queen_frostine',
      name: 'Queen Frostine',
      location: 'field',
      colorHex: '#38BDF8',
      icon: 'ghost',
      detail: 'Gumdrop Mountain',
      bossCard: frostCard,
    });
    pushBadge('field', 'Queen Frostine Present', 'info');
  } else {
    pushBadge('field', 'Gumdrop Mountain', 'info');
  }

  if (crownHolder && crownHolder.alive) {
    pushBadge(crownHolder.location, `King’s Crown: ${crownHolder.name}`, 'magic');
  } else {
    pushBadge('cornucopia', 'King Kandy’s Crown Unclaimed', 'magic');
  }
  pushBadge('lake', trappedCount > 0 ? `Molasses Trapped (${trappedCount})` : 'Sticky Molasses Swamp', 'warn');

  const bannerTitle = licoriceAlive
    ? `Candyland · Shortcuts ${sys?.candylandShortcutsTriggered ?? 0} · Swamp Trapped ${trappedCount} · Lord Licorice ${sys?.lordLicoriceHp ?? licoriceMaxHp}/${licoriceMaxHp} HP`
    : `Candyland · Lord Licorice Defeated by ${sys?.lordLicoriceSlayerName ?? 'Victor'} · Shortcuts ${sys?.candylandShortcutsTriggered ?? 0}`;
  const bannerDetail = [
    crownHolder?.alive ? `King Kandy’s Crown: ${crownHolder.name}` : 'King Kandy’s Crown Awaits in Candy Castle',
    sys?.queenFrostineActive ? 'Queen Frostine Active on Gumdrop Mountain' : 'Rainbow-Tile Shortcut Cards Active',
  ].join(' · ');

  return {
    bannerTitle,
    bannerDetail,
    entities,
    sectorOverlays,
  };
}
