// ============================================================================
// FANTASY BIOMES OVERHAUL SYSTEM
// ============================================================================
// Dedicated module for 4 richly interactive fantasy biomes:
// 1. Escher's Impossible Mirror Citadel (`mirror_citadel`)
//    - Live Gravity Axis shifts, Mirror-Double Doppelgänger roaming boss,
//      Two-Way Mirror spying, Mirror Portal sector-warps, Prismatic Sight-Compass,
//      Reflection Decoy death-saves, and Quicksilver mercury basin hazards.
// 2. Starlight Elven & Fae Wood (`elven_forest`)
//    - Seelie & Unseelie Fae Bargains with Geas oaths, Fae Glamour disguises,
//      Fairy-Ring Time Slip teleportation, Cold Iron wards & weapons countering
//      Fae illusions, Elven Waybread, and the nocturnal Unseelie Wild Hunt boss.
// 3. Giant Mycelium & Toadstool Forest (`mushroom_forest`)
//    - Escalating Spore Exposure (0..3) & Cordyceps infection risk, toggleable
//      roaming Cordyceps Spore-Husk boss, Wood-Wide Web Tremor Sense,
//      Puffball Spore-Bombs, and Bioluminescent Glow-Caps.
// 4. Grimm's Fairytale Woods (`grimm_fairytale`)
//    - Storybook Relics (Red Cloak, Glass Slipper, Magic Mirror Shard,
//      Seven-League Boots), Golden Spindle / Poisoned Apple Sleeping Curse,
//      Frog Curse, Breadcrumb Trails, Frog-Prince Pond boons vs Nixies,
//      and roaming Big Bad Wolf, Gingerbread Witch, & Rumpelstiltskin deals.

import {
  ArenaThemeId,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  BossEntitySnapshot,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { getPronouns } from './weaponsAndText';

export type FantasyBiomeKillCallback = (
  victim: TributeState,
  cause: string,
  killerId: string | null,
  logs: LogEntry[]
) => void;

export type FantasyBiomeInjureCallback = (
  target: TributeState,
  woundType: 'burn' | 'laceration' | 'blunt' | 'poison' | 'sprain',
  causedByName: string,
  logs: LogEntry[]
) => void;

export const FANTASY_OVERHAUL_BIOMES: readonly ArenaThemeId[] = [
  'mirror_citadel',
  'elven_forest',
  'mushroom_forest',
  'grimm_fairytale',
] as const;

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCATIONS: LocationId[] = ['forest', 'field', 'lake'];

export function isFantasyOverhaulBiome(id?: ArenaThemeId | null): boolean {
  return Boolean(id && (FANTASY_OVERHAUL_BIOMES as readonly string[]).includes(id));
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function getLiving(state: EngineState): TributeState[] {
  return state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
}

function ensureBs(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId);
  return theme.locationNarrativeLabels?.[loc] ?? theme.locationLabels?.[loc] ?? loc;
}

function hasRealWeapon(t: TributeState): boolean {
  return Boolean(t.weaponId && t.weaponId !== 'fists');
}

function hasColdIron(t: TributeState): boolean {
  return (
    t.weaponId === 'fae_cold_iron_blade' ||
    t.weaponId === 'fae_cold_iron_arrows' ||
    Boolean(t.biomeState?.faeColdIronWard)
  );
}

function hasGrimmSilver(t: TributeState): boolean {
  return (
    t.weaponId === 'grimm_huntsman_axe' ||
    t.weaponId === 'grimm_silver_dagger' ||
    t.weaponId === 'grimm_huntsman_crossbow' ||
    Boolean(t.hasBiomeCraftedItem)
  );
}

export function getGrimmRelicLabel(
  relic?: 'red_cloak' | 'glass_slipper' | 'magic_mirror_shard' | 'seven_league_boots' | null
): string {
  switch (relic) {
    case 'red_cloak':
      return 'Red Riding Hood Cloak';
    case 'glass_slipper':
      return 'Glass Slipper';
    case 'magic_mirror_shard':
      return 'Magic Mirror Shard';
    case 'seven_league_boots':
      return 'Seven-League Boots';
    default:
      return '';
  }
}

function formatGravityLabel(axis?: 'normal' | 'inverted' | 'west' | 'east'): string {
  switch (axis) {
    case 'inverted':
      return 'Inverted (Ceiling Down)';
    case 'west':
      return 'Sideways (West Wall)';
    case 'east':
      return 'Sideways (East Wall)';
    default:
      return 'Normal';
  }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

export function initFantasyBiomesState(
  state: EngineState,
  rng: () => number,
  logs?: LogEntry[],
  makeEntryId?: () => string
): void {
  const biomeId = state.config.arenaThemeId;
  if (!isFantasyOverhaulBiome(biomeId)) return;
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const living = getLiving(state);

  if (biomeId === 'mirror_citadel') {
    sys.mirrorGravityAxis = 'normal';
    sys.gravityDirection = 'Normal';
    sys.mirrorDoubleAlive = true;
    sys.mirrorDoubleHp = 3;
    sys.mirrorDoubleLocation = pick(OUTER_LOCATIONS, rng);
    sys.mirrorDoubleMimicName = living.length > 0 ? pick(living, rng).name : 'Unknown Tribute';
    sys.mirrorDoubleKills = 0;
    sys.mirrorPortalCooldown = 0;
    if (logs && makeEntryId) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `CITADEL BRIEFING — Gravity inside Escher’s Impossible Mirror Citadel shifts between floor, walls, and ceiling. A hostile Mirror-Double wearing ${sys.mirrorDoubleMimicName}’s face stalks the colonnades—craft a Prismatic Sight-Compass to pierce its illusions, scavenge Reflection Decoys, and watch for two-way mirrors and liquid Quicksilver pools.`,
      });
    }
    return;
  }

  if (biomeId === 'elven_forest') {
    sys.faeWildHuntActive = false;
    sys.faeWildHuntLocation = null;
    sys.faeWildHuntHp = 3;
    sys.faeWildHuntKills = 0;
    sys.faeCourtFavor = 'balanced';
    for (const t of living) {
      if (t.int >= 3 && rng() < 0.35) {
        ensureBs(t).faeWaybreadCount = 1;
      }
    }
    if (logs && makeEntryId) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `FAE WOOD BRIEFING — Both Seelie and Unseelie emissaries watch from the starlight boughs. Bargains bring swift magic at the cost of a binding Geas, glowing Fairy Rings bend space and time, Cold Iron shatters Fae Glamours, and the Unseelie Wild Hunt rides once night falls.`,
      });
    }
    return;
  }

  if (biomeId === 'mushroom_forest') {
    const husksOn = state.config.mushroomCordycepsHusksEnabled !== false;
    sys.mushroomHuskAlive = husksOn;
    sys.mushroomHuskLocation = husksOn ? pick(OUTER_LOCATIONS, rng) : null;
    sys.mushroomHuskHp = husksOn ? 3 : 0;
    sys.mushroomHuskCount = husksOn ? 1 : 0;
    sys.mushroomHuskKills = 0;
    sys.mushroomBioluminescence = false;
    for (const t of living) {
      ensureBs(t).mushroomSporeExposure = 0;
    }
    if (logs && makeEntryId) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `MYCELIUM BRIEFING — Hallucinogenic spore clouds build cumulative exposure across the canopy${
          husksOn
            ? ' while shambling Cordyceps Spore-Husks prowl the misty groves'
            : ''
        }. Harvest Puffball Spore-Bombs, attune to the Wood-Wide Web for tremor sense, and carry Bioluminescent Glow-Caps through the neon dark.`,
      });
    }
    return;
  }

  if (biomeId === 'grimm_fairytale') {
    sys.grimmWolfAlive = true;
    sys.grimmWolfHp = 3;
    sys.grimmWolfLocation = 'forest';
    sys.grimmWolfKills = 0;
    sys.grimmWitchAlive = true;
    sys.grimmWitchHp = 3;
    sys.grimmWitchLocation = 'cornucopia';
    sys.grimmWitchKills = 0;
    sys.grimmRumpelLocation = 'field';
    sys.grimmRumpelDeals = 0;
    if (logs && makeEntryId) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `STORYBOOK BRIEFING — Beware the Big Bad Wolf prowling the pines, the Gingerbread Witch guarding her clearing, and Rumpelstiltskin’s golden bargains. Seek Storybook Relics, mark Breadcrumb Trails against the Black Forest fog, and beware poisoned apples and cursed spindles!`,
      });
    }
  }
}

// ============================================================================
// STATUS TAGS & INSPECTOR BADGES
// ============================================================================

export function getFantasyBiomeStatusTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs || !t.alive) return [];
  const tags: string[] = [];

  // Mirror Citadel
  if (bs.mirrorSightCompass) tags.push('Sight-Compass');
  if ((bs.mirrorReflectionDecoys ?? 0) > 0) tags.push(`Decoy x${bs.mirrorReflectionDecoys}`);
  if ((bs.mirrorQuicksilverExposure ?? 0) > 0) tags.push(`Quicksilver ${bs.mirrorQuicksilverExposure}`);
  if (bs.mirrorSpyTargetId) tags.push('Mirror-Spy Intel');

  // Elven & Fae Wood
  if (bs.faeBargainPatron) tags.push(`${bs.faeBargainPatron} Pact`);
  if (bs.faeGeasActive) tags.push('Fae Geas');
  if ((bs.faeGlamourTurns ?? 0) > 0) tags.push(`Glamour (${bs.faeGlamourTurns})`);
  if ((bs.faeWaybreadCount ?? 0) > 0) tags.push(`Waybread x${bs.faeWaybreadCount}`);
  if (bs.faeColdIronWard) tags.push('Cold-Iron Ward');

  // Giant Mycelium Forest
  if (bs.mushroomCordycepsInfected) tags.push('Cordyceps Infected');
  else if ((bs.mushroomSporeExposure ?? 0) > 0) tags.push(`Spore Stage ${bs.mushroomSporeExposure}`);
  if (bs.mushroomTremorSense) tags.push('Tremor Sense');
  if ((bs.mushroomPuffballBombs ?? 0) > 0) tags.push(`Puffball x${bs.mushroomPuffballBombs}`);
  if (bs.mushroomGlowCap) tags.push('Glow-Cap');

  // Grimm's Fairytale Woods
  if (bs.grimmRelic) tags.push(getGrimmRelicLabel(bs.grimmRelic));
  if ((bs.grimmSleepingCurseTurns ?? 0) > 0 || bs.sleepingCurse) tags.push('Sleeping Curse');
  if (bs.frogCurse) tags.push('Frog Curse');
  if (bs.grimmBreadcrumbTrail) tags.push('Breadcrumb Trail');
  if (bs.grimmPondBoonActive) tags.push('Frog-Prince Boon');
  if (bs.grimmRumpelDebt) tags.push('Rumpelstiltskin Debt');

  return tags;
}

