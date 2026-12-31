// ============================================================================
// GIANT INSECT HIVE OVERHAUL SYSTEM
// ============================================================================
// Dedicated module for `giant_insect_hive`:
//  - Colony Alert Meter (0-100%) driven by PvP bloodshed, Royal Jelly raids,
//    Alarm Pheromone sabotage, boss fights, and Swarm Feeding Frenzy nights.
//  - Unified Pheromone Mask (`hivePheromoneTurns` / `pheromoneDisguise`) that
//    genuinely lets tributes slip past Swarm Patrols & ambient hive sweeps,
//    plus Alarm Pheromone Sac sabotage to paint rivals as hive intruders!
//  - Silk-Cocoon Traps & Ally Rescues in Silk-Webbed Mycelium Grove (`forest`):
//    snared tributes can be cut free by allies (bond boost), exploited by
//    rivals, or stalked by Arachne.
//  - Capped 3-Stage Royal Jelly Evolution (Worker -> Soldier -> Royal Guard,
//    max +2.4 combat in Standard mode; optional Uncapped Chaos mode), with the
//    risk that Royal Jelly scent draws Vespa & soldier-ant patrols.
//  - Formic Acid Venting in Amber Nectar & Acid Cistern (`lake`).
//  - 4 Named Clickable Hive Bosses with HP, kills, slayers & Live Map pins:
//      1. Vespa, The Brood-Mother Hornet Queen (6 HP)
//      2. Arachne, The Silk-Weaver Matriarch (4 HP)
//      3. Titanus, Armored Goliath Beetle (5 HP)
//      4. Orchid-Mantis Apex (4 HP)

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

export type HiveKillCallback = (
  victim: TributeState,
  cause: string,
  killerId: string | null,
  logs: LogEntry[]
) => void;

export type HiveInjureCallback = (
  target: TributeState,
  woundType: 'burn' | 'laceration' | 'blunt' | 'poison' | 'sprain',
  causedByName: string,
  logs: LogEntry[]
) => void;

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

export const HIVE_ACID_SUNDER_WEAPONS = new Set([
  'hive_acid_spitter',
  'hive_goliath_maul',
  'hive_queen_stinger',
]);

export const HIVE_ALL_WEAPONS = new Set([
  'hive_chitin_scythe',
  'hive_venom_stinger',
  'hive_acid_spitter',
  'hive_mantis_bow',
  'hive_silk_whip',
  'hive_goliath_maul',
  'hive_fang_daggers',
  'hive_queen_stinger',
  'hive_twin_scythes',
]);

export function isGiantInsectHiveBiome(biomeId: ArenaThemeId | undefined): boolean {
  return biomeId === 'giant_insect_hive';
}

function getLiving(state: EngineState): TributeState[] {
  return Object.values(state.tributes).filter((t) => t.alive);
}

function ensureBs(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId);
  return theme.locationLabels[loc] ?? loc;
}

function hasWeapon(t: TributeState): boolean {
  return Boolean(t.weaponId && t.weaponId !== 'fists');
}

function getIntensityMultiplier(state: EngineState): number {
  const mode = state.config.hiveAlertIntensity ?? 'standard';
  if (mode === 'frenzy') return 1.45;
  if (mode === 'calm') return 0.65;
  return 1.0;
}

