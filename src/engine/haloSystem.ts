import {
  ARMORS,
  EngineState,
  HaloActiveBoss,
  HaloEquipmentId,
  HaloSkullId,
  HaloVehicleInstance,
  LocationId,
  LogEntry,
  TributeState,
  WEAPONS,
} from './types';
import { enforceAllCriticalInjuryIncapacitations } from './injuriesAndNeeds';
import {
  canDualWieldPair,
  getDualWieldCombinedTier,
  getHaloBossPreferredSectors,
  HALO_ARMOR_META,
  HALO_BOSSES,
  HALO_ENEMIES,
  HALO_EQUIPMENT,
  HALO_GRENADES,
  HALO_SKULLS,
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
  rollHaloEquipmentId,
  rollHaloGrenadeId,
  rollHaloVehicleId,
  rollHaloWeaponId,
} from './haloCatalog';
import { recordRandomEnemyKill } from './injuriesAndNeeds';
import {
  getCanonVehicleCombatMultiplier,
  getCanonVehicleSpawnWeightMultiplier,
} from './crossBiomeVariables';

function rollHaloVehicleIdWithGearBalance(state: EngineState): HaloVehicleId {
  if (state.config.crossBiomeGearBalance !== 'canon') {
    return rollHaloVehicleId();
  }
  let chosen = rollHaloVehicleId();
  for (let attempt = 0; attempt < 4; attempt++) {
    chosen = rollHaloVehicleId();
    const def = HALO_VEHICLES[chosen];
    const acceptProb = Math.min(1, getCanonVehicleSpawnWeightMultiplier(def?.tier ?? 10, state));
    if (Math.random() <= acceptProb) break;
  }
  return chosen;
}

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
  return group.length === 1 ? singular : plural;
}

const IWHBYD_QUIPS = [
  '"Wort, wort, wort!"',
  '"I need a weapon."',
  '"Dear humanity, we regret being alien bastards!"',
  '"Tank beats everything!"',
  '"Not the food nipple—run away!"',
  '"My cousin is in the Prophets’ Guard, you know!"',
  '"Did somebody order a drop pod to the face?"',
];

function maybeIwhbydQuip(state: EngineState): string {
  if (!hasHaloSkull(state, 'iwhbyd') || Math.random() >= 0.42) return '';
  return ` ${IWHBYD_QUIPS[Math.floor(Math.random() * IWHBYD_QUIPS.length)]}`;
}

export function hasHaloSkull(state: EngineState, skull: HaloSkullId): boolean {
  if (state.config.haloSkulls?.includes(skull)) return true;
  const sys = state.biomeSystemState;
  return Boolean(sys?.haloDynamicSkull === skull && (sys.haloDynamicSkullPhases ?? 0) > 0);
}

export function ensureHaloTributeState(t: TributeState) {
  if (!t.biomeState) t.biomeState = {};
  if (!t.biomeState.haloGrenades) t.biomeState.haloGrenades = [];
  if (!t.biomeState.haloEquipment) t.biomeState.haloEquipment = [];
  return t.biomeState;
}

/**
 * Guarantees a tribute NEVER holds an orphaned or invalid dual-wield offhand weapon
 * (e.g., after disarm, weapon break, or generic loot swap outside equipOptimalHaloWeapons).
 * If main weapon became 'fists' while holding an offhand, promotes offhand to main!
 */
export function sanitizeHaloDualWield(t: TributeState): void {
  const bs = t.biomeState;
  if (!bs || !bs.haloOffhandWeaponId) return;
  const offId = bs.haloOffhandWeaponId;
  if (!WEAPONS[offId]) {
    bs.haloOffhandWeaponId = null;
    return;
  }
  if (!t.weaponId || t.weaponId === 'fists' || !WEAPONS[t.weaponId]) {
    t.weaponId = offId;
    bs.haloOffhandWeaponId = null;
    return;
  }
  if (!canDualWieldPair(t.weaponId, offId)) {
    bs.haloOffhandWeaponId = null;
  }
}

export function addHaloEquipment(t: TributeState, eqId: HaloEquipmentId): boolean {
  const bs = ensureHaloTributeState(t);
  if (!bs.haloEquipment) bs.haloEquipment = [];
  if (bs.haloEquipment.includes(eqId)) return false;
  if (bs.haloEquipment.length >= 2) {
    bs.haloEquipment.shift();
  }
  bs.haloEquipment.push(eqId);
  return true;
}

export function consumeHaloEquipment(t: TributeState, eqId: HaloEquipmentId): boolean {
  const bs = t.biomeState;
  if (!bs?.haloEquipment) return false;
  const idx = bs.haloEquipment.indexOf(eqId);
  if (idx === -1) return false;
  bs.haloEquipment.splice(idx, 1);
  return true;
}

export function isPlasmaWeapon(weaponId: string): boolean {
  return (
    weaponId === 'halo_plasma_pistol' ||
    weaponId === 'halo_plasma_rifle' ||
    weaponId === 'halo_brute_plasma_rifle' ||
    weaponId === 'halo_plasma_repeater' ||
    weaponId === 'halo_plasma_turret' ||
    weaponId === 'halo_plasma_launcher'
  );
}

/**
 * Checks if a Spartan's rechargeable Energy Shield or Forerunner Overshield absorbs a lethal/heavy strike.
 * Returns { absorbed: true, kind } if the shield took the hit!
 * NOTE: Energy shields NEVER flare while a tribute is actively fighting inside a Halo vehicle
 * (they only flare on foot, or during a catastrophic vehicle explosion to prevent injury / downgrade death!).
 */
export function tryConsumeHaloShieldProtection(
  t: TributeState,
  incomingPlasma = false,
  threatLabel?: string,
  logs?: LogEntry[],
  makeLogId?: () => string,
  state?: EngineState
): { absorbed: boolean; kind: 'overshield' | 'energy_shield' | null; plasmaBreakWound?: boolean } {
  if (state && isTributeFightingInHaloVehicle(state, t)) {
    return { absorbed: false, kind: null, plasmaBreakWound: false };
  }
  const bs = ensureHaloTributeState(t);
  if (bs.haloOvershield) {
    bs.haloOvershield = false;
    if (logs && makeLogId && threatLabel) {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: t.location,
        involvedIds: [t.id],
        text: `OVERSHIELD ABSORBS! ${t.name}'s glowing Forerunner Overshield flares bright gold and absorbs ${threatLabel}, shattering to save ${t.name}'s life!`,
      });
    }
    return { absorbed: true, kind: 'overshield', plasmaBreakWound: false };
  }
  if (t.armorId === 'halo_mjolnir_plate' && bs.energyShieldUp !== false) {
    bs.energyShieldUp = false;
    // Plasma overcharge strips shields with a chance to bleed through or scorch on Noob Combo!
    if (incomingPlasma && Math.random() < 0.22) {
      if (logs && makeLogId && threatLabel) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: t.location,
          involvedIds: [t.id],
          text: `PLASMA OVERLOAD! ${threatLabel} superheats and blasts straight through ${t.name}'s MJOLNIR Energy Shield!`,
        });
      }
      return { absorbed: false, kind: 'energy_shield', plasmaBreakWound: true };
    }
    const plasmaBurn = incomingPlasma && Math.random() < 0.4;
    if (logs && makeLogId && threatLabel) {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: t.location,
        involvedIds: [t.id],
        text: `MJOLNIR SHIELD FLARES! ${t.name}'s Spartan energy shield absorbs ${threatLabel} and collapses into recharge${plasmaBurn ? ', though superheated plasma still scorches through!' : '!'}`,
      });
    }
    return { absorbed: true, kind: 'energy_shield', plasmaBreakWound: plasmaBurn };
  }
  return { absorbed: false, kind: null, plasmaBreakWound: false };
}

/**
 * Exact phase index for Halo Ring:
 * Day 1 = 0, Night 1 = 1, ..., Day 6 = 10, Night 6 = 11, Day 7 = 12, Night 7 = 13,
 * Day 10 = 18, ..., Night 15 = 29.
 */
export function getHaloPhaseIndex(state: EngineState): number {
  const day = Math.max(1, state.dayNumber || 1);
  const isNight = state.pendingPhase?.type === 'night';
  return (day - 1) * 2 + (isNight ? 1 : 0);
}

/**
 * Exact Day/Night Faction Encounter Probability Schedule (sums to 100):
 * - Day 1 -> Day 6 (daytime): Covenant 100%, Flood 0%, Sentinel 0%
 * - Night 6: Covenant 80%, Flood 20%, Sentinel 0%
 * - Day 7: Covenant 72.5%, Flood 27.5%, Sentinel 0%
 * - Night 7: Covenant 65%, Flood 30%, Sentinel 5%
 * - Day 8 -> Night 9: Smooth daily & nightly step from (65/30/5) toward (45/45/10)
 * - Day 10: Covenant 45%, Flood 45%, Sentinel 10%
 * - Night 10 -> Day 15: Smooth daily & nightly step from (45/45/10) toward (20/65/15)
 * - Night 15+: Covenant 20%, Flood 65%, Sentinel 15% (held for rest of game)
 */
export function getHaloFactionEncounterWeights(
  state: EngineState
): { covenant: number; flood: number; sentinel: number } {
  const floodMode = state.config.haloFloodIntensity ?? 'standard';
  if (floodMode === 'off') {
    const idxOff = getHaloPhaseIndex(state);
    return idxOff <= 12
      ? { covenant: 100, flood: 0, sentinel: 0 }
      : { covenant: 82, flood: 0, sentinel: 18 };
  }
  if (floodMode === 'overrun') {
    const idxOver = getHaloPhaseIndex(state);
    return idxOver <= 4
      ? { covenant: 35, flood: 55, sentinel: 10 }
      : { covenant: 15, flood: 72, sentinel: 13 };
  }
  const idx = getHaloPhaseIndex(state);
  if (idx <= 10) {
    // Day 1 through Day 6 (daytime): strictly Covenant only
    return { covenant: 100, flood: 0, sentinel: 0 };
  }
  if (idx === 11) {
    // Night 6: Flood emerges
    return { covenant: 80, flood: 20, sentinel: 0 };
  }
  if (idx === 12) {
    // Day 7: Flood continues climbing before Sentinels awaken on Night 7
    return { covenant: 72.5, flood: 27.5, sentinel: 0 };
  }
  if (idx <= 18) {
    // Night 7 (idx 13: 65/30/5) -> Day 10 (idx 18: 45/45/10)
    const t = (idx - 13) / 5;
    return {
      covenant: Number((65 - 20 * t).toFixed(2)),
      flood: Number((30 + 15 * t).toFixed(2)),
      sentinel: Number((5 + 5 * t).toFixed(2)),
    };
  }
  if (idx < 29) {
    // Night 10 (idx 19) -> Day 15 (idx 28) interpolating toward Night 15 (idx 29: 20/65/15)
    const t = (idx - 18) / 11;
    return {
      covenant: Number((45 - 25 * t).toFixed(2)),
      flood: Number((45 + 20 * t).toFixed(2)),
      sentinel: Number((10 + 5 * t).toFixed(2)),
    };
  }
  // Night 15 and onward: Covenant 20%, Flood 65%, Sentinels 15%
  return { covenant: 20, flood: 65, sentinel: 15 };
}

/**
 * Computes & updates the ring-wide Flood Outbreak Escalation stage (0..3) aligned with the Day/Night schedule:
 * - Stage 0 (Day 1 – Day 6 daytime): Containment Intact — COVENANT ONLY (0% Flood, 0% Sentinels)
 * - Stage 1 (Night 6 – Day 7 daytime): Containment Breach — Flood enters (20–27.5%), NO Sentinels yet
 * - Stage 2 (Night 7 – Night 9): Sentinel Response — Sentinels awaken (5–9%), Flood climbs (30–42%)
 * - Stage 3 (Day 10+): Full Outbreak — Flood matches & overtakes Covenant up to 65% by Night 15
 */
export function getHaloFloodOutbreakStage(state: EngineState): 0 | 1 | 2 | 3 {
  const sys = ensureHaloSystemState(state);
  const floodMode = state.config.haloFloodIntensity ?? 'standard';
  const idx = getHaloPhaseIndex(state);
  let stage: 0 | 1 | 2 | 3 = 0;
  if (floodMode === 'off') {
    stage = 0;
  } else if (floodMode === 'overrun') {
    stage = idx <= 2 ? 2 : 3;
  } else if (idx <= 10) {
    stage = 0;
  } else if (idx <= 12) {
    stage = 1;
  } else if (idx <= 17) {
    stage = 2;
  } else {
    stage = 3;
  }
  sys.haloFloodOutbreakStage = stage;
  return stage;
}

