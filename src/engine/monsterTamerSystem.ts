import {
  ARMORS,
  CaptureOrbInventory,
  CaptureOrbTier,
  EngineState,
  LocationId,
  LogEntry,
  MonsterHistoryEntry,
  OwnedMonster,
  TributeState,
  WEAPONS,
  WeatherType,
} from './types';
import {
  DARK_MONSTER_CATALOG,
  DarkMonsterSpecies,
  generateMonsterDownedMessage,
  generateMonsterElementWoundMessage,
  generateMonsterTrainerKillMessage,
  getDualElementMatchup,
  getInitialMovesForSpecies,
  getMonsterById,
  getMonsterHarvestYield,
  getMonsterStageName,
  getSectorElementResonance,
  getSpeciesMovePool,
  getTributeElementAffinity,
  getWeatherElementResonance,
  learnNewMovesForMonster,
  LEGENDARY_MONSTERS,
  MonsterElement,
  MonsterRarity,
  pickMonsterCombatMove,
  RARITY_CATCH_DIFFICULTY,
  RARITY_POWER_MULTIPLIER,
} from './monsterTamerCatalog';
import {
  addWaterToTribute,
  distributeMeatLbsToParty,
} from './injuriesAndNeeds';

export const MAX_MONSTER_PARTY_SIZE = 6;

export interface CaptureOrbDef {
  tier: CaptureOrbTier;
  name: string;
  shortName: string;
  catchMultiplier: number;
  description: string;
}

export const CAPTURE_ORB_DEFS: Record<CaptureOrbTier, CaptureOrbDef> = {
  snare: {
    tier: 'snare',
    name: 'Iron Snare Orb',
    shortName: 'Snare Orb',
    catchMultiplier: 1.0,
    description: 'Standard iron containment orb. Reliable on Common and weakened Uncommon wild beasts.',
  },
  dread: {
    tier: 'dread',
    name: 'Dread-Lock Orb',
    shortName: 'Dread Orb',
    catchMultiplier: 1.85,
    description: 'Reinforced magnetic-clamp orb built for Uncommon, Rare, and ferocious Apex monsters.',
  },
  apex: {
    tier: 'apex',
    name: 'Apex Vault Orb',
    shortName: 'Apex Orb',
    catchMultiplier: 3.6,
    description: 'Heavy-containment obsidian vault orb prized for pinning down Apex titans and Legendaries.',
  },
};

export interface GymLeaderDef {
  id: string;
  name: string;
  title: string;
  badgeName: string;
  location: LocationId;
  specialtyElement: MonsterElement | null; // null = varied multi-type Apex "Red" Champion
  isApexChampion?: boolean;
  difficultyRank: 1 | 2 | 3 | 4 | 5;
  legendaryChance: number; // Chance for an ace slot to be a Legendary
  roster: { speciesId: string; level: number; stage: number }[];
  introBlurb: string;
}

/**
 * 12 Type-Themed Blood-Pit Gym Leaders (1 per Element, 3 per Sector) +
 * 1 Ultra-Rare "Red"-Inspired Silent Apex Champion (6 varied-type monsters, high Legendary odds!).
 */
export const GYM_LEADERS: GymLeaderDef[] = [
  // ---- FOREST (Briarfang Hunting Wilds): Verdant, Blight, Umbral ----
  {
    id: 'gym_verdant',
    name: 'Warden Vex',
    title: 'Verdant Thicket-Master',
    badgeName: 'Briar-Thorn Badge',
    location: 'forest',
    specialtyElement: 'Verdant',
    difficultyRank: 1,
    legendaryChance: 0.14,
    roster: [
      { speciesId: 'burrtoad', level: 3, stage: 1 },
      { speciesId: 'briarfang', level: 4, stage: 2 },
      { speciesId: 'gallwood', level: 5, stage: 2 },
    ],
    introBlurb: 'Warden Vex steps out of a living thorn archway in Briarfang Hunting Wilds, gripping three Verdant iron orbs.',
  },
  {
    id: 'gym_blight',
    name: 'Warden Morv',
    title: 'Blight Plague-Alchemist',
    badgeName: 'Plague-Spore Badge',
    location: 'forest',
    specialtyElement: 'Blight',
    difficultyRank: 1,
    legendaryChance: 0.14,
    roster: [
      { speciesId: 'pustulek', level: 3, stage: 1 },
      { speciesId: 'rotmaw', level: 4, stage: 2 },
      { speciesId: 'biletoad', level: 5, stage: 2 },
    ],
    introBlurb: 'Warden Morv exhales a greenish cloud of rot-spores across the clearing, rattling three dripping Blight orbs.',
  },
  {
    id: 'gym_umbral',
    name: 'Warden Umbra',
    title: 'Umbral Shadow-Stalker',
    badgeName: 'Dusk-Hollow Badge',
    location: 'forest',
    specialtyElement: 'Umbral',
    difficultyRank: 2,
    legendaryChance: 0.15,
    roster: [
      { speciesId: 'duskling', level: 4, stage: 1 },
      { speciesId: 'gloomkit', level: 5, stage: 2 },
      { speciesId: 'grinmoth', level: 5, stage: 2 },
      { speciesId: 'bellshade', level: 6, stage: 2 },
    ],
    introBlurb: 'Warden Umbra peels silently away from a pitch-black tree trunk, fanning out four Umbral shadow-orbs.',
  },

  // ---- LAKE (Crystal Lagoon): Abyssal, Frostbite, Sanguine ----
  {
    id: 'gym_abyssal',
    name: 'Warden Korrath',
    title: 'Abyssal Trench-Master',
    badgeName: 'Trench-Depth Badge',
    location: 'lake',
    specialtyElement: 'Abyssal',
    difficultyRank: 2,
    legendaryChance: 0.14,
    roster: [
      { speciesId: 'kelpslug', level: 4, stage: 1 },
      { speciesId: 'gulperon', level: 5, stage: 2 },
      { speciesId: 'barnaclux', level: 5, stage: 2 },
      { speciesId: 'mirenip', level: 6, stage: 2 },
    ],
    introBlurb: 'Warden Korrath blocks the misty causeway at the Crystal Lagoon, unclasping four brine-crusted Abyssal orbs.',
  },
  {
    id: 'gym_frostbite',
    name: 'Warden Rime',
    title: 'Frostbite Glacier-Warden',
    badgeName: 'Permafrost Badge',
    location: 'lake',
    specialtyElement: 'Frostbite',
    difficultyRank: 2,
    legendaryChance: 0.14,
    roster: [
      { speciesId: 'sleetshrew', level: 4, stage: 1 },
      { speciesId: 'rimewolf', level: 5, stage: 2 },
      { speciesId: 'tuskglace', level: 5, stage: 2 },
      { speciesId: 'iciclem', level: 6, stage: 2 },
    ],
    introBlurb: 'Warden Rime steps across frozen black water in a swirl of sleet, raising four frost-rimmed Frostbite orbs.',
  },
  {
    id: 'gym_sanguine',
    name: 'Warden Carmine',
    title: 'Sanguine Blood-Hound',
    badgeName: 'Crimson-Vein Badge',
    location: 'lake',
    specialtyElement: 'Sanguine',
    difficultyRank: 3,
    legendaryChance: 0.15,
    roster: [
      { speciesId: 'clotmoth', level: 5, stage: 1 },
      { speciesId: 'leechhound', level: 5, stage: 2 },
      { speciesId: 'clotgolem', level: 6, stage: 2 },
      { speciesId: 'needlefly', level: 6, stage: 2 },
    ],
    introBlurb: 'Warden Carmine grins beside a blood-slick dock at the lagoon, rolling four pulsing Sanguine orbs.',
  },

  // ---- FIELD (Volt-Ridge Power Plains): Volt-Wraith, Tempest, Pyroclast ----
  {
    id: 'gym_voltwraith',
    name: 'Warden Nyx',
    title: 'Volt-Wraith Arc-Executioner',
    badgeName: 'Kilovolt Badge',
    location: 'field',
    specialtyElement: 'Volt-Wraith',
    difficultyRank: 3,
    legendaryChance: 0.15,
    roster: [
      { speciesId: 'sparkmidge', level: 5, stage: 1 },
      { speciesId: 'galvanix', level: 6, stage: 2 },
      { speciesId: 'staticrow', level: 6, stage: 2 },
      { speciesId: 'faradusk', level: 7, stage: 2 },
    ],
    introBlurb: 'Warden Nyx crackles atop a scorched pylon on Volt-Ridge Power Plains, raising four Volt-Wraith storm-orbs.',
  },
  {
    id: 'gym_tempest',
    name: 'Warden Gale',
    title: 'Tempest Cyclone-Hunter',
    badgeName: 'Cyclone-Edge Badge',
    location: 'field',
    specialtyElement: 'Tempest',
    difficultyRank: 3,
    legendaryChance: 0.15,
    roster: [
      { speciesId: 'gustflea', level: 5, stage: 1 },
      { speciesId: 'galeraptor', level: 6, stage: 2 },
      { speciesId: 'squallram', level: 6, stage: 2 },
      { speciesId: 'whirlshrike', level: 7, stage: 2 },
    ],
    introBlurb: 'Warden Gale drops out of a howling updraft on the plains, spinning four razor-etched Tempest orbs.',
  },
  {
    id: 'gym_pyroclast',
    name: 'Warden Scorch',
    title: 'Pyroclast Furnace-Lord',
    badgeName: 'Caldera-Ash Badge',
    location: 'field',
    specialtyElement: 'Pyroclast',
    difficultyRank: 3,
    legendaryChance: 0.16,
    roster: [
      { speciesId: 'sootrat', level: 5, stage: 1 },
      { speciesId: 'cinderjaw', level: 6, stage: 2 },
      { speciesId: 'slagback', level: 6, stage: 2 },
      { speciesId: 'wickfiend', level: 7, stage: 2 },
    ],
    introBlurb: 'Warden Scorch marches through glowing cinder grass, hefting four heat-warped Pyroclast orbs.',
  },

  // ---- CORNUCOPIA (Shattered Champion Stadium): Ironclad, Ossuary, Astral ----
  {
    id: 'gym_ironclad',
    name: 'Warden Crucible',
    title: 'Ironclad Siege-Forger',
    badgeName: 'Siege-Iron Badge',
    location: 'cornucopia',
    specialtyElement: 'Ironclad',
    difficultyRank: 4,
    legendaryChance: 0.16,
    roster: [
      { speciesId: 'nailmite', level: 6, stage: 1 },
      { speciesId: 'rivetjaw', level: 6, stage: 2 },
      { speciesId: 'ironmaiden', level: 7, stage: 2 },
      { speciesId: 'clockhound', level: 7, stage: 2 },
      { speciesId: 'slagback', level: 8, stage: 3 },
    ],
    introBlurb: 'Warden Crucible slams an iron gate shut across the Stadium pit, unbolting five heavy Ironclad orbs.',
  },
  {
    id: 'gym_ossuary',
    name: 'Warden Sepulcher',
    title: 'Ossuary Crypt-Keeper',
    badgeName: 'Catacomb-Bone Badge',
    location: 'cornucopia',
    specialtyElement: 'Ossuary',
    difficultyRank: 4,
    legendaryChance: 0.16,
    roster: [
      { speciesId: 'knucklerat', level: 6, stage: 1 },
      { speciesId: 'marrowpup', level: 6, stage: 2 },
      { speciesId: 'knuckleox', level: 7, stage: 2 },
      { speciesId: 'spineweaver', level: 7, stage: 2 },
      { speciesId: 'gallwood', level: 8, stage: 3 },
    ],
    introBlurb: 'Warden Sepulcher rises from a ring of bleached arena skulls, tapping five bone-carved Ossuary orbs.',
  },
  {
    id: 'gym_astral',
    name: 'Warden Vesper',
    title: 'Astral Rift-Seer',
    badgeName: 'Singularity Badge',
    location: 'cornucopia',
    specialtyElement: 'Astral',
    difficultyRank: 4,
    legendaryChance: 0.16,
    roster: [
      { speciesId: 'starlouse', level: 6, stage: 1 },
      { speciesId: 'oculith', level: 6, stage: 2 },
      { speciesId: 'gravimoth', level: 7, stage: 2 },
      { speciesId: 'cometsnake', level: 7, stage: 2 },
      { speciesId: 'bellshade', level: 8, stage: 3 },
    ],
    introBlurb: 'Warden Vesper hovers three inches above the cracked marble floor, orbiting five violet Astral orbs.',
  },

  // ---- ULTRA-RARE #13: "RED"-INSPIRED SILENT APEX CHAMPION (6 VARIED MONSTERS + HIGH LEGENDARY ODDS) ----
  {
    id: 'gym_apex_red',
    name: 'Silent Champion Crimson',
    title: 'Mythic Silent Champion',
    badgeName: 'Apex Summit Crown Badge',
    location: 'cornucopia',
    specialtyElement: null,
    isApexChampion: true,
    difficultyRank: 5,
    legendaryChance: 0.88,
    roster: [
      { speciesId: 'galvanix', level: 8, stage: 3 },
      { speciesId: 'cinderjaw', level: 8, stage: 3 },
      { speciesId: 'gulperon', level: 8, stage: 3 },
      { speciesId: 'briarfang', level: 8, stage: 3 },
      { speciesId: 'rimewolf', level: 9, stage: 3 },
      { speciesId: 'oculith', level: 10, stage: 3 },
    ],
    introBlurb: 'A weathered red-capped figure steps silently out of the mist—Silent Champion Crimson says nothing, only pulls a battered brim low and unclips a full belt of six Apex battle-orbs!',
  },
];

// Tracks losers whose multi-monster sequential PvP combat was ALREADY fully resolved in combatAndEncounters.ts
// so killTribute's post-kill hook does not double-KO or overwrite monster outcomes.
const sequentialPvpResolvedLosers = new WeakSet<TributeState>();

export function markMonsterPvPSequentialResolved(loser: TributeState): void {
  sequentialPvpResolvedLosers.add(loser);
}

const ROCKETEER_NAMES = [
  'Rocketeer Grift',
  'Rocketeer Vane',
  'Rocketeer Sable',
  'Rocketeer Crag',
  'Rocketeer Voss',
  'Rocketeer Kestrel',
  'Rocketeer Mallow',
  'Rocketeer Rook',
];

let uidCounter = 1;
function nextMonUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}_${Math.floor(Math.random() * 1e6)}`;
}

export function createOwnedMonster(
  species: DarkMonsterSpecies,
  level: number,
  stage?: number,
  origin: OwnedMonster['origin'] = 'wild',
  tamer?: TributeState
): OwnedMonster {
  const clampedLevel = Math.max(1, Math.min(20, Math.round(level)));
  let resolvedStage = stage ?? 1;
  if (stage === undefined) {
    if (clampedLevel >= 8 && species.maxStage >= 3) resolvedStage = 3;
    else if (clampedLevel >= 4 && species.maxStage >= 2) resolvedStage = 2;
    else resolvedStage = 1;
  }
  resolvedStage = Math.max(1, Math.min(species.maxStage, resolvedStage));

  let baseLoyalty =
    origin === 'starter' ? 80 : origin === 'wild' ? 66 : origin === 'looted' ? 50 : 44;
  if (species.rarity === 'Legendary') baseLoyalty -= 14;
  else if (species.rarity === 'Apex') baseLoyalty -= 8;
  else if (species.rarity === 'Rare') baseLoyalty -= 4;
  if (tamer) {
    const aff = getTributeElementAffinity(tamer, species.element, species.secondaryElement);
    baseLoyalty += aff.loyaltyBonus + (tamer.cha - 2) * 4;
    if (tamer.morality === 'evil') baseLoyalty -= 4;
    else if (tamer.morality === 'good') baseLoyalty += 4;
  }

  return {
    uid: nextMonUid(species.id),
    speciesId: species.id,
    name: getMonsterStageName(species, resolvedStage),
    stage: resolvedStage,
    maxStage: species.maxStage,
    level: clampedLevel,
    xp: 0,
    rarity: species.rarity,
    element: species.element,
    secondaryElement: species.secondaryElement,
    alive: true,
    loyalty: Math.max(15, Math.min(100, Math.round(baseLoyalty))),
    corrupted: false,
    moves: getInitialMovesForSpecies(species, clampedLevel, resolvedStage),
    kills: 0,
    origin,
  };
}

/**
 * Computes a single monster's combat power score.
 * Used for battle resolution, party sorting (strongest first), 6-slot wild replacement, and looting.
 */
export function getOwnedMonsterPower(
  mon: OwnedMonster,
  tamer?: TributeState,
  weather?: WeatherType,
  location?: LocationId
): number {
  const sp = getMonsterById(mon.speciesId);
  if (!sp) return 5 + mon.level * 0.4;
  const { atk, def, spd, spec } = sp.stats;
  const rarityMult = RARITY_POWER_MULTIPLIER[sp.rarity] ?? 1.0;
  const baseStats = (atk * 0.34 + spec * 0.3 + def * 0.2 + spd * 0.16) * rarityMult;
  const stageBonus = mon.stage >= 3 ? 3.8 : mon.stage === 2 ? 1.9 : 0;
  const levelBonus = (Math.max(1, mon.level) - 1) * 0.52;
  const corruptBonus = mon.corrupted ? 1.85 : 0;
  const moveBonus = Math.min(1.5, Math.max(0, (mon.moves.length - 1) * 0.35));

  let tamerBonus = 0;
  if (tamer) {
    const aff = getTributeElementAffinity(tamer, sp.element, sp.secondaryElement);
    tamerBonus += aff.combatBonus;
    tamerBonus += (tamer.biomeState?.bloodBadges?.length ?? 0) * 0.45;
    if (mon.loyalty < 35) tamerBonus -= 1.2;
  }

  const weatherBonus = weather
    ? getWeatherElementResonance(weather, sp.element, sp.secondaryElement).bonus
    : 0;
  const sectorBonus = location ? getSectorElementResonance(location, sp) : 0;

  let heldItemBonus = 0;
  if (mon.heldItem === 'choice_band') heldItemBonus += 2.0;
  else if (mon.heldItem === 'eviolite' && mon.stage < mon.maxStage) heldItemBonus += 1.8;
  else if (mon.heldItem === 'leftovers') heldItemBonus += 0.9;
  else if (mon.heldItem === 'quick_claw') heldItemBonus += 0.7;

  return Math.max(
    2,
    baseStats + stageBonus + levelBonus + corruptBonus + moveBonus + tamerBonus + weatherBonus + sectorBonus + heldItemBonus
  );
}

export function getPartyTotalPower(
  party: OwnedMonster[],
  tamer?: TributeState,
  weather?: WeatherType,
  location?: LocationId
): number {
  return party
    .filter((m) => m.alive)
    .reduce((sum, m) => sum + getOwnedMonsterPower(m, tamer, weather, location), 0);
}

/**
 * Ensures a monster_tamer tribute has an initialized monsterParty + starter captureOrbs,
 * and syncs legacy partnerMonster* fields to the lead monster.
 */
function upsertMonsterHistoryEntry(
  t: TributeState,
  mon: OwnedMonster,
  status: MonsterHistoryEntry['status'] = 'active',
  acquiredWhen?: string
): void {
  if (!t.biomeState) t.biomeState = {};
  if (!t.biomeState.monsterHistory) t.biomeState.monsterHistory = [];
  const hist = t.biomeState.monsterHistory;
  const existing = hist.find((h) => h.uid === mon.uid);
  const safeStage = Math.min(3, Math.max(1, mon.stage)) as 1 | 2 | 3;
  if (existing) {
    existing.name = mon.name;
    existing.stage = safeStage;
    existing.level = mon.level;
    existing.kills = mon.kills;
    if (status !== 'active' || existing.status === 'active') {
      existing.status = status;
    }
    return;
  }
  hist.push({
    uid: mon.uid,
    speciesId: mon.speciesId,
    name: mon.name,
    element: mon.element,
    secondaryElement: mon.secondaryElement,
    rarity: mon.rarity,
    stage: safeStage,
    level: mon.level,
    isStarter: mon.origin === 'starter',
    kills: mon.kills,
    status,
    acquiredWhen: acquiredWhen ?? (mon.origin === 'starter' ? 'Starter Bond' : undefined),
  });
}

function markMonsterHistoryRemoved(
  t: TributeState,
  mon: OwnedMonster,
  status: 'discarded' | 'stolen' | 'looted',
  whenLabel?: string,
  reasonOrReplacement?: string
): void {
  upsertMonsterHistoryEntry(t, mon, status);
  const entry = t.biomeState?.monsterHistory?.find((h) => h.uid === mon.uid);
  if (!entry) return;
  entry.status = status;
  entry.name = mon.name;
  entry.stage = Math.min(3, Math.max(1, mon.stage)) as 1 | 2 | 3;
  entry.level = mon.level;
  entry.kills = mon.kills;
  if (whenLabel) entry.discardedWhen = whenLabel;
  if (reasonOrReplacement) entry.discardedFor = reasonOrReplacement;
}

export function ensureTributeMonsterParty(t: TributeState, initialLevel = 1): OwnedMonster[] {
  if (!t.biomeState) t.biomeState = {};
  if (!t.biomeState.captureOrbs) {
    t.biomeState.captureOrbs = {
      snare: 4,
      dread: 1,
      apex: 0,
    };
  }
  if (!t.biomeState.bloodBadges) {
    t.biomeState.bloodBadges = [];
  }
  if (!t.biomeState.monsterParty || t.biomeState.monsterParty.length === 0) {
    const sp = getMonsterById(t.biomeState.partnerMonsterId);
    if (sp) {
      const starter = createOwnedMonster(sp, Math.max(1, initialLevel), t.biomeState.partnerStage ?? 1, 'starter', t);
      t.biomeState.monsterParty = [starter];
      upsertMonsterHistoryEntry(t, starter, 'active', 'Starter Bond');
    } else {
      t.biomeState.monsterParty = [];
    }
  } else {
    for (const m of t.biomeState.monsterParty) {
      upsertMonsterHistoryEntry(t, m, 'active');
    }
  }
  syncLeadPartnerFields(t);
  return t.biomeState.monsterParty;
}

export function syncLeadPartnerFields(t: TributeState): void {
  if (!t.biomeState) return;
  const party = t.biomeState.monsterParty;
  if (!party || party.length === 0) return;

  for (const m of party) {
    upsertMonsterHistoryEntry(t, m, 'active');
  }

  // Sort standing monsters strongest-first (preserving defeated monsters at the back so lead is always ready!)
  party.sort((a, b) => {
    if (a.alive !== b.alive) return a.alive ? -1 : 1;
    return getOwnedMonsterPower(b, t) - getOwnedMonsterPower(a, t);
  });

  const lead = party[0];
  const sp = getMonsterById(lead.speciesId);
  t.biomeState.partnerMonsterId = lead.speciesId;
  t.biomeState.partnerMonster = sp ? getMonsterStageName(sp, lead.stage) : lead.name;
  t.biomeState.partnerStage = lead.stage;
  t.biomeState.partnerMonsterElement = lead.element;
  t.biomeState.partnerMonsterSecondaryElement = lead.secondaryElement;
  if (sp) t.biomeState.partnerMonsterMechanicId = sp.mechanicId;

  const standingCount = party.filter((m) => m.alive).length;
  const monsterTags: string[] = [
    `${t.biomeState.partnerMonster} Lv.${lead.level}`,
    `${standingCount}/${party.length} Monsters`,
  ];
  if ((t.biomeState.bloodBadges?.length ?? 0) > 0) {
    monsterTags.push(`${t.biomeState.bloodBadges!.length} Blood Badge${t.biomeState.bloodBadges!.length > 1 ? 's' : ''}`);
  }
  const preservedOtherTags = (t.biomeTags ?? []).filter(
    (tag) =>
      !tag.includes(' Monsters') &&
      !tag.includes('Blood Badge') &&
      !tag.includes(' Lv.')
  );
  t.biomeTags = [...monsterTags, ...preservedOtherTags];
}

/**
 * Awards XP to an OwnedMonster, handles Level-Ups (1..20), Move Learning, and Stage 1->2->3 Evolutions!
 */
export function awardMonsterXp(
  t: TributeState,
  mon: OwnedMonster,
  rawXp: number,
  logs: LogEntry[],
  makeLogId: () => string
): void {
  const sp = getMonsterById(mon.speciesId);
  if (!sp || rawXp <= 0) return;
  const aff = getTributeElementAffinity(t, sp.element, sp.secondaryElement);
  const gained = Math.max(5, Math.round(rawXp * aff.xpMultiplier));
  mon.xp += gained;
  mon.loyalty = Math.min(100, mon.loyalty + 3);

  let leveledUp = false;
  let evolvedTo: string | null = null;
  const newlyLearnedMoves: string[] = [];

  while (mon.level < 20) {
    const xpNeeded = 32 + mon.level * 14;
    if (mon.xp < xpNeeded) break;
    mon.xp -= xpNeeded;
    mon.level += 1;
    leveledUp = true;

    // Check evolution thresholds (only if species can evolve further!)
    const prevName = mon.name;
    if (mon.stage === 1 && sp.maxStage >= 2 && mon.level >= 4) {
      mon.stage = 2;
      mon.name = getMonsterStageName(sp, 2);
      evolvedTo = `${prevName} evolved into ${mon.name} (Stage 2/${sp.maxStage})`;
    } else if (mon.stage === 2 && sp.maxStage >= 3 && mon.level >= 8) {
      mon.stage = 3;
      mon.name = getMonsterStageName(sp, 3);
      evolvedTo = `${prevName} reached its final form, ${mon.name} (Stage 3/3)`;
    }

    const moveRes = learnNewMovesForMonster(sp, mon.level, mon.stage, mon.moves);
    mon.moves = moveRes.moves;
    for (const mv of moveRes.newlyLearned) {
      if (!newlyLearnedMoves.includes(mv)) newlyLearnedMoves.push(mv);
    }
  }

  if (evolvedTo) {
    const moveNote =
      newlyLearnedMoves.length > 0 ? ` and learned ${newlyLearnedMoves.join(', ')}` : '';
    logs.push({
      id: makeLogId(),
      text: `EVOLUTION: ${t.name}'s ${evolvedTo} at Lv.${mon.level}${moveNote}!`,
      category: 'combat',
      involvedIds: [t.id],
      locationId: t.location,
    });
  } else if (leveledUp && newlyLearnedMoves.length > 0) {
    logs.push({
      id: makeLogId(),
      text: `${t.name}'s ${mon.name} grew to Lv.${mon.level} and mastered the move ${newlyLearnedMoves.join(', ')}!`,
      category: 'combat',
      involvedIds: [t.id],
      locationId: t.location,
    });
  }

  syncLeadPartnerFields(t);
}