export function getFantasyBiomeUniqueItems(
  t: TributeState
): { label: string; detail?: string; tone: 'emerald' | 'sky' | 'rose' | 'purple' | 'amber' | 'slate' }[] {
  const bs = t.biomeState;
  if (!bs) return [];
  const items: { label: string; detail?: string; tone: 'emerald' | 'sky' | 'rose' | 'purple' | 'amber' | 'slate' }[] = [];

  // Mirror Citadel
  if (bs.mirrorSightCompass) {
    items.push({ label: 'Prismatic Sight-Compass', detail: 'Pierces Illusions & Gravity +1.2', tone: 'purple' });
  }
  if ((bs.mirrorReflectionDecoys ?? 0) > 0) {
    items.push({ label: `Reflection Decoy (x${bs.mirrorReflectionDecoys})`, detail: 'Shatters to Evade Death', tone: 'sky' });
  }
  if ((bs.mirrorQuicksilverExposure ?? 0) > 0) {
    items.push({ label: `Quicksilver Toxicity (${bs.mirrorQuicksilverExposure})`, detail: 'Mercury Burn Penalty', tone: 'rose' });
  }
  if (bs.mirrorSpyTargetId) {
    items.push({ label: 'Two-Way Mirror Intel', detail: 'Ambush Edge vs Rival', tone: 'sky' });
  }

  // Elven & Fae Wood
  if (bs.faeBargainPatron) {
    items.push({
      label: `${bs.faeBargainPatron} Bargain`,
      detail: bs.faeBargainPatron === 'Seelie Court' ? 'Starlight Boon +1.2' : 'Shadow Boon +1.6',
      tone: bs.faeBargainPatron === 'Seelie Court' ? 'emerald' : 'purple',
    });
  }
  if (bs.faeGeasActive) {
    items.push({ label: 'Binding Fae Geas', detail: 'Oath Toll Active', tone: 'rose' });
  }
  if ((bs.faeGlamourTurns ?? 0) > 0) {
    items.push({ label: `Fae Glamour (${bs.faeGlamourTurns} ph)`, detail: 'Stealth & Ambush Escape', tone: 'purple' });
  }
  if ((bs.faeWaybreadCount ?? 0) > 0) {
    items.push({ label: `Elven Waybread (x${bs.faeWaybreadCount})`, detail: 'Restores Hunger & Stamina', tone: 'emerald' });
  }
  if (bs.faeColdIronWard) {
    items.push({ label: 'Cold-Iron Ward', detail: 'Counters Glamours & Wild Hunt', tone: 'sky' });
  }

  // Giant Mycelium Forest
  if (bs.mushroomCordycepsInfected) {
    items.push({ label: 'Cordyceps Infection', detail: 'Critical Spore Parasitism', tone: 'rose' });
  } else if ((bs.mushroomSporeExposure ?? 0) > 0) {
    items.push({ label: `Spore Exposure (Stage ${bs.mushroomSporeExposure}/3)`, detail: 'Hallucination Risk', tone: 'amber' });
  }
  if (bs.mushroomTremorSense) {
    items.push({ label: 'Wood-Wide Tremor Sense', detail: 'Senses Ambushes +1.1', tone: 'emerald' });
  }
  if ((bs.mushroomPuffballBombs ?? 0) > 0) {
    items.push({ label: `Puffball Spore-Bomb (x${bs.mushroomPuffballBombs})`, detail: 'Blinds & Escapes Foes', tone: 'purple' });
  }
  if (bs.mushroomGlowCap) {
    items.push({ label: 'Bioluminescent Glow-Cap', detail: 'Night Vision & Calm', tone: 'sky' });
  }

  // Grimm's Fairytale Woods
  if (bs.grimmRelic) {
    const detail =
      bs.grimmRelic === 'red_cloak'
        ? 'Wolf Stealth & Death-Escape'
        : bs.grimmRelic === 'glass_slipper'
        ? 'Sponsor Favor & Grace +1.0'
        : bs.grimmRelic === 'magic_mirror_shard'
        ? 'Rival Sight +1.4'
        : 'Rapid Stride & Dodge +1.2';
    items.push({ label: getGrimmRelicLabel(bs.grimmRelic), detail, tone: 'amber' });
  }
  if ((bs.grimmSleepingCurseTurns ?? 0) > 0 || bs.sleepingCurse) {
    items.push({ label: 'Enchanted Sleeping Curse', detail: 'Drowsy (-2.2 Combat)', tone: 'rose' });
  }
  if (bs.frogCurse) {
    items.push({ label: 'Witch’s Frog Curse', detail: 'Transformed (-2.4 Combat)', tone: 'rose' });
  }
  if (bs.grimmBreadcrumbTrail) {
    items.push({ label: 'Breadcrumb Trail', detail: 'Fog-Proof Navigation', tone: 'amber' });
  }
  if (bs.grimmPondBoonActive) {
    items.push({ label: 'Frog-Prince Blessing', detail: 'Golden Boon +1.1', tone: 'emerald' });
  }
  if (bs.grimmRumpelDebt) {
    items.push({ label: 'Rumpelstiltskin’s Debt', detail: 'Spinning-Gold Toll', tone: 'rose' });
  }

  return items;
}

// ============================================================================
// COMBAT MODIFIER
// ============================================================================

export function getFantasyBiomeCombatBonus(
  t: TributeState,
  state: EngineState | null,
  isNight: boolean,
  opponent?: TributeState | null
): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;

  // 1. Mirror Citadel
  if (bs.mirrorSightCompass) bonus += 1.2;
  if ((bs.mirrorQuicksilverExposure ?? 0) > 0) bonus -= bs.mirrorQuicksilverExposure! * 0.7;
  if (bs.mirrorSpyTargetId && (!opponent || opponent.id === bs.mirrorSpyTargetId)) {
    bonus += opponent ? 1.4 : 0.6;
  }
  if (state?.config.arenaThemeId === 'mirror_citadel') {
    const axis = state.biomeSystemState?.mirrorGravityAxis ?? 'normal';
    if (axis !== 'normal' && !bs.mirrorSightCompass) {
      // High DEX (3..4) thrives in sideways/inverted gravity; low DEX (0..1) struggles
      bonus += t.dex >= 3 ? 0.65 : t.dex <= 1 ? -0.65 : 0;
    }
  }

  // 2. Elven & Fae Wood
  if (bs.faeBargainPatron === 'Seelie Court') bonus += 1.1;
  if (bs.faeBargainPatron === 'Unseelie Court') bonus += isNight ? 1.7 : 1.2;
  if ((bs.faeGlamourTurns ?? 0) > 0) {
    const counteredByIron = opponent ? hasColdIron(opponent) : false;
    if (!counteredByIron) bonus += 0.9;
  }
  if (bs.faeColdIronWard) bonus += 0.7;

  // 3. Giant Mycelium Forest
  if (bs.mushroomTremorSense) bonus += 1.1;
  if (bs.mushroomGlowCap && isNight) bonus += 0.7;
  if (bs.mushroomCordycepsInfected) bonus -= 1.8;
  else if ((bs.mushroomSporeExposure ?? 0) >= 2) bonus -= 0.9;

  // 4. Grimm's Fairytale Woods
  if (bs.grimmRelic === 'glass_slipper') bonus += 1.0;
  if (bs.grimmRelic === 'magic_mirror_shard') bonus += 1.4;
  if (bs.grimmRelic === 'seven_league_boots') bonus += 1.2;
  if (bs.grimmRelic === 'red_cloak') bonus += 0.75;
  if (bs.grimmPondBoonActive) bonus += 1.1;
  if (bs.grimmBreadcrumbTrail) bonus += 0.45;
  if ((bs.grimmSleepingCurseTurns ?? 0) > 0 || bs.sleepingCurse) bonus -= 2.2;
  if (bs.frogCurse) bonus -= 2.4;

  return Number(bonus.toFixed(2));
}

// ============================================================================
// DEATH-SAVE HOOK (Reflection Decoy, Fae Glamour, Puffball Bomb, Red Cloak)
// ============================================================================

