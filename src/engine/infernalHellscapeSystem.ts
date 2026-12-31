// ============================================================================
// INFERNAL BRIMSTONE HELLSCAPE OVERHAUL SYSTEM
// ============================================================================
// Dedicated module for `infernal_hellscape`:
//  - Faustian Demon Pacts & Soul Debt (Mephistopheles offers bargains for
//    instant healing, Hellfire Might, or Hellforged upgrades in exchange for
//    Soul Debt & a Blood Tithe; overdue debt triggers Hellhound Debt-Collectors
//    unless paid in blood, voided via high-INT Contract Loophole, or cleansed
//    by a Fallen Seraph Relic).
//  - Deadly Sin Marks (Wrath, Greed, Envy, Pride) vs. Pure-Soul / Angelic Path
//    (pact refusers can claim the single-use mythic Halo Shard, Archangel's
//    Sun-Blade, and Consecrated Seraphic Aegis).
//  - Obsidian Iron Citadel Soul-Forges (temper weapons into Hellforged steel).
//  - 4 Named Clickable Infernal Bosses with HP, kills, slayers & Live Map pins:
//      1. Mephistopheles, The Contract Broker (5 HP)
//      2. Malphas, Arch-Demon Balrog (6 HP; supercharged in Heatwave/Blood Moon,
//         drops mythic Balrog Ember-Core)
//      3. Baelor, The Iron Chain-Warden (4 HP; snares tributes in flaming chains,
//         drops Infernal Iron Chain-Flail & Soul-Embers)
//      4. Abaddon, Fallen Seraph of Ash (5 HP; manifests mid-game, hunts
//         Sin-Marked tributes, spares Pure-Soul tributes, drops Archangel's
//         Sun-Blade & Seraphic Aegis)
//  - Optional Ninth Circle Cocytus Freeze twist (`infernalNinthCircleFreezeEnabled`).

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

export type InfernalKillCallback = (
  victim: TributeState,
  cause: string,
  killerId: string | null,
  logs: LogEntry[]
) => void;

export type InfernalInjureCallback = (
  target: TributeState,
  woundType: 'burn' | 'laceration' | 'blunt' | 'poison' | 'sprain',
  causedByName: string,
  logs: LogEntry[]
) => void;

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];

const ANGELIC_WEAPONS = new Set(['infernal_seraph_blade']);
const ANGELIC_ARMORS = new Set(['infernal_seraph_aegis']);
export const HELLFIRE_WEAPONS = new Set([
  'hellfire_trident',
  'demon_cleaver',
  'infernal_whip',
  'infernal_bone_bow',
  'infernal_chain_flail',
  'infernal_soul_lantern',
  'magma_spear',
  'obsidian_greatsword',
]);

