import {
  ARMORS,
  WEAPONS,
  type BiomeMapEntity,
  type BiomeMapOverlayState,
  type BiomeSectorOverlay,
  type EngineState,
  type LocationId,
  type LogEntry,
  type MadMaxVehicleId,
  type MadMaxVehicleInstance,
  type PageKind,
  type TributeState,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { getPronouns } from './weaponsAndText';
import {
  enforceAllCriticalInjuryIncapacitations,
  isCriticallyIncapacitated,
} from './injuriesAndNeeds';

export interface MadMaxVehicleDef {
  id: MadMaxVehicleId;
  name: string;
  maxCrew: number;
  baseCombat: number;
  maxDamage: number;
  fuelBurnPerPhase: number;
  flying?: boolean;
  saltFlatBonus: number;
  hijackBonus: number;
  roleLabels: string[];
  desc: string;
}

export const MAD_MAX_VEHICLES: Record<MadMaxVehicleId, MadMaxVehicleDef> = {
  interceptor_v8: {
    id: 'interceptor_v8',
    name: 'Pursuit Interceptor V8',
    maxCrew: 1,
    baseCombat: 11.5,
    maxDamage: 2,
    fuelBurnPerPhase: 14,
    saltFlatBonus: 2.0,
    hijackBonus: 0,
    roleLabels: ['Driver'],
    desc: 'Supercharged V8 pursuit coupe built for screaming salt-flat chases and high-speed rams.',
  },
  buzzard_buggy: {
    id: 'buzzard_buggy',
    name: 'Spiked Buzzard Buggy',
    maxCrew: 2,
    baseCombat: 11.2,
    maxDamage: 2,
    fuelBurnPerPhase: 12,
    saltFlatBonus: 1.4,
    hijackBonus: 0.08,
    roleLabels: ['Driver', 'Harpoon Gunner'],
    desc: 'Welded roll-cage dune raider bristling with iron spikes and a rear harpoon mount.',
  },
  polecat_rig: {
    id: 'polecat_rig',
    name: 'Polecat Striker Rig',
    maxCrew: 2,
    baseCombat: 11.5,
    maxDamage: 2,
    fuelBurnPerPhase: 13,
    saltFlatBonus: 1.2,
    hijackBonus: 0.24,
    roleLabels: ['Driver', 'Polecat Raider'],
    desc: 'Counterweighted sway-pole assault truck built for mid-chase boarding and hijacks.',
  },
  war_rig_tanker: {
    id: 'war_rig_tanker',
    name: 'Armored War-Rig Tanker',
    maxCrew: 3,
    baseCombat: 14.5,
    maxDamage: 4,
    fuelBurnPerPhase: 18,
    saltFlatBonus: 1.5,
    hijackBonus: 0.05,
    roleLabels: ['Driver', 'Turret Gunner', 'War-Boy Escort'],
    desc: 'Colossal armored guzzoline tanker bristling with cow-catchers, flame-pipes, and spare fuel drums.',
  },
  scrapyard_gyrocopter: {
    id: 'scrapyard_gyrocopter',
    name: 'Scrapyard Gyrocopter',
    maxCrew: 1,
    baseCombat: 12.2,
    maxDamage: 2,
    fuelBurnPerPhase: 15,
    flying: true,
    saltFlatBonus: 1.0,
    hijackBonus: 0,
    roleLabels: ['Pilot'],
    desc: 'Rattling open-frame wasteland autogyro that drops burning guzzoline bombs from above.',
  },
};

const ALL_LOCS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const OUTER_LOCS: LocationId[] = ['forest', 'field', 'lake'];

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId);
  return theme.locationLabels[loc] ?? loc;
}

export function ensureMadMaxSystemState(state: EngineState) {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  if (!sys.madMaxVehicles) sys.madMaxVehicles = {};
  if (!sys.madMaxGarageVehicles) sys.madMaxGarageVehicles = [];
  if (typeof sys.madMaxThunderdomeCount !== 'number') sys.madMaxThunderdomeCount = 0;
  if (typeof sys.madMaxThunderdomeCooldown !== 'number') sys.madMaxThunderdomeCooldown = 2;
  return sys;
}

export function ensureMadMaxTributeState(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

export function hasMadMaxGoggles(t: TributeState): boolean {
  return Boolean(
    t.biomeState?.madMaxHasGoggles ||
      (t.biomeCraftedItemName && /goggles/i.test(t.biomeCraftedItemName))
  );
}

export function initMadMaxArena(state: EngineState, rng: () => number): void {
  if (state.config.arenaThemeId !== 'mad_max') return;
  const sys = ensureMadMaxSystemState(state);
  const rosterSize = state.tributeOrder.length;
  const initialRigCount = Math.max(2, Math.min(8, Math.floor(rosterSize / 12) + 1));
  const pool: MadMaxVehicleId[] = [
    'interceptor_v8',
    'buzzard_buggy',
    'polecat_rig',
    'war_rig_tanker',
    'scrapyard_gyrocopter',
  ];
  sys.madMaxGarageVehicles = [];
  for (let i = 0; i < initialRigCount; i++) {
    const pick =
      i === 0
        ? 'war_rig_tanker'
        : i === 1
        ? 'interceptor_v8'
        : pool[Math.floor(rng() * pool.length)];
    sys.madMaxGarageVehicles.push(pick);
  }
  sys.madMaxDoofWagonLoc = OUTER_LOCS[Math.floor(rng() * OUTER_LOCS.length)];
  sys.madMaxConvoyLoc = null;
  sys.madMaxConvoyKind = null;
  sys.madMaxAquaSurgeActive = false;
  sys.madMaxAquiferSabotagedTurns = 0;
  sys.madMaxDustWallActive = false;
  sys.madMaxThunderdomeCount = 0;
  sys.madMaxThunderdomeCooldown = 2;
}

// ============================================================================
// UNIFIED WASTELAND VEHICLE SYSTEM (Single-Entity Crew Combat & Explicit Opt-Out)
// ============================================================================

export function getTributeMadMaxVehicle(
  state: EngineState,
  t: TributeState
): { instance: MadMaxVehicleInstance; def: MadMaxVehicleDef } | null {
  if (state.config.arenaThemeId !== 'mad_max') return null;
  const uid = t.biomeState?.madMaxVehicleUid;
  if (!uid) return null;
  const inst = state.biomeSystemState?.madMaxVehicles?.[uid];
  if (!inst || inst.destroyed) {
    if (t.biomeState) t.biomeState.madMaxVehicleUid = null;
    return null;
  }
  if (!inst.crewIds.includes(t.id)) {
    if (t.biomeState) t.biomeState.madMaxVehicleUid = null;
    return null;
  }
  const def = MAD_MAX_VEHICLES[inst.vehicleId];
  if (!def) return null;
  return { instance: inst, def };
}

function formatOxfordNames(names: string[]): string {
  if (names.length === 0) return 'the driver';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function getMadMaxVehicleCrewRoles(
  state: EngineState,
  inst: MadMaxVehicleInstance
): { tribute: TributeState; role: string }[] {
  const def = MAD_MAX_VEHICLES[inst.vehicleId];
  const rawAlive = inst.crewIds
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive && t.location === inst.location));
  if (rawAlive.length === 0) return [];
  const driver = rawAlive[0];
  // Enforce crew cohesion: if a betrayal, team split, or Final Event free-for-all separated former teammates,
  // automatically disembark anyone no longer allied with the driver so rivals can NEVER share the same rig!
  const cohesiveCrew: TributeState[] = [driver];
  for (let i = 1; i < rawAlive.length; i++) {
    const member = rawAlive[i];
    const stillAllied =
      Boolean(driver.teamId && member.teamId && driver.teamId === member.teamId) &&
      !(driver.hatedTributes ?? []).some((h) => h.targetId === member.id) &&
      !(member.hatedTributes ?? []).some((h) => h.targetId === driver.id);
    if (stillAllied) {
      cohesiveCrew.push(member);
    } else {
      if (member.biomeState && member.biomeState.madMaxVehicleUid === inst.uid) {
        member.biomeState.madMaxVehicleUid = null;
      }
    }
  }
  if (cohesiveCrew.length !== inst.crewIds.length) {
    inst.crewIds = cohesiveCrew.map((t) => t.id);
  }
  const activeCrew = cohesiveCrew.filter((t) => !isCriticallyIncapacitated(state, t));
  if (activeCrew.length === 0) return [];
  return activeCrew.map((t, idx) => ({
    tribute: t,
    role: def?.roleLabels[idx] ?? 'Passenger',
  }));
}

function getSimpleFootScore(t: TributeState): number {
  const wep = WEAPONS[t.weaponId] ?? WEAPONS.fists;
  const armorTier = ARMORS[t.armorId]?.tier ?? 0;
  let stat = Math.max(t.str, t.dex);
  if (wep.statType === 'strength') stat = t.str;
  else if (wep.statType === 'dex') stat = t.dex;
  return Math.max(1, wep.tier + stat + armorTier);
}

export function computeMadMaxVehicleCombatScore(
  state: EngineState,
  inst: MadMaxVehicleInstance
): {
  score: number;
  useVehicle: boolean;
  footBenchmark: number;
  outOfFuel: boolean;
  crew: { tribute: TributeState; role: string }[];
} {
  const def = MAD_MAX_VEHICLES[inst.vehicleId];
  const crew = getMadMaxVehicleCrewRoles(state, inst);
  if (!def || inst.destroyed || crew.length === 0) {
    return { score: 0, useVehicle: false, footBenchmark: 0, outOfFuel: false, crew: [] };
  }

  const footScores = crew.map((c) => getSimpleFootScore(c.tribute));
  const maxFoot = Math.max(...footScores);
  const footSum = footScores.reduce((a, b) => a + b, 0);
  const footBenchmark = maxFoot + (footSum - maxFoot) / crew.length;

  if (inst.fuel <= 0) {
    return { score: 0, useVehicle: false, footBenchmark, outOfFuel: true, crew };
  }

  const driver = crew[0].tribute;
  const driverHandling = driver.int * 0.45 + driver.dex * 0.35;
  const gunnerBonus =
    crew.length >= 2
      ? 1.5 + Math.max(crew[1].tribute.str, crew[1].tribute.dex) * 0.35
      : 0;
  const escortBonus =
    crew.length >= 3
      ? 1.1 + Math.max(crew[2].tribute.str, crew[2].tribute.dex) * 0.25
      : 0;
  const terrainBonus = inst.location === 'field' ? def.saltFlatBonus : inst.location === 'forest' && !def.flying ? -0.6 : 0;
  const damagePenalty = inst.damagePoints * 0.85;

  const score = Math.max(
    4,
    def.baseCombat + driverHandling + gunnerBonus + escortBonus + terrainBonus - damagePenalty
  );

  return {
    score,
    useVehicle: score >= footBenchmark - 0.15,
    footBenchmark,
    outOfFuel: false,
    crew,
  };
}

