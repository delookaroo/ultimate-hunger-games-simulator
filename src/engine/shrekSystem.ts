import {
  ARMORS,
  ArenaBiomeSystemState,
  BiomeMapEntity,
  BiomeMapOverlayState,
  BiomeSectorOverlay,
  BiomeTributeState,
  BiomeUniqueItemBadge,
  EngineState,
  LocationId,
  LogEntry,
  TributeState,
  WEAPONS,
} from './types';
import { getArenaTheme } from './arenaThemes';
import { isCriticallyIncapacitated } from './injuriesAndNeeds';

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

export type ShrekSidekickName =
  | 'Donkey'
  | 'Puss in Boots'
  | 'Gingy'
  | 'Big Bad Wolf'
  | 'Three Blind Mice'
  | 'Dronkey Pup';

export const ALL_SHREK_SIDEKICKS: ShrekSidekickName[] = [
  'Donkey',
  'Puss in Boots',
  'Gingy',
  'Big Bad Wolf',
  'Three Blind Mice',
  'Dronkey Pup',
];

const SIDEKICK_WEIGHTS: Record<ShrekSidekickName, number> = {
  Donkey: 24,
  'Puss in Boots': 24,
  Gingy: 20,
  'Big Bad Wolf': 14,
  'Three Blind Mice': 11,
  'Dronkey Pup': 7,
};

const SHREK_LOOT_WEAPONS_T2_T3 = [
  'shrek_puss_rapier',
  'shrek_merry_longbow',
  'shrek_fiona_fan',
  'shrek_pied_flute',
  'shrek_muffin_pin',
  'shrek_rumpel_quill',
];

const SHREK_KNIGHT_WEAPONS_T3_T4 = [
  'shrek_duloc_halberd',
  'shrek_charming_sword',
  'shrek_farquaad_axe',
  'shrek_dragon_lance',
  'shrek_fairy_wand',
];

export function ensureShrekSys(state: EngineState): ArenaBiomeSystemState {
  if (!state.biomeSystemState) {
    state.biomeSystemState = { initialized: true };
  }
  return state.biomeSystemState;
}

export function ensureShrekTribute(t: TributeState): BiomeTributeState {
  if (!t.biomeState) t.biomeState = {};
  return t.biomeState;
}

function locLabel(state: EngineState, loc: LocationId): string {
  const theme = getArenaTheme(state.config.arenaThemeId);
  return theme.locationLabels[loc] ?? loc;
}

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function getLiving(state: EngineState): TributeState[] {
  return state.tributeOrder
    .map((id) => state.tributes[id])
    .filter((t): t is TributeState => Boolean(t && t.alive));
}

function getWeaponScoreForTribute(t: TributeState, weaponId: string): number {
  const w = WEAPONS[weaponId];
  if (!w) return 0;
  const statVal =
    w.statType === 'strength'
      ? t.str
      : w.statType === 'dex'
      ? t.dex
      : Math.max(t.str, t.dex);
  return w.tier * 2 + statVal;
}

export function maybeEquipBetterShrekWeapon(t: TributeState, newWeaponId: string): boolean {
  if (!WEAPONS[newWeaponId]) return false;
  if (t.weaponId === newWeaponId) return false;
  if (getWeaponScoreForTribute(t, newWeaponId) > getWeaponScoreForTribute(t, t.weaponId)) {
    t.weaponId = newWeaponId;
    return true;
  }
  return false;
}

export function maybeEquipBetterShrekArmor(t: TributeState, newArmorId: string): boolean {
  const nextArmor = ARMORS[newArmorId];
  if (!nextArmor) return false;
  const curTier = t.armorId ? ARMORS[t.armorId]?.tier ?? 0 : 0;
  if (nextArmor.tier > curTier) {
    t.armorId = newArmorId;
    return true;
  }
  return false;
}

export function getShrekSidekickKindFromSpecies(species: string): ShrekSidekickName | null {
  const sp = species.toLowerCase();
  if (sp.includes('dronkey')) return 'Dronkey Pup';
  if (sp.includes('donkey')) return 'Donkey';
  if (sp.includes('swashbuckler cat') || sp.includes('puss')) return 'Puss in Boots';
  if (sp.includes('gingerbread')) return 'Gingy';
  if (sp.includes('wolf')) return 'Big Bad Wolf';
  if (sp.includes('blind mice')) return 'Three Blind Mice';
  return null;
}

function getActiveCompanionCount(t: TributeState): number {
  if (t.bondedCompanions && t.bondedCompanions.length > 0) {
    return t.bondedCompanions.filter((c) => c.active).length;
  }
  return t.bondedCompanion && t.bondedCompanion.active ? 1 : 0;
}

/**
 * Returns the set of named Shrek fairytale characters currently held by any LIVING tribute
 * (either via `biomeState.sidekick` or an active bonded companion, even if temporarily downed),
 * enforcing strict 1-per-game uniqueness. When an owner dies, their character returns to the swamp pool.
 */
export function getClaimedShrekSidekicks(state: EngineState): Set<ShrekSidekickName> {
  const claimed = new Set<ShrekSidekickName>();
  for (const t of getLiving(state)) {
    const sk = t.biomeState?.sidekick as ShrekSidekickName | undefined;
    if (sk && ALL_SHREK_SIDEKICKS.includes(sk)) {
      claimed.add(sk);
    }
    const comps =
      t.bondedCompanions && t.bondedCompanions.length > 0
        ? t.bondedCompanions
        : t.bondedCompanion
        ? [t.bondedCompanion]
        : [];
    for (const comp of comps) {
      if (!comp || !comp.active) continue;
      const mapped = getShrekSidekickKindFromSpecies(comp.species);
      if (mapped) claimed.add(mapped);
    }
  }
  return claimed;
}

/**
 * Checks whether a tribute has a given fairytale sidekick via either the Shrek sidekick slot
 * or an active bonded companion from the Shrek companion pool.
 */
export function hasShrekSidekick(t: TributeState, kind: ShrekSidekickName): boolean {
  if (t.biomeState?.sidekick === kind) return true;
  const comps =
    t.bondedCompanions && t.bondedCompanions.length > 0
      ? t.bondedCompanions
      : t.bondedCompanion
      ? [t.bondedCompanion]
      : [];
  for (const comp of comps) {
    if (!comp || !comp.active || comp.downed) continue;
    if (getShrekSidekickKindFromSpecies(comp.species) === kind) return true;
  }
  return false;
}

export function hasDragonScaleArmor(t: TributeState): boolean {
  return t.armorId === 'shrek_dragon_scale';
}

export function getShrekRageTierLabel(rage: number): 'Calm' | 'Grumpy' | 'Territorial' | 'FULL OGRE RAGE' {
  if (rage >= 80) return 'FULL OGRE RAGE';
  if (rage >= 50) return 'Territorial';
  if (rage >= 25) return 'Grumpy';
  return 'Calm';
}