/**
 * Helper to pick a signature/active attack move name + verb from a monster's known moves.
 */
export function pickBattleMove(mon: OwnedMonster): { name: string; verb: string } {
  const sp = getMonsterById(mon.speciesId);
  if (!sp) return { name: 'Savage Lunge', verb: 'tears savagely into' };
  const pool = getSpeciesMovePool(sp);
  const known = mon.moves
    .map((mName) => pool.find((p) => p.name === mName))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  if (known.length === 0) {
    return { name: sp.signatureMove, verb: sp.attackVerb };
  }
  // Favor stronger moves
  const sorted = [...known].sort((a, b) => b.power - a.power);
  const idx = Math.random() < 0.55 ? 0 : Math.floor(Math.random() * sorted.length);
  return { name: sorted[idx].name, verb: sorted[idx].verb };
}

/**
 * Total capture orbs carried by a tribute.
 */
export function getTotalOrbs(inv?: CaptureOrbInventory): number {
  if (!inv) return 0;
  return (inv.snare ?? 0) + (inv.dread ?? 0) + (inv.apex ?? 0);
}

/**
 * Smart Orb Selection:
 * - Weak/Common monsters: strongly prefer Snare Orbs; avoid wasting Dread/Apex Orbs.
 * - Uncommon: prefer Snare, fall back to Dread.
 * - Rare: prefer Dread, fall back to Snare or Apex.
 * - Apex: strongly prefer Apex -> Dread -> Snare.
 * - Legendary: overwhelmingly prioritize Apex -> Dread -> Snare!
 */
export function chooseOrbForWildMonster(
  inv: CaptureOrbInventory,
  rarity: MonsterRarity,
  breakFreeCount: number
): CaptureOrbTier | null {
  const has = (t: CaptureOrbTier) => (inv[t] ?? 0) > 0;

  if (rarity === 'Legendary') {
    if (has('apex')) return 'apex';
    if (has('dread')) return 'dread';
    if (has('snare')) return 'snare';
    return null;
  }

  if (rarity === 'Apex') {
    if (has('apex') && (Math.random() < 0.78 || breakFreeCount >= 1)) return 'apex';
    if (has('dread')) return 'dread';
    if (has('apex')) return 'apex';
    if (has('snare')) return 'snare';
    return null;
  }

  if (rarity === 'Rare') {
    if (has('dread') && (Math.random() < 0.72 || breakFreeCount >= 1)) return 'dread';
    if (has('snare') && Math.random() < 0.65) return 'snare';
    if (has('dread')) return 'dread';
    if (has('apex') && (breakFreeCount >= 1 || Math.random() < 0.25)) return 'apex';
    if (has('snare')) return 'snare';
    return null;
  }

  if (rarity === 'Uncommon') {
    if (has('snare') && Math.random() < 0.84) return 'snare';
    if (has('dread') && (breakFreeCount >= 1 || !has('snare'))) return 'dread';
    if (has('snare')) return 'snare';
    if (has('dread')) return 'dread';
    // Rarely waste an Apex Orb on an Uncommon monster
    if (has('apex') && Math.random() < 0.12) return 'apex';
    return null;
  }

  // Common monster: never waste an Apex Orb, rarely waste a Dread Orb
  if (has('snare')) return 'snare';
  if (has('dread') && Math.random() < 0.28) return 'dread';
  return null;
}

function formatGallons(v: number): string {
  const rounded = Math.round(v * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}

/**
 * Harvests meat and/or water from a defeated wild monster that a tribute chose not to capture.
 * Yields are species-specific and stage-scaled (some species yield no meat or no water, or both).
 */
function harvestDefeatedWildMonster(
  state: EngineState,
  t: TributeState,
  wildMon: OwnedMonster
): string {
  const y = getMonsterHarvestYield(wildMon.speciesId, wildMon.stage);
  const isThey = t.pronouns === 'they/them';
  const subjCap = t.pronouns === 'he/him' ? 'He' : t.pronouns === 'she/her' ? 'She' : 'They';
  const vMove = isThey ? 'move' : 'moves';
  const vHarvest = isThey ? 'harvest' : 'harvests';
  const vCollect = isThey ? 'collect' : 'collects';
  const vSkip = isThey ? 'skip' : 'skips';
  const vLeave = isThey ? 'leave' : 'leaves';
  const vCheck = isThey ? 'check' : 'checks';

  if (y.meatLbs <= 0 && y.waterGal <= 0) {
    const reason = y.inedibleReason || 'the creature yields no edible meat or usable water';
    return `${subjCap} ${vMove} on without harvesting anything, since ${reason}.`;
  }

  // Share harvested supplies with living teammates at the same location
  const harvesters: TributeState[] = [t];
  if (t.teamId) {
    for (const m of Object.values(state.tributes)) {
      if (m.alive && m.id !== t.id && m.teamId === t.teamId && m.location === t.location) {
        harvesters.push(m);
      }
    }
  }
  const forTeam = harvesters.length > 1 ? ' for the team' : '';

  const meatRes =
    y.meatLbs > 0
      ? distributeMeatLbsToParty(harvesters, y.meatLbs, false)
      : { distributed: 0, discarded: 0, allFull: false };

  let waterAdded = 0;
  let waterDiscarded = 0;
  if (y.waterGal > 0) {
    let rem = Math.round(y.waterGal * 2) / 2;
    while (rem >= 0.49) {
      const step = Math.min(0.5, rem);
      let addedThisPass = 0;
      for (const m of harvesters) {
        if (rem < 0.49) break;
        const added = addWaterToTribute(m, Math.min(step, rem), y.waterTreated);
        if (added > 0) {
          waterAdded += added;
          rem = Math.round((rem - added) * 10) / 10;
          addedThisPass += added;
        }
      }
      if (addedThisPass <= 0) break;
    }
    waterAdded = Math.round(waterAdded * 10) / 10;
    waterDiscarded = Math.max(0, Math.round((y.waterGal - waterAdded) * 10) / 10);
  }

  const waterKind = y.waterTreated ? 'clean' : 'untreated';
  const waterSourceNote = y.waterSource ? ` (${y.waterSource})` : '';
  const meatLeftoverNote =
    meatRes.discarded > 0
      ? ` (${meatRes.discarded} lb${meatRes.discarded === 1 ? '' : 's'} left behind due to full packs)`
      : '';
  const waterLeftoverNote = waterDiscarded >= 0.5 ? ' (the rest left behind)' : '';

  if (meatRes.distributed > 0 && waterAdded > 0) {
    return `${subjCap} instead ${vHarvest} ${meatRes.distributed} lb${meatRes.distributed === 1 ? '' : 's'} of raw meat${meatLeftoverNote} and ${formatGallons(waterAdded)} gal of ${waterKind} water${waterSourceNote}${waterLeftoverNote}${forTeam}.`;
  }

  if (meatRes.distributed > 0) {
    const skippedWaterNote =
      y.waterGal > 0 ? `, leaving the ${y.waterSource || 'water'} behind with canteens already full` : '';
    return `${subjCap} instead ${vHarvest} ${meatRes.distributed} lb${meatRes.distributed === 1 ? '' : 's'} of raw meat${meatLeftoverNote}${forTeam}${skippedWaterNote}.`;
  }

  if (waterAdded > 0) {
    if (y.meatLbs > 0) {
      return `${subjCap} ${vSkip} the meat with packs already full, but ${vCollect} ${formatGallons(waterAdded)} gal of ${waterKind} water${waterSourceNote}${waterLeftoverNote}${forTeam}.`;
    }
    const noMeatReason = y.inedibleReason ? ` (${y.inedibleReason})` : '';
    return `${subjCap} cannot harvest meat${noMeatReason}, but ${vCollect} ${formatGallons(waterAdded)} gal of ${waterKind} water${waterSourceNote}${waterLeftoverNote}${forTeam}.`;
  }

  const supplies =
    y.meatLbs > 0 && y.waterGal > 0
      ? 'packs and canteens are'
      : y.meatLbs > 0
      ? 'packs are'
      : 'canteens are';
  return `${subjCap} ${vCheck} the downed ${wildMon.name} for supplies and ${vLeave} it behind, since ${harvesters.length > 1 ? "the team's " : ''}${supplies} already full.`;
}

/**
 * Passes a discarded or unclaimed monster down to living teammates in the same location.
 * A teammate claims the monster if they have an open slot (< 6) OR if the monster is stronger
 * than at least one monster they currently carry (cascading their swapped-out weakest monster
 * to remaining teammates).
 */
export function handoffDiscardedMonsterToTeammates(
  state: EngineState | undefined,
  donor: TributeState,
  discardedMon: OwnedMonster,
  logs: LogEntry[],
  makeLogId: () => string,
  whenLabel?: string,
  originalSourceLabel?: string
): { accepted: boolean; firstRecipient?: TributeState } {
  if (!state || !donor.teamId) {
    return { accepted: false };
  }

  const sameLocTeammates = Object.values(state.tributes).filter(
    (m) => m.alive && m.id !== donor.id && m.teamId === donor.teamId && m.location === donor.location
  );
  if (sameLocTeammates.length === 0) {
    return { accepted: false };
  }

  const visitedIds = new Set<string>([donor.id]);
  let currentMon: OwnedMonster = discardedMon;
  let currentDonor: TributeState = donor;
  let firstRecipient: TributeState | undefined;
  let acceptedAny = false;
  let safety = 0;

  while (safety < 8) {
    safety += 1;
    const candidates = sameLocTeammates.filter((m) => m.alive && !visitedIds.has(m.id));
    if (candidates.length === 0) break;

    const currentSp = getMonsterById(currentMon.speciesId);

    // Priority 1: Teammate with an open slot (< 6), preferring fewest monsters & better affinity
    const withRoom = candidates.filter(
      (m) => ensureTributeMonsterParty(m).length < MAX_MONSTER_PARTY_SIZE
    );

    let chosen: TributeState | null = null;
    let chosenWeakIdx = -1;

    if (withRoom.length > 0) {
      withRoom.sort((a, b) => {
        const lenDiff = ensureTributeMonsterParty(a).length - ensureTributeMonsterParty(b).length;
        if (lenDiff !== 0) return lenDiff;
        const affA = currentSp
          ? getTributeElementAffinity(a, currentSp.element, currentSp.secondaryElement).combatBonus
          : 0;
        const affB = currentSp
          ? getTributeElementAffinity(b, currentSp.element, currentSp.secondaryElement).combatBonus
          : 0;
        return affB - affA;
      });
      chosen = withRoom[0];
    } else {
      // Priority 2: Teammate whose weakest monster is strictly weaker than currentMon (largest upgrade first)
      let bestGain = 0;
      for (const m of candidates) {
        const mParty = ensureTributeMonsterParty(m);
        if (mParty.length === 0) continue;
        let wIdx = 0;
        let wPow = Infinity;
        for (let i = 0; i < mParty.length; i++) {
          const p = getOwnedMonsterPower(mParty[i], m);
          if (p < wPow) {
            wPow = p;
            wIdx = i;
          }
        }
        const incomingPow = getOwnedMonsterPower(currentMon, m);
        const gain = incomingPow - wPow;
        if (gain > bestGain) {
          bestGain = gain;
          chosen = m;
          chosenWeakIdx = wIdx;
        }
      }
    }

    if (!chosen) break;

    const recParty = ensureTributeMonsterParty(chosen);
    const recAff = currentSp
      ? getTributeElementAffinity(chosen, currentSp.element, currentSp.secondaryElement)
      : null;
    const transferLoyalty = Math.max(
      32,
      Math.min(
        90,
        Math.round(
          currentMon.loyalty * 0.72 +
            16 +
            (chosen.cha - 2) * 4 +
            (recAff?.loyaltyBonus ?? 0)
        )
      )
    );
    const transferredMon: OwnedMonster = {
      ...currentMon,
      uid: nextMonUid(`handoff_${currentMon.speciesId}`),
      loyalty: transferLoyalty,
      origin: currentMon.origin === 'starter' ? 'looted' : currentMon.origin,
      originalOwnerName: currentMon.originalOwnerName ?? originalSourceLabel ?? currentDonor.name,
      lootedFromName: currentDonor.name,
      lootedByName: undefined,
      lootedWhen: whenLabel,
      moves: [...currentMon.moves],
    };

    const recPoss =
      chosen.pronouns === 'he/him' ? 'his' : chosen.pronouns === 'she/her' ? 'her' : 'their';
    acceptedAny = true;
    if (!firstRecipient) firstRecipient = chosen;
    visitedIds.add(chosen.id);

    if (recParty.length < MAX_MONSTER_PARTY_SIZE) {
      recParty.push(transferredMon);
      upsertMonsterHistoryEntry(chosen, transferredMon, 'active', whenLabel);
      syncLeadPartnerFields(chosen);
      logs.push({
        id: makeLogId(),
        text: `TEAM HANDOFF: ${chosen.name} takes ${currentDonor.name}'s discarded ${transferredMon.name} (Lv.${transferredMon.level} ${transferredMon.rarity}) into ${recPoss} squad (${recParty.length}/${MAX_MONSTER_PARTY_SIZE})!`,
        category: 'supply',
        involvedIds: [currentDonor.id, chosen.id],
        locationId: chosen.location,
      });
      break;
    } else if (chosenWeakIdx >= 0 && chosenWeakIdx < recParty.length) {
      const swappedOut = recParty[chosenWeakIdx];
      recParty[chosenWeakIdx] = transferredMon;
      markMonsterHistoryRemoved(
        chosen,
        swappedOut,
        'discarded',
        whenLabel ?? 'Team handoff swap',
        `${transferredMon.name} (Lv.${transferredMon.level} ${transferredMon.rarity}) from ${currentDonor.name}`
      );
      upsertMonsterHistoryEntry(chosen, transferredMon, 'active', whenLabel);
      syncLeadPartnerFields(chosen);
      logs.push({
        id: makeLogId(),
        text: `TEAM HANDOFF: ${chosen.name} claims ${currentDonor.name}'s discarded ${transferredMon.name} (Lv.${transferredMon.level} ${transferredMon.rarity}) and drops ${swappedOut.name} (Lv.${swappedOut.level}) to make room!`,
        category: 'supply',
        involvedIds: [currentDonor.id, chosen.id],
        locationId: chosen.location,
      });
      // Cascade the newly dropped monster to any remaining teammates
      currentMon = swappedOut;
      currentDonor = chosen;
    } else {
      break;
    }
  }

  return { accepted: acceptedAny, firstRecipient };
}

/**
 * Helper to check if a tribute would skip capturing a downed wild monster because their squad is already stronger.
 */
function wouldSkipWildCapture(t: TributeState, wildMon: OwnedMonster): {
  skip: boolean;
  skipBecauseFullAndWeak: boolean;
  weakestIdx: number;
} {
  const party = ensureTributeMonsterParty(t);
  let weakestIdx = -1;
  let minPower = Infinity;
  for (let i = 0; i < party.length; i++) {
    const p = getOwnedMonsterPower(party[i], t);
    if (p < minPower) {
      minPower = p;
      weakestIdx = i;
    }
  }
  const wildPower = getOwnedMonsterPower(wildMon, t);
  const skipBecauseFullAndWeak = party.length >= MAX_MONSTER_PARTY_SIZE && wildPower <= minPower;
  const skipBecauseMidSquadWeakCommon =
    party.length >= 3 &&
    party.length < MAX_MONSTER_PARTY_SIZE &&
    ((wildMon.rarity === 'Common' && wildPower < minPower * 0.72) ||
      (party.length >= 4 && wildMon.rarity === 'Uncommon' && wildPower < minPower * 0.65));
  return {
    skip: skipBecauseFullAndWeak || skipBecauseMidSquadWeakCommon,
    skipBecauseFullAndWeak,
    weakestIdx,
  };
}

/**
 * Full Wild Monster Capture Engine:
 * - Enforces 6-slot full-party strength check (skips if wild is weaker than all 6; replaces weakest if stronger!).
 * - When skipped for being too weak, harvests species-specific meat and/or water instead.
 * - If a 6-monster tribute on a team discards a monster to make room, hands it off to teammates if they have room or a weaker monster.
 * - Requires capture orbs.
 * - Multi-throw break-free + escalating escape loop!
 */
export function attemptWildCapture(
  state: EngineState,
  t: TributeState,
  wildMon: OwnedMonster,
  logs: LogEntry[],
  makeLogId: () => string,
  options?: {
    passedByNames?: string[];
    teamAllies?: TributeState[];
    alreadyCheckedIds?: Set<string>;
  }
): { captured: boolean; orbsUsed: number; breakFrees: number; escaped: boolean; replacedWeakest: boolean } {
  const party = ensureTributeMonsterParty(t);
  const inv = t.biomeState!.captureOrbs!;
  const sp = getMonsterById(wildMon.speciesId);
  if (!sp) return { captured: false, orbsUsed: 0, breakFrees: 0, escaped: false, replacedWeakest: false };

  const checkedIds = options?.alreadyCheckedIds ?? new Set<string>();
  checkedIds.add(t.id);

  // Gather living teammates at the same location (from explicit teamAllies or active team)
  const sameLocTeammates = (
    options?.teamAllies && options.teamAllies.length > 0
      ? options.teamAllies
      : t.teamId
      ? Object.values(state.tributes).filter(
          (m) => m.alive && m.teamId === t.teamId && m.location === t.location
        )
      : [t]
  ).filter((m) => m.alive && m.id !== t.id && !checkedIds.has(m.id));

  // Helper to pick the best eager teammate who wants this wild monster AND has capture orbs
  const pickEagerTeammate = (): TributeState | null => {
    const candidates = sameLocTeammates.filter(
      (m) => !wouldSkipWildCapture(m, wildMon).skip && getTotalOrbs(m.biomeState?.captureOrbs) > 0
    );
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => {
      const lenA = ensureTributeMonsterParty(a).length;
      const lenB = ensureTributeMonsterParty(b).length;
      if (lenA < MAX_MONSTER_PARTY_SIZE && lenB >= MAX_MONSTER_PARTY_SIZE) return -1;
      if (lenB < MAX_MONSTER_PARTY_SIZE && lenA >= MAX_MONSTER_PARTY_SIZE) return 1;
      if (lenA !== lenB) return lenA - lenB;
      return getOwnedMonsterPower(wildMon, b) - getOwnedMonsterPower(wildMon, a);
    });
    return candidates[0];
  };

  // Decide whether to skip capturing because the wild monster is too weak compared to the tribute's squad
  const skipCheck = wouldSkipWildCapture(t, wildMon);
  const { weakestIdx, skipBecauseFullAndWeak } = skipCheck;
  const passedByNames = options?.passedByNames ?? [];

  if (skipCheck.skip) {
    // Check if any teammate wants the wild monster and has capture orbs before harvesting!
    const eagerAlly = pickEagerTeammate();
    if (eagerAlly) {
      return attemptWildCapture(state, eagerAlly, wildMon, logs, makeLogId, {
        passedByNames: [...passedByNames, t.name],
        teamAllies: options?.teamAllies,
        alreadyCheckedIds: checkedIds,
      });
    }

    const poss = t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their';
    const allGroupAllies = (
      options?.teamAllies && options.teamAllies.length > 0
        ? options.teamAllies
        : t.teamId
        ? Object.values(state.tributes).filter(
            (m) => m.alive && m.teamId === t.teamId && m.location === t.location
          )
        : [t]
    ).filter((m) => m.alive);

    const skipIntro =
      allGroupAllies.length > 1
        ? `Neither ${t.name} nor any of ${poss} teammates want the downed wild ${wildMon.name} (Lv.${wildMon.level} ${sp.rarity}) for their squads, so they save their capture orbs`
        : skipBecauseFullAndWeak
        ? `${t.name}'s squad of 6 monsters is already stronger than the downed wild ${wildMon.name} (Lv.${wildMon.level} ${sp.rarity}), so ${t.name} saves ${poss} capture orbs`
        : `${t.name} judges the downed wild ${wildMon.name} (Lv.${wildMon.level} ${sp.rarity}) too weak for ${poss} squad and saves ${poss} capture orbs`;

    const harvestText = harvestDefeatedWildMonster(state, t, wildMon);
    logs.push({
      id: makeLogId(),
      text: `${skipIntro}. ${harvestText}`,
      category: 'wildlife',
      involvedIds: Array.from(new Set(allGroupAllies.map((m) => m.id))),
      locationId: t.location,
    });
    return { captured: false, orbsUsed: 0, breakFrees: 0, escaped: false, replacedWeakest: false };
  }

  if (getTotalOrbs(inv) <= 0) {
    // Tribute wanted it but has no orbs left — check if a teammate wants it and has orbs!
    const eagerAlly = pickEagerTeammate();
    if (eagerAlly) {
      return attemptWildCapture(state, eagerAlly, wildMon, logs, makeLogId, {
        passedByNames: [...passedByNames, t.name],
        teamAllies: options?.teamAllies,
        alreadyCheckedIds: checkedIds,
      });
    }
    const harvestText = harvestDefeatedWildMonster(state, t, wildMon);
    logs.push({
      id: makeLogId(),
      text: `${t.name} weakens the wild ${wildMon.name} (Lv.${wildMon.level} ${sp.rarity}), but has no capture orbs left to claim it. ${harvestText}`,
      category: 'wildlife',
      involvedIds: [t.id],
      locationId: t.location,
    });
    return { captured: false, orbsUsed: 0, breakFrees: 0, escaped: false, replacedWeakest: false };
  }

  const passedPrefix =
    passedByNames.length > 0
      ? `${passedByNames.join(' and ')} pass${passedByNames.length === 1 ? 'es' : ''} on the downed wild ${wildMon.name}, so teammate `
      : '';

  let orbsUsed = 0;
  let breakFrees = 0;
  let escaped = false;
  const maxThrows = sp.rarity === 'Legendary' ? 4 : 3;
  const orbLogBits: string[] = [];

  while (orbsUsed < maxThrows) {
    const tier = chooseOrbForWildMonster(inv, sp.rarity, breakFrees);
    if (!tier) break;
    inv[tier] = Math.max(0, (inv[tier] ?? 0) - 1);
    orbsUsed += 1;

    const orbDef = CAPTURE_ORB_DEFS[tier];
    const baseDiff = RARITY_CATCH_DIFFICULTY[sp.rarity] ?? 0.45;
    const tamerSkill = 1 + t.int * 0.05 + t.dex * 0.04;
    const levelFactor = Math.max(0.65, 1 - (wildMon.level - 1) * 0.025);
    // Slightly higher catch rate after wearing it down with prior throws
    const fatigueBoost = 1 + breakFrees * 0.1;
    const catchProb = Math.min(
      0.94,
      Math.max(0.06, baseDiff * orbDef.catchMultiplier * tamerSkill * levelFactor * fatigueBoost)
    );

    if (Math.random() < catchProb) {
      // CAPTURED!
      const caughtMon = createOwnedMonster(sp, wildMon.level, wildMon.stage, 'wild', t);
      caughtMon.moves = [...wildMon.moves];
      let replacedWeakest = false;
      let droppedMon: OwnedMonster | null = null;
      let swapNote = '';

      const whenLabel = `Day ${state.dayNumber}${state.isNightPhase ? ' (Night)' : ''}`;
      if (party.length >= MAX_MONSTER_PARTY_SIZE && weakestIdx >= 0) {
        const dropped = party[weakestIdx];
        droppedMon = dropped;
        party[weakestIdx] = caughtMon;
        replacedWeakest = true;
        markMonsterHistoryRemoved(
          t,
          dropped,
          'discarded',
          whenLabel,
          `${caughtMon.name} (Lv.${caughtMon.level} ${sp.rarity})`
        );
        const hasTeamNearby = Boolean(
          t.teamId &&
            Object.values(state.tributes).some(
              (m) => m.alive && m.id !== t.id && m.teamId === t.teamId && m.location === t.location
            )
        );
        swapNote = hasTeamNearby
          ? ` Because ${t.name} already carried 6 monsters, ${t.name} discards ${dropped.name} (Lv.${dropped.level}) to make room!`
          : ` Because ${t.name} already carried 6 monsters, ${t.name} releases ${dropped.name} (Lv.${dropped.level}) to make room!`;
      } else {
        party.push(caughtMon);
      }
      upsertMonsterHistoryEntry(t, caughtMon, 'active', whenLabel);

      t.biomeState!.wildMonstersCaught = (t.biomeState!.wildMonstersCaught ?? 0) + 1;
      if (sp.rarity === 'Legendary') {
        t.biomeState!.legendariesCaught = (t.biomeState!.legendariesCaught ?? 0) + 1;
        if (!state.biomeSystemState) state.biomeSystemState = {};
        if (!state.biomeSystemState.legendariesCaughtIds) {
          state.biomeSystemState.legendariesCaughtIds = [];
        }
        if (!state.biomeSystemState.legendariesCaughtIds.includes(sp.id)) {
          state.biomeSystemState.legendariesCaughtIds.push(sp.id);
        }
      }
      syncLeadPartnerFields(t);

      const breakPrefix =
        breakFrees > 0
          ? `after ${wildMon.name} shattered free ${breakFrees} time${breakFrees > 1 ? 's' : ''}, `
          : '';
      const legBanner = sp.rarity === 'Legendary' ? 'LEGENDARY CAPTURE! ' : '';
      const typeStr = sp.secondaryElement ? `${sp.element}/${sp.secondaryElement}` : sp.element;
      const orbArticle = /^[AEIOU]/i.test(orbDef.name) ? 'an' : 'a';
      const capLead = passedPrefix
        ? `${passedPrefix}${t.name} steps up and ${breakPrefix}hurls ${orbArticle} ${orbDef.name}`
        : breakPrefix
        ? `${breakPrefix.charAt(0).toUpperCase()}${breakPrefix.slice(1)}${t.name} hurls ${orbArticle} ${orbDef.name}`
        : `${t.name} hurls ${orbArticle} ${orbDef.name}`;
      logs.push({
        id: makeLogId(),
        text: `${legBanner}${capLead} and locks down the wild ${caughtMon.name} (Lv.${caughtMon.level} ${sp.rarity} ${typeStr})—bringing ${t.name}'s squad to ${party.length}/6!${swapNote}`,
        category: 'wildlife',
        involvedIds: [t.id],
        locationId: t.location,
      });

      if (droppedMon) {
        handoffDiscardedMonsterToTeammates(state, t, droppedMon, logs, makeLogId, whenLabel);
      }

      return { captured: true, orbsUsed, breakFrees, escaped: false, replacedWeakest };
    }

    // Broke free!
    breakFrees += 1;
    orbLogBits.push(orbDef.shortName);

    // Escape chance rises sharply after every break-free (stronger monsters flee faster!)
    const rarityFleeBonus =
      sp.rarity === 'Legendary'
        ? 0.16
        : sp.rarity === 'Apex'
        ? 0.12
        : sp.rarity === 'Rare'
        ? 0.08
        : 0;
    const escapeProb = Math.min(0.92, 0.22 + breakFrees * 0.22 + rarityFleeBonus);
    if (Math.random() < escapeProb) {
      escaped = true;
      break;
    }
  }

  const orbSummary =
    orbsUsed === 1
      ? `${/^[AEIOU]/i.test(orbLogBits[0] ?? '') ? 'an' : 'a'} ${orbLogBits[0]}`
      : `${orbsUsed} orbs (${orbLogBits.join(', ')})`;

  if (escaped) {
    logs.push({
      id: makeLogId(),
      text: `${passedPrefix}${t.name} tries to capture the wild ${wildMon.name} (Lv.${wildMon.level} ${sp.rarity}) with ${orbSummary}, but it violently shatters free ${breakFrees > 1 ? `${breakFrees} times ` : ''}and escapes into the wilds!`,
      category: 'wildlife',
      involvedIds: [t.id],
      locationId: t.location,
    });
  } else {
    logs.push({
      id: makeLogId(),
      text: `${passedPrefix ? `${passedPrefix}${t.name} attempts to catch it, but the` : 'The'} wild ${wildMon.name} (Lv.${wildMon.level} ${sp.rarity}) breaks out of ${orbSummary} until ${t.name} breaks off the capture attempt!`,
      category: 'wildlife',
      involvedIds: [t.id],
      locationId: t.location,
    });
  }

  return { captured: false, orbsUsed, breakFrees, escaped, replacedWeakest: false };
}