export function isInfernalHellscapeBiome(biomeId: ArenaThemeId | undefined): boolean {
  return biomeId === 'infernal_hellscape';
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

function hasArmor(t: TributeState): boolean {
  return Boolean(t.armorId && t.armorId !== 'none');
}

function hasAngelicPower(t: TributeState): boolean {
  return Boolean(
    t.biomeState?.infernalHasHaloShard ||
      (t.weaponId && ANGELIC_WEAPONS.has(t.weaponId)) ||
      (t.armorId && ANGELIC_ARMORS.has(t.armorId))
  );
}

function hasHeatWard(t: TributeState): boolean {
  return Boolean(
    t.hasBiomeCraftedItem ||
      t.biomeState?.infernalDemonTouched ||
      t.biomeState?.infernalHasBalrogCore ||
      t.armorId === 'infernal_iron_plate' ||
      t.armorId === 'infernal_seraph_aegis'
  );
}

function addSinMark(t: TributeState, sin: 'Wrath' | 'Greed' | 'Envy' | 'Pride'): boolean {
  const bs = ensureBs(t);
  const list = bs.infernalSinMarks ?? [];
  if (list.includes(sin)) return false;
  bs.infernalSinMarks = [...list, sin];
  // Accumulating 2+ sins erodes Pure Soul status
  if (bs.infernalSinMarks.length >= 2 && bs.infernalPureSoul) {
    bs.infernalPureSoul = false;
  }
  return true;
}

// ============================================================================
// CLICKABLE BOSS CARD BUILDERS
// ============================================================================

export function buildMephistophelesBossCard(state: EngineState): BossEntitySnapshot {
  const sys = state.biomeSystemState ?? {};
  const alive = sys.infernalMephistophelesAlive !== false;
  const hp = Math.max(0, sys.infernalMephistophelesHp ?? 5);
  const pacts = sys.infernalMephistophelesPactsSigned ?? 0;
  const broken = sys.infernalPactsBrokenCount ?? 0;
  return {
    id: 'boss_infernal_mephistopheles',
    name: 'Mephistopheles, The Contract Broker',
    title: 'Arch-Fiend of Faustian Bargains',
    biomeId: 'infernal_hellscape',
    accentHex: '#EF4444',
    iconKind: 'villain',
    status: alive ? 'active' : 'defeated',
    hp,
    maxHp: 5,
    kills: sys.infernalMephistophelesKills ?? 0,
    killedNames: [...(sys.infernalMephistophelesKilledNames ?? [])],
    locationLabel: sys.infernalMephistophelesLocation
      ? locLabel(state, sys.infernalMephistophelesLocation)
      : 'Obsidian Iron Citadel',
    threatLevel: alive
      ? `HP ${hp}/5 · CONTRACTS SEALED: ${pacts}`
      : `BANISHED BY ${sys.infernalMephistophelesSlayerName ?? 'A SLAYER'}`,
    traits: [
      `Faustian Contracts Sealed: ${pacts}`,
      ...(broken > 0 ? [`Loopholes Exploited: ${broken}`] : []),
      'Countered by INT 3+ Contract Loopholes & Angelic Relics',
      'Dispatches Hellhound Debt-Collectors on Unpaid Tithes',
    ],
    loreNote:
      'A velvet-tongued infernal broker draped in charred crimson silk and glowing scrolls. Offers desperate tributes healing, Hellfire Might, or Hellforged steel—always demanding a steep Soul Debt and Blood Tithe.',
  };
}

export function buildBalrogBossCard(state: EngineState): BossEntitySnapshot {
  const sys = state.biomeSystemState ?? {};
  const alive = sys.infernalBalrogAlive !== false;
  const hp = Math.max(0, sys.infernalBalrogHp ?? 6);
  const empowered = Boolean(state.isHeatwaveDay || state.isBloodMoon);
  const frozen = Boolean(sys.infernalCocytusFreezeActive);
  return {
    id: 'boss_infernal_balrog',
    name: 'Malphas, Arch-Demon Balrog',
    title: 'Winged Colossus of Shadow & Flame',
    biomeId: 'infernal_hellscape',
    accentHex: '#F97316',
    iconKind: 'dragon',
    status: alive ? (empowered ? 'enraged' : 'active') : 'defeated',
    hp,
    maxHp: 6,
    kills: sys.infernalBalrogKills ?? 0,
    killedNames: [...(sys.infernalBalrogKilledNames ?? [])],
    locationLabel: sys.infernalBalrogLocation
      ? locLabel(state, sys.infernalBalrogLocation)
      : 'Brimstone Crater Plains',
    threatLevel: alive
      ? `HP ${hp}/6 · ${empowered ? 'HELLFIRE SURGE' : 'APEX DEMON'}`
      : `SLAIN BY ${sys.infernalBalrogSlayerName ?? 'A CHAMPION'}`,
    traits: [
      empowered ? 'Supercharged by Heatwave / Blood Moon' : 'Shadow & Flame Colossus',
      ...(frozen ? ['Chilled by Cocytus Frost-Rift (−2 Power)'] : []),
      'Drops Mythic Balrog Ember-Core (+1.8 Combat)',
      'Vulnerable to Archangel’s Sun-Blade & Halo Shard',
    ],
    loreNote:
      'A towering demon of roaring magma and living shadow. Its many-tailed hellfire whip drags fleeing prey back into melee, and its fury surges during Heatwaves and Blood Moons.',
  };
}

export function buildWardenBossCard(state: EngineState): BossEntitySnapshot {
  const sys = state.biomeSystemState ?? {};
  const alive = sys.infernalWardenAlive !== false;
  const hp = Math.max(0, sys.infernalWardenHp ?? 4);
  return {
    id: 'boss_infernal_warden',
    name: 'Baelor, The Iron Chain-Warden',
    title: 'Hulking Jailer of the Boiling Lake',
    biomeId: 'infernal_hellscape',
    accentHex: '#FB923C',
    iconKind: 'ogre',
    status: alive ? 'active' : 'defeated',
    hp,
    maxHp: 4,
    kills: sys.infernalWardenKills ?? 0,
    killedNames: [...(sys.infernalWardenKilledNames ?? [])],
    locationLabel: sys.infernalWardenLocation
      ? locLabel(state, sys.infernalWardenLocation)
      : 'Boiling Lake of Phlegethon',
    threatLevel: alive
      ? `HP ${hp}/4 · SHACKLE JAILER`
      : `SLAIN BY ${sys.infernalWardenSlayerName ?? 'A CHAMPION'}`,
    traits: [
      'White-Hot Chain Snare (−1.4 Combat for 2 Phases)',
      'Guards Harvested Soul-Embers',
      'Drops Infernal Iron Chain-Flail & 2 Soul-Embers',
    ],
    loreNote:
      'An iron-masked colossus dragging white-hot anchor chains across the Boiling Lake of Phlegethon. Snares rivals in scorching shackles and hoards harvested Soul-Embers.',
  };
}

export function buildSeraphBossCard(state: EngineState): BossEntitySnapshot {
  const sys = state.biomeSystemState ?? {};
  const manifested = Boolean(sys.infernalSeraphManifested);
  const alive = manifested && sys.infernalSeraphAlive !== false;
  const hp = Math.max(0, sys.infernalSeraphHp ?? 5);
  return {
    id: 'boss_infernal_seraph',
    name: 'Abaddon, Fallen Seraph of Ash',
    title: 'Six-Winged Judge of Deadly Sins',
    biomeId: 'infernal_hellscape',
    accentHex: '#FACC15',
    iconKind: 'villain',
    status: !manifested ? 'dormant' : alive ? 'active' : 'defeated',
    hp,
    maxHp: 5,
    kills: sys.infernalSeraphKills ?? 0,
    killedNames: [...(sys.infernalSeraphKilledNames ?? [])],
    locationLabel: sys.infernalSeraphLocation
      ? locLabel(state, sys.infernalSeraphLocation)
      : 'Descending from the Ash Sky',
    threatLevel: !manifested
      ? 'DORMANT · WATCHING FOR SINS'
      : alive
        ? `HP ${hp}/5 · SIN JUDGMENT`
        : `FELLED BY ${sys.infernalSeraphSlayerName ?? 'A CHAMPION'}`,
    traits: [
      'Hunts Sin-Marked & Soul-Indebted Tributes',
      'Spares Pure-Soul Tributes (Bestows Healing Grace)',
      'Drops Archangel’s Sun-Blade & Seraphic Aegis',
    ],
    loreNote:
      'A charred six-winged seraph wreathed in white-gold cinders. Awakens mid-game to hunt Sin-Marked and Soul-Indebted tributes without mercy, yet spares Pure-Soul survivors.',
  };
}

// ============================================================================
// INITIALIZATION
// ============================================================================

export function initInfernalHellscapeState(state: EngineState, rng: () => number): void {
  if (!isInfernalHellscapeBiome(state.config.arenaThemeId)) return;
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const bossesOn = state.config.infernalBossesEnabled !== false;
  const living = getLiving(state);

  sys.infernalMephistophelesAlive = bossesOn;
  sys.infernalMephistophelesHp = bossesOn ? 5 : 0;
  sys.infernalMephistophelesLocation = bossesOn ? 'cornucopia' : null;
  sys.infernalMephistophelesPactsSigned = 0;
  sys.infernalMephistophelesKills = 0;
  sys.infernalMephistophelesKilledNames = [];
  sys.infernalMephistophelesSlayerName = null;

  sys.infernalBalrogAlive = bossesOn;
  sys.infernalBalrogHp = bossesOn ? 6 : 0;
  sys.infernalBalrogLocation = bossesOn ? 'field' : null;
  sys.infernalBalrogKills = 0;
  sys.infernalBalrogKilledNames = [];
  sys.infernalBalrogSlayerName = null;

  sys.infernalWardenAlive = bossesOn;
  sys.infernalWardenHp = bossesOn ? 4 : 0;
  sys.infernalWardenLocation = bossesOn ? 'lake' : null;
  sys.infernalWardenKills = 0;
  sys.infernalWardenKilledNames = [];
  sys.infernalWardenSlayerName = null;

  sys.infernalSeraphManifested = false;
  sys.infernalSeraphAlive = bossesOn;
  sys.infernalSeraphHp = bossesOn ? 5 : 0;
  sys.infernalSeraphLocation = null;
  sys.infernalSeraphKills = 0;
  sys.infernalSeraphKilledNames = [];
  sys.infernalSeraphSlayerName = null;

  sys.infernalHaloShardHolderId = null;
  sys.infernalBalrogCoreHolderId = null;
  sys.infernalCocytusFreezeActive = false;
  sys.infernalHellforgedCount = 0;
  sys.infernalPactsBrokenCount = 0;

  for (const t of living) {
    const bs = ensureBs(t);
    bs.infernalSoulDebt = 0;
    bs.infernalPactBoon = null;
    bs.infernalPactTitheDue = 0;
    bs.infernalSinMarks = [];
    bs.infernalHellforgedWeapon = false;
    bs.infernalSoulEmbers = 0;
    bs.infernalHasHaloShard = false;
    bs.infernalHasBalrogCore = false;
    bs.infernalPureSoul = false;
    bs.infernalDemonTouched = false;
    bs.infernalChainedTurns = 0;
  }

  // Optional Seeded Paths start: seed 2-3 Demon-Touched pact-bound champions & 2-3 Pure-Soul Relic Slayers
  if (state.config.infernalStartMode === 'seeded_paths' && living.length >= 4) {
    const sortedByRuthless = [...living].sort((a, b) => {
      const scoreA =
        (a.morality === 'evil' ? 3 : a.morality === 'neutral' ? 1 : 0) +
        (a.district <= 2 || a.district === 4 ? 1.5 : 0) +
        rng() * 1.5;
      const scoreB =
        (b.morality === 'evil' ? 3 : b.morality === 'neutral' ? 1 : 0) +
        (b.district <= 2 || b.district === 4 ? 1.5 : 0) +
        rng() * 1.5;
      return scoreB - scoreA;
    });
    const demonCount = Math.min(3, Math.max(2, Math.floor(living.length / 8)));
    const demonBound = sortedByRuthless.slice(0, demonCount);
    const usedIds = new Set(demonBound.map((t) => t.id));

    for (const d of demonBound) {
      const bs = ensureBs(d);
      bs.infernalDemonTouched = true;
      bs.infernalSoulDebt = 1;
      bs.infernalPactBoon = 'hellfire_might';
      bs.infernalPactTitheDue = 4;
      bs.infernalHellforgedWeapon = true;
      bs.infernalSinMarks = ['Pride'];
      sys.infernalMephistophelesPactsSigned = (sys.infernalMephistophelesPactsSigned ?? 0) + 1;
      sys.infernalHellforgedCount = (sys.infernalHellforgedCount ?? 0) + 1;
    }

    const pureCandidates = living
      .filter((t) => !usedIds.has(t.id))
      .sort((a, b) => {
        const scoreA = (a.morality === 'good' ? 3 : a.morality === 'neutral' ? 1 : 0) + a.int * 0.4 + rng() * 1.5;
        const scoreB = (b.morality === 'good' ? 3 : b.morality === 'neutral' ? 1 : 0) + b.int * 0.4 + rng() * 1.5;
        return scoreB - scoreA;
      });
    const pureCount = Math.min(3, Math.max(2, Math.floor(living.length / 8)));
    const slayers = pureCandidates.slice(0, pureCount);
    slayers.forEach((s, idx) => {
      const bs = ensureBs(s);
      bs.infernalPureSoul = true;
      if (idx === 0) {
        s.weaponId = 'infernal_seraph_blade';
      } else if (idx === 1) {
        bs.infernalHasHaloShard = true;
        sys.infernalHaloShardHolderId = s.id;
      } else {
        s.armorId = 'infernal_seraph_aegis';
      }
    });
  }
}

// ============================================================================
// COMBAT BONUSES, STATUS TAGS & UNIQUE ITEMS
// ============================================================================

export function getInfernalHellscapeCombatBonus(
  state: EngineState | null,
  t: TributeState,
  isNight: boolean
): number {
  const bs = t.biomeState;
  if (!bs) return 0;

  let bonus = 0;

  if (bs.infernalPactBoon === 'hellfire_might') bonus += 1.5;
  else if (bs.infernalPactBoon === 'shadow_step') bonus += isNight ? 1.5 : 0.9;
  else if (bs.infernalPactBoon === 'blood_vitality') bonus += 0.8;

  if (bs.infernalHellforgedWeapon) bonus += 1.1;
  if ((bs.infernalSoulEmbers ?? 0) > 0) bonus += Math.min(3, bs.infernalSoulEmbers ?? 0) * 0.45;
  if (bs.infernalHasBalrogCore) {
    bonus += 1.8;
    if (state && (state.isHeatwaveDay || state.isBloodMoon)) bonus += 0.6;
  }
  if (bs.infernalHasHaloShard) bonus += 1.1;
  if (bs.infernalPureSoul) bonus += 0.6;
  if (bs.infernalDemonTouched && state?.isHeatwaveDay) bonus += 0.6;

  // Shackled by Baelor's white-hot iron chains
  if ((bs.infernalChainedTurns ?? 0) > 0) bonus -= 1.4;

  // Ninth Circle Cocytus Freeze chills fire-attuned / Demon-Touched tributes
  if (state?.biomeSystemState?.infernalCocytusFreezeActive) {
    if ((bs.infernalDemonTouched || bs.infernalHellforgedWeapon) && !t.hasBiomeCraftedItem) {
      bonus -= 0.8;
    }
  }

  return bonus;
}

export function getInfernalHellscapeStatusTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs) return [];
  const tags: string[] = [];

  if ((bs.infernalSoulDebt ?? 0) > 0) {
    const overdue = (bs.infernalPactTitheDue ?? 0) === 1;
    tags.push(overdue ? `Soul Debt ×${bs.infernalSoulDebt} (Due!)` : `Soul Debt ×${bs.infernalSoulDebt}`);
  }
  if (bs.infernalPactBoon === 'hellfire_might') tags.push('Hellfire Pact');
  else if (bs.infernalPactBoon === 'blood_vitality') tags.push('Blood Pact');
  else if (bs.infernalPactBoon === 'shadow_step') tags.push('Shadow Pact');

  if (bs.infernalHellforgedWeapon) tags.push('Hellforged Steel');
  if ((bs.infernalSoulEmbers ?? 0) > 0) tags.push(`Soul-Embers ×${bs.infernalSoulEmbers}`);
  if (bs.infernalPureSoul) tags.push('Pure Soul');
  if (bs.infernalDemonTouched) tags.push('Demon-Touched');
  if (bs.infernalHasHaloShard) tags.push('Halo Shard');
  if (bs.infernalHasBalrogCore) tags.push('Balrog Core');
  if ((bs.infernalSinMarks?.length ?? 0) > 0) {
    tags.push(`Sin: ${bs.infernalSinMarks!.slice(0, 2).join('/')}`);
  }
  if ((bs.infernalChainedTurns ?? 0) > 0) tags.push('Hell-Chained');

  return tags;
}

