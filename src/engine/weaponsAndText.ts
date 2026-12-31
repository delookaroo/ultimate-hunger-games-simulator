import {
  ArenaThemeId,
  ARMORS,
  BodyPart,
  EngineState,
  HateEntry,
  Morality,
  TributeState,
  WEAPONS,
  WeaponDef,
} from './types';
import { getArenaTheme, getFinalEventDef } from './arenaThemes';
import { getSuperpowerModeForBiome } from './biomes/biomeCatalog';
import {
  getArcticVeteranCombatBonus,
  getPowerCombatProfile,
  getSuperpowerCombatBonus,
  getSuperpowerMatchupBonus,
  PowerCombatProfile,
} from './specialBiomeSystems';
import { getBiomeCombatBonus } from './biomeMechanicsEngine';
import {
  getCanonGearCombatDelta,
  getCanonVehicleCombatMultiplier,
} from './crossBiomeVariables';
import { getSpringfieldStealthDelta } from './springfieldSystem';
import { getMatrixStealthDelta } from './matrixSystem';
import { getHyruleStealthDelta } from './hyruleSystem';
import { getArchipelagoStealthDelta } from './archipelagoSystem';
import { getCapitolStealthDelta } from './capitolSiegeSystem';
import {
  getComicArtifactCombatBonus,
  getComicMatchupBonus,
  getComicTributeCombatBonus,
  getLanternHuntingGroupMultiCorpsInfo,
} from './comicSystems';
import {
  DragonCombatEnvContext,
  generateDragonKillBlowMessage,
  generateDragonWoundMessage,
} from './dragonRiderSystem';
import {
  generateMonsterKillBlowMessage,
  generateMonsterWoundMessage,
  getMonsterCombatRating,
  getMonsterMatchupBonus,
  getTributeMonsterContext,
} from './monsterTamerCatalog';
import { canDualWieldPair, HALO_WEAPONS } from './haloCatalog';
import {
  equipOptimalHaloWeapons,
  getActiveCombatHaloVehicle,
  getActiveHaloVehicleScoreOverride,
  getHaloFootWeaponAndStatScore,
  getHaloLoadoutFlags,
  getHaloVehicleCrewRoles,
  getStatForWeapon,
  getTributeHaloVehicle,
} from './haloSystem';
import {
  formatMadMaxVehicleKill,
  formatMadMaxVehicleWound,
  getActiveCombatMadMaxVehicle,
  getActiveMadMaxVehicleScoreOverride,
  hasMadMaxGoggles,
} from './madMaxSystem';
import {
  formatStarWarsVehicleKill,
  formatStarWarsVehicleWound,
  getActiveStarWarsVehicleScoreOverride,
  getStarWarsMatchupBonus,
} from './starWarsSystem';
import { getStarTrekMatchupBonus } from './starTrekSystem';

let activeHaloStateRef: EngineState | null = null;
export function setActiveHaloStateRef(state: EngineState | null): void {
  activeHaloStateRef = state;
}

let activeCombatStateRef: EngineState | null = null;
export function setActiveCombatStateRef(state: EngineState | null): void {
  activeCombatStateRef = state;
}

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function rollChance(probability: number): boolean {
  return Math.random() < probability;
}

export interface PronounSet {
  subj: string;
  obj: string;
  poss: string;
  possPro: string;
  refl: string;
  isPlural: boolean;
}

export function getPronouns(t: Pick<TributeState, 'pronouns'>): PronounSet {
  if (t.pronouns === 'he/him') {
    return {
      subj: 'he',
      obj: 'him',
      poss: 'his',
      possPro: 'his',
      refl: 'himself',
      isPlural: false,
    };
  }
  if (t.pronouns === 'she/her') {
    return {
      subj: 'she',
      obj: 'her',
      poss: 'her',
      possPro: 'hers',
      refl: 'herself',
      isPlural: false,
    };
  }
  return {
    subj: 'they',
    obj: 'them',
    poss: 'their',
    possPro: 'theirs',
    refl: 'themselves',
    isPlural: true,
  };
}