function clampAlert(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function isPheromoneMasked(t: TributeState): boolean {
  const bs = t.biomeState;
  if (bs?.hiveQueenCrown) return true;
  if ((bs?.hiveAlarmMarkedTurns ?? 0) > 0) return false;
  return Boolean(
    t.hasBiomeCraftedItem ||
      (bs?.hivePheromoneTurns ?? 0) > 0 ||
      bs?.pheromoneDisguise
  );
}

export function getRoyalJellyStageName(stacks: number, uncapped: boolean): string {
  if (stacks <= 0) return 'None';
  if (stacks === 1) return 'Worker (Stage I)';
  if (stacks === 2) return 'Soldier (Stage II)';
  if (stacks === 3 || !uncapped) return 'Royal Guard (Stage III)';
  return `Apex Brood (Stage ${stacks})`;
}

// ============================================================================
// CLICKABLE BOSS CARD BUILDERS
// ============================================================================

export function buildVespaBossCard(state: EngineState): BossEntitySnapshot {
  const sys = state.biomeSystemState ?? {};
  const alive = sys.hiveVespaAlive !== false;
  const hp = Math.max(0, sys.hiveVespaHp ?? 5);
  const alert = sys.hiveColonyAlert ?? 20;
  const enraged = Boolean(state.isBloodMoon || alert >= 75);
  return {
    id: 'boss_hive_vespa',
    name: 'Vespa, Brood-Mother Hornet Queen',
    title: 'Matriarch of the Royal Brood-Chamber',
    biomeId: 'giant_insect_hive',
    accentHex: '#F59E0B',
    iconKind: 'mutt',
    status: alive ? 'active' : 'defeated',
    hp,
    maxHp: 5,
    kills: sys.hiveVespaKills ?? 0,
    killedNames: [...(sys.hiveVespaKilledNames ?? [])],
    locationLabel: sys.hiveVespaLocation ? locLabel(state, sys.hiveVespaLocation) : 'Royal Brood-Chamber',
    threatLevel: !alive
      ? `SLAIN BY ${sys.hiveVespaSlayerName ?? 'A CHAMPION'}`
      : enraged
        ? `HP ${hp}/5 · ${state.isBloodMoon ? 'SWARM FRENZY' : 'COLONY RAGE'}`
        : `HP ${hp}/5 · ALERT ${alert}%`,
    traits: [
      'Royal Jelly Scent-Lock: Hunts Jelly thieves & Alarm-Marked intruders',
      'Enrages during Swarm Feeding Frenzy & Alert 75%+',
      'Drops Royal Queen Stinger & Queen’s Pheromone Crown',
      ...(sys.hiveVespaSlayerName ? [`Slain by ${sys.hiveVespaSlayerName}`] : []),
    ],
    loreNote:
      'A colossal golden-black hornet sovereign defending the Royal Brood-Chamber. She tracks down Royal Jelly thieves and Alarm-Marked intruders—and surges into a lethal frenzy when Colony Alert climbs past 75% or a Swarm Feeding Frenzy strikes.',
  };
}

export function buildArachneBossCard(state: EngineState): BossEntitySnapshot {
  const sys = state.biomeSystemState ?? {};
  const alive = sys.hiveArachneAlive !== false;
  const hp = Math.max(0, sys.hiveArachneHp ?? 4);
  return {
    id: 'boss_hive_arachne',
    name: 'Arachne, Silk-Weaver Matriarch',
    title: 'Ambush Sovereign of the Webbed Grove',
    biomeId: 'giant_insect_hive',
    accentHex: '#A855F7',
    iconKind: 'mutt',
    status: alive ? 'active' : 'defeated',
    hp,
    maxHp: 4,
    kills: sys.hiveArachneKills ?? 0,
    killedNames: [...(sys.hiveArachneKilledNames ?? [])],
    locationLabel: sys.hiveArachneLocation ? locLabel(state, sys.hiveArachneLocation) : 'Silk-Webbed Mycelium Grove',
    threatLevel: !alive ? `SLAIN BY ${sys.hiveArachneSlayerName ?? 'A CHAMPION'}` : `HP ${hp}/4 · WEB STALKER`,
    traits: [
      'Silk-Cocoon Snare (−1.8 Combat until freed by an ally or strength)',
      'Web Vibration Sense: Immediately hunts silk-cocooned prey',
      'Drops Venom Fang Daggers & Spider-Silk Cloak',
      ...(sys.hiveArachneSlayerName ? [`Slain by ${sys.hiveArachneSlayerName}`] : []),
    ],
    loreNote:
      'A towering orb-weaver haunting the Silk-Webbed Mycelium Grove. She feels vibrations across miles of braided silk, rushing straight to cocooned prey unless allies cut them free in time.',
  };
}

export function buildTitanusBossCard(state: EngineState): BossEntitySnapshot {
  const sys = state.biomeSystemState ?? {};
  const alive = sys.hiveTitanusAlive !== false;
  const hp = Math.max(0, sys.hiveTitanusHp ?? 4);
  return {
    id: 'boss_hive_titanus',
    name: 'Titanus, Armored Goliath Beetle',
    title: 'Living Battering Ram of the Chitin Tunnels',
    biomeId: 'giant_insect_hive',
    accentHex: '#84CC16',
    iconKind: 'ogre',
    status: alive ? 'active' : 'defeated',
    hp,
    maxHp: 4,
    kills: sys.hiveTitanusKills ?? 0,
    killedNames: [...(sys.hiveTitanusKilledNames ?? [])],
    locationLabel: sys.hiveTitanusLocation ? locLabel(state, sys.hiveTitanusLocation) : 'Chitin-Spine Colony Tunnels',
    threatLevel: !alive ? `CRACKED BY ${sys.hiveTitanusSlayerName ?? 'A CHAMPION'}` : `HP ${hp}/4 · ARMORED RAM`,
    traits: [
      'Impenetrable Shell (Weak to Formic Acid & Sunder Mauls)',
      'Tunnel Stampede: Charges straight down narrow chitin corridors',
      'Drops Goliath Horn War-Maul & Goliath Beetle Carapace',
      ...(sys.hiveTitanusSlayerName ? [`Slain by ${sys.hiveTitanusSlayerName}`] : []),
    ],
    loreNote:
      'An iron-plated rhinoceros-goliath beetle patrolling the Chitin-Spine Colony Tunnels. Ordinary blades glance off its shell, but formic acid-spitters and heavy sunder weapons crack its carapace wide open.',
  };
}

export function buildOrchidMantisBossCard(state: EngineState): BossEntitySnapshot {
  const sys = state.biomeSystemState ?? {};
  const alive = sys.hiveMantisAlive !== false;
  const hp = Math.max(0, sys.hiveMantisHp ?? 4);
  return {
    id: 'boss_hive_mantis',
    name: 'Orchid-Mantis Apex',
    title: 'Camouflaged Assassin of the Amber Cistern',
    biomeId: 'giant_insect_hive',
    accentHex: '#EC4899',
    iconKind: 'mutt',
    status: alive ? 'active' : 'defeated',
    hp,
    maxHp: 4,
    kills: sys.hiveMantisKills ?? 0,
    killedNames: [...(sys.hiveMantisKilledNames ?? [])],
    locationLabel: sys.hiveMantisLocation ? locLabel(state, sys.hiveMantisLocation) : 'Amber Nectar & Acid Cistern',
    threatLevel: !alive ? `FELLED BY ${sys.hiveMantisSlayerName ?? 'A CHAMPION'}` : `HP ${hp}/4 · AMBER AMBUSH`,
    traits: [
      'Amber-Petal Camouflage near glowing cistern stalactites',
      'Countered by High-INT Scouts & Pheromone-Masked tributes',
      'Drops lethal Twin Mantis Scythes (T4 Bleed)',
      ...(sys.hiveMantisSlayerName ? [`Slain by ${sys.hiveMantisSlayerName}`] : []),
    ],
    loreNote:
      'A petal-tinted apex mantis motionless amidst glowing amber stalactites near the Acid Cistern. High-INT scouts and Pheromone-Masked tributes can spot its twitching antennae before its twin raptorial scythes strike.',
  };
}

// ============================================================================
// INITIALIZATION
// ============================================================================

export function initGiantInsectHiveState(state: EngineState, _rng: () => number): void {
  if (!isGiantInsectHiveBiome(state.config.arenaThemeId)) return;
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;

  const intensity = state.config.hiveAlertIntensity ?? 'standard';
  sys.hiveColonyAlert = intensity === 'frenzy' ? 40 : intensity === 'calm' ? 10 : 20;
  sys.hiveRoyalJellyStock = 6;
  sys.hiveWebTrapLocations = ['forest'];

  const bossesEnabled = state.config.hiveBossesEnabled !== false;

  sys.hiveVespaAlive = bossesEnabled;
  sys.hiveVespaHp = 5;
  sys.hiveVespaLocation = 'cornucopia';
  sys.hiveVespaKills = 0;
  sys.hiveVespaKilledNames = [];
  sys.hiveVespaSlayerName = undefined;

  sys.hiveArachneAlive = bossesEnabled;
  sys.hiveArachneHp = 4;
  sys.hiveArachneLocation = 'forest';
  sys.hiveArachneKills = 0;
  sys.hiveArachneKilledNames = [];
  sys.hiveArachneSlayerName = undefined;

  sys.hiveTitanusAlive = bossesEnabled;
  sys.hiveTitanusHp = 4;
  sys.hiveTitanusLocation = 'field';
  sys.hiveTitanusKills = 0;
  sys.hiveTitanusKilledNames = [];
  sys.hiveTitanusSlayerName = undefined;

  sys.hiveMantisAlive = bossesEnabled;
  sys.hiveMantisHp = 4;
  sys.hiveMantisLocation = 'lake';
  sys.hiveMantisKills = 0;
  sys.hiveMantisKilledNames = [];
  sys.hiveMantisSlayerName = undefined;
}

// ============================================================================
// COMBAT BONUSES, STATUS TAGS & UNIQUE ITEMS
// ============================================================================

export function getGiantInsectHiveCombatBonus(state: EngineState | null, t: TributeState): number {
  const bs = t.biomeState;
  if (!bs) return 0;

  let bonus = 0;
  const stacks = bs.royalJellyBoost ?? 0;
  if (stacks > 0) {
    const uncapped = state?.config.hiveRoyalJellyMode === 'uncapped';
    const effectiveStacks = uncapped ? stacks : Math.min(3, stacks);
    bonus += effectiveStacks * 0.8;
  }

  if (isPheromoneMasked(t)) {
    bonus += 0.4;
  }
  if ((bs.hiveAlarmMarkedTurns ?? 0) > 0) {
    bonus -= 0.8;
  }
  if ((bs.hiveSilkCocoonedTurns ?? 0) > 0) {
    bonus -= 1.8;
  }
  if ((bs.hiveAcidCorrodedTurns ?? 0) > 0) {
    bonus -= 1.0;
  }
  if (bs.hiveQueenCrown) {
    bonus += 1.2;
  }
  if (bs.hiveSpiderSilkCloak) {
    bonus += 0.9;
  }
  return bonus;
}

export function getGiantInsectHiveStatusTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs) return [];
  const tags: string[] = [];
  const stacks = bs.royalJellyBoost ?? 0;
  if (stacks > 0) {
    tags.push(`🍯 Royal Jelly: ${getRoyalJellyStageName(stacks, stacks > 3)}`);
  }
  if (bs.hiveQueenCrown) {
    tags.push('👑 Queen’s Pheromone Crown');
  } else if ((bs.hivePheromoneTurns ?? 0) > 0) {
    tags.push(`🐝 Pheromone Mask (${bs.hivePheromoneTurns}p)`);
  } else if (bs.pheromoneDisguise) {
    tags.push('🐝 Pheromone Mask');
  }
  if (bs.hiveSpiderSilkCloak) {
    tags.push('🕸️ Spider-Silk Cloak');
  }
  if ((bs.hiveAlarmMarkedTurns ?? 0) > 0) {
    tags.push(`🚨 Alarm-Marked (${bs.hiveAlarmMarkedTurns}p)`);
  }
  if ((bs.hiveSilkCocoonedTurns ?? 0) > 0) {
    tags.push(`🕸️ Silk-Cocooned (${bs.hiveSilkCocoonedTurns}p)`);
  }
  if ((bs.hiveAcidCorrodedTurns ?? 0) > 0) {
    tags.push(`🧪 Acid-Corroded (${bs.hiveAcidCorrodedTurns}p)`);
  }
  return tags;
}

