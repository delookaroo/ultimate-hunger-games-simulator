import {
  ARMORS,
  ArenaBiomeSystemState,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  BiomeTributeState,
  BondedCompanionState,
  EngineState,
  LocationId,
  LogEntry,
  PageKind,
  StarWarsVehicleId,
  StarWarsVehicleInstance,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { getPronouns } from './weaponsAndText';
import { isCriticallyIncapacitated, recordRandomEnemyKill } from './injuriesAndNeeds';

export interface StarWarsVehicleDef {
  id: StarWarsVehicleId;
  name: string;
  shortName: string;
  maxCrew: number;
  baseTier: number;
  maxDamage: number;
  hasTurret: boolean;
  isWalker?: boolean;
  isPodracer?: boolean;
  desertBonusLocs?: LocationId[];
  killVerbs: string[];
  woundVerbs: string[];
}

export const STAR_WARS_VEHICLES: Record<StarWarsVehicleId, StarWarsVehicleDef> = {
  speeder_bike: {
    id: 'speeder_bike',
    name: '74-Z Speeder Bike',
    shortName: 'Speeder Bike',
    maxCrew: 1,
    baseTier: 7.2,
    maxDamage: 2,
    hasTurret: false,
    desertBonusLocs: ['forest', 'field'],
    killVerbs: [
      'screams past on a 74-Z Speeder Bike, cutting {victim} down with nose-mounted laser cannon fire',
      'banks the 74-Z Speeder Bike low across the sand and slams straight through {victim} at blinding speed',
    ],
    woundVerbs: [
      'strafe-fires from a 74-Z Speeder Bike, grazing {victim}\'s {bodyPart} with blistering blaster bolts',
      'whips a 74-Z Speeder Bike past {victim}, clipping {victim}\'s {bodyPart} with an outrigger vane',
    ],
  },
  landspeeder: {
    id: 'landspeeder',
    name: 'X-34 Landspeeder',
    shortName: 'Landspeeder',
    maxCrew: 2,
    baseTier: 7.5,
    maxDamage: 3,
    hasTurret: false,
    desertBonusLocs: ['field'],
    killVerbs: [
      'rammed full-throttle across the dunes in an X-34 Landspeeder, running {victim} down in a plume of sand',
      'skims past in an X-34 Landspeeder while blaster fire rakes {victim} off {vPoss} feet for good',
    ],
    woundVerbs: [
      'swerves an X-34 Landspeeder across {victim}\'s flank, battering {victim}\'s {bodyPart} in a spray of hot sand',
      'fires from the open cockpit of an X-34 Landspeeder, scorching {victim}\'s {bodyPart}',
    ],
  },
  sail_skiff: {
    id: 'sail_skiff',
    name: "Jabba's Desert Sail Skiff",
    shortName: 'Sail Skiff',
    maxCrew: 4,
    baseTier: 8.8,
    maxDamage: 4,
    hasTurret: true,
    desertBonusLocs: ['field'],
    killVerbs: [
      'sweeps across the sands aboard a Desert Sail Skiff, blasting {victim} apart with the bow-mounted repeating cannon',
      'crushes {victim} beneath the repulsor hull of a charging Desert Sail Skiff',
    ],
    woundVerbs: [
      'opens up from the deck rail of a Desert Sail Skiff, searing {victim}\'s {bodyPart} with repeating blaster fire',
      'sideswipes {victim} with the boarding plank of a Desert Sail Skiff, smashing {victim}\'s {bodyPart}',
    ],
  },
  podracer: {
    id: 'podracer',
    name: 'Twin-Turbine Scrap Podracer',
    shortName: 'Podracer',
    maxCrew: 1,
    baseTier: 8.6,
    maxDamage: 2,
    hasTurret: false,
    isPodracer: true,
    desertBonusLocs: ['forest', 'field'],
    killVerbs: [
      'thunders through at 700 kph in a Twin-Turbine Podracer, incinerating {victim} inside the roaring plasma energy binder',
      'clips {victim} with a screaming Podracer turbine intake, leaving nothing behind in the dust',
    ],
    woundVerbs: [
      'roars past in a Twin-Turbine Podracer, searing {victim}\'s {bodyPart} with superheated engine exhaust',
      'kicks up a supersonic sand-blast from a Twin-Turbine Podracer that tears into {victim}\'s {bodyPart}',
    ],
  },
  at_st: {
    id: 'at_st',
    name: 'Imperial AT-ST Scout Walker',
    shortName: 'AT-ST Walker',
    maxCrew: 2,
    baseTier: 10.2,
    maxDamage: 5,
    hasTurret: true,
    isWalker: true,
    killVerbs: [
      'stomps forward in an Imperial AT-ST Scout Walker, vaporizing {victim} with twin chin-mounted medium blaster cannons',
      'locks targeting lasers from the AT-ST cockpit and unleashes a concussion-grenade salvo that obliterates {victim}',
    ],
    woundVerbs: [
      'rakes the ground with twin AT-ST chin blasters, blasting scorching shrapnel into {victim}\'s {bodyPart}',
      'shakes the sand with a heavy AT-ST cannon volley that tears open {victim}\'s {bodyPart}',
    ],
  },
};

export const STAR_WARS_LIGHTSABER_IDS = new Set([
  'sw_lightsaber',
  'sw_darksaber',
  'sw_saberstaff',
  'sw_crossguard_saber',
]);

export const STAR_WARS_BLASTER_IDS = new Set([
  'sw_dl44_blaster',
  'sw_amban_disruptor',
  'sw_bowcaster',
  'sw_ee3_carbine',
  'sw_e11_blaster',
  'sw_ion_blaster',
]);

export function isLightsaberWeapon(weaponId?: string | null): boolean {
  return Boolean(weaponId && STAR_WARS_LIGHTSABER_IDS.has(weaponId));
}

export function isEnergyBlasterWeapon(weaponId?: string | null): boolean {
  return Boolean(weaponId && STAR_WARS_BLASTER_IDS.has(weaponId));
}

export function ensureStarWarsSystemState(state: EngineState): ArenaBiomeSystemState {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  if (!sys.swVehicles) sys.swVehicles = {};
  if (!sys.swHangarVehicles) sys.swHangarVehicles = [];
  if (!sys.swBountyTargetIds) sys.swBountyTargetIds = [];
  return sys;
}

export function ensureStarWarsTributeState(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  return getArenaTheme(state.config.arenaThemeId).locationLabels[loc] ?? loc;
}

function formatOxfordNames(names: string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function hasAstromechDroid(t: TributeState): boolean {
  const comps = [
    ...(t.bondedCompanions ?? []),
    ...(t.bondedCompanion ? [t.bondedCompanion] : []),
  ];
  return comps.some(
    (c) => c.active && /astromech|r2|r5|pit droid|droid/i.test(`${c.species} ${c.name}`)
  );
}

const ASTROMECH_NAMES = [
  'R2-D9',
  'R5-K4',
  'BB-7',
  'C1-10P',
  'R4-P8',
  'R3-T2',
  'T3-M6',
  'R2-Q5',
  'BB-9X',
  'R6-V1',
];

function grantAstromechDroidCompanion(t: TributeState, rng: () => number): string {
  const name = ASTROMECH_NAMES[Math.floor(rng() * ASTROMECH_NAMES.length)];
  const droid: BondedCompanionState = {
    id: `sw_droid_${t.id}_${Date.now().toString(36)}_${Math.floor(rng() * 1e4)}`,
    name,
    species: 'Astromech Droid',
    active: true,
    needsFood: false,
    isMechanical: true,
    baseCombatScore: 3,
    huntingBonus: 0.24,
    attackStyle: 'electro_prod',
    nightsUnfed: 0,
    bandagedTrustBonus: 0,
    injuries: [],
    warnedAmbushes: 0,
    savedOwnerOnce: false,
    ownerId: t.id,
    status: 'active',
  };
  if (!t.bondedCompanions) t.bondedCompanions = [];
  t.bondedCompanions.push(droid);
  if (!t.bondedCompanion || !t.bondedCompanion.active) {
    t.bondedCompanion = droid;
  }
  return name;
}

function grantBeskarIngotAndAutoForge(t: TributeState, amount = 1): string {
  const bs = ensureStarWarsTributeState(t);
  bs.swBeskarIngots = (bs.swBeskarIngots ?? 0) + amount;
  if (bs.swBeskarIngots >= 2 && t.armorId !== 'sw_beskar_plate') {
    bs.swBeskarIngots -= 2;
    t.armorId = 'sw_beskar_plate';
    return ' Forging two Beskar Ingots into a Pure Mandalorian Beskar Cuirass!';
  }
  return '';
}

function detachTributeFromTeamForBetrayal(state: EngineState, betrayer: TributeState): void {
  const tid = betrayer.teamId;
  if (!tid) return;
  const team = state.teams[tid];
  betrayer.teamId = null;
  // Also disembark if sharing a Star Wars vehicle with the former team
  const uid = betrayer.biomeState?.swVehicleUid;
  if (uid && state.biomeSystemState?.swVehicles?.[uid]) {
    const inst = state.biomeSystemState.swVehicles[uid];
    if (inst.crewIds.length > 1) {
      inst.crewIds = inst.crewIds.filter((id) => id !== betrayer.id);
      if (betrayer.biomeState) betrayer.biomeState.swVehicleUid = null;
    }
  }
  if (!team) return;
  team.memberIds = team.memberIds.filter((id) => id !== betrayer.id);
  const livingRemaining = team.memberIds
    .map((id) => state.tributes[id])
    .filter((m) => m && m.alive);
  if (livingRemaining.length <= 1) {
    for (const m of livingRemaining) {
      m.teamId = null;
    }
    delete state.teams[tid];
  } else if (team.leaderId === betrayer.id) {
    team.leaderId = livingRemaining[0].id;
  }
}

export function initStarWarsSystem(
  state: EngineState,
  rng: () => number,
  logs?: LogEntry[],
  makeLogId?: () => string
): void {
  const sys = ensureStarWarsSystemState(state);
  const count = state.tributeOrder.length;
  // Scale Mos Eisley Docking Bay vehicles cleanly (~1 vehicle per 12 tributes, 2..9)
  const vehCount = Math.max(2, Math.min(9, Math.round(count / 12)));
  const pool: StarWarsVehicleId[] = [
    'speeder_bike',
    'speeder_bike',
    'landspeeder',
    'landspeeder',
    'sail_skiff',
    'podracer',
  ];
  sys.swHangarVehicles = [];
  for (let i = 0; i < vehCount; i++) {
    sys.swHangarVehicles.push(pool[Math.floor(rng() * pool.length)]);
  }
  sys.swSandcrawlerLoc = 'field';
  sys.swImperialPatrolLoc = 'cornucopia';
  sys.swTuskenPartyLoc = 'forest';
  sys.swInquisitorLoc = null;
  sys.swInquisitorHp = 3;
  sys.swInquisitorDefeated = false;
  sys.swDarksaberSpawned = false;
  sys.swDarksaberHolderId = null;
  sys.swDarksaberDroppedLoc = null;

  // Optional Starting Force Users (Some or All tributes start awakened as Jedi, Sith, or super-rare Dark Jedi)
  const startForceMode = state.config.starWarsStartingForceMode ?? 'none';
  const startingJedi: string[] = [];
  const startingSith: string[] = [];
  const startingDarkJedi: string[] = [];

  if (startForceMode === 'some' || startForceMode === 'all') {
    const allTributes = state.tributeOrder
      .map((id) => state.tributes[id])
      .filter((t): t is TributeState => Boolean(t && t.alive));

    let chosenTributes: TributeState[] = [];
    if (startForceMode === 'all') {
      chosenTributes = [...allTributes];
    } else {
      // 'some': ~30% of roster (minimum 2 if roster >= 4 so both sides can appear)
      const shuffled = [...allTributes].sort(() => rng() - 0.5);
      const targetCount = Math.max(
        allTributes.length >= 4 ? 2 : Math.min(1, allTributes.length),
        Math.round(allTributes.length * 0.3)
      );
      chosenTributes = shuffled.slice(0, Math.min(allTributes.length, targetCount));
    }

    const lightColors: Array<'blue' | 'green' | 'yellow' | 'white'> = [
      'blue',
      'green',
      'yellow',
      'white',
    ];

    const darkSideRate = state.config.starWarsDarkSideRate ?? 'standard';
    const darkJediChance = darkSideRate === 'off' ? 0 : darkSideRate === 'high' ? 0.09 : 0.045;
    for (const t of chosenTributes) {
      const tbs = ensureStarWarsTributeState(t);
      // Dark Jedi is super rare (~4.5% of starting Force users; disabled if Dark Side is off)
      const darkJediRoll = rng();
      if (darkJediChance > 0 && darkJediRoll < darkJediChance) {
        tbs.forceAlignment = 'dark_jedi';
        tbs.swKyberColor = 'purple';
        startingDarkJedi.push(t.name);
        continue;
      }

      if (darkSideRate === 'off') {
        tbs.forceAlignment = 'light';
        tbs.swKyberColor = lightColors[Math.floor(rng() * lightColors.length)];
        startingJedi.push(t.name);
        continue;
      }

      // Gently nudge Jedi vs Sith based on morality & courage while keeping organic variety
      let darkProb = 0.5;
      if (t.morality === 'evil') {
        darkProb = 0.78;
      } else if (t.morality === 'good') {
        darkProb = 0.22;
      } else if (t.courage === 'brave') {
        darkProb = 0.45;
      } else if (t.courage === 'cowardly') {
        darkProb = 0.58;
      }
      if (darkSideRate === 'high') {
        darkProb = Math.min(0.92, darkProb + 0.22);
      }

      if (rng() < darkProb) {
        tbs.forceAlignment = 'dark';
        tbs.swKyberColor = 'crimson';
        startingSith.push(t.name);
      } else {
        tbs.forceAlignment = 'light';
        tbs.swKyberColor = lightColors[Math.floor(rng() * lightColors.length)];
        startingJedi.push(t.name);
      }
    }
  }

  if (logs && makeLogId) {
    logs.push({
      id: makeLogId(),
      category: 'arena',
      locationId: 'cornucopia',
      text: `OUTER RIM BRIEFING — ${vehCount} repulsorcraft sit fueled inside Mos Eisley Docking Bay 94 (lootable once the Bloodbath clears or by skipping combat). A Jawa Sandcrawler rumbles across the Dune Sea, Imperial patrols sweep the spaceport, and Jabba’s Bounty Board awaits first blood!`,
    });
    if (startingJedi.length + startingSith.length + startingDarkJedi.length > 0) {
      const parts: string[] = [];
      if (startingJedi.length > 0) parts.push(`Jedi (${startingJedi.length}): ${startingJedi.join(', ')}`);
      if (startingSith.length > 0) parts.push(`Sith (${startingSith.length}): ${startingSith.join(', ')}`);
      if (startingDarkJedi.length > 0) parts.push(`Rare Dark Jedi (${startingDarkJedi.length}): ${startingDarkJedi.join(', ')}`);
      logs.push({
        id: makeLogId(),
        category: 'character',
        locationId: 'cornucopia',
        text: `FORCE SENSITIVES AWAKENED AT START (${
          startForceMode === 'all' ? 'All Tributes' : 'Selected Tributes'
        }) — ${parts.join(' · ')}.`,
      });
    }
  }
}

// ============================================================================
// UNIFIED CREW-ENTITY STAR WARS VEHICLES (Single-Entity Combat + Foot Opt-Outs)
// ============================================================================

export function getTributeStarWarsVehicle(
  state: EngineState,
  t: TributeState
): { instance: StarWarsVehicleInstance; def: StarWarsVehicleDef } | null {
  if (state.config.arenaThemeId !== 'star_wars_tatooine') return null;
  const uid = t.biomeState?.swVehicleUid;
  if (!uid) return null;
  const inst = state.biomeSystemState?.swVehicles?.[uid];
  if (!inst || inst.destroyed || !inst.crewIds.includes(t.id)) return null;
  const def = STAR_WARS_VEHICLES[inst.vehicleId];
  if (!def) return null;
  return { instance: inst, def };
}

export function getStarWarsVehicleCrewRoles(
  state: EngineState,
  inst: StarWarsVehicleInstance
): { tribute: TributeState; role: 'driver' | 'gunner' | 'passenger' }[] {
  const def = STAR_WARS_VEHICLES[inst.vehicleId];
  const rawAlive = inst.crewIds
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive && t.location === inst.location));
  if (rawAlive.length === 0) return [];
  const driver = rawAlive[0];
  // Enforce crew cohesion so former teammates who split/betrayed never share the same craft
  const cohesiveCrew: TributeState[] = [driver];
  for (let i = 1; i < rawAlive.length; i++) {
    const member = rawAlive[i];
    const stillAllied =
      Boolean(driver.teamId && member.teamId && driver.teamId === member.teamId) &&
      !(driver.hatedTributes ?? []).some((h) => h.targetId === member.id) &&
      !(member.hatedTributes ?? []).some((h) => h.targetId === driver.id);
    if (stillAllied) {
      cohesiveCrew.push(member);
    } else if (member.biomeState && member.biomeState.swVehicleUid === inst.uid) {
      member.biomeState.swVehicleUid = null;
    }
  }
  if (cohesiveCrew.length !== inst.crewIds.length) {
    inst.crewIds = cohesiveCrew.map((t) => t.id);
  }
  return cohesiveCrew.slice(0, def.maxCrew).map((tribute, idx) => {
    if (idx === 0) return { tribute, role: 'driver' };
    if (idx === 1 && def.hasTurret) return { tribute, role: 'gunner' };
    return { tribute, role: 'passenger' };
  });
}

