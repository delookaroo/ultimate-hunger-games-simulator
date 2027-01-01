import {
  ARMORS,
  BiomeTributeState,
  CapitolSiegeRole,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

export interface CapitolStageDef {
  stage: 1 | 2 | 3 | 4 | 5;
  title: string;
  loc: LocationId;
  podPool: string[];
  soldierUnits: string[];
  muttUnits: string[];
  muttWeight: number; // ~0.22–0.25 average across all 5 stages (~75%+ Capitol Soldiers)
  enemyLabel: string;
}

export const CAPITOL_SIEGE_STAGES: CapitolStageDef[] = [
  {
    stage: 1,
    title: 'Outer Capitol Barricades',
    loc: 'field',
    podPool: ['Tracker-Pod Mine', 'Net-Drop Snare Pod', 'Sniper Turret Pod'],
    soldierUnits: ['Capitol Perimeter Peacekeepers', 'White-Armored Barricade Troopers', 'Peacekeeper Heavy Gunners'],
    muttUnits: ['Armored Capitol Hound Mutts'],
    muttWeight: 0.14,
    enemyLabel: 'Capitol Perimeter Peacekeepers',
  },
  {
    stage: 2,
    title: 'Pod-Mined Marble Boulevards',
    loc: 'field',
    podPool: ['Black Tar Wave Pod', 'Light-Beam Incinerator Grid', 'Spinning Meat Grinder Pod'],
    soldierUnits: ['Armored Peacekeeper Squad', 'Capitol Riot-Shield Phalanx', 'Peacekeeper Rooftop Snipers'],
    muttUnits: ['Tracker Jacker Swarm', 'Armored Capitol Hound Mutts'],
    muttWeight: 0.18,
    enemyLabel: 'Armored Peacekeeper Squads',
  },
  {
    stage: 3,
    title: 'The Transfer Sewer Tunnels',
    loc: 'forest',
    podPool: ['Flesh-Melting Mist Pod', 'Sluice-Gate Ambush Pod', 'Flooded Conduit Trap'],
    soldierUnits: ['Subterranean Peacekeeper Breachers', 'Capitol Tunnel Patrol'],
    muttUnits: ['Pale Whispering Lizard Mutts', 'Blind Sewer Stalker Mutts'],
    muttWeight: 0.54,
    enemyLabel: 'Transfer Peacekeepers & Sewer Lizard Mutts',
  },
  {
    stage: 4,
    title: 'Tigris’s District & Refugee Streets',
    loc: 'lake',
    podPool: ['Silver Parachute Double-Wave Bomb', 'Hovercraft Searchlight Sweep', 'White-Rose Neuro-Gas Pod'],
    soldierUnits: ['Peacekeeper Hovercraft Marines', 'Capitol Checkpoint Troopers', 'White-Armored Shock Troopers'],
    muttUnits: ['Capitol Bio-Hound Mutts', 'Whispering Street Mutts'],
    muttWeight: 0.18,
    enemyLabel: 'Peacekeeper Hovercraft Marines',
  },
  {
    stage: 5,
    title: 'City Circle & President Snow’s Mansion',
    loc: 'cornucopia',
    podPool: ['Mansion Perimeter Incinerator Grid', 'White-Rose Laser Turrets', 'City Circle Parachute Barrage'],
    soldierUnits: ['President Snow’s Elite Mansion Guard', 'Presidential Praetorian Peacekeepers', 'City Circle Heavy Infantry'],
    muttUnits: ['Presidential Guard Lizard Mutts'],
    muttWeight: 0.16,
    enemyLabel: 'President Snow’s Elite Mansion Guard',
  },
];

export interface CapitolRoleMeta {
  id: CapitolSiegeRole;
  label: string;
  shortLabel: string;
  combatBonus: number;
  podBonus: number;
  breachBonus: number;
  desc: string;
}

export const CAPITOL_ROLE_META: Record<CapitolSiegeRole, CapitolRoleMeta> = {
  vanguard: {
    id: 'vanguard',
    label: 'Shock Trooper',
    shortLabel: 'Trooper',
    combatBonus: 1.7,
    podBonus: 0.04,
    breachBonus: 1.0,
    desc: 'Heavy frontline rebel armed with military-grade rifles and ballistic armor.',
  },
  medic: {
    id: 'medic',
    label: 'Field Medic',
    shortLabel: 'Medic',
    combatBonus: 0.5,
    podBonus: 0.05,
    breachBonus: 0.4,
    desc: 'Carries bandages, ointment, antibiotics, and antipsychotics to stabilize wounded or traumatized comrades.',
  },
  engineer: {
    id: 'engineer',
    label: 'Pod Sapper',
    shortLabel: 'Sapper',
    combatBonus: 0.85,
    podBonus: 0.24,
    breachBonus: 0.9,
    desc: 'Holo-Map technician who spots, disarms, and pulls teammates clear of Gamemaker Pods.',
  },
  scout: {
    id: 'scout',
    label: 'Recon Marksman',
    shortLabel: 'Scout',
    combatBonus: 1.35,
    podBonus: 0.12,
    breachBonus: 0.7,
    desc: 'Cloaked sharpshooter carrying explosive/incendiary bows who flanks Peacekeepers and spots ambushes.',
  },
  propo: {
    id: 'propo',
    label: 'Propo Officer',
    shortLabel: 'Propo',
    combatBonus: 0.75,
    podBonus: 0.06,
    breachBonus: 0.85,
    desc: 'Rallies District 13 Rebellion Supply Drops, boosts morale, and cools squad disputes.',
  },
  demolitions: {
    id: 'demolitions',
    label: 'Breacher',
    shortLabel: 'Breacher',
    combatBonus: 1.4,
    podBonus: 0.08,
    breachBonus: 1.45,
    desc: 'Demolitions & quartermaster specialist who blasts Capitol barricades and packs extra rations.',
  },
};

const STANDARD_POD_NAMES = [
  'Black Tar Wave',
  'Meat Grinder Blade',
  'Light-Beam Incinerator',
  'Flesh-Melting Mist',
  'Tracker-Pod Mine',
  'Silver Parachute Bomb',
];

function ensureBiome(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId ?? 'capitol_city');
  return theme.locationNarrativeLabels?.[loc] ?? theme.locationLabels[loc] ?? loc;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function formatNameListShort(names: string[], maxNames = 4): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  if (names.length <= maxNames) {
    return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
  }
  const rem = names.length - maxNames;
  return `${names.slice(0, maxNames).join(', ')} and ${rem} ${rem === 1 ? 'other' : 'others'}`;
}

function hasGrudgeBetween(a: TributeState, b: TributeState): boolean {
  return (
    a.hatedTributes.some((h) => h.targetId === b.id) ||
    b.hatedTributes.some((h) => h.targetId === a.id)
  );
}

function getPairIncidents(a: TributeState, b: TributeState): number {
  const aCount = a.biomeState?.capitolGrudgeIncidents?.[b.id] ?? 0;
  const bCount = b.biomeState?.capitolGrudgeIncidents?.[a.id] ?? 0;
  return Math.max(aCount, bCount);
}

function incrementPairIncidents(a: TributeState, b: TributeState, amount = 1): number {
  const abs = ensureBiome(a);
  const bbs = ensureBiome(b);
  if (!abs.capitolGrudgeIncidents) abs.capitolGrudgeIncidents = {};
  if (!bbs.capitolGrudgeIncidents) bbs.capitolGrudgeIncidents = {};
  const nextVal = Math.max(abs.capitolGrudgeIncidents[b.id] ?? 0, bbs.capitolGrudgeIncidents[a.id] ?? 0) + amount;
  abs.capitolGrudgeIncidents[b.id] = nextVal;
  bbs.capitolGrudgeIncidents[a.id] = nextVal;
  return nextVal;
}

function addSiegeGrudge(t: TributeState, target: TributeState, reason: string): void {
  if (!t.hatedTributes.some((h) => h.targetId === target.id && h.reason === reason)) {
    t.hatedTributes.push({ targetId: target.id, kind: 'friendly_fire_wound', reason });
  }
}

export function isCapitolSiegeMode(state: EngineState): boolean {
  return (
    state.config.arenaThemeId === 'capitol_city' &&
    (state.config.capitolMode ?? 'siege') === 'siege'
  );
}

export function getCapitolRoleLabel(role?: CapitolSiegeRole): string | null {
  if (!role) return null;
  return CAPITOL_ROLE_META[role]?.label ?? null;
}

export function getCapitolTributeTags(t: TributeState): string[] {
  const tags: string[] = [];
  const bs = t.biomeState;
  if (!bs || !t.alive) return tags;
  if (bs.capitolRole && CAPITOL_ROLE_META[bs.capitolRole]) {
    tags.push(CAPITOL_ROLE_META[bs.capitolRole].label);
  }
  if (bs.hasHolo) tags.push('Rebel Holo-Map');
  if (bs.capitolHasDisguise || t.armorId === 'capitol_disguise_cloak') tags.push('Tigris Disguise');
  if (bs.capitolHasNightlock) tags.push('Nightlock Pill');
  if ((bs.capitolPodDisarms ?? 0) > 0) tags.push(`Pods Cleared: ${bs.capitolPodDisarms}`);
  if ((bs.capitolPropoHeroism ?? 0) > 0) tags.push('Star Squad Propo');
  return tags;
}