export function getGiantInsectHiveUniqueItems(
  state: EngineState,
  t: TributeState
): Array<{ label: string; detail?: string; tone?: 'amber' | 'emerald' | 'sky' | 'purple' | 'rose' | 'slate' }> {
  const bs = t.biomeState;
  if (!bs) return [];
  const items: Array<{
    label: string;
    detail?: string;
    tone?: 'amber' | 'emerald' | 'sky' | 'purple' | 'rose' | 'slate';
  }> = [];

  const stacks = bs.royalJellyBoost ?? 0;
  if (stacks > 0) {
    const uncapped = state.config.hiveRoyalJellyMode === 'uncapped';
    const eff = uncapped ? stacks : Math.min(3, stacks);
    items.push({
      label: `Royal Jelly: ${getRoyalJellyStageName(stacks, uncapped)}`,
      detail: `+${(eff * 0.8).toFixed(1)} Combat${stacks >= 2 ? ' · Attracts Vespa' : ''}`,
      tone: 'amber',
    });
  }
  if (bs.hiveQueenCrown) {
    items.push({
      label: "Queen's Pheromone Crown",
      detail: '+1.2 Combat · Permanent Swarm Immunity',
      tone: 'amber',
    });
  } else if ((bs.hivePheromoneTurns ?? 0) > 0 || bs.pheromoneDisguise) {
    items.push({
      label: 'Hive Pheromone Mask',
      detail: `${bs.hivePheromoneTurns ?? 1}p left · Evades Swarm Patrols`,
      tone: 'emerald',
    });
  }
  if (bs.hiveSpiderSilkCloak) {
    items.push({
      label: 'Spider-Silk Cloak',
      detail: '+0.9 Combat · Web Immunity & Escape',
      tone: 'purple',
    });
  }
  if ((bs.hiveAlarmMarkedTurns ?? 0) > 0) {
    items.push({
      label: 'Alarm Pheromone Marked',
      detail: `${bs.hiveAlarmMarkedTurns}p · -0.8 Combat · Hunted by Swarm`,
      tone: 'rose',
    });
  }
  if ((bs.hiveSilkCocoonedTurns ?? 0) > 0) {
    items.push({
      label: 'Silk-Cocooned',
      detail: `${bs.hiveSilkCocoonedTurns}p · -1.8 Combat · Needs Rescue`,
      tone: 'rose',
    });
  }
  if ((bs.hiveAcidCorrodedTurns ?? 0) > 0) {
    items.push({
      label: 'Formic Acid Corroded',
      detail: `${bs.hiveAcidCorrodedTurns}p · -1.0 Combat`,
      tone: 'rose',
    });
  }
  return items;
}

// ============================================================================
// DEATH PREVENTION & KILL HOOKS
// ============================================================================

export function tryGiantInsectHivePreventDeath(
  state: EngineState,
  victim: TributeState,
  cause: string,
  logs: LogEntry[],
  makeEntryId: () => string
): boolean {
  const bs = victim.biomeState;
  if (!bs) return false;
  const p = getPronouns(victim);
  const lowerCause = cause.toLowerCase();

  // 1. Queen's Pheromone Crown can once deflect a lethal hive/insect/swarm attack
  const isInsectCause =
    lowerCause.includes('swarm') ||
    lowerCause.includes('hornet') ||
    lowerCause.includes('vespa') ||
    lowerCause.includes('arachne') ||
    lowerCause.includes('mantis') ||
    lowerCause.includes('titanus') ||
    lowerCause.includes('ant') ||
    lowerCause.includes('wasp') ||
    lowerCause.includes('acid') ||
    lowerCause.includes('hive');

  if (bs.hiveQueenCrown && !bs.hiveQueenCrownSaveUsed && isInsectCause) {
    bs.hiveQueenCrownSaveUsed = true;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      text: `👑 ROYAL GUARD INTERVENTION! The Queen’s Pheromone Crown pulses on ${victim.name}’s brow—summoning a wall of iridescent soldier hornets that intercepts the fatal strike (${cause}) and carries ${p.obj} to safety!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 2. Spider-Silk Cloak emergency grapple escape (once per game, non-final-battle)
  if (bs.hiveSpiderSilkCloak && !bs.hiveSilkCloakSaveUsed && !state.finalEventOccurred) {
    bs.hiveSilkCloakSaveUsed = true;
    bs.hiveSilkCocoonedTurns = 0;
    logs.push({
      id: makeEntryId(),
      category: 'character',
      locationId: victim.location,
      text: `🕸️ SILK-CLOAK ESCAPE! As doom closes in (${cause}), ${victim.name} whips a strand from ${p.poss} Spider-Silk Cloak onto an overhead stalactite, vaulting clean out of lethal range!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  return false;
}

export function handleGiantInsectHiveKillHook(
  state: EngineState,
  killer: TributeState,
  victim: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string
): void {
  const isNative = isGiantInsectHiveBiome(state.config.arenaThemeId);
  const hasCrossEnv = Boolean(state.config.crossBiomeEnvRules?.includes('hive_swarm_patrols'));
  if (!isNative && !hasCrossEnv) return;

  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;

  // Bloodshed inside the colony spikes Colony Alert (scaled so Calm stays moderate)
  if (isNative) {
    const mode = state.config.hiveAlertIntensity ?? 'standard';
    const spike = mode === 'frenzy' ? 11 : mode === 'calm' ? 4 : 7;
    sys.hiveColonyAlert = clampAlert((sys.hiveColonyAlert ?? 20) + spike);
  }

  // Loot transfer of mythic Hive boss relics on PvP kill
  const vbs = victim.biomeState;
  if (vbs) {
    const kbs = ensureBs(killer);
    if (vbs.hiveQueenCrown && !kbs.hiveQueenCrown) {
      vbs.hiveQueenCrown = false;
      kbs.hiveQueenCrown = true;
      kbs.hiveQueenCrownSaveUsed = false;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: killer.location,
        text: `👑 ${killer.name} claims the Queen’s Pheromone Crown from fallen ${victim.name}—gaining permanent command over colony swarm scent!`,
        involvedIds: [killer.id, victim.id],
      });
    }
    if (vbs.hiveSpiderSilkCloak && !kbs.hiveSpiderSilkCloak) {
      vbs.hiveSpiderSilkCloak = false;
      kbs.hiveSpiderSilkCloak = true;
      kbs.hiveSilkCloakSaveUsed = false;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: killer.location,
        text: `🕸️ ${killer.name} strips the shimmering Spider-Silk Cloak from fallen ${victim.name}, gaining web immunity and stealth!`,
        involvedIds: [killer.id, victim.id],
      });
    }
  }
}

// ============================================================================
// MAIN PHASE TICK (CALLED EACH DAY & NIGHT)
// ============================================================================