export function ensureHaloSystemState(state: EngineState) {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  if (!state.biomeSystemState.haloVehicles) state.biomeSystemState.haloVehicles = {};
  if (!state.biomeSystemState.cornucopiaHaloVehicles) state.biomeSystemState.cornucopiaHaloVehicles = [];
  if (!state.biomeSystemState.haloActiveBosses) state.biomeSystemState.haloActiveBosses = [];
  if (!state.biomeSystemState.haloSpawnedBossIds) state.biomeSystemState.haloSpawnedBossIds = [];
  if (!state.biomeSystemState.haloFloodInfestation) state.biomeSystemState.haloFloodInfestation = {};
  if (state.biomeSystemState.haloFloodOutbreakStage === undefined) {
    state.biomeSystemState.haloFloodOutbreakStage = 0;
  }
  if (state.biomeSystemState.haloFloodInfectionCount === undefined) {
    state.biomeSystemState.haloFloodInfectionCount = 0;
  }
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
  sanitizeHaloDualWield(t);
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
  const droppedIds = remaining.filter((id) => id !== 'halo_combat_knife');
  return { changed, equippedLabel: flags.label, droppedIds };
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

export type HaloVehicleSeatRole = 'Driver' | 'Gunner' | 'Passenger';

export interface HaloVehicleCrewSeat {
  tribute: TributeState;
  role: HaloVehicleSeatRole;
}

/**
 * Canonical seat assignment for every Halo vehicle (matches computeHaloVehicleCombatScore):
 * - Driver: highest INT occupant
 * - Gunner: highest DEX remaining occupant(s) for turret-equipped vehicles (Warthog/Spectre/Prowler/Scorpion/Wraith/Falcon)
 * - Passenger: remaining occupants (Mongoose rear seat, Warthog/Spectre/Prowler side seats, Hornet/Revenant riders)
 */
export function getHaloVehicleCrewRoles(
  state: EngineState,
  inst: HaloVehicleInstance
): HaloVehicleCrewSeat[] {
  const def = HALO_VEHICLES[inst.vehicleId as HaloVehicleId];
  const crew = getVehicleCrewTributes(state, inst);
  if (!def || inst.destroyed || crew.length === 0) return [];

  const sortedByInt = [...crew].sort((a, b) => b.int - a.int);
  const driver = sortedByInt[0];
  const rest = crew.filter((m) => m.id !== driver.id);
  const sortedRestByDex = [...rest].sort((a, b) => b.dex - a.dex);

  const seats: HaloVehicleCrewSeat[] = [{ tribute: driver, role: 'Driver' }];

  switch (def.crewFormula) {
    case 'solo_int':
      break;
    case 'mongoose':
    case 'hornet_revenant':
      for (const p of rest) {
        seats.push({ tribute: p, role: 'Passenger' });
      }
      break;
    case 'warthog_like':
    case 'tank_like':
      if (sortedRestByDex[0]) {
        seats.push({ tribute: sortedRestByDex[0], role: 'Gunner' });
      }
      for (const p of sortedRestByDex.slice(1)) {
        seats.push({ tribute: p, role: 'Passenger' });
      }
      break;
    case 'falcon':
      for (const g of sortedRestByDex) {
        seats.push({ tribute: g, role: 'Gunner' });
      }
      break;
  }
  return seats;
}

/**
 * Returns the tribute's seat role ('Driver' | 'Gunner' | 'Passenger') inside their current vehicle, or null.
 */
export function getTributeHaloVehicleRole(
  state: EngineState,
  t: TributeState
): HaloVehicleSeatRole | null {
  const vh = getTributeHaloVehicle(state, t);
  if (!vh || vh.instance.destroyed) return null;
  const seats = getHaloVehicleCrewRoles(state, vh.instance);
  return seats.find((s) => s.tribute.id === t.id)?.role ?? null;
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
  footBenchmark: number;
  crew: TributeState[];
  def: HaloVehicleDef | null;
} {
  const def = HALO_VEHICLES[inst.vehicleId as HaloVehicleId] ?? null;
  const crew = getVehicleCrewTributes(state, inst);
  const footScores = crew.map((m) => getHaloFootCombatScore(m));
  const footScoreSum = Number(footScores.reduce((s, v) => s + v, 0).toFixed(1));
  const maxFoot = footScores.length > 0 ? Math.max(...footScores) : 0;
  // Compare vehicle combat score against the effective combat score the crew actually achieves
  // fighting together on foot (matching outnumbered combat formula: best fighter + (others)/N),
  // instead of raw naive sum (which wrongly made 2 Spartans beat a Wraith or Gauss Warthog!).
  const footBenchmark =
    crew.length <= 1
      ? footScoreSum
      : Number((maxFoot + (footScoreSum - maxFoot) / crew.length).toFixed(1));

  if (!def || inst.destroyed || crew.length === 0) {
    return { canFightInVehicle: false, vehicleScore: 0, footScoreSum, footBenchmark, crew, def };
  }

  // Falcon with 1 tribute is transport-only; Warthog/Spectre/Prowler require 2+ crew!
  if (crew.length < def.minCrewForCombat) {
    return { canFightInVehicle: false, vehicleScore: 0, footScoreSum, footBenchmark, crew, def };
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
        const shouldUse = forcedMongooseCombat || soloScore >= getHaloFootCombatScore(driver);
        return {
          canFightInVehicle: shouldUse,
          vehicleScore: soloScore,
          footScoreSum,
          footBenchmark,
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

  // Apply Canon vehicle combat multiplier when crossBiomeGearBalance === 'canon'
  const canonVehMult = getCanonVehicleCombatMultiplier(def.name, state);
  vehicleScore = vehicleScore * canonVehMult;

  // Tributes opt NOT to fight in a vehicle if it gives a lower combat score than fighting on foot!
  // (Except Mongoose forced surprise edge case handled above.)
  const canFightInVehicle = vehicleScore >= footBenchmark;
  return {
    canFightInVehicle,
    vehicleScore: Number(vehicleScore.toFixed(1)),
    footScoreSum,
    footBenchmark,
    crew,
    def,
  };
}

/**
 * Returns the effective combat score of a tribute fighting inside a Halo vehicle (solo OR multi-crew!):
 * When tributes ride together in a combat-viable vehicle, the vehicle fights as ONE unified entity
 * with the full combined vehicle combat score (tier + driver INT + gunner/passenger bonuses).
 */
export function getActiveHaloVehicleScoreOverride(
  state: EngineState,
  t: TributeState
): number | null {
  const vh = getTributeHaloVehicle(state, t);
  if (!vh || vh.instance.destroyed) return null;
  const evalRes = computeHaloVehicleCombatScore(state, vh.instance, false);
  if (!evalRes.canFightInVehicle) return null;
  return evalRes.vehicleScore;
}

/** Backwards-compatible alias forwarding to unified vehicle override. */
export function getSoloHaloVehicleScoreOverride(
  state: EngineState,
  t: TributeState
): number | null {
  return getActiveHaloVehicleScoreOverride(state, t);
}

/**
 * Returns the Halo vehicle definition if `t` is actively fighting inside a combat-viable vehicle
 * (i.e., the vehicle gives a higher or equal combat score than fighting on foot).
 */
export function getActiveCombatHaloVehicle(
  state: EngineState,
  t: TributeState
): HaloVehicleDef | null {
  const vh = getTributeHaloVehicle(state, t);
  if (!vh || vh.instance.destroyed) return null;
  const evalRes = computeHaloVehicleCombatScore(state, vh.instance, false);
  return evalRes.canFightInVehicle ? evalRes.def : null;
}

/**
 * True when `t` is actively fighting inside a combat-viable Halo vehicle (not opted out onto foot).
 */
export function isTributeFightingInHaloVehicle(
  state: EngineState,
  t: TributeState
): boolean {
  if (state.config.arenaThemeId !== 'halo_ring') return false;
  return getActiveCombatHaloVehicle(state, t) !== null;
}

/**
 * Drivers and turret Gunners CANNOT use grenades or Halo equipment while actively fighting in a vehicle.
 * Only Passengers (and tributes fighting on foot) can use grenades or equipment!
 */
export function canTributeUseHaloGrenadeOrEquipmentInCombat(
  state: EngineState,
  t: TributeState
): boolean {
  if (!isTributeFightingInHaloVehicle(state, t)) return true;
  return getTributeHaloVehicleRole(state, t) === 'Passenger';
}

/**
 * Collapses a list of combat participants so that every multi-crew Halo vehicle fighting mounted
 * enters matchup pairing as ONE single combat entity (represented by its Driver).
 * Non-driver crewmates do NOT pair separately or take separate combat turns!
 */
export function collapsePartyHaloVehicleUnits(
  state: EngineState,
  party: TributeState[]
): TributeState[] {
  if (state.config.arenaThemeId !== 'halo_ring' || party.length <= 1) return party;
  const partyIdSet = new Set(party.map((m) => m.id));
  const seenActiveVehUids = new Set<string>();
  const collapsed: TributeState[] = [];

  for (const m of party) {
    const vh = getTributeHaloVehicle(state, m);
    if (vh && !vh.instance.destroyed) {
      const evalRes = computeHaloVehicleCombatScore(state, vh.instance, false);
      if (evalRes.canFightInVehicle) {
        if (seenActiveVehUids.has(vh.instance.uid)) continue;
        seenActiveVehUids.add(vh.instance.uid);
        const seats = getHaloVehicleCrewRoles(state, vh.instance);
        const driverInParty = seats.find((s) => partyIdSet.has(s.tribute.id))?.tribute ?? m;
        collapsed.push(driverInParty);
        continue;
      }
    }
    collapsed.push(m);
  }
  return collapsed;
}

/**
 * Returns a narrative label for a combatant—naming the full vehicle & crew when fighting mounted
 * in a multi-seat Halo vehicle (e.g., "Alice's Warthog crew (Alice, Bob, Cara)").
 */
export function formatHaloCombatEntityName(
  state: EngineState,
  t: TributeState
): string {
  if (state.config.arenaThemeId !== 'halo_ring') return t.name;
  const vh = getTributeHaloVehicle(state, t);
  if (!vh || vh.instance.destroyed) return t.name;
  const evalRes = computeHaloVehicleCombatScore(state, vh.instance, false);
  if (!evalRes.canFightInVehicle || !evalRes.def || evalRes.crew.length <= 1) return t.name;
  const seats = getHaloVehicleCrewRoles(state, vh.instance);
  const driverName = seats[0]?.tribute.name ?? t.name;
  const crewNames = seats.map((s) => s.tribute.name).join(', ');
  return `${driverName}'s ${evalRes.def.name} crew (${crewNames})`;
}

/**
 * Logs an explicit opening message at the start of combat whenever a tribute or crew owns a Halo
 * vehicle but chooses to fight on foot because their personal weapons yield a stronger combat score
 * (or they lack the minimum crew to fight in it).
 */
export function logHaloVehicleFootOptOuts(
  state: EngineState,
  participants: TributeState[],
  logs: LogEntry[],
  makeLogId: () => string
): void {
  if (state.config.arenaThemeId !== 'halo_ring') return;
  const seenVehUids = new Set<string>();
  for (const m of participants) {
    if (!m.alive) continue;
    const vh = getTributeHaloVehicle(state, m);
    if (!vh || vh.instance.destroyed || seenVehUids.has(vh.instance.uid)) continue;
    seenVehUids.add(vh.instance.uid);
    const evalRes = computeHaloVehicleCombatScore(state, vh.instance, false);
    if (evalRes.canFightInVehicle || !evalRes.def || evalRes.crew.length === 0) continue;

    const crew = evalRes.crew;
    const crewNames = crew.map((c) => c.name).join(' & ');
    if (crew.length < evalRes.def.minCrewForCombat) {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: m.location,
        involvedIds: crew.map((c) => c.id),
        text: `FIGHTING ON FOOT: ${crewNames} ${grpVerb(crew, 'leaves', 'leave')} the ${evalRes.def.name} parked—needing ${evalRes.def.minCrewForCombat} crew to operate its weapons in combat—and ${grpVerb(crew, 'engages', 'engage')} on foot!`,
      });
    } else if (crew.length === 1) {
      const solo = crew[0];
      const gearLabel = getHaloLoadoutFlags(solo).label;
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: solo.location,
        involvedIds: [solo.id],
        text: `FIGHTING ON FOOT: ${solo.name} decides not to use ${poss(solo)} ${evalRes.def.name} and fights on foot instead—stronger with ${gearLabel} (Foot Score ${evalRes.footBenchmark} vs Vehicle ${evalRes.vehicleScore})!`,
      });
    } else {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: crew[0].location,
        involvedIds: crew.map((c) => c.id),
        text: `FIGHTING ON FOOT: ${crewNames} decide not to fight inside their ${evalRes.def.name} and dismount to fight on foot—their personal weapons give a stronger combined combat score (${evalRes.footBenchmark} vs Vehicle ${evalRes.vehicleScore})!`,
      });
    }
  }
}

/**
 * Populates the Cornucopia's initial Halo vehicle staging pad at the start of the game:
 * 1 vehicle per tribute-per-district (e.g. 12 tributes -> 1 vehicle, 96 tributes -> 8 vehicles).
 */
export function initCornucopiaHaloVehicles(state: EngineState): void {
  if (state.config.arenaThemeId !== 'halo_ring' || state.config.noWeaponsOrArmor) return;
  const sys = ensureHaloSystemState(state);
  const count = Math.max(1, Math.min(3, Math.ceil(state.tributeOrder.length / 40)));
  const pool: HaloVehicleId[] = [];
  for (let i = 0; i < count; i++) {
    pool.push(rollHaloVehicleIdWithGearBalance(state));
  }
  sys.cornucopiaHaloVehicles = pool;
}

function getHaloMongooseFiringPassenger(crew: TributeState[]): TributeState | null {
  if (crew.length < 2) return null;
  const sortedByInt = [...crew].sort((a, b) => b.int - a.int);
  const passengers = sortedByInt.slice(1);
  for (const p of passengers) {
    const wId = p.weaponId;
    if (
      wId &&
      wId !== 'fists' &&
      wId !== 'halo_energy_sword' &&
      wId !== 'halo_gravity_hammer' &&
      wId !== 'halo_fist_of_rukt'
    ) {
      return p;
    }
  }
  return null;
}

function getActiveHaloVehicleCount(state: EngineState): number {
  const sys = state.biomeSystemState;
  if (!sys?.haloVehicles) return 0;
  return Object.values(sys.haloVehicles).filter((v) => v && !v.destroyed).length;
}

/**
 * Allows a party at the Cornucopia (after sitting out a round of fighting, winning the Bloodbath,
 * or returning later) to claim a parked Halo vehicle if they have the crew to run it and it benefits them.
 */
export function tryClaimCornucopiaHaloVehicle(
  state: EngineState,
  party: TributeState[],
  logs: LogEntry[],
  makeLogId: () => string,
  contextLabel?: string
): HaloVehicleInstance | null {
  if (state.config.arenaThemeId !== 'halo_ring' || state.config.noWeaponsOrArmor) return null;
  const sys = ensureHaloSystemState(state);
  const parked = (sys.cornucopiaHaloVehicles ?? []) as HaloVehicleId[];
  if (parked.length === 0) return null;
  const living = party.filter((m) => m.alive);
  if (living.length === 0) return null;

  // Evaluate parked vehicles the party can legally crew and pick the strongest upgrade
  let bestIdx = -1;
  let bestScore = -1;
  for (let i = 0; i < parked.length; i++) {
    const vId = parked[i];
    const def = HALO_VEHICLES[vId];
    if (!def || living.length < def.minCrewToUse) continue;
    const score = def.tier + (def.minCrewForCombat <= living.length ? 4 : 0);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  if (bestIdx < 0) return null;

  const chosenId = parked[bestIdx];
  const def = HALO_VEHICLES[chosenId];
  const boarded = spawnAndBoardHaloVehicle(state, living, chosenId, 0);
  if (!boarded) return null;

  parked.splice(bestIdx, 1);
  sys.cornucopiaHaloVehicles = parked;
  const crewArr = getVehicleCrewTributes(state, boarded);
  const crewNames = crewArr.map((m) => m.name).join(' & ');
  logs.push({
    id: makeLogId(),
    category: 'supply',
    locationId: 'cornucopia',
    involvedIds: boarded.crewIds,
    text: `CORNUCOPIA VEHICLE CLAIMED! ${crewNames} ${grpVerb(crewArr, 'commandeers', 'commandeer')} a parked ${def.name} (Tier ${def.tier})${contextLabel ? ` ${contextLabel}` : ' from the staging pad'}!`,
  });
  return boarded;
}

/**
 * If a tribute holds a vehicle they aren't using in combat (because their weapons yield a higher combat score),
 * and a same-sector living teammate WILL use the vehicle (its score >= that teammate's on-foot score),
 * hands the vehicle over to that teammate!
 */
export function rebalanceUnusedHaloVehiclesForTeams(
  state: EngineState,
  logs: LogEntry[],
  makeLogId: () => string
): void {
  if (state.config.arenaThemeId !== 'halo_ring') return;
  const sys = state.biomeSystemState;
  if (!sys?.haloVehicles) return;

  for (const inst of Object.values(sys.haloVehicles)) {
    if (!inst || inst.destroyed) continue;
    const def = HALO_VEHICLES[inst.vehicleId as HaloVehicleId];
    if (!def || def.minCrewForCombat > 1) continue;
    const crew = getVehicleCrewTributes(state, inst);
    if (crew.length !== 1) continue;
    const holder = crew[0];
    if (!holder.teamId) continue;

    const evalHolder = computeHaloVehicleCombatScore(state, inst, false);
    if (evalHolder.canFightInVehicle) continue; // Holder IS actively using this vehicle!

    // Find a living same-sector teammate who would actively fight in this vehicle
    const mates = Object.values(state.tributes).filter(
      (m) =>
        m.alive &&
        m.id !== holder.id &&
        m.teamId === holder.teamId &&
        m.location === holder.location
    );
    let bestMate: TributeState | null = null;
    let bestGain = -Infinity;
    for (const mate of mates) {
      const mateExisting = getTributeHaloVehicle(state, mate);
      const mateFoot = getHaloFootCombatScore(mate);
      const mateVehScore = def.tier + mate.int;
      if (mateVehScore < mateFoot) continue; // Teammate also wouldn't use it over their weapons
      if (mateExisting) {
        const curEval = computeHaloVehicleCombatScore(state, mateExisting.instance, false);
        if (curEval.canFightInVehicle && curEval.vehicleScore >= mateVehScore) continue;
      }
      const gain = mateVehScore - mateFoot;
      if (gain > bestGain) {
        bestGain = gain;
        bestMate = mate;
      }
    }
    if (!bestMate) continue;

    // Transfer vehicle cleanly from holder -> bestMate
    const oldMateVeh = getTributeHaloVehicle(state, bestMate);
    if (oldMateVeh) {
      disembarkVehicle(state, oldMateVeh.instance);
    }
    if (holder.biomeState) holder.biomeState.haloVehicleUid = null;
    ensureHaloTributeState(bestMate).haloVehicleUid = inst.uid;
    inst.crewIds = [bestMate.id];
    inst.location = bestMate.location;

    const holderGear = getHaloLoadoutFlags(holder).label;
    logs.push({
      id: makeLogId(),
      category: 'supply',
      locationId: holder.location,
      involvedIds: [holder.id, bestMate.id],
      text: `VEHICLE HAND-OFF: Preferring to fight on foot with ${holderGear}, ${holder.name} hands the keys to ${poss(holder)} ${def.name} over to teammate ${bestMate.name}!`,
    });
  }
}

/**
 * Generates a unique, weapon- or vehicle-specific kill description for Halo enemy encounters!
 */
export function formatHaloEnemyKillAction(
  slayer: TributeState,
  enemyName: string,
  vehDef?: HaloVehicleDef | null,
  crew?: TributeState[]
): string {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  if (vehDef) {
    switch (vehDef.id) {
      case 'scorpion':
        return pick([
          `obliterates ${enemyName} with a thunderous 90mm Scorpion tank shell`,
          `cuts ${enemyName} down with sustained fire from the Scorpion's coaxial machine gun`,
        ]);
      case 'wraith':
        return pick([
          `vaporizes ${enemyName} beneath a roaring arc of Wraith plasma mortar fire`,
          `scorches ${enemyName} apart with a blistering Wraith mortar detonation`,
        ]);
      case 'gauss_warthog':
        return `punches a supersonic Gauss Warthog slug clean through ${enemyName}`;
      case 'rocket_warthog':
        return `blasts ${enemyName} apart with a twin Rocket Warthog salvo`;
      case 'warthog':
        return `shreds ${enemyName} with a sustained burst from the Warthog's LAAG chain-gun`;
      case 'ghost':
        return pick([
          `burns down ${enemyName} with twin Ghost plasma cannons`,
          `strafes ${enemyName} with rapid-fire twin Ghost plasma bolts`,
        ]);
      case 'banshee':
        return pick([
          `dive-bombs ${enemyName} with a scorching Banshee fuel-rod blast`,
          `strafes ${enemyName} from overhead with twin Banshee plasma fire`,
        ]);
      case 'chopper':
        return `rips ${enemyName} apart with heavy twin autocannon bursts from the Brute Chopper`;
      case 'hornet':
        return `rakes ${enemyName} from the air with Hornet autocannons and twin missiles`;
      case 'falcon':
        return `chews through ${enemyName} with overlapping Falcon door-mounted grenade and chin-gun fire`;
      case 'revenant':
        return `shells ${enemyName} into glowing ash with the Revenant's rapid plasma mortar`;
      case 'prowler':
        return `mows down ${enemyName} with the Prowler's heavy brute-plasma turret`;
      case 'spectre':
        return `cuts down ${enemyName} with sweeping purple fire from the Spectre's plasma turret`;
      case 'mongoose': {
        const firingPass = crew ? getHaloMongooseFiringPassenger(crew) : null;
        if (firingPass) {
          const passWep = WEAPONS[firingPass.weaponId]?.name ?? 'sidearm';
          return `swerves past on the Mongoose while ${firingPass.name} guns down ${enemyName} with ${poss(firingPass)} ${passWep}`;
        }
        return `rams ${enemyName} at breakneck speed aboard the Mongoose`;
      }
      default:
        return `cuts down ${enemyName} with heavy weapon fire from the ${vehDef.name}`;
    }
  }

  const wId = slayer.weaponId;
  const label = getHaloLoadoutFlags(slayer).label;
  switch (wId) {
    case 'halo_energy_sword':
      return `lunges in a blinding cyan arc, bisecting ${enemyName} with ${label}`;
    case 'halo_gravity_hammer':
    case 'halo_fist_of_rukt':
      return `slams ${label} down in a seismic gravity shockwave, launching ${enemyName} broken across the field`;
    case 'halo_sniper_rifle':
    case 'halo_beam_rifle':
      return `lines up a crisp ${label} shot and drops ${enemyName} with a lethal headshot`;
    case 'halo_rocket_launcher':
    case 'halo_fuel_rod_gun':
    case 'halo_plasma_launcher':
      return `blows ${enemyName} to pieces with a direct ${label} blast`;
    case 'halo_spartan_laser':
      return `locks the targeting beam and slices a searing crimson Spartan Laser straight through ${enemyName}`;
    case 'halo_shotgun':
    case 'halo_mauler':
      return `blasts ${enemyName} backward at point-blank range with ${label}`;
    case 'halo_needler':
    case 'halo_needle_rifle':
      return `buries crystalline pink shards into ${enemyName} until they supercombine in a violent violet detonation`;
    case 'halo_flamethrower':
      return `engulfs ${enemyName} in a roaring jet of UNSC Flamethrower napalm`;
    case 'halo_sentinel_beam':
    case 'halo_eliminator_beam':
      return `carves straight through ${enemyName} with a white-hot ${label}`;
    case 'halo_battle_rifle':
    case 'halo_dmr':
    case 'halo_covenant_carbine':
    case 'halo_m6c_magnum':
    case 'halo_m6d_magnum':
      return `puts down ${enemyName} with disciplined ${label} precision bursts`;
    case 'halo_combat_knife':
      return `closes the gap and drives ${poss(slayer)} ${label} cleanly through ${enemyName}'s weak spot`;
    case 'halo_plasma_rifle':
    case 'halo_brute_plasma_rifle':
    case 'halo_plasma_repeater':
    case 'halo_plasma_pistol':
      return `melts straight through ${enemyName} with searing ${label} plasma bolts`;
    case 'halo_spiker':
    case 'halo_brute_shot':
      return `impales and batters ${enemyName} down with brutal ${label} fire`;
    case 'halo_assault_rifle':
    case 'halo_smg':
    case 'halo_saw':
    case 'halo_machine_gun_turret':
    case 'halo_plasma_turret':
      return `riddles ${enemyName} with sustained automatic fire from ${label}`;
    default:
      return `takes down ${enemyName} with ${label}`;
  }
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
    const shieldPreventedInjuryNames: string[] = [];
    const shieldDowngradedDeathNames: string[] = [];
    const survivingFootCrew: TributeState[] = [];

    const consumeExplosionShield = (m: TributeState): string | null => {
      const bs = m.biomeState;
      if (bs?.haloOvershield) {
        bs.haloOvershield = false;
        return 'Overshield';
      }
      if (bs?.energyShieldUp === true || (m.armorId === 'halo_mjolnir_plate' && bs?.energyShieldUp !== false)) {
        ensureHaloTributeState(m).energyShieldUp = false;
        return m.armorId === 'halo_mjolnir_plate' ? 'MJOLNIR Energy Shield' : 'Energy Shield';
      }
      return null;
    };

    const pendingWounds: { m: TributeState; desc: string }[] = [];
    const pendingKills: { m: TributeState; cause: string }[] = [];

    for (const m of crew) {
      if (m.biomeState) m.biomeState.haloVehicleUid = null;
      // DEX saving throw:
      // Unscathed (least likely, boosted by DEX): 10% + dex * 5% (10%..30%)
      // Escapes injured & downed: 26% + dex * 2% (26%..34%)
      // Blows up and dies (most likely): remainder (~64% at DEX 0 down to ~36% at DEX 4)
      // Energy Shield / Overshield Explosion Save:
      // - If they were going to be injured -> shield flares to PREVENT the injury!
      // - If they were going to die -> shield flares to DOWNGRADE death into being downed with an injury!
      const roll = Math.random();
      const unscathedProb = 0.1 + m.dex * 0.05;
      const injuredProb = 0.26 + m.dex * 0.02;
      if (roll < unscathedProb) {
        unscathedNames.push(m.name);
        survivingFootCrew.push(m);
      } else if (roll < unscathedProb + injuredProb) {
        const shieldUsed = consumeExplosionShield(m);
        if (shieldUsed) {
          shieldPreventedInjuryNames.push(`${m.name} (${shieldUsed} flares, preventing injury)`);
          survivingFootCrew.push(m);
        } else {
          injuredNames.push(m.name);
          survivingFootCrew.push(m);
          pendingWounds.push({
            m,
            desc: `blast shrapnel from the exploding ${def?.name ?? 'vehicle'}`,
          });
        }
      } else {
        const shieldUsed = consumeExplosionShield(m);
        if (shieldUsed) {
          shieldDowngradedDeathNames.push(
            `${m.name} (${shieldUsed} flares to save them from death—downed with an injury instead)`
          );
          survivingFootCrew.push(m);
          pendingWounds.push({
            m,
            desc: `catastrophic blast from the exploding ${def?.name ?? 'vehicle'}`,
          });
        } else {
          killedNames.push(m.name);
          pendingKills.push({
            m,
            cause: `incinerated when ${poss(m)} ${def?.name ?? 'vehicle'} exploded against ${sourceLabel}`,
          });
        }
      }
    }
    inst.crewIds = [];

    const outcomeBits: string[] = [];
    if (killedNames.length > 0) outcomeBits.push(`${killedNames.join(', ')} blown apart inside the wreckage`);
    if (shieldDowngradedDeathNames.length > 0) outcomeBits.push(shieldDowngradedDeathNames.join('; '));
    if (injuredNames.length > 0) outcomeBits.push(`${injuredNames.join(', ')} thrown clear injured and downed`);
    if (shieldPreventedInjuryNames.length > 0) outcomeBits.push(shieldPreventedInjuryNames.join('; '));
    if (unscathedNames.length > 0) outcomeBits.push(`${unscathedNames.join(', ')} bail out unscathed with holstered weapons`);

    // Log VEHICLE DESTROYED FIRST so explosion message always precedes injury/death follow-ups
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: inst.location,
      involvedIds: crew.map((c) => c.id),
      text: `VEHICLE DESTROYED! The ${def?.name ?? 'vehicle'} takes catastrophic damage (${inst.damagePoints}/3) from ${sourceLabel} and detonates in a fireball—${outcomeBits.join('; ')}!`,
    });

    for (const pw of pendingWounds) {
      if (woundCb) {
        woundCb(pw.m, pw.desc, true);
      } else {
        pw.m.criticalInjuries.push({
          id: nextHaloUid('inj'),
          kind: 'wound',
          woundType: 'severe blast wound',
          bodyPart: 'stomach',
          isBandaged: false,
          halfDaysUnbandaged: 0,
          daysRemaining: 2,
          causedByName: `exploding ${def?.name ?? 'vehicle'}`,
        });
        enforceAllCriticalInjuryIncapacitations(state, logs, `Day ${state.dayNumber}`, [pw.m.id]);
      }
    }
    for (const pk of pendingKills) {
      killCb(pk.m, pk.cause, null);
    }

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
  /** Metadata to persist into haloInfectedTributeForms if this newly mutated combat form survives the battle */
  infectedFormOrigin?: {
    id: string;
    tributeName: string;
    location: LocationId;
    weaponId: string;
    combatScore: number;
  };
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
 * Applies the Thunderstorm Skull promotion table (upgrades Minor -> Major -> Ultra/Zealot,
 * basic Flood -> Carrier/Pure Form, Aggressor -> Eliminator/Enforcer).
 */
