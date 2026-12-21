import {
  ARMORS,
  EngineState,
  HaloActiveBoss,
  HaloVehicleInstance,
  LocationId,
  LogEntry,
  TributeState,
  WEAPONS,
} from './types';
import {
  canDualWieldPair,
  getDualWieldCombinedTier,
  getHaloBossPreferredSectors,
  HALO_ARMOR_META,
  HALO_BOSSES,
  HALO_ENEMIES,
  HALO_GRENADES,
  HALO_VEHICLES,
  HALO_WEAPONS,
  HaloBossDef,
  HaloEnemyDef,
  HaloFaction,
  HaloGrenadeId,
  HaloVehicleDef,
  HaloVehicleId,
  pickWeightedHaloItem,
  rollCovenantWeaponId,
  rollHaloArmorId,
  rollHaloGrenadeId,
  rollHaloVehicleId,
  rollHaloWeaponId,
} from './haloCatalog';

export type HaloKillCallback = (
  victim: TributeState,
  cause: string,
  killerId?: string | null
) => void;

export type HaloWoundCallback = (
  victim: TributeState,
  woundDesc: string,
  isSevere: boolean
) => void;

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
let haloUidSeq = 1;
function nextHaloUid(prefix: string): string {
  haloUidSeq += 1;
  return `${prefix}_${haloUidSeq}_${Math.floor(Math.random() * 1e6)}`;
}

function poss(t: TributeState): string {
  return t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their';
}

function grpVerb(group: TributeState[], singular: string, plural: string): string {
  if (group.length !== 1) return plural;
  return group[0].pronouns === 'they/them' ? plural : singular;
}

export function ensureHaloTributeState(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  if (!t.biomeState.haloGrenades) t.biomeState.haloGrenades = [];
  return t.biomeState;
}

export function ensureHaloSystemState(state: EngineState) {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  if (!state.biomeSystemState.haloVehicles) state.biomeSystemState.haloVehicles = {};
  if (!state.biomeSystemState.haloActiveBosses) state.biomeSystemState.haloActiveBosses = [];
  if (!state.biomeSystemState.haloSpawnedBossIds) state.biomeSystemState.haloSpawnedBossIds = [];
  if (!state.biomeSystemState.haloFloodInfestation) state.biomeSystemState.haloFloodInfestation = {};
  if (!state.biomeSystemState.haloInfectedTributeForms) state.biomeSystemState.haloInfectedTributeForms = [];
  return state.biomeSystemState;
}

// ============================================================================
// 1. WEAPON, DUAL-WIELD, SPARTAN FISTS & STAT-FLEXIBLE COMBAT SCORING
// ============================================================================

/**
 * Returns the exact combat stat value a tribute gets when wielding a specific weapon.
 * Supports using either STR or DEX regardless of primary preference so tributes can pick
 * a lower-stat weapon whenever its higher tier gives a higher total combat score!
 */
export function getStatForWeapon(t: TributeState, weaponId: string): number {
  const w = WEAPONS[weaponId];
  if (!w || weaponId === 'fists') {
    // Spartan MJOLNIR armor turns fists into a Tier 2 Strength weapon
    if (t.armorId === 'halo_mjolnir_plate') return t.str;
    return Math.max(t.str, t.dex);
  }
  if (w.statType === 'strength') return t.str;
  if (w.statType === 'dex') return t.dex;
  return Math.max(t.str, t.dex);
}

/**
 * Computes a tribute's weapon + stat contribution on foot (including Dual-Wield & Spartan Tier-2 fists!).
 * Dual-wield rule:
 * - Total weapon tier = (tier1 + tier2) * 0.75
 * - If either weapon uses the tribute's weaker combat stat, that weaker stat is used!
 */
export function getHaloFootWeaponAndStatScore(
  t: TributeState,
  primaryId: string = t.weaponId,
  offhandId: string | null | undefined = t.biomeState?.haloOffhandWeaponId
): { statUsed: number; weaponTier: number; total: number; isDualWield: boolean } {
  // Dual-wield calculation
  if (offhandId && canDualWieldPair(primaryId, offhandId)) {
    const statA = getStatForWeapon(t, primaryId);
    const statB = getStatForWeapon(t, offhandId);
    const statUsed = Math.min(statA, statB);
    const weaponTier = getDualWieldCombinedTier(primaryId, offhandId);
    return { statUsed, weaponTier, total: statUsed + weaponTier, isDualWield: true };
  }

  // Spartan MJOLNIR fists -> Tier 2 strength close-range weapon!
  if ((!primaryId || primaryId === 'fists') && t.armorId === 'halo_mjolnir_plate') {
    return { statUsed: t.str, weaponTier: 2, total: t.str + 2, isDualWield: false };
  }

  const w = WEAPONS[primaryId];
  const statUsed = getStatForWeapon(t, primaryId);
  const weaponTier = w?.tier ?? 0;
  return { statUsed, weaponTier, total: statUsed + weaponTier, isDualWield: false };
}

/**
 * Full on-foot combat score for a Halo tribute (weapon/dual-wield + stat + armor + Overshield).
 */
export function getHaloFootCombatScore(t: TributeState): number {
  const { total } = getHaloFootWeaponAndStatScore(t);
  const armorTier = ARMORS[t.armorId]?.tier ?? 0;
  const overshieldBonus = t.biomeState?.haloOvershield ? 4 : 0;
  return total + armorTier + overshieldBonus;
}

/**
 * Checks if a tribute's current foot loadout has a given Halo weapon flag (across primary or dual-wield offhand).
 */
export function getHaloLoadoutFlags(t: TributeState): {
  isDualWield: boolean;
  allCloseRange: boolean;
  hasSplash: boolean;
  canSupercombine: boolean;
  goodAgainstVehicles: boolean;
  badAgainstVehicles: boolean;
  goodAgainstFlyingVehicles: boolean;
  canEmp: boolean;
  factionBonus: (faction: HaloFaction) => number;
  label: string;
} {
  const w1 = HALO_WEAPONS[t.weaponId];
  const offId = t.biomeState?.haloOffhandWeaponId ?? null;
  const w2 = offId && canDualWieldPair(t.weaponId, offId) ? HALO_WEAPONS[offId] : undefined;
  const list = [w1, w2].filter((x): x is NonNullable<typeof x> => Boolean(x));

  if (list.length === 0) {
    const spartanFists = t.armorId === 'halo_mjolnir_plate';
    return {
      isDualWield: false,
      allCloseRange: true,
      hasSplash: false,
      canSupercombine: false,
      goodAgainstVehicles: false,
      badAgainstVehicles: true,
      goodAgainstFlyingVehicles: false,
      canEmp: false,
      factionBonus: () => 0,
      label: spartanFists ? 'MJOLNIR Power-Fists' : 'bare fists',
    };
  }

  const label = w2
    ? w1.id === w2.id
      ? `Dual ${w1.name}s`
      : `${w1.name} + ${w2.name}`
    : w1.name;

  return {
    isDualWield: Boolean(w2),
    allCloseRange: list.every((w) => Boolean(w.closeRange)),
    hasSplash: list.some((w) => Boolean(w.splashDamage)),
    canSupercombine: list.some((w) => Boolean(w.canSupercombine)),
    goodAgainstVehicles: list.some((w) => Boolean(w.goodAgainstVehicles)),
    badAgainstVehicles: list.every((w) => Boolean(w.badAgainstVehicles)),
    goodAgainstFlyingVehicles: list.some((w) => Boolean(w.goodAgainstFlyingVehicles)),
    canEmp: list.some((w) => Boolean(w.canEmp)),
    factionBonus: (faction: HaloFaction) => {
      const vals = list.map((w) => w.factionBonus?.[faction] ?? 0);
      return vals.length === 2 ? Number(((vals[0] + vals[1]) * 0.65).toFixed(1)) : vals[0] ?? 0;
    },
    label,
  };
}

/**
 * Evaluates all single weapons AND valid dual-wield combinations from a tribute's current
 * gear + a list of candidate looted/found weapons, equipping whichever yields the highest
 * combat score (including choosing a lower-stat weapon if it scores higher!).
 */
export function equipOptimalHaloWeapons(
  t: TributeState,
  candidateWeaponIds: string[]
): { changed: boolean; equippedLabel: string; droppedIds: string[] } {
  const bs = ensureHaloTributeState(t);
  const pool: string[] = [];
  if (t.weaponId && t.weaponId !== 'fists') pool.push(t.weaponId);
  if (bs.haloOffhandWeaponId) pool.push(bs.haloOffhandWeaponId);
  for (const id of candidateWeaponIds) {
    if (id && id !== 'fists' && WEAPONS[id]) pool.push(id);
  }
  if (pool.length === 0) {
    return { changed: false, equippedLabel: 'fists', droppedIds: [] };
  }

  const currentScore = getHaloFootWeaponAndStatScore(t).total;
  let bestScore = currentScore;
  let bestPrimary = t.weaponId;
  let bestOffhand: string | null = bs.haloOffhandWeaponId ?? null;

  // Test every single weapon
  for (let i = 0; i < pool.length; i++) {
    const score = getHaloFootWeaponAndStatScore(t, pool[i], null).total;
    if (score > bestScore) {
      bestScore = score;
      bestPrimary = pool[i];
      bestOffhand = null;
    }
  }

  // Test every valid dual-wield pair (distinct indices in pool!)
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      if (!canDualWieldPair(pool[i], pool[j])) continue;
      const score = getHaloFootWeaponAndStatScore(t, pool[i], pool[j]).total;
      if (score > bestScore) {
        bestScore = score;
        bestPrimary = pool[i];
        bestOffhand = pool[j];
      }
    }
  }

  const changed =
    bestPrimary !== t.weaponId || (bestOffhand ?? null) !== (bs.haloOffhandWeaponId ?? null);

  // Build droppedIds (everything from pool not kept)
  const remaining = [...pool];
  const removeOne = (id: string | null) => {
    if (!id) return;
    const idx = remaining.indexOf(id);
    if (idx >= 0) remaining.splice(idx, 1);
  };
  if (changed) {
    t.weaponId = bestPrimary;
    bs.haloOffhandWeaponId = bestOffhand;
    removeOne(bestPrimary);
    removeOne(bestOffhand);
  } else {
    removeOne(t.weaponId);
    removeOne(bs.haloOffhandWeaponId ?? null);
  }

  const flags = getHaloLoadoutFlags(t);
  return { changed, equippedLabel: flags.label, droppedIds: remaining };
}