export function estimateStarWarsFootScore(t: TributeState): number {
  const w = WEAPONS[t.weaponId];
  const tier = w?.tier ?? 0;
  const statVal =
    !w || w.statType === 'strength'
      ? t.str
      : w.statType === 'dex'
      ? t.dex
      : Math.max(t.str, t.dex);
  const armorTier = ARMORS[t.armorId]?.tier ?? 0;
  const forceBonus =
    t.biomeState?.forceAlignment === 'dark'
      ? 1.3
      : t.biomeState?.forceAlignment === 'dark_jedi'
      ? 1.15
      : t.biomeState?.forceAlignment === 'light'
      ? 1.0
      : 0;
  const kraytBonus = t.biomeState?.swHasKraytPearl
    ? isLightsaberWeapon(t.weaponId)
      ? 1.5
      : 1.3
    : 0;
  const beskarBonus = t.armorId === 'sw_beskar_plate' ? 0.8 : 0;
  return tier + statVal + armorTier + forceBonus + kraytBonus + beskarBonus;
}

export function computeStarWarsVehicleCombatScore(
  state: EngineState,
  inst: StarWarsVehicleInstance
): {
  score: number;
  useVehicle: boolean;
  footBenchmark: number;
  crew: { tribute: TributeState; role: 'driver' | 'gunner' | 'passenger' }[];
} {
  const def = STAR_WARS_VEHICLES[inst.vehicleId];
  const crew = getStarWarsVehicleCrewRoles(state, inst);
  if (inst.destroyed || crew.length === 0) {
    return { score: 0, useVehicle: false, footBenchmark: 0, crew: [] };
  }
  const driver = crew[0].tribute;
  // Pilot INT + Force piloting reflexes!
  let score = def.baseTier + driver.int * 0.65 + (driver.biomeState?.forceAlignment ? 1.0 : 0);
  if (def.desertBonusLocs?.includes(inst.location)) {
    score += def.isPodracer ? 1.5 : 0.8;
  }
  for (const c of crew) {
    if (c.role === 'gunner') {
      score += 1.6 + c.tribute.dex * 0.45;
    } else if (c.role === 'passenger') {
      const pw = WEAPONS[c.tribute.weaponId];
      score += 0.9 + (pw && pw.style === 'ranged' ? pw.tier * 0.4 : 0.4);
    }
  }
  // Hull wear reduces performance slightly
  score -= inst.damagePoints * 0.55;
  score = Math.max(1.5, Math.round(score * 10) / 10);

  const footScores = crew.map((c) => estimateStarWarsFootScore(c.tribute));
  const bestFoot = Math.max(...footScores);
  const combinedFoot =
    crew.length === 1 ? bestFoot : bestFoot + (crew.length - 1) * 2.2;
  const useVehicle = score >= combinedFoot - 0.5;
  return { score, useVehicle, footBenchmark: combinedFoot, crew };
}

export function getActiveCombatStarWarsVehicle(
  state: EngineState,
  t: TributeState
): { instance: StarWarsVehicleInstance; def: StarWarsVehicleDef; score: number } | null {
  const wrap = getTributeStarWarsVehicle(state, t);
  if (!wrap) return null;
  const evalRes = computeStarWarsVehicleCombatScore(state, wrap.instance);
  if (!evalRes.useVehicle) return null;
  return { instance: wrap.instance, def: wrap.def, score: evalRes.score };
}

export function getActiveStarWarsVehicleScoreOverride(
  state: EngineState,
  t: TributeState
): number | null {
  const active = getActiveCombatStarWarsVehicle(state, t);
  return active ? active.score : null;
}

export function collapseStarWarsVehicleUnits(
  state: EngineState,
  party: TributeState[]
): TributeState[] {
  if (state.config.arenaThemeId !== 'star_wars_tatooine') return party;
  const seenVehUids = new Set<string>();
  const out: TributeState[] = [];
  for (const t of party) {
    if (!t || !t.alive) continue;
    const active = getActiveCombatStarWarsVehicle(state, t);
    if (!active) {
      out.push(t);
      continue;
    }
    if (seenVehUids.has(active.instance.uid)) continue;
    seenVehUids.add(active.instance.uid);
    const driver = state.tributes[active.instance.crewIds[0]];
    out.push(driver && driver.alive && party.some((m) => m.id === driver.id) ? driver : t);
  }
  return out;
}

export function expandStarWarsVehicleInvolvedIds(
  state: EngineState,
  ids: string[]
): string[] {
  const set = new Set<string>(ids);
  for (const id of ids) {
    const t = state.tributes[id];
    if (!t) continue;
    const wrap = getTributeStarWarsVehicle(state, t);
    if (!wrap) continue;
    const evalRes = computeStarWarsVehicleCombatScore(state, wrap.instance);
    if (!evalRes.useVehicle) continue;
    for (const c of evalRes.crew) set.add(c.tribute.id);
  }
  return Array.from(set);
}

export function formatStarWarsCombatEntityName(
  state: EngineState,
  rep: TributeState
): string {
  const wrap = getTributeStarWarsVehicle(state, rep);
  if (!wrap) return rep.name;
  const evalRes = computeStarWarsVehicleCombatScore(state, wrap.instance);
  if (!evalRes.useVehicle) return rep.name;
  if (evalRes.crew.length <= 1) return `${rep.name} (in ${wrap.def.name})`;
  return `${evalRes.crew[0].tribute.name}'s ${wrap.def.name} crew (${evalRes.crew.map((c) => c.tribute.name).join(', ')})`;
}

export function logStarWarsVehicleFootOptOuts(
  state: EngineState,
  tributes: TributeState[],
  logs: LogEntry[],
  makeLogId: () => string
): void {
  if (state.config.arenaThemeId !== 'star_wars_tatooine') return;
  const seen = new Set<string>();
  for (const t of tributes) {
    if (!t || !t.alive) continue;
    const wrap = getTributeStarWarsVehicle(state, t);
    if (!wrap || seen.has(wrap.instance.uid)) continue;
    seen.add(wrap.instance.uid);
    const evalRes = computeStarWarsVehicleCombatScore(state, wrap.instance);
    if (evalRes.useVehicle || evalRes.crew.length === 0) continue;
    const names = formatOxfordNames(evalRes.crew.map((c) => c.tribute.name));
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: wrap.instance.location,
      text: `FIGHTING ON FOOT: ${names} ${evalRes.crew.length > 1 ? 'leap clear of' : 'leaps clear of'} the ${wrap.def.name} (craft combat ${evalRes.score.toFixed(1)} vs. ${evalRes.footBenchmark.toFixed(1)} on foot) to fight with ${evalRes.crew.length > 1 ? 'their' : getPronouns(evalRes.crew[0].tribute).poss} personal Star Wars gear!`,
      involvedIds: evalRes.crew.map((c) => c.tribute.id),
    });
  }
}

export function syncStarWarsVehicleLocationForParty(
  state: EngineState,
  party: TributeState[],
  dest: LocationId
): void {
  if (state.config.arenaThemeId !== 'star_wars_tatooine') return;
  const movedUids = new Set<string>();
  for (const t of party) {
    const uid = t.biomeState?.swVehicleUid;
    if (!uid || movedUids.has(uid)) continue;
    const inst = state.biomeSystemState?.swVehicles?.[uid];
    if (!inst || inst.destroyed) continue;
    movedUids.add(uid);
    inst.location = dest;
    for (const cid of inst.crewIds) {
      const member = state.tributes[cid];
      if (member && member.alive) member.location = dest;
    }
  }
}

export function spawnAndBoardStarWarsVehicle(
  state: EngineState,
  vehicleId: StarWarsVehicleId,
  crew: TributeState[],
  location: LocationId
): StarWarsVehicleInstance {
  const sys = ensureStarWarsSystemState(state);
  const def = STAR_WARS_VEHICLES[vehicleId];
  const uid = `swveh_${vehicleId}_${Date.now().toString(36)}_${Math.floor(Math.random() * 1e5)}`;
  const validCrew = crew.filter((t) => t && t.alive).slice(0, def.maxCrew);
  for (const t of validCrew) {
    const oldUid = t.biomeState?.swVehicleUid;
    if (oldUid && sys.swVehicles?.[oldUid]) {
      const oldInst = sys.swVehicles[oldUid];
      oldInst.crewIds = oldInst.crewIds.filter((id) => id !== t.id);
    }
    ensureStarWarsTributeState(t).swVehicleUid = uid;
    t.location = location;
  }
  const inst: StarWarsVehicleInstance = {
    uid,
    vehicleId,
    location,
    crewIds: validCrew.map((t) => t.id),
    damagePoints: 0,
    maxDamage: def.maxDamage,
    destroyed: false,
  };
  sys.swVehicles![uid] = inst;
  return inst;
}

export function disembarkStarWarsVehicle(
  state: EngineState,
  inst: StarWarsVehicleInstance
): void {
  for (const cid of inst.crewIds) {
    const t = state.tributes[cid];
    if (t?.biomeState && t.biomeState.swVehicleUid === inst.uid) {
      t.biomeState.swVehicleUid = null;
    }
  }
  inst.crewIds = [];
}