function maybePromoteForThunderstorm(
  def: HaloEnemyDef,
  state: EngineState,
  rng: () => number
): HaloEnemyDef {
  if (!hasHaloSkull(state, 'thunderstorm') || rng() >= 0.58) return def;
  const promoMap: Record<string, string> = {
    cov_grunt_minor: 'cov_grunt_major',
    cov_grunt_major: 'cov_grunt_ultra',
    cov_grunt_ultra: 'cov_grunt_heavy',
    cov_jackal_minor: 'cov_jackal_major',
    cov_jackal_major: 'cov_jackal_sniper',
    cov_elite_minor: 'cov_elite_major',
    cov_elite_major: 'cov_elite_ultra',
    cov_elite_ultra: 'cov_elite_zealot',
    cov_brute_minor: 'cov_brute_major',
    cov_brute_major: 'cov_brute_captain',
    cov_brute_captain: 'cov_brute_captain_ultra',
    flood_infection_swarm: 'flood_carrier_form',
    flood_human_combat: 'flood_human_shotgun',
    flood_elite_combat: 'flood_major_elite_shielded',
    flood_brute_combat: 'flood_pure_tank',
    sent_constructor: 'sent_aggressor',
    sent_aggressor: 'sent_eliminator',
    sent_eliminator: 'sent_enforcer',
  };
  const nextId = promoMap[def.id];
  return (nextId && HALO_ENEMIES[nextId]) || def;
}

/**
 * Generates a single-faction enemy wave for a tribute or team/hunting group!
 * - Strictly enforces Flood Outbreak Escalation:
 *   Stage 0 (Days 1–2): COVENANT ONLY (0% Flood, 0% Sentinels!)
 *   Stage 1 (Days 3–4): Covenant + emerging Flood & Sentinels
 *   Stage 2 (Days 5–6): Flood & Sentinels overtake Covenant
 *   Stage 3 (Day 7+ / high infection): Flood & Sentinels dominate (~88% of spawns!)
 * - Tones down Day 1 lethality (smaller squads & no extremely_rare/super_rare units on Day 1)
 * - Enforces Hunter Pair Rule, Drone Swarm Rule, Mythic & Thunderstorm Skulls!
 */
export function generateHaloFactionEncounterWave(
  state: EngineState,
  party: TributeState[],
  location: LocationId,
  rng: () => number = Math.random,
  forcedFaction?: HaloFaction
): { faction: HaloFaction; enemies: SpawnedHaloEnemy[] } {
  const sys = ensureHaloSystemState(state);
  const stage = getHaloFloodOutbreakStage(state);
  const day = state.dayNumber;

  let faction: HaloFaction;
  if (forcedFaction) {
    faction = forcedFaction;
  } else {
    const w = getHaloFactionEncounterWeights(state);
    const total = w.covenant + w.flood + w.sentinel;
    const fRoll = rng() * total;
    faction =
      fRoll < w.covenant
        ? 'covenant'
        : fRoll < w.covenant + w.flood
        ? 'flood'
        : 'sentinel';
  }

  // Each member of the team/hunting group rolls for enemies; gentler on Day 1, escalates late!
  let totalSlots = 0;
  if (day <= 1) {
    totalSlots = party.length >= 3 ? 2 : 1;
  } else {
    for (let i = 0; i < party.length; i++) {
      const rollProb = Math.min(0.95, 0.56 + day * 0.06);
      if (i === 0 || rng() < rollProb) {
        totalSlots += 1;
        if (day >= 3 && rng() < Math.min(0.55, 0.14 + (day - 2) * 0.09)) {
          totalSlots += 1;
        }
        if (day >= 6 && rng() < 0.24) {
          totalSlots += 1;
        }
      }
    }
  }
  totalSlots = Math.max(1, Math.min(day <= 1 ? 2 : 8, totalSlots));

  let pool = ENEMIES_BY_FACTION[faction];
  if (day <= 1) {
    // Day 1 safety: keep early skirmishes to Grunts, Jackals, Minor Elites & light patrols
    const day1Pool = pool.filter(
      (e) =>
        !e.vehicleId &&
        (e.rarity === 'common' || e.rarity === 'less_common' || e.rarity === 'uncommon')
    );
    if (day1Pool.length > 0) pool = day1Pool;
  } else if (stage >= 3 && faction === 'flood') {
    // Late-game Flood waves skew toward heavier combat, carrier & pure forms
    const heavyFlood = pool.filter((e) => !e.isInfectionSwarm);
    if (heavyFlood.length > 0 && rng() < 0.65) pool = heavyFlood;
  } else if (stage >= 3 && faction === 'sentinel') {
    // Late-game Sentinel sterilization waves skip passive Constructors
    const combatSent = pool.filter((e) => e.id !== 'sent_constructor');
    if (combatSent.length > 0) pool = combatSent;
  }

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
        combatScore: form.combatScore + (hasHaloSkull(state, 'mythic') ? 2.5 : 0),
        weaponIds: form.weaponId && form.weaponId !== 'fists' ? [form.weaponId] : [],
        alive: true,
        vehicleDef: form.vehicleId ? HALO_VEHICLES[form.vehicleId as HaloVehicleId] : undefined,
        vehicleDamage: 0,
        isInfectedTribute: true,
      });
    }
  }

  let droneSwarmTriggered = false;
  const mythicBonus = hasHaloSkull(state, 'mythic') ? 2.5 : 0;

  while (enemies.length < totalSlots) {
    let pickedDef: HaloEnemyDef;
    if (droneSwarmTriggered && faction === 'covenant' && rng() < 0.68) {
      pickedDef = pickWeightedHaloItem(DRONE_ENEMIES, rng);
    } else {
      pickedDef = pickWeightedHaloItem(pool, rng);
    }

    pickedDef = maybePromoteForThunderstorm(pickedDef, state, rng);

    // Don't let solo Engineer be the ONLY enemy with 0 combat score
    if (pickedDef.isEngineer && totalSlots === 1) {
      pickedDef = HALO_ENEMIES.cov_grunt_minor;
    }

    const spawned = instantiateHaloEnemy(pickedDef, rng);
    spawned.combatScore += mythicBonus;
    enemies.push(spawned);

    if (pickedDef.isDrone) {
      droneSwarmTriggered = true;
    }

    if (pickedDef.isHunter && totalSlots >= 2 && enemies.length < totalSlots) {
      const secondHunter = instantiateHaloEnemy(pickedDef, rng);
      secondHunter.combatScore += mythicBonus;
      enemies.push(secondHunter);
    }
  }

  return { faction, enemies };
}

/**
 * Resolves a dynamic TWO-WAY (Covenant vs. Flood, Covenant vs. Sentinels, Flood vs. Sentinels)
 * OR THREE-WAY (Covenant vs. Flood vs. Sentinels) faction crossfire battle encountered by a party!
 * Only triggers at Flood Outbreak Stage >= 1 (never leaks Flood/Sentinels into Days 1–2!).
 */