export function cap(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Prepends the proper English indefinite article ("a" or "an") to a noun phrase,
 * handling common silent-h / consonant-sound-u exceptions (e.g. "an hour", "a uniform").
 */
export function withIndefArticle(nounPhrase: string, capitalize = false): string {
  const trimmed = nounPhrase.trim();
  if (!trimmed) return trimmed;
  if (/^(a|an|the)\s+/i.test(trimmed)) {
    return capitalize ? cap(trimmed) : trimmed;
  }
  const lower = trimmed.toLowerCase();
  const consonantSoundVowel = /^(uni|use|user|util|euro|one|once|ubiquit|uran|ukulele|eulogy|euphem)/.test(
    lower
  );
  const silentH = /^(hour|honest|honor|honour|heir|herb\b)/.test(lower);
  const useAn = silentH || (/^[aeiou]/.test(lower) && !consonantSoundVowel);
  const article = useAn ? (capitalize ? 'An' : 'an') : capitalize ? 'A' : 'a';
  return `${article} ${trimmed}`;
}

export function formatNameList(names: string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function formatTributeNames(tributes: Pick<TributeState, 'name'>[]): string {
  return formatNameList(tributes.map((t) => t.name));
}

export function deduplicateHateReasons(
  entries: Pick<HateEntry, 'kind' | 'reason'>[]
): string[] {
  const killedLoverNames = new Set<string>();
  const loverRe = /^killing (his|her|their) romantic partner (.+)$/i;
  const allyRe = /^killing (his|her|their) ally (.+)$/i;
  const defectRe = /^trying to defect to the enemy\b/i;

  for (const h of entries) {
    const trimmed = h.reason.trim();
    const m = trimmed.match(loverRe);
    if (m && m[2]) {
      killedLoverNames.add(m[2].trim().toLowerCase());
    }
  }

  const seen = new Set<string>();
  const result: string[] = [];
  const allyKilledNames: string[] = [];
  const allyKilledSet = new Set<string>();
  let allyKillPoss = 'their';
  let allyKillPlaceholderIdx = -1;
  let defectCount = 0;
  let defectFirstIdx = -1;

  for (const h of entries) {
    const trimmed = h.reason.trim();
    if (!trimmed) continue;
    const allyMatch = trimmed.match(allyRe);
    if (allyMatch && allyMatch[2]) {
      const name = allyMatch[2].trim();
      const lowerName = name.toLowerCase();
      if (killedLoverNames.has(lowerName)) {
        continue;
      }
      if (!allyKilledSet.has(lowerName)) {
        allyKilledSet.add(lowerName);
        if (allyKillPlaceholderIdx === -1) {
          allyKillPoss = allyMatch[1].toLowerCase();
          allyKillPlaceholderIdx = result.length;
          result.push(trimmed);
        }
        allyKilledNames.push(name);
      }
      continue;
    }
    if (defectRe.test(trimmed)) {
      if (!seen.has(trimmed)) {
        seen.add(trimmed);
        defectCount += 1;
        if (defectFirstIdx === -1) {
          defectFirstIdx = result.length;
          result.push(trimmed);
        } else if (defectCount >= 2) {
          result[defectFirstIdx] = 'repeatedly trying to defect to the enemy';
        }
      }
      continue;
    }
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      result.push(trimmed);
    }
  }

  if (allyKillPlaceholderIdx !== -1 && allyKilledNames.length >= 2) {
    result[allyKillPlaceholderIdx] = `killing ${allyKillPoss} allies ${formatNameList(
      allyKilledNames
    )}`;
  }

  return result;
}

export function lowercaseClauseLead(sentence: string): string {
  return sentence.replace(
    /^(With|From|In|During|Before|After|Through|Without|Despite|Amid|Across|Behind|Beneath|Raising|Drawing|Spinning|Lunging|Leaping|Dropping|Stepping|Swinging|Driving|Aiming|Loosing|Hurling|Firing|Throwing|Seeing|Hearing|A|An|The)\b/,
    (word) => word.toLowerCase()
  );
}

export function formatHateReasonsList(
  entries: Pick<HateEntry, 'kind' | 'reason'>[]
): string {
  return formatNameList(deduplicateHateReasons(entries));
}

export function v(
  t: Pick<TributeState, 'pronouns'>,
  singular: string,
  plural: string
): string {
  return t.pronouns === 'they/them' ? plural : singular;
}

export function pv(
  party: Pick<TributeState, 'name'>[],
  singular: string,
  plural: string
): string {
  return party.length === 1 ? singular : plural;
}

const PLURAL_WEAPON_IDS = new Set([
  'daggers',
  'throwing_axes',
  'chakram',
  'fists',
  'cinder_bolas',
  'crystal_kunai',
]);

export function formatWeaponWithArticle(weaponId: string): string {
  const wep = WEAPONS[weaponId];
  const name = (wep?.name ?? weaponId.replace(/_/g, ' ')).toLowerCase();
  if (PLURAL_WEAPON_IDS.has(weaponId)) {
    return name;
  }
  const useAn = /^[aeiou]/i.test(name) && !/^(uni|use|eu|one\b)/i.test(name);
  return `${useAn ? 'an' : 'a'} ${name}`;
}

export function canUseWeapon(t: TributeState, weaponId: string): boolean {
  const w = WEAPONS[weaponId];
  if (!w) return false;
  if (w.statType === 'either') return true;
  if (t.combatStatPreference === 'either') return true;
  if (w.statType === t.combatStatPreference) return true;
  // Stat-flexible rule: a tribute CAN use a weapon of their lower combat stat whenever
  // (lowerStat + weaponTier) produces a strictly higher combat score than their current weapon!
  const candidateScore = getStatForWeapon(t, weaponId) + w.tier;
  const currentScore = getHaloFootWeaponAndStatScore(t).total;
  if (candidateScore > currentScore) return true;
  // In Halo Ring, dual-wield pairings may also combine a cross-stat weapon profitably
  if (HALO_WEAPONS[weaponId]?.dualWield && t.weaponId && canDualWieldPair(t.weaponId, weaponId)) {
    const dualScore = getHaloFootWeaponAndStatScore(t, t.weaponId, weaponId).total;
    if (dualScore > currentScore) return true;
  }
  return false;
}

export function getCombatStatValue(t: TributeState): number {
  return getHaloFootWeaponAndStatScore(t).statUsed;
}

export function getCombatScore(t: TributeState): number {
  // Arctic Horror: Once a Thing is exposed and transformed, none of its pre-exposure weapons
  // or armor contribute to combat score, and it fights at a significant disadvantage vs armed humans.
  if (t.isAssimilatedThing && t.thingExposed) {
    return Math.max(
      0.5,
      Math.round((Math.max(0, t.str) * 0.55 + Math.max(0, t.dex) * 0.35 + 1.0) * 10) / 10
    );
  }

  const w = WEAPONS[t.weaponId];
  const aTier = ARMORS[t.armorId]?.tier ?? 0;
  const honingBonus =
    t.hasObsidianHoning && w && w.id !== 'fists' && w.style === 'melee' ? 1 : 0;
  const biomeEdgeBonus = t.biomeCraftedPerk === 'combat_edge' ? 1 : 0;
  const superpowerBonus = getSuperpowerCombatBonus(
    t,
    activeCombatNightPhase,
    activeDragonCombatEnv,
    activeCombatThemeId as ArenaThemeId | undefined
  );
  const comicArtifactBonus = getComicArtifactCombatBonus(t);
  const comicTributeBonus = getComicTributeCombatBonus(
    t,
    Boolean(activeDragonCombatEnv.isThunderstorm || activeCombatHudsonGale),
    activeCombatThemeId === 'spiderman_nyc' || activeCombatThemeId === 'batman_gotham',
    activeLanternDecreeId,
    activeCombatNightPhase,
    activeCombatThemeId === 'batman_gotham'
  );
  const lanternMultiCorpsBonus =
    activeCombatStateRef?.config.arenaThemeId === 'green_lantern_oa' &&
    t.alive &&
    !t.isBlackLantern &&
    !t.isBlackLanternMinion &&
    t.lanternColor !== 'Black'
      ? getLanternHuntingGroupMultiCorpsInfo(activeCombatStateRef, t).bonus
      : 0;
  const biomeSystemBonus = getBiomeCombatBonus(t, activeCombatNightPhase, activeCombatStateRef);
  const monsterRatingBonus = getMonsterCombatRating(t);
  let evolvingTraitsBonus = 0;
  if (t.evolvingTraits?.includes('battle_hardened')) evolvingTraitsBonus += 1;
  if (t.evolvingTraits?.includes('unbreakable_resolve')) evolvingTraitsBonus += 1;
  if (t.evolvingTraits?.includes('haunted_by_guilt') && t.kills <= 2) {
    evolvingTraitsBonus -= 1;
  }
  if (t.openingAmbushBonusActive && t.evolvingTraits?.includes('arena_stalker')) {
    evolvingTraitsBonus += 1.5;
  }

  const ambushPenalty = t.ambushCombatPenalty ?? 0;

  // Halo Vehicle Combat Score Override (unified solo OR multi-crew vehicle score:
  // vehicle tier + driver INT + gunner/passenger bonuses, NO driver weapon or armor tier!)
  if (activeHaloStateRef && activeHaloStateRef.config.arenaThemeId === 'halo_ring') {
    const vehOverride = getActiveHaloVehicleScoreOverride(activeHaloStateRef, t);
    if (vehOverride !== null) {
      return Math.max(
        0.5,
        vehOverride +
          biomeEdgeBonus +
          superpowerBonus +
          biomeSystemBonus +
          evolvingTraitsBonus -
          ambushPenalty
      );
    }
  }

  // Fury-Road Chrome Wasteland (mad_max): Red-Sand Dust-Wall visibility modifier & Unified Vehicle Score Override
  const madMaxDustModifier =
    activeCombatStateRef?.config.arenaThemeId === 'mad_max' &&
    activeCombatStateRef.biomeSystemState?.madMaxDustWallActive
      ? hasMadMaxGoggles(t)
        ? 0.8
        : -1.5
      : 0;

  if (activeCombatStateRef && activeCombatStateRef.config.arenaThemeId === 'mad_max') {
    const mmVehOverride = getActiveMadMaxVehicleScoreOverride(activeCombatStateRef, t);
    if (mmVehOverride !== null) {
      const mmVehMult = getCanonVehicleCombatMultiplier('war rig', activeCombatStateRef);
      return Math.max(
        0.5,
        Number((mmVehOverride * mmVehMult).toFixed(1)) +
          biomeEdgeBonus +
          superpowerBonus +
          biomeSystemBonus +
          madMaxDustModifier +
          evolvingTraitsBonus -
          ambushPenalty
      );
    }
  }

  // Star Wars: Tatooine (star_wars_tatooine): Master/Padawan & Sith Rule of Two synergy + Unified Repulsor Craft override
  let swPartnerSynergy = 0;
  if (
    activeCombatStateRef?.config.arenaThemeId === 'star_wars_tatooine' &&
    t.biomeState?.swForcePartnerId
  ) {
    const partner = activeCombatStateRef.tributes[t.biomeState.swForcePartnerId];
    if (partner && partner.alive && partner.teamId && partner.teamId === t.teamId) {
      swPartnerSynergy =
        t.biomeState.forceAlignment === 'dark'
          ? 0.8
          : t.biomeState.forceAlignment === 'dark_jedi'
          ? 0.7
          : 0.6;
    }
  }
  if (
    activeCombatStateRef?.config.arenaThemeId === 'star_trek_enterprise' &&
    t.biomeState?.stDivision === 'command' &&
    t.teamId &&
    activeCombatStateRef.teams[t.teamId]
  ) {
    const alliesAlive = activeCombatStateRef.teams[t.teamId].memberIds.filter(
      (id) => id !== t.id && activeCombatStateRef?.tributes[id]?.alive
    ).length;
    if (alliesAlive > 0) {
      swPartnerSynergy += 0.8;
    }
  }
  if (activeCombatStateRef && activeCombatStateRef.config.arenaThemeId === 'star_wars_tatooine') {
    const swVehOverride = getActiveStarWarsVehicleScoreOverride(activeCombatStateRef, t);
    if (swVehOverride !== null) {
      const swVehMult = getCanonVehicleCombatMultiplier('landspeeder', activeCombatStateRef);
      return Math.max(
        0.5,
        Number((swVehOverride * swVehMult).toFixed(1)) +
          biomeEdgeBonus +
          superpowerBonus +
          biomeSystemBonus +
          swPartnerSynergy +
          evolvingTraitsBonus -
          ambushPenalty
      );
    }
  }

  // Foot weapon + stat score (handles Dual-Wield (t1+t2)*0.75 + weaker-stat rule,
  // Spartan MJOLNIR Tier-2 STR fists, and stat-flexible lower-stat weapon scoring!)
  const foot = getHaloFootWeaponAndStatScore(t);
  const canonGearDelta = getCanonGearCombatDelta(activeCombatStateRef, t);
  const haloOvershieldBonus = t.biomeState?.haloOvershield ? 4 : 0;
  const arcticHunterBonus = !t.isAssimilatedThing
    ? getArcticVeteranCombatBonus(t).vsTributes
    : 0;

  return Math.max(
    0.5,
    foot.total +
      aTier +
      canonGearDelta +
      haloOvershieldBonus +
      honingBonus +
      biomeEdgeBonus +
      superpowerBonus +
      comicArtifactBonus +
      comicTributeBonus +
      lanternMultiCorpsBonus +
      biomeSystemBonus +
      swPartnerSynergy +
      madMaxDustModifier +
      arcticHunterBonus +
      monsterRatingBonus +
      evolvingTraitsBonus -
      ambushPenalty
  );
}

/**
 * Returns matchup-specific combat score bonuses from non-classic biome weapon traits
 * and biome-crafted combat gear (Classic arena weapons have no biomeTrait, so bonus is 0).
 */
export function getMatchupWeaponTraitBonus(
  attacker: TributeState,
  defender: TributeState,
  explicitState?: EngineState | null
): number {
  // Exposed Things never benefit from pre-exposure weapon traits
  if (attacker.isAssimilatedThing && attacker.thingExposed) {
    return 0;
  }
  const attWep = WEAPONS[attacker.weaponId];
  const defWep = WEAPONS[defender.weaponId];
  const defIsExposedThing = Boolean(defender.isAssimilatedThing && defender.thingExposed);
  const defArmorTier = defIsExposedThing ? 0 : (ARMORS[defender.armorId]?.tier ?? 0);
  let bonus = 0;

  if (defIsExposedThing && (attacker.weaponId === 'flamethrower' || attacker.weaponId === 'cryo_flare_gun')) {
    bonus += 2.5;
  }

  const trait = attWep?.biomeTrait;
  if (trait === 'armor_pierce' || trait === 'sunder') {
    if (defArmorTier >= 1) bonus += 1;
  } else if (trait === 'shock') {
    if (defArmorTier >= 2) bonus += 1;
  } else if (trait === 'reach') {
    if (!defWep || (defWep.style !== 'ranged' && defWep.biomeTrait !== 'reach')) {
      bonus += 1;
    }
  } else if (trait === 'ambush') {
    if (activeArenaStealthBonus >= 0.05 || defArmorTier === 0) {
      bonus += 1;
    }
  } else if (trait === 'stagger') {
    if (defender.dex > attacker.dex) {
      bonus += 1;
    }
  }

  if (attacker.hasShockCoil && trait !== 'shock' && defArmorTier >= 2) {
    bonus += 1;
  }

  // Sunken Glass Biodome: standing seawater in the Flooded Trench supercharges Shock-Coils & electrical weapons!
  if (
    activeCombatThemeId === 'biodome' &&
    attacker.location === 'lake' &&
    (attacker.hasShockCoil ||
      trait === 'shock' ||
      attacker.weaponId === 'arc_baton' ||
      attacker.weaponId === 'taser_trident')
  ) {
    bonus += 0.8;
  }

  // Sinking Luxury Ocean Liner: flushing rival cover with a Bridge Brass Flare Pistol grants a tactical combat edge!
  if (activeCombatThemeId === 'sinking_ocean_liner' && attacker.biomeState?.shipFlareEdge) {
    bonus += 0.8;
    attacker.biomeState.shipFlareEdge = false;
  }

  // Halo matchup modifiers: Flying vehicle immunity to close-range weapons, Anti-Vehicle / Anti-Air, EMP, Supercombine, Active Camo
  if (
    activeCombatThemeId === 'halo_ring' ||
    Boolean(HALO_WEAPONS[attacker.weaponId]) ||
    Boolean(attacker.biomeState?.haloVehicleUid) ||
    Boolean(defender.biomeState?.haloVehicleUid)
  ) {
    const attFlags = getHaloLoadoutFlags(attacker);
    const defVeh = activeHaloStateRef ? getActiveCombatHaloVehicle(activeHaloStateRef, defender) : null;
    const attVeh = activeHaloStateRef ? getActiveCombatHaloVehicle(activeHaloStateRef, attacker) : null;

    if (defVeh && !attVeh) {
      if (defVeh.flying) {
        if (attFlags.allCloseRange) bonus -= 8;
        else if (attFlags.goodAgainstFlyingVehicles) bonus += 3;
        else if (attFlags.badAgainstVehicles) bonus -= 3;
      } else {
        if (attFlags.goodAgainstVehicles) bonus += 2.5;
        else if (attFlags.badAgainstVehicles) bonus -= 2.5;
      }
      if (attFlags.canEmp) bonus += 2;
    }
    if (attFlags.canSupercombine && !attVeh) {
      bonus += 1.5;
    }
    if ((attacker.biomeState?.haloActiveCamoTurns ?? 0) > 0) {
      bonus += 2;
    }
  }

  // Fury-Road Chrome Wasteland (mad_max) anti-vehicle & gyrocopter matchups
  const mmRef = explicitState ?? activeCombatStateRef;
  if (mmRef && mmRef.config.arenaThemeId === 'mad_max') {
    const defRig = getActiveCombatMadMaxVehicle(mmRef, defender);
    const attRig = getActiveCombatMadMaxVehicle(mmRef, attacker);
    if (defRig && !attRig) {
      const antiRig =
        attacker.weaponId === 'boom_spear' ||
        attacker.weaponId === 'madmax_valhalla_stick' ||
        attacker.weaponId === 'madmax_harpoon_gun' ||
        attacker.weaponId === 'madmax_bolt_sniper';
      if (defRig.flying) {
        if (attWep?.style === 'melee') bonus -= 4;
        else if (antiRig) bonus += 2.2;
      } else if (antiRig) {
        bonus += 2.0;
      }
    }
  }

  // Star Wars: Tatooine matchup bonuses (Blaster Deflection, Pure Beskar vs Lightsaber, Ion EMP vs Vehicles, Tracking Fob, Beggar's Canyon High Ground, Mos Eisley Quick-Draw)
  const swRef = explicitState ?? activeCombatStateRef;
  if (swRef && swRef.config.arenaThemeId === 'star_wars_tatooine') {
    bonus += getStarWarsMatchupBonus(attacker, defender, swRef);
  }

  // Star Trek: U.S.S. Enterprise matchup bonuses (Personal Cloaking Device vs Tricorder, Vulcan discipline)
  if (swRef && swRef.config.arenaThemeId === 'star_trek_enterprise') {
    bonus += getStarTrekMatchupBonus(attacker, defender);
  }

  // Vengeful matchup bonus: +3 vs vengeance target, +2 vs target's allies (current or at target's death), +1 vs anyone else
  if (attacker.evolvingTraits?.includes('vengeful_ruthless')) {
    const refState = explicitState ?? activeCombatStateRef ?? activeHaloStateRef;
    const targets = attacker.vengefulTargets ?? [];
    if (targets.some((vt) => vt.targetId === defender.id)) {
      bonus += 3;
    } else {
      let isTargetAlly = false;
      for (const vt of targets) {
        const target = refState?.tributes?.[vt.targetId];
        if (target && target.alive) {
          if (target.teamId && defender.teamId && target.teamId === defender.teamId) {
            isTargetAlly = true;
            break;
          }
        } else if (vt.allyIdsAtDeath && vt.allyIdsAtDeath.includes(defender.id)) {
          isTargetAlly = true;
          break;
        }
      }
      bonus += isTargetAlly ? 2 : 1;
    }
  }

  // Cold-Blooded: +1 matchup bonus against critically wounded targets
  if (
    attacker.evolvingTraits?.includes('cold_blooded') &&
    defender.criticalInjuries.length >= 1
  ) {
    bonus += 1;
  }

  bonus += getSuperpowerMatchupBonus(attacker, defender);
  bonus += getComicMatchupBonus(attacker, defender);
  bonus += getMonsterMatchupBonus(attacker, defender);

  return bonus;
}

export function chooseBestWeaponFromPool(
  t: TributeState,
  pool: string[],
  stickToCurrentIfTied = true
): { chosenId: string; remainingPool: string[] } {
  if (pool.length === 0) {
    return { chosenId: t.weaponId, remainingPool: pool };
  }

  // In Halo Ring (or whenever Halo weapons are in the pool), evaluate single weapons
  // AND all valid dual-wield pairs, plus cross-stat higher-tier upgrades!
  if (activeCombatThemeId === 'halo_ring' || pool.some((id) => Boolean(HALO_WEAPONS[id]))) {
    const res = equipOptimalHaloWeapons(t, pool);
    return { chosenId: t.weaponId, remainingPool: res.droppedIds };
  }

  const currentScore = getHaloFootWeaponAndStatScore(t).total;
  const usable = pool.filter((id) => canUseWeapon(t, id));
  if (usable.length === 0) {
    return { chosenId: t.weaponId, remainingPool: pool };
  }
  const scored = usable.map((id) => ({
    id,
    score: getStatForWeapon(t, id) + (WEAPONS[id]?.tier ?? 0),
  }));
  const bestPoolScore = Math.max(...scored.map((s) => s.score));
  if (bestPoolScore < currentScore) {
    return { chosenId: t.weaponId, remainingPool: pool };
  }
  if (bestPoolScore === currentScore && stickToCurrentIfTied && t.weaponId !== 'fists') {
    return { chosenId: t.weaponId, remainingPool: pool };
  }
  const topChoices = scored.filter((s) => s.score === bestPoolScore).map((s) => s.id);
  const chosenId = pickRandom(topChoices);
  const idx = pool.indexOf(chosenId);
  const nextPool = [...pool];
  if (idx >= 0) {
    nextPool.splice(idx, 1);
  }
  if (t.weaponId !== 'fists' && t.weaponId !== chosenId) {
    nextPool.push(t.weaponId);
  }
  return { chosenId, remainingPool: nextPool };
}

export function chooseBestArmorFromPool(
  t: TributeState,
  pool: string[]
): { chosenId: string; remainingPool: string[] } {
  const currentTier = ARMORS[t.armorId]?.tier ?? 0;
  if (pool.length === 0) {
    return { chosenId: t.armorId, remainingPool: pool };
  }
  const bestTier = Math.max(...pool.map((id) => ARMORS[id]?.tier ?? 0));
  if (bestTier <= currentTier) {
    return { chosenId: t.armorId, remainingPool: pool };
  }
  const topChoices = pool.filter((id) => (ARMORS[id]?.tier ?? 0) === bestTier);
  const chosenId = pickRandom(topChoices);
  const idx = pool.indexOf(chosenId);
  const nextPool = [...pool];
  if (idx >= 0) {
    nextPool.splice(idx, 1);
  }
  if (t.armorId !== 'none') {
    nextPool.push(t.armorId);
  }
  return { chosenId, remainingPool: nextPool };
}

let bloodMoonActive = false;
let activeArenaStealthBonus = 0;
let activeCombatNightPhase = false;
let activeDragonCombatEnv: DragonCombatEnvContext = {
  isNight: false,
  isRain: false,
  isThunderstorm: false,
  isHeatwave: false,
  isFreezing: false,
  isFog: false,
};

export function setBloodMoonActive(active: boolean): void {
  bloodMoonActive = active;
}

export function isBloodMoonActive(): boolean {
  return bloodMoonActive;
}

export function setActiveArenaStealthBonus(bonus: number): void {
  activeArenaStealthBonus = bonus;
}

export function setActiveCombatNightPhase(isNight: boolean): void {
  activeCombatNightPhase = isNight;
}

let activeCombatThemeId: string | undefined;
let activeCombatHudsonGale = false;
let activeLanternDecreeId: string | null = null;

export function setActiveDragonCombatEnv(env: DragonCombatEnvContext): void {
  activeDragonCombatEnv = env;
}

export function setActiveComicCombatContext(
  themeId: string | undefined,
  isHudsonGale: boolean,
  lanternDecreeId: string | null = null
): void {
  activeCombatThemeId = themeId;
  activeCombatHudsonGale = isHudsonGale;
  activeLanternDecreeId = lanternDecreeId;
}

export function getBaseEffectiveMorality(t: TributeState): Morality {
  const insanityLevel = t.criticalInjuries.filter((c) => c.kind === 'insanity').length;
  if (insanityLevel >= 2) return 'evil';
  if (insanityLevel === 1) {
    if (t.morality === 'good') return 'neutral';
    return 'evil';
  }
  return t.morality;
}

export function getEffectiveMorality(t: TributeState): Morality {
  let base = getBaseEffectiveMorality(t);
  const swAlign = t.biomeState?.forceAlignment;
  if (swAlign === 'light' && base !== 'good') {
    base = 'good';
  } else if (swAlign === 'dark' && base !== 'evil') {
    base = 'evil';
  }
  if (!bloodMoonActive) return base;
  if (base === 'good') return 'neutral';
  return 'evil';
}

export function isSuperEvil(t: TributeState): boolean {
  return bloodMoonActive && getBaseEffectiveMorality(t) === 'evil';
}

export function getWinProbability(diff: number): number {
  if (diff >= 12) return 1;
  if (diff <= -12) return 0;
  return (12 + diff) / 24;
}

export function getWoundProbability(winnerDiff: number): number {
  // winnerDiff = winnerScore - loserScore
  if (winnerDiff >= 12) return 0;
  const clamped = Math.max(-11, Math.min(11, winnerDiff));
  return (12 - clamped) / 48;
}

export function getSpareProbability(
  leaderMorality: Morality,
  loserCha: number,
  winnerTeamSize: number,
  superEvil = false
): number {
  if (superEvil) return 0;
  let effectiveMorality: Morality | 'guaranteed_kill' = leaderMorality;
  if (winnerTeamSize >= 5) {
    if (leaderMorality === 'good') effectiveMorality = 'evil';
    else effectiveMorality = 'guaranteed_kill';
  } else if (winnerTeamSize >= 3) {
    if (leaderMorality === 'good') effectiveMorality = 'neutral';
    else if (leaderMorality === 'neutral') effectiveMorality = 'evil';
    else effectiveMorality = 'guaranteed_kill';
  }

  if (effectiveMorality === 'guaranteed_kill') return 0;

  const c = Math.max(-2, Math.min(4, loserCha));
  if (effectiveMorality === 'evil') {
    if (c <= 0) return 0;
    return c * 0.05; // 1->5%, 2->10%, 3->15%, 4->20%
  }
  if (effectiveMorality === 'neutral') {
    return (c + 2) * 0.1; // -2->0%, -1->10%, 0->20%, ..., 4->60%
  }
  // good
  return 0.1 + (c + 2) * 0.15; // -2->10%, -1->25%, ..., 4->100%
}

export function getPersuasionProbability(cha: number, multiplier = 1): number {
  let base: number;
  if (cha <= -2) base = 0;
  else if (cha === -1) base = 0.05;
  else if (cha === 0) base = 0.2;
  else if (cha === 1) base = 0.35;
  else if (cha === 2) base = 0.5;
  else if (cha === 3) base = 0.65;
  else if (cha === 4) base = 0.8;
  else if (cha === 5) base = 0.95;
  else base = 1;
  const mult = typeof multiplier === 'number' && !Number.isNaN(multiplier) ? multiplier : 1;
  return Math.max(0, Math.min(1, base * mult));
}

export function getTributePersuasionProbability(
  actor: Pick<TributeState, 'cha' | 'evolvingTraits'>,
  multiplier = 1
): number {
  const base = getPersuasionProbability(actor.cha, multiplier);
  if (actor.evolvingTraits?.includes('silver_tongued')) {
    return Math.max(0, Math.min(0.98, base + 0.18));
  }
  return base;
}

export function getPerceptionProbability(intScore: number): number {
  if (intScore <= -2) return 0;
  if (intScore === -1) return 0.05;
  if (intScore === 0) return 0.2;
  if (intScore === 1) return 0.35;
  if (intScore === 2) return 0.5;
  if (intScore === 3) return 0.65;
  return 0.8;
}

export function getStealthProbability(sneakerDex: number, observerInt: number): number {
  const diff = sneakerDex - observerInt;
  if (diff >= 5) return 1;
  if (diff <= -5) return 0;
  return (5 + diff) * 0.1;
}

export function getEffectiveStealthProbability(
  sneaker: TributeState,
  observer: TributeState,
  multiplier = 1
): number {
  if ((sneaker.biomeState?.lidlessEyeMarkedTurns ?? 0) > 0) {
    return 0;
  }
  const secretIdStealthBonus = sneaker.secretIdentityStatus === 'protected' ? 0.12 : 0;
  const stalkerBonus = sneaker.evolvingTraits?.includes('arena_stalker') ? 0.18 : 0;
  const springfieldSneakDelta = getSpringfieldStealthDelta(sneaker);
  const matrixSneakDelta = getMatrixStealthDelta(sneaker);
  const hyruleSneakDelta = getHyruleStealthDelta(sneaker);
  const archipelagoSneakDelta = getArchipelagoStealthDelta(sneaker);
  const capitolSneakDelta = getCapitolStealthDelta(sneaker);
  const springfieldObserverBonus = observer.biomeState?.mutation === 'three_eyes' ? 0.18 : 0;
  const matrixObserverBonus =
    (observer.biomeState?.matrixOracleForesightPhases ?? 0) > 0 || observer.biomeState?.matrixIsTheOne
      ? 0.15
      : 0;
  const archBloodRainObserverPenalty =
    (observer.biomeState?.archBloodRainBlindedTurns ?? 0) > 0 ? -0.20 : 0;
  const observerInstinctPenalty =
    (observer.evolvingTraits?.includes('survivors_instinct') ? 0.12 : 0) +
    (observer.evolvingTraits?.includes('arena_stalker') ? 0.08 : 0) +
    springfieldObserverBonus +
    matrixObserverBonus +
    archBloodRainObserverPenalty;
  const base = Math.max(
    0,
    Math.min(
      1,
      getStealthProbability(sneaker.dex, observer.int) +
        activeArenaStealthBonus +
        secretIdStealthBonus +
        stalkerBonus +
        springfieldSneakDelta +
        matrixSneakDelta +
        hyruleSneakDelta +
        archipelagoSneakDelta +
        capitolSneakDelta -
        observerInstinctPenalty
    )
  );
  let prob = Math.max(0, Math.min(1, base * multiplier));
  if (observer.hasConcussionHearingLoss) {
    // Concussion & partial hearing loss makes observer half as likely to succeed against stealth checks
    prob = 1 - (1 - prob) * 0.5;
  }
  return prob;
}

export function getAnimalOrPerceptionCheckProbability(stat: number): number {
  // -2: 0%, -1: 12.5%, 0: 25%, 1: 37.5%, 2: 50%, 3: 62.5%, 4: 75%
  return Math.max(0, Math.min(0.75, (stat + 2) * 0.125));
}

export function getQuicksandStrengthCheckProbability(str: number): number {
  // -2: 0%, -1: 5%, 0: 20%, 1: 35%, 2: 50%, 3: 65%, 4: 80%
  if (str <= -2) return 0;
  return Math.max(0, Math.min(0.8, 0.2 + str * 0.15));
}

export function getChaseEscapeProbability(runnerDex: number, fighterDex: number): number {
  const diff = runnerDex - fighterDex;
  if (diff >= 3) return 1;
  if (diff <= -5) return 0;
  return 0.625 + diff * 0.125;
}

export interface EncounterDecisionOdds {
  run: number;
  persuade: number;
  fight: number;
}

export type EncounterDecision = 'run' | 'persuade' | 'fight';

export function getEncounterDecisionOdds(
  diffMembers: number,
  courage: TributeState['courage']
): EncounterDecisionOdds {
  if (diffMembers >= 5) {
    return { run: 0, persuade: 0, fight: 1 };
  }
  if (diffMembers === 4) {
    if (courage === 'cowardly') return { run: 0, persuade: 0.25, fight: 0.75 };
    return { run: 0, persuade: 0.05, fight: 0.95 };
  }
  if (diffMembers === 3) {
    if (courage === 'cowardly') return { run: 0.1, persuade: 0.45, fight: 0.45 };
    return { run: 0, persuade: 0.1, fight: 0.9 };
  }
  if (diffMembers === 2) {
    if (courage === 'cowardly') return { run: 0.3, persuade: 0.4, fight: 0.3 };
    return { run: 0, persuade: 0.2, fight: 0.8 };
  }
  if (diffMembers === 1) {
    if (courage === 'cowardly') return { run: 0.5, persuade: 0.35, fight: 0.15 };
    if (courage === 'neutral') return { run: 0.15, persuade: 0.25, fight: 0.6 };
    return { run: 0, persuade: 0.3, fight: 0.7 };
  }
  if (diffMembers === 0) {
    if (courage === 'cowardly') return { run: 0.7, persuade: 0.3, fight: 0 };
    if (courage === 'neutral') return { run: 0.3, persuade: 0.3, fight: 0.4 };
    return { run: 0, persuade: 0.4, fight: 0.6 };
  }
  if (diffMembers === -1) {
    if (courage === 'cowardly') return { run: 0.8, persuade: 0.2, fight: 0 };
    if (courage === 'neutral') return { run: 0.4, persuade: 0.3, fight: 0.3 };
    return { run: 0.1, persuade: 0.4, fight: 0.5 };
  }
  if (diffMembers === -2) {
    if (courage === 'cowardly') return { run: 0.9, persuade: 0.1, fight: 0 };
    if (courage === 'neutral') return { run: 0.55, persuade: 0.25, fight: 0.2 };
    return { run: 0.3, persuade: 0.3, fight: 0.4 };
  }
  if (diffMembers === -3) {
    if (courage === 'cowardly') return { run: 1, persuade: 0, fight: 0 };
    if (courage === 'neutral') return { run: 0.7, persuade: 0.2, fight: 0.1 };
    return { run: 0.5, persuade: 0.2, fight: 0.3 };
  }
  if (diffMembers === -4) {
    if (courage === 'cowardly') return { run: 1, persuade: 0, fight: 0 };
    if (courage === 'neutral') return { run: 0.8, persuade: 0.15, fight: 0.05 };
    return { run: 0.7, persuade: 0.1, fight: 0.2 };
  }
  // diffMembers <= -5
  if (courage === 'cowardly') return { run: 1, persuade: 0, fight: 0 };
  if (courage === 'neutral') return { run: 0.95, persuade: 0, fight: 0.05 };
  return { run: 0.9, persuade: 0, fight: 0.1 };
}

export function getEffectiveEncounterDecisionOdds(
  diffMembers: number,
  courage: TributeState['courage'],
  allowRun: boolean,
  allowPersuade: boolean,
  persuadeScale = 1,
  options?: {
    arcticCoop?: boolean;
    arcticFinalTwoHumans?: boolean;
    godzillaCoop?: boolean;
    isSoloThing?: boolean;
  }
): EncounterDecisionOdds {
  const base = getEncounterDecisionOdds(diffMembers, courage);
  let run = allowRun ? base.run : 0;
  let persuade = allowPersuade ? base.persuade * persuadeScale : 0;
  let fight = base.fight;
  if (options?.isSoloThing && allowPersuade) {
    // Solo unexposed Things constantly try to infiltrate & join teams!
    persuade = Math.max(persuade, 0.25) * 14;
    run *= 0.12;
    fight *= 0.12;
  } else if (options?.arcticFinalTwoHumans) {
    // Outpost 31 Final 2 living humans: strongly reluctant to fight each other
    if (allowPersuade) {
      persuade = Math.max(persuade, 0.30) * 8.0;
    }
    if (allowRun) {
      run = Math.max(run, 0.30) * 4.0;
    }
    fight *= 0.08;
  } else if (options?.arcticCoop) {
    // Arctic Horror Station: strongly suppress normal tribute-vs-tribute fighting so
    // gameplay focuses on joining/leaving teams, paranoia, Things, and investigations
    if (allowPersuade) {
      persuade = Math.max(persuade, 0.28) * 6.0;
    }
    if (allowRun) {
      run = Math.max(run, 0.24) * 1.8;
    }
    fight *= 0.14;
  } else if (options?.godzillaCoop) {
    // Godzilla: Tokyo Kaiju Zone — desperate survival against giant Kaiju encourages
    // cooperation/alliances and fleeing rather than senseless PvP skirmishes
    if (allowPersuade) {
      persuade = Math.max(persuade, 0.26) * 3.8;
    }
    if (allowRun) {
      run = Math.max(run, 0.24) * 2.4;
    }
    fight *= 0.26;
  }
  const total = run + persuade + fight;
  if (total <= 0) {
    if (allowPersuade && base.fight === 0) {
      return { run: 0, persuade: 1, fight: 0 };
    }
    return { run: 0, persuade: 0, fight: 1 };
  }
  return {
    run: run / total,
    persuade: persuade / total,
    fight: fight / total,
  };
}

export function chooseEncounterDecision(
  diffMembers: number,
  courage: TributeState['courage'],
  allowRun: boolean,
  allowPersuade: boolean,
  persuadeScale = 1,
  options?: {
    arcticCoop?: boolean;
    arcticFinalTwoHumans?: boolean;
    godzillaCoop?: boolean;
    isSoloThing?: boolean;
  }
): EncounterDecision {
  const odds = getEffectiveEncounterDecisionOdds(
    diffMembers,
    courage,
    allowRun,
    allowPersuade,
    persuadeScale,
    options
  );
  const r = Math.random();
  if (r < odds.run) return 'run';
  if (r < odds.run + odds.persuade) return 'persuade';
  return 'fight';
}

/**
 * Returns the tribute's active superpower/gimmick combat profile when their ability
 * functions as their weapon (either in any superpower/gimmick biome or when unarmed).
 */
export function resolveActivePowerProfile(
  attacker: TributeState,
  weapon: WeaponDef,
  arenaThemeId?: ArenaThemeId
): PowerCombatProfile | null {
  const profile = getPowerCombatProfile(attacker);
  if (!profile) return null;
  if (arenaThemeId === 'mortal_kombat_outworld' && weapon.id !== 'fists' && weapon.tier >= 2) {
    // Mortal Kombat blends signature weapons (~48%) and Kombat Powers (~52%) in regular combat!
    if (Math.random() < 0.48) {
      return null;
    }
    return profile;
  }
  if (weapon.id === 'fists' || Boolean(getSuperpowerModeForBiome(arenaThemeId ?? 'classic'))) {
    return profile;
  }
  return null;
}

export function generateKillBlowMessage(
  attacker: TributeState,
  victim: TributeState,
  weapon: WeaponDef,
  options?: {
    finalEventType?: 'mutts' | 'lizard_mutts' | 'dome' | 'flood' | 'birds' | 'blizzard' | null;
    arenaThemeId?: ArenaThemeId;
  }
): { message: string; causeOfDeath: string; isGruesomeEvil?: boolean } {
  const a = attacker.name;
  const vName = victim.name;
  const ap = getPronouns(attacker);
  const vp = getPronouns(victim);

  // Arctic Horror: Exposed Things fight exclusively with horrific shifting anatomy — NEVER with pre-exposure weapons!
  if (attacker.isAssimilatedThing && attacker.thingExposed) {
    const thingKills: [string, string][] = [
      [
        `The exposed ${a}-Thing's chest splits lengthwise into tooth-lined ribs that clamp around ${vName}, crushing ${vp.obj} in a spray of crimson frost.`,
        `torn apart by the exposed ${a}-Thing`,
      ],
      [
        `With an ear-splitting metallic shriek, the exposed ${a}-Thing whips barbed flesh-tendrils out of its ruptured forearm, skewering ${vName} straight through the chest.`,
        `impaled by the exposed ${a}-Thing's flesh-tendrils`,
      ],
      [
        `The exposed ${a}-Thing's jaw unhinges past its collarbone and blasts scalding corrosive bile across ${vName}, dissolving ${vp.obj} into the snow.`,
        `dissolved by the exposed ${a}-Thing's corrosive bile`,
      ],
      [
        `Spidery tendon-legs erupt from the exposed ${a}-Thing's neck as its split skull leaps onto ${vName}, tearing out ${vp.poss} throat before ${vp.subj} can scream.`,
        `mauled by the exposed ${a}-Thing`,
      ],
      [
        `Jagged bone-blades burst through the exposed ${a}-Thing's elongated fingers, slashing deep across ${vName}'s torso and dragging ${vp.obj} down into the blood-soaked ice.`,
        `slashed apart by the exposed ${a}-Thing's bone-blades`,
      ],
      [
        `The exposed ${a}-Thing's torso blooms into a writhing cluster of crab-like claws that seize ${vName} by the shoulders and snap ${vp.poss} spine.`,
        `crushed by the exposed ${a}-Thing`,
      ],
      [
        `Thick muscular tendrils lash out from the exposed ${a}-Thing's split abdomen, coiling around ${vName}'s neck and slamming ${vp.obj} fatally against the frozen steel bulkhead.`,
        `strangled and slammed by the exposed ${a}-Thing`,
      ],
      [
        `The exposed ${a}-Thing lunges on inverted joints, driving twin hardened marrow-spikes straight through ${vName}'s ribcage.`,
        `skewered by the exposed ${a}-Thing`,
      ],
    ];
    const picked = pickRandom(thingKills);
    return { message: picked[0], causeOfDeath: picked[1], isGruesomeEvil: true };
  }

  // Fury-Road Chrome Wasteland (mad_max): bespoke vehicle kill messages when actively mounted
  if (
    (options?.arenaThemeId === 'mad_max' ||
      activeCombatStateRef?.config.arenaThemeId === 'mad_max') &&
    activeCombatStateRef
  ) {
    const mmKill = formatMadMaxVehicleKill(activeCombatStateRef, attacker, victim);
    if (mmKill) {
      return {
        message: mmKill.message,
        causeOfDeath: mmKill.causeOfDeath,
        isGruesomeEvil: false,
      };
    }
  }

  // Star Wars: Tatooine: bespoke repulsor craft & AT-ST kill messages when actively mounted
  if (
    (options?.arenaThemeId === 'star_wars_tatooine' ||
      activeCombatStateRef?.config.arenaThemeId === 'star_wars_tatooine') &&
    activeCombatStateRef
  ) {
    const swKill = formatStarWarsVehicleKill(activeCombatStateRef, attacker, victim);
    if (swKill) {
      return {
        message: swKill.message,
        causeOfDeath: swKill.causeOfDeath,
        isGruesomeEvil: false,
      };
    }
  }

  // Halo Ring: bespoke vehicle kill messages when the attacker is actively fighting in a Halo vehicle
  if (
    (options?.arenaThemeId === 'halo_ring' ||
      activeHaloStateRef?.config.arenaThemeId === 'halo_ring') &&
    activeHaloStateRef
  ) {
    const activeVeh = getActiveCombatHaloVehicle(activeHaloStateRef, attacker);
    if (activeVeh) {
      const vhWrap = getTributeHaloVehicle(activeHaloStateRef, attacker);
      const crewSeats = vhWrap ? getHaloVehicleCrewRoles(activeHaloStateRef, vhWrap.instance) : [];
      const va =
        crewSeats.length > 1
          ? `${crewSeats[0].tribute.name}'s crew (${crewSeats.map((s) => s.tribute.name).join(', ')})`
          : a;
      const vPoss = crewSeats.length > 1 ? 'their' : ap.poss;
      const causeOwner =
        crewSeats.length > 1
          ? `${crewSeats.map((s) => s.tribute.name).join(' & ')}'s`
          : `${a}'s`;
      const mongooseFiringPassenger =
        activeVeh.id === 'mongoose'
          ? crewSeats.find(
              (s) =>
                s.role === 'Passenger' &&
                s.tribute.weaponId &&
                s.tribute.weaponId !== 'fists' &&
                s.tribute.weaponId !== 'halo_energy_sword' &&
                s.tribute.weaponId !== 'halo_gravity_hammer' &&
                s.tribute.weaponId !== 'halo_fist_of_rukt'
            )?.tribute ?? null
          : null;
      const vehKillsMap: Record<string, { weapon: [string, string][]; splatter?: [string, string][] }> = {
        scorpion: {
          weapon: [
            [
              `${va} traverses ${vPoss} Scorpion Tank's 90mm cannon onto ${vName} and fires a point-blank high-explosive shell, obliterating ${vp.obj} in a thunderous crater.`,
              `blasted apart by ${causeOwner} Scorpion Tank`,
            ],
            [
              `${va} locks ${vPoss} Scorpion Tank's coaxial machine gun onto ${vName}, shredding ${vp.poss} cover and cutting ${vp.obj} down in a storm of heavy fire.`,
              `gunned down by ${causeOwner} Scorpion Tank`,
            ],
          ],
          splatter: [
            [
              `${va} rumbles forward in ${vPoss} Scorpion Tank, crushing ${vName} beneath the armored treads.`,
              `crushed beneath ${causeOwner} Scorpion Tank`,
            ],
          ],
        },
        wraith: {
          weapon: [
            [
              `${va} arcs a blinding blue plasma mortar from ${vPoss} Wraith straight onto ${vName}, vaporizing ${vp.obj} in a searing Covenant fireball.`,
              `incinerated by ${causeOwner} Wraith plasma mortar`,
            ],
            [
              `${va} fires a devastating Wraith mortar salvo at ${vName}, reducing ${vp.poss} position to molten glass.`,
              `blasted apart by ${causeOwner} Wraith plasma mortar`,
            ],
          ],
          splatter: [
            [
              `${va} kicks ${vPoss} Wraith into full boost and splatters ${vName} across the Forerunner stone with a deafening crunch.`,
              `splattered by ${causeOwner} Wraith`,
            ],
          ],
        },
        warthog: {
          weapon: [
            [
              `${va} drifts ${vPoss} Warthog through a dusty arc as the LAAG chain gun rips into ${vName}, cutting ${vp.obj} down in a hail of .50-caliber rounds.`,
              `gunned down by ${causeOwner} Warthog`,
            ],
            [
              `${va} circles ${vName} in ${vPoss} Warthog while the turret gunner opens up with a relentless burst of chain-gun fire, mowing ${vp.obj} down.`,
              `gunned down by ${causeOwner} Warthog`,
            ],
          ],
          splatter: [
            [
              `${va} floors ${vPoss} Warthog straight across the ridge, splattering ${vName} across the reinforced bull-bar.`,
              `splattered by ${causeOwner} Warthog`,
            ],
          ],
        },
        gauss_warthog: {
          weapon: [
            [
              `${va} lines up ${vPoss} Gauss Warthog and fires a hypersonic magnetic slug straight through ${vName}, leaving a crackling sonic trail in the air.`,
              `obliterated by ${causeOwner} Gauss Warthog`,
            ],
            [
              `${va} whips ${vPoss} Gauss Warthog around a boulder and punches a rail-accelerated shell cleanly through ${vName}'s defenses.`,
              `punched through by ${causeOwner} Gauss Warthog`,
            ],
          ],
          splatter: [
            [
              `${va} guns ${vPoss} Gauss Warthog straight over ${vName}, splattering ${vp.obj} across the armored bumper.`,
              `splattered by ${causeOwner} Gauss Warthog`,
            ],
          ],
        },
        rocket_warthog: {
          weapon: [
            [
              `${va} unleashes a howling salvo from ${vPoss} Rocket Warthog, blanketing ${vName}'s position in overlapping concussive blasts.`,
              `blown apart by ${causeOwner} Rocket Warthog`,
            ],
            [
              `${va} locks onto ${vName} from ${vPoss} Rocket Warthog and sends twin high-explosive rockets screaming straight into ${vp.obj}.`,
              `killed by ${causeOwner} Rocket Warthog salvo`,
            ],
          ],
          splatter: [
            [
              `${va} rams ${vPoss} Rocket Warthog headlong through ${vName}, splattering ${vp.obj} against the chassis.`,
              `splattered by ${causeOwner} Rocket Warthog`,
            ],
          ],
        },
        ghost: {
          weapon: [
            [
              `${va} strafes around ${vName} in ${vPoss} Ghost, pinning ${vp.obj} down with twin rapid-fire plasma cannons until ${vp.subj} collapses.`,
              `gunned down by ${causeOwner} Ghost`,
            ],
            [
              `${va} hovers in a tight arc aboard ${vPoss} Ghost and saturates ${vName} with blistering bolts from its twin plasma cannons.`,
              `gunned down by ${causeOwner} Ghost`,
            ],
          ],
          splatter: [
            [
              `${va} triggers the plasma boost on ${vPoss} Ghost and slams into ${vName} at breakneck speed, splattering ${vp.obj} across the ring's terrain.`,
              `splattered by ${causeOwner} Ghost`,
            ],
          ],
        },
        banshee: {
          weapon: [
            [
              `${va} screams out of the sky in ${vPoss} Banshee and drops a glowing fuel-rod bomb directly onto ${vName}, blowing ${vp.obj} apart.`,
              `bombed from above by ${causeOwner} Banshee`,
            ],
            [
              `${va} banks low in ${vPoss} Banshee, raking ${vName} with a lethal barrage of twin plasma cannon fire.`,
              `strafed by ${causeOwner} Banshee`,
            ],
          ],
          splatter: [
            [
              `${va} swoops dangerously low in ${vPoss} Banshee and clips ${vName} fatally at full boost with an armored wing.`,
              `splattered by ${causeOwner} Banshee`,
            ],
          ],
        },
        chopper: {
          weapon: [
            [
              `${va} blasts ${vName} apart with heavy twin autocannon bursts from ${vPoss} Brute Chopper.`,
              `shredded by ${causeOwner} Chopper`,
            ],
            [
              `${va} sweeps ${vPoss} Brute Chopper across the ridge, hammering ${vName} with explosive shrapnel rounds until ${vp.subj} falls.`,
              `gunned down by ${causeOwner} Chopper`,
            ],
          ],
          splatter: [
            [
              `${va} revs the roaring furnace of ${vPoss} Brute Chopper and rams headlong through ${vName}, chewing ${vp.obj} to pieces under the spiked forward wheel.`,
              `mowed down by ${causeOwner} Chopper`,
            ],
          ],
        },
        hornet: {
          weapon: [
            [
              `${va} hovers above the treeline in ${vPoss} Hornet, cutting ${vName} down with twin rotary autocannons and a pair of guided air-to-ground missiles.`,
              `strafed by ${causeOwner} Hornet`,
            ],
            [
              `${va} swoops low in ${vPoss} Hornet and unleashes a relentless burst of nose-mounted minigun fire that tears straight through ${vName}.`,
              `gunned down by ${causeOwner} Hornet`,
            ],
          ],
        },
        falcon: {
          weapon: [
            [
              `${va} circles overhead in ${vPoss} Falcon as the side-mounted heavy machine guns stitch a lethal line across ${vName}.`,
              `cut down by ${causeOwner} Falcon gunship`,
            ],
            [
              `${va} flares ${vPoss} Falcon low over the clearing, pouring devastating rotary cannon fire down onto ${vName} until ${vp.subj} falls.`,
              `gunned down by ${causeOwner} Falcon`,
            ],
          ],
        },
        revenant: {
          weapon: [
            [
              `${va} boosts ${vPoss} Revenant around the flank and lobs a blistering light plasma mortar straight onto ${vName}'s chest.`,
              `blasted by ${causeOwner} Revenant`,
            ],
            [
              `${va} fires a rapid plasma mortar volley from ${vPoss} Revenant, incinerating ${vName} in violet fire.`,
              `blasted by ${causeOwner} Revenant`,
            ],
          ],
          splatter: [
            [
              `${va} whips ${vPoss} Revenant across the slope and splatters ${vName} with a blinding purple-white hover-charge.`,
              `splattered by ${causeOwner} Revenant`,
            ],
          ],
        },
        prowler: {
          weapon: [
            [
              `${va} swings ${vPoss} Brute Prowler around as its heavy plasma turret shreds ${vName} in a storm of superheated bolts.`,
              `gunned down by ${causeOwner} Prowler`,
            ],
            [
              `${va} locks ${vPoss} Brute Prowler's turret onto ${vName} and hammers ${vp.obj} down with sustained plasma fire.`,
              `gunned down by ${causeOwner} Prowler`,
            ],
          ],
          splatter: [
            [
              `${va} rams ${vPoss} spiked Prowler straight into ${vName}, flattening ${vp.obj} beneath the armored Covenant hull.`,
              `rammed by ${causeOwner} Prowler`,
            ],
          ],
        },
        spectre: {
          weapon: [
            [
              `${va} pivots ${vPoss} Spectre across the ridge, sweeping ${vName} off ${vp.poss} feet with sustained Covenant plasma-turret fire.`,
              `gunned down by ${causeOwner} Spectre`,
            ],
            [
              `${va} circles ${vName} in ${vPoss} Spectre as the plasma turret burns cleanly through ${vp.poss} defenses.`,
              `gunned down by ${causeOwner} Spectre`,
            ],
          ],
          splatter: [
            [
              `${va} accelerates ${vPoss} Spectre straight through ${vName}'s guard, splattering ${vp.obj} across the dirt.`,
              `splattered by ${causeOwner} Spectre`,
            ],
          ],
        },
        mongoose: {
          weapon: mongooseFiringPassenger
            ? [
                [
                  `${va} whips ${vPoss} Mongoose past ${vName} while ${mongooseFiringPassenger.name} opens fire from the rear seat with ${getPronouns(mongooseFiringPassenger).poss} ${WEAPONS[mongooseFiringPassenger.weaponId]?.name ?? 'weapon'}, gunning ${vp.obj} down.`,
                  `gunned down by ${mongooseFiringPassenger.name} from ${causeOwner} Mongoose`,
                ],
              ]
            : [],
          splatter: [
            [
              `${va} guns ${vPoss} Mongoose straight into ${vName} at full throttle, splattering ${vp.obj} in a frantic high-speed collision.`,
              `splattered by ${causeOwner} Mongoose`,
            ],
            [
              `${va} whips ${vPoss} Mongoose in a tight circle around ${vName}, running ${vp.obj} down before ${vp.subj} can dive clear.`,
              `run down by ${causeOwner} Mongoose`,
            ],
          ],
        },
      };
      const entry = vehKillsMap[activeVeh.id];
      const useSplatter =
        entry?.splatter &&
        entry.splatter.length > 0 &&
        (entry.weapon.length === 0 || Math.random() < 0.12);
      const choices = useSplatter
        ? entry!.splatter!
        : entry?.weapon && entry.weapon.length > 0
        ? entry.weapon
        : [
            [
              `${va} tears straight through ${vName}'s defenses with ${vPoss} ${activeVeh.name}, leaving ${vp.obj} lifeless on the ring.`,
              `killed by ${causeOwner} ${activeVeh.name}`,
            ] as [string, string],
          ];
      const picked = pickRandom(choices);
      return { message: picked[0], causeOfDeath: picked[1] };
    }
  }

  const powerProfile = resolveActivePowerProfile(attacker, weapon, options?.arenaThemeId);
  const wepName = powerProfile ? powerProfile.attackNoun : weapon.name.toLowerCase();
  const wepPhrase =
    attacker.dragonName && powerProfile
      ? `${attacker.dragonName}'s ${powerProfile.attackNoun}`
      : powerProfile
      ? `${ap.poss} ${powerProfile.attackNoun}`
      : weapon.id === 'fists'
      ? `${ap.poss} bare hands`
      : `${ap.poss} ${wepName}`;

  const isClassicBiome = !options?.arenaThemeId || options.arenaThemeId === 'classic';

  // 75% chance for edge-hazard Final Event fall-off kill variations
  if (!isClassicBiome && options?.finalEventType) {
    const finalDef = getFinalEventDef(options.arenaThemeId, options.finalEventType);
    if (finalDef?.hasEdgeHazard && rollChance(0.75)) {
      const cornLabel = getArenaTheme(options.arenaThemeId).locationNarrativeLabels.cornucopia;
      const hazardNoun = finalDef.edgeHazardNoun ?? finalDef.title.toLowerCase();
      const causeNoun = finalDef.edgeHazardCauseNoun ?? finalDef.title.toLowerCase();
      const biomeKills: [string, string][] = [
        [
          `${a} hits ${vName} hard with ${wepPhrase}, knocking ${vp.obj} off ${cornLabel} and straight into ${hazardNoun} below.`,
          `knocked into ${causeNoun} by ${a}`,
        ],
        [
          `${a} drives ${vName} back to the edge of ${cornLabel} with ${wepPhrase} and shoves ${vp.obj} down into ${hazardNoun}.`,
          `knocked into ${causeNoun} by ${a}`,
        ],
        [
          `${a} lands a heavy strike on ${vName} with ${wepPhrase}, sending ${vp.obj} tumbling off ${cornLabel} into ${hazardNoun} waiting below.`,
          `knocked into ${causeNoun} by ${a}`,
        ],
        [
          `${a} breaks ${vName}'s balance with ${wepPhrase}, and ${vName} falls off ${cornLabel} right into ${hazardNoun}.`,
          `knocked into ${causeNoun} by ${a}`,
        ],
      ];
      const picked = pickRandom(biomeKills);
      return { message: picked[0], causeOfDeath: picked[1] };
    }
  } else if (options?.finalEventType === 'mutts' && rollChance(0.75)) {
    const muttKills: [string, string][] = [
      [
        `${a} hits ${vName} hard with ${wepPhrase}, knocking ${vp.obj} off the Cornucopia and straight into the pack of mutts below.`,
        `knocked into the mutts by ${a}`,
      ],
      [
        `${a} drives ${vName} back to the edge of the Cornucopia with ${wepPhrase} and shoves ${vp.obj} down into the snapping mutts.`,
        `knocked into the mutts by ${a}`,
      ],
      [
        `${a} lands a heavy strike on ${vName} with ${wepPhrase}, sending ${vp.obj} tumbling off the Cornucopia into the mutts waiting below.`,
        `knocked into the mutts by ${a}`,
      ],
      [
        `${a} breaks ${vName}'s balance with ${wepPhrase}, and ${vName} falls off the Cornucopia right into the pack of mutts.`,
        `knocked into the mutts by ${a}`,
      ],
    ];
    const picked = pickRandom(muttKills);
    return { message: picked[0], causeOfDeath: picked[1] };
  } else if (options?.finalEventType === 'lizard_mutts' && rollChance(0.75)) {
    const lizardMuttKills: [string, string][] = [
      [
        `${a} hits ${vName} hard with ${wepPhrase}, knocking ${vp.obj} off the Cornucopia and straight into the hissing pack of lizard mutts below.`,
        `knocked into the lizard mutts by ${a}`,
      ],
      [
        `${a} drives ${vName} back to the edge of the Cornucopia with ${wepPhrase} and shoves ${vp.obj} down into the lunging lizard mutts.`,
        `knocked into the lizard mutts by ${a}`,
      ],
      [
        `${a} lands a heavy strike on ${vName} with ${wepPhrase}, sending ${vp.obj} tumbling off the Cornucopia into the lizard mutts waiting below.`,
        `knocked into the lizard mutts by ${a}`,
      ],
      [
        `${a} breaks ${vName}'s balance with ${wepPhrase}, and ${vName} falls off the Cornucopia right into the pack of lizard mutts.`,
        `knocked into the lizard mutts by ${a}`,
      ],
    ];
    const picked = pickRandom(lizardMuttKills);
    return { message: picked[0], causeOfDeath: picked[1] };
  } else if (options?.finalEventType === 'flood' && rollChance(0.75)) {
    const floodKills: [string, string][] = [
      [
        `${a} hits ${vName} hard with ${wepPhrase}, knocking ${vp.obj} off the Cornucopia into the rising water where the fish tear ${vp.obj} apart.`,
        `knocked into the flooded water and eaten by fish after fighting ${a}`,
      ],
      [
        `${a} forces ${vName} off the edge of the Cornucopia with ${wepPhrase}; ${vName} splashes into the floodwater and the hungry fish quickly drag ${vp.obj} under.`,
        `knocked into the flooded water and eaten by fish after fighting ${a}`,
      ],
      [
        `${a} strikes ${vName} with ${wepPhrase} and sends ${vp.obj} tumbling into the flooded arena, where a swarm of fish quickly eats ${vp.obj} alive.`,
        `knocked into the flooded water and eaten by fish after fighting ${a}`,
      ],
      [
        `${a} knocks ${vName} off ${vp.poss} feet with ${wepPhrase}, sending ${vp.obj} sliding off the Cornucopia into the water and straight to the fish.`,
        `knocked into the flooded water and eaten by fish after fighting ${a}`,
      ],
    ];
    const picked = pickRandom(floodKills);
    return { message: picked[0], causeOfDeath: picked[1] };
  }

  const effMorality = getEffectiveMorality(attacker);

  // Monster-Tamer Wilderness: Monster-vs-monster lethal duels + dark twist where the victorious monster kills the defeated tamer too
  if (attacker.biomeState?.partnerMonsterId || options?.arenaThemeId === 'monster_tamer') {
    const aCtx = getTributeMonsterContext(attacker);
    const vCtx = getTributeMonsterContext(victim);
    return {
      message: generateMonsterKillBlowMessage(attacker, victim),
      causeOfDeath: `killed by ${attacker.name}'s ${aCtx.displayName} right after ${vCtx.displayName} was slain`,
    };
  }

  // Dragonspire Aerie: Overhauled aerial dragon-riding combat kills
  if (attacker.dragonName || options?.arenaThemeId === 'dragon_rider_peaks') {
    return generateDragonKillBlowMessage(attacker, victim, options?.arenaThemeId);
  }

  // Superpower / ability gimmick weapon kill narration (all 8 superpower biomes)
  if (powerProfile) {
    const noun = powerProfile.attackNoun;
    const verb = powerProfile.flavorVerb;
    const dk = powerProfile.damageKind;

    if (effMorality === 'evil' && rollChance(0.12)) {
      const cruelPowerKills: Record<PowerCombatProfile['damageKind'], [string, string][]> = {
        burn: [
          [
            `${a} pins ${vName} in place and slowly turns up ${ap.poss} ${noun}, laughing as ${vName} is scorched beyond recognition.`,
            `brutally incinerated by ${a}'s ${noun}`,
          ],
          [
            `${a} ${verb} ${vName} over and over at close range, savoring every scream until nothing remains.`,
            `tortured and burned to death by ${a}'s ${noun}`,
          ],
        ],
        electric: [
          [
            `${a} locks onto ${vName} and surges relentless volts of ${ap.poss} ${noun} through ${vp.poss} body long after ${vp.subj} ${v(victim, 'stops', 'stop')} moving.`,
            `brutally electrocuted by ${a}'s ${noun}`,
          ],
        ],
        frost: [
          [
            `${a} freezes ${vName}'s legs solid with ${ap.poss} ${noun} so ${vp.subj} can't flee, then coldly shatters ${vp.obj} to pieces.`,
            `frozen and shattered by ${a}'s ${noun}`,
          ],
        ],
        slash: [
          [
            `${a} traps ${vName} in the dirt and carves mercilessly into ${vp.obj} with ${ap.poss} ${noun}, grinning until ${vName} stops breathing.`,
            `brutally carved apart by ${a}'s ${noun}`,
          ],
        ],
        puncture: [
          [
            `${a} pins ${vName}'s limbs with ${ap.poss} ${noun} so ${vp.subj} can only crawl, then delivers a sadistic finishing strike through ${vp.poss} chest.`,
            `brutally impaled by ${a}'s ${noun}`,
          ],
        ],
        psychic: [
          [
            `${a} lifts ${vName} helplessly into the air with ${ap.poss} ${noun}, slowly crushing ${vp.poss} body and mind while smiling the whole time.`,
            `brutally crushed by ${a}'s ${noun}`,
          ],
        ],
        toxic: [
          [
            `${a} traps ${vName} inside a choking cloud of ${ap.poss} ${noun}, watching coldly as ${vName} collapses in agony.`,
            `slowly killed by ${a}'s ${noun}`,
          ],
        ],
        energy: [
          [
            `${a} blasts ${vName}'s legs out with ${ap.poss} ${noun}, walks slowly over ${vp.obj}, and unleashes a point-blank finishing surge into ${vp.poss} chest.`,
            `brutally blasted apart by ${a}'s ${noun}`,
          ],
        ],
        blunt: [
          [
            `${a} overwhelms ${vName} with ${ap.poss} ${noun} and keeps hammering down long after ${vp.subj} ${v(victim, 'stops', 'stop')} fighting back.`,
            `brutally beaten to death by ${a}'s ${noun}`,
          ],
        ],
      };
      const picked = pickRandom(cruelPowerKills[dk]);
      return { message: picked[0], causeOfDeath: picked[1], isGruesomeEvil: true };
    }

    if (effMorality === 'good' && rollChance(0.65)) {
      const goodPowerKills: Record<PowerCombatProfile['damageKind'], [string, string][]> = {
        burn: [
          [
            `${a} ${verb} ${vName} in one decisive surge, ending the battle swiftly.`,
            `incinerated by ${a}'s ${noun}`,
          ],
          [
            `With no other way out, ${a} unleashes a focused burst of ${ap.poss} ${noun} straight into ${vName}, finishing the fight cleanly.`,
            `killed by ${a}'s ${noun}`,
          ],
        ],
        electric: [
          [
            `${a} ${verb} ${vName} with a single blinding bolt, dropping ${vp.obj} instantly.`,
            `electrocuted by ${a}'s ${noun}`,
          ],
          [
            `${a} discharges one clean, overwhelming surge of ${ap.poss} ${noun} into ${vName}, ending the clash right away.`,
            `struck down by ${a}'s ${noun}`,
          ],
        ],
        frost: [
          [
            `${a} ${verb} ${vName} in one swift freeze-strike, ending ${vp.poss} life cleanly.`,
            `frozen to death by ${a}'s ${noun}`,
          ],
        ],
        slash: [
          [
            `${a} ${verb} ${vName} in a single decisive strike, ending the duel swiftly.`,
            `cut down by ${a}'s ${noun}`,
          ],
          [
            `${a} lands one clean, fatal slash across ${vName} with ${ap.poss} ${noun} so ${vp.subj} ${v(victim, "doesn't", "don't")} suffer.`,
            `killed by ${a}'s ${noun}`,
          ],
        ],
        puncture: [
          [
            `${a} ${verb} ${vName} with pinpoint precision, piercing straight through ${vp.poss} chest to end the fight quickly.`,
            `impaled by ${a}'s ${noun}`,
          ],
        ],
        psychic: [
          [
            `${a} ${verb} ${vName} with one overwhelming pulse, shutting down ${vp.poss} defenses and ending the fight fast.`,
            `killed by ${a}'s ${noun}`,
          ],
        ],
        toxic: [
          [
            `${a} ${verb} ${vName} cleanly to end the duel before ${vName} can counterattack.`,
            `killed by ${a}'s ${noun}`,
          ],
        ],
        energy: [
          [
            `${a} ${verb} ${vName} with a single focused blast, ending the fight immediately.`,
            `blasted to death by ${a}'s ${noun}`,
          ],
          [
            `Cornered, ${a} unleashes one clean full-power shot of ${ap.poss} ${noun} through ${vName}'s guard, dropping ${vp.obj} on the spot.`,
            `killed by ${a}'s ${noun}`,
          ],
        ],
        blunt: [
          [
            `${a} ${verb} ${vName} with one decisive, overwhelming strike, ending the battle right away.`,
            `struck down by ${a}'s ${noun}`,
          ],
          [
            `${a} breaks through ${vName}'s guard with ${ap.poss} ${noun}, delivering a single fatal impact.`,
            `killed by ${a}'s ${noun}`,
          ],
        ],
      };
      const picked = pickRandom(goodPowerKills[dk]);
      return { message: picked[0], causeOfDeath: picked[1] };
    }

    const neutralPowerKills: Record<PowerCombatProfile['damageKind'], [string, string][]> = {
      burn: [
        [
          `${a} ${verb} ${vName}, engulfing ${vp.obj} in lethal heat until ${vp.subj} ${v(victim, 'collapses', 'collapse')}.`,
          `incinerated by ${a}'s ${noun}`,
        ],
        [
          `${a} unleashes a roaring torrent of ${ap.poss} ${noun} straight into ${vName}, burning right through ${vp.poss} defenses.`,
          `incinerated by ${a}'s ${noun}`,
        ],
        [
          `${a} corners ${vName} and blasts ${vp.obj} point-blank with ${ap.poss} ${noun}, killing ${vp.obj} on the spot.`,
          `burned to death by ${a}'s ${noun}`,
        ],
      ],
      electric: [
        [
          `${a} ${verb} ${vName}, jolting lethal high-voltage energy straight through ${vp.poss} heart.`,
          `electrocuted by ${a}'s ${noun}`,
        ],
        [
          `${a} overloads ${vName}'s defenses with a blinding surge of ${ap.poss} ${noun}, dropping ${vp.obj} lifeless to the ground.`,
          `electrocuted by ${a}'s ${noun}`,
        ],
        [
          `Crackling with power, ${a} strikes ${vName} square in the chest with ${ap.poss} ${noun}, killing ${vp.obj} instantly.`,
          `killed by ${a}'s ${noun}`,
        ],
      ],
      frost: [
        [
          `${a} ${verb} ${vName}, encasing ${vp.poss} torso in razor-sharp ice and stopping ${vp.poss} heart.`,
          `frozen to death by ${a}'s ${noun}`,
        ],
        [
          `${a} blasts ${vName} with ${ap.poss} ${noun}, freezing ${vp.obj} solid before shattering ${vp.poss} guard completely.`,
          `frozen and shattered by ${a}'s ${noun}`,
        ],
        [
          `Flash-freezing the air between them, ${a} drives ${ap.poss} ${noun} straight through ${vName}.`,
          `killed by ${a}'s ${noun}`,
        ],
      ],
      slash: [
        [
          `${a} ${verb} ${vName}, tearing straight through ${vp.poss} guard with a lethal finishing slash.`,
          `cut down by ${a}'s ${noun}`,
        ],
        [
          `${a} closes in and rips across ${vName}'s chest with ${ap.poss} ${noun}, ending ${vp.poss} life in seconds.`,
          `slashed to death by ${a}'s ${noun}`,
        ],
        [
          `${a} overwhelms ${vName} in a blistering flurry of ${ap.poss} ${noun}, dropping ${vp.obj} dead.`,
          `killed by ${a}'s ${noun}`,
        ],
      ],
      puncture: [
        [
          `${a} ${verb} ${vName}, driving a lethal strike straight through ${vp.poss} chest.`,
          `impaled by ${a}'s ${noun}`,
        ],
        [
          `${a} pins ${vName}'s guard open and pierces ${vp.poss} heart with ${ap.poss} ${noun}.`,
          `impaled by ${a}'s ${noun}`,
        ],
        [
          `${a} fires a devastating salvo of ${ap.poss} ${noun} straight into ${vName}, killing ${vp.obj} on impact.`,
          `killed by ${a}'s ${noun}`,
        ],
      ],
      psychic: [
        [
          `${a} ${verb} ${vName}, shattering ${vp.poss} resistance and crushing the life out of ${vp.obj}.`,
          `overwhelmed by ${a}'s ${noun}`,
        ],
        [
          `${a} locks ${vName} in place with ${ap.poss} ${noun} and unleashes a fatal telekinetic collapse.`,
          `crushed by ${a}'s ${noun}`,
        ],
        [
          `${a} tears through ${vName}'s defenses using ${ap.poss} ${noun}, dropping ${vp.obj} motionless.`,
          `killed by ${a}'s ${noun}`,
        ],
      ],
      toxic: [
        [
          `${a} ${verb} ${vName}, overwhelming ${vp.poss} lungs and nervous system within seconds.`,
          `killed by ${a}'s ${noun}`,
        ],
        [
          `${a} ensnares ${vName} with ${ap.poss} ${noun}, leaving ${vp.obj} no chance to recover as the lethal effect takes hold.`,
          `killed by ${a}'s ${noun}`,
        ],
        [
          `${a} floods the close-quarters clash with ${ap.poss} ${noun}, dropping ${vName} dead.`,
          `killed by ${a}'s ${noun}`,
        ],
      ],
      energy: [
        [
          `${a} ${verb} ${vName}, blasting straight through ${vp.poss} guard and killing ${vp.obj} on impact.`,
          `blasted to death by ${a}'s ${noun}`,
        ],
        [
          `${a} channels full power into ${ap.poss} ${noun} and obliterates ${vName}'s defenses in a blinding flash.`,
          `blasted to death by ${a}'s ${noun}`,
        ],
        [
          `${a} catches ${vName} dead-center with ${ap.poss} ${noun}, sending ${vp.obj} crashing lifeless to the ground.`,
          `killed by ${a}'s ${noun}`,
        ],
      ],
      blunt: [
        [
          `${a} ${verb} ${vName}, delivering a devastating impact that kills ${vp.obj} on the spot.`,
          `struck down by ${a}'s ${noun}`,
        ],
        [
          `${a} breaks straight through ${vName}'s defense with ${ap.poss} ${noun}, caving in ${vp.poss} chest.`,
          `crushed by ${a}'s ${noun}`,
        ],
        [
          `${a} overwhelms ${vName} with a thunderous burst of ${ap.poss} ${noun}, leaving ${vp.obj} motionless.`,
          `killed by ${a}'s ${noun}`,
        ],
      ],
    };

    const evilBonus: [string, string][] =
      effMorality === 'evil'
        ? [
            [
              `${a} mercilessly ${verb} ${vName}, piling on ${ap.poss} ${noun} without holding back until ${vName} stops moving.`,
              `ruthlessly killed by ${a}'s ${noun}`,
            ],
          ]
        : [];

    const picked = pickRandom([...neutralPowerKills[dk], ...evilBonus]);
    return { message: picked[0], causeOfDeath: picked[1] };
  }

  // Rare (~12%) unusually cruel and gruesome kills for evil tributes
  if (effMorality === 'evil' && rollChance(0.12)) {
    const gruesomeByWeapon: Record<string, [string, string][]> = {
      fists: [
        [
          `${a} beats ${vName} to the dirt and keeps stomping and punching ${vp.poss} face long after ${vp.subj} ${v(victim, 'stops', 'stop')} moving, smiling the whole time.`,
          `brutally beaten to death by ${a}`,
        ],
        [
          `${a} breaks both of ${vName}'s arms first so ${vp.subj} can't fight back, then slowly chokes the life out of ${vp.obj} while watching ${vp.poss} face.`,
          `tortured and strangled by ${a}`,
        ],
      ],
      rock: [
        [
          `${a} pins ${vName} down and smashes ${vp.poss} hands and knees with a heavy rock before slowly crushing ${vp.poss} skull.`,
          `brutally crushed to death by ${a} with a rock`,
        ],
      ],
      mace: [
        [
          `${a} shatters ${vName}'s legs with ${ap.poss} spiked mace just to watch ${vp.obj} crawl, then grins and brings it down over and over until nothing is left of ${vp.poss} head.`,
          `brutally beaten apart by ${a}'s mace`,
        ],
      ],
      daggers: [
        [
          `${a} pins ${vName} down and makes dozens of slow, deep cuts across ${vp.poss} body with ${ap.poss} daggers, laughing as ${vName} slowly bleeds out.`,
          `tortured and stabbed to death by ${a}'s daggers`,
        ],
      ],
      longsword: [
        [
          `${a} hacks off ${vName}'s hands with ${ap.poss} longsword and watches ${vp.obj} scream in the dirt before finally slicing ${vp.poss} head off.`,
          `mutilated and beheaded by ${a}'s longsword`,
        ],
      ],
      shortsword: [
        [
          `${a} cuts both of ${vName}'s legs out from under ${vp.obj} with ${ap.poss} shortsword, then carves slowly into ${vp.poss} chest until ${vName} stops breathing.`,
          `brutally cut apart by ${a}'s shortsword`,
        ],
      ],
      spear: [
        [
          `${a} pins ${vName} to the dirt through the stomach with ${ap.poss} spear and twists the blade slowly, making ${vp.obj} suffer until the end.`,
          `brutally impaled by ${a}'s spear`,
        ],
      ],
      crafted_spear: [
        [
          `${a} drives ${ap.poss} jagged crafted spear into ${vName}'s gut and twists it over and over, enjoying every second as ${vName} bleeds out.`,
          `brutally impaled by ${a}'s crafted spear`,
        ],
      ],
      trident: [
        [
          `${a} slams ${ap.poss} trident through ${vName}'s legs to pin ${vp.obj} down, then slowly rips it free and drives all three prongs straight through ${vp.poss} face.`,
          `brutally killed by ${a}'s trident`,
        ],
      ],
      bow: [
        [
          `${a} shoots ${vName} in both knees with ${ap.poss} bow so ${vp.subj} can only crawl, then calmly puts one last arrow through ${vp.poss} throat.`,
          `crippled and shot dead by ${a}'s bow`,
        ],
      ],
      crossbow: [
        [
          `${a} puts a crossbow bolt through ${vName}'s leg to stop ${vp.obj} from running, walks right up laughing, and fires another bolt straight into ${vp.poss} face.`,
          `executed up close by ${a}'s crossbow`,
        ],
      ],
    };
    const cruelPool = gruesomeByWeapon[weapon.id] ?? [
      [
        `${a} takes ${ap.poss} time torturing ${vName} with ${wepPhrase}, making ${vp.obj} suffer badly before finally ending ${vp.poss} life.`,
        `brutally killed by ${a} with ${wepPhrase}`,
      ],
    ];
    const picked = pickRandom(cruelPool);
    return { message: picked[0], causeOfDeath: picked[1], isGruesomeEvil: true };
  }

  // Good-morality specific cleaner / less cruel kill variations (where morality makes a difference)
  const goodTemplates: Partial<Record<string, [string, string][]>> = {
    fists: [
      [
        `${a} lands one hard, desperate hit to ${vName}'s head in close combat, ending the fight quickly.`,
        `killed by ${a} with a hard blow to the head`,
      ],
      [
        `${a} holds ${vName} in a tight headlock until ${vName} goes limp, ending it as fast as ${ap.subj} can.`,
        `choked to death by ${a}`,
      ],
      [
        `${a} slams ${vName} back into a rock during the struggle, killing ${vp.obj} on impact.`,
        `slammed into a rock by ${a}`,
      ],
    ],
    rock: [
      [
        `${a} swings a heavy rock once into ${vName}'s head in desperation, killing ${vp.obj} right away.`,
        `killed by ${a} with a rock to the head`,
      ],
      [
        `${a} knocks ${vName} down with a single hard blow from a heavy stone, ending the fight quickly.`,
        `killed by ${a} with a heavy rock`,
      ],
    ],
    mace: [
      [
        `${a} lands a single clean hit to ${vName}'s head with ${ap.poss} mace, ending ${vp.poss} life right away.`,
        `killed by ${a}'s mace`,
      ],
      [
        `${a} drives ${ap.poss} mace once into ${vName}'s chest, dropping ${vp.obj} quickly.`,
        `killed by ${a}'s mace`,
      ],
    ],
    longsword: [
      [
        `${a} ends the fight with one quick swing of ${ap.poss} longsword across ${vName}'s chest.`,
        `killed by ${a}'s longsword`,
      ],
      [
        `${a} thrusts ${ap.poss} longsword straight through ${vName}'s heart, ending it quickly.`,
        `stabbed through the heart by ${a}'s longsword`,
      ],
    ],
    shortsword: [
      [
        `${a} drives ${ap.poss} shortsword straight through ${vName}'s chest in one quick thrust, ending it fast.`,
        `stabbed through the chest by ${a}'s shortsword`,
      ],
      [
        `${a} makes one clean slash across ${vName}'s neck with ${ap.poss} shortsword, ending the fight right away.`,
        `killed by ${a}'s shortsword`,
      ],
    ],
    daggers: [
      [
        `${a} closes in and slips a dagger straight into ${vName}'s heart, ending it quickly.`,
        `stabbed in the heart by ${a}'s daggers`,
      ],
      [
        `${a} makes one fast, clean cut across ${vName}'s throat with a dagger so ${vp.subj} ${v(victim, "doesn't", "don't")} suffer.`,
        `killed by ${a}'s daggers`,
      ],
    ],
    spear: [
      [
        `${a} drives ${ap.poss} spear straight through ${vName}'s heart in one fast thrust.`,
        `stabbed through the chest by ${a}'s spear`,
      ],
      [
        `${a} pierces ${vName}'s neck with a quick spear thrust, ending the fight right away.`,
        `stabbed in the neck by ${a}'s spear`,
      ],
    ],
    crafted_spear: [
      [
        `${a} thrusts ${ap.poss} crafted spear once into ${vName}'s chest, ending the fight quickly.`,
        `stabbed through the chest by ${a}'s crafted spear`,
      ],
      [
        `${a} lunges forward and drives ${ap.poss} crafted spear into ${vName}'s throat, killing ${vp.obj} right away.`,
        `stabbed in the neck by ${a}'s crafted spear`,
      ],
    ],
  };

  // Evil-morality extra brutal variations (mixed in for evil killers)
  const evilExtraTemplates: Partial<Record<string, [string, string][]>> = {
    fists: [
      [
        `${a} beats ${vName} down without mercy, kicking and punching ${vp.poss} ribs and head until ${vName} stops breathing.`,
        `beaten to death by ${a}`,
      ],
      [
        `${a} pins ${vName} face-down in the dirt and presses ${vp.poss} face into the mud until ${vp.subj} ${v(victim, 'stops', 'stop')} fighting back.`,
        `suffocated to death by ${a}`,
      ],
    ],
    rock: [
      [
        `${a} smashes a jagged rock into ${vName}'s chest and ribs over and over until ${vName} dies.`,
        `beaten to death by ${a} with a rock`,
      ],
    ],
    mace: [
      [
        `${a} knocks ${vName} down and smashes ${ap.poss} spiked mace into ${vp.poss} chest and shoulders over and over until ${vName} stops moving.`,
        `crushed to death by ${a}'s mace`,
      ],
    ],
    longsword: [
      [
        `${a} swings ${ap.poss} longsword in a brutal slice across ${vName}'s stomach, leaving ${vp.obj} to die in the dirt.`,
        `cut open by ${a}'s longsword`,
      ],
    ],
    shortsword: [
      [
        `${a} plunges ${ap.poss} shortsword deep into ${vName}'s stomach and twists the blade hard before pulling it free.`,
        `stabbed in the stomach by ${a}'s shortsword`,
      ],
    ],
    daggers: [
      [
        `${a} gets inside ${vName}'s guard and stabs ${vp.poss} stomach over and over in a vicious flurry of dagger strikes.`,
        `stabbed to death by ${a}'s daggers`,
      ],
    ],
    spear: [
      [
        `${a} slashes open ${vName}'s leg to drop ${vp.obj}, then stands over ${vp.obj} and drives ${ap.poss} spear straight down through ${vp.poss} chest.`,
        `killed by ${a}'s spear`,
      ],
    ],
  };

  // Shared neutral-to-all templates (simple language)
  const templates: Record<string, [string, string][]> = {
    fists: [
      [
        `${a} gets the upper hand up close and lands a deadly strike to ${vName}'s head, killing ${vp.obj} right away.`,
        `killed by ${a} with a blow to the head`,
      ],
      [
        `${a} locks ${vName} in a chokehold and crushes ${vp.poss} windpipe, ending ${vp.poss} life.`,
        `choked to death by ${a}`,
      ],
      [
        `${a} slams a series of hard punches into ${vName}'s chest, collapsing ${vp.poss} lungs and killing ${vp.obj}.`,
        `beaten to death by ${a}`,
      ],
      [
        `${a} tackles ${vName} to the dirt, grabs ${vp.poss} neck, and snaps it.`,
        `neck snapped by ${a}`,
      ],
      [
        `${a} slams ${vName} headfirst into a jagged rock, killing ${vp.obj} on impact.`,
        `slammed headfirst into a rock by ${a}`,
      ],
    ],
    rock: [
      [
        `${a} hits ${vName} across the head with a heavy rock, killing ${vp.obj} on impact.`,
        `killed by ${a} with a rock to the head`,
      ],
      [
        `${a} brings a heavy rock down hard onto ${vName}'s neck, snapping it right away.`,
        `killed by ${a} with a rock to the neck`,
      ],
      [
        `${a} pins ${vName} down and crushes ${vp.poss} chest with a heavy rock.`,
        `chest crushed by ${a} with a rock`,
      ],
      [
        `${a} throws a heavy stone from close range, hitting ${vName} in the head and dropping ${vp.obj} dead.`,
        `killed by ${a} with a thrown rock`,
      ],
      [
        `${a} knocks ${vName} down and brings a heavy stone down onto ${vp.poss} back, breaking ${vp.poss} spine.`,
        `spine crushed by ${a} with a rock`,
      ],
    ],
    mace: [
      [
        `${a} swings ${ap.poss} spiked mace straight into ${vName}'s head, crushing ${vp.poss} skull.`,
        `skull crushed by ${a}'s mace`,
      ],
      [
        `${a} hits the side of ${vName}'s neck with a heavy mace swing, killing ${vp.obj} right away.`,
        `killed by ${a}'s mace to the neck`,
      ],
      [
        `${a} slams ${ap.poss} mace straight into ${vName}'s chest, crushing ${vp.poss} ribs.`,
        `chest crushed by ${a}'s mace`,
      ],
      [
        `${a} swings the spiked head of ${ap.poss} mace into ${vName}'s lower back, breaking ${vp.poss} spine.`,
        `spine broken by ${a}'s mace`,
      ],
      [
        `${a} sweeps ${vName}'s legs out and slams ${ap.poss} mace down into ${vp.poss} stomach, killing ${vp.obj}.`,
        `killed by ${a}'s mace`,
      ],
    ],
    throwing_axes: [
      [
        `${a} throws an axe across the clearing, burying the blade deep into ${vName}'s head.`,
        `killed by ${a} with a throwing axe to the head`,
      ],
      [
        `${a} whips a throwing axe through the air, slicing straight into ${vName}'s neck and killing ${vp.obj}.`,
        `killed by ${a} with a throwing axe to the neck`,
      ],
      [
        `${a} hurls a throwing axe straight into ${vName}'s chest, piercing ${vp.poss} heart.`,
        `killed by ${a} with a throwing axe to the chest`,
      ],
      [
        `${a} sends a spinning throwing axe deep into ${vName}'s stomach; ${vName} falls and dies quickly.`,
        `killed by ${a} with a throwing axe to the stomach`,
      ],
      [
        `${a} plants a throwing axe right between ${vName}'s shoulder blades, dropping ${vp.obj} dead.`,
        `hit in the back by ${a}'s throwing axe`,
      ],
      [
        `${a} throws two axes in a row—the first drops ${vName} to ${vp.poss} knees, and the second kills ${vp.obj}.`,
        `killed by ${a}'s throwing axes`,
      ],
    ],
    crafted_spear: [
      [
        `${a} lunges forward and drives ${ap.poss} crafted spear straight through ${vName}'s head.`,
        `stabbed through the head by ${a}'s crafted spear`,
      ],
      [
        `${a} thrusts ${ap.poss} crafted spear into ${vName}'s throat, killing ${vp.obj} in seconds.`,
        `stabbed in the neck by ${a}'s crafted spear`,
      ],
      [
        `${a} drives ${ap.poss} crafted spear deep into ${vName}'s chest, piercing ${vp.poss} heart.`,
        `stabbed through the chest by ${a}'s crafted spear`,
      ],
      [
        `${a} rams ${ap.poss} crafted spear deep into ${vName}'s stomach, leaving ${vp.obj} to bleed out in the dirt.`,
        `stabbed in the stomach by ${a}'s crafted spear`,
      ],
      [
        `${a} throws ${ap.poss} crafted spear straight through ${vName}'s back, pinning ${vp.obj} to the ground.`,
        `stabbed through the back by ${a}'s crafted spear`,
      ],
      [
        `${a} trips ${vName} with the shaft of ${ap.poss} crafted spear and drives the sharp tip into ${vp.poss} chest.`,
        `killed by ${a}'s crafted spear`,
      ],
    ],
    spear: [
      [
        `${a} drives the iron tip of ${ap.poss} spear straight through ${vName}'s head.`,
        `stabbed through the head by ${a}'s spear`,
      ],
      [
        `${a} pierces ${vName}'s neck with a fast spear thrust, dropping ${vp.obj} right away.`,
        `stabbed in the neck by ${a}'s spear`,
      ],
      [
        `${a} runs ${ap.poss} spear straight through ${vName}'s chest, leaving ${vp.obj} dead on the ground.`,
        `stabbed through the chest by ${a}'s spear`,
      ],
      [
        `${a} throws ${ap.poss} spear across the clearing, impaling ${vName} straight through the stomach.`,
        `stabbed through the stomach by ${a}'s spear`,
      ],
      [
        `${a} catches ${vName} turning away and drives ${ap.poss} spear straight through ${vp.poss} back.`,
        `stabbed through the back by ${a}'s spear`,
      ],
    ],
    longsword: [
      [
        `${a} brings ${ap.poss} longsword straight down, splitting ${vName}'s head in one swing.`,
        `killed by ${a}'s longsword to the head`,
      ],
      [
        `${a} sweeps ${ap.poss} longsword across ${vName}'s neck, cutting ${vp.poss} head clean off.`,
        `beheaded by ${a}'s longsword`,
      ],
      [
        `${a} slashes across ${vName}'s chest with ${ap.poss} longsword, cutting ${vp.obj} down.`,
        `killed by ${a}'s longsword`,
      ],
      [
        `${a} drives the full blade of ${ap.poss} longsword straight through ${vName}'s stomach and out ${vp.poss} back.`,
        `run through by ${a}'s longsword`,
      ],
      [
        `${a} steps past ${vName}'s guard and cuts deep into ${vp.poss} back with a heavy swing of ${ap.poss} longsword.`,
        `killed from behind by ${a}'s longsword`,
      ],
    ],
    crafted_slingshot: [
      [
        `${a} fires a sharp stone from ${ap.poss} crafted slingshot straight into ${vName}'s head, killing ${vp.obj} right away.`,
        `killed by ${a}'s crafted slingshot to the head`,
      ],
      [
        `${a} shoots a heavy stone from ${ap.poss} crafted slingshot into ${vName}'s throat, crushing ${vp.poss} windpipe.`,
        `killed by ${a}'s crafted slingshot to the neck`,
      ],
      [
        `${a} fires a heavy stone from ${ap.poss} crafted slingshot into ${vName}'s chest at close range, stopping ${vp.poss} heart.`,
        `killed by ${a}'s crafted slingshot to the chest`,
      ],
      [
        `${a} snaps a sharp stone from ${ap.poss} crafted slingshot straight into ${vName}'s eye, dropping ${vp.obj} dead.`,
        `killed by ${a}'s crafted slingshot`,
      ],
      [
        `${a} hits the back of ${vName}'s head with a heavy stone from ${ap.poss} crafted slingshot, killing ${vp.obj} on the spot.`,
        `hit in the back of the head by ${a}'s crafted slingshot`,
      ],
    ],
    daggers: [
      [
        `${a} closes in and drives a dagger through ${vName}'s eye into ${vp.poss} brain.`,
        `stabbed in the head by ${a}'s daggers`,
      ],
      [
        `${a} slips behind ${vName} and slices ${vp.poss} throat open with ${ap.poss} daggers.`,
        `throat slit by ${a}'s daggers`,
      ],
      [
        `${a} plunges both daggers deep into ${vName}'s chest, piercing ${vp.poss} heart.`,
        `stabbed in the chest by ${a}'s daggers`,
      ],
      [
        `${a} slices deep across the inside of ${vName}'s leg with a dagger; ${vName} bleeds out in seconds.`,
        `bled out from ${a}'s daggers`,
      ],
      [
        `${a} twists past ${vName}'s defense and sinks both daggers deep into ${vp.poss} back.`,
        `stabbed in the back by ${a}'s daggers`,
      ],
      [
        `${a} throws a dagger into ${vName}'s chest to stagger ${vp.obj}, then closes in to finish ${vp.obj} with the second blade.`,
        `killed by ${a}'s daggers`,
      ],
    ],
    rapier: [
      [
        `${a} lunges forward and drives the sharp tip of ${ap.poss} rapier through ${vName}'s head.`,
        `stabbed through the head by ${a}'s rapier`,
      ],
      [
        `${a} darts forward and stabs ${vName}'s neck with ${ap.poss} rapier, killing ${vp.obj} right away.`,
        `stabbed through the neck by ${a}'s rapier`,
      ],
      [
        `${a} thrusts ${ap.poss} rapier cleanly through ${vName}'s chest, piercing ${vp.poss} heart.`,
        `stabbed through the chest by ${a}'s rapier`,
      ],
      [
        `${a} pushes past ${vName}'s guard and drives ${ap.poss} rapier straight through ${vp.poss} stomach.`,
        `stabbed through the stomach by ${a}'s rapier`,
      ],
      [
        `${a} darts behind ${vName} and slips ${ap.poss} rapier straight between ${vp.poss} ribs.`,
        `stabbed from behind by ${a}'s rapier`,
      ],
    ],
    crafted_bow: [
      [
        `${a} shoots an arrow from ${ap.poss} crafted bow straight into ${vName}'s head.`,
        `shot in the head by ${a}'s crafted bow`,
      ],
      [
        `${a} fires an arrow from ${ap.poss} crafted bow deep into ${vName}'s throat.`,
        `shot in the neck by ${a}'s crafted bow`,
      ],
      [
        `${a} draws ${ap.poss} crafted bow and puts an arrow straight into ${vName}'s chest, killing ${vp.obj}.`,
        `shot in the chest by ${a}'s crafted bow`,
      ],
      [
        `${a} puts an arrow from ${ap.poss} crafted bow deep into ${vName}'s stomach, then finishes ${vp.obj} with a second shot.`,
        `shot dead by ${a}'s crafted bow`,
      ],
      [
        `${a} hits ${vName} in the back with an arrow from ${ap.poss} crafted bow, piercing ${vp.poss} spine and dropping ${vp.obj} dead.`,
        `shot in the back by ${a}'s crafted bow`,
      ],
    ],
    bow: [
      [
        `${a} shoots an arrow from ${ap.poss} bow straight into ${vName}'s forehead.`,
        `shot in the head by ${a}'s bow`,
      ],
      [
        `${a} fires an arrow from ${ap.poss} bow clean through ${vName}'s neck.`,
        `shot in the neck by ${a}'s bow`,
      ],
      [
        `${a} puts an arrow from ${ap.poss} bow straight through ${vName}'s heart.`,
        `shot in the chest by ${a}'s bow`,
      ],
      [
        `${a} shoots an arrow from ${ap.poss} bow straight through ${vName}'s back, dropping ${vp.obj} right away.`,
        `shot in the back by ${a}'s bow`,
      ],
      [
        `${a} fires two arrows from ${ap.poss} bow—the first hits ${vName}'s leg to drop ${vp.obj}, and the next finishes ${vp.obj}.`,
        `shot dead by ${a}'s bow`,
      ],
      [
        `${a} puts an arrow from ${ap.poss} bow straight through ${vName}'s eye from across the clearing.`,
        `shot through the eye by ${a}'s bow`,
      ],
    ],
    crossbow: [
      [
        `${a} pulls the trigger on ${ap.poss} crossbow and drives a heavy bolt straight through ${vName}'s head.`,
        `shot in the head by ${a}'s crossbow`,
      ],
      [
        `${a} fires a crossbow bolt into ${vName}'s neck, killing ${vp.obj} right away.`,
        `shot in the neck by ${a}'s crossbow`,
      ],
      [
        `${a} fires a heavy crossbow bolt straight into ${vName}'s chest, piercing ${vp.poss} heart.`,
        `shot in the chest by ${a}'s crossbow`,
      ],
      [
        `${a} shoots a steel crossbow bolt straight through ${vName}'s stomach and out ${vp.poss} back.`,
        `shot through the stomach by ${a}'s crossbow`,
      ],
      [
        `${a} fires a crossbow bolt into ${vName}'s back, snapping ${vp.poss} spine before ${vp.subj} can turn around.`,
        `shot in the back by ${a}'s crossbow`,
      ],
    ],
    shortsword: [
      [
        `${a} brings ${ap.poss} shortsword down hard across ${vName}'s head, ending the fight right away.`,
        `killed by ${a}'s shortsword to the head`,
      ],
      [
        `${a} slices ${vName}'s neck open with a fast swing of ${ap.poss} shortsword.`,
        `neck slashed by ${a}'s shortsword`,
      ],
      [
        `${a} drives ${ap.poss} shortsword straight through ${vName}'s chest up close.`,
        `stabbed through the chest by ${a}'s shortsword`,
      ],
      [
        `${a} slips inside ${vName}'s reach and cuts a deep gash across ${vp.poss} side and ribs with ${ap.poss} shortsword.`,
        `killed by ${a}'s shortsword`,
      ],
      [
        `${a} thrusts ${ap.poss} shortsword up beneath ${vName}'s ribs, piercing ${vp.poss} heart.`,
        `stabbed by ${a}'s shortsword`,
      ],
    ],
    trident: [
      [
        `${a} thrusts ${ap.poss} trident forward, driving all three prongs through ${vName}'s head.`,
        `stabbed through the head by ${a}'s trident`,
      ],
      [
        `${a} pins ${vName}'s throat to the ground with ${ap.poss} trident, killing ${vp.obj}.`,
        `stabbed through the neck by ${a}'s trident`,
      ],
      [
        `${a} plunges ${ap.poss} trident straight through ${vName}'s chest, killing ${vp.obj} right away.`,
        `stabbed through the chest by ${a}'s trident`,
      ],
      [
        `${a} throws ${ap.poss} trident straight through ${vName}'s stomach, dropping ${vp.obj} dead into the dirt.`,
        `stabbed through the stomach by ${a}'s trident`,
      ],
      [
        `${a} hooks ${vName}'s leg with ${ap.poss} trident, pulls ${vp.obj} down, and stabs ${vp.obj} through the back.`,
        `stabbed through the back by ${a}'s trident`,
      ],
    ],
    sickle: [
      [
        `${a} hooks ${vName}'s collar with ${ap.poss} sickle and draws the curved blade across ${vp.poss} throat.`,
        `throat slit by ${a}'s sickle`,
      ],
      [
        `${a} swings ${ap.poss} sickle in a tight arc, ripping deeply across ${vName}'s chest and dropping ${vp.obj} dead.`,
        `slashed to death by ${a}'s sickle`,
      ],
      [
        `${a} catches ${vName} off balance and buries the curved tip of ${ap.poss} sickle into ${vp.poss} neck.`,
        `killed by ${a}'s sickle`,
      ],
      [
        `${a} tears across ${vName}'s stomach with ${ap.poss} sickle in close quarters, ending the fight decisively.`,
        `disemboweled by ${a}'s sickle`,
      ],
    ],
    battleaxe: [
      [
        `${a} brings ${ap.poss} heavy battleaxe down in a thunderous cleave, splitting ${vName}'s collarbone and killing ${vp.obj} instantly.`,
        `cleaved down by ${a}'s battleaxe`,
      ],
      [
        `${a} swings ${ap.poss} battleaxe in a brutal horizontal arc that takes ${vName} clean off ${vp.poss} feet and ends ${vp.poss} life.`,
        `beheaded by ${a}'s battleaxe`,
      ],
      [
        `${a} overpowers ${vName}'s guard and drives the broad blade of ${ap.poss} battleaxe deep into ${vp.poss} chest.`,
        `hacked down by ${a}'s battleaxe`,
      ],
      [
        `${a} delivers a bone-splitting overhead chop with ${ap.poss} battleaxe, killing ${vName} on the spot.`,
        `cut down by ${a}'s battleaxe`,
      ],
    ],
    crafted_blowdart: [
      [
        `${a} raises ${ap.poss} blowdart gun and sends a ${getArenaTheme(options?.arenaThemeId).hazards.poisonShortName}-laced dart straight into ${vName}'s throat; ${vName} gasps, collapses, and dies within seconds.`,
        `killed by a poisoned dart from ${a}'s blowdart gun`,
      ],
      [
        `${a} fires a silent dart from ${ap.poss} blowdart gun into ${vName}'s neck—the ${getArenaTheme(options?.arenaThemeId).hazards.poisonShortName} toxin stops ${vp.poss} heart almost immediately.`,
        `poisoned to death by ${a}'s blowdart gun`,
      ],
      [
        `${a} exhales sharply and shoots a ${getArenaTheme(options?.arenaThemeId).hazards.poisonShortName} dart straight through ${vName}'s eye from ${ap.poss} blowdart gun, dropping ${vp.obj} dead.`,
        `shot dead by ${a}'s blowdart gun`,
      ],
    ],
    javelin: [
      [
        `${a} launches ${ap.poss} javelin in a blistering arc, impaling ${vName} straight through the chest and pinning ${vp.obj} dead to the ground.`,
        `impaled by ${a}'s thrown javelin`,
      ],
      [
        `${a} hurls ${ap.poss} javelin from twenty paces away straight into ${vName}'s throat, killing ${vp.obj} on impact.`,
        `pierced through the throat by ${a}'s javelin`,
      ],
      [
        `${a} plants ${ap.poss} feet and drives ${ap.poss} javelin clean through ${vName}'s heart with a lethal throw.`,
        `skewered by ${a}'s javelin`,
      ],
      [
        `${a} catches ${vName} mid-stride with a whistling throw of ${ap.poss} javelin, puncturing ${vp.poss} torso and dropping ${vp.obj} lifeless.`,
        `killed by ${a}'s javelin`,
      ],
    ],
  };

  type TaggedKillEntry = { message: string; causeOfDeath: string; isGruesomeEvil?: boolean };
  const toTagged = (
    list: [string, string][],
    isGruesomeEvil = false
  ): TaggedKillEntry[] =>
    list.map(([message, causeOfDeath]) => ({
      message,
      causeOfDeath,
      ...(isGruesomeEvil ? { isGruesomeEvil: true } : {}),
    }));

  let pool: TaggedKillEntry[] = templates[weapon.id] ? toTagged(templates[weapon.id]) : [];
  if (effMorality === 'good' && goodTemplates[weapon.id]) {
    // Prefer cleaner good-morality variations 60% of the time when available
    const goodPool = toTagged(goodTemplates[weapon.id]!);
    if (rollChance(0.6)) {
      pool = goodPool;
    } else {
      pool = [...pool, ...goodPool];
    }
  } else if (effMorality === 'evil' && evilExtraTemplates[weapon.id]) {
    const evilPool = toTagged(evilExtraTemplates[weapon.id]!, true);
    pool = [...pool, ...evilPool, ...evilPool];
  }

  // Vivid fallback templates for biome-specific weapons based on damage type & style
  if (pool.length === 0) {
    const isFlamer = weapon.id === 'halo_flamethrower' || /flamethrower/i.test(weapon.name);
    const isExplosive =
      weapon.style === 'ranged' &&
      (/rocket|fuel rod|grenade launcher|brute shot|missile pod|plasma launcher|concussion/i.test(
        weapon.name
      ) ||
        weapon.id === 'halo_fuel_rod_gun' ||
        weapon.id === 'halo_rocket_launcher' ||
        weapon.id === 'halo_brute_shot' ||
        weapon.id === 'halo_grenade_launcher' ||
        weapon.id === 'halo_plasma_launcher' ||
        weapon.id === 'halo_missile_pod' ||
        weapon.id === 'halo_concussion_rifle');
    const isBeamOrPlasma =
      weapon.style === 'ranged' &&
      (/plasma|laser|beam|focus rifle|needler|needle rifle|spiker/i.test(weapon.name) ||
        weapon.id === 'halo_spartan_laser' ||
        weapon.id === 'halo_sentinel_beam' ||
        weapon.id === 'halo_eliminator_beam' ||
        weapon.id === 'halo_beam_rifle' ||
        weapon.id === 'halo_focus_rifle');

    if (isFlamer) {
      pool = toTagged([
        [
          `${a} unleashes a roaring torrent of white-hot napalm from ${wepPhrase}, incinerating ${vName} on the spot.`,
          `incinerated by ${a}'s ${wepName}`,
        ],
        [
          `${a} engulfs ${vName} in liquid flame from ${wepPhrase}, burning ${vp.obj} to ash.`,
          `burned alive by ${a}'s ${wepName}`,
        ],
        [
          `${a} sweeps a blazing jet from ${wepPhrase} across ${vName}, ending the fight in scorching fire.`,
          `torched to death by ${a}'s ${wepName}`,
        ],
      ]);
    } else if (isExplosive) {
      pool = toTagged([
        [
          `${a} fires a direct salvo from ${wepPhrase}, detonating right at ${vName}'s feet and blowing ${vp.obj} apart.`,
          `blown apart by ${a}'s ${wepName}`,
        ],
        [
          `${a} locks on with ${wepPhrase} and obliterates ${vName} in a concussive blast of fire and shrapnel.`,
          `obliterated by ${a}'s ${wepName}`,
        ],
        [
          `${a} launches an explosive round from ${wepPhrase} straight into ${vName}'s chest, killing ${vp.obj} instantly.`,
          `blasted to pieces by ${a}'s ${wepName}`,
        ],
      ]);
    } else if (isBeamOrPlasma) {
      pool = toTagged([
        [
          `${a} sears straight through ${vName}'s armor with a lethal burst from ${wepPhrase}, dropping ${vp.obj} dead.`,
          `vaporized by ${a}'s ${wepName}`,
        ],
        [
          `${a} pours superheated fire from ${wepPhrase} into ${vName}, cutting ${vp.obj} down in a flash of energy.`,
          `gunned down by ${a}'s ${wepName}`,
        ],
        [
          `${a} scores a direct energy strike with ${wepPhrase}, scorching through ${vName}'s chest and killing ${vp.obj} immediately.`,
          `eliminated by ${a}'s ${wepName}`,
        ],
      ]);
    } else if (
      weapon.style === 'ranged' &&
      /bow|crossbow|sling|blowgun|windlance|dart/i.test(weapon.name)
    ) {
      pool = toTagged([
        [
          `${a} draws ${wepPhrase} to full tension and looses a lethal shaft straight through ${vName}'s chest.`,
          `pierced by an arrow from ${a}'s ${wepName}`,
        ],
        [
          `${a} sights calmly along ${wepPhrase} and drives a deadly shot cleanly through ${vName}'s throat.`,
          `shot through by ${a}'s ${wepName}`,
        ],
        [
          `${a} catches ${vName} breaking cover and drops ${vp.obj} dead with a swift volley from ${wepPhrase}.`,
          `felled by ${a}'s ${wepName}`,
        ],
      ]);
    } else if (
      weapon.style === 'ranged' &&
      /staff|wand|scepter|rod|tome|grimoire|orb|amulet|ring|phial/i.test(weapon.name)
    ) {
      pool = toTagged([
        [
          `${a} channels a blinding arcane surge through ${wepPhrase}, blasting ${vName} off ${vp.poss} feet and ending ${vp.poss} life.`,
          `struck down by arcane fire from ${a}'s ${wepName}`,
        ],
        [
          `${a} raises ${wepPhrase} and unleashes a searing bolt of light that pierces straight through ${vName}.`,
          `slain by ${a}'s ${wepName}`,
        ],
        [
          `${a} smites ${vName} with a thunderous concussive blast from ${wepPhrase}, leaving ${vp.obj} motionless.`,
          `obliterated by ${a}'s ${wepName}`,
        ],
      ]);
    } else if (weapon.id === 'pressurized_harpoon') {
      pool = toTagged([
        [
          `${a} fires a pneumatic steel bolt from ${wepPhrase}, skewering ${vName} straight through the torso and dropping ${vp.obj} dead.`,
          `skewered by ${a}'s ${wepName}`,
        ],
        [
          `${a} lines up a pressurized shot with ${wepPhrase} and drives a barbed harpoon cleanly through ${vName}'s chest.`,
          `impaled by a harpoon from ${a}'s ${wepName}`,
        ],
        [
          `${a} catches ${vName} in the open and pins ${vp.obj} dead with a high-pressure bolt from ${wepPhrase}.`,
          `speared dead by ${a}'s ${wepName}`,
        ],
      ]);
    } else if (weapon.style === 'ranged') {
      pool = toTagged([
        [
          `${a} opens fire with ${wepPhrase}, riddling ${vName} with a lethal burst and dropping ${vp.obj} dead.`,
          `gunned down by ${a}'s ${wepName}`,
        ],
        [
          `${a} lines up a clean shot with ${wepPhrase} and puts a fatal round straight through ${vName}.`,
          `shot dead by ${a}'s ${wepName}`,
        ],
        [
          `${a} catches ${vName} out of cover and shreds ${vp.obj} with sustained fire from ${wepPhrase}.`,
          `killed by gunfire from ${a}'s ${wepName}`,
        ],
      ]);
    } else if (weapon.style === 'thrown') {
      pool = toTagged([
        [
          `${a} whips ${wepPhrase} through the air, catching ${vName} cleanly in the chest and dropping ${vp.obj} dead.`,
          `struck down by ${a}'s ${wepName}`,
        ],
        [
          `${a} hurls ${wepPhrase} with lethal precision, slicing straight across ${vName}'s throat.`,
          `killed by ${a}'s ${wepName}`,
        ],
        [
          `${a} closes in and finishes ${vName} with a savage close-range strike of ${wepPhrase}.`,
          `slain by ${a}'s ${wepName}`,
        ],
      ]);
    } else if (weapon.damageType === 'slash') {
      pool = toTagged([
        [
          `${a} swings ${wepPhrase} in a fierce arc, carving across ${vName}'s throat and ending the fight.`,
          `slashed to death by ${a}'s ${wepName}`,
        ],
        [
          `${a} breaks through ${vName}'s defense and cleaves deeply into ${vp.poss} chest with ${wepPhrase}.`,
          `cut down by ${a}'s ${wepName}`,
        ],
        [
          `${a} hacks ${vName} down with a lethal sweep of ${wepPhrase}, killing ${vp.obj} on the spot.`,
          `killed by ${a}'s ${wepName}`,
        ],
        [
          `${a} opens a fatal gash across ${vName}'s torso with ${wepPhrase}, dropping ${vp.obj} motionless.`,
          `slain by ${a}'s ${wepName}`,
        ],
      ]);
    } else if (weapon.damageType === 'puncture') {
      pool = toTagged([
        [
          `${a} drives ${wepPhrase} straight through ${vName}'s chest, killing ${vp.obj} instantly.`,
          `impaled by ${a}'s ${wepName}`,
        ],
        [
          `${a} lunges forward and plunges ${wepPhrase} into ${vName}'s throat, ending ${vp.poss} life.`,
          `stabbed to death by ${a}'s ${wepName}`,
        ],
        [
          `${a} catches ${vName} off guard and buries ${wepPhrase} deep in ${vp.poss} side, dropping ${vp.obj} dead.`,
          `killed by ${a}'s ${wepName}`,
        ],
      ]);
    } else {
      pool = toTagged([
        [
          `${a} brings ${wepPhrase} down onto ${vName}'s skull with crushing force, killing ${vp.obj} immediately.`,
          `bludgeoned to death by ${a}'s ${wepName}`,
        ],
        [
          `${a} smashes ${wepPhrase} into ${vName}'s chest, caving in ${vp.poss} ribs and ending the fight.`,
          `crushed by ${a}'s ${wepName}`,
        ],
        [
          `${a} knocks ${vName} to the ground and delivers a fatal strike with ${wepPhrase}.`,
          `killed by ${a}'s ${wepName}`,
        ],
      ]);
    }
  }

  const entry: TaggedKillEntry = pickRandom(pool);

  return entry;
}

export function generateWoundMessage(
  attacker: TributeState,
  victim: TributeState,
  weapon: WeaponDef,
  bodyPart: BodyPart,
  arenaThemeId?: ArenaThemeId
): { message: string; woundType: string; isBlunt: boolean } {
  const a = attacker.name;
  const vName = victim.name;
  const ap = getPronouns(attacker);
  const vp = getPronouns(victim);
  const activeTheme = getArenaTheme(arenaThemeId);
  const impactProp = activeTheme.terrain.bluntImpactProp;
  const poisonShort = activeTheme.hazards.poisonShortName;

  // Arctic Horror: Exposed Things wound using alien flesh-tendrils, acid bile & bone-spurs — never pre-exposure weapons!
  if (attacker.isAssimilatedThing && attacker.thingExposed) {
    const partText = bodyPart;
    const thingWounds: { message: string; woundType: string; isBlunt: boolean }[] = [
      {
        message: `The exposed ${a}-Thing lashes out with barbed flesh-tendrils, tearing a jagged gash across ${vName}'s ${partText}.`,
        woundType: 'deep gash',
        isBlunt: false,
      },
      {
        message: `Splitting its jaw wide, the exposed ${a}-Thing sprays blistering corrosive bile over ${vName}'s ${partText}, searing straight through ${vp.poss} parka.`,
        woundType: 'corrosive burn',
        isBlunt: false,
      },
      {
        message: `Razor bone-spurs erupt from the exposed ${a}-Thing's deformed arm, slicing deep into ${vName}'s ${partText} before ${vName} tears free.`,
        woundType: 'deep gash',
        isBlunt: false,
      },
      {
        message: `A snarling crab-claw bursts from the exposed ${a}-Thing's chest and clamps down on ${vName}'s ${partText}, cracking bone before ${vName} wrenches loose.`,
        woundType: 'fractured bone',
        isBlunt: true,
      },
      {
        message: `Spidery appendages shoot from the exposed ${a}-Thing's neck and rake viciously across ${vName}'s ${partText}.`,
        woundType: 'deep gash',
        isBlunt: false,
      },
    ];
    return pickRandom(thingWounds);
  }

  if (attacker.biomeState?.partnerMonsterId || arenaThemeId === 'monster_tamer') {
    const aCtx = getTributeMonsterContext(attacker);
    const el = aCtx.element;
    const woundType =
      el === 'Pyroclast'
        ? 'severe burn'
        : el === 'Volt-Wraith'
        ? 'electrical burn'
        : el === 'Frostbite'
        ? 'frostbite gash'
        : el === 'Blight'
        ? 'corrosive burn'
        : el === 'Ironclad' || el === 'Ossuary'
        ? 'fractured bone'
        : 'deep gash';
    return {
      message: generateMonsterWoundMessage(attacker, victim, bodyPart),
      woundType,
      isBlunt: el === 'Ironclad' || el === 'Ossuary' || el === 'Astral',
    };
  }

  if (attacker.dragonName || arenaThemeId === 'dragon_rider_peaks') {
    return generateDragonWoundMessage(attacker, victim, bodyPart);
  }

  // Fury-Road Chrome Wasteland (mad_max): bespoke vehicle wound messages when actively mounted
  if (
    (arenaThemeId === 'mad_max' || activeCombatStateRef?.config.arenaThemeId === 'mad_max') &&
    activeCombatStateRef
  ) {
    const mmWound = formatMadMaxVehicleWound(activeCombatStateRef, attacker, victim, bodyPart);
    if (mmWound) return mmWound;
  }

  // Star Wars: Tatooine: bespoke repulsor craft & AT-ST wound messages when actively mounted
  if (
    (arenaThemeId === 'star_wars_tatooine' ||
      activeCombatStateRef?.config.arenaThemeId === 'star_wars_tatooine') &&
    activeCombatStateRef
  ) {
    const swWound = formatStarWarsVehicleWound(activeCombatStateRef, attacker, victim, bodyPart);
    if (swWound) return swWound;
  }

  // Halo Ring: bespoke vehicle wound messages when the attacker is actively fighting inside a Halo vehicle
  if (
    (arenaThemeId === 'halo_ring' || activeHaloStateRef?.config.arenaThemeId === 'halo_ring') &&
    activeHaloStateRef
  ) {
    const activeVeh = getActiveCombatHaloVehicle(activeHaloStateRef, attacker);
    if (activeVeh) {
      const vhWrap = getTributeHaloVehicle(activeHaloStateRef, attacker);
      const crewSeats = vhWrap ? getHaloVehicleCrewRoles(activeHaloStateRef, vhWrap.instance) : [];
      const va =
        crewSeats.length > 1
          ? `${crewSeats[0].tribute.name}'s crew (${crewSeats.map((s) => s.tribute.name).join(', ')})`
          : a;
      const vPoss = crewSeats.length > 1 ? 'their' : ap.poss;
      const pLabel = bodyPart === 'stomach' ? 'torso' : bodyPart;
      const mongooseFiringPassenger =
        activeVeh.id === 'mongoose'
          ? crewSeats.find(
              (s) =>
                s.role === 'Passenger' &&
                s.tribute.weaponId &&
                s.tribute.weaponId !== 'fists' &&
                s.tribute.weaponId !== 'halo_energy_sword' &&
                s.tribute.weaponId !== 'halo_gravity_hammer' &&
                s.tribute.weaponId !== 'halo_fist_of_rukt'
            )?.tribute ?? null
          : null;
      type HaloVehWoundEntry = { message: string; woundType: string; isBlunt: boolean };
      const vehWoundsMap: Record<string, { weapon: HaloVehWoundEntry[]; splatter?: HaloVehWoundEntry[] }> = {
        scorpion: {
          weapon: [
            {
              message: `${va} fires a glancing 90mm shell from ${vPoss} Scorpion Tank, blasting shrapnel deep into ${vName}'s ${pLabel}.`,
              woundType: 'shrapnel wound',
              isBlunt: false,
            },
            {
              message: `${va} rakes ${vName}'s cover with ${vPoss} Scorpion Tank's coaxial machine gun, tearing a jagged wound across ${vp.poss} ${pLabel}.`,
              woundType: 'gunshot wound',
              isBlunt: false,
            },
          ],
        },
        wraith: {
          weapon: [
            {
              message: `${va} lobs a blistering plasma mortar from ${vPoss} Wraith that detonates just beside ${vName}, searing ${vp.poss} ${pLabel} with superheated plasma.`,
              woundType: 'plasma burn',
              isBlunt: false,
            },
          ],
          splatter: [
            {
              message: `${va} clips ${vName} on a boosted Wraith sweep, bruising and cracking ${vp.poss} ${pLabel} hard against the stone.`,
              woundType: 'fractured bone',
              isBlunt: true,
            },
          ],
        },
        warthog: {
          weapon: [
            {
              message: `${va} swings ${vPoss} Warthog around while the LAAG chain gun chews across ${vName}'s ${pLabel}.`,
              woundType: 'gunshot wound',
              isBlunt: false,
            },
          ],
          splatter: [
            {
              message: `${va} sideswipes ${vName} with ${vPoss} Warthog's armored bumper, battering ${vp.poss} ${pLabel}.`,
              woundType: 'fractured bone',
              isBlunt: true,
            },
          ],
        },
        gauss_warthog: {
          weapon: [
            {
              message: `${va} grazes ${vName} with a hypersonic slug from ${vPoss} Gauss Warthog, ripping a ragged gash across ${vp.poss} ${pLabel}.`,
              woundType: 'deep blast wound',
              isBlunt: false,
            },
          ],
        },
        rocket_warthog: {
          weapon: [
            {
              message: `${va} fires a rocket salvo from ${vPoss} Rocket Warthog, peppering ${vName}'s ${pLabel} with concussive shrapnel.`,
              woundType: 'shrapnel wound',
              isBlunt: false,
            },
          ],
        },
        ghost: {
          weapon: [
            {
              message: `${va} strafes ${vName} in ${vPoss} Ghost, scorching a blistering plasma burn across ${vp.poss} ${pLabel}.`,
              woundType: 'plasma burn',
              isBlunt: false,
            },
          ],
          splatter: [
            {
              message: `${va} clips ${vName} with a boosted Ghost flank-pass, slamming ${vp.poss} ${pLabel} violently into the ground.`,
              woundType: 'fractured bone',
              isBlunt: true,
            },
          ],
        },
        banshee: {
          weapon: [
            {
              message: `${va} dives overhead in ${vPoss} Banshee and rakes ${vName}'s ${pLabel} with twin plasma bolts.`,
              woundType: 'plasma burn',
              isBlunt: false,
            },
            {
              message: `${va} drops a fuel-rod blast from ${vPoss} Banshee right beside ${vName}, searing ${vp.poss} ${pLabel} with green plasma shrapnel.`,
              woundType: 'plasma burn',
              isBlunt: false,
            },
          ],
        },
        chopper: {
          weapon: [
            {
              message: `${va} blasts ${vName} with ${vPoss} Brute Chopper's twin autocannons, tearing into ${vp.poss} ${pLabel}.`,
              woundType: 'shrapnel wound',
              isBlunt: false,
            },
          ],
          splatter: [
            {
              message: `${va} grazes ${vName} with ${vPoss} Brute Chopper's spiked wheel, mangling ${vp.poss} ${pLabel}.`,
              woundType: 'deep gash',
              isBlunt: false,
            },
          ],
        },
        hornet: {
          weapon: [
            {
              message: `${va} hovers above ${vName} in ${vPoss} Hornet, stitching a burst of rotary autocannon fire across ${vp.poss} ${pLabel}.`,
              woundType: 'gunshot wound',
              isBlunt: false,
            },
          ],
        },
        falcon: {
          weapon: [
            {
              message: `${va} circles overhead in ${vPoss} Falcon as the heavy door guns tear a bloody wound across ${vName}'s ${pLabel}.`,
              woundType: 'gunshot wound',
              isBlunt: false,
            },
          ],
        },
        revenant: {
          weapon: [
            {
              message: `${va} arcs a light plasma mortar from ${vPoss} Revenant near ${vName}, scorching ${vp.poss} ${pLabel}.`,
              woundType: 'plasma burn',
              isBlunt: false,
            },
          ],
        },
        prowler: {
          weapon: [
            {
              message: `${va} sweeps ${vPoss} Brute Prowler across the ridge as its plasma turret burns a nasty wound across ${vName}'s ${pLabel}.`,
              woundType: 'plasma burn',
              isBlunt: false,
            },
          ],
        },
        spectre: {
          weapon: [
            {
              message: `${va} pivots ${vPoss} Spectre around the flank, lashing ${vName}'s ${pLabel} with Covenant plasma-turret fire.`,
              woundType: 'plasma burn',
              isBlunt: false,
            },
          ],
        },
        mongoose: {
          weapon: mongooseFiringPassenger
            ? [
                {
                  message: `${va} streaks past on ${vPoss} Mongoose as ${mongooseFiringPassenger.name} fires ${getPronouns(mongooseFiringPassenger).poss} ${WEAPONS[mongooseFiringPassenger.weaponId]?.name ?? 'weapon'} from the back seat, tearing across ${vName}'s ${pLabel}.`,
                  woundType: 'gunshot wound',
                  isBlunt: false,
                },
              ]
            : [],
          splatter: [
            {
              message: `${va} clips ${vName} hard at high speed on ${vPoss} Mongoose, sending ${vp.obj} tumbling with a badly bruised ${pLabel}.`,
              woundType: 'fractured bone',
              isBlunt: true,
            },
          ],
        },
      };
      const entry = vehWoundsMap[activeVeh.id];
      const useSplatter =
        entry?.splatter &&
        entry.splatter.length > 0 &&
        (entry.weapon.length === 0 || Math.random() < 0.12);
      const choices = useSplatter
        ? entry!.splatter!
        : entry?.weapon && entry.weapon.length > 0
        ? entry.weapon
        : [
            {
              message: `${va} rakes ${vName}'s ${pLabel} with fire from ${vPoss} ${activeVeh.name}.`,
              woundType: 'deep blast wound',
              isBlunt: false,
            },
          ];
      return pickRandom(choices);
    }
  }

  const powerProfile = resolveActivePowerProfile(attacker, weapon, arenaThemeId);
  if (powerProfile) {
    const noun = powerProfile.attackNoun;
    const verb = powerProfile.flavorVerb;
    const dk = powerProfile.damageKind;
    const powerIsBlunt = dk === 'blunt' || dk === 'psychic';
    const powerWoundType =
      dk === 'burn' || dk === 'energy'
        ? 'severe burn'
        : dk === 'electric'
        ? 'electrical burn'
        : dk === 'frost'
        ? 'frostbite gash'
        : dk === 'slash'
        ? 'deep cut'
        : dk === 'puncture'
        ? 'puncture wound'
        : dk === 'toxic'
        ? 'corrosive burn'
        : bodyPart === 'stomach'
        ? 'fractured ribs'
        : 'fractured bone';

    const pZone: 'arm' | 'leg' | 'stomach' =
      bodyPart === 'left arm' || bodyPart === 'right arm'
        ? 'arm'
        : bodyPart === 'left leg' || bodyPart === 'right leg'
        ? 'leg'
        : 'stomach';

    const pLabel = bodyPart === 'stomach' ? (powerIsBlunt ? 'ribs' : 'stomach') : bodyPart;

    const byDamageKind: Record<
      PowerCombatProfile['damageKind'],
      Record<'arm' | 'leg' | 'stomach', string[]>
    > = {
      burn: {
        arm: [
          `${a} ${verb} ${vName}, scorching a severe burn across ${vp.poss} ${pLabel}.`,
          `${a} catches ${vName}'s ${pLabel} with ${ap.poss} ${noun}, searing the flesh badly.`,
        ],
        leg: [
          `${a} ${verb} ${vName}, blistering ${vp.poss} ${pLabel} with a searing burn.`,
          `${a} sweeps ${ap.poss} ${noun} low, scorching ${vName}'s ${pLabel} and making ${vp.obj} stumble.`,
        ],
        stomach: [
          `${a} ${verb} ${vName}, leaving a smoking severe burn across ${vp.poss} abdomen.`,
          `${a} grazes ${vName}'s midsection with ${ap.poss} ${noun}, searing ${vp.poss} stomach.`,
        ],
      },
      electric: {
        arm: [
          `${a} ${verb} ${vName}, sending a scorching arc across ${vp.poss} ${pLabel} and numbing the limb.`,
          `${a} jolts ${vName}'s ${pLabel} with ${ap.poss} ${noun}, leaving a smoking electrical burn.`,
        ],
        leg: [
          `${a} ${verb} ${vName}, blasting ${vp.poss} ${pLabel} with crackling voltage that buckles ${vp.poss} stride.`,
          `${a} clips ${vName}'s ${pLabel} with ${ap.poss} ${noun}, searing deep electrical burns down ${vp.poss} leg.`,
        ],
        stomach: [
          `${a} ${verb} ${vName}, scorching an electrical burn across ${vp.poss} torso.`,
          `${a} tags ${vName}'s midsection with ${ap.poss} ${noun}, searing ${vp.poss} stomach with crackling voltage.`,
        ],
      },
      frost: {
        arm: [
          `${a} ${verb} ${vName}, flash-freezing and tearing a frostbite gash along ${vp.poss} ${pLabel}.`,
          `${a} slices across ${vName}'s ${pLabel} with ${ap.poss} ${noun}, leaving jagged icy lacerations.`,
        ],
        leg: [
          `${a} ${verb} ${vName}, encasing and gouging ${vp.poss} ${pLabel} in biting ice.`,
          `${a} tags ${vName}'s ${pLabel} with ${ap.poss} ${noun}, leaving a crippling frostbite gash.`,
        ],
        stomach: [
          `${a} ${verb} ${vName}, carving a freezing wound across ${vp.poss} abdomen.`,
          `${a} catches ${vName}'s side with ${ap.poss} ${noun}, tearing a bitter frostbite gash across ${vp.poss} stomach.`,
        ],
      },
      slash: {
        arm: [
          `${a} ${verb} ${vName}, carving a deep bleeding cut down ${vp.poss} ${pLabel}.`,
          `${a} slashes fiercely into ${vName}'s ${pLabel} with ${ap.poss} ${noun}.`,
        ],
        leg: [
          `${a} ${verb} ${vName}, tearing a wide gash across ${vp.poss} ${pLabel}.`,
          `${a} sweeps ${ap.poss} ${noun} low, slicing deeply into ${vName}'s ${pLabel}.`,
        ],
        stomach: [
          `${a} ${verb} ${vName}, opening a jagged slash across ${vp.poss} stomach.`,
          `${a} rakes ${ap.poss} ${noun} across ${vName}'s midsection, leaving a deep bleeding gash.`,
        ],
      },
      puncture: {
        arm: [
          `${a} ${verb} ${vName}, driving a sharp puncture straight into ${vp.poss} ${pLabel}.`,
          `${a} pierces ${vName}'s ${pLabel} cleanly with ${ap.poss} ${noun}.`,
        ],
        leg: [
          `${a} ${verb} ${vName}, puncturing ${vp.poss} ${pLabel} and forcing ${vp.obj} off-balance.`,
          `${a} sinks ${ap.poss} ${noun} into ${vName}'s ${pLabel}, leaving a bleeding puncture wound.`,
        ],
        stomach: [
          `${a} ${verb} ${vName}, grazing and puncturing ${vp.poss} abdomen.`,
          `${a} drives ${ap.poss} ${noun} into ${vName}'s side, tearing a nasty stomach puncture.`,
        ],
      },
      toxic: {
        arm: [
          `${a} ${verb} ${vName}, searing a painful corrosive wound across ${vp.poss} ${pLabel}.`,
          `${a} catches ${vName}'s ${pLabel} with ${ap.poss} ${noun}, leaving blistering toxic damage.`,
        ],
        leg: [
          `${a} ${verb} ${vName}, lashing ${vp.poss} ${pLabel} with burning toxins that slow ${vp.obj} down.`,
          `${a} tags ${vName}'s ${pLabel} with ${ap.poss} ${noun}, searing a painful corrosive wound.`,
        ],
        stomach: [
          `${a} ${verb} ${vName}, blistering ${vp.poss} midsection with corrosive trauma.`,
          `${a} lands a glancing hit of ${ap.poss} ${noun} across ${vName}'s stomach, leaving a stinging toxic burn.`,
        ],
      },
      energy: {
        arm: [
          `${a} ${verb} ${vName}, blasting a blistering energy burn across ${vp.poss} ${pLabel}.`,
          `${a} grazes ${vName}'s ${pLabel} with ${ap.poss} ${noun}, scorching straight through ${vp.poss} guard.`,
        ],
        leg: [
          `${a} ${verb} ${vName}, staggering ${vp.obj} with a searing blast across ${vp.poss} ${pLabel}.`,
          `${a} clips ${vName}'s ${pLabel} with ${ap.poss} ${noun}, leaving a severe burn.`,
        ],
        stomach: [
          `${a} ${verb} ${vName}, blasting a searing energy burn across ${vp.poss} abdomen.`,
          `${a} catches ${vName} across the midsection with ${ap.poss} ${noun}, scorching ${vp.poss} stomach.`,
        ],
      },
      psychic: {
        arm: [
          `${a} ${verb} ${vName}, wrenching ${vp.poss} ${pLabel} with unseen force until the bone fractures.`,
          `${a} batters ${vName}'s ${pLabel} with ${ap.poss} ${noun}, fracturing it cleanly.`,
        ],
        leg: [
          `${a} ${verb} ${vName}, slamming ${vp.poss} ${pLabel} under crushing force and fracturing the bone.`,
          `${a} buckles ${vName}'s ${pLabel} using ${ap.poss} ${noun}, fracturing it hard.`,
        ],
        stomach: [
          `${a} ${verb} ${vName}, compressing ${vp.poss} torso and fracturing several ribs.`,
          `${a} slams ${vName}'s chest with ${ap.poss} ${noun}, fracturing ${vp.poss} ribs.`,
        ],
      },
      blunt: {
        arm: [
          `${a} ${verb} ${vName}, smashing into ${vp.poss} ${pLabel} and fracturing the bone.`,
          `${a} lands a thunderous hit against ${vName}'s ${pLabel} with ${ap.poss} ${noun}, fracturing it.`,
        ],
        leg: [
          `${a} ${verb} ${vName}, buckling ${vp.poss} ${pLabel} with a bone-fracturing impact.`,
          `${a} drives ${ap.poss} ${noun} into ${vName}'s ${pLabel}, fracturing the bone and staggering ${vp.obj}.`,
        ],
        stomach: [
          `${a} ${verb} ${vName}, slamming into ${vp.poss} torso and fracturing several ribs.`,
          `${a} hammers ${ap.poss} ${noun} into ${vName}'s side, fracturing ${vp.poss} ribs.`,
        ],
      },
    };

    return {
      message: pickRandom(byDamageKind[dk][pZone]),
      woundType: powerWoundType,
      isBlunt: powerIsBlunt,
    };
  }

  const isBlunt = weapon.damageType === 'blunt';
  const woundType =
    weapon.damageType === 'blunt'
      ? bodyPart === 'stomach'
        ? 'fractured ribs'
        : 'fractured bone'
      : weapon.damageType === 'slash'
      ? 'deep cut'
      : 'puncture wound';

  const zone: 'arm' | 'leg' | 'stomach' =
    bodyPart === 'left arm' || bodyPart === 'right arm'
      ? 'arm'
      : bodyPart === 'left leg' || bodyPart === 'right leg'
      ? 'leg'
      : 'stomach';

  const partLabel = bodyPart === 'stomach' ? (isBlunt ? 'ribs' : 'stomach') : bodyPart;

  const templates: Record<string, Record<'arm' | 'leg' | 'stomach', string[]>> = {
    fists: {
      arm: [
        `${a} wrenches and fractures ${vName}'s ${partLabel} during a brutal grapple.`,
        `${a} twists ${vName}'s ${partLabel} backward until the bone fractures with an audible crack.`,
        `${a} slams ${vName}'s ${partLabel} hard against ${impactProp}, fracturing it.`,
      ],
      leg: [
        `${a} stomps hard onto ${vName}'s ${partLabel}, fracturing the bone.`,
        `${a} delivers a crushing kick into ${vName}'s ${partLabel}, buckling and fracturing it.`,
        `${a} twists ${vName}'s ${partLabel} violently during a takedown, fracturing the bone.`,
      ],
      stomach: [
        `${a} delivers crushing punches to ${vName}'s torso, fracturing ${vp.poss} ribs.`,
        `${a} drives a knee brutally into ${vName}'s midsection, fracturing several of ${vp.poss} ribs.`,
        `${a} slams ${vName} rib-first onto hard ground, fracturing ${vp.poss} ribs.`,
      ],
    },
    rock: {
      arm: [
        `${a} smashes a heavy rock onto ${vName}'s ${partLabel}, fracturing the bone.`,
        `${a} swings a jagged stone into ${vName}'s ${partLabel}, fracturing it cleanly.`,
        `${a} batters ${vName}'s raised ${partLabel} with a heavy rock, fracturing the bone.`,
      ],
      leg: [
        `${a} strikes ${vName}'s ${partLabel} with a heavy rock, fracturing it.`,
        `${a} hurls a hefty stone into ${vName}'s ${partLabel}, fracturing the bone and staggering ${vp.obj}.`,
        `${a} brings a boulder down onto ${vName}'s ${partLabel}, fracturing it.`,
      ],
      stomach: [
        `${a} slams a rock violently into ${vName}'s side, fracturing ${vp.poss} ribs.`,
        `${a} clubs ${vName} across the torso with a heavy stone, fracturing ${vp.poss} ribs.`,
        `${a} drives a heavy rock straight into ${vName}'s ribcage, fracturing several ribs.`,
      ],
    },
    mace: {
      arm: [
        `${a} clips ${vName}'s ${partLabel} with ${ap.poss} mace, fracturing the bone.`,
        `${a} swings ${ap.poss} spiked mace into ${vName}'s ${partLabel}, fracturing it under the impact.`,
        `${a} strikes ${vName}'s ${partLabel} with a heavy blow from ${ap.poss} mace, fracturing the bone.`,
      ],
      leg: [
        `${a} sweeps ${ap.poss} mace into ${vName}'s ${partLabel}, fracturing it cleanly.`,
        `${a} smashes ${ap.poss} mace against ${vName}'s ${partLabel}, fracturing the bone.`,
        `${a} batters ${vName}'s ${partLabel} with a low swing of ${ap.poss} mace, fracturing it.`,
      ],
      stomach: [
        `${a} strikes ${vName} across the torso with ${ap.poss} mace, fracturing several ribs.`,
        `${a} rams ${ap.poss} mace into ${vName}'s flank, fracturing ${vp.poss} ribs.`,
        `${a} lands a punishing swing of ${ap.poss} mace against ${vName}'s midsection, fracturing ${vp.poss} ribs.`,
      ],
    },
    // Note: Thrown weapons are used as melee weapons in the context of a wound
    throwing_axes: {
      arm: [
        `${a} hacks into ${vName}'s ${partLabel} in close quarters with a throwing axe, leaving a deep slash.`,
        `${a} rips a vicious gash along ${vName}'s ${partLabel} with a hand-held throwing axe.`,
        `${a} catches ${vName}'s ${partLabel} with a close-range chop of ${ap.poss} throwing axe.`,
      ],
      leg: [
        `${a} slashes across ${vName}'s ${partLabel} with a hand-held throwing axe.`,
        `${a} hacks deeply into ${vName}'s ${partLabel} at close quarters with a throwing axe.`,
        `${a} carves a bleeding wound along ${vName}'s ${partLabel} with ${ap.poss} throwing axe.`,
      ],
      stomach: [
        `${a} slices a deep gash across ${vName}'s stomach in close range with a throwing axe.`,
        `${a} rakes the blade of a throwing axe across ${vName}'s abdomen, opening a nasty cut.`,
        `${a} slashes ${vName}'s midsection deeply in close quarters with a throwing axe.`,
      ],
    },
    crafted_spear: {
      arm: [
        `${a} jabs ${ap.poss} crafted spear into ${vName}'s ${partLabel}, piercing the muscle.`,
        `${a} skewers the flesh of ${vName}'s ${partLabel} with a quick thrust of ${ap.poss} crafted spear.`,
        `${a} drives the jagged point of ${ap.poss} crafted spear into ${vName}'s ${partLabel}.`,
      ],
      leg: [
        `${a} stabs ${vName}'s ${partLabel} with ${ap.poss} crafted spear, leaving a jagged puncture.`,
        `${a} lunges low and pierces ${vName}'s ${partLabel} with ${ap.poss} crafted spear.`,
        `${a} catches ${vName}'s ${partLabel} with a sharp jab of ${ap.poss} crafted spear.`,
      ],
      stomach: [
        `${a} grazes ${vName}'s abdomen with ${ap.poss} crafted spear, puncturing ${vp.poss} stomach.`,
        `${a} thrusts ${ap.poss} crafted spear into ${vName}'s side, leaving a bleeding stomach puncture.`,
        `${a} punches the sharpened tip of ${ap.poss} crafted spear into ${vName}'s belly.`,
      ],
    },
    spear: {
      arm: [
        `${a} drives the point of ${ap.poss} spear through ${vName}'s ${partLabel}.`,
        `${a} jabs ${ap.poss} spear sharply into ${vName}'s ${partLabel}, opening a deep puncture.`,
        `${a} pierces ${vName}'s ${partLabel} with a swift thrust of ${ap.poss} spear.`,
      ],
      leg: [
        `${a} stabs ${vName} deep in the ${partLabel} with ${ap.poss} spear.`,
        `${a} darts low and punctures ${vName}'s ${partLabel} with the iron head of ${ap.poss} spear.`,
        `${a} impales the muscle of ${vName}'s ${partLabel} with a sharp spear thrust.`,
      ],
      stomach: [
        `${a} punctures ${vName}'s stomach with a glancing thrust of ${ap.poss} spear.`,
        `${a} drives the blade of ${ap.poss} spear into ${vName}'s abdomen, wounding ${vp.obj} badly.`,
        `${a} catches ${vName} across the stomach with a stabbing lunge of ${ap.poss} spear.`,
      ],
    },
    longsword: {
      arm: [
        `${a} slashes ${vName}'s ${partLabel} deeply with ${ap.poss} longsword.`,
        `${a} carves a long, bleeding gash down ${vName}'s ${partLabel} with ${ap.poss} longsword.`,
        `${a} sweeps ${ap.poss} longsword across ${vName}'s ${partLabel}, slicing deep into the flesh.`,
      ],
      leg: [
        `${a} cuts a wide gash across ${vName}'s ${partLabel} with ${ap.poss} longsword.`,
        `${a} swings ${ap.poss} longsword low, slashing deeply into ${vName}'s ${partLabel}.`,
        `${a} tears a severe cut across ${vName}'s ${partLabel} with a heavy stroke of ${ap.poss} longsword.`,
      ],
      stomach: [
        `${a} carves a severe slash across ${vName}'s stomach with ${ap.poss} longsword.`,
        `${a} rakes the edge of ${ap.poss} longsword across ${vName}'s midsection, leaving a deep gash.`,
        `${a} slices open ${vName}'s abdomen with a sweeping blow of ${ap.poss} longsword.`,
      ],
    },
    crafted_slingshot: {
      arm: [
        `${a} snaps a stone from ${ap.poss} crafted slingshot into ${vName}'s ${partLabel}, fracturing the bone.`,
        `${a} whips a dense pellet from ${ap.poss} crafted slingshot into ${vName}'s ${partLabel}, fracturing it.`,
        `${a} cracks a jagged rock from ${ap.poss} crafted slingshot squarely onto ${vName}'s ${partLabel}, fracturing the bone.`,
      ],
      leg: [
        `${a} strikes ${vName}'s ${partLabel} with a slingshot stone, fracturing the bone.`,
        `${a} fires a heavy stone from ${ap.poss} crafted slingshot into ${vName}'s ${partLabel}, fracturing it.`,
        `${a} lands a stinging slingshot shot right onto ${vName}'s ${partLabel}, fracturing the bone.`,
      ],
      stomach: [
        `${a} launches a heavy stone from ${ap.poss} crafted slingshot into ${vName}'s torso, fracturing ${vp.poss} ribs.`,
        `${a} drives a slingshot stone straight into ${vName}'s side, fracturing ${vp.poss} ribs.`,
        `${a} pelts ${vName}'s midsection with a high-velocity slingshot stone, fracturing several ribs.`,
      ],
    },
    daggers: {
      arm: [
        `${a} stabs a dagger deep into ${vName}'s ${partLabel}.`,
        `${a} darts in and punches a dagger through ${vName}'s ${partLabel}.`,
        `${a} sinks ${ap.poss} dagger into ${vName}'s ${partLabel} in a blur of motion.`,
      ],
      leg: [
        `${a} sinks a dagger into ${vName}'s ${partLabel}, leaving a painful puncture wound.`,
        `${a} lunges low and drives a dagger into ${vName}'s ${partLabel}.`,
        `${a} stabs ${vName}'s ${partLabel} sharply with ${ap.poss} dagger before pulling back.`,
      ],
      stomach: [
        `${a} stabs ${vName} in the stomach with a dagger before ${vName} breaks free.`,
        `${a} slips inside ${vName}'s guard and punctures ${vp.poss} abdomen with a quick dagger thrust.`,
        `${a} jabs a dagger painfully into ${vName}'s midsection during a frantic clinch.`,
      ],
    },
    rapier: {
      arm: [
        `${a} pierces ${vName}'s ${partLabel} cleanly with the tip of ${ap.poss} rapier.`,
        `${a} flicks ${ap.poss} rapier forward, punching a narrow hole through ${vName}'s ${partLabel}.`,
        `${a} catches ${vName}'s ${partLabel} with a lightning-fast rapier thrust.`,
      ],
      leg: [
        `${a} lunges and punctures ${vName}'s ${partLabel} with ${ap.poss} rapier.`,
        `${a} drops low and pierces ${vName}'s ${partLabel} with the needle tip of ${ap.poss} rapier.`,
        `${a} stabs cleanly into ${vName}'s ${partLabel} with a swift thrust of ${ap.poss} rapier.`,
      ],
      stomach: [
        `${a} grazes and punctures ${vName}'s stomach with a sharp thrust of ${ap.poss} rapier.`,
        `${a} slips ${ap.poss} rapier past ${vName}'s guard, stabbing into ${vp.poss} abdomen.`,
        `${a} lands a precise rapier lunge straight into ${vName}'s stomach.`,
      ],
    },
    crafted_bow: {
      arm: [
        `${a} looses an arrow from ${ap.poss} crafted bow into ${vName}'s ${partLabel}.`,
        `${a} catches ${vName}'s ${partLabel} with a rough arrow from ${ap.poss} crafted bow.`,
        `${a} buries a handmade arrow from ${ap.poss} crafted bow into ${vName}'s ${partLabel}.`,
      ],
      leg: [
        `${a} hits ${vName} in the ${partLabel} with an arrow from ${ap.poss} crafted bow.`,
        `${a} sinks a makeshift arrow from ${ap.poss} crafted bow into ${vName}'s ${partLabel}.`,
        `${a} cripples ${vName}'s stride by putting an arrow from ${ap.poss} crafted bow into ${vp.poss} ${partLabel}.`,
      ],
      stomach: [
        `${a} lodges an arrow from ${ap.poss} crafted bow into ${vName}'s stomach.`,
        `${a} sends a handmade arrow from ${ap.poss} crafted bow piercing into ${vName}'s abdomen.`,
        `${a} strikes ${vName} painfully in the belly with an arrow from ${ap.poss} crafted bow.`,
      ],
    },
    bow: {
      arm: [
        `${a} shoots ${vName} through the ${partLabel} with ${ap.poss} bow.`,
        `${a} sends an arrow from ${ap.poss} bow ripping straight into ${vName}'s ${partLabel}.`,
        `${a} punctures ${vName}'s ${partLabel} with a well-aimed shot from ${ap.poss} bow.`,
      ],
      leg: [
        `${a} pins ${vName}'s ${partLabel} with an arrow fired from ${ap.poss} bow.`,
        `${a} puts an arrow from ${ap.poss} bow deep into ${vName}'s ${partLabel}, staggering ${vp.obj}.`,
        `${a} shoots ${vName} cleanly through the ${partLabel} with ${ap.poss} bow.`,
      ],
      stomach: [
        `${a} strikes ${vName} in the stomach with an arrow from ${ap.poss} bow.`,
        `${a} buries a feathered arrow from ${ap.poss} bow into ${vName}'s abdomen.`,
        `${a} lands a painful arrow shot from ${ap.poss} bow straight into ${vName}'s midsection.`,
      ],
    },
    crossbow: {
      arm: [
        `${a} fires a crossbow bolt straight through ${vName}'s ${partLabel}.`,
        `${a} rips a steel crossbow bolt into ${vName}'s ${partLabel}.`,
        `${a} slams a bolt from ${ap.poss} crossbow cleanly through ${vName}'s ${partLabel}.`,
      ],
      leg: [
        `${a} punches a crossbow bolt into ${vName}'s ${partLabel}.`,
        `${a} drops ${vName} to one knee with a crossbow bolt buried in ${vp.poss} ${partLabel}.`,
        `${a} shoots ${vName} right through the ${partLabel} with ${ap.poss} crossbow.`,
      ],
      stomach: [
        `${a} strikes ${vName} in the stomach with a heavy crossbow bolt.`,
        `${a} drives a steel bolt from ${ap.poss} crossbow deep into ${vName}'s abdomen.`,
        `${a} blasts a crossbow bolt into ${vName}'s side, puncturing ${vp.poss} stomach.`,
      ],
    },
    shortsword: {
      arm: [
        `${a} slashes a deep cut into ${vName}'s ${partLabel} with ${ap.poss} shortsword.`,
        `${a} carves across ${vName}'s ${partLabel} with a quick flick of ${ap.poss} shortsword.`,
        `${a} opens a bleeding gash along ${vName}'s ${partLabel} with ${ap.poss} shortsword.`,
      ],
      leg: [
        `${a} slices across ${vName}'s ${partLabel} with ${ap.poss} shortsword.`,
        `${a} cuts deeply into ${vName}'s ${partLabel} with a low sweep of ${ap.poss} shortsword.`,
        `${a} hacks a wide gash across ${vName}'s ${partLabel} with ${ap.poss} shortsword.`,
      ],
      stomach: [
        `${a} cuts across ${vName}'s stomach with a quick swipe of ${ap.poss} shortsword.`,
        `${a} rakes ${ap.poss} shortsword across ${vName}'s abdomen, leaving a nasty slash.`,
        `${a} slices deeply into ${vName}'s belly during a close clash with ${ap.poss} shortsword.`,
      ],
    },
    trident: {
      arm: [
        `${a} punctures ${vName}'s ${partLabel} with the prongs of ${ap.poss} trident.`,
        `${a} rakes the three points of ${ap.poss} trident into ${vName}'s ${partLabel}.`,
        `${a} stabs ${ap.poss} trident sharply through ${vName}'s ${partLabel}.`,
      ],
      leg: [
        `${a} stabs ${vName}'s ${partLabel} with ${ap.poss} trident.`,
        `${a} drives the barbed prongs of ${ap.poss} trident deep into ${vName}'s ${partLabel}.`,
        `${a} catches ${vName}'s ${partLabel} with a fierce low thrust of ${ap.poss} trident.`,
      ],
      stomach: [
        `${a} tears a deep puncture wound across ${vName}'s stomach with ${ap.poss} trident.`,
        `${a} jabs the prongs of ${ap.poss} trident painfully into ${vName}'s abdomen.`,
        `${a} punctures ${vName}'s midsection with a glancing lunge of ${ap.poss} trident.`,
      ],
    },
    sickle: {
      arm: [
        `${a} hooks ${ap.poss} sickle across ${vName}'s ${partLabel}, tearing open a deep curved slash.`,
        `${a} rakes the crescent blade of ${ap.poss} sickle down ${vName}'s ${partLabel}.`,
        `${a} slices deeply into ${vName}'s ${partLabel} with a quick flick of ${ap.poss} sickle.`,
      ],
      leg: [
        `${a} sweeps ${ap.poss} sickle low across ${vName}'s ${partLabel}, opening a bleeding gash.`,
        `${a} hooks ${vName}'s ${partLabel} with ${ap.poss} sickle and rips a deep cut along the muscle.`,
        `${a} slashes ${vName}'s ${partLabel} with ${ap.poss} sickle, forcing ${vp.obj} to stagger.`,
      ],
      stomach: [
        `${a} draws the curved blade of ${ap.poss} sickle across ${vName}'s stomach, leaving a deep cut.`,
        `${a} rakes ${ap.poss} sickle across ${vName}'s abdomen, opening a nasty gash.`,
        `${a} slashes across ${vName}'s midsection with ${ap.poss} sickle.`,
      ],
    },
    battleaxe: {
      arm: [
        `${a} hacks into ${vName}'s ${partLabel} with ${ap.poss} battleaxe, tearing a deep gash.`,
        `${a} catches ${vName}'s ${partLabel} with a brutal chop of ${ap.poss} battleaxe.`,
        `${a} slices deeply through ${vName}'s ${partLabel} with a heavy swing of ${ap.poss} battleaxe.`,
      ],
      leg: [
        `${a} cleaves a deep cut into ${vName}'s ${partLabel} with a low sweep of ${ap.poss} battleaxe.`,
        `${a} hacks across ${vName}'s ${partLabel} with ${ap.poss} battleaxe, buckling ${vp.poss} stance.`,
        `${a} gouges a wide bleeding wound across ${vName}'s ${partLabel} with ${ap.poss} battleaxe.`,
      ],
      stomach: [
        `${a} drags the broad edge of ${ap.poss} battleaxe across ${vName}'s stomach, leaving a ragged gash.`,
        `${a} lands a vicious glancing cleave across ${vName}'s abdomen with ${ap.poss} battleaxe.`,
        `${a} opens a deep bleeding slash across ${vName}'s belly with ${ap.poss} battleaxe.`,
      ],
    },
    crafted_blowdart: {
      arm: [
        `${a} blows a ${poisonShort}-tipped dart into ${vName}'s ${partLabel} from ${ap.poss} blowdart gun.`,
        `${a} tags ${vName}'s ${partLabel} with a venomous dart from ${ap.poss} blowdart gun.`,
      ],
      leg: [
        `${a} fires a ${poisonShort}-laced dart into ${vName}'s ${partLabel} from ${ap.poss} blowdart gun.`,
        `${a} catches ${vName}'s ${partLabel} with a silent poisoned dart from ${ap.poss} blowdart gun.`,
      ],
      stomach: [
        `${a} sends a ${poisonShort} dart from ${ap.poss} blowdart gun sinking into ${vName}'s torso.`,
        `${a} lands a venomous dart from ${ap.poss} blowdart gun in ${vName}'s side.`,
      ],
    },
    javelin: {
      arm: [
        `${a} hurls ${ap.poss} javelin into ${vName}'s ${partLabel}, leaving a deep puncture wound.`,
        `${a} catches ${vName}'s ${partLabel} with a glancing throw of ${ap.poss} javelin, piercing clean through muscle.`,
        `${a} drives the pointed tip of ${ap.poss} javelin into ${vName}'s ${partLabel}.`,
      ],
      leg: [
        `${a} launches ${ap.poss} javelin low, puncturing ${vName}'s ${partLabel} and making ${vp.obj} stumble.`,
        `${a} pierces ${vName}'s ${partLabel} with a razor-accurate javelin throw.`,
        `${a} sinks the barbed head of ${ap.poss} javelin into ${vName}'s ${partLabel}.`,
      ],
      stomach: [
        `${a} hurls ${ap.poss} javelin into ${vName}'s side, tearing a nasty puncture wound across ${vp.poss} abdomen.`,
        `${a} catches ${vName} across the midsection with a fast javelin throw, puncturing ${vp.poss} stomach.`,
        `${a} drives ${ap.poss} javelin deep into ${vName}'s flank before ${vp.subj} can twist aside.`,
      ],
    },
  };

  const options = templates[weapon.id]?.[zone];
  const wepLower = weapon.name.toLowerCase();
  const isExplosive =
    weapon.style === 'ranged' &&
    /rocket|fuel rod|grenade launcher|brute shot|missile pod|plasma launcher|concussion/i.test(weapon.name);
  const isBeamOrPlasma =
    weapon.style === 'ranged' &&
    /plasma|laser|beam|focus rifle|needler|needle rifle|spiker|flamethrower/i.test(weapon.name);
  const fallbackPool = isExplosive
    ? [
        `${a} blasts ${vName}'s ${partLabel} with splash shrapnel from ${ap.poss} ${wepLower}, leaving a ${woundType}.`,
        `${a} clips ${vName}'s ${partLabel} with a concussive round from ${ap.poss} ${wepLower}.`,
      ]
    : isBeamOrPlasma
    ? [
        `${a} sears ${vName}'s ${partLabel} with superheated fire from ${ap.poss} ${wepLower}, inflicting a ${woundType}.`,
        `${a} scorches across ${vName}'s ${partLabel} with a burst from ${ap.poss} ${wepLower}.`,
      ]
    : weapon.style === 'ranged'
    ? [
        `${a} shoots ${vName} in the ${partLabel} with ${ap.poss} ${wepLower}, leaving a ${woundType}.`,
        `${a} tags ${vName}'s ${partLabel} with a burst from ${ap.poss} ${wepLower}.`,
      ]
    : weapon.damageType === 'blunt'
    ? [
        `${a} smashes ${ap.poss} ${wepLower} into ${vName}'s ${partLabel}, leaving a ${woundType}.`,
        `${a} lands a heavy strike against ${vName}'s ${partLabel} with ${ap.poss} ${wepLower}, fracturing it.`,
      ]
    : weapon.damageType === 'slash'
    ? [
        `${a} slashes a ${woundType} across ${vName}'s ${partLabel} with ${ap.poss} ${wepLower}.`,
        `${a} carves deeply into ${vName}'s ${partLabel} with a fierce sweep of ${ap.poss} ${wepLower}.`,
      ]
    : [
        `${a} drives ${ap.poss} ${wepLower} into ${vName}'s ${partLabel}, leaving a ${woundType}.`,
        `${a} punctures ${vName}'s ${partLabel} with a sharp thrust of ${ap.poss} ${wepLower}.`,
      ];

  const message = options ? pickRandom(options) : pickRandom(fallbackPool);

  return { message, woundType, isBlunt };
}
