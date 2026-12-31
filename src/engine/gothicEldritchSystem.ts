// ============================================================================
// GOTHIC & ELDRITCH HORROR BIOMES OVERHAUL SYSTEM
// ============================================================================
// Dedicated module for two deeply interactive horror biomes:
// 1. Transylvanian Haunted Castle (`haunted_castle`)
//    - 4 named classic monster bosses with clickable Boss Cards & map tracking:
//      Count Dracula (nocturnal hunter + daytime Coffin Sanctum staking),
//      Frankenstein's Monster (lightning-supercharged, fire-repelled, spares Good),
//      Imhotep the Crypt Mummy (Crypt Curse, fire-weak), & The Invisible Man.
//    - Deeper Vampire (Blood-Thirst, Daylight Burn, Bat-Form Escape, Siring),
//      Werewolf (true Full/Blood-Moon frenzy, silver weakness), & Monster Hunter
//      (Van Helsing bonus + curing newly bitten allies) loops.
//    - Supports Organic / Patient Zero / Gothic Factions curse modes,
//      Eternal Midnight, and toggleable Bosses.
// 2. Eldritch Harbor of Innsmouth (`lovecraft`)
//    - Active Eldritch Portals (sector sanity drain, dimensional ambushes,
//      Miskatonic Investigator Sealing Rituals) driving the Cosmic Awakening
//      ("The Stars Are Right") meter 0..100% with Non-Euclidean Drift (35%+),
//      Mass Hallucinations (65%+), and Star-Spawn of R'lyeh manifestation (100%).
//    - 4 named cosmic horror bosses: Father Dagon, Protoplasmic Shoggoth
//      (resists mundane blades, weak to Dynamite/Fire), Hound of Tindalos
//      (hunts Forbidden Tome readers from sharp corners), & Star-Spawn of R'lyeh.
//    - Multi-step sanity descent with Named Grimoires (Necronomicon, De Vermis
//      Mysteriis, Unaussprechlichen Kulten, The King in Yellow), 3-stage
//      Innsmouth Look Deep-One hybridization, and The Silver Key mythic relic.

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

export type GothicEldritchKillCallback = (
  victim: TributeState,
  cause: string,
  killerId: string | null,
  logs: LogEntry[]
) => void;

export type GothicEldritchInjureCallback = (
  target: TributeState,
  woundType: 'burn' | 'laceration' | 'blunt' | 'poison' | 'sprain',
  causedByName: string,
  logs: LogEntry[]
) => void;

const ALL_LOCATIONS: LocationId[] = ['cornucopia', 'forest', 'field', 'lake'];
const INDOOR_CASTLE_LOCS: LocationId[] = ['cornucopia', 'lake'];
const OUTDOOR_CASTLE_LOCS: LocationId[] = ['forest', 'field'];

const SILVER_WEAPONS = new Set([
  'vampire_whip',
  'silver_crossbow',
  'silver_rapier',
  'castle_silver_flintlock',
  'castle_garlic_censer',
  'castle_ashwood_stake',
  'grimm_silver_dagger',
  'grimm_huntsman_crossbow',
  'lovecraft_silver_knife',
]);

const FIRE_OR_SOLAR_WEAPONS = new Set([
  'holy_water_flask',
  'castle_sun_bomb',
  'lantern_flail',
  'molotov_cocktail',
  'flamethrower',
  'lovecraft_dynamite',
]);

const ELDRITCH_FIRE_OR_ARCANE_WEAPONS = new Set([
  'lovecraft_dynamite',
  'lantern_flail',
  'lovecraft_necronomicon',
  'lovecraft_silver_knife',
  'eldritch_athame',
  'molotov_cocktail',
  'flamethrower',
]);

const NAMED_GRIMOIRES: ReadonlyArray<{
  title: string;
  spell: 'Shrivelling' | 'Wither Limb' | 'Portal Sight' | 'Hastur Whisper';
  summary: string;
}> = [
  {
    title: 'The Necronomicon',
    spell: 'Shrivelling',
    summary: 'channels purple eldritch lightning in combat',
  },
  {
    title: 'De Vermis Mysteriis',
    spell: 'Wither Limb',
    summary: 'blights enemies with necrotic bone-chill',
  },
  {
    title: 'Unaussprechlichen Kulten',
    spell: 'Portal Sight',
    summary: 'perceives rifts and ambushes through impossible angles',
  },
  {
    title: 'The King in Yellow',
    spell: 'Hastur Whisper',
    summary: 'marks the reader with memetic Carcosa madness',
  },
];