/**
 * Loots monsters and capture orbs from a slain enemy tribute, fallen ally, OR defeated Rocketeer
 * (NO capture orbs needed!).
 * Combines winner's party + looted monsters, keeping up to the 6 strongest monsters!
 * When the looter is on a team, any discarded or unclaimed monsters are offered to nearby teammates.
 */
export function lootMonstersFromDefeated(
  winner: TributeState,
  defeatedMonsters: OwnedMonster[],
  defeatedOrbs: CaptureOrbInventory | undefined,
  sourceLabel: string,
  logs: LogEntry[],
  makeLogId: () => string,
  phaseLabel?: string,
  victimTribute?: TributeState,
  state?: EngineState,
  isFallenAlly = false
): { keptNewCount: number; droppedCount: number } {
  // Guard against double-looting the same dead tribute's monsters & orbs
  if (victimTribute?.biomeState?.monstersLooted) {
    return { keptNewCount: 0, droppedCount: 0 };
  }
  if (victimTribute) {
    if (!victimTribute.biomeState) victimTribute.biomeState = {};
    victimTribute.biomeState.monstersLooted = true;
  }

  const party = ensureTributeMonsterParty(winner);

  // Loot capture orbs first (and zero them out on the dead tribute so they are never duplicated)
  let orbsLootedText = '';
  if (defeatedOrbs) {
    const inv = winner.biomeState!.captureOrbs!;
    const s = defeatedOrbs.snare ?? 0;
    const d = defeatedOrbs.dread ?? 0;
    const a = defeatedOrbs.apex ?? 0;
    if (s + d + a > 0) {
      inv.snare += s;
      inv.dread += d;
      inv.apex += a;
      defeatedOrbs.snare = 0;
      defeatedOrbs.dread = 0;
      defeatedOrbs.apex = 0;
      const parts: string[] = [];
      if (s > 0) parts.push(`${s} Snare`);
      if (d > 0) parts.push(`${d} Dread`);
      if (a > 0) parts.push(`${a} Apex`);
      orbsLootedText = ` plus ${parts.join(', ')} Orb${s + d + a > 1 ? 's' : ''}`;
    }
  }

  const sourceOwnerPhrase = isFallenAlly ? `fallen ally ${sourceLabel}` : sourceLabel;

  if (!defeatedMonsters || defeatedMonsters.length === 0) {
    if (orbsLootedText) {
      logs.push({
        id: makeLogId(),
        text: isFallenAlly
          ? `${winner.name} recovers ${orbsLootedText.trim().replace(/^plus /, '')} from fallen ally ${sourceLabel}.`
          : `${winner.name} strips ${orbsLootedText.trim().replace(/^plus /, '')} off ${sourceLabel}.`,
        category: 'supply',
        involvedIds: victimTribute ? [winner.id, victimTribute.id] : [winner.id],
        locationId: winner.location,
      });
    }
    return { keptNewCount: 0, droppedCount: 0 };
  }

  // Convert defeated monsters into looted clones (revived at low loyalty when taken from a fallen foe!)
  const sourceByCloneUid = new Map<string, OwnedMonster>();
  const incoming: OwnedMonster[] = defeatedMonsters.map((m) => {
    const sp = getMonsterById(m.speciesId);
    const aff = sp ? getTributeElementAffinity(winner, sp.element, sp.secondaryElement) : null;
    const baseLoy = Math.max(
      25,
      Math.min(82, 48 + (winner.cha - 2) * 5 + (aff?.loyaltyBonus ?? 0) - (m.rarity === 'Legendary' ? 14 : m.rarity === 'Apex' ? 8 : 0))
    );
    const cloneUid = nextMonUid(`loot_${m.speciesId}`);
    sourceByCloneUid.set(cloneUid, m);
    return {
      ...m,
      uid: cloneUid,
      alive: isFallenAlly ? m.alive : false, // Standing monsters from a fallen ally stay ready; defeated monsters revive at night's end
      loyalty: baseLoy,
      origin: 'looted',
      originalOwnerName: m.originalOwnerName ?? sourceLabel,
      lootedFromName: sourceLabel,
      lootedByName: undefined,
      lootedWhen: phaseLabel,
      moves: [...m.moves],
    };
  });

  const existingUids = new Set(party.map((m) => m.uid));
  const combined = [...party, ...incoming];
  combined.sort((a, b) => getOwnedMonsterPower(b, winner) - getOwnedMonsterPower(a, winner));

  const kept = combined.slice(0, MAX_MONSTER_PARTY_SIZE);
  const keptUids = new Set(kept.map((m) => m.uid));
  const keptNew = kept.filter((m) => !existingUids.has(m.uid));
  const droppedOwn = party.filter((m) => !keptUids.has(m.uid));
  const unclaimedIncoming = incoming.filter((m) => !keptUids.has(m.uid));
  const droppedCount = combined.length - kept.length;
  const replacementLabel =
    keptNew.length > 0
      ? keptNew.map((m) => `${m.name} (Lv.${m.level} ${m.rarity})`).join(', ')
      : `stronger looted monsters from ${sourceLabel}`;

  // Record discarded monsters on the winner's history with when & what replaced them!
  for (const dropped of droppedOwn) {
    markMonsterHistoryRemoved(
      winner,
      dropped,
      'discarded',
      phaseLabel ?? 'During battle looting',
      replacementLabel
    );
  }
  for (const claimed of keptNew) {
    upsertMonsterHistoryEntry(winner, claimed, 'active', phaseLabel);
  }

  // Stamp the defeated tribute's original monster records & history with who looted them & when!
  for (const claimed of keptNew) {
    const src = sourceByCloneUid.get(claimed.uid);
    if (src) {
      src.lootedByName = winner.name;
      if (phaseLabel) src.lootedWhen = phaseLabel;
      if (victimTribute) {
        markMonsterHistoryRemoved(
          victimTribute,
          src,
          'looted',
          phaseLabel,
          `looted by ${winner.name}`
        );
      }
    }
  }

  winner.biomeState!.monsterParty = kept;
  syncLeadPartnerFields(winner);

  if (keptNew.length > 0) {
    const claimedNames = keptNew.map((m) => `${m.name} (Lv.${m.level} ${m.rarity})`).join(', ');
    const capNote =
      droppedCount > 0
        ? `, keeping ${winner.pronouns === 'he/him' ? 'his' : winner.pronouns === 'she/her' ? 'her' : 'their'} ${kept.length} strongest monsters`
        : ` (${kept.length}/6 squad)`;
    const claimVerb = isFallenAlly ? 'recovers' : 'claims';
    const hasDowned = keptNew.some((m) => !m.alive);
    const reviveNote = hasDowned
      ? " (Defeated monsters will revive inside their orbs at night's end.)"
      : '';
    logs.push({
      id: makeLogId(),
      text: `${winner.name} ${claimVerb} ${claimedNames} from ${sourceOwnerPhrase}'s belt without needing capture orbs${orbsLootedText}${capNote}!${reviveNote}`,
      category: 'supply',
      involvedIds: victimTribute ? [winner.id, victimTribute.id] : [winner.id],
      locationId: winner.location,
    });
  } else if (orbsLootedText) {
    logs.push({
      id: makeLogId(),
      text: `${winner.name} leaves ${sourceOwnerPhrase}'s weaker monsters since ${winner.pronouns === 'he/him' ? 'his' : winner.pronouns === 'she/her' ? 'her' : 'their'} 6-monster squad is stronger, but ${isFallenAlly ? 'recovers' : 'loots'}${orbsLootedText}.`,
      category: 'supply',
      involvedIds: victimTribute ? [winner.id, victimTribute.id] : [winner.id],
      locationId: winner.location,
    });
  }

  // Hand off any discarded own monsters or unclaimed looted monsters to living teammates in the same location
  if (state && winner.teamId) {
    const leftovers = [...droppedOwn, ...unclaimedIncoming].sort(
      (a, b) => getOwnedMonsterPower(b) - getOwnedMonsterPower(a)
    );
    for (const leftover of leftovers) {
      const handoff = handoffDiscardedMonsterToTeammates(
        state,
        winner,
        leftover,
        logs,
        makeLogId,
        phaseLabel,
        sourceLabel
      );
      if (handoff.accepted && handoff.firstRecipient) {
        const src = sourceByCloneUid.get(leftover.uid);
        if (src) {
          src.lootedByName = handoff.firstRecipient.name;
          if (phaseLabel) src.lootedWhen = phaseLabel;
          if (victimTribute) {
            markMonsterHistoryRemoved(
              victimTribute,
              src,
              'looted',
              phaseLabel,
              `looted by ${handoff.firstRecipient.name}`
            );
          }
        }
      }
    }
  }

  return { keptNewCount: keptNew.length, droppedCount };
}

/**
 * Resolves a sequential ONE-AT-A-TIME monster battle between a Tribute's standing party
 * and an enemy monster roster (Wild monster [1], Rocketeer [1-3], or Gym Leader [3-6]).
 * Returns who won, summary narrative, disobedience/mutiny flags, and remaining standing counts.
 */
export function resolveSequentialPvEBattle(
  t: TributeState,
  enemyParty: OwnedMonster[],
  enemyLabel: string,
  weather: WeatherType,
  logs: LogEntry[],
  makeLogId: () => string,
  enemyStrengthScale = 1.0,
  isWildEncounter = false
): {
  tributeWon: boolean;
  mutinyDeath: boolean;
  mutinyMonsterName?: string;
  killerMonsterName: string;
  killerSpecies: DarkMonsterSpecies | null;
  killerMoveName: string;
  killerElement: MonsterElement;
  lastDefenderMonsterName: string;
  tributeMonstersKOd: number;
  enemyMonstersDefeated: number;
  winningTributeMonster?: OwnedMonster;
} {
  const tParty = ensureTributeMonsterParty(t);
  let tributeMonstersKOd = 0;
  let enemyMonstersDefeated = 0;

  // Give every active monster a real HP pool that carries across sequential rounds!
  const tHp = tParty.map((m) =>
    m.alive ? Math.round(getOwnedMonsterPower(m, t, weather, t.location) * 3.4 + 14) : 0
  );
  const eHp = enemyParty.map((m) =>
    m.alive
      ? Math.round(
          getOwnedMonsterPower(m, undefined, weather, t.location) * enemyStrengthScale * 3.2 + 12
        )
      : 0
  );

  let tIdx = tParty.findIndex((m, idx) => m.alive && tHp[idx] > 0);
  let eIdx = enemyParty.findIndex((m, idx) => m.alive && eHp[idx] > 0);
  let lastEnemyWinner: OwnedMonster = enemyParty[0];
  let lastTributeWinner: OwnedMonster | undefined = tParty[tIdx >= 0 ? tIdx : 0];
  let lastEnemyMoveName = 'Savage Rend';
  let lastEnemyElement: MonsterElement = 'Sanguine';
  let lastDefenderMonsterName = tParty[tIdx >= 0 ? tIdx : 0]?.name ?? 'partner';
  let disobedienceHappened = false;

  // For multi-monster battles (Rocketeers, Gym Leaders, or tribute with multiple standing beasts), log each downed monster & release!
  const logEveryDown =
    enemyParty.length > 1 || tParty.filter((m) => m.alive).length > 1;

  while (tIdx >= 0 && eIdx >= 0) {
    const tMon = tParty[tIdx];
    const eMon = enemyParty[eIdx];
    const tSp = getMonsterById(tMon.speciesId);
    const eSp = getMonsterById(eMon.speciesId);

    // Loyalty & Disobedience / Mutiny check per active bout
    let disobeyMult = 1.0;
    if (tMon.loyalty < 48) {
      const disobeyChance = (52 - tMon.loyalty) / 100;
      if (Math.random() < disobeyChance) {
        if (
          tMon.loyalty < 26 &&
          (tMon.corrupted || tMon.rarity === 'Legendary' || tMon.rarity === 'Apex' || tMon.stage >= 3) &&
          Math.random() < 0.25
        ) {
          logs.push({
            id: makeLogId(),
            text: `MONSTER MUTINY! ${t.name}'s disloyal ${tMon.name} (Loyalty ${tMon.loyalty}%) snarls at ${t.name}'s command during the clash with ${enemyLabel}, whips around, and tears its own tamer apart instead!`,
            category: 'combat',
            involvedIds: [t.id],
            locationId: t.location,
          });
          return {
            tributeWon: false,
            mutinyDeath: true,
            mutinyMonsterName: tMon.name,
            killerMonsterName: tMon.name,
            killerSpecies: tSp,
            killerMoveName: tSp?.signatureMove ?? 'Savage Rend',
            killerElement: tSp?.element ?? 'Sanguine',
            lastDefenderMonsterName: tMon.name,
            tributeMonstersKOd,
            enemyMonstersDefeated,
          };
        }
        disobeyMult = 0.78;
        disobedienceHappened = true;
      }
    }

    const tPower = getOwnedMonsterPower(tMon, t, weather, t.location) * disobeyMult;
    const ePower =
      getOwnedMonsterPower(eMon, undefined, weather, t.location) * enemyStrengthScale;

    const tMatch =
      tSp && eSp
        ? getDualElementMatchup(tSp.element, tSp.secondaryElement, eSp.element, eSp.secondaryElement)
        : { multiplier: 1, label: 'neutral' as const, bestAttackElement: 'Pyroclast' as MonsterElement };
    const eMatch =
      tSp && eSp
        ? getDualElementMatchup(eSp.element, eSp.secondaryElement, tSp.element, tSp.secondaryElement)
        : { multiplier: 1, label: 'neutral' as const, bestAttackElement: 'Pyroclast' as MonsterElement };

    const tSpd = tSp?.stats.spd ?? 5;
    const eSpd = eSp?.stats.spd ?? 5;
    let tFirst = tSpd > eSpd ? true : eSpd > tSpd ? false : Math.random() < 0.5;

    // Exchange blows until one of the two active monsters hits 0 HP!
    let guard = 0;
    while (tHp[tIdx] > 0 && eHp[eIdx] > 0 && guard < 24) {
      guard += 1;
      const tDmg = Math.max(
        3,
        Math.round(tPower * tMatch.multiplier * (0.72 + Math.random() * 0.42))
      );
      const eDmg = Math.max(
        3,
        Math.round(ePower * eMatch.multiplier * (0.72 + Math.random() * 0.42))
      );

      if (tFirst) {
        eHp[eIdx] -= tDmg;
        if (eHp[eIdx] > 0) tHp[tIdx] -= eDmg;
      } else {
        tHp[tIdx] -= eDmg;
        if (tHp[tIdx] > 0) eHp[eIdx] -= tDmg;
      }
      tFirst = !tFirst;
    }

    if (eHp[eIdx] <= 0) {
      eMon.alive = false;
      enemyMonstersDefeated += 1;
      tMon.kills += 1;
      lastTributeWinner = tMon;
      const remEnemy = enemyParty.filter((m, idx) => m.alive && eHp[idx] > 0).length;
      const nextEIdx = enemyParty.findIndex((m, idx) => m.alive && eHp[idx] > 0);
      if (logEveryDown) {
        const picked = pickMonsterCombatMove(tSp, tMon.moves);
        const downMsg = generateMonsterDownedMessage({
          attackerMonName: `${tMon.name} (Lv.${tMon.level})`,
          attackerSpecies: tSp,
          attackerOwner: t.name,
          attackerIsWild: false,
          defenderMonName: `${eMon.name} (Lv.${eMon.level})`,
          defenderSpecies: eSp,
          defenderOwner: enemyLabel,
          defenderIsWild: isWildEncounter,
          moveName: picked.moveName,
          attackElement: picked.element,
          effectiveness: tMatch.label,
          remainingDefenderMonsters: remEnemy,
        });
        logs.push({
          id: makeLogId(),
          text: downMsg,
          category: 'combat',
          involvedIds: [t.id],
          locationId: t.location,
        });
        if (!isWildEncounter && nextEIdx >= 0) {
          const nextE = enemyParty[nextEIdx];
          logs.push({
            id: makeLogId(),
            text: `${enemyLabel} recalls the downed ${eMon.name} and hurls out ${nextE.name} (Lv.${nextE.level}${nextE.rarity === 'Legendary' ? ' · LEGENDARY' : ''})!`,
            category: 'combat',
            involvedIds: [t.id],
            locationId: t.location,
          });
        }
      }
      eIdx = nextEIdx;
    } else {
      tMon.alive = false;
      tributeMonstersKOd += 1;
      if (tMon.corrupted || tMon.origin === 'looted') {
        tMon.loyalty = Math.max(8, tMon.loyalty - 6);
      }
      lastEnemyWinner = eMon;
      lastDefenderMonsterName = tMon.name;
      const picked = pickMonsterCombatMove(eSp, eMon.moves);
      lastEnemyMoveName = picked.moveName;
      lastEnemyElement = picked.element;
      const remTrib = tParty.filter((m, idx) => m.alive && tHp[idx] > 0).length;
      const nextTIdx = tParty.findIndex((m, idx) => m.alive && tHp[idx] > 0);
      if (logEveryDown) {
        const downMsg = generateMonsterDownedMessage({
          attackerMonName: `${eMon.name} (Lv.${eMon.level})`,
          attackerSpecies: eSp,
          attackerOwner: enemyLabel,
          attackerIsWild: isWildEncounter,
          defenderMonName: `${tMon.name} (Lv.${tMon.level})`,
          defenderSpecies: tSp,
          defenderOwner: t.name,
          defenderIsWild: false,
          moveName: picked.moveName,
          attackElement: picked.element,
          effectiveness: eMatch.label,
          remainingDefenderMonsters: remTrib,
        });
        logs.push({
          id: makeLogId(),
          text: downMsg,
          category: 'combat',
          involvedIds: [t.id],
          locationId: t.location,
        });
        if (nextTIdx >= 0) {
          const nextT = tParty[nextTIdx];
          logs.push({
            id: makeLogId(),
            text: `${t.name} recalls the fallen ${tMon.name} and releases ${nextT.name} (Lv.${nextT.level}) to keep fighting!`,
            category: 'combat',
            involvedIds: [t.id],
            locationId: t.location,
          });
        }
      }
      tIdx = nextTIdx;
    }
  }

  const tributeWon = enemyParty.every((m) => !m.alive);
  if (disobedienceHappened && tributeWon) {
    logs.push({
      id: makeLogId(),
      text: `${t.name}'s unruly monster hesitated mid-fight against ${isWildEncounter ? `the ${enemyLabel}` : enemyLabel}, nearly costing the clash before ${t.name} forced compliance.`,
      category: 'combat',
      involvedIds: [t.id],
      locationId: t.location,
    });
  }
  syncLeadPartnerFields(t);

  return {
    tributeWon,
    mutinyDeath: false,
    killerMonsterName: lastEnemyWinner?.name ?? 'feral monster',
    killerSpecies: getMonsterById(lastEnemyWinner?.speciesId),
    killerMoveName: lastEnemyMoveName,
    killerElement: lastEnemyElement,
    lastDefenderMonsterName,
    tributeMonstersKOd,
    enemyMonstersDefeated,
    winningTributeMonster: lastTributeWinner,
  };
}

/**
 * Picks a wild monster appropriate for the tribute's location, current weather, and game day,
 * including rare conditional checks for the 12 Legendaries!
 */
export function getEngineWeather(state: EngineState): WeatherType {
  if (state.isBloodMoon) return 'blood_moon';
  if (state.isThunderstormPhase) return 'thunderstorm';
  if (state.isHeatwaveDay) return 'heatwave';
  if (state.isFoggy) return 'fog';
  return 'clear';
}