export function addHaloGrenade(t: TributeState, grenadeId: HaloGrenadeId): boolean {
  const bs = ensureHaloTributeState(t);
  if (!bs.haloGrenades) bs.haloGrenades = [];
  if (bs.haloGrenades.length >= 2) {
    // Replace weakest grenade if new one is higher tier
    let minIdx = 0;
    let minTier = HALO_GRENADES[bs.haloGrenades[0] as HaloGrenadeId]?.tier ?? 0;
    for (let i = 1; i < bs.haloGrenades.length; i++) {
      const tr = HALO_GRENADES[bs.haloGrenades[i] as HaloGrenadeId]?.tier ?? 0;
      if (tr < minTier) {
        minTier = tr;
        minIdx = i;
      }
    }
    if ((HALO_GRENADES[grenadeId]?.tier ?? 0) > minTier) {
      bs.haloGrenades[minIdx] = grenadeId;
      return true;
    }
    return false;
  }
  bs.haloGrenades.push(grenadeId);
  return true;
}

/**
 * Consumes and returns the best grenade if the tribute is allowed to throw one
 * (cannot throw grenades while dual-wielding!).
 */
export function popBestUsableGrenade(
  t: TributeState
): { id: HaloGrenadeId; def: (typeof HALO_GRENADES)[HaloGrenadeId] } | null {
  const bs = ensureHaloTributeState(t);
  // Grenades CANNOT be used while dual-wielding!
  if (bs.haloOffhandWeaponId && canDualWieldPair(t.weaponId, bs.haloOffhandWeaponId)) {
    return null;
  }
  if (!bs.haloGrenades || bs.haloGrenades.length === 0) return null;
  let bestIdx = 0;
  let bestTier = -1;
  for (let i = 0; i < bs.haloGrenades.length; i++) {
    const gId = bs.haloGrenades[i] as HaloGrenadeId;
    const tier = HALO_GRENADES[gId]?.tier ?? 0;
    if (tier > bestTier) {
      bestTier = tier;
      bestIdx = i;
    }
  }
  const chosenId = bs.haloGrenades.splice(bestIdx, 1)[0] as HaloGrenadeId;
  const def = HALO_GRENADES[chosenId];
  return def ? { id: chosenId, def } : null;
}

// ============================================================================
// 2. HALO VEHICLES — CREW SCORING, BOARDING, DAMAGE, DESTRUCTION, SPLATTER & HIJACK
// ============================================================================

export function getTributeHaloVehicle(
  state: EngineState,
  t: TributeState
): { instance: HaloVehicleInstance; def: HaloVehicleDef } | null {
  const uid = t.biomeState?.haloVehicleUid;
  if (!uid) return null;
  const sys = state.biomeSystemState;
  const inst = sys?.haloVehicles?.[uid];
  if (!inst || inst.destroyed) {
    if (t.biomeState) t.biomeState.haloVehicleUid = null;
    return null;
  }
  // Clean dead or separated crew
  inst.crewIds = inst.crewIds.filter((id) => {
    const m = state.tributes[id];
    return m && m.alive && m.biomeState?.haloVehicleUid === uid;
  });
  if (!inst.crewIds.includes(t.id)) {
    if (t.biomeState) t.biomeState.haloVehicleUid = null;
    return null;
  }
  const def = HALO_VEHICLES[inst.vehicleId as HaloVehicleId];
  if (!def) return null;
  return { instance: inst, def };
}

export function getVehicleCrewTributes(
  state: EngineState,
  inst: HaloVehicleInstance
): TributeState[] {
  return inst.crewIds
    .map((id) => state.tributes[id])
    .filter((m): m is TributeState => Boolean(m && m.alive));
}

/**
 * Exact combat score calculation for ALL 14 Halo vehicles per crew roster!
 * Vehicles use INT for the driver (no driver weapon or armor tier).
 */
export function computeHaloVehicleCombatScore(
  state: EngineState,
  inst: HaloVehicleInstance,
  forcedMongooseCombat = false
): {
  canFightInVehicle: boolean;
  vehicleScore: number;
  footScoreSum: number;
  crew: TributeState[];
  def: HaloVehicleDef | null;
} {
  const def = HALO_VEHICLES[inst.vehicleId as HaloVehicleId] ?? null;
  const crew = getVehicleCrewTributes(state, inst);
  const footScoreSum = crew.reduce((s, m) => s + getHaloFootCombatScore(m), 0);

  if (!def || inst.destroyed || crew.length === 0) {
    return { canFightInVehicle: false, vehicleScore: 0, footScoreSum, crew, def };
  }

  // Falcon with 1 tribute is transport-only; Warthog/Spectre/Prowler require 2+ crew!
  if (crew.length < def.minCrewForCombat) {
    return { canFightInVehicle: false, vehicleScore: 0, footScoreSum, crew, def };
  }

  // Optimize seat roles: highest INT drives, highest DEX mans turret(s), remaining sit as firing passengers!
  const sortedByInt = [...crew].sort((a, b) => b.int - a.int);
  const driver = sortedByInt[0];
  const rest = crew.filter((m) => m.id !== driver.id);
  const sortedRestByDex = [...rest].sort((a, b) => b.dex - a.dex);

  let vehicleScore = 0;

  switch (def.crewFormula) {
    case 'solo_int': {
      vehicleScore = def.tier + driver.int;
      break;
    }
    case 'mongoose': {
      if (crew.length === 1) {
        const soloScore = def.tier + driver.int;
        const shouldUse = forcedMongooseCombat || soloScore > getHaloFootCombatScore(driver);
        return {
          canFightInVehicle: shouldUse,
          vehicleScore: soloScore,
          footScoreSum,
          crew,
          def,
        };
      } else {
        // Passenger adds full weapon tier + stat used for their weapon!
        const passenger = rest[0];
        const passWep = getHaloFootWeaponAndStatScore(passenger);
        vehicleScore = def.tier + driver.int + passWep.total;
      }
      break;
    }
    case 'warthog_like': {
      const gunner = sortedRestByDex[0];
      const passengers = sortedRestByDex.slice(1);
      vehicleScore = def.tier + driver.int + (gunner ? gunner.dex : 0);
      for (const p of passengers) {
        const pw = getHaloFootWeaponAndStatScore(p);
        vehicleScore += pw.weaponTier * 0.5 + pw.statUsed;
      }
      break;
    }
    case 'tank_like': {
      const gunner = sortedRestByDex[0];
      vehicleScore = def.tier + driver.int + (gunner ? gunner.dex : 0);
      break;
    }
    case 'hornet_revenant': {
      vehicleScore = def.tier + driver.int;
      for (const p of rest) {
        const pw = getHaloFootWeaponAndStatScore(p);
        vehicleScore += pw.weaponTier * 0.5 + pw.statUsed;
      }
      break;
    }
    case 'falcon': {
      if (crew.length === 2) {
        const gunner1 = sortedRestByDex[0];
        vehicleScore = def.tier + driver.int + gunner1.dex;
      } else {
        const gunner1 = sortedRestByDex[0];
        const gunner2 = sortedRestByDex[1];
        vehicleScore = (def.tierAtFullCrew ?? 25) + driver.int + gunner1.dex + gunner2.dex;
      }
      break;
    }
  }

  // Tributes opt NOT to fight in a vehicle if it gives a lower combat score than fighting on foot!
  // (Except Mongoose forced surprise edge case handled above.)
  const canFightInVehicle = vehicleScore >= footScoreSum;
  return {
    canFightInVehicle,
    vehicleScore: Number(vehicleScore.toFixed(1)),
    footScoreSum,
    crew,
    def,
  };
}

/**
 * Returns the effective combat score of a single tribute (used in getCombatScore when in halo_ring):
 * If the tribute is solo in a combat-viable vehicle that beats their foot score, returns vehicleScore!
 */
export function getSoloHaloVehicleScoreOverride(
  state: EngineState,
  t: TributeState
): number | null {
  const vh = getTributeHaloVehicle(state, t);
  if (!vh) return null;
  if (vh.instance.crewIds.length !== 1) return null;
  const evalRes = computeHaloVehicleCombatScore(state, vh.instance, false);
  if (!evalRes.canFightInVehicle) return null;
  return evalRes.vehicleScore;
}

/**
 * Spawns a new Halo vehicle at a sector and boards eligible party members if it improves their mobility/power.
 */
export function spawnAndBoardHaloVehicle(
  state: EngineState,
  party: TributeState[],
  vehicleId: HaloVehicleId,
  damagePoints = 0
): HaloVehicleInstance | null {
  const living = party.filter((m) => m.alive);
  if (living.length === 0) return null;
  const def = HALO_VEHICLES[vehicleId];
  if (!def) return null;
  // Require enough teammates to operate the vehicle!
  if (living.length < def.minCrewToUse) return null;

  const sys = ensureHaloSystemState(state);
  // Check if party already has a strictly stronger vehicle
  const existingVh = getTributeHaloVehicle(state, living[0]);
  if (existingVh) {
    const curEval = computeHaloVehicleCombatScore(state, existingVh.instance, false);
    const dummyInst: HaloVehicleInstance = {
      uid: 'preview',
      vehicleId,
      location: living[0].location,
      crewIds: living.slice(0, def.maxCrew).map((m) => m.id),
      damagePoints,
    };
    const nextEval = computeHaloVehicleCombatScore(state, dummyInst, false);
    if (
      curEval.vehicleScore >= nextEval.vehicleScore &&
      !(existingVh.def.id === 'mongoose' && def.id !== 'mongoose')
    ) {
      return null;
    }
    // Disembark old vehicle
    disembarkVehicle(state, existingVh.instance);
  }

  // Board up to maxCrew members (driver = highest INT)
  const sorted = [...living].sort((a, b) => b.int - a.int).slice(0, def.maxCrew);
  const uid = nextHaloUid('hveh');
  const inst: HaloVehicleInstance = {
    uid,
    vehicleId,
    location: sorted[0].location,
    crewIds: sorted.map((m) => m.id),
    damagePoints,
  };
  sys.haloVehicles![uid] = inst;
  for (const m of sorted) {
    ensureHaloTributeState(m).haloVehicleUid = uid;
  }
  return inst;
}

export function disembarkVehicle(state: EngineState, inst: HaloVehicleInstance): void {
  for (const id of inst.crewIds) {
    const m = state.tributes[id];
    if (m?.biomeState?.haloVehicleUid === inst.uid) {
      m.biomeState.haloVehicleUid = null;
    }
  }
  inst.crewIds = [];
}

/**
 * Applies 1 hull damage point to a vehicle.
 * - If forceEjectOnHit is true (downing hit) and damage < 3, ejects crew onto foot while leaving the damaged vehicle intact!
 * - At 3 damage points (or catastrophic = true), the vehicle BLOWS UP and every occupant rolls a DEX saving throw:
 *   1. Most likely: dies in the explosion
 *   2. Middle: escapes injured & downed
 *   3. Least likely (boosted by high DEX): escapes unscathed to fight on foot!
 */