export function isGothicEldritchBiome(id?: ArenaThemeId | null): boolean {
  return id === 'haunted_castle' || id === 'lovecraft';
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

function hasSilverGear(t: TributeState): boolean {
  return (
    (Boolean(t.weaponId) && SILVER_WEAPONS.has(t.weaponId)) ||
    Boolean(t.hasBiomeCraftedItem)
  );
}

function hasFireOrSolarGear(t: TributeState): boolean {
  return Boolean(t.weaponId) && FIRE_OR_SOLAR_WEAPONS.has(t.weaponId);
}

function hasEldritchCounterGear(t: TributeState): boolean {
  return (
    (Boolean(t.weaponId) && ELDRITCH_FIRE_OR_ARCANE_WEAPONS.has(t.weaponId)) ||
    Boolean(t.hasBiomeCraftedItem) ||
    Boolean(t.biomeState?.hasSilverKey)
  );
}

function hasElderSignWard(t: TributeState): boolean {
  return (
    Boolean(t.hasBiomeCraftedItem) ||
    Boolean(t.biomeState?.hasSilverKey) ||
    t.armorId === 'warded_trench'
  );
}

function isProtectedBond(a: TributeState, b: TributeState): boolean {
  if (a.loverId === b.id || b.loverId === a.id) return true;
  if (a.loverIds?.includes(b.id) || b.loverIds?.includes(a.id)) return true;
  if (a.bloodOathPartnerId === b.id || b.bloodOathPartnerId === a.id) return true;
  return false;
}

// ============================================================================
// 1. INITIALIZATION
// ============================================================================
export function initGothicEldritchState(
  state: EngineState,
  rng: () => number
): void {
  const biomeId = state.config.arenaThemeId;
  if (!isGothicEldritchBiome(biomeId)) return;
  if (!state.biomeSystemState) state.biomeSystemState = {};
  const sys = state.biomeSystemState;
  const living = getLiving(state);

  if (biomeId === 'haunted_castle') {
    const bossesOn = state.config.hauntedCastleBossesEnabled !== false;
    const coffinLoc: LocationId = rng() < 0.55 ? 'cornucopia' : 'lake';
    sys.castleDraculaAlive = bossesOn;
    sys.castleDraculaHp = bossesOn ? 6 : 0;
    sys.castleDraculaCoffinLoc = coffinLoc;
    sys.castleDraculaLocation = bossesOn ? coffinLoc : null;
    sys.castleDraculaKills = 0;
    sys.castleDraculaKilledNames = [];
    sys.castleDraculaSlayerName = null;

    sys.castleFrankensteinAlive = bossesOn;
    sys.castleFrankensteinHp = bossesOn ? 4 : 0;
    sys.castleFrankensteinLocation = bossesOn ? 'field' : null;
    sys.castleFrankensteinProtectorId = null;
    sys.castleFrankensteinKills = 0;
    sys.castleFrankensteinKilledNames = [];
    sys.castleFrankensteinSlayerName = null;

    sys.castleMummyAlive = bossesOn;
    sys.castleMummyHp = bossesOn ? 3 : 0;
    sys.castleMummyLocation = bossesOn ? 'lake' : null;
    sys.castleMummyKills = 0;
    sys.castleMummyKilledNames = [];
    sys.castleMummySlayerName = null;

    sys.castleInvisibleManAlive = bossesOn;
    sys.castleInvisibleManHp = bossesOn ? 2 : 0;
    sys.castleInvisibleManLocation = bossesOn ? 'forest' : null;
    sys.castleInvisibleManKills = 0;
    sys.castleInvisibleManKilledNames = [];
    sys.castleInvisibleManSlayerName = null;

    sys.castleSiredCount = 0;
    sys.castleCuredCount = 0;

    const curseMode = state.config.hauntedCastleCurseMode ?? 'organic';
    if (curseMode === 'patient_zero' && living.length >= 2) {
      const shuffled = [...living].sort(() => rng() - 0.5);
      const vamp = shuffled[0];
      const wolf = shuffled[1];
      const vBs = ensureBs(vamp);
      vBs.isVampire = true;
      vBs.vampireBloodThirst = 0;
      vBs.castleFaction = 'vampire';
      const wBs = ensureBs(wolf);
      wBs.isWerewolf = true;
      wBs.werewolfTransformed = false;
      wBs.castleFaction = 'werewolf';
    } else if (curseMode === 'factions' && living.length >= 3) {
      const groups: Record<'vampire' | 'werewolf' | 'hunter', TributeState[]> = {
        vampire: [],
        werewolf: [],
        hunter: [],
      };
      const shuffled = [...living].sort(() => rng() - 0.5);
      shuffled.forEach((t, idx) => {
        const bs = ensureBs(t);
        let fac: 'vampire' | 'werewolf' | 'hunter';
        if (t.morality === 'good' && groups.hunter.length < Math.ceil(living.length / 3)) {
          fac = 'hunter';
        } else if (t.morality === 'evil' && groups.vampire.length < Math.ceil(living.length / 3)) {
          fac = 'vampire';
        } else {
          const cycle: ('vampire' | 'werewolf' | 'hunter')[] = ['vampire', 'werewolf', 'hunter'];
          fac = cycle[idx % 3];
        }
        bs.castleFaction = fac;
        if (fac === 'vampire') {
          bs.isVampire = true;
          bs.vampireBloodThirst = 0;
        } else if (fac === 'werewolf') {
          bs.isWerewolf = true;
          bs.werewolfTransformed = false;
        } else {
          bs.isMonsterHunter = true;
        }
        groups[fac].push(t);
      });
      // Form starting faction alliances
      (['vampire', 'werewolf', 'hunter'] as const).forEach((fac) => {
        const members = groups[fac];
        if (members.length < 2) return;
        const leader = [...members].sort((a, b) => b.cha - a.cha || b.str - a.str)[0];
        const teamId = `faction_castle_${fac}`;
        state.teams[teamId] = {
          id: teamId,
          leaderId: leader.id,
          memberIds: members.map((m) => m.id),
          location: leader.location,
          trap: null,
          orgyOccurred: false,
        };
        for (const m of members) {
          m.teamId = teamId;
          m.location = leader.location;
        }
      });
    }
    return;
  }

  // lovecraft
  sys.eldritchPortals = [];
  sys.eldritchAwakening = 0;
  sys.eldritchPortalsSealed = 0;
  sys.eldritchDagonAlive = true;
  sys.eldritchDagonHp = 4;
  sys.eldritchDagonLocation = 'lake';
  sys.eldritchDagonKills = 0;
  sys.eldritchDagonKilledNames = [];
  sys.eldritchDagonSlayerName = null;

  sys.eldritchShoggothAlive = true;
  sys.eldritchShoggothHp = 4;
  sys.eldritchShoggothLocation = 'forest';
  sys.eldritchShoggothKills = 0;
  sys.eldritchShoggothKilledNames = [];
  sys.eldritchShoggothSlayerName = null;

  sys.eldritchTindalosAlive = true;
  sys.eldritchTindalosHp = 3;
  sys.eldritchTindalosLocation = null; // Emerges once a tribute reads a Forbidden Tome!
  sys.eldritchTindalosTargetId = null;
  sys.eldritchTindalosKills = 0;
  sys.eldritchTindalosKilledNames = [];
  sys.eldritchTindalosSlayerName = null;

  sys.eldritchStarSpawnManifested = false;
  sys.eldritchStarSpawnAlive = false;
  sys.eldritchStarSpawnHp = 5;
  sys.eldritchStarSpawnLocation = null;
  sys.eldritchStarSpawnKills = 0;
  sys.eldritchStarSpawnKilledNames = [];
  sys.eldritchStarSpawnSlayerName = null;

  sys.eldritchSilverKeyHolderId = null;

  // When Cultists Auto-Allied & Shared Victory is active, seed 1 subtle Cult Acolyte (starts shaken with 1 Tome) so the Esoteric Order can snowball
  if (state.config.lovecraftCultAutoWinEnabled) {
    const living = getLiving(state);
    const occultSorted = [...living].sort(
      (a, b) =>
        (b.morality === 'evil' ? 2 : 0) + b.int - ((a.morality === 'evil' ? 2 : 0) + a.int)
    );
    const acolyte = occultSorted[0];
    if (acolyte) {
      const bs = ensureBs(acolyte);
      bs.forbiddenTomes = 1;
      bs.eldritchTomeTitles = ['The Necronomicon'];
      bs.eldritchSpell = 'Shrivelling';
      acolyte.insanityPoints = Math.max(acolyte.insanityPoints ?? 0, 2);
    }
  }
}

// ============================================================================
// 2. COMBAT BONUS, STATUS TAGS, UNIQUE ITEMS & DEATH-SAVE HOOKS
// ============================================================================
export function getGothicEldritchCombatBonus(
  state: EngineState | null,
  t: TributeState,
  isNight: boolean
): number {
  const biomeId = state?.config.arenaThemeId;
  const bs = t.biomeState;
  if (!bs) return 0;
  let bonus = 0;

  if (biomeId === 'haunted_castle' || bs.isVampire || bs.isWerewolf) {
    const effNight = isNight || Boolean(state?.config.hauntedCastleEternalMidnight);
    if (bs.isVampire) {
      if (effNight) {
        bonus += state?.isBloodMoon ? 4.2 : 3.2;
      } else {
        const sheltered =
          INDOOR_CASTLE_LOCS.includes(t.location) ||
          t.armorId === 'castle_vampire_cloak' ||
          Boolean(state?.isFoggy) ||
          Boolean(state?.isThunderstormPhase);
        bonus += sheltered ? -0.4 : -2.4;
      }
      if ((bs.vampireBloodThirst ?? 0) >= 3) bonus -= 1.4;
    }
    if (bs.werewolfTransformed) {
      bonus += state?.isBloodMoon ? 5.0 : 4.2;
    } else if (bs.isWerewolf) {
      bonus += 0.6;
    }
    if (bs.isMonsterHunter) bonus += 1.6;
    if ((bs.draculaThrallTurns ?? 0) > 0) bonus -= 1.5;
    if ((bs.castleCryptCurseTurns ?? 0) > 0) bonus -= 1.5;
    if (state?.biomeSystemState?.castleFrankensteinProtectorId === t.id && state?.biomeSystemState?.castleFrankensteinAlive) {
      bonus += 1.2;
    }
  }

  if (biomeId === 'lovecraft' || (bs.forbiddenTomes ?? 0) > 0 || bs.eldritchWorshipper) {
    if ((bs.forbiddenTomes ?? 0) > 0) {
      bonus += Math.min(2.8, (bs.forbiddenTomes ?? 0) * 0.9);
    }
    if (bs.eldritchSpell === 'Shrivelling' || bs.eldritchSpell === 'Wither Limb') {
      bonus += 0.8;
    }
    if (bs.isMiskatonicInvestigator) bonus += 1.4;
    if ((bs.innsmouthLookStage ?? 0) >= 3) bonus += 1.2;
    if (bs.eldritchWorshipper && (state?.biomeSystemState?.eldritchAwakening ?? 0) >= 50) {
      bonus += 1.3;
    }
  }

  return bonus;
}

export function getGothicEldritchStatusTags(t: TributeState): string[] {
  const bs = t.biomeState;
  if (!bs) return [];
  const tags: string[] = [];

  // Haunted Castle
  if (bs.isVampire) {
    tags.push((bs.vampireBloodThirst ?? 0) >= 3 ? 'Starving Vampire' : 'Vampire');
  }
  if (bs.werewolfTransformed) tags.push('Werewolf Frenzy!');
  else if (bs.isWerewolf) tags.push('Lycanthrope');
  if (bs.isMonsterHunter) tags.push('Monster Hunter');
  if ((bs.draculaThrallTurns ?? 0) > 0) tags.push('Dracula Thrall');
  if ((bs.castleCryptCurseTurns ?? 0) > 0) tags.push('Crypt Cursed');

  // Lovecraft
  if ((bs.forbiddenTomes ?? 0) > 0) tags.push(`Tomes x${bs.forbiddenTomes}`);
  if (bs.eldritchWorshipper) tags.push('Old One Cultist');
  if (bs.isMiskatonicInvestigator) tags.push('Miskatonic Investigator');
  if ((bs.innsmouthLookStage ?? 0) === 1) tags.push('Innsmouth Stare');
  else if ((bs.innsmouthLookStage ?? 0) === 2) tags.push('Innsmouth Gills');
  else if ((bs.innsmouthLookStage ?? 0) >= 3) tags.push('Deep-One Hybrid');
  if (bs.hasSilverKey) tags.push('Silver Key');
  if (bs.tindalosMarked) tags.push('Tindalos Hunted');
  if (bs.kingInYellowMarked) tags.push('Yellow Sign');

  return tags;
}

export function getGothicEldritchUniqueItems(
  t: TributeState
): Array<{ label: string; detail?: string; tone?: 'amber' | 'sky' | 'emerald' | 'rose' | 'purple' | 'slate' }> {
  const bs = t.biomeState;
  if (!bs) return [];
  const items: Array<{ label: string; detail?: string; tone?: 'amber' | 'sky' | 'emerald' | 'rose' | 'purple' | 'slate' }> = [];

  if (bs.isMonsterHunter) {
    items.push({ label: 'Van Helsing Hunter Crest', detail: '+Combat vs Monsters & Cures', tone: 'amber' });
  }
  if (bs.isVampire) {
    items.push({
      label: 'Vampiric Bloodline',
      detail: `Thirst ${bs.vampireBloodThirst ?? 0}/4${bs.vampireBatEscapeUsed ? ' · Bat Used' : ' · Bat Escape Ready'}`,
      tone: 'rose',
    });
  }
  if (bs.isWerewolf) {
    items.push({
      label: bs.werewolfTransformed ? 'Full-Moon Werewolf Form' : 'Lycanthrope Curse',
      detail: 'Silver Weakness · Full-Moon Frenzy',
      tone: 'purple',
    });
  }
  if ((bs.castleCryptCurseTurns ?? 0) > 0) {
    items.push({ label: 'Pharaoh Crypt Curse', detail: `${bs.castleCryptCurseTurns}t · Cleanse w/ Silver`, tone: 'amber' });
  }
  if ((bs.draculaThrallTurns ?? 0) > 0) {
    items.push({ label: 'Renfield Mesmerism', detail: `${bs.draculaThrallTurns}t`, tone: 'rose' });
  }

  // Lovecraft
  if (bs.eldritchSpell) {
    items.push({ label: `Eldritch Spell: ${bs.eldritchSpell}`, detail: (bs.eldritchTomeTitles ?? []).slice(-1)[0], tone: 'purple' });
  }
  if (bs.hasSilverKey) {
    items.push({ label: 'The Silver Key', detail: 'Seals Portals · Cosmic Escape', tone: 'sky' });
  }
  if (bs.isMiskatonicInvestigator) {
    items.push({ label: 'Miskatonic Investigator', detail: 'Seals Portals · Elder Ward', tone: 'emerald' });
  }
  if ((bs.innsmouthLookStage ?? 0) > 0) {
    items.push({
      label: `The Innsmouth Look (Stage ${bs.innsmouthLookStage}/3)`,
      detail: (bs.innsmouthLookStage ?? 0) >= 3 ? 'Deep-One Truce & Amphibious' : 'Coastal Mutation',
      tone: 'emerald',
    });
  }
  if (bs.kingInYellowMarked) {
    items.push({ label: 'Mark of the Yellow Sign', detail: 'Spreads Carcosa Madness', tone: 'amber' });
  }

  return items;
}

export function tryGothicEldritchPreventDeath(
  state: EngineState,
  victim: TributeState,
  cause: string,
  isNight: boolean,
  logs: LogEntry[],
  makeEntryId: () => string
): boolean {
  const bs = victim.biomeState;
  if (!bs) return false;
  const biomeId = state.config.arenaThemeId;

  // 1. Haunted Castle: Vampire Bat-Form Escape (once per night, not against stakes/solar/daylight)
  if (
    biomeId === 'haunted_castle' &&
    bs.isVampire &&
    !bs.vampireBatEscapeUsed &&
    (isNight || Boolean(state.config.hauntedCastleEternalMidnight)) &&
    !/stake|sun-bomb|sunlight|daylight|blood moon|final/i.test(cause)
  ) {
    bs.vampireBatEscapeUsed = true;
    const otherLocs = ALL_LOCATIONS.filter((l) => l !== victim.location);
    victim.location = otherLocs[Math.floor(Math.random() * otherLocs.length)] ?? 'cornucopia';
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      text: `BAT-FORM ESCAPE! Seconds before ${victim.name} would have been ${cause}, ${victim.name} dissolves into a shrieking flock of crimson bats and reforms inside ${locLabel(state, victim.location)}!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 2. Haunted Castle: Frankenstein's Monster Guardian Intervention
  if (
    biomeId === 'haunted_castle' &&
    state.biomeSystemState?.castleFrankensteinAlive &&
    state.biomeSystemState.castleFrankensteinProtectorId === victim.id &&
    !/final|collapse|hellfire/i.test(cause)
  ) {
    state.biomeSystemState.castleFrankensteinProtectorId = null;
    state.biomeSystemState.castleFrankensteinHp = Math.max(1, (state.biomeSystemState.castleFrankensteinHp ?? 3) - 1);
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      text: `FRANKENSTEIN'S GUARDIAN! Remembering ${victim.name}’s mercy, Frankenstein’s Monster crashes through the archway and absorbs the lethal blow, hurling the danger back so ${victim.name} survives!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  // 3. Lovecraft: The Silver Key Dimensional Slip (one-time lethal save, consumed or displaced)
  if (
    biomeId === 'lovecraft' &&
    bs.hasSilverKey &&
    !/final|drown.*harbor|awakening of the old one/i.test(cause)
  ) {
    bs.hasSilverKey = false;
    if (state.biomeSystemState) state.biomeSystemState.eldritchSilverKeyHolderId = 'CONSUMED';
    const otherLocs = ALL_LOCATIONS.filter((l) => l !== victim.location);
    victim.location = otherLocs[Math.floor(Math.random() * otherLocs.length)] ?? 'cornucopia';
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: victim.location,
      text: `THE SILVER KEY TURNS! Turning the ancient Silver Key in mid-air just before being ${cause}, ${victim.name} slips through a dreamland threshold and reappears safely in ${locLabel(state, victim.location)} as the key vanishes into the mist!`,
      involvedIds: [victim.id],
    });
    return true;
  }

  return false;
}

export function handleGothicEldritchKillHook(
  state: EngineState,
  killer: TributeState | null,
  victim: TributeState,
  logs: LogEntry[],
  makeEntryId: () => string,
  rng: () => number
): void {
  const biomeId = state.config.arenaThemeId;
  if (!killer || !killer.alive) return;

  if (biomeId === 'haunted_castle' && killer.biomeState?.isVampire) {
    const kBs = ensureBs(killer);
    kBs.vampireBloodThirst = 0;
    if (killer.criticalInjuries.length > 0) {
      killer.criticalInjuries.shift();
    }
    killer.hunger = 0;
    logs.push({
      id: makeEntryId(),
      category: 'medical',
      locationId: killer.location,
      text: `${killer.name} feeds upon ${victim.name}, vampiric regeneration closing wounds and slaking ${getPronouns(killer).poss} blood-thirst.`,
      involvedIds: [killer.id, victim.id],
    });
  }

  // Lovecraft: Cultist kill sacrifices victim to advance Cosmic Awakening
  if (biomeId === 'lovecraft' && killer.biomeState?.eldritchWorshipper && state.biomeSystemState) {
    const sys = state.biomeSystemState;
    if (state.config.lovecraftAwakeningEnabled !== false) {
      sys.eldritchAwakening = Math.min(100, (sys.eldritchAwakening ?? 0) + 8);
    }
    if (rng() < 0.45 && killer.criticalInjuries.length > 0) {
      killer.criticalInjuries.shift();
    }
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: killer.location,
      text: `BLOOD OFFERING TO R'LYEH! Old One Cultist ${killer.name} dedicates ${victim.name}’s demise to the sunken stars (Cosmic Awakening ${sys.eldritchAwakening ?? 0}%).`,
      involvedIds: [killer.id, victim.id],
    });
  }
}