function isSwampSector(loc: LocationId): boolean {
  return loc === 'cornucopia' || loc === 'forest';
}

function formatWoundWithArticle(raw?: string): string {
  const cleaned = (raw ?? 'wound').replace(/_/g, ' ').trim().toLowerCase();
  if (!cleaned) return 'a grievous wound';
  if (cleaned === 'blood loss') return 'severe blood loss';
  if (cleaned === 'bruising' || cleaned === 'internal bleeding' || cleaned === 'frostbite' || cleaned === 'hypothermia') {
    return cleaned;
  }
  if (cleaned === 'poison') return 'a deadly toxin';
  if (cleaned === 'illness') return 'a debilitating illness';
  if (cleaned === 'puncture') return 'a puncture wound';
  if (cleaned === 'blunt') return 'a blunt-force injury';
  if (cleaned === 'slash') return 'a deep slash wound';
  const article = /^[aeiou]/i.test(cleaned) ? 'an' : 'a';
  return `${article} ${cleaned}`;
}

export function initShrekSwampState(state: EngineState): void {
  const sys = ensureShrekSys(state);
  // cornucopia = Shrek's Outhouse Clearing (his actual swamp home!)
  sys.shrekLocation = 'cornucopia';
  sys.shrekOgreRage = 20;
  sys.shrekFarquaadBountyTargetId = null;
  sys.shrekDragonCalmedPhases = 0;
}

export function getShrekCombatBonus(
  t: TributeState,
  opponent?: TributeState | null
): number {
  const bs = t.biomeState;
  let bonus = 0;
  if (bs) {
    if ((bs.shrekHappilyEverAfterPhases ?? 0) > 0) bonus += 2.0;
    if ((bs.shrekFrogHexedPhases ?? 0) > 0) bonus -= 2.0;
    if (bs.shrekHasMagicMirror) bonus += 0.6;

    // Only apply sidekick combat score here if not already represented by an active bonded companion
    // (bondedCompanion already contributes its own combat score inside combatAndEncounters.ts).
    if (bs.sidekick && getActiveCompanionCount(t) === 0) {
      if (bs.sidekick === 'Puss in Boots') bonus += 1.5;
      else if (bs.sidekick === 'Dronkey Pup') bonus += 1.6;
      else if (bs.sidekick === 'Big Bad Wolf') bonus += 1.3;
      else if (bs.sidekick === 'Three Blind Mice') bonus += 0.6;
      else if (bs.sidekick === 'Donkey' || bs.sidekick === 'Gingy') bonus += 0.5;
    } else if (bs.sidekick && getActiveCompanionCount(t) > 0) {
      if (bs.sidekick === 'Puss in Boots' || bs.sidekick === 'Dronkey Pup') bonus += 0.3;
    }
  }

  if (hasDragonScaleArmor(t)) {
    bonus += 0.7;
  }

  if (opponent?.biomeState?.shrekFarquaadBounty) {
    bonus += 1.5;
  }

  return bonus;
}

export interface ShrekPrePvpResult {
  truceTriggered?: boolean;
  stunPair?: { winner: TributeState; loser: TributeState; reason: 'cute_eyes' | 'pied_flute' };
}

/**
 * Pre-PvP fairytale openers:
 * - Love Potion No. 9 (mid-encounter truce/infatuation, grudge-clearing & spark of goodwill, outside Final Two)
 * - Puss in Boots "Cute Eyes" disarm/stun
 * - Pied Piper Enchanted Flute jig stun/opening strike
 * - Frog / Shrink Hex Vial toss (-2.0 combat debuff)
 * - Magic Mirror ambush deflection
 */