export function applyHaloVehicleDamage(
  state: EngineState,
  inst: HaloVehicleInstance,
  points: number,
  forceEjectOnHit: boolean,
  sourceLabel: string,
  logs: LogEntry[],
  makeLogId: () => string,
  killCb: HaloKillCallback,
  woundCb?: HaloWoundCallback
): { exploded: boolean; ejectedToFoot: boolean; survivingFootCrew: TributeState[] } {
  const def = HALO_VEHICLES[inst.vehicleId as HaloVehicleId];
  const crew = getVehicleCrewTributes(state, inst);
  inst.damagePoints = Math.min(3, inst.damagePoints + points);

  if (inst.damagePoints >= 3) {
    inst.destroyed = true;
    const killedNames: string[] = [];
    const injuredNames: string[] = [];
    const unscathedNames: string[] = [];
    const survivingFootCrew: TributeState[] = [];

    for (const m of crew) {
      if (m.biomeState) m.biomeState.haloVehicleUid = null;
      // DEX saving throw:
      // Unscathed (least likely, boosted by DEX): 10% + dex * 5% (10%..30%)
      // Escapes injured & downed: 26% + dex * 2% (26%..34%)
      // Blows up and dies (most likely): remainder (~64% at DEX 0 down to ~36% at DEX 4)
      const roll = Math.random();
      const unscathedProb = 0.1 + m.dex * 0.05;
      const injuredProb = 0.26 + m.dex * 0.02;
      if (roll < unscathedProb) {
        unscathedNames.push(m.name);
        survivingFootCrew.push(m);
      } else if (roll < unscathedProb + injuredProb) {
        injuredNames.push(m.name);
        survivingFootCrew.push(m);
        if (woundCb) {
          woundCb(m, `blast shrapnel from the exploding ${def?.name ?? 'vehicle'}`, true);
        }
      } else {
        killedNames.push(m.name);
        killCb(m, `incinerated when ${poss(m)} ${def?.name ?? 'vehicle'} exploded against ${sourceLabel}`, null);
      }
    }
    inst.crewIds = [];

    const outcomeBits: string[] = [];
    if (killedNames.length > 0) outcomeBits.push(`${killedNames.join(', ')} blown apart inside the wreckage`);
    if (injuredNames.length > 0) outcomeBits.push(`${injuredNames.join(', ')} thrown clear injured and downed`);
    if (unscathedNames.length > 0) outcomeBits.push(`${unscathedNames.join(', ')} bail out unscathed with holstered weapons`);

    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: inst.location,
      involvedIds: crew.map((c) => c.id),
      text: `VEHICLE DESTROYED! The ${def?.name ?? 'vehicle'} takes catastrophic damage (${inst.damagePoints}/3) from ${sourceLabel} and detonates in a fireball—${outcomeBits.join('; ')}!`,
    });
    return { exploded: true, ejectedToFoot: true, survivingFootCrew };
  }

  if (forceEjectOnHit) {
    disembarkVehicle(state, inst);
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: inst.location,
      involvedIds: crew.map((c) => c.id),
      text: `HULL IMPACT (${inst.damagePoints}/3 DMG): ${sourceLabel} slams into the ${def?.name ?? 'vehicle'}, forcing ${crew.map((c) => c.name).join(', ')} to bail out onto foot!`,
    });
    return { exploded: false, ejectedToFoot: true, survivingFootCrew: crew };
  }

  logs.push({
    id: makeLogId(),
    category: 'combat',
    locationId: inst.location,
    involvedIds: crew.map((c) => c.id),
    text: `The ${def?.name ?? 'vehicle'} absorbs hull damage (${inst.damagePoints}/3) during the clash with ${sourceLabel} but stays operational!`,
  });
  return { exploded: false, ejectedToFoot: false, survivingFootCrew: crew };
}

/**
 * Attempts a Halo Vehicle Hijack (requires BOTH a STR and DEX check!).
 * Boosted if the target vehicle attempted a splatter OR was EMP'd by a Plasma Pistol / Grenade Launcher!
 * Tributes will NOT attempt a hijack if using that vehicle would lower their combat score.
 */
export function attemptHaloVehicleHijack(
  hijacker: TributeState,
  targetVehicleDef: HaloVehicleDef,
  targetVehicleCrewCount: number,
  wasSplatterAttempt: boolean,
  wasEmpd: boolean
): { attempted: boolean; succeeded: boolean; forcesCrewOutToFight: boolean } {
  // Don't hijack if vehicle lowers the tribute's combat score (for solo vehicles)
  const soloPotentialScore =
    targetVehicleDef.minCrewForCombat === 1
      ? targetVehicleDef.tier + hijacker.int
      : targetVehicleDef.tier + hijacker.int; // Multi-crew hijacks are still tactically used to force enemy crews out!
  if (
    targetVehicleCrewCount === 1 &&
    targetVehicleDef.id !== 'mongoose' &&
    soloPotentialScore < getHaloFootCombatScore(hijacker)
  ) {
    return { attempted: false, succeeded: false, forcesCrewOutToFight: false };
  }

  let attemptProb = 0.14;
  if (wasSplatterAttempt) attemptProb += 0.34;
  if (wasEmpd) attemptProb += 0.42;
  if (hijacker.courage === 'brave') attemptProb += 0.12;
  else if (hijacker.courage === 'cowardly') attemptProb -= 0.08;
  if (Math.random() >= Math.max(0.05, Math.min(0.92, attemptProb))) {
    return { attempted: false, succeeded: false, forcesCrewOutToFight: false };
  }

  // BOTH STR and DEX checks!
  const empBonus = wasEmpd ? 0.24 : 0;
  const splatterBonus = wasSplatterAttempt ? 0.12 : 0;
  const strCheck = Math.random() < Math.min(0.94, 0.42 + hijacker.str * 0.11 + empBonus + splatterBonus);
  const dexCheck = Math.random() < Math.min(0.94, 0.42 + hijacker.dex * 0.11 + empBonus + splatterBonus);
  const succeeded = strCheck && dexCheck;
  return {
    attempted: true,
    succeeded,
    forcesCrewOutToFight: succeeded && targetVehicleCrewCount > 1,
  };
}

export function getHaloVehicleHuntingBonus(state: EngineState, party: TributeState[]): number {
  let best = 0;
  for (const m of party) {
    const vh = getTributeHaloVehicle(state, m);
    if (vh) best = Math.max(best, vh.def.huntingBonus);
  }
  return best;
}

export function getHaloVehicleTravelBonus(state: EngineState, party: TributeState[]): number {
  let best = 0;
  for (const m of party) {
    const vh = getTributeHaloVehicle(state, m);
    if (vh) best = Math.max(best, vh.def.travelFreqBonus);
  }
  return best;
}

export function syncHaloVehicleLocationForParty(
  state: EngineState,
  party: TributeState[],
  newLoc: LocationId
): void {
  for (const m of party) {
    const vh = getTributeHaloVehicle(state, m);
    if (vh) {
      vh.instance.location = newLoc;
    }
  }
}

// ============================================================================
// 3. HALO ENEMY SQUAD GENERATOR (SINGLE FACTION, HUNTER PAIRS, DRONE SWARMS, VEHICLES)
// ============================================================================

export interface SpawnedHaloEnemy {
  uid: string;
  def: HaloEnemyDef;
  name: string;
  combatScore: number;
  weaponIds: string[];
  alive: boolean;
  /** If this enemy is a vehicle encounter */
  vehicleDef?: HaloVehicleDef;
  vehicleDamage?: number;
  crewDefs?: HaloEnemyDef[];
  /** If spawned from a Flood-infected former tribute */
  isInfectedTribute?: boolean;
}

function instantiateHaloEnemy(def: HaloEnemyDef, rng: () => number = Math.random): SpawnedHaloEnemy {
  let weaponIds: string[] = [];
  let score = def.baseCombatScore ?? 5;

  if (def.weaponVariants && def.weaponVariants.length > 0) {
    const totalW = def.weaponVariants.reduce((s, v) => s + (v.weight ?? 10), 0);
    let r = rng() * totalW;
    let chosen = def.weaponVariants[0];
    for (const v of def.weaponVariants) {
      r -= v.weight ?? 10;
      if (r <= 0) {
        chosen = v;
        break;
      }
    }
    weaponIds = [...chosen.weaponIds];
    if (chosen.combatScore !== undefined) {
      score = chosen.combatScore;
    } else {
      // Flood combat forms derive combat score directly from weapon tier (+ optional shieldBonus!)
      const wTier =
        weaponIds.length === 2
          ? getDualWieldCombinedTier(weaponIds[0], weaponIds[1])
          : WEAPONS[weaponIds[0]]?.tier ?? 5;
      score = wTier + (def.shieldScoreBonus ?? 0);
    }
  }

  let vehicleDef: HaloVehicleDef | undefined;
  let crewDefs: HaloEnemyDef[] | undefined;
  if (def.vehicleId) {
    vehicleDef = HALO_VEHICLES[def.vehicleId];
    const crewCount = def.vehicleCrewCount ?? 1;
    const pool = (def.vehicleCrewPool ?? [])
      .map((id) => HALO_ENEMIES[id])
      .filter((e): e is HaloEnemyDef => Boolean(e));

    if (pool.length > 0) {
      crewDefs = [];
      let speciesFilter: 'elite' | 'brute' | null = null;
      if (def.sameSpeciesCrew) {
        speciesFilter = rng() < 0.5 ? 'elite' : 'brute';
      }
      const filtered = speciesFilter
        ? pool.filter((e) => e.id.includes(`_${speciesFilter}_`))
        : pool;
      const finalPool = filtered.length > 0 ? filtered : pool;
      for (let i = 0; i < crewCount; i++) {
        crewDefs.push(finalPool[Math.floor(rng() * finalPool.length)]);
      }
      // Flood Mongoose: combat score = 6 + passenger combat form weapon tier!
      if (def.id === 'flood_veh_mongoose' && crewDefs.length >= 2) {
        const passSpawn = instantiateHaloEnemy(crewDefs[1], rng);
        const passTier = WEAPONS[passSpawn.weaponIds[0]]?.tier ?? 6;
        score = 6 + passTier;
        weaponIds = [...passSpawn.weaponIds];
      }
    }
  }

  const wepNote =
    weaponIds.length === 2
      ? ` (Dual ${WEAPONS[weaponIds[0]]?.name ?? weaponIds[0]}s)`
      : weaponIds.length === 1 && !def.name.includes('(')
      ? ` (${WEAPONS[weaponIds[0]]?.name ?? weaponIds[0]})`
      : '';

  return {
    uid: nextHaloUid('hen'),
    def,
    name: `${def.name}${wepNote}`,
    combatScore: score,
    weaponIds,
    alive: true,
    vehicleDef,
    vehicleDamage: 0,
    crewDefs,
  };
}