export function getInfernalHellscapeUniqueItems(
  t: TributeState
): Array<{ label: string; detail?: string; tone?: 'amber' | 'sky' | 'emerald' | 'rose' | 'purple' | 'slate' }> {
  const bs = t.biomeState;
  if (!bs) return [];
  const items: Array<{ label: string; detail?: string; tone?: 'amber' | 'sky' | 'emerald' | 'rose' | 'purple' | 'slate' }> = [];
  if (bs.infernalHasHaloShard) {
    items.push({ label: 'Fallen Seraph Halo Shard', detail: 'Lethal Save · Anti-Demon', tone: 'amber' });
  }
  if (bs.infernalHasBalrogCore) {
    items.push({ label: 'Balrog Ember-Core', detail: '+1.8 Combat · Heatwave Surge', tone: 'rose' });
  }
  if (bs.infernalHellforgedWeapon) {
    items.push({ label: 'Hellforged Soul-Tempered Weapon', detail: '+1.1 Combat', tone: 'amber' });
  }
  if ((bs.infernalSoulEmbers ?? 0) > 0) {
    items.push({
      label: `Harvested Soul-Embers ×${bs.infernalSoulEmbers}`,
      detail: `+${(Math.min(3, bs.infernalSoulEmbers ?? 0) * 0.45).toFixed(2)} Combat`,
      tone: 'purple',
    });
  }
  if ((bs.infernalSoulDebt ?? 0) > 0) {
    items.push({
      label: `Faustian Soul Debt ×${bs.infernalSoulDebt}`,
      detail:
        (bs.infernalPactTitheDue ?? 0) > 0
          ? `Blood Tithe in ${bs.infernalPactTitheDue} phases`
          : 'Mephistopheles Contract',
      tone: 'rose',
    });
  }
  if (bs.infernalPureSoul) {
    items.push({ label: 'Pure Soul Grace', detail: 'Spared by Abaddon · +0.6 Resolve', tone: 'sky' });
  }
  return items;
}

// ============================================================================
// FATAL BLOW PREVENTION (Halo Shard / Balrog Core / Last-Second Faustian Pact)
// ============================================================================

export function tryInfernalHellscapePreventDeath(
  state: EngineState,
  victim: TributeState,
  cause: string,
  _isNight: boolean,
  logs: LogEntry[],
  makeEntryId: () => string
): boolean {
  const bs = victim.biomeState;
  if (!bs) return false;
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const p = getPronouns(victim);

  // 1. Fallen Seraph Halo Shard — single-use mythic divine intervention!
  if (bs.infernalHasHaloShard && !/final|eternal hellfire/i.test(cause)) {
    bs.infernalHasHaloShard = false;
    bs.infernalSoulDebt = 0;
    bs.infernalPactTitheDue = 0;
    bs.infernalPureSoul = true;
    sys.infernalHaloShardHolderId = 'CONSUMED';
    victim.criticalInjuries = victim.criticalInjuries.filter(
      (i) => i.woundType !== 'burn' && i.kind !== 'poison'
    );
    logs.push({
      id: makeEntryId(),
      category: 'revival',
      locationId: victim.location,
      text: `✨ Blinding golden fire erupts from ${victim.name}’s Halo Shard, shattering a fatal blow (${cause})! The sacred relic turns to radiant dust, cleansing ${p.obj} of all burns and Soul Debt!`,
      involvedIds: [victim.id],
      revivedIds: [victim.id],
    });
    return true;
  }

  // 2. Balrog Ember-Core + 2 Soul-Embers surge save (spends the embers, keeps the core)
  if (bs.infernalHasBalrogCore && (bs.infernalSoulEmbers ?? 0) >= 2 && !/final/i.test(cause)) {
    bs.infernalSoulEmbers = (bs.infernalSoulEmbers ?? 2) - 2;
    logs.push({
      id: makeEntryId(),
      category: 'revival',
      locationId: victim.location,
      text: `🔥 ${victim.name}’s Balrog Ember-Core detonates two harvested Soul-Embers in a blinding ring of hellfire, blasting ${p.obj} clear of a lethal blow (${cause})!`,
      involvedIds: [victim.id],
      revivedIds: [victim.id],
    });
    return true;
  }

  // 3. Mephistopheles Last-Second Faustian Bargain (native Infernal Hellscape or cross-biome faustian_pacts)
  const pactsEnabled =
    (isInfernalHellscapeBiome(state.config.arenaThemeId) &&
      (state.config.infernalPactMode ?? 'standard') !== 'off' &&
      sys.infernalMephistophelesAlive !== false) ||
    Boolean(state.config.crossBiomeEnvRules?.includes('faustian_pacts'));

  if (
    pactsEnabled &&
    (bs.infernalSoulDebt ?? 0) === 0 &&
    !bs.infernalPureSoul &&
    !/debt-collector|mephistopheles|final|hellfire/i.test(cause) &&
    !state.finalEventOccurred
  ) {
    const chance = state.config.infernalPactMode === 'aggressive' ? 0.22 : 0.12;
    const dayNum = state.dayNumber ?? 1;
    const deadCount = Object.values(state.tributes).filter((t) => !t.alive).length;
    const pseudo =
      ((victim.id.charCodeAt(victim.id.length - 1) * 31 + dayNum * 17 + deadCount * 13 + logs.length * 7) % 100) / 100;
    if (pseudo < chance) {
      bs.infernalSoulDebt = 2;
      bs.infernalPactBoon = 'blood_vitality';
      bs.infernalPactTitheDue = 3;
      bs.infernalDemonTouched = true;
      sys.infernalMephistophelesPactsSigned = (sys.infernalMephistophelesPactsSigned ?? 0) + 1;
      victim.criticalInjuries = victim.criticalInjuries.slice(0, 1);
      const brokerLabel =
        isInfernalHellscapeBiome(state.config.arenaThemeId) && state.config.infernalBossesEnabled === false
          ? 'an unseen Abyssal Contract-Fiend'
          : 'Mephistopheles';
      logs.push({
        id: makeEntryId(),
        category: 'revival',
        locationId: victim.location,
        text: `📜 Time freezes in a ring of black flame as ${brokerLabel} steps beside the dying ${victim.name}! Desperate to escape ${cause}, ${victim.name} signs in blood—surging back to life with Blood Vitality, but now owes Soul Debt ×2 (Blood Tithe due in 3 phases)!`,
        involvedIds: [victim.id],
        revivedIds: [victim.id],
      });
      return true;
    }
  }

  return false;
}