export function runShrekPrePvpExchange(
  state: EngineState,
  sideA: TributeState[],
  sideB: TributeState[],
  logs: LogEntry[],
  rng: () => number,
  makeLogId: () => string,
  applyWound: (victim: TributeState, causeDesc: string) => void,
  allowTruceAndStun: boolean
): ShrekPrePvpResult {
  const result: ShrekPrePvpResult = {};
  const livingCount = getLiving(state).length;

  const tryOpener = (attackers: TributeState[], defenders: TributeState[]): boolean => {
    const aliveAtk = attackers.filter((t) => t.alive && !isCriticallyIncapacitated(state, t));
    const aliveDef = defenders.filter((t) => t.alive && !isCriticallyIncapacitated(state, t));
    if (aliveAtk.length === 0 || aliveDef.length === 0) return false;

    // 1. Love Potion No. 9 (outside Final Two deathmatch)
    if (allowTruceAndStun && livingCount > 2) {
      const potionHolder = aliveAtk.find((t) => t.biomeState?.shrekHasLovePotion);
      if (potionHolder && rng() < 0.68) {
        const target = pick(aliveDef, rng);
        ensureShrekTribute(potionHolder).shrekHasLovePotion = false;
        potionHolder.insanityPoints = Math.max(0, potionHolder.insanityPoints - 1);
        target.insanityPoints = Math.max(0, target.insanityPoints - 1);

        // Clear active grudges / hatedTributes between both sides!
        const defIds = new Set(aliveDef.map((d) => d.id));
        const atkIds = new Set(aliveAtk.map((a) => a.id));
        let clearedGrudge = false;
        for (const a of aliveAtk) {
          const before = a.hatedTributes.length;
          a.hatedTributes = a.hatedTributes.filter((h) => !defIds.has(h.targetId));
          if (a.hatedTributes.length < before) clearedGrudge = true;
        }
        for (const d of aliveDef) {
          const before = d.hatedTributes.length;
          d.hatedTributes = d.hatedTributes.filter((h) => !atkIds.has(h.targetId));
          if (d.hatedTributes.length < before) clearedGrudge = true;
        }

        // Record mutual goodwill & spared trust so they are less hostile afterward
        potionHolder.goodDeedsToward[target.id] = (potionHolder.goodDeedsToward[target.id] ?? 0) + 2;
        target.goodDeedsToward[potionHolder.id] = (target.goodDeedsToward[potionHolder.id] ?? 0) + 2;
        if (!target.sparedByIds.includes(potionHolder.id)) target.sparedByIds.push(potionHolder.id);
        if (!potionHolder.sparedByIds.includes(target.id)) potionHolder.sparedByIds.push(target.id);

        // Comedic fairytale swoon / temporary infatuation spark when both are solo
        const sparkedCrush = !potionHolder.teamId && !target.teamId && rng() < 0.42;
        if (sparkedCrush) {
          const pBs = ensureShrekTribute(potionHolder);
          const tBs = ensureShrekTribute(target);
          pBs.shrekHappilyEverAfterPhases = Math.max(pBs.shrekHappilyEverAfterPhases ?? 0, 1);
          tBs.shrekHappilyEverAfterPhases = Math.max(tBs.shrekHappilyEverAfterPhases ?? 0, 1);
        }

        const grudgeNote = clearedGrudge
          ? '—melting away every bitter grudge between them'
          : '';
        const crushNote = sparkedCrush
          ? ` and sparking a dizzying fairytale infatuation as they part ways giddily swooning (+1 phase heroic glow)!`
          : ` as both sides call off the brawl in an awkward fairytale truce!`;

        logs.push({
          id: makeLogId(),
          category: 'social',
          text: `LOVE POTION NO. 9! Before blades clash, ${potionHolder.name} uncorks a shimmering pink Fairy Godmother vial across ${target.name}—leaving ${target.name} dreamily star-struck${grudgeNote}${crushNote}`,
          involvedIds: [potionHolder.id, target.id],
        });
        result.truceTriggered = true;
        return true;
      }
    }

    // 2. Puss in Boots "Cute Eyes" disarm/stun
    const pussOwner = aliveAtk.find((t) => hasShrekSidekick(t, 'Puss in Boots'));
    if (pussOwner && rng() < 0.34) {
      const target = pick(aliveDef, rng);
      if (target.biomeState?.shrekHasMagicMirror && rng() < 0.42) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          text: `MAGIC MIRROR WARNING! Puss in Boots doffs his feathered hat to flash giant kitten eyes for ${pussOwner.name}, but ${target.name}’s Magic Mirror shouts a warning in time to look away!`,
          involvedIds: [pussOwner.id, target.id],
        });
        return false;
      }
      if (allowTruceAndStun && livingCount > 2 && aliveAtk.length === 1 && aliveDef.length === 1) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          text: `PUSS IN BOOTS "CUTE EYES"! Stepping in front of ${pussOwner.name}, Puss clutches his hat and widens two impossibly enormous kitten eyes—melting ${target.name}’s guard until ${pussOwner.name} cleanly disarms and subdues ${target.name}!`,
          involvedIds: [pussOwner.id, target.id],
        });
        result.stunPair = { winner: pussOwner, loser: target, reason: 'cute_eyes' };
        return true;
      } else {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          text: `PUSS IN BOOTS "CUTE EYES"! Puss freezes ${target.name} mid-charge with irresistible kitten eyes, letting ${pussOwner.name} dart past ${target.name}’s lowered weapon for a sharp opening strike!`,
          involvedIds: [pussOwner.id, target.id],
        });
        applyWound(target, `Puss in Boots' Cute Eyes ambush with ${pussOwner.name}`);
        return true;
      }
    }

    // 3. Frog / Shrink Hex Vial
    const hexer = aliveAtk.find((t) => t.biomeState?.shrekHasFrogHex);
    if (hexer && rng() < 0.72) {
      const target = pick(aliveDef, rng);
      ensureShrekTribute(hexer).shrekHasFrogHex = false;
      if (target.biomeState?.shrekHasMagicMirror && rng() < 0.45) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          text: `MAGIC MIRROR DEFLECTION! ${hexer.name} hurls a bubbling Frog Hex Vial at ${target.name}, but ${target.name} angles the Magic Mirror just in time—shattering the emerald mist harmlessly against the ground!`,
          involvedIds: [hexer.id, target.id],
        });
        return false;
      }
      ensureShrekTribute(target).shrekFrogHexedPhases = 2;
      logs.push({
        id: makeLogId(),
        category: 'combat',
        text: `FROG HEX VIAL! ${hexer.name} smashes a Fairy Godmother hex flask at ${target.name}’s boots—engulfing ${target.name} in emerald sparkles that shrink ${target.name}’s stance and sap combat power (-2.0 Combat)!`,
        involvedIds: [hexer.id, target.id],
      });
      return true;
    }

    // 4. Pied Piper's Enchanted Flute opener
    const piper = aliveAtk.find((t) => t.weaponId === 'shrek_pied_flute');
    if (piper && rng() < 0.28) {
      const target = pick(aliveDef, rng);
      if (target.biomeState?.shrekHasMagicMirror && rng() < 0.4) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          text: `MAGIC MIRROR COUNTER! ${piper.name} pipes a hypnotic melody on the Enchanted Flute, but ${target.name}’s Magic Mirror chimes a discordant note that breaks the trance!`,
          involvedIds: [piper.id, target.id],
        });
        return false;
      }
      if (allowTruceAndStun && livingCount > 2 && aliveAtk.length === 1 && aliveDef.length === 1 && rng() < 0.5) {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          text: `ENCHANTED FLUTE JIG! ${piper.name} plays a wicked reel on the Pied Piper’s Flute—forcing ${target.name} into an uncontrollable fairy-tale jig until ${target.name} collapses winded and disarmed!`,
          involvedIds: [piper.id, target.id],
        });
        result.stunPair = { winner: piper, loser: target, reason: 'pied_flute' };
        return true;
      } else {
        logs.push({
          id: makeLogId(),
          category: 'combat',
          text: `ENCHANTED FLUTE JIG! ${piper.name} plays a dazzling flourish on the Pied Piper’s Flute, tangling ${target.name}’s feet long enough to land a clean opening blow!`,
          involvedIds: [piper.id, target.id],
        });
        applyWound(target, `Pied Piper's Enchanted Flute opening strike by ${piper.name}`);
        return true;
      }
    }

    return false;
  };

  if (tryOpener(sideA, sideB)) return result;
  tryOpener(sideB, sideA);
  return result;
}