export function spawnWildMonsterForEncounter(
  state: EngineState,
  location: LocationId,
  weather: WeatherType
): OwnedMonster {
  const isNight = Boolean(state.isNightPhase);
  const day = state.dayNumber;
  const caughtLegIds = new Set(state.biomeSystemState?.legendariesCaughtIds ?? []);

  // 1. Check rare Legendary spawn conditions!
  const eligibleLegendaries = LEGENDARY_MONSTERS.filter((leg) => {
    if (caughtLegIds.has(leg.id)) return false;
    const cond = leg.legendaryCondition;
    if (!cond) return false;
    if (!cond.locations.includes(location)) return false;
    if (cond.minDay && day < cond.minDay) return false;
    if (cond.nightOnly && !isNight) return false;
    if (cond.weathers && cond.weathers.length > 0 && !cond.weathers.includes(weather)) {
      return false;
    }
    return true;
  });

  // Rare chance (~3.2%) when exact Legendary conditions align (unless disabled in options)!
  if (state.config.companionLegendaryEncountersEnabled !== false && eligibleLegendaries.length > 0 && Math.random() < 0.032) {
    const leg = eligibleLegendaries[Math.floor(Math.random() * eligibleLegendaries.length)];
    if (!state.biomeSystemState) state.biomeSystemState = {};
    if (!state.biomeSystemState.legendariesEncounteredIds) {
      state.biomeSystemState.legendariesEncounteredIds = [];
    }
    if (!state.biomeSystemState.legendariesEncounteredIds.includes(leg.id)) {
      state.biomeSystemState.legendariesEncounteredIds.push(leg.id);
    }
    const legLevel = Math.min(12, Math.max(5, 3 + day + Math.floor(Math.random() * 2)));
    return createOwnedMonster(leg, legLevel, 1, 'wild');
  }

  // 2. Standard wild encounter weighted by rarity + location habitat + weather preference
  const nonLegendaries = DARK_MONSTER_CATALOG.filter((m) => m.rarity !== 'Legendary');
  const rarityWeights: Record<MonsterRarity, number> = {
    Common: 46,
    Uncommon: 29,
    Rare: day >= 2 ? 17 : 10,
    Apex: day >= 2 ? 7.5 : 2.0,
    Legendary: 0,
  };

  const weighted = nonLegendaries.map((m) => {
    let w = rarityWeights[m.rarity] ?? 10;
    // Strong location habitat preference
    if (m.preferredLocations.includes(location)) {
      w *= 3.4;
    } else {
      w *= 0.45;
    }
    // Weather affinity boost
    if (m.preferredWeathers && m.preferredWeathers.includes(weather)) {
      w *= 2.4;
    }
    return { species: m, weight: w };
  });

  const totalW = weighted.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * totalW;
  let chosen = weighted[0].species;
  for (const item of weighted) {
    r -= item.weight;
    if (r <= 0) {
      chosen = item.species;
      break;
    }
  }

  const baseLvl =
    chosen.rarity === 'Apex'
      ? 2 + day
      : chosen.rarity === 'Rare'
      ? 1 + day
      : Math.max(1, Math.floor(day * 0.8));
  const lvl = Math.max(1, Math.min(12, baseLvl + Math.floor(Math.random() * 2)));
  return createOwnedMonster(chosen, lvl, undefined, 'wild');
}

/**
 * Decides whether a tribute tries to flee an outmatched encounter (Wild / Rocketeer / Gym).
 * Brave tributes are much less likely to flee; Cowardly tributes are much more likely to flee!
 */
export function rollOutmatchedFleeDecision(
  t: TributeState,
  tributePower: number,
  enemyPower: number
): { wantsToFlee: boolean; fledSafely: boolean } {
  if (enemyPower <= tributePower * 1.05) {
    return { wantsToFlee: false, fledSafely: false };
  }
  const ratio = enemyPower / Math.max(1, tributePower);
  let fleeDesire = 0.25 + Math.min(0.45, (ratio - 1.05) * 0.55);
  if (t.courage === 'cowardly') fleeDesire += 0.3;
  else if (t.courage === 'brave') fleeDesire -= 0.28;
  fleeDesire = Math.max(0.05, Math.min(0.92, fleeDesire));

  if (Math.random() >= fleeDesire) {
    return { wantsToFlee: false, fledSafely: false };
  }

  // Flee success scales with DEX and lead monster SPD
  const leadSp = getMonsterById(t.biomeState?.partnerMonsterId);
  const fleeSuccessProb = Math.min(
    0.88,
    0.42 + t.dex * 0.08 + ((leadSp?.stats.spd ?? 5) - 5) * 0.03
  );
  return {
    wantsToFlee: true,
    fledSafely: Math.random() < fleeSuccessProb,
  };
}

function formatAllyNamesList(allies: TributeState[]): string {
  const names = allies.map((a) => a.name);
  if (names.length === 0) return 'the team';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

function resolveEncounterAllies(
  state: EngineState,
  lead: TributeState,
  groupMembers?: TributeState[]
): TributeState[] {
  const map = new Map<string, TributeState>();
  if (lead.alive) map.set(lead.id, lead);
  if (groupMembers && groupMembers.length > 0) {
    for (const m of groupMembers) {
      if (m.alive && m.location === lead.location && (lead.teamId ? m.teamId === lead.teamId : m.id === lead.id)) {
        map.set(m.id, m);
      }
    }
  } else if (lead.teamId) {
    for (const m of Object.values(state.tributes)) {
      if (m.alive && m.teamId === lead.teamId && m.location === lead.location) {
        map.set(m.id, m);
      }
    }
  }
  return Array.from(map.values());
}

/**
 * Resolves a team-assisted PvE monster battle (Wild Monster or Syndicate Rocketeer) where
 * every teammate in the group with standing monsters fields one active monster simultaneously!
 * (Never used for Gym Wardens, which remain strictly 1v1 solo challenges.)
 */
export function resolveTeamSequentialPvEBattle(
  allies: TributeState[],
  enemyParty: OwnedMonster[],
  enemyLabel: string,
  weather: WeatherType,
  logs: LogEntry[],
  makeLogId: () => string,
  enemyStrengthScale = 1.0,
  isWildEncounter = false
): {
  tributeWon: boolean;
  finishingAlly: TributeState;
  winningTributeMonster?: OwnedMonster;
  participatingAllies: TributeState[];
  activeHelpingMonsters: Array<{ tribute: TributeState; mon: OwnedMonster }>;
  mutinyVictims: Array<{ tribute: TributeState; monsterName: string }>;
  killerMonsterName: string;
  killerSpecies: DarkMonsterSpecies | null;
  killerMoveName: string;
  killerElement: MonsterElement;
  lastDefenderMonsterName: string;
  tributeMonstersKOd: number;
  enemyMonstersDefeated: number;
} {
  if (allies.length <= 1) {
    const solo = allies[0];
    const res = resolveSequentialPvEBattle(
      solo,
      enemyParty,
      enemyLabel,
      weather,
      logs,
      makeLogId,
      enemyStrengthScale,
      isWildEncounter
    );
    return {
      tributeWon: res.tributeWon,
      finishingAlly: solo,
      winningTributeMonster: res.winningTributeMonster,
      participatingAllies: [solo],
      activeHelpingMonsters: [],
      mutinyVictims: res.mutinyDeath
        ? [{ tribute: solo, monsterName: res.mutinyMonsterName ?? 'partner' }]
        : [],
      killerMonsterName: res.killerMonsterName,
      killerSpecies: res.killerSpecies,
      killerMoveName: res.killerMoveName,
      killerElement: res.killerElement,
      lastDefenderMonsterName: res.lastDefenderMonsterName,
      tributeMonstersKOd: res.tributeMonstersKOd,
      enemyMonstersDefeated: res.enemyMonstersDefeated,
    };
  }

  const loc = allies[0].location;
  const eHp = enemyParty.map((m) =>
    m.alive
      ? Math.round(
          getOwnedMonsterPower(m, undefined, weather, loc) * enemyStrengthScale * 3.2 + 12
        )
      : 0
  );
  let eIdx = enemyParty.findIndex((m, idx) => m.alive && eHp[idx] > 0);

  interface AllyPvETracker {
    tribute: TributeState;
    party: OwnedMonster[];
    hp: number[];
    activeIdx: number;
    defeated: boolean;
    mutinyKilled: boolean;
    lastUsedMon?: OwnedMonster;
  }

  const trackers: AllyPvETracker[] = allies.map((a) => {
    const party = ensureTributeMonsterParty(a);
    const hp = party.map((m) =>
      m.alive ? Math.round(getOwnedMonsterPower(m, a, weather, a.location) * 3.4 + 14) : 0
    );
    const activeIdx = party.findIndex((m, idx) => m.alive && hp[idx] > 0);
    return {
      tribute: a,
      party,
      hp,
      activeIdx,
      defeated: activeIdx < 0,
      mutinyKilled: false,
      lastUsedMon: activeIdx >= 0 ? party[activeIdx] : undefined,
    };
  });

  const activeAllies = () => trackers.filter((tr) => !tr.defeated && !tr.mutinyKilled && tr.activeIdx >= 0);
  const participatingAllies = trackers.filter((tr) => tr.activeIdx >= 0).map((tr) => tr.tribute);
  const involvedAllyIds = participatingAllies.map((a) => a.id);

  let tributeMonstersKOd = 0;
  let enemyMonstersDefeated = 0;
  let lastEnemyWinner: OwnedMonster = enemyParty[0];
  let lastEnemyMoveName = 'Savage Rend';
  let lastEnemyElement: MonsterElement = 'Sanguine';
  let lastDefenderMonsterName =
    trackers.find((tr) => tr.activeIdx >= 0)?.party[
      trackers.find((tr) => tr.activeIdx >= 0)!.activeIdx
    ]?.name ?? 'partner';
  let finishingAlly: TributeState = participatingAllies[0] ?? allies[0];
  let winningTributeMonster: OwnedMonster | undefined =
    trackers.find((tr) => tr.activeIdx >= 0)?.lastUsedMon;
  const mutinyVictims: Array<{ tribute: TributeState; monsterName: string }> = [];
  const checkedLoyaltyKeys = new Set<string>();

  let safety = 0;
  while (eIdx >= 0 && activeAllies().length > 0 && safety < 100) {
    safety += 1;
    const eMon = enemyParty[eIdx];
    const eSp = getMonsterById(eMon.speciesId);

    // Loyalty / Mutiny check once per (ally, monster, enemyIdx) bout
    const disobeyMultById = new Map<string, number>();
    for (const tr of activeAllies()) {
      const aMon = tr.party[tr.activeIdx];
      const loyKey = `${tr.tribute.id}_${aMon.uid}_${eIdx}`;
      if (!checkedLoyaltyKeys.has(loyKey)) {
        checkedLoyaltyKeys.add(loyKey);
        if (aMon.loyalty < 48) {
          const disobeyChance = (52 - aMon.loyalty) / 100;
          if (Math.random() < disobeyChance) {
            if (
              aMon.loyalty < 26 &&
              (aMon.corrupted || aMon.rarity === 'Legendary' || aMon.rarity === 'Apex' || aMon.stage >= 3) &&
              Math.random() < 0.25
            ) {
              tr.mutinyKilled = true;
              tr.defeated = true;
              mutinyVictims.push({ tribute: tr.tribute, monsterName: aMon.name });
              logs.push({
                id: makeLogId(),
                text: `MONSTER MUTINY! ${tr.tribute.name}'s disloyal ${aMon.name} (Loyalty ${aMon.loyalty}%) snarls at ${tr.tribute.name}'s command during the clash with ${enemyLabel}, whips around, and tears its own tamer apart instead!`,
                category: 'combat',
                involvedIds: [tr.tribute.id],
                locationId: tr.tribute.location,
              });
              continue;
            }
            disobeyMultById.set(tr.tribute.id, 0.78);
          }
        }
      }
    }

    const currActive = activeAllies();
    if (currActive.length === 0) break;

    // Enemy focuses the active ally monster with the best matchup or lowest HP
    let focusTr = currActive[0];
    let bestFocusScore = -999;
    for (const tr of currActive) {
      const m = tr.party[tr.activeIdx];
      const mSp = getMonsterById(m.speciesId);
      const match =
        eSp && mSp
          ? getDualElementMatchup(eSp.element, eSp.secondaryElement, mSp.element, mSp.secondaryElement).multiplier
          : 1;
      const score = match * 10 - tr.hp[tr.activeIdx] * 0.08 + Math.random() * 2;
      if (score > bestFocusScore) {
        bestFocusScore = score;
        focusTr = tr;
      }
    }

    const ePower =
      getOwnedMonsterPower(eMon, undefined, weather, loc) * enemyStrengthScale;
    const eSpd = eSp?.stats.spd ?? 5;

    // Exchange ticks until either the enemy monster or the focused ally monster drops
    let guard = 0;
    let killerTracker: AllyPvETracker | null = null;
    while (eHp[eIdx] > 0 && focusTr.hp[focusTr.activeIdx] > 0 && guard < 24) {
      guard += 1;
      // Order active allies + enemy by speed
      const actors: Array<{ kind: 'enemy' } | { kind: 'ally'; tr: AllyPvETracker; spd: number }> = [
        { kind: 'enemy' },
        ...currActive.map((tr) => ({
          kind: 'ally' as const,
          tr,
          spd: getMonsterById(tr.party[tr.activeIdx].speciesId)?.stats.spd ?? 5,
        })),
      ];
      actors.sort((a, b) => {
        const sA = a.kind === 'enemy' ? eSpd : a.spd;
        const sB = b.kind === 'enemy' ? eSpd : b.spd;
        return sB - sA + (Math.random() - 0.5) * 1.5;
      });

      for (const act of actors) {
        if (eHp[eIdx] <= 0 || focusTr.hp[focusTr.activeIdx] <= 0) break;
        if (act.kind === 'enemy') {
          const fMon = focusTr.party[focusTr.activeIdx];
          const fSp = getMonsterById(fMon.speciesId);
          const eMatch =
            eSp && fSp
              ? getDualElementMatchup(eSp.element, eSp.secondaryElement, fSp.element, fSp.secondaryElement)
              : { multiplier: 1, label: 'neutral' as const };
          const eDmg = Math.max(
            3,
            Math.round(ePower * eMatch.multiplier * (0.72 + Math.random() * 0.42))
          );
          focusTr.hp[focusTr.activeIdx] -= eDmg;
        } else {
          const tr = act.tr;
          if (tr.hp[tr.activeIdx] <= 0) continue;
          const aMon = tr.party[tr.activeIdx];
          const aSp = getMonsterById(aMon.speciesId);
          const aPower =
            getOwnedMonsterPower(aMon, tr.tribute, weather, tr.tribute.location) *
            (disobeyMultById.get(tr.tribute.id) ?? 1.0);
          const aMatch =
            aSp && eSp
              ? getDualElementMatchup(aSp.element, aSp.secondaryElement, eSp.element, eSp.secondaryElement)
              : { multiplier: 1, label: 'neutral' as const };
          const coordScale = currActive.length >= 2 ? 0.85 : 1.0;
          const aDmg = Math.max(
            3,
            Math.round(aPower * aMatch.multiplier * coordScale * (0.72 + Math.random() * 0.42))
          );
          eHp[eIdx] -= aDmg;
          tr.lastUsedMon = aMon;
          if (eHp[eIdx] <= 0) {
            killerTracker = tr;
            break;
          }
        }
      }
    }

    if (eHp[eIdx] <= 0) {
      eMon.alive = false;
      enemyMonstersDefeated += 1;
      const winTr = killerTracker ?? currActive[0];
      const winMon = winTr.party[winTr.activeIdx];
      winMon.kills += 1;
      finishingAlly = winTr.tribute;
      winningTributeMonster = winMon;
      const remEnemy = enemyParty.filter((m, idx) => m.alive && eHp[idx] > 0).length;
      const nextEIdx = enemyParty.findIndex((m, idx) => m.alive && eHp[idx] > 0);
      if (enemyParty.length > 1 || tributeMonstersKOd > 0) {
        const wSp = getMonsterById(winMon.speciesId);
        const wMatch =
          wSp && eSp
            ? getDualElementMatchup(wSp.element, wSp.secondaryElement, eSp.element, eSp.secondaryElement)
            : { multiplier: 1, label: 'neutral' as const };
        const picked = pickMonsterCombatMove(wSp, winMon.moves);
        const downMsg = generateMonsterDownedMessage({
          attackerMonName: `${winMon.name} (Lv.${winMon.level})`,
          attackerSpecies: wSp,
          attackerOwner: winTr.tribute.name,
          attackerIsWild: false,
          defenderMonName: `${eMon.name} (Lv.${eMon.level})`,
          defenderSpecies: eSp,
          defenderOwner: enemyLabel,
          defenderIsWild: isWildEncounter,
          moveName: picked.moveName,
          attackElement: picked.element,
          effectiveness: wMatch.label,
          remainingDefenderMonsters: remEnemy,
        });
        logs.push({
          id: makeLogId(),
          text: downMsg,
          category: 'combat',
          involvedIds: involvedAllyIds,
          locationId: loc,
        });
        if (!isWildEncounter && nextEIdx >= 0) {
          const nextE = enemyParty[nextEIdx];
          logs.push({
            id: makeLogId(),
            text: `${enemyLabel} recalls the downed ${eMon.name} and hurls out ${nextE.name} (Lv.${nextE.level}${nextE.rarity === 'Legendary' ? ' · LEGENDARY' : ''})!`,
            category: 'combat',
            involvedIds: involvedAllyIds,
            locationId: loc,
          });
        }
      }
      eIdx = nextEIdx;
    } else {
      const fMon = focusTr.party[focusTr.activeIdx];
      const fSp = getMonsterById(fMon.speciesId);
      fMon.alive = false;
      tributeMonstersKOd += 1;
      if (fMon.corrupted || fMon.origin === 'looted') {
        fMon.loyalty = Math.max(8, fMon.loyalty - 6);
      }
      lastEnemyWinner = eMon;
      lastDefenderMonsterName = fMon.name;
      const picked = pickMonsterCombatMove(eSp, eMon.moves);
      lastEnemyMoveName = picked.moveName;
      lastEnemyElement = picked.element;
      const eMatch =
        eSp && fSp
          ? getDualElementMatchup(eSp.element, eSp.secondaryElement, fSp.element, fSp.secondaryElement)
          : { multiplier: 1, label: 'neutral' as const };
      const nextAIdx = focusTr.party.findIndex((m, idx) => m.alive && focusTr.hp[idx] > 0);
      const remAllyOwn = focusTr.party.filter((m, idx) => m.alive && focusTr.hp[idx] > 0).length;
      const downMsg = generateMonsterDownedMessage({
        attackerMonName: `${eMon.name} (Lv.${eMon.level})`,
        attackerSpecies: eSp,
        attackerOwner: enemyLabel,
        attackerIsWild: isWildEncounter,
        defenderMonName: `${fMon.name} (Lv.${fMon.level})`,
        defenderSpecies: fSp,
        defenderOwner: focusTr.tribute.name,
        defenderIsWild: false,
        moveName: picked.moveName,
        attackElement: picked.element,
        effectiveness: eMatch.label,
        remainingDefenderMonsters: remAllyOwn,
      });
      logs.push({
        id: makeLogId(),
        text: downMsg,
        category: 'combat',
        involvedIds: involvedAllyIds,
        locationId: loc,
      });
      focusTr.activeIdx = nextAIdx;
      if (nextAIdx >= 0) {
        const nextM = focusTr.party[nextAIdx];
        focusTr.lastUsedMon = nextM;
        logs.push({
          id: makeLogId(),
          text: `${focusTr.tribute.name} recalls the fallen ${fMon.name} and releases ${nextM.name} (Lv.${nextM.level}) to keep backing up the team!`,
          category: 'combat',
          involvedIds: involvedAllyIds,
          locationId: loc,
        });
      } else {
        focusTr.defeated = true;
      }
    }
  }

  for (const a of allies) {
    syncLeadPartnerFields(a);
  }

  const activeHelpingMonsters: Array<{ tribute: TributeState; mon: OwnedMonster }> = [];
  for (const tr of trackers) {
    if (tr.mutinyKilled || tr.tribute.id === finishingAlly.id) continue;
    const helperMon = tr.activeIdx >= 0 ? tr.party[tr.activeIdx] : tr.lastUsedMon;
    if (helperMon) {
      activeHelpingMonsters.push({ tribute: tr.tribute, mon: helperMon });
    }
  }

  const tributeWon = enemyParty.every((m) => !m.alive);
  return {
    tributeWon,
    finishingAlly,
    winningTributeMonster,
    participatingAllies,
    activeHelpingMonsters,
    mutinyVictims,
    killerMonsterName: lastEnemyWinner?.name ?? 'feral monster',
    killerSpecies: getMonsterById(lastEnemyWinner?.speciesId),
    killerMoveName: lastEnemyMoveName,
    killerElement: lastEnemyElement,
    lastDefenderMonsterName,
    tributeMonstersKOd,
    enemyMonstersDefeated,
  };
}

/**
 * Runs a complete Wild Monster Random Encounter (combat + flee check + XP + Capture Orb loop + lethal death on defeat!).
 * When a tribute is on a team, teammates in the group fight alongside them!
 */
export function runWildMonsterEncounter(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  makeLogId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId?: string | null
  ) => void,
  groupMembers?: TributeState[]
): void {
  const weather = getEngineWeather(state);
  const allies = resolveEncounterAllies(state, t, groupMembers);
  if (allies.length === 0) return;

  const fighters = allies.filter((a) => ensureTributeMonsterParty(a).some((m) => m.alive));
  const wildMon = spawnWildMonsterForEncounter(state, t.location, weather);
  const wildSp = getMonsterById(wildMon.speciesId);
  const typeLabel = wildSp?.secondaryElement
    ? `${wildSp.element}/${wildSp.secondaryElement}`
    : wildMon.element;

  const wildScale = wildMon.rarity === 'Legendary' ? 0.92 : wildMon.rarity === 'Apex' ? 0.88 : 0.82;
  const wildPower = getOwnedMonsterPower(wildMon, undefined, weather, t.location) * wildScale;
  const allAllyIds = allies.map((a) => a.id);

  const isHybridMode = isHybridMonsterTamerMode(state);

  // If no standing monsters left across the entire group:
  // - In hybrid multi-gimmick mode, tributes CAN fight wild monsters directly with their own weapons & gimmicks!
  // - In pure Monster-Tamer mode, they attempt a desperate flee or get mauled defenseless.
  if (fighters.length === 0) {
    if (isHybridMode) {
      const directRes = resolveDirectTributesVsMonsters(
        state,
        allies,
        [wildMon],
        `wild ${wildMon.name}`,
        weather,
        logs,
        makeLogId,
        wildScale,
        true
      );
      if (directRes.tributesWon) {
        const finisher = directRes.finisher.alive ? directRes.finisher : allies.find((a) => a.alive) ?? t;
        const arsenal = describeTributeDirectArsenal(finisher);
        logs.push({
          id: makeLogId(),
          text:
            allies.length > 1
              ? `${formatAllyNamesList(allies)} fight the wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) directly—and ${finisher.name} brings it down using ${arsenal}!`
              : `With no standing monsters, ${finisher.name} faces the wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) directly and brings it down using ${arsenal}!`,
          category: 'wildlife',
          involvedIds: allAllyIds,
          locationId: t.location,
        });
        attemptWildCapture(state, finisher, wildMon, logs, makeLogId, {
          teamAllies: allies.filter((a) => a.alive),
        });
      } else {
        const wildMove = pickBattleMove(wildMon);
        for (const victim of allies) {
          if (!victim.alive) continue;
          logs.push({
            id: makeLogId(),
            text: `Despite fighting back with ${describeTributeDirectArsenal(victim)}, ${victim.name} is overwhelmed and slain by the wild ${wildMon.name}'s ${wildMove.name}!`,
            category: 'wildlife',
            involvedIds: [victim.id],
            locationId: t.location,
          });
          killTributeCb(victim, `slain in direct combat by a wild ${wildMon.name}`, null);
        }
      }
      return;
    }

    const bestDex = Math.max(...allies.map((a) => a.dex));
    if (Math.random() < 0.55 + bestDex * 0.07) {
      logs.push({
        id: makeLogId(),
        text:
          allies.length > 1
            ? `With all of the team's monsters still recovering in their orbs, ${formatAllyNamesList(allies)} spot a wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity}) and sprint clear together before it strikes!`
            : `With all of ${t.name}'s monsters still recovering in their orbs, ${t.name} spots a wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity}) and sprints clear before it strikes!`,
        category: 'wildlife',
        involvedIds: allAllyIds,
        locationId: t.location,
      });
      return;
    }
    logs.push({
      id: makeLogId(),
      text:
        allies.length > 1
          ? `A wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) ambushes ${formatAllyNamesList(allies)} while all of their monsters are knocked out—and ${wildMon.name} slaughters the defenseless group on the spot!`
          : `A wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) ambushes ${t.name} while all of ${t.name}'s monsters are knocked out—and ${wildMon.name} slaughters ${t.name} on the spot!`,
      category: 'wildlife',
      involvedIds: allAllyIds,
      locationId: t.location,
    });
    for (const victim of allies) {
      if (!victim.alive) continue;
      const cause = `torn apart by a wild ${wildMon.name} while ${victim.pronouns === 'he/him' ? 'his' : victim.pronouns === 'she/her' ? 'her' : 'their'} monsters were knocked out`;
      killTributeCb(victim, cause, null);
    }
    return;
  }

  const teamPower = fighters.reduce((sum, a) => {
    const st = ensureTributeMonsterParty(a).filter((m) => m.alive);
    return sum + getPartyTotalPower(st, a, weather, a.location);
  }, 0);

  const isTeamFight = fighters.length > 1;
  const fighterNames = formatAllyNamesList(fighters);
  const fighterIds = fighters.map((f) => f.id);

  // Legendary dramatic entrance announcement!
  const legTag =
    wildMon.rarity === 'Legendary'
      ? `LEGENDARY ENCOUNTER! The sky shifts as the mythical ${wildMon.name} (Lv.${wildMon.level} ${typeLabel}) confronts ${isTeamFight ? fighterNames : t.name}! `
      : '';

  // Outmatched flee check (using combined team power!)
  const fleeCheck = rollOutmatchedFleeDecision(fighters[0], teamPower, wildPower);
  if (fleeCheck.wantsToFlee && fleeCheck.fledSafely) {
    logs.push({
      id: makeLogId(),
      text: isTeamFight
        ? `${legTag}${fighterNames} sense how outmatched their squads are against the wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) and pull back together!`
        : `${legTag}${t.name} senses how outmatched ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} squad is against the wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) and successfully flees!`,
      category: 'wildlife',
      involvedIds: fighterIds,
      locationId: t.location,
    });
    return;
  }

  const fleeFailNote =
    fleeCheck.wantsToFlee && !fleeCheck.fledSafely
      ? isTeamFight
        ? `${fighterNames} try to retreat from the terrifying wild ${wildMon.name}, but it cuts off their escape! `
        : `${t.name} tries to bolt from the terrifying wild ${wildMon.name}, but it cuts off the escape route! `
      : '';

  const battleRes = resolveTeamSequentialPvEBattle(
    fighters,
    [wildMon],
    `wild ${wildMon.name}`,
    weather,
    logs,
    makeLogId,
    wildScale,
    true
  );

  // Resolve any individual mutiny fatalities first
  for (const mv of battleRes.mutinyVictims) {
    if (mv.tribute.alive) {
      killTributeCb(
        mv.tribute,
        `mauled in a mutiny by ${mv.tribute.pronouns === 'he/him' ? 'his' : mv.tribute.pronouns === 'she/her' ? 'her' : 'their'} own disobedient ${mv.monsterName}`,
        null
      );
    }
  }

  const survivingAllies = allies.filter((a) => a.alive);
  if (survivingAllies.length === 0) return;

  if (battleRes.tributeWon) {
    const finisher = battleRes.finishingAlly.alive ? battleRes.finishingAlly : survivingAllies[0];
    const winMon = battleRes.winningTributeMonster ?? ensureTributeMonsterParty(finisher)[0];
    const mv = pickBattleMove(winMon);
    const koNote =
      battleRes.tributeMonstersKOd > 0
        ? ` after ${battleRes.tributeMonstersKOd} monster${battleRes.tributeMonstersKOd > 1 ? 's were' : ' was'} knocked out`
        : '';
    const helpers = battleRes.participatingAllies.filter((a) => a.id !== finisher.id && a.alive);
    const teamAssistTag =
      helpers.length > 0 ? ` with backup from ${formatAllyNamesList(helpers)}` : '';

    logs.push({
      id: makeLogId(),
      text: `${legTag}${fleeFailNote}${finisher.name}'s ${winMon.name} (Lv.${winMon.level})${teamAssistTag} defeats a wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) with ${mv.name}${koNote}!`,
      category: 'wildlife',
      involvedIds: Array.from(new Set([finisher.id, ...helpers.map((h) => h.id)])),
      locationId: t.location,
    });

    // Grant full XP to finisher's winning monster + 60% assist XP to helping teammates' active monsters!
    const xpGain =
      (wildMon.rarity === 'Legendary'
        ? 135
        : wildMon.rarity === 'Apex'
        ? 85
        : wildMon.rarity === 'Rare'
        ? 58
        : wildMon.rarity === 'Uncommon'
        ? 42
        : 32) + wildMon.level * 5;
    awardMonsterXp(finisher, winMon, xpGain, logs, makeLogId);
    for (const helper of battleRes.activeHelpingMonsters) {
      if (helper.tribute.alive) {
        awardMonsterXp(helper.tribute, helper.mon, Math.round(xpGain * 0.6), logs, makeLogId);
      }
    }

    // Let the finisher decide first; if they don't want the wild monster (or lack orbs),
    // attemptWildCapture automatically checks surviving teammates before harvesting for meat/water!
    attemptWildCapture(state, finisher, wildMon, logs, makeLogId, {
      teamAllies: survivingAllies,
    });
  } else {
    // In hybrid multi-gimmick mode, after all their monsters fall, tributes step in themselves before dying!
    if (isHybridMode) {
      const directFallback = resolveDirectTributesVsMonsters(
        state,
        survivingAllies,
        [wildMon],
        `wild ${wildMon.name}`,
        weather,
        logs,
        makeLogId,
        wildScale * 0.78, // Already battered by the monsters!
        true
      );
      if (directFallback.tributesWon) {
        const finisher = directFallback.finisher.alive ? directFallback.finisher : survivingAllies[0];
        logs.push({
          id: makeLogId(),
          text: `${legTag}After ${finisher.name}'s monsters fall, ${finisher.name} steps into the fray personally with ${describeTributeDirectArsenal(finisher)} and finishes off the battered wild ${wildMon.name}!`,
          category: 'wildlife',
          involvedIds: survivingAllies.map((a) => a.id),
          locationId: t.location,
        });
        attemptWildCapture(state, finisher, wildMon, logs, makeLogId, {
          teamAllies: survivingAllies,
        });
        return;
      }
    }

    const wildMove = pickBattleMove(wildMon);
    const wipedNames = formatAllyNamesList(survivingAllies);
    logs.push({
      id: makeLogId(),
      text:
        survivingAllies.length > 1
          ? `${legTag}${fleeFailNote}A wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) tears through ${wipedNames}'s combined monster squads with ${wildMove.name}—and slaughters them all!`
          : `${legTag}${fleeFailNote}A wild ${wildMon.name} (Lv.${wildMon.level} ${wildMon.rarity} ${typeLabel}) tears through ${survivingAllies[0].name}'s entire squad with ${wildMove.name}—and immediately finishes off ${survivingAllies[0].name} as well!`,
      category: 'wildlife',
      involvedIds: survivingAllies.map((a) => a.id),
      locationId: t.location,
    });
    for (const victim of survivingAllies) {
      if (!victim.alive) continue;
      const cause = `killed by a wild ${wildMon.name} after ${victim.pronouns === 'he/him' ? 'his' : victim.pronouns === 'she/her' ? 'her' : 'their'} monster squad fell`;
      killTributeCb(victim, cause, null);
    }
  }
}