// ============================================================================
// KILL HOOK (Wrath Sin Mark, Soul-Ember Harvest, Blood Tithe, Relic Looting)
// ============================================================================

export function handleInfernalHellscapeKillHook(
  state: EngineState,
  killer: TributeState | null,
  victim: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string,
  _rng: () => number
): void {
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const native = isInfernalHellscapeBiome(state.config.arenaThemeId);
  const pactsRule = Boolean(state.config.crossBiomeEnvRules?.includes('faustian_pacts'));
  if (!native && !pactsRule && !killer?.biomeState?.infernalSoulDebt) return;

  // Release mythic holder tracker if victim died without a killer looting it
  if (victim.biomeState?.infernalHasHaloShard && !killer) {
    victim.biomeState.infernalHasHaloShard = false;
    if (sys.infernalHaloShardHolderId === victim.id) sys.infernalHaloShardHolderId = null;
  }
  if (victim.biomeState?.infernalHasBalrogCore && !killer) {
    victim.biomeState.infernalHasBalrogCore = false;
    if (sys.infernalBalrogCoreHolderId === victim.id) sys.infernalBalrogCoreHolderId = null;
  }

  if (!killer || !killer.alive) return;
  const kbs = ensureBs(killer);

  // 1. Blood Tithe satisfaction for Faustian Soul Debt
  if ((kbs.infernalSoulDebt ?? 0) > 0 && (kbs.infernalPactTitheDue ?? 0) > 0) {
    kbs.infernalPactTitheDue = 0;
    kbs.infernalSoulDebt = Math.max(0, (kbs.infernalSoulDebt ?? 1) - 1);
    const cleared = kbs.infernalSoulDebt === 0;
    const brokerName = native && state.config.infernalBossesEnabled === false ? 'the Abyssal Pact' : 'Mephistopheles';
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: killer.location,
      text: cleared
        ? `📜 Crimson smoke rises from ${victim.name}’s body—${killer.name} has paid ${brokerName}’s Blood Tithe in full, burning away ${getPronouns(killer).poss} remaining Soul Debt!`
        : `📜 ${victim.name}’s fall satisfies ${brokerName}’s Blood Tithe! ${killer.name} staves off the Hellhound Debt-Collectors (Soul Debt reduced to ×${kbs.infernalSoulDebt}).`,
      involvedIds: [killer.id, victim.id],
    });
  }

  if (!native) return;

  // 2. Wrath Sin Mark at 2+ kills
  if (killer.kills >= 2) {
    const added = addSinMark(killer, 'Wrath');
    if (added) {
      const wrathSuffix =
        state.config.infernalBossesEnabled !== false
          ? '—drawing the dread gaze of Abaddon, Fallen Seraph of Ash!'
          : '—marking them with the smoldering brand of the Abyss!';
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: killer.location,
        text: `🔥 A smoldering brand of WRATH sears onto ${killer.name}’s brow after ${killer.kills} kills${wrathSuffix}`,
        involvedIds: [killer.id],
      });
    }
  }

  // 3. Harvest Soul-Ember charge (up to 3)
  if ((kbs.infernalSoulEmbers ?? 0) < 3) {
    kbs.infernalSoulEmbers = (kbs.infernalSoulEmbers ?? 0) + 1;
  }

  // 4. Loot mythic relics from slain rival
  if (victim.biomeState?.infernalHasHaloShard) {
    victim.biomeState.infernalHasHaloShard = false;
    kbs.infernalHasHaloShard = true;
    sys.infernalHaloShardHolderId = killer.id;
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      locationId: killer.location,
      text: `✨ ${killer.name} claims the radiant Halo Shard from fallen ${victim.name}!`,
      involvedIds: [killer.id, victim.id],
    });
  }
  if (victim.biomeState?.infernalHasBalrogCore) {
    victim.biomeState.infernalHasBalrogCore = false;
    kbs.infernalHasBalrogCore = true;
    sys.infernalBalrogCoreHolderId = killer.id;
    logs.push({
      id: makeEntryId(),
      category: 'supply',
      locationId: killer.location,
      text: `🔥 ${killer.name} wrenches the pulsing Balrog Ember-Core from ${victim.name}’s scorched grip!`,
      involvedIds: [killer.id, victim.id],
    });
  }
}

// ============================================================================
// MAIN PHASE TICK
// ============================================================================