export function runHaloMultiFactionBattleEncounter(
  state: EngineState,
  party: TributeState[],
  logs: LogEntry[],
  makeLogId: () => string,
  killCb: HaloKillCallback,
  woundCb?: HaloWoundCallback
): boolean {
  const weights = getHaloFactionEncounterWeights(state);
  const floodActive = weights.flood > 0;
  const sentinelActive = weights.sentinel > 0;
  // Two-faction & three-faction fights CANNOT happen until Flood / Sentinels start spawning!
  if (!floodActive) return false;

  const livingParty = party.filter((m) => m.alive);
  if (livingParty.length === 0) return false;
  const location = livingParty[0].location;

  const isThreeWay = sentinelActive && Math.random() < 0.25;
  const factionPairs: [HaloFaction, HaloFaction][] = sentinelActive
    ? [
        ['covenant', 'flood'],
        ['covenant', 'flood'],
        ['flood', 'sentinel'],
        ['covenant', 'sentinel'],
      ]
    : [['covenant', 'flood']];
  const factions: HaloFaction[] = isThreeWay
    ? ['covenant', 'flood', 'sentinel']
    : factionPairs[Math.floor(Math.random() * factionPairs.length)];

  const fName = (f: HaloFaction) =>
    f === 'covenant' ? 'Covenant' : f === 'flood' ? 'Flood' : 'Forerunner Sentinels';
  const battleTitle = isThreeWay
    ? 'THREE-WAY FACTION BATTLE'
    : 'TWO-WAY FACTION CROSSFIRE';
  const clashLine = factions.map(fName).join(' vs. ');
  const partyNames = livingParty.map((m) => m.name).join(', ');
  const lead = livingParty[0];

  // Decide tactical response: stealth past, third-party weakened survivors for loot, or get caught in crossfire
  const stealthRoll =
    (lead.biomeState?.haloActiveCamoTurns ?? 0) > 0
      ? 0.9
      : lead.courage === 'cowardly'
      ? 0.62
      : lead.courage === 'brave'
      ? 0.22
      : 0.42;

  if (Math.random() < stealthRoll) {
    // Slip past & optionally grab dropped gear from the outer edge of the battle
    const foundLoot: string[] = [];
    if (!hasHaloSkull(state, 'famine') && Math.random() < 0.6) {
      const wep = rollHaloWeaponId();
      const eq = equipOptimalHaloWeapons(lead, [wep]);
      if (eq.changed) foundLoot.push(`${lead.name} grabs ${eq.equippedLabel}`);
      if (Math.random() < 0.5) {
        const gId = rollHaloGrenadeId();
        if (addHaloGrenade(lead, gId)) foundLoot.push(`${lead.name} pockets a ${HALO_GRENADES[gId].name}`);
      }
    }
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: location,
      involvedIds: livingParty.map((m) => m.id),
      text: `${battleTitle}! ${partyNames} ${grpVerb(livingParty, 'stumbles', 'stumble')} onto a chaotic ${clashLine} firefight and ${grpVerb(livingParty, 'slips', 'slip')} cleanly around the crossfire${foundLoot.length ? `—scavenging from the outer edge (${foundLoot.join('; ')})` : ''}.${maybeIwhbydQuip(state)}`,
    });
    return true;
  }

  // Third-party the weakened survivors!
  const winningFaction = factions[Math.floor(Math.random() * factions.length)];
  const partyPower = livingParty.reduce((s, m) => s + getHaloFootCombatScore(m), 0) / Math.max(1, livingParty.length * 0.72);
  const crossfireDifficulty = (isThreeWay ? 12 : 10) + (hasHaloSkull(state, 'mythic') ? 2.5 : 0);

  if (partyPower + (Math.random() * 8 - 2) >= crossfireDifficulty) {
    const lootNotes: string[] = [];
    const dropPool = [rollHaloWeaponId(), rollCovenantWeaponId()];
    if (hasHaloSkull(state, 'mythic')) dropPool.push(rollHaloWeaponId());
    let rem = dropPool;
    for (const m of livingParty) {
      const eq = equipOptimalHaloWeapons(m, rem);
      if (eq.changed) lootNotes.push(`${m.name} equips ${eq.equippedLabel}`);
      rem = eq.droppedIds;
    }
    const gId = rollHaloGrenadeId();
    if (addHaloGrenade(lead, gId)) lootNotes.push(`${lead.name} recovers a ${HALO_GRENADES[gId].name}`);
    if (Math.random() < 0.45) {
      const eqId = rollHaloEquipmentId();
      if (addHaloEquipment(lead, eqId)) {
        lootNotes.push(`${lead.name} salvages a ${HALO_EQUIPMENT[eqId].name}`);
      }
    }
    // Rare chance to claim a surviving armored vehicle from the wreckage!
    const livingTotalNow = Object.values(state.tributes).filter((t) => t.alive).length;
    const maxActiveVeh = Math.max(2, Math.min(4, Math.ceil(livingTotalNow / 26)));
    if (getActiveHaloVehicleCount(state) < maxActiveVeh && Math.random() < 0.10) {
      const salvagePool: HaloVehicleId[] = factions.includes('covenant')
        ? ['ghost', 'wraith', 'banshee', 'chopper', 'warthog']
        : ['warthog', 'mongoose', 'scorpion'];
      const pickedVeh = salvagePool[Math.floor(Math.random() * salvagePool.length)];
      const claimed = spawnAndBoardHaloVehicle(state, livingParty, pickedVeh, 1);
      if (claimed) {
        lootNotes.push(`claims a battle-scarred ${HALO_VEHICLES[pickedVeh].name} (1/3 hull dmg)`);
      }
    }
    const factionSlainLabel =
      winningFaction === 'covenant'
        ? 'Covenant Remnant'
        : winningFaction === 'flood'
        ? 'Flood Remnant'
        : 'Forerunner Sentinel';
    for (const m of livingParty) {
      ensureHaloTributeState(m).haloEnemiesKilled = (m.biomeState?.haloEnemiesKilled ?? 0) + 2;
      recordRandomEnemyKill(m, factionSlainLabel, 2);
    }
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: location,
      involvedIds: livingParty.map((m) => m.id),
      text: `${battleTitle}! ${partyNames} ${grpVerb(livingParty, 'waits', 'wait')} as ${clashLine} tear each other apart, then ${grpVerb(livingParty, 'ambushes', 'ambush')} the battered ${fName(winningFaction)} survivors and ${grpVerb(livingParty, 'clears', 'clear')} the battlefield!${lootNotes.length ? ` Salvage: ${lootNotes.join('; ')}.` : ''}${maybeIwhbydQuip(state)}`,
    });
  } else {
    // Caught in crossfire!
    const victim = livingParty[Math.floor(Math.random() * livingParty.length)];
    const victimVeh = isTributeFightingInHaloVehicle(state, victim)
      ? getTributeHaloVehicle(state, victim)
      : null;
    if (victimVeh) {
      applyHaloVehicleDamage(
        state,
        victimVeh.instance,
        1,
        false,
        `${clashLine} crossfire`,
        logs,
        makeLogId,
        killCb,
        woundCb
      );
    } else if (canTributeUseHaloGrenadeOrEquipmentInCombat(state, victim) && consumeHaloEquipment(victim, 'bubble_shield')) {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: location,
        involvedIds: [victim.id],
        text: `${battleTitle}! Caught inside a brutal ${clashLine} crossfire, ${victim.name} slams down a Bubble Shield—blocking a volley of stray plasma and sentinel beams before escaping!`,
      });
    } else if (canTributeUseHaloGrenadeOrEquipmentInCombat(state, victim) && consumeHaloEquipment(victim, 'jetpack')) {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: location,
        involvedIds: [victim.id],
        text: `${battleTitle}! Caught between ${clashLine}, ${victim.name} fires ${poss(victim)} Jetpack and vaults clean over the crossfire!`,
      });
    } else {
      const shieldRes = tryConsumeHaloShieldProtection(victim, true, undefined, undefined, undefined, state);
      if (shieldRes.absorbed) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: location,
          involvedIds: [victim.id],
          text: `${battleTitle}! Stray ${clashLine} crossfire hammers ${victim.name}, shattering ${poss(victim)} ${shieldRes.kind === 'overshield' ? 'Overshield' : 'MJOLNIR Energy Shield'} as ${partyNames} ${grpVerb(livingParty, 'scrambles', 'scramble')} to cover!`,
        });
      } else if (Math.random() < (hasHaloSkull(state, 'iron') ? 0.65 : 0.42)) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: location,
          involvedIds: [victim.id],
          text: `${battleTitle}! ${victim.name} is caught dead-center in a savage ${clashLine} crossfire and cut down by the warring forces!`,
        });
        killCb(victim, `caught in a ${clashLine} crossfire`, null);
      } else if (woundCb) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: location,
          involvedIds: [victim.id],
          text: `${battleTitle}! ${victim.name} dives out of a raging ${clashLine} crossfire, taking a nasty wound while pulling back!`,
        });
        woundCb(victim, `${clashLine} crossfire`, false);
      }
    }
  }
  return true;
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
  for (const m of livingParty) sanitizeHaloDualWield(m);
  const location = livingParty[0].location;
  const sys = ensureHaloSystemState(state);

  const stage = getHaloFloodOutbreakStage(state);
  const catchActive = hasHaloSkull(state, 'catch');
  const ironActive = hasHaloSkull(state, 'iron');
  const famineActive = hasHaloSkull(state, 'famine');
  const gruntBirthdayActive = hasHaloSkull(state, 'grunt_birthday');
  const blackEyeActive = hasHaloSkull(state, 'black_eye');
  const mythicActive = hasHaloSkull(state, 'mythic');

  // Multi-faction crossfires are strictly gated behind Night 6+ (Flood spawn) and kept VERY rare (~4.5%)!
  if (stage >= 1 && Math.random() < 0.045) {
    const ranMulti = runHaloMultiFactionBattleEncounter(
      state,
      livingParty,
      logs,
      makeLogId,
      killCb,
      woundCb
    );
    if (ranMulti) return;
  }

  const { faction, enemies } = generateHaloFactionEncounterWave(state, livingParty, location);
  const factionLabel =
    faction === 'covenant'
      ? 'Covenant'
      : faction === 'flood'
      ? 'Flood'
      : 'Forerunner Sentinel';

  const enemySummary = enemies.map((e) => e.name).join(', ');
  const initialPartyNames = livingParty.map((m) => m.name).join(', ');
  const droppedWeaponIds: string[] = [];
  const droppedGrenades: HaloGrenadeId[] = [];
  const claimableVehicles: { vehicleId: HaloVehicleId; damage: number }[] = [];
  const allEnemyKillLogs: string[] = [];

  // Pre-contact confidence & tactical retreat check:
  // If the party isn't confident they can beat the enemy patrol, give them a chance to flee
  // (more likely when cowardly or outmatched; escape odds scale with DEX!).
  const estPartyUnitScores: number[] = [];
  const countedEstVehUids = new Set<string>();
  let hasEscapeMobility = false;
  for (const m of livingParty) {
    if ((m.biomeState?.haloActiveCamoTurns ?? 0) > 0) hasEscapeMobility = true;
    const vhWrap = getTributeHaloVehicle(state, m);
    if (vhWrap && !vhWrap.instance.destroyed) {
      const evalVh = computeHaloVehicleCombatScore(state, vhWrap.instance, false);
      if (evalVh.canFightInVehicle) {
        if (!countedEstVehUids.has(vhWrap.instance.uid)) {
          countedEstVehUids.add(vhWrap.instance.uid);
          estPartyUnitScores.push(evalVh.vehicleScore);
          if (
            vhWrap.def.id === 'mongoose' ||
            vhWrap.def.id === 'ghost' ||
            vhWrap.def.id === 'banshee' ||
            vhWrap.def.id === 'hornet' ||
            vhWrap.def.id === 'warthog'
          ) {
            hasEscapeMobility = true;
          }
        }
        continue;
      }
    }
    const loadout = getHaloLoadoutFlags(m);
    estPartyUnitScores.push(
      getHaloFootCombatScore(m) +
        loadout.factionBonus(faction) +
        ((m.biomeState?.haloActiveCamoTurns ?? 0) > 0 ? 2 : 0)
    );
  }
  estPartyUnitScores.sort((a, b) => b - a);
  const estPartyPower = estPartyUnitScores.reduce(
    (sum, s, i) => sum + (i === 0 ? s : Math.max(1.5, s * 0.55)),
    0
  );
  const estEnemyScores = enemies
    .filter((e) => !e.def.isEngineer)
    .map((e) => e.combatScore)
    .sort((a, b) => b - a);
  const estEnemyPower =
    estEnemyScores.reduce((sum, s, i) => sum + (i === 0 ? s : Math.max(1.5, s * 0.55)), 0) +
    (ironActive ? 1.5 : 0) +
    (enemies.some((e) => e.def.isEngineer) ? 2 : 0);

  let attemptedFailedFlee = false;
  if (estPartyPower < estEnemyPower * 1.08) {
    const partyLead = [...livingParty].sort((a, b) => b.cha - a.cha)[0] ?? livingParty[0];
    const heavilyOutmatched = estPartyPower < estEnemyPower * 0.72;
    const fleeDesire =
      partyLead.courage === 'cowardly'
        ? heavilyOutmatched
          ? 0.9
          : 0.76
        : partyLead.courage === 'brave'
        ? heavilyOutmatched
          ? 0.28
          : 0.12
        : heavilyOutmatched
        ? 0.66
        : 0.42;
    if (Math.random() < fleeDesire) {
      const avgDex = livingParty.reduce((sum, m) => sum + m.dex, 0) / livingParty.length;
      const escapeChance = Math.min(
        0.94,
        Math.max(
          0.22,
          0.42 + avgDex * 0.11 + (hasEscapeMobility ? 0.14 : 0) - (heavilyOutmatched ? 0.06 : 0)
        )
      );
      if (Math.random() < escapeChance) {
        logs.push({
          id: makeLogId(),
          category: 'movement',
          locationId: location,
          involvedIds: livingParty.map((m) => m.id),
          text: `TACTICAL RETREAT! Spotting ${enemySummary} ahead and judging the odds too steep, ${initialPartyNames} ${grpVerb(livingParty, 'breaks', 'break')} away and outruns the ${factionLabel} force unscathed!`,
        });
        return;
      } else {
        attemptedFailedFlee = true;
      }
    }
  }

  // 0. Announce the fight occurring FIRST (so hijackings, stealth ambushes, and grenades always appear AFTER contact!)
  logs.push({
    id: makeLogId(),
    category: 'combat',
    locationId: location,
    involvedIds: livingParty.map((m) => m.id),
    text: attemptedFailedFlee
      ? `${factionLabel.toUpperCase()} CONTACT! Outmatched by ${enemySummary}, ${initialPartyNames} ${grpVerb(livingParty, 'tries', 'try')} to flee, but the ${factionLabel} force cuts off their escape and forces a firefight!`
      : `${factionLabel.toUpperCase()} CONTACT! ${initialPartyNames} ${grpVerb(livingParty, 'clashes', 'clash')} with ${enemySummary}!`,
  });

  // Explicitly announce when any combatant owns a vehicle but opts to fight on foot with stronger weapons
  logHaloVehicleFootOptOuts(state, livingParty, logs, makeLogId);

  const maybeTriggerGruntBirthday = (
    slainEnemy: SpawnedHaloEnemy,
    killer: TributeState | undefined
  ) => {
    if (!gruntBirthdayActive || !slainEnemy.def.id.startsWith('cov_grunt_')) return;
    if (killer) {
      killer.spotlightPopularityBonus = (killer.spotlightPopularityBonus ?? 0) + 3;
    }
    const splashVictim = enemies.find((e) => e.alive && e.uid !== slainEnemy.uid);
    let splashMsg = '';
    if (splashVictim) {
      if (splashVictim.combatScore <= 11 || Math.random() < 0.55) {
        splashVictim.alive = false;
        allEnemyKillLogs.push(`${splashVictim.name} is obliterated by the Grunt Birthday Party blast`);
        collectHaloEnemyDrops(
          splashVictim,
          droppedWeaponIds,
          droppedGrenades,
          claimableVehicles,
          famineActive,
          catchActive
        );
        splashMsg = ` The festive headshot blast kills ${splashVictim.name} nearby!`;
      } else {
        splashVictim.combatScore = Math.max(2, splashVictim.combatScore - 4);
        splashMsg = ` The festive confetti shockwave staggers ${splashVictim.name}!`;
      }
    }
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: location,
      involvedIds: killer ? [killer.id] : livingParty.map((m) => m.id),
      text: `GRUNT BIRTHDAY PARTY! Confetti and cheering children erupt as ${slainEnemy.name}'s skull pops!${splashMsg}`,
    });
  };

  // 1. Stealth Elite & Brute Stalker Ambush Perception Check!
  for (const en of enemies) {
    if (!en.alive || !en.def.isStealth) continue;
    const target = livingParty.find((m) => m.alive);
    if (!target) break;
    const baseSpot =
      (target.biomeState?.haloActiveCamoTurns ?? 0) > 0
        ? 0.95
        : Math.min(0.88, 0.36 + target.int * 0.13);
    const spotProb = Math.max(0.15, baseSpot - (ironActive ? 0.12 : 0));
    if (Math.random() >= spotProb) {
      // Failed perception check -> if target is fighting inside a Halo vehicle, the stealth strike hits the vehicle hull!
      const targetVeh = isTributeFightingInHaloVehicle(state, target)
        ? getTributeHaloVehicle(state, target)
        : null;
      if (targetVeh) {
        applyHaloVehicleDamage(
          state,
          targetVeh.instance,
          1,
          false,
          `cloaked ${en.name}`,
          logs,
          makeLogId,
          killCb,
          woundCb
        );
      } else if (canTributeUseHaloGrenadeOrEquipmentInCombat(state, target) && consumeHaloEquipment(target, 'bubble_shield')) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: location,
          involvedIds: [target.id],
          text: `BUBBLE SHIELD! A cloaked ${en.name} lunges at ${target.name}, but ${target.name} slams down a Bubble Shield at the last millisecond, deflecting the assassination!`,
        });
      } else if (canTributeUseHaloGrenadeOrEquipmentInCombat(state, target) && consumeHaloEquipment(target, 'jetpack')) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: location,
          involvedIds: [target.id],
          text: `JETPACK EVASION! ${target.name} hears the shimmer of a cloaked ${en.name} and rockets skyward with ${poss(target)} Jetpack, escaping the ambush!`,
        });
      } else {
        const shieldRes = tryConsumeHaloShieldProtection(
          target,
          Boolean(en.def.id.includes('elite')),
          `cloaked ${en.name}`,
          logs,
          makeLogId,
          state
        );
        if (shieldRes.absorbed) {
          if (shieldRes.plasmaBreakWound && woundCb) {
            woundCb(target, `plasma slash from a cloaked ${en.name}`, false);
          }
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

  // 2. Check EMP / Power Drain & Hijack against enemy vehicle encounters (now AFTER contact announcement!)
  for (let ei = 0; ei < enemies.length; ei++) {
    const en = enemies[ei];
    if (!en.alive || !en.vehicleDef) continue;
    const footFighters = activeParty.filter(
      (m) => m.alive && !isTributeFightingInHaloVehicle(state, m)
    );
    const pdUser = activeParty.find(
      (m) =>
        m.alive &&
        canTributeUseHaloGrenadeOrEquipmentInCombat(state, m) &&
        (m.biomeState?.haloEquipment ?? []).includes('power_drain')
    );
    const empUser = footFighters.find((m) => getHaloLoadoutFlags(m).canEmp);
    let wasEmpd = false;
    if (pdUser && consumeHaloEquipment(pdUser, 'power_drain')) {
      wasEmpd = true;
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: location,
        involvedIds: [pdUser.id],
        text: `POWER DRAIN! ${pdUser.name} hurls a Power Drain orb under the ${en.name}, frying its systems in a blue EMP storm!`,
      });
    } else if (empUser && Math.random() < 0.58) {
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
          spawnAndBoardHaloVehicle(state, [hijacker], en.vehicleDef.id, en.vehicleDamage ?? 0);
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

  // 3. Opening Splash Grenade Throw (foot fighters OR vehicle Passengers only; Drivers & Gunners blocked! Catch Skull -> 92%)
  const grenThrowChance = catchActive ? 0.92 : 0.68;
  for (const m of activeParty) {
    if (!m.alive) continue;
    if (!canTributeUseHaloGrenadeOrEquipmentInCombat(state, m)) continue;
    const aliveEnemies = enemies.filter((e) => e.alive);
    if (aliveEnemies.length === 0) break;
    const toughOrGroup = catchActive || aliveEnemies.length >= 2 || aliveEnemies.some((e) => e.combatScore >= 9);
    if (toughOrGroup && Math.random() < grenThrowChance) {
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
            allEnemyKillLogs.push(`${m.name} obliterates ${en.name} with a ${gren.def.name}`);
            recordRandomEnemyKill(m, en.name, 1);
            collectHaloEnemyDrops(
              en,
              droppedWeaponIds,
              droppedGrenades,
              claimableVehicles,
              famineActive,
              catchActive
            );
            maybeTriggerGruntBirthday(en, m);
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
        const targetPhrase =
          aliveEnemies.length === 1
            ? `at the lone ${aliveEnemies[0].name}`
            : `into the ${factionLabel} squad`;
        const missPhrase =
          aliveEnemies.length === 1
            ? ', rattling the enemy'
            : ', scattering the enemies';
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: location,
          involvedIds: [m.id],
          text: `${m.name} hurls a ${gren.def.name} ${targetPhrase}${resBits.length ? `, ${resBits.join(' and ')}` : missPhrase}!`,
        });
      }
    }
  }

  // Helper: build unified tribute combat entities (each combat-active vehicle is 1 entity; each foot fighter is 1 entity)
  interface TributeCombatUnit {
    isVehicle: boolean;
    vehicle?: HaloVehicleInstance;
    vehDef?: HaloVehicleDef;
    members: TributeState[];
    lead: TributeState;
  }

  const buildTributeUnits = (partySlice: TributeState[]): TributeCombatUnit[] => {
    const alive = partySlice.filter((m) => m.alive);
    const seenVeh = new Set<string>();
    const units: TributeCombatUnit[] = [];
    for (const m of alive) {
      const vw = getTributeHaloVehicle(state, m);
      if (vw && !vw.instance.destroyed) {
        const evalRes = computeHaloVehicleCombatScore(state, vw.instance, false);
        if (evalRes.canFightInVehicle && evalRes.def) {
          if (seenVeh.has(vw.instance.uid)) continue;
          seenVeh.add(vw.instance.uid);
          const crewInParty = evalRes.crew.filter((c) => c.alive && alive.some((a) => a.id === c.id));
          if (crewInParty.length > 0) {
            units.push({
              isVehicle: true,
              vehicle: vw.instance,
              vehDef: evalRes.def,
              members: crewInParty,
              lead: crewInParty[0],
            });
            continue;
          }
        }
      }
      units.push({
        isVehicle: false,
        members: [m],
        lead: m,
      });
    }
    return units;
  };

  const shuffleCopy = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  // 4. Main Paired Combat Rounds (like normal fights: 1v1 pairings + extra numbers joining other fights!)
  let round = 0;
  let totalTributeKills = 0;
  let enemyPlasmaGrenadesThrown = 0;
  const fallenTributeNames: string[] = [];

  while (
    activeParty.some((m) => m.alive) &&
    enemies.some((e) => e.alive && !e.def.isEngineer) &&
    round < 10
  ) {
    round += 1;
    const aliveCombatEnemies = enemies.filter((e) => e.alive && !e.def.isEngineer);
    const engineerAlive =
      faction === 'covenant' && enemies.some((e) => e.alive && e.def.isEngineer);
    const engineerAura = engineerAlive ? 3 : 0;

    const tUnitsAll = shuffleCopy(buildTributeUnits(activeParty));
    const eUnitsAll = shuffleCopy(aliveCombatEnemies);
    if (tUnitsAll.length === 0 || eUnitsAll.length === 0) break;

    // Pair up units 1-to-1, and assign any extra numbers on the larger side to join existing matchups!
    const pairCount = Math.min(tUnitsAll.length, eUnitsAll.length);
    const matchups: { tUnits: TributeCombatUnit[]; eUnits: SpawnedHaloEnemy[] }[] = [];
    for (let i = 0; i < pairCount; i++) {
      matchups.push({ tUnits: [tUnitsAll[i]], eUnits: [eUnitsAll[i]] });
    }
    for (let i = pairCount; i < tUnitsAll.length; i++) {
      matchups[i % pairCount].tUnits.push(tUnitsAll[i]);
    }
    for (let i = pairCount; i < eUnitsAll.length; i++) {
      matchups[i % pairCount].eUnits.push(eUnitsAll[i]);
    }

    // Rare enemy Plasma Grenade throw (max 1 per fight!)
    if (
      faction === 'covenant' &&
      enemyPlasmaGrenadesThrown < 1 &&
      activeParty.some((m) => m.alive)
    ) {
      const grenThrower = enemies.find((e) => e.alive && e.def.canThrowPlasmaGrenade);
      const gruntThrowOdds = catchActive ? 0.16 : 0.06;
      if (grenThrower && Math.random() < gruntThrowOdds) {
        enemyPlasmaGrenadesThrown += 1;
        const targetUnit = tUnitsAll[Math.floor(Math.random() * tUnitsAll.length)];
        if (targetUnit.isVehicle && targetUnit.vehicle && !targetUnit.vehicle.destroyed) {
          const passengerShielder = targetUnit.members.find(
            (m) =>
              m.alive &&
              canTributeUseHaloGrenadeOrEquipmentInCombat(state, m) &&
              (m.biomeState?.haloEquipment ?? []).includes('bubble_shield')
          );
          if (passengerShielder && consumeHaloEquipment(passengerShielder, 'bubble_shield')) {
            logs.push({
              id: makeLogId(),
              category: 'combat',
              locationId: location,
              involvedIds: [passengerShielder.id],
              text: `PLASMA GRENADE! ${grenThrower.name} hurls a Plasma Grenade at the ${targetUnit.vehDef?.name ?? 'vehicle'}, but passenger ${passengerShielder.name} pops a Bubble Shield that deflects the sticky charge!`,
            });
          } else {
            applyHaloVehicleDamage(
              state,
              targetUnit.vehicle,
              1,
              false,
              `${grenThrower.name}'s Plasma Grenade`,
              logs,
              makeLogId,
              killCb,
              woundCb
            );
          }
        } else {
          const primaryTarget = targetUnit.lead;
          if (primaryTarget && primaryTarget.alive) {
            if (
              canTributeUseHaloGrenadeOrEquipmentInCombat(state, primaryTarget) &&
              consumeHaloEquipment(primaryTarget, 'bubble_shield')
            ) {
              logs.push({
                id: makeLogId(),
                category: 'combat',
                locationId: location,
                involvedIds: [primaryTarget.id],
                text: `PLASMA GRENADE! ${grenThrower.name} hurls a glowing Plasma Grenade at ${primaryTarget.name}, but ${primaryTarget.name} slams down a Bubble Shield that bounces the sticky charge safely away!`,
              });
            } else if (
              canTributeUseHaloGrenadeOrEquipmentInCombat(state, primaryTarget) &&
              consumeHaloEquipment(primaryTarget, 'jetpack')
            ) {
              logs.push({
                id: makeLogId(),
                category: 'combat',
                locationId: location,
                involvedIds: [primaryTarget.id],
                text: `PLASMA GRENADE! ${grenThrower.name} tosses a sticky Plasma Grenade, but ${primaryTarget.name} fires ${poss(primaryTarget)} Jetpack and blasts clear of the blue detonation!`,
              });
            } else {
              const shieldRes = tryConsumeHaloShieldProtection(
                primaryTarget,
                true,
                `${grenThrower.name}'s Plasma Grenade`,
                logs,
                makeLogId,
                state
              );
              if (!shieldRes.absorbed) {
                const dodgeRoll = primaryTarget.dex + Math.random() * 5;
                if (dodgeRoll < 5.0) {
                  logs.push({
                    id: makeLogId(),
                    category: 'combat',
                    locationId: location,
                    involvedIds: [primaryTarget.id],
                    text: `STUCK! ${grenThrower.name} panics and sticks a glowing Plasma Grenade right onto ${primaryTarget.name}—detonating in a blinding flash of blue plasma!`,
                  });
                  fallenTributeNames.push(primaryTarget.name);
                  killCb(primaryTarget, `stuck by a Plasma Grenade thrown by ${grenThrower.name}`, null);
                } else if (woundCb) {
                  logs.push({
                    id: makeLogId(),
                    category: 'combat',
                    locationId: location,
                    involvedIds: [primaryTarget.id],
                    text: `PLASMA GRENADE! ${grenThrower.name} hurls a Plasma Grenade into the fight—${primaryTarget.name} dives away just in time, taking scorching splash burns!`,
                  });
                  woundCb(primaryTarget, `plasma grenade thrown by ${grenThrower.name}`, false);
                }
              }
            }
          }
        }
      }
    }

    // Resolve each paired matchup independently (allowing partial victories & partial casualties!)
    for (const { tUnits, eUnits } of matchups) {
      const liveTUnits = tUnits.filter((u) => u.members.some((m) => m.alive));
      const liveEUnits = eUnits.filter((e) => e.alive);
      if (liveTUnits.length === 0 || liveEUnits.length === 0) continue;

      const targetEnemy = liveEUnits[0];

      // Compute tribute side score for this matchup
      let matchupTScore = 0;
      let leadUnitUsedSplatter = false;
      const scoredTUnits: { unit: TributeCombatUnit; score: number; usedSplatter: boolean }[] = [];

      for (let idx = 0; idx < liveTUnits.length; idx++) {
        const u = liveTUnits[idx];
        let uScore = 0;
        let usedSplatter = false;

        if (u.isVehicle && u.vehicle && !u.vehicle.destroyed && u.vehDef) {
          const evalRes = computeHaloVehicleCombatScore(state, u.vehicle, u.vehicle.vehicleId === 'mongoose');
          if (evalRes.canFightInVehicle && evalRes.def) {
            uScore = evalRes.vehicleScore;
            const isDriverOnlyMongoose =
              evalRes.def.id === 'mongoose' && !getHaloMongooseFiringPassenger(evalRes.crew);
            const canSplatterThisTarget =
              evalRes.def.canSplatter &&
              (!evalRes.def.canSplatterOnlyWhenSolo || isDriverOnlyMongoose) &&
              (!targetEnemy.vehicleDef ||
                Boolean(evalRes.def.canSplatterVehicles?.includes(targetEnemy.vehicleDef.id)));
            if (canSplatterThisTarget && (isDriverOnlyMongoose || Math.random() < 0.11)) {
              usedSplatter = true;
              uScore +=
                targetEnemy.vehicleDef && evalRes.def.canSplatterVehicles?.includes(targetEnemy.vehicleDef.id)
                  ? 4
                  : 1.5;
            }
            if (targetEnemy.vehicleDef || targetEnemy.def.flying) {
              if (targetEnemy.def.flying || targetEnemy.vehicleDef?.flying) {
                if (evalRes.def.goodAgainstFlyingVehicles) uScore += 3;
                else if (evalRes.def.badAgainstFlyingVehicles) uScore -= 3.5;
              } else if (evalRes.def.goodAgainstVehicles) {
                uScore += 3;
              }
            }
            if (targetEnemy.def.strongAgainstGroundVehicles && !evalRes.def.flying) {
              uScore -= 4;
            }
          }
        }

        if (uScore === 0 && !u.isVehicle) {
          const m = u.lead;
          const loadout = getHaloLoadoutFlags(m);
          uScore = getHaloFootCombatScore(m) + loadout.factionBonus(faction);
          if (targetEnemy.vehicleDef?.flying && loadout.allCloseRange) {
            uScore = 0;
          } else if (targetEnemy.vehicleDef) {
            if (targetEnemy.vehicleDef.flying && loadout.goodAgainstFlyingVehicles) uScore += 3.5;
            else if (!targetEnemy.vehicleDef.flying && loadout.goodAgainstVehicles) uScore += 3;
            else if (loadout.badAgainstVehicles) uScore -= 3;
          }
          if (loadout.canSupercombine && !targetEnemy.vehicleDef && Math.random() < 0.28) {
            uScore += 3.5;
          }
          if ((m.biomeState?.haloActiveCamoTurns ?? 0) > 0) {
            uScore += 2.5;
          }
        }

        scoredTUnits.push({ unit: u, score: uScore, usedSplatter });
        matchupTScore += idx === 0 ? uScore : Math.max(1.5, uScore * 0.45);
      }

      scoredTUnits.sort((a, b) => b.score - a.score);
      const leadEntry = scoredTUnits[0];
      leadUnitUsedSplatter = leadEntry.usedSplatter;
      const leadUnit = leadEntry.unit;

      // Compute enemy side score for this matchup
      let matchupEScore = targetEnemy.combatScore + engineerAura + (ironActive ? 1.8 : 0);
      for (let ei = 1; ei < liveEUnits.length; ei++) {
        matchupEScore += Math.max(1.5, liveEUnits[ei].combatScore * 0.4);
      }

      const tRoll = matchupTScore + (Math.random() * 8 - 4);
      const eRoll = matchupEScore + (Math.random() * 8 - 4);

      if (tRoll >= eRoll) {
        // Tribute unit(s) win this matchup -> kill targetEnemy and log EVERY kill!
        targetEnemy.alive = false;
        totalTributeKills += 1;
        const slayer = leadUnit.members.find((m) => m.alive) ?? leadUnit.lead;
        recordRandomEnemyKill(slayer, targetEnemy.name, 1);

        const helperNames = liveTUnits
          .filter((u) => u !== leadUnit)
          .map((u) => u.lead.name);
        const assistSuffix =
          helperNames.length > 0 ? ` with backup from ${helperNames.join(' & ')}` : '';

        const slayerLabel =
          leadUnit.isVehicle && leadUnit.members.length > 1
            ? formatHaloCombatEntityName(state, slayer)
            : slayer.name;

        if (leadUnitUsedSplatter && leadUnit.isVehicle && leadUnit.vehDef) {
          const vehSplatter = Boolean(targetEnemy.vehicleDef);
          const splatterLine = vehSplatter
            ? `VEHICLE SPLATTER! ${slayerLabel} boosts the ${leadUnit.vehDef.name} straight through the enemy ${targetEnemy.name}, shredding it on impact${assistSuffix}!`
            : `VEHICLE SPLATTER! ${slayerLabel} slams the ${leadUnit.vehDef.name} at full boost right over ${targetEnemy.name}${assistSuffix}!`;
          allEnemyKillLogs.push(splatterLine);
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: location,
            involvedIds: liveTUnits.flatMap((u) => u.members.map((m) => m.id)),
            text: splatterLine,
          });
        } else {
          const killAction = `${slayerLabel} ${formatHaloEnemyKillAction(
            slayer,
            targetEnemy.name,
            leadUnit.isVehicle ? leadUnit.vehDef : null,
            leadUnit.isVehicle ? leadUnit.members : undefined
          )}${assistSuffix}`;
          allEnemyKillLogs.push(killAction);
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: location,
            involvedIds: liveTUnits.flatMap((u) => u.members.map((m) => m.id)),
            text: `${killAction}.`,
          });
        }

        collectHaloEnemyDrops(
          targetEnemy,
          droppedWeaponIds,
          droppedGrenades,
          claimableVehicles,
          famineActive,
          catchActive
        );
        maybeTriggerGruntBirthday(targetEnemy, slayer);

        // Black Eye Skull: Spartan melee kills instantly recharge MJOLNIR Energy Shield!
        if (blackEyeActive && !leadUnit.isVehicle) {
          if (slayer.armorId === 'halo_mjolnir_plate' && getHaloLoadoutFlags(slayer).allCloseRange) {
            const fbs = ensureHaloTributeState(slayer);
            if (!fbs.energyShieldUp) {
              fbs.energyShieldUp = true;
              logs.push({
                id: makeLogId(),
                category: 'combat',
                locationId: location,
                involvedIds: [slayer.id],
                text: `BLACK EYE! ${slayer.name}'s close-quarters takedown of ${targetEnemy.name} instantly recharges ${poss(slayer)} MJOLNIR Energy Shield!`,
              });
            }
          }
        }

        if (targetEnemy.def.isCarrierForm) {
          enemies.push(instantiateHaloEnemy(HALO_ENEMIES.flood_infection_swarm));
        }

        // Splash / Supercombine bonus kill (logged explicitly too so no enemy death is missed!)
        const hasSplashNow = leadUnit.isVehicle
          ? Boolean(leadUnit.vehDef?.splashDamage && !leadUnitUsedSplatter)
          : getHaloLoadoutFlags(slayer).hasSplash || getHaloLoadoutFlags(slayer).canSupercombine;
        if (hasSplashNow) {
          const extraTarget =
            liveEUnits.find((e) => e.alive && e.uid !== targetEnemy.uid) ??
            enemies.find((e) => e.alive && !e.def.isEngineer && e.uid !== targetEnemy.uid);
          if (extraTarget && Math.random() < 0.45) {
            if (matchupTScore >= extraTarget.combatScore - 1) {
              extraTarget.alive = false;
              totalTributeKills += 1;
              recordRandomEnemyKill(slayer, extraTarget.name, 1);
              const splashKillLine = `${slayer.name}'s splash blast also wipes out ${extraTarget.name}!`;
              allEnemyKillLogs.push(splashKillLine);
              logs.push({
                id: makeLogId(),
                category: 'combat',
                locationId: location,
                involvedIds: [slayer.id],
                text: splashKillLine,
              });
              collectHaloEnemyDrops(
                extraTarget,
                droppedWeaponIds,
                droppedGrenades,
                claimableVehicles,
                famineActive,
                catchActive
              );
              maybeTriggerGruntBirthday(extraTarget, slayer);
              if (extraTarget.def.isCarrierForm) {
                enemies.push(instantiateHaloEnemy(HALO_ENEMIES.flood_infection_swarm));
              }
            } else {
              extraTarget.combatScore = Math.max(2, extraTarget.combatScore - 3);
            }
          }
        }

        if (leadUnit.isVehicle && leadUnit.vehicle && !leadUnit.vehicle.destroyed && tRoll - eRoll < 2.2 && Math.random() < 0.32) {
          applyHaloVehicleDamage(
            state,
            leadUnit.vehicle,
            1,
            false,
            targetEnemy.name,
            logs,
            makeLogId,
            killCb,
            woundCb
          );
        }
      } else {
        // Enemy side wins this matchup!
        const hitUnit = liveTUnits[Math.floor(Math.random() * liveTUnits.length)];
        const outnumberedText =
          liveEUnits.length > 1
            ? ` (outnumbered by ${liveEUnits.map((e) => e.name).join(' & ')})`
            : '';

        if (hitUnit.isVehicle && hitUnit.vehicle && !hitUnit.vehicle.destroyed) {
          const severeHit = eRoll - tRoll >= 6 ? 2 : 1;
          const crewBefore = hitUnit.members.filter((m) => m.alive);
          const dmgRes = applyHaloVehicleDamage(
            state,
            hitUnit.vehicle,
            severeHit,
            true,
            targetEnemy.name,
            logs,
            makeLogId,
            killCb,
            woundCb
          );
          for (const c of crewBefore) {
            if (!c.alive) fallenTributeNames.push(c.name);
          }
          if (!dmgRes.exploded) {
            claimableVehicles.push({
              vehicleId: hitUnit.vehicle.vehicleId as HaloVehicleId,
              damage: hitUnit.vehicle.damagePoints,
            });
          }
        } else {
          const victim = hitUnit.members.find((m) => m.alive) ?? hitUnit.lead;
          if (victim && victim.alive) {
            const enemyUsesPlasma =
              faction === 'covenant' ||
              targetEnemy.weaponIds.some((w) => isPlasmaWeapon(w)) ||
              targetEnemy.def.id.includes('sentinel');

            if (canTributeUseHaloGrenadeOrEquipmentInCombat(state, victim) && consumeHaloEquipment(victim, 'bubble_shield')) {
              logs.push({
                id: makeLogId(),
                category: 'combat',
                locationId: location,
                involvedIds: [victim.id],
                text: `BUBBLE SHIELD! ${victim.name} deploys a shimmering hexagonal Bubble Shield, blocking ${targetEnemy.name}'s lethal volley!`,
              });
            } else if (canTributeUseHaloGrenadeOrEquipmentInCombat(state, victim) && consumeHaloEquipment(victim, 'jetpack')) {
              logs.push({
                id: makeLogId(),
                category: 'combat',
                locationId: location,
                involvedIds: [victim.id],
                text: `JETPACK BOOST! ${victim.name} fires ${poss(victim)} Jetpack to vault over ${targetEnemy.name}'s killing strike!`,
              });
            } else {
              const shieldRes = tryConsumeHaloShieldProtection(
                victim,
                enemyUsesPlasma,
                targetEnemy.name,
                logs,
                makeLogId,
                state
              );
              if (shieldRes.absorbed) {
                if (shieldRes.plasmaBreakWound && woundCb) {
                  woundCb(victim, `plasma burn from ${targetEnemy.name}`, false);
                }
              } else {
                const isFatalHit =
                  targetEnemy.def.isCarrierForm ||
                  targetEnemy.def.isInfectionSwarm ||
                  eRoll - tRoll >= 2.2 ||
                  liveEUnits.length > liveTUnits.length ||
                  !woundCb ||
                  Math.random() < 0.62;

                const enemyUsedSplatter = Boolean(
                  targetEnemy.vehicleDef?.canSplatter &&
                    (targetEnemy.vehicleDef.id === 'mongoose' || Math.random() < 0.10)
                );
                if (targetEnemy.def.isCarrierForm) {
                  targetEnemy.alive = false;
                  enemies.push(instantiateHaloEnemy(HALO_ENEMIES.flood_infection_swarm));
                  sys.haloFloodInfectionCount = (sys.haloFloodInfectionCount ?? 0) + 1;
                  logs.push({
                    id: makeLogId(),
                    category: 'combat',
                    locationId: location,
                    involvedIds: [victim.id],
                    text: `CARRIER DETONATION! The ${targetEnemy.name} self-detonates in a splash blast, killing ${victim.name} and bursting open into a Flood Infection Form Swarm!`,
                  });
                  fallenTributeNames.push(victim.name);
                  killCb(victim, `blown apart by a self-detonating ${targetEnemy.name}`, null);
                } else if (targetEnemy.def.isInfectionSwarm) {
                  const formScore = Math.max(4, WEAPONS[victim.weaponId]?.tier ?? 4);
                  const infectedOrigin = {
                    id: nextHaloUid('inf_trib'),
                    tributeName: victim.name,
                    location,
                    weaponId: victim.weaponId,
                    combatScore: formScore,
                  };
                  const wepLabel = WEAPONS[victim.weaponId]?.name ?? 'fists';
                  const hasLivingAlliesInFight = activeParty.some((m) => m.alive && m.id !== victim.id);
                  // Spawn the newly mutated Human Combat Form straight into the active firefight!
                  enemies.push({
                    uid: nextHaloUid('hinf_live'),
                    def: HALO_ENEMIES.flood_human_combat,
                    name: `Flood-Infected ${victim.name} (${wepLabel === 'fists' ? 'Combat Form' : wepLabel})`,
                    combatScore: formScore + (hasHaloSkull(state, 'mythic') ? 2.5 : 0),
                    weaponIds: victim.weaponId && victim.weaponId !== 'fists' ? [victim.weaponId] : [],
                    alive: true,
                    isInfectedTribute: true,
                    infectedFormOrigin: infectedOrigin,
                  });
                  sys.haloFloodInfestation![location] = Math.min(
                    5,
                    (sys.haloFloodInfestation![location] ?? 0) + 1
                  );
                  sys.haloFloodInfectionCount = (sys.haloFloodInfectionCount ?? 0) + 2;
                  logs.push({
                    id: makeLogId(),
                    category: 'combat',
                    locationId: location,
                    involvedIds: [victim.id],
                    text: hasLivingAlliesInFight
                      ? `FLOOD INFECTION! A ${targetEnemy.name} overwhelms ${victim.name}, violently twisting ${victim.name} into a shambling Human Combat Form still clutching ${poss(victim)} ${wepLabel}—which immediately lurches back into the fight against ${poss(victim)} former allies!`
                      : `FLOOD INFECTION! A ${targetEnemy.name} overwhelms ${victim.name}, mutating ${victim.name} into a shambling Human Combat Form still clutching ${poss(victim)} ${wepLabel}!`,
                  });
                  fallenTributeNames.push(victim.name);
                  killCb(victim, `consumed and mutated by a Flood Infection Form Swarm`, null);
                } else if (isFatalHit) {
                  if (faction === 'flood') {
                    sys.haloFloodInfectionCount = (sys.haloFloodInfectionCount ?? 0) + 1;
                  }
                  const deathCause = enemyUsedSplatter
                    ? `splattered by ${targetEnemy.name}`
                    : `gunned down by ${targetEnemy.name}`;
                  fallenTributeNames.push(victim.name);
                  logs.push({
                    id: makeLogId(),
                    category: 'combat',
                    locationId: location,
                    involvedIds: [victim.id],
                    text: enemyUsedSplatter
                      ? `${targetEnemy.name} boosts straight through ${victim.name}${outnumberedText}, splattering ${victim.pronouns === 'he/him' ? 'him' : victim.pronouns === 'she/her' ? 'her' : 'them'} across the ring!`
                      : `${targetEnemy.name} overwhelms ${victim.name}${outnumberedText} during the ${factionLabel} firefight, cutting ${victim.pronouns === 'he/him' ? 'him' : victim.pronouns === 'she/her' ? 'her' : 'them'} down!`,
                  });
                  killCb(victim, deathCause, null);
                } else if (woundCb) {
                  logs.push({
                    id: makeLogId(),
                    category: 'combat',
                    locationId: location,
                    involvedIds: [victim.id],
                    text: enemyUsedSplatter
                      ? `${targetEnemy.name} sideswipes ${victim.name} at high speed${outnumberedText}, bruising and wounding ${victim.name} as the battle rages on!`
                      : `${targetEnemy.name} catches ${victim.name} with a burst of fire${outnumberedText}, wounding ${victim.name} as the battle rages on!`,
                  });
                  woundCb(
                    victim,
                    enemyUsedSplatter
                      ? `a high-speed sideswipe from ${targetEnemy.name}`
                      : `heavy fire from ${targetEnemy.name}`,
                    false
                  );
                }

                if (
                  targetEnemy.def.splashDamage &&
                  !enemyUsedSplatter &&
                  liveTUnits.length > 1 &&
                  woundCb
                ) {
                  const allyUnit = liveTUnits.find((u) => u !== hitUnit && u.lead.alive);
                  if (allyUnit && Math.random() < 0.45) {
                    woundCb(allyUnit.lead, `splash blasts from ${targetEnemy.name}`, false);
                  }
                }
              }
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
    if (enemies.every((e) => !e.alive || e.def.isEngineer)) {
      for (const eng of enemies) {
        if (eng.alive && eng.def.isEngineer) {
          eng.alive = false;
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: location,
            involvedIds: activeParty.map((m) => m.id),
            text: `Left unprotected after its escorts fall, the ${eng.name} bursts apart in a flash of Covenant plasma.`,
          });
        }
      }
    }
  }

  // Persist any newly mutated tribute Combat Forms that survived this firefight so they continue roaming the sector
  for (const en of enemies) {
    if (en.alive && en.infectedFormOrigin) {
      sys.haloInfectedTributeForms!.push(en.infectedFormOrigin);
    }
  }

  // 5. Post-Battle Outcome Summary & Loot Distribution
  const survivors = livingParty.filter((m) => m.alive);
  if (survivors.length > 0 && enemies.every((e) => !e.alive)) {
    for (const s of survivors) {
      ensureHaloTributeState(s).haloEnemiesKilled =
        (s.biomeState?.haloEnemiesKilled ?? 0) + Math.max(1, Math.round(totalTributeKills / survivors.length));
    }

    const lootNotes: string[] = [];
    let remWeapons = [...droppedWeaponIds];
    for (const s of survivors) {
      if (remWeapons.length === 0) break;
      const eq = equipOptimalHaloWeapons(s, remWeapons);
      if (eq.changed) {
        lootNotes.push(`${s.name} equips ${eq.equippedLabel}`);
      }
      remWeapons = eq.droppedIds;
    }

    for (const gId of droppedGrenades) {
      const recipient = survivors.find((s) => (s.biomeState?.haloGrenades?.length ?? 0) < 2) ?? survivors[0];
      if (addHaloGrenade(recipient, gId)) {
        lootNotes.push(`${recipient.name} grabs a ${HALO_GRENADES[gId].name}`);
      }
    }

    if (mythicActive && Math.random() < 0.45) {
      const eqId = rollHaloEquipmentId();
      if (addHaloEquipment(survivors[0], eqId)) {
        lootNotes.push(`${survivors[0].name} salvages ${HALO_EQUIPMENT[eqId].name} [MYTHIC]`);
      }
    }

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
    const uniqueFallen = Array.from(new Set(fallenTributeNames));
    const casualtyClause =
      uniqueFallen.length > 0 ? ` despite losing ${uniqueFallen.join(', ')}` : '';
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: location,
      involvedIds: survivors.map((s) => s.id),
      text: `${survLabel} ${grpVerb(survivors, 'clears', 'clear')} the ${factionLabel} force${casualtyClause}!${lootStr}`,
    });
    rebalanceUnusedHaloVehiclesForTeams(state, logs, makeLogId);
  } else if (survivors.length === 0) {
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: location,
      involvedIds: livingParty.map((m) => m.id),
      text: `The ${factionLabel} force overwhelms and wipes out ${initialPartyNames}.`,
    });
  } else if (survivors.length > 0 && enemies.some((e) => e.alive)) {
    const partialLootNotes: string[] = [];
    if (droppedWeaponIds.length > 0) {
      let remWeapons = [...droppedWeaponIds];
      for (const s of survivors) {
        if (remWeapons.length === 0) break;
        const eq = equipOptimalHaloWeapons(s, remWeapons);
        if (eq.changed) {
          partialLootNotes.push(`${s.name} snatches ${eq.equippedLabel}`);
        }
        remWeapons = eq.droppedIds;
      }
    }
    const partialLootStr =
      partialLootNotes.length > 0 ? ` Before pulling back, ${partialLootNotes.join('; ')}.` : '';
    const remainingNames = enemies.filter((e) => e.alive).map((e) => e.name).join(', ');
    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: location,
      involvedIds: survivors.map((s) => s.id),
      text: `Battered by the drawn-out firefight, ${survivors.map((s) => s.name).join(', ')} ${grpVerb(survivors, 'breaks', 'break')} contact from the remaining ${factionLabel} units (${remainingNames})!${partialLootStr}`,
    });
  }
}