const ENEMIES_BY_FACTION: Record<HaloFaction, HaloEnemyDef[]> = {
  covenant: Object.values(HALO_ENEMIES).filter((e) => e.faction === 'covenant'),
  flood: Object.values(HALO_ENEMIES).filter((e) => e.faction === 'flood'),
  sentinel: Object.values(HALO_ENEMIES).filter((e) => e.faction === 'sentinel'),
};

const DRONE_ENEMIES = ENEMIES_BY_FACTION.covenant.filter((e) => e.isDrone);

/**
 * Generates a single-faction enemy wave for a tribute or team/hunting group!
 * - Each party member rolls for encounters (scaling up with dayNumber!).
 * - All enemies in the encounter belong to ONE faction (Covenant, Flood, or Sentinel).
 * - Enforces Hunter Pair Rule & Drone Swarm Rule!
 */
export function generateHaloFactionEncounterWave(
  state: EngineState,
  party: TributeState[],
  location: LocationId,
  rng: () => number = Math.random
): { faction: HaloFaction; enemies: SpawnedHaloEnemy[] } {
  const sys = ensureHaloSystemState(state);
  const floodLevel = sys.haloFloodInfestation?.[location] ?? 0;

  // Choose single faction (swamp & infested sectors favor Flood, Control Spire favors Sentinels/Covenant)
  let covWeight = 52;
  let floodWeight = 32 + floodLevel * 12 + (location === 'forest' ? 22 : 0);
  let sentWeight = 16 + (location === 'cornucopia' ? 14 : 0);
  const fRoll = rng() * (covWeight + floodWeight + sentWeight);
  const faction: HaloFaction =
    fRoll < covWeight ? 'covenant' : fRoll < covWeight + floodWeight ? 'flood' : 'sentinel';

  // Each member of the team/hunting group rolls for enemies; count escalates as the game goes on!
  const day = state.dayNumber;
  let totalSlots = 0;
  for (let i = 0; i < party.length; i++) {
    // Base 1 enemy per member; escalates with dayNumber
    const rollProb = Math.min(0.95, 0.62 + day * 0.06);
    if (i === 0 || rng() < rollProb) {
      totalSlots += 1;
      if (day >= 3 && rng() < Math.min(0.55, 0.14 + (day - 2) * 0.09)) {
        totalSlots += 1;
      }
      if (day >= 6 && rng() < 0.22) {
        totalSlots += 1;
      }
    }
  }
  totalSlots = Math.max(1, Math.min(8, totalSlots));

  const pool = ENEMIES_BY_FACTION[faction];
  const enemies: SpawnedHaloEnemy[] = [];

  // If Flood faction and there is an infected former tribute roaming this sector, pull them in first!
  if (faction === 'flood' && sys.haloInfectedTributeForms && sys.haloInfectedTributeForms.length > 0) {
    const localIdx = sys.haloInfectedTributeForms.findIndex((f) => f.location === location);
    if (localIdx >= 0 && rng() < 0.65) {
      const form = sys.haloInfectedTributeForms.splice(localIdx, 1)[0];
      const baseDef = HALO_ENEMIES.flood_human_combat;
      enemies.push({
        uid: nextHaloUid('hinf'),
        def: baseDef,
        name: `Flood-Infected ${form.tributeName} (${WEAPONS[form.weaponId]?.name ?? form.vehicleId ?? 'Combat Form'})`,
        combatScore: form.combatScore,
        weaponIds: form.weaponId && form.weaponId !== 'fists' ? [form.weaponId] : [],
        alive: true,
        vehicleDef: form.vehicleId ? HALO_VEHICLES[form.vehicleId as HaloVehicleId] : undefined,
        vehicleDamage: 0,
        isInfectedTribute: true,
      });
    }
  }

  let droneSwarmTriggered = false;

  while (enemies.length < totalSlots) {
    let pickedDef: HaloEnemyDef;
    if (droneSwarmTriggered && faction === 'covenant' && rng() < 0.68) {
      pickedDef = pickWeightedHaloItem(DRONE_ENEMIES, rng);
    } else {
      pickedDef = pickWeightedHaloItem(pool, rng);
    }

    // Don't let solo Engineer be the ONLY enemy with 0 combat score
    if (pickedDef.isEngineer && totalSlots === 1) {
      pickedDef = HALO_ENEMIES.cov_grunt_minor;
    }

    enemies.push(instantiateHaloEnemy(pickedDef, rng));

    // DRONE SWARM RULE: if a Drone spawns, boost Drone odds for remaining slots!
    if (pickedDef.isDrone) {
      droneSwarmTriggered = true;
    }

    // HUNTER PAIR RULE: when facing >= 2 enemies and one is a Hunter, pair a 2nd Hunter taking another slot!
    if (pickedDef.isHunter && totalSlots >= 2 && enemies.length < totalSlots) {
      enemies.push(instantiateHaloEnemy(pickedDef, rng));
    }
  }

  return { faction, enemies };
}

// ============================================================================
// 4. HALO ENEMY SQUAD ENCOUNTER RESOLUTION (VEHICLES, GRENADES, SPLASH, STEALTH, FLOOD, LOOT)
// ============================================================================