/**
 * Runs a rare Syndicate Rocketeer poacher ambush (1–3 monsters, cannot be balled, looted on win without balls!).
 * When a tribute is on a team, teammates in the group fight alongside them!
 */
export function runRocketeerEncounter(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  makeLogId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId?: string | null
  ) => void,
  groupMembers?: TributeState[]
): void {
  const weather = getEngineWeather(state);
  const allies = resolveEncounterAllies(state, t, groupMembers);
  const fighters = allies.filter((a) => ensureTributeMonsterParty(a).some((m) => m.alive));
  const isHybridMode = isHybridMonsterTamerMode(state);
  if (fighters.length === 0 && !isHybridMode) return;
  if (allies.length === 0) return;

  const rocketeerName =
    ROCKETEER_NAMES[Math.floor(Math.random() * ROCKETEER_NAMES.length)];
  const maxRocketeerMons = state.dayNumber <= 1 ? 1 : state.dayNumber === 2 ? 2 : 3;
  const count = 1 + Math.floor(Math.random() * maxRocketeerMons); // Scales 1..3 with day
  // Syndicate Rocketeers NEVER carry Legendary (or Apex) monsters!
  const pool = DARK_MONSTER_CATALOG.filter(
    (m) =>
      m.rarity !== 'Legendary' &&
      m.rarity !== 'Apex' &&
      (m.rarity === 'Common' || m.rarity === 'Uncommon' || (state.dayNumber >= 2 && m.rarity === 'Rare'))
  );
  const rocketeerParty: OwnedMonster[] = [];
  for (let i = 0; i < count; i++) {
    const sp = pool[Math.floor(Math.random() * pool.length)];
    const lvl = Math.max(1, Math.min(9, state.dayNumber + Math.floor(Math.random() * 2)));
    rocketeerParty.push(createOwnedMonster(sp, lvl, undefined, 'wild'));
  }

  const battleParticipants = fighters.length > 0 ? fighters : allies;
  const teamPower = fighters.length > 0
    ? fighters.reduce((sum, a) => {
        const st = ensureTributeMonsterParty(a).filter((m) => m.alive);
        return sum + getPartyTotalPower(st, a, weather, a.location);
      }, 0)
    : allies.reduce((sum, a) => sum + estimateTributeDirectVsMonsterPower(state, a), 0);
  const rPower = getPartyTotalPower(rocketeerParty, undefined, weather, t.location);
  const rosterSummary = rocketeerParty.map((m) => `${m.name} Lv.${m.level}`).join(', ');
  const isTeamFight = battleParticipants.length > 1;
  const fighterNames = formatAllyNamesList(battleParticipants);
  const fighterIds = battleParticipants.map((f) => f.id);

  const fleeCheck = rollOutmatchedFleeDecision(battleParticipants[0], teamPower, rPower);
  if (fleeCheck.wantsToFlee && fleeCheck.fledSafely) {
    logs.push({
      id: makeLogId(),
      text: isTeamFight
        ? `SYNDICATE AMBUSH: ${rocketeerName} corners ${fighterNames} with ${count} poached monster${count > 1 ? 's' : ''} (${rosterSummary}), but the team sees the odds and slips away together!`
        : `SYNDICATE AMBUSH: ${rocketeerName} corners ${t.name} with ${count} poached monster${count > 1 ? 's' : ''} (${rosterSummary}), but ${t.name} sees the odds and slips away!`,
      category: 'combat',
      involvedIds: fighterIds,
      locationId: t.location,
    });
    return;
  }

  let tributesWonRocketeer = false;
  let finishingAlly: TributeState = battleParticipants[0];
  let winningMon: OwnedMonster | undefined;
  let activeHelpingMonsters: Array<{ tribute: TributeState; mon: OwnedMonster }> = [];
  let participatingAllies: TributeState[] = battleParticipants;
  let lastKillerMonName = rocketeerParty[0].name;
  let lastKillerSp = getMonsterById(rocketeerParty[0].speciesId);
  let lastDefMonName = 'partner';
  let lastMoveName = 'Savage Rend';
  let lastElement: MonsterElement = (rocketeerParty[0].element as MonsterElement) ?? 'Sanguine';

  if (fighters.length > 0) {
    const leadIntros = fighters
      .map((f) => {
        const lead = ensureTributeMonsterParty(f).find((m) => m.alive)!;
        return `${f.name}'s ${lead.name} (Lv.${lead.level})`;
      })
      .join(' & ');

    logs.push({
      id: makeLogId(),
      text: isTeamFight
        ? `SYNDICATE AMBUSH: ${rocketeerName} ambushes ${fighterNames} with ${count} poached monster${count > 1 ? 's' : ''} (${rosterSummary}) and throws out ${rocketeerParty[0].name} (Lv.${rocketeerParty[0].level})—${leadIntros} step forward to fight together!`
        : `SYNDICATE AMBUSH: ${rocketeerName} blocks ${t.name}'s path with ${count} poached monster${count > 1 ? 's' : ''} (${rosterSummary}) and throws out ${rocketeerParty[0].name} (Lv.${rocketeerParty[0].level}) against ${leadIntros}!`,
      category: 'combat',
      involvedIds: fighterIds,
      locationId: t.location,
    });

    const battleRes = resolveTeamSequentialPvEBattle(
      fighters,
      rocketeerParty,
      rocketeerName,
      weather,
      logs,
      makeLogId
    );

    for (const mv of battleRes.mutinyVictims) {
      if (mv.tribute.alive) {
        killTributeCb(
          mv.tribute,
          `slaughtered by ${mv.tribute.pronouns === 'he/him' ? 'his' : mv.tribute.pronouns === 'she/her' ? 'her' : 'their'} own mutinous ${mv.monsterName}`,
          null
        );
      }
    }

    tributesWonRocketeer = battleRes.tributeWon;
    finishingAlly = battleRes.finishingAlly;
    winningMon = battleRes.winningTributeMonster;
    activeHelpingMonsters = battleRes.activeHelpingMonsters;
    participatingAllies = battleRes.participatingAllies;
    lastKillerMonName = battleRes.killerMonsterName;
    lastKillerSp = battleRes.killerSpecies;
    lastDefMonName = battleRes.lastDefenderMonsterName;
    lastMoveName = battleRes.killerMoveName;
    lastElement = battleRes.killerElement;
  }

  const survivingAllies = allies.filter((a) => a.alive);
  if (survivingAllies.length === 0) return;

  // Hybrid multi-gimmick fallback: if tributes started with no monsters OR their monsters fell, fight remaining Rocketeer monsters directly!
  if (!tributesWonRocketeer && isHybridMode) {
    const remainingRocketeerMons = rocketeerParty.filter((m) => m.alive);
    if (remainingRocketeerMons.length > 0) {
      logs.push({
        id: makeLogId(),
        text:
          fighters.length === 0
            ? `SYNDICATE AMBUSH: ${rocketeerName} unleashes ${rosterSummary}—and with no monsters of ${survivingAllies.length > 1 ? 'their' : getTributePoss(survivingAllies[0])} own, ${formatAllyNamesList(survivingAllies)} charge the poached monsters directly with ${describeTributeDirectArsenal(survivingAllies[0])}!`
            : `With their monsters downed, ${formatAllyNamesList(survivingAllies)} step forward with ${describeTributeDirectArsenal(survivingAllies[0])} to fight ${rocketeerName}'s remaining ${remainingRocketeerMons[0].name} directly!`,
        category: 'combat',
        involvedIds: survivingAllies.map((a) => a.id),
        locationId: t.location,
      });
      const directRes = resolveDirectTributesVsMonsters(
        state,
        survivingAllies,
        remainingRocketeerMons,
        rocketeerName,
        weather,
        logs,
        makeLogId,
        0.92,
        false
      );
      if (directRes.tributesWon) {
        tributesWonRocketeer = true;
        finishingAlly = directRes.finisher;
        winningMon = undefined;
      } else if (directRes.lastEnemyMon) {
        lastKillerMonName = directRes.lastEnemyMon.name;
        lastKillerSp = getMonsterById(directRes.lastEnemyMon.speciesId);
      }
    }
  }

  if (tributesWonRocketeer) {
    const finisher = finishingAlly.alive ? finishingAlly : survivingAllies[0];
    for (const f of participatingAllies) {
      if (f.alive && f.biomeState) {
        f.biomeState.rocketeersDefeated = (f.biomeState.rocketeersDefeated ?? 0) + 1;
      }
    }
    const winMon = winningMon ?? ensureTributeMonsterParty(finisher).find((m) => m.alive);
    const helpers = participatingAllies.filter((a) => a.id !== finisher.id && a.alive);
    const teamTag = helpers.length > 0 ? ` while ${formatAllyNamesList(helpers)} cover the flank` : '';
    logs.push({
      id: makeLogId(),
      text: winMon
        ? `SYNDICATE ROUTED: With ${rocketeerName}'s last monster beaten, ${finisher.name}'s ${winMon.name} lunges past the rubble and kills ${rocketeerName}${teamTag}!`
        : `SYNDICATE ROUTED: After striking down ${rocketeerName}'s last monster directly with ${describeTributeDirectArsenal(finisher)}, ${finisher.name} cuts down ${rocketeerName}${teamTag}!`,
      category: 'combat',
      involvedIds: Array.from(new Set([finisher.id, ...helpers.map((h) => h.id)])),
      locationId: t.location,
    });
    const xpGain = 42 + count * 16;
    if (winMon) {
      awardMonsterXp(finisher, winMon, xpGain, logs, makeLogId);
    }
    for (const helper of activeHelpingMonsters) {
      if (helper.tribute.alive) {
        awardMonsterXp(helper.tribute, helper.mon, Math.round(xpGain * 0.6), logs, makeLogId);
      }
    }

    const stolenOrbs: CaptureOrbInventory = {
      snare: 1 + Math.floor(Math.random() * 2),
      dread: Math.random() < 0.65 ? 1 : 0,
      apex: Math.random() < 0.18 ? 1 : 0,
    };
    const rockPhaseLabel = `Day ${state.dayNumber}${state.isNightPhase ? ' (Night)' : ''}`;
    lootMonstersFromDefeated(
      finisher,
      rocketeerParty,
      stolenOrbs,
      rocketeerName,
      logs,
      makeLogId,
      rockPhaseLabel,
      undefined,
      state
    );
  } else {
    for (const victim of survivingAllies) {
      if (!victim.alive) continue;
      const cause = `ambushed and killed by ${rocketeerName}'s ${lastKillerMonName}`;
      const killMsg = generateMonsterTrainerKillMessage({
        attackerMonName: lastKillerMonName,
        attackerSpecies: lastKillerSp,
        attackerOwner: rocketeerName,
        defenderMonName: lastDefMonName,
        victim,
        moveName: lastMoveName,
        attackElement: lastElement,
      });
      logs.push({
        id: makeLogId(),
        text: `SYNDICATE EXECUTION: ${killMsg}`,
        category: 'combat',
        involvedIds: [victim.id],
        locationId: t.location,
      });
      killTributeCb(victim, cause, null);
    }
  }
}

/**
 * Builds a Gym Leader's active monster squad:
 * - Type-themed Gym Leaders strictly use monsters matching their specialtyElement,
 *   with a small chance (gym.legendaryChance) of fielding that type's Legendary!
 * - Silent Champion Crimson ("Red"-inspired) fields a varied multi-type squad of 6
 *   with high odds of 1 (or even 2!) Legendary monsters!
 */
function buildGymLeaderParty(gym: GymLeaderDef, dayNumber: number): {
  party: OwnedMonster[];
  legendaryNames: string[];
} {
  const party: OwnedMonster[] = [];
  const legendaryNames: string[] = [];

  if (gym.isApexChampion) {
    // Varied multi-type 6-monster squad for Silent Champion Crimson ("Red"-inspired)
    const usedIds = new Set<string>();
    const usedPrimaryElements = new Set<MonsterElement>();
    const baseLevel = Math.max(7, Math.min(13, 6 + dayNumber));

    // Likely 1 Legendary (~88%) and possible 2nd Legendary (~28%)!
    const numLegendaries =
      Math.random() < gym.legendaryChance ? (Math.random() < 0.28 ? 2 : 1) : 0;

    // Fill non-legendary high-tier varied-type slots first (strong Rare/Apex/Common-3-stage masters)
    const strongPool = DARK_MONSTER_CATALOG.filter(
      (m) => m.rarity !== 'Legendary' && (m.rarity === 'Apex' || m.rarity === 'Rare' || m.maxStage === 3)
    );
    const nonLegCount = 6 - numLegendaries;
    for (let i = 0; i < nonLegCount; i++) {
      const fresh = strongPool.filter(
        (m) => !usedIds.has(m.id) && !usedPrimaryElements.has(m.element)
      );
      const pickPool = fresh.length > 0 ? fresh : strongPool.filter((m) => !usedIds.has(m.id));
      const sp = pickPool[Math.floor(Math.random() * pickPool.length)];
      if (!sp) continue;
      usedIds.add(sp.id);
      usedPrimaryElements.add(sp.element);
      const lvl = Math.min(14, baseLevel + Math.floor(i / 2));
      party.push(createOwnedMonster(sp, lvl, sp.maxStage, 'wild'));
    }

    // Add Legendary ace(s) at the end of Crimson's 6-monster belt!
    for (let i = 0; i < numLegendaries; i++) {
      const legCandidates = LEGENDARY_MONSTERS.filter(
        (m) => !usedIds.has(m.id) && !usedPrimaryElements.has(m.element)
      );
      const pool = legCandidates.length > 0 ? legCandidates : LEGENDARY_MONSTERS.filter((m) => !usedIds.has(m.id));
      const sp = pool[Math.floor(Math.random() * pool.length)];
      if (!sp) continue;
      usedIds.add(sp.id);
      usedPrimaryElements.add(sp.element);
      const mon = createOwnedMonster(sp, Math.min(15, baseLevel + 2), 1, 'wild');
      party.push(mon);
      legendaryNames.push(mon.name);
    }
    return { party, legendaryNames };
  }

  // Type-themed Gym Leader: strictly matches specialtyElement (primary or secondary)
  const el = gym.specialtyElement;
  const themedNonLeg = el
    ? DARK_MONSTER_CATALOG.filter(
        (m) => m.rarity !== 'Legendary' && (m.element === el || m.secondaryElement === el)
      )
    : [];
  const themedLegendary = el
    ? LEGENDARY_MONSTERS.find((m) => m.element === el) ?? null
    : null;
  const hasLegendary = Boolean(themedLegendary && Math.random() < gym.legendaryChance);

  for (let i = 0; i < gym.roster.length; i++) {
    const isLastSlot = i === gym.roster.length - 1;
    const slot = gym.roster[i];
    if (isLastSlot && hasLegendary && themedLegendary) {
      const mon = createOwnedMonster(themedLegendary, Math.max(slot.level, 6 + Math.floor(dayNumber / 2)), 1, 'wild');
      party.push(mon);
      legendaryNames.push(mon.name);
      continue;
    }
    let sp = getMonsterById(slot.speciesId);
    // Guarantee strict type theming
    if (el && sp && sp.element !== el && sp.secondaryElement !== el && themedNonLeg.length > 0) {
      sp = themedNonLeg[Math.floor(Math.random() * themedNonLeg.length)];
    }
    if (!sp) continue;
    const scaledLvl = Math.max(slot.level, slot.level + Math.max(0, Math.floor((dayNumber - 2) / 2)));
    party.push(createOwnedMonster(sp, scaledLvl, Math.min(sp.maxStage, slot.stage), 'wild'));
  }

  return { party, legendaryNames };
}

/**
 * Runs a Blood-Pit Gym Leader Challenge in the tribute's current sector:
 * - 12 Type-Themed Gym Leaders (3 per sector, 3–5 monsters matching their element, small Legendary chance)
 * - Ultra-rare Silent Champion Crimson ("Red"-inspired: 6 varied-type monsters, likely 1+ Legendary)
 * Every downed monster & replacement release is logged individually; tributes/leaders only fall after their LAST monster is beaten!
 */
export function runGymLeaderEncounter(
  state: EngineState,
  t: TributeState,
  logs: LogEntry[],
  makeLogId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId?: string | null
  ) => void
): boolean {
  const party = ensureTributeMonsterParty(t);
  const standing = party.filter((m) => m.alive);
  if (standing.length === 0) return false;
  const earnedBadges = t.biomeState?.bloodBadges ?? [];

  // Ultra-rare spawn check for Silent Champion Crimson ("Red"-inspired, rarest & hardest Gym Leader!)
  const apexRed = GYM_LEADERS.find((g) => g.isApexChampion) ?? null;
  const redSpawnChance = state.dayNumber >= 3 ? 0.11 : 0.05;
  let gym: GymLeaderDef | null = null;
  if (apexRed && !earnedBadges.includes(apexRed.badgeName) && Math.random() < redSpawnChance) {
    gym = apexRed;
  } else {
    const sectorGyms = GYM_LEADERS.filter(
      (g) => !g.isApexChampion && g.location === t.location && !earnedBadges.includes(g.badgeName)
    );
    const anyTypedGyms = GYM_LEADERS.filter(
      (g) => !g.isApexChampion && !earnedBadges.includes(g.badgeName)
    );
    const candidates = sectorGyms.length > 0 ? sectorGyms : anyTypedGyms;
    if (candidates.length === 0) return false;
    gym = candidates[Math.floor(Math.random() * candidates.length)];
  }
  if (!gym) return false;

  const { party: gymParty, legendaryNames } = buildGymLeaderParty(gym, state.dayNumber);
  if (gymParty.length === 0) return false;

  const tPower = getPartyTotalPower(standing, t, getEngineWeather(state), t.location);
  const gymPower = getPartyTotalPower(gymParty, undefined, getEngineWeather(state), t.location);
  const themeTag = gym.specialtyElement
    ? `${gym.specialtyElement}-Type Specialist`
    : 'Varied 6-Monster Apex Champion';

  // Tributes only challenge a Gym if they have reasonable confidence or courage
  if (gymPower > tPower * 1.25 || standing.length < Math.max(2, gymParty.length - 2)) {
    const challengeChance =
      gym.isApexChampion && standing.length < 4
        ? 0.06
        : standing.length === 1 && gymParty.length >= 4
        ? 0.04
        : t.courage === 'brave'
        ? 0.36
        : t.courage === 'cowardly'
        ? 0.05
        : 0.16;
    if (Math.random() > challengeChance) {
      logs.push({
        id: makeLogId(),
        text: `GYM WARDEN SIGHTED: ${t.name} spots ${gym.name} (${gym.title} · ${themeTag}, ${gymParty.length} monsters) holding the Blood-Pit ring, judges the odds too steep, and backs away to train further.`,
        category: 'arena',
        involvedIds: [t.id],
        locationId: t.location,
      });
      return true;
    }
  }

  const legWarning =
    legendaryNames.length > 0
      ? ` Rumor whispers a Legendary beast lurks on ${gym.name}'s belt!`
      : '';
  const hasTeammatesNearby = Boolean(
    t.teamId &&
      Object.values(state.tributes).some(
        (m) => m.alive && m.id !== t.id && m.teamId === t.teamId && m.location === t.location
      )
  );
  const soloRuleNote = hasTeammatesNearby
    ? ` (By Blood-Pit law, ${t.name}'s teammates are barred from intervening and must watch from outside the ring.)`
    : '';
  logs.push({
    id: makeLogId(),
    text: `BLOOD-PIT GYM CHALLENGE: ${gym.introBlurb} (${themeTag} · ${gymParty.length} monsters).${legWarning}${soloRuleNote} ${t.name} steps into the pit alone and sends out ${standing[0].name} (Lv.${standing[0].level}) against ${gym.name}'s lead ${gymParty[0].name} (Lv.${gymParty[0].level})!`,
    category: 'combat',
    involvedIds: [t.id],
    locationId: t.location,
  });

  const battleRes = resolveSequentialPvEBattle(
    t,
    gymParty,
    gym.name,
    getEngineWeather(state),
    logs,
    makeLogId
  );

  if (battleRes.mutinyDeath) {
    killTributeCb(t, `torn apart by ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} own disobedient ${battleRes.mutinyMonsterName} inside ${gym.name}'s Blood-Pit`, null);
    return true;
  }

  if (battleRes.tributeWon) {
    const bs = t.biomeState!;
    if (!bs.bloodBadges) bs.bloodBadges = [];
    bs.bloodBadges.push(gym.badgeName);
    bs.gymsDefeated = (bs.gymsDefeated ?? 0) + 1;
    bs.mutagenCatalysts = (bs.mutagenCatalysts ?? 0) + (gym.isApexChampion ? 2 : 1);
    bs.captureOrbs!.dread += gym.isApexChampion ? 3 : 2;
    bs.captureOrbs!.apex += gym.isApexChampion ? 2 : 1;
    t.spotlightPopularityBonus = (t.spotlightPopularityBonus ?? 0) + (gym.isApexChampion ? 24 : 12);

    if (!state.biomeSystemState) state.biomeSystemState = {};
    if (!state.biomeSystemState.gymLeadersDefeated) state.biomeSystemState.gymLeadersDefeated = [];
    if (!state.biomeSystemState.gymLeadersDefeated.includes(gym.id)) {
      state.biomeSystemState.gymLeadersDefeated.push(gym.id);
    }

    const winMon = battleRes.winningTributeMonster ?? party[0];
    logs.push({
      id: makeLogId(),
      text: gym.isApexChampion
        ? `LEGENDARY SUMMIT VICTORY! ${t.name} defeats Silent Champion Crimson's entire 6-monster gauntlet—standing victorious with ${winMon.name}! Crimson nods once in silence, tossing ${t.name} the ${gym.badgeName}, 2 Mutagen Catalysts, 3 Dread Orbs, and 2 Apex Vault Orbs before vanishing into the mist!`
        : `BLOOD-PIT VICTORY! With ${gym.name}'s final monster downed, ${t.name} triumphs with ${winMon.name}! ${t.name} claims the ${gym.badgeName}, 1 Mutagen Catalyst, 2 Dread Orbs, and 1 Apex Vault Orb!`,
      category: 'arena',
      involvedIds: [t.id],
      locationId: t.location,
    });
    awardMonsterXp(t, winMon, 65 + gym.difficultyRank * 22, logs, makeLogId);
  } else {
    const cause = `executed in ${gym.name}'s Blood-Pit by ${battleRes.killerMonsterName}`;
    const killMsg = generateMonsterTrainerKillMessage({
      attackerMonName: battleRes.killerMonsterName,
      attackerSpecies: battleRes.killerSpecies,
      attackerOwner: gym.name,
      defenderMonName: battleRes.lastDefenderMonsterName,
      victim: t,
      moveName: battleRes.killerMoveName,
      attackElement: battleRes.killerElement,
    });
    logs.push({
      id: makeLogId(),
      text: `BLOOD-PIT EXECUTION: After knocking out ${battleRes.enemyMonstersDefeated}/${gymParty.length} of ${gym.name}'s squad, ${t.name} runs out of monsters—${killMsg}`,
      category: 'combat',
      involvedIds: [t.id],
      locationId: t.location,
    });
    killTributeCb(t, cause, null);
  }
  return true;
}