export function getActiveCombatMadMaxVehicle(
  state: EngineState,
  t: TributeState
): MadMaxVehicleDef | null {
  const wrap = getTributeMadMaxVehicle(state, t);
  if (!wrap) return null;
  const evalRes = computeMadMaxVehicleCombatScore(state, wrap.instance);
  return evalRes.useVehicle ? wrap.def : null;
}

export function getActiveMadMaxVehicleScoreOverride(
  state: EngineState,
  t: TributeState
): number | null {
  const wrap = getTributeMadMaxVehicle(state, t);
  if (!wrap) return null;
  const evalRes = computeMadMaxVehicleCombatScore(state, wrap.instance);
  return evalRes.useVehicle ? evalRes.score : null;
}

export function collapsePartyMadMaxVehicleUnits(
  state: EngineState,
  party: TributeState[]
): TributeState[] {
  if (state.config.arenaThemeId !== 'mad_max') return party;
  const seenVehUids = new Set<string>();
  const out: TributeState[] = [];
  for (const t of party) {
    if (!t || !t.alive) continue;
    const wrap = getTributeMadMaxVehicle(state, t);
    if (!wrap) {
      out.push(t);
      continue;
    }
    const evalRes = computeMadMaxVehicleCombatScore(state, wrap.instance);
    if (!evalRes.useVehicle) {
      out.push(t);
      continue;
    }
    if (seenVehUids.has(wrap.instance.uid)) continue;
    seenVehUids.add(wrap.instance.uid);
    const rep = evalRes.crew[0]?.tribute ?? t;
    out.push(rep);
  }
  return out;
}

export function expandMadMaxVehicleInvolvedIds(
  state: EngineState,
  ids: string[]
): string[] {
  if (state.config.arenaThemeId !== 'mad_max') return ids;
  const set = new Set<string>(ids);
  for (const id of ids) {
    const t = state.tributes[id];
    if (!t) continue;
    const wrap = getTributeMadMaxVehicle(state, t);
    if (!wrap) continue;
    const evalRes = computeMadMaxVehicleCombatScore(state, wrap.instance);
    if (!evalRes.useVehicle) continue;
    for (const c of evalRes.crew) set.add(c.tribute.id);
  }
  return Array.from(set);
}

export function formatMadMaxCombatEntityName(
  state: EngineState,
  rep: TributeState
): string {
  const wrap = getTributeMadMaxVehicle(state, rep);
  if (!wrap) return rep.name;
  const evalRes = computeMadMaxVehicleCombatScore(state, wrap.instance);
  if (!evalRes.useVehicle) return rep.name;
  if (evalRes.crew.length <= 1) return `${rep.name} (in ${wrap.def.name})`;
  return `${evalRes.crew[0].tribute.name}'s ${wrap.def.name} crew (${evalRes.crew.map((c) => c.tribute.name).join(', ')})`;
}

export function logMadMaxVehicleFootOptOuts(
  state: EngineState,
  tributes: TributeState[],
  logs: LogEntry[],
  makeLogId: () => string
): void {
  if (state.config.arenaThemeId !== 'mad_max') return;
  const seen = new Set<string>();
  for (const t of tributes) {
    if (!t || !t.alive) continue;
    const wrap = getTributeMadMaxVehicle(state, t);
    if (!wrap || seen.has(wrap.instance.uid)) continue;
    seen.add(wrap.instance.uid);
    const evalRes = computeMadMaxVehicleCombatScore(state, wrap.instance);
    if (evalRes.useVehicle || evalRes.crew.length === 0) continue;
    const names = evalRes.crew.map((c) => c.tribute.name).join(' and ');
    if (evalRes.outOfFuel) {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: wrap.instance.location,
        text: `RIG OUT OF GUZZOLINE: ${names}'s ${wrap.def.name} sputters dry with 0% fuel—forcing ${evalRes.crew.length > 1 ? 'the crew' : getPronouns(evalRes.crew[0].tribute).obj} to bail out and fight on foot with personal weapons!`,
        involvedIds: evalRes.crew.map((c) => c.tribute.id),
      });
    } else {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: wrap.instance.location,
        text: `FIGHTING ON FOOT: ${names} ${evalRes.crew.length > 1 ? 'dismount' : 'dismounts'} from the ${wrap.def.name} (rig combat ${evalRes.score.toFixed(1)} vs. ${evalRes.footBenchmark.toFixed(1)} on foot) to fight with ${evalRes.crew.length > 1 ? 'their' : getPronouns(evalRes.crew[0].tribute).poss} personal wasteland arsenal!`,
        involvedIds: evalRes.crew.map((c) => c.tribute.id),
      });
    }
  }
}

export function syncMadMaxVehicleLocationForParty(
  state: EngineState,
  party: TributeState[],
  dest: LocationId
): void {
  if (state.config.arenaThemeId !== 'mad_max') return;
  const movedUids = new Set<string>();
  for (const t of party) {
    const uid = t.biomeState?.madMaxVehicleUid;
    if (!uid || movedUids.has(uid)) continue;
    const inst = state.biomeSystemState?.madMaxVehicles?.[uid];
    if (!inst || inst.destroyed) continue;
    movedUids.add(uid);
    inst.location = dest;
    for (const cid of inst.crewIds) {
      const member = state.tributes[cid];
      if (member && member.alive) member.location = dest;
    }
  }
}

export function spawnAndBoardMadMaxVehicle(
  state: EngineState,
  vehicleId: MadMaxVehicleId,
  crew: TributeState[],
  location: LocationId,
  fuel = 85
): MadMaxVehicleInstance {
  const sys = ensureMadMaxSystemState(state);
  const def = MAD_MAX_VEHICLES[vehicleId];
  const uid = `mmveh_${vehicleId}_${Date.now().toString(36)}_${Math.floor(Math.random() * 1e5)}`;
  const validCrew = crew.filter((t) => t && t.alive).slice(0, def.maxCrew);
  // Leave any prior vehicle cleanly
  for (const t of validCrew) {
    const oldUid = t.biomeState?.madMaxVehicleUid;
    if (oldUid && sys.madMaxVehicles?.[oldUid]) {
      const oldInst = sys.madMaxVehicles[oldUid];
      oldInst.crewIds = oldInst.crewIds.filter((id) => id !== t.id);
    }
    ensureMadMaxTributeState(t).madMaxVehicleUid = uid;
    t.location = location;
  }
  const inst: MadMaxVehicleInstance = {
    uid,
    vehicleId,
    location,
    crewIds: validCrew.map((t) => t.id),
    damagePoints: 0,
    maxDamage: def.maxDamage,
    fuel: Math.max(20, Math.min(100, fuel)),
    destroyed: false,
  };
  sys.madMaxVehicles![uid] = inst;
  return inst;
}

export function disembarkMadMaxVehicle(
  state: EngineState,
  inst: MadMaxVehicleInstance
): void {
  for (const cid of inst.crewIds) {
    const t = state.tributes[cid];
    if (t?.biomeState && t.biomeState.madMaxVehicleUid === inst.uid) {
      t.biomeState.madMaxVehicleUid = null;
    }
  }
  inst.crewIds = [];
}

export function applyMadMaxVehicleDamage(
  state: EngineState,
  inst: MadMaxVehicleInstance,
  dmg: number,
  attacker: TributeState | null,
  causeLabel: string,
  logs: LogEntry[],
  rng: () => number,
  makeLogId: () => string,
  onWound: (victim: TributeState, cause: string, attacker: TributeState | null) => void,
  onKill: (victim: TributeState, cause: string, attacker: TributeState | null) => void
): { destroyed: boolean; killedIds: string[]; woundedIds: string[] } {
  const def = MAD_MAX_VEHICLES[inst.vehicleId];
  const crew = inst.crewIds
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
  inst.damagePoints += Math.max(1, dmg);
  const killedIds: string[] = [];
  const woundedIds: string[] = [];

  if (inst.damagePoints < inst.maxDamage) {
    const names = formatOxfordNames(crew.map((c) => c.name));
    const remaining = inst.maxDamage - inst.damagePoints;
    const isPluralAttacker =
      /\(\d+v1\)/.test(causeLabel) || (/ and /.test(causeLabel) && !/'s /.test(causeLabel));
    const tearVerb = isPluralAttacker ? 'tear' : 'tears';
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: inst.location,
      text: `RIG DAMAGED! ${causeLabel} ${tearVerb} welded scrap plates off ${names}'s ${def.name}, belching thick black smoke (${remaining} hit${remaining === 1 ? '' : 's'} from catastrophic detonation)!`,
      involvedIds: [...crew.map((c) => c.id), ...(attacker ? [attacker.id] : [])],
    });
    return { destroyed: false, killedIds, woundedIds };
  }

  // Vehicle explodes in a blazing guzzoline fireball!
  inst.destroyed = true;
  disembarkMadMaxVehicle(state, inst);
  const crewNames = crew.map((c) => c.name).join(', ') || 'the crew';
  logs.push({
    id: makeLogId(),
    category: 'combat',
    locationId: inst.location,
    text: `VEHICLE DESTROYED! ${causeLabel} ruptures the guzzoline tanks of ${crewNames}'s ${def.name}—detonating the rig in a towering orange wasteland fireball!`,
    involvedIds: [...crew.map((c) => c.id), ...(attacker ? [attacker.id] : [])],
  });

  for (const member of crew) {
    if (!member.alive) continue;
    const bailChance = Math.min(0.84, 0.34 + Math.max(0, member.dex) * 0.08 + (member.biomeState?.madMaxChromeFuryTurns ? 0.12 : 0));
    const roll = rng();
    if (roll < bailChance * 0.55) {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: inst.location,
        text: `${member.name} dives clear off the flaming ${def.name} right before the guzzoline drums blow, tumbling across the dust unharmed!`,
        involvedIds: [member.id],
      });
    } else if (roll < bailChance) {
      woundedIds.push(member.id);
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: inst.location,
        text: `${member.name} leaps from the exploding ${def.name} a split-second late—caught by searing shrapnel and rolling hard across the rust!`,
        involvedIds: [member.id],
      });
      onWound(member, `shrapnel from exploding ${def.name}`, attacker);
    } else {
      killedIds.push(member.id);
      onKill(
        member,
        `incinerated when ${getPronouns(member).poss} ${def.name} exploded${attacker ? ` under fire from ${attacker.name}` : ''}`,
        attacker
      );
    }
  }
  return { destroyed: true, killedIds, woundedIds };
}