// ============================================================================
// 3. HAUNTED CASTLE PHASE ENGINE
// ============================================================================
function processHauntedCastlePhaseTick(
  state: EngineState,
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTribute: GothicEldritchKillCallback,
  injureTribute: GothicEldritchInjureCallback
): void {
  const sys = state.biomeSystemState;
  if (!sys) return;
  const living = getLiving(state);
  if (living.length === 0) return;

  const effNight = isNight || Boolean(state.config.hauntedCastleEternalMidnight);
  const isBloodMoon = state.isBloodMoon;
  const bossesOn = state.config.hauntedCastleBossesEnabled !== false;

  // --- A. Promote Monster Hunters & Tick Vampire/Werewolf/Curse states ---
  for (const t of living) {
    const bs = ensureBs(t);
    // Decrement timed curses
    if ((bs.draculaThrallTurns ?? 0) > 0) {
      bs.draculaThrallTurns = Math.max(0, (bs.draculaThrallTurns ?? 0) - 1);
    }
    if ((bs.castleCryptCurseTurns ?? 0) > 0) {
      bs.castleCryptCurseTurns = Math.max(0, (bs.castleCryptCurseTurns ?? 0) - 1);
      if (t.hasBiomeCraftedItem || t.weaponId === 'holy_water_flask' || t.weaponId === 'castle_garlic_censer') {
        bs.castleCryptCurseTurns = 0;
      } else {
        t.hunger = Math.min(10, t.hunger + 0.6);
      }
    }

    // Monster Hunter promotion (non-vampire, non-werewolf with Consecrated Silver Amulet or silver gear + INT/Good)
    if (
      !bs.isVampire &&
      !bs.isWerewolf &&
      !bs.isMonsterHunter &&
      (t.hasBiomeCraftedItem || (hasSilverGear(t) && (t.int >= 2 || t.morality === 'good')))
    ) {
      bs.isMonsterHunter = true;
      bs.castleFaction = bs.castleFaction ?? 'hunter';
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: t.location,
        text: `MONSTER HUNTER OATH! Bearing consecrated silver through the haunted halls, ${t.name} takes up Van Helsing’s mantle (+combat vs Vampires, Werewolves & Castle Bosses; immune to Dracula’s mesmerism)!`,
        involvedIds: [t.id],
      });
    }

    // Vampire Blood-Thirst & Nightly Bat-Form reset
    if (bs.isVampire) {
      if (effNight) {
        bs.vampireBatEscapeUsed = false;
      }
      bs.vampireBloodThirst = Math.min(4, (bs.vampireBloodThirst ?? 0) + 1);
    }

    // Werewolf Transformation (every Blood Moon transforms ALL werewolves; otherwise even-day nights)
    if (bs.isWerewolf) {
      const shouldTransform = effNight && (isBloodMoon || dayNumber % 2 === 0);
      bs.werewolfTransformed = shouldTransform;
    }
  }

  // --- B. Daylight Burn for Exposed Outdoor Vampires ---
  if (!effNight && !state.isFoggy && !state.isThunderstormPhase) {
    const exposedVamps = living.filter(
      (t) =>
        t.biomeState?.isVampire &&
        OUTDOOR_CASTLE_LOCS.includes(t.location) &&
        t.armorId !== 'castle_vampire_cloak'
    );
    if (exposedVamps.length > 0 && rng() < 0.78) {
      const v = pick(exposedVamps, rng);
      const isWeakened = (v.biomeState?.vampireBloodThirst ?? 0) >= 3 || v.criticalInjuries.length >= 2;
      if (isWeakened && rng() < 0.28) {
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: v.location,
          text: `SUNLIGHT ASHES! Caught exposed on ${locLabel(state, v.location)} without a Shadow-Weave Cloak, weakened Vampire ${v.name} bursts into blinding crimson embers and crumbles to ash!`,
          involvedIds: [v.id],
        });
        killTribute(v, 'incinerated by direct Transylvanian sunlight', null, logs);
      } else {
        const shelter = pick(INDOOR_CASTLE_LOCS, rng);
        v.location = shelter;
        injureTribute(v, 'burn', 'blistering Transylvanian daylight', logs);
        logs.push({
          id: makeEntryId(),
          category: 'hazard',
          locationId: shelter,
          text: `SUNLIGHT SEAR! Pale shafts of daylight pierce the battlements, scorching Vampire ${v.name}’s skin until ${v.name} flees screaming into the shadows of ${locLabel(state, shelter)}!`,
          involvedIds: [v.id],
        });
      }
    }
  }

  // --- C. Full-Moon / Blood-Moon Werewolf Frenzy ---
  const transformedWolves = living.filter((t) => t.alive && t.biomeState?.werewolfTransformed);
  if (transformedWolves.length > 0 && effNight && rng() < (isBloodMoon ? 0.85 : 0.62)) {
    const wolf = pick(transformedWolves, rng);
    const sameLocTargets = living.filter(
      (o) => o.alive && o.id !== wolf.id && o.location === wolf.location && !isProtectedBond(wolf, o)
    );
    if (sameLocTargets.length > 0) {
      // Even teammates are at risk unless bound by romance or blood oath!
      const prey = pick(sameLocTargets, rng);
      const isAlly = Boolean(wolf.teamId && wolf.teamId === prey.teamId);
      const preyHasSilver = hasSilverGear(prey);
      const wolfScore = 6.5 + wolf.str + (isBloodMoon ? 1.5 : 0) + rng() * 3;
      const preyScore =
        3.5 +
        prey.str * 0.8 +
        prey.dex * 0.6 +
        (preyHasSilver ? 4.2 : 0) +
        (prey.biomeState?.isMonsterHunter ? 2.5 : 0) +
        rng() * 3;

      if (preyHasSilver && preyScore >= wolfScore) {
        injureTribute(wolf, 'laceration', `${prey.name}’s consecrated silver`, logs);
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: wolf.location,
          text: `SILVER REPELLENT! Towering Werewolf ${wolf.name} lunges blindly at ${isAlly ? 'former ally ' : ''}${prey.name} in ${locLabel(state, wolf.location)}, but ${prey.name} drives silver steel across the beast’s flank, sending ${wolf.name} howling into the dark!`,
          involvedIds: [wolf.id, prey.id],
        });
      } else if (wolfScore - preyScore >= 3.2 && rng() < 0.42) {
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: wolf.location,
          text: `FULL-MOON MAULING! Lost to bestial frenzy under the castle moon, Werewolf ${wolf.name} tears into ${isAlly ? 'stunned ally ' : ''}${prey.name} across ${locLabel(state, wolf.location)}!`,
          involvedIds: [wolf.id, prey.id],
        });
        killTribute(prey, `mauled by Werewolf ${wolf.name} during a full-moon frenzy`, wolf.id, logs);
      } else {
        injureTribute(prey, 'laceration', `Werewolf ${wolf.name}`, logs);
        if (!prey.biomeState?.isVampire && !prey.biomeState?.isWerewolf && rng() < 0.52) {
          const pBs = ensureBs(prey);
          pBs.isWerewolf = true;
          pBs.werewolfTransformed = false;
          pBs.castleFaction = pBs.castleFaction ?? 'werewolf';
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: wolf.location,
            text: `LYCANTHROPY SPREADS! Werewolf ${wolf.name} slashes ${prey.name} in ${locLabel(state, wolf.location)} before vanishing into the mist — silver moonlight burns in ${prey.name}’s veins as Lycanthropy takes hold!`,
            involvedIds: [wolf.id, prey.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: wolf.location,
            text: `WEREWOLF FRENZY! ${wolf.name} shifts into a towering beast under the pale moon and mauls ${isAlly ? 'ally ' : ''}${prey.name} in ${locLabel(state, wolf.location)} before ${prey.name} scrambles free!`,
            involvedIds: [wolf.id, prey.id],
          });
        }
      }
    } else {
      // Track bleeding target in another sector!
      const bleedingOther = living.find((o) => o.alive && o.id !== wolf.id && o.criticalInjuries.length > 0);
      if (bleedingOther) {
        wolf.location = bleedingOther.location;
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: wolf.location,
          text: `BLOOD SCENT! Catching the scent of ${bleedingOther.name}’s wounds on the midnight wind, Werewolf ${wolf.name} bounds across the rooftops into ${locLabel(state, wolf.location)}!`,
          involvedIds: [wolf.id, bleedingOther.id],
        });
      }
    }
  }

  // --- D. Monster Hunter Cure Attempt (Wolfsbane & Holy Water) ---
  const hunters = living.filter((t) => t.alive && t.biomeState?.isMonsterHunter);
  if (hunters.length > 0 && rng() < 0.18) {
    const hunter = pick(hunters, rng);
    const cursedPeer = living.find(
      (o) =>
        o.alive &&
        o.id !== hunter.id &&
        o.location === hunter.location &&
        (o.biomeState?.isVampire || o.biomeState?.isWerewolf || (o.biomeState?.castleCryptCurseTurns ?? 0) > 0) &&
        (Boolean(hunter.teamId && hunter.teamId === o.teamId) || isProtectedBond(hunter, o) || (hunter.morality === 'good' && rng() < 0.45))
    );
    if (cursedPeer) {
      const cBs = ensureBs(cursedPeer);
      if ((cBs.castleCryptCurseTurns ?? 0) > 0) {
        cBs.castleCryptCurseTurns = 0;
        sys.castleCuredCount = (sys.castleCuredCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          locationId: hunter.location,
          text: `CRYPT CURSE CLEANSED! Monster Hunter ${hunter.name} sprinkles consecrated holy water over ${cursedPeer.name}, shattering the Ancient Mummy’s curse!`,
          involvedIds: [hunter.id, cursedPeer.id],
        });
      } else if (state.config.hauntedCastleCurseMode !== 'factions') {
        const wasVamp = Boolean(cBs.isVampire);
        cBs.isVampire = false;
        cBs.isWerewolf = false;
        cBs.werewolfTransformed = false;
        cBs.vampireBloodThirst = 0;
        sys.castleCuredCount = (sys.castleCuredCount ?? 0) + 1;
        logs.push({
          id: makeEntryId(),
          category: 'medical',
          locationId: hunter.location,
          text: `VAN HELSING CURE! Brewing crushed wolfsbane and blessed silver tincture, Monster Hunter ${hunter.name} purges ${wasVamp ? 'Vampirism' : 'Lycanthropy'} from ${cursedPeer.name} before the dark curse becomes permanent!`,
          involvedIds: [hunter.id, cursedPeer.id],
        });
      }
    }
  }

  // --- E. NAMED CLASSIC MONSTER BOSSES ---
  if (bossesOn) {
    // 1. COUNT DRACULA (Vampire Lord)
    if (sys.castleDraculaAlive) {
      if (!effNight) {
        // Daytime: Dracula rests in his Coffin Sanctum! Bold hunters can stake him!
        const coffinLoc = sys.castleDraculaCoffinLoc ?? 'cornucopia';
        sys.castleDraculaLocation = coffinLoc;
        const coffinSeekers = living.filter(
          (t) =>
            t.alive &&
            t.location === coffinLoc &&
            !t.biomeState?.isVampire &&
            (t.biomeState?.isMonsterHunter || hasSilverGear(t) || t.int >= 3)
        );
        if (coffinSeekers.length > 0 && rng() < 0.36) {
          const staker = pick(coffinSeekers, rng);
          const hasStake = staker.weaponId === 'castle_ashwood_stake' || staker.weaponId === 'vampire_whip';
          const dmg = hasStake ? 6 : staker.biomeState?.isMonsterHunter || hasSilverGear(staker) ? 2 : 1;
          sys.castleDraculaHp = Math.max(0, (sys.castleDraculaHp ?? 6) - dmg);
          if (sys.castleDraculaHp <= 0) {
            sys.castleDraculaAlive = false;
            sys.castleDraculaLocation = null;
            sys.castleDraculaSlayerName = staker.name;
            staker.spotlightPopularityBonus += 4;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: coffinLoc,
              text: `COUNT DRACULA STAKED AT DAWN! Discovering the hidden Coffin Sanctum inside ${locLabel(state, coffinLoc)}, ${staker.name} pries open the velvet lid and drives ${hasStake ? 'an ashwood stake' : 'consecrated silver'} straight through Count Dracula’s heart — reducing the Vampire Lord to swirling crimson ash!`,
              involvedIds: [staker.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: coffinLoc,
              text: `COFFIN SANCTUM AMBUSH! ${staker.name} locates Count Dracula’s resting crypt in ${locLabel(state, coffinLoc)} and wounds the sleeping Vampire Lord (${sys.castleDraculaHp}/6 HP) before a shriek of crimson mist hurls ${staker.name} backward!`,
              involvedIds: [staker.id],
            });
          }
        }
      } else {
        // Night (or Eternal Midnight): Dracula actively prowls and hunts!
        const livingNonVamps = living.filter((t) => t.alive && !t.biomeState?.isVampire);
        const activeVampCount = living.filter((t) => t.alive && t.biomeState?.isVampire).length;
        if (livingNonVamps.length > 0 && rng() < (isBloodMoon ? 0.90 : 0.68)) {
          const target = isBloodMoon
            ? pick(livingNonVamps, rng)
            : pick(
                livingNonVamps.filter((t) => t.location === sys.castleDraculaLocation).length > 0
                  ? livingNonVamps.filter((t) => t.location === sys.castleDraculaLocation)
                  : livingNonVamps,
                rng
              );
          sys.castleDraculaLocation = target.location;
          const hunterEdge =
            (target.biomeState?.isMonsterHunter ? 2.8 : 0) +
            (target.weaponId === 'castle_ashwood_stake' || target.weaponId === 'castle_sun_bomb' ? 3.2 : 0) +
            (hasSilverGear(target) ? 1.8 : 0) +
            (target.weaponId === 'holy_water_flask' ? 1.6 : 0);
          const targetRoll = target.str * 0.8 + target.dex * 0.7 + hunterEdge + rng() * 3.2;
          const draculaRoll = (isBloodMoon ? 10.2 : 8.6) + rng() * 3.0;

          if (targetRoll >= draculaRoll) {
            const dmg = target.weaponId === 'castle_ashwood_stake' || target.weaponId === 'castle_sun_bomb' ? 2 : 1;
            sys.castleDraculaHp = Math.max(0, (sys.castleDraculaHp ?? 6) - dmg);
            if (sys.castleDraculaHp <= 0) {
              sys.castleDraculaAlive = false;
              sys.castleDraculaLocation = null;
              sys.castleDraculaSlayerName = target.name;
              target.spotlightPopularityBonus += 5;
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                locationId: target.location,
                text: `VAMPIRE LORD SLAIN! In a thunderous nocturnal duel across ${locLabel(state, target.location)}, ${target.name} shatters Count Dracula’s cloak of bats and banishes the Lord of Transylvania forever!`,
                involvedIds: [target.id],
              });
            } else {
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                locationId: target.location,
                text: `DRACULA REPELLED! Count Dracula materializes out of crimson mist in ${locLabel(state, target.location)}, but ${target.name} sears the Vampire Lord (${sys.castleDraculaHp}/6 HP) and forces him back into the rafters!`,
                involvedIds: [target.id],
              });
            }
          } else if (
            !target.biomeState?.isWerewolf &&
            !target.biomeState?.isMonsterHunter &&
            activeVampCount < Math.max(3, Math.floor(state.tributeOrder.length * 0.25)) &&
            rng() < (activeVampCount < 2 ? 0.62 : 0.36)
          ) {
            // Organic Vampiric Siring directly from Count Dracula!
            const tBs = ensureBs(target);
            tBs.isVampire = true;
            tBs.vampireBloodThirst = 0;
            tBs.castleFaction = tBs.castleFaction ?? 'vampire';
            sys.castleSiredCount = (sys.castleSiredCount ?? 0) + 1;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: target.location,
              text: `DRACULA’S CRIMSON BITE! Swooping down from the spires of ${locLabel(state, target.location)}, Count Dracula sinks his fangs into ${target.name} — siring ${target.name} into a Vampire (deadly by night, seared by daylight)!`,
              involvedIds: [target.id],
            });
          } else if (
            !target.biomeState?.isMonsterHunter &&
            target.weaponId !== 'castle_garlic_censer' &&
            rng() < 0.34
          ) {
            // Mesmerize into Renfield Thrall
            ensureBs(target).draculaThrallTurns = 2;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: target.location,
              text: `CRIMSON MESMERISM! Count Dracula locks blazing red eyes onto ${target.name} in ${locLabel(state, target.location)}, enthralling ${target.name} as a hollow-eyed Renfield Thrall!`,
              involvedIds: [target.id],
            });
          } else if (draculaRoll - targetRoll >= 2.2 && rng() < 0.62) {
            sys.castleDraculaKills = (sys.castleDraculaKills ?? 0) + 1;
            sys.castleDraculaKilledNames = [...(sys.castleDraculaKilledNames ?? []), target.name];
            sys.castleDraculaHp = Math.min(6, (sys.castleDraculaHp ?? 6) + 1);
            logs.push({
              id: makeEntryId(),
              category: 'wildlife',
              locationId: target.location,
              text: `COUNT DRACULA FEASTS! Descending in a storm of blood-bats across ${locLabel(state, target.location)}, Count Dracula drains ${target.name} lifeless!`,
              involvedIds: [target.id],
            });
            killTribute(target, 'drained of blood by Count Dracula', null, logs);
          } else {
            injureTribute(target, 'laceration', 'Count Dracula', logs);
            logs.push({
              id: makeEntryId(),
              category: 'wildlife',
              locationId: target.location,
              text: `Count Dracula slashes ${target.name} from the shadows of ${locLabel(state, target.location)}, leaving deep fang-marks before dissolving into crimson fog!`,
              involvedIds: [target.id],
            });
          }
        }
      }
    }

    // 2. FRANKENSTEIN'S MONSTER (Flesh-Golem — Lightning-Supercharged, Fire-Repelled, Spares Good)
    if (sys.castleFrankensteinAlive && rng() < 0.32) {
      const golemLoc: LocationId = rng() < 0.55 ? 'field' : 'forest';
      sys.castleFrankensteinLocation = golemLoc;
      const isStorm = Boolean(state.isThunderstormPhase);
      if (isStorm && (sys.castleFrankensteinHp ?? 4) < 5) {
        sys.castleFrankensteinHp = Math.min(5, (sys.castleFrankensteinHp ?? 4) + 1);
      }
      const present = living.filter((t) => t.alive && t.location === golemLoc);
      if (present.length > 0) {
        const target = pick(present, rng);
        if (target.morality === 'good' && !hasFireOrSolarGear(target) && rng() < 0.55) {
          sys.castleFrankensteinProtectorId = target.id;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: golemLoc,
            text: `MERCY FOR THE CREATION! Towering Frankenstein’s Monster corners ${target.name} in ${locLabel(state, golemLoc)}, but ${target.name} lowers ${getPronouns(target).poss} weapon and offers kindness — the lonely Flesh-Golem spares ${target.name} and vows to watch over ${getPronouns(target).obj}!`,
            involvedIds: [target.id],
          });
        } else if (hasFireOrSolarGear(target)) {
          sys.castleFrankensteinHp = Math.max(0, (sys.castleFrankensteinHp ?? 4) - 2);
          if (sys.castleFrankensteinHp <= 0) {
            sys.castleFrankensteinAlive = false;
            sys.castleFrankensteinLocation = null;
            sys.castleFrankensteinSlayerName = target.name;
            target.spotlightPopularityBonus += 3;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: golemLoc,
              text: `FIRE CONQUERS THE FLESH-GOLEM! ${target.name} hurls roaring flames at Frankenstein’s Monster in ${locLabel(state, golemLoc)}, driving the panicked giant off the crumbling battlements to its destruction!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: golemLoc,
              text: `"FIRE BAD!" Brandishing flames in ${locLabel(state, golemLoc)}, ${target.name} sears Frankenstein’s Monster (${sys.castleFrankensteinHp}/4 HP) and sends the towering Flesh-Golem retreating in terror!`,
              involvedIds: [target.id],
            });
          }
        } else {
          const golemPower = (isStorm ? 10.2 : 8.2) + rng() * 2.5;
          const tribPower = target.str * 1.1 + target.dex * 0.7 + (target.biomeState?.isMonsterHunter ? 1.8 : 0) + rng() * 3;
          if (tribPower >= golemPower) {
            sys.castleFrankensteinHp = Math.max(0, (sys.castleFrankensteinHp ?? 4) - 1);
            if (sys.castleFrankensteinHp <= 0) {
              sys.castleFrankensteinAlive = false;
              sys.castleFrankensteinLocation = null;
              sys.castleFrankensteinSlayerName = target.name;
              logs.push({
                id: makeEntryId(),
                category: 'arena',
                locationId: golemLoc,
                text: `FLESH-GOLEM TOPPLED! ${target.name} severs the crackling neck-bolts of Frankenstein’s Monster in ${locLabel(state, golemLoc)}, bringing the stitched colossus crashing down!`,
                involvedIds: [target.id],
              });
            } else {
              logs.push({
                id: makeEntryId(),
                category: 'wildlife',
                locationId: golemLoc,
                text: `${target.name} dodges Frankenstein’s Monster’s crushing fists in ${locLabel(state, golemLoc)} and lands a staggering blow (${sys.castleFrankensteinHp}/4 HP)!`,
                involvedIds: [target.id],
              });
            }
          } else if (golemPower - tribPower >= 2.8 && rng() < 0.48) {
            sys.castleFrankensteinKills = (sys.castleFrankensteinKills ?? 0) + 1;
            sys.castleFrankensteinKilledNames = [...(sys.castleFrankensteinKilledNames ?? []), target.name];
            logs.push({
              id: makeEntryId(),
              category: 'wildlife',
              locationId: golemLoc,
              text: `${isStorm ? 'LIGHTNING-SUPERCHARGED RAMPAGE! ' : ''}Crackling with voltaic fury, Frankenstein’s Monster smashes through a stone wall in ${locLabel(state, golemLoc)} and crushes ${target.name}!`,
              involvedIds: [target.id],
            });
            killTribute(target, "crushed by Frankenstein's Monster", null, logs);
          } else {
            injureTribute(target, 'blunt', "Frankenstein's Monster", logs);
            logs.push({
              id: makeEntryId(),
              category: 'wildlife',
              locationId: golemLoc,
              text: `${isStorm ? 'Supercharged by lightning, ' : ''}Frankenstein’s Monster hurls ${target.name} across ${locLabel(state, golemLoc)}, bruising ${getPronouns(target).obj} badly before lumbering into the fog!`,
              involvedIds: [target.id],
            });
          }
        }
      }
    }

    // 3. IMHOTEP, THE ANCIENT CRYPT MUMMY (Guards Catacombs/Belfry, Crypt Curse, Weak to Fire)
    if (sys.castleMummyAlive && rng() < 0.28) {
      const mummyLoc: LocationId = rng() < 0.65 ? 'lake' : 'cornucopia';
      sys.castleMummyLocation = mummyLoc;
      const present = living.filter((t) => t.alive && t.location === mummyLoc);
      if (present.length > 0) {
        const target = pick(present, rng);
        if (hasFireOrSolarGear(target)) {
          sys.castleMummyHp = Math.max(0, (sys.castleMummyHp ?? 3) - 2);
          if (sys.castleMummyHp <= 0) {
            sys.castleMummyAlive = false;
            sys.castleMummyLocation = null;
            sys.castleMummySlayerName = target.name;
            target.spotlightPopularityBonus += 3;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: mummyLoc,
              text: `MUMMY INCINERATED! ${target.name} ignites the Ancient Crypt Mummy’s dry burial wrappings in ${locLabel(state, mummyLoc)}, reducing Imhotep to smoldering dust!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: mummyLoc,
              text: `${target.name} torches the shambling Crypt Mummy in ${locLabel(state, mummyLoc)} (${sys.castleMummyHp}/3 HP), driving the burning undead back into its sarcophagus!`,
              involvedIds: [target.id],
            });
          }
        } else if (target.hasBiomeCraftedItem || target.biomeState?.isMonsterHunter) {
          sys.castleMummyHp = Math.max(0, (sys.castleMummyHp ?? 3) - 1);
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: mummyLoc,
            text: `${target.name}’s consecrated silver wards off the Crypt Mummy’s choking curse in ${locLabel(state, mummyLoc)} and hacks it back (${sys.castleMummyHp}/3 HP)!`,
            involvedIds: [target.id],
          });
          if (sys.castleMummyHp <= 0) {
            sys.castleMummyAlive = false;
            sys.castleMummyLocation = null;
            sys.castleMummySlayerName = target.name;
          }
        } else if (rng() < 0.28) {
          sys.castleMummyKills = (sys.castleMummyKills ?? 0) + 1;
          sys.castleMummyKilledNames = [...(sys.castleMummyKilledNames ?? []), target.name];
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: mummyLoc,
            text: `CURSE OF THE SARCOPHAGUS! The Ancient Crypt Mummy drags ${target.name} into a flooded stone coffin in ${locLabel(state, mummyLoc)} in a swarm of tomb-scarabs!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'entombed and cursed by the Ancient Crypt Mummy', null, logs);
        } else {
          ensureBs(target).castleCryptCurseTurns = 3;
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: mummyLoc,
            text: `PHARAOH’S CRYPT CURSE! Unraveling cursed bandages in ${locLabel(state, mummyLoc)}, the Ancient Crypt Mummy afflicts ${target.name} with a feverish wasting curse (-combat until cleansed by silver or holy water)!`,
            involvedIds: [target.id],
          });
        }
      }
    }

    // 4. THE INVISIBLE MAN (Dr. Griffin — Fog/Rain Stealth Ambush & Theft)
    if (sys.castleInvisibleManAlive && rng() < (state.isFoggy ? 0.52 : 0.30)) {
      const invLoc = pick(ALL_LOCATIONS, rng);
      sys.castleInvisibleManLocation = invLoc;
      const present = living.filter((t) => t.alive && t.location === invLoc);
      if (present.length > 0) {
        const target = pick(present, rng);
        const spotted =
          target.int >= 3 ||
          Boolean(target.biomeState?.isMonsterHunter) ||
          Boolean(state.isThunderstormPhase);
        if (spotted && rng() < 0.65) {
          sys.castleInvisibleManHp = Math.max(0, (sys.castleInvisibleManHp ?? 2) - 1);
          if (sys.castleInvisibleManHp <= 0) {
            sys.castleInvisibleManAlive = false;
            sys.castleInvisibleManLocation = null;
            sys.castleInvisibleManSlayerName = target.name;
            target.spotlightPopularityBonus += 2;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: invLoc,
              text: `INVISIBLE MAN UNMASKED & SLAIN! Spotting wet footprints in ${locLabel(state, invLoc)}, ${target.name} strikes true — Dr. Griffin flickers back into visibility as the Invisible Man collapses for good!`,
              involvedIds: [target.id],
            });
          } else {
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: invLoc,
              text: `FOOTPRINTS IN THE MIST! ${target.name} spots the Invisible Man’s outline in ${locLabel(state, invLoc)} and lands a sharp blow (${sys.castleInvisibleManHp}/2 HP), sending empty bandages fleeing down the corridor!`,
              involvedIds: [target.id],
            });
          }
        } else if (target.treatedFood > 0 && rng() < 0.62) {
          target.treatedFood = Math.max(0, target.treatedFood - 2);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: invLoc,
            text: `PHANTOM THIEF! Maniacal laughter echoes from thin air in ${locLabel(state, invLoc)} as the Invisible Man rifles through ${target.name}’s pack and vanishes with ${getPronouns(target).poss} rations!`,
            involvedIds: [target.id],
          });
        } else if (rng() < 0.24) {
          sys.castleInvisibleManKills = (sys.castleInvisibleManKills ?? 0) + 1;
          sys.castleInvisibleManKilledNames = [...(sys.castleInvisibleManKilledNames ?? []), target.name];
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: invLoc,
            text: `STRIKE FROM THIN AIR! A floating silver scalpel flashes out of the fog in ${locLabel(state, invLoc)} as the Invisible Man assassinates ${target.name}!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'assassinated from thin air by the Invisible Man', null, logs);
        } else {
          injureTribute(target, 'laceration', 'the Invisible Man', logs);
          logs.push({
            id: makeEntryId(),
            category: 'hazard',
            locationId: invLoc,
            text: `UNSEEN AMBUSH! An unseen hand slashes ${target.name} in the fog of ${locLabel(state, invLoc)} before the Invisible Man’s mocking footsteps sprint away!`,
            involvedIds: [target.id],
          });
        }
      }
    }
  }

  // --- F. Organic Wild Werewolf Bite & Nocturnal Vampire Siring ---
  const currentWolves = living.filter((t) => t.alive && t.biomeState?.isWerewolf).length;
  const currentVamps = living.filter((t) => t.alive && t.biomeState?.isVampire).length;
  if (effNight && currentWolves < 2 && rng() < 0.40) {
    const blackwoodMortals = living.filter(
      (t) => t.alive && !t.biomeState?.isVampire && !t.biomeState?.isWerewolf && !t.biomeState?.isMonsterHunter
    );
    if (blackwoodMortals.length > 0) {
      const victim = pick(blackwoodMortals, rng);
      const vBs = ensureBs(victim);
      vBs.isWerewolf = true;
      vBs.werewolfTransformed = isBloodMoon;
      vBs.castleFaction = vBs.castleFaction ?? 'werewolf';
      logs.push({
        id: makeEntryId(),
        category: 'wildlife',
        locationId: victim.location,
        text: `BLACKWOOD LYCANTHROPY! A silver-furred castle werewolf ambushes ${victim.name} in ${locLabel(state, victim.location)} — ${victim.name} fights free bleeding, cursed to shift under full and blood moons!`,
        involvedIds: [victim.id],
      });
    }
  } else if (effNight && currentVamps >= 1 && currentVamps < 3 && rng() < 0.25) {
    const sire = pick(living.filter((t) => t.alive && t.biomeState?.isVampire), rng);
    const sameLocMortals = living.filter(
      (t) =>
        t.alive &&
        t.id !== sire.id &&
        t.location === sire.location &&
        !t.biomeState?.isVampire &&
        !t.biomeState?.isWerewolf &&
        !t.biomeState?.isMonsterHunter &&
        t.weaponId !== 'castle_garlic_censer'
    );
    if (sameLocMortals.length > 0) {
      const victim = pick(sameLocMortals, rng);
      const vBs = ensureBs(victim);
      vBs.isVampire = true;
      vBs.vampireBloodThirst = 0;
      vBs.castleFaction = vBs.castleFaction ?? 'vampire';
      ensureBs(sire).vampireBloodThirst = 0;
      sys.castleSiredCount = (sys.castleSiredCount ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: sire.location,
        text: `NOCTURNAL SIRE! Emerging from the rafters of ${locLabel(state, sire.location)}, Vampire ${sire.name} sinks fangs into ${victim.name} — siring ${victim.name} into the Vampire bloodline!`,
        involvedIds: [sire.id, victim.id],
      });
    }
  } else if (effNight && !bossesOn && currentVamps < 2 && rng() < 0.30) {
    // Dracula's Brides nocturnal encounter
    const mortals = living.filter(
      (t) => t.alive && !t.biomeState?.isVampire && !t.biomeState?.isWerewolf && !t.biomeState?.isMonsterHunter
    );
    if (mortals.length > 0) {
      const victim = pick(mortals, rng);
      const vBs = ensureBs(victim);
      vBs.isVampire = true;
      vBs.vampireBloodThirst = 0;
      vBs.castleFaction = vBs.castleFaction ?? 'vampire';
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: victim.location,
        text: `DRACULA’S BRIDES! Pale silk-clad Brides drift through the candlelight of ${locLabel(state, victim.location)} and bite ${victim.name}, cursing ${getPronouns(victim).obj} with Vampirism!`,
        involvedIds: [victim.id],
      });
    }
  }

  // --- G. Midnight Phantom Organ Toll (Atmospheric Castle Twist) ---
  if (effNight && rng() < 0.20) {
    const listener = pick(living.filter((t) => t.alive), rng);
    if (listener) {
      const secretLoc = pick(ALL_LOCATIONS.filter((l) => l !== listener.location), rng);
      listener.location = secretLoc;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: secretLoc,
        text: `MIDNIGHT PHANTOM ORGAN! Booming pipe-organ chords shake the Grand Belfry, swinging open a hidden bookcase passage that leads ${listener.name} straight into ${locLabel(state, secretLoc)}!`,
        involvedIds: [listener.id],
      });
    }
  }
}