/**
 * End-of-Night Orb Revival:
 * All defeated monsters belonging to living tributes heal and revive inside their capture orbs!
 */
export function reviveMonstersAtEndOfNight(
  state: EngineState,
  logs: LogEntry[],
  makeLogId: () => string
): void {
  const mort = state.config.companionMortalityMode ?? 'bond_linked';
  const revivedTributeNames: string[] = [];
  const revivedIds: string[] = [];
  let totalRevived = 0;

  // Nuzlocke Mode: defeated monsters are permanently lost — no overnight orb revivals!
  if (mort === 'nuzlocke') {
    const lostNames: string[] = [];
    const lostIds: string[] = [];
    let totalLost = 0;
    for (const t of Object.values(state.tributes)) {
      if (!t.alive) continue;
      const party = t.biomeState?.monsterParty;
      if (!party || party.length === 0) continue;
      const fallen = party.filter((m) => !m.alive);
      if (fallen.length === 0) continue;
      t.biomeState!.monsterParty = party.filter((m) => m.alive);
      totalLost += fallen.length;
      lostNames.push(`${t.name} (${fallen.length})`);
      lostIds.push(t.id);
      syncLeadPartnerFields(t);
    }
    if (totalLost > 0) {
      logs.push({
        id: makeLogId(),
        text: `NUZLOCKE PERMADEATH: Containment orbs fall silent at dawn—${totalLost} fallen monster${totalLost > 1 ? 's are' : ' is'} permanently lost from the teams of ${lostNames.slice(0, 6).join(', ')}${lostNames.length > 6 ? ` and ${lostNames.length - 6} others` : ''}.`,
        category: 'arena',
        involvedIds: lostIds,
        locationId: 'cornucopia',
      });
    }
    return;
  }

  for (const t of Object.values(state.tributes)) {
    if (!t.alive) continue;
    const party = t.biomeState?.monsterParty;
    if (!party || party.length === 0) continue;
    let countForT = 0;
    for (const m of party) {
      if (!m.alive) {
        m.alive = true;
        if (mort === 'replaceable') {
          m.loyalty = Math.min(100, (m.loyalty ?? 60) + 8);
        }
        countForT += 1;
        totalRevived += 1;
      }
    }
    if (countForT > 0) {
      if (mort === 'bond_linked') {
        // Bond-Linked: sharing a partner's defeat weighs on the trainer's psyche (+1 sanity strain)
        t.insanityPoints = Math.min(
          Math.max(0, t.insanityThreshold - 1),
          (t.insanityPoints ?? 0) + 1
        );
      } else if (mort === 'replaceable') {
        // Replaceable: quick orb recalibration yields a spare Snare Orb for rapid team rebuilding
        if (!t.biomeState!.captureOrbs) {
          t.biomeState!.captureOrbs = { snare: 1, dread: 0, apex: 0 };
        } else {
          t.biomeState!.captureOrbs.snare += 1;
        }
      }
      revivedTributeNames.push(`${t.name} (${countForT})`);
      revivedIds.push(t.id);
      syncLeadPartnerFields(t);
    }
  }

  if (totalRevived > 0) {
    const modeNote =
      mort === 'replaceable'
        ? ' (Replaceable mode: loyalty restored +1 spare Capture Orb each!)'
        : ' (Bond-Linked strain weighs on their tamers)';
    logs.push({
      id: makeLogId(),
      text: `ORB REVIVAL PULSE: As night ends, containment orbs hum with restorative energy—reviving ${totalRevived} defeated monster${totalRevived > 1 ? 's' : ''} for ${revivedTributeNames.slice(0, 6).join(', ')}${revivedTributeNames.length > 6 ? ` and ${revivedTributeNames.length - 6} others` : ''}!${modeNote}`,
      category: 'medical',
      involvedIds: revivedIds,
      locationId: 'cornucopia',
    });
  }
}

/**
 * Handles Shadow/Mutagen injection (high-INT/Evil tributes boost a monster at the cost of loyalty)
 * and passive orb scavenging / loyalty stabilization during Day/Night biome ticks.
 */
export function processMonsterTamerPhaseUpkeep(
  state: EngineState,
  logs: LogEntry[],
  makeLogId: () => string,
  killTributeCb: (
    victim: TributeState,
    cause: string,
    killerId?: string | null
  ) => void
): void {
  const living = Object.values(state.tributes).filter((t) => t.alive);
  for (const t of living) {
    const party = ensureTributeMonsterParty(t);
    const inv = t.biomeState!.captureOrbs!;

    // 1. Occasional Capture Orb cache discovery (only when carrying < 8 orbs so scavenging stays scarce & non-spammy!)
    if (getTotalOrbs(inv) < 8 && Math.random() < 0.09) {
      const roll = Math.random();
      if (roll < 0.18 && state.dayNumber >= 2) {
        inv.apex += 1;
        logs.push({
          id: makeLogId(),
          text: `${t.name} pries open a League supply drop and recovers an Apex Vault Orb!`,
          category: 'supply',
          involvedIds: [t.id],
          locationId: t.location,
        });
      } else if (roll < 0.52) {
        inv.dread += 1;
        logs.push({
          id: makeLogId(),
          text: `${t.name} scavenges a Dread-Lock Orb from a shattered containment crate.`,
          category: 'supply',
          involvedIds: [t.id],
          locationId: t.location,
        });
      } else {
        inv.snare += 2;
        logs.push({
          id: makeLogId(),
          text: `${t.name} gathers 2 Iron Snare Orbs from an abandoned ranger locker.`,
          category: 'supply',
          involvedIds: [t.id],
          locationId: t.location,
        });
      }
    }

    // 2. Shadow / Mutagen Corruption Injection (if tribute holds a Mutagen Catalyst or finds one with high INT/Evil)
    const hasCatalyst = (t.biomeState!.mutagenCatalysts ?? 0) > 0;
    const uncorrupted = party.find((m) => m.alive && !m.corrupted);
    if (
      uncorrupted &&
      (hasCatalyst || (t.int >= 3 && Math.random() < 0.08)) &&
      (t.morality === 'evil' || t.int >= 3) &&
      Math.random() < 0.52
    ) {
      if (hasCatalyst) {
        t.biomeState!.mutagenCatalysts = Math.max(0, (t.biomeState!.mutagenCatalysts ?? 1) - 1);
      }
      uncorrupted.corrupted = true;
      uncorrupted.loyalty = Math.max(10, uncorrupted.loyalty - 32);
      syncLeadPartnerFields(t);
      logs.push({
        id: makeLogId(),
        text: `SHADOW MUTAGEN: ${t.name} injects illicit Arena Mutagen into ${uncorrupted.name}, mutating it into a violently stronger Corrupted Shadow-beast (Loyalty drops to ${uncorrupted.loyalty}%)!`,
        category: 'system',
        involvedIds: [t.id],
        locationId: t.location,
      });
    }

    // 3. Loyalty drift & rare camp Mutiny check for dangerously disloyal monsters!
    for (const mon of party) {
      if (!mon.alive) continue;
      const sp = getMonsterById(mon.speciesId);
      const aff = sp ? getTributeElementAffinity(t, sp.element, sp.secondaryElement) : null;
      if (t.cha >= 3 || (aff && aff.score >= 2)) {
        mon.loyalty = Math.min(100, mon.loyalty + 3);
      } else if (mon.corrupted || (aff && aff.tierLabel === 'Clashing')) {
        mon.loyalty = Math.max(8, mon.loyalty - 6);
      }

      if (
        mon.loyalty <= 24 &&
        (mon.corrupted || mon.rarity === 'Legendary' || mon.rarity === 'Apex' || mon.origin === 'looted') &&
        Math.random() < 0.16
      ) {
        logs.push({
          id: makeLogId(),
          text: `CAMP MUTINY! ${t.name}'s ${mon.corrupted ? 'Corrupted ' : ''}${mon.name} (Loyalty ${mon.loyalty}%) snaps its tether strap during rest and slaughters ${t.name} before bounding back into the wilds!`,
          category: 'combat',
          involvedIds: [t.id],
          locationId: t.location,
        });
        killTributeCb(t, `slaughtered in camp by ${t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their'} own mutinous ${mon.name}`, null);
        break;
      }
    }

    // 4. Monster Held Item Discovery (Focus Sash, Leftovers, Choice Band, Quick Claw, Eviolite)
    if (t.alive && party.some((m) => m.alive && !m.heldItem) && Math.random() < 0.13) {
      const heldPool: Array<{
        id: NonNullable<OwnedMonster['heldItem']>;
        label: string;
        desc: string;
      }> = [
        { id: 'focus_sash', label: 'Focus Sash', desc: 'survives one lethal hit at 1 HP' },
        { id: 'leftovers', label: 'Leftovers', desc: 'restores stamina every round of battle' },
        { id: 'choice_band', label: 'Choice Band', desc: 'surging +2.0 strike power' },
        { id: 'quick_claw', label: 'Quick Claw', desc: 'lets the holder strike first in duels' },
        { id: 'eviolite', label: 'Eviolite', desc: 'hardens unevolved monsters (+1.8 defense)' },
      ];
      const chosen = heldPool[Math.floor(Math.random() * heldPool.length)];
      const receiver =
        chosen.id === 'eviolite'
          ? party.find((m) => m.alive && !m.heldItem && m.stage < m.maxStage) ??
            party.find((m) => m.alive && !m.heldItem)
          : party.find((m) => m.alive && !m.heldItem);
      if (receiver) {
        receiver.heldItem = chosen.id;
        receiver.focusSashUsed = false;
        logs.push({
          id: makeLogId(),
          text: `HELD ITEM FOUND: ${t.name} equips a scavenged ${chosen.label} onto ${receiver.name} (${chosen.desc})!`,
          category: 'supply',
          involvedIds: [t.id],
          locationId: t.location,
        });
      }
    }
  }

  // 5. Evolution Stone & Wild Berry Orchard Phase Event (up to 1 tribute per phase)
  const stillAlive = Object.values(state.tributes).filter((t) => t.alive);
  if (stillAlive.length >= 2 && Math.random() < 0.22) {
    const lucky = stillAlive[Math.floor(Math.random() * stillAlive.length)];
    const party = ensureTributeMonsterParty(lucky);
    const evolvable = party.find((m) => m.alive && m.stage < m.maxStage);
    if (evolvable && Math.random() < 0.52) {
      logs.push({
        id: makeLogId(),
        text: `EVOLUTION STONE DISCOVERY! Exploring a crystalline outcrop, ${lucky.name} unearths a resonant Evolution Stone and presses it against ${evolvable.name}—channeling radiant evolutionary energy!`,
        category: 'supply',
        involvedIds: [lucky.id],
        locationId: lucky.location,
      });
      awardMonsterXp(lucky, evolvable, 65, logs, makeLogId);
    } else {
      lucky.hunger = 0;
      lucky.thirst = 0;
      let revivedName: string | null = null;
      for (const m of party) {
        m.loyalty = Math.min(100, m.loyalty + 10);
        if (!m.alive && !revivedName) {
          m.alive = true;
          revivedName = m.name;
        }
      }
      syncLeadPartnerFields(lucky);
      logs.push({
        id: makeLogId(),
        text: `WILD BERRY ORCHARD! ${lucky.name} stumbles upon a sun-drenched grove of Sitrus and Leppa berries—replenishing food & water, boosting party loyalty${revivedName ? `, and nursing ${revivedName} back to fighting strength` : ''}!`,
        category: 'supply',
        involvedIds: [lucky.id],
        locationId: lucky.location,
      });
    }
  }
}

/**
 * Resolves a sparing-theft event when a winning tamer spares a defeated rival in Monster-Tamer Wilderness:
 * instead of killing them, the winner takes the rival's strongest monster!
 */
export function stealStrongestMonsterOnSpare(
  winner: TributeState,
  sparedLoser: TributeState,
  logs: LogEntry[],
  makeLogId: () => string,
  phaseLabel?: string,
  state?: EngineState
): boolean {
  const wParty = ensureTributeMonsterParty(winner);
  const lParty = ensureTributeMonsterParty(sparedLoser);
  if (lParty.length <= 1) return false; // Leave loser with at least 1 monster so they aren't defenseless immediately

  // Find loser's strongest monster
  let bestIdx = 0;
  let bestPow = -1;
  for (let i = 0; i < lParty.length; i++) {
    const p = getOwnedMonsterPower(lParty[i], sparedLoser);
    if (p > bestPow) {
      bestPow = p;
      bestIdx = i;
    }
  }

  const stolen = lParty[bestIdx];
  const stolenClone: OwnedMonster = {
    ...stolen,
    uid: nextMonUid(`steal_${stolen.speciesId}`),
    loyalty: Math.max(22, stolen.loyalty - 18),
    origin: 'stolen',
  };
  let droppedMon: OwnedMonster | null = null;
  if (wParty.length >= MAX_MONSTER_PARTY_SIZE) {
    let weakIdx = 0;
    let weakPow = Infinity;
    for (let i = 0; i < wParty.length; i++) {
      const p = getOwnedMonsterPower(wParty[i], winner);
      if (p < weakPow) {
        weakPow = p;
        weakIdx = i;
      }
    }
    if (getOwnedMonsterPower(stolen, winner) <= weakPow) return false;
    const dropped = wParty[weakIdx];
    droppedMon = dropped;
    wParty[weakIdx] = stolenClone;
    markMonsterHistoryRemoved(
      winner,
      dropped,
      'discarded',
      phaseLabel ?? 'Mercy tribute swap',
      `${stolenClone.name} (Lv.${stolenClone.level} ${stolenClone.rarity})`
    );
  } else {
    wParty.push(stolenClone);
  }

  upsertMonsterHistoryEntry(winner, stolenClone, 'active', phaseLabel);
  markMonsterHistoryRemoved(
    sparedLoser,
    stolen,
    'stolen',
    phaseLabel ?? 'Spared in combat',
    `confiscated by ${winner.name}`
  );
  lParty.splice(bestIdx, 1);
  syncLeadPartnerFields(winner);
  syncLeadPartnerFields(sparedLoser);

  logs.push({
    id: makeLogId(),
    text: `MERCY TRIBUTE: ${winner.name} spares ${sparedLoser.name}'s life—but rips ${stolen.name}'s orb (Lv.${stolen.level} ${stolen.rarity}) straight off ${sparedLoser.name}'s belt as the price of walking away!`,
    category: 'combat',
    involvedIds: [winner.id, sparedLoser.id],
    locationId: winner.location,
  });

  if (droppedMon && state) {
    handoffDiscardedMonsterToTeammates(state, winner, droppedMon, logs, makeLogId, phaseLabel);
  }

  return true;
}

export interface MonsterPvP1v1Outcome {
  winner: TributeState;
  loser: TributeState;
  winningMonName: string;
  winningSpecies: DarkMonsterSpecies | null;
  losingLastMonName: string;
  finishingMoveName: string;
  finishingElement: MonsterElement;
  winnerMonstersLost: number;
  loserMonstersLost: number;
  powerDiff: number;
}

/**
 * Full Sequential 1v1 Monster-Tamer PvP Combat:
 * - Each tribute fields 1 monster at a time.
 * - Whenever any monster is downed, logs a unique per-element/attack-type downed message
 *   and has its trainer send out their next non-downed monster!
 * - A tribute is ONLY defeated after their LAST standing monster falls!
 */
export function resolveMonsterTamerPvP1v1Battle(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  makeLogId: () => string,
  oathBonusA = 0,
  oathBonusB = 0
): MonsterPvP1v1Outcome {
  const weather = getEngineWeather(state);
  const partyA = ensureTributeMonsterParty(tA);
  const partyB = ensureTributeMonsterParty(tB);
  const standA = partyA.filter((m) => m.alive);
  const standB = partyB.filter((m) => m.alive);

  // Edge fallback if one tribute somehow has 0 standing monsters left
  if (standA.length === 0 && standB.length > 0) {
    const aceB = standB[0];
    const spB = getMonsterById(aceB.speciesId);
    const picked = pickMonsterCombatMove(spB, aceB.moves);
    markMonsterPvPSequentialResolved(tA);
    return {
      winner: tB,
      loser: tA,
      winningMonName: aceB.name,
      winningSpecies: spB,
      losingLastMonName: partyA[0]?.name ?? 'downed partner',
      finishingMoveName: picked.moveName,
      finishingElement: picked.element,
      winnerMonstersLost: 0,
      loserMonstersLost: 0,
      powerDiff: 12,
    };
  }
  if (standB.length === 0 && standA.length > 0) {
    const aceA = standA[0];
    const spA = getMonsterById(aceA.speciesId);
    const picked = pickMonsterCombatMove(spA, aceA.moves);
    markMonsterPvPSequentialResolved(tB);
    return {
      winner: tA,
      loser: tB,
      winningMonName: aceA.name,
      winningSpecies: spA,
      losingLastMonName: partyB[0]?.name ?? 'downed partner',
      finishingMoveName: picked.moveName,
      finishingElement: picked.element,
      winnerMonstersLost: 0,
      loserMonstersLost: 0,
      powerDiff: 12,
    };
  }

  const hpA = partyA.map((m) =>
    m.alive ? Math.round((getOwnedMonsterPower(m, tA, weather, tA.location) + oathBonusA * 0.5) * 3.4 + 14) : 0
  );
  const hpB = partyB.map((m) =>
    m.alive ? Math.round((getOwnedMonsterPower(m, tB, weather, tB.location) + oathBonusB * 0.5) * 3.4 + 14) : 0
  );

  let idxA = partyA.findIndex((m, idx) => m.alive && hpA[idx] > 0);
  let idxB = partyB.findIndex((m, idx) => m.alive && hpB[idx] > 0);
  let lostA = 0;
  let lostB = 0;
  let lastWinMon: OwnedMonster = partyA[idxA >= 0 ? idxA : 0];
  let lastLoseMon: OwnedMonster = partyB[idxB >= 0 ? idxB : 0];
  let lastMoveName = 'Savage Rend';
  let lastElement: MonsterElement = 'Sanguine';

  // Announce opening matchup if either side has >1 standing monster
  if (standA.length > 1 || standB.length > 1) {
    logs.push({
      id: makeLogId(),
      text: `MONSTER DUEL: ${tA.name} (${standA.length} monster${standA.length === 1 ? '' : 's'}, lead ${partyA[idxA].name} Lv.${partyA[idxA].level}) clashes with ${tB.name} (${standB.length} monster${standB.length === 1 ? '' : 's'}, lead ${partyB[idxB].name} Lv.${partyB[idxB].level})!`,
      category: 'combat',
      involvedIds: [tA.id, tB.id],
      locationId: tA.location,
    });
  }

  while (idxA >= 0 && idxB >= 0) {
    const monA = partyA[idxA];
    const monB = partyB[idxB];
    const spA = getMonsterById(monA.speciesId);
    const spB = getMonsterById(monB.speciesId);

    const powA = getOwnedMonsterPower(monA, tA, weather, tA.location) + oathBonusA * 0.6;
    const powB = getOwnedMonsterPower(monB, tB, weather, tB.location) + oathBonusB * 0.6;
    const matchA =
      spA && spB
        ? getDualElementMatchup(spA.element, spA.secondaryElement, spB.element, spB.secondaryElement)
        : { multiplier: 1, label: 'neutral' as const, bestAttackElement: 'Pyroclast' as MonsterElement };
    const matchB =
      spA && spB
        ? getDualElementMatchup(spB.element, spB.secondaryElement, spA.element, spA.secondaryElement)
        : { multiplier: 1, label: 'neutral' as const, bestAttackElement: 'Pyroclast' as MonsterElement };

    const spdA = spA?.stats.spd ?? 5;
    const spdB = spB?.stats.spd ?? 5;
    let aFirst = spdA > spdB ? true : spdB > spdA ? false : Math.random() < 0.5;
    if (!aFirst && monA.heldItem === 'quick_claw' && Math.random() < 0.34) {
      aFirst = true;
    } else if (aFirst && monB.heldItem === 'quick_claw' && Math.random() < 0.34) {
      aFirst = false;
    }

    const applyHitWithSash = (
      targetMon: OwnedMonster,
      targetOwner: TributeState,
      curHp: number,
      dmg: number
    ): number => {
      const nextHp = curHp - dmg;
      if (nextHp <= 0 && targetMon.heldItem === 'focus_sash' && !targetMon.focusSashUsed) {
        targetMon.focusSashUsed = true;
        targetMon.heldItem = undefined;
        logs.push({
          id: makeLogId(),
          text: `FOCUS SASH! ${targetOwner.name}'s ${targetMon.name} clings on by a single thread at 1 HP as its Focus Sash snaps to absorb the lethal blow!`,
          category: 'combat',
          involvedIds: [tA.id, tB.id],
          locationId: tA.location,
        });
        return 1;
      }
      return nextHp;
    };

    let guard = 0;
    while (hpA[idxA] > 0 && hpB[idxB] > 0 && guard < 24) {
      guard += 1;
      const dmgA = Math.max(3, Math.round(powA * matchA.multiplier * (0.72 + Math.random() * 0.42)));
      const dmgB = Math.max(3, Math.round(powB * matchB.multiplier * (0.72 + Math.random() * 0.42)));
      if (aFirst) {
        hpB[idxB] = applyHitWithSash(monB, tB, hpB[idxB], dmgA);
        if (hpB[idxB] > 0) hpA[idxA] = applyHitWithSash(monA, tA, hpA[idxA], dmgB);
      } else {
        hpA[idxA] = applyHitWithSash(monA, tA, hpA[idxA], dmgB);
        if (hpA[idxA] > 0) hpB[idxB] = applyHitWithSash(monB, tB, hpB[idxB], dmgA);
      }
      if (hpA[idxA] > 0 && monA.heldItem === 'leftovers') hpA[idxA] += 4;
      if (hpB[idxB] > 0 && monB.heldItem === 'leftovers') hpB[idxB] += 4;
      aFirst = !aFirst;
    }

    if (hpB[idxB] <= 0) {
      monB.alive = false;
      lostB += 1;
      monA.kills += 1;
      lastWinMon = monA;
      lastLoseMon = monB;
      const picked = pickMonsterCombatMove(spA, monA.moves);
      lastMoveName = picked.moveName;
      lastElement = picked.element;
      const remB = partyB.filter((m, i) => m.alive && hpB[i] > 0).length;
      const nextB = partyB.findIndex((m, i) => m.alive && hpB[i] > 0);

      logs.push({
        id: makeLogId(),
        text: generateMonsterDownedMessage({
          attackerMonName: `${monA.name} (Lv.${monA.level})`,
          attackerSpecies: spA,
          attackerOwner: tA.name,
          defenderMonName: `${monB.name} (Lv.${monB.level})`,
          defenderSpecies: spB,
          defenderOwner: tB.name,
          moveName: picked.moveName,
          attackElement: picked.element,
          effectiveness: matchA.label,
          remainingDefenderMonsters: remB,
        }),
        category: 'combat',
        involvedIds: [tA.id, tB.id],
        locationId: tA.location,
      });

      awardMonsterXp(tA, monA, 28 + monB.level * 5, logs, makeLogId);

      if (nextB >= 0) {
        const nextMon = partyB[nextB];
        logs.push({
          id: makeLogId(),
          text: `${tB.name} recalls the downed ${monB.name} and hurls out ${nextMon.name} (Lv.${nextMon.level})!`,
          category: 'combat',
          involvedIds: [tA.id, tB.id],
          locationId: tA.location,
        });
      }
      idxB = nextB;
    } else {
      monA.alive = false;
      lostA += 1;
      monB.kills += 1;
      lastWinMon = monB;
      lastLoseMon = monA;
      const picked = pickMonsterCombatMove(spB, monB.moves);
      lastMoveName = picked.moveName;
      lastElement = picked.element;
      const remA = partyA.filter((m, i) => m.alive && hpA[i] > 0).length;
      const nextA = partyA.findIndex((m, i) => m.alive && hpA[i] > 0);

      logs.push({
        id: makeLogId(),
        text: generateMonsterDownedMessage({
          attackerMonName: `${monB.name} (Lv.${monB.level})`,
          attackerSpecies: spB,
          attackerOwner: tB.name,
          defenderMonName: `${monA.name} (Lv.${monA.level})`,
          defenderSpecies: spA,
          defenderOwner: tA.name,
          moveName: picked.moveName,
          attackElement: picked.element,
          effectiveness: matchB.label,
          remainingDefenderMonsters: remA,
        }),
        category: 'combat',
        involvedIds: [tA.id, tB.id],
        locationId: tA.location,
      });

      awardMonsterXp(tB, monB, 28 + monA.level * 5, logs, makeLogId);

      if (nextA >= 0) {
        const nextMon = partyA[nextA];
        logs.push({
          id: makeLogId(),
          text: `${tA.name} recalls the downed ${monA.name} and hurls out ${nextMon.name} (Lv.${nextMon.level})!`,
          category: 'combat',
          involvedIds: [tA.id, tB.id],
          locationId: tA.location,
        });
      }
      idxA = nextA;
    }
  }

  const aWon = partyB.every((m) => !m.alive);
  const winner = aWon ? tA : tB;
  const loser = aWon ? tB : tA;
  const winnerLost = aWon ? lostA : lostB;
  const loserLost = aWon ? lostB : lostA;
  const winnerRemaining = (aWon ? partyA : partyB).filter((m) => m.alive).length;
  const powerDiff = Math.max(0, winnerRemaining * 3.5 - winnerLost * 1.5);

  syncLeadPartnerFields(tA);
  syncLeadPartnerFields(tB);
  markMonsterPvPSequentialResolved(loser);

  return {
    winner,
    loser,
    winningMonName: lastWinMon.name,
    winningSpecies: getMonsterById(lastWinMon.speciesId),
    losingLastMonName: lastLoseMon.name,
    finishingMoveName: lastMoveName,
    finishingElement: lastElement,
    winnerMonstersLost: winnerLost,
    loserMonstersLost: loserLost,
    powerDiff,
  };
}