export function processShrekPhaseMechanics(
  state: EngineState,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  phaseLabel: string,
  applyWound: (victim: TributeState, causeDesc: string) => void,
  killTribute: (victim: TributeState, causeDesc: string, killerId?: string) => void,
  addSanity: (t: TributeState, delta: number) => void,
  addInsanity: (t: TributeState, delta: number) => void,
  isNight: boolean
): void {
  const living = getLiving(state);
  if (living.length <= 1) return;

  const sys = ensureShrekSys(state);
  if (sys.shrekOgreRage === undefined) sys.shrekOgreRage = 20;
  if ((sys.shrekDragonCalmedPhases ?? 0) > 0) {
    sys.shrekDragonCalmedPhases = Math.max(0, (sys.shrekDragonCalmedPhases ?? 1) - 1);
  }

  // Tick per-tribute phase timers
  for (const t of living) {
    const bs = t.biomeState;
    if (!bs) continue;
    if ((bs.shrekHappilyEverAfterPhases ?? 0) > 0) {
      bs.shrekHappilyEverAfterPhases = Math.max(0, (bs.shrekHappilyEverAfterPhases ?? 1) - 1);
    }
    if ((bs.shrekFrogHexedPhases ?? 0) > 0) {
      bs.shrekFrogHexedPhases = Math.max(0, (bs.shrekFrogHexedPhases ?? 1) - 1);
    }
    if (bs.shrekFarquaadBounty && sys.shrekFarquaadBountyTargetId !== t.id) {
      bs.shrekFarquaadBounty = false;
    }
  }
  if (sys.shrekFarquaadBountyTargetId) {
    const bountyT = state.tributes[sys.shrekFarquaadBountyTargetId];
    if (!bountyT || !bountyT.alive) {
      sys.shrekFarquaadBountyTargetId = null;
    }
  }

  // 1. SHREK'S SWAMP EVICTION ESCALATION & OGRE RAGE
  // Swamp-biased patrol: cornucopia = Shrek's Outhouse Clearing, forest = Fairy-Tale Refugee Woods
  const shrekPatrolPool: LocationId[] = ['cornucopia', 'cornucopia', 'cornucopia', 'forest', 'forest', 'field', 'lake'];
  sys.shrekLocation = pick(shrekPatrolPool, rng);
  const shrekLoc = sys.shrekLocation;
  const inActualSwamp = isSwampSector(shrekLoc);
  const trespassers = living.filter((t) => t.location === shrekLoc);

  if (trespassers.length > 0) {
    sys.shrekOgreRage = Math.min(100, (sys.shrekOgreRage ?? 20) + 9 + Math.min(18, trespassers.length * 5));
    const rageLevel = sys.shrekOgreRage;
    const appeaser = trespassers.find((t) => t.biomeState?.shrekHasWaffleOffering);
    if (appeaser) {
      ensureShrekTribute(appeaser).shrekHasWaffleOffering = false;
      sys.shrekOgreRage = Math.max(5, rageLevel - 42);
      addSanity(appeaser, 18);
      appeaser.hunger = 0;
      const giftWeap = rng() < 0.35 ? pick(SHREK_LOOT_WEAPONS_T2_T3, rng) : null;
      const gotGear = giftWeap ? maybeEquipBetterShrekWeapon(appeaser, giftWeap) : false;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        text: `SWAMP PEACE OFFERING! As Shrek storms into ${locLabel(state, shrekLoc)}, ${appeaser.name} offers a steaming stack of Donkey’s waffles and spiced onion stew—soothing Shrek’s Ogre Rage down to ${sys.shrekOgreRage}%${gotGear && giftWeap ? ` and earning ${WEAPONS[giftWeap].name} from his satchel` : ' as the ogre grunts in begrudging approval'}!`,
        involvedIds: [appeaser.id],
      });
    } else if (rageLevel >= 80 && rng() < 0.80) {
      const victim = pick(trespassers, rng);
      const escapeLoc = pick(ALL_LOCATIONS.filter((l) => l !== shrekLoc), rng);
      sys.shrekOgreRage = Math.max(30, rageLevel - 32);
      if (hasShrekSidekick(victim, 'Donkey') && rng() < 0.65) {
        addSanity(victim, 10);
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `OGRE RAGE DEFUSED! Shrek charges into ${locLabel(state, shrekLoc)} at full Ogre Rage, but Donkey chatters nonstop about morning waffles until Shrek sighs, rubs his temples, and lets ${victim.name} slip past unharmed!`,
          involvedIds: [victim.id],
        });
      } else {
        victim.location = escapeLoc;
        const alreadyCrit = isCriticallyIncapacitated(state, victim);
        const isUnarmored = !victim.armorId || victim.armorId === 'none';
        const lethalChance =
          living.length > 2
            ? alreadyCrit
              ? rageLevel >= 90
                ? 0.58
                : 0.32
              : rageLevel >= 90 && !hasDragonScaleArmor(victim)
              ? isUnarmored
                ? victim.dex <= 3
                  ? 0.38
                  : 0.24
                : 0.16
              : 0
            : 0;

        if (lethalChance > 0 && rng() < lethalChance) {
          const killText = inActualSwamp
            ? `FULL OGRE RAGE! "WHAT ARE YOU DOING IN MY SWAMP?!" Shrek erupts out of ${locLabel(state, shrekLoc)} in an unstoppable frenzy and hurls ${victim.name} headlong into a gnarled cypress trunk in ${locLabel(state, escapeLoc)}!`
            : shrekLoc === 'field'
            ? `FULL OGRE RAGE! "TELL FARQUAAD TO STAY OUT OF MY SWAMP!" Shrek barrels straight through ${locLabel(state, shrekLoc)}, smashing a stone tourney barrier and flinging ${victim.name} fatally into ${locLabel(state, escapeLoc)}!`
            : `FULL OGRE RAGE! "OUT OF MY WAY!" Shrek charges across ${locLabel(state, shrekLoc)} like a green battering ram and slams ${victim.name} violently against the basalt parapet toward ${locLabel(state, escapeLoc)}!`;
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            text: killText,
            involvedIds: [victim.id],
          });
          killTribute(victim, 'crushed by an enraged Shrek during full Ogre Rage');
        } else {
          const tossText = inActualSwamp
            ? `FULL OGRE RAGE! "WHAT ARE YOU DOING IN MY SWAMP?!" Shrek roars through ${locLabel(state, shrekLoc)} and launches ${victim.name} bodily into ${locLabel(state, escapeLoc)}, bruising ${victim.name} hard on impact!`
            : shrekLoc === 'field'
            ? `FULL OGRE RAGE! "TELL FARQUAAD I WANT MY SWAMP BACK!" Shrek storms through ${locLabel(state, shrekLoc)}, kicking aside manicured topiaries and hurling ${victim.name} clear into ${locLabel(state, escapeLoc)}!`
            : `FULL OGRE RAGE! "MOVE IT! NOBODY TOUCHES MY SWAMP!" Shrek thunders across ${locLabel(state, shrekLoc)} and shoulders ${victim.name} flying into ${locLabel(state, escapeLoc)}, battering ${victim.name} on the landing!`;
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            text: tossText,
            involvedIds: [victim.id],
          });
          if (rng() < 0.72 && !hasDragonScaleArmor(victim)) {
            applyWound(victim, 'Shrek’s full-rage ogre rampage');
          }
        }
      }
    } else if (rng() < 0.62) {
      const victim = pick(trespassers, rng);
      const escapeLoc = pick(ALL_LOCATIONS.filter((l) => l !== shrekLoc), rng);
      victim.location = escapeLoc;
      if (victim.courage === 'cowardly') addInsanity(victim, 6);
      const bootText = inActualSwamp
        ? `"WHAT ARE YOU DOING IN MY SWAMP?!" Shrek bursts out of ${locLabel(state, shrekLoc)} (Ogre Rage: ${rageLevel}%) and boots ${victim.name} clear into ${locLabel(state, escapeLoc)}!`
        : shrekLoc === 'field'
        ? `Shrek marches angrily through ${locLabel(state, shrekLoc)} demanding Farquaad clear his swamp (Ogre Rage: ${rageLevel}%) and shoves ${victim.name} sprawling into ${locLabel(state, escapeLoc)}!`
        : `Shrek lumbers across ${locLabel(state, shrekLoc)} grumbling about meddling knights (Ogre Rage: ${rageLevel}%) and sends ${victim.name} scrambling into ${locLabel(state, escapeLoc)}!`;
      logs.push({
        id: makeEntryId(),
        category: 'wildlife',
        text: bootText,
        involvedIds: [victim.id],
      });
    }
  } else {
    sys.shrekOgreRage = Math.max(10, (sys.shrekOgreRage ?? 20) - 6);
  }

  // 2. WAFFLE / ONION STEW OFFERING PREPARATION (in actual swamp sectors: Outhouse Clearing & Refugee Woods)
  const livingNow = getLiving(state);
  if (livingNow.length <= 1) return;
  const waffleCandidates = livingNow.filter(
    (t) => !t.biomeState?.shrekHasWaffleOffering && isSwampSector(t.location)
  );
  if (waffleCandidates.length > 0 && rng() < 0.26) {
    const cook = pick(waffleCandidates, rng);
    ensureShrekTribute(cook).shrekHasWaffleOffering = true;
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      text: `${cook.name} packs a warm parcel of Donkey’s waffles and swamp onion stew—an ideal peace offering should Shrek come roaring.`,
      involvedIds: [cook.id],
    });
  }

  // 3. FAIRYTALE SIDEKICK RECRUITMENT (strictly 1-per-game unique across living tributes, zero companion overlap)
  const claimedSidekicks = getClaimedShrekSidekicks(state);
  const availableSidekicks = ALL_SHREK_SIDEKICKS.filter((sk) => !claimedSidekicks.has(sk));
  const soloSidekickPool = livingNow.filter(
    (t) => !t.biomeState?.sidekick && getActiveCompanionCount(t) === 0 && (t.cha >= 2 || rng() < 0.35)
  );
  if (availableSidekicks.length > 0 && soloSidekickPool.length > 0 && rng() < 0.24) {
    const t = pick(soloSidekickPool, rng);
    const totalWeight = availableSidekicks.reduce((sum, sk) => sum + SIDEKICK_WEIGHTS[sk], 0);
    let r = rng() * totalWeight;
    let sk: ShrekSidekickName = availableSidekicks[0];
    for (const candidate of availableSidekicks) {
      r -= SIDEKICK_WEIGHTS[candidate];
      if (r <= 0) {
        sk = candidate;
        break;
      }
    }
    ensureShrekTribute(t).sidekick = sk;
    if (sk === 'Donkey') addSanity(t, 22);
    if (sk === 'Gingy') t.hunger = 0;
    const perkDesc =
      sk === 'Puss in Boots'
        ? 'Cute Eyes pre-combat disarm & rapier backup'
        : sk === 'Donkey'
        ? 'nonstop morale boost & Dragon-calming chatter'
        : sk === 'Gingy'
        ? 'gumdrop rations & Duloc trap warnings'
        : sk === 'Big Bad Wolf'
        ? 'ferocious lupine muscle in nightgown disguise'
        : sk === 'Three Blind Mice'
        ? 'sneaky cache scouting & ambush sniffing'
        : 'rare fire-breathing hybrid backup';
    logs.push({
      id: makeEntryId(),
      category: 'social',
      text: `FAIRYTALE SIDEKICK! ${t.name} befriends ${sk} in ${locLabel(state, t.location)}—gaining a loyal ally (${perkDesc})!`,
      involvedIds: [t.id],
    });
  }

  // Sidekick passive triggers (capped to 1-2 per phase to keep logs crisp)
  let sidekickEvents = 0;
  for (const t of livingNow) {
    if (sidekickEvents >= 2) break;
    if (hasShrekSidekick(t, 'Donkey') && rng() < 0.22) {
      addSanity(t, 10);
      sidekickEvents++;
      logs.push({
        id: makeEntryId(),
        category: 'social',
        text: `Donkey regales ${t.name} with upbeat campfire songs and waffle plans, lifting ${t.name}’s spirits (+10 Sanity).`,
        involvedIds: [t.id],
      });
    } else if (hasShrekSidekick(t, 'Gingy') && t.hunger >= 1 && rng() < 0.35) {
      t.hunger = Math.max(0, t.hunger - 2);
      sidekickEvents++;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `Gingy shares emergency Drury Lane gumdrop rations with ${t.name} and points out a freshly hidden Duloc snare!`,
        involvedIds: [t.id],
      });
    } else if (hasShrekSidekick(t, 'Three Blind Mice') && rng() < 0.24) {
      t.donationFund = (t.donationFund ?? 0) + 12;
      t.treatedFood = Math.min(15, t.treatedFood + 1);
      sidekickEvents++;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `The Three Blind Mice tap their canes into a hollow log for ${t.name}, uncovering hidden fairytale provisions and +12 sponsor funds!`,
        involvedIds: [t.id],
      });
    } else if (hasShrekSidekick(t, 'Dronkey Pup') && rng() < 0.2) {
      addSanity(t, 12);
      t.hunger = Math.max(0, t.hunger - 1);
      sidekickEvents++;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        text: `${t.name}’s miniature Dronkey Pup puffs a cozy jet of dragonfire to roast swamp rations and keep prowlers at bay!`,
        involvedIds: [t.id],
      });
    }
  }

  // 4. FAIRY GODMOTHER'S POTION FACTORY (rebalanced from 0.42 -> 0.27)
  if (rng() < 0.27) {
    const candidates = livingNow.filter((t) => !isCriticallyIncapacitated(state, t));
    if (candidates.length > 0) {
      const lucky = pick(candidates, rng);
      const bs = ensureShrekTribute(lucky);
      const potionRoll = rng();
      if (potionRoll < 0.36 && (bs.shrekHappilyEverAfterPhases ?? 0) === 0) {
        bs.shrekHappilyEverAfterPhases = 2;
        addSanity(lucky, 14);
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `FAIRY GODMOTHER’S POTION FACTORY! ${lucky.name} uncorks a glowing vial of Happily Ever After Potion—surging with sparkling heroic vigor (+2.0 Combat for 2 phases)!`,
          involvedIds: [lucky.id],
        });
      } else if (potionRoll < 0.68 && !bs.shrekHasLovePotion) {
        bs.shrekHasLovePotion = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `FAIRY GODMOTHER’S POTION FACTORY! ${lucky.name} pockets a rose-tinted bottle of Love Potion No. 9—ready to turn the next rival duel into an instant fairytale truce!`,
          involvedIds: [lucky.id],
        });
      } else if (!bs.shrekHasFrogHex) {
        bs.shrekHasFrogHex = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `FAIRY GODMOTHER’S POTION FACTORY! ${lucky.name} swipes a bubbling Frog / Shrink Hex Vial from the assembly conveyor—ready to hex an enemy mid-ambush!`,
          involvedIds: [lucky.id],
        });
      }
    }
  }

  // 5. RUMPELSTILTSKIN'S MAGICAL CONTRACTS & FINE PRINT CURSE (expanded with Shrek teleport / weapon repo twist!)
  const cursedVictims = livingNow.filter((t) => t.biomeState?.shrekRumpelCurseActive);
  if (cursedVictims.length > 0 && rng() < 0.36) {
    const victim = pick(cursedVictims, rng);
    const bs = ensureShrekTribute(victim);
    bs.shrekRumpelCurseActive = false;
    const finePrintRoll = rng();
    if (finePrintRoll < 0.27) {
      const drained = Math.min(victim.donationFund ?? 0, 28);
      victim.donationFund = Math.max(0, (victim.donationFund ?? 0) - drained);
      addInsanity(victim, 14);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `RUMPELSTILTSKIN’S FINE PRINT! With a cackle, Rumpelstiltskin enforces clause 44-B on ${victim.name}’s magical contract—vanishing ${drained > 0 ? `${drained} sponsor funds` : 'stolen provisions'} and leaving ${victim.name} rattled with creeping paranoia!`,
        involvedIds: [victim.id],
      });
    } else if (finePrintRoll < 0.52 && !sys.shrekFarquaadBountyTargetId && livingNow.length >= 3) {
      sys.shrekFarquaadBountyTargetId = victim.id;
      bs.shrekFarquaadBounty = true;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `RUMPELSTILTSKIN’S FINE PRINT! Rumpelstiltskin sells ${victim.name}’s whereabouts straight to Duloc—nailing Lord Farquaad’s Royal Bounty onto ${victim.name}’s back (+1.5 hunter bonus against ${victim.name})!`,
        involvedIds: [victim.id],
      });
    } else if (finePrintRoll < 0.78) {
      const curWep = WEAPONS[victim.weaponId];
      if (curWep && curWep.tier >= 3 && rng() < 0.5) {
        const lostName = curWep.name;
        victim.weaponId = 'shrek_swamp_pitchfork';
        victim.weaponPoisoned = false;
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `RUMPELSTILTSKIN’S FINE PRINT! In a burst of glittering ink, Rumpelstiltskin invokes Clause 99-Z—repossessing ${victim.name}’s ${lostName} and leaving a lowly Mob Villager Swamp Pitchfork in its place!`,
          involvedIds: [victim.id],
        });
      } else {
        const targetShrekLoc = sys.shrekLocation ?? 'cornucopia';
        victim.location = targetShrekLoc;
        sys.shrekOgreRage = Math.min(100, (sys.shrekOgreRage ?? 20) + 18);
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          text: `RUMPELSTILTSKIN’S FINE PRINT! Rumpelstiltskin snaps his fingers and enforces the fine-print relocation clause—warping ${victim.name} straight into ${locLabel(state, targetShrekLoc)} right under Shrek’s nose (Ogre Rage spikes to ${sys.shrekOgreRage}%)!`,
          involvedIds: [victim.id],
        });
      }
    } else {
      addInsanity(victim, 18);
      if (victim.treatedFood > 0) victim.treatedFood = Math.max(0, victim.treatedFood - 1);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `RUMPELSTILTSKIN’S FINE PRINT! The enchanted ink flares crimson—Rumpelstiltskin collects a stolen day of peace from ${victim.name}, leaving ${victim.name} haunted by whispering contract clauses (+18 Insanity)!`,
        involvedIds: [victim.id],
      });
    }
  }

  const contractCandidates = livingNow.filter(
    (t) =>
      !t.biomeState?.shrekRumpelContractUsed &&
      (t.criticalInjuries.length > 0 || (WEAPONS[t.weaponId]?.tier ?? 0) <= 2 || t.hunger >= 2)
  );
  if (contractCandidates.length > 0 && rng() < 0.16) {
    const signer = pick(contractCandidates, rng);
    const bs = ensureShrekTribute(signer);
    bs.shrekRumpelContractUsed = true;
    bs.shrekRumpelCurseActive = true;
    if (signer.criticalInjuries.length > 0) {
      const healed = signer.criticalInjuries.shift()!;
      const healedDesc = formatWoundWithArticle(healed.woundType || healed.kind);
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `RUMPELSTILTSKIN’S CONTRACT! Desperate in ${locLabel(state, signer.location)}, ${signer.name} signs Rumpelstiltskin’s glowing parchment—instantly mending ${healedDesc}, though tiny shimmering Fine Print coils at the bottom!`,
        involvedIds: [signer.id],
      });
    } else {
      const prizeWeap = pick(SHREK_KNIGHT_WEAPONS_T3_T4, rng);
      const gotWeap = maybeEquipBetterShrekWeapon(signer, prizeWeap);
      if (!gotWeap) maybeEquipBetterShrekArmor(signer, 'shrek_knight_plate');
      signer.hunger = 0;
      signer.thirst = 0;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `RUMPELSTILTSKIN’S CONTRACT! ${signer.name} signs Rumpelstiltskin’s dazzling scroll in ${locLabel(state, signer.location)}—conjuring ${gotWeap ? WEAPONS[prizeWeap].name : 'gleaming Duloc Knight Plate'} and a royal feast out of thin air, with hidden Fine Print waiting to collect!`,
        involvedIds: [signer.id],
      });
    }
  }

  // 6. LORD FARQUAAD'S FAIRY-TALE BOUNTY & DULOC JOUSTING GAUNTLET
  if (!sys.shrekFarquaadBountyTargetId && state.dayNumber >= 2 && livingNow.length >= 4 && rng() < 0.30) {
    const scored = [...livingNow].sort((a, b) => {
      const scoreA = a.kills * 2 + (a.biomeState?.sidekick ? 1.5 : 0) + (WEAPONS[a.weaponId]?.tier ?? 0);
      const scoreB = b.kills * 2 + (b.biomeState?.sidekick ? 1.5 : 0) + (WEAPONS[b.weaponId]?.tier ?? 0);
      return scoreB - scoreA;
    });
    const topPool = scored.slice(0, Math.min(4, scored.length));
    const target = pick(topPool, rng);
    sys.shrekFarquaadBountyTargetId = target.id;
    ensureShrekTribute(target).shrekFarquaadBounty = true;
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      text: `LORD FARQUAAD’S ROYAL BOUNTY! Duloc trumpets blare as wanted posters declare ${target.name} a Public Fairytale Menace—hunters gain +1.5 Combat against ${target.name} and a +30 sponsor fund reward!`,
      involvedIds: [target.id],
    });
  }

  if (!isNight && livingNow.length >= 3 && rng() < 0.24) {
    const challenger = pick(livingNow, rng);
    const tierRoll = rng();
    if (tierRoll < 0.45) {
      // Rebalanced: Dragon-Scale Armor is now rare (12% instead of 32%) in Duloc Jousting Gauntlet
      const armorPrize = rng() < 0.12 ? 'shrek_dragon_scale' : 'shrek_knight_plate';
      const upgraded = maybeEquipBetterShrekArmor(challenger, armorPrize);
      if (upgraded) {
        challenger.donationFund = (challenger.donationFund ?? 0) + 15;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `DULOC JOUSTING GAUNTLET! ${challenger.name} bests Lord Farquaad’s tourney knights in the courtyard tilt—claiming ${ARMORS[armorPrize].name} and +15 sponsor funds!`,
          involvedIds: [challenger.id],
        });
      }
    } else {
      const weapPrize = pick(SHREK_KNIGHT_WEAPONS_T3_T4, rng);
      const upgraded = maybeEquipBetterShrekWeapon(challenger, weapPrize);
      if (upgraded) {
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          text: `DULOC JOUSTING GAUNTLET! ${challenger.name} topples the Duloc champion in the tournament lists and walks off wielding ${WEAPONS[weapPrize].name}!`,
          involvedIds: [challenger.id],
        });
      }
    }
  }

  // 7. MAGIC MIRROR INTELLIGENCE (unique 1-per-game & rebalanced from 0.22 -> 0.14)
  const mirrorAlreadyHeld = livingNow.some((t) => t.biomeState?.shrekHasMagicMirror);
  const mirrorPool = livingNow.filter((t) => !t.biomeState?.shrekHasMagicMirror && t.int >= 3);
  if (!mirrorAlreadyHeld && mirrorPool.length > 0 && rng() < 0.14) {
    const seer = pick(mirrorPool, rng);
    ensureShrekTribute(seer).shrekHasMagicMirror = true;
    seer.treatedFood = Math.min(15, seer.treatedFood + 1);
    seer.treatedWater = Math.min(2, seer.treatedWater + 0.5);
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      text: `MAGIC MIRROR INTELLIGENCE! ${seer.name} consults the ornate Magic Mirror, revealing hidden Duloc caches (+1 food & water) and granting mystical ambush foresight (+0.6 Combat & hex deflection)!`,
      involvedIds: [seer.id],
    });
  }

  // 8. POISON APPLE TAVERN AMBUSH
  if (rng() < (isNight ? 0.26 : 0.16)) {
    const target = pick(livingNow, rng);
    const tavernScore =
      target.str +
      target.dex +
      (WEAPONS[target.weaponId]?.tier ?? 0) * 1.5 +
      getShrekCombatBonus(target, null) +
      (hasShrekSidekick(target, 'Three Blind Mice') ? 2.5 : 0) +
      rng() * 5;
    if (tavernScore >= 11.5) {
      const lootWeap = pick(SHREK_LOOT_WEAPONS_T2_T3, rng);
      const gotWeap = maybeEquipBetterShrekWeapon(target, lootWeap);
      target.donationFund = (target.donationFund ?? 0) + 12;
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `POISON APPLE TAVERN AMBUSH! Captain Hook’s cutthroats and a Cyclops bouncer corner ${target.name} in ${locLabel(state, target.location)}, but ${target.name} batters them through the swinging doors${gotWeap ? ` and claims ${WEAPONS[lootWeap].name}` : ' and loots +12 sponsor funds'}!`,
        involvedIds: [target.id],
      });
    } else if (target.dex >= 4 && rng() < 0.5) {
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        text: `POISON APPLE TAVERN AMBUSH! Fairytale villains leap from the shadows around ${target.name} in ${locLabel(state, target.location)}, but ${target.name} vaults cleanly out a stained-glass window before the brawl closes in!`,
        involvedIds: [target.id],
      });
    } else {
      logs.push({
        id: makeEntryId(),
        category: 'combat',
        text: `POISON APPLE TAVERN AMBUSH! Hooded thugs from the Poison Apple Tavern jump ${target.name} in ${locLabel(state, target.location)}, leaving ${target.name} bruised and bleeding before ${target.name} breaks free!`,
        involvedIds: [target.id],
      });
      applyWound(target, 'Poison Apple Tavern villain ambush');
    }
  }

  // 9. CASTLE DRAGON SWEEP (Dragon's Keep Lava Moat = lake, Duloc Courtyard = field; rare Dragon-Scale salvage!)
  if ((sys.shrekDragonCalmedPhases ?? 0) === 0 && rng() < 0.19) {
    const dragonZone = pick(['lake', 'lake', 'field'] as LocationId[], rng);
    const inZone = livingNow.filter((t) => t.location === dragonZone);
    if (inZone.length > 0) {
      const donkeyWhisperer = inZone.find((t) => hasShrekSidekick(t, 'Donkey'));
      if (donkeyWhisperer) {
        sys.shrekDragonCalmedPhases = 3;
        addSanity(donkeyWhisperer, 15);
        const gotScale =
          !hasDragonScaleArmor(donkeyWhisperer) && rng() < 0.16
            ? maybeEquipBetterShrekArmor(donkeyWhisperer, 'shrek_dragon_scale')
            : false;
        logs.push({
          id: makeEntryId(),
          category: 'social',
          text: `CASTLE DRAGON CHARMED! The crimson Castle Dragon swoops over ${locLabel(state, dragonZone)}, but Donkey bats his eyelashes and sweet-talks her into purring—calming the skies for 3 phases${gotScale ? ` and leaving behind gleaming shed scales that ${donkeyWhisperer.name} straps into Dragon-Scale Knight Armor` : ''}!`,
          involvedIds: [donkeyWhisperer.id],
        });
      } else {
        const target = pick(inZone, rng);
        if (hasDragonScaleArmor(target)) {
          target.donationFund = (target.donationFund ?? 0) + 18;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `DRAGONFIRE DEFLECTED! The Castle Dragon unleashes a torrent of flame across ${locLabel(state, dragonZone)}, but ${target.name}’s Dragon-Scale Knight Armor sheds the inferno without a scratch (+18 sponsor funds)!`,
            involvedIds: [target.id],
          });
        } else if (target.dex >= 4 && rng() < 0.45) {
          const salvagedScale =
            !hasDragonScaleArmor(target) && rng() < 0.18
              ? maybeEquipBetterShrekArmor(target, 'shrek_dragon_scale')
              : false;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `DRAGONFIRE SWEEP! The Castle Dragon torches ${locLabel(state, dragonZone)}, forcing ${target.name} to dive behind scorched stone pillars just ahead of the flames${salvagedScale ? `—where ${target.name} salvages shed crimson plates to forge Dragon-Scale Knight Armor` : ''}!`,
            involvedIds: [target.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            text: `DRAGONFIRE SWEEP! The Castle Dragon roars across ${locLabel(state, dragonZone)}, searing ${target.name} with a blistering wave of dragonfire!`,
            involvedIds: [target.id],
          });
          applyWound(target, 'Castle Dragon fire breath');
        }
      }
    }
  }

  void phaseLabel;
}