export function runHaloEnemyEncounterForParty(
  state: EngineState,
  party: TributeState[],
  logs: LogEntry[],
  makeLogId: () => string,
  killCb: HaloKillCallback,
  woundCb?: HaloWoundCallback
): void {
  const livingParty = party.filter((m) => m.alive);
  if (livingParty.length === 0) return;
  const location = livingParty[0].location;

  const { faction, enemies } = generateHaloFactionEncounterWave(state, livingParty, location);
  const factionLabel =
    faction === 'covenant'
      ? 'Covenant'
      : faction === 'flood'
      ? 'Flood'
      : 'Forerunner Sentinel';

  const enemySummary = enemies.map((e) => e.name).join(', ');
  const partyLabel =
    livingParty.length === 1 ? livingParty[0].name : livingParty.map((m) => m.name).join(', ');

  // 1. Stealth Elite & Brute Stalker Ambush Perception Check!
  for (const en of enemies) {
    if (!en.alive || !en.def.isStealth) continue;
    const target = livingParty.find((m) => m.alive);
    if (!target) break;
    // Active Camo or high INT spots the cloaked assassin!
    const spotProb =
      (target.biomeState?.haloActiveCamoTurns ?? 0) > 0
        ? 0.95
        : Math.min(0.88, 0.34 + target.int * 0.13);
    if (Math.random() >= spotProb) {
      // Failed perception check -> lethal stealth sneak attack!
      if (target.biomeState?.haloOvershield) {
        target.biomeState.haloOvershield = false;
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: location,
          involvedIds: [target.id],
          text: `STEALTH AMBUSH! A cloaked ${en.name} uncloaks behind ${target.name}—shattering ${target.name}'s Overshield instead of scoring an instant kill!`,
        });
      } else {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: location,
          involvedIds: [target.id],
          text: `STEALTH AMBUSH! ${target.name} fails to spot the shimmer of a cloaked ${en.name}, which uncloaks right behind ${target.name} and executes ${target.pronouns === 'he/him' ? 'him' : target.pronouns === 'she/her' ? 'her' : 'them'} on the spot!`,
        });
        killCb(target, `assassinated from cloak by a ${en.name}`, null);
      }
    } else {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: location,
        involvedIds: [target.id],
        text: `${target.name} spots the faint optical shimmer of a cloaked ${en.name} just in time and whips around to engage!`,
      });
    }
  }

  let activeParty = livingParty.filter((m) => m.alive);
  if (activeParty.length === 0) return;

  // Check if party has a vehicle & decide whether to fight mounted
  const primaryVehWrap = getTributeHaloVehicle(state, activeParty[0]);
  let activeVeh = primaryVehWrap?.instance ?? null;
  let vehEval = activeVeh
    ? computeHaloVehicleCombatScore(state, activeVeh, activeVeh.vehicleId === 'mongoose' && Math.random() < 0.25)
    : null;
  let fightingInVehicle = Boolean(activeVeh && vehEval?.canFightInVehicle);

  // 2. Check EMP & Hijack against enemy vehicle encounters!
  for (let ei = 0; ei < enemies.length; ei++) {
    const en = enemies[ei];
    if (!en.alive || !en.vehicleDef) continue;
    const footFighters = activeParty.filter((m) => m.alive && (!fightingInVehicle || m.biomeState?.haloVehicleUid !== activeVeh?.uid));
    const empUser = footFighters.find((m) => getHaloLoadoutFlags(m).canEmp);
    let wasEmpd = false;
    if (empUser && Math.random() < 0.58) {
      wasEmpd = true;
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: location,
        involvedIds: [empUser.id],
        text: `EMP STALL! ${empUser.name} hits the ${en.name} with an overcharged ${getHaloLoadoutFlags(empUser).label}, stalling its engines!`,
      });
    }
    const hijacker = footFighters[0];
    if (hijacker) {
      const hijackRes = attemptHaloVehicleHijack(
        hijacker,
        en.vehicleDef,
        en.def.vehicleCrewCount ?? 1,
        Boolean(en.vehicleDef.canSplatter && Math.random() < 0.35),
        wasEmpd
      );
      if (hijackRes.attempted && hijackRes.succeeded) {
        ensureHaloTributeState(hijacker).haloVehiclesHijacked =
          (hijacker.biomeState?.haloVehiclesHijacked ?? 0) + 1;
        en.alive = false;
        if (hijackRes.forcesCrewOutToFight && en.crewDefs && en.crewDefs.length > 0) {
          // Multi-crew vehicle hijack forces the enemy crew out onto foot to fight!
          const ejectedCrew = en.crewDefs.map((cd) => instantiateHaloEnemy(cd));
          enemies.push(...ejectedCrew);
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: location,
            involvedIds: [hijacker.id],
            text: `VEHICLE HIJACK! ${hijacker.name} vaults onto the ${en.name} and rips the hatch open—forcing its ${ejectedCrew.length}-unit crew (${ejectedCrew.map((c) => c.name).join(', ')}) out onto foot to fight!`,
          });
        } else {
          // Single-seat hijack: pilot thrown out, hijacker takes the vehicle!
          const spawned = spawnAndBoardHaloVehicle(state, [hijacker], en.vehicleDef.id, en.vehicleDamage ?? 0);
          if (spawned) {
            activeVeh = spawned;
            vehEval = computeHaloVehicleCombatScore(state, activeVeh, false);
            fightingInVehicle = Boolean(vehEval.canFightInVehicle);
          }
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: location,
            involvedIds: [hijacker.id],
            text: `VEHICLE HIJACK! ${hijacker.name} leaps onto the ${en.name}, rips the pilot out of the cockpit, and commandeers the ${en.vehicleDef.name}!`,
          });
        }
      }
    }
  }

  // 3. Opening Splash Grenade Throw (for foot tributes NOT dual-wielding!)
  const droppedWeaponIds: string[] = [];
  const droppedGrenades: HaloGrenadeId[] = [];
  const claimableVehicles: { vehicleId: HaloVehicleId; damage: number }[] = [];

  for (const m of activeParty) {
    if (!m.alive) continue;
    if (fightingInVehicle && m.biomeState?.haloVehicleUid === activeVeh?.uid) continue;
    const aliveEnemies = enemies.filter((e) => e.alive);
    if (aliveEnemies.length === 0) break;
    // Throw grenade if facing multiple enemies OR tough enemy (score >= 10)
    const toughOrGroup = aliveEnemies.length >= 2 || aliveEnemies.some((e) => e.combatScore >= 10);
    if (toughOrGroup && Math.random() < 0.65) {
      const gren = popBestUsableGrenade(m);
      if (gren) {
        const gPower =
          Math.max(m.str, m.dex) +
          gren.def.tier +
          (gren.def.factionBonus?.[faction] ?? 0);
        const splashTargets = aliveEnemies.slice(0, Math.min(3, aliveEnemies.length));
        const killedNames: string[] = [];
        const weakenedNames: string[] = [];
        for (const en of splashTargets) {
          const vsVehBonus = en.vehicleDef && gren.def.goodAgainstVehicles ? 3 : 0;
          const roll = gPower + vsVehBonus + (Math.random() * 6 - 3);
          if (roll >= en.combatScore + 1) {
            en.alive = false;
            killedNames.push(en.name);
            collectHaloEnemyDrops(en, droppedWeaponIds, droppedGrenades, claimableVehicles);
            if (en.def.isCarrierForm) {
              enemies.push(instantiateHaloEnemy(HALO_ENEMIES.flood_infection_swarm));
            }
          } else if (roll >= en.combatScore - 4) {
            en.combatScore = Math.max(2, en.combatScore - 4);
            weakenedNames.push(en.name);
          }
        }
        const resBits: string[] = [];
        if (killedNames.length > 0) resBits.push(`obliterating ${killedNames.join(', ')}`);
        if (weakenedNames.length > 0) resBits.push(`wounding ${weakenedNames.join(', ')}`);
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: location,
          involvedIds: [m.id],
          text: `${m.name} hurls a ${gren.def.name} into the ${factionLabel} squad${resBits.length ? `, ${resBits.join(' and ')}` : ', scattering the enemies'}!`,
        });
      }
    }
  }

  // 4. Main Combat Rounds (supports Engineer +3 aura, Pure Form morphing, Carrier Form self-detonation, Flying immunity, Splatter, Supercombine!)
  let round = 0;
  let totalTributeKills = 0;

  while (
    activeParty.some((m) => m.alive) &&
    enemies.some((e) => e.alive) &&
    round < 10
  ) {
    round += 1;
    const aliveEnemies = enemies.filter((e) => e.alive);
    const engineerAlive =
      faction === 'covenant' && aliveEnemies.some((e) => e.def.isEngineer);
    const engineerAura = engineerAlive ? 3 : 0;

    // Pick primary enemy target (prefer killing non-Engineer threats, or Engineer if only target / sniped)
    const targetEnemy =
      aliveEnemies.find((e) => !e.def.isEngineer) ?? aliveEnemies[0];

    // Check if crew fights as ONE unified vehicle turn!
    let partyTurnScore = 0;
    let usedSplatter = false;
    let usingVehTurn = false;
    let activeFighters: TributeState[] = activeParty.filter((m) => m.alive);

    if (fightingInVehicle && activeVeh && !activeVeh.destroyed) {
      vehEval = computeHaloVehicleCombatScore(state, activeVeh, activeVeh.vehicleId === 'mongoose');
      if (vehEval.canFightInVehicle && vehEval.def) {
        usingVehTurn = true;
        activeFighters = vehEval.crew;
        partyTurnScore = vehEval.vehicleScore;

        // Splatter attempt check (only vs foot enemies unless Chopper vs eligible vehicle!)
        const canSplatterThisTarget =
          vehEval.def.canSplatter &&
          (!vehEval.def.canSplatterOnlyWhenSolo || vehEval.crew.length === 1) &&
          (!targetEnemy.vehicleDef ||
            Boolean(vehEval.def.canSplatterVehicles?.includes(targetEnemy.vehicleDef.id)));

        if (canSplatterThisTarget && (vehEval.def.id === 'mongoose' || Math.random() < 0.3)) {
          usedSplatter = true;
          if (targetEnemy.vehicleDef && vehEval.def.canSplatterVehicles?.includes(targetEnemy.vehicleDef.id)) {
            partyTurnScore += 4; // Chopper excels at splattering eligible vehicles!
          } else {
            partyTurnScore += 1.5;
          }
        }

        // Vehicle vs Vehicle & Flying modifiers
        if (targetEnemy.vehicleDef || targetEnemy.def.flying) {
          if (targetEnemy.def.flying || targetEnemy.vehicleDef?.flying) {
            if (vehEval.def.goodAgainstFlyingVehicles) partyTurnScore += 3;
            else if (vehEval.def.badAgainstFlyingVehicles) partyTurnScore -= 3.5;
          } else if (vehEval.def.goodAgainstVehicles) {
            partyTurnScore += 3;
          }
        }

        // Enforcer Sentinel is strong against ground vehicles!
        if (targetEnemy.def.strongAgainstGroundVehicles && !vehEval.def.flying) {
          partyTurnScore -= 4;
        }
      } else {
        fightingInVehicle = false;
      }
    }

    if (!usingVehTurn) {
      // Foot combat: sum effective scores across active party (capped team synergy)
      let footTotal = 0;
      for (let i = 0; i < activeFighters.length; i++) {
        const m = activeFighters[i];
        const loadout = getHaloLoadoutFlags(m);
        let mScore = getHaloFootCombatScore(m) + loadout.factionBonus(faction);

        // Flying vehicle/enemy vs close-range immunity!
        if (targetEnemy.vehicleDef?.flying && loadout.allCloseRange) {
          mScore = 0; // Close-range weapons do NOTHING to flying vehicles!
        } else if (targetEnemy.vehicleDef) {
          if (targetEnemy.vehicleDef.flying && loadout.goodAgainstFlyingVehicles) mScore += 3.5;
          else if (!targetEnemy.vehicleDef.flying && loadout.goodAgainstVehicles) mScore += 3;
          else if (loadout.badAgainstVehicles) mScore -= 3;
        }

        // Needler / Needle Rifle supercombine burst!
        if (loadout.canSupercombine && !targetEnemy.vehicleDef && Math.random() < 0.28) {
          mScore += 3.5;
        }

        // Active Camo first-strike bonus
        if ((m.biomeState?.haloActiveCamoTurns ?? 0) > 0) {
          mScore += 2.5;
        }

        // Diminishing add-on for teammates fighting together
        footTotal += i === 0 ? mScore : mScore * 0.55;
      }
      partyTurnScore = footTotal;
    }

    // Enemy side effective score (including Engineer +3 aura to Covenant!)
    const enemyBaseScore =
      targetEnemy.combatScore +
      (targetEnemy.def.isEngineer ? 0 : engineerAura) +
      Math.min(5, (aliveEnemies.length - 1) * 1.25);

    const pRoll = partyTurnScore + (Math.random() * 8 - 4);
    const eRoll = enemyBaseScore + (Math.random() * 8 - 4);

    if (pRoll >= eRoll) {
      // Tributes eliminate targetEnemy!
      targetEnemy.alive = false;
      totalTributeKills += 1;
      collectHaloEnemyDrops(targetEnemy, droppedWeaponIds, droppedGrenades, claimableVehicles);

      if (usedSplatter && vehEval?.def && activeFighters.length > 0) {
        const driver = vehEval.crew[0] ?? activeFighters[0];
        const vehSplatter = Boolean(targetEnemy.vehicleDef);
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: location,
          involvedIds: vehEval.crew.map((c) => c.id),
          text: vehSplatter
            ? `VEHICLE SPLATTER! ${driver.name} boosts the ${vehEval.def.name} straight through the enemy ${targetEnemy.name}, shredding it on impact!`
            : `VEHICLE SPLATTER! ${driver.name} slams the ${vehEval.def.name} at full boost right over ${targetEnemy.name}!`,
        });
      }

      // Carrier Form spawns an Infection Form Swarm on death!
      if (targetEnemy.def.isCarrierForm) {
        enemies.push(instantiateHaloEnemy(HALO_ENEMIES.flood_infection_swarm));
      }

      // Splash damage (from weapon OR vehicle if NOT splattering!) can kill/weaken another enemy!
      const hasSplashNow = usingVehTurn
        ? Boolean(vehEval?.def?.splashDamage && !usedSplatter)
        : activeFighters.some((m) => getHaloLoadoutFlags(m).hasSplash || getHaloLoadoutFlags(m).canSupercombine);
      if (hasSplashNow) {
        const extraTarget = enemies.find((e) => e.alive && e.uid !== targetEnemy.uid);
        if (extraTarget && Math.random() < 0.55) {
          if (partyTurnScore >= extraTarget.combatScore - 1) {
            extraTarget.alive = false;
            totalTributeKills += 1;
            collectHaloEnemyDrops(extraTarget, droppedWeaponIds, droppedGrenades, claimableVehicles);
            if (extraTarget.def.isCarrierForm) {
              enemies.push(instantiateHaloEnemy(HALO_ENEMIES.flood_infection_swarm));
            }
          } else {
            extraTarget.combatScore = Math.max(2, extraTarget.combatScore - 3);
          }
        }
      }

      // Close victory in a vehicle can still deal 1 hull damage point to the vehicle!
      if (usingVehTurn && activeVeh && pRoll - eRoll < 2.5 && Math.random() < 0.35) {
        const dmgRes = applyHaloVehicleDamage(
          state,
          activeVeh,
          1,
          false,
          targetEnemy.name,
          logs,
          makeLogId,
          killCb,
          woundCb
        );
        if (dmgRes.exploded) {
          fightingInVehicle = false;
          activeVeh = null;
        }
      }
    } else {
      // Enemy wins this round!
      if (usingVehTurn && activeVeh && !activeVeh.destroyed) {
        // Downing hit deals 1 damage point & forces crew out (or blows up at 3 damage!)
        const severeHit = eRoll - pRoll >= 6 ? 2 : 1;
        const dmgRes = applyHaloVehicleDamage(
          state,
          activeVeh,
          severeHit,
          true,
          targetEnemy.name,
          logs,
          makeLogId,
          killCb,
          woundCb
        );
        fightingInVehicle = false;
        if (dmgRes.exploded) {
          activeVeh = null;
        } else {
          claimableVehicles.push({
            vehicleId: activeVeh.vehicleId as HaloVehicleId,
            damage: activeVeh.damagePoints,
          });
          activeVeh = null;
        }
      } else {
        // Foot casualty!
        const victim = activeFighters[Math.floor(Math.random() * activeFighters.length)];
        if (victim.biomeState?.haloOvershield) {
          victim.biomeState.haloOvershield = false;
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: location,
            involvedIds: [victim.id],
            text: `${victim.name}'s Forerunner Overshield absorbs a lethal blast from ${targetEnemy.name} and collapses!`,
          });
        } else {
          // Carrier Form self-detonates even when winning (and spawns an Infection Form Swarm!)
          if (targetEnemy.def.isCarrierForm) {
            targetEnemy.alive = false;
            enemies.push(instantiateHaloEnemy(HALO_ENEMIES.flood_infection_swarm));
            logs.push({
              id: makeLogId(),
              category: 'combat',
              locationId: location,
              involvedIds: [victim.id],
              text: `CARRIER DETONATION! The ${targetEnemy.name} self-detonates in a splash blast, killing ${victim.name} and bursting open into a Flood Infection Form Swarm!`,
            });
            killCb(victim, `blown apart by a self-detonating ${targetEnemy.name}`, null);
          } else if (targetEnemy.def.isInfectionSwarm) {
            // Flood Infection Form Swarm converts slain tribute into a Human Combat Form keeping their weapon/vehicle!
            const sys = ensureHaloSystemState(state);
            const formScore = Math.max(4, WEAPONS[victim.weaponId]?.tier ?? 4);
            sys.haloInfectedTributeForms!.push({
              id: nextHaloUid('inf_trib'),
              tributeName: victim.name,
              location,
              weaponId: victim.weaponId,
              combatScore: formScore,
            });
            sys.haloFloodInfestation![location] = Math.min(
              5,
              (sys.haloFloodInfestation![location] ?? 0) + 1
            );
            logs.push({
              id: makeLogId(),
              category: 'combat',
              locationId: location,
              involvedIds: [victim.id],
              text: `FLOOD INFECTION! A ${targetEnemy.name} overwhelms ${victim.name}, mutating ${victim.name} into a shambling Human Combat Form still clutching ${poss(victim)} ${WEAPONS[victim.weaponId]?.name ?? 'fists'}!`,
            });
            killCb(victim, `consumed and mutated by a Flood Infection Form Swarm`, null);
          } else {
            const deathCause = `gunned down by ${targetEnemy.name}`;
            killCb(victim, deathCause, null);
            logs.push({
              id: makeLogId(),
              category: 'combat',
              locationId: location,
              involvedIds: [victim.id],
              text: `${targetEnemy.name} overwhelms ${victim.name} during the ${factionLabel} firefight, cutting ${victim.pronouns === 'he/him' ? 'him' : victim.pronouns === 'she/her' ? 'her' : 'them'} down!`,
            });
          }

          // Enemy splash damage can also wound a second teammate!
          if (targetEnemy.def.splashDamage && activeFighters.length > 1 && woundCb) {
            const ally = activeFighters.find((m) => m.alive && m.id !== victim.id);
            if (ally && Math.random() < 0.45) {
              woundCb(ally, `splash blasts from ${targetEnemy.name}`, false);
            }
          }
        }
      }
    }

    // Flood Pure Form Mid-Combat Morphing!
    for (const en of enemies) {
      if (!en.alive || !en.def.isPureForm) continue;
      if (Math.random() < 0.35) {
        const nextKind =
          en.def.isPureForm === 'stalker'
            ? Math.random() < 0.5
              ? HALO_ENEMIES.flood_pure_tank
              : HALO_ENEMIES.flood_pure_ranged
            : en.def.isPureForm === 'ranged'
            ? Math.random() < 0.5
              ? HALO_ENEMIES.flood_pure_stalker
              : HALO_ENEMIES.flood_pure_tank
            : Math.random() < 0.5
            ? HALO_ENEMIES.flood_pure_stalker
            : HALO_ENEMIES.flood_pure_ranged;
        en.def = nextKind;
        en.name = nextKind.name;
        en.combatScore = nextKind.baseCombatScore ?? 16;
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: location,
          involvedIds: activeParty.filter((m) => m.alive).map((m) => m.id),
          text: `FLOOD MUTATION! A surviving Flood Pure Form twists its biomass mid-battle and transforms into a ${nextKind.name} (Score ${en.combatScore})!`,
        });
      }
    }

    activeParty = activeParty.filter((m) => m.alive);
    // If remaining Covenant are ONLY an Engineer (0 combat score), it flees or gets cleared cleanly
    if (enemies.every((e) => !e.alive || e.def.isEngineer)) {
      for (const eng of enemies) {
        if (eng.alive && eng.def.isEngineer) eng.alive = false;
      }
    }
  }

  // 5. Victory Summary & Loot Distribution (dropped weapons, grenades, surviving damaged vehicles!)
  const survivors = livingParty.filter((m) => m.alive);
  if (survivors.length > 0 && enemies.every((e) => !e.alive)) {
    for (const s of survivors) {
      ensureHaloTributeState(s).haloEnemiesKilled =
        (s.biomeState?.haloEnemiesKilled ?? 0) + Math.max(1, Math.round(totalTributeKills / survivors.length));
    }

    const lootNotes: string[] = [];
    // Distribute dropped weapons optimally (supports dual-wield & lower-stat higher-tier upgrades!)
    let remWeapons = [...droppedWeaponIds];
    for (const s of survivors) {
      if (remWeapons.length === 0) break;
      const eq = equipOptimalHaloWeapons(s, remWeapons);
      if (eq.changed) {
        lootNotes.push(`${s.name} equips ${eq.equippedLabel}`);
      }
      remWeapons = eq.droppedIds;
    }

    // Distribute dropped grenades
    for (const gId of droppedGrenades) {
      const recipient = survivors.find((s) => (s.biomeState?.haloGrenades?.length ?? 0) < 2) ?? survivors[0];
      if (addHaloGrenade(recipient, gId)) {
        lootNotes.push(`${recipient.name} grabs a ${HALO_GRENADES[gId].name}`);
      }
    }

    // Claim surviving damaged vehicles after combat!
    if (claimableVehicles.length > 0) {
      const bestVeh = claimableVehicles.sort(
        (a, b) => (HALO_VEHICLES[b.vehicleId]?.tier ?? 0) - (HALO_VEHICLES[a.vehicleId]?.tier ?? 0)
      )[0];
      const claimed = spawnAndBoardHaloVehicle(state, survivors, bestVeh.vehicleId, bestVeh.damage);
      if (claimed) {
        const crewSlice = survivors.slice(0, HALO_VEHICLES[bestVeh.vehicleId].maxCrew);
        lootNotes.push(
          `${crewSlice.map((s) => s.name).join(' & ')} ${grpVerb(crewSlice, 'claims', 'claim')} the ${HALO_VEHICLES[bestVeh.vehicleId].name} (${bestVeh.damage}/3 hull dmg)`
        );
      }
    }

    const lootStr = lootNotes.length > 0 ? ` Loot: ${lootNotes.join('; ')}.` : '';
    const survLabel = survivors.map((s) => s.name).join(', ');
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: location,
      involvedIds: survivors.map((s) => s.id),
      text: `${factionLabel.toUpperCase()} CONTACT! ${survLabel} ${grpVerb(survivors, 'clashes', 'clash')} with ${enemySummary} and ${grpVerb(survivors, 'wipes', 'wipe')} out the entire ${factionLabel} force!${lootStr}`,
    });
  }
}