export function applyStarWarsVehicleDamage(
  state: EngineState,
  inst: StarWarsVehicleInstance,
  dmg: number,
  attacker: TributeState | null,
  causeLabel: string,
  logs: LogEntry[],
  rng: () => number,
  makeLogId: () => string,
  onWound: (victim: TributeState, desc: string) => void,
  onKill: (victim: TributeState, cause: string, killer: TributeState | null) => void
): { destroyed: boolean } {
  const def = STAR_WARS_VEHICLES[inst.vehicleId];
  const crew = inst.crewIds
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
  const crewNames = formatOxfordNames(crew.map((c) => c.name));
  inst.damagePoints += Math.max(1, dmg);

  // Podracer engine volatility: damaged Podracers risk catastrophic turbine flameout!
  const podracerBlowout = def.isPodracer && inst.damagePoints >= 1 && rng() < 0.45;
  if (inst.damagePoints < inst.maxDamage && !podracerBlowout) {
    const isPluralAttacker =
      /\(\d+v1\)/.test(causeLabel) ||
      /\band\b/i.test(causeLabel) ||
      /crew|squad|patrol|raiders/i.test(causeLabel);
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: inst.location,
      text: `${causeLabel} ${isPluralAttacker ? 'blast' : 'blasts'} scorching carbon-scoring across ${crewNames ? `${crewNames}'s ` : 'the '}${def.name} (${inst.damagePoints}/${inst.maxDamage} hull damage)—repulsors sparking as the craft stays airborne!`,
      involvedIds: [
        ...(attacker ? [attacker.id] : []),
        ...crew.map((c) => c.id),
      ],
    });
    return { destroyed: false };
  }

  inst.destroyed = true;
  disembarkStarWarsVehicle(state, inst);
  const outcomes: string[] = [];
  const diedIds: string[] = [];
  for (const member of crew) {
    const hasJetpack = Boolean(member.biomeState?.swHasJetpack);
    const hasForce = Boolean(member.biomeState?.forceAlignment);
    const bailChance =
      0.34 +
      member.dex * 0.08 +
      (hasJetpack ? 0.32 : 0) +
      (hasForce ? 0.18 : 0);
    if (rng() < Math.min(0.92, bailChance)) {
      outcomes.push(
        hasJetpack
          ? `${member.name} blasts clear with a Mandalorian Jetpack`
          : hasForce
          ? `${member.name} Force-leaps clear of the fireball`
          : `${member.name} bails out cleanly into the dunes`
      );
    } else if (rng() < 0.62 || member.armorId === 'sw_beskar_plate') {
      outcomes.push(
        member.armorId === 'sw_beskar_plate'
          ? `${member.name}'s Beskar armor absorbs the worst of the explosion, leaving ${getPronouns(member).obj} bruised`
          : `${member.name} is thrown clear with scorched plasma shrapnel`
      );
      onWound(member, `${def.name} detonation`);
    } else {
      outcomes.push(`${member.name} is consumed in the ${def.name} plasma explosion`);
      diedIds.push(member.id);
      onKill(member, `${def.name} explosion caused by ${causeLabel}`, attacker);
    }
  }
  logs.push({
    id: makeLogId(),
    category: 'combat',
    locationId: inst.location,
    text: `${def.isPodracer && podracerBlowout ? 'PODRACER TURBINE DETONATION!' : 'CRAFT DESTROYED!'} ${causeLabel} ${/\(\d+v1\)|\band\b|crew|squad/i.test(causeLabel) ? 'blow' : 'blows'} ${crewNames ? `${crewNames}'s ` : 'the '}${def.name} apart in a blinding cyan-orange fireball! ${outcomes.join('; ')}.`,
    involvedIds: [
      ...(attacker ? [attacker.id] : []),
      ...crew.map((c) => c.id),
    ],
    ...(diedIds.length > 0 ? { diedIds } : {}),
  });
  return { destroyed: true };
}

export function formatStarWarsVehicleKill(
  state: EngineState,
  attacker: TributeState,
  victim: TributeState
): { message: string; causeOfDeath: string } | null {
  const active = getActiveCombatStarWarsVehicle(state, attacker);
  if (!active) return null;
  const vp = getPronouns(victim);
  const template =
    active.def.killVerbs[Math.floor(Math.random() * active.def.killVerbs.length)];
  const phrase = template
    .replace(/\{victim\}/g, victim.name)
    .replace(/\{vPoss\}/g, vp.poss);
  const entity = formatStarWarsCombatEntityName(state, attacker);
  return {
    message: `${entity} ${phrase}!`,
    causeOfDeath: `killed by ${attacker.name}'s ${active.def.name}`,
  };
}

export function formatStarWarsVehicleWound(
  state: EngineState,
  attacker: TributeState,
  victim: TributeState,
  bodyPart: string
): { message: string; woundType: string; isBlunt: boolean } | null {
  const active = getActiveCombatStarWarsVehicle(state, attacker);
  if (!active) return null;
  const template =
    active.def.woundVerbs[Math.floor(Math.random() * active.def.woundVerbs.length)];
  const phrase = template
    .replace(/\{victim\}/g, victim.name)
    .replace(/\{bodyPart\}/g, bodyPart);
  const entity = formatStarWarsCombatEntityName(state, attacker);
  return {
    message: `${entity} ${phrase}!`,
    woundType: active.def.id === 'podracer' ? 'plasma scorch' : 'laser burn',
    isBlunt: false,
  };
}

// ============================================================================
// COMBAT BONUSES, MATCHUPS & PRE-PVP FORCE / BOUNTY / GADGET EXCHANGES
// ============================================================================

export function getStarWarsCombatBonus(t: TributeState, state?: EngineState | null): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;
  // Balanced Force alignment combat resonance
  if (bs.forceAlignment === 'dark') bonus += 0.9;
  else if (bs.forceAlignment === 'dark_jedi') bonus += 0.8;
  else if (bs.forceAlignment === 'light') bonus += 0.7;

  // Armored Force-Adept Robes amplify Force powers
  if (t.armorId === 'sw_force_robes' && bs.forceAlignment) bonus += 0.5;

  // Pure Mandalorian Beskar Cuirass (forged from Beskar Ingots) & Bounty Hunter Durasteel
  if (t.armorId === 'sw_beskar_plate') bonus += 0.9;
  else if (t.armorId === 'sw_bounty_durasteel' && !bs.forceAlignment) bonus += 0.6;

  // Krayt Dragon Pearl supercharges lightsabers OR overcharges blasters / Beskar weapons
  if (bs.swHasKraytPearl) {
    bonus += isLightsaberWeapon(t.weaponId) ? 1.4 : 1.3;
  }

  // Sith Rage: Dark Side users grow deadlier when wounded
  if (bs.forceAlignment === 'dark' && t.criticalInjuries.length > 0) bonus += 0.7;

  // Mandalorian Jetpack aerial maneuverability
  if (bs.swHasJetpack && !bs.swVehicleUid) bonus += 1.2;

  // Seasoned Bounty Hunter bonus (claimed at least 1 Jabba Bounty)
  if ((bs.swBountiesClaimed ?? 0) > 0 && !bs.forceAlignment) {
    bonus += Math.min(1.6, (bs.swBountiesClaimed ?? 0) * 0.8);
  }

  // Master & Padawan / Sith Rule of Two synergy when fighting beside Force partner
  if (bs.swForcePartnerId && state) {
    const partner = state.tributes[bs.swForcePartnerId];
    if (partner && partner.alive && partner.teamId && partner.teamId === t.teamId) {
      bonus +=
        bs.forceAlignment === 'dark'
          ? 0.8
          : bs.forceAlignment === 'dark_jedi'
          ? 0.7
          : 0.6;
    }
  }

  // Carbonite hibernation sickness / frozen debuff
  if ((bs.swCarboniteFrozenTurns ?? 0) > 0) bonus -= 4.0;

  return Math.round(bonus * 10) / 10;
}

export function getStarWarsMatchupBonus(
  attacker: TributeState,
  defender: TributeState,
  state?: EngineState | null
): number {
  if (state && state.config.arenaThemeId !== 'star_wars_tatooine') return 0;
  let bonus = 0;
  const attWep = attacker.weaponId;
  const defWep = defender.weaponId;
  const attBs = attacker.biomeState;
  const defBs = defender.biomeState;

  // 1. Pure Beskar Armor resists Lightsaber armor-piercing & blaster fire!
  if (defender.armorId === 'sw_beskar_plate' && isLightsaberWeapon(attWep)) {
    bonus -= 1.8;
  }
  if (attacker.armorId === 'sw_beskar_plate' && isEnergyBlasterWeapon(defWep)) {
    bonus += 1.0;
  }

  // 2. Pure Beskar Spear & Electro-Staff parry Lightsabers cleanly
  if ((attWep === 'sw_beskar_spear' || attWep === 'sw_electro_staff') && isLightsaberWeapon(defWep)) {
    bonus += 1.4;
  }

  // 3. Lightsaber Blaster-Bolt Deflection vs. Physical Slugs & Disruptors
  if (isLightsaberWeapon(attWep) && isEnergyBlasterWeapon(defWep)) {
    bonus += attBs?.forceAlignment ? 1.3 : 0.6;
  }
  if (attWep === 'sw_cycler_rifle' && isLightsaberWeapon(defWep)) {
    // Solid metal slugs turn to molten slag when parried by a lightsaber!
    bonus += 1.6;
  }
  if (attWep === 'sw_amban_disruptor' && defBs?.forceAlignment) {
    // Mandalorian disintegrator rifle counters Force-sensitives at range
    bonus += 1.2;
  }

  // 4. Jawa Ion Blaster shreds vehicles & shields!
  if (state && attWep === 'sw_ion_blaster') {
    if (getActiveCombatStarWarsVehicle(state, defender) !== null) bonus += 3.5;
    if (defender.hasBiomeCraftedItem) bonus += 1.2;
  }

  // 5. Tracking Fob Bounty Hunter edge — strictly locked onto the specific marked target!
  if (attBs?.swTrackingFobTargetId && attBs.swTrackingFobTargetId === defender.id) {
    bonus += 2.0;
  }

  // 6. Beggar's Canyon "High Ground" bonus for higher-DEX / Jetpack / Force duelists
  if (attacker.location === 'forest' && (attBs?.swHasJetpack || attacker.dex > defender.dex)) {
    bonus += 0.8;
  }

  // 7. Mos Eisley "Shot First" Quick-Draw bonus for DL-44 / EE-3
  if (attacker.location === 'cornucopia' && (attWep === 'sw_dl44_blaster' || attWep === 'sw_ee3_carbine')) {
    bonus += 0.9;
  }

  return Math.round(bonus * 10) / 10;
}

/**
 * Light Side Jedi Mind Trick persuasion boost (helps Jedi de-escalate or win alliances).
 */
export function getStarWarsPersuadeBonus(party: TributeState[]): number {
  return party.some((m) => m.alive && m.biomeState?.forceAlignment === 'light') ? 0.16 : 0;
}

/**
 * Pre-PvP exchange hook for Star Wars: Tatooine:
 * - Dark Side Force Lightning / Force Choke strikes
 * - Lightsaber Blaster-Bolt Deflection counter-scorches
 * - Mandalorian Jetpack Wrist-Mounted Homing Rockets
 * - Rare Thermal Detonator throws (devastating vs vehicles & squads)
 * - Jawa Ion Blaster EMP strikes vs active enemy vehicles
 * - Mos Eisley Cantina "Shot First" quick-draw / Beggar's Canyon High Ground callouts
 */