export function processInfernalHellscapePhaseTick(
  state: EngineState,
  _isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTribute: InfernalKillCallback,
  injureTribute: InfernalInjureCallback
): void {
  if (!isInfernalHellscapeBiome(state.config.arenaThemeId)) return;
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const alive = getLiving(state);
  if (alive.length <= 1) return;

  const pactMode = state.config.infernalPactMode ?? 'standard';
  const bossesOn = state.config.infernalBossesEnabled !== false;
  const freezeToggleOn = Boolean(state.config.infernalNinthCircleFreezeEnabled);

  // --------------------------------------------------------------------------
  // 1. DECAY CHAIN SHACKLES & SYNC DEADLY SIN MARKS
  // --------------------------------------------------------------------------
  for (const t of alive) {
    const bs = ensureBs(t);
    if ((bs.infernalChainedTurns ?? 0) > 0) {
      bs.infernalChainedTurns = Math.max(0, (bs.infernalChainedTurns ?? 0) - 1);
    }
    const totalFood = t.treatedFood + t.untreatedFood;
    // Greed: hoarding food & full gear
    if (totalFood >= 6 && hasArmor(t) && hasWeapon(t) && rng() < 0.35) {
      addSinMark(t, 'Greed');
    }
    // Pride: Career district killer or high spotlight bonus
    if ((t.spotlightPopularityBonus >= 12 || ((t.district <= 2 || t.district === 4) && t.kills >= 1)) && rng() < 0.30) {
      addSinMark(t, 'Pride');
    }
    // Envy: carries deep hatred or betrayal history
    if ((t.hatedTributes.length >= 2 || t.formerBetrayedIds.length > 0) && rng() < 0.28) {
      addSinMark(t, 'Envy');
    }
  }

  // --------------------------------------------------------------------------
  // 2. OPTIONAL NINTH CIRCLE COCYTUS FREEZE TWIST
  // --------------------------------------------------------------------------
  if (freezeToggleOn && !state.finalEventOccurred) {
    if (sys.infernalCocytusFreezeActive) {
      sys.infernalCocytusFreezeActive = false;
      logs.push({
        id: makeEntryId(),
        category: 'weather',
        text: `🔥 The Ninth Circle Frost-Rift seals shut—subzero black ice boils away in roaring plumes of sulfur steam as hellfire reclaims the arena!`,
        involvedIds: [],
      });
    } else if (dayNumber >= 2 && rng() < 0.11) {
      sys.infernalCocytusFreezeActive = true;
      state.isHeatwaveDay = false;
      const chilled = alive.filter(
        (t) =>
          (t.biomeState?.infernalDemonTouched || t.biomeState?.infernalHellforgedWeapon) &&
          !t.hasBiomeCraftedItem
      );
      logs.push({
        id: makeEntryId(),
        category: 'weather',
        text: `❄️ NINTH CIRCLE FREEZE! A jagged Cocytus Frost-Rift cracks across Hell—flash-freezing magma pools into razor obsidian ice, halting heatwaves, and numbing fire-bound fighters${chilled.length > 0 ? ` (${chilled.slice(0, 3).map((c) => c.name).join(', ')})` : ''}!`,
        involvedIds: chilled.slice(0, 4).map((c) => c.id),
      });
    }
  } else {
    sys.infernalCocytusFreezeActive = false;
  }

  // --------------------------------------------------------------------------
  // 3. OBSIDIAN IRON CITADEL SOUL-FORGE (Hellforged Weapon Tempering)
  // --------------------------------------------------------------------------
  const citadelForgeCandidates = alive.filter(
    (t) => t.location === 'cornucopia' && hasWeapon(t) && !t.biomeState?.infernalHellforgedWeapon
  );
  if (citadelForgeCandidates.length > 0 && rng() < 0.45) {
    const smith = citadelForgeCandidates[Math.floor(rng() * citadelForgeCandidates.length)];
    const bs = ensureBs(smith);
    const p = getPronouns(smith);
    if (smith.int >= 2 || smith.str >= 3 || rng() < 0.55) {
      bs.infernalHellforgedWeapon = true;
      sys.infernalHellforgedCount = (sys.infernalHellforgedCount ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: 'cornucopia',
        text: `⚒️ At the roaring Soul-Forges of the Obsidian Iron Citadel, ${smith.name} plunges ${p.poss} weapon into molten brimstone—tempering it into glowing Hellforged Steel (+1.1 combat)!`,
        involvedIds: [smith.id],
      });
    } else {
      injureTribute(smith, 'burn', 'an erupting Citadel Soul-Forge', logs);
      logs.push({
        id: makeEntryId(),
        category: 'hazard',
        locationId: 'cornucopia',
        text: `🔥 ${smith.name} attempts to temper ${p.poss} weapon at the Obsidian Citadel Soul-Forge, but white-hot slag splashes back and scorches ${p.poss} hands!`,
        involvedIds: [smith.id],
      });
    }
  }

  // --------------------------------------------------------------------------
  // 4. MEPHISTOPHELES FAUSTIAN PACTS, CONTRACT LOOPHOLES & DEBT-COLLECTORS
  // --------------------------------------------------------------------------
  const brokerTitle = bossesOn ? 'Mephistopheles' : 'the Whispering Brimstone Altar';
  if (pactMode !== 'off' && !state.finalEventOccurred) {
    // 4a. High-INT Contract Loophole escape for indebted tributes
    const loopholeCandidates = alive.filter(
      (t) => (t.biomeState?.infernalSoulDebt ?? 0) > 0 && t.int >= 3
    );
    if (loopholeCandidates.length > 0 && rng() < 0.32) {
      const clever = loopholeCandidates[Math.floor(rng() * loopholeCandidates.length)];
      const p = getPronouns(clever);
      clever.biomeState!.infernalSoulDebt = 0;
      clever.biomeState!.infernalPactTitheDue = 0;
      sys.infernalPactsBrokenCount = (sys.infernalPactsBrokenCount ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'character',
        locationId: clever.location,
        text: `⚖️ Studying the smoldering fine print of ${p.poss} infernal scroll, ${clever.name} exploits a brilliant Contract Loophole—voiding ${p.poss} Soul Debt while keeping every ounce of dark power!${bossesOn ? ' Mephistopheles snarls in fury.' : ''}`,
        involvedIds: [clever.id],
      });
    }

    // 4b. Tick Blood Tithe countdown & unleash Hellhound Debt-Collectors on defaults
    for (const t of getLiving(state)) {
      const bs = t.biomeState;
      if (!bs || (bs.infernalSoulDebt ?? 0) <= 0) continue;

      if ((bs.infernalPactTitheDue ?? 0) > 0) {
        bs.infernalPactTitheDue = (bs.infernalPactTitheDue ?? 1) - 1;
        if (bs.infernalPactTitheDue === 0) {
          const p = getPronouns(t);
          if (hasAngelicPower(t)) {
            bs.infernalSoulDebt = Math.max(0, (bs.infernalSoulDebt ?? 1) - 1);
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: t.location,
              text: `🔥 Fiery Hellhound Debt-Collectors leap from a brimstone rift to claim ${t.name}’s overdue Soul Debt—but ${p.poss} consecrated angelic relic blasts the snarling pack back into cinders!`,
              involvedIds: [t.id],
            });
          } else {
            const defendScore = t.str + t.dex + (hasWeapon(t) ? 1.8 : 0) + rng() * 5.5;
            const debtThreat = 7.8 + (bs.infernalSoulDebt ?? 1) * 1.9;
            if (defendScore >= debtThreat) {
              injureTribute(t, 'burn', 'Hellhound Debt-Collectors', logs);
              bs.infernalPactTitheDue = 2;
              logs.push({
                id: makeEntryId(),
                category: 'combat',
                locationId: t.location,
                text: `🐺 Flaming Hellhound Debt-Collectors corner ${t.name} over an unpaid Blood Tithe! ${t.name} fights the snarling pack off with scorched wounds—buying 2 more phases to spill blood.`,
                involvedIds: [t.id],
              });
            } else {
              if (bossesOn) {
                sys.infernalMephistophelesKills = (sys.infernalMephistophelesKills ?? 0) + 1;
                sys.infernalMephistophelesKilledNames = [
                  ...(sys.infernalMephistophelesKilledNames ?? []),
                  t.name,
                ];
              }
              logs.push({
                id: makeEntryId(),
                category: 'hazard',
                locationId: t.location,
                text: `💀 ${t.name}’s Faustian Blood Tithe expires unpaid! Pack-fiend Hellhound Debt-Collectors drag ${t.name} screaming into a sulfur fissure to collect ${brokerTitle}’s due!`,
                involvedIds: [t.id],
              });
              killTribute(
                t,
                bossesOn
                  ? "dragged down by Mephistopheles's Hellhound Debt-Collectors"
                  : 'dragged down by Abyssal Hellhound Debt-Collectors',
                null,
                logs
              );
            }
          }
        }
      }
    }

    // 4c. Mephistopheles (or Whispering Brimstone Altar when Bosses OFF) offers a new Faustian Pact!
    const offerChance = pactMode === 'aggressive' ? 0.65 : 0.44;
    const stillAlive = getLiving(state);
    if ((!bossesOn || sys.infernalMephistophelesAlive !== false) && stillAlive.length > 2 && rng() < offerChance) {
      const candidates = stillAlive.filter(
        (t) => (t.biomeState?.infernalSoulDebt ?? 0) < 2 && !t.biomeState?.infernalHasHaloShard
      );
      if (candidates.length > 0) {
        candidates.sort((a, b) => {
          const scoreA =
            (a.criticalInjuries.length > 0 ? 3 : 0) +
            (!hasWeapon(a) ? 2 : 0) +
            (a.morality === 'evil' ? 2 : 0) +
            rng() * 2;
          const scoreB =
            (b.criticalInjuries.length > 0 ? 3 : 0) +
            (!hasWeapon(b) ? 2 : 0) +
            (b.morality === 'evil' ? 2 : 0) +
            rng() * 2;
          return scoreB - scoreA;
        });
        const target = candidates[0];
        const bs = ensureBs(target);
        if (bossesOn) sys.infernalMephistophelesLocation = target.location;

        const acceptProb =
          target.morality === 'good'
            ? target.criticalInjuries.length > 0
              ? 0.35
              : 0.18
            : target.morality === 'evil'
              ? 0.85
              : 0.58;

        if (rng() < acceptProb) {
          const roll = rng();
          const boon: 'hellfire_might' | 'blood_vitality' | 'shadow_step' =
            target.criticalInjuries.length > 0 && roll < 0.5
              ? 'blood_vitality'
              : roll < 0.6
                ? 'hellfire_might'
                : 'shadow_step';
          bs.infernalSoulDebt = Math.min(3, (bs.infernalSoulDebt ?? 0) + 1);
          bs.infernalPactBoon = boon;
          bs.infernalPactTitheDue = pactMode === 'aggressive' ? 2 : 3;
          bs.infernalDemonTouched = true;
          bs.infernalPureSoul = false;
          sys.infernalMephistophelesPactsSigned = (sys.infernalMephistophelesPactsSigned ?? 0) + 1;

          let boonText = 'blazing Hellfire Might (+1.5 combat)';
          if (boon === 'blood_vitality') {
            target.criticalInjuries = [];
            boonText = 'instant Blood Vitality (all critical wounds sealed!)';
          } else if (boon === 'shadow_step') {
            boonText = 'phantom Shadow Step (+1.5 nocturnal combat)';
          }
          if (!hasWeapon(target)) {
            target.weaponId = 'hellfire_trident';
            bs.infernalHellforgedWeapon = true;
            sys.infernalHellforgedCount = (sys.infernalHellforgedCount ?? 0) + 1;
            boonText += ' and a Hellforged Pitchfork';
          }

          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: target.location,
            text: bossesOn
              ? `📜 Rising from a spiral of ember-smoke in ${locLabel(state, target.location)}, Mephistopheles unfurls a burning contract! ${target.name} seals the Faustian Pact in blood—receiving ${boonText}, bound by Soul Debt ×${bs.infernalSoulDebt} (Blood Tithe due in ${bs.infernalPactTitheDue} phases)!`
              : `📜 A burning parchment unfurls atop ${brokerTitle} in ${locLabel(state, target.location)}! ${target.name} seals a Faustian Pact in blood—receiving ${boonText}, bound by Soul Debt ×${bs.infernalSoulDebt} (Blood Tithe due in ${bs.infernalPactTitheDue} phases)!`,
            involvedIds: [target.id],
          });
        } else {
          bs.infernalPureSoul = true;
          logs.push({
            id: makeEntryId(),
            category: 'character',
            locationId: target.location,
            text: bossesOn
              ? `🕊️ Mephistopheles whispers sweet promises of brimstone power to ${target.name} in ${locLabel(state, target.location)}, but ${target.name} spits on the burning parchment and refuses! ${target.name} walks away marked as a Pure Soul (+0.6 resolve & Seraphic favor).`
              : `🕊️ Tempting whispers rise from ${brokerTitle} in ${locLabel(state, target.location)}, but ${target.name} spits on the burning parchment and refuses! ${target.name} walks away marked as a Pure Soul (+0.6 resolve & Seraphic favor).`,
            involvedIds: [target.id],
          });
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // 5. FALLEN SERAPH RELIC DISCOVERY (Mythic 1-per-game cap on each sacred relic!)
  // --------------------------------------------------------------------------
  const alivePostPact = getLiving(state);
  const allTributes = Object.values(state.tributes);
  const sunBladeAlreadyExists = allTributes.some((t) => t.weaponId === 'infernal_seraph_blade');
  const seraphAegisAlreadyExists = allTributes.some((t) => t.armorId === 'infernal_seraph_aegis');
  const anyRelicAvailable =
    !sys.infernalHaloShardHolderId || !sunBladeAlreadyExists || !seraphAegisAlreadyExists;

  if (alivePostPact.length > 1 && anyRelicAvailable && rng() < 0.28) {
    const relicSeekers = alivePostPact.filter(
      (t) =>
        (t.biomeState?.infernalSoulDebt ?? 0) === 0 &&
        (t.biomeState?.infernalPureSoul ||
          t.morality === 'good' ||
          (t.biomeState?.infernalSinMarks?.length ?? 0) === 0) &&
        !hasAngelicPower(t)
    );
    if (relicSeekers.length > 0) {
      const finder = relicSeekers[Math.floor(rng() * relicSeekers.length)];
      const bs = ensureBs(finder);
      const p = getPronouns(finder);

      if (!sys.infernalHaloShardHolderId && rng() < 0.55) {
        bs.infernalHasHaloShard = true;
        bs.infernalPureSoul = true;
        sys.infernalHaloShardHolderId = finder.id;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: finder.location,
          text: `✨ Beneath a shattered white marble wing in ${locLabel(state, finder.location)}, ${finder.name} discovers the fallen Halo Shard! Its golden glow shields ${p.obj} from lethal strikes and burns demon-kind.`,
          involvedIds: [finder.id],
        });
      } else if (!sunBladeAlreadyExists && rng() < 0.58) {
        finder.weaponId = 'infernal_seraph_blade';
        bs.infernalPureSoul = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: finder.location,
          text: `⚔️ Guided by a shaft of pale light piercing the ash clouds, ${finder.name} draws the Archangel’s Sun-Blade from a cracked altar in ${locLabel(state, finder.location)}!`,
          involvedIds: [finder.id],
        });
      } else if (!seraphAegisAlreadyExists) {
        finder.armorId = 'infernal_seraph_aegis';
        bs.infernalPureSoul = true;
        logs.push({
          id: makeEntryId(),
          category: 'supply',
          locationId: finder.location,
          text: `🛡️ ${finder.name} unearths the gleaming Consecrated Seraphic Aegis buried in cooling ash at ${locLabel(state, finder.location)}, warding ${p.obj} against hellfire and demonic claws!`,
          involvedIds: [finder.id],
        });
      }
    }
  }

  // --------------------------------------------------------------------------
  // 6. FOUR NAMED INFERNAL BOSSES (Toggleable via infernalBossesEnabled)
  // --------------------------------------------------------------------------
  if (!bossesOn || state.finalEventOccurred) return;

  // 6a. MALPHAS, ARCH-DEMON BALROG (6 HP; supercharged in Heatwave/Blood Moon; drops Balrog Ember-Core)
  if (sys.infernalBalrogAlive !== false && getLiving(state).length > 2) {
    const targetPool = getLiving(state);
    const chosenLoc =
      rng() < 0.68 && targetPool.length > 0
        ? targetPool[Math.floor(rng() * targetPool.length)].location
        : ALL_LOCATIONS[Math.floor(rng() * ALL_LOCATIONS.length)];
    sys.infernalBalrogLocation = chosenLoc;

    const sectorTargets = getLiving(state).filter((t) => t.location === chosenLoc);
    const balrogChance = state.isHeatwaveDay || state.isBloodMoon ? 0.54 : 0.36;
    if (sectorTargets.length > 0 && rng() < balrogChance) {
      const target = sectorTargets[Math.floor(rng() * sectorTargets.length)];
      const p = getPronouns(target);
      const empowered = Boolean(state.isHeatwaveDay || state.isBloodMoon);
      const chilled = Boolean(sys.infernalCocytusFreezeActive);
      const angelicBonus = hasAngelicPower(target) ? 3.8 : 0;
      const wardBonus = hasHeatWard(target) ? 1.5 : 0;
      const fighterScore =
        target.str +
        target.dex * 0.7 +
        (hasWeapon(target) ? 2.4 : 0) +
        (target.biomeState?.infernalHellforgedWeapon ? 1.2 : 0) +
        angelicBonus +
        wardBonus +
        rng() * 5.2;
      const balrogPower = 11.4 + (empowered ? 2.2 : 0) - (chilled ? 2.4 : 0);

      if (fighterScore >= balrogPower) {
        const dmg = hasAngelicPower(target) ? 3 : target.str >= 4 ? 2 : 1;
        sys.infernalBalrogHp = Math.max(0, (sys.infernalBalrogHp ?? 6) - dmg);
        if ((sys.infernalBalrogHp ?? 0) <= 0) {
          sys.infernalBalrogAlive = false;
          sys.infernalBalrogSlayerName = target.name;
          const tbs = ensureBs(target);
          tbs.infernalHasBalrogCore = true;
          sys.infernalBalrogCoreHolderId = target.id;
          target.spotlightPopularityBonus += 14;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: chosenLoc,
            text: `🏆 LEGENDARY SLAY! ${target.name} drives ${p.poss} strike straight through the roaring heart of Malphas, Arch-Demon Balrog in ${locLabel(state, chosenLoc)}! The shadow-and-flame colossus collapses into obsidian slag, leaving ${target.name} with the mythic Balrog Ember-Core (+1.8 combat)!`,
            involvedIds: [target.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: chosenLoc,
            text: `⚔️ Malphas, Arch-Demon Balrog cracks a blazing fire-whip across ${locLabel(state, chosenLoc)}, but ${target.name} stands firm and slashes ${dmg} deep wounds into the demon’s molten hide (${sys.infernalBalrogHp}/6 HP left)!`,
            involvedIds: [target.id],
          });
        }
      } else if (fighterScore >= balrogPower - 3.0) {
        injureTribute(target, 'burn', 'Malphas, Arch-Demon Balrog', logs);
        if (target.dex >= 3 || rng() < 0.55) {
          const escapeLoc = ALL_LOCATIONS.find((l) => l !== chosenLoc) ?? 'forest';
          target.location = escapeLoc;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: chosenLoc,
            text: `🔥 Malphas, Arch-Demon Balrog lashes ${target.name} with a many-tailed whip of hellfire in ${locLabel(state, chosenLoc)}! Scorched and smoking, ${target.name} barely snaps free and flees to ${locLabel(state, escapeLoc)}!`,
            involvedIds: [target.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: chosenLoc,
            text: `🔥 ${target.name} tries to bolt from Malphas, Arch-Demon Balrog, but the demon’s blazing fire-whip coils around ${p.poss} ankle and sears ${p.obj} badly before ${p.subj} crawls behind a basalt pillar!`,
            involvedIds: [target.id],
          });
        }
      } else {
        sys.infernalBalrogKills = (sys.infernalBalrogKills ?? 0) + 1;
        sys.infernalBalrogKilledNames = [...(sys.infernalBalrogKilledNames ?? []), target.name];
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: chosenLoc,
          text: `💀 Wings of shadow and flame blot out the crimson sky over ${locLabel(state, chosenLoc)}! Malphas, Arch-Demon Balrog reels ${target.name} in with a roaring fire-whip and incinerates ${p.obj} to ash!`,
          involvedIds: [target.id],
        });
        killTribute(target, 'incinerated by Malphas, Arch-Demon Balrog', null, logs);
      }
    }
  }

  // 6b. BAELOR, THE IRON CHAIN-WARDEN (4 HP; patrols lake/field; white-hot chain snares)
  if (sys.infernalWardenAlive !== false && getLiving(state).length > 2) {
    const wardenLoc: LocationId = rng() < 0.6 ? 'lake' : 'field';
    sys.infernalWardenLocation = wardenLoc;
    const wardenTargets = getLiving(state).filter((t) => t.location === wardenLoc);
    if (wardenTargets.length > 0 && rng() < 0.36) {
      const target = wardenTargets[Math.floor(rng() * wardenTargets.length)];
      const p = getPronouns(target);
      const fightScore =
        target.str +
        target.dex * 0.6 +
        (hasWeapon(target) ? 2.2 : 0) +
        (hasAngelicPower(target) ? 3.5 : 0) +
        rng() * 5;

      if (fightScore >= 9.6) {
        const dmg = hasAngelicPower(target) ? 2 : target.str >= 4 ? 2 : 1;
        sys.infernalWardenHp = Math.max(0, (sys.infernalWardenHp ?? 4) - dmg);
        if ((sys.infernalWardenHp ?? 0) <= 0) {
          sys.infernalWardenAlive = false;
          sys.infernalWardenSlayerName = target.name;
          const tbs = ensureBs(target);
          tbs.infernalSoulEmbers = Math.min(3, (tbs.infernalSoulEmbers ?? 0) + 2);
          if (!ANGELIC_WEAPONS.has(target.weaponId)) {
            target.weaponId = 'infernal_chain_flail';
          }
          target.spotlightPopularityBonus += 10;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: wardenLoc,
            text: `⛓️ BOSS SLAIN! ${target.name} shatters the iron mask of Baelor, The Iron Chain-Warden beside ${locLabel(state, wardenLoc)}, claiming the Infernal Iron Chain-Flail and 2 glowing Soul-Embers!`,
            involvedIds: [target.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: wardenLoc,
            text: `⚔️ ${target.name} dodges a sweeping arc of white-hot shackles from Baelor, The Iron Chain-Warden and carves a gash across the jailer’s flank (${sys.infernalWardenHp}/4 HP left)!`,
            involvedIds: [target.id],
          });
        }
      } else if (fightScore >= 6.4) {
        const tbs = ensureBs(target);
        tbs.infernalChainedTurns = 2;
        injureTribute(target, 'burn', 'Baelor, The Iron Chain-Warden', logs);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: wardenLoc,
          text: `⛓️ Baelor, The Iron Chain-Warden hurls glowing iron shackles across ${locLabel(state, wardenLoc)}, snaring ${target.name} (−1.4 combat for 2 phases) before ${p.subj} wrenches loose with blistered wrists!`,
          involvedIds: [target.id],
        });
      } else {
        sys.infernalWardenKills = (sys.infernalWardenKills ?? 0) + 1;
        sys.infernalWardenKilledNames = [...(sys.infernalWardenKilledNames ?? []), target.name];
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: wardenLoc,
          text: `💀 Baelor, The Iron Chain-Warden hooks ${target.name} in white-hot anchor chains at ${locLabel(state, wardenLoc)} and drags ${p.obj} beneath the boiling magma-shallows!`,
          involvedIds: [target.id],
        });
        killTribute(target, 'dragged beneath magma by Baelor, The Iron Chain-Warden', null, logs);
      }
    }
  }

  // 6c. MEPHISTOPHELES DIRECT DUEL (Angelic / High-INT challengers can confront & banish him!)
  if (sys.infernalMephistophelesAlive !== false && getLiving(state).length > 2) {
    const challengers = getLiving(state).filter(
      (t) =>
        t.location === sys.infernalMephistophelesLocation &&
        (hasAngelicPower(t) || t.biomeState?.infernalPureSoul || t.int >= 3)
    );
    if (challengers.length > 0 && rng() < 0.30) {
      const challenger = challengers[Math.floor(rng() * challengers.length)];
      const duelScore =
        challenger.int * 1.1 +
        challenger.str * 0.8 +
        (hasAngelicPower(challenger) ? 3.4 : 0) +
        (challenger.biomeState?.infernalPureSoul ? 1.3 : 0) +
        rng() * 5;
      if (duelScore >= 10.2) {
        const dmg = hasAngelicPower(challenger) ? 3 : 2;
        sys.infernalMephistophelesHp = Math.max(0, (sys.infernalMephistophelesHp ?? 5) - dmg);
        if ((sys.infernalMephistophelesHp ?? 0) <= 0) {
          sys.infernalMephistophelesAlive = false;
          sys.infernalMephistophelesSlayerName = challenger.name;
          for (const t of getLiving(state)) {
            if (t.biomeState) {
              t.biomeState.infernalSoulDebt = 0;
              t.biomeState.infernalPactTitheDue = 0;
            }
          }
          challenger.spotlightPopularityBonus += 14;
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: challenger.location,
            text: `🏆 ARCH-FIEND BANISHED! ${challenger.name} pierces Mephistopheles’s blackened heart in ${locLabel(state, challenger.location)}! Every burning Faustian contract across the arena bursts into harmless ash, freeing all indebted tributes!`,
            involvedIds: [challenger.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: challenger.location,
            text: `⚔️ ${challenger.name} confronts Mephistopheles in ${locLabel(state, challenger.location)}, shredding the Arch-Fiend’s smoking cloak and forcing him back (${sys.infernalMephistophelesHp}/5 HP left)!`,
            involvedIds: [challenger.id],
          });
        }
      } else {
        injureTribute(challenger, 'burn', 'Mephistopheles, The Contract Broker', logs);
        logs.push({
          id: makeEntryId(),
          category: 'combat',
          locationId: challenger.location,
          text: `🔥 ${challenger.name} lunges at Mephistopheles in ${locLabel(state, challenger.location)}, but the Arch-Fiend snaps his fingers—blasting ${challenger.name} back in a wave of sulfur fire!`,
          involvedIds: [challenger.id],
        });
      }
    }
  }

  // 6d. ABADDON, FALLEN SERAPH OF ASH (Awakens mid-game; hunts Sin-Marked, spares Pure Souls)
  const sinners = getLiving(state).filter(
    (t) => (t.biomeState?.infernalSinMarks?.length ?? 0) > 0 || (t.biomeState?.infernalSoulDebt ?? 0) > 0
  );
  if (!sys.infernalSeraphManifested && sys.infernalSeraphAlive !== false) {
    if (dayNumber >= 3 || sinners.length >= 2) {
      sys.infernalSeraphManifested = true;
      sys.infernalSeraphLocation = sinners.length > 0 ? sinners[0].location : 'cornucopia';
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: sys.infernalSeraphLocation,
        text: `🪽 THE ASH SKY SPLITS! Six charred wings unfurl above ${locLabel(state, sys.infernalSeraphLocation)} as Abaddon, Fallen Seraph of Ash descends to pass fiery judgment upon every Sin-Marked and Soul-Indebted tribute!`,
        involvedIds: sinners.slice(0, 4).map((s) => s.id),
      });
    }
  } else if (sys.infernalSeraphManifested && sys.infernalSeraphAlive !== false && getLiving(state).length > 2) {
    const pureSouls = getLiving(state).filter(
      (t) =>
        t.biomeState?.infernalPureSoul &&
        (t.biomeState?.infernalSoulDebt ?? 0) === 0 &&
        (t.biomeState?.infernalSinMarks?.length ?? 0) === 0
    );
    // 24% chance Abaddon sweeps past a Pure-Soul tribute to spare & bless them; otherwise hunts Sin-Marked!
    const target =
      pureSouls.length > 0 && rng() < 0.24
        ? pureSouls[Math.floor(rng() * pureSouls.length)]
        : sinners.length > 0
          ? sinners[Math.floor(rng() * sinners.length)]
          : getLiving(state)[Math.floor(rng() * getLiving(state).length)];
    sys.infernalSeraphLocation = target.location;

    if (rng() < 0.44) {
      const p = getPronouns(target);
      const isPure = Boolean(
        target.biomeState?.infernalPureSoul &&
          (target.biomeState?.infernalSoulDebt ?? 0) === 0 &&
          (target.biomeState?.infernalSinMarks?.length ?? 0) === 0
      );

      if (isPure) {
        if (target.criticalInjuries.length > 0) target.criticalInjuries.shift();
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          locationId: target.location,
          text: `🕊️ Abaddon, Fallen Seraph of Ash swoops over ${target.name} in ${locLabel(state, target.location)}—then stays its burning blade upon sensing a Pure Soul, leaving a glowing ash-feather that knits ${p.poss} wounds!`,
          involvedIds: [target.id],
        });
      } else {
        const sinCount =
          (target.biomeState?.infernalSinMarks?.length ?? 0) + (target.biomeState?.infernalSoulDebt ?? 0);
        const battleScore =
          target.str +
          target.dex * 0.7 +
          (hasWeapon(target) ? 2.4 : 0) +
          (target.biomeState?.infernalHasBalrogCore ? 2.5 : 0) +
          (target.biomeState?.infernalHellforgedWeapon ? 1.5 : 0) +
          rng() * 5.2;
        const seraphPower = 9.5 + Math.min(3, sinCount) * 0.9;

        if (battleScore >= seraphPower) {
          const dmg = target.biomeState?.infernalHasBalrogCore ? 3 : 2;
          sys.infernalSeraphHp = Math.max(0, (sys.infernalSeraphHp ?? 5) - dmg);
          if ((sys.infernalSeraphHp ?? 0) <= 0) {
            sys.infernalSeraphAlive = false;
            sys.infernalSeraphSlayerName = target.name;
            target.weaponId = 'infernal_seraph_blade';
            target.armorId = 'infernal_seraph_aegis';
            target.spotlightPopularityBonus += 14;
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: target.location,
              text: `🏆 FALLEN SERAPH FELLED! ${target.name} strikes Abaddon, Fallen Seraph of Ash from the blazing sky over ${locLabel(state, target.location)}—claiming both the Archangel’s Sun-Blade and Consecrated Seraphic Aegis!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'combat',
              locationId: target.location,
              text: `⚔️ Abaddon, Fallen Seraph of Ash dives upon Sin-Marked ${target.name} in ${locLabel(state, target.location)}, but ${target.name} deflects the sun-fire slash and clips a charred wing (${sys.infernalSeraphHp}/5 HP left)!`,
              involvedIds: [target.id],
            });
          }
        } else if (battleScore >= seraphPower - 2.8) {
          injureTribute(target, 'burn', 'Abaddon, Fallen Seraph of Ash', logs);
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `🔥 Abaddon, Fallen Seraph of Ash pronounces fiery judgment on ${target.name} in ${locLabel(state, target.location)}, searing ${p.obj} with white-hot cinders before ${p.subj} dives into a smoking fissure!`,
            involvedIds: [target.id],
          });
        } else {
          sys.infernalSeraphKills = (sys.infernalSeraphKills ?? 0) + 1;
          sys.infernalSeraphKilledNames = [...(sys.infernalSeraphKilledNames ?? []), target.name];
          logs.push({
            id: makeEntryId(),
            category: 'combat',
            locationId: target.location,
            text: `💀 White-gold judgment fire engulfs ${locLabel(state, target.location)}! Abaddon, Fallen Seraph of Ash cleaves Sin-Marked ${target.name} apart in a pillar of blinding cinders!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'smitten by Abaddon, Fallen Seraph of Ash', null, logs);
        }
      }
    }
  }
}