function collectHaloEnemyDrops(
  en: SpawnedHaloEnemy,
  droppedWeaponIds: string[],
  droppedGrenades: HaloGrenadeId[],
  claimableVehicles: { vehicleId: HaloVehicleId; damage: number }[]
): void {
  if (en.def.dropsWeapon && en.weaponIds.length > 0) {
    for (const wId of en.weaponIds) {
      if (WEAPONS[wId]) droppedWeaponIds.push(wId);
    }
  }
  // Elites can drop Plasma Grenades
  if (en.def.canDropPlasmaGrenade && Math.random() < 0.34) {
    droppedGrenades.push('halo_plasma_grenade');
  }
  // Brutes can drop Spike (most common), Plasma, or Incendiary (very rare, never from Minor/Major/Captain!)
  if (en.def.bruteGrenadeTier && Math.random() < 0.36) {
    const r = Math.random();
    if (en.def.bruteGrenadeTier === 'high' && r < 0.14) {
      droppedGrenades.push('halo_incendiary_grenade');
    } else if (r < 0.42) {
      droppedGrenades.push('halo_plasma_grenade');
    } else {
      droppedGrenades.push('halo_spike_grenade');
    }
  }
  // Intact vehicle left behind after enemy pilot dies!
  if (en.vehicleDef && (en.vehicleDamage ?? 0) < 3 && Math.random() < 0.55) {
    claimableVehicles.push({
      vehicleId: en.vehicleDef.id,
      damage: Math.min(2, (en.vehicleDamage ?? 0) + 1),
    });
  }
}

// ============================================================================
// 5. MAP-TRACKED HALO BOSSES (PROPHET, GUILTY SPARK, TARTARUS, SPARTAN KILLER, PHANTOM, SCARAB)
// ============================================================================