export function runStarWarsPrePvpExchange(
  state: EngineState,
  sideA: TributeState[],
  sideB: TributeState[],
  logs: LogEntry[],
  rng: () => number,
  makeLogId: () => string,
  onWound: (victim: TributeState, desc: string) => void,
  onKill: (victim: TributeState, cause: string, killer: TributeState | null) => void
): void {
  if (state.config.arenaThemeId !== 'star_wars_tatooine') return;

  const trySideActions = (attackers: TributeState[], defenders: TributeState[]) => {
    const aliveDef = defenders.filter((d) => d.alive);
    if (aliveDef.length === 0) return;

    // 1. Dark Side / Dark Jedi Force Lightning or Force Choke
    const sith = attackers.find(
      (a) =>
        a.alive &&
        (a.biomeState?.forceAlignment === 'dark' || a.biomeState?.forceAlignment === 'dark_jedi') &&
        !isCriticallyIncapacitated(state, a) &&
        getActiveCombatStarWarsVehicle(state, a) === null
    );
    const darkForceOdds = sith?.biomeState?.forceAlignment === 'dark' ? 0.22 : 0.13;
    if (sith && rng() < darkForceOdds) {
      const target = aliveDef[Math.floor(rng() * aliveDef.length)];
      const targetDefendsWithForce = Boolean(target.biomeState?.forceAlignment);
      const targetVeh = getActiveCombatStarWarsVehicle(state, target);
      if (!targetVeh && (!targetDefendsWithForce || rng() < 0.45)) {
        const isLightning = rng() < 0.55;
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: sith.location,
          text: isLightning
            ? `DARK SIDE FORCE LIGHTNING! ${sith.name} unleashes crackling arcs of violet Sith lightning across ${target.name}, searing straight past ${getPronouns(target).poss} guard!`
            : `FORCE CHOKE! Raising one gloved hand, ${sith.name} lifts ${target.name} off the sand in a crushing telekinetic grip before slamming ${getPronouns(target).obj} down hard!`,
          involvedIds: [sith.id, target.id],
        });
        onWound(target, isLightning ? `${sith.name}'s Force Lightning` : `${sith.name}'s Force Choke`);
      } else if (targetDefendsWithForce && isLightsaberWeapon(target.weaponId)) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: sith.location,
          text: `${sith.name} hurls a barrage of Sith Force Lightning at ${target.name}—who catches every crackling bolt cleanly on ${getPronouns(target).poss} ignited ${WEAPONS[target.weaponId]?.name ?? 'lightsaber'}!`,
          involvedIds: [sith.id, target.id],
        });
      }
    }

    // 2. Lightsaber Blaster-Bolt Deflection!
    const saberUser = attackers.find(
      (a) =>
        a.alive &&
        isLightsaberWeapon(a.weaponId) &&
        !isCriticallyIncapacitated(state, a) &&
        getActiveCombatStarWarsVehicle(state, a) === null
    );
    const enemyBlaster = aliveDef.find(
      (d) => isEnergyBlasterWeapon(d.weaponId) && getActiveCombatStarWarsVehicle(state, d) === null
    );
    if (saberUser && enemyBlaster && rng() < (saberUser.biomeState?.forceAlignment ? 0.24 : 0.14)) {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: saberUser.location,
        text: `BLASTER DEFLECTION! With a blinding flash of ${saberUser.biomeState?.swKyberColor ?? 'kyber'} plasma, ${saberUser.name} deflects ${enemyBlaster.name}'s ${WEAPONS[enemyBlaster.weaponId]?.name ?? 'blaster'} bolt straight back into ${enemyBlaster.name}!`,
        involvedIds: [saberUser.id, enemyBlaster.id],
      });
      onWound(enemyBlaster, `reflected blaster bolt from ${saberUser.name}`);
    }

    // 3. Mandalorian Jetpack Wrist-Mounted Homing Rocket (1 use per Jetpack)
    const rocketeer = attackers.find(
      (a) =>
        a.alive &&
        a.biomeState?.swHasJetpack &&
        !a.biomeState.swJetpackRocketUsed &&
        !isCriticallyIncapacitated(state, a)
    );
    const enemyVehTarget = aliveDef.find((d) => getActiveCombatStarWarsVehicle(state, d) !== null);
    if (rocketeer && (enemyVehTarget || aliveDef.length >= 2 || rng() < 0.22) && rng() < 0.38) {
      rocketeer.biomeState!.swJetpackRocketUsed = true;
      const target = enemyVehTarget ?? aliveDef[Math.floor(rng() * aliveDef.length)];
      const targetVeh = getActiveCombatStarWarsVehicle(state, target);
      if (targetVeh) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: rocketeer.location,
          text: `JETPACK HOMING ROCKET! Hovering above ${locLabel(state, rocketeer.location)}, ${rocketeer.name} fires a Mandalorian jetpack missile straight into ${target.name}'s ${targetVeh.def.name}!`,
          involvedIds: [rocketeer.id, target.id],
        });
        applyStarWarsVehicleDamage(
          state,
          targetVeh.instance,
          2,
          rocketeer,
          `${rocketeer.name}'s Mandalorian homing rocket`,
          logs,
          rng,
          makeLogId,
          onWound,
          onKill
        );
      } else {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: rocketeer.location,
          text: `JETPACK HOMING ROCKET! ${rocketeer.name} streaks overhead and unleashes a Mandalorian wrist-rocket that detonates beside ${target.name}!`,
          involvedIds: [rocketeer.id, target.id],
        });
        onWound(target, `${rocketeer.name}'s Mandalorian homing rocket`);
      }
    }

    // 4. Thermal Detonator (rare, devastating anti-vehicle / anti-squad blast — works with both pouch & sw_thermal_detonator weapon)
    const bomber = attackers.find(
      (a) =>
        a.alive &&
        ((a.biomeState?.swThermalDetonators ?? 0) > 0 || a.weaponId === 'sw_thermal_detonator') &&
        !isCriticallyIncapacitated(state, a)
    );
    const bomberHasWeaponDet = bomber?.weaponId === 'sw_thermal_detonator';
    if (
      bomber &&
      (enemyVehTarget || aliveDef.length >= 2 || rng() < (bomberHasWeaponDet ? 0.24 : 0.16)) &&
      rng() < (bomberHasWeaponDet ? 0.30 : 0.24)
    ) {
      if ((bomber.biomeState?.swThermalDetonators ?? 0) > 0) {
        bomber.biomeState!.swThermalDetonators = Math.max(
          0,
          (bomber.biomeState!.swThermalDetonators ?? 1) - 1
        );
      }
      const target = enemyVehTarget ?? aliveDef[Math.floor(rng() * aliveDef.length)];
      const targetVeh = getActiveCombatStarWarsVehicle(state, target);
      if (targetVeh) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: bomber.location,
          text: `THERMAL DETONATOR! Clicking the thumb-switch on a glowing chrome sphere, ${bomber.name} hurls a Thermal Detonator underneath ${target.name}'s ${targetVeh.def.name}!`,
          involvedIds: [bomber.id, target.id],
        });
        applyStarWarsVehicleDamage(
          state,
          targetVeh.instance,
          3,
          bomber,
          `${bomber.name}'s Thermal Detonator`,
          logs,
          rng,
          makeLogId,
          onWound,
          onKill
        );
      } else {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: bomber.location,
          text: `THERMAL DETONATOR! ${bomber.name} lobs an armed Thermal Detonator—the blinding baradium flash-wave tears straight into ${target.name}!`,
          involvedIds: [bomber.id, target.id],
        });
        if (rng() < 0.35 && target.armorId !== 'sw_beskar_plate') {
          onKill(target, `vaporized by ${bomber.name}'s Thermal Detonator`, bomber);
        } else {
          onWound(target, `${bomber.name}'s Thermal Detonator blast`);
        }
      }
    }

    // 5. Jawa Ion Blaster EMP vs enemy vehicles
    const ionShooter = attackers.find(
      (a) => a.alive && a.weaponId === 'sw_ion_blaster' && !isCriticallyIncapacitated(state, a)
    );
    if (ionShooter && enemyVehTarget && rng() < 0.48) {
      const targetVeh = getActiveCombatStarWarsVehicle(state, enemyVehTarget);
      if (targetVeh) {
        applyStarWarsVehicleDamage(
          state,
          targetVeh.instance,
          2,
          ionShooter,
          `${ionShooter.name}'s Jawa Ion Blaster EMP surge`,
          logs,
          rng,
          makeLogId,
          onWound,
          onKill
        );
      }
    }
  };

  trySideActions(sideA, sideB);
  trySideActions(sideB, sideA);
}

// ============================================================================
// DEATH PREVENTION (BESKAR, JETPACK BLAST-OFF & FORCE PRECOGNITION) & DEATH HOOK
// ============================================================================