export function formatMadMaxVehicleKill(
  state: EngineState,
  attacker: TributeState,
  victim: TributeState
): { message: string; causeOfDeath: string } | null {
  const wrap = getTributeMadMaxVehicle(state, attacker);
  if (!wrap) return null;
  const evalRes = computeMadMaxVehicleCombatScore(state, wrap.instance);
  if (!evalRes.useVehicle) return null;
  const crew = evalRes.crew;
  const va =
    crew.length > 1
      ? `${crew[0].tribute.name}'s crew (${crew.map((c) => c.tribute.name).join(', ')})`
      : attacker.name;
  const vPoss = crew.length > 1 ? 'their' : getPronouns(attacker).poss;
  const causeOwner =
    crew.length > 1 ? `${crew.map((c) => c.tribute.name).join(' & ')}'s` : `${attacker.name}'s`;
  const vp = getPronouns(victim);

  const table: Record<MadMaxVehicleId, [string, string][]> = {
    interceptor_v8: [
      [
        `${va} kicks ${vPoss} Pursuit Interceptor V8's supercharger into overdrive and slams dead-center into ${victim.name}, launching ${vp.obj} across the cracked salt!`,
        `run down by ${causeOwner} Pursuit Interceptor V8`,
      ],
      [
        `${va} whips ${vPoss} Pursuit Interceptor V8 into a blistering tail-slide, crushing ${victim.name} beneath smoking rubber and jagged steel bumpers.`,
        `crushed by ${causeOwner} Pursuit Interceptor V8`,
      ],
    ],
    buzzard_buggy: [
      [
        `${va} barrels straight over ${victim.name} in ${vPoss} Spiked Buzzard Buggy, skewering ${vp.obj} across the welded iron hull spikes.`,
        `impaled by ${causeOwner} Spiked Buzzard Buggy`,
      ],
      [
        `${va} fires a barbed tow-harpoon from ${vPoss} Spiked Buzzard Buggy and drags ${victim.name} mercilessly across the jagged wasteland rock.`,
        `harpoon-dragged by ${causeOwner} Spiked Buzzard Buggy`,
      ],
    ],
    polecat_rig: [
      [
        `${va} swings down off ${vPoss} Polecat Striker Rig on a flexing counterweight pole, slamming a thunder-stick directly into ${victim.name}!`,
        `blown apart by ${causeOwner} Polecat Striker Rig`,
      ],
      [
        `${va} rams ${victim.name} with ${vPoss} Polecat Striker Rig's reinforced plow before crushing ${vp.obj} beneath the dual-axle tires.`,
        `flattened by ${causeOwner} Polecat Striker Rig`,
      ],
    ],
    war_rig_tanker: [
      [
        `${va} roars down on ${victim.name} in ${vPoss} Armored War-Rig Tanker, blasting ${vp.obj} with twin side-mounted guzzoline flame-jets and crushing the remains under eighteen steel wheels.`,
        `crushed and scorched by ${causeOwner} Armored War-Rig Tanker`,
      ],
      [
        `${va} sweeps ${vPoss} Armored War-Rig Tanker's roof turret across ${victim.name}, shredding ${vp.poss} cover before the spiked cow-catcher finishes ${vp.obj}.`,
        `obliterated by ${causeOwner} Armored War-Rig Tanker`,
      ],
    ],
    scrapyard_gyrocopter: [
      [
        `${va} swoops low in ${vPoss} Scrapyard Gyrocopter and drops a blazing guzzoline firebomb straight onto ${victim.name}, engulfing ${vp.obj} in orange flame!`,
        `firebombed by ${causeOwner} Scrapyard Gyrocopter`,
      ],
      [
        `${va} strafes ${victim.name} from overhead in ${vPoss} Scrapyard Gyrocopter, raking the salt flat with scrap-shot until ${victim.name} collapses.`,
        `strafed from above by ${causeOwner} Scrapyard Gyrocopter`,
      ],
    ],
  };

  const options = table[wrap.def.id];
  const pick = options[Math.floor(Math.random() * options.length)];
  return { message: pick[0], causeOfDeath: pick[1] };
}

export function formatMadMaxVehicleWound(
  state: EngineState,
  attacker: TributeState,
  victim: TributeState,
  bodyPart: string
): { message: string; woundType: string; isBlunt: boolean } | null {
  const wrap = getTributeMadMaxVehicle(state, attacker);
  if (!wrap) return null;
  const evalRes = computeMadMaxVehicleCombatScore(state, wrap.instance);
  if (!evalRes.useVehicle) return null;
  const crew = evalRes.crew;
  const va =
    crew.length > 1
      ? `${crew[0].tribute.name}'s crew (${crew.map((c) => c.tribute.name).join(', ')})`
      : attacker.name;
  const vPoss = crew.length > 1 ? 'their' : getPronouns(attacker).poss;
  const vp = getPronouns(victim);
  const pLabel = bodyPart === 'stomach' ? 'torso' : bodyPart;

  const table: Record<MadMaxVehicleId, { message: string; woundType: string; isBlunt: boolean }[]> = {
    interceptor_v8: [
      {
        message: `${va} clips ${victim.name} with the steel bull-bar of ${vPoss} Pursuit Interceptor V8, battering ${vp.poss} ${pLabel} hard across the dust.`,
        woundType: 'fractured bone',
        isBlunt: true,
      },
    ],
    buzzard_buggy: [
      {
        message: `${va} rakes ${victim.name} in a screaming pass with ${vPoss} Spiked Buzzard Buggy, tearing welded iron spikes across ${vp.poss} ${pLabel}.`,
        woundType: 'deep laceration',
        isBlunt: false,
      },
    ],
    polecat_rig: [
      {
        message: `${va} whips past ${victim.name} in ${vPoss} Polecat Striker Rig, clipping ${vp.poss} ${pLabel} with a swinging polecat blast-charge.`,
        woundType: 'shrapnel wound',
        isBlunt: false,
      },
    ],
    war_rig_tanker: [
      {
        message: `${va} blasts scorching exhaust flames from ${vPoss} Armored War-Rig Tanker across ${victim.name}, blistering ${vp.poss} ${pLabel}.`,
        woundType: 'severe burn',
        isBlunt: false,
      },
    ],
    scrapyard_gyrocopter: [
      {
        message: `${va} dives in ${vPoss} Scrapyard Gyrocopter and drops a flaming bottle beside ${victim.name}, scorching ${vp.poss} ${pLabel}.`,
        woundType: 'severe burn',
        isBlunt: false,
      },
    ],
  };

  const options = table[wrap.def.id];
  return options[Math.floor(Math.random() * options.length)];
}

/**
 * Runs right before PvP combat resolves in `mad_max`:
 * 1. Logs explicit on-foot opt-outs if a rig is out of fuel or weaker than foot weapons.
 * 2. Allows Chrome Spray ("WITNESS ME!") activation before desperate fights.
 * 3. Allows Harpoon / Polecat vehicle boarding & hijacking attempts!
 */
export function runMadMaxPrePvpExchange(
  state: EngineState,
  sideA: TributeState[],
  sideB: TributeState[],
  logs: LogEntry[],
  rng: () => number,
  makeLogId: () => string,
  onWound: (victim: TributeState, cause: string, attacker: TributeState | null) => void,
  onKill: (victim: TributeState, cause: string, attacker: TributeState | null) => void
): void {
  if (state.config.arenaThemeId !== 'mad_max') return;

  // 1. Log explicit foot opt-outs up front
  logMadMaxVehicleFootOptOuts(state, [...sideA, ...sideB], logs, makeLogId);

  // 2. Chrome Spray ("WITNESS ME!") reckless combat activation
  const tryChromeSpray = (fighters: TributeState[], opponents: TributeState[]) => {
    const oppHasRig = opponents.some((o) => o.alive && getActiveCombatMadMaxVehicle(state, o) !== null);
    for (const f of fighters) {
      if (!f.alive) continue;
      const bs = ensureMadMaxTributeState(f);
      if ((bs.madMaxChromeCans ?? 0) <= 0 || (bs.madMaxChromeFuryTurns ?? 0) > 0) continue;
      const desperate =
        oppHasRig ||
        opponents.length > fighters.length ||
        f.criticalInjuries.length > 0 ||
        f.courage === 'brave';
      if (desperate && rng() < 0.45) {
        bs.madMaxChromeCans = Math.max(0, (bs.madMaxChromeCans ?? 1) - 1);
        bs.madMaxChromeFuryTurns = 2;
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: f.location,
          text: `"WITNESS ME!" ${f.name} sprays blinding silver chrome across ${getPronouns(f).poss} mouth before charging straight into the fray (+2.5 reckless Chrome Fury)!`,
          involvedIds: [f.id],
        });
      }
    }
  };
  tryChromeSpray(sideA, sideB);
  tryChromeSpray(sideB, sideA);

  // 3. Harpoon & Polecat Boarding / Hijack attempt against an active enemy vehicle
  const tryHijackSide = (attackers: TributeState[], defenders: TributeState[]) => {
    const targetVehWraps: { inst: MadMaxVehicleInstance; def: MadMaxVehicleDef }[] = [];
    const seen = new Set<string>();
    for (const d of defenders) {
      if (!d.alive) continue;
      const w = getTributeMadMaxVehicle(state, d);
      if (!w || seen.has(w.instance.uid)) continue;
      const ev = computeMadMaxVehicleCombatScore(state, w.instance);
      if (!ev.useVehicle || w.def.flying) continue;
      seen.add(w.instance.uid);
      targetVehWraps.push({ inst: w.instance, def: w.def });
    }
    if (targetVehWraps.length === 0) return;

    const target = targetVehWraps[Math.floor(rng() * targetVehWraps.length)];
    const driverId = target.inst.crewIds[0];
    const driver = driverId ? state.tributes[driverId] : null;
    if (!driver || !driver.alive) return;

    // Pick best boarder (Polecat Rig crew, Harpoon Gunner, Boom-Spear user, or highest DEX)
    const candidates = attackers
      .filter((a) => a.alive && !isCriticallyIncapacitated(state, a))
      .sort((a, b) => {
        const aScore =
          (getTributeMadMaxVehicle(state, a)?.def.id === 'polecat_rig' ? 4 : 0) +
          (a.weaponId === 'madmax_harpoon_gun' ? 3 : 0) +
          (a.weaponId === 'boom_spear' || a.weaponId === 'madmax_valhalla_stick' ? 2 : 0) +
          a.dex;
        const bScore =
          (getTributeMadMaxVehicle(state, b)?.def.id === 'polecat_rig' ? 4 : 0) +
          (b.weaponId === 'madmax_harpoon_gun' ? 3 : 0) +
          (b.weaponId === 'boom_spear' || b.weaponId === 'madmax_valhalla_stick' ? 2 : 0) +
          b.dex;
        return bScore - aScore;
      });
    const boarder = candidates[0];
    if (!boarder) return;

    const boarderVeh = getTributeMadMaxVehicle(state, boarder);
    const hasHarpoon = boarder.weaponId === 'madmax_harpoon_gun';
    const isPolecat = boarderVeh?.def.id === 'polecat_rig';
    const hasBoom = boarder.weaponId === 'boom_spear' || boarder.weaponId === 'madmax_valhalla_stick';
    const isFuryRoad = (state.config.madMaxConvoyChaos ?? 'standard') === 'fury_road';
    const attemptChance =
      (isFuryRoad ? 0.44 : 0.24) +
      (hasHarpoon ? 0.30 : 0) +
      (isPolecat ? 0.32 : 0) +
      (hasBoom ? 0.18 : 0) +
      Math.max(0, boarder.dex - 2) * 0.05;
    if (rng() >= attemptChance) return;

    const hijackSuccess =
      (isFuryRoad ? 0.46 : 0.32) +
      (isPolecat ? 0.24 : 0) +
      (hasHarpoon ? 0.18 : 0) +
      (boarder.dex - driver.dex) * 0.05;

    if (rng() < Math.max(0.18, Math.min(0.74, hijackSuccess))) {
      // Hijack succeeds! Rip driver out and seize the rig (or sabotage it if boarder already rides a rig)
      if (!boarderVeh) {
        const oldCrew = target.inst.crewIds
          .map((id) => state.tributes[id])
          .filter((t): t is TributeState => Boolean(t && t.alive));
        disembarkMadMaxVehicle(state, target.inst);
        target.inst.crewIds = [boarder.id];
        ensureMadMaxTributeState(boarder).madMaxVehicleUid = target.inst.uid;
        ensureMadMaxTributeState(boarder).madMaxVehiclesHijacked =
          (boarder.biomeState?.madMaxVehiclesHijacked ?? 0) + 1;
        // Pull allied foot fighters into open seats
        for (const ally of attackers) {
          if (target.inst.crewIds.length >= target.def.maxCrew) break;
          if (!ally.alive || ally.id === boarder.id || getTributeMadMaxVehicle(state, ally)) continue;
          target.inst.crewIds.push(ally.id);
          ensureMadMaxTributeState(ally).madMaxVehicleUid = target.inst.uid;
        }
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: target.inst.location,
          text: `HARPOON HIJACK! ${hasHarpoon ? `Firing a barbed Pneumatic Harpoon into the chassis, ` : `Vaulting onto the screaming hood, `}${boarder.name} rips ${oldCrew.map((c) => c.name).join(' and ')} out of the ${target.def.name} and seizes the wheel!`,
          involvedIds: [boarder.id, ...oldCrew.map((c) => c.id)],
        });
      } else {
        // Polecat / rig-to-rig boarding strike deals heavy hull damage directly!
        applyMadMaxVehicleDamage(
          state,
          target.inst,
          hasBoom ? 2 : 1,
          boarder,
          isPolecat
            ? `${boarder.name}'s Polecat boarding swing`
            : `${boarder.name}'s harpoon-and-charge assault`,
          logs,
          rng,
          makeLogId,
          onWound,
          onKill
        );
      }
    } else if (hasBoom || hasHarpoon) {
      // Glancing harpoon/boom hit damages the vehicle hull
      applyMadMaxVehicleDamage(
        state,
        target.inst,
        1,
        boarder,
        `${boarder.name}'s ${hasHarpoon ? 'harpoon tow-line' : 'thunder-stick blast'}`,
        logs,
        rng,
        makeLogId,
        onWound,
        onKill
      );
    }
  };

  tryHijackSide(sideA, sideB);
  tryHijackSide(sideB, sideA);
}