export function tryFantasyBiomePreventDeath(
  victim: TributeState,
  cause: string,
  state: EngineState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): boolean {
  const bs = victim.biomeState;
  if (!bs) return false;
  const lowerCause = cause.toLowerCase();
  if (/starv|dehydrat|bleed|bled out|infect|hypotherm|illness|cordyceps|quicksilver/i.test(lowerCause)) {
    return false;
  }

  const tp = getPronouns(victim);

  // 1. Mirror Citadel: Reflection Decoy shatters in the victim's place
  if ((bs.mirrorReflectionDecoys ?? 0) > 0 && rng() < 0.55) {
    bs.mirrorReflectionDecoys = Math.max(0, (bs.mirrorReflectionDecoys ?? 1) - 1);
    const dest = pick(ALL_LOCATIONS.filter((l) => l !== victim.location), rng);
    victim.location = dest;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: dest,
      text: `REFLECTION DECOY SAVES! Just as (${cause}) strikes ${victim.name}, ${tp.poss} double shatters into blinding silver glass — the real ${victim.name} slips through a side archway into ${locLabel(state, dest)}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 2. Elven & Fae Wood: Active Fae Glamour deceives attacker / hazard
  if ((bs.faeGlamourTurns ?? 0) > 0 && !/cold-iron|cold iron/i.test(lowerCause) && rng() < 0.66) {
    bs.faeGlamourTurns = 0;
    const dest = pick(ALL_LOCATIONS.filter((l) => l !== victim.location), rng);
    victim.location = dest;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: dest,
      text: `FAE GLAMOUR SAVES! (${cause}) strikes through a shimmering mirage of falling leaves — ${victim.name} dissolves ${tp.poss} illusion and vanishes into ${locLabel(state, dest)}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 3. Giant Mycelium Forest: Puffball Spore-Bomb blinds attacker for emergency escape
  if ((bs.mushroomPuffballBombs ?? 0) > 0 && rng() < 0.52) {
    bs.mushroomPuffballBombs = Math.max(0, (bs.mushroomPuffballBombs ?? 1) - 1);
    const dest = pick(ALL_LOCATIONS.filter((l) => l !== victim.location), rng);
    victim.location = dest;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: dest,
      text: `PUFFBALL SPORE-BOMB SAVES! ${victim.name} slams a volatile puffball pod against the mossy floor, blinding (${cause}) in a choking neon-violet cloud and escaping to ${locLabel(state, dest)}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 4. Grimm's Fairytale Woods: Red Riding Hood Cloak or Seven-League Boots escape
  if (bs.grimmRelic === 'red_cloak' && rng() < 0.55) {
    const dest = pick(ALL_LOCATIONS.filter((l) => l !== victim.location), rng);
    victim.location = dest;
    bs.grimmRelic = null;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: dest,
      text: `RED RIDING CLOAK SAVES! (${cause}) snags only crimson wool as ${victim.name} slips out of the enchanted cloak and darts into ${locLabel(state, dest)}!`,
      involvedIds: [victim.id],
    });
    return true;
  }
  if (bs.grimmRelic === 'seven_league_boots' && rng() < 0.52) {
    const dest = pick(ALL_LOCATIONS.filter((l) => l !== victim.location), rng);
    victim.location = dest;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: dest,
      text: `SEVEN-LEAGUE BOOTS SAVE! With one thunderous storybook stride, ${victim.name} vaults clean over (${cause}) and lands across the pines in ${locLabel(state, dest)}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  return false;
}

// ============================================================================
// MAIN PHASE TICK DISPATCHER
// ============================================================================

export function processFantasyBiomesPhaseTick(
  state: EngineState,
  isNight: boolean,
  dayNumber: number,
  rng: () => number,
  logs: LogEntry[],
  makeEntryId: () => string,
  killTributeCb: FantasyBiomeKillCallback,
  injureSimpleCb?: FantasyBiomeInjureCallback
): void {
  const biomeId = state.config.arenaThemeId;
  if (!isFantasyOverhaulBiome(biomeId)) return;
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const living = getLiving(state);
  if (living.length === 0) return;

  if (biomeId === 'mirror_citadel') {
    tickMirrorCitadel(state, living, isNight, dayNumber, rng, logs, makeEntryId, killTributeCb, injureSimpleCb);
  } else if (biomeId === 'elven_forest') {
    tickElvenFaeWood(state, living, isNight, dayNumber, rng, logs, makeEntryId, killTributeCb, injureSimpleCb);
  } else if (biomeId === 'mushroom_forest') {
    tickMushroomForest(state, living, isNight, dayNumber, rng, logs, makeEntryId, killTributeCb, injureSimpleCb);
  } else if (biomeId === 'grimm_fairytale') {
    tickGrimmFairytale(state, living, isNight, dayNumber, rng, logs, makeEntryId, killTributeCb, injureSimpleCb);
  }
}

// ============================================================================
// 1. ESCHER'S IMPOSSIBLE MIRROR CITADEL PHASE TICK
// ============================================================================

function tickMirrorCitadel(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  _dayNumber: number,
  rng: () => number,
  logs: LogEntry[],
  makeEntryId: () => string,
  killTributeCb: FantasyBiomeKillCallback,
  injureSimpleCb?: FantasyBiomeInjureCallback
): void {
  const sys = state.biomeSystemState!;
  const axes: ('normal' | 'inverted' | 'west' | 'east')[] = ['normal', 'inverted', 'west', 'east'];

  // 1) Gravity Axis Shift
  if (rng() < 0.62) {
    const nextAxis = pick(axes.filter((a) => a !== (sys.mirrorGravityAxis ?? 'normal')), rng);
    sys.mirrorGravityAxis = nextAxis;
    sys.gravityDirection =
      nextAxis === 'inverted'
        ? 'Inverted'
        : nextAxis === 'east'
        ? 'Sideways (East)'
        : nextAxis === 'west'
        ? 'Zero-G Spiral'
        : 'Normal';
    const shifted = pick(living, rng);
    const dest = pick(ALL_LOCATIONS.filter((l) => l !== shifted.location), rng);
    const tp = getPronouns(shifted);
    if (!shifted.biomeState?.mirrorSightCompass) {
      if (!state.finalEventOccurred) {
        shifted.location = dest;
      }
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: shifted.location,
        text: `GRAVITY AXIS SHIFT (${formatGravityLabel(nextAxis)}): The marble flights rotate without warning — ${shifted.name} slides across a tiled wall and lands in ${locLabel(state, shifted.location)}!`,
        involvedIds: [shifted.id],
      });
      if (rng() < 0.22 && shifted.dex <= 1 && injureSimpleCb) {
        injureSimpleCb(shifted, 'sprain', 'Escher Gravity Shift', logs);
      }
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: shifted.location,
        text: `GRAVITY AXIS SHIFT (${formatGravityLabel(nextAxis)}): The citadel tilts on its hinge, but ${shifted.name} reads ${tp.poss} Prismatic Sight-Compass and anchors cleanly onto a stone arch.`,
        involvedIds: [shifted.id],
      });
    }
  }

  // 2) Prismatic Sight-Compass, Reflection Decoy, Two-Way Mirror Spying & Portal Warps
  const activePool = getLiving(state);
  if (activePool.length > 0) {
    const actor = pick(activePool, rng);
    const bs = ensureBs(actor);
    const tp = getPronouns(actor);
    const roll = rng();

    if (!bs.mirrorSightCompass && (actor.int >= 2 || roll < 0.22) && roll < 0.34) {
      bs.mirrorSightCompass = true;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: actor.location,
        text: `PRISMATIC SIGHT-COMPASS: ${actor.name} aligns three bevelled mirror prisms in ${locLabel(state, actor.location)}, crafting a Sight-Compass that pierces reflections and steadies gravity shifts!`,
        involvedIds: [actor.id],
      });
    } else if ((bs.mirrorReflectionDecoys ?? 0) < 1 && roll < 0.52) {
      bs.mirrorReflectionDecoys = 1;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: actor.location,
        text: `REFLECTION DECOY: ${actor.name} captures a solid silvered after-image inside a pocket mirror — ready to shatter in ${tp.poss} place if ambushed.`,
        involvedIds: [actor.id],
      });
    } else if (activePool.length >= 2 && roll < 0.78) {
      const rivals = activePool.filter((o) => o.id !== actor.id && (!actor.teamId || o.teamId !== actor.teamId));
      if (rivals.length > 0) {
        const target = pick(rivals, rng);
        bs.mirrorSpyTargetId = target.id;
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: actor.location,
          text: `TWO-WAY MIRROR SPYING: Peering behind a dark silvered panel in ${locLabel(state, actor.location)}, ${actor.name} watches ${target.name} patrolling ${locLabel(state, target.location)} and memorizes ${getPronouns(target).poss} blind spots!`,
          involvedIds: [actor.id, target.id],
        });
      }
    } else if ((sys.mirrorPortalCooldown ?? 0) <= 0 && !state.finalEventOccurred) {
      const dest = pick(ALL_LOCATIONS.filter((l) => l !== actor.location), rng);
      actor.location = dest;
      sys.mirrorPortalCooldown = 1;
      logs.push({
        id: makeEntryId(),
        category: 'movement',
        locationId: dest,
        text: `MIRROR PORTAL WARP: ${actor.name} steps straight through a shimmering mercury-rimmed mirror and emerges instantly inside ${locLabel(state, dest)}!`,
        involvedIds: [actor.id],
      });
    }
  }
  if ((sys.mirrorPortalCooldown ?? 0) > 0) {
    sys.mirrorPortalCooldown = Math.max(0, (sys.mirrorPortalCooldown ?? 1) - 1);
  }

  // 3) Quicksilver Mercury Basin Hazard (lake)
  const lakeTributes = getLiving(state).filter((t) => t.location === 'lake');
  if (lakeTributes.length > 0 && rng() < 0.36) {
    const victim = pick(lakeTributes, rng);
    const bs = ensureBs(victim);
    const tp = getPronouns(victim);
    bs.mirrorQuicksilverExposure = Math.min(3, (bs.mirrorQuicksilverExposure ?? 0) + 1);
    if (bs.mirrorQuicksilverExposure >= 3) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: 'lake',
        text: `QUICKSILVER COLLAPSE: Toxic mercury vapors from the Paradox Waterfall Basin overwhelm ${victim.name} — ${tp.subj} collapses shivering on the silver aqueduct stones!`,
        involvedIds: [victim.id],
      });
      killTributeCb(victim, 'acute Quicksilver poisoning in the Paradox Waterfall Basin', null, logs);
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: 'lake',
        text: `QUICKSILVER SPLASH: ${victim.name} is splashed by glowing liquid mercury along the Paradox Waterfall Basin (Exposure ${bs.mirrorQuicksilverExposure}/3), searing ${tp.poss} hands and clouding ${tp.poss} balance.`,
        involvedIds: [victim.id],
      });
      if (injureSimpleCb && rng() < 0.4) {
        injureSimpleCb(victim, 'poison', 'Liquid Quicksilver Pool', logs);
      }
    }
  }
  for (const t of getLiving(state)) {
    if (t.location !== 'lake' && (t.biomeState?.mirrorQuicksilverExposure ?? 0) > 0 && rng() < 0.25) {
      t.biomeState!.mirrorQuicksilverExposure = Math.max(0, t.biomeState!.mirrorQuicksilverExposure! - 1);
    }
  }

  // 4) Roaming Boss: Mirror-Double Doppelgänger (calibrated to 0..4 str/dex scale!)
  // If shattered earlier, a fresh reflection can peel off an intact mirror at night before the finale
  if (sys.mirrorDoubleAlive === false && isNight && !state.finalEventOccurred && rng() < 0.2) {
    const newFace = pick(getLiving(state), rng);
    sys.mirrorDoubleAlive = true;
    sys.mirrorDoubleHp = 3;
    sys.mirrorDoubleLocation = pick(OUTER_LOCATIONS, rng);
    sys.mirrorDoubleMimicName = newFace.name;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: sys.mirrorDoubleLocation,
      text: `NEW REFLECTION EMERGES: A fresh silver-eyed Mirror-Double steps out of a tall archway in ${locLabel(state, sys.mirrorDoubleLocation)} wearing ${newFace.name}’s face!`,
      involvedIds: [newFace.id],
    });
  } else if (sys.mirrorDoubleAlive !== false) {
    const nextLoc = state.finalEventOccurred ? 'cornucopia' : pick(ALL_LOCATIONS, rng);
    sys.mirrorDoubleLocation = nextLoc;
    const targetsHere = getLiving(state).filter((t) => t.location === nextLoc);
    if (targetsHere.length > 0 && rng() < (isNight ? 0.68 : 0.52)) {
      const target = pick(targetsHere, rng);
      const tp = getPronouns(target);
      const hasCompass = Boolean(target.biomeState?.mirrorSightCompass);
      const mimicLabel = sys.mirrorDoubleMimicName
        ? `the Mirror-Double wearing ${sys.mirrorDoubleMimicName}’s face`
        : 'the silver-eyed Mirror-Double';

      const tributePower =
        target.str +
        target.dex +
        (hasCompass ? 3.2 : 0) +
        (hasRealWeapon(target) ? 2.0 : 0) +
        rng() * 4;
      const bossPower = 6.9 + (isNight ? 0.8 : 0) + rng() * 4;

      if (tributePower >= bossPower) {
        sys.mirrorDoubleHp = Math.max(0, (sys.mirrorDoubleHp ?? 3) - (hasCompass ? 2 : 1));
        if (sys.mirrorDoubleHp <= 0) {
          sys.mirrorDoubleAlive = false;
          sys.mirrorDoubleLocation = null;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: nextLoc,
            text: `MIRROR-DOUBLE SHATTERED! ${
              hasCompass ? `Using ${tp.poss} Prismatic Sight-Compass to spot the reversed heartbeat, ` : ''
            }${target.name} drives a decisive blow through ${mimicLabel} in ${locLabel(state, nextLoc)} — exploding the doppelgänger into a million harmless silver shards!`,
            involvedIds: [target.id],
          });
          target.insanityPoints = Math.max(0, target.insanityPoints - 1);
          target.spotlightPopularityBonus += 2;
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: nextLoc,
            text: `MIRROR-DOUBLE CLASH: ${target.name} cracks the silver glass chest of ${mimicLabel} in ${locLabel(state, nextLoc)} (${sys.mirrorDoubleHp} HP left), forcing the phantom to retreat into a hallway mirror!`,
            involvedIds: [target.id],
          });
        }
      } else if (rng() < 0.48) {
        sys.mirrorDoubleKills = (sys.mirrorDoubleKills ?? 0) + 1;
        sys.mirrorDoubleMimicName = target.name;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: nextLoc,
          text: `MIRROR-DOUBLE AMBUSH: Stepping noiselessly out of a wall mirror in ${locLabel(state, nextLoc)}, ${mimicLabel} cuts down ${target.name} with twin prism blades — and smoothly shifts to wear ${target.name}’s face!`,
          involvedIds: [target.id],
        });
        killTributeCb(target, 'the silver-eyed Mirror-Double Doppelgänger', null, logs);
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: nextLoc,
          text: `MIRROR-DOUBLE SLASH: ${mimicLabel} lunges from a mirrored column in ${locLabel(state, nextLoc)}, gashing ${target.name} before ${tp.subj} dives down an inverted stairwell!`,
          involvedIds: [target.id],
        });
        if (injureSimpleCb) {
          injureSimpleCb(target, 'laceration', 'Mirror-Double Doppelgänger', logs);
        }
      }
    }
  }
}