export function getCapitolCombatBonus(t: TributeState): number {
  const bs = t.biomeState;
  let bonus = 0;
  if (t.weaponId === 'capitol_explosive_arrow') bonus += 1.0;
  else if (t.weaponId === 'capitol_holo_rifle') bonus += 0.9;
  else if (t.weaponId === 'capitol_incendiary_bow' && t.location === 'forest') bonus += 1.1;
  if (bs?.capitolRole && CAPITOL_ROLE_META[bs.capitolRole]) {
    bonus += CAPITOL_ROLE_META[bs.capitolRole].combatBonus * 0.5;
  }
  if (bs?.hasHolo) bonus += 0.6;
  if ((bs?.capitolPropoHeroism ?? 0) > 0) bonus += 0.5;
  return bonus;
}

export function getCapitolStealthDelta(t: TributeState): number {
  let delta = 0;
  if (t.armorId === 'capitol_disguise_cloak' || t.biomeState?.capitolHasDisguise) delta += 0.22;
  if (t.biomeState?.capitolRole === 'scout') delta += 0.1;
  return delta;
}

/**
 * Score how well each tribute fits each Rebel Squad Role based on stats and traits.
 */
function scoreRoleAffinity(t: TributeState, role: CapitolSiegeRole, rng: () => number): number {
  const noise = rng() * 1.1;
  switch (role) {
    case 'vanguard':
      return (
        t.str * 1.65 +
        t.dex * 0.6 +
        (t.courage === 'brave' ? 2.2 : t.courage === 'cowardly' ? -1.4 : 0.4) +
        (t.evolvingTraits?.includes('battle_hardened') ? 1.5 : 0) +
        noise
      );
    case 'medic':
      return (
        t.int * 1.5 +
        t.cha * 0.8 +
        (t.morality === 'good' ? 2.8 : t.morality === 'neutral' ? 0.6 : -2.2) +
        (t.courage === 'cowardly' ? 0.8 : 0.2) +
        (t.evolvingTraits?.includes('field_medic') ? 2.0 : 0) +
        noise
      );
    case 'engineer':
      return (
        t.int * 1.75 +
        t.dex * 0.95 +
        (t.courage === 'neutral' ? 0.8 : t.courage === 'brave' ? 0.4 : 0.2) +
        noise
      );
    case 'scout':
      return (
        t.dex * 1.75 +
        t.int * 0.55 +
        (t.courage === 'cowardly' ? 1.1 : t.courage === 'brave' ? 0.5 : 0.7) +
        (t.evolvingTraits?.includes('arena_stalker') ? 1.6 : 0) +
        noise
      );
    case 'propo':
      return (
        t.cha * 1.9 +
        t.int * 0.65 +
        (t.morality === 'good' ? 1.2 : t.morality === 'neutral' ? 0.5 : -0.4) +
        (t.evolvingTraits?.includes('silver_tongued') ? 1.8 : 0) +
        noise
      );
    case 'demolitions':
      return (
        t.str * 1.25 +
        t.dex * 0.85 +
        t.int * 0.5 +
        (t.morality === 'evil' ? 1.8 : t.morality === 'neutral' ? 0.7 : 0.2) +
        (t.courage === 'brave' ? 1.2 : -0.4) +
        noise
      );
  }
}

/**
 * Assign stat- & trait-driven Star Squad 451 roles and spawn loadouts to every living tribute.
 * Guarantees balanced role distribution across small and large rosters, and equips
 * Field Medics with medical supplies INCLUDING antipsychotics.
 */
export function assignCapitolSiegeRoles(
  state: EngineState,
  living: TributeState[],
  rng: () => number,
  refreshTagsCb: (t: TributeState) => void
): { roleCounts: Record<CapitolSiegeRole, number>; holoHolders: TributeState[]; medics: TributeState[] } {
  const roleCounts: Record<CapitolSiegeRole, number> = {
    vanguard: 0,
    medic: 0,
    engineer: 0,
    scout: 0,
    propo: 0,
    demolitions: 0,
  };
  const assigned = new Set<string>();
  const n = living.length;

  // Target minimum quotas scaled cleanly to roster size
  const minMedics = Math.max(1, Math.round(n * 0.16));
  const minEngineers = Math.max(1, Math.round(n * 0.14));
  const minPropos = Math.max(1, Math.round(n * 0.11));
  const minScouts = Math.max(1, Math.round(n * 0.16));
  const minDemos = Math.max(1, Math.round(n * 0.13));
  const minVanguards = Math.max(1, Math.round(n * 0.26));

  const pickBestForRole = (role: CapitolSiegeRole, count: number) => {
    for (let i = 0; i < count; i++) {
      const remaining = living.filter((t) => !assigned.has(t.id));
      if (remaining.length === 0) break;
      remaining.sort((a, b) => scoreRoleAffinity(b, role, rng) - scoreRoleAffinity(a, role, rng));
      const chosen = remaining[0];
      ensureBiome(chosen).capitolRole = role;
      assigned.add(chosen.id);
      roleCounts[role]++;
    }
  };

  // Fill specialty roles first with highest-affinity tributes, then assign any remainder by best affinity
  pickBestForRole('medic', Math.min(minMedics, n));
  pickBestForRole('engineer', Math.min(minEngineers, Math.max(0, n - assigned.size)));
  pickBestForRole('propo', Math.min(minPropos, Math.max(0, n - assigned.size)));
  pickBestForRole('vanguard', Math.min(minVanguards, Math.max(0, n - assigned.size)));
  pickBestForRole('scout', Math.min(minScouts, Math.max(0, n - assigned.size)));
  pickBestForRole('demolitions', Math.min(minDemos, Math.max(0, n - assigned.size)));

  const allRoles: CapitolSiegeRole[] = ['vanguard', 'scout', 'demolitions', 'medic', 'engineer', 'propo'];
  for (const t of living) {
    if (assigned.has(t.id)) continue;
    const bestRole = [...allRoles].sort(
      (a, b) => scoreRoleAffinity(t, b, rng) - scoreRoleAffinity(t, a, rng)
    )[0];
    ensureBiome(t).capitolRole = bestRole;
    assigned.add(t.id);
    roleCounts[bestRole]++;
  }

  // Equip each tribute according to their assigned Rebel role
  const holoHolders: TributeState[] = [];
  const medics: TributeState[] = [];
  const desiredHolos = n >= 18 ? 2 : 1;

  for (const t of living) {
    const bs = ensureBiome(t);
    const role = bs.capitolRole ?? 'vanguard';
    t.location = 'field';
    t.treatedFood = Math.max(t.treatedFood, 6);
    t.treatedWater = Math.max(t.treatedWater, 2);

    if (role === 'vanguard') {
      t.weaponId = rng() < 0.55 ? 'capitol_holo_rifle' : 'capitol_rebel_carbine';
      t.armorId = rng() < 0.58 ? 'capitol_peacekeeper_armor' : 'capitol_rebel_vest';
      if (rng() < 0.35) bs.capitolHasNightlock = true;
    } else if (role === 'medic') {
      t.weaponId = rng() < 0.55 ? 'capitol_rebel_carbine' : 'capitol_rose_stiletto';
      t.armorId = 'capitol_padded_parka';
      t.bandages = Math.max(t.bandages, 2);
      t.ointment = Math.max(t.ointment, 1);
      t.antibiotics = Math.max(t.antibiotics, 1);
      t.antipsychotics = Math.max(t.antipsychotics, 2); // Field Medics carry antipsychotics!
      medics.push(t);
    } else if (role === 'engineer') {
      t.weaponId = rng() < 0.55 ? 'capitol_holo_rifle' : 'capitol_trident_baton';
      t.armorId = 'capitol_rebel_vest';
      bs.capitolHasNightlock = true;
      if (holoHolders.length < desiredHolos) {
        bs.hasHolo = true;
        holoHolders.push(t);
      }
    } else if (role === 'scout') {
      t.weaponId = rng() < 0.55 ? 'capitol_explosive_arrow' : 'capitol_incendiary_bow';
      t.armorId = 'capitol_disguise_cloak';
      bs.capitolHasDisguise = true;
      if (rng() < 0.35) bs.capitolHasNightlock = true;
    } else if (role === 'propo') {
      t.weaponId = rng() < 0.65 ? 'capitol_rebel_carbine' : 'capitol_trident_baton';
      t.armorId = 'capitol_padded_parka';
      bs.capitolPropoHeroism = Math.max(bs.capitolPropoHeroism ?? 0, 1);
      t.bandages = Math.max(t.bandages, 1);
    } else {
      // demolitions / breacher
      t.weaponId = rng() < 0.65 ? 'capitol_explosive_arrow' : 'capitol_incendiary_bow';
      t.armorId = 'capitol_rebel_vest';
      t.treatedFood = Math.max(t.treatedFood, 8);
      t.treatedWater = Math.max(t.treatedWater, 3);
      if (rng() < 0.4) bs.capitolHasNightlock = true;
    }
    refreshTagsCb(t);
  }

  // Fallback: guarantee at least 1 Holo-Map bearer even in tiny rosters
  if (holoHolders.length === 0 && living.length > 0) {
    const bestInt = [...living].sort((a, b) => b.int - a.int)[0];
    ensureBiome(bestInt).hasHolo = true;
    ensureBiome(bestInt).capitolHasNightlock = true;
    holoHolders.push(bestInt);
    refreshTagsCb(bestInt);
  }

  // Seed 1–3 initial pre-existing grudges among contrasting personalities (evil vs good, reckless rivals)
  // so squad cohesion & friction dynamics have natural sparks without immediately killing anyone
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});
  const goodOnes = living.filter((t) => t.morality === 'good');
  const evilOnes = living.filter((t) => t.morality === 'evil');
  const grudgePairsTarget = Math.min(3, Math.max(1, Math.floor(n / 10)));
  let seeded = 0;
  for (let i = 0; i < Math.min(goodOnes.length, evilOnes.length) && seeded < grudgePairsTarget; i++) {
    const g = goodOnes[i];
    const e = evilOnes[i];
    if (g.id !== e.id && rng() < 0.65) {
      addSiegeGrudge(g, e, 'bitter mistrust over Rebel tactics');
      addSiegeGrudge(e, g, 'bitter mistrust over Rebel tactics');
      seeded++;
    }
  }
  sys.capitolSquadFriction = seeded * 4;
  sys.capitolSquadBrawlCount = 0;
  sys.capitolEscalatedBetrayals = 0;

  return { roleCounts, holoHolders, medics };
}