export function handleShrekKillRewards(
  state: EngineState,
  killer: TributeState,
  victim: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string
): void {
  if (state.config.arenaThemeId !== 'shreks_swamp') return;
  const vbs = victim.biomeState;
  const kbs = ensureShrekTribute(killer);
  if (!vbs) return;

  if (vbs.shrekFarquaadBounty) {
    vbs.shrekFarquaadBounty = false;
    const sys = ensureShrekSys(state);
    if (sys.shrekFarquaadBountyTargetId === victim.id) {
      sys.shrekFarquaadBountyTargetId = null;
    }
    killer.donationFund = (killer.donationFund ?? 0) + 30;
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      text: `ROYAL BOUNTY COLLECTED! Duloc heralds drop a velvet purse of +30 sponsor funds to ${killer.name} for bringing down Lord Farquaad’s marked outlaw ${victim.name}!`,
      involvedIds: [killer.id, victim.id],
    });
  }

  if (vbs.shrekHasMagicMirror && !kbs.shrekHasMagicMirror) {
    vbs.shrekHasMagicMirror = false;
    kbs.shrekHasMagicMirror = true;
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      text: `${killer.name} claims the ornate Magic Mirror from ${victim.name}’s pack.`,
      involvedIds: [killer.id, victim.id],
    });
  }

  if (vbs.shrekHasLovePotion && !kbs.shrekHasLovePotion) {
    vbs.shrekHasLovePotion = false;
    kbs.shrekHasLovePotion = true;
  }
  if (vbs.shrekHasFrogHex && !kbs.shrekHasFrogHex) {
    vbs.shrekHasFrogHex = false;
    kbs.shrekHasFrogHex = true;
  }
}