// ============================================================================
// BIOME COMBAT, DEATH-PREVENTION & DEATH HOOKS
// ============================================================================

export function getMadMaxCombatBonus(state: EngineState | null, t: TributeState): number {
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;
  if ((bs.madMaxChromeFuryTurns ?? 0) > 0) bonus += 2.5;
  if ((bs.madMaxDoofFrenzyTurns ?? 0) > 0) bonus += 1.5;
  if (bs.madMaxBloodBagCaptiveId) bonus += 0.8;
  if (bs.madMaxBloodBagCaptorId) bonus -= 2.0;
  if ((bs.madMaxNitroBoosters ?? 0) > 0 && bs.madMaxVehicleUid) bonus += 1.2;

  if (state?.biomeSystemState?.madMaxDustWallActive) {
    if (hasMadMaxGoggles(t)) bonus += 0.8;
    else bonus -= 1.5;
  }
  return bonus;
}

export function tryMadMaxPreventDeath(
  victim: TributeState,
  cause: string,
  state: EngineState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): boolean {
  if (state.config.arenaThemeId !== 'mad_max') return false;
  const bs = victim.biomeState;
  if (!bs) return false;
  const lowerCause = cause.toLowerCase();

  // Active Scrapyard Gyrocopter or Interceptor V8 outruns non-explosion wasteland hazards!
  const wrap = getTributeMadMaxVehicle(state, victim);
  const hasNitro = (bs.madMaxNitroBoosters ?? 0) > 0;
  if (
    wrap &&
    wrap.instance.fuel > 0 &&
    !/explod|vehicle|starv|dehydrat|bleed|infect|thunderdome/i.test(lowerCause) &&
    /sand|dust|haboob|fire|guzzoline|oil|bog|stampede|derrick|buzzard|convoy|gyro/i.test(lowerCause) &&
    rng() < (hasNitro ? 0.86 : wrap.def.flying ? 0.65 : 0.44)
  ) {
    const dest = ALL_LOCS.filter((l) => l !== victim.location)[Math.floor(rng() * 3)] ?? 'cornucopia';
    if (hasNitro) {
      bs.madMaxNitroBoosters = Math.max(0, (bs.madMaxNitroBoosters ?? 1) - 1);
    }
    wrap.instance.fuel = Math.max(0, wrap.instance.fuel - (hasNitro ? 8 : 16));
    syncMadMaxVehicleLocationForParty(state, [victim], dest);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: dest,
      text: hasNitro
        ? `NITRO-BOOSTER INJECTOR! Punching a pressurized Nitro-Booster canister into the blower, ${victim.name} rockets ${getPronouns(victim).poss} ${wrap.def.name} in blue exhaust flames straight out of (${cause}) toward ${locLabel(state, dest)}!`
        : `NITRO ESCAPE! Slamming the supercharger wide open, ${victim.name} blasts ${getPronouns(victim).poss} ${wrap.def.name} straight out of (${cause}) toward ${locLabel(state, dest)}!`,
      involvedIds: expandMadMaxVehicleInvolvedIds(state, [victim.id]),
    });
    return true;
  }

  // Chrome Fury ("WITNESS ME!") reckless survival grit once per spray
  if (
    (bs.madMaxChromeFuryTurns ?? 0) > 0 &&
    !/starv|dehydrat|explod|thunderdome/i.test(lowerCause) &&
    rng() < 0.34
  ) {
    bs.madMaxChromeFuryTurns = 0;
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      locationId: victim.location,
      text: `"I LIVE, I DIE, I LIVE AGAIN!" Roaring through silver-chromed teeth, ${victim.name} shrugs off (${cause}) on pure adrenaline and drags ${getPronouns(victim).refl} back into the dust!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  return false;
}

export function handleMadMaxDeathHook(
  victim: TributeState,
  killer: TributeState | null,
  cause: string,
  state: EngineState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string
): void {
  if (state.config.arenaThemeId !== 'mad_max') return;
  const sys = ensureMadMaxSystemState(state);
  const bs = victim.biomeState;

  // 1. Disembark slain crew from any wasteland vehicle
  const vUid = bs?.madMaxVehicleUid;
  if (vUid && sys.madMaxVehicles?.[vUid]) {
    const inst = sys.madMaxVehicles[vUid];
    inst.crewIds = inst.crewIds.filter((id) => id !== victim.id);
    if (bs) bs.madMaxVehicleUid = null;
    // If killer is on foot and vehicle is now empty and intact, killer can claim it!
    if (
      inst.crewIds.length === 0 &&
      !inst.destroyed &&
      killer &&
      killer.alive &&
      !getTributeMadMaxVehicle(state, killer) &&
      killer.location === inst.location &&
      rng() < 0.72
    ) {
      inst.crewIds = [killer.id];
      ensureMadMaxTributeState(killer).madMaxVehicleUid = inst.uid;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: inst.location,
        text: `RIG CLAIMED! Stepping over ${victim.name}, ${killer.name} climbs into the empty ${MAD_MAX_VEHICLES[inst.vehicleId].name} (${Math.round(inst.fuel)}% Guzzoline remaining) and revs the engine!`,
        involvedIds: [killer.id, victim.id],
      });
    }
  }

  // 2. Release any Blood-Bag captive when their captor dies!
  if (bs?.madMaxBloodBagCaptiveId) {
    const captive = state.tributes[bs.madMaxBloodBagCaptiveId];
    if (captive?.biomeState) {
      captive.biomeState.madMaxBloodBagCaptorId = null;
      if (captive.alive) {
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: captive.location,
          text: `BLOOD-BAG FREED! With captor ${victim.name} dead, ${captive.name} tears loose from the hood-chains and scrambles free into ${locLabel(state, captive.location)}!`,
          involvedIds: [captive.id, victim.id],
        });
      }
    }
    bs.madMaxBloodBagCaptiveId = null;
  }
  if (bs?.madMaxBloodBagCaptorId) {
    const captor = state.tributes[bs.madMaxBloodBagCaptorId];
    if (captor?.biomeState?.madMaxBloodBagCaptiveId === victim.id) {
      captor.biomeState.madMaxBloodBagCaptiveId = null;
    }
    bs.madMaxBloodBagCaptorId = null;
  }

  // 3. Chrome-Fury Martyrdom Splash: dying while "WITNESS ME!" is active blasts killer/nearby!
  if (
    (bs?.madMaxChromeFuryTurns ?? 0) > 0 &&
    killer &&
    killer.alive &&
    killer.id !== victim.id &&
    !/starv|dehydrat/i.test(cause) &&
    rng() < 0.45
  ) {
    logs.push({
      id: makeEntryId(),
      category: 'combat',
      locationId: victim.location,
      text: `VALHALLA DETONATION! Screaming "WITNESS ME!" with ${getPronouns(victim).poss} last breath, chrome-mouthed ${victim.name} slams a live thunder-stick down at ${killer.name}'s feet—rattling and scorching ${killer.name} in the blast!`,
      involvedIds: [victim.id, killer.id],
    });
    killer.insanityPoints = Math.min(killer.insanityThreshold, killer.insanityPoints + 1);
  }
}