// ============================================================================
// 4. ELDRITCH HARBOR OF INNSMOUTH (LOVECRAFT) PHASE ENGINE
// ============================================================================
function processLovecraftPhaseTick(
  state: EngineState,
  isNight: boolean,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTribute: GothicEldritchKillCallback,
  injureTribute: GothicEldritchInjureCallback
): void {
  const sys = state.biomeSystemState;
  if (!sys) return;
  const living = getLiving(state);
  if (living.length === 0) return;

  if (!sys.eldritchPortals) sys.eldritchPortals = [];
  const relentless = state.config.lovecraftSanityRate === 'relentless';
  const awakeningOn = state.config.lovecraftAwakeningEnabled !== false;
  const innsmouthOn = state.config.lovecraftInnsmouthLookEnabled !== false;
  const sanityStep = relentless ? 2 : 1;

  // --- A. Promote Miskatonic Investigators & Sync Silver Key ---
  for (const t of living) {
    const bs = ensureBs(t);
    if (!bs.eldritchWorshipper && !bs.isMiskatonicInvestigator && hasElderSignWard(t) && t.int >= 2) {
      bs.isMiskatonicInvestigator = true;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: t.location,
        text: `MISKATONIC INVESTIGATOR! Carrying an Elder-Sign ward against the green harbor mist, ${t.name} steadies ${getPronouns(t).poss} mind to seal Eldritch Portals and banish cosmic horrors!`,
        involvedIds: [t.id],
      });
    }
  }

  // --- B. The Silver Key Mythic Relic Discovery ---
  if (!sys.eldritchSilverKeyHolderId && rng() < 0.16) {
    const finder = pick(living.filter((t) => t.alive && !t.biomeState?.eldritchWorshipper), rng);
    if (finder) {
      ensureBs(finder).hasSilverKey = true;
      ensureBs(finder).isMiskatonicInvestigator = true;
      sys.eldritchSilverKeyHolderId = finder.id;
      logs.push({
        id: makeEntryId(),
        category: 'supply',
        locationId: finder.location,
        text: `MYTHIC RELIC FOUND: THE SILVER KEY! Inside a barnacled sea-chest in ${locLabel(state, finder.location)}, ${finder.name} uncovers the gleaming Silver Key — warding off Non-Euclidean Drift, sealing Eldritch Portals, and offering one dreamland escape from death!`,
        involvedIds: [finder.id],
      });
    }
  }

  // --- C. Named Forbidden Tomes & Multi-Step Sanity Descent (Fixed instant-flip!) ---
  if (rng() < 0.52) {
    const candidates = living.filter((t) => t.alive && (t.biomeState?.forbiddenTomes ?? 0) < 4);
    if (candidates.length > 0) {
      const reader = pick(candidates, rng);
      const bs = ensureBs(reader);
      const readSet = new Set(bs.eldritchTomeTitles ?? []);
      const unread = NAMED_GRIMOIRES.filter((g) => !readSet.has(g.title));
      const grimoire = unread.length > 0 ? pick(unread, rng) : pick(NAMED_GRIMOIRES, rng);

      bs.forbiddenTomes = (bs.forbiddenTomes ?? 0) + 1;
      bs.eldritchTomeTitles = [...readSet, grimoire.title];
      bs.eldritchSpell = grimoire.spell;
      bs.tindalosMarked = true; // Reading forbidden geometry draws the Hound of Tindalos!
      if (grimoire.title === 'The King in Yellow') {
        bs.kingInYellowMarked = true;
      }

      const warded = hasElderSignWard(reader);
      const sanityGain = warded ? Math.max(1, sanityStep - 1) : sanityStep;
      reader.insanityPoints = (reader.insanityPoints ?? 0) + sanityGain;
      if (awakeningOn) {
        sys.eldritchAwakening = Math.min(100, (sys.eldritchAwakening ?? 0) + (relentless ? 5 : 2));
      }
      const thresh = Math.max(3, reader.insanityThreshold || 4);
      const stageLabel =
        reader.insanityPoints >= thresh
          ? 'MIND SHATTERED'
          : reader.insanityPoints >= thresh - 1
          ? 'Sanity Fractured'
          : 'Sanity Shaken';

      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: reader.location,
        text: `FORBIDDEN TOME (${stageLabel}): ${reader.name} deciphers ${grimoire.title} in ${locLabel(state, reader.location)}, learning ${grimoire.spell} (${grimoire.summary}) while angular shadows stir in the corners!`,
        involvedIds: [reader.id],
      });

      // Only convert to Old One Cultist once sanity actually reaches the threshold (multi-step descent!)
      if (reader.insanityPoints >= thresh && !bs.eldritchWorshipper) {
        bs.eldritchWorshipper = true;
        bs.isMiskatonicInvestigator = false;
        if (!sys.eldritchPortals.includes(reader.location)) {
          sys.eldritchPortals.push(reader.location);
        }
        if (awakeningOn) {
          sys.eldritchAwakening = Math.min(100, (sys.eldritchAwakening ?? 0) + 18);
        }
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: reader.location,
          text: `ELDRITCH RIFT TORN OPEN! Driven past the brink of reason, ${reader.name} pledges allegiance to the Old Ones and tears open a writhing Eldritch Portal in ${locLabel(state, reader.location)} (Cosmic Awakening ${sys.eldritchAwakening ?? 0}%)!`,
          involvedIds: [reader.id],
        });
      }
    }
  }

  // --- D. Active Eldritch Portals: Sanity Drain, Dimensional Ambushes & Sealing Rituals ---
  if (sys.eldritchPortals.length > 0) {
    // 1. Advance Cosmic Awakening based on open portals
    if (awakeningOn) {
      sys.eldritchAwakening = Math.min(
        100,
        (sys.eldritchAwakening ?? 0) + sys.eldritchPortals.length * (relentless ? 7 : 4)
      );
    }

    // 2. Portal Sealing Ritual by Miskatonic Investigators
    const sealers = living.filter(
      (t) =>
        t.alive &&
        !t.biomeState?.eldritchWorshipper &&
        (t.biomeState?.isMiskatonicInvestigator || t.biomeState?.hasSilverKey) &&
        sys.eldritchPortals!.includes(t.location)
    );
    if (sealers.length > 0 && rng() < 0.34) {
      const sealer = pick(sealers, rng);
      const sealedLoc = sealer.location;
      sys.eldritchPortals = sys.eldritchPortals.filter((l) => l !== sealedLoc);
      sys.eldritchPortalsSealed = (sys.eldritchPortalsSealed ?? 0) + 1;
      if (awakeningOn) {
        sys.eldritchAwakening = Math.max(0, (sys.eldritchAwakening ?? 0) - 12);
      }
      sealer.insanityPoints = Math.max(0, (sealer.insanityPoints ?? 0) - 1);
      sealer.spotlightPopularityBonus += 3;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: sealedLoc,
        text: `ELDRITCH PORTAL SEALED! Tracing a radiant Elder Sign across the wet flagstones of ${locLabel(state, sealedLoc)}, Miskatonic Investigator ${sealer.name} slams the cosmic rift shut (Cosmic Awakening reduced to ${sys.eldritchAwakening ?? 0}%)!`,
        involvedIds: [sealer.id],
      });
    }

    // 3. Ongoing Sector Sanity Drain & Dimensional Ambushes from remaining open portals
    for (const portalLoc of sys.eldritchPortals) {
      const inRift = living.filter(
        (t) => t.alive && t.location === portalLoc && !t.biomeState?.eldritchWorshipper
      );
      if (inRift.length === 0) continue;

      for (const t of inRift) {
        if (!hasElderSignWard(t) && rng() < (relentless ? 0.65 : 0.38)) {
          t.insanityPoints = (t.insanityPoints ?? 0) + 1;
          const thresh = Math.max(3, t.insanityThreshold || 4);
          if (t.insanityPoints >= thresh && !t.biomeState?.eldritchWorshipper) {
            ensureBs(t).eldritchWorshipper = true;
            ensureBs(t).isMiskatonicInvestigator = false;
            logs.push({
              id: makeEntryId(),
              category: 'arena',
              locationId: portalLoc,
              text: `CONSUMED BY THE RIFT! Whispering geometry from the Eldritch Portal in ${locLabel(state, portalLoc)} breaks ${t.name}’s mind — ${t.name} kneels as an Old One Cultist!`,
              involvedIds: [t.id],
            });
          }
        }
      }

      // Dimensional Ambush (Nightgaunt / Byakhee)
      if (rng() < 0.30) {
        const prey = pick(inRift, rng);
        const horror = rng() < 0.5 ? 'faceless Nightgaunt' : 'winged Byakhee';
        if (hasElderSignWard(prey) || prey.str + prey.dex >= 6) {
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: portalLoc,
            text: `DIMENSIONAL RIFT AMBUSH! A ${horror} swoops out of the Eldritch Portal in ${locLabel(state, portalLoc)}, but ${prey.name} drives the cosmic horror back through the shimmering tear!`,
            involvedIds: [prey.id],
          });
        } else if (rng() < 0.25) {
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: portalLoc,
            text: `SNATCHED THROUGH THE RIFT! A ${horror} bursts from the Eldritch Portal in ${locLabel(state, portalLoc)} and drags ${prey.name} screaming into the star-filled void!`,
            involvedIds: [prey.id],
          });
          killTribute(prey, `dragged into an Eldritch Portal by a ${horror}`, null, logs);
        } else {
          injureTribute(prey, 'laceration', `a ${horror}`, logs);
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: portalLoc,
            text: `A ${horror} lunges out of the open Eldritch Portal in ${locLabel(state, portalLoc)}, raking ${prey.name} with freezing talons before vanishing!`,
            involvedIds: [prey.id],
          });
        }
      }
    }
  }

  // --- E. Cult of the Old Ones: Midnight Rituals & Cult Auto-Alliance ---
  const cultists = living.filter((t) => t.alive && t.biomeState?.eldritchWorshipper);
  if (cultists.length >= 2 && state.config.lovecraftCultAutoWinEnabled) {
    const cultTeamId = 'faction_esoteric_order_dagon';
    const leader = [...cultists].sort((a, b) => b.int - a.int || b.cha - a.cha)[0];
    const needsSync = cultists.some((c) => c.teamId !== cultTeamId);
    if (needsSync) {
      // Remove cultists from old teams
      for (const c of cultists) {
        if (c.teamId && c.teamId !== cultTeamId && state.teams[c.teamId]) {
          state.teams[c.teamId].memberIds = state.teams[c.teamId].memberIds.filter((id) => id !== c.id);
          if (state.teams[c.teamId].memberIds.length < 2) {
            for (const remId of state.teams[c.teamId].memberIds) {
              if (state.tributes[remId]) state.tributes[remId].teamId = null;
            }
            delete state.teams[c.teamId];
          }
        }
        c.teamId = cultTeamId;
      }
      state.teams[cultTeamId] = {
        id: cultTeamId,
        leaderId: leader.id,
        memberIds: cultists.map((c) => c.id),
        location: leader.location,
        trap: null,
        orgyOccurred: false,
      };
      logs.push({
        id: makeEntryId(),
        category: 'social',
        locationId: leader.location,
        text: `ESOTERIC ORDER OF DAGON! Bound by shared visions of R’lyeh, Old One Cultists (${cultists.map((c) => c.name).join(', ')}) unite into a single fanatical cult!`,
        involvedIds: cultists.map((c) => c.id),
      });
    }
  }
  if (cultists.length > 0 && isNight && rng() < 0.48) {
    const cultist = pick(cultists, rng);
    if (awakeningOn) {
      sys.eldritchAwakening = Math.min(100, (sys.eldritchAwakening ?? 0) + 14);
    }
    const openedNew = !sys.eldritchPortals.includes(cultist.location) && rng() < 0.48;
    if (openedNew) {
      sys.eldritchPortals.push(cultist.location);
    }
    logs.push({
      id: makeEntryId(),
      category: 'arena',
      locationId: cultist.location,
      text: `MIDNIGHT CHANT OF R'LYEH! Cultist ${cultist.name} leads a guttural ritual in ${locLabel(state, cultist.location)}${openedNew ? ', tearing open a fresh Eldritch Portal' : ''} (Cosmic Awakening ${sys.eldritchAwakening ?? 0}%)!`,
      involvedIds: [cultist.id],
    });

    // Cultist Proselytizing (stronger when Cult Auto-Win mode is enabled)
    if (rng() < (state.config.lovecraftCultAutoWinEnabled ? 0.55 : 0.25)) {
      const recruit = living.find(
        (o) =>
          o.alive &&
          o.id !== cultist.id &&
          o.location === cultist.location &&
          !o.biomeState?.eldritchWorshipper &&
          !hasElderSignWard(o)
      );
      if (recruit) {
        recruit.insanityPoints = (recruit.insanityPoints ?? 0) + 2;
        const thresh = Math.max(3, recruit.insanityThreshold || 4);
        if (recruit.insanityPoints >= thresh) {
          ensureBs(recruit).eldritchWorshipper = true;
          ensureBs(recruit).isMiskatonicInvestigator = false;
          logs.push({
            id: makeEntryId(),
            category: 'social',
            locationId: cultist.location,
            text: `CULT INDOCTRINATION! Drawn into ${cultist.name}’s hypnotic chant in ${locLabel(state, cultist.location)}, ${recruit.name} surrenders ${getPronouns(recruit).poss} sanity and joins the Cult of the Old Ones!`,
            involvedIds: [cultist.id, recruit.id],
          });
        }
      }
    }
  }

  // --- F. The Innsmouth Look (3-Stage Deep-One Hybridization) ---
  if (innsmouthOn && rng() < 0.26) {
    const coastalTributes = living.filter(
      (t) =>
        t.alive &&
        (t.location === 'lake' || t.location === 'field') &&
        (t.biomeState?.innsmouthLookStage ?? 0) < 3
    );
    if (coastalTributes.length > 0) {
      const target = pick(coastalTributes, rng);
      const bs = ensureBs(target);
      const nextStage = (bs.innsmouthLookStage ?? 0) + 1;
      bs.innsmouthLookStage = nextStage;
      if (nextStage === 1) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: target.location,
          text: `THE INNSMOUTH LOOK (Stage 1/3): After breathing the salt-rot of ${locLabel(state, target.location)} and foraging tainted tidal mussels, ${target.name} develops an unblinking, glassy Innsmouth stare.`,
          involvedIds: [target.id],
        });
      } else if (nextStage === 2) {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: target.location,
          text: `THE INNSMOUTH LOOK (Stage 2/3): Pale ridged gill-slits open along ${target.name}’s neck in ${locLabel(state, target.location)} — other tributes recoil in unease as the black surf calls ${getPronouns(target).obj} home.`,
          involvedIds: [target.id],
        });
      } else {
        logs.push({
          id: makeEntryId(),
          category: 'arena',
          locationId: target.location,
          text: `DEEP-ONE HYBRID (Stage 3/3)! ${target.name}’s transformation completes at ${locLabel(state, target.location)} — gaining amphibious immunity to water hazards and truce with Father Dagon!`,
          involvedIds: [target.id],
        });
      }
    }
  }

  // --- G. The King in Yellow Memetic Spread ---
  const yellowMarked = living.filter((t) => t.alive && t.biomeState?.kingInYellowMarked);
  if (yellowMarked.length > 0 && rng() < 0.28) {
    const carrier = pick(yellowMarked, rng);
    const bystander = living.find(
      (o) =>
        o.alive &&
        o.id !== carrier.id &&
        o.location === carrier.location &&
        !o.biomeState?.kingInYellowMarked &&
        !hasElderSignWard(o)
    );
    if (bystander) {
      bystander.insanityPoints = (bystander.insanityPoints ?? 0) + 1;
      ensureBs(bystander).kingInYellowMarked = true;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: carrier.location,
        text: `THE YELLOW SIGN SPREADS! ${carrier.name} mutters lines from Act II of The King in Yellow in ${locLabel(state, carrier.location)}, infecting ${bystander.name} with creeping Carcosa visions!`,
        involvedIds: [carrier.id, bystander.id],
      });
    }
  }

  // --- H. Cosmic Awakening Reality Warps (35% Drift, 65% Hallucinations, 100% Star-Spawn!) ---
  const aw = sys.eldritchAwakening ?? 0;
  if (awakeningOn && aw >= 35 && rng() < 0.34) {
    const drifters = living.filter((t) => t.alive && !t.biomeState?.hasSilverKey);
    if (drifters.length > 0) {
      const drifter = pick(drifters, rng);
      const otherLocs = ALL_LOCATIONS.filter((l) => l !== drifter.location);
      const dest = pick(otherLocs, rng);
      const fromName = locLabel(state, drifter.location);
      drifter.location = dest;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: dest,
        text: `NON-EUCLIDEAN DRIFT! Turning a sharp alley corner in ${fromName}, ${drifter.name} steps across impossible geometry and emerges disoriented in ${locLabel(state, dest)}!`,
        involvedIds: [drifter.id],
      });
    }
  }
  if (awakeningOn && aw >= 65 && rng() < 0.30) {
    const unwarded = living.filter(
      (t) => t.alive && !t.biomeState?.eldritchWorshipper && !hasElderSignWard(t)
    );
    if (unwarded.length > 0) {
      const panicker = pick(unwarded, rng);
      panicker.insanityPoints = (panicker.insanityPoints ?? 0) + 1;
      logs.push({
        id: makeEntryId(),
        category: 'arena',
        locationId: panicker.location,
        text: `MASS HALLUCINATION! Green starlight bends across ${locLabel(state, panicker.location)} — ${panicker.name} briefly mistakes shadows and allies alike for gilled Deep Ones, losing ${getPronouns(panicker).poss} nerve!`,
        involvedIds: [panicker.id],
      });
    }
  }
  if (
    awakeningOn &&
    !sys.eldritchStarSpawnManifested &&
    (aw >= 100 || sys.eldritchPortals.length >= 3 || (state.isBloodMoon && aw >= 70))
  ) {
    sys.eldritchStarSpawnManifested = true;
    sys.eldritchStarSpawnAlive = true;
    sys.eldritchStarSpawnHp = 5;
    sys.eldritchStarSpawnLocation = 'lake';
    logs.push({
      id: makeEntryId(),
      category: 'gamemaker',
      locationId: 'lake',
      text: `THE STARS ARE RIGHT! Green lightning splits the harbor sky above Devil’s Reef Cove as the colossal, bat-winged STAR-SPAWN OF R’LYEH rises from the boiling abyss!`,
    });
  }

  // --- I. NAMED COSMIC HORROR BOSSES ---
  // 1. FATHER DAGON (Deep-One Sovereign — Lake/Field, Spares Stage-3 Hybrids & Cultists)
  if (sys.eldritchDagonAlive && rng() < (state.isThunderstormPhase || isNight ? 0.36 : 0.20)) {
    const dagonLoc: LocationId = rng() < 0.6 ? 'lake' : 'field';
    sys.eldritchDagonLocation = dagonLoc;
    const present = living.filter(
      (t) =>
        t.alive &&
        t.location === dagonLoc &&
        !t.biomeState?.eldritchWorshipper &&
        (t.biomeState?.innsmouthLookStage ?? 0) < 3
    );
    if (present.length > 0) {
      const target = pick(present, rng);
      const tRoll =
        target.str * 0.9 +
        target.dex * 0.6 +
        (hasEldritchCounterGear(target) ? 2.4 : 0) +
        (target.weaponId === 'lovecraft_riot_shotgun' ? 2.0 : 0) +
        (target.biomeState?.isMiskatonicInvestigator ? 2.0 : 0) +
        rng() * 3.2;
      const dagonRoll = (state.isThunderstormPhase ? 9.4 : 8.0) + rng() * 2.8;
      if (tRoll >= dagonRoll) {
        const dmg = target.weaponId === 'lovecraft_dynamite' ? 2 : 1;
        sys.eldritchDagonHp = Math.max(0, (sys.eldritchDagonHp ?? 4) - dmg);
        if (sys.eldritchDagonHp <= 0) {
          sys.eldritchDagonAlive = false;
          sys.eldritchDagonLocation = null;
          sys.eldritchDagonSlayerName = target.name;
          target.spotlightPopularityBonus += 4;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: dagonLoc,
            text: `FATHER DAGON BANISHED! Standing firm against the boiling surf in ${locLabel(state, dagonLoc)}, ${target.name} blasts Father Dagon back into the sunken trenches of Devil’s Reef!`,
            involvedIds: [target.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: dagonLoc,
            text: `${target.name} wounds the towering Deep-One Sovereign Father Dagon (${sys.eldritchDagonHp}/4 HP) in ${locLabel(state, dagonLoc)}, driving the scaled titan beneath the waves!`,
            involvedIds: [target.id],
          });
        }
      } else if (dagonRoll - tRoll >= 2.8 && rng() < 0.45) {
        sys.eldritchDagonKills = (sys.eldritchDagonKills ?? 0) + 1;
        sys.eldritchDagonKilledNames = [...(sys.eldritchDagonKilledNames ?? []), target.name];
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: dagonLoc,
          text: `TITAN OF DEVIL'S REEF! Rising colossal from the black tide in ${locLabel(state, dagonLoc)}, Father Dagon drags ${target.name} down into the abyssal cove!`,
          involvedIds: [target.id],
        });
        killTribute(target, 'dragged into the abyss by Father Dagon', null, logs);
      } else {
        injureTribute(target, 'laceration', 'Father Dagon', logs);
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: dagonLoc,
          text: `Father Dagon lunges across the slick stones of ${locLabel(state, dagonLoc)}, raking ${target.name} with barnacled claws before ${target.name} scrambles uphill!`,
          involvedIds: [target.id],
        });
      }
    }
  }

  // 2. PROTOPLASMIC SHOGGOTH ("Tekeli-li!" — Resists mundane blades, weak to Dynamite/Fire/Arcane)
  if (sys.eldritchShoggothAlive && rng() < 0.28) {
    const shogLoc: LocationId = rng() < 0.55 ? 'forest' : 'field';
    sys.eldritchShoggothLocation = shogLoc;
    const present = living.filter((t) => t.alive && t.location === shogLoc);
    if (present.length > 0) {
      const target = pick(present, rng);
      const hasBurnOrArcane = hasEldritchCounterGear(target);
      if (hasBurnOrArcane && rng() < 0.68) {
        const dmg = target.weaponId === 'lovecraft_dynamite' ? 2 : 1;
        sys.eldritchShoggothHp = Math.max(0, (sys.eldritchShoggothHp ?? 4) - dmg);
        if (sys.eldritchShoggothHp <= 0) {
          sys.eldritchShoggothAlive = false;
          sys.eldritchShoggothLocation = null;
          sys.eldritchShoggothSlayerName = target.name;
          target.spotlightPopularityBonus += 4;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: shogLoc,
            text: `SHOGGOTH VAPORIZED! Blasting the shrieking Protoplasmic Shoggoth with ${target.weaponId === 'lovecraft_dynamite' ? 'Whaler’s Blasting-Dynamite' : 'searing eldritch fire'} in ${locLabel(state, shogLoc)}, ${target.name} halts its regeneration and destroys the nightmare mass!`,
            involvedIds: [target.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: shogLoc,
            text: `"TEKELI-LI!" ${target.name} blasts the rolling Protoplasmic Shoggoth in ${locLabel(state, shogLoc)} (${sys.eldritchShoggothHp}/4 HP), searing its bubbling flesh back into the pines!`,
            involvedIds: [target.id],
          });
        }
      } else {
        // Mundane weapons struggle — Shoggoth regenerates!
        if ((sys.eldritchShoggothHp ?? 4) < 4) {
          sys.eldritchShoggothHp = Math.min(4, (sys.eldritchShoggothHp ?? 4) + 1);
        }
        if (rng() < 0.28) {
          sys.eldritchShoggothKills = (sys.eldritchShoggothKills ?? 0) + 1;
          sys.eldritchShoggothKilledNames = [...(sys.eldritchShoggothKilledNames ?? []), target.name];
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: shogLoc,
            text: `"TEKELI-LI!" Mundane blows vanish harmlessly into black ooze as the Protoplasmic Shoggoth engulfs and absorbs ${target.name} in ${locLabel(state, shogLoc)}!`,
            involvedIds: [target.id],
          });
          killTribute(target, 'absorbed by the Protoplasmic Shoggoth', null, logs);
        } else {
          injureTribute(target, 'blunt', 'the Protoplasmic Shoggoth', logs);
          logs.push({
            id: makeEntryId(),
            category: 'wildlife',
            locationId: shogLoc,
            text: `The many-eyed Protoplasmic Shoggoth surges down ${locLabel(state, shogLoc)}, shrugging off ordinary strikes and battering ${target.name} before ${target.name} vaults clear!`,
            involvedIds: [target.id],
          });
        }
      }
    }
  }

  // 3. THE HOUND OF TINDALOS (Hunts Forbidden Tome readers from sharp indoor corners!)
  if (sys.eldritchTindalosAlive) {
    const markedPrey = living.filter((t) => t.alive && t.biomeState?.tindalosMarked);
    if (markedPrey.length > 0 && rng() < 0.32) {
      const prey = pick(markedPrey, rng);
      sys.eldritchTindalosTargetId = prey.id;
      sys.eldritchTindalosLocation = prey.location;
      const inSharpAngles = prey.location === 'cornucopia' || prey.location === 'field';
      const houndRoll = (inSharpAngles ? 8.8 : 7.0) + rng() * 2.5;
      const preyRoll =
        prey.dex * 0.9 +
        prey.int * 0.7 +
        (hasElderSignWard(prey) ? 2.8 : 0) +
        (hasEldritchCounterGear(prey) ? 2.0 : 0) +
        rng() * 3.0;

      if (preyRoll >= houndRoll) {
        sys.eldritchTindalosHp = Math.max(0, (sys.eldritchTindalosHp ?? 3) - 1);
        if (sys.eldritchTindalosHp <= 0) {
          sys.eldritchTindalosAlive = false;
          sys.eldritchTindalosLocation = null;
          sys.eldritchTindalosSlayerName = prey.name;
          ensureBs(prey).tindalosMarked = false;
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: prey.location,
            text: `HOUND OF TINDALOS BANISHED! Blasting the angular corner-stalker as it bleeds blue smoke out of the walls of ${locLabel(state, prey.location)}, ${prey.name} severs the Hound of Tindalos’s hunt!`,
            involvedIds: [prey.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: prey.location,
            text: `BLUE SMOKE IN THE CORNERS! The Hound of Tindalos materializes out of a sharp angle in ${locLabel(state, prey.location)} to hunt tome-reader ${prey.name}, who wounds the dimensional beast (${sys.eldritchTindalosHp}/3 HP) and flees!`,
            involvedIds: [prey.id],
          });
        }
      } else if (houndRoll - preyRoll >= 2.6 && rng() < 0.44) {
        sys.eldritchTindalosKills = (sys.eldritchTindalosKills ?? 0) + 1;
        sys.eldritchTindalosKilledNames = [...(sys.eldritchTindalosKilledNames ?? []), prey.name];
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: prey.location,
          text: `HUNTED THROUGH TIME! Lunging straight out of a sharp doorway angle in ${locLabel(state, prey.location)}, the Hound of Tindalos drains ${prey.name} in a haze of foul blue ichor!`,
          involvedIds: [prey.id],
        });
        killTribute(prey, 'hunted down through sharp corners by the Hound of Tindalos', null, logs);
      } else {
        injureTribute(prey, 'laceration', 'the Hound of Tindalos', logs);
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: prey.location,
          text: `Tracking ${prey.name}’s forbidden tome reading, the Hound of Tindalos bursts from a corner in ${locLabel(state, prey.location)} and slashes ${prey.name} before fading into blue mist!`,
          involvedIds: [prey.id],
        });
      }
    }
  }

  // 4. STAR-SPAWN OF R'LYEH (Manifested at 100% Cosmic Awakening!)
  if (sys.eldritchStarSpawnAlive && rng() < 0.65) {
    const ssLoc = pick(ALL_LOCATIONS, rng);
    sys.eldritchStarSpawnLocation = ssLoc;
    const targets = living.filter(
      (t) => t.alive && t.location === ssLoc && !t.biomeState?.eldritchWorshipper
    );
    const chosen = targets.length > 0 ? pick(targets, rng) : living.find((t) => t.alive && !t.biomeState?.eldritchWorshipper);
    if (chosen) {
      sys.eldritchStarSpawnLocation = chosen.location;
      const counter =
        (chosen.biomeState?.isMiskatonicInvestigator ? 3.2 : 0) +
        (hasElderSignWard(chosen) ? 2.4 : 0) +
        (chosen.weaponId === 'lovecraft_dynamite' || chosen.weaponId === 'lovecraft_necronomicon' ? 2.6 : 0);
      const tRoll = chosen.int * 0.9 + chosen.str * 0.7 + counter + rng() * 3.2;
      const ssRoll = 10.4 + rng() * 3.0;
      if (tRoll >= ssRoll) {
        const dmg = chosen.weaponId === 'lovecraft_dynamite' ? 2 : 1;
        sys.eldritchStarSpawnHp = Math.max(0, (sys.eldritchStarSpawnHp ?? 5) - dmg);
        if (sys.eldritchStarSpawnHp <= 0) {
          sys.eldritchStarSpawnAlive = false;
          sys.eldritchStarSpawnLocation = null;
          sys.eldritchStarSpawnSlayerName = chosen.name;
          sys.eldritchAwakening = 40;
          chosen.spotlightPopularityBonus += 6;
          logs.push({
            id: makeEntryId(),
            category: 'gamemaker',
            locationId: chosen.location,
            text: `STAR-SPAWN CAST BACK TO R'LYEH! Against impossible odds in ${locLabel(state, chosen.location)}, ${chosen.name} raises an Elder Sign through blinding emerald lightning and banishes the Star-Spawn of R’lyeh back beneath the sea!`,
            involvedIds: [chosen.id],
          });
        } else {
          logs.push({
            id: makeEntryId(),
            category: 'arena',
            locationId: chosen.location,
            text: `${chosen.name} withstands the maddening gaze of the Star-Spawn of R’lyeh in ${locLabel(state, chosen.location)} and drives it back (${sys.eldritchStarSpawnHp}/5 HP)!`,
            involvedIds: [chosen.id],
          });
        }
      } else if (ssRoll - tRoll >= 2.2 && rng() < 0.58) {
        sys.eldritchStarSpawnKills = (sys.eldritchStarSpawnKills ?? 0) + 1;
        sys.eldritchStarSpawnKilledNames = [...(sys.eldritchStarSpawnKilledNames ?? []), chosen.name];
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: chosen.location,
          text: `COSMIC ANNIHILATION! Towering tentacles of the Star-Spawn of R’lyeh sweep across ${locLabel(state, chosen.location)}, shattering ${chosen.name} in mind and body!`,
          involvedIds: [chosen.id],
        });
        killTribute(chosen, "shattered by the Star-Spawn of R'lyeh", null, logs);
      } else {
        if (!hasElderSignWard(chosen)) {
          chosen.insanityPoints = (chosen.insanityPoints ?? 0) + 1;
        }
        injureTribute(chosen, 'blunt', "the Star-Spawn of R'lyeh", logs);
        logs.push({
          id: makeEntryId(),
          category: 'wildlife',
          locationId: chosen.location,
          text: `Gazing upon the titanic Star-Spawn of R’lyeh in ${locLabel(state, chosen.location)}, ${chosen.name} barely escapes a sweeping tentacle with shattered nerves!`,
          involvedIds: [chosen.id],
        });
      }
    }
  }
}