export function getShrekTributeTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs || !t.alive) return [];
  const tags: string[] = [];
  if (bs.sidekick) tags.push(`Sidekick: ${bs.sidekick}`);
  if ((bs.shrekHappilyEverAfterPhases ?? 0) > 0) tags.push('Happily Ever After');
  if (bs.shrekHasLovePotion) tags.push('Love Potion #9');
  if (bs.shrekHasFrogHex) tags.push('Frog Hex Vial');
  if ((bs.shrekFrogHexedPhases ?? 0) > 0) tags.push('Frog-Hexed!');
  if (bs.shrekHasMagicMirror) tags.push('Magic Mirror');
  if (bs.shrekHasWaffleOffering) tags.push('Waffle Offering');
  if (bs.shrekFarquaadBounty) tags.push('Farquaad Bounty!');
  if (bs.shrekRumpelCurseActive) tags.push('Rumpel Fine Print');
  return tags;
}

export function getShrekUniqueItemBadges(
  t: TributeState
): BiomeUniqueItemBadge[] {
  const bs = t.biomeState;
  if (!bs) return [];
  const items: BiomeUniqueItemBadge[] = [];
  if (bs.sidekick) {
    items.push({ label: `Sidekick: ${bs.sidekick}`, tone: 'emerald' });
  }
  if ((bs.shrekHappilyEverAfterPhases ?? 0) > 0) {
    items.push({
      label: 'Happily Ever After Potion',
      detail: `+2.0 Combat (${bs.shrekHappilyEverAfterPhases}p)`,
      tone: 'amber',
    });
  }
  if (bs.shrekHasLovePotion) {
    items.push({ label: 'Love Potion No. 9', detail: 'Instant Truce', tone: 'rose' });
  }
  if (bs.shrekHasFrogHex) {
    items.push({ label: 'Frog Hex Vial', detail: '-2.0 Enemy Hex', tone: 'emerald' });
  }
  if ((bs.shrekFrogHexedPhases ?? 0) > 0) {
    items.push({ label: 'Frog-Hexed', detail: `-2.0 Combat (${bs.shrekFrogHexedPhases}p)`, tone: 'purple' });
  }
  if (bs.shrekHasMagicMirror) {
    items.push({ label: 'Magic Mirror', detail: 'Intel & Hex Deflect', tone: 'sky' });
  }
  if (bs.shrekHasWaffleOffering) {
    items.push({ label: 'Waffle & Onion Stew', detail: 'Calms Shrek', tone: 'amber' });
  }
  if (bs.shrekFarquaadBounty) {
    items.push({ label: 'Farquaad Royal Bounty', detail: 'Hunted (+30 Reward)', tone: 'rose' });
  }
  if (bs.shrekRumpelCurseActive) {
    items.push({ label: 'Rumpelstiltskin Contract', detail: 'Fine Print Pending', tone: 'purple' });
  }
  return items;
}