export function processHaloPhaseMechanics(
  state: EngineState,
  isNight: boolean,
  logs: LogEntry[],
  makeLogId: () => string,
  killCb: HaloKillCallback
): void {
  const sys = ensureHaloSystemState(state);
  const living = Object.values(state.tributes).filter((t) => t.alive);
  if (living.length <= 1) return;

  // 1. Spartan MJOLNIR Energy Shield Recharge + Active Camo decay
  for (const t of living) {
    const bs = ensureHaloTributeState(t);
    if (t.armorId === 'halo_mjolnir_plate') {
      if (bs.energyShieldUp === undefined) bs.energyShieldUp = true;
      else if (!bs.energyShieldUp && Math.random() < 0.72) {
        bs.energyShieldUp = true;
        logs.push({
          id: makeLogId(),
          category: 'system',
          locationId: t.location,
          involvedIds: [t.id],
          text: `${t.name}'s Spartan MJOLNIR Energy Shield finishes recharging with a crisp chime.`,
        });
      }
    }
    if ((bs.haloActiveCamoTurns ?? 0) > 0) {
      bs.haloActiveCamoTurns = Math.max(0, (bs.haloActiveCamoTurns ?? 0) - 1);
    }
  }

  // 2. Rare Halo Vehicle salvage spawns (much rarer than guns!)
  if (Math.random() < 0.22) {
    const candidate = living[Math.floor(Math.random() * living.length)];
    const teamMembers = candidate.teamId
      ? living.filter((m) => m.teamId === candidate.teamId && m.location === candidate.location)
      : [candidate];
    const rolledVehId = rollHaloVehicleId();
    const vehDef = HALO_VEHICLES[rolledVehId];
    if (teamMembers.length >= vehDef.minCrewToUse) {
      const boarded = spawnAndBoardHaloVehicle(state, teamMembers, rolledVehId, 0);
      if (boarded) {
        const crewArr = getVehicleCrewTributes(state, boarded);
        const crewNames = crewArr.map((m) => m.name).join(' & ');
        logs.push({
          id: makeLogId(),
          category: 'supply',
          locationId: candidate.location,
          involvedIds: boarded.crewIds,
          text: `HALO VEHICLE SECURED! ${crewNames} ${grpVerb(crewArr, 'uncovers', 'uncover')} a working ${vehDef.name} (Tier ${vehDef.tier}) and ${grpVerb(crewArr, 'rolls', 'roll')} out across the ring!`,
        });
      }
    }
  }

  // 3. UNSC / Covenant Drop Pods & Forerunner Power-Up Pedestals (Overshield, Active Camo, Grenades, Rare Armor)
  if (Math.random() < 0.34) {
    const lucky = living[Math.floor(Math.random() * living.length)];
    const bs = ensureHaloTributeState(lucky);
    const podRoll = Math.random();
    if (podRoll < 0.26 && !bs.haloOvershield) {
      bs.haloOvershield = true;
      logs.push({
        id: makeLogId(),
        category: 'supply',
        locationId: lucky.location,
        involvedIds: [lucky.id],
        text: `FORERUNNER POWER-UP! ${lucky.name} activates a glowing teal Overshield pedestal (+4 Combat Score & lethal-blow buffer)!`,
      });
    } else if (podRoll < 0.48 && (bs.haloActiveCamoTurns ?? 0) <= 0) {
      bs.haloActiveCamoTurns = 3;
      logs.push({
        id: makeLogId(),
        category: 'supply',
        locationId: lucky.location,
        involvedIds: [lucky.id],
        text: `ACTIVE CAMO! ${lucky.name} claims a Forerunner Active Camo prism, turning translucent for 3 phases!`,
      });
    } else if (podRoll < 0.78) {
      const gId = rollHaloGrenadeId();
      if (addHaloGrenade(lucky, gId)) {
        logs.push({
          id: makeLogId(),
          category: 'supply',
          locationId: lucky.location,
          involvedIds: [lucky.id],
          text: `ODST DROP POD! ${lucky.name} pries open a smoking UNSC drop pod and pockets a ${HALO_GRENADES[gId].name}!`,
        });
      }
    } else {
      const armId = rollHaloArmorId();
      const armDef = HALO_ARMOR_META[armId];
      if (armDef && armDef.tier > (ARMORS[lucky.armorId]?.tier ?? 0)) {
        lucky.armorId = armId;
        if (armDef.grantsEnergyShield) bs.energyShieldUp = true;
        logs.push({
          id: makeLogId(),
          category: 'supply',
          locationId: lucky.location,
          involvedIds: [lucky.id],
          text: `UNSC ARMORY POD! ${lucky.name} gears up in ${armDef.name} (Tier ${armDef.tier})${armDef.grantsEnergyShield ? ' with recharging Energy Shields & Tier-2 MJOLNIR fists' : ''}!`,
        });
      }
    }
  }

  // 4. Rare Halo Boss Spawning (Day 2+, max 1 active boss at a time so map stays dramatic & readable!)
  const activeBosses = sys.haloActiveBosses!.filter((b) => b.alive);
  if (activeBosses.length === 0 && state.dayNumber >= 2 && Math.random() < (isNight ? 0.14 : 0.22)) {
    const allBossIds = Object.keys(HALO_BOSSES) as HaloBossDef['id'][];
    const unspawned = allBossIds.filter((id) => !sys.haloSpawnedBossIds!.includes(id));
    if (unspawned.length > 0) {
      const chosenId = unspawned[Math.floor(Math.random() * unspawned.length)];
      const bossDef = HALO_BOSSES[chosenId];
      const prefLocs = getHaloBossPreferredSectors(chosenId);
      const spawnLoc = prefLocs[Math.floor(Math.random() * prefLocs.length)];
      const bossInst: HaloActiveBoss = {
        uid: nextHaloUid('hboss'),
        bossId: chosenId,
        name: bossDef.name,
        location: spawnLoc,
        combatScore: bossDef.combatScore,
        alive: true,
        hp: bossDef.combatScore >= 32 ? 3 : 2,
        maxHp: bossDef.combatScore >= 32 ? 3 : 2,
      };
      sys.haloActiveBosses!.push(bossInst);
      sys.haloSpawnedBossIds!.push(chosenId);
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: spawnLoc,
        text: `HALO BOSS DEPLOYED! ${bossDef.name} (${bossDef.title} · Combat Score ${bossDef.combatScore}) descends onto the arena! ${bossDef.description}`,
      });
    }
  }

  // 5. Active Boss Roaming & Sector Clashes!
  for (const boss of sys.haloActiveBosses!) {
    if (!boss.alive) continue;
    const bossDef = HALO_BOSSES[boss.bossId];
    // Roam to another sector sometimes
    if (Math.random() < 0.45) {
      boss.location = ALL_LOCATIONS[Math.floor(Math.random() * ALL_LOCATIONS.length)];
    }

    const localTributes = living.filter((t) => t.alive && t.location === boss.location);
    if (localTributes.length === 0) continue;

    // Pick a squad/tribute in the sector to clash with the boss!
    const lead = localTributes[Math.floor(Math.random() * localTributes.length)];
    const squad = lead.teamId
      ? localTributes.filter((m) => m.teamId === lead.teamId)
      : [lead];

    // Calculate squad power vs boss
    const vehWrap = getTributeHaloVehicle(state, squad[0]);
    const vehEval = vehWrap ? computeHaloVehicleCombatScore(state, vehWrap.instance, false) : null;
    let squadScore = 0;
    if (vehEval?.canFightInVehicle && vehEval.def) {
      squadScore = vehEval.vehicleScore;
      if (bossDef.flying && vehEval.def.goodAgainstFlyingVehicles) squadScore += 4;
      else if (bossDef.isVehicleBoss && vehEval.def.goodAgainstVehicles) squadScore += 4;
    } else {
      for (let i = 0; i < squad.length; i++) {
        const m = squad[i];
        const loadout = getHaloLoadoutFlags(m);
        let sc = getHaloFootCombatScore(m);
        if (bossDef.flying && loadout.allCloseRange) sc = 0;
        else if (bossDef.flying && loadout.goodAgainstFlyingVehicles) sc += 4;
        else if (bossDef.isVehicleBoss && loadout.goodAgainstVehicles) sc += 4;
        squadScore += i === 0 ? sc : sc * 0.6;
      }
    }

    // Undergunned cowards/neutrals try to evade a Scarab/Tartarus instead of blindly dying
    if (squadScore < boss.combatScore - 8 && Math.random() < (lead.courage === 'brave' ? 0.35 : 0.72)) {
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: boss.location,
        involvedIds: squad.map((s) => s.id),
        text: `${squad.map((s) => s.name).join(', ')} ${grpVerb(squad, 'ducks', 'duck')} into Forerunner cover as ${boss.name} sweeps the sector!`,
      });
      continue;
    }

    // Boss Battle!
    const sRoll = squadScore + (Math.random() * 10 - 3);
    const bRoll = boss.combatScore + (Math.random() * 8 - 4);
    if (sRoll >= bRoll) {
      boss.hp -= 1;
      if (boss.hp <= 0) {
        boss.alive = false;
        handleHaloBossDefeated(state, boss, bossDef, squad, logs, makeLogId);
      } else {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: boss.location,
          involvedIds: squad.map((s) => s.id),
          text: `BOSS DAMAGED! ${squad.map((s) => s.name).join(', ')} ${grpVerb(squad, 'hammers', 'hammer')} ${boss.name}, dropping it to ${boss.hp}/${boss.maxHp} HP before it breaks contact!`,
        });
      }
    } else {
      // Boss scores a kill (or wrecks their vehicle!)
      if (vehWrap && vehEval?.canFightInVehicle) {
        applyHaloVehicleDamage(
          state,
          vehWrap.instance,
          2,
          true,
          boss.name,
          logs,
          makeLogId,
          killCb
        );
      } else {
        const victim = squad[Math.floor(Math.random() * squad.length)];
        if (victim.biomeState?.haloOvershield) {
          victim.biomeState.haloOvershield = false;
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: boss.location,
            involvedIds: [victim.id],
            text: `${boss.name} unleashes a devastating strike on ${victim.name}, shredding ${poss(victim)} Overshield!`,
          });
        } else {
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: boss.location,
            involvedIds: [victim.id],
            text: `HALO BOSS EXECUTION! ${boss.name} obliterates ${victim.name} in ${boss.location === 'cornucopia' ? 'the Control Spire' : 'the sector'}!`,
          });
          killCb(victim, `obliterated by Halo boss ${boss.name}`, null);
        }
      }
    }
  }
}

function handleHaloBossDefeated(
  state: EngineState,
  boss: HaloActiveBoss,
  bossDef: HaloBossDef,
  squad: TributeState[],
  logs: LogEntry[],
  makeLogId: () => string
): void {
  const lead = squad[0];
  for (const m of squad) {
    ensureHaloTributeState(m).haloBossesKilled = (m.biomeState?.haloBossesKilled ?? 0) + 1;
  }

  let dropSummary = '';
  if (boss.bossId === 'tartarus') {
    // Drops Fist of Rukt (Tier 16 Gravity Hammer)!
    const bestStr = [...squad].sort((a, b) => b.str - a.str)[0] ?? lead;
    equipOptimalHaloWeapons(bestStr, ['halo_fist_of_rukt']);
    dropSummary = `${bestStr.name} claims Tartarus's legendary Fist of Rukt (Tier 16 Gravity Hammer)!`;
  } else if (boss.bossId === 'elite_spartan_killer') {
    // Drops Dual Energy Swords!
    equipOptimalHaloWeapons(lead, ['halo_energy_sword', 'halo_energy_sword']);
    dropSummary = `${lead.name} claims the Elite Spartan Killer's Dual Energy Swords!`;
  } else if (boss.bossId === 'phantom' || boss.bossId === 'scarab') {
    // Phantom drops 12 random Covenant weapons; Scarab drops 16 random Covenant weapons!
    const count = boss.bossId === 'scarab' ? 16 : 12;
    const covDrops: string[] = [];
    for (let i = 0; i < count; i++) covDrops.push(rollCovenantWeaponId());
    let rem = [...covDrops];
    const upgrades: string[] = [];
    for (const m of squad) {
      const eq = equipOptimalHaloWeapons(m, rem);
      if (eq.changed) upgrades.push(`${m.name} -> ${eq.equippedLabel}`);
      rem = eq.droppedIds;
    }
    // Any remaining Covenant weapons fall into the arena cache
    for (const wId of rem.slice(0, 8)) {
      state.cornucopiaWeapons.push(wId);
    }
    dropSummary = `The wreckage rains ${count} Covenant weapons across the field${upgrades.length ? ` (${upgrades.join(', ')})` : ''}!`;
  } else if (boss.bossId === 'guilty_spark') {
    equipOptimalHaloWeapons(lead, ['halo_eliminator_beam']);
    ensureHaloTributeState(lead).haloOvershield = true;
    dropSummary = `${lead.name} salvages an Eliminator Beam & Forerunner Overshield Core!`;
  } else if (boss.bossId === 'prophet_of_regret') {
    equipOptimalHaloWeapons(lead, ['halo_plasma_rifle', 'halo_plasma_rifle']);
    addHaloGrenade(lead, 'halo_plasma_grenade');
    addHaloGrenade(lead, 'halo_plasma_grenade');
    dropSummary = `${lead.name} loots Regret's royal Plasma armament & 2 Plasma Grenades!`;
  }

  logs.push({
    id: makeLogId(),
    category: 'arena',
    locationId: boss.location,
    involvedIds: squad.map((s) => s.id),
    text: `HALO BOSS SLAIN! ${squad.map((s) => s.name).join(', ')} ${grpVerb(squad, 'brings', 'bring')} down ${bossDef.name} (${bossDef.title})! ${dropSummary}`,
  });
}