// ============================================================================
// MAIN PER-PHASE MAD MAX PROCESSOR
// ============================================================================

export function processMadMaxPhase(
  state: EngineState,
  pageKind: PageKind,
  dayNumber: number,
  rng: () => number,
  makeEntryId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killer: TributeState | null,
    logs: LogEntry[]
  ) => void
): LogEntry[] {
  if (state.config.arenaThemeId !== 'mad_max') return [];
  const sys = ensureMadMaxSystemState(state);
  const logs: LogEntry[] = [];
  const living = state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
  if (living.length <= 1) return logs;

  const isBloodbath = pageKind === 'bloodbath';
  const isNight = pageKind === 'night';

  // Sync goggles flag if tribute crafted Welded Sand-Goggles & Buckler
  for (const t of living) {
    const bs = ensureMadMaxTributeState(t);
    if (t.biomeCraftedItemName && /goggles/i.test(t.biomeCraftedItemName)) {
      bs.madMaxHasGoggles = true;
    }
    if ((bs.madMaxChromeFuryTurns ?? 0) > 0) {
      bs.madMaxChromeFuryTurns = Math.max(0, (bs.madMaxChromeFuryTurns ?? 1) - 1);
    }
    if ((bs.madMaxDoofFrenzyTurns ?? 0) > 0) {
      bs.madMaxDoofFrenzyTurns = Math.max(0, (bs.madMaxDoofFrenzyTurns ?? 1) - 1);
    }
  }

  // -------------------------------------------------------------------------
  // 1. WASTELAND VEHICLES: Fuel Burn, Refueling, Garage/Scrapyard Claims & Crew Boarding
  // -------------------------------------------------------------------------
  const activeRigs = Object.values(sys.madMaxVehicles ?? {}).filter((v) => !v.destroyed);
  for (const inst of activeRigs) {
    inst.crewIds = inst.crewIds.filter((id) => Boolean(state.tributes[id]?.alive));
    if (inst.crewIds.length === 0) continue;
    const def = MAD_MAX_VEHICLES[inst.vehicleId];
    // Enforce crew team cohesion (disembark former teammates who split/betrayed) and sync location to driver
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
        } else if (m.biomeState && m.biomeState.madMaxVehicleUid === inst.uid) {
          m.biomeState.madMaxVehicleUid = null;
        }
      }
      inst.crewIds = keptIds;
    }
    // Burn Guzzoline fuel each Day/Night phase (scaled by madMaxGuzzolineScarcity)
    const fuelScarcity = state.config.madMaxGuzzolineScarcity ?? 'standard';
    const fuelBurnMult =
      fuelScarcity === 'abundant' ? 0.45 : fuelScarcity === 'dry' ? 1.75 : 1.0;
    const refuelAmount = fuelScarcity === 'abundant' ? 75 : fuelScarcity === 'dry' ? 40 : 55;
    if (!isBloodbath && inst.fuel > 0) {
      const prevFuel = inst.fuel;
      inst.fuel = Math.max(0, inst.fuel - Math.round(def.fuelBurnPerPhase * fuelBurnMult));
      // Auto-refuel if any crew member holds a Guzzoline Jerrycan and fuel <= 35%
      if (inst.fuel <= 35) {
        const refueler = inst.crewIds
          .map((id) => state.tributes[id])
          .find((m) => m && m.alive && (m.biomeState?.madMaxGuzzolineCans ?? 0) > 0);
        if (refueler?.biomeState) {
          refueler.biomeState.madMaxGuzzolineCans = Math.max(
            0,
            (refueler.biomeState.madMaxGuzzolineCans ?? 1) - 1
          );
          inst.fuel = Math.min(100, inst.fuel + refuelAmount);
          logs.push({
            id: makeEntryId(),
            category: 'supply',
            locationId: inst.location,
            text: `GUZZOLINE REFUEL: ${refueler.name} pours a scavenged Guzzoline Jerrycan into the ${def.name} in ${locLabel(state, inst.location)}, bringing the tank back up to ${Math.round(inst.fuel)}%!`,
            involvedIds: inst.crewIds,
          });
        } else if (prevFuel > 0 && inst.fuel === 0) {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: inst.location,
            text: `OUT OF GUZZOLINE! ${driver?.name ?? 'The driver'}'s ${def.name} coughs dry in ${locLabel(state, inst.location)} (0% fuel)—immobilized until the crew scavenges a Guzzoline Jerrycan!`,
            involvedIds: inst.crewIds,
          });
        }
      }
    }

    // Recruit same-team foot allies in same sector into open seats!
    if (driver?.teamId && inst.crewIds.length < def.maxCrew) {
      const candidates = living.filter(
        (m) =>
          m.id !== driver.id &&
          m.teamId === driver.teamId &&
          m.location === inst.location &&
          !getTributeMadMaxVehicle(state, m) &&
          !m.biomeState?.madMaxBloodBagCaptorId
      );
      for (const ally of candidates) {
        if (inst.crewIds.length >= def.maxCrew) break;
        inst.crewIds.push(ally.id);
        ensureMadMaxTributeState(ally).madMaxVehicleUid = inst.uid;
        const role = def.roleLabels[inst.crewIds.length - 1] ?? 'Passenger';
        logs.push({
          id: makeEntryId(),
          category: 'movement',
          locationId: inst.location,
          text: `${ally.name} climbs aboard ${driver.name}'s ${def.name} as ${role} in ${locLabel(state, inst.location)}!`,
          involvedIds: [driver.id, ally.id],
        });
      }
    }
  }

  // Claim parked Garage rigs (post-Bloodbath or late-Bloodbath) OR salvage derelict rigs in Scrapyard/Salt Flats
  const maxActiveRigs = Math.max(3, Math.min(8, Math.floor(state.tributeOrder.length / 10) + 1));
  const currentCrewedRigs = Object.values(sys.madMaxVehicles ?? {}).filter(
    (v) => !v.destroyed && v.crewIds.length > 0
  ).length;

  if (!isBloodbath && (sys.madMaxGarageVehicles?.length ?? 0) > 0) {
    const garageCandidates = living
      .filter(
        (t) =>
          t.location === 'cornucopia' &&
          !getTributeMadMaxVehicle(state, t) &&
          !t.biomeState?.madMaxBloodBagCaptorId
      )
      .sort(() => rng() - 0.5);
    let claimed = 0;
    for (const claimer of garageCandidates) {
      if (claimed >= 2 || (sys.madMaxGarageVehicles?.length ?? 0) === 0) break;
      if (rng() > 0.55) continue;
      const vid = sys.madMaxGarageVehicles!.shift() as MadMaxVehicleId;
      const def = MAD_MAX_VEHICLES[vid];
      const allies = claimer.teamId
        ? living.filter(
            (m) =>
              m.id !== claimer.id &&
              m.teamId === claimer.teamId &&
              m.location === 'cornucopia' &&
              !getTributeMadMaxVehicle(state, m)
          )
        : [];
      const crew = [claimer, ...allies].slice(0, def.maxCrew);
      spawnAndBoardMadMaxVehicle(state, vid, crew, 'cornucopia', 85);
      claimed++;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: 'cornucopia',
        text: `WAR-RIG CLAIMED! Firing up the roaring V8 inside ${locLabel(state, 'cornucopia')}, ${crew.map((c) => c.name).join(' and ')} ${crew.length > 1 ? 'roll' : 'rolls'} out in a ${def.name} (85% Guzzoline)!`,
        involvedIds: crew.map((c) => c.id),
      });
    }
  } else if (!isBloodbath && currentCrewedRigs < maxActiveRigs && rng() < 0.32) {
    // Hotwire a derelict rig in the Oil-Derrick Scrapyard or Fury-Road Salt Flats!
    const hotwirePool = living
      .filter(
        (t) =>
          (t.location === 'forest' || t.location === 'field') &&
          !getTributeMadMaxVehicle(state, t) &&
          !t.biomeState?.madMaxBloodBagCaptorId &&
          t.int >= 2
      )
      .sort(() => rng() - 0.5);
    const mechanic = hotwirePool[0];
    if (mechanic) {
      const salvageChoices: MadMaxVehicleId[] =
        mechanic.location === 'forest'
          ? ['buzzard_buggy', 'polecat_rig', 'scrapyard_gyrocopter']
          : ['interceptor_v8', 'buzzard_buggy', 'polecat_rig'];
      const vid = salvageChoices[Math.floor(rng() * salvageChoices.length)];
      const def = MAD_MAX_VEHICLES[vid];
      const allies = mechanic.teamId
        ? living.filter(
            (m) =>
              m.id !== mechanic.id &&
              m.teamId === mechanic.teamId &&
              m.location === mechanic.location &&
              !getTributeMadMaxVehicle(state, m)
          )
        : [];
      const crew = [mechanic, ...allies].slice(0, def.maxCrew);
      const startFuel = 65 + Math.floor(rng() * 25);
      spawnAndBoardMadMaxVehicle(state, vid, crew, mechanic.location, startFuel);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: mechanic.location,
        text: `WASTELAND SALVAGE! Hotwiring a half-buried chassis in ${locLabel(state, mechanic.location)}, ${mechanic.name}${crew.length > 1 ? ` and ${crew.slice(1).map((c) => c.name).join(', ')}` : ''} roar back onto the Fury Road in a ${def.name} (${startFuel}% Guzzoline)!`,
        involvedIds: crew.map((c) => c.id),
      });
    }
  }

  // Scavenge Guzzoline Jerrycans & Chrome Spray Cans in Garage/Scrapyard
  if (!isBloodbath) {
    const scavPool = living
      .filter((t) => (t.location === 'cornucopia' || t.location === 'forest') && !t.biomeState?.madMaxBloodBagCaptorId)
      .sort(() => rng() - 0.5);
    let guzzFound = 0;
    let chromeFound = 0;
    for (const t of scavPool) {
      const bs = ensureMadMaxTributeState(t);
      if (guzzFound < 2 && (bs.madMaxGuzzolineCans ?? 0) < 2 && rng() < 0.22) {
        bs.madMaxGuzzolineCans = (bs.madMaxGuzzolineCans ?? 0) + 1;
        guzzFound++;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `${t.name} siphons a heavy Guzzoline Jerrycan out of a rusted fuel drum in ${locLabel(state, t.location)}.`,
          involvedIds: [t.id],
        });
      } else if (chromeFound < 2 && (bs.madMaxChromeCans ?? 0) < 2 && rng() < 0.20) {
        bs.madMaxChromeCans = (bs.madMaxChromeCans ?? 0) + 1;
        chromeFound++;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: t.location,
          text: `${t.name} pockets a gleaming aerosol can of War-Boy Chrome Spray in ${locLabel(state, t.location)} ("Shiny and Chrome!").`,
          involvedIds: [t.id],
        });
      }
      if (guzzFound >= 2 && chromeFound >= 2) break;
    }
  }

  // -------------------------------------------------------------------------
  // 2. CITADEL AQUA-COLA FLOODGATES, AQUIFER PUMP SABOTAGE & SOLAR RADIATOR-STILLS
  // -------------------------------------------------------------------------
  if (!isBloodbath) {
    // Tick Aquifer sabotage
    if ((sys.madMaxAquiferSabotagedTurns ?? 0) > 0) {
      sys.madMaxAquiferSabotagedTurns = Math.max(0, (sys.madMaxAquiferSabotagedTurns ?? 1) - 1);
      // Allow high-INT survivor at lake to repair early
      const mechanic = living.find((t) => t.location === 'lake' && t.int >= 3);
      if (mechanic && rng() < 0.45) {
        sys.madMaxAquiferSabotagedTurns = 0;
        mechanic.treatedWater = Math.min(2, +(mechanic.treatedWater + 1).toFixed(1));
        mechanic.thirst = 0;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: 'lake',
          text: `CISTERN PUMP REPAIRED! Patching the blown iron manifolds with scrap wire, ${mechanic.name} restores coolant-condensate flow at ${locLabel(state, 'lake')} and fills ${getPronouns(mechanic).poss} canteens!`,
          involvedIds: [mechanic.id],
        });
      } else if (sys.madMaxAquiferSabotagedTurns === 0) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: 'lake',
          text: `Pressure slowly builds back inside the Gas Town Refinery condensate pipes—reclaimed water once again trickles through ${locLabel(state, 'lake')}.`,
        });
      }
    } else if (dayNumber >= 2 && rng() < 0.16) {
      // Ruthless/cunning survivor sabotages the Gas Town cistern pump to deny rivals water!
      const saboteur = living
        .filter((t) => t.location === 'lake' && (t.morality !== 'good' || t.int >= 3))
        .sort(() => rng() - 0.5)[0];
      if (saboteur) {
        sys.madMaxAquiferSabotagedTurns = 3;
        saboteur.treatedWater = Math.min(2, +(saboteur.treatedWater + 1).toFixed(1));
        saboteur.thirst = 0;
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: 'lake',
          text: `CISTERN PUMP SABOTAGED! After topping off ${getPronouns(saboteur).poss} canteens, ${saboteur.name} smashes the rusty condenser valves at ${locLabel(state, 'lake')}—cutting off water flow for 3 phases!`,
          involvedIds: [saboteur.id],
        });
      }
    }

    // While Aquifer is sabotaged, thirsty tributes at lake without a Radiator-Still suffer extra thirst
    if ((sys.madMaxAquiferSabotagedTurns ?? 0) > 0) {
      for (const t of living) {
        if (t.location === 'lake' && !t.biomeState?.madMaxRadiatorStill && t.treatedWater <= 0 && rng() < 0.4) {
          t.thirst = Math.min(3, t.thirst + 1);
        }
      }
    }

    // Periodic Citadel Aqua-Cola Floodgate Surge at Cornucopia!
    sys.madMaxAquaSurgeActive = false;
    if (!state.finalEventOccurred && dayNumber >= 1 && rng() < 0.24) {
      sys.madMaxAquaSurgeActive = true;
      const atCitadel = living.filter((t) => t.location === 'cornucopia');
      for (const t of atCitadel) {
        t.thirst = 0;
        t.treatedWater = Math.min(2, +(t.treatedWater + 1).toFixed(1));
      }
      // Draw 1-2 parched survivors from outer sectors rushing toward the Citadel!
      const parched = living
        .filter((t) => t.location !== 'cornucopia' && (t.thirst >= 1 || t.treatedWater <= 0) && !t.biomeState?.madMaxBloodBagCaptorId)
        .sort(() => rng() - 0.5)
        .slice(0, 2);
      for (const p of parched) {
        p.location = 'cornucopia';
        syncMadMaxVehicleLocationForParty(state, [p], 'cornucopia');
        p.thirst = 0;
        p.treatedWater = Math.min(2, +(p.treatedWater + 0.5).toFixed(1));
      }
      const names = [...atCitadel.slice(0, 4), ...parched].map((t) => t.name);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: 'cornucopia',
        text: `CITADEL AQUA-COLA SURGE! Immortan's rusty overhead sluice-gates roar open atop ${locLabel(state, 'cornucopia')}, pouring torrents of precious water over the dust!${
          names.length > 0
            ? ` ${names.join(', ')} scramble beneath the cascading spray to fill their canteens${parched.length > 0 ? ` as parched survivors race in from the flats` : ''}!`
            : ''
        }`,
        involvedIds: [...atCitadel, ...parched].map((t) => t.id),
      });
    }

    // Solar Radiator-Stills (INT 2+ craft & silent emergency distillation — skip if already crafted via biome craft)
    const stillCrafter = living
      .filter(
        (t) =>
          t.int >= 2 &&
          !t.biomeState?.madMaxRadiatorStill &&
          !(t.biomeCraftedItemName && /radiator-still/i.test(t.biomeCraftedItemName)) &&
          (t.location === 'forest' || t.location === 'field')
      )
      .sort(() => rng() - 0.5)[0];
    if (stillCrafter && rng() < 0.16) {
      ensureMadMaxTributeState(stillCrafter).madMaxRadiatorStill = true;
      stillCrafter.thirst = 0;
      stillCrafter.treatedWater = Math.min(2, +(stillCrafter.treatedWater + 1).toFixed(1));
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: stillCrafter.location,
        text: `SOLAR RADIATOR-STILL: Using scrap copper tubing and a cracked truck radiator in ${locLabel(state, stillCrafter.location)}, ${stillCrafter.name} builds a Solar Radiator-Still—condensing clean drinking water out of the scorching air!`,
        involvedIds: [stillCrafter.id],
      });
    }
    for (const t of living) {
      if (t.biomeState?.madMaxRadiatorStill && t.thirst >= 1) {
        t.thirst = 0;
        t.treatedWater = Math.min(2, +(t.treatedWater + 0.5).toFixed(1));
      }
    }
  }

  // -------------------------------------------------------------------------
  // 3. RED-SAND DUST-WALL (Visibility Penalty unless wearing Welded Sand-Goggles!)
  // -------------------------------------------------------------------------
  if (!isBloodbath && !state.finalEventOccurred) {
    if (sys.madMaxDustWallActive) {
      if (rng() < 0.55) {
        sys.madMaxDustWallActive = false;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `The howling ochre Red-Sand Dust-Wall finally blows past the salt flats, revealing scorched dunes and gleaming scrap beneath a burning sky.`,
        });
      }
    } else if (dayNumber >= 1 && rng() < ((state.config.madMaxConvoyChaos ?? 'standard') === 'fury_road' ? 0.45 : 0.25)) {
      sys.madMaxDustWallActive = true;
      const gogglesHolders = living.filter(hasMadMaxGoggles).slice(0, 4);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: 'field',
        text: `RED-SAND DUST-WALL! A blinding ochre wall of howling grit sweeps across the Fury-Road Wasteland—blinding unprotected fighters (−1.5 combat)${
          gogglesHolders.length > 0
            ? `, while ${gogglesHolders.map((t) => t.name).join(', ')} lock down their Welded Sand-Goggles (+0.8 visibility edge)!`
            : '!'
        }`,
        involvedIds: gogglesHolders.map((t) => t.id),
      });
    }
  }

  // -------------------------------------------------------------------------
  // 4. BLOOD-BAG CAPTIVES & ESCAPE / MUTINY ARC
  // -------------------------------------------------------------------------
  if (!isBloodbath && !state.finalEventOccurred) {
    // 4A. Resolve existing Blood-Bag captives (siphon + escape/mutiny check!)
    for (const captive of living) {
      const cbs = captive.biomeState;
      const captorId = cbs?.madMaxBloodBagCaptorId;
      if (!captorId) continue;
      const captor = state.tributes[captorId];
      if (!captor || !captor.alive) {
        cbs.madMaxBloodBagCaptorId = null;
        continue;
      }
      // Keep captive dragged along with captor!
      captive.location = captor.location;
      if (captor.criticalInjuries.length > 0 && rng() < 0.35) {
        captor.criticalInjuries.pop();
      }

      const escapeChance =
        0.34 +
        Math.max(0, captive.dex - 2) * 0.08 +
        Math.max(0, captive.int - 2) * 0.07 +
        (sys.madMaxDustWallActive ? 0.16 : 0);
      if (rng() < escapeChance) {
        cbs.madMaxBloodBagCaptorId = null;
        if (captor.biomeState) captor.biomeState.madMaxBloodBagCaptiveId = null;
        const mutiny = captive.str + captive.dex >= captor.str + 1 && rng() < 0.52;
        const captorVeh = getTributeMadMaxVehicle(state, captor);
        if (mutiny && captorVeh) {
          // Sabotage captor's rig fuel & flee!
          captorVeh.instance.fuel = Math.max(0, captorVeh.instance.fuel - 35);
          captorVeh.instance.damagePoints = Math.min(
            captorVeh.instance.maxDamage - 1,
            captorVeh.instance.damagePoints + 1
          );
          const fleeLoc = ALL_LOCS.filter((l) => l !== captive.location)[Math.floor(rng() * 3)] ?? 'forest';
          captive.location = fleeLoc;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: captor.location,
            text: `BLOOD-BAG MUTINY! Slipping ${getPronouns(captive).poss} hood-chains in ${locLabel(state, captor.location)}, ${captive.name} yanks the fuel line out of ${captor.name}'s ${captorVeh.def.name} (−35% Guzzoline, hull damaged) and bolts away toward ${locLabel(state, fleeLoc)}!`,
            involvedIds: [captive.id, captor.id],
          });
        } else if (mutiny) {
          const fleeLoc = ALL_LOCS.filter((l) => l !== captive.location)[Math.floor(rng() * 3)] ?? 'forest';
          captive.location = fleeLoc;
          captor.thirst = Math.min(3, captor.thirst + 1);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: captor.location,
            text: `BLOOD-BAG ESCAPE! Shattering ${getPronouns(captive).poss} padlock with a loose wrench, ${captive.name} slams ${captor.name} across the jaw, snatches ${getPronouns(captor).poss} spare canteen, and escapes toward ${locLabel(state, fleeLoc)}!`,
            involvedIds: [captive.id, captor.id],
          });
        } else {
          const fleeLoc = ALL_LOCS.filter((l) => l !== captive.location)[Math.floor(rng() * 3)] ?? 'forest';
          captive.location = fleeLoc;
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: captor.location,
            text: `BLOOD-BAG ESCAPE! Under cover of dust in ${locLabel(state, captor.location)}, ${captive.name} saws through the iron shackles binding ${getPronouns(captive).obj} to ${captor.name} and vanishes toward ${locLabel(state, fleeLoc)}!`,
            involvedIds: [captive.id, captor.id],
          });
        }
      } else {
        captive.thirst = Math.min(3, captive.thirst + (rng() < 0.4 ? 1 : 0));
      }
    }

    // 4B. New Blood-Bag Capture (rare, dramatic — ruthless/high-STR/rig-mounted tribute captures isolated rival)
    const activeCaptivesCount = living.filter((t) => Boolean(t.biomeState?.madMaxBloodBagCaptorId)).length;
    const isFuryConvoy = (state.config.madMaxConvoyChaos ?? 'standard') === 'fury_road';
    if (activeCaptivesCount < (isFuryConvoy ? 4 : 2) && living.length >= 6 && rng() < (isFuryConvoy ? 0.34 : 0.16)) {
      const captorPool = living
        .filter(
          (t) =>
            !t.biomeState?.madMaxBloodBagCaptiveId &&
            !t.biomeState?.madMaxBloodBagCaptorId &&
            (t.morality === 'evil' || t.str >= 4 || Boolean(getTributeMadMaxVehicle(state, t)))
        )
        .sort(() => rng() - 0.5);
      for (const captor of captorPool) {
        const victim = living.find(
          (v) =>
            v.id !== captor.id &&
            v.location === captor.location &&
            (!captor.teamId || v.teamId !== captor.teamId) &&
            !v.biomeState?.madMaxBloodBagCaptorId &&
            !v.biomeState?.madMaxBloodBagCaptiveId &&
            !getTributeMadMaxVehicle(state, v) &&
            (v.criticalInjuries.length > 0 || v.str < captor.str)
        );
        if (!victim) continue;
        ensureMadMaxTributeState(captor).madMaxBloodBagCaptiveId = victim.id;
        ensureMadMaxTributeState(victim).madMaxBloodBagCaptorId = captor.id;
        const captorVeh = getTributeMadMaxVehicle(state, captor);
        logs.push({
          id: makeEntryId(),
          category: 'social',
          locationId: captor.location,
          text: `BLOOD-BAG CAPTURED! Overpowering ${victim.name} in ${locLabel(state, captor.location)}, ${captor.name} chains ${victim.name} ${
            captorVeh ? `onto the spiked hood of ${getPronouns(captor).poss} ${captorVeh.def.name}` : `as a bound Blood-Bag captive`
          }—siphoning strength (+0.8 combat) while ${victim.name} plots an escape!`,
          involvedIds: [captor.id, victim.id],
        });
        break;
      }
    }
  }

  // -------------------------------------------------------------------------
  // 5. THE THUNDERDOME ("Two Enter, One Leaves") CAGED DUEL EVENT
  // -------------------------------------------------------------------------
  if (!isBloodbath && !state.finalEventOccurred && living.length >= 5) {
    sys.madMaxThunderdomeCooldown = Math.max(0, (sys.madMaxThunderdomeCooldown ?? 1) - 1);
    if (
      (sys.madMaxThunderdomeCount ?? 0) < 2 &&
      sys.madMaxThunderdomeCooldown === 0 &&
      dayNumber >= 2 &&
      rng() < 0.28
    ) {
      const duelLoc: LocationId = rng() < 0.65 ? 'forest' : 'cornucopia';
      const pool = living
        .filter((t) => !t.biomeState?.madMaxBloodBagCaptorId)
        .sort(() => rng() - 0.5);
      // Prefer two non-teammates already near duelLoc, or pull two rivals into the dome
      const localPool = pool.filter((t) => t.location === duelLoc);
      const source = localPool.length >= 2 ? localPool : pool;
      const fighterA = source[0];
      const fighterB = source.find((t) => t.id !== fighterA.id && (!fighterA.teamId || t.teamId !== fighterA.teamId));
      if (fighterA && fighterB) {
        sys.madMaxThunderdomeCount = (sys.madMaxThunderdomeCount ?? 0) + 1;
        sys.madMaxThunderdomeCooldown = 4;
        fighterA.location = duelLoc;
        fighterB.location = duelLoc;

        // Strictly on-foot cage duel with bungee-dropped scrap weapons!
        const scrapPickA = ['chainsaw_scrap', 'exhaust_maul', 'madmax_steering_axe', 'madmax_chain_flail'][Math.floor(rng() * 4)];
        const scrapPickB = ['chainsaw_scrap', 'exhaust_maul', 'madmax_steering_axe', 'madmax_chain_flail'][Math.floor(rng() * 4)];
        const scoreA =
          fighterA.str * 1.15 +
          fighterA.dex * 0.95 +
          (WEAPONS[scrapPickA]?.tier ?? 4) +
          (fighterA.biomeState?.madMaxChromeFuryTurns ? 2.0 : 0) +
          rng() * 5.0;
        const scoreB =
          fighterB.str * 1.15 +
          fighterB.dex * 0.95 +
          (WEAPONS[scrapPickB]?.tier ?? 4) +
          (fighterB.biomeState?.madMaxChromeFuryTurns ? 2.0 : 0) +
          rng() * 5.0;
        const winner = scoreA >= scoreB ? fighterA : fighterB;
        const loser = winner.id === fighterA.id ? fighterB : fighterA;
        const winWep = winner.id === fighterA.id ? scrapPickA : scrapPickB;
        const loseWep = winner.id === fighterA.id ? scrapPickB : scrapPickA;

        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: duelLoc,
          text: `THUNDERDOME! "TWO ENTER, ONE LEAVES!" A colossal rusted steel dome slams down in ${locLabel(state, duelLoc)}, locking ${fighterA.name} and ${fighterB.name} inside on foot—vehicles barred! Swinging on elastic bungee harnesses, ${fighterA.name} grabs a ${WEAPONS[scrapPickA]?.name ?? 'scrap blade'} while ${fighterB.name} snatches a ${WEAPONS[scrapPickB]?.name ?? 'war maul'}!`,
          involvedIds: [fighterA.id, fighterB.id],
        });

        const wbs = ensureMadMaxTributeState(winner);
        wbs.madMaxThunderdomeWins = (wbs.madMaxThunderdomeWins ?? 0) + 1;
        wbs.madMaxGuzzolineCans = Math.min(3, (wbs.madMaxGuzzolineCans ?? 0) + 1);
        wbs.madMaxChromeCans = Math.min(2, (wbs.madMaxChromeCans ?? 0) + 1);
        winner.spotlightPopularityBonus = Math.min(20, (winner.spotlightPopularityBonus ?? 0) + 2.5);
        if ((WEAPONS[winWep]?.tier ?? 0) > (WEAPONS[winner.weaponId]?.tier ?? 0)) {
          winner.weaponId = winWep;
        }
        // Good-aligned winner may spare loser? No, Thunderdome rule is brutal ("Two Enter, One Leaves")!
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: duelLoc,
          text: `THUNDERDOME CHAMPION! Parrying ${loser.name}'s ${WEAPONS[loseWep]?.name ?? 'strike'} mid-air, ${winner.name} finishes ${loser.name} in the steel cage to thunderous wasteland cheers—claiming a Guzzoline drum, Chrome Spray, and +2.5 sponsor fame!`,
          involvedIds: [winner.id, loser.id],
          diedIds: [loser.id],
        });
        killTributeCb(
          loser,
          `slain by ${winner.name} inside the Thunderdome`,
          winner,
          logs
        );
      }
    }
  }

  // -------------------------------------------------------------------------
  // 6. ROAMING GAS TOWN / BULLET FARM SUPPLY CONVOYS & THE DOOF WAGON
  // -------------------------------------------------------------------------
  if (!isBloodbath && !state.finalEventOccurred) {
    // 6A. Gas Town & Bullet Farm Supply Convoys
    if (sys.madMaxConvoyLoc && sys.madMaxConvoyKind) {
      const convoyLoc = sys.madMaxConvoyLoc;
      const convoyKind = sys.madMaxConvoyKind;
      const raiders = living
        .filter((t) => t.location === convoyLoc && !t.biomeState?.madMaxBloodBagCaptorId)
        .sort(() => rng() - 0.5);
      const raider = raiders[0];
      if (raider && rng() < 0.65) {
        const hasRig = getActiveCombatMadMaxVehicle(state, raider) !== null;
        const successChance = Math.min(0.84, 0.42 + (hasRig ? 0.24 : 0) + raider.dex * 0.05);
        const rbs = ensureMadMaxTributeState(raider);
        if (rng() < successChance) {
          if (convoyKind === 'gas_town') {
            rbs.madMaxGuzzolineCans = Math.min(4, (rbs.madMaxGuzzolineCans ?? 0) + 2);
            rbs.madMaxChromeCans = Math.min(2, (rbs.madMaxChromeCans ?? 0) + 1);
            const gotFlame = (WEAPONS.madmax_flame_pipe?.tier ?? 7) > (WEAPONS[raider.weaponId]?.tier ?? 0);
            if (gotFlame) raider.weaponId = 'madmax_flame_pipe';
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: convoyLoc,
              text: `GAS TOWN CONVOY RAID! ${hasRig ? `Pulling alongside in ${getPronouns(raider).poss} rig, ` : `Ambushing from the dunes, `}${raider.name} loots the Gas Town Tanker Convoy in ${locLabel(state, convoyLoc)}—scoring 2 Guzzoline Jerrycans, Chrome Spray${gotFlame ? ', and a Guzzoline Exhaust Flame-Pipe' : ''}!`,
              involvedIds: [raider.id],
            });
          } else {
            const lootPool = ['madmax_bolt_sniper', 'madmax_sawed_off', 'sawblade_launcher', 'madmax_valhalla_stick'];
            const bestWep = lootPool[Math.floor(rng() * lootPool.length)];
            let lootText = '';
            if ((WEAPONS[bestWep]?.tier ?? 0) > (WEAPONS[raider.weaponId]?.tier ?? 0)) {
              raider.weaponId = bestWep;
              lootText = WEAPONS[bestWep].name;
            }
            if ((ARMORS.madmax_citadel_juggernaut?.tier ?? 4) > (ARMORS[raider.armorId]?.tier ?? 0) && rng() < 0.55) {
              raider.armorId = 'madmax_citadel_juggernaut';
              lootText = lootText
                ? `${lootText} and Citadel Spiked Engine-Block Plate`
                : 'Citadel Spiked Engine-Block Plate';
            }
            if (!lootText) {
              rbs.madMaxChromeCans = Math.min(2, (rbs.madMaxChromeCans ?? 0) + 1);
              lootText = 'crates of ammo and Chrome Spray';
            }
            logs.push({
              id: makeEntryId(),
              category: 'supply',
              locationId: convoyLoc,
              text: `BULLET FARM CONVOY RAID! Cracking open the armored munitions trailer in ${locLabel(state, convoyLoc)}, ${raider.name} makes off with ${lootText}!`,
              involvedIds: [raider.id],
            });
          }
          sys.madMaxConvoyLoc = null;
          sys.madMaxConvoyKind = null;
        } else {
          // Escort gunfire drives raider back!
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: convoyLoc,
            text: `CONVOY ESCORT FIRE! Attempting to raid the ${convoyKind === 'gas_town' ? 'Gas Town' : 'Bullet Farm'} Convoy in ${locLabel(state, convoyLoc)}, ${raider.name} is driven off by blistering turret fire and billowing black exhaust!`,
            involvedIds: [raider.id],
          });
          sys.madMaxConvoyLoc = OUTER_LOCS[Math.floor(rng() * OUTER_LOCS.length)];
        }
      } else if (rng() < 0.45) {
        sys.madMaxConvoyLoc = null;
        sys.madMaxConvoyKind = null;
      }
    } else if (dayNumber >= 1 && rng() < 0.34) {
      sys.madMaxConvoyLoc = OUTER_LOCS[Math.floor(rng() * OUTER_LOCS.length)];
      sys.madMaxConvoyKind = rng() < 0.5 ? 'gas_town' : 'bullet_farm';
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: sys.madMaxConvoyLoc,
        text: `${
          sys.madMaxConvoyKind === 'gas_town'
            ? `GAS TOWN TANKER CONVOY SPOTTED! Plumes of black smoke signal a heavily laden Guzzoline & Flame-Pipe convoy rumbling through ${locLabel(state, sys.madMaxConvoyLoc)}!`
            : `BULLET FARM MUNITIONS CONVOY SPOTTED! Armored weapon-haulers loaded with high-tier rifles and Citadel plate roar across ${locLabel(state, sys.madMaxConvoyLoc)}!`
        }`,
      });
    }

    // 6B. The Roaming Doof Wagon (Flame-Guitar Battle Frenzy & Stealth Exposure!)
    const nextDoofLoc = ALL_LOCS[Math.floor(rng() * ALL_LOCS.length)];
    sys.madMaxDoofWagonLoc = nextDoofLoc;
    const inDoofSector = living.filter((t) => t.location === nextDoofLoc);
    if (inDoofSector.length > 0 && rng() < (isNight ? 0.34 : 0.26)) {
      const frenzied: TributeState[] = [];
      let exposedTarget: TributeState | null = null;
      for (const t of inDoofSector) {
        if (t.isCamouflaged && !exposedTarget) {
          t.isCamouflaged = false;
          exposedTarget = t;
        } else if (frenzied.length < 3 && (t.courage !== 'cowardly' || rng() < 0.5)) {
          ensureMadMaxTributeState(t).madMaxDoofFrenzyTurns = 2;
          frenzied.push(t);
        }
      }
      if (frenzied.length > 0 || exposedTarget) {
        const frenzyText =
          frenzied.length > 0
            ? `${frenzied.map((f) => f.name).join(', ')} surge with deafening Battle Frenzy (+1.5 combat)`
            : '';
        const exposeText = exposedTarget
          ? `${frenzied.length > 0 ? ', while ' : ''}a twenty-foot flame-guitar blast blows ${exposedTarget.name}'s stealth cover wide open`
          : '';
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: nextDoofLoc,
          text: `THE DOOF WAGON ROLLS THROUGH ${locLabel(state, nextDoofLoc).toUpperCase()}! Thunderous war-drums and blazing double-neck flame-guitar riffs shake the dunes—${frenzyText}${exposeText}!`,
          involvedIds: [...frenzied.map((f) => f.id), ...(exposedTarget ? [exposedTarget.id] : [])],
        });
      }
    }

    // 6C. Nitro-Booster Injector Scavenge (vehicle crews boost speed, escape & combat ramming)
    const crewWithoutNitro = living.filter(
      (t) => Boolean(getTributeMadMaxVehicle(state, t)) && (t.biomeState?.madMaxNitroBoosters ?? 0) < 2
    );
    if (crewWithoutNitro.length > 0 && rng() < 0.24) {
      const wrench = crewWithoutNitro[Math.floor(rng() * crewWithoutNitro.length)];
      const wbs = ensureMadMaxTributeState(wrench);
      wbs.madMaxNitroBoosters = Math.min(2, (wbs.madMaxNitroBoosters ?? 0) + 1);
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: wrench.location,
        text: `NITRO-BOOSTER INJECTOR! Stripping a wrecked interceptor in ${locLabel(state, wrench.location)}, ${wrench.name} bolts a pressurized Nitro-Booster Injector onto the supercharger (+1.2 vehicle combat & turbo escape)!`,
        involvedIds: [wrench.id],
      });
    }

    // 6D. Buzzard Spiked-Car Ambush (subterranean scavengers erupt from the dunes!)
    if (rng() < (isNight ? 0.24 : 0.15)) {
      const target = living[Math.floor(rng() * living.length)];
      const veh = getTributeMadMaxVehicle(state, target);
      const hasNitro = (target.biomeState?.madMaxNitroBoosters ?? 0) > 0;
      const combatPower =
        target.str +
        target.dex +
        (WEAPONS[target.weaponId]?.tier ?? 0) * 1.5 +
        (veh ? 3.5 : 0) +
        (hasNitro ? 2.5 : 0) +
        rng() * 5;
      if (combatPower >= 12.5) {
        const tbs = ensureMadMaxTributeState(target);
        tbs.madMaxGuzzolineCans = Math.min(3, (tbs.madMaxGuzzolineCans ?? 0) + 1);
        let lootNote = 'a fresh Guzzoline Jerrycan';
        if (WEAPONS['madmax_thunderstick_bandolier'] && (WEAPONS[target.weaponId]?.tier ?? 0) < 3) {
          target.weaponId = 'madmax_thunderstick_bandolier';
          lootNote = 'a Thunderstick Bandolier and Guzzoline';
        }
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: target.location,
          text: `BUZZARD SPIKED-CAR AMBUSH! Barbed Buzzard buggies erupt from buried sand-pits in ${locLabel(state, target.location)}, but ${target.name} shreds the ambushers${veh ? ` in ${getPronouns(target).poss} ${veh.def.name}` : ''} and salvages ${lootNote}!`,
          involvedIds: [target.id],
        });
      } else if (veh && veh.instance.fuel > 0) {
        veh.instance.damagePoints = Math.min(veh.instance.maxDamage - 1, veh.instance.damagePoints + 1);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `BUZZARD SPIKED-CAR AMBUSH! Welded-spike Buzzard buggies scrape sparks across ${target.name}’s ${veh.def.name} in ${locLabel(state, target.location)}, gouging the chassis before ${target.name} fishtails free!`,
          involvedIds: [target.id],
        });
      } else {
        target.criticalInjuries.push({
          id: makeEntryId(),
          kind: 'wound',
          woundType: 'laceration',
          bodyPart: rng() < 0.5 ? 'right leg' : 'left arm',
          daysRemaining: 3,
          causedByName: 'Buzzard spiked-car ambush',
        });
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: target.location,
          text: `BUZZARD SPIKED-CAR AMBUSH! Razor-spiked Buzzard scavengers burst from the dunes of ${locLabel(state, target.location)}, slashing ${target.name} with barbed fender hooks before peeling back into the dust!`,
          involvedIds: [target.id],
        });
        enforceAllCriticalInjuryIncapacitations(
          state,
          logs,
          `${pageKind === 'night' ? 'Night' : 'Day'} ${dayNumber}`,
          [target.id]
        );
      }
    }
  }

  return logs;
}