/**
 * Initialize Capitol Siege Co-Op state (called at start of game or first phase).
 * Rolls per-game Capitol defense fortification scalar calibrated so the Capitol
 * wins ~20% of runs across ALL roster sizes (12, 24, 36, 48+ tributes).
 */
export function initCapitolSiegeState(state: EngineState, rng: () => number): void {
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});
  const totalTributes = state.tributeOrder.length;
  sys.capitolInitialRosterCount = totalTributes;
  sys.capitolSiegeStage = 1;
  sys.capitolSiegeProgress = 0;
  sys.capitolSiegeCompleted = false;
  sys.capitolSiegeOutcome = null;
  sys.capitolPodsCleared = 0;
  sys.capitolPeacekeepersDefeated = 0;
  sys.capitolMuttsSlain = 0;
  sys.capitolTigrisFound = false;
  sys.capitolHoloSelfDestructs = 0;
  sys.capitolSquadFriction = sys.capitolSquadFriction ?? 0;
  sys.capitolSquadBrawlCount = sys.capitolSquadBrawlCount ?? 0;
  sys.capitolEscalatedBetrayals = sys.capitolEscalatedBetrayals ?? 0;

  // Calibration curve: ~20% of runs hit an Iron Ring Capitol Defense Lockdown (high lethality),
  // while ~80% face fierce-but-surmountable Capitol defenses where Star Squad pushes through!
  const regimeRoll = rng();
  if (regimeRoll < 0.20) {
    sys.capitolDefenseIntensity = 1.66 + rng() * 0.28; // Iron Ring Lockdown (~20% Capitol Victory)
  } else if (regimeRoll < 0.46) {
    sys.capitolDefenseIntensity = 1.08 + rng() * 0.20; // Heavy Resistance (nail-biter!)
  } else {
    sys.capitolDefenseIntensity = 0.72 + rng() * 0.24; // Standard / Rebel Momentum
  }
}

/**
 * Shared Mockingjay events for Standard PvP Capitol Mode:
 * Authentic Gamemaker Pods, Holo-Map + "Nightlock, Nightlock, Nightlock" self-destruct,
 * Tigris's Safe House, Whispering Sewer Lizard Mutts, Peacekeeper Patrols & Silver Parachutes.
 */
function runCapitolStandardPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void,
  injureCb: (victim: TributeState, causeDesc: string) => void,
  refreshTagsCb: (t: TributeState) => void
): void {
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});

  // 1. Scavenge Rebel Holo-Map (high-INT priority)
  const withoutHolo = living.filter((t) => !t.biomeState?.hasHolo);
  if (withoutHolo.length > 0 && rng() < 0.36) {
    const finder = withoutHolo.find((t) => t.int >= 2) ?? pick(withoutHolo, rng);
    const fbs = ensureBiome(finder);
    fbs.hasHolo = true;
    fbs.capitolHasNightlock = true;
    refreshTagsCb(finder);
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      text: `REBEL HOLO-MAP RECOVERED: ${finder.name} salvages a glowing Star Squad Holo scanner and a Nightlock capsule in ${locLabel(state, finder.location)}, illuminating hidden Capitol Pods on their map!`,
      involvedIds: [finder.id],
    });
  }

  // 2. Authentic Capitol Pod Encounter (scaled by capitolPodDensity)
  const podDensity = state.config.capitolPodDensity ?? 'standard';
  const podTriggerChance = podDensity === 'low' ? 0.35 : podDensity === 'gauntlet' ? 0.88 : 0.62;
  const podMaxChecks = podDensity === 'gauntlet' ? 2 : 1;
  for (let podCheck = 0; podCheck < podMaxChecks; podCheck++) {
    if (sys.capitolPods && rng() < (podCheck === 0 ? podTriggerChance : 0.55)) {
      const activeLocs = ALL_LOCATIONS.filter(
        (loc) =>
          (sys.capitolPods![loc]?.hidden.length ?? 0) > 0 &&
          living.some((t) => t.alive && t.location === loc)
      );
      if (activeLocs.length > 0) {
        const loc = pick(activeLocs, rng);
        const atLocLiving = living.filter((t) => t.alive && t.location === loc);
        if (atLocLiving.length === 0) continue;
        const target = pick(atLocLiving, rng);
        const tbs = ensureBiome(target);
        const podName = sys.capitolPods[loc].hidden[0] || pick(STANDARD_POD_NAMES, rng);

        if (tbs.hasHolo || (target.int >= 3 && rng() < 0.50)) {
          sys.capitolPods[loc].hidden.shift();
          sys.capitolPods[loc].triggered.push(`${podName} (Disarmed)`);
          tbs.capitolPodDisarms = (tbs.capitolPodDisarms ?? 0) + 1;
          sys.capitolPodsCleared = (sys.capitolPodsCleared ?? 0) + 1;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `HOLO POD ALERT! ${target.name}’s Holo chimes crimson — spotting a recessed ${podName} Pod in ${locLabel(state, loc)} and detonating it safely from behind marble cover!`,
            involvedIds: [target.id],
          });
        } else {
          sys.capitolPods[loc].hidden.shift();
          sys.capitolPods[loc].triggered.push(podName);
          if (target.dex >= 3 && rng() < 0.55) {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: loc,
              text: `CAPITOL POD TRIGGERED! ${target.name} trips a hidden ${podName} Pod in ${locLabel(state, loc)}, diving behind shattered granite columns with searing shrapnel wounds!`,
              involvedIds: [target.id],
            });
            injureCb(target, 'pod shrapnel burn');
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'hazard',
              locationId: loc,
              text: `CAPITOL POD DETONATION! A hidden ${podName} Pod erupts beneath ${target.name} in ${locLabel(state, loc)}, killing ${target.name} instantly!`,
              involvedIds: [target.id],
              diedIds: [target.id],
            });
            killTributeCb(target, `a hidden Capitol ${podName} Pod`, null, logs);
          }
        }
        refreshTagsCb(target);
      }
    }
  }

  // 3. Tigris's Underground Fur-Shop Safe House (heal + disguise cloak)
  if (rng() < 0.20) {
    const seeker = living.find((t) => t.criticalInjuries.length > 0) ?? pick(living, rng);
    if (seeker && seeker.alive) {
      const sbs = ensureBiome(seeker);
      sbs.capitolVisitedTigris = true;
      sbs.capitolHasDisguise = true;
      if (seeker.criticalInjuries.length > 0) seeker.criticalInjuries.shift();
      seeker.treatedFood += 1;
      if (seeker.armorId === 'none' || seeker.armorId === 'capitol_padded_parka') {
        if (ARMORS['capitol_disguise_cloak']) seeker.armorId = 'capitol_disguise_cloak';
      }
      refreshTagsCb(seeker);
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        text: `TIGRIS’S UNDERGROUND SAFE HOUSE: Slipping beneath a shuttered Capitol fur shop, ${seeker.name} receives shelter from Tigris — mending wounds, eating warm broth, and donning a fur-trimmed Capitol Disguise Cloak!`,
        involvedIds: [seeker.id],
      });
    }
  }

  // 4. Whispering Sewer Lizard Mutts (+ "Nightlock, Nightlock, Nightlock" Holo Self-Destruct!)
  const inSewers = living.filter((t) => t.alive && t.location === 'forest');
  if (inSewers.length > 0 && rng() < (isNight ? 0.42 : 0.26)) {
    const victim = pick(inSewers, rng);
    const vbs = ensureBiome(victim);
    if (vbs.hasHolo && victim.criticalInjuries.length >= 1 && rng() < 0.40) {
      vbs.hasHolo = false;
      sys.capitolHoloSelfDestructs = (sys.capitolHoloSelfDestructs ?? 0) + 1;
      sys.capitolMuttsSlain = (sys.capitolMuttsSlain ?? 0) + 4;
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `"NIGHTLOCK, NIGHTLOCK, NIGHTLOCK!" Cornered in the Transfer Sewer Tunnels by whispering pale Lizard Mutts, ${victim.name} triggers their Holo self-destruct and hurls it into the swarm — vaporizing the pack in a blinding shockwave!`,
        involvedIds: [victim.id],
      });
    } else if (victim.weaponId === 'capitol_incendiary_bow' || victim.weaponId === 'capitol_explosive_arrow' || victim.str + victim.dex >= 6) {
      sys.capitolMuttsSlain = (sys.capitolMuttsSlain ?? 0) + 2;
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `SEWER LIZARD MUTTS REPELLED! Hissing voices echo through the Transfer Tunnels as pale bipedal Lizard Mutts lunge at ${victim.name}, who blasts them back into the dark water!`,
        involvedIds: [victim.id],
      });
    } else if (rng() < 0.34 && living.length > 2) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: 'forest',
        text: `SEWER LIZARD MUTT AMBUSH! Whispering ${victim.name}’s name in the pitch-black Transfer Tunnels, a pack of pale Lizard Mutts drags ${victim.name} under the crimson water!`,
        involvedIds: [victim.id],
        diedIds: [victim.id],
      });
      killTributeCb(victim, 'a pack of whispering Capitol Sewer Lizard Mutts', null, logs);
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: 'forest',
        text: `LIZARD MUTT SLASH! ${victim.name} barely escapes a whispering Lizard Mutt pack in the Transfer Tunnels, clambering up an iron ladder with deep claw gashes!`,
        involvedIds: [victim.id],
      });
      injureCb(victim, 'mutt claw laceration');
    }
    refreshTagsCb(victim);
  }

  // 5. Peacekeeper Hovercraft Sweep & Silver Parachute Double-Wave Bombing
  if (rng() < 0.24 && living.length > 2) {
    const target = pick(living, rng);
    const tbs = ensureBiome(target);
    if (tbs.capitolHasDisguise || target.armorId === 'capitol_disguise_cloak') {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `DISGUISE BYPASS: Blending into a column of fleeing Capitol citizens in ${locLabel(state, target.location)}, ${target.name} slips cleanly past a low-flying Peacekeeper Hovercraft searchlight!`,
        involvedIds: [target.id],
      });
    } else if (rng() < 0.24) {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: target.location,
        text: `SILVER PARACHUTE DOUBLE-WAVE! Shimmering silver parachutes drift over ${locLabel(state, target.location)} — ${target.name} is caught in the devastating second detonation wave!`,
        involvedIds: [target.id],
        diedIds: [target.id],
      });
      killTributeCb(target, 'a Capitol Silver Parachute double-wave blast', null, logs);
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: target.location,
        text: `PEACEKEEPER HOVERCRAFT SWEEP: White armored Peacekeepers strafe ${locLabel(state, target.location)}, grazing ${target.name} as they dive through a shattered storefront!`,
        involvedIds: [target.id],
      });
      injureCb(target, 'hovercraft gunfire graze');
    }
  }
}