export function tryStarWarsPreventDeath(
  state: EngineState,
  victim: TributeState,
  cause: string,
  killer: TributeState | null,
  logs: LogEntry[],
  rng: () => number,
  makeLogId: () => string
): boolean {
  if (state.config.arenaThemeId !== 'star_wars_tatooine') return false;
  const bs = victim.biomeState;
  const lowerCause = cause.toLowerCase();

  // 1. Pure Beskar Armor deflects a lethal blaster/saber strike (~18%)
  const isCombatLikeCause =
    Boolean(killer) ||
    !/starv|dehydrat|infection|sarlacc|orbital|explosion|blood|bleed|cold|heat|poison|drown|fall/i.test(
      lowerCause
    );
  if (
    victim.armorId === 'sw_beskar_plate' &&
    isCombatLikeCause &&
    !/starv|dehydrat|infection|sarlacc|orbital|explosion/.test(lowerCause) &&
    rng() < 0.24
  ) {
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: victim.location,
      text: killer
        ? `BESKAR DEFLECTION! ${killer.name}'s lethal blow rings off ${victim.name}'s Pure Mandalorian Beskar Cuirass in a shower of sparks—saving ${victim.name}'s life!`
        : `BESKAR DEFLECTION! The lethal strike (${cause}) rings off ${victim.name}'s Pure Mandalorian Beskar Cuirass in a shower of sparks—saving ${victim.name}'s life!`,
      involvedIds: killer ? [victim.id, killer.id] : [victim.id],
    });
    return true;
  }

  // 2. Mandalorian Jetpack emergency escape from Sarlacc pit / sandstorm / arena hazards (~38%)
  if (
    bs?.swHasJetpack &&
    /sarlacc|sandstorm|krayt|podracer|turbolaser|tie fighter|ion storm|hazard|trap|quicksand|cliff|ravine|bombardment|explosion|droid|trooper|acid|vaporator/.test(
      lowerCause
    ) &&
    rng() < 0.38
  ) {
    logs.push({
      id: makeLogId(),
      category: 'hazard',
      locationId: victim.location,
      text: `JETPACK THRUSTERS! Igniting ${getPronouns(victim).poss} Mandalorian Jetpack at the last second, ${victim.name} rockets straight out of danger and avoids ${cause}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 3. Light Side Force Precognition vs traps/ambushes/hazards (~13%)
  if (
    bs?.forceAlignment === 'light' &&
    !killer &&
    !/starv|dehydrat|infection|blood/.test(lowerCause) &&
    rng() < 0.13
  ) {
    logs.push({
      id: makeLogId(),
      category: 'hazard',
      locationId: victim.location,
      text: `FORCE PRECOGNITION! Sensing a disturbance in the Force half a heartbeat early, ${victim.name} twists clear of ${cause} unscathed!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  return false;
}

/**
 * Evaluates deed-triggered Force Awakening & Dynamic Force Alignment Shifts in Star Wars: Tatooine.
 * Called immediately whenever a tribute records a good deed or bad deed:
 * - Unawakened Light Side (Jedi): on a good deed with >= 2 good deeds and >= 60% good deeds.
 * - Unawakened Dark Side (Sith): on a bad deed with >= 2 bad deeds and >= 60% bad deeds.
 * - Unawakened Dark Jedi (in-between): on any deed with >= 3 total deeds and good ratio strictly in (40%, 60%) — much rarer!
 * - Dynamic Shifts:
 *   - Jedi with good ratio < 60% -> Dark Jedi
 *   - Sith with bad ratio < 60% -> Dark Jedi
 *   - Dark Jedi with good ratio > 60% -> Jedi
 *   - Dark Jedi with bad ratio > 60% -> Sith
 */
export function evaluateStarWarsForceDeedTrigger(
  state: EngineState,
  tribute: TributeState,
  deedKind: 'good' | 'bad',
  makeLogId: () => string,
  rng: () => number = Math.random
): LogEntry | null {
  if (state.config.arenaThemeId !== 'star_wars_tatooine') return null;
  if (!tribute.alive) return null;
  if ((tribute.biomeState?.swCarboniteFrozenTurns ?? 0) > 0) return null;

  const good = tribute.stats.goodDeedsPerformed ?? 0;
  const bad = tribute.stats.badDeedsCommitted ?? 0;
  const total = good + bad;
  if (total <= 0) return null;

  const goodRatio = good / total;
  const badRatio = bad / total;
  const tbs = ensureStarWarsTributeState(tribute);
  const current = tbs.forceAlignment ?? null;
  const tp = getPronouns(tribute);

  const darkSideRate = state.config.starWarsDarkSideRate ?? 'standard';
  const fallThreshold = darkSideRate === 'high' ? 0.72 : 0.6;
  const darkAwakenMinBad = darkSideRate === 'high' ? 1 : 2;
  const darkAwakenRatio = darkSideRate === 'high' ? 0.45 : 0.6;
  const darkAwakenChance = darkSideRate === 'high' ? 0.68 : 0.42;

  // 1. Existing Force User — Dynamic Alignment Shifts based on thresholds
  // Require at least 2 total deeds so starting Force users don't flip off a single stray deed
  if (current === 'light') {
    if (darkSideRate !== 'off' && total >= 2 && goodRatio < fallThreshold) {
      tbs.forceAlignment = 'dark_jedi';
      tbs.swKyberColor = 'purple';
      return {
        id: makeLogId(),
        category: 'character',
        locationId: tribute.location,
        text: `FORCE ALIGNMENT SHIFT (DARK JEDI)! Straying from the Jedi Code as shadows cloud ${tp.poss} path, ${tribute.name} slips from the Light Side to become a Dark Jedi (violet kyber resonance)!`,
        involvedIds: [tribute.id],
      };
    }
    return null;
  }

  if (current === 'dark') {
    if (total >= 2 && badRatio < 0.6) {
      tbs.forceAlignment = 'dark_jedi';
      tbs.swKyberColor = 'purple';
      return {
        id: makeLogId(),
        category: 'character',
        locationId: tribute.location,
        text: `FORCE ALIGNMENT SHIFT (DARK JEDI)! Turning away from total Sith cruelty, ${tribute.name} steps out of pure darkness to walk the volatile edge as a Dark Jedi (violet kyber resonance)!`,
        involvedIds: [tribute.id],
      };
    }
    return null;
  }

  if (current === 'dark_jedi') {
    if (goodRatio > 0.6) {
      tbs.forceAlignment = 'light';
      tbs.swKyberColor = rng() < 0.5 ? 'blue' : 'white';
      return {
        id: makeLogId(),
        category: 'character',
        locationId: tribute.location,
        text: `ASCENSION TO JEDI (LIGHT SIDE)! Redeemed by ${tp.poss} good deeds, Dark Jedi ${tribute.name} embraces the Light Side and becomes a Jedi (${tbs.swKyberColor} kyber resonance)!`,
        involvedIds: [tribute.id],
      };
    }
    if (darkSideRate !== 'off' && badRatio > (darkSideRate === 'high' ? 0.5 : 0.6)) {
      tbs.forceAlignment = 'dark';
      tbs.swKyberColor = 'crimson';
      return {
        id: makeLogId(),
        category: 'character',
        locationId: tribute.location,
        text: `FALL TO THE SITH (DARK SIDE)! Consumed by ${tp.poss} ruthless deeds, Dark Jedi ${tribute.name} surrenders fully to the Dark Side and becomes a Sith (crimson kyber resonance)!`,
        involvedIds: [tribute.id],
      };
    }
    return null;
  }

  // 2. Unawakened Tribute — Deed-Triggered Force Sensitivity Awakening
  // Light Side (Jedi): good deed, >= 2 good deeds, >= 60% good
  if (deedKind === 'good' && good >= 2 && goodRatio >= 0.6) {
    if (rng() < 0.42) {
      const lightColors: Array<'blue' | 'green' | 'yellow' | 'white'> = [
        'blue',
        'green',
        'yellow',
        'white',
      ];
      tbs.forceAlignment = 'light';
      tbs.swKyberColor = lightColors[Math.floor(rng() * lightColors.length)];
      return {
        id: makeLogId(),
        category: 'character',
        locationId: tribute.location,
        text: `FORCE AWAKENING (JEDI — LIGHT SIDE)! Guided by ${tp.poss} selfless deeds beneath Tatooine’s twin suns, ${tribute.name} awakens as a Light Side Force user (${tbs.swKyberColor} kyber resonance)—unlocking Jedi Mind Tricks, blaster deflection, and Force Healing!`,
        involvedIds: [tribute.id],
      };
    }
    return null;
  }

  // Dark Side (Sith): bad deed, >= minBad, >= minRatio
  if (darkSideRate !== 'off' && deedKind === 'bad' && bad >= darkAwakenMinBad && badRatio >= darkAwakenRatio) {
    if (rng() < darkAwakenChance) {
      tbs.forceAlignment = 'dark';
      tbs.swKyberColor = 'crimson';
      return {
        id: makeLogId(),
        category: 'character',
        locationId: tribute.location,
        text: `FORCE AWAKENING (SITH — DARK SIDE)! Fueled by ${tp.poss} ruthless deeds, fury surges through ${tribute.name} as ${tp.subj} ${tp.subj === 'they' ? 'awaken' : 'awakens'} as a Dark Side Sith (${tbs.swKyberColor} kyber resonance)—unlocking Sith Force Lightning, Force Choke, and Battle Rage!`,
        involvedIds: [tribute.id],
      };
    }
    return null;
  }

  // Dark Jedi (in-between 40–60%): >= 3 total deeds and strictly between 40% and 60% — much rarer!
  if (darkSideRate !== 'off' && total >= 3 && goodRatio > 0.4 && goodRatio < 0.6) {
    if (rng() < (darkSideRate === 'high' ? 0.16 : 0.08)) {
      tbs.forceAlignment = 'dark_jedi';
      tbs.swKyberColor = 'purple';
      return {
        id: makeLogId(),
        category: 'character',
        locationId: tribute.location,
        text: `FORCE AWAKENING (DARK JEDI)! Caught evenly between mercy and cruelty, ${tribute.name} awakens to the volatile twilight of the Force as a rare Dark Jedi (violet kyber resonance)!`,
        involvedIds: [tribute.id],
      };
    }
  }

  return null;
}

export function handleStarWarsDeathHook(
  state: EngineState,
  victim: TributeState,
  killer: TributeState | null,
  logs: LogEntry[],
  makeLogId: () => string,
  rng: () => number,
  causeOfDeath?: string
): void {
  if (state.config.arenaThemeId !== 'star_wars_tatooine') return;
  const sys = ensureStarWarsSystemState(state);

  // 1. Disembark slain crew member from Star Wars vehicle
  const uid = victim.biomeState?.swVehicleUid;
  if (uid && sys.swVehicles?.[uid]) {
    const inst = sys.swVehicles[uid];
    inst.crewIds = inst.crewIds.filter((id) => id !== victim.id);
    if (victim.biomeState) victim.biomeState.swVehicleUid = null;
  }

  // 2. Release any Carbonite captive held by slain captor & clear ALL Tracking Fobs locked onto victim
  for (const id of state.tributeOrder) {
    const other = state.tributes[id];
    if (!other) continue;
    if (other.biomeState?.swTrackingFobTargetId === victim.id) {
      other.biomeState.swTrackingFobTargetId = null;
    }
    if (other.alive && other.biomeState?.swCarboniteCaptorId === victim.id) {
      other.biomeState.swCarboniteCaptorId = null;
      other.biomeState.swCarboniteFrozenTurns = 0;
      logs.push({
        id: makeLogId(),
        category: 'social',
        locationId: other.location,
        text: `CARBONITE THAW! With captor ${victim.name} dead, ${other.name}'s carbonite slab trips its emergency thaw cycle, freeing ${other.name} back into the fight!`,
        involvedIds: [other.id, victim.id],
      });
    }
  }

  // 3. Mandalorian Law of THE DARKSABER — whoever kills the wielder claims it; on non-PvP death it drops in the sand!
  if (victim.weaponId === 'sw_darksaber' || sys.swDarksaberHolderId === victim.id) {
    if (killer && killer.alive) {
      killer.weaponId = 'sw_darksaber';
      sys.swDarksaberHolderId = killer.id;
      sys.swDarksaberDroppedLoc = null;
      killer.spotlightPopularityBonus = Math.min(20, (killer.spotlightPopularityBonus ?? 0) + 2.5);
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: killer.location,
        text: `THE DARKSABER CLAIMED! By ancient Mandalorian creed, ${killer.name} defeats ${victim.name} in combat and ignites the humming black-bladed Darksaber—the ultimate symbol of Outer Rim dominion!`,
        involvedIds: [killer.id, victim.id],
      });
    } else {
      sys.swDarksaberHolderId = null;
      sys.swDarksaberDroppedLoc = victim.location;
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: victim.location,
        text: `THE DARKSABER FALLEN! With ${victim.name}'s death in ${locLabel(state, victim.location)}, the dark-bladed Darksaber tumbles unclaimed into the sand, waiting for another warrior to seize it!`,
        involvedIds: [victim.id],
      });
    }
  }

  // 4. Jabba the Hutt Bounty Payout!
  const bounty = victim.biomeState?.swBountyCredits ?? 0;
  if (bounty > 0) {
    if (victim.biomeState) victim.biomeState.swBountyCredits = 0;
    sys.swBountyTargetIds = (sys.swBountyTargetIds ?? []).filter((id) => id !== victim.id);
    if (killer && killer.alive) {
      const kbs = ensureStarWarsTributeState(killer);
      kbs.swBountiesClaimed = (kbs.swBountiesClaimed ?? 0) + 1;
      kbs.swBactaCount = Math.min(3, (kbs.swBactaCount ?? 0) + 1);
      killer.spotlightPopularityBonus = Math.min(20, (killer.spotlightPopularityBonus ?? 0) + 2.0);
      let bonusCraftNote = grantBeskarIngotAndAutoForge(killer, 1);
      if (!bonusCraftNote && !kbs.swHasJetpack && rng() < 0.55) {
        kbs.swHasJetpack = true;
        kbs.swJetpackRocketUsed = false;
        bonusCraftNote = ' Claiming a Mandalorian Jetpack from Jabba’s syndicate drop!';
      }
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: killer.location,
        text: `BOUNTY COLLECTED! Jabba’s Guild confirms ${victim.name} eliminated (${bounty.toLocaleString()} credits)—dropping a Beskar Ingot and a Bacta Injector to ${killer.name}!${bonusCraftNote}`,
        involvedIds: [killer.id, victim.id],
      });
    }
  }

  // 5. Dune Sea Great Pit of Carkoon dramatic flavor on direct combat Dune Sea kills (~22%)
  // Never trigger after landmines, explosives, traps, poison, starvation, dehydration, or non-combat deaths!
  const lowerCause = (causeOfDeath ?? victim.causeOfDeath ?? '').toLowerCase();
  const isNonCombatOrExplosiveCause =
    Boolean(victim.bodyInaccessible) ||
    /mine|trap|explod|blown|bomb|detonat|grenade|poison|venom|toxic|starv|dehydrat|bleed|bled|infect|hypotherm|drown|burn|fire|suicid|snare|hazard|sandstorm|krayt|inquisitor|sarlacc/.test(
      lowerCause
    );
  if (
    victim.location === 'field' &&
    killer &&
    killer.alive &&
    !isNonCombatOrExplosiveCause &&
    rng() < 0.22
  ) {
    logs.push({
      id: makeLogId(),
      category: 'hazard',
      locationId: 'field',
      text: `INTO THE SARLACC PIT! ${killer.name}'s finishing strike sends ${victim.name} tumbling down the sliding sand funnel of the Great Pit of Carkoon as barbed tentacles snap shut!`,
      involvedIds: [killer.id, victim.id],
    });
  }

  // Note: Force alignment shifts (Jedi <-> Dark Jedi <-> Sith) are driven by good/bad deed ratios via evaluateStarWarsForceDeedTrigger.

  // 7. Clear broken Force Partner link
  if (victim.biomeState?.swForcePartnerId) {
    const partner = state.tributes[victim.biomeState.swForcePartnerId];
    if (partner?.biomeState && partner.biomeState.swForcePartnerId === victim.id) {
      partner.biomeState.swForcePartnerId = null;
      partner.biomeState.swForcePartnerRole = null;
    }
  }
}

// ============================================================================
// PER-PHASE STAR WARS: TATOOINE SIMULATION ENGINE
// ============================================================================