function collectHaloEnemyDrops(
  en: SpawnedHaloEnemy,
  droppedWeaponIds: string[],
  droppedGrenades: HaloGrenadeId[],
  claimableVehicles: { vehicleId: HaloVehicleId; damage: number }[],
  _famineActive = false,
  catchActive = false
): void {
  // Always drop weapons carried by slain random-encounter enemies so tributes can loot upgrades!
  if (en.def.dropsWeapon && en.weaponIds.length > 0) {
    for (const wId of en.weaponIds) {
      if (WEAPONS[wId]) droppedWeaponIds.push(wId);
    }
  }
  const grenMult = catchActive ? 2.0 : 1.0;
  if (en.def.canDropPlasmaGrenade && Math.random() < Math.min(0.85, 0.34 * grenMult)) {
    droppedGrenades.push('halo_plasma_grenade');
  }
  if (en.def.bruteGrenadeTier && Math.random() < Math.min(0.85, 0.36 * grenMult)) {
    const r = Math.random();
    if (en.def.bruteGrenadeTier === 'high' && r < 0.14) {
      droppedGrenades.push('halo_incendiary_grenade');
    } else if (r < 0.42) {
      droppedGrenades.push('halo_plasma_grenade');
    } else {
      droppedGrenades.push('halo_spike_grenade');
    }
  }
  if (en.vehicleDef && (en.vehicleDamage ?? 0) < 3 && Math.random() < 0.24) {
    claimableVehicles.push({
      vehicleId: en.vehicleDef.id,
      damage: Math.min(2, (en.vehicleDamage ?? 0) + 1),
    });
  }
}