export function processGiantInsectHivePhaseTick(
  state: EngineState,
  isNight: boolean,
  rng: () => number,
  logs: LogEntry[],
  makeEntryId: () => string,
  killTribute: HiveKillCallback,
  injureTribute: HiveInjureCallback
): void {
  if (!isGiantInsectHiveBiome(state.config.arenaThemeId)) return;
  if (!state.biomeSystemState) initGiantInsectHiveState(state, rng);
  const sys = state.biomeSystemState!;
  const intensityMult = getIntensityMultiplier(state);
  const intensityMode = state.config.hiveAlertIntensity ?? 'standard';
  const cocoonsEnabled = state.config.hiveSilkCocoonTrapsEnabled !== false;
  const bossesEnabled = state.config.hiveBossesEnabled !== false;
  const uncappedJelly = state.config.hiveRoyalJellyMode === 'uncapped';

  const living = getLiving(state);
  if (living.length === 0) return;

  // --------------------------------------------------------------------------
  // 1. TICK TIMERS & COLONY ALERT DRIFT / SWARM FEEDING FRENZY SPIKE
  // --------------------------------------------------------------------------
  for (const t of living) {
    const bs = t.biomeState;
    if (!bs) continue;
    if ((bs.hivePheromoneTurns ?? 0) > 0) {
      bs.hivePheromoneTurns = Math.max(0, (bs.hivePheromoneTurns ?? 0) - 1);
      if (bs.hivePheromoneTurns === 0) {
        bs.pheromoneDisguise = false;
      }
    }
    if ((bs.hiveAlarmMarkedTurns ?? 0) > 0) {
      bs.hiveAlarmMarkedTurns = Math.max(0, (bs.hiveAlarmMarkedTurns ?? 0) - 1);
      if (bs.hiveAlarmMarkedTurns === 0) bs.hiveAlarmMarkedBy = undefined;
    }
    if ((bs.hiveAcidCorrodedTurns ?? 0) > 0) {
      bs.hiveAcidCorrodedTurns = Math.max(0, (bs.hiveAcidCorrodedTurns ?? 0) - 1);
    }
  }

  // Natural alert drift (or Swarm Feeding Frenzy spike on Blood Moon nights!)
  if (state.isBloodMoon && isNight) {
    sys.hiveColonyAlert = clampAlert((sys.hiveColonyAlert ?? 20) + 25);
  } else {
    const decay = intensityMode === 'frenzy' ? -2 : intensityMode === 'calm' ? -9 : -5;
    const baseline = intensityMode === 'frenzy' ? 38 : intensityMode === 'calm' ? 10 : 18;
    const curAlert = sys.hiveColonyAlert ?? baseline;
    sys.hiveColonyAlert = clampAlert(curAlert > baseline ? Math.max(baseline, curAlert + decay) : curAlert + 2);
  }

  // Clear cocoons once the Final Event converges everyone into the Brood-Chamber
  if (state.finalEventOccurred) {
    for (const t of living) {
      if (t.biomeState?.hiveSilkCocoonedTurns) t.biomeState.hiveSilkCocoonedTurns = 0;
    }
  }

  // --------------------------------------------------------------------------
  // 2. RESOLVE EXISTING SILK-COCOONS (ALLY RESCUE / RIVAL EXPLOIT / STRUGGLE)
  // --------------------------------------------------------------------------
  if (cocoonsEnabled) {
    const cocooned = living.filter((t) => t.alive && (t.biomeState?.hiveSilkCocoonedTurns ?? 0) > 0);
    for (const victim of cocooned) {
      const bs = ensureBs(victim);
      const p = getPronouns(victim);
      // Check for an ally in the same location who isn't cocooned
      const sameLocOthers = living.filter(
        (o) =>
          o.alive &&
          o.id !== victim.id &&
          o.location === victim.location &&
          (o.biomeState?.hiveSilkCocoonedTurns ?? 0) === 0
      );
      const allyRescuer = sameLocOthers.find(
        (o) =>
          (victim.teamId && o.teamId === victim.teamId) ||
          o.loverIds.includes(victim.id) ||
          (o.goodDeedsToward[victim.id] ?? 0) >= 1
      );
      if (allyRescuer) {
        bs.hiveSilkCocoonedTurns = 0;
        victim.goodDeedsToward[allyRescuer.id] = (victim.goodDeedsToward[allyRescuer.id] ?? 0) + 1;
        allyRescuer.goodDeedsToward[victim.id] = (allyRescuer.goodDeedsToward[victim.id] ?? 0) + 1;
        allyRescuer.permanentGoodDeedsToward[victim.id] =
          (allyRescuer.permanentGoodDeedsToward[victim.id] ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: victim.location,
          text: `🕸️ SILK-COCOON RESCUE! ${allyRescuer.name} slices through steel-thick spider silk in ${locLabel(state, victim.location)} to cut ${victim.name} free before Arachne arrives—deepening their bond!`,
          involvedIds: [allyRescuer.id, victim.id],
        });
        continue;
      }

      // Check for an enemy/opportunist in the same location
      const rival = sameLocOthers.find(
        (o) => !victim.teamId || o.teamId !== victim.teamId
      );
      if (rival && rng() < 0.72) {
        const rp = getPronouns(rival);
        if ((bs.hivePheromoneTurns ?? 0) > 0) {
          bs.hivePheromoneTurns = 0;
          bs.pheromoneDisguise = false;
          const rbs = ensureBs(rival);
          rbs.hivePheromoneTurns = Math.max(rbs.hivePheromoneTurns ?? 0, 3);
          rbs.pheromoneDisguise = true;
          logs.push({
            id: makeEntryId(),
            category: 'character',
            locationId: victim.location,
            text: `🕷️ COLD BETRAYAL! ${rival.name} stumbles upon cocooned ${victim.name} in ${locLabel(state, victim.location)}, strips ${p.poss} Hive Pheromone Gland for ${rp.refl}, and leaves ${p.obj} hanging as bait for Arachne!`,
            involvedIds: [rival.id, victim.id],
          });
        } else {
          bs.hiveAlarmMarkedTurns = Math.max(bs.hiveAlarmMarkedTurns ?? 0, 2);
          logs.push({
            id: makeEntryId(),
            category: 'character',
            locationId: victim.location,
            text: `🕷️ ${rival.name} spots ${victim.name} tangled in spider silk in ${locLabel(state, victim.location)} and deliberately kicks a buzzing brood-pod beside ${p.obj}—leaving ${victim.name} Alarm-Marked and trapped!`,
            involvedIds: [rival.id, victim.id],
          });
        }
        continue;
      }

      // Self-escape struggle roll
      if (victim.str + victim.dex * 0.6 + (hasWeapon(victim) ? 1.5 : 0) + rng() * 4 >= 7.8) {
        bs.hiveSilkCocoonedTurns = 0;
        logs.push({
          id: makeEntryId(),
          category: 'character',
          locationId: victim.location,
          text: `🕸️ ${victim.name} saws through the adhesive spider-silk cocoon in ${locLabel(state, victim.location)} and drops free, shaken but mobile!`,
          involvedIds: [victim.id],
        });
      } else {
        bs.hiveSilkCocoonedTurns = Math.max(0, (bs.hiveSilkCocoonedTurns ?? 1) - 1);
      }
    }

    // New silk-cocoon snag in Silk-Webbed Mycelium Grove (`forest`)
    const forestUncloaked = living.filter(
      (t) =>
        t.alive &&
        t.location === 'forest' &&
        !t.biomeState?.hiveSpiderSilkCloak &&
        (t.biomeState?.hiveSilkCocoonedTurns ?? 0) === 0
    );
    if (forestUncloaked.length > 0 && rng() < (isNight ? 0.36 : 0.24)) {
      const snared = forestUncloaked[Math.floor(rng() * forestUncloaked.length)];
      const p = getPronouns(snared);
      if (snared.dex + snared.int * 0.5 + rng() * 4 < 6.4) {
        const bs = ensureBs(snared);
        bs.hiveSilkCocoonedTurns = 2;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: 'forest',
          text: `🕸️ SILK-COCOON TRAP! ${snared.name} trips a glistening canopy snare in ${locLabel(state, 'forest')}—wrapping ${p.obj} tight in sticky silk (-1.8 combat until freed by an ally or strength)!`,
          involvedIds: [snared.id],
        });
      }
    }
  }

  // --------------------------------------------------------------------------
  // 3. PHEROMONE MASK HARVESTING & ALARM PHEROMONE SABOTAGE
  // --------------------------------------------------------------------------
  const unmasked = living.filter(
    (t) =>
      t.alive &&
      !t.biomeState?.hiveQueenCrown &&
      (t.biomeState?.hivePheromoneTurns ?? 0) === 0 &&
      (t.biomeState?.hiveSilkCocoonedTurns ?? 0) === 0
  );
  if (unmasked.length > 0 && rng() < 0.42) {
    // Prefer higher-INT scouts slightly
    const sorted = [...unmasked].sort((a, b) => b.int - a.int + (rng() - 0.5) * 3);
    const harv = sorted[0];
    const bs = ensureBs(harv);
    const p = getPronouns(harv);
    bs.hivePheromoneTurns = 3;
    bs.pheromoneDisguise = true;
    bs.hiveAlarmMarkedTurns = 0; // Masks away alarm scent!
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      locationId: harv.location,
      text: `🐝 PHEROMONE MASK! ${harv.name} harvests a ruptured worker-ant pheromone gland in ${locLabel(state, harv.location)} and coats ${p.poss} gear—masking ${p.poss} scent from Hive Patrols for 3 phases!`,
      involvedIds: [harv.id],
    });
  }

  // Alarm Pheromone Sac Sabotage (clever or ruthless tribute marks a rival in same sector)
  const saboteurs = living.filter(
    (t) =>
      t.alive &&
      (t.int >= 3 || t.morality === 'evil') &&
      (t.biomeState?.hiveSilkCocoonedTurns ?? 0) === 0
  );
  if (saboteurs.length > 0 && rng() < 0.30) {
    const sab = saboteurs[Math.floor(rng() * saboteurs.length)];
    const targets = living.filter(
      (o) =>
        o.alive &&
        o.id !== sab.id &&
        o.location === sab.location &&
        (!sab.teamId || o.teamId !== sab.teamId) &&
        !o.biomeState?.hiveQueenCrown &&
        (o.biomeState?.hiveAlarmMarkedTurns ?? 0) === 0
    );
    if (targets.length > 0) {
      const victim = targets[Math.floor(rng() * targets.length)];
      const vbs = ensureBs(victim);
      vbs.hiveAlarmMarkedTurns = 2;
      vbs.hiveAlarmMarkedBy = sab.name;
      vbs.hivePheromoneTurns = 0;
      vbs.pheromoneDisguise = false;
      sys.hiveColonyAlert = clampAlert((sys.hiveColonyAlert ?? 20) + Math.round(10 * intensityMult));
      const vp = getPronouns(victim);
      logs.push({
        id: makeEntryId(),
        category: 'character',
        locationId: sab.location,
        text: `🚨 ALARM PHEROMONE SABOTAGE! ${sab.name} hurls a volatile Alarm Pheromone Sac across ${victim.name} in ${locLabel(state, sab.location)}—stripping ${vp.poss} disguise, spiking Colony Alert to ${sys.hiveColonyAlert}%, and painting ${vp.obj} as a prime hive intruder!`,
        involvedIds: [sab.id, victim.id],
      });
    }
  }

  // --------------------------------------------------------------------------
  // 4. ROYAL JELLY BROOD-CELL RAIDS (CAPPED 3-STAGE OR UNCAPPED CHAOS)
  // --------------------------------------------------------------------------
  const jellyRaiders = living.filter((t) => {
    if (!t.alive || (t.biomeState?.hiveSilkCocoonedTurns ?? 0) > 0) return false;
    const stacks = t.biomeState?.royalJellyBoost ?? 0;
    if (!uncappedJelly && stacks >= 3 && t.criticalInjuries.length === 0) return false;
    return t.location === 'cornucopia' || rng() < 0.25;
  });

  if (jellyRaiders.length > 0 && rng() < (uncappedJelly ? 0.56 : 0.45)) {
    // Craving bias: tributes who already tasted Royal Jelly are 2.2x likelier to seek further stages
    const weightedPool: TributeState[] = [];
    for (const c of jellyRaiders) {
      weightedPool.push(c);
      if ((c.biomeState?.royalJellyBoost ?? 0) > 0) {
        weightedPool.push(c);
        if (uncappedJelly) weightedPool.push(c);
      }
    }
    const raider = weightedPool[Math.floor(rng() * weightedPool.length)];
    const bs = ensureBs(raider);
    const p = getPronouns(raider);
    const prevStacks = bs.royalJellyBoost ?? 0;
    const healedInjury = raider.criticalInjuries.length > 0;
    if (healedInjury) {
      raider.criticalInjuries.shift();
    }
    raider.hunger = 0;
    raider.thirst = 0;

    let stageMsg = '';
    if (uncappedJelly || prevStacks < 3) {
      bs.royalJellyBoost = prevStacks + 1;
      const stageName = getRoyalJellyStageName(bs.royalJellyBoost, uncappedJelly);
      const eff = uncappedJelly ? bs.royalJellyBoost : Math.min(3, bs.royalJellyBoost);
      stageMsg = `mutating into ${stageName} (+${(eff * 0.8).toFixed(1)} combat)`;
    } else {
      stageMsg = `sustaining peak Royal Guard vitality`;
    }

    const jellyAlertGain = intensityMode === 'frenzy' ? 14 : intensityMode === 'calm' ? 6 : 10;
    sys.hiveColonyAlert = clampAlert((sys.hiveColonyAlert ?? 20) + jellyAlertGain);
    const scentNote =
      (bs.royalJellyBoost ?? 0) >= 2 && !isPheromoneMasked(raider)
        ? '—the sweet golden scent immediately alerts Vespa and soldier patrols!'
        : `—Colony Alert climbs to ${sys.hiveColonyAlert}%!`;

    logs.push({
      id: makeEntryId(),
      category: healedInjury ? 'medical' : 'supply',
      locationId: raider.location,
      text: `🍯 ROYAL JELLY RAID! ${raider.name} cracks open a sealed golden brood-cell in ${locLabel(state, raider.location)}, ${healedInjury ? `knitting ${p.poss} critical wound and ` : ''}${stageMsg}${scentNote}`,
      involvedIds: [raider.id],
    });
  }

  // --------------------------------------------------------------------------
  // 5. FORMIC ACID VENTING (AMBER NECTAR & ACID CISTERN `lake`)
  // --------------------------------------------------------------------------
  const lakeTributes = living.filter((t) => t.alive && t.location === 'lake');
  if (lakeTributes.length > 0 && rng() < 0.28) {
    const target = lakeTributes[Math.floor(rng() * lakeTributes.length)];
    const p = getPronouns(target);
    if (target.armorId === 'hive_chitin_plate' || target.dex >= 4) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: 'lake',
        text: `🧪 A pressurized geyser of boiling formic acid hisses from ${locLabel(state, 'lake')}, but ${target.name} ${target.armorId === 'hive_chitin_plate' ? 'deflects the caustic spray off heavy Goliath Beetle Carapace' : `vaults agilely clear of the burning mist`}!`,
        involvedIds: [target.id],
      });
    } else {
      const bs = ensureBs(target);
      bs.hiveAcidCorrodedTurns = 2;
      injureTribute(target, 'burn', 'Formic Acid Cistern Vent', logs);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: 'lake',
        text: `🧪 FORMIC ACID VENTING! Pressurized digestive acid erupts across ${locLabel(state, 'lake')}, searing ${target.name} and corroding ${p.poss} gear (-1.0 combat for 2 phases)!`,
        involvedIds: [target.id],
      });
    }
  }

  // --------------------------------------------------------------------------
  // 6. COLONY ALERT SWARM PATROL SWEEPS
  // --------------------------------------------------------------------------
  const alert = sys.hiveColonyAlert ?? 20;
  const patrolChance = state.isBloodMoon
    ? 0.88
    : alert >= 75
      ? 0.72
      : alert >= 50
        ? 0.48
        : alert >= 30
          ? 0.22
          : 0.08;

  const aliveNow = getLiving(state);
  if (aliveNow.length > 1 && rng() < patrolChance) {
    // Prioritize Alarm-Marked or high-Royal-Jelly unmasked tributes!
    const alarmMarked = aliveNow.filter((t) => (t.biomeState?.hiveAlarmMarkedTurns ?? 0) > 0);
    const jellyThieves = aliveNow.filter(
      (t) => (t.biomeState?.royalJellyBoost ?? 0) >= 2 && !isPheromoneMasked(t)
    );
    const target =
      alarmMarked.length > 0
        ? alarmMarked[Math.floor(rng() * alarmMarked.length)]
        : jellyThieves.length > 0 && rng() < 0.65
          ? jellyThieves[Math.floor(rng() * jellyThieves.length)]
          : aliveNow[Math.floor(rng() * aliveNow.length)];

    const p = getPronouns(target);

    if (isPheromoneMasked(target)) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: target.location,
        text: `🐜 SWARM PATROL EVADED! A chittering column of giant soldier ants sweeps through ${locLabel(state, target.location)} (Alert ${alert}%), antennae twitching right past ${target.name}—fooled completely by ${target.biomeState?.hiveQueenCrown ? "the Queen’s Pheromone Crown" : `${p.poss} Hive Pheromone Mask`}!`,
        involvedIds: [target.id],
      });
    } else {
      const patrolDifficulty =
        5.8 +
        (alert / 100) * 3.2 +
        (state.isBloodMoon ? 1.5 : 0) +
        ((target.biomeState?.hiveAlarmMarkedTurns ?? 0) > 0 ? 1.4 : 0);
      const surviveScore =
        target.str * 0.8 +
        target.dex * 0.9 +
        (hasWeapon(target) ? 1.8 : 0) +
        (target.armorId && target.armorId !== 'none' ? 1.0 : 0) +
        getGiantInsectHiveCombatBonus(state, target) * 0.5 +
        rng() * 5.0;

      if (surviveScore >= patrolDifficulty) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: target.location,
          text: `🐜 ${state.isBloodMoon ? 'SWARM FRENZY PATROL!' : 'COLONY SOLDIER PATROL!'} Mandible-snapping soldier ants surge into ${locLabel(state, target.location)} (Alert ${alert}%), but ${target.name} carves a path through the swarm and escapes!`,
          involvedIds: [target.id],
        });
      } else if (surviveScore >= patrolDifficulty - 2.4) {
        const bs = ensureBs(target);
        bs.hiveAcidCorrodedTurns = Math.max(bs.hiveAcidCorrodedTurns ?? 0, 2);
        injureTribute(target, 'poison', 'Colony Soldier-Ant Patrol', logs);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: target.location,
          text: `🐜 Soldier ants swarm ${target.name} in ${locLabel(state, target.location)} (Alert ${alert}%), spraying stinging formic acid and tearing at ${p.poss} armor before ${p.subj} dives into a side tunnel!`,
          involvedIds: [target.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `💀 SWARM OVERRUN! A raging column of giant soldier ants and murder hornets corners ${target.name} in ${locLabel(state, target.location)} (Alert ${alert}%)${(target.biomeState?.hiveAlarmMarkedTurns ?? 0) > 0 ? ', drawn straight to the Alarm Pheromone mark' : ''}—tearing ${p.obj} apart in a deafening tide of chitin!`,
          involvedIds: [target.id],
        });
        killTribute(
          target,
          (target.biomeState?.hiveAlarmMarkedTurns ?? 0) > 0
            ? 'overrun by a Colony Soldier-Ant Patrol (lured by Alarm Pheromone sabotage)'
            : 'overrun by a Colony Soldier-Ant Patrol',
          null,
          logs
        );
      }
    }
    // After a patrol sweep finishes (outside Swarm Feeding Frenzy), colony aggression cools down
    if (!state.isBloodMoon) {
      const cool = intensityMode === 'calm' ? 16 : intensityMode === 'frenzy' ? 6 : 12;
      sys.hiveColonyAlert = clampAlert((sys.hiveColonyAlert ?? 20) - cool);
    }
  }

  // --------------------------------------------------------------------------
  // 7. FOUR NAMED HIVE BOSSES (VESPA, ARACHNE, TITANUS, ORCHID-MANTIS APEX)
  // --------------------------------------------------------------------------
  if (!bossesEnabled) return;

  // Keep total boss encounters reasonable per phase (max 2 active boss engagements per phase)
  let bossEngagements = 0;
  const maxBossEngagements = state.isBloodMoon ? 3 : 2;

  // 7A. VESPA, THE BROOD-MOTHER HORNET QUEEN
  if (sys.hiveVespaAlive !== false && bossEngagements < maxBossEngagements) {
    const aliveList = getLiving(state);
    if (aliveList.length > 1) {
      // Vespa tracks highest Royal Jelly thief or Alarm-Marked tribute, else patrols cornucopia or roams
      const scentTargets = aliveList.filter(
        (t) =>
          !t.biomeState?.hiveQueenCrown &&
          ((t.biomeState?.hiveAlarmMarkedTurns ?? 0) > 0 ||
            ((t.biomeState?.royalJellyBoost ?? 0) >= 2 && !isPheromoneMasked(t)))
      );
      if (scentTargets.length > 0) {
        scentTargets.sort(
          (a, b) =>
            ((b.biomeState?.hiveAlarmMarkedTurns ?? 0) * 3 + (b.biomeState?.royalJellyBoost ?? 0)) -
            ((a.biomeState?.hiveAlarmMarkedTurns ?? 0) * 3 + (a.biomeState?.royalJellyBoost ?? 0))
        );
        sys.hiveVespaLocation = scentTargets[0].location;
      } else if (rng() < 0.45) {
        sys.hiveVespaLocation = rng() < 0.55 ? 'cornucopia' : ALL_LOCATIONS[Math.floor(rng() * ALL_LOCATIONS.length)];
      }

      const vespaLoc = sys.hiveVespaLocation ?? 'cornucopia';
      const inSector = aliveList.filter((t) => t.location === vespaLoc && !t.biomeState?.hiveQueenCrown);
      const triggerRate = state.isBloodMoon ? 0.75 : alert >= 70 ? 0.58 : scentTargets.length > 0 ? 0.52 : 0.30;

      if (inSector.length > 0 && rng() < triggerRate) {
        bossEngagements++;
        const target =
          inSector.find((t) => (t.biomeState?.hiveAlarmMarkedTurns ?? 0) > 0) ??
          inSector.find((t) => (t.biomeState?.royalJellyBoost ?? 0) >= 2 && !isPheromoneMasked(t)) ??
          inSector[Math.floor(rng() * inSector.length)];
        const p = getPronouns(target);

        if (isPheromoneMasked(target) && (target.biomeState?.royalJellyBoost ?? 0) < 2 && !state.isBloodMoon) {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: vespaLoc,
            text: `🐝 Vespa, Brood-Mother Hornet Queen hovers thunderously above ${target.name} in ${locLabel(state, vespaLoc)}, then banks away—deceived by ${p.poss} Hive Pheromone Mask!`,
            involvedIds: [target.id],
          });
        } else {
          // Check if an ally in the same sector joins the fight against Vespa!
          const allyHelper = inSector.find(
            (o) =>
              o.id !== target.id &&
              ((target.teamId && o.teamId === target.teamId) || o.loverIds.includes(target.id))
          );
          const battleScore =
            target.str * 0.85 +
            target.dex * 0.9 +
            (hasWeapon(target) ? 2.2 : 0) +
            (allyHelper ? 1.4 : 0) +
            getGiantInsectHiveCombatBonus(state, target) * 0.65 +
            rng() * 5.2;
          const vespaPower = 8.4 + (state.isBloodMoon ? 0.8 : 0) + (alert >= 75 ? 0.4 : 0);

          if (battleScore >= vespaPower) {
            const dmg =
              (target.weaponId && HIVE_ACID_SUNDER_WEAPONS.has(target.weaponId) ? 3 : 2) +
              (allyHelper ? 1 : 0);
            sys.hiveVespaHp = Math.max(0, (sys.hiveVespaHp ?? 5) - dmg);
            sys.hiveColonyAlert = clampAlert((sys.hiveColonyAlert ?? 20) + 6);
            if ((sys.hiveVespaHp ?? 0) <= 0) {
              sys.hiveVespaAlive = false;
              sys.hiveVespaSlayerName = allyHelper ? `${target.name} & ${allyHelper.name}` : target.name;
              target.weaponId = 'hive_queen_stinger';
              const tbs = ensureBs(target);
              tbs.hiveQueenCrown = true;
              tbs.hiveQueenCrownSaveUsed = false;
              target.spotlightPopularityBonus += 15;
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                locationId: vespaLoc,
                text: `🏆 BROOD-MOTHER SLAIN! ${allyHelper ? `${target.name} and ${allyHelper.name} team up to bring down` : `${target.name} brings down`} Vespa, Brood-Mother Hornet Queen in ${locLabel(state, vespaLoc)}—${target.name} claims the mythic Royal Queen Stinger and Queen’s Pheromone Crown!`,
                involvedIds: allyHelper ? [target.id, allyHelper.id] : [target.id],
              });
            } else {
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                locationId: vespaLoc,
                text: `⚔️ Vespa, Brood-Mother Hornet Queen dives on ${target.name}${allyHelper ? ` and ${allyHelper.name}` : ''} in ${locLabel(state, vespaLoc)}, but ${allyHelper ? 'their coordinated counterattack wounds' : `${target.name} slashes through ${p.poss} wing-guard and wounds`} the Queen (${sys.hiveVespaHp}/5 HP left)!`,
                involvedIds: allyHelper ? [target.id, allyHelper.id] : [target.id],
              });
            }
          } else if (battleScore >= vespaPower - 2.6) {
            injureTribute(target, 'poison', 'Vespa, Brood-Mother Hornet Queen', logs);
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: vespaLoc,
              text: `🐝 Vespa, Brood-Mother Hornet Queen grazes ${target.name} with a venomous stinger sweep in ${locLabel(state, vespaLoc)}, forcing ${p.obj} to dive into a wax crevice!`,
              involvedIds: [target.id],
            });
          } else {
            sys.hiveVespaKills = (sys.hiveVespaKills ?? 0) + 1;
            sys.hiveVespaKilledNames = [...(sys.hiveVespaKilledNames ?? []), target.name];
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: vespaLoc,
              text: `💀 ROYAL EXECUTION! Vespa, Brood-Mother Hornet Queen swoops across ${locLabel(state, vespaLoc)} and impales ${target.name} on her venom-dripping golden stinger!`,
              involvedIds: [target.id],
            });
            killTribute(target, 'impaled by Vespa, Brood-Mother Hornet Queen', null, logs);
          }
        }
      }
    }
  }

  // 7B. ARACHNE, THE SILK-WEAVER MATRIARCH
  if (sys.hiveArachneAlive !== false && bossEngagements < maxBossEngagements) {
    const aliveList = getLiving(state);
    if (aliveList.length > 1) {
      const cocoonedPrey = aliveList.filter((t) => (t.biomeState?.hiveSilkCocoonedTurns ?? 0) > 0);
      if (cocoonedPrey.length > 0) {
        sys.hiveArachneLocation = cocoonedPrey[0].location;
      } else if (rng() < 0.4) {
        sys.hiveArachneLocation = rng() < 0.65 ? 'forest' : ALL_LOCATIONS[Math.floor(rng() * ALL_LOCATIONS.length)];
      }

      const arachneLoc = sys.hiveArachneLocation ?? 'forest';
      const inSector = aliveList.filter((t) => t.location === arachneLoc);
      const triggerRate = cocoonedPrey.length > 0 ? 0.62 : isNight ? 0.42 : 0.25;

      if (inSector.length > 0 && rng() < triggerRate) {
        bossEngagements++;
        const target =
          inSector.find((t) => (t.biomeState?.hiveSilkCocoonedTurns ?? 0) > 0) ??
          inSector[Math.floor(rng() * inSector.length)];
        const p = getPronouns(target);
        const isSnared = (target.biomeState?.hiveSilkCocoonedTurns ?? 0) > 0;

        const battleScore =
          target.str * 0.75 +
          target.dex * 0.95 +
          (hasWeapon(target) ? 2.0 : 0) +
          (target.biomeState?.hiveSpiderSilkCloak ? 1.5 : 0) +
          getGiantInsectHiveCombatBonus(state, target) * 0.6 +
          rng() * 5.0;
        const arachnePower = 8.4 + (isSnared ? 1.3 : 0);

        if (battleScore >= arachnePower) {
          sys.hiveArachneHp = Math.max(0, (sys.hiveArachneHp ?? 4) - 2);
          if ((sys.hiveArachneHp ?? 0) <= 0) {
            sys.hiveArachneAlive = false;
            sys.hiveArachneSlayerName = target.name;
            target.weaponId = 'hive_fang_daggers';
            const tbs = ensureBs(target);
            tbs.hiveSpiderSilkCloak = true;
            tbs.hiveSilkCloakSaveUsed = false;
            tbs.hiveSilkCocoonedTurns = 0;
            target.spotlightPopularityBonus += 12;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: arachneLoc,
              text: `🏆 SILK-WEAVER SLAIN! ${target.name} severs Arachne, Silk-Weaver Matriarch’s legs in ${locLabel(state, arachneLoc)}—claiming Venom Fang Daggers and the Spider-Silk Cloak!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: arachneLoc,
              text: `⚔️ Arachne, Silk-Weaver Matriarch drops from the ceiling above ${target.name} in ${locLabel(state, arachneLoc)}, but ${target.name} drives the giant spider back into the rafters (${sys.hiveArachneHp}/4 HP left)!`,
              involvedIds: [target.id],
            });
          }
        } else if (battleScore >= arachnePower - 2.6) {
          if (cocoonsEnabled && !target.biomeState?.hiveSpiderSilkCloak) {
            ensureBs(target).hiveSilkCocoonedTurns = 2;
          }
          injureTribute(target, 'poison', 'Arachne, Silk-Weaver Matriarch', logs);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: arachneLoc,
            text: `🕷️ Arachne, Silk-Weaver Matriarch lashes ${target.name} with venomous fangs in ${locLabel(state, arachneLoc)}${cocoonsEnabled && !target.biomeState?.hiveSpiderSilkCloak ? ` and binds ${p.obj} in fresh silk webs` : ''}!`,
            involvedIds: [target.id],
          });
        } else {
          sys.hiveArachneKills = (sys.hiveArachneKills ?? 0) + 1;
          sys.hiveArachneKilledNames = [...(sys.hiveArachneKilledNames ?? []), target.name];
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: arachneLoc,
            text: `💀 WEB HARVEST! Arachne, Silk-Weaver Matriarch descends silently upon ${isSnared ? 'cocooned ' : ''}${target.name} in ${locLabel(state, arachneLoc)} and reels ${p.obj} up into the canopy!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'devoured by Arachne, Silk-Weaver Matriarch', null, logs);
        }
      }
    }
  }

  // 7C. TITANUS, ARMORED GOLIATH BEETLE
  if (sys.hiveTitanusAlive !== false && bossEngagements < maxBossEngagements) {
    const aliveList = getLiving(state);
    if (aliveList.length > 1) {
      if (rng() < 0.45) {
        sys.hiveTitanusLocation = rng() < 0.6 ? 'field' : ALL_LOCATIONS[Math.floor(rng() * ALL_LOCATIONS.length)];
      }
      const titanusLoc = sys.hiveTitanusLocation ?? 'field';
      const inSector = aliveList.filter((t) => t.location === titanusLoc);

      if (inSector.length > 0 && rng() < (isNight ? 0.25 : 0.36)) {
        bossEngagements++;
        const target = inSector[Math.floor(rng() * inSector.length)];
        const p = getPronouns(target);
        const hasAcidOrSunder = Boolean(target.weaponId && HIVE_ACID_SUNDER_WEAPONS.has(target.weaponId));

        const battleScore =
          target.str * 0.95 +
          target.dex * 0.65 +
          (hasWeapon(target) ? 1.8 : 0) +
          (hasAcidOrSunder ? 2.6 : 0) +
          getGiantInsectHiveCombatBonus(state, target) * 0.6 +
          rng() * 5.0;
        const titanusPower = 8.6;

        if (battleScore >= titanusPower) {
          const dmg = hasAcidOrSunder ? 3 : 2;
          sys.hiveTitanusHp = Math.max(0, (sys.hiveTitanusHp ?? 4) - dmg);
          if ((sys.hiveTitanusHp ?? 0) <= 0) {
            sys.hiveTitanusAlive = false;
            sys.hiveTitanusSlayerName = target.name;
            target.weaponId = 'hive_goliath_maul';
            target.armorId = 'hive_chitin_plate';
            target.spotlightPopularityBonus += 12;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: titanusLoc,
              text: `🏆 GOLIATH CRACKED! ${target.name} topples Titanus, Armored Goliath Beetle in ${locLabel(state, titanusLoc)}${hasAcidOrSunder ? '—dissolving its shell with brutal precision' : ''} and claims both the Goliath Horn War-Maul and Goliath Beetle Carapace!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: titanusLoc,
              text: `⚔️ Titanus, Armored Goliath Beetle barrels at ${target.name} in ${locLabel(state, titanusLoc)}, but ${target.name} ${hasAcidOrSunder ? 'cracks its thick shell with acid-sunder blows' : 'sidesteps the horn and wedges a blow beneath its plates'} (${sys.hiveTitanusHp}/4 HP left)!`,
              involvedIds: [target.id],
            });
          }
        } else if (battleScore >= titanusPower - 2.2) {
          injureTribute(target, 'blunt', 'Titanus, Armored Goliath Beetle', logs);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: titanusLoc,
            text: `🪲 Titanus, Armored Goliath Beetle slams ${target.name} into a chitin wall in ${locLabel(state, titanusLoc)}, bruising ${p.obj} badly before rumbling down the tunnel!`,
            involvedIds: [target.id],
          });
        } else {
          sys.hiveTitanusKills = (sys.hiveTitanusKills ?? 0) + 1;
          sys.hiveTitanusKilledNames = [...(sys.hiveTitanusKilledNames ?? []), target.name];
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: titanusLoc,
            text: `💀 TUNNEL STAMPEDE! Titanus, Armored Goliath Beetle charges full-speed through ${locLabel(state, titanusLoc)}, trampling ${target.name} beneath its horned iron shell!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'trampled by Titanus, Armored Goliath Beetle', null, logs);
        }
      }
    }
  }

  // 7D. ORCHID-MANTIS APEX
  if (sys.hiveMantisAlive !== false && bossEngagements < maxBossEngagements) {
    const aliveList = getLiving(state);
    if (aliveList.length > 1) {
      if (rng() < 0.45) {
        sys.hiveMantisLocation = rng() < 0.55 ? 'lake' : rng() < 0.8 ? 'forest' : 'field';
      }
      const mantisLoc = sys.hiveMantisLocation ?? 'lake';
      const inSector = aliveList.filter((t) => t.location === mantisLoc);

      if (inSector.length > 0 && rng() < 0.34) {
        bossEngagements++;
        const target = inSector[Math.floor(rng() * inSector.length)];
        const p = getPronouns(target);
        const spottedAmbush = target.int >= 3 || isPheromoneMasked(target);

        const battleScore =
          target.dex * 0.95 +
          target.str * 0.7 +
          (spottedAmbush ? 1.6 : 0) +
          (hasWeapon(target) ? 2.0 : 0) +
          getGiantInsectHiveCombatBonus(state, target) * 0.55 +
          rng() * 5.0;
        const mantisPower = 8.8;

        if (battleScore >= mantisPower) {
          sys.hiveMantisHp = Math.max(0, (sys.hiveMantisHp ?? 4) - 2);
          if ((sys.hiveMantisHp ?? 0) <= 0) {
            sys.hiveMantisAlive = false;
            sys.hiveMantisSlayerName = target.name;
            target.weaponId = 'hive_twin_scythes';
            target.spotlightPopularityBonus += 12;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: mantisLoc,
              text: `🏆 APEX PREDATOR FELLED! ${target.name} spots the Orchid-Mantis Apex’s petal camouflage in ${locLabel(state, mantisLoc)}, shatters its raptorial strike, and claims the lethal Twin Mantis Scythes!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: mantisLoc,
              text: `⚔️ The camouflaged Orchid-Mantis Apex lunges from glowing amber in ${locLabel(state, mantisLoc)}, but ${target.name} ${spottedAmbush ? 'reads the ambush early and' : 'barely parries in time and'} slashes its thorax (${sys.hiveMantisHp}/4 HP left)!`,
              involvedIds: [target.id],
            });
          }
        } else if (battleScore >= mantisPower - 2.1) {
          injureTribute(target, 'laceration', 'Orchid-Mantis Apex', logs);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: mantisLoc,
            text: `🦗 The Orchid-Mantis Apex strikes from near-invisibility in ${locLabel(state, mantisLoc)}, gashing ${target.name} before melting back into the pink-amber foliage!`,
            involvedIds: [target.id],
          });
        } else {
          sys.hiveMantisKills = (sys.hiveMantisKills ?? 0) + 1;
          sys.hiveMantisKilledNames = [...(sys.hiveMantisKilledNames ?? []), target.name];
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: mantisLoc,
            text: `💀 PETAL-BLADE AMBUSH! The Orchid-Mantis Apex uncurls from the amber walls of ${locLabel(state, mantisLoc)} and decapitates ${target.name} in a blinding flash of serrated scythes!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'ambushed by the Orchid-Mantis Apex', null, logs);
        }
      }
    }
  }
}