export interface MonsterOutnumberedDefeat {
  victim: TributeState;
  killer: TributeState;
  killerMonName: string;
  killerSpecies: DarkMonsterSpecies | null;
  victimLastMonName: string;
  moveName: string;
  element: MonsterElement;
  powerDiff: number;
}

/**
 * Full Sequential Outnumbered Monster-Tamer PvP Combat (2v1, 3v1, etc.):
 * - EVERY tribute on the majority side fields 1 active monster at a time SIMULTANEOUSLY
 *   against the solo defender's 1 active monster!
 * - Whenever ANY monster on either side is downed, logs a unique per-element downed message
 *   and has its owner immediately send out their next non-downed monster!
 * - A tribute is ONLY defeated after their own LAST standing monster falls!
 */
export function resolveMonsterTamerPvPOutnumberedBattle(
  state: EngineState,
  majoritySide: TributeState[],
  defender: TributeState,
  logs: LogEntry[],
  makeLogId: () => string
): {
  defenderDefeated: boolean;
  defenderDefeatInfo?: MonsterOutnumberedDefeat;
  defeatedMajority: MonsterOutnumberedDefeat[];
  survivingMajority: TributeState[];
} {
  const weather = getEngineWeather(state);
  const defParty = ensureTributeMonsterParty(defender);
  const defHp = defParty.map((m) =>
    m.alive ? Math.round(getOwnedMonsterPower(m, defender, weather, defender.location) * 3.5 + 15) : 0
  );
  let defIdx = defParty.findIndex((m, i) => m.alive && defHp[i] > 0);

  interface ActiveMajorityTracker {
    tribute: TributeState;
    party: OwnedMonster[];
    hp: number[];
    activeIdx: number;
    defeated: boolean;
  }

  const majTrackers: ActiveMajorityTracker[] = majoritySide
    .filter((t) => t.alive)
    .map((t) => {
      const party = ensureTributeMonsterParty(t);
      const hp = party.map((m) =>
        m.alive ? Math.round(getOwnedMonsterPower(m, t, weather, t.location) * 3.3 + 13) : 0
      );
      const activeIdx = party.findIndex((m, i) => m.alive && hp[i] > 0);
      return {
        tribute: t,
        party,
        hp,
        activeIdx,
        defeated: activeIdx < 0,
      };
    });

  const activeNow = () => majTrackers.filter((tr) => !tr.defeated && tr.activeIdx >= 0);
  const defeatedMajority: MonsterOutnumberedDefeat[] = [];
  let defenderDefeatInfo: MonsterOutnumberedDefeat | undefined;

  const startActive = activeNow();
  if (startActive.length > 0 && defIdx >= 0) {
    const majIntro = startActive
      .map((tr) => `${tr.tribute.name}'s ${tr.party[tr.activeIdx].name} (Lv.${tr.party[tr.activeIdx].level})`)
      .join(' & ');
    logs.push({
      id: makeLogId(),
      text: `${startActive.length}v1 MONSTER CLASH: ${majIntro} surround ${defender.name}'s ${defParty[defIdx].name} (Lv.${defParty[defIdx].level})—each tamer fielding one beast at a time!`,
      category: 'combat',
      involvedIds: [defender.id, ...startActive.map((tr) => tr.tribute.id)],
      locationId: defender.location,
    });
  }

  let safety = 0;
  while (defIdx >= 0 && activeNow().length > 0 && safety < 100) {
    safety += 1;
    const defMon = defParty[defIdx];
    const defSp = getMonsterById(defMon.speciesId);
    const activeMaj = activeNow();

    // Defender chooses which active majority monster to focus (preferring type advantage or lowest HP)
    let focusTracker = activeMaj[0];
    let bestFocusScore = -999;
    for (const tr of activeMaj) {
      const m = tr.party[tr.activeIdx];
      const mSp = getMonsterById(m.speciesId);
      const match =
        defSp && mSp
          ? getDualElementMatchup(defSp.element, defSp.secondaryElement, mSp.element, mSp.secondaryElement).multiplier
          : 1;
      const score = match * 10 - tr.hp[tr.activeIdx] * 0.08 + Math.random() * 2;
      if (score > bestFocusScore) {
        bestFocusScore = score;
        focusTracker = tr;
      }
    }

    // Exchange blows: ALL active majority monsters strike defender's monster together, while defender strikes focusTracker's monster!
    let roundGuard = 0;
    let finishingMajorityTracker: ActiveMajorityTracker = activeMaj[0];
    while (defHp[defIdx] > 0 && focusTracker.hp[focusTracker.activeIdx] > 0 && roundGuard < 24) {
      roundGuard += 1;

      // Majority side combined attacks (each tribute's 1 active monster attacks!)
      for (const tr of activeMaj) {
        if (defHp[defIdx] <= 0) break;
        const m = tr.party[tr.activeIdx];
        const mSp = getMonsterById(m.speciesId);
        const mPow = getOwnedMonsterPower(m, tr.tribute, weather, tr.tribute.location);
        const mMatch =
          mSp && defSp
            ? getDualElementMatchup(mSp.element, mSp.secondaryElement, defSp.element, defSp.secondaryElement)
            : { multiplier: 1, label: 'neutral' as const };
        // Slight coordination dampening in 2v1/3v1 so a stronger ace monster still has a fighting chance to drop enemies
        const scale = activeMaj.length >= 3 ? 0.62 : 0.72;
        const dmg = Math.max(
          2,
          Math.round(mPow * mMatch.multiplier * scale * (0.72 + Math.random() * 0.42))
        );
        defHp[defIdx] -= dmg;
        finishingMajorityTracker = tr;
      }

      // Solo defender's active monster counter-strikes its focused target if still standing
      if (defHp[defIdx] > 0) {
        const fMon = focusTracker.party[focusTracker.activeIdx];
        const fSp = getMonsterById(fMon.speciesId);
        const dPow = getOwnedMonsterPower(defMon, defender, weather, defender.location);
        const dMatch =
          defSp && fSp
            ? getDualElementMatchup(defSp.element, defSp.secondaryElement, fSp.element, fSp.secondaryElement)
            : { multiplier: 1, label: 'neutral' as const };
        const dmg = Math.max(
          3,
          Math.round(dPow * dMatch.multiplier * (0.8 + Math.random() * 0.44))
        );
        focusTracker.hp[focusTracker.activeIdx] -= dmg;
      }
    }

    if (defHp[defIdx] <= 0) {
      // Majority side downed defender's active monster!
      defMon.alive = false;
      const killerTr = finishingMajorityTracker;
      const killerMon = killerTr.party[killerTr.activeIdx];
      const killerSp = getMonsterById(killerMon.speciesId);
      killerMon.kills += 1;
      const picked = pickMonsterCombatMove(killerSp, killerMon.moves);
      const mMatch =
        killerSp && defSp
          ? getDualElementMatchup(killerSp.element, killerSp.secondaryElement, defSp.element, defSp.secondaryElement)
          : { label: 'neutral' as const };
      const remDef = defParty.filter((m, i) => m.alive && defHp[i] > 0).length;
      const nextDef = defParty.findIndex((m, i) => m.alive && defHp[i] > 0);

      logs.push({
        id: makeLogId(),
        text: generateMonsterDownedMessage({
          attackerMonName: `${killerMon.name} (Lv.${killerMon.level})`,
          attackerSpecies: killerSp,
          attackerOwner: killerTr.tribute.name,
          defenderMonName: `${defMon.name} (Lv.${defMon.level})`,
          defenderSpecies: defSp,
          defenderOwner: defender.name,
          moveName: picked.moveName,
          attackElement: picked.element,
          effectiveness: mMatch.label,
          remainingDefenderMonsters: remDef,
        }),
        category: 'combat',
        involvedIds: [defender.id, killerTr.tribute.id],
        locationId: defender.location,
      });

      awardMonsterXp(killerTr.tribute, killerMon, 26 + defMon.level * 5, logs, makeLogId);

      if (nextDef >= 0) {
        const nextM = defParty[nextDef];
        logs.push({
          id: makeLogId(),
          text: `${defender.name} recalls the fallen ${defMon.name} and hurls out ${nextM.name} (Lv.${nextM.level}) to hold off the ${activeMaj.length}-on-1 assault!`,
          category: 'combat',
          involvedIds: [defender.id, ...activeMaj.map((tr) => tr.tribute.id)],
          locationId: defender.location,
        });
      } else {
        markMonsterPvPSequentialResolved(defender);
        defenderDefeatInfo = {
          victim: defender,
          killer: killerTr.tribute,
          killerMonName: killerMon.name,
          killerSpecies: killerSp,
          victimLastMonName: defMon.name,
          moveName: picked.moveName,
          element: picked.element,
          powerDiff: activeMaj.length * 4,
        };
      }
      defIdx = nextDef;
    } else {
      // Solo defender downed focusTracker's active monster!
      const fMon = focusTracker.party[focusTracker.activeIdx];
      const fSp = getMonsterById(fMon.speciesId);
      fMon.alive = false;
      defMon.kills += 1;
      const picked = pickMonsterCombatMove(defSp, defMon.moves);
      const dMatch =
        defSp && fSp
          ? getDualElementMatchup(defSp.element, defSp.secondaryElement, fSp.element, fSp.secondaryElement)
          : { label: 'neutral' as const };
      const remF = focusTracker.party.filter((m, i) => m.alive && focusTracker.hp[i] > 0).length;
      const nextF = focusTracker.party.findIndex((m, i) => m.alive && focusTracker.hp[i] > 0);

      logs.push({
        id: makeLogId(),
        text: generateMonsterDownedMessage({
          attackerMonName: `${defMon.name} (Lv.${defMon.level})`,
          attackerSpecies: defSp,
          attackerOwner: defender.name,
          defenderMonName: `${fMon.name} (Lv.${fMon.level})`,
          defenderSpecies: fSp,
          defenderOwner: focusTracker.tribute.name,
          moveName: picked.moveName,
          attackElement: picked.element,
          effectiveness: dMatch.label,
          remainingDefenderMonsters: remF,
        }),
        category: 'combat',
        involvedIds: [defender.id, focusTracker.tribute.id],
        locationId: defender.location,
      });

      awardMonsterXp(defender, defMon, 30 + fMon.level * 5, logs, makeLogId);

      if (nextF >= 0) {
        const nextM = focusTracker.party[nextF];
        focusTracker.activeIdx = nextF;
        logs.push({
          id: makeLogId(),
          text: `${focusTracker.tribute.name} recalls the downed ${fMon.name} and releases ${nextM.name} (Lv.${nextM.level}) back into the fray!`,
          category: 'combat',
          involvedIds: [defender.id, focusTracker.tribute.id],
          locationId: defender.location,
        });
      } else {
        focusTracker.defeated = true;
        focusTracker.activeIdx = -1;
        markMonsterPvPSequentialResolved(focusTracker.tribute);
        defeatedMajority.push({
          victim: focusTracker.tribute,
          killer: defender,
          killerMonName: defMon.name,
          killerSpecies: defSp,
          victimLastMonName: fMon.name,
          moveName: picked.moveName,
          element: picked.element,
          powerDiff: 4,
        });
      }
    }
  }

  syncLeadPartnerFields(defender);
  for (const tr of majTrackers) {
    syncLeadPartnerFields(tr.tribute);
  }

  return {
    defenderDefeated: defIdx < 0,
    defenderDefeatInfo,
    defeatedMajority,
    survivingMajority: majTrackers.filter((tr) => !tr.defeated).map((tr) => tr.tribute),
  };
}

/**
 * Post-kill PvP hook in injuriesAndNeeds.ts:
 * - If sequential PvP already ran in combatAndEncounters.ts, just record kill stats & sync lead fields!
 * - Otherwise (e.g., assassination/trap/chase kill), mark loser's monsters defeated and award ace XP.
 */
export function applyPvPMonsterBattleOutcomes(
  winner: TributeState,
  loser: TributeState,
  logs: LogEntry[],
  makeLogId: () => string
): void {
  const wParty = ensureTributeMonsterParty(winner);
  const lParty = ensureTributeMonsterParty(loser);

  if (sequentialPvpResolvedLosers.has(loser)) {
    for (const m of lParty) {
      m.alive = false;
    }
    winner.biomeState!.partnerMonsterKills = (winner.biomeState!.partnerMonsterKills ?? 0) + 1;
    syncLeadPartnerFields(winner);
    return;
  }

  const lStanding = lParty.filter((m) => m.alive).length;
  const wStanding = wParty.filter((m) => m.alive);

  // Fallback attrition only for non-sequential kills (e.g., chase kills)
  if (lStanding >= 2 && wStanding.length >= 2) {
    const potentialKOs = Math.min(wStanding.length - 1, Math.floor(Math.random() * Math.min(3, lStanding)));
    for (let i = 0; i < potentialKOs; i++) {
      wStanding[i].alive = false;
    }
  }

  for (const m of lParty) {
    m.alive = false;
  }

  const ace = wParty.find((m) => m.alive) ?? wParty[0];
  if (ace) {
    ace.kills += 1;
    winner.biomeState!.partnerMonsterKills = (winner.biomeState!.partnerMonsterKills ?? 0) + 1;
    awardMonsterXp(winner, ace, 48 + lStanding * 12, logs, makeLogId);
  }

  syncLeadPartnerFields(winner);
}

// ============================================================================
// HYBRID MULTI-GIMMICK MONSTER TAMER COMBAT (VANGUARD MONSTERS FIRST + DIRECT FIGHTS)
// ============================================================================

function getTributePoss(t: TributeState): string {
  return t.pronouns === 'he/him' ? 'his' : t.pronouns === 'she/her' ? 'her' : 'their';
}

/**
 * True when cross-biome gimmicks are active AND Monster Tamer is part of the gimmick pool
 * (either native monster_tamer biome + extra cross-biome gimmicks, OR another biome with
 * monster_tamer enabled in crossBiomeGimmicks).
 */
export function isHybridMonsterTamerMode(state: EngineState | null | undefined): boolean {
  if (!state) return false;
  const raw = state.config.crossBiomeGimmicks ?? [];
  if (raw.length === 0) return false;
  const biomeId = state.config.arenaThemeId ?? 'classic';
  const foreign = raw.filter((g) => !(biomeId === 'monster_tamer' && g === 'monster_tamer'));
  if (foreign.length === 0) return false;
  return biomeId === 'monster_tamer' || foreign.includes('monster_tamer');
}

export function hasStandingMonsters(t: TributeState): boolean {
  return (t.biomeState?.monsterParty ?? []).some((m) => m.alive);
}

/**
 * Vivid plain-English description of what a tribute fights a monster with personally
 * (weapon, non-monster gimmick/power, or bare hands).
 */
export function describeTributeDirectArsenal(t: TributeState): string {
  const parts: string[] = [];
  const bs = t.biomeState;
  const gIds = t.assignedGimmickIds ?? [];
  const hasNonMonsterGimmick = gIds.some((g) => g !== 'monster_tamer');

  if (t.lanternColor && (t.ringCharge ?? 0) > 10) {
    parts.push(`${getTributePoss(t)} ${t.lanternColor} Lantern Ring`);
  } else if (t.dragonName) {
    parts.push(`${t.dragonName}'s dragonfire`);
  } else if (bs?.swForceSensitive) {
    parts.push(bs.swForceAlignment === 'dark' ? 'Dark Side Force lightning' : 'telekinetic Force strikes');
  } else if (bs?.avatarElement) {
    parts.push(`${bs.avatarElement}bending`);
  } else if (bs?.wizHouse) {
    parts.push(`${getTributePoss(t)} ${bs.wizWandCore ?? 'magic'} wand`);
  } else if (bs?.energyShieldUp && gIds.includes('halo_spartan')) {
    parts.push('Spartan MJOLNIR combat tactics');
  } else if (bs?.isRedPillAwakened) {
    parts.push('Red-Pill bullet-time martial arts');
  } else if (bs?.zeldaRelicName) {
    parts.push(`${getTributePoss(t)} ${bs.zeldaRelicName}`);
  } else if (t.powerName && (hasNonMonsterGimmick || t.powerName !== bs?.partnerMonster)) {
    parts.push(t.powerName);
  }

  const wep = WEAPONS[t.weaponId];
  if (wep && t.weaponId !== 'fists') {
    parts.push(`${getTributePoss(t)} ${wep.name}`);
  }

  if (parts.length === 0) return 'bare fists and raw grit';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} and ${parts[1]}`;
}

/**
 * Estimates a tribute's direct personal combat rating against a monster (on the same scale as getOwnedMonsterPower).
 * Uses either the engine's exact getCombatScore callback (minus any monster bonus) or a faithful fallback formula.
 */
export function estimateTributeDirectVsMonsterPower(
  state: EngineState,
  t: TributeState,
  oathBonus = 0,
  customCombatScore?: number
): number {
  if (customCombatScore != null) {
    // Strip static monster-party bonus if tribute has 0 standing monsters (already 0 when all KO'd)
    return Math.max(6, customCombatScore * 0.96 + 2.6 + oathBonus * 0.55);
  }
  const wepTier = WEAPONS[t.weaponId]?.tier ?? 0;
  const armTier = ARMORS[t.armorId]?.tier ?? 0;
  const bs = t.biomeState;
  const gIds = (t.assignedGimmickIds ?? []).filter((g) => g !== 'monster_tamer');
  let gimmickBoost = 0;
  if (gIds.length > 0) {
    const balanced = (state.config.crossBiomePowerBalance ?? 'balanced') === 'balanced';
    gimmickBoost = balanced ? Math.min(4.2, gIds.length * 1.9) : Math.min(8.0, gIds.length * 3.1);
  } else if (t.powerName && t.powerName !== bs?.partnerMonster) {
    gimmickBoost = Math.min(4.5, 1.2 + (t.powerLevel ?? 4) * 0.35);
  }
  const injPen = t.criticalInjuries.length * 1.1;
  return Math.max(
    6,
    4.2 + t.str * 1.05 + t.dex * 0.8 + t.int * 0.25 + wepTier * 1.45 + armTier * 0.9 + gimmickBoost + oathBonus * 0.55 - injPen
  );
}

/**
 * Direct combat loop: 1+ living tributes (without standing monsters) fighting 1+ enemy monsters (wild/Rocketeer).
 */
function resolveDirectTributesVsMonsters(
  state: EngineState,
  tributes: TributeState[],
  enemyMonsters: OwnedMonster[],
  enemyLabel: string,
  weather: WeatherType,
  logs: LogEntry[],
  makeLogId: () => string,
  enemyScale = 0.88,
  isWild = true
): { tributesWon: boolean; finisher: TributeState; lastEnemyMon?: OwnedMonster } {
  const livingTribs = tributes.filter((x) => x.alive);
  if (livingTribs.length === 0) {
    return { tributesWon: false, finisher: tributes[0], lastEnemyMon: enemyMonsters[0] };
  }

  const eHp = enemyMonsters.map((m) =>
    m.alive ? Math.round(getOwnedMonsterPower(m, undefined, weather, livingTribs[0].location) * enemyScale * 3.2 + 12) : 0
  );
  const tHp = livingTribs.map((tr) =>
    Math.round(estimateTributeDirectVsMonsterPower(state, tr) * 3.3 + 14)
  );

  let eIdx = enemyMonsters.findIndex((m, i) => m.alive && eHp[i] > 0);
  let lastEnemyMon = enemyMonsters[eIdx >= 0 ? eIdx : 0];
  let finisher = livingTribs[0];
  let safety = 0;

  while (eIdx >= 0 && tHp.some((h) => h > 0) && safety < 60) {
    safety += 1;
    const eMon = enemyMonsters[eIdx];
    const ePow = getOwnedMonsterPower(eMon, undefined, weather, livingTribs[0].location) * enemyScale;
    const activeIndices = tHp.map((h, i) => (h > 0 ? i : -1)).filter((i) => i >= 0);
    if (activeIndices.length === 0) break;

    // All standing tributes strike the enemy monster
    for (const ti of activeIndices) {
      if (eHp[eIdx] <= 0) break;
      const tr = livingTribs[ti];
      const tPow = estimateTributeDirectVsMonsterPower(state, tr);
      const scale = activeIndices.length > 1 ? 0.78 : 1.0;
      const dmg = Math.max(3, Math.round(tPow * scale * (0.76 + Math.random() * 0.44)));
      eHp[eIdx] -= dmg;
      finisher = tr;
    }

    if (eHp[eIdx] <= 0) {
      eMon.alive = false;
      const nextE = enemyMonsters.findIndex((m, i) => m.alive && eHp[i] > 0);
      if (!isWild) {
        logs.push({
          id: makeLogId(),
          text: `${finisher.name} cuts down ${enemyLabel}'s ${eMon.name} (Lv.${eMon.level}) directly using ${describeTributeDirectArsenal(finisher)}!`,
          category: 'combat',
          involvedIds: [finisher.id],
          locationId: finisher.location,
        });
      }
      eIdx = nextE;
      if (eIdx >= 0) lastEnemyMon = enemyMonsters[eIdx];
      continue;
    }

    // Enemy monster counter-strikes one standing tribute
    const targetIdx = activeIndices[Math.floor(Math.random() * activeIndices.length)];
    const eDmg = Math.max(3, Math.round(ePow * (0.72 + Math.random() * 0.42)));
    tHp[targetIdx] -= eDmg;
    lastEnemyMon = eMon;
  }

  return {
    tributesWon: enemyMonsters.every((m) => !m.alive),
    finisher,
    lastEnemyMon,
  };
}

export type HybridMonsterVanguard1v1Result =
  | { outcome: 'continue_to_tribute_pvp'; monstersFought: boolean }
  | { outcome: 'monster_defeated_tribute'; battle: MonsterPvP1v1Outcome };