// ============================================================================
// 2. STARLIGHT ELVEN & FAE WOOD PHASE TICK
// ============================================================================

function tickElvenFaeWood(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  _dayNumber: number,
  rng: () => number,
  logs: LogEntry[],
  makeEntryId: () => string,
  killTributeCb: FantasyBiomeKillCallback,
  injureSimpleCb?: FantasyBiomeInjureCallback
): void {
  const sys = state.biomeSystemState!;

  // Decay active Glamours & eat Waybread if hungry/wounded
  for (const t of living) {
    const bs = ensureBs(t);
    if ((bs.faeGlamourTurns ?? 0) > 0) {
      bs.faeGlamourTurns = Math.max(0, bs.faeGlamourTurns! - 1);
    }
    if ((bs.faeWaybreadCount ?? 0) > 0 && (t.hunger >= 2 || t.criticalInjuries.length > 0)) {
      bs.faeWaybreadCount = Math.max(0, bs.faeWaybreadCount! - 1);
      t.hunger = Math.max(0, t.hunger - 2);
      if (t.criticalInjuries.length > 0 && rng() < 0.45) {
        t.criticalInjuries.shift();
      }
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        locationId: t.location,
        text: `ELVEN WAYBREAD: ${t.name} breaks off a golden leaf-wrapped biscuit of Elven Waybread, restoring ${getPronouns(t).poss} strength and easing exhaustion.`,
        involvedIds: [t.id],
      });
    }
  }

  // 1) Seelie / Unseelie Fae Bargains, Glamours, Cold Iron Wards & Waybread
  const actor = pick(living, rng);
  const bs = ensureBs(actor);
  const tp = getPronouns(actor);
  const roll = rng();

  if (!bs.faeBargainPatron && roll < 0.3) {
    const court: 'Seelie Court' | 'Unseelie Court' =
      isNight || actor.morality === 'evil' ? 'Unseelie Court' : 'Seelie Court';
    bs.faeBargainPatron = court;
    bs.faeGeasActive = true;
    sys.faeCourtFavor = court === 'Seelie Court' ? 'seelie' : 'unseelie';
    if (court === 'Seelie Court') {
      actor.criticalInjuries = actor.criticalInjuries.slice(1);
      bs.faeWaybreadCount = (bs.faeWaybreadCount ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: actor.location,
        text: `SEELIE FAE BARGAIN: A lantern-crowned Seelie emissary binds ${actor.name} with a silver Geas in ${locLabel(state, actor.location)} — granting starlight combat grace, soothing wounds, and a pack of Elven Waybread!`,
        involvedIds: [actor.id],
      });
    } else {
      actor.insanityPoints = Math.min(actor.insanityThreshold - 1, actor.insanityPoints + 1);
      bs.faeGlamourTurns = Math.max(bs.faeGlamourTurns ?? 0, 3);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: actor.location,
        text: `UNSEELIE FAE BARGAIN: Shadow-horned fae whisper a ruthless oath to ${actor.name} in ${locLabel(state, actor.location)} — bestowing lethal nocturnal prowess and a 3-phase Fae Glamour at the price of a dark Geas!`,
        involvedIds: [actor.id],
      });
    }
  } else if ((bs.faeGlamourTurns ?? 0) === 0 && roll < 0.54) {
    bs.faeGlamourTurns = 3;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: actor.location,
      text: `FAE GLAMOUR: ${actor.name} steps through shimmering willow pollen in ${locLabel(state, actor.location)}, cloaking ${tp.refl} in an illusory Glamour that confuses rivals (unless countered by Cold Iron).`,
      involvedIds: [actor.id],
    });
  } else if (!bs.faeColdIronWard && roll < 0.74) {
    bs.faeColdIronWard = true;
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      locationId: actor.location,
      text: `COLD-IRON WARD: ${actor.name} salvages a wrought-iron horseshoe charm from a moss-choked shrine — shielding ${tp.obj} from Fae Glamours and wounding the Unseelie Wild Hunt!`,
      involvedIds: [actor.id],
    });
  } else if ((bs.faeWaybreadCount ?? 0) < 2 && roll < 0.9) {
    bs.faeWaybreadCount = (bs.faeWaybreadCount ?? 0) + 1;
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      locationId: actor.location,
      text: `STARLIGHT CACHE: ${actor.name} discovers a silver-leaf packet of Elven Waybread tucked inside a hollow mallorn root in ${locLabel(state, actor.location)}.`,
      involvedIds: [actor.id],
    });
  }

  // 2) Fairy-Ring Time Slip / Teleportation
  const ringCandidates = getLiving(state).filter(
    (t) => !state.finalEventOccurred && (t.location === 'forest' || t.location === 'field')
  );
  if (ringCandidates.length > 0 && rng() < 0.42) {
    const walker = pick(ringCandidates, rng);
    const dest = pick(ALL_LOCATIONS.filter((l) => l !== walker.location), rng);
    const wp = getPronouns(walker);
    walker.location = dest;
    if (rng() < 0.55) {
      walker.hunger = Math.max(0, walker.hunger - 1);
      walker.thirst = Math.max(0, walker.thirst - 1);
      logs.push({
        id: makeEntryId(),
        category: 'movement',
        locationId: dest,
        text: `FAIRY-RING TIME SLIP: ${walker.name} steps inside a glowing ring of silver toadstools and emerges instantaneously in ${locLabel(state, dest)}, feeling oddly rested as hours bend gently around ${wp.obj}!`,
        involvedIds: [walker.id],
      });
    } else {
      walker.hunger = Math.min(walker.hungerThreshold - 1, walker.hunger + 1);
      logs.push({
        id: makeEntryId(),
        category: 'movement',
        locationId: dest,
        text: `FAIRY-RING TIME SLIP: A ring of glowing blossoms snaps shut around ${walker.name}, hurling ${wp.obj} across the woodland into ${locLabel(state, dest)} — a whole day’s hunger gnawing suddenly at ${wp.poss} ribs!`,
        involvedIds: [walker.id],
      });
    }
  }

  // 3) Binding Geas Backlash
  const geasBound = getLiving(state).filter((t) => t.biomeState?.faeGeasActive);
  if (geasBound.length > 0 && rng() < 0.16) {
    const sworn = pick(geasBound, rng);
    sworn.insanityPoints = Math.min(sworn.insanityThreshold - 1, sworn.insanityPoints + 1);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: sworn.location,
      text: `FAE GEAS TOLL: Silver thorns tighten faintly around ${sworn.name}’s wrist as ${sworn.biomeState!.faeBargainPatron} reminds ${getPronouns(sworn).obj} of ${getPronouns(sworn).poss} sworn oath.`,
      involvedIds: [sworn.id],
    });
  }

  // 4) Nocturnal Roaming Boss: The Unseelie Wild Hunt (0..4 stat scale)
  if ((sys.faeWildHuntHp ?? 3) > 0) {
    if (isNight || state.finalEventOccurred) {
      sys.faeWildHuntActive = true;
      const huntLoc = state.finalEventOccurred ? 'cornucopia' : pick(ALL_LOCATIONS, rng);
      sys.faeWildHuntLocation = huntLoc;
      const targetsHere = getLiving(state).filter((t) => t.location === huntLoc);
      if (targetsHere.length > 0 && rng() < 0.65) {
        const target = pick(targetsHere, rng);
        const ironWielder = hasColdIron(target);
        const power =
          target.str +
          target.dex +
          (ironWielder ? 3.8 : 0) +
          (hasRealWeapon(target) ? 1.8 : 0) +
          rng() * 4;
        const huntPower = 6.8 + rng() * 4;

        if (power >= huntPower) {
          sys.faeWildHuntHp = Math.max(0, (sys.faeWildHuntHp ?? 3) - (ironWielder ? 2 : 1));
          if (sys.faeWildHuntHp <= 0) {
            sys.faeWildHuntActive = false;
            sys.faeWildHuntLocation = null;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: huntLoc,
              text: `UNSEELIE WILD HUNT BANISHED! Wielding ${
                ironWielder ? 'searing Cold Iron' : 'desperate woodland fury'
              }, ${target.name} unhorses the horned Hunt Leader in ${locLabel(state, huntLoc)} — scattering the spectral hounds into starlight ash!`,
              involvedIds: [target.id],
            });
            target.insanityPoints = Math.max(0, target.insanityPoints - 1);
            target.spotlightPopularityBonus += 3;
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: huntLoc,
              text: `WILD HUNT REPULSED: ${target.name} drives back the charging hounds of the Unseelie Wild Hunt in ${locLabel(state, huntLoc)} with ${
                ironWielder ? 'blistering Cold Iron' : 'a fierce counter-volley'
              } (${sys.faeWildHuntHp} HP left)!`,
              involvedIds: [target.id],
            });
          }
        } else if (rng() < 0.42) {
          sys.faeWildHuntKills = (sys.faeWildHuntKills ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: huntLoc,
            text: `THE UNSEELIE WILD HUNT CLAIMS PREY! Silver hunting horns echo through ${locLabel(state, huntLoc)} as spectral stags and fae hounds run down ${target.name}!`,
            involvedIds: [target.id],
          });
          killTributeCb(target, 'the Unseelie Wild Hunt', null, logs);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: huntLoc,
            text: `WILD HUNT PURSUIT: Horned riders of the Unseelie Wild Hunt thunder past ${target.name} in ${locLabel(state, huntLoc)}, raking ${getPronouns(target).poss} shoulder with frost-silver spears before ${getPronouns(target).subj} dives beneath the glowing ferns!`,
            involvedIds: [target.id],
          });
          if (injureSimpleCb) {
            injureSimpleCb(target, 'laceration', 'Unseelie Wild Hunt', logs);
          }
        }
      }
    } else {
      sys.faeWildHuntActive = false;
      sys.faeWildHuntLocation = null;
    }
  }
}