// ============================================================================
// 5. UNIFIED PHASE TICK DISPATCHER
// ============================================================================
export function processGothicEldritchPhaseTick(
  state: EngineState,
  isNight: boolean,
  dayNumber: number,
  logs: LogEntry[],
  rng: () => number,
  makeEntryId: () => string,
  killTribute: GothicEldritchKillCallback,
  injureTribute: GothicEldritchInjureCallback
): void {
  const biomeId = state.config.arenaThemeId;
  if (biomeId === 'haunted_castle') {
    processHauntedCastlePhaseTick(
      state,
      isNight,
      dayNumber,
      logs,
      rng,
      makeEntryId,
      killTribute,
      injureTribute
    );
  } else if (biomeId === 'lovecraft') {
    processLovecraftPhaseTick(
      state,
      isNight,
      logs,
      rng,
      makeEntryId,
      killTribute,
      injureTribute
    );
  }
}

// ============================================================================
// 6. LIVE ARENA MAP OVERLAY & CLICKABLE BOSS CARDS
// ============================================================================
export function buildGothicEldritchMapOverlay(
  state: EngineState
): BiomeMapOverlayState | null {
  const biomeId = state.config.arenaThemeId;
  if (!isGothicEldritchBiome(biomeId)) return null;
  const sys = state.biomeSystemState ?? {};
  const entities: BiomeMapEntity[] = [];
  const sectorOverlays: Partial<Record<LocationId, BiomeSectorOverlay>> = {};
  const pushBadge = (
    loc: LocationId,
    label: string,
    tone: 'danger' | 'warn' | 'magic' | 'info'
  ) => {
    if (!sectorOverlays[loc]) sectorOverlays[loc] = { badges: [] };
    sectorOverlays[loc]!.badges.push({ label, tone });
  };

  if (biomeId === 'haunted_castle') {
    const living = getLiving(state);
    const vamps = living.filter((t) => t.biomeState?.isVampire).length;
    const wolves = living.filter((t) => t.biomeState?.isWerewolf).length;
    const hunters = living.filter((t) => t.biomeState?.isMonsterHunter).length;
    const coffinLoc = sys.castleDraculaCoffinLoc;
    if (sys.castleDraculaAlive && coffinLoc) {
      pushBadge(coffinLoc, 'Coffin Sanctum', 'danger');
    }

    if (sys.castleDraculaAlive && sys.castleDraculaLocation) {
      const dracCard: BossEntitySnapshot = {
        id: 'boss_count_dracula',
        name: 'Count Dracula',
        title: 'Vampire Lord of Transylvania',
        biomeId: 'haunted_castle',
        accentHex: '#DC2626',
        iconKind: 'villain',
        status: state.isBloodMoon ? 'enraged' : 'active',
        hp: sys.castleDraculaHp ?? 6,
        maxHp: 6,
        kills: sys.castleDraculaKills ?? 0,
        killedNames: sys.castleDraculaKilledNames ?? [],
        locationLabel: locLabel(state, sys.castleDraculaLocation),
        threatLevel: `HP ${sys.castleDraculaHp ?? 6}/6 · NOCTURNAL LORD`,
        traits: [
          'Hunts By Night · Sleeps in Coffin Sanctum By Day',
          'Sires Vampires & Mesmerizes Thralls',
          'Vulnerable to Ashwood Stakes, Silver & Sun-Bombs',
        ],
        loreNote: 'The crimson-cloaked master of the Transylvanian citadel, supercharged beneath Blood Moons.',
      };
      entities.push({
        id: 'castle_dracula',
        name: 'Count Dracula',
        location: sys.castleDraculaLocation,
        colorHex: '#DC2626',
        icon: 'ghost',
        detail: `Vampire Lord (${sys.castleDraculaHp ?? 6}/6 HP)`,
        bossCard: dracCard,
      });
    }

    if (sys.castleFrankensteinAlive && sys.castleFrankensteinLocation) {
      const frankCard: BossEntitySnapshot = {
        id: 'boss_frankenstein_monster',
        name: "Frankenstein's Monster",
        title: 'Lightning-Charged Flesh-Golem',
        biomeId: 'haunted_castle',
        accentHex: '#38BDF8',
        iconKind: 'ogre',
        status: state.isThunderstormPhase ? 'enraged' : 'active',
        hp: sys.castleFrankensteinHp ?? 4,
        maxHp: 4,
        kills: sys.castleFrankensteinKills ?? 0,
        killedNames: sys.castleFrankensteinKilledNames ?? [],
        locationLabel: locLabel(state, sys.castleFrankensteinLocation),
        threatLevel: `HP ${sys.castleFrankensteinHp ?? 4}/4 · TITAN`,
        traits: [
          'Supercharged by Rain & Lightning',
          'Terrified & Repelled by Fire',
          'Spares & Guards Kind Good-Aligned Tributes',
        ],
        loreNote: 'Stitched colossus born of clocktower lightning coils — ferocious when provoked, gentle to those who show mercy.',
      };
      entities.push({
        id: 'castle_frankenstein',
        name: "Frankenstein's Monster",
        location: sys.castleFrankensteinLocation,
        colorHex: '#38BDF8',
        icon: 'giant',
        detail: `Flesh-Golem (${sys.castleFrankensteinHp ?? 4}/4 HP)`,
        bossCard: frankCard,
      });
    }

    if (sys.castleMummyAlive && sys.castleMummyLocation) {
      const mummyCard: BossEntitySnapshot = {
        id: 'boss_crypt_mummy',
        name: 'Imhotep, Crypt Mummy',
        title: 'Cursed Catacomb Guardian',
        biomeId: 'haunted_castle',
        accentHex: '#D97706',
        iconKind: 'villain',
        status: 'active',
        hp: sys.castleMummyHp ?? 3,
        maxHp: 3,
        kills: sys.castleMummyKills ?? 0,
        killedNames: sys.castleMummyKilledNames ?? [],
        locationLabel: locLabel(state, sys.castleMummyLocation),
        threatLevel: `HP ${sys.castleMummyHp ?? 3}/3 · CURSED`,
        traits: [
          'Inflicts Lingering Pharaoh Crypt Curse',
          'Cleansed by Silver Amulet or Holy Water',
          'Highly Vulnerable to Fire & Sun-Bombs',
        ],
        loreNote: 'Ancient bandage-wrapped sorcerer stalking the flooded sarcophagi beneath the castle.',
      };
      entities.push({
        id: 'castle_mummy',
        name: 'Crypt Mummy',
        location: sys.castleMummyLocation,
        colorHex: '#D97706',
        icon: 'ghost',
        detail: `Cursed Undead (${sys.castleMummyHp ?? 3}/3 HP)`,
        bossCard: mummyCard,
      });
    }

    if (sys.castleInvisibleManAlive && sys.castleInvisibleManLocation) {
      const invCard: BossEntitySnapshot = {
        id: 'boss_invisible_man',
        name: 'The Invisible Man',
        title: 'Dr. Griffin · Phantom Stalker',
        biomeId: 'haunted_castle',
        accentHex: '#94A3B8',
        iconKind: 'agent',
        status: 'active',
        hp: sys.castleInvisibleManHp ?? 2,
        maxHp: 2,
        kills: sys.castleInvisibleManKills ?? 0,
        killedNames: sys.castleInvisibleManKilledNames ?? [],
        locationLabel: locLabel(state, sys.castleInvisibleManLocation),
        threatLevel: `HP ${sys.castleInvisibleManHp ?? 2}/2 · STEALTH`,
        traits: [
          'Ambushes & Steals Rations in Fog',
          'Revealed by Rain Footprints, High INT & Hunters',
        ],
        loreNote: 'Unseen madman prowling the candlelit corridors and fog-wrapped battlements.',
      };
      entities.push({
        id: 'castle_invisible_man',
        name: 'Invisible Man',
        location: sys.castleInvisibleManLocation,
        colorHex: '#94A3B8',
        icon: 'ghost',
        detail: `Stealth Stalker (${sys.castleInvisibleManHp ?? 2}/2 HP)`,
        bossCard: invCard,
      });
    }

    return {
      bannerTitle: `Transylvanian Night Watch · Vampires: ${vamps} · Werewolves: ${wolves} · Hunters: ${hunters}${
        state.config.hauntedCastleEternalMidnight ? ' · ETERNAL MIDNIGHT' : ''
      }`,
      bannerDetail:
        'Stake Dracula in his Coffin Sanctum by day, repel Frankenstein’s Monster with fire, wield Silver against Full-Moon Werewolves, and cure cursed allies.',
      entities,
      sectorOverlays,
    };
  }

  // lovecraft
  const portals = sys.eldritchPortals ?? [];
  for (const loc of portals) {
    pushBadge(loc, 'Eldritch Portal', 'magic');
  }
  const aw = sys.eldritchAwakening ?? 0;
  if (aw >= 35) {
    pushBadge('cornucopia', 'Non-Euclidean Drift', 'warn');
  }
  if (sys.eldritchDagonAlive && sys.eldritchDagonLocation) {
    const dagonCard: BossEntitySnapshot = {
      id: 'boss_father_dagon',
      name: 'Father Dagon',
      title: 'Deep-One Sovereign of Devil’s Reef',
      biomeId: 'lovecraft',
      accentHex: '#10B981',
      iconKind: 'kaiju',
      status: state.isThunderstormPhase ? 'enraged' : 'active',
      hp: sys.eldritchDagonHp ?? 4,
      maxHp: 4,
      kills: sys.eldritchDagonKills ?? 0,
      killedNames: sys.eldritchDagonKilledNames ?? [],
      locationLabel: locLabel(state, sys.eldritchDagonLocation),
      threatLevel: `HP ${sys.eldritchDagonHp ?? 4}/4 · ABYSSAL SOVEREIGN`,
      traits: [
        'Empowered by Coastal Rain & Night Tides',
        'Spares Cultists & Stage-3 Deep-One Hybrids',
        'Vulnerable to Dynamite, Shotguns & Elder Wards',
      ],
      loreNote: 'Colossal gilled deity rising from Devil’s Reef to claim Innsmouth for the sunken city.',
    };
    entities.push({
      id: 'lovecraft_dagon',
      name: 'Father Dagon',
      location: sys.eldritchDagonLocation,
      colorHex: '#10B981',
      icon: 'beast',
      detail: `Deep-One Sovereign (${sys.eldritchDagonHp ?? 4}/4 HP)`,
      bossCard: dagonCard,
    });
  }

  if (sys.eldritchShoggothAlive && sys.eldritchShoggothLocation) {
    const shogCard: BossEntitySnapshot = {
      id: 'boss_shoggoth',
      name: 'Protoplasmic Shoggoth',
      title: 'Many-Eyed Abyssal Horror ("Tekeli-li!")',
      biomeId: 'lovecraft',
      accentHex: '#84CC16',
      iconKind: 'flood',
      status: 'active',
      hp: sys.eldritchShoggothHp ?? 4,
      maxHp: 4,
      kills: sys.eldritchShoggothKills ?? 0,
      killedNames: sys.eldritchShoggothKilledNames ?? [],
      locationLabel: locLabel(state, sys.eldritchShoggothLocation),
      threatLevel: `HP ${sys.eldritchShoggothHp ?? 4}/4 · REGENERATING`,
      traits: [
        'Shrugs Off Mundane Blades & Bullets',
        'Regenerates Unless Blasted w/ Dynamite or Fire',
      ],
      loreNote: 'A rolling protoplasmic nightmare sprouting glowing eyes and maws across the misty harbor.',
    };
    entities.push({
      id: 'lovecraft_shoggoth',
      name: 'Shoggoth',
      location: sys.eldritchShoggothLocation,
      colorHex: '#84CC16',
      icon: 'flood',
      detail: `Protoplasmic Mass (${sys.eldritchShoggothHp ?? 4}/4 HP)`,
      bossCard: shogCard,
    });
  }

  if (sys.eldritchTindalosAlive && sys.eldritchTindalosLocation) {
    const tindCard: BossEntitySnapshot = {
      id: 'boss_hound_tindalos',
      name: 'Hound of Tindalos',
      title: 'Angular Time-Rift Stalker',
      biomeId: 'lovecraft',
      accentHex: '#A855F7',
      iconKind: 'mutt',
      status: 'active',
      hp: sys.eldritchTindalosHp ?? 3,
      maxHp: 3,
      kills: sys.eldritchTindalosKills ?? 0,
      killedNames: sys.eldritchTindalosKilledNames ?? [],
      locationLabel: locLabel(state, sys.eldritchTindalosLocation),
      threatLevel: `HP ${sys.eldritchTindalosHp ?? 3}/3 · DIMENSION HUNTER`,
      traits: [
        'Tracks Readers of Forbidden Tomes',
        'Lunges Out of Sharp Indoor Corners',
        'Repelled by Elder Signs & Silver Key',
      ],
      loreNote: 'Lean, blue-smoking dimensional predator drawn whenever mortals tamper with forbidden geometry.',
    };
    entities.push({
      id: 'lovecraft_tindalos',
      name: 'Hound of Tindalos',
      location: sys.eldritchTindalosLocation,
      colorHex: '#A855F7',
      icon: 'beast',
      detail: `Corner Stalker (${sys.eldritchTindalosHp ?? 3}/3 HP)`,
      bossCard: tindCard,
    });
  }

  if (sys.eldritchStarSpawnAlive && sys.eldritchStarSpawnLocation) {
    const ssCard: BossEntitySnapshot = {
      id: 'boss_star_spawn',
      name: "Star-Spawn of R'lyeh",
      title: 'Awakened Herald of the Great Old One',
      biomeId: 'lovecraft',
      accentHex: '#2DD4BF',
      iconKind: 'kaiju',
      status: 'enraged',
      hp: sys.eldritchStarSpawnHp ?? 5,
      maxHp: 5,
      kills: sys.eldritchStarSpawnKills ?? 0,
      killedNames: sys.eldritchStarSpawnKilledNames ?? [],
      locationLabel: locLabel(state, sys.eldritchStarSpawnLocation),
      threatLevel: `HP ${sys.eldritchStarSpawnHp ?? 5}/5 · COSMIC APEX`,
      traits: [
        'Manifested When The Stars Are Right (100%)',
        'Shatters Unwarded Minds on Sight',
        'Banished Only by Elder Signs & Heavy Ordnance',
      ],
      loreNote: 'A mountain-sized bat-winged horror risen from sunken R’lyeh to claim Innsmouth Harbor.',
    };
    entities.push({
      id: 'lovecraft_star_spawn',
      name: "Star-Spawn of R'lyeh",
      location: sys.eldritchStarSpawnLocation,
      colorHex: '#2DD4BF',
      icon: 'giant',
      detail: `Awakened Titan (${sys.eldritchStarSpawnHp ?? 5}/5 HP)`,
      bossCard: ssCard,
    });
  }

  const living = getLiving(state);
  const cultCount = living.filter((t) => t.biomeState?.eldritchWorshipper).length;
  const invCount = living.filter((t) => t.biomeState?.isMiskatonicInvestigator).length;
  return {
    bannerTitle: `Cosmic Awakening: ${aw}% · Portals: ${portals.length} · Cultists: ${cultCount} · Investigators: ${invCount}`,
    bannerDetail:
      'Open Eldritch Portals drain sanity & raise Awakening (35% Drift · 65% Hallucinations · 100% Star-Spawn). Investigators with Elder Signs or the Silver Key can seal rifts.',
    entities,
    sectorOverlays,
  };
}