/**
 * Hybrid Multi-Gimmick 1v1 Monster Vanguard Battle:
 * 1. Tributes ALWAYS let their standing monsters fight FIRST (Monster vs. Monster if both have monsters).
 * 2. If one tribute has NO standing monsters (either started without any OR their monsters were just KO'd),
 *    that tribute fights the opposing side's standing monster(s) directly using their weapon/gimmick!
 * 3. If ALL monsters on BOTH sides are knocked out while both tributes still stand, returns
 *    'continue_to_tribute_pvp' so both tributes proceed to direct tribute-vs-tribute combat!
 */
export function resolveHybridMonsterVanguard1v1(
  state: EngineState,
  tA: TributeState,
  tB: TributeState,
  logs: LogEntry[],
  makeLogId: () => string,
  oathBonusA = 0,
  oathBonusB = 0,
  getCombatScoreCb?: (t: TributeState) => number
): HybridMonsterVanguard1v1Result {
  const weather = getEngineWeather(state);
  const partyA = tA.biomeState?.monsterParty ?? [];
  const partyB = tB.biomeState?.monsterParty ?? [];
  const standAInit = partyA.filter((m) => m.alive);
  const standBInit = partyB.filter((m) => m.alive);

  if (standAInit.length === 0 && standBInit.length === 0) {
    return { outcome: 'continue_to_tribute_pvp', monstersFought: false };
  }

  const hpA = partyA.map((m) =>
    m.alive ? Math.round((getOwnedMonsterPower(m, tA, weather, tA.location) + oathBonusA * 0.5) * 3.4 + 14) : 0
  );
  const hpB = partyB.map((m) =>
    m.alive ? Math.round((getOwnedMonsterPower(m, tB, weather, tB.location) + oathBonusB * 0.5) * 3.4 + 14) : 0
  );

  let idxA = partyA.findIndex((m, idx) => m.alive && hpA[idx] > 0);
  let idxB = partyB.findIndex((m, idx) => m.alive && hpB[idx] > 0);
  let lostA = 0;
  let lostB = 0;

  // STAGE 1: Both sides have standing monsters -> monsters clash FIRST!
  if (idxA >= 0 && idxB >= 0) {
    logs.push({
      id: makeLogId(),
      text: `MONSTER VANGUARD: ${tA.name} sends out ${partyA[idxA].name} (Lv.${partyA[idxA].level}) while ${tB.name} sends out ${partyB[idxB].name} (Lv.${partyB[idxB].level})—letting their monsters clash first!`,
      category: 'combat',
      involvedIds: [tA.id, tB.id],
      locationId: tA.location,
    });

    while (idxA >= 0 && idxB >= 0) {
      const monA = partyA[idxA];
      const monB = partyB[idxB];
      const spA = getMonsterById(monA.speciesId);
      const spB = getMonsterById(monB.speciesId);
      const powA = getOwnedMonsterPower(monA, tA, weather, tA.location) + oathBonusA * 0.5;
      const powB = getOwnedMonsterPower(monB, tB, weather, tB.location) + oathBonusB * 0.5;
      const matchA =
        spA && spB
          ? getDualElementMatchup(spA.element, spA.secondaryElement, spB.element, spB.secondaryElement)
          : { multiplier: 1, label: 'neutral' as const };
      const matchB =
        spA && spB
          ? getDualElementMatchup(spB.element, spB.secondaryElement, spA.element, spA.secondaryElement)
          : { multiplier: 1, label: 'neutral' as const };

      let aFirst = (spA?.stats.spd ?? 5) >= (spB?.stats.spd ?? 5);
      let guard = 0;
      while (hpA[idxA] > 0 && hpB[idxB] > 0 && guard < 24) {
        guard += 1;
        const dmgA = Math.max(3, Math.round(powA * matchA.multiplier * (0.72 + Math.random() * 0.42)));
        const dmgB = Math.max(3, Math.round(powB * matchB.multiplier * (0.72 + Math.random() * 0.42)));
        if (aFirst) {
          hpB[idxB] -= dmgA;
          if (hpB[idxB] > 0) hpA[idxA] -= dmgB;
        } else {
          hpA[idxA] -= dmgB;
          if (hpA[idxA] > 0) hpB[idxB] -= dmgA;
        }
        aFirst = !aFirst;
      }

      if (hpB[idxB] <= 0) {
        monB.alive = false;
        lostB += 1;
        monA.kills += 1;
        const picked = pickMonsterCombatMove(spA, monA.moves);
        const remB = partyB.filter((m, i) => m.alive && hpB[i] > 0).length;
        const nextB = partyB.findIndex((m, i) => m.alive && hpB[i] > 0);
        logs.push({
          id: makeLogId(),
          text: generateMonsterDownedMessage({
            attackerMonName: `${monA.name} (Lv.${monA.level})`,
            attackerSpecies: spA,
            attackerOwner: tA.name,
            defenderMonName: `${monB.name} (Lv.${monB.level})`,
            defenderSpecies: spB,
            defenderOwner: tB.name,
            moveName: picked.moveName,
            attackElement: picked.element,
            effectiveness: matchA.label,
            remainingDefenderMonsters: remB,
          }),
          category: 'combat',
          involvedIds: [tA.id, tB.id],
          locationId: tA.location,
        });
        awardMonsterXp(tA, monA, 26 + monB.level * 5, logs, makeLogId);
        if (nextB >= 0) {
          logs.push({
            id: makeLogId(),
            text: `${tB.name} recalls ${monB.name} and sends out ${partyB[nextB].name} (Lv.${partyB[nextB].level})!`,
            category: 'combat',
            involvedIds: [tA.id, tB.id],
            locationId: tA.location,
          });
        }
        idxB = nextB;
      } else {
        monA.alive = false;
        lostA += 1;
        monB.kills += 1;
        const picked = pickMonsterCombatMove(spB, monB.moves);
        const remA = partyA.filter((m, i) => m.alive && hpA[i] > 0).length;
        const nextA = partyA.findIndex((m, i) => m.alive && hpA[i] > 0);
        logs.push({
          id: makeLogId(),
          text: generateMonsterDownedMessage({
            attackerMonName: `${monB.name} (Lv.${monB.level})`,
            attackerSpecies: spB,
            attackerOwner: tB.name,
            defenderMonName: `${monA.name} (Lv.${monA.level})`,
            defenderSpecies: spA,
            defenderOwner: tA.name,
            moveName: picked.moveName,
            attackElement: picked.element,
            effectiveness: matchB.label,
            remainingDefenderMonsters: remA,
          }),
          category: 'combat',
          involvedIds: [tA.id, tB.id],
          locationId: tA.location,
        });
        awardMonsterXp(tB, monB, 26 + monA.level * 5, logs, makeLogId);
        if (nextA >= 0) {
          logs.push({
            id: makeLogId(),
            text: `${tA.name} recalls ${monA.name} and sends out ${partyA[nextA].name} (Lv.${partyA[nextA].level})!`,
            category: 'combat',
            involvedIds: [tA.id, tB.id],
            locationId: tA.location,
          });
        }
        idxA = nextA;
      }
    }
  }

  // STAGE 2: One side still has standing monster(s), the other tribute has NO standing monsters -> Direct Tribute vs Monster(s)!
  const aHasMon = idxA >= 0;
  const bHasMon = idxB >= 0;
  if (aHasMon !== bHasMon) {
    const monOwner = aHasMon ? tA : tB;
    const ownerParty = aHasMon ? partyA : partyB;
    const ownerHp = aHasMon ? hpA : hpB;
    let ownerIdx = aHasMon ? idxA : idxB;
    const ownerOath = aHasMon ? oathBonusA : oathBonusB;

    const soloFighter = aHasMon ? tB : tA;
    const soloOath = aHasMon ? oathBonusB : oathBonusA;
    const soloStartedWithoutMonsters = aHasMon ? standBInit.length === 0 : standAInit.length === 0;
    const soloArsenal = describeTributeDirectArsenal(soloFighter);
    const soloPow = estimateTributeDirectVsMonsterPower(
      state,
      soloFighter,
      soloOath,
      getCombatScoreCb ? getCombatScoreCb(soloFighter) : undefined
    );
    let soloHp = Math.round(soloPow * 3.4 + 16);

    logs.push({
      id: makeLogId(),
      text: soloStartedWithoutMonsters
        ? `${monOwner.name} sends ${ownerParty[ownerIdx].name} (Lv.${ownerParty[ownerIdx].level}) forward to fight first—with no monsters of ${getTributePoss(soloFighter)} own, ${soloFighter.name} charges in personally with ${soloArsenal}!`
        : `Out of standing monsters, ${soloFighter.name} steps into the clash personally with ${soloArsenal} to take on ${monOwner.name}'s ${ownerParty[ownerIdx].name} (Lv.${ownerParty[ownerIdx].level})!`,
      category: 'combat',
      involvedIds: [tA.id, tB.id],
      locationId: tA.location,
    });

    while (ownerIdx >= 0 && soloHp > 0) {
      const eMon = ownerParty[ownerIdx];
      const eSp = getMonsterById(eMon.speciesId);
      const ePow = getOwnedMonsterPower(eMon, monOwner, weather, monOwner.location) + ownerOath * 0.5;
      let guard = 0;
      let tribFirst = soloFighter.dex * 1.4 >= (eSp?.stats.spd ?? 5);

      while (ownerHp[ownerIdx] > 0 && soloHp > 0 && guard < 24) {
        guard += 1;
        const tDmg = Math.max(3, Math.round(soloPow * (0.76 + Math.random() * 0.44)));
        const mDmg = Math.max(3, Math.round(ePow * (0.72 + Math.random() * 0.42)));
        if (tribFirst) {
          ownerHp[ownerIdx] -= tDmg;
          if (ownerHp[ownerIdx] > 0) soloHp -= mDmg;
        } else {
          soloHp -= mDmg;
          if (soloHp > 0) ownerHp[ownerIdx] -= tDmg;
        }
        tribFirst = !tribFirst;
      }

      if (ownerHp[ownerIdx] <= 0) {
        eMon.alive = false;
        if (aHasMon) lostA += 1;
        else lostB += 1;
        const nextIdx = ownerParty.findIndex((m, i) => m.alive && ownerHp[i] > 0);
        logs.push({
          id: makeLogId(),
          text:
            nextIdx >= 0
              ? `${soloFighter.name} knocks out ${monOwner.name}'s ${eMon.name} (Lv.${eMon.level}) with ${soloArsenal}! ${monOwner.name} immediately hurls out ${ownerParty[nextIdx].name} (Lv.${ownerParty[nextIdx].level}) to keep fighting!`
              : `${soloFighter.name} knocks out ${monOwner.name}'s final monster, ${eMon.name} (Lv.${eMon.level}), using ${soloArsenal}!`,
          category: 'combat',
          involvedIds: [tA.id, tB.id],
          locationId: tA.location,
        });
        ownerIdx = nextIdx;
      } else {
        // Enemy monster defeated the solo tribute!
        eMon.kills += 1;
        const picked = pickMonsterCombatMove(eSp, eMon.moves);
        awardMonsterXp(monOwner, eMon, 32 + Math.round(soloPow * 1.4), logs, makeLogId);
        syncLeadPartnerFields(tA);
        syncLeadPartnerFields(tB);
        markMonsterPvPSequentialResolved(soloFighter);
        const ownerRemaining = ownerParty.filter((m) => m.alive).length;
        return {
          outcome: 'monster_defeated_tribute',
          battle: {
            winner: monOwner,
            loser: soloFighter,
            winningMonName: eMon.name,
            winningSpecies: eSp,
            losingLastMonName: soloStartedWithoutMonsters ? 'direct defense' : (aHasMon ? partyB[0]?.name : partyA[0]?.name) ?? 'downed squad',
            finishingMoveName: picked.moveName,
            finishingElement: picked.element,
            winnerMonstersLost: aHasMon ? lostA : lostB,
            loserMonstersLost: aHasMon ? lostB : lostA,
            powerDiff: Math.max(1, ownerRemaining * 3.0 + (ePow - soloPow) * 0.4),
          },
        };
      }
    }
  }

  // STAGE 3: Both sides are still standing and ALL monsters have been knocked out -> continue into Tribute vs. Tribute PvP!
  syncLeadPartnerFields(tA);
  syncLeadPartnerFields(tB);
  logs.push({
    id: makeLogId(),
    text: `With every monster knocked out of the fight, ${tA.name} and ${tB.name} step forward to clash directly!`,
    category: 'combat',
    involvedIds: [tA.id, tB.id],
    locationId: tA.location,
  });
  return { outcome: 'continue_to_tribute_pvp', monstersFought: true };
}

/**
 * Hybrid Multi-Gimmick Outnumbered Monster Vanguard Battle:
 * - Tributes with standing monsters deploy their monsters FIRST.
 * - Tributes without standing monsters (or once their monsters fall) fight opposing standing monsters directly.
 * - Once all monsters on both sides are knocked out, surviving tributes fall through to normal outnumbered PvP!
 */
export function resolveHybridMonsterVanguardOutnumbered(
  state: EngineState,
  majoritySide: TributeState[],
  defender: TributeState,
  logs: LogEntry[],
  makeLogId: () => string,
  getCombatScoreCb?: (t: TributeState) => number
): {
  monstersFought: boolean;
  defenderDefeated: boolean;
  defenderDefeatInfo?: MonsterOutnumberedDefeat;
  defeatedMajority: MonsterOutnumberedDefeat[];
  survivingMajority: TributeState[];
  continueToTributePvP: boolean;
} {
  const weather = getEngineWeather(state);
  const livingMaj = majoritySide.filter((t) => t.alive);
  const anyMajMons = livingMaj.some((t) => hasStandingMonsters(t));
  const defHasMons = hasStandingMonsters(defender);

  if (!anyMajMons && !defHasMons) {
    return {
      monstersFought: false,
      defenderDefeated: false,
      defeatedMajority: [],
      survivingMajority: livingMaj,
      continueToTributePvP: true,
    };
  }

  const defParty = defender.biomeState?.monsterParty ?? [];
  const defHp = defParty.map((m) =>
    m.alive ? Math.round(getOwnedMonsterPower(m, defender, weather, defender.location) * 3.5 + 15) : 0
  );
  let defIdx = defParty.findIndex((m, i) => m.alive && defHp[i] > 0);
  const defPow = estimateTributeDirectVsMonsterPower(
    state,
    defender,
    0,
    getCombatScoreCb ? getCombatScoreCb(defender) : undefined
  );
  let defPersonalHp = Math.round(defPow * 3.6 + 18);

  const majTrackers = livingMaj.map((t) => {
    const party = t.biomeState?.monsterParty ?? [];
    const hp = party.map((m) =>
      m.alive ? Math.round(getOwnedMonsterPower(m, t, weather, t.location) * 3.3 + 13) : 0
    );
    const activeIdx = party.findIndex((m, i) => m.alive && hp[i] > 0);
    const personalPow = estimateTributeDirectVsMonsterPower(
      state,
      t,
      0,
      getCombatScoreCb ? getCombatScoreCb(t) : undefined
    );
    return {
      tribute: t,
      party,
      hp,
      activeIdx,
      personalPow,
      personalHp: Math.round(personalPow * 3.3 + 14),
      defeated: false,
    };
  });

  const defeatedMajority: MonsterOutnumberedDefeat[] = [];
  let defenderDefeatInfo: MonsterOutnumberedDefeat | undefined;
  let defenderDefeated = false;

  const activeMajAll = () => majTrackers.filter((tr) => !tr.defeated);
  const activeMajWithMons = () => majTrackers.filter((tr) => !tr.defeated && tr.activeIdx >= 0);

  logs.push({
    id: makeLogId(),
    text: `HYBRID OUTNUMBERED VANGUARD: ${livingMaj.map((m) => m.name).join(' & ')} surround ${defender.name}—standing monsters surge forward first before the tributes join the fray!`,
    category: 'combat',
    involvedIds: [defender.id, ...livingMaj.map((m) => m.id)],
    locationId: defender.location,
  });

  let safety = 0;
  // Loop while AT LEAST ONE side still has standing monsters AND both sides have standing fighters
  while (
    !defenderDefeated &&
    activeMajAll().length > 0 &&
    (defIdx >= 0 || activeMajWithMons().length > 0) &&
    safety < 120
  ) {
    safety += 1;
    const majMons = activeMajWithMons();

    if (defIdx >= 0 && majMons.length > 0) {
      // Both sides still have active monsters -> monster vs monster!
      const defMon = defParty[defIdx];
      const defSp = getMonsterById(defMon.speciesId);
      const focus = majMons[0];
      const fMon = focus.party[focus.activeIdx];
      const fSp = getMonsterById(fMon.speciesId);

      let finisherTr = majMons[0];
      for (const tr of majMons) {
        if (defHp[defIdx] <= 0) break;
        const m = tr.party[tr.activeIdx];
        const mPow = getOwnedMonsterPower(m, tr.tribute, weather, tr.tribute.location);
        const scale = majMons.length >= 3 ? 0.62 : majMons.length === 2 ? 0.72 : 1.0;
        defHp[defIdx] -= Math.max(2, Math.round(mPow * scale * (0.72 + Math.random() * 0.42)));
        finisherTr = tr;
      }

      if (defHp[defIdx] > 0) {
        const dPow = getOwnedMonsterPower(defMon, defender, weather, defender.location);
        focus.hp[focus.activeIdx] -= Math.max(3, Math.round(dPow * (0.8 + Math.random() * 0.44)));
      }

      if (defHp[defIdx] <= 0) {
        defMon.alive = false;
        const killerMon = finisherTr.party[finisherTr.activeIdx];
        const killerSp = getMonsterById(killerMon.speciesId);
        killerMon.kills += 1;
        const picked = pickMonsterCombatMove(killerSp, killerMon.moves);
        const nextDef = defParty.findIndex((m, i) => m.alive && defHp[i] > 0);
        logs.push({
          id: makeLogId(),
          text: generateMonsterDownedMessage({
            attackerMonName: `${killerMon.name} (Lv.${killerMon.level})`,
            attackerSpecies: killerSp,
            attackerOwner: finisherTr.tribute.name,
            defenderMonName: `${defMon.name} (Lv.${defMon.level})`,
            defenderSpecies: defSp,
            defenderOwner: defender.name,
            moveName: picked.moveName,
            attackElement: picked.element,
            effectiveness: 'neutral',
            remainingDefenderMonsters: defParty.filter((m, i) => m.alive && defHp[i] > 0).length,
          }),
          category: 'combat',
          involvedIds: [defender.id, finisherTr.tribute.id],
          locationId: defender.location,
        });
        awardMonsterXp(finisherTr.tribute, killerMon, 26 + defMon.level * 5, logs, makeLogId);
        defIdx = nextDef;
      } else if (focus.hp[focus.activeIdx] <= 0) {
        fMon.alive = false;
        defMon.kills += 1;
        const picked = pickMonsterCombatMove(defSp, defMon.moves);
        const nextF = focus.party.findIndex((m, i) => m.alive && focus.hp[i] > 0);
        logs.push({
          id: makeLogId(),
          text: generateMonsterDownedMessage({
            attackerMonName: `${defMon.name} (Lv.${defMon.level})`,
            attackerSpecies: defSp,
            attackerOwner: defender.name,
            defenderMonName: `${fMon.name} (Lv.${fMon.level})`,
            defenderSpecies: fSp,
            defenderOwner: focus.tribute.name,
            moveName: picked.moveName,
            attackElement: picked.element,
            effectiveness: 'neutral',
            remainingDefenderMonsters: focus.party.filter((m, i) => m.alive && focus.hp[i] > 0).length,
          }),
          category: 'combat',
          involvedIds: [defender.id, focus.tribute.id],
          locationId: defender.location,
        });
        awardMonsterXp(defender, defMon, 28 + fMon.level * 5, logs, makeLogId);
        focus.activeIdx = nextF;
      }
    } else if (defIdx < 0 && majMons.length > 0) {
      // Defender has NO standing monsters -> Defender fights majority's active monster(s) directly!
      const focus = majMons[0];
      const fMon = focus.party[focus.activeIdx];
      let finisherTr = majMons[0];

      // Defender strikes focused enemy monster
      focus.hp[focus.activeIdx] -= Math.max(3, Math.round(defPow * (0.8 + Math.random() * 0.44)));
      if (focus.hp[focus.activeIdx] <= 0) {
        fMon.alive = false;
        const nextF = focus.party.findIndex((m, i) => m.alive && focus.hp[i] > 0);
        logs.push({
          id: makeLogId(),
          text: `${defender.name} fights back personally with ${describeTributeDirectArsenal(defender)} and knocks out ${focus.tribute.name}'s ${fMon.name} (Lv.${fMon.level})!`,
          category: 'combat',
          involvedIds: [defender.id, focus.tribute.id],
          locationId: defender.location,
        });
        focus.activeIdx = nextF;
        continue;
      }

      // Active majority monsters strike defender
      for (const tr of majMons) {
        if (defPersonalHp <= 0) break;
        const m = tr.party[tr.activeIdx];
        const mPow = getOwnedMonsterPower(m, tr.tribute, weather, tr.tribute.location);
        const scale = majMons.length >= 3 ? 0.6 : majMons.length === 2 ? 0.7 : 0.95;
        defPersonalHp -= Math.max(3, Math.round(mPow * scale * (0.72 + Math.random() * 0.42)));
        finisherTr = tr;
      }

      if (defPersonalHp <= 0) {
        const kMon = finisherTr.party[finisherTr.activeIdx];
        const kSp = getMonsterById(kMon.speciesId);
        const picked = pickMonsterCombatMove(kSp, kMon.moves);
        kMon.kills += 1;
        awardMonsterXp(finisherTr.tribute, kMon, 32, logs, makeLogId);
        defenderDefeated = true;
        markMonsterPvPSequentialResolved(defender);
        defenderDefeatInfo = {
          victim: defender,
          killer: finisherTr.tribute,
          killerMonName: kMon.name,
          killerSpecies: kSp,
          victimLastMonName: defParty[0]?.name ?? 'direct defense',
          moveName: picked.moveName,
          element: picked.element,
          powerDiff: majMons.length * 3.5,
        };
      }
    } else if (defIdx >= 0 && majMons.length === 0) {
      // Majority has NO standing monsters -> Majority tributes fight Defender's standing monster(s) directly!
      const defMon = defParty[defIdx];
      const defSp = getMonsterById(defMon.speciesId);
      const currMaj = activeMajAll();
      let finisherTr = currMaj[0];

      for (const tr of currMaj) {
        if (defHp[defIdx] <= 0) break;
        const scale = currMaj.length >= 3 ? 0.65 : currMaj.length === 2 ? 0.76 : 1.0;
        defHp[defIdx] -= Math.max(3, Math.round(tr.personalPow * scale * (0.76 + Math.random() * 0.44)));
        finisherTr = tr;
      }

      if (defHp[defIdx] <= 0) {
        defMon.alive = false;
        const nextDef = defParty.findIndex((m, i) => m.alive && defHp[i] > 0);
        logs.push({
          id: makeLogId(),
          text: `${finisherTr.tribute.name} charges in with ${describeTributeDirectArsenal(finisherTr.tribute)} and knocks out ${defender.name}'s ${defMon.name} (Lv.${defMon.level})!`,
          category: 'combat',
          involvedIds: [defender.id, finisherTr.tribute.id],
          locationId: defender.location,
        });
        defIdx = nextDef;
        continue;
      }

      // Defender's monster counter-strikes one majority tribute
      const targetTr = currMaj[Math.floor(Math.random() * currMaj.length)];
      const dPow = getOwnedMonsterPower(defMon, defender, weather, defender.location);
      targetTr.personalHp -= Math.max(3, Math.round(dPow * (0.76 + Math.random() * 0.44)));
      if (targetTr.personalHp <= 0) {
        targetTr.defeated = true;
        defMon.kills += 1;
        const picked = pickMonsterCombatMove(defSp, defMon.moves);
        awardMonsterXp(defender, defMon, 32, logs, makeLogId);
        markMonsterPvPSequentialResolved(targetTr.tribute);
        defeatedMajority.push({
          victim: targetTr.tribute,
          killer: defender,
          killerMonName: defMon.name,
          killerSpecies: defSp,
          victimLastMonName: targetTr.party[0]?.name ?? 'direct defense',
          moveName: picked.moveName,
          element: picked.element,
          powerDiff: 4,
        });
      }
    }
  }

  syncLeadPartnerFields(defender);
  for (const tr of majTrackers) {
    syncLeadPartnerFields(tr.tribute);
  }

  const survivingMaj = majTrackers.filter((tr) => !tr.defeated).map((tr) => tr.tribute);
  const continueToTributePvP = !defenderDefeated && survivingMaj.length > 0;
  if (continueToTributePvP) {
    logs.push({
      id: makeLogId(),
      text: `With all monsters knocked out, ${survivingMaj.map((m) => m.name).join(' & ')} and ${defender.name} clash directly!`,
      category: 'combat',
      involvedIds: [defender.id, ...survivingMaj.map((m) => m.id)],
      locationId: defender.location,
    });
  }

  return {
    monstersFought: true,
    defenderDefeated,
    defenderDefeatInfo,
    defeatedMajority,
    survivingMajority: survivingMaj,
    continueToTributePvP,
  };
}