// ============================================================================
// 3. GIANT MYCELIUM & TOADSTOOL FOREST PHASE TICK
// ============================================================================

function tickMushroomForest(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  _dayNumber: number,
  rng: () => number,
  logs: LogEntry[],
  makeEntryId: () => string,
  killTributeCb: FantasyBiomeKillCallback,
  injureSimpleCb?: FantasyBiomeInjureCallback
): void {
  const sys = state.biomeSystemState!;
  sys.mushroomBioluminescence = isNight;

  // 1) Spore Exposure Escalation & Glow-Cap / Craftable Antitoxin Cleansing
  // Pick up to 2 tributes per phase in larger pools so spore exposure builds realistically
  const sporeChecks = living.length >= 10 ? 2 : 1;
  const checkedIds = new Set<string>();
  for (let c = 0; c < sporeChecks; c++) {
    const pool = getLiving(state).filter((t) => !checkedIds.has(t.id));
    if (pool.length === 0) break;
    const exposedCandidate = pick(pool, rng);
    checkedIds.add(exposedCandidate.id);
    const bs = ensureBs(exposedCandidate);
    const tp = getPronouns(exposedCandidate);
    const highRiskSector = exposedCandidate.location === 'field' || exposedCandidate.location === 'lake';
    const protectedBySalve = Boolean(
      exposedCandidate.hasBiomeCraftedItem ||
        bs.mushroomGlowCap ||
        exposedCandidate.antibiotics > 0 ||
        exposedCandidate.medicinalHerbs > 0
    );

    if (rng() < (highRiskSector ? 0.62 : 0.4)) {
      if (protectedBySalve && rng() < 0.6) {
        if (bs.mushroomCordycepsInfected && (exposedCandidate.antibiotics > 0 || exposedCandidate.hasBiomeCraftedItem)) {
          if (exposedCandidate.antibiotics > 0) exposedCandidate.antibiotics--;
          bs.mushroomCordycepsInfected = false;
          bs.mushroomSporeExposure = 1;
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: exposedCandidate.location,
            text: `CORDYCEPS PURGED! ${exposedCandidate.name} injects antifungal treatment in ${locLabel(state, exposedCandidate.location)}, halting parasitic Cordyceps growth before assimilation!`,
            involvedIds: [exposedCandidate.id],
          });
        } else if ((bs.mushroomSporeExposure ?? 0) > 0) {
          bs.mushroomSporeExposure = Math.max(0, bs.mushroomSporeExposure! - 1);
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            locationId: exposedCandidate.location,
            text: `SPORE CLEANSE: ${exposedCandidate.name} uses ${
              exposedCandidate.hasBiomeCraftedItem
                ? 'Mycelium Antitoxin Salve'
                : bs.mushroomGlowCap
                ? `${tp.poss} Bioluminescent Glow-Cap`
                : 'crushed forest herbs'
            } to flush toxic fungal spores from ${tp.poss} lungs (Spore Stage ${bs.mushroomSporeExposure}/3).`,
            involvedIds: [exposedCandidate.id],
          });
        }
      } else {
        bs.mushroomSporeExposure = Math.min(3, (bs.mushroomSporeExposure ?? 0) + 1);
        if (bs.mushroomSporeExposure === 1) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: exposedCandidate.location,
            text: `SPORE CLOUD INHALED: ${exposedCandidate.name} breathes in drifting magenta spores across ${locLabel(state, exposedCandidate.location)} (Stage 1/3 — mild neon dizziness).`,
            involvedIds: [exposedCandidate.id],
          });
        } else if (bs.mushroomSporeExposure === 2) {
          exposedCandidate.insanityPoints = Math.min(
            exposedCandidate.insanityThreshold - 1,
            exposedCandidate.insanityPoints + 1
          );
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: exposedCandidate.location,
            text: `PSYCHEDELIC SPORE FEVER: Vivid violet hallucinations warp the toadstool shadows around ${exposedCandidate.name} in ${locLabel(state, exposedCandidate.location)} (Stage 2/3 — combat focus impaired)!`,
            involvedIds: [exposedCandidate.id],
          });
        } else if (bs.mushroomSporeExposure >= 3) {
          if (!bs.mushroomCordycepsInfected) {
            bs.mushroomCordycepsInfected = true;
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: exposedCandidate.location,
              text: `CORDYCEPS PARASITISM! Glowing golden filaments sprout along ${exposedCandidate.name}’s collarbone as Stage-3 spore saturation takes root!`,
              involvedIds: [exposedCandidate.id],
            });
            if (injureSimpleCb) {
              injureSimpleCb(exposedCandidate, 'poison', 'Cordyceps Spore Saturation', logs);
            }
          } else if (rng() < 0.45) {
            const husksOn = state.config.mushroomCordycepsHusksEnabled !== false;
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: exposedCandidate.location,
              text: `CORDYCEPS ASSIMILATION: The parasitic fungus finally claims ${exposedCandidate.name}’s nervous system in ${locLabel(state, exposedCandidate.location)}${
                husksOn ? ' — rising minutes later as another shambling Cordyceps Spore-Husk!' : '!'
              }`,
              involvedIds: [exposedCandidate.id],
            });
            if (husksOn) {
              sys.mushroomHuskAlive = true;
              sys.mushroomHuskHp = Math.min(5, (sys.mushroomHuskHp ?? 0) + 2);
              sys.mushroomHuskCount = (sys.mushroomHuskCount ?? 0) + 1;
              sys.mushroomHuskLocation = exposedCandidate.location;
            }
            killTributeCb(exposedCandidate, 'Cordyceps fungal assimilation', null, logs);
          }
        }
      }
    }
  }

  // 2) Wood-Wide Web Tremor Sense, Puffball Spore-Bombs, & Bioluminescent Glow-Caps
  const activePool = getLiving(state);
  if (activePool.length > 0) {
    const forager = pick(activePool, rng);
    const bs = ensureBs(forager);
    const tp = getPronouns(forager);
    const roll = rng();

    if (!bs.mushroomTremorSense && roll < 0.34) {
      bs.mushroomTremorSense = true;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: forager.location,
        text: `WOOD-WIDE WEB ATTUNEMENT: Resting ${tp.poss} palms on the pulsing white root-threads in ${locLabel(state, forager.location)}, ${forager.name} gains Tremor Sense — feeling every rival footstep vibrating through the turf!`,
        involvedIds: [forager.id],
      });
    } else if ((bs.mushroomPuffballBombs ?? 0) < 1 && roll < 0.6) {
      bs.mushroomPuffballBombs = 1;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: forager.location,
        text: `PUFFBALL HARVEST: ${forager.name} carefully detaches a pressurized Puffball Spore-Bomb in ${locLabel(state, forager.location)} — ready to detonate as a blinding escape cloud.`,
        involvedIds: [forager.id],
      });
    } else if (!bs.mushroomGlowCap && roll < 0.88) {
      bs.mushroomGlowCap = true;
      forager.insanityPoints = Math.max(0, forager.insanityPoints - 1);
      if ((bs.mushroomSporeExposure ?? 0) === 1) bs.mushroomSporeExposure = 0;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: forager.location,
        text: `BIOLUMINESCENT GLOW-CAP: ${forager.name} clips a softly pulsing cerulean Glow-Cap to ${tp.poss} shoulder, illuminating the giant gills and steadying ${tp.poss} nerves.`,
        involvedIds: [forager.id],
      });
    }
  }

  // 3) Toggleable Roaming Boss: Cordyceps Spore-Husk (0..4 stat scale)
  if (state.config.mushroomCordycepsHusksEnabled !== false && sys.mushroomHuskAlive) {
    const nextLoc = state.finalEventOccurred ? 'cornucopia' : pick(ALL_LOCATIONS, rng);
    sys.mushroomHuskLocation = nextLoc;
    const targetsHere = getLiving(state).filter((t) => t.location === nextLoc);
    if (targetsHere.length > 0 && rng() < 0.58) {
      const target = pick(targetsHere, rng);
      const bs = ensureBs(target);
      const hasTremor = Boolean(bs.mushroomTremorSense);
      const power =
        target.str +
        target.dex +
        (hasTremor ? 2.2 : 0) +
        (hasRealWeapon(target) ? 2.0 : 0) +
        rng() * 4;
      const huskPower = 5.8 + Math.min(2, (sys.mushroomHuskCount ?? 1) - 1) + rng() * 4;

      if (power >= huskPower) {
        sys.mushroomHuskHp = Math.max(0, (sys.mushroomHuskHp ?? 3) - 1);
        if (sys.mushroomHuskHp <= 0) {
          sys.mushroomHuskAlive = false;
          sys.mushroomHuskLocation = null;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: nextLoc,
            text: `CORDYCEPS SPORE-HUSK DESTROYED! ${target.name} cleaves the glowing fungal crown off the Cordyceps Spore-Husk in ${locLabel(state, nextLoc)}, collapsing the shambling terror into inert moss!`,
            involvedIds: [target.id],
          });
          target.insanityPoints = Math.max(0, target.insanityPoints - 1);
          target.spotlightPopularityBonus += 2;
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: nextLoc,
            text: `SPORE-HUSK CLASH: ${
              hasTremor ? `Forewarned by ${getPronouns(target).poss} Tremor Sense, ` : ''
            }${target.name} hacks deep into the shambling Cordyceps Spore-Husk in ${locLabel(state, nextLoc)} (${sys.mushroomHuskHp} HP left) before retreating out of its spore wake!`,
            involvedIds: [target.id],
          });
        }
      } else if (rng() < 0.38) {
        sys.mushroomHuskKills = (sys.mushroomHuskKills ?? 0) + 1;
        sys.mushroomHuskCount = (sys.mushroomHuskCount ?? 1) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: nextLoc,
          text: `CORDYCEPS HUSK OVERWHELMS! Emerging silently from the neon mist of ${locLabel(state, nextLoc)}, the Cordyceps Spore-Husk drags down ${target.name} in a suffocating burst of golden spores!`,
          involvedIds: [target.id],
        });
        killTributeCb(target, 'a shambling Cordyceps Spore-Husk', null, logs);
      } else {
        bs.mushroomSporeExposure = Math.min(3, (bs.mushroomSporeExposure ?? 0) + 1);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: nextLoc,
          text: `SPORE-HUSK AMBUSH: A Cordyceps Spore-Husk lunges at ${target.name} in ${locLabel(state, nextLoc)}, dousing ${getPronouns(target).obj} in contagious spores (Stage ${bs.mushroomSporeExposure}/3) before ${getPronouns(target).subj} scrambles up a shelf-fungus ledge!`,
          involvedIds: [target.id],
        });
      }
    }
  }
}