// ============================================================================
// LIVE ARENA MAP OVERLAY FOR MAD MAX
// ============================================================================

export function buildMadMaxMapOverlay(state: EngineState): BiomeMapOverlayState | undefined {
  if (state.config.arenaThemeId !== 'mad_max') return undefined;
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

  if (sys.madMaxDoofWagonLoc) {
    entities.push({
      id: 'madmax_doof_wagon',
      name: 'The Doof Wagon',
      location: sys.madMaxDoofWagonLoc,
      colorHex: '#F97316',
      icon: 'army',
      detail: 'Blaring flame-guitar Battle Frenzy (+1.5 combat)',
    });
    pushBadge(sys.madMaxDoofWagonLoc, 'Doof Wagon (+1.5 Frenzy)', 'warn');
  }

  if (sys.madMaxConvoyLoc && sys.madMaxConvoyKind) {
    const label = sys.madMaxConvoyKind === 'gas_town' ? 'Gas Town Convoy' : 'Bullet Farm Convoy';
    entities.push({
      id: 'madmax_convoy',
      name: label,
      location: sys.madMaxConvoyLoc,
      colorHex: '#FACC15',
      icon: 'army',
      detail: sys.madMaxConvoyKind === 'gas_town' ? 'Raid for Guzzoline & Flame-Pipe' : 'Raid for High-Tier Arms & Plate',
    });
    pushBadge(sys.madMaxConvoyLoc, label, 'info');
  }

  if (sys.madMaxAquaSurgeActive) {
    pushBadge('cornucopia', 'Aqua-Cola Surge', 'info');
  }
  if ((sys.madMaxAquiferSabotagedTurns ?? 0) > 0) {
    pushBadge('lake', `Pump Sabotaged (${sys.madMaxAquiferSabotagedTurns}p)`, 'danger');
  }
  if (sys.madMaxDustWallActive) {
    pushBadge('field', 'Red-Sand Dust-Wall', 'danger');
  }

  const activeRigs = Object.values(sys.madMaxVehicles ?? {}).filter(
    (v) => !v.destroyed && v.crewIds.length > 0
  );
  const rigCounts: Partial<Record<LocationId, number>> = {};
  for (const r of activeRigs) {
    rigCounts[r.location] = (rigCounts[r.location] ?? 0) + 1;
  }
  for (const [loc, cnt] of Object.entries(rigCounts) as [LocationId, number][]) {
    pushBadge(loc, `${cnt} War-Rig${cnt > 1 ? 's' : ''}`, 'warn');
  }

  return {
    bannerTitle: 'Fury-Road Chrome Wasteland',
    bannerDetail: `${activeRigs.length} Active Rig${activeRigs.length === 1 ? '' : 's'}${
      sys.madMaxDustWallActive ? ' · Dust-Wall Blinding' : ''
    }${sys.madMaxAquaSurgeActive ? ' · Aqua-Cola Open' : ''}${
      (sys.madMaxAquiferSabotagedTurns ?? 0) > 0 ? ' · Cistern Sabotaged' : ''
    }`,
    entities,
    sectorOverlays,
  };
}