/**
 * Helper to record an enemy kill (Capitol Soldier or Capitol Mutt) on a tribute's career stats.
 */
function recordSiegeEnemyKill(t: TributeState, kind: 'soldier' | 'mutt', count = 1): void {
  const bs = ensureBiome(t);
  t.randomEnemyKills = (t.randomEnemyKills ?? 0) + count;
  if (!t.randomEnemyKillsByType) t.randomEnemyKillsByType = {};
  if (kind === 'soldier') {
    bs.capitolPeacekeeperKills = (bs.capitolPeacekeeperKills ?? 0) + count;
    t.randomEnemyKillsByType['Capitol Peacekeeper'] =
      (t.randomEnemyKillsByType['Capitol Peacekeeper'] ?? 0) + count;
  } else {
    bs.capitolMuttKills = (bs.capitolMuttKills ?? 0) + count;
    t.randomEnemyKillsByType['Capitol Mutt'] =
      (t.randomEnemyKillsByType['Capitol Mutt'] ?? 0) + count;
  }
}

/**
 * UNIQUE STORY MODE: Co-Op "Storm President Snow's Mansion" Rebellion Siege!
 * - All tributes deploy in Pod-Mined Marble Boulevards (`field`) with stat/trait-based Rebel Roles.
 * - Field Medics carry bandages, ointment, antibiotics, and antipsychotics to keep the squad steady.
 * - Actual fireteams fight mostly Capitol Soldiers (~75%+) and also Capitol Mutts (~25%) using real weapons,
 *   armor, stats, roles, and teamwork.
 * - Grudges & early non-lethal brawls degrade squad cohesion (weaker combat teamwork & worse trap rescues);
 *   real injurious/lethal betrayals only erupt after heavy built-up grudges & repeated incidents.
 * - Obstacles scale linearly with squad size so Capitol wins ~20% across 12, 24, 36, and 48+ rosters!
 */
function runCapitolSiegeCoopPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void,
  injureCb: (victim: TributeState, causeDesc: string) => void,
  refreshTagsCb: (t: TributeState) => void
): void {
  const sys = state.biomeSystemState ?? (state.biomeSystemState = {});
  if (!sys.capitolSiegeStage || !sys.capitolDefenseIntensity) {
    initCapitolSiegeState(state, rng);
  }
  if (sys.capitolSiegeCompleted) return;

  const stageNum = (sys.capitolSiegeStage ?? 1) as 1 | 2 | 3 | 4 | 5;
  const stageDef = CAPITOL_SIEGE_STAGES[stageNum - 1];
  const intensity = sys.capitolDefenseIntensity ?? 1.0;

  // Ensure all living rebels have roles & move together into the active Siege Stage sector
  const unassigned = living.filter((t) => !t.biomeState?.capitolRole);
  if (unassigned.length > 0) {
    assignCapitolSiegeRoles(state, unassigned, rng, refreshTagsCb);
  }
  for (const t of living) {
    t.location = stageDef.loc;
    if (t.treatedFood < 1 && rng() < 0.5) t.treatedFood += 1;
    if (t.treatedWater < 1 && rng() < 0.5) t.treatedWater += 1;
  }

  // -------------------------------------------------------------------------
  // 1. FIELD MEDIC TRIAGE (Wounds + Antipsychotics for mentally shaken allies)
  // -------------------------------------------------------------------------
  const aliveMedics = living.filter((t) => t.alive && t.biomeState?.capitolRole === 'medic');
  if (aliveMedics.length > 0) {
    // 1a. Antipsychotic stabilization for insane or stressed squadmates
    for (const medic of aliveMedics) {
      if (medic.antipsychotics <= 0) continue;
      const shaken = living.find(
        (a) =>
          a.alive &&
          (a.criticalInjuries.some((ci) => ci.kind === 'insanity') ||
            a.insanityPoints >= Math.max(2, a.insanityThreshold - 1))
      );
      if (shaken) {
        medic.antipsychotics = Math.max(0, medic.antipsychotics - 1);
        shaken.criticalInjuries = shaken.criticalInjuries.filter((ci) => ci.kind !== 'insanity');
        shaken.insanityPoints = Math.max(0, shaken.insanityPoints - 3);
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          text: `FIELD MEDIC STABILIZATION: ${medic.name} pulls antipsychotics from their District 13 med-kit and steadies ${shaken.name === medic.name ? 'themselves' : shaken.name}, pulling them back from combat shock before the next push!`,
          involvedIds: shaken.id === medic.id ? [medic.id] : [medic.id, shaken.id],
        });
      }
    }
    // 1b. Wound triage
    for (const medic of aliveMedics) {
      if (medic.bandages <= 0 && medic.ointment <= 0 && medic.antibiotics <= 0) continue;
      const patient = living.find(
        (a) => a.alive && a.criticalInjuries.some((ci) => ci.kind !== 'insanity')
      );
      if (patient && rng() < 0.72) {
        const idx = patient.criticalInjuries.findIndex((ci) => ci.kind !== 'insanity');
        if (idx !== -1) {
          const inj = patient.criticalInjuries[idx];
          if (inj.kind === 'infection' && medic.antibiotics > 0) {
            medic.antibiotics -= 1;
            patient.criticalInjuries.splice(idx, 1);
          } else if (medic.bandages > 0) {
            medic.bandages -= 1;
            patient.criticalInjuries.splice(idx, 1);
          } else if (medic.ointment > 0) {
            medic.ointment -= 1;
            patient.criticalInjuries.splice(idx, 1);
          }
          logs.push({
            id: makeEntryId(),
            category: 'medical',
            text: `REBEL FIELD TRIAGE: Field Medic ${medic.name} patches up ${patient.name === medic.name ? 'their own wounds' : patient.name} under marble cover in ${stageDef.title}, keeping them combat-ready!`,
            involvedIds: patient.id === medic.id ? [medic.id] : [medic.id, patient.id],
          });
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 2. HOLO-MAP SYNC, TIGRIS'S SAFE HOUSE & REBELLION SUPPLY DROPS
  // -------------------------------------------------------------------------
  const holoHolders = living.filter((t) => t.alive && t.biomeState?.hasHolo);
  const desiredHolos = living.length >= 16 ? 2 : 1;
  if (holoHolders.length < desiredHolos && rng() < (holoHolders.length === 0 ? 0.65 : 0.35)) {
    const candidates = living.filter((t) => t.alive && !t.biomeState?.hasHolo);
    if (candidates.length > 0) {
      const sapper =
        candidates.find((t) => t.biomeState?.capitolRole === 'engineer') ??
        candidates.find((t) => t.int >= 2) ??
        pick(candidates, rng);
      ensureBiome(sapper).hasHolo = true;
      ensureBiome(sapper).capitolHasNightlock = true;
      refreshTagsCb(sapper);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `STAR SQUAD HOLO SYNC: ${sapper.name} boots up a salvaged Rebel Holo-Map in ${stageDef.title}, illuminating the Capitol’s recessed Gamemaker Pods for the strike force!`,
        involvedIds: [sapper.id],
      });
    }
  }

  if (stageNum === 4 && !sys.capitolTigrisFound && rng() < 0.65) {
    sys.capitolTigrisFound = true;
    const healedTributes: TributeState[] = [];
    for (const t of living) {
      if (!t.alive) continue;
      const bs = ensureBiome(t);
      bs.capitolVisitedTigris = true;
      bs.capitolHasDisguise = true;
      if (t.criticalInjuries.length > 0) {
        t.criticalInjuries.shift();
        healedTributes.push(t);
      }
      refreshTagsCb(t);
    }
    logs.push({
      id: makeEntryId(),
      category: 'medical',
      locationId: stageDef.loc,
      text: `TIGRIS’S UNDERGROUND SAFE HOUSE! Ducking into a shadowed fur-shop cellar off the refugee avenues, the Rebel Strike Force receives shelter from Tigris — donning Capitol Disguise Cloaks${healedTributes.length > 0 ? ` and patching up ${formatNameListShort(healedTributes.map((h) => h.name), healedTributes.length)}` : ''} before the final push on City Circle!`,
      involvedIds: healedTributes.map((h) => h.id),
    });
  }

  // District 13 Rebellion Supply Drop & Propo Rally (boosted by Propo Officers!)
  const alivePropos = living.filter((t) => t.alive && t.biomeState?.capitolRole === 'propo');
  const dropChance = (!isNight ? 0.38 : 0.16) + Math.min(0.18, alivePropos.length * 0.08);
  if (rng() < dropChance) {
    const hero = alivePropos.length > 0 && rng() < 0.65 ? pick(alivePropos, rng) : pick(living, rng);
    const hbs = ensureBiome(hero);
    hbs.capitolPropoHeroism = (hbs.capitolPropoHeroism ?? 0) + 1;
    // Upgrade gear or resupply Field Medics with antipsychotics/bandages
    const lowMedic = aliveMedics.find((m) => m.bandages < 2 || m.antipsychotics < 1);
    if (lowMedic && rng() < 0.45) {
      lowMedic.bandages += 2;
      lowMedic.antipsychotics += 1;
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `REBELLION SUPPLY DROP: Guided in by ${hero.name}’s District 13 Propo broadcast, a stealth Rebel crate lands in ${stageDef.title} — resupplying Field Medic ${lowMedic.name} with fresh trauma bandages and antipsychotics!`,
        involvedIds: hero.id === lowMedic.id ? [hero.id] : [hero.id, lowMedic.id],
      });
    } else {
      const targetEquip =
        living.find((t) => t.alive && (t.weaponId === 'fists' || (WEAPONS[t.weaponId]?.tier ?? 0) < 3)) ?? hero;
      if (targetEquip.weaponId === 'fists' || (WEAPONS[targetEquip.weaponId]?.tier ?? 0) < 3) {
        targetEquip.weaponId = rng() < 0.5 ? 'capitol_explosive_arrow' : 'capitol_rebel_carbine';
      }
      if (targetEquip.armorId === 'none' || targetEquip.armorId === 'capitol_padded_parka') {
        if (ARMORS['capitol_rebel_vest']) targetEquip.armorId = 'capitol_rebel_vest';
      }
      refreshTagsCb(targetEquip);
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        text: `REBELLION SUPPLY DROP: ${hero.name} beams a defiant District 13 Propo signal across Panem, bringing down a Rebel munitions drop in ${stageDef.title} that outfits ${targetEquip.name} with fresh combat gear!`,
        involvedIds: hero.id === targetEquip.id ? [hero.id] : [hero.id, targetEquip.id],
      });
    }
    // Propo Officers also cool down squad friction!
    if ((sys.capitolSquadFriction ?? 0) > 0 && alivePropos.length > 0) {
      const calmed = Math.min(sys.capitolSquadFriction ?? 0, 9);
      sys.capitolSquadFriction = Math.max(0, (sys.capitolSquadFriction ?? 0) - calmed);
    }
    refreshTagsCb(hero);
  }

  // -------------------------------------------------------------------------
  // 3. SQUAD GRUDGES, NON-LETHAL FRICTION BRAWLS & RARE ESCALATED BETRAYALS
  // -------------------------------------------------------------------------
  const aliveForFriction = living.filter((t) => t.alive);
  if (aliveForFriction.length >= 2) {
    // 3a. Chance to spark a new grudge from siege stress / ideological clash
    if (rng() < 0.30) {
      const a = pick(aliveForFriction, rng);
      const candidates = aliveForFriction.filter((b) => b.id !== a.id);
      const b =
        candidates.find((c) => c.morality !== a.morality && !hasGrudgeBetween(a, c)) ??
        pick(candidates, rng);
      if (b) {
        const sparkReason = pick(
          [
            'reckless crossfire near-miss',
            'heated argument over advancing into a pod zone',
            'blaming each other for a fallen comrade',
            'bitter mistrust over Rebel orders',
          ],
          rng
        );
        addSiegeGrudge(a, b, sparkReason);
        addSiegeGrudge(b, a, sparkReason);
        sys.capitolSquadFriction = Math.min(100, (sys.capitolSquadFriction ?? 0) + 5);
      }
    }

    // Find all living hating pairs in the squad
    const hatingPairs: [TributeState, TributeState][] = [];
    for (let i = 0; i < aliveForFriction.length; i++) {
      for (let j = i + 1; j < aliveForFriction.length; j++) {
        if (hasGrudgeBetween(aliveForFriction[i], aliveForFriction[j])) {
          hatingPairs.push([aliveForFriction[i], aliveForFriction[j]]);
        }
      }
    }

    if (hatingPairs.length > 0 && rng() < 0.44) {
      const [tA, tB] = pick(hatingPairs, rng);
      const priorIncidents = getPairIncidents(tA, tB);
      const totalGrudgesBetween =
        tA.hatedTributes.filter((h) => h.targetId === tB.id).length +
        tB.hatedTributes.filter((h) => h.targetId === tA.id).length;
      const currentFriction = sys.capitolSquadFriction ?? 0;

      // Actual injurious or lethal betrayal ONLY after heavy built-up grudges & multiple prior incidents!
      const canEscalate =
        priorIncidents >= 3 ||
        (priorIncidents >= 2 && totalGrudgesBetween >= 3 && currentFriction >= 42);

      if (canEscalate && rng() < 0.30) {
        // Rare Escalated Betrayal / Real Fight!
        incrementPairIncidents(tA, tB, 1);
        sys.capitolEscalatedBetrayals = (sys.capitolEscalatedBetrayals ?? 0) + 1;
        sys.capitolSquadFriction = Math.min(100, currentFriction + 18);

        const powerA = tA.str + tA.dex + (WEAPONS[tA.weaponId]?.tier ?? 0) + rng() * 3;
        const powerB = tB.str + tB.dex + (WEAPONS[tB.weaponId]?.tier ?? 0) + rng() * 3;
        const aggressor = powerA >= powerB ? tA : tB;
        const victim = aggressor.id === tA.id ? tB : tA;

        if (rng() < 0.45 && aliveForFriction.length > 2) {
          // Lethal betrayal after long-simmering hatred
          logs.push({
            id: makeEntryId(),
            category: 'betrayal',
            locationId: stageDef.loc,
            text: `REBEL SQUAD BETRAYAL! After ${priorIncidents} bitter clashes and boiling hatred, ${aggressor.name} snaps in ${stageDef.title} and shoves ${victim.name} straight into an active Capitol kill-zone — leaving ${victim.name} dead as squad cohesion shatters!`,
            involvedIds: [aggressor.id, victim.id],
            diedIds: [victim.id],
            betrayerIds: [aggressor.id],
          });
          killTributeCb(victim, `a brutal squad betrayal by ${aggressor.name} in ${stageDef.title}`, aggressor.id, logs);
        } else {
          // Injurious escalated fight
          injureCb(victim, 'brawl laceration');
          const hateEntries = [
            ...aggressor.hatedTributes.filter((h) => h.targetId === victim.id),
            ...victim.hatedTributes.filter((h) => h.targetId === aggressor.id),
          ];
          const isFreshHate =
            hateEntries.length > 0 &&
            hateEntries.every((h) => h.createdDay !== undefined && h.createdDay >= state.dayNumber);
          logs.push({
            id: makeEntryId(),
            category: 'betrayal',
            locationId: stageDef.loc,
            text: `ESCALATED SQUAD CLASH! ${isFreshHate ? 'Freshly ignited bad blood' : 'Long-simmering hatred'} boils over in ${stageDef.title} as ${aggressor.name} turns a weapon on ${victim.name}, leaving ${victim.name} bleeding before teammates rip them apart!`,
            involvedIds: [aggressor.id, victim.id],
            betrayerIds: [aggressor.id],
          });
        }
      } else {
        // Standard Capitol Siege Betrayal/Friction: NON-LETHAL brawl — NEITHER dies or takes an injury!
        const nextInc = incrementPairIncidents(tA, tB, 1);
        sys.capitolSquadBrawlCount = (sys.capitolSquadBrawlCount ?? 0) + 1;
        sys.capitolSquadFriction = Math.min(100, currentFriction + 10 + Math.floor(rng() * 5));
        const peacekeeperPuller = aliveForFriction.find(
          (m) => m.id !== tA.id && m.id !== tB.id && (m.biomeState?.capitolRole === 'propo' || m.morality === 'good')
        );
        const pullerNote = peacekeeperPuller
          ? ` before ${peacekeeperPuller.name} steps between them and breaks it up`
          : ' before nearby rebels haul them apart';
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `SQUAD FRICTION BRAWL (Incident #${nextInc}): Old grudges flare in ${stageDef.title} as ${tA.name} and ${tB.name} throw punches and shove each other into the rubble${pullerNote}. Neither is injured, but trust and teamwork across the Rebel Strike Force drop sharply!`,
          involvedIds: peacekeeperPuller ? [tA.id, tB.id, peacekeeperPuller.id] : [tA.id, tB.id],
        });
      }
    }
  }

  // Cohesion degradation from accumulated friction (0 = seamless teamwork, 1 = fractured squad)
  const frictionScore = sys.capitolSquadFriction ?? 0;
  const frictionFactor = Math.min(1, frictionScore / 100);

  // =========================================================================
  // 4. REAL FIRETEAM COMBAT VS CAPITOL SOLDIERS (~75%+) & CAPITOL MUTTS (~25%)
  //    + ROSTER-SCALED POD GAUNTLET (Calibrated for ~20% Capitol win rate at all N!)
  // =========================================================================
  const aliveNow = living.filter((t) => t.alive);
  if (aliveNow.length === 0) return;

  const startN = Math.max(6, sys.capitolInitialRosterCount ?? aliveNow.length);
  const hasSquadHolo = aliveNow.some((t) => t.biomeState?.hasHolo);
  const hasDisguise = aliveNow.some((t) => t.biomeState?.capitolHasDisguise);
  const engineerCount = aliveNow.filter((t) => t.biomeState?.capitolRole === 'engineer').length;
  const isIronRing = intensity >= 1.55;

  // Number of active combatants scales linearly with CURRENT living squad size
  const rawActive = isIronRing
    ? aliveNow.length *
      (stageNum <= 2 ? 0.30 : stageNum === 3 ? 0.36 : stageNum === 4 ? 0.48 : 0.62)
    : aliveNow.length * (0.28 + (intensity - 0.72) * 0.14);
  const activeCount = Math.max(
    1,
    Math.min(aliveNow.length, Math.floor(rawActive) + (rng() < rawActive % 1 ? 1 : 0))
  );

  const shuffled = [...aliveNow].sort(() => rng() - 0.5);
  const activeRebels = shuffled.slice(0, activeCount);

  // Split into Fireteam Combat engagements vs Pod-Zone hazards (governed by capitolPodDensity)
  const siegePodDensity = state.config.capitolPodDensity ?? 'standard';
  const combatRatio = siegePodDensity === 'low' ? 0.82 : siegePodDensity === 'gauntlet' ? 0.48 : 0.68;
  const combatSplit = Math.max(1, Math.round(activeRebels.length * combatRatio));
  const combatRebels = activeRebels.slice(0, combatSplit);
  const podRebels = activeRebels.slice(combatSplit);

  const holoMitigation = hasSquadHolo ? 0.055 : 0;
  const disguiseMitigation = hasDisguise && stageNum >= 4 ? 0.045 : 0;
  const stageEscalation = (stageNum - 1) * 0.036;
  // Friction directly worsens lethality during team firefights & cuts rescue chances!
  const frictionLethalPenalty = frictionFactor * 0.14;

  let phaseKills = 0;
  let phaseClears = 0;

  // 4A. Group combatRebels into real Fireteams of 2-3 (or solo if only 1)
  const fireteams: TributeState[][] = [];
  let cursor = 0;
  while (cursor < combatRebels.length) {
    const rem = combatRebels.length - cursor;
    const size = rem >= 4 ? (rng() < 0.5 ? 3 : 2) : rem;
    fireteams.push(combatRebels.slice(cursor, cursor + size));
    cursor += size;
  }

  for (const team of fireteams) {
    const aliveMembers = team.filter((m) => m.alive);
    if (aliveMembers.length === 0) continue;

    // Roll whether this fireteam faces Capitol Soldiers (~75-85% outside sewers) or Capitol Mutts (~20-25% overall)
    const isMuttFight = rng() < stageDef.muttWeight;
    const enemyUnit = isMuttFight ? pick(stageDef.muttUnits, rng) : pick(stageDef.soldierUnits, rng);

    // Check internal fireteam hostility (even worse cohesion if hating teammates are paired together!)
    let pairFrictionExtra = 0;
    for (let i = 0; i < aliveMembers.length; i++) {
      for (let j = i + 1; j < aliveMembers.length; j++) {
        if (hasGrudgeBetween(aliveMembers[i], aliveMembers[j])) {
          pairFrictionExtra += 0.09;
        }
      }
    }

    // Compute real fireteam combat power from stats, weapons, armor, roles, and teamwork
    let avgCombatScore = 0;
    for (const m of aliveMembers) {
      const wepTier = WEAPONS[m.weaponId]?.tier ?? 0;
      const armTier = ARMORS[m.armorId]?.tier ?? 0;
      const roleMeta = m.biomeState?.capitolRole ? CAPITOL_ROLE_META[m.biomeState.capitolRole] : null;
      avgCombatScore +=
        (m.str + m.dex) * 0.45 +
        m.int * 0.25 +
        wepTier * 0.8 +
        armTier * 0.65 +
        (roleMeta?.combatBonus ?? 0.6);
    }
    avgCombatScore /= aliveMembers.length;
    // Teamwork synergy bonus for multi-rebel fireteams — eroded by squad friction!
    const teamworkEdge =
      aliveMembers.length > 1
        ? (0.065 * Math.min(2, aliveMembers.length - 1)) * (1 - frictionFactor * 0.85)
        : 0;
    const combatEdge = avgCombatScore * 0.012 + teamworkEdge;

    // Resolve each member's combat exchange in the firefight
    const fallenInFight: TributeState[] = [];
    const woundedInFight: TributeState[] = [];
    const killersInFight: TributeState[] = [];
    let holoUsedHere = false;

    for (const member of aliveMembers) {
      if (!member.alive) continue;
      const mbs = ensureBiome(member);
      const baseLethal = isIronRing
        ? (stageNum <= 2 ? 0.30 : stageNum === 3 ? 0.42 : stageNum === 4 ? 0.56 : 0.74) +
          (intensity - 1.55) * 0.24 -
          combatEdge * 0.55 +
          frictionLethalPenalty * 0.6 +
          pairFrictionExtra * 0.5
        : 0.27 +
          stageEscalation +
          (intensity - 0.85) * 0.20 -
          holoMitigation -
          disguiseMitigation -
          combatEdge +
          frictionLethalPenalty +
          pairFrictionExtra;

      const lethalChance = Math.max(0.06, Math.min(0.86, baseLethal));
      const roll = rng();

      // Heroic "Nightlock, Nightlock, Nightlock" Holo Self-Destruct save!
      if (
        !holoUsedHere &&
        roll < lethalChance &&
        mbs.hasHolo &&
        (stageNum === 3 || stageNum === 5) &&
        rng() < 0.68
      ) {
        holoUsedHere = true;
        mbs.hasHolo = false;
        sys.capitolHoloSelfDestructs = (sys.capitolHoloSelfDestructs ?? 0) + 1;
        const blastKills = 3 + Math.floor(rng() * 3);
        if (isMuttFight) {
          sys.capitolMuttsSlain = (sys.capitolMuttsSlain ?? 0) + blastKills;
          recordSiegeEnemyKill(member, 'mutt', blastKills);
        } else {
          sys.capitolPeacekeepersDefeated = (sys.capitolPeacekeepersDefeated ?? 0) + blastKills;
          recordSiegeEnemyKill(member, 'soldier', blastKills);
        }
        phaseClears += 2;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `"NIGHTLOCK, NIGHTLOCK, NIGHTLOCK!" Pinned down by ${enemyUnit} in ${stageDef.title}, ${member.name} triggers the Rebel Holo self-destruct and hurls it into the charging ${isMuttFight ? 'pack' : 'squad'} — wiping out ${blastKills} ${isMuttFight ? 'mutts' : 'Peacekeepers'} and saving the fireteam!`,
          involvedIds: aliveMembers.map((x) => x.id),
        });
        refreshTagsCb(member);
        break; // Fireteam survives the ambush!
      }

      if (roll < lethalChance) {
        // Fireteam covering-fire rescue (sharply weakened by squad friction / internal grudges!)
        const coverAllies = !isIronRing
          ? aliveMembers.filter(
              (a) =>
                a.alive &&
                a.id !== member.id &&
                !fallenInFight.includes(a) &&
                !hasGrudgeBetween(a, member)
            )
          : [];
        const baseCoverChance =
          0.22 +
          (coverAllies.some((a) => a.biomeState?.capitolRole === 'vanguard') ? 0.08 : 0);
        const effectiveCoverChance = baseCoverChance * (1 - 0.72 * frictionFactor);
        if (coverAllies.length > 0 && rng() < effectiveCoverChance) {
          const saver = pick(coverAllies, rng);
          injureCb(member, isMuttFight ? 'mutt claw gash' : 'Peacekeeper gunfire wound');
          woundedInFight.push(member);
          killersInFight.push(saver);
          recordSiegeEnemyKill(saver, isMuttFight ? 'mutt' : 'soldier', 1);
          if (isMuttFight) sys.capitolMuttsSlain = (sys.capitolMuttsSlain ?? 0) + 1;
          else sys.capitolPeacekeepersDefeated = (sys.capitolPeacekeepersDefeated ?? 0) + 1;
          phaseClears += 1;
        } else {
          phaseKills++;
          fallenInFight.push(member);
        }
      } else if (roll < lethalChance + 0.24) {
        injureCb(member, isMuttFight ? 'mutt bite laceration' : 'ricochet shrapnel wound');
        woundedInFight.push(member);
        killersInFight.push(member);
        recordSiegeEnemyKill(member, isMuttFight ? 'mutt' : 'soldier', 1);
        if (isMuttFight) sys.capitolMuttsSlain = (sys.capitolMuttsSlain ?? 0) + 1;
        else sys.capitolPeacekeepersDefeated = (sys.capitolPeacekeepersDefeated ?? 0) + 1;
        phaseClears += 1;
      } else {
        const enemiesDowned = member.biomeState?.capitolRole === 'vanguard' || member.biomeState?.capitolRole === 'scout' ? 2 : 1;
        killersInFight.push(member);
        recordSiegeEnemyKill(member, isMuttFight ? 'mutt' : 'soldier', enemiesDowned);
        if (isMuttFight) sys.capitolMuttsSlain = (sys.capitolMuttsSlain ?? 0) + enemiesDowned;
        else sys.capitolPeacekeepersDefeated = (sys.capitolPeacekeepersDefeated ?? 0) + enemiesDowned;
        phaseClears += 1;
      }
      refreshTagsCb(member);
    }

    // Log a vivid fireteam combat summary for this engagement BEFORE killTributeCb so
    // fallen members keep their Rebel team color on the log while diedIds & snapshot mark them dead.
    if (!holoUsedHere) {
      const teamLabel = formatNameListShort(aliveMembers.map((m) => m.name), aliveMembers.length);
      const leadWeapon = WEAPONS[aliveMembers[0].weaponId]?.name ?? 'rebel munitions';
      const frictionNote =
        pairFrictionExtra > 0 || frictionScore >= 35
          ? ' Internal squad friction and grudges fracture their covering fire!'
          : '';
      const fallenIds = fallenInFight.map((f) => f.id);

      if (fallenInFight.length > 0 && killersInFight.length > 0) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: stageDef.loc,
          text: `STAGE ${stageNum} FIREFIGHT vs ${enemyUnit.toUpperCase()}: ${teamLabel} clash head-on with ${enemyUnit} in ${stageDef.title} using ${leadWeapon}! ${formatNameListShort(fallenInFight.map((f) => f.name), fallenInFight.length)} ${fallenInFight.length === 1 ? 'falls' : 'fall'} in the brutal exchange before ${formatNameListShort(Array.from(new Set(killersInFight.map((k) => k.name))), killersInFight.length)} gun down the remaining ${isMuttFight ? 'mutts' : 'Capitol soldiers'}.${frictionNote}`,
          involvedIds: aliveMembers.map((m) => m.id),
          diedIds: fallenIds,
        });
      } else if (fallenInFight.length > 0) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: stageDef.loc,
          text: `STAGE ${stageNum} AMBUSH BY ${enemyUnit.toUpperCase()}: ${enemyUnit} overwhelm ${teamLabel} in ${stageDef.title}, cutting down ${formatNameListShort(fallenInFight.map((f) => f.name), fallenInFight.length)}!${frictionNote}`,
          involvedIds: aliveMembers.map((m) => m.id),
          diedIds: fallenIds,
        });
      } else if (woundedInFight.length > 0) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: stageDef.loc,
          text: `FIRETEAM SKIRMISH vs ${enemyUnit.toUpperCase()}: ${teamLabel} trade heavy fire with ${enemyUnit} in ${stageDef.title} — ${formatNameListShort(woundedInFight.map((w) => w.name), woundedInFight.length)} ${woundedInFight.length === 1 ? 'takes' : 'take'} hits, yet the squad drives the ${isMuttFight ? 'mutt pack' : 'Peacekeepers'} back!`,
          involvedIds: aliveMembers.map((m) => m.id),
        });
      } else if (fireteams.length <= 3 || rng() < 0.65) {
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: stageDef.loc,
          text: `REBEL FIRETEAM VICTORY vs ${enemyUnit.toUpperCase()}: Moving in tight formation with ${leadWeapon}, ${teamLabel} outflank and eliminate a detachment of ${enemyUnit} in ${stageDef.title}!`,
          involvedIds: aliveMembers.map((m) => m.id),
        });
      }

      for (const fallen of fallenInFight) {
        if (fallen.alive) {
          killTributeCb(fallen, `${enemyUnit} in ${stageDef.title}`, null, logs);
        }
      }
    }
  }

  // 4B. Pod-Zone & Trap Gauntlet (Pod Sappers shine here; high friction ruins trap rescues!)
  for (const rebel of podRebels) {
    if (!rebel.alive) continue;
    const rbs = ensureBiome(rebel);
    const podName = pick(stageDef.podPool, rng);
    const roleMeta = rbs.capitolRole ? CAPITOL_ROLE_META[rbs.capitolRole] : null;
    const podSkill = (rebel.dex + rebel.int) * 0.015 + (roleMeta?.podBonus ?? 0) + (rbs.hasHolo ? 0.14 : 0);

    const basePodLethal = isIronRing
      ? (stageNum <= 2 ? 0.30 : stageNum === 3 ? 0.40 : stageNum === 4 ? 0.54 : 0.72) +
        (intensity - 1.55) * 0.24 -
        podSkill * 0.5
      : 0.26 + stageEscalation + (intensity - 0.85) * 0.18 - holoMitigation - podSkill + frictionLethalPenalty * 0.8;

    const podLethal = Math.max(0.06, Math.min(0.84, basePodLethal));
    const roll = rng();

    if (roll < podLethal) {
      // Trap Rescue roll — Engineers & brave allies help, but squad friction sharply degrades saves!
      const potentialRescuers = !isIronRing
        ? aliveNow.filter((a) => a.alive && a.id !== rebel.id)
        : [];
      const friendlyRescuers = potentialRescuers.filter((a) => !hasGrudgeBetween(a, rebel));
      const baseRescueProb =
        0.24 +
        (engineerCount > 0 ? 0.08 : 0) +
        (friendlyRescuers.some((a) => a.courage === 'brave') ? 0.06 : 0);
      const effectiveRescueProb = baseRescueProb * (1 - 0.74 * frictionFactor);

      if (friendlyRescuers.length > 0 && rng() < effectiveRescueProb) {
        const rescuer =
          friendlyRescuers.find((a) => a.biomeState?.capitolRole === 'engineer' || a.courage === 'brave') ??
          pick(friendlyRescuers, rng);
        injureCb(rebel, 'pod shrapnel graze');
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          locationId: stageDef.loc,
          text: `TRAP RESCUE! ${rescuer.name} lunges forward and tackles ${rebel.name} clear of a triggered ${podName} in ${stageDef.title}, dragging them behind marble cover alive!`,
          involvedIds: [rescuer.id, rebel.id],
        });
      } else {
        phaseKills++;
        const frictionFailedSave =
          !isIronRing && frictionScore >= 30 && potentialRescuers.length > 0 && rng() < 0.55;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: stageDef.loc,
          text: frictionFailedSave
            ? `STAGE ${stageNum} POD CASUALTY [${podName.toUpperCase()}]: Distrust and hesitation stall the fractured squad in ${stageDef.title} — nobody pulls ${rebel.name} clear in time as a hidden ${podName} erupts!`
            : `STAGE ${stageNum} POD CASUALTY [${podName.toUpperCase()}]: ${rebel.name} is caught when a recessed ${podName} erupts across ${stageDef.title}!`,
          involvedIds: [rebel.id],
          diedIds: [rebel.id],
        });
        killTributeCb(rebel, `a Capitol ${podName} in ${stageDef.title}`, null, logs);
      }
    } else {
      phaseClears += 1;
      rbs.capitolPodDisarms = (rbs.capitolPodDisarms ?? 0) + 1;
      sys.capitolPodsCleared = (sys.capitolPodsCleared ?? 0) + 1;
      if (podRebels.length <= 3 || rng() < 0.45) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          text:
            rbs.capitolRole === 'engineer'
              ? `POD SAPPER DISARM: Engineer ${rebel.name} spots a hidden ${podName} in ${stageDef.title} and safely detonates it from cover, clearing a path for the strike force!`
              : `POD CLEARED: ${rebel.name} triggers a recessed ${podName} in ${stageDef.title} with rubble from afar and advances unscathed!`,
          involvedIds: [rebel.id],
        });
      }
    }
    refreshTagsCb(rebel);
  }

  // -------------------------------------------------------------------------
  // 5. IRON RING LOCKDOWN ENCIRCLEMENT WAVE (~20% Capitol Victory across all N)
  // -------------------------------------------------------------------------
  const stillAlive = living.filter((t) => t.alive);
  if (isIronRing && stillAlive.length > 0 && stageNum >= 3) {
    const waveFraction = stageNum === 3 ? 0.24 : stageNum === 4 ? 0.54 : 0.96;
    const waveKillProb = stageNum === 3 ? 0.42 : stageNum === 4 ? 0.68 : 0.95;
    const waveTargets = [...stillAlive]
      .sort(() => rng() - 0.5)
      .slice(0, Math.max(1, Math.ceil(stillAlive.length * waveFraction)));
    const waveDeaths: TributeState[] = [];
    let holoShieldSaves = 0;
    const allowWaveHoloSave = stageNum <= 4 || (sys.capitolSiegeProgress ?? 0) < 25;

    for (const wt of waveTargets) {
      if (!wt.alive) continue;
      if (holoShieldSaves > 0) {
        holoShieldSaves--;
        continue;
      }
      const wbs = ensureBiome(wt);
      if (allowWaveHoloSave && wbs.hasHolo && rng() < 0.58) {
        wbs.hasHolo = false;
        sys.capitolHoloSelfDestructs = (sys.capitolHoloSelfDestructs ?? 0) + 1;
        sys.capitolPeacekeepersDefeated = (sys.capitolPeacekeepersDefeated ?? 0) + 4;
        recordSiegeEnemyKill(wt, 'soldier', 4);
        holoShieldSaves = 1;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          text: `"NIGHTLOCK, NIGHTLOCK, NIGHTLOCK!" Pinned inside President Snow’s Iron Ring cordon in ${stageDef.title}, ${wt.name} triggers the Rebel Holo self-destruct and hurls it into the charging ${stageDef.enemyLabel} — buying precious seconds for the Strike Force!`,
          involvedIds: [wt.id],
        });
        refreshTagsCb(wt);
        continue;
      }
      if (rng() < waveKillProb) {
        waveDeaths.push(wt);
      }
    }
    if (waveDeaths.length > 0) {
      const waveDeathNames = formatNameListShort(waveDeaths.map((d) => d.name), waveDeaths.length);
      const waveDeathIds = waveDeaths.map((d) => d.id);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: stageDef.loc,
        text:
          stageNum === 5
            ? `PRESIDENT SNOW’S MANSION LAST STAND! Elite Mansion Guards, City Circle laser turrets, and Silver Parachute barrages rain down on the mansion steps — cutting down ${waveDeaths.length === 1 ? waveDeaths[0].name : `${waveDeaths.length} rebels (${waveDeathNames})`}!`
            : `CAPITOL IRON RING ENCIRCLEMENT! Peacekeeper Hovercraft Marines seal off ${stageDef.title} with overlapping crossfire and Silver Parachute blasts — cutting down ${waveDeaths.length === 1 ? waveDeaths[0].name : `${waveDeaths.length} rebels (${waveDeathNames})`}!`,
        involvedIds: waveDeathIds,
        diedIds: waveDeathIds,
      });
      for (const wd of waveDeaths) {
        if (wd.alive) {
          killTributeCb(wd, `President Snow’s Iron Ring Encirclement in ${stageDef.title}`, null, logs);
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 6. CHECK TOTAL WIPEOUT -> CAPITOL VICTORY OR ADVANCE STAGE
  // -------------------------------------------------------------------------
  const remainingRebels = living.filter((t) => t.alive);
  if (remainingRebels.length === 0) {
    sys.capitolSiegeCompleted = true;
    sys.capitolSiegeOutcome = 'capitol_victory';
    state.gameOver = true;
    state.victorIds = [];
    state.victoryMessage = `THE CAPITOL PREVAILS! Every member of the Rebel Strike Force fell in Stage ${stageNum} (${stageDef.title}) before breaching President Snow’s Mansion. The Capitol’s golden regime endures.`;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `CAPITOL VICTORY — THE REBELLION IS CRUSHED: The final Rebel fighters fall in ${stageDef.title}. Above City Circle, Peacekeeper Hovercraft illuminate President Snow’s untouched white marble mansion.`,
      involvedIds: [],
    });
    return;
  }

  // Breachers/Demolitions speed up stage push; high friction slows coordination
  const breacherCount = remainingRebels.filter((r) => r.biomeState?.capitolRole === 'demolitions').length;
  const breacherBonus = Math.min(8, breacherCount * 2.5);
  const survivalRatio = remainingRebels.length / startN;
  const clearRatio = phaseClears / Math.max(1, activeRebels.length);
  const progressGain = isIronRing
    ? stageNum < 5
      ? Math.round(48 + clearRatio * 18 + rng() * 14)
      : Math.round(15 + clearRatio * 8 + rng() * 8)
    : Math.max(
        22,
        Math.round(38 + clearRatio * 20 + survivalRatio * 10 + breacherBonus - frictionFactor * 8 + rng() * 10)
      );

  sys.capitolSiegeProgress = (sys.capitolSiegeProgress ?? 0) + progressGain;

  if (sys.capitolSiegeProgress >= 100) {
    if (stageNum < 5) {
      const nextStage = (stageNum + 1) as 2 | 3 | 4 | 5;
      const nextDef = CAPITOL_SIEGE_STAGES[nextStage - 1];
      sys.capitolSiegeStage = nextStage;
      sys.capitolSiegeProgress = 0;
      for (const r of remainingRebels) {
        r.location = nextDef.loc;
      }
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: nextDef.loc,
        text: `STAGE ${stageNum} BREACHED! Pushing past the ruins of ${stageDef.title} (${remainingRebels.length} rebels remaining), the Star Squad Strike Force advances into STAGE ${nextStage}/5: ${nextDef.title.toUpperCase()}!`,
        involvedIds: [],
      });
    } else {
      // STAGE 5 BREACHED — PRESIDENT SNOW'S MANSION FALLS -> REBELLION VICTORY!
      sys.capitolSiegeCompleted = true;
      sys.capitolSiegeOutcome = 'rebellion_victory';
      state.gameOver = true;
      state.victorIds = remainingRebels.map((r) => r.id);
      const survNames = remainingRebels.map((r) => r.name);
      state.victoryMessage =
        remainingRebels.length === 1
          ? `REBELLION VICTORY! Lone survivor ${survNames[0]} breached President Snow’s Mansion in City Circle and raised the Mockingjay banner over the fallen Capitol!`
          : remainingRebels.length === 2
          ? `REBELLION VICTORY! Surviving rebels ${survNames[0]} and ${survNames[1]} stormed President Snow’s Mansion together and ended the Capitol’s tyranny!`
          : `REBELLION VICTORY! ${remainingRebels.length} surviving rebels (${formatNameListShort(survNames, survNames.length)}) stormed President Snow’s Mansion together and ended the Capitol’s tyranny!`;
      logs.push({
        id: makeEntryId(),
        category: 'sponsor',
        locationId: 'cornucopia',
        text: `PRESIDENT SNOW’S MANSION BREACHED — REBELLION VICTORY! Shattering the gilded gates of City Circle, ${formatNameListShort(survNames, survNames.length)} storm the Presidential Rose Greenhouse, capture President Snow, and raise the blazing Rebellion banner over the Capitol!`,
        involvedIds: remainingRebels.map((r) => r.id),
        victorIds: remainingRebels.map((r) => r.id),
      });
    }
  } else if (phaseKills > 0 || phaseClears > 0) {
    const cohesionPct = Math.max(0, 100 - Math.round(frictionScore));
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: stageDef.loc,
      text: `CAPITOL SIEGE STATUS [STAGE ${stageNum}/5 — ${stageDef.title}]: ${Math.min(99, sys.capitolSiegeProgress)}% pushed · ${remainingRebels.length}/${startN} rebels standing · Squad Cohesion ${cohesionPct}%.`,
      involvedIds: [],
    });
  }
}