// ============================================================================
// 6. PVP GRENADE SPLASH / FRIENDLY FIRE & VEHICLE SPLATTER / HIJACK HOOK
// ============================================================================

/**
 * Called at the start of a Halo PvP engagement between sideA and sideB!
 * Handles:
 * - Single-use Splash Grenades (can kill/injure multiple enemies, OR friendly-fire an ally in a one-sided multi-ally fight!)
 * - Flying vehicle immunity / EMP / Hijack attempts!
 */
export function runHaloPrePvpSpecialExchange(
  state: EngineState,
  sideA: TributeState[],
  sideB: TributeState[],
  logs: LogEntry[],
  makeLogId: () => string,
  killCb: HaloKillCallback,
  woundCb?: HaloWoundCallback
): void {
  if (state.config.arenaThemeId !== 'halo_ring') return;

  const trySideGrenade = (attackers: TributeState[], defenders: TributeState[]) => {
    const aliveAtt = attackers.filter((a) => a.alive);
    const aliveDef = defenders.filter((d) => d.alive);
    if (aliveAtt.length === 0 || aliveDef.length === 0) return;

    const thrower = aliveAtt.find(
      (a) =>
        (a.biomeState?.haloGrenades?.length ?? 0) > 0 &&
        !(a.biomeState?.haloOffhandWeaponId && canDualWieldPair(a.weaponId, a.biomeState.haloOffhandWeaponId))
    );
    if (!thrower || Math.random() >= 0.55) return;

    const gren = popBestUsableGrenade(thrower);
    if (!gren) return;

    const throwPower = Math.max(thrower.str, thrower.dex) + gren.def.tier;
    const targets = aliveDef.slice(0, Math.min(3, aliveDef.length));
    const killed: string[] = [];
    const injured: string[] = [];

    for (const def of targets) {
      const defScore = getHaloFootCombatScore(def);
      const roll = throwPower + (Math.random() * 8 - 4);
      if (roll >= defScore + 3) {
        killed.push(def.name);
        killCb(def, `blown apart by ${thrower.name}'s ${gren.def.name}`, thrower.id);
      } else if (roll >= defScore - 2) {
        injured.push(def.name);
        if (woundCb) {
          woundCb(def, `shrapnel from ${thrower.name}'s ${gren.def.name}`, false);
        }
      }
    }

    // Friendly-fire splash risk if throwing a grenade in a one-sided fight with additional allies!
    let ffNote = '';
    if (aliveAtt.length > aliveDef.length && aliveAtt.length >= 2) {
      const allies = aliveAtt.filter((a) => a.id !== thrower.id);
      const unluckyAlly = allies[Math.floor(Math.random() * allies.length)];
      if (unluckyAlly && Math.random() < 0.28) {
        if (Math.random() < 0.38) {
          ffNote = ` FRIENDLY FIRE: the blast also kills ${thrower.name}'s ally ${unluckyAlly.name}!`;
          killCb(unluckyAlly, `accidentally killed by ${thrower.name}'s ${gren.def.name} splash`, thrower.id);
        } else {
          ffNote = ` FRIENDLY FIRE: the splash also injures ${thrower.name}'s ally ${unluckyAlly.name}!`;
          if (woundCb) {
            woundCb(unluckyAlly, `friendly-fire splash from ${thrower.name}'s ${gren.def.name}`, false);
          }
        }
      }
    }

    const resParts: string[] = [];
    if (killed.length > 0) resParts.push(`killing ${killed.join(', ')}`);
    if (injured.length > 0) resParts.push(`wounding ${injured.join(', ')}`);

    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: thrower.location,
      involvedIds: [thrower.id, ...targets.map((d) => d.id)],
      text: `GRENADE OUT! ${thrower.name} lobs a ${gren.def.name} into the fight${resParts.length ? `, ${resParts.join(' and ')}` : ', blasting cover apart'}!${ffNote}`,
    });
  };

  trySideGrenade(sideA, sideB);
  trySideGrenade(sideB, sideA);

  // Check PvP Vehicle Hijack / EMP / Splatter!
  const tryHijackSide = (attackers: TributeState[], defenders: TributeState[]) => {
    const aliveAtt = attackers.filter((a) => a.alive);
    const aliveDef = defenders.filter((d) => d.alive);
    if (aliveAtt.length === 0 || aliveDef.length === 0) return;

    const defVehWrap = getTributeHaloVehicle(state, aliveDef[0]);
    if (!defVehWrap) return;
    const defVehEval = computeHaloVehicleCombatScore(state, defVehWrap.instance, false);
    if (!defVehEval.canFightInVehicle) return;

    const footAtt = aliveAtt.find((a) => !getTributeHaloVehicle(state, a));
    if (!footAtt) return;

    const empUser = aliveAtt.find((a) => getHaloLoadoutFlags(a).canEmp);
    const wasEmpd = Boolean(empUser && Math.random() < 0.55);
    const wasSplatter = Boolean(defVehWrap.def.canSplatter && Math.random() < 0.32);

    const hRes = attemptHaloVehicleHijack(
      footAtt,
      defVehWrap.def,
      defVehEval.crew.length,
      wasSplatter,
      wasEmpd
    );
    if (hRes.attempted && hRes.succeeded) {
      ensureHaloTributeState(footAtt).haloVehiclesHijacked =
        (footAtt.biomeState?.haloVehiclesHijacked ?? 0) + 1;
      if (hRes.forcesCrewOutToFight) {
        disembarkVehicle(state, defVehWrap.instance);
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: footAtt.location,
          involvedIds: [footAtt.id, ...defVehEval.crew.map((c) => c.id)],
          text: `PVP VEHICLE HIJACK! ${wasEmpd ? `${empUser!.name} EMP-stalls the ${defVehWrap.def.name} and ` : ''}${footAtt.name} boards it mid-clash, forcing ${defVehEval.crew.map((c) => c.name).join(', ')} out to fight on foot!`,
        });
      } else {
        const oldDriver = defVehEval.crew[0];
        disembarkVehicle(state, defVehWrap.instance);
        defVehWrap.instance.crewIds = [footAtt.id];
        ensureHaloTributeState(footAtt).haloVehicleUid = defVehWrap.instance.uid;
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: footAtt.location,
          involvedIds: [footAtt.id, oldDriver.id],
          text: `PVP VEHICLE HIJACK! ${wasEmpd ? `${empUser!.name} EMP-stalls ${oldDriver.name}'s ${defVehWrap.def.name} and ` : ''}${footAtt.name} rips ${oldDriver.name} out of the ${defVehWrap.def.name} and steals the controls!`,
        });
      }
    }
  };

  tryHijackSide(sideA, sideB);
  tryHijackSide(sideB, sideA);
}

/**
 * Called after a Halo PvP tribute kills another tribute: loots dual-wield / superior weapons, grenades, and damaged/intact vehicles!
 */
export function handleHaloPvpPostKillLoot(
  state: EngineState,
  killer: TributeState,
  victim: TributeState,
  logs: LogEntry[],
  makeLogId: () => string
): void {
  if (state.config.arenaThemeId !== 'halo_ring') return;
  const vbs = victim.biomeState;
  if (!vbs) return;

  // Loot victim's primary & offhand weapons (optimizes single OR dual-wield!)
  const lootWeapons: string[] = [];
  if (victim.weaponId && victim.weaponId !== 'fists') lootWeapons.push(victim.weaponId);
  if (vbs.haloOffhandWeaponId) lootWeapons.push(vbs.haloOffhandWeaponId);
  if (lootWeapons.length > 0) {
    const eq = equipOptimalHaloWeapons(killer, lootWeapons);
    if (eq.changed) {
      logs.push({
        id: makeLogId(),
        category: 'supply',
        locationId: killer.location,
        involvedIds: [killer.id, victim.id],
        text: `${killer.name} loots ${victim.name}'s Halo arsenal and switches to ${eq.equippedLabel}!`,
      });
    }
  }

  // Loot victim's grenades
  if (vbs.haloGrenades && vbs.haloGrenades.length > 0) {
    for (const g of vbs.haloGrenades) {
      addHaloGrenade(killer, g as HaloGrenadeId);
    }
    vbs.haloGrenades = [];
  }

  // Claim victim's vehicle if intact and empty
  if (vbs.haloVehicleUid) {
    const vInst = state.biomeSystemState?.haloVehicles?.[vbs.haloVehicleUid];
    vbs.haloVehicleUid = null;
    if (vInst && !vInst.destroyed) {
      vInst.crewIds = vInst.crewIds.filter((id) => id !== victim.id);
      if (vInst.crewIds.length === 0 && vInst.damagePoints < 3) {
        const killerParty = killer.teamId
          ? Object.values(state.tributes).filter(
              (m) => m.alive && m.teamId === killer.teamId && m.location === killer.location
            )
          : [killer];
        const claimed = spawnAndBoardHaloVehicle(
          state,
          killerParty,
          vInst.vehicleId as HaloVehicleId,
          vInst.damagePoints
        );
        if (claimed) {
          vInst.destroyed = true; // Superseded by newly boarded instance
          logs.push({
            id: makeLogId(),
            category: 'supply',
            locationId: killer.location,
            involvedIds: claimed.crewIds,
            text: `${killer.name} claims ${victim.name}'s ${HALO_VEHICLES[vInst.vehicleId as HaloVehicleId]?.name ?? 'vehicle'} (${vInst.damagePoints}/3 hull dmg) after the fight!`,
          });
        }
      }
    }
  }
}