// ============================================================================
// LIVE ARENA MAP OVERLAY
// ============================================================================

export function buildGiantInsectHiveMapOverlay(state: EngineState): BiomeMapOverlayState | null {
  if (!isGiantInsectHiveBiome(state.config.arenaThemeId)) return null;
  const sys = state.biomeSystemState ?? {};
  const alive = getLiving(state);

  const alert = sys.hiveColonyAlert ?? 20;
  const maskedCount = alive.filter((t) => isPheromoneMasked(t)).length;
  const jellyCount = alive.filter((t) => (t.biomeState?.royalJellyBoost ?? 0) > 0).length;
  const cocoonedCount = alive.filter((t) => (t.biomeState?.hiveSilkCocoonedTurns ?? 0) > 0).length;
  const markedCount = alive.filter((t) => (t.biomeState?.hiveAlarmMarkedTurns ?? 0) > 0).length;

  const entities: BiomeMapEntity[] = [];

  if (state.config.hiveBossesEnabled !== false) {
    if (sys.hiveVespaAlive !== false && sys.hiveVespaLocation) {
      const enraged = Boolean(state.isBloodMoon || alert >= 75);
      entities.push({
        id: 'hive_vespa',
        name: 'Vespa Queen',
        location: sys.hiveVespaLocation,
        icon: 'beast',
        colorHex: '#F59E0B',
        detail: enraged
          ? `FRENZY (${sys.hiveVespaHp ?? 5}/5 HP)`
          : `Brood-Mother (${sys.hiveVespaHp ?? 5}/5 HP)`,
        bossCard: buildVespaBossCard(state),
      });
    }
    if (sys.hiveArachneAlive !== false && sys.hiveArachneLocation) {
      entities.push({
        id: 'hive_arachne',
        name: 'Arachne Matriarch',
        location: sys.hiveArachneLocation,
        icon: 'beast',
        colorHex: '#A855F7',
        detail: `Silk-Weaver (${sys.hiveArachneHp ?? 4}/4 HP)`,
        bossCard: buildArachneBossCard(state),
      });
    }
    if (sys.hiveTitanusAlive !== false && sys.hiveTitanusLocation) {
      entities.push({
        id: 'hive_titanus',
        name: 'Titanus Goliath',
        location: sys.hiveTitanusLocation,
        icon: 'giant',
        colorHex: '#84CC16',
        detail: `Armored Beetle (${sys.hiveTitanusHp ?? 4}/4 HP)`,
        bossCard: buildTitanusBossCard(state),
      });
    }
    if (sys.hiveMantisAlive !== false && sys.hiveMantisLocation) {
      entities.push({
        id: 'hive_mantis',
        name: 'Orchid-Mantis',
        location: sys.hiveMantisLocation,
        icon: 'beast',
        colorHex: '#EC4899',
        detail: `Camouflaged Apex (${sys.hiveMantisHp ?? 4}/4 HP)`,
        bossCard: buildOrchidMantisBossCard(state),
      });
    }
  }

  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {
    cornucopia: {
      badges: [
        {
          label: alert >= 75 ? 'Swarm Lockdown' : 'Royal Brood-Cells',
          tone: alert >= 75 ? 'danger' : 'warn',
        },
      ],
    },
    forest: {
      badges: [
        {
          label: cocoonedCount > 0 ? `Silk-Cocoons (${cocoonedCount})` : 'Web-Snare Canopy',
          tone: cocoonedCount > 0 ? 'danger' : 'magic',
        },
      ],
    },
    field: {
      badges: [
        {
          label: alert >= 50 ? 'Soldier-Ant Patrols' : 'Chitin Tunnels',
          tone: alert >= 50 ? 'danger' : 'warn',
        },
      ],
    },
    lake: {
      badges: [{ label: 'Formic Acid Vents', tone: 'warn' }],
    },
  };

  return {
    bannerTitle: state.isBloodMoon
      ? `SWARM FEEDING FRENZY! · Colony Alert: ${alert}% · Masked: ${maskedCount} · Royal Jelly: ${jellyCount}`
      : `Colony Alert: ${alert}% · Pheromone-Masked: ${maskedCount} · Royal Jelly: ${jellyCount}${markedCount > 0 ? ` · Alarm-Marked: ${markedCount}` : ''}${cocoonedCount > 0 ? ` · Cocooned: ${cocoonedCount}` : ''}`,
    bannerDetail:
      'Harvest Hive Pheromone Glands to slip past Soldier-Ant Patrols, raid Royal Jelly brood-cells (at the risk of drawing Vespa), hurl Alarm Pheromones at rivals, and rescue allies trapped in Arachne’s silk cocoons.',
    entities,
    sectorOverlays,
  };
}