// ============================================================================
// 4. GRIMM'S FAIRYTALE WOODS PHASE TICK
// ============================================================================

function tickGrimmFairytale(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  _dayNumber: number,
  rng: () => number,
  logs: LogEntry[],
  makeEntryId: () => string,
  killTributeCb: FantasyBiomeKillCallback,
  injureSimpleCb?: FantasyBiomeInjureCallback
): void {
  const sys = state.biomeSystemState!;

  // 1) Resolve existing Sleeping Curse & Frog Curse
  for (const t of living) {
    const bs = ensureBs(t);
    if (bs.frogCurse) {
      bs.frogCurse = false;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: t.location,
        text: `CURSE BROKEN: The Gingerbread Witch’s spell finally unravels, transforming ${t.name} from a bewildered green frog back into human form!`,
        involvedIds: [t.id],
      });
    } else if ((bs.grimmSleepingCurseTurns ?? 0) > 0 || bs.sleepingCurse) {
      const rescuer = living.find(
        (o) => o.id !== t.id && (o.loverId === t.id || (t.teamId && o.teamId === t.teamId))
      );
      bs.grimmSleepingCurseTurns = 0;
      bs.sleepingCurse = false;
      logs.push({
        id: makeEntryId(),
        category: rescuer ? 'romance' : 'arena',
        locationId: t.location,
        text: rescuer
          ? `TRUE WAKE-UP: ${rescuer.name} breaks the enchanted Sleeping Curse on ${t.name} with a desperate wake-up embrace in ${locLabel(state, t.location)}!`
          : `AWAKENED: ${t.name} finally jolts awake from the enchanted Sleeping Curse in ${locLabel(state, t.location)}, groggy and lucky no wolf passed by.`,
        involvedIds: rescuer ? [rescuer.id, t.id] : [t.id],
      });
    }
  }

  // 2) Storybook Relics, Breadcrumb Trails, Frog-Prince Pond, & Spindle/Apple Curse
  const actor = pick(living, rng);
  const bs = ensureBs(actor);
  const tp = getPronouns(actor);
  const roll = rng();

  if (!bs.grimmRelic && roll < 0.3) {
    const relics: ('red_cloak' | 'glass_slipper' | 'magic_mirror_shard' | 'seven_league_boots')[] = [
      'red_cloak',
      'glass_slipper',
      'magic_mirror_shard',
      'seven_league_boots',
    ];
    const pickedRelic = pick(relics, rng);
    bs.grimmRelic = pickedRelic;
    if (pickedRelic === 'glass_slipper') {
      actor.spotlightPopularityBonus += 3;
    }
    const relicFlavors: Record<typeof pickedRelic, string> = {
      red_cloak: `draws an enchanted Red Riding Hood Cloak over ${tp.poss} shoulders — shielding ${tp.obj} from wolves and granting a sudden slip-away escape!`,
      glass_slipper: `discovers a glittering Glass Slipper beside a mossy root — dazzling Capitol sponsors and sharpening ${tp.poss} footwork!`,
      magic_mirror_shard: `claims a talking Magic Mirror Shard that whispers every rival’s weakness (+1.4 combat insight)!`,
      seven_league_boots: `laces on a pair of battered Seven-League Boots — letting ${tp.obj} clear whole ravines in a single storybook stride!`,
    };
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      locationId: actor.location,
      text: `STORYBOOK RELIC FOUND! In ${locLabel(state, actor.location)}, ${actor.name} ${relicFlavors[pickedRelic]}`,
      involvedIds: [actor.id],
    });
  } else if (!bs.grimmBreadcrumbTrail && roll < 0.5) {
    bs.grimmBreadcrumbTrail = true;
    logs.push({
      id: makeEntryId(),
      category: 'movement',
      locationId: actor.location,
      text: `BREADCRUMB TRAIL: ${actor.name} marks a clever trail of glowing white pebbles and breadcrumbs through ${locLabel(state, actor.location)}, immune to losing ${tp.poss} way in the Black Forest mist.`,
      involvedIds: [actor.id],
    });
  } else if (roll < 0.66) {
    const curseTarget = pick(living, rng);
    const cbs = ensureBs(curseTarget);
    if (!cbs.sleepingCurse && !cbs.frogCurse) {
      cbs.grimmSleepingCurseTurns = 1;
      cbs.sleepingCurse = true;
      const isSpindle = curseTarget.location === 'field' || rng() < 0.45;
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: curseTarget.location,
        text: isSpindle
          ? `GOLDEN SPINDLE CURSE: ${curseTarget.name} pricks ${getPronouns(curseTarget).poss} finger on a hidden briar-tower spindle in ${locLabel(state, curseTarget.location)} and drops into an enchanted Sleeping Curse!`
          : `POISONED APPLE CURSE: ${curseTarget.name} bites into a glossy crimson apple in ${locLabel(state, curseTarget.location)} and collapses into an enchanted Sleeping Curse!`,
        involvedIds: [curseTarget.id],
      });
    }
  }

  // 2b) Frog-Prince Pond Encounter (dedicated check for anyone at lake!)
  const pondTributes = getLiving(state).filter(
    (t) => t.location === 'lake' && !t.biomeState?.grimmPondBoonActive
  );
  if (pondTributes.length > 0 && rng() < 0.34) {
    const visitor = pick(pondTributes, rng);
    const vbs = ensureBs(visitor);
    const vp = getPronouns(visitor);
    if (rng() < 0.64) {
      vbs.grimmPondBoonActive = true;
      visitor.criticalInjuries = visitor.criticalInjuries.slice(1);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'lake',
        text: `FROG-PRINCE POND BOON: ${visitor.name} retrieves a golden sphere for a crowned frog at Frog-Prince Pond — earning a royal storybook blessing (+1.1 combat & wound relief)!`,
        involvedIds: [visitor.id],
      });
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: 'lake',
        text: `NIXIE AMBUSH: Pale Nixie water-spirits surge out of Frog-Prince Pond and slash ${visitor.name}’s ankle before ${vp.subj} scrambles back onto the willow bank!`,
        involvedIds: [visitor.id],
      });
      if (injureSimpleCb) {
        injureSimpleCb(visitor, 'laceration', 'Frog-Prince Pond Nixies', logs);
      }
    }
  }

  // 3) Roaming Entity: Rumpelstiltskin's Golden Bargains
  const rumpelLoc = state.finalEventOccurred ? 'cornucopia' : pick(ALL_LOCATIONS, rng);
  sys.grimmRumpelLocation = rumpelLoc;
  const rumpelCandidates = getLiving(state).filter(
    (t) => t.location === rumpelLoc && !t.biomeState?.grimmRumpelDebt
  );
  if (rumpelCandidates.length > 0 && rng() < 0.34) {
    const client = pick(rumpelCandidates, rng);
    const cbs = ensureBs(client);
    cbs.grimmRumpelDebt = true;
    sys.grimmRumpelDeals = (sys.grimmRumpelDeals ?? 0) + 1;
    client.criticalInjuries = [];
    if (!client.armorId || client.armorId === 'none') {
      client.armorId = 'grimm_wolfskin_mantle';
    }
    client.insanityPoints = Math.min(client.insanityThreshold - 1, client.insanityPoints + 1);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: rumpelLoc,
      text: `RUMPELSTILTSKIN’S BARGAIN: A cackling imp spinning straw into gold in ${locLabel(state, rumpelLoc)} strikes a dark deal with ${client.name} — instantly mending every wound and bestowing enchanted gear in exchange for a heavy, ominous debt!`,
      involvedIds: [client.id],
    });
  }
  const debtors = getLiving(state).filter((t) => t.biomeState?.grimmRumpelDebt);
  if (debtors.length > 0 && rng() < 0.16) {
    const debtor = pick(debtors, rng);
    debtor.insanityPoints = Math.min(debtor.insanityThreshold - 1, debtor.insanityPoints + 1);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: debtor.location,
      text: `RUMPELSTILTSKIN’S TOLL: Echoing laughter haunts ${debtor.name} through the black pines, demanding payment on the spinning-gold bargain and fraying ${getPronouns(debtor).poss} sanity.`,
      involvedIds: [debtor.id],
    });
  }

  // 4) Roaming Boss: The Big Bad Wolf (0..4 stat scale)
  if (sys.grimmWolfAlive !== false) {
    const wolfLoc = state.finalEventOccurred
      ? 'cornucopia'
      : rng() < 0.5
      ? 'forest'
      : pick(ALL_LOCATIONS, rng);
    sys.grimmWolfLocation = wolfLoc;
    const targetsHere = getLiving(state).filter((t) => t.location === wolfLoc);
    if (targetsHere.length > 0 && rng() < (isNight ? 0.62 : 0.45)) {
      const target = pick(targetsHere, rng);
      const silver = hasGrimmSilver(target);
      const power =
        target.str +
        target.dex +
        (silver ? 3.2 : 0) +
        (hasRealWeapon(target) ? 1.8 : 0) +
        rng() * 4;
      const wolfPower = 6.2 + (isNight ? 0.8 : 0) + rng() * 4;

      if (power >= wolfPower) {
        sys.grimmWolfHp = Math.max(0, (sys.grimmWolfHp ?? 3) - (silver ? 2 : 1));
        if (sys.grimmWolfHp <= 0) {
          sys.grimmWolfAlive = false;
          sys.grimmWolfLocation = null;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: wolfLoc,
            text: `THE BIG BAD WOLF SLAIN! ${
              silver ? 'Flashing huntsman silver, ' : ''
            }${target.name} fells the towering Big Bad Wolf in ${locLabel(state, wolfLoc)} — ending its bloody reign over the Black Forest!`,
            involvedIds: [target.id],
          });
          target.spotlightPopularityBonus += 3;
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: wolfLoc,
            text: `BIG BAD WOLF WOUNDED: ${target.name} drives back the snarling Big Bad Wolf in ${locLabel(state, wolfLoc)} (${sys.grimmWolfHp} HP left), sending the beast limping into the dark oaks!`,
            involvedIds: [target.id],
          });
        }
      } else if (rng() < 0.42) {
        sys.grimmWolfKills = (sys.grimmWolfKills ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: wolfLoc,
          text: `BIG BAD WOLF AMBUSH! Bursting from the fog in ${locLabel(state, wolfLoc)} with jaws wide as a hearth, the Big Bad Wolf devours ${target.name}!`,
          involvedIds: [target.id],
        });
        killTributeCb(target, 'the Big Bad Wolf', null, logs);
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: wolfLoc,
          text: `WOLF MAULING: The Big Bad Wolf pounces on ${target.name} in ${locLabel(state, wolfLoc)}, tearing ${getPronouns(target).poss} arm before ${getPronouns(target).subj} scrambles up a pine trunk!`,
          involvedIds: [target.id],
        });
        if (injureSimpleCb) {
          injureSimpleCb(target, 'laceration', 'The Big Bad Wolf', logs);
        }
      }
    }
  }

  // 5) Roaming Boss: The Gingerbread Witch (0..4 stat scale)
  if (sys.grimmWitchAlive !== false) {
    const witchLoc = state.finalEventOccurred
      ? 'cornucopia'
      : rng() < 0.55
      ? 'cornucopia'
      : pick(ALL_LOCATIONS, rng);
    sys.grimmWitchLocation = witchLoc;
    const targetsHere = getLiving(state).filter((t) => t.location === witchLoc);
    if (targetsHere.length > 0 && rng() < 0.48) {
      const target = pick(targetsHere, rng);
      const tbs = ensureBs(target);
      const power = target.str + target.int + (hasRealWeapon(target) ? 2.0 : 0) + rng() * 4;
      const witchPower = 6.7 + rng() * 4;

      if (power >= witchPower) {
        sys.grimmWitchHp = Math.max(0, (sys.grimmWitchHp ?? 3) - 1);
        if (sys.grimmWitchHp <= 0) {
          sys.grimmWitchAlive = false;
          sys.grimmWitchLocation = null;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: witchLoc,
            text: `GINGERBREAD WITCH VANQUISHED! Outsmarting her hexes in ${locLabel(state, witchLoc)}, ${target.name} shoves the Gingerbread Witch straight into her roaring iron hearth — ending her curses forever!`,
            involvedIds: [target.id],
          });
          target.spotlightPopularityBonus += 3;
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: witchLoc,
            text: `WITCH SKIRMISH: ${target.name} shatters a hex-bottle and wounds the Gingerbread Witch in ${locLabel(state, witchLoc)} (${sys.grimmWitchHp} HP left) before she retreats in green smoke!`,
            involvedIds: [target.id],
          });
        }
      } else if (rng() < 0.34 && !tbs.frogCurse) {
        tbs.frogCurse = true;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: witchLoc,
          text: `WITCH’S FROG HEX! Cackling from the shadows of ${locLabel(state, witchLoc)}, the Gingerbread Witch blasts ${target.name} with emerald smoke — transforming ${getPronouns(target).obj} into a bewildered frog for the next phase!`,
          involvedIds: [target.id],
        });
      } else if (rng() < 0.48) {
        sys.grimmWitchKills = (sys.grimmWitchKills ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: witchLoc,
          text: `HEARTH-FIRE HEX! The Gingerbread Witch traps ${target.name} inside a ring of roaring green cottage fire in ${locLabel(state, witchLoc)}!`,
          involvedIds: [target.id],
        });
        killTributeCb(target, 'the Gingerbread Witch’s hearth-fire hex', null, logs);
      } else if (injureSimpleCb) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: witchLoc,
          text: `CAULDRON SCALD: The Gingerbread Witch hurls boiling hex-sparks at ${target.name} in ${locLabel(state, witchLoc)}, searing ${getPronouns(target).poss} shoulder!`,
          involvedIds: [target.id],
        });
        injureSimpleCb(target, 'burn', 'The Gingerbread Witch', logs);
      }
    }
  }
}