export function processStarWarsPhase(
  state: EngineState,
  pageKind: PageKind,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId: string | null,
    logs: LogEntry[]
  ) => void,
  onWoundCb: (victim: TributeState, desc: string) => void
): void {
  const sys = ensureStarWarsSystemState(state);
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  if (living.length <= 1) return;

  const dayNumber = state.dayNumber;
  const allLocs: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
  const isBloodbath = pageKind === 'bloodbath';
  const isFrozen = (t: TributeState) => (t.biomeState?.swCarboniteFrozenTurns ?? 0) > 0;

  // Sanitize stale Tracking Fobs pointing to dead tributes & sync Darksaber holder
  let actualDarksaberHolder: TributeState | null = null;
  for (const t of living) {
    const fId = t.biomeState?.swTrackingFobTargetId;
    if (fId && !state.tributes[fId]?.alive) {
      t.biomeState!.swTrackingFobTargetId = null;
    }
    if (t.weaponId === 'sw_darksaber') {
      actualDarksaberHolder = t;
    }
  }
  if (actualDarksaberHolder) {
    sys.swDarksaberSpawned = true;
    sys.swDarksaberHolderId = actualDarksaberHolder.id;
    sys.swDarksaberDroppedLoc = null;
  } else if (sys.swDarksaberHolderId && !state.tributes[sys.swDarksaberHolderId]?.alive) {
    sys.swDarksaberHolderId = null;
  }

  // -------------------------------------------------------------------------
  // 1. Vehicle Crew Cohesion, Astromech Auto-Repair & Docking Bay 94 Looting
  // -------------------------------------------------------------------------
  for (const inst of Object.values(sys.swVehicles ?? {})) {
    if (inst.destroyed) continue;
    inst.crewIds = inst.crewIds.filter((id) => state.tributes[id]?.alive);
    if (inst.crewIds.length === 0) continue;
    const def = STAR_WARS_VEHICLES[inst.vehicleId];
    const driver = state.tributes[inst.crewIds[0]];
    if (driver) {
      inst.location = driver.location;
      const keptIds: string[] = [driver.id];
      for (let i = 1; i < inst.crewIds.length; i++) {
        const m = state.tributes[inst.crewIds[i]];
        if (!m || !m.alive) continue;
        const allied =
          Boolean(driver.teamId && m.teamId && driver.teamId === m.teamId) &&
          !(driver.hatedTributes ?? []).some((h) => h.targetId === m.id) &&
          !(m.hatedTributes ?? []).some((h) => h.targetId === driver.id);
        if (allied) {
          m.location = driver.location;
          keptIds.push(m.id);
        } else if (m.biomeState && m.biomeState.swVehicleUid === inst.uid) {
          m.biomeState.swVehicleUid = null;
        }
      }
      inst.crewIds = keptIds;
    }

    // Astromech Droid automatically repairs damaged craft (crew or same-location teammate)!
    if (inst.damagePoints > 0) {
      const crewMembers = inst.crewIds
        .map((id) => state.tributes[id])
        .filter((m): m is TributeState => Boolean(m && m.alive));
      const mechanic =
        crewMembers.find((m) => hasAstromechDroid(m)) ??
        (driver?.teamId
          ? living.find(
              (m) =>
                m.teamId === driver.teamId &&
                m.location === inst.location &&
                !isFrozen(m) &&
                hasAstromechDroid(m)
            )
          : undefined);
      if (mechanic && rng() < 0.78) {
        inst.damagePoints = Math.max(0, inst.damagePoints - 1);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: inst.location,
          text: `ASTROMECH REPAIR! ${mechanic.name}'s Astromech Droid extends a plasma arc-welder and patches the hull of the ${def.name} (${inst.damagePoints}/${inst.maxDamage} damage).`,
          involvedIds: [mechanic.id],
        });
      }
    }

    // Pull unmounted allies in the same location into open seats
    if (driver && inst.crewIds.length < def.maxCrew && driver.teamId) {
      const openAllies = living.filter(
        (t) =>
          t.teamId === driver.teamId &&
          t.location === inst.location &&
          !isFrozen(t) &&
          !inst.crewIds.includes(t.id) &&
          !getTributeStarWarsVehicle(state, t)
      );
      for (const ally of openAllies) {
        if (inst.crewIds.length >= def.maxCrew) break;
        inst.crewIds.push(ally.id);
        ensureStarWarsTributeState(ally).swVehicleUid = inst.uid;
      }
    }
  }

  // Loot Mos Eisley Docking Bay 94 vehicles after bloodbath clears (scales launches with roster size!)
  if (!isBloodbath && (sys.swHangarVehicles?.length ?? 0) > 0) {
    const maxLaunches = Math.max(1, Math.min(3, Math.ceil(living.length / 28)));
    for (let launchIdx = 0; launchIdx < maxLaunches; launchIdx++) {
      if ((sys.swHangarVehicles?.length ?? 0) === 0) break;
      const cornCandidates = living.filter(
        (t) =>
          t.location === 'cornucopia' &&
          !getTributeStarWarsVehicle(state, t) &&
          !isFrozen(t)
      );
      if (cornCandidates.length === 0) break;
      if (rng() >= (launchIdx === 0 ? 0.65 : 0.48)) continue;
      const pilot = cornCandidates[Math.floor(rng() * cornCandidates.length)];
      const vehId = sys.swHangarVehicles!.shift()!;
      const def = STAR_WARS_VEHICLES[vehId];
      const allies = pilot.teamId
        ? cornCandidates.filter((a) => a.id !== pilot.id && a.teamId === pilot.teamId)
        : [];
      const crew = [pilot, ...allies].slice(0, def.maxCrew);
      spawnAndBoardStarWarsVehicle(state, vehId, crew, 'cornucopia');
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `DOCKING BAY 94 LAUNCH! ${formatOxfordNames(crew.map((c) => c.name))} ${crew.length > 1 ? 'hotwire' : 'hotwires'} a fueled ${def.name} inside Mos Eisley Spaceport and ${crew.length > 1 ? 'roar' : 'roars'} out into the desert!`,
        involvedIds: crew.map((c) => c.id),
      });
    }
  }

  // -------------------------------------------------------------------------
  // 2. Carbonite Freeze Countdown & Ally Rescues
  // -------------------------------------------------------------------------
  for (const captive of living) {
    const bs = captive.biomeState;
    if (!bs || (bs.swCarboniteFrozenTurns ?? 0) <= 0) continue;
    const rescuer = living.find(
      (t) =>
        t.id !== captive.id &&
        t.location === captive.location &&
        t.teamId &&
        t.teamId === captive.teamId &&
        !isFrozen(t)
    );
    if (rescuer && rng() < 0.50) {
      bs.swCarboniteFrozenTurns = 0;
      bs.swCarboniteCaptorId = null;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: captive.location,
        text: `CARBONITE RESCUE! Sneaking past the guards in ${locLabel(state, captive.location)}, ${rescuer.name} triggers the thaw levers and pulls ${captive.name} free from the carbonite slab!`,
        involvedIds: [rescuer.id, captive.id],
      });
    } else {
      bs.swCarboniteFrozenTurns = Math.max(0, (bs.swCarboniteFrozenTurns ?? 1) - 1);
      if (bs.swCarboniteFrozenTurns === 0) {
        bs.swCarboniteCaptorId = null;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: captive.location,
          text: `HIBERNATION THAW: ${captive.name}'s carbonite slab finally cycles down in ${locLabel(state, captive.location)}, releasing ${captive.name} blinking back into the desert sun!`,
          involvedIds: [captive.id],
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // 3. Kyber Crystal Upgrades, Team Force Healing, Bacta & Master/Apprentice
  // (Force awakening & Jedi <-> Dark Jedi <-> Sith shifts occur immediately on good/bad deeds!)
  // -------------------------------------------------------------------------

  // Kyber Crystal Saber Upgrade for Force users (never overwrites Darksaber or re-rolls same saber!)
  const kyberSeekers = living.filter(
    (t) =>
      t.biomeState?.forceAlignment &&
      !isFrozen(t) &&
      t.weaponId !== 'sw_darksaber' &&
      t.weaponId !== 'sw_saberstaff' &&
      t.weaponId !== 'sw_crossguard_saber'
  );
  if (kyberSeekers.length > 0 && dayNumber >= 2 && rng() < 0.22) {
    const jedi = kyberSeekers[Math.floor(rng() * kyberSeekers.length)];
    const isDark = jedi.biomeState?.forceAlignment === 'dark';
    const isDarkJedi = jedi.biomeState?.forceAlignment === 'dark_jedi';
    const alreadyHasBasicSaber = jedi.weaponId === 'sw_lightsaber';
    const newSaber = alreadyHasBasicSaber
      ? jedi.str > jedi.dex
        ? 'sw_crossguard_saber'
        : 'sw_saberstaff'
      : jedi.str > jedi.dex
      ? 'sw_crossguard_saber'
      : isDark || isDarkJedi || rng() < 0.5
      ? 'sw_saberstaff'
      : 'sw_lightsaber';
    jedi.weaponId = newSaber;
    const color =
      jedi.biomeState?.swKyberColor ?? (isDark ? 'crimson' : isDarkJedi ? 'purple' : 'blue');
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: jedi.location,
      text: alreadyHasBasicSaber
        ? `KYBER CRYSTAL REFORGED! Meditating inside a hidden sandstone cavern, ${jedi.name} upgrades ${getPronouns(jedi).poss} blade into a glowing ${color}-bladed ${WEAPONS[newSaber]?.name ?? 'Lightsaber'}!`
        : `KYBER CRYSTAL ATTUNED! Guided by the Force inside a hidden sandstone cavern, ${jedi.name} assembles a glowing ${color}-bladed ${WEAPONS[newSaber]?.name ?? 'Lightsaber'}!`,
      involvedIds: [jedi.id],
    });
  }

  // Light Side Force Healing (self OR injured teammate!)
  const lightHealers = living.filter(
    (t) => t.biomeState?.forceAlignment === 'light' && !isFrozen(t)
  );
  if (lightHealers.length > 0 && rng() < 0.28) {
    const healer = lightHealers[Math.floor(rng() * lightHealers.length)];
    const injuredAlly = healer.teamId
      ? living.find(
          (a) =>
            a.id !== healer.id &&
            a.teamId === healer.teamId &&
            a.location === healer.location &&
            a.criticalInjuries.length > 0
        )
      : null;
    const patient = healer.criticalInjuries.length > 0 ? healer : injuredAlly;
    if (patient && patient.criticalInjuries.length > 0) {
      patient.criticalInjuries.shift();
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        locationId: healer.location,
        text:
          patient.id === healer.id
            ? `FORCE HEALING: ${healer.name} enters a serene Jedi trance and mends a critical injury through the Light Side.`
            : `FORCE HEALING: Placing a calm hand over ${patient.name}'s wounds, ${healer.name} channels the Light Side of the Force to mend ${patient.name}'s critical injury!`,
        involvedIds: patient.id === healer.id ? [healer.id] : [healer.id, patient.id],
      });
    }
  }

  // Bacta Injector Auto-Heal for any injured tribute carrying Bacta
  for (const t of living) {
    if (!isFrozen(t) && (t.biomeState?.swBactaCount ?? 0) > 0 && t.criticalInjuries.length > 0 && rng() < 0.7) {
      t.biomeState!.swBactaCount = Math.max(0, (t.biomeState!.swBactaCount ?? 1) - 1);
      t.criticalInjuries.shift();
      logs.push({
        id: makeEntryId(),
        category: 'medical',
        locationId: t.location,
        text: `BACTA INJECTOR: ${t.name} slaps a cold Bacta Injector against ${getPronouns(t).poss} wound, rapidly knitting torn tissue and clearing a critical injury.`,
        involvedIds: [t.id],
      });
    }
  }

  // Master & Padawan (Light) / Rule of Two (Dark) Pairing between already-awakened Force users of matching alignment
  const unpartneredForce = living.filter(
    (t) =>
      (t.biomeState?.forceAlignment === 'light' || t.biomeState?.forceAlignment === 'dark') &&
      !t.biomeState.swForcePartnerId &&
      t.teamId &&
      !isFrozen(t)
  );
  if (unpartneredForce.length >= 2 && rng() < 0.42) {
    for (let i = 0; i < unpartneredForce.length; i++) {
      const a = unpartneredForce[i];
      const match = unpartneredForce.find(
        (b, j) =>
          j > i &&
          b.teamId === a.teamId &&
          b.biomeState?.forceAlignment === a.biomeState?.forceAlignment
      );
      if (match) {
        const master = a.int + a.kills >= match.int + match.kills ? a : match;
        const apprentice = master.id === a.id ? match : a;
        const isDark = master.biomeState?.forceAlignment === 'dark';
        master.biomeState!.swForcePartnerId = apprentice.id;
        master.biomeState!.swForcePartnerRole = 'master';
        apprentice.biomeState!.swForcePartnerId = master.id;
        apprentice.biomeState!.swForcePartnerRole = isDark ? 'apprentice' : 'padawan';
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: master.location,
          text: isDark
            ? `THE RULE OF TWO! Bound in shadow, ${master.name} takes ${apprentice.name} as a Sith Apprentice (+1.0 shared Dark Side combat synergy—until the Apprentice dares usurp the Master!).`
            : `MASTER & PADAWAN! Beneath the twin suns, ${master.name} begins training ${apprentice.name} in the Jedi arts (+0.8 shared Light Side combat harmony!).`,
          involvedIds: [master.id, apprentice.id],
        });
        break;
      }
    }
  }

  // Rule of Two Betrayal Tension: Ambitious Sith Apprentice may strike down their Master!
  if (dayNumber >= 3 && rng() < 0.22) {
    const sithApprentice = living.find(
      (t) =>
        t.biomeState?.forceAlignment === 'dark' &&
        t.biomeState.swForcePartnerRole === 'apprentice' &&
        t.biomeState.swForcePartnerId &&
        !isFrozen(t) &&
        state.tributes[t.biomeState.swForcePartnerId]?.alive &&
        state.tributes[t.biomeState.swForcePartnerId]?.location === t.location
    );
    if (sithApprentice) {
      const master = state.tributes[sithApprentice.biomeState!.swForcePartnerId!];
      if (master && master.alive) {
        sithApprentice.biomeState!.swForcePartnerId = null;
        sithApprentice.biomeState!.swForcePartnerRole = null;
        master.biomeState!.swForcePartnerId = null;
        master.biomeState!.swForcePartnerRole = null;
        // Always split the betraying apprentice cleanly out of the Master's team!
        detachTributeFromTeamForBetrayal(state, sithApprentice);
        sithApprentice.hatedTributes.push({ targetId: master.id, reason: 'Rule of Two Sith ambition', kind: 'betrayed_team' });
        master.hatedTributes.push({ targetId: sithApprentice.id, reason: 'Rule of Two betrayal by apprentice', kind: 'betrayed_team' });
        if (sithApprentice.str + sithApprentice.dex + rng() * 3 > master.str + master.dex + 1.5) {
          logs.push({
            id: makeEntryId(),
            category: 'betrayal',
            locationId: master.location,
            text: `RULE OF TWO BETRAYAL! Fulfilling the Sith creed, Apprentice ${sithApprentice.name} ignites a crimson blade through Master ${master.name}'s back in ${locLabel(state, master.location)}—claiming the mantle of Dark Lord!`,
            involvedIds: [sithApprentice.id, master.id],
            diedIds: [master.id],
            betrayerIds: [sithApprentice.id],
          });
          killTributeCb(master, `struck down in a Rule of Two Sith betrayal by ${sithApprentice.name}`, sithApprentice.id, logs);
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'betrayal',
            locationId: master.location,
            text: `RULE OF TWO DUEL! Apprentice ${sithApprentice.name} attempts to strike down Sith Master ${master.name} in ${locLabel(state, master.location)}, but ${master.name} blasts ${sithApprentice.name} back with Force Lightning, shattering their alliance!`,
            involvedIds: [sithApprentice.id, master.id],
            betrayerIds: [sithApprentice.id],
          });
          onWoundCb(sithApprentice, `${master.name}'s Sith counter-strike`);
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. Jabba the Hutt's Bounty Board & Tracking Fobs
  // -------------------------------------------------------------------------
  const bountyThreat = state.config.starWarsBountyThreat ?? 'standard';
  sys.swBountyTargetIds = (sys.swBountyTargetIds ?? []).filter((id) => state.tributes[id]?.alive);
  const maxBounties =
    bountyThreat === 'off'
      ? 0
      : bountyThreat === 'brutal'
      ? Math.min(5, Math.ceil(living.length / 5))
      : Math.min(3, Math.ceil(living.length / 8));
  const bountyPostOdds = bountyThreat === 'brutal' ? 0.76 : 0.45;
  if (bountyThreat !== 'off' && dayNumber >= 1 && sys.swBountyTargetIds.length < maxBounties && rng() < bountyPostOdds) {
    const bountyCandidates = living
      .filter((t) => !(t.biomeState?.swBountyCredits ?? 0))
      .sort(
        (a, b) =>
          b.kills * 2 +
          (b.biomeState?.forceAlignment ? 3 : 0) +
          (b.weaponId === 'sw_darksaber' ? 5 : 0) -
          (a.kills * 2 +
            (a.biomeState?.forceAlignment ? 3 : 0) +
            (a.weaponId === 'sw_darksaber' ? 5 : 0))
      );
    const target = bountyCandidates[0];
    if (target) {
      const credits = 5000 + target.kills * 3000 + (target.biomeState?.forceAlignment ? 5000 : 0);
      ensureStarWarsTributeState(target).swBountyCredits = credits;
      sys.swBountyTargetIds.push(target.id);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `JABBA'S BOUNTY POSTED! Holographic pucks light up across Mos Eisley: ${credits.toLocaleString()} credits and pure Beskar for the head of ${target.name} (${target.biomeState?.forceAlignment ? 'Force-Sensitive' : `${target.kills} kills`})!`,
        involvedIds: [target.id],
      });
    }
  }

  // Tributes pick up a Tracking Fob locked onto an active bounty!
  if (bountyThreat !== 'off' && sys.swBountyTargetIds.length > 0 && rng() < (bountyThreat === 'brutal' ? 0.70 : 0.44)) {
    const hunters = living.filter(
      (t) =>
        !isFrozen(t) &&
        !t.biomeState?.swTrackingFobTargetId &&
        !(t.biomeState?.swBountyCredits ?? 0) &&
        (t.location === 'cornucopia' || rng() < 0.35)
    );
    if (hunters.length > 0) {
      const hunter = hunters[Math.floor(rng() * hunters.length)];
      const validTargets = sys.swBountyTargetIds.filter(
        (id) =>
          id !== hunter.id &&
          Boolean(state.tributes[id]?.alive) &&
          (!hunter.teamId || state.tributes[id]?.teamId !== hunter.teamId)
      );
      if (validTargets.length > 0) {
        const bId = validTargets[Math.floor(rng() * validTargets.length)];
        const bTarget = state.tributes[bId];
        ensureStarWarsTributeState(hunter).swTrackingFobTargetId = bId;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: hunter.location,
          text: `TRACKING FOB ACQUIRED! ${hunter.name} claims a beeping Bounty Guild Tracking Fob locked onto ${bTarget.name} (+2.0 combat bonus vs. target)!`,
          involvedIds: [hunter.id, bTarget.id],
        });
      }
    }
  }

  // Carbonite Capture by a Bounty Hunter (rare dramatic freeze!)
  if (bountyThreat !== 'off' && dayNumber >= 2 && rng() < (bountyThreat === 'brutal' ? 0.34 : 0.16)) {
    const captor = living.find(
      (t) =>
        !isFrozen(t) &&
        t.biomeState?.swTrackingFobTargetId &&
        state.tributes[t.biomeState.swTrackingFobTargetId]?.alive &&
        state.tributes[t.biomeState.swTrackingFobTargetId]?.location === t.location
    );
    if (captor) {
      const target = state.tributes[captor.biomeState!.swTrackingFobTargetId!];
      if (target && target.alive && !isFrozen(target) && rng() < (bountyThreat === 'brutal' ? 0.65 : 0.48)) {
        const tbs = ensureStarWarsTributeState(target);
        tbs.swCarboniteFrozenTurns = 2;
        tbs.swCarboniteCaptorId = captor.id;
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: captor.location,
          text: `CARBONITE FREEZE! Ambushing bounty target ${target.name} with a portable cryo-rig in ${locLabel(state, captor.location)}, ${captor.name} encases ${getPronouns(target).obj} in solid carbonite (immobilized for 2 phases unless rescued)!`,
          involvedIds: [captor.id, target.id],
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // 5. Unique 1-of-1 THE DARKSABER Spawn & Non-PvP Reclaim (Day 2+)
  // -------------------------------------------------------------------------
  if (!sys.swDarksaberSpawned && dayNumber >= 2 && rng() < 0.30) {
    const eligible = living.filter((t) => !isFrozen(t));
    const finder = eligible[Math.floor(rng() * eligible.length)];
    if (finder) {
      sys.swDarksaberSpawned = true;
      sys.swDarksaberHolderId = finder.id;
      sys.swDarksaberDroppedLoc = null;
      finder.weaponId = 'sw_darksaber';
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: finder.location,
        text: `MYTHIC RELIC DISCOVERED — THE DARKSABER! Breaking open a buried Mandalorian covert vault in ${locLabel(state, finder.location)}, ${finder.name} ignites the legendary black-bladed Darksaber (Tier 5—passes only to whoever slays ${getPronouns(finder).obj} in combat)!`,
        involvedIds: [finder.id],
      });
    }
  } else if (sys.swDarksaberSpawned && !sys.swDarksaberHolderId && rng() < 0.48) {
    const dropLoc = sys.swDarksaberDroppedLoc;
    const sameLocClaimants = dropLoc
      ? living.filter((t) => !isFrozen(t) && t.location === dropLoc)
      : [];
    const pool = sameLocClaimants.length > 0 ? sameLocClaimants : living.filter((t) => !isFrozen(t));
    const reclaimer = pool[Math.floor(rng() * pool.length)];
    if (reclaimer) {
      sys.swDarksaberHolderId = reclaimer.id;
      sys.swDarksaberDroppedLoc = null;
      reclaimer.weaponId = 'sw_darksaber';
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: reclaimer.location,
        text: `THE DARKSABER RECLAIMED! Digging the humming obsidian hilt out of the dunes in ${locLabel(state, reclaimer.location)}, ${reclaimer.name} ignites the unclaimed Darksaber!`,
        involvedIds: [reclaimer.id],
      });
    }
  }

  // -------------------------------------------------------------------------
  // 6. Roaming Jawa Sandcrawler (Trade Tech/Beskar/Droids or Salvage Clash!)
  // -------------------------------------------------------------------------
  sys.swSandcrawlerLoc = allLocs[Math.floor(rng() * allLocs.length)];
  const sandcrawlerVisitors = living.filter(
    (t) => t.location === sys.swSandcrawlerLoc && !isFrozen(t)
  );
  if (sandcrawlerVisitors.length > 0 && rng() < 0.50) {
    const visitor = sandcrawlerVisitors[Math.floor(rng() * sandcrawlerVisitors.length)];
    const vbs = ensureStarWarsTributeState(visitor);
    if (visitor.morality === 'evil' && rng() < 0.35) {
      if (visitor.str + visitor.dex >= 6) {
        vbs.swThermalDetonators = Math.min(2, (vbs.swThermalDetonators ?? 0) + 1);
        vbs.swBactaCount = Math.min(3, (vbs.swBactaCount ?? 0) + 1);
        const beskarNote = grantBeskarIngotAndAutoForge(visitor, 1);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: visitor.location,
          text: `JAWA SANDCRAWLER RAID! ${visitor.name} storms the rattling tread-crawler in ${locLabel(state, visitor.location)}, scattering Jawas and looting a Beskar Ingot, Thermal Detonator, and Bacta Injector!${beskarNote}`,
          involvedIds: [visitor.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: visitor.location,
          text: `"UTINNI!" Trying to rob the Jawa Sandcrawler in ${locLabel(state, visitor.location)}, ${visitor.name} gets blasted backward by a volley of Jawa Ion Blasters!`,
          involvedIds: [visitor.id],
        });
        onWoundCb(visitor, 'Jawa Ion Blaster volley');
      }
    } else {
      // Barter with Jawas — NEVER downgrade Darksaber or Tier 3+ weapons!
      const roll = rng();
      const curTier = WEAPONS[visitor.weaponId]?.tier ?? 0;
      const canOfferIonBlaster = visitor.weaponId !== 'sw_darksaber' && curTier < 3;
      const canOfferDroid = !hasAstromechDroid(visitor);
      let lootDesc = '';
      let forgeNote = '';
      if (roll < 0.24 && visitor.armorId !== 'sw_beskar_plate') {
        forgeNote = grantBeskarIngotAndAutoForge(visitor, 1);
        lootDesc = 'a salvaged Imperial Beskar Ingot';
      } else if (roll < 0.42 && canOfferDroid) {
        const droidName = grantAstromechDroidCompanion(visitor, rng);
        lootDesc = `a refurbished Astromech Droid (${droidName}, auto-repairs damaged vehicles!)`;
      } else if (roll < 0.60 && !vbs.swHasJetpack) {
        vbs.swHasJetpack = true;
        vbs.swJetpackRocketUsed = false;
        lootDesc = 'a refurbished Mandalorian Jetpack (with 1 homing rocket)';
      } else if (roll < 0.78) {
        vbs.swThermalDetonators = Math.min(2, (vbs.swThermalDetonators ?? 0) + 1);
        lootDesc = 'a black-market Thermal Detonator';
      } else if (roll < 0.90 || !canOfferIonBlaster) {
        vbs.swBactaCount = Math.min(3, (vbs.swBactaCount ?? 0) + 1);
        lootDesc = 'a fresh Bacta Injector';
      } else {
        visitor.weaponId = 'sw_ion_blaster';
        lootDesc = 'a modified Jawa Ion Blaster (anti-vehicle EMP)';
      }
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: visitor.location,
        text: `JAWA SANDCRAWLER BARTER: Flagging down the towering Sandcrawler in ${locLabel(state, visitor.location)}, ${visitor.name} trades scrap power-cells to chattering Jawas for ${lootDesc}!${forgeNote}`,
        involvedIds: [visitor.id],
      });
    }
  }

  // -------------------------------------------------------------------------
  // 7. Roaming Imperial Sandtrooper Patrol (Jedi Mind Trick, AT-ST Hijack, or Beskar Salvage!)
  // -------------------------------------------------------------------------
  sys.swImperialPatrolLoc = allLocs[Math.floor(rng() * allLocs.length)];
  const impTargets = living.filter((t) => t.location === sys.swImperialPatrolLoc && !isFrozen(t));
  if (impTargets.length > 0 && rng() < 0.36) {
    const t = impTargets[Math.floor(rng() * impTargets.length)];
    if (t.biomeState?.forceAlignment === 'light' && rng() < 0.65) {
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: t.location,
        text: `JEDI MIND TRICK! Cornered by an Imperial Sandtrooper Dewback Patrol in ${locLabel(state, t.location)}, ${t.name} waves a calm hand—"Move along"—and the squad marches right past!`,
        involvedIds: [t.id],
      });
    } else if (dayNumber >= 2 && !getTributeStarWarsVehicle(state, t) && t.str + t.dex >= 5 && rng() < 0.38) {
      const allies = t.teamId
        ? impTargets.filter((a) => a.id !== t.id && a.teamId === t.teamId && !getTributeStarWarsVehicle(state, a))
        : [];
      const crew = [t, ...allies].slice(0, 2);
      spawnAndBoardStarWarsVehicle(state, 'at_st', crew, t.location);
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: t.location,
        text: `IMPERIAL AT-ST HIJACKED! Ambushing the Sandtrooper garrison in ${locLabel(state, t.location)}, ${formatOxfordNames(crew.map((c) => c.name))} commandeer a towering Imperial AT-ST Scout Walker!`,
        involvedIds: crew.map((c) => c.id),
      });
    } else if (t.dex + t.int >= 5 || rng() < 0.55) {
      let lootText = 'an Imperial supply case';
      if (t.weaponId !== 'sw_darksaber' && (WEAPONS[t.weaponId]?.tier ?? 0) < 3) {
        t.weaponId = 'sw_e11_blaster';
        lootText = 'an E-11 Blaster Rifle';
      }
      let beskarNote = '';
      if (rng() < 0.38) {
        beskarNote = grantBeskarIngotAndAutoForge(t, 1);
        lootText = lootText === 'an Imperial supply case' ? 'a stamped Imperial Beskar Ingot' : `${lootText} and a stamped Imperial Beskar Ingot`;
      }
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: t.location,
        text: `IMPERIAL PATROL SKIRMISH: ${t.name} outflanks a squad of Imperial Sandtroopers in ${locLabel(state, t.location)}, escaping with ${lootText}!${beskarNote}`,
        involvedIds: [t.id],
      });
    } else {
      const tp = getPronouns(t);
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: t.location,
        text: `IMPERIAL PATROL AMBUSH! Sandtroopers pin down ${t.name} in ${locLabel(state, t.location)} with heavy repeating-blaster fire before ${tp.subj} ${tp.subj === 'they' ? 'scramble' : 'scrambles'} away wounded!`,
        involvedIds: [t.id],
      });
      onWoundCb(t, 'Imperial Sandtrooper blaster fire');
    }
  }

  // -------------------------------------------------------------------------
  // 8. Roaming Tusken Raider War-Party (Parley or Canyon Clash)
  // -------------------------------------------------------------------------
  sys.swTuskenPartyLoc = rng() < 0.6 ? 'forest' : 'field';
  const tuskenTargets = living.filter((t) => t.location === sys.swTuskenPartyLoc && !isFrozen(t));
  if (tuskenTargets.length > 0 && rng() < 0.28) {
    const t = tuskenTargets[Math.floor(rng() * tuskenTargets.length)];
    if ((t.cha >= 3 || t.morality === 'good') && rng() < 0.55) {
      if (t.armorId === 'none') t.armorId = 'sw_tusken_wraps';
      if (t.weaponId !== 'sw_darksaber' && (WEAPONS[t.weaponId]?.tier ?? 0) < 3) {
        t.weaponId = rng() < 0.5 ? 'sw_cycler_rifle' : 'sw_gaffi_stick';
      }
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: t.location,
        text: `TUSKEN RAIDER PARLEY: Offering water and respect in ${locLabel(state, t.location)}, ${t.name} earns safe passage from a Tusken tribe—receiving ${WEAPONS[t.weaponId]?.name ?? 'Tusken gear'}!`,
        involvedIds: [t.id],
      });
    } else if (t.str + t.dex >= 5) {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: t.location,
        text: `TUSKEN RAIDER RAID: ${t.name} fights off a howling band of Tusken Raiders in ${locLabel(state, t.location)} and drives them back into the rocks!`,
        involvedIds: [t.id],
      });
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: t.location,
        text: `TUSKEN SNIPER FIRE! A Tusken Cycler Rifle cracks from the sandstone ridges of ${locLabel(state, t.location)}, tearing a bleeding wound across ${t.name}!`,
        involvedIds: [t.id],
      });
      onWoundCb(t, 'Tusken Cycler Rifle shot');
    }
  }

  // -------------------------------------------------------------------------
  // 9. Roaming Imperial Inquisitor Boss (Hunts Force-Sensitives & Bounties!)
  // -------------------------------------------------------------------------
  if (bountyThreat !== 'off' && dayNumber >= 2 && !sys.swInquisitorDefeated) {
    if (!sys.swInquisitorLoc && rng() < (bountyThreat === 'brutal' ? 0.72 : 0.45)) {
      sys.swInquisitorLoc = 'cornucopia';
      sys.swInquisitorHp = 3;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `IMPERIAL INQUISITOR LANDS ON TATOOINE! A black TIE Advanced touches down at Mos Eisley Spaceport—a spinning double-bladed Imperial Inquisitor steps out to hunt Force-sensitives and high-value tributes!`,
      });
    } else if (sys.swInquisitorLoc) {
      // Pick prey across ALL Force-sensitives & bounty targets (randomized/weighted, not always District 1!)
      const preyPool = living.filter(
        (t) =>
          !isFrozen(t) &&
          (Boolean(t.biomeState?.forceAlignment) || (t.biomeState?.swBountyCredits ?? 0) > 0)
      );
      const prey =
        preyPool.length > 0
          ? preyPool[Math.floor(rng() * preyPool.length)]
          : null;
      sys.swInquisitorLoc =
        prey && rng() < 0.65 ? prey.location : allLocs[Math.floor(rng() * allLocs.length)];
      const inqTargets = living.filter((t) => t.location === sys.swInquisitorLoc && !isFrozen(t));
      if (inqTargets.length > 0 && rng() < (bountyThreat === 'brutal' ? 0.64 : 0.42)) {
        const forceInSector = inqTargets.filter((t) => Boolean(t.biomeState?.forceAlignment));
        const target =
          forceInSector.length > 0
            ? forceInSector[Math.floor(rng() * forceInSector.length)]
            : inqTargets[Math.floor(rng() * inqTargets.length)];
        const squad = target.teamId
          ? inqTargets.filter((a) => a.teamId === target.teamId).slice(0, 3)
          : [target];
        const squadPower = squad.reduce(
          (acc, m) => acc + estimateStarWarsFootScore(m) + (getActiveCombatStarWarsVehicle(state, m)?.score ?? 0) * 0.4,
          0
        );
        if (squadPower + rng() * 4 >= (bountyThreat === 'brutal' ? 13.5 : 12.0)) {
          sys.swInquisitorHp = Math.max(0, (sys.swInquisitorHp ?? 3) - 1);
          if (sys.swInquisitorHp <= 0) {
            sys.swInquisitorDefeated = true;
            sys.swInquisitorLoc = null;
            const slayer = squad[0];
            let rewardLabel = 'an Imperial Beskar Ingot';
            if (!sys.swDarksaberSpawned) {
              sys.swDarksaberSpawned = true;
              sys.swDarksaberHolderId = slayer.id;
              sys.swDarksaberDroppedLoc = null;
              slayer.weaponId = 'sw_darksaber';
              rewardLabel = 'the legendary Darksaber';
            } else if (slayer.weaponId !== 'sw_darksaber') {
              slayer.weaponId = 'sw_saberstaff';
              rewardLabel = WEAPONS.sw_saberstaff?.name ?? 'a Saberstaff';
            }
            const beskarNote = grantBeskarIngotAndAutoForge(slayer, 1);
            slayer.spotlightPopularityBonus = Math.min(20, (slayer.spotlightPopularityBonus ?? 0) + 3.0);
            for (const m of squad) {
              recordRandomEnemyKill(m, 'Imperial Inquisitor (Boss)', 1);
            }
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: target.location,
              text: `IMPERIAL INQUISITOR SLAIN! ${formatOxfordNames(squad.map((m) => m.name))} shatter the Imperial Inquisitor's spinning crimson blade in ${locLabel(state, target.location)}—${slayer.name} claims ${rewardLabel} and a Beskar Ingot!${beskarNote}`,
              involvedIds: squad.map((m) => m.id),
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: target.location,
              text: `INQUISITOR CLASH! ${formatOxfordNames(squad.map((m) => m.name))} drive back the Imperial Inquisitor in ${locLabel(state, target.location)}, cracking the Inquisitor's armor (${sys.swInquisitorHp}/3 HP remaining)!`,
              involvedIds: squad.map((m) => m.id),
            });
          }
        } else if (rng() < (bountyThreat === 'brutal' ? 0.62 : 0.42) && target.armorId !== 'sw_beskar_plate') {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `IMPERIAL INQUISITOR EXECUTION! Cornering ${target.name} in ${locLabel(state, target.location)}, the Imperial Inquisitor cuts ${getPronouns(target).obj} down with a whirring double-bladed crimson saber!`,
            involvedIds: [target.id],
            diedIds: [target.id],
          });
          killTributeCb(target, 'cut down by the Imperial Inquisitor', null, logs);
        } else {
          const tp = getPronouns(target);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `IMPERIAL INQUISITOR AMBUSH! The Inquisitor slashes ${target.name} across the desert floor in ${locLabel(state, target.location)} before ${tp.subj} ${tp.subj === 'they' ? 'escape' : 'escapes'} bleeding!`,
            involvedIds: [target.id],
          });
          onWoundCb(target, 'Imperial Inquisitor saber slash');
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 10. Dune Sea Greater Krayt Dragon Hunt -> Krayt Dragon Pearl (Mythic Upgrade!)
  // -------------------------------------------------------------------------
  const duneHunters = living.filter(
    (t) =>
      t.location === 'field' &&
      !isFrozen(t) &&
      !t.biomeState?.swHasKraytPearl &&
      (t.biomeState?.forceAlignment || isLightsaberWeapon(t.weaponId) || t.str >= 3)
  );
  if (duneHunters.length > 0 && dayNumber >= 2 && rng() < 0.16) {
    const hunter = duneHunters[Math.floor(rng() * duneHunters.length)];
    const power = estimateStarWarsFootScore(hunter) + (hunter.biomeState?.swThermalDetonators ? 3 : 0);
    if (power + rng() * 4 >= 10.5) {
      ensureStarWarsTributeState(hunter).swHasKraytPearl = true;
      const curTier = WEAPONS[hunter.weaponId]?.tier ?? 0;
      // Never overwrite Darksaber or Tier 3+ non-saber weapons (Bowcaster, Disruptor, Beskar Spear, etc.)
      if (
        !isLightsaberWeapon(hunter.weaponId) &&
        hunter.weaponId !== 'sw_darksaber' &&
        (Boolean(hunter.biomeState?.forceAlignment) || curTier <= 2)
      ) {
        hunter.weaponId = 'sw_lightsaber';
      }
      const isSaber = isLightsaberWeapon(hunter.weaponId);
      const bonusLabel = isSaber ? '+1.5 Mythic Plasma Combat' : '+1.3 Krayt Pearl Overcharge';
      hunter.spotlightPopularityBonus = Math.min(20, (hunter.spotlightPopularityBonus ?? 0) + 3.0);
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        locationId: 'field',
        text: `KRAYT DRAGON SLAIN! Bringing down a burrowing Greater Krayt Dragon in the Dune Sea, ${hunter.name} carves a luminous Krayt Dragon Pearl from its gullet—supercharging ${getPronouns(hunter).poss} ${WEAPONS[hunter.weaponId]?.name ?? 'weapon'} (${bonusLabel})!`,
        involvedIds: [hunter.id],
      });
    } else {
      const hp = getPronouns(hunter);
      logs.push({
        id: makeEntryId(),
        category: 'wildlife',
        locationId: 'field',
        text: `KRAYT DRAGON ACID SPRAY! A Greater Krayt Dragon erupts beneath ${hunter.name} in the Dune Sea, scorching ${hp.obj} with caustic venom as ${hp.subj} ${hp.subj === 'they' ? 'scramble' : 'scrambles'} over a dune!`,
        involvedIds: [hunter.id],
      });
      onWoundCb(hunter, 'Greater Krayt Dragon acid spray');
    }
  }
}