/** Main entry point for The Capitol (Mockingjay) phase logic. */
export function runCapitolPhase(
  state: EngineState,
  living: TributeState[],
  isNight: boolean,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (victim: TributeState, cause: string, killerId: string | null, logs: LogEntry[]) => void,
  injureCb: (victim: TributeState, causeDesc: string) => void,
  refreshTagsCb: (t: TributeState) => void
): void {
  if (state.config.arenaThemeId !== 'capitol_city' || living.length === 0) return;
  if (isCapitolSiegeMode(state)) {
    runCapitolSiegeCoopPhase(state, living, isNight, logs, rng, makeEntryId, killTributeCb, injureCb, refreshTagsCb);
  } else {
    runCapitolStandardPhase(state, living, isNight, logs, rng, makeEntryId, killTributeCb, injureCb, refreshTagsCb);
  }
}

export interface CapitolMapEntity {
  id: string;
  name: string;
  location: LocationId;
  colorHex: string;
  icon: 'army' | 'beast' | 'borg' | 'clone' | 'dino' | 'flood' | 'ghost' | 'giant' | 'krampus' | 'ring';
  detail: string;
}

export function getCapitolMapOverlay(state: EngineState): {
  entities: CapitolMapEntity[];
  sectorBadges: Partial<Record<LocationId, { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[]>>;
  bannerTitle: string;
  bannerDetail: string;
} {
  const sys = state.biomeSystemState ?? {};
  const entities: CapitolMapEntity[] = [];
  const sectorBadges: Partial<Record<LocationId, { label: string; tone: 'danger' | 'warn' | 'info' | 'magic' }[]>> = {};

  const pushBadge = (loc: LocationId, label: string, tone: 'danger' | 'warn' | 'info' | 'magic') => {
    if (!sectorBadges[loc]) sectorBadges[loc] = [];
    sectorBadges[loc]!.push({ label, tone });
  };

  if (isCapitolSiegeMode(state)) {
    const stageNum = (sys.capitolSiegeStage ?? 1) as 1 | 2 | 3 | 4 | 5;
    const stageDef = CAPITOL_SIEGE_STAGES[stageNum - 1];
    pushBadge(stageDef.loc, `SIEGE STAGE ${stageNum}/5 (${Math.min(100, sys.capitolSiegeProgress ?? 0)}%)`, 'magic');
    pushBadge('cornucopia', 'PRESIDENT SNOW’S MANSION', 'danger');
    if (sys.capitolTigrisFound) pushBadge('lake', 'TIGRIS SAFE HOUSE', 'info');

    entities.push({
      id: 'capitol_defense_force',
      name: stageDef.enemyLabel,
      location: stageDef.loc,
      colorHex: '#F43F5E',
      icon: stageNum === 3 ? 'beast' : 'army',
      detail: `Stage ${stageNum}/5 Gauntlet`,
    });

    const livingCount = Object.values(state.tributes).filter((t) => t.alive).length;
    const startN = sys.capitolInitialRosterCount ?? state.tributeOrder.length;
    const cohesionPct = Math.max(0, 100 - Math.round(sys.capitolSquadFriction ?? 0));
    return {
      entities,
      sectorBadges,
      bannerTitle: `Rebellion Siege · Stage ${stageNum}/5: ${stageDef.title}`,
      bannerDetail: `Advance ${Math.min(100, sys.capitolSiegeProgress ?? 0)}% · Rebels: ${livingCount}/${startN} · Cohesion ${cohesionPct}% · Peacekeepers: ${sys.capitolPeacekeepersDefeated ?? 0} · Mutts: ${sys.capitolMuttsSlain ?? 0}`,
    };
  }

  // Standard 76th Games pod overlay
  for (const loc of ALL_LOCATIONS) {
    const hiddenCount = sys.capitolPods?.[loc]?.hidden.length ?? 0;
    if (hiddenCount > 0) {
      pushBadge(loc, `${hiddenCount} ACTIVE POD${hiddenCount === 1 ? '' : 'S'}`, 'danger');
    }
  }
  return {
    entities,
    sectorBadges,
    bannerTitle: `The Capitol (76th Games) · Pods Cleared: ${sys.capitolPodsCleared ?? 0}`,
    bannerDetail: 'Holo-Map Pod Grid, Tigris Safe House, Transfer Lizard Mutts & Peacekeeper Sweeps',
  };
}