// ============================================================================
// 5. PHASE MECHANICS: FLOOD ESCALATION, SHIELDS, EQUIPMENT, DROP PODS & BOSSES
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

  // Dynamic Halo Skull phase twist (tick down active dynamic skull, or rarely trigger a Forerunner Skull Conduit!)
  if ((sys.haloDynamicSkullPhases ?? 0) > 0) {
    sys.haloDynamicSkullPhases = Math.max(0, (sys.haloDynamicSkullPhases ?? 1) - 1);
    if (sys.haloDynamicSkullPhases === 0) {
      sys.haloDynamicSkull = null;
    }
  } else if (state.dayNumber >= 2 && Math.random() < 0.14) {
    const twistPool: HaloSkullId[] = ['grunt_birthday', 'catch', 'mythic', 'thunderstorm', 'famine', 'iwhbyd'];
    const available = twistPool.filter((sk) => !state.config.haloSkulls?.includes(sk));
    if (available.length > 0) {
      const chosen = available[Math.floor(Math.random() * available.length)];
      sys.haloDynamicSkull = chosen;
      sys.haloDynamicSkullPhases = 2;
      const skullMeta = HALO_SKULLS[chosen];
      logs.push({
        id: makeLogId(),
        category: 'arena',
        text: `HALO SKULL ACTIVATED: ${skullMeta.name.toUpperCase()}! A hidden Forerunner Skull plinth chimes across Installation 04 (${skullMeta.tagline}) for the next 2 phases!`,
      });
    }
  }

  const blackEyeActive = hasHaloSkull(state, 'black_eye');
  const famineActive = hasHaloSkull(state, 'famine');
  const catchActive = hasHaloSkull(state, 'catch');
  const mythicActive = hasHaloSkull(state, 'mythic');
  const ironActive = hasHaloSkull(state, 'iron');

  // 0. Sanitize Dual-Wield invariant & hand off unused vehicles to teammates who will use them!
  for (const t of living) sanitizeHaloDualWield(t);
  rebalanceUnusedHaloVehiclesForTeams(state, logs, makeLogId);

  // 0a. Rare UNSC Pelican / ODST Orbital Supply Drop (heavy UNSC ordnance, equipment & Overshields — uses existing armor tiers only!)
  if (state.dayNumber >= 2 && living.length >= 4 && Math.random() < (famineActive ? 0.08 : 0.16)) {
    const occupiedLocs = Array.from(new Set(living.map((t) => t.location)));
    const dropLoc = occupiedLocs[Math.floor(Math.random() * occupiedLocs.length)];
    const locals = living.filter((t) => t.alive && t.location === dropLoc);
    if (locals.length > 0) {
      const claimer = [...locals].sort(
        (a, b) => (b.dex + b.str + Math.random() * 4) - (a.dex + a.str + Math.random() * 4)
      )[0];
      const heavyUnscPool = [
        'halo_spartan_laser',
        'halo_rocket_launcher',
        'halo_sniper_rifle',
        'halo_shotgun',
        'halo_battle_rifle',
        'halo_dmr',
      ].filter((id) => Boolean(WEAPONS[id]));
      const chosenWep =
        heavyUnscPool.length > 0
          ? heavyUnscPool[Math.floor(Math.random() * heavyUnscPool.length)]
          : rollHaloWeaponId();
      const eqRes = equipOptimalHaloWeapons(claimer, [chosenWep]);
      const drops: string[] = [];
      if (eqRes.changed) drops.push(`claims ${eqRes.equippedLabel}`);
      if (Math.random() < 0.5) {
        const eqPool: HaloEquipmentId[] = ['bubble_shield', 'regenerator', 'power_drain', 'jetpack'];
        const eqPick = eqPool[Math.floor(Math.random() * eqPool.length)];
        if (addHaloEquipment(claimer, eqPick)) {
          drops.push(`packs a ${HALO_EQUIPMENT[eqPick].name}`);
        }
      } else if (!ensureHaloTributeState(claimer).haloOvershield) {
        ensureHaloTributeState(claimer).haloOvershield = true;
        drops.push('activates a UNSC Overshield module');
      }
      if (drops.length > 0) {
        logs.push({
          id: makeLogId(),
          category: 'supply',
          locationId: dropLoc,
          involvedIds: [claimer.id],
          text: `PELICAN / ODST ORBITAL DROP! Thrusters roar overhead as a heavy UNSC drop-pod slams into the sector—${claimer.name} breaches the canister first and ${drops.join(' and ')}!`,
        });
      }
    }
  }

  // 0b. Flood Outbreak Escalation Stage Transitions (Night 6 Flood -> Night 7 Sentinels -> Day 10+ Escalation)
  const prevStage = sys.haloFloodOutbreakStage ?? 0;
  const stage = getHaloFloodOutbreakStage(state);
  if (stage > prevStage) {
    sys.haloFloodOutbreakStage = stage;
    const stageBanner =
      stage === 1
        ? `FLOOD CONTAINMENT BREACH! Sealed Forerunner vaults crack open across Installation 04—early Flood forms have begun emerging into the ring!`
        : stage === 2
        ? `SENTINEL CONTAINMENT PROTOCOL! Forerunner Sentinels have begun deploying to sterilize the spreading Flood infestation!`
        : `PARASITE ESCALATION! Flood swarms now rival Covenant forces across Installation 04 and will continue surging each day and night!`;
    logs.push({
      id: makeLogId(),
      category: 'arena',
      text: stageBanner,
    });
  }

  // 1. Spartan MJOLNIR Energy Shield Recharge + Active Camo decay + Regenerator Equipment Auto-Use!
  for (const t of living) {
    const bs = ensureHaloTributeState(t);
    if (t.armorId === 'halo_mjolnir_plate') {
      if (bs.energyShieldUp === undefined) bs.energyShieldUp = true;
      else if (!bs.energyShieldUp && !blackEyeActive && Math.random() < 0.8) {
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

    // Regenerator Equipment auto-triggers if bearer or a same-sector teammate has critical wounds!
    if ((bs.haloEquipment ?? []).includes('regenerator')) {
      const woundedSquad = living.filter(
        (m) =>
          m.alive &&
          m.location === t.location &&
          (m.id === t.id || (t.teamId && m.teamId === t.teamId)) &&
          m.criticalInjuries.length > 0
      );
      if (woundedSquad.length > 0 && consumeHaloEquipment(t, 'regenerator')) {
        const healedNames: string[] = [];
        for (const ws of woundedSquad.slice(0, 2)) {
          ws.criticalInjuries.shift();
          if (ws.armorId === 'halo_mjolnir_plate') {
            ensureHaloTributeState(ws).energyShieldUp = true;
          }
          healedNames.push(ws.name);
        }
        logs.push({
          id: makeLogId(),
          category: 'supply',
          locationId: t.location,
          involvedIds: [t.id, ...woundedSquad.slice(0, 2).map((w) => w.id)],
          text: `REGENERATOR DEPLOYED! ${t.name} tosses down a glowing green Forerunner Regenerator field, rapidly knitting wounds for ${healedNames.join(' & ')}!`,
        });
      }
    }
  }

  // 2. UNSC Drop Pods & Weapon Ordnance Drops (tuned down now that tributes start with UNSC uniform & combat knife)
  const dropPodChance = famineActive ? 0.26 : 0.52;
  if (Math.random() < dropPodChance) {
    // Pick an occupied sector so tributes actually scramble for the Drop Pod!
    const occupiedLocs = Array.from(new Set(living.map((t) => t.location)));
    const podLoc = occupiedLocs[Math.floor(Math.random() * occupiedLocs.length)];
    const localTributes = living.filter((t) => t.alive && t.location === podLoc);
    if (localTributes.length > 0) {
      // Pick best scavenger (or highest combat/dex scramble winner if multiple rivals present)
      const winner = [...localTributes].sort(
        (a, b) => (b.dex + b.str + Math.random() * 4) - (a.dex + a.str + Math.random() * 4)
      )[0];
      const winSquad = winner.teamId
        ? localTributes.filter((m) => m.teamId === winner.teamId)
        : [winner];
      const rivalPresent = localTributes.some((m) => !winSquad.includes(m));

      const podContents: string[] = [];
      // Weapon ordnance (guarantees unarmed/low-tier tributes gear up!)
      const wep1 = rollHaloWeaponId();
      const wep2 = Math.random() < 0.25 ? rollHaloWeaponId() : null;
      const wepPool = wep2 ? [wep1, wep2] : [wep1];
      let rem = [...wepPool];
      for (const m of winSquad) {
        if (rem.length === 0) break;
        const eq = equipOptimalHaloWeapons(m, rem);
        if (eq.changed) podContents.push(`${m.name} equips ${eq.equippedLabel}`);
        rem = eq.droppedIds;
      }

      // Armor drop (follows Marine > ODST > Spartan rarity curve!)
      if (Math.random() < 0.62) {
        const armId = rollHaloArmorId();
        const armDef = HALO_ARMOR_META[armId];
        const armTarget =
          winSquad.find((m) => (ARMORS[m.armorId]?.tier ?? 0) < (armDef?.tier ?? 0)) ?? winner;
        if (armDef && armDef.tier > (ARMORS[armTarget.armorId]?.tier ?? 0)) {
          armTarget.armorId = armId;
          if (armDef.grantsEnergyShield) ensureHaloTributeState(armTarget).energyShieldUp = true;
          podContents.push(`${armTarget.name} dons ${armDef.name}`);
        }
      }

      // Grenades (Catch Skull doubles drop!)
      const grenCount = catchActive ? 2 : Math.random() < 0.72 ? 1 : 0;
      for (let gi = 0; gi < grenCount; gi++) {
        const gId = rollHaloGrenadeId();
        const gTarget = winSquad.find((m) => (m.biomeState?.haloGrenades?.length ?? 0) < 2) ?? winner;
        if (addHaloGrenade(gTarget, gId)) {
          podContents.push(`${gTarget.name} pockets a ${HALO_GRENADES[gId].name}`);
        }
      }

      // Single-Use Equipment (Bubble Shield, Regenerator, Power Drain, Jetpack)
      if (Math.random() < 0.65) {
        const eqId = rollHaloEquipmentId();
        const eqTarget = winSquad.find((m) => (m.biomeState?.haloEquipment?.length ?? 0) < 2) ?? winner;
        if (addHaloEquipment(eqTarget, eqId)) {
          podContents.push(`${eqTarget.name} secures ${HALO_EQUIPMENT[eqId].name}`);
        }
      }

      if (podContents.length > 0) {
        const squadNames = winSquad.map((m) => m.name).join(' & ');
        logs.push({
          id: makeLogId(),
          category: 'supply',
          locationId: podLoc,
          involvedIds: winSquad.map((m) => m.id),
          text: `UNSC ORDNANCE DROP POD! A smoking Pelican drop pod slams into the sector${rivalPresent ? '—sparking a furious scramble won by ' : ', cracked open by '}${squadNames}: ${podContents.join('; ')}.`,
        });
      }
    }
  }

  // 3. Forerunner Power-Up Pedestals & Tactical Equipment Caches
  if (Math.random() < (famineActive ? 0.22 : 0.44)) {
    const lucky = living[Math.floor(Math.random() * living.length)];
    const bs = ensureHaloTributeState(lucky);
    const podRoll = Math.random();
    if (podRoll < 0.24 && !bs.haloOvershield) {
      bs.haloOvershield = true;
      logs.push({
        id: makeLogId(),
        category: 'supply',
        locationId: lucky.location,
        involvedIds: [lucky.id],
        text: `FORERUNNER POWER-UP! ${lucky.name} activates a glowing teal Overshield pedestal (+4 Combat Score & lethal-blow buffer)!`,
      });
    } else if (podRoll < 0.44 && (bs.haloActiveCamoTurns ?? 0) <= 0) {
      bs.haloActiveCamoTurns = 3;
      logs.push({
        id: makeLogId(),
        category: 'supply',
        locationId: lucky.location,
        involvedIds: [lucky.id],
        text: `ACTIVE CAMO! ${lucky.name} claims a Forerunner Active Camo prism, turning translucent for 3 phases!`,
      });
    } else if (podRoll < 0.74) {
      const eqId = rollHaloEquipmentId();
      if (addHaloEquipment(lucky, eqId)) {
        logs.push({
          id: makeLogId(),
          category: 'supply',
          locationId: lucky.location,
          involvedIds: [lucky.id],
          text: `HALO EQUIPMENT CACHE! ${lucky.name} recovers a deployable ${HALO_EQUIPMENT[eqId].name} (${HALO_EQUIPMENT[eqId].description}).`,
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

  // 4. Very rare Halo Vehicle salvage spawns (strictly capped so vehicles stay special!)
  const maxActiveHaloVehicles = Math.max(2, Math.min(4, Math.ceil(living.length / 26)));
  if (
    getActiveHaloVehicleCount(state) < maxActiveHaloVehicles &&
    Math.random() < (famineActive ? 0.035 : 0.065)
  ) {
    const candidate = living[Math.floor(Math.random() * living.length)];
    const teamMembers = candidate.teamId
      ? living.filter((m) => m.teamId === candidate.teamId && m.location === candidate.location)
      : [candidate];
    const rolledVehId = rollHaloVehicleIdWithGearBalance(state);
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

  // 5. Rare Halo Boss Spawning (Day 2+, max 1 active boss at a time; Guilty Spark gated behind Night 7+ Sentinels!)
  const activeBosses = sys.haloActiveBosses!.filter((b) => b.alive);
  if (activeBosses.length === 0 && state.dayNumber >= 2 && Math.random() < (isNight ? 0.16 : 0.25)) {
    const allBossIds = Object.keys(HALO_BOSSES) as HaloBossDef['id'][];
    const unspawned = allBossIds.filter(
      (id) => !sys.haloSpawnedBossIds!.includes(id) && (stage >= 2 || id !== 'guilty_spark')
    );
    if (unspawned.length > 0) {
      const chosenId = unspawned[Math.floor(Math.random() * unspawned.length)];
      const bossDef = HALO_BOSSES[chosenId];
      const prefLocs = getHaloBossPreferredSectors(chosenId);
      const spawnLoc = prefLocs[Math.floor(Math.random() * prefLocs.length)];
      const baseHp = bossDef.combatScore >= 32 ? 3 : 2;
      const bossInst: HaloActiveBoss = {
        uid: nextHaloUid('hboss'),
        bossId: chosenId,
        name: bossDef.name,
        location: spawnLoc,
        combatScore: bossDef.combatScore + (mythicActive ? 4 : 0),
        alive: true,
        hp: baseHp + (mythicActive ? 1 : 0),
        maxHp: baseHp + (mythicActive ? 1 : 0),
      };
      sys.haloActiveBosses!.push(bossInst);
      sys.haloSpawnedBossIds!.push(chosenId);
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: spawnLoc,
        text: `HALO BOSS DEPLOYED! ${bossDef.name} (${bossDef.title} · Combat Score ${bossInst.combatScore}${mythicActive ? ' [MYTHIC]' : ''}) descends onto the arena! ${bossDef.description}`,
      });
    }
  }

  // 6. Active Boss Roaming & Sector Clashes!
  for (const boss of sys.haloActiveBosses!) {
    if (!boss.alive) continue;
    const bossDef = HALO_BOSSES[boss.bossId];
    if (Math.random() < 0.45) {
      boss.location = ALL_LOCATIONS[Math.floor(Math.random() * ALL_LOCATIONS.length)];
    }

    const localTributes = living.filter((t) => t.alive && t.location === boss.location);
    if (localTributes.length === 0) continue;

    const lead = localTributes[Math.floor(Math.random() * localTributes.length)];
    const squad = lead.teamId
      ? localTributes.filter((m) => m.teamId === lead.teamId)
      : [lead];

    const activeSquadUnits = collapsePartyHaloVehicleUnits(state, squad);
    const activeVehMember = activeSquadUnits.find((m) => isTributeFightingInHaloVehicle(state, m));
    const vehWrap = activeVehMember ? getTributeHaloVehicle(state, activeVehMember) : null;
    const vehEval = vehWrap ? computeHaloVehicleCombatScore(state, vehWrap.instance, false) : null;
    logHaloVehicleFootOptOuts(state, squad, logs, makeLogId);

    let squadScore = 0;
    for (let i = 0; i < activeSquadUnits.length; i++) {
      const m = activeSquadUnits[i];
      let sc = 0;
      const mVeh = isTributeFightingInHaloVehicle(state, m) ? getTributeHaloVehicle(state, m) : null;
      const mEval = mVeh ? computeHaloVehicleCombatScore(state, mVeh.instance, false) : null;
      if (mEval?.canFightInVehicle && mEval.def) {
        sc = mEval.vehicleScore;
        if (bossDef.flying && mEval.def.goodAgainstFlyingVehicles) sc += 4;
        else if (bossDef.isVehicleBoss && mEval.def.goodAgainstVehicles) sc += 4;
      } else {
        const loadout = getHaloLoadoutFlags(m);
        sc = getHaloFootCombatScore(m);
        if (bossDef.flying && loadout.allCloseRange) sc = 0;
        else if (bossDef.flying && loadout.goodAgainstFlyingVehicles) sc += 4;
        else if (bossDef.isVehicleBoss && loadout.goodAgainstVehicles) sc += 4;
      }
      squadScore += i === 0 ? sc : sc * 0.6;
    }

    const evadeProb = ironActive
      ? lead.courage === 'brave'
        ? 0.18
        : 0.35
      : lead.courage === 'brave'
      ? 0.35
      : 0.7;
    if (squadScore < boss.combatScore - 8 && Math.random() < evadeProb) {
      logs.push({
        id: makeLogId(),
        category: 'arena',
        locationId: boss.location,
        involvedIds: squad.map((s) => s.id),
        text: `${squad.map((s) => s.name).join(', ')} ${grpVerb(squad, 'ducks', 'duck')} into Forerunner cover as ${boss.name} sweeps the sector!`,
      });
      continue;
    }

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
      const victimUnit = activeSquadUnits[Math.floor(Math.random() * activeSquadUnits.length)];
      const victimVeh = isTributeFightingInHaloVehicle(state, victimUnit)
        ? getTributeHaloVehicle(state, victimUnit)
        : vehWrap && vehEval?.canFightInVehicle
        ? vehWrap
        : null;
      if (victimVeh) {
        applyHaloVehicleDamage(
          state,
          victimVeh.instance,
          2,
          true,
          boss.name,
          logs,
          makeLogId,
          killCb
        );
      } else {
        const victim = victimUnit;
        if (canTributeUseHaloGrenadeOrEquipmentInCombat(state, victim) && consumeHaloEquipment(victim, 'bubble_shield')) {
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: boss.location,
            involvedIds: squad.map((s) => s.id),
            text: `BUBBLE SHIELD! ${victim.name} drops a Bubble Shield right as ${boss.name} fires, deflecting the lethal boss barrage!`,
          });
        } else if (canTributeUseHaloGrenadeOrEquipmentInCombat(state, victim) && consumeHaloEquipment(victim, 'jetpack')) {
          logs.push({
            id: makeLogId(),
            category: 'combat',
            locationId: boss.location,
            involvedIds: [victim.id],
            text: `JETPACK ESCAPE! ${victim.name} blasts skyward with ${poss(victim)} Jetpack, dodging ${boss.name}'s devastating strike!`,
          });
        } else {
          const shieldRes = tryConsumeHaloShieldProtection(
            victim,
            true,
            boss.name,
            logs,
            makeLogId,
            state
          );
          if (!shieldRes.absorbed) {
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
    recordRandomEnemyKill(m, `${bossDef.name} (Boss)`, 1);
  }

  let dropSummary = '';
  if (boss.bossId === 'tartarus') {
    const bestStr = [...squad].sort((a, b) => b.str - a.str)[0] ?? lead;
    equipOptimalHaloWeapons(bestStr, ['halo_fist_of_rukt']);
    dropSummary = `${bestStr.name} claims Tartarus's legendary Fist of Rukt (Tier 16 Gravity Hammer)!`;
  } else if (boss.bossId === 'elite_spartan_killer') {
    equipOptimalHaloWeapons(lead, ['halo_energy_sword', 'halo_energy_sword']);
    dropSummary = `${lead.name} claims the Elite Spartan Killer's Dual Energy Swords!`;
  } else if (boss.bossId === 'phantom' || boss.bossId === 'scarab') {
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
    for (const wId of rem.slice(0, 8)) {
      state.cornucopiaWeapons.push(wId);
    }
    dropSummary = `The wreckage rains ${count} Covenant weapons across the field${upgrades.length ? ` (${upgrades.join(', ')})` : ''}!`;
  } else if (boss.bossId === 'guilty_spark') {
    equipOptimalHaloWeapons(lead, ['halo_eliminator_beam']);
    ensureHaloTributeState(lead).haloOvershield = true;
    dropSummary = `${lead.name} salvages an Eliminator Beam & Forerunner Overshield Core!`;
  } else if (boss.bossId === 'prophet_of_regret') {
    equipOptimalHaloWeapons(lead, ['halo_energy_sword', 'halo_plasma_rifle']);
    addHaloGrenade(lead, 'halo_plasma_grenade');
    addHaloGrenade(lead, 'halo_plasma_grenade');
    dropSummary = `${lead.name} loots Regret's Honor Guard Energy Sword, Plasma Rifle & 2 Plasma Grenades!`;
  }

  if (hasHaloSkull(state, 'mythic')) {
    const eqId = rollHaloEquipmentId();
    addHaloEquipment(lead, eqId);
    ensureHaloTributeState(lead).haloOvershield = true;
    dropSummary += ` [MYTHIC BONUS: ${lead.name} also gains ${HALO_EQUIPMENT[eqId].name} & Overshield!]`;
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
// 6. PVP EQUIPMENT, GRENADE SPLASH / MULTI-KILL & VEHICLE SPLATTER / HIJACK HOOK
// ============================================================================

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
  for (const m of [...sideA, ...sideB]) {
    if (m.alive) sanitizeHaloDualWield(m);
  }

  // Announce explicitly when any combatant owns a vehicle but opts to fight on foot with stronger weapons!
  logHaloVehicleFootOptOuts(state, [...sideA, ...sideB], logs, makeLogId);

  const catchActive = hasHaloSkull(state, 'catch');
  const ironActive = hasHaloSkull(state, 'iron');

  // 1. Power Drain Equipment Exchange (strips Spartan Energy Shields / Overshields & EMP-stalls vehicles!)
  // Drivers & Gunners cannot use equipment while fighting inside a vehicle; only foot fighters & Passengers can!
  const tryPowerDrain = (attackers: TributeState[], defenders: TributeState[]) => {
    const aliveAtt = attackers.filter((a) => a.alive);
    const aliveDef = defenders.filter((d) => d.alive);
    if (aliveAtt.length === 0 || aliveDef.length === 0) return;

    const pdHolder = aliveAtt.find(
      (a) =>
        canTributeUseHaloGrenadeOrEquipmentInCombat(state, a) &&
        (a.biomeState?.haloEquipment ?? []).includes('power_drain')
    );
    if (!pdHolder) return;

    const shieldedDefs = aliveDef.filter(
      (d) =>
        !isTributeFightingInHaloVehicle(state, d) &&
        (d.biomeState?.haloOvershield ||
          (d.armorId === 'halo_mjolnir_plate' && d.biomeState?.energyShieldUp !== false))
    );
    const defVeh = aliveDef
      .map((d) => getTributeHaloVehicle(state, d))
      .find((vh) => vh && !vh.instance.destroyed && computeHaloVehicleCombatScore(state, vh.instance, false).canFightInVehicle);
    if (shieldedDefs.length === 0 && !defVeh) return;

    if (consumeHaloEquipment(pdHolder, 'power_drain')) {
      const effects: string[] = [];
      for (const sd of shieldedDefs) {
        const bs = ensureHaloTributeState(sd);
        bs.haloOvershield = false;
        bs.energyShieldUp = false;
        effects.push(`strips ${sd.name}'s shields`);
      }
      if (defVeh) {
        applyHaloVehicleDamage(
          state,
          defVeh.instance,
          1,
          false,
          `${pdHolder.name}'s Power Drain`,
          logs,
          makeLogId,
          killCb,
          woundCb
        );
        effects.push(`EMP-jolts the ${defVeh.def.name}`);
      }
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: pdHolder.location,
        involvedIds: [pdHolder.id, ...aliveDef.map((d) => d.id)],
        text: `POWER DRAIN! ${pdHolder.name} hurls a Power Drain field—${effects.join(' and ')}!`,
      });
    }
  };

  tryPowerDrain(sideA, sideB);
  tryPowerDrain(sideB, sideA);

  // 2. PvP Splash Grenade Exchange (only foot fighters & vehicle Passengers can throw; Drivers & Gunners blocked!)
  const trySideGrenade = (attackers: TributeState[], defenders: TributeState[]) => {
    const aliveAtt = attackers.filter((a) => a.alive);
    const aliveDef = defenders.filter((d) => d.alive);
    if (aliveAtt.length === 0 || aliveDef.length === 0) return;

    const thrower = aliveAtt.find(
      (a) =>
        canTributeUseHaloGrenadeOrEquipmentInCombat(state, a) &&
        (a.biomeState?.haloGrenades?.length ?? 0) > 0 &&
        !(a.biomeState?.haloOffhandWeaponId && canDualWieldPair(a.weaponId, a.biomeState.haloOffhandWeaponId))
    );
    const throwChance = catchActive ? 0.9 : 0.64;
    if (!thrower || Math.random() >= throwChance) return;

    const gren = popBestUsableGrenade(thrower);
    if (!gren) return;

    // Defender Bubble Shield intercepts the entire grenade blast (only foot fighters & Passengers can deploy)!
    const bubbleDef = aliveDef.find(
      (d) =>
        canTributeUseHaloGrenadeOrEquipmentInCombat(state, d) &&
        (d.biomeState?.haloEquipment ?? []).includes('bubble_shield')
    );
    if (bubbleDef && consumeHaloEquipment(bubbleDef, 'bubble_shield')) {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: thrower.location,
        involvedIds: [thrower.id, bubbleDef.id],
        text: `BUBBLE SHIELD BLOCK! ${thrower.name} lobs a ${gren.def.name}, but ${bubbleDef.name} slams down a Bubble Shield that absorbs the entire blast!`,
      });
      return;
    }

    // If defenders are actively riding inside a vehicle, the grenade blasts the vehicle hull instead of flaring personal shields!
    const targetVehWrap = aliveDef
      .map((d) => getTributeHaloVehicle(state, d))
      .find((vh) => vh && !vh.instance.destroyed && computeHaloVehicleCombatScore(state, vh.instance, false).canFightInVehicle);
    if (targetVehWrap) {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: thrower.location,
        involvedIds: [thrower.id, ...targetVehWrap.instance.crewIds],
        text: `GRENADE OUT! ${thrower.name} hurls a ${gren.def.name} straight at the enemy ${targetVehWrap.def.name}!`,
      });
      applyHaloVehicleDamage(
        state,
        targetVehWrap.instance,
        gren.def.goodAgainstVehicles ? 2 : 1,
        false,
        `${thrower.name}'s ${gren.def.name}`,
        logs,
        makeLogId,
        killCb,
        woundCb
      );
      return;
    }

    const throwPower = Math.max(thrower.str, thrower.dex) + gren.def.tier + 3;
    const targets = aliveDef.slice(0, Math.min(3, aliveDef.length));
    const killed: string[] = [];
    const injured: string[] = [];
    const shieldPopped: string[] = [];

    for (const def of targets) {
      const defScore = getHaloFootCombatScore(def);
      const roll = throwPower + (Math.random() * 8 - 3);
      const killThresh = defScore + (ironActive ? -0.5 : 1);
      if (roll >= killThresh) {
        const shieldRes = tryConsumeHaloShieldProtection(
          def,
          gren.id === 'halo_plasma_grenade',
          `${thrower.name}'s ${gren.def.name}`,
          logs,
          makeLogId,
          state
        );
        if (shieldRes.absorbed) {
          shieldPopped.push(def.name);
          if (shieldRes.plasmaBreakWound && woundCb) {
            woundCb(def, `plasma burns from ${thrower.name}'s ${gren.def.name}`, false);
          }
        } else {
          killed.push(def.name);
          killCb(def, `blown apart by ${thrower.name}'s ${gren.def.name}`, thrower.id);
        }
      } else if (roll >= defScore - 5) {
        injured.push(def.name);
        if (woundCb) {
          woundCb(def, `shrapnel from ${thrower.name}'s ${gren.def.name}`, false);
        }
      }
    }

    // Guarantee grenade impact: never emit an empty whiff if targets weren't shielded
    if (killed.length === 0 && injured.length === 0 && shieldPopped.length === 0 && targets.length > 0) {
      const fallbackDef = targets[0];
      injured.push(fallbackDef.name);
      if (woundCb) {
        woundCb(fallbackDef, `concussive blast from ${thrower.name}'s ${gren.def.name}`, false);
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
    if (shieldPopped.length > 0) resParts.push(`shattering ${shieldPopped.join(', ')}'s shields`);

    logs.push({
      id: makeLogId(),
      category: 'combat',
      locationId: thrower.location,
      involvedIds: [thrower.id, ...targets.map((d) => d.id)],
      text: `GRENADE OUT! ${thrower.name} lobs a ${gren.def.name} into the fight, ${resParts.join(' and ')}!${ffNote}`,
    });
  };

  trySideGrenade(sideA, sideB);
  trySideGrenade(sideB, sideA);

  // 3. Active PvP Vehicle Splatter / Cannon Opening Salvo (with explicit Vehicle Kill Attribution!)
  const tryVehicleSalvo = (attackers: TributeState[], defenders: TributeState[]) => {
    const aliveAtt = attackers.filter((a) => a.alive);
    const aliveDef = defenders.filter((d) => d.alive);
    if (aliveAtt.length === 0 || aliveDef.length === 0) return;

    const attVehWrap = aliveAtt
      .map((a) => getTributeHaloVehicle(state, a))
      .find((vh) => vh && !vh.instance.destroyed && computeHaloVehicleCombatScore(state, vh.instance, false).canFightInVehicle);
    if (!attVehWrap || attVehWrap.instance.destroyed) return;
    const attVehEval = computeHaloVehicleCombatScore(state, attVehWrap.instance, false);
    if (!attVehEval.canFightInVehicle || !attVehEval.def) return;
    if (Math.random() >= 0.52) return;

    const driver = getHaloVehicleCrewRoles(state, attVehWrap.instance)[0]?.tribute ?? attVehEval.crew[0] ?? aliveAtt[0];
    const target = aliveDef[Math.floor(Math.random() * aliveDef.length)];

    // If the target is ALSO inside a combat-active vehicle, clash vehicle-vs-vehicle (hull damage, no personal shield flare!)
    const targetVehWrap = getTributeHaloVehicle(state, target);
    const targetVehEval = targetVehWrap ? computeHaloVehicleCombatScore(state, targetVehWrap.instance, false) : null;
    if (targetVehWrap && targetVehEval?.canFightInVehicle) {
      const attRoll = attVehEval.vehicleScore + (Math.random() * 6 - 2);
      const defVehRoll = targetVehEval.vehicleScore + (Math.random() * 6 - 3);
      if (attRoll >= defVehRoll) {
        applyHaloVehicleDamage(
          state,
          targetVehWrap.instance,
          1,
          false,
          `${driver.name}'s ${attVehEval.def.name}`,
          logs,
          makeLogId,
          killCb,
          woundCb
        );
      }
      return;
    }

    // Jetpack dodges a vehicle splatter/salvo (foot fighters & Passengers only)!
    if (canTributeUseHaloGrenadeOrEquipmentInCombat(state, target) && consumeHaloEquipment(target, 'jetpack')) {
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: driver.location,
        involvedIds: [driver.id, target.id],
        text: `JETPACK DODGE! ${driver.name} charges in the ${attVehEval.def.name}, but ${target.name} rockets skyward with ${poss(target)} Jetpack!`,
      });
      return;
    }

    const vehRoll = attVehEval.vehicleScore + (Math.random() * 6 - 2);
    const defRoll = getHaloFootCombatScore(target) + (Math.random() * 6 - 3);
    const firingMongoosePassenger =
      attVehEval.def.id === 'mongoose' ? getHaloMongooseFiringPassenger(attVehEval.crew) : null;
    const isDriverOnlyMongoose =
      attVehEval.def.id === 'mongoose' && !firingMongoosePassenger;
    const isSplatter =
      attVehEval.def.canSplatter && (isDriverOnlyMongoose || Math.random() < 0.12);
    const verbCause = isSplatter
      ? `splattered by ${driver.name}'s ${attVehEval.def.name}`
      : firingMongoosePassenger
      ? `gunned down by ${firingMongoosePassenger.name} from the back of ${driver.name}'s Mongoose`
      : attVehEval.def.id === 'wraith'
      ? `obliterated by ${driver.name}'s Wraith plasma mortar`
      : attVehEval.def.id === 'scorpion'
      ? `blown apart by ${driver.name}'s Scorpion tank shell`
      : `gunned down by ${driver.name}'s ${attVehEval.def.name}`;

    if (vehRoll >= defRoll + 2) {
      const shieldRes = tryConsumeHaloShieldProtection(
        target,
        !isSplatter &&
          (attVehEval.def.id === 'wraith' ||
            attVehEval.def.id === 'ghost' ||
            attVehEval.def.id === 'banshee'),
        `${driver.name}'s ${attVehEval.def.name}`,
        logs,
        makeLogId,
        state
      );
      if (!shieldRes.absorbed) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          locationId: driver.location,
          involvedIds: [
            driver.id,
            target.id,
            ...(firingMongoosePassenger ? [firingMongoosePassenger.id] : []),
          ],
          text: isSplatter
            ? `PVP VEHICLE SPLATTER! ${driver.name} slams the ${attVehEval.def.name} at full boost straight through ${target.name}!`
            : firingMongoosePassenger
            ? `VEHICLE DRIVE-BY! ${driver.name} whips the Mongoose past as ${firingMongoosePassenger.name} cuts ${target.name} down with ${poss(firingMongoosePassenger)} ${WEAPONS[firingMongoosePassenger.weaponId]?.name ?? 'weapon'}!`
            : `VEHICLE SALVO! ${driver.name} unleashes the ${attVehEval.def.name}'s heavy weapons, annihilating ${target.name}!`,
        });
        killCb(target, verbCause, firingMongoosePassenger && !isSplatter ? firingMongoosePassenger.id : driver.id);
      }
    } else if (vehRoll >= defRoll - 3 && woundCb) {
      woundCb(
        target,
        isSplatter
          ? `a high-speed sideswipe from ${driver.name}'s ${attVehEval.def.name}`
          : firingMongoosePassenger
          ? `drive-by fire from ${firingMongoosePassenger.name} aboard ${driver.name}'s Mongoose`
          : `heavy fire from ${driver.name}'s ${attVehEval.def.name}`,
        false
      );
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: driver.location,
        involvedIds: [
          driver.id,
          target.id,
          ...(firingMongoosePassenger ? [firingMongoosePassenger.id] : []),
        ],
        text: isSplatter
          ? `${driver.name} clips ${target.name} with a boosted pass of the ${attVehEval.def.name}, leaving ${target.name} bruised and wounded!`
          : firingMongoosePassenger
          ? `${driver.name} drifts the Mongoose past while ${firingMongoosePassenger.name} rakes ${target.name} with ${poss(firingMongoosePassenger)} ${WEAPONS[firingMongoosePassenger.weaponId]?.name ?? 'weapon'}, leaving ${target.name} wounded!`
          : `${driver.name} rakes ${target.name} with fire from the ${attVehEval.def.name}, leaving ${target.name} wounded!`,
      });
    } else if (getHaloLoadoutFlags(target).goodAgainstVehicles) {
      // Anti-vehicle counter-fire damages the attacker's vehicle!
      applyHaloVehicleDamage(
        state,
        attVehWrap.instance,
        1,
        false,
        `${target.name}'s anti-vehicle fire`,
        logs,
        makeLogId,
        killCb,
        woundCb
      );
    }
  };

  tryVehicleSalvo(sideA, sideB);
  tryVehicleSalvo(sideB, sideA);

  // 4. Check PvP Vehicle Hijack / EMP!
  const tryHijackSide = (attackers: TributeState[], defenders: TributeState[]) => {
    const aliveAtt = attackers.filter((a) => a.alive);
    const aliveDef = defenders.filter((d) => d.alive);
    if (aliveAtt.length === 0 || aliveDef.length === 0) return;

    const defVehWrap = getTributeHaloVehicle(state, aliveDef[0]);
    if (!defVehWrap || defVehWrap.instance.destroyed) return;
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
 * Called after a Halo PvP tribute kills another tribute: loots dual-wield / superior weapons,
 * grenades, equipment, damaged/intact vehicles, and triggers Black Eye Skull melee recharge!
 */
export function handleHaloPvpPostKillLoot(
  state: EngineState,
  killer: TributeState,
  victim: TributeState,
  logs: LogEntry[],
  makeLogId: () => string
): void {
  if (state.config.arenaThemeId !== 'halo_ring') return;
  sanitizeHaloDualWield(killer);

  // Black Eye Skull: Spartan melee PvP kill immediately recharges MJOLNIR Energy Shield!
  if (
    hasHaloSkull(state, 'black_eye') &&
    killer.armorId === 'halo_mjolnir_plate' &&
    getHaloLoadoutFlags(killer).allCloseRange
  ) {
    const kbs = ensureHaloTributeState(killer);
    if (!kbs.energyShieldUp) {
      kbs.energyShieldUp = true;
      logs.push({
        id: makeLogId(),
        category: 'combat',
        locationId: killer.location,
        involvedIds: [killer.id],
        text: `BLACK EYE! ${killer.name}'s melee execution of ${victim.name} instantly recharges ${poss(killer)} MJOLNIR Energy Shield!`,
      });
    }
  }

  const vbs = victim.biomeState;
  if (!vbs) return;

  // Loot victim's primary & offhand weapons (optimizes single OR dual-wield!)
  const lootWeapons: string[] = [];
  if (victim.weaponId && victim.weaponId !== 'fists') lootWeapons.push(victim.weaponId);
  if (vbs.haloOffhandWeaponId) {
    lootWeapons.push(vbs.haloOffhandWeaponId);
    vbs.haloOffhandWeaponId = null;
  }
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
      rebalanceUnusedHaloVehiclesForTeams(state, logs, makeLogId);
    }
  }

  // Loot victim's grenades
  if (vbs.haloGrenades && vbs.haloGrenades.length > 0) {
    for (const g of vbs.haloGrenades) {
      addHaloGrenade(killer, g as HaloGrenadeId);
    }
    vbs.haloGrenades = [];
  }

  // Loot victim's Halo Equipment
  if (vbs.haloEquipment && vbs.haloEquipment.length > 0) {
    for (const eqId of vbs.haloEquipment) {
      addHaloEquipment(killer, eqId);
    }
    vbs.haloEquipment = [];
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
          vInst.destroyed = true;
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