// ============================================================================
// LIVE ARENA MAP OVERLAY
// ============================================================================

export function buildInfernalHellscapeMapOverlay(state: EngineState): BiomeMapOverlayState | null {
  if (!isInfernalHellscapeBiome(state.config.arenaThemeId)) return null;
  const sys = state.biomeSystemState ?? {};
  const alive = getLiving(state);

  const indebtedCount = alive.filter((t) => (t.biomeState?.infernalSoulDebt ?? 0) > 0).length;
  const hellforgedCount = alive.filter((t) => t.biomeState?.infernalHellforgedWeapon).length;
  const pureCount = alive.filter((t) => t.biomeState?.infernalPureSoul).length;
  const sinnersCount = alive.filter((t) => (t.biomeState?.infernalSinMarks?.length ?? 0) > 0).length;
  const frozen = Boolean(sys.infernalCocytusFreezeActive);

  const entities: BiomeMapEntity[] = [];

  if (state.config.infernalBossesEnabled !== false) {
    if (sys.infernalMephistophelesAlive !== false && sys.infernalMephistophelesLocation) {
      entities.push({
        id: 'infernal_mephistopheles',
        name: 'Mephistopheles',
        location: sys.infernalMephistophelesLocation,
        icon: 'krampus',
        colorHex: '#EF4444',
        detail: `Contract Broker (${sys.infernalMephistophelesHp ?? 5}/5 HP)`,
        bossCard: buildMephistophelesBossCard(state),
      });
    }
    if (sys.infernalBalrogAlive !== false && sys.infernalBalrogLocation) {
      const surge = Boolean(state.isHeatwaveDay || state.isBloodMoon);
      entities.push({
        id: 'infernal_balrog',
        name: 'Malphas Balrog',
        location: sys.infernalBalrogLocation,
        icon: 'beast',
        colorHex: '#F97316',
        detail: surge
          ? `HELLFIRE SURGE (${sys.infernalBalrogHp ?? 6}/6 HP)`
          : `Arch-Demon (${sys.infernalBalrogHp ?? 6}/6 HP)`,
        bossCard: buildBalrogBossCard(state),
      });
    }
    if (sys.infernalWardenAlive !== false && sys.infernalWardenLocation) {
      entities.push({
        id: 'infernal_warden',
        name: 'Baelor Chain-Warden',
        location: sys.infernalWardenLocation,
        icon: 'giant',
        colorHex: '#FB923C',
        detail: `Iron Jailer (${sys.infernalWardenHp ?? 4}/4 HP)`,
        bossCard: buildWardenBossCard(state),
      });
    }
    if (sys.infernalSeraphManifested && sys.infernalSeraphAlive !== false && sys.infernalSeraphLocation) {
      entities.push({
        id: 'infernal_seraph',
        name: 'Abaddon Seraph',
        location: sys.infernalSeraphLocation,
        icon: 'ghost',
        colorHex: '#FACC15',
        detail: `Fallen Judge (${sys.infernalSeraphHp ?? 5}/5 HP)`,
        bossCard: buildSeraphBossCard(state),
      });
    }
  }

  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {
    cornucopia: {
      badges: [
        { label: 'Active Soul-Forge', tone: 'warn' },
        ...(frozen ? [{ label: 'Cocytus Frost', tone: 'info' as const }] : []),
      ],
    },
    field: {
      badges: [
        {
          label: state.isHeatwaveDay ? 'Hellfire Surge' : 'Brimstone Fissures',
          tone: state.isHeatwaveDay ? 'danger' : 'warn',
        },
      ],
    },
    forest: {
      badges: [
        {
          label: !sys.infernalHaloShardHolderId ? 'Seraphic Relic Rumor' : 'Bone-Tree Roosts',
          tone: !sys.infernalHaloShardHolderId ? 'magic' : 'info',
        },
      ],
    },
    lake: {
      badges: [
        { label: frozen ? 'Frozen Magma-Ice' : 'Boiling Phlegethon', tone: frozen ? 'info' : 'danger' },
      ],
    },
  };

  return {
    bannerTitle: frozen
      ? `Ninth Circle Cocytus Freeze · Soul Debt: ${indebtedCount} · Hellforged: ${hellforgedCount}`
      : state.isHeatwaveDay
        ? `Blistering Hellfire Heatwave (Balrog Surge!) · Soul Debt: ${indebtedCount} · Sin-Marked: ${sinnersCount}`
        : `Soul Debt: ${indebtedCount} · Hellforged: ${hellforgedCount} · Sin-Marked: ${sinnersCount} · Pure Souls: ${pureCount}`,
    bannerDetail:
      'Mephistopheles offers Faustian Pacts for Soul Debt; INT 3+ tributes can exploit Contract Loopholes, Citadel Soul-Forges temper Hellforged weapons, and Pure Souls seek fallen Seraphic Relics.',
    entities,
    sectorOverlays,
  };
}