export function getShrekMapOverlay(state: EngineState): BiomeMapOverlayState | null {
  if (state.config.arenaThemeId !== 'shreks_swamp') return null;
  const sys = state.biomeSystemState;
  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  const addBadge = (loc: LocationId, label: string, tone: 'danger' | 'warn' | 'info' | 'magic') => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    sectorOverlays[loc]!.badges.push({ label, tone });
  };

  const rage = Math.round(sys?.shrekOgreRage ?? 20);
  const rageTier = getShrekRageTierLabel(rage);
  if (sys?.shrekLocation) {
    entities.push({
      id: 'shrek',
      name: 'Shrek',
      location: sys.shrekLocation,
      colorHex: rage >= 80 ? '#DC2626' : '#65A30D',
      icon: 'giant',
      detail: `Ogre Rage: ${rage}% (${rageTier})`,
    });
    addBadge(sys.shrekLocation, rage >= 80 ? 'SHREK RAGE!' : 'Shrek Patrol', rage >= 80 ? 'danger' : 'warn');
  }
  if (sys?.shrekFarquaadBountyTargetId) {
    const bt = state.tributes[sys.shrekFarquaadBountyTargetId];
    if (bt && bt.alive) {
      addBadge(bt.location, `Bounty: ${bt.name}`, 'danger');
    }
  }
  if ((sys?.shrekDragonCalmedPhases ?? 0) > 0) {
    addBadge('lake', 'Dragon Calmed', 'magic');
  }

  return {
    bannerTitle: 'Shrek’s Swamp — Fairytale Chaos',
    bannerDetail:
      (sys?.shrekDragonCalmedPhases ?? 0) > 0
        ? `Ogre Rage: ${rageTier} · Castle Dragon charmed by Donkey`
        : `Ogre Rage: ${rageTier}${sys?.shrekFarquaadBountyTargetId && state.tributes[sys.shrekFarquaadBountyTargetId]?.alive ? ` · Bounty on ${state.tributes[sys.shrekFarquaadBountyTargetId].name}` : ''}`,
    meterLabel: 'Shrek Ogre Rage',
    meterPct: rage,
    meterTone: rage >= 75 ? 'danger' : rage >= 45 ? 'warn' : 'ok',
    entities,
    sectorOverlays,
  };
}