// ============================================================================
// LIVE ARENA MAP OVERLAY & CLICKABLE BOSS CARDS
// ============================================================================

export function buildFantasyBiomeMapOverlay(state: EngineState): BiomeMapOverlayState | undefined {
  const biomeId = state.config.arenaThemeId;
  if (!isFantasyOverhaulBiome(biomeId)) return undefined;
  const sys = state.biomeSystemState ?? {};
  const entities: BiomeMapEntity[] = [];
  const sectors: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  const pushBadge = (
    loc: LocationId,
    label: string,
    tone: 'danger' | 'warn' | 'info' | 'magic'
  ) => {
    if (!sectors[loc]) sectors[loc] = { badges: [] };
    if (!sectors[loc]!.badges.some((b) => b.label === label)) {
      sectors[loc]!.badges.push({ label, tone });
    }
  };

  if (biomeId === 'mirror_citadel') {
    const axisLabel = formatGravityLabel(sys.mirrorGravityAxis);
    pushBadge('lake', 'Quicksilver Pools', 'warn');
    if (sys.mirrorGravityAxis && sys.mirrorGravityAxis !== 'normal') {
      pushBadge('field', `Gravity: ${sys.mirrorGravityAxis.toUpperCase()}`, 'magic');
    }
    if (sys.mirrorDoubleAlive !== false && sys.mirrorDoubleLocation) {
      const mimic = sys.mirrorDoubleMimicName ? `Mimicking ${sys.mirrorDoubleMimicName}` : 'Living Reflection';
      const card: BossEntitySnapshot = {
        id: 'boss_mirror_double',
        name: 'Mirror-Double Doppelgänger',
        title: mimic,
        biomeId: 'mirror_citadel',
        accentHex: '#A855F7',
        iconKind: 'villain',
        status: 'active',
        kills: sys.mirrorDoubleKills ?? 0,
        killedNames: [],
        locationLabel: locLabel(state, sys.mirrorDoubleLocation),
        threatLevel: `HP ${sys.mirrorDoubleHp ?? 3}/3 · REFLECTION ASSASSIN`,
        traits: [
          'Mimics Tribute Faces & Gear',
          'Steps Through Wall Mirrors',
          'Weak to Prismatic Sight-Compass',
        ],
        loreNote: 'A silver-eyed reflection peeled loose from the infinite colonnade, hunting with twin prism blades.',
      };
      entities.push({
        id: 'mirror_double',
        name: 'Mirror-Double',
        location: sys.mirrorDoubleLocation,
        colorHex: '#A855F7',
        icon: 'clone',
        detail: `${mimic} (${sys.mirrorDoubleHp ?? 3} HP)`,
        bossCard: card,
      });
    }
    return {
      bannerTitle: `Gravity Axis: ${axisLabel} · Mirror-Double ${
        sys.mirrorDoubleAlive === false ? 'Shattered' : `(${sys.mirrorDoubleHp ?? 3} HP)`
      }`,
      bannerDetail:
        'Shifting gravity tilts staircases each cycle. Craft Sight-Compasses, use Two-Way Mirrors & Portals, and avoid Quicksilver pools.',
      entities,
      sectorOverlays: sectors,
    };
  }

  if (biomeId === 'elven_forest') {
    pushBadge('forest', 'Fairy Rings', 'magic');
    pushBadge('lake', 'Starlight Mirror Pool', 'info');
    if (sys.faeWildHuntActive && sys.faeWildHuntLocation && (sys.faeWildHuntHp ?? 3) > 0) {
      const card: BossEntitySnapshot = {
        id: 'boss_fae_wild_hunt',
        name: 'The Unseelie Wild Hunt',
        title: 'Nocturnal Fae Cavalry & Hounds',
        biomeId: 'elven_forest',
        accentHex: '#C084FC',
        iconKind: 'mutt',
        status: 'active',
        kills: sys.faeWildHuntKills ?? 0,
        killedNames: [],
        locationLabel: locLabel(state, sys.faeWildHuntLocation),
        threatLevel: `HP ${sys.faeWildHuntHp ?? 3}/3 · NIGHT APEX`,
        traits: [
          'Rides Under Starlight & Night',
          'Ignores Woodland Stealth',
          'Vulnerable to Cold-Iron Blades & Wards',
        ],
        loreNote: 'Horned shadow-court riders and silver-fanged hounds sweeping through the mallorn glades after dusk.',
      };
      entities.push({
        id: 'fae_wild_hunt',
        name: 'Unseelie Wild Hunt',
        location: sys.faeWildHuntLocation,
        colorHex: '#C084FC',
        icon: 'beast',
        detail: `Nocturnal Cavalry (${sys.faeWildHuntHp ?? 3} HP)`,
        bossCard: card,
      });
    }
    const courtLabel =
      sys.faeCourtFavor === 'seelie'
        ? 'Seelie Favor'
        : sys.faeCourtFavor === 'unseelie'
        ? 'Unseelie Ascendant'
        : 'Courts Balanced';
    return {
      bannerTitle: `Fae Courts: ${courtLabel} · Wild Hunt ${
        (sys.faeWildHuntHp ?? 3) <= 0
          ? 'Banished'
          : sys.faeWildHuntActive
          ? 'RIDING'
          : 'Dormant Until Dusk'
      }`,
      bannerDetail:
        'Strike Seelie or Unseelie bargains, weave Glamours, step through Fairy Rings, and wield Cold Iron against the Wild Hunt.',
      entities,
      sectorOverlays: sectors,
    };
  }

  if (biomeId === 'mushroom_forest') {
    pushBadge('field', 'Volatile Puffballs', 'warn');
    if (sys.mushroomBioluminescence) {
      pushBadge('forest', 'Bioluminescent Bloom', 'magic');
    }
    const husksEnabled = state.config.mushroomCordycepsHusksEnabled !== false;
    if (husksEnabled && sys.mushroomHuskAlive && sys.mushroomHuskLocation) {
      const card: BossEntitySnapshot = {
        id: 'boss_cordyceps_husk',
        name: 'Cordyceps Spore-Husk',
        title: `Parasitic Fungal Shambler (${sys.mushroomHuskCount ?? 1} Active)`,
        biomeId: 'mushroom_forest',
        accentHex: '#EC4899',
        iconKind: 'flood',
        status: 'active',
        kills: sys.mushroomHuskKills ?? 0,
        killedNames: [],
        locationLabel: locLabel(state, sys.mushroomHuskLocation),
        threatLevel: `HP ${sys.mushroomHuskHp ?? 3}/3 · SPORE VECTOR`,
        traits: [
          'Spreads Contagious Spore Exposure',
          'Assimilation Spawns New Husks',
          'Detected Early by Tremor Sense',
        ],
        loreNote: 'A glowing, spore-crowned host driven solely by the underground mycelium network.',
      };
      entities.push({
        id: 'cordyceps_husk',
        name: 'Cordyceps Husk',
        location: sys.mushroomHuskLocation,
        colorHex: '#EC4899',
        icon: 'flood',
        detail: `Spore Shambler (${sys.mushroomHuskHp ?? 3} HP)`,
        bossCard: card,
      });
    }
    return {
      bannerTitle: `Mycelium Canopy: ${
        sys.mushroomBioluminescence ? 'Neon Bioluminescence' : 'Dense Spore Drift'
      } · Husks ${
        !husksEnabled
          ? 'Disabled'
          : sys.mushroomHuskAlive
          ? `Active (${sys.mushroomHuskHp ?? 3} HP)`
          : 'Cleared'
      }`,
      bannerDetail:
        'Manage cumulative Spore Exposure (0–3), harvest Puffball Bombs & Glow-Caps, and attune to Wood-Wide Web Tremor Sense.',
      entities,
      sectorOverlays: sectors,
    };
  }

  // grimm_fairytale
  pushBadge('lake', 'Frog-Prince Pond', 'magic');
  if (sys.grimmWolfAlive !== false && sys.grimmWolfLocation) {
    const wolfCard: BossEntitySnapshot = {
      id: 'boss_big_bad_wolf',
      name: 'The Big Bad Wolf',
      title: 'Black-Forest Folklore Apex',
      biomeId: 'grimm_fairytale',
      accentHex: '#DC2626',
      iconKind: 'mutt',
      status: 'active',
      kills: sys.grimmWolfKills ?? 0,
      killedNames: [],
      locationLabel: locLabel(state, sys.grimmWolfLocation),
      threatLevel: `HP ${sys.grimmWolfHp ?? 3}/3 · FOLKLORE PREDATOR`,
      traits: [
        'Stalks Pine Woods & Clearing',
        'Deadlier After Dusk',
        'Vulnerable to Huntsman Silver Weapons',
      ],
      loreNote: 'A towering black-furred wolf straight out of the darkest Grimm folktales.',
    };
    entities.push({
      id: 'grimm_wolf',
      name: 'Big Bad Wolf',
      location: sys.grimmWolfLocation,
      colorHex: '#DC2626',
      icon: 'beast',
      detail: `Apex Stalker (${sys.grimmWolfHp ?? 3} HP)`,
      bossCard: wolfCard,
    });
  }
  if (sys.grimmWitchAlive !== false && sys.grimmWitchLocation) {
    const witchCard: BossEntitySnapshot = {
      id: 'boss_gingerbread_witch',
      name: 'The Gingerbread Witch',
      title: 'Mistress of Hearth & Hex',
      biomeId: 'grimm_fairytale',
      accentHex: '#10B981',
      iconKind: 'villain',
      status: 'active',
      kills: sys.grimmWitchKills ?? 0,
      killedNames: [],
      locationLabel: locLabel(state, sys.grimmWitchLocation),
      threatLevel: `HP ${sys.grimmWitchHp ?? 3}/3 · HEX CASTER`,
      traits: [
        'Casts Frog Curses & Hearth-Fire Hexes',
        'Guards the Gingerbread Clearing',
        'Can Be Outsmarted by High-INT Tributes',
      ],
      loreNote: 'Lures starving travelers to her frosted cottage with sweet aromas and scorching iron ovens.',
    };
    entities.push({
      id: 'grimm_witch',
      name: 'Gingerbread Witch',
      location: sys.grimmWitchLocation,
      colorHex: '#10B981',
      icon: 'ghost',
      detail: `Hex Caster (${sys.grimmWitchHp ?? 3} HP)`,
      bossCard: witchCard,
    });
  }
  if (sys.grimmRumpelLocation) {
    const rumpelCard: BossEntitySnapshot = {
      id: 'boss_rumpelstiltskin',
      name: 'Rumpelstiltskin',
      title: `Golden-Bargain Trickster (${sys.grimmRumpelDeals ?? 0} Deals)`,
      biomeId: 'grimm_fairytale',
      accentHex: '#F59E0B',
      iconKind: 'villain',
      status: 'active',
      kills: 0,
      killedNames: [],
      locationLabel: locLabel(state, sys.grimmRumpelLocation),
      threatLevel: 'DARK DEALMAKER',
      traits: [
        'Offers Instant Healing & Elite Armor',
        'Binds Clients with Sanity-Draining Debt',
        'Roams Seeking Desperate Tributes',
      ],
      loreNote: 'Spins straw into enchanted gold—for a price no sensible traveler ought to sign.',
    };
    entities.push({
      id: 'grimm_rumpel',
      name: 'Rumpelstiltskin',
      location: sys.grimmRumpelLocation,
      colorHex: '#F59E0B',
      icon: 'ring',
      detail: `Golden Deals (${sys.grimmRumpelDeals ?? 0})`,
      bossCard: rumpelCard,
    });
  }

  return {
    bannerTitle: `Grimm’s Woods: Wolf ${
      sys.grimmWolfAlive === false ? 'Slain' : `(${sys.grimmWolfHp ?? 3} HP)`
    } · Witch ${
      sys.grimmWitchAlive === false ? 'Vanquished' : `(${sys.grimmWitchHp ?? 3} HP)`
    } · Rumpelstiltskin Deals: ${sys.grimmRumpelDeals ?? 0}`,
    bannerDetail:
      'Seek Storybook Relics, leave Breadcrumb Trails, brave Frog-Prince Pond, and beware Sleeping Curses & golden bargains.',
    entities,
    sectorOverlays: sectors,
  };
}