// ============================================================================
// LIVE ARENA MAP OVERLAY
// ============================================================================

export function buildStarWarsMapOverlay(state: EngineState): BiomeMapOverlayState | undefined {
  if (state.config.arenaThemeId !== 'star_wars_tatooine') return undefined;
  const sys = state.biomeSystemState;
  if (!sys) return undefined;

  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  const pushBadge = (
    loc: LocationId,
    label: string,
    tone: 'danger' | 'warn' | 'info' | 'magic'
  ) => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    sectorOverlays[loc]!.badges.push({ label, tone });
  };

  if (sys.swSandcrawlerLoc) {
    entities.push({
      id: 'sw_sandcrawler',
      name: 'Jawa Sandcrawler',
      location: sys.swSandcrawlerLoc,
      colorHex: '#D97706',
      icon: 'army',
      detail: 'Barter scrap for Bacta, Detonators, Beskar & Jetpacks',
    });
    pushBadge(sys.swSandcrawlerLoc, 'Jawa Sandcrawler', 'info');
  }

  if (sys.swImperialPatrolLoc) {
    entities.push({
      id: 'sw_imperial_patrol',
      name: 'Sandtrooper Patrol',
      location: sys.swImperialPatrolLoc,
      colorHex: '#94A3B8',
      icon: 'army',
      detail: 'Imperial Dewback sweep (Mind Trick or hijack AT-ST)',
    });
    pushBadge(sys.swImperialPatrolLoc, 'Imperial Patrol', 'warn');
  }

  if (sys.swTuskenPartyLoc) {
    pushBadge(sys.swTuskenPartyLoc, 'Tusken War-Party', 'warn');
  }

  if (sys.swInquisitorLoc && !sys.swInquisitorDefeated) {
    entities.push({
      id: 'sw_inquisitor',
      name: 'Imperial Inquisitor',
      location: sys.swInquisitorLoc,
      colorHex: '#EF4444',
      icon: 'army',
      detail: `Hunting Force-sensitives (HP ${sys.swInquisitorHp ?? 3}/3)`,
    });
    pushBadge(sys.swInquisitorLoc, `Inquisitor (${sys.swInquisitorHp ?? 3}/3 HP)`, 'danger');
  }

  const dsHolder = sys.swDarksaberHolderId ? state.tributes[sys.swDarksaberHolderId] : null;
  if (dsHolder && dsHolder.alive) {
    pushBadge(dsHolder.location, `Darksaber: ${dsHolder.name}`, 'magic');
  }

  const activeVehs = Object.values(sys.swVehicles ?? {}).filter(
    (v) => !v.destroyed && v.crewIds.some((id) => state.tributes[id]?.alive)
  );
  const vehCounts: Partial<Record<LocationId, number>> = {};
  for (const v of activeVehs) {
    vehCounts[v.location] = (vehCounts[v.location] ?? 0) + 1;
  }
  for (const [loc, cnt] of Object.entries(vehCounts) as [LocationId, number][]) {
    pushBadge(loc, `${cnt} Repulsor Craft`, 'info');
  }

  const activeBounties = (sys.swBountyTargetIds ?? [])
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
  for (const bt of activeBounties.slice(0, 2)) {
    pushBadge(
      bt.location,
      `Bounty: ${bt.name} (${(bt.biomeState?.swBountyCredits ?? 5000).toLocaleString()}cr)`,
      'warn'
    );
  }

  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t) => t && t.alive);
  const lightCount = living.filter((t) => t.biomeState?.forceAlignment === 'light').length;
  const darkJediCount = living.filter((t) => t.biomeState?.forceAlignment === 'dark_jedi').length;
  const darkCount = living.filter((t) => t.biomeState?.forceAlignment === 'dark').length;

  return {
    bannerTitle: 'Outer Rim Tactical Scanner',
    bannerDetail: `Jedi ${lightCount}${darkJediCount > 0 ? ` · Dark Jedi ${darkJediCount}` : ''} · Sith ${darkCount} · ${activeVehs.length} Active Craft · ${activeBounties.length} Active Bount${activeBounties.length === 1 ? 'y' : 'ies'}`,
    entities,
    sectorOverlays,
  };
}
